import type { Session } from '@supabase/supabase-js';
import { router } from 'expo-router';
import { AppState, Platform } from 'react-native';
import { create } from 'zustand';
import type { Kind, StoredRec } from '@/core/types';
import { toast, toastError } from '@/ui/feedback';
import { kv } from './kv';
import {
  adoptAccount,
  dirtyRows,
  leaveAccount,
  LOCAL_SPACE,
  markClean,
  mergeRows,
  setChangeListener,
  settled,
  useData,
} from './store';
import { emailLink, getSupabase, syncConfigured, webUrl } from './supabase';

/*
 * Sync in two steps: send what changed here, then fetch what changed elsewhere.
 * The server gives every saved row a rising number (seq). Each device remembers the last number it
 * has seen, so it only downloads what is new. If two devices edit the same record, the later edit wins.
 */

type SyncState = {
  configured: boolean;
  /** null while we are still checking. */
  signedIn: boolean | null;
  email: string | null;
  phase: 'idle' | 'syncing' | 'offline' | 'error';
  message: string | null;
  lastSyncedAt: number | null;
  /** True after opening a "reset password" link. */
  recovering: boolean;
};

export const useSync = create<SyncState>(() => ({
  configured: syncConfigured,
  signedIn: syncConfigured ? null : false,
  email: null,
  phase: 'idle',
  message: null,
  lastSyncedAt: null,
  recovering: false,
}));

const BATCH = 400;
const cursorKey = (space: string) => `tmb.cursor.${space}`;
const syncedKey = (space: string) => `tmb.synced.${space}`;

const looksOffline = (e: unknown) =>
  (typeof navigator !== 'undefined' && navigator.onLine === false) ||
  /fetch|network|timed? ?out|load failed/i.test(e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e));

let running: Promise<void> | null = null;
let again = false;
let timer: ReturnType<typeof setTimeout> | null = null;

export function syncSoon(delay = 1500) {
  if (!useSync.getState().signedIn) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void syncNow(), delay);
}

export function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = run().finally(() => {
    running = null;
    if (again) {
      again = false;
      syncSoon(200);
    }
  });
  return running;
}

async function run() {
  const { space, status } = useData.getState();
  if (!useSync.getState().signedIn || space === LOCAL_SPACE || status !== 'ready') return;
  useSync.setState({ phase: 'syncing' });
  try {
    const supabase = await getSupabase();

    const outgoing = dirtyRows();
    for (let i = 0; i < outgoing.length; i += BATCH) {
      const batch = outgoing.slice(i, i + BATCH);
      const { error } = await supabase.rpc('push_records', {
        items: batch.map((r) => ({ id: r.id, kind: r.kind, data: r.data, updated_at: r.updatedAt })),
      });
      if (error) throw error;
      if (useData.getState().space !== space) return;
      await markClean(batch);
    }

    let cursor = Number(kv.get(cursorKey(space)) ?? 0);
    for (;;) {
      const { data, error } = await supabase
        .from('records')
        .select('id, kind, data, updated_at, seq')
        .gt('seq', cursor)
        .order('seq')
        .limit(BATCH);
      if (error) throw error;
      if (useData.getState().space !== space) return;
      if (!data.length) break;
      await mergeRows(
        data.map(
          (r): StoredRec => ({
            id: r.id,
            kind: r.kind as Kind,
            data: r.data,
            updatedAt: Number(r.updated_at),
            dirty: false,
          })
        )
      );
      cursor = Number(data[data.length - 1].seq);
      kv.set(cursorKey(space), String(cursor));
      if (data.length < BATCH) break;
    }

    const now = Date.now();
    kv.set(syncedKey(space), String(now));
    useSync.setState({ phase: 'idle', message: null, lastSyncedAt: now });
  } catch (e) {
    if (looksOffline(e)) {
      useSync.setState({ phase: 'offline', message: null });
    } else {
      useSync.setState({
        phase: 'error',
        message: (e as { message?: string })?.message ?? 'Something went wrong while syncing.',
      });
    }
  }
}

async function onSession(session: Session | null) {
  if (!session) {
    // Keep showing the records on this device; ask the person to sign in again to continue syncing.
    useSync.setState({ signedIn: false, phase: 'idle' });
    return;
  }
  await adoptAccount(session.user.id);
  const last = kv.get(syncedKey(session.user.id));
  useSync.setState({
    signedIn: true,
    email: session.user.email ?? null,
    lastSyncedAt: last ? Number(last) : null,
  });
  syncSoon(0);
}

/** Starts accounts and automatic syncing. Call once, after the store has loaded. */
export async function startSync() {
  if (!syncConfigured) return;
  setChangeListener(() => syncSoon());
  const supabase = await getSupabase();
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') return;
    // Supabase asks that no other Supabase call is made inside this callback.
    setTimeout(() => void onSession(session), 0);
  });
  // The link works like a password, so it must not stay in the address bar or the history.
  if (emailLink) router.replace('/account');
  if (emailLink?.access && emailLink.refresh) {
    const { error } = await supabase.auth.setSession({ access_token: emailLink.access, refresh_token: emailLink.refresh });
    if (error) toastError(explain(error));
    else if (emailLink.recovery) useSync.setState({ recovering: true });
    else toast('Your email is confirmed. You are signed in.');
  } else if (emailLink?.error) {
    toastError(/expired|invalid/i.test(emailLink.error) ? 'This link has expired or was already used. Ask for a new one.' : emailLink.error);
  }
  AppState.addEventListener('change', (s) => {
    if (s === 'active') syncSoon(0);
    if (Platform.OS !== 'web') {
      if (s === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    }
  });
  if (Platform.OS === 'web') window.addEventListener('online', () => syncSoon(0));
  setInterval(() => {
    if (AppState.currentState === 'active') syncSoon(0);
  }, 45_000);
}

/* ---------- Account actions. Each returns null when it worked, or a message to show. ---------- */

const explain = (e: { message?: string } | null | undefined): string => {
  const m = e?.message ?? '';
  if (looksOffline(e)) return 'You seem to be offline. Connect to the internet and try again.';
  if (/invalid login/i.test(m)) return 'That email and password do not match. Check them and try again.';
  if (/not confirmed/i.test(m)) return 'Open the link in the email we sent you first, then sign in.';
  if (/already registered/i.test(m)) return 'There is already an account with this email. Sign in instead.';
  if (/rate limit|too many/i.test(m)) return 'Too many tries. Wait a few minutes, then try again.';
  return m || 'That did not work. Please try again.';
};

export async function signIn(email: string, password: string): Promise<string | null> {
  try {
    const { error } = await (await getSupabase()).auth.signInWithPassword({ email, password });
    return error ? explain(error) : null;
  } catch (e) {
    return explain(e as Error);
  }
}

export async function signUp(
  email: string,
  password: string
): Promise<{ error?: string; needsConfirmation?: boolean }> {
  try {
    const { data, error } = await (
      await getSupabase()
    ).auth.signUp({ email, password, options: { emailRedirectTo: webUrl() } });
    if (error) return { error: explain(error) };
    return { needsConfirmation: !data.session };
  } catch (e) {
    return { error: explain(e as Error) };
  }
}

export async function sendReset(email: string): Promise<string | null> {
  try {
    const { error } = await (
      await getSupabase()
    ).auth.resetPasswordForEmail(email, { redirectTo: webUrl() });
    return error ? explain(error) : null;
  } catch (e) {
    return explain(e as Error);
  }
}

export async function setNewPassword(password: string): Promise<string | null> {
  try {
    const { error } = await (await getSupabase()).auth.updateUser({ password });
    if (error) return explain(error);
    useSync.setState({ recovering: false });
    return null;
  } catch (e) {
    return explain(e as Error);
  }
}

/** Number of changes that exist only on this device. */
export async function unsentChanges(): Promise<number> {
  await settled();
  await syncNow();
  return dirtyRows().length;
}

export async function signOut(): Promise<void> {
  const { space } = useData.getState();
  try {
    await (await getSupabase()).auth.signOut({ scope: 'local' });
  } catch {
    // Being offline must not stop someone from signing out of this device.
  }
  kv.remove(cursorKey(space));
  kv.remove(syncedKey(space));
  useSync.setState({ signedIn: false, email: null, lastSyncedAt: null, phase: 'idle' });
  await leaveAccount();
}

export async function deleteAccount(): Promise<string | null> {
  try {
    const { error } = await (await getSupabase()).rpc('delete_my_account');
    if (error) return explain(error);
    await signOut();
    return null;
  } catch (e) {
    return explain(e as Error);
  }
}
