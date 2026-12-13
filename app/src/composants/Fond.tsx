import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { HALO, NUIT } from '@/theme';

type Props = {
  /** Centre du halo, en part de la largeur et de la hauteur (0 à 1). */
  x: number;
  y: number;
  /** Rayons du halo, en part de la largeur et de la hauteur. */
  rx: number;
  ry: number;
  couleur?: string;
};

/** Le fond vert nuit avec son halo plus clair, comme sur la maquette. */
export function Fond({ x, y, rx, ry, couleur = HALO }: Props) {
  const id = 'halo' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: NUIT }]} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1 1">
        <Defs>
          <RadialGradient
            id={id}
            cx={0}
            cy={0}
            r={1}
            gradientUnits="userSpaceOnUse"
            gradientTransform={`translate(${x} ${y}) scale(${rx} ${ry})`}>
            <Stop offset="0" stopColor={couleur} />
            <Stop offset="1" stopColor={NUIT} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={1} height={1} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
