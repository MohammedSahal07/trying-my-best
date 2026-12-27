import { memo } from 'react';
import Svg, { Path } from 'react-native-svg';
import { PRAYER_IDS, type SalahDay } from '@/core/salah';
import { arcPath, slot } from './Ring';
import { prayerHue } from './theme';

/**
 * One day of Salah as a small circle, used in calendars.
 * Full colour: prayed. Pale colour: prayed as qada. Dark: didn't pray. Light grey: not recorded.
 */
export const DayRing = memo(function DayRing({
  day,
  size,
  stroke = 4,
  faint,
}: {
  day: SalahDay;
  size: number;
  stroke?: number;
  faint?: boolean;
}) {
  const c = size / 2;
  const r = (size - stroke) / 2;
  const gap = (4 / (Math.PI * r)) * 180;
  return (
    <Svg width={size} height={size} aria-hidden opacity={faint ? 0.35 : 1}>
      {PRAYER_IDS.map((p, i) => {
        const [from, to] = slot(i, gap);
        const s = day[p];
        const stroke_ = !s ? '#E4E4E9' : s === 'missed' ? '#3A3A40' : prayerHue[p].solid;
        return (
          <Path
            key={p}
            d={arcPath(c, r, from, to)}
            stroke={stroke_}
            strokeOpacity={s === 'qada' ? 0.42 : 1}
            strokeWidth={stroke}
            fill="none"
          />
        );
      })}
    </Svg>
  );
});
