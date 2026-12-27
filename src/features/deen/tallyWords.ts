import type { TallyType } from '@/core/types';
import type { IconName } from '@/ui/Icon';
import { hue, type Hue } from '@/ui/theme';

/** Wording and colour for Dhikr and Du'a, which otherwise work in the same way. */
export const TALLY: Record<
  TallyType,
  { title: string; item: string; icon: IconName; hue: Hue; empty: string; nameHint: string }
> = {
  dhikr: {
    title: 'Dhikr',
    item: 'dhikr',
    icon: 'beads',
    hue: hue.dhikr,
    empty: 'Add the dhikr you want to keep track of. Nothing is added for you.',
    nameHint: 'Write it however you like, in any language.',
  },
  dua: {
    title: 'Du’a',
    item: 'du’a',
    icon: 'hand-heart',
    hue: hue.dua,
    empty: 'Add the du’a you want to keep track of. Nothing is added for you.',
    nameHint: 'A short name you will recognise.',
  },
};
