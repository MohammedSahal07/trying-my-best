import { ActivityIndicator, View } from 'react-native';
import { Button } from './Button';
import { T } from './T';

/** Shown while a library downloads, or when it could not be opened. */
export function Loading({ what, failed, retry }: { what: string; failed: boolean; retry: () => void }) {
  return (
    <View style={{ paddingVertical: 56, alignItems: 'center', gap: 16 }}>
      {failed ? (
        <>
          <T center>{what} could not be opened. Check your connection and try again.</T>
          <Button size="s" label="Try again" onPress={retry} />
        </>
      ) : (
        <>
          <ActivityIndicator color="#000000" />
          <T v="small">Opening {what.toLowerCase()}</T>
        </>
      )}
    </View>
  );
}
