import { memo } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { ICONS, LARGE_ICONS, type IconPath, type IconWeight } from './icon-data';

export type IconName = keyof typeof ICONS | 'beads';

type Props = { name: IconName; size?: number; color?: string; weight?: IconWeight };

/** Prayer beads, drawn for this app because the icon set has none. */
function Beads({ size, color, soft }: { size: number; color: string; soft: boolean }) {
  const dots = Array.from({ length: 11 }, (_, i) => {
    const a = ((i + 0.5) / 11) * Math.PI * 2 + Math.PI / 2;
    return { x: 128 + Math.cos(a) * 72, y: 104 + Math.sin(a) * 72 };
  });
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256">
      {dots.map((d, i) => (
        <Circle key={i} cx={d.x} cy={d.y} r={14} fill={soft ? color : 'none'} fillOpacity={0.2} stroke={color} strokeWidth={13} />
      ))}
      <Path
        d="M128 180v18M128 198l-14 40M128 198l14 40M128 198v40"
        stroke={color}
        strokeWidth={13}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export const Icon = memo(function Icon({ name, size = 22, color = '#000', weight = 'regular' }: Props) {
  if (name === 'beads') return <Beads size={size} color={color} soft={weight === 'duotone'} />;
  return <Drawing paths={ICONS[name][weight]} size={size} color={color} />;
});

/** The two icons of the home screen. Their lines are finer, because they are shown very large. */
export const LargeIcon = ({ name, size, color }: { name: keyof typeof LARGE_ICONS; size: number; color: string }) => (
  <Drawing paths={LARGE_ICONS[name]} size={size} color={color} />
);

function Drawing({ paths, size, color }: { paths: IconPath[]; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" fill={color} aria-hidden>
      <G>
        {paths.map((p, i) => (
          <Path key={i} d={p.d} opacity={p.soft ? 0.2 : 1} />
        ))}
      </G>
    </Svg>
  );
}
