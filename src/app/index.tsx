import { Redirect } from 'expo-router';

/** My Deen is the main focus, so the app opens there. */
export default function Index() {
  return <Redirect href="/deen" />;
}
