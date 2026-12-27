import { useState } from 'react';
import { View } from 'react-native';
import { useData } from '@/data/store';
import { sendReset, setNewPassword, signIn, signUp } from '@/data/sync';
import { Button } from '@/ui/Button';
import { toast } from '@/ui/feedback';
import { TextField } from '@/ui/Field';
import { Note, Section } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';

const MIN = 8;
const isEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s);

export function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const records = useData((s) => Object.values(s.tables).some((t) => Object.keys(t).length > 0));
  const up = mode === 'up';
  const address = email.trim();

  const submit = async () => {
    if (!isEmail(address)) return setError('Enter your full email address.');
    if (password.length < (up ? MIN : 1))
      return setError(up ? `Choose a password with at least ${MIN} characters.` : 'Enter your password.');
    setBusy(true);
    setError(null);
    if (up) {
      const r = await signUp(address, password);
      if (r.error) setError(r.error);
      else if (r.needsConfirmation)
        setSent(`We sent a link to ${address}. Open it to finish making your account, then sign in here.`);
      else toast('Your account is ready. Your records are syncing.');
    } else {
      const e = await signIn(address, password);
      if (e) setError(e);
      else toast('You are signed in.');
    }
    setBusy(false);
  };
  const forgot = async () => {
    if (!isEmail(address)) return setError('Enter your email address first. Then choose “Forgot password” again.');
    setBusy(true);
    const e = await sendReset(address);
    setBusy(false);
    if (e) setError(e);
    else setSent(`If there is an account for ${address}, an email with a link to choose a new password is on its way.`);
  };

  return (
    <Section title="Your account">
      <T>Sign in to use the same records on your phone and computer. The app also works without an account.</T>
      <Segmented
        label="Sign in or create an account"
        options={[
          { value: 'in', label: 'Sign in' },
          { value: 'up', label: 'Create account' },
        ]}
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError(null);
          setSent(null);
        }}
      />
      {sent ? (
        <Note tone="good" icon="envelope-simple">
          {sent}
        </Note>
      ) : null}
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        inputMode="email"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        testID="email"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!show}
        autoCapitalize="none"
        autoComplete={up ? 'new-password' : 'current-password'}
        hint={up ? `At least ${MIN} characters. Do not reuse a password from another site.` : undefined}
        onSubmitEditing={() => void submit()}
        error={error}
        testID="password"
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Button
          kind="quiet"
          size="s"
          icon={show ? 'eye-slash' : 'eye'}
          label={show ? 'Hide password' : 'Show password'}
          onPress={() => setShow(!show)}
        />
        {up ? null : <Button kind="quiet" size="s" label="Forgot password" onPress={() => void forgot()} />}
      </View>
      {records ? <Note icon="info">The records on this device will be added to the account.</Note> : null}
      <Button label={up ? 'Create account' : 'Sign in'} busy={busy} onPress={() => void submit()} testID="submit-account" />
    </Section>
  );
}

/** Shown after opening the link in a "forgot password" email. */
export function NewPassword() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (password.length < MIN) return setError(`Choose a password with at least ${MIN} characters.`);
    setBusy(true);
    const e = await setNewPassword(password);
    setBusy(false);
    if (e) setError(e);
    else toast('Your new password is saved.');
  };
  return (
    <Section title="Choose a new password">
      <TextField
        label="New password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        error={error}
        onSubmitEditing={() => void save()}
        testID="new-password"
      />
      <Button label="Save new password" busy={busy} onPress={() => void save()} testID="save-password" />
    </Section>
  );
}
