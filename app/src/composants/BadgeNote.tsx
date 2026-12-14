import { View, type StyleProp, type ViewStyle } from 'react-native';

import { badgeDe } from '@/logique/preuve';
import type { Recette } from '@/logique/recettes';
import { CREME, creme, DOUX, sans } from '@/theme';

import { Etoile } from './Icones';
import { Texte } from './Texte';

type Props = {
  recette: Recette;
  /** « ligne » : en petit sous un titre de liste. « pastille » : sur la fiche et sur « Ce soir ». */
  forme?: 'ligne' | 'pastille';
  style?: StyleProp<ViewStyle>;
};

/**
 * La note des cuisiniers sur la fiche d'origine : « ★ 4,7/5 · 12 avis ».
 * Rien du tout quand la recette n'a pas le bon niveau de preuve (voir logique/preuve).
 * Pas de doré : le badge ne se touche pas.
 */
export function BadgeNote({ recette, forme = 'ligne', style }: Props) {
  const badge = badgeDe(recette);
  if (!badge) return null;
  const pastille = forme === 'pastille';
  return (
    <View
      testID="badge-note"
      accessible
      accessibilityLabel={badge.aLire}
      style={[
        { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: pastille ? 6 : 5 },
        pastille && { height: 28, paddingHorizontal: 11, borderRadius: 14, backgroundColor: creme(0.1), borderWidth: 1, borderColor: creme(0.2) },
        style,
      ]}>
      <Etoile couleur={pastille ? CREME : DOUX} taille={pastille ? 12 : 11} />
      <Texte
        numberOfLines={1}
        maxFontSizeMultiplier={1.1}
        style={[{ fontSize: pastille ? 13 : 12.5, lineHeight: 17, color: pastille ? CREME : DOUX, fontVariant: ['tabular-nums'] }, sans(pastille ? '600' : '500')]}>
        {badge.texte}
      </Texte>
    </View>
  );
}
