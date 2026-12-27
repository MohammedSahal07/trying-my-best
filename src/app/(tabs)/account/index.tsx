import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { today } from '@/core/dates';
import { saveProfile, useProfile, useWeekStart } from '@/data/actions';
import { eraseEverything, makeBackup, readBackup, restore } from '@/data/backup';
import { openFile, saveFile } from '@/data/files';
import { useData } from '@/data/store';
import { deleteAccount, signOut, syncNow, unsentChanges, useSync } from '@/data/sync';
import { InstallHelp } from '@/features/Install';
import { NewPassword, SignIn } from '@/features/SignIn';
import { WeightSheet } from '@/features/wellness/WeightSheet';
import { Button } from '@/ui/Button';
import { confirm, toast, toastError } from '@/ui/feedback';
import { Labelled } from '@/ui/Field';
import { formatNumber, plural } from '@/ui/format';
import { Icon, type IconName } from '@/ui/Icon';
import { List, Note, Row, Screen, Section } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';

export default function Account() {
  const { configured, signedIn, recovering } = useSync();
  const persistent = useData((s) => s.persistent);
  return (
    <Screen title="Account and settings" back="/deen">
      {persistent ? null : (
        <Note tone="bad" icon="warning-circle">
          This browser does not let the app save anything, so your records will be gone when you close it. This happens in private
          windows. Open the app in a normal window.
        </Note>
      )}
      {recovering ? (
        <NewPassword />
      ) : !configured ? (
        <DeviceOnly />
      ) : signedIn ? (
        <SignedIn />
      ) : signedIn === false ? (
        <SignIn />
      ) : null}
      <Settings />
      <Backup />
      <InstallHelp />
      <More />
    </Screen>
  );
}

function DeviceOnly() {
  return (
    <Section title="Your account">
      <Note icon="device-mobile">
        Your records are saved on this device only. Online accounts, which keep your phone and computer the same, are not switched
        on in this copy of the app yet. The README file explains how to switch them on for free.
      </Note>
    </Section>
  );
}

const when = (t: number | null) =>
  t == null
    ? 'Not synced yet'
    : `Last synced ${new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`;

function SignedIn() {
  const { email, phase, message, lastSyncedAt } = useSync();
  const pending = useData((s) => s.pending);
  const [busy, setBusy] = useState(false);
  const look: Record<typeof phase, [IconName, string]> = {
    idle: pending ? ['arrows-clockwise', 'Sending your latest changes'] : ['cloud-check', 'Everything is synced'],
    syncing: ['arrows-clockwise', 'Syncing'],
    offline: [
      'cloud-slash',
      pending
        ? `Offline. ${plural(pending, 'change')} will sync when you are back online.`
        : 'Offline. You can keep using the app.',
    ],
    error: ['warning-circle', 'Syncing did not work'],
  };
  const [icon, text] = look[phase];

  const leave = async () => {
    setBusy(true);
    const waiting = await unsentChanges();
    setBusy(false);
    const go = async () => {
      await signOut();
      toast('Signed out. Your records were removed from this device and are safe in your account.');
    };
    if (!waiting) return go();
    confirm({
      title: 'Some changes are not synced yet',
      body: `${plural(waiting, 'change')} on this device could not be sent to your account. If you sign out now, ${waiting === 1 ? 'it' : 'they'} will be lost. You can save a backup first, or try again when you are online.`,
      confirm: 'Sign out anyway',
      danger: true,
      run: () => {
        void signOut().then(() => toast('Signed out.'));
      },
    });
  };

  return (
    <Section title="Your account">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Icon name="user-circle" size={46} weight="duotone" />
        <View style={{ flex: 1 }}>
          <T v="h3" testID="account-email">
            {email ?? 'Signed in'}
          </T>
          <T v="small">Signed in</T>
        </View>
      </View>
      <Note tone={phase === 'error' ? 'bad' : 'plain'} icon={icon}>
        <T v="label" testID="sync-state">
          {text}
        </T>
        <T v="small">{phase === 'error' ? message : when(lastSyncedAt)}</T>
      </Note>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button
          kind="secondary"
          icon="arrows-clockwise"
          label="Sync now"
          busy={phase === 'syncing'}
          onPress={() => void syncNow()}
          style={{ flex: 1 }}
          testID="sync-now"
        />
        <Button
          kind="secondary"
          icon="sign-out"
          label="Sign out"
          busy={busy}
          onPress={() => void leave()}
          style={{ flex: 1 }}
          testID="sign-out"
        />
      </View>
    </Section>
  );
}

function Settings() {
  const { weightKg } = useProfile();
  const weekStart = useWeekStart();
  const [weight, setWeight] = useState(false);
  return (
    <Section title="Settings">
      <Labelled label="The week starts on">
        <Segmented
          label="The week starts on"
          options={[
            { value: '1', label: 'Monday' },
            { value: '0', label: 'Sunday' },
            { value: '6', label: 'Saturday' },
          ]}
          value={String(weekStart)}
          onChange={(v) => saveProfile({ weekStart: Number(v) as 0 | 1 | 6 })}
        />
      </Labelled>
      <Row
        left={<Icon name="scales" size={24} weight="duotone" />}
        title="Body weight"
        note="Only for estimating calories used in workouts"
        value={weightKg ? `${formatNumber(weightKg)} kg` : 'Not set'}
        onPress={() => setWeight(true)}
      />
      <WeightSheet open={weight} onClose={() => setWeight(false)} />
    </Section>
  );
}

function Backup() {
  const signedIn = useSync((s) => s.signedIn);
  const save = async () => {
    const { text, count } = makeBackup();
    if (!count) return toast('There is nothing to back up yet.');
    try {
      await saveFile(`trying-my-best-${today()}.json`, text);
      toast(`Backup with ${plural(count, 'record')} is ready. Keep the file somewhere private.`);
    } catch {
      toastError('The backup could not be saved. Please try again.');
    }
  };
  const load = async () => {
    try {
      const text = await openFile();
      if (text == null) return;
      const records = readBackup(text);
      confirm({
        title: 'Restore this backup?',
        body: `The file has ${plural(records.length, 'record')}. Records you deleted will come back. When a record exists in both places, the one you edited last is kept.`,
        confirm: 'Restore',
        run: () => {
          const n = restore(records);
          toast(n ? `${plural(n, 'record')} restored.` : 'Everything in this backup is already here.');
        },
      });
    } catch (e) {
      toastError((e as Error).message);
    }
  };
  return (
    <Section title="Your records" gap={4}>
      <List>
        <Row
          left={<Icon name="download-simple" size={24} />}
          title="Save a backup"
          note="Makes a file with all your records"
          onPress={() => void save()}
        />
        <Row
          left={<Icon name="upload-simple" size={24} />}
          title="Restore a backup"
          note="Reads a file you saved before"
          onPress={() => void load()}
        />
        <Row
          left={<Icon name="trash" size={24} />}
          title="Delete all my records"
          note={signedIn ? 'From this device and from your account' : 'From this device'}
          onPress={() =>
            confirm({
              title: 'Delete all your records?',
              body: `Everything in My Deen and My Wellness will be deleted${signedIn ? ' here, in your account and on your other devices' : ' from this device'}. This cannot be undone. Save a backup first if you may want it back.`,
              confirm: 'Delete everything',
              danger: true,
              run: () => {
                void eraseEverything().then(() => toast('All your records were deleted.'));
              },
            })
          }
        />
      </List>
    </Section>
  );
}

function More() {
  const router = useRouter();
  const signedIn = useSync((s) => s.signedIn);
  return (
    <Section title="More" gap={4}>
      <List>
        <Row
          left={<Icon name="info" size={24} />}
          title="About, sources and licences"
          onPress={() => router.push('/account/about')}
        />
        {signedIn ? (
          <Row
            left={<Icon name="x-circle" size={24} />}
            title="Delete my account"
            note="Deletes the account and every record in it"
            onPress={() =>
              confirm({
                title: 'Delete your account?',
                body: 'Your account and all your records will be deleted from this device and from the online storage. This cannot be undone.',
                confirm: 'Delete my account',
                danger: true,
                run: () => {
                  void deleteAccount().then((error) => (error ? toastError(error) : toast('Your account was deleted.')));
                },
              })
            }
          />
        ) : null}
      </List>
    </Section>
  );
}
