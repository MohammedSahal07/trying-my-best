import { memo, type CSSProperties, type SyntheticEvent } from 'react';
import { FALLBACK, isLarge, photoCorner, photoName, type PhotoProps } from './photo-name';
import { color } from './theme';

const file = (folder: 'small' | 'large', name: string) => `${process.env.EXPO_BASE_URL ?? ''}/photos/${folder}/${name}.webp`;

const fill: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' };

/** If a photo cannot be found, for example one from a newer version of the app, show a place setting. */
const showFallback = (e: SyntheticEvent<HTMLImageElement>) => {
  const other = file('small', FALLBACK);
  if (!e.currentTarget.src.endsWith(other)) e.currentTarget.src = other;
};
const hide = (e: SyntheticEvent<HTMLImageElement>) => (e.currentTarget.style.display = 'none');

/**
 * A real photo of a food or a piece of equipment, never of a person.
 * The browser loads a photo only when it is about to be seen. A large photo appears on top of its small one,
 * so there is always something to see, also offline.
 */
export const Photo = memo(function Photo({ art, size = 48, round }: PhotoProps) {
  const name = photoName(art);
  const image = { alt: '', width: size, height: size, decoding: 'async', draggable: false, style: fill } as const;
  return (
    <div
      aria-hidden
      data-photo={name}
      style={{
        position: 'relative',
        flex: 'none',
        width: size,
        height: size,
        overflow: 'hidden',
        borderRadius: photoCorner(size, round),
        backgroundColor: color.wash,
      }}>
      <img key={name} {...image} loading="lazy" src={file('small', name)} onError={showFallback} />
      {isLarge(size) ? <img key={`${name} large`} {...image} src={file('large', name)} onError={hide} /> : null}
      {/* Keeps photos with a white background visible on the white page. */}
      <div style={{ ...fill, borderRadius: 'inherit', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)' }} />
    </div>
  );
});
