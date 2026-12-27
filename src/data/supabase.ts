import type { SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { kv } from './kv';

/*
 * Online accounts are optional. Without these two values the app keeps everything on the device.
 * They come from a .env.local file on your computer, or from GitHub repository variables, never from
 * the source code. The key is Supabase's public "publishable"/"anon" key; the database rules in
 * supabase/migrations keep each person's records private.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';

export const syncConfigured = Boolean(url && key);

/** Address of the website version, used in the links inside account emails. */
export const webUrl = (): string | undefined => {
  if (Platform.OS === 'web') {
    const base = process.env.EXPO_BASE_URL ?? '';
    return `${window.location.origin}${base}/account`;
  }
  const site = process.env.EXPO_PUBLIC_WEB_URL;
  return site ? `${site.replace(/\/$/, '')}/account` : undefined;
};

/** What an account email link brought along: a sign-in, or the reason why the link did not work. */
export type EmailLink = { access?: string; refresh?: string; recovery: boolean; error?: string };

function readEmailLink(): EmailLink | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const p = new URLSearchParams(window.location.hash.slice(1));
  const access = p.get('access_token') ?? undefined;
  const error = p.get('error_description') ?? undefined;
  if (!access && !error) return null;
  return { access, refresh: p.get('refresh_token') ?? undefined, recovery: p.get('type') === 'recovery', error };
}
export const emailLink = readEmailLink();

let client: Promise<SupabaseClient> | null = null;

export function getSupabase(): Promise<SupabaseClient> {
  if (!syncConfigured) return Promise.reject(new Error('Online sync is not set up.'));
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, {
      auth: {
        storageKey: 'tmb.auth',
        storage: {
          getItem: (k) => kv.get(k),
          setItem: (k, v) => kv.set(k, v),
          removeItem: (k) => kv.remove(k),
        },
        persistSession: true,
        autoRefreshToken: true,
        // Links from account emails are read below, before the router changes the address.
        detectSessionInUrl: false,
      },
    })
  );
  return client;
}
