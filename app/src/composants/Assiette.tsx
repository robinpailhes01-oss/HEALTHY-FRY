import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { Recette } from '@/logique/recettes';

type Props = { recette: Recette; taille: number; ombre?: string; style?: StyleProp<ViewStyle> };

/**
 * La photo ronde du plat. Quand la recette n'a pas encore de photo, on montre une assiette vide :
 * on n'affiche jamais la photo d'un autre plat.
 */
export function Assiette({ recette, taille, ombre, style }: Props) {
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
        <Svg width={taille} height={taille} viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={41} fill="#D9D2C3" />
          <Circle cx={50} cy={50} r={40} fill="#E7E1D3" />
          <Circle cx={50} cy={50} r={30} fill="#DDD6C7" />
          <Circle cx={50} cy={50} r={29} fill="#E3DDCF" />
        </Svg>
      )}
    </View>
  );
}
