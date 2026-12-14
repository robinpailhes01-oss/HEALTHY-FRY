import { View, type StyleProp, type ViewStyle } from 'react-native';

import { phraseMode } from '@/logique/modes';
import { DORE, sans } from '@/theme';

import { Molette } from './Icones';
import { Texte } from './Texte';

type Props = {
  /** La marque donnée dans les questions (« ninja », « autre », null…). */
  marque: string | null;
  style?: StyleProp<ViewStyle>;
};

/**
 * Le mode à choisir sur la machine, dans une pastille qu'on ne rate pas : « Sur ton Ninja : mode Air Fry ».
 * Elle ne se touche pas : contour et icône dorés seulement, pas de fond plein.
 */
export function PastilleMode({ marque, style }: Props) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 8,
          minHeight: 36,
          paddingVertical: 7,
          paddingLeft: 11,
          paddingRight: 15,
          borderRadius: 18,
          borderWidth: 1.5,
          borderColor: DORE,
          maxWidth: '100%',
        },
        style,
      ]}>
      <Molette />
      <Texte testID="mode" maxFontSizeMultiplier={1.1} style={[{ flexShrink: 1, fontSize: 14.5, lineHeight: 19 }, sans('600')]}>
        {phraseMode(marque)}
      </Texte>
    </View>
  );
}
