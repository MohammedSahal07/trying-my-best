import { ReduceMotion } from 'react-native-reanimated';
import type { PrayerId } from '@/core/types';

/*
 * Design tokens. White ground, true black for actions, colour only where it carries meaning.
 * The five prayer colours follow the sky at each prayer time and were checked for colour blindness.
 */

export const color = {
  bg: '#FFFFFF',
  black: '#000000',
  ink: '#000000',
  body: '#3A3A40',
  muted: '#63636B',
  faint: '#C9C9D0',
  line: '#E9E9ED',
  wash: '#F5F5F7',
  danger: '#B3261E',
  dangerSoft: '#FCEEED',
  good: '#0A7A52',
  goodSoft: '#E8F6F0',
  warnSoft: '#FFF6DF',
  warnInk: '#7A5200',
} as const;

export type Hue = { solid: string; soft: string; deep: string };

export const prayerHue: Record<PrayerId, Hue & { icon: string }> = {
  fajr: { solid: '#3C8DE8', soft: '#E7F1FD', deep: '#1F5FA8', icon: 'sun-horizon' },
  dhuhr: { solid: '#E8A800', soft: '#FDF4DB', deep: '#8A6200', icon: 'sun' },
  asr: { solid: '#E2571E', soft: '#FDEBE3', deep: '#A33A10', icon: 'cloud-sun' },
  maghrib: { solid: '#B8216F', soft: '#FAE6F0', deep: '#8A1653', icon: 'moon' },
  isha: { solid: '#5538B5', soft: '#EDE8FA', deep: '#3D2689', icon: 'moon-stars' },
};

export const hue = {
  deen: { solid: '#5538B5', soft: '#EDE8FA', deep: '#3D2689' },
  wellness: { solid: '#5B8C1A', soft: '#EFF6E2', deep: '#3E620F' },
  salah: { solid: '#3C8DE8', soft: '#E7F1FD', deep: '#1F5FA8' },
  qada: { solid: '#3A3A40', soft: '#F0F0F3', deep: '#000000' },
  reading: { solid: '#0E8A5F', soft: '#E3F5EE', deep: '#07613F' },
  listening: { solid: '#148FA8', soft: '#E2F4F8', deep: '#0B6476' },
  dhikr: { solid: '#7A4BD0', soft: '#F0EAFB', deep: '#5630A0' },
  dua: { solid: '#D9488B', soft: '#FCE9F2', deep: '#A02B62' },
  commitments: { solid: '#C8661B', soft: '#FCEFE3', deep: '#8F450D' },
  movies: { solid: '#C8661B', soft: '#FCEFE3', deep: '#8F450D' },
  songs: { solid: '#2F6FCB', soft: '#E6EFFB', deep: '#1D4D93' },
  workouts: { solid: '#E5484D', soft: '#FDEBEC', deep: '#A82A2F' },
  walking: { solid: '#148FA8', soft: '#E2F4F8', deep: '#0B6476' },
  running: { solid: '#2F6FCB', soft: '#E6EFFB', deep: '#1D4D93' },
  food: { solid: '#5B8C1A', soft: '#EFF6E2', deep: '#3E620F' },
} satisfies Record<string, Hue>;

/** Answers in the Salah record. Always shown with a label, never by colour alone. */
export const statusColor = {
  jamaah: '#0E8A5F',
  alone: '#62BF9C',
  qada: '#E8A800',
  missed: '#3A3A40',
  none: '#E4E4E9',
} as const;

/** Checked for colour blindness as a group of three. Always shown with a written number. */
export const macroColor = { protein: '#3C8DE8', carbs: '#E8A800', fat: '#B8216F' } as const;

export const font = {
  light: 'ReadexPro_300Light',
  regular: 'ReadexPro_400Regular',
  medium: 'ReadexPro_500Medium',
  semibold: 'ReadexPro_600SemiBold',
  arabic: 'Amiri_400Regular',
} as const;

/** How a marker slides to the chosen option: quick, and it stops without wobbling. */
export const SLIDE = { damping: 34, stiffness: 320, mass: 1, reduceMotion: ReduceMotion.System } as const;

export const radius = { s: 10, m: 16, l: 26, pill: 999 } as const;

export const space = (n: number) => n * 4;
