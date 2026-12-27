import type { ErrorBoundaryProps } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/ui/Button';
import { T } from '@/ui/T';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14, backgroundColor: '#FFFFFF' }}>
      <T v="h2" center>
        This screen stopped working
      </T>
      <T center style={{ maxWidth: 400 }}>
        Your saved records are safe. Try opening the screen again.
      </T>
      <T v="small" center style={{ maxWidth: 400 }}>
        {error.message}
      </T>
      <Button label="Open it again" onPress={() => void retry()} />
    </View>
  );
}
