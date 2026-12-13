import { Path } from 'react-native-svg';

import { CREME } from '@/theme';

/** Un point sur un cercle : angle en degrés, 0° à droite, sens des aiguilles d'une montre. */
export function point(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

/** Le tracé d'un arc de cercle entre deux angles. */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const [x0, y0] = point(cx, cy, r, a0);
  const [x1, y1] = point(cx, cy, r, a1);
  const grand = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${grand} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}

type Props = {
  cx: number;
  cy: number;
  /** Angles de début et de fin, en degrés. */
  de: number;
  a: number;
  /** Nombre d'intervalles. */
  n: number;
  rDedans: number;
  rDehors: number;
  /** Rayon intérieur des grands traits. */
  rGrand: number;
  /** Un grand trait tous les combien. */
  tousLes: number;
  faible?: number;
  fort?: number;
};

/** Les graduations d'un cadran : la signature de l'app. */
export function Graduations({ cx, cy, de, a, n, rDedans, rDehors, rGrand, tousLes, faible = 0.28, fort = 0.75 }: Props) {
  let petits = '';
  let grands = '';
  for (let i = 0; i <= n; i++) {
    const deg = de + ((a - de) * i) / n;
    const grand = i % tousLes === 0;
    const [x1, y1] = point(cx, cy, grand ? rGrand : rDedans, deg);
    const [x2, y2] = point(cx, cy, rDehors, deg);
    const trait = `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (grand) grands += trait;
    else petits += trait;
  }
  return (
    <>
      <Path d={petits} stroke={CREME} strokeOpacity={faible} strokeWidth={1.3} strokeLinecap="round" fill="none" />
      <Path d={grands} stroke={CREME} strokeOpacity={fort} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </>
  );
}
