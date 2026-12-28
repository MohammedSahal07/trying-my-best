import { Platform } from 'react-native';
import { create } from 'zustand';

/*
 * How the home screen and the two sections hand over to each other. Both stay on the page until the change is complete:
 * the chosen photo keeps growing underneath while the dashboard fades in and rises over it, and the way back is the reverse.
 * All times are in milliseconds.
 */
export type Side = 'deen' | 'wellness';

/** The dashboard: how long it takes to cover the photo, and to uncover it again. */
export const REVEAL = { open: 480, close: 440 };
/** The photo and its card: when a finger touches it, and when it grows or settles. `words` is for the titles. */
export const PICTURE = { press: 140, move: 600, words: 150 };
/** With "reduce motion" there is only this quick fade. */
export const QUICK = 130;
/** For so long the screen that appears ignores taps, so a quick second tap never lands on something you could not see yet. */
export const GUARD = { section: 290, home: 360 };
/** Starts at once and slows down softly, as [x1, y1, x2, y2]. */
export const NATURAL = [0.25, 0.6, 0.2, 1] as const;
/** For the dashboard on the way home: it answers at once and leaves as gently as it came. */
export const LEAVING = [0, 0.5, 0.6, 1] as const;

export const useHandover = create<{
  /** The section that was open last. Its photo is the one behind the dashboard. */
  section: Side | null;
  /** False while the home screen is in front and while a section is still appearing. */
  ready: boolean;
  /** True after a swipe from the edge of the screen. The phone has then already shown the change, so nothing may move again. */
  swiped: boolean;
}>(() => ({ section: null, ready: true, swiped: false }));

// Runs before the router hears about it, which is why it listens on the way down.
if (Platform.OS === 'web' && typeof window !== 'undefined')
  window.addEventListener(
    'popstate',
    (event) => useHandover.setState({ swiped: 'hasUAVisualTransition' in event && event.hasUAVisualTransition === true }),
    true
  );

export const sectionOf = (path: string): Side | null =>
  path.startsWith('/wellness') ? 'wellness' : path.startsWith('/deen') ? 'deen' : null;
