import { View } from 'react-native';
import { Art } from '@/ui/Icon';
import { color, radius } from '@/ui/theme';

/** An object illustration on a soft square. Used for every exercise and food. */
export function ArtTile({ art, size = 48, bg = color.wash }: { art: string; size?: number; bg?: string }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size > 80 ? radius.l : radius.m,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Art name={art} size={Math.round(size * 0.62)} />
    </View>
  );
}
