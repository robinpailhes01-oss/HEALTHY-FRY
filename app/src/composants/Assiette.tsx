import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import type { Famille, Recette } from '@/logique/recettes';
import { NUIT } from '@/theme';

type Props = { recette: Pick<Recette, 'photo' | 'famille'>; taille: number; ombre?: string; style?: StyleProp<ViewStyle> };

const ENCRE = { stroke: NUIT, strokeOpacity: 0.62, strokeWidth: 1.35, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const POINT = { fill: NUIT, fillOpacity: 0.62 } as const;

/** Le dessin posé sur l'assiette quand le plat n'a pas encore de photo : un par famille de plat. */
const DESSINS: Record<Famille, ReactNode> = {
  poulet: (
    <>
      <Ellipse cx={14.6} cy={9.4} rx={4.7} ry={6} transform="rotate(45 14.6 9.4)" {...ENCRE} />
      <Path d="M10.3 13.7L7.2 16.8" {...ENCRE} />
      <Circle cx={5.9} cy={16.5} r={1.5} {...ENCRE} />
      <Circle cx={7.5} cy={18.1} r={1.5} {...ENCRE} />
    </>
  ),
  poisson: (
    <>
      <Path
        d="M2.8 12c2.6-3.8 5.8-5.6 9.5-5.6 2.9 0 5.2 1.5 6.9 3.9l2.3-2.3v8l-2.3-2.3c-1.7 2.4-4 3.9-6.9 3.9-3.7 0-6.9-1.8-9.5-5.6z"
        {...ENCRE}
      />
      <Path d="M12.2 9.3c1 .8 1.5 1.7 1.5 2.7s-.5 1.9-1.5 2.7" {...ENCRE} />
      <Circle cx={7.6} cy={11.2} r={0.7} {...POINT} />
    </>
  ),
  végétarien: (
    <>
      <Path d="M5.2 18.8C4.4 11 9.4 5.6 19 5c.6 9.6-4.8 14.6-12.6 13.8" {...ENCRE} />
      <Path d="M5.2 18.8c2.6-4.6 5.8-7.6 9.6-9.4" {...ENCRE} />
      <Path d="M9.3 13.6V10.4M12.2 11.2l3.2.3" {...ENCRE} />
    </>
  ),
  porc: (
    <>
      <Circle cx={12} cy={13} r={6.8} {...ENCRE} />
      <Path d="M6.9 8.5L5.8 4.6l3.7 1.9M17.1 8.5l1.1-3.9-3.7 1.9" {...ENCRE} />
      <Ellipse cx={12} cy={15} rx={3.1} ry={2.2} {...ENCRE} />
      <Circle cx={10.9} cy={15} r={0.55} {...POINT} />
      <Circle cx={13.1} cy={15} r={0.55} {...POINT} />
      <Circle cx={9.4} cy={10.9} r={0.6} {...POINT} />
      <Circle cx={14.6} cy={10.9} r={0.6} {...POINT} />
    </>
  ),
  bœuf: (
    <>
      <Path d="M7.2 9.2C5 9 3.6 7.4 3.8 5M16.8 9.2c2.2-.2 3.6-1.8 3.4-4.2" {...ENCRE} />
      <Path
        d="M6.8 9.4c0-1.6 2.3-2.6 5.2-2.6s5.2 1 5.2 2.6c0 2.4-.7 4.2-.7 6.2 0 2.6-2 4.4-4.5 4.4s-4.5-1.8-4.5-4.4c0-2-.7-3.8-.7-6.2z"
        {...ENCRE}
      />
      <Path d="M8.3 15.6h7.4" {...ENCRE} />
      <Circle cx={10.6} cy={17.6} r={0.55} {...POINT} />
      <Circle cx={13.4} cy={17.6} r={0.55} {...POINT} />
      <Circle cx={9.7} cy={11.6} r={0.6} {...POINT} />
      <Circle cx={14.3} cy={11.6} r={0.6} {...POINT} />
    </>
  ),
  autre: (
    <>
      <Path d="M7 4v5.2a2 2 0 0 0 4 0V4M9 4v16" {...ENCRE} />
      <Path d="M16.5 4c-1.6 1.6-2.3 4-2.3 7.2h2.3V20" {...ENCRE} />
    </>
  ),
};

/**
 * La photo ronde du plat. Quand la recette n'a pas encore de photo, on montre une assiette avec le dessin
 * de sa famille (poulet, poisson, végétarien, porc, bœuf) : jamais une assiette vide, jamais la photo d'un autre plat.
 */
export function Assiette({ recette, taille, ombre, style }: Props) {
  // Le dessin fait 24 points de côté ; il est agrandi et centré dans une assiette de 100.
  const echelle = taille < 100 ? 1.8 : 1.5;
  const marge = 50 - 12 * echelle;
  return (
    <View
      style={[{ width: taille, height: taille, borderRadius: taille / 2, boxShadow: ombre }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {recette.photo ? (
        <Image
          source={recette.photo}
          style={{ width: taille, height: taille, borderRadius: taille / 2 }}
          contentFit="cover"
          transition={0}
        />
      ) : (
        <Svg width={taille} height={taille} viewBox="0 0 100 100" testID="assiette-sans-photo">
          <Circle cx={50} cy={50} r={50} fill="#D9D2C3" />
          <Circle cx={50} cy={50} r={49} fill="#EDE7D9" />
          <Circle cx={50} cy={50} r={35} fill="#DDD6C7" />
          <Circle cx={50} cy={50} r={34} fill="#E6E0D2" />
          <G transform={`translate(${marge} ${marge}) scale(${echelle})`}>{DESSINS[recette.famille ?? 'autre']}</G>
        </Svg>
      )}
    </View>
  );
}
