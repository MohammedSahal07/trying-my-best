import ALIASES from '@/library/photo-aliases.json';
import { radius } from './theme';

/** Large photos are only used where a photo is shown big. */
export const isLarge = (size: number) => size > 90;
/** Shown for the user's own foods, and if a photo is ever missing. */
export const FALLBACK = 'place-setting';

/**
 * Saved records keep the name of their picture. Records from before the app had photos hold the old names
 * ("red-apple"), so those names lead to the new photo.
 */
export const photoName = (art: string) => (ALIASES as Record<string, string>)[art] ?? art;

export type PhotoProps = {
  /** Name from data/photos.json, or an old picture name. */
  art: string;
  size?: number;
  /** Shows the photo in a circle. */
  round?: boolean;
};

/** The rounding of the corners, the same on phones and in browsers. */
export const photoCorner = (size: number, round?: boolean) =>
  round ? size / 2 : isLarge(size) ? radius.l : Math.min(radius.m, size * 0.3);
