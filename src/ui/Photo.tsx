import { memo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { PHOTOS } from './photo-files';
import { FALLBACK, isLarge, photoCorner, photoName, type PhotoProps } from './photo-name';
import { color } from './theme';

/** A real photo of a food or a piece of equipment, never of a person. Browsers use Photo.web.tsx. */
export const Photo = memo(function Photo({ art, size = 48, round }: PhotoProps) {
  const [small, large] = PHOTOS[photoName(art)] ?? PHOTOS[FALLBACK];
  const corner = photoCorner(size, round);
  return (
    <View aria-hidden style={[styles.box, { width: size, height: size, borderRadius: corner }]}>
      <Image source={isLarge(size) ? large : small} style={{ width: size, height: size }} fadeDuration={120} />
      <View style={[StyleSheet.absoluteFill, styles.edge, { borderRadius: corner }]} />
    </View>
  );
});

const styles = StyleSheet.create({
  box: { overflow: 'hidden', backgroundColor: color.wash },
  // Keeps photos with a white background visible on the white page.
  edge: { borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)' },
});
