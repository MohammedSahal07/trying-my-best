import { Redirect, usePathname, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/ui/Button';
import { T } from '@/ui/T';

/** For addresses that do not exist. The address of the file itself, /index.html, simply opens the app. */
export default function NotFound() {
  const router = useRouter();
  if (usePathname().endsWith('/index.html')) return <Redirect href="/" />;
  return (
    <View style={styles.page}>
      <T v="h2" heading={1} center>
        This page does not exist
      </T>
      <T center style={{ maxWidth: 380 }}>
        The address may have a mistake in it. Your records are safe.
      </T>
      <Button label="Go to the home screen" onPress={() => router.replace('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14, backgroundColor: '#FFFFFF' },
});
