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
  /** Là où la place manque : la note et le site, sans le nombre d'avis. */
  court?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * La note des cuisiniers sur la fiche d'origine, avec le site : « ★ 4,7/5 · 12 avis sur BBC Good Food ».
 * Le texte passe à la ligne plutôt que d'être coupé : le nom du site doit toujours se lire.
 * Rien du tout quand la recette n'a pas le bon niveau de preuve (voir logique/preuve).
 * Pas de doré : le badge ne se touche pas.
 */
export function BadgeNote({ recette, forme = 'ligne', court = false, style }: Props) {
  const badge = badgeDe(recette);
  if (!badge) return null;
  const pastille = forme === 'pastille';
  return (
    <View
      testID="badge-note"
      accessible
      accessibilityLabel={badge.aLire}
      style={[
        { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', maxWidth: '100%', gap: pastille ? 6 : 5 },
        pastille && { minHeight: 28, paddingVertical: 5, paddingHorizontal: 11, borderRadius: 14, backgroundColor: creme(0.1), borderWidth: 1, borderColor: creme(0.2) },
        style,
      ]}>
      <Etoile couleur={pastille ? CREME : DOUX} taille={pastille ? 12 : 11} />
      <Texte
        maxFontSizeMultiplier={1.1}
        style={[{ flexShrink: 1, fontSize: pastille ? 13 : 12.5, lineHeight: 17, color: pastille ? CREME : DOUX, fontVariant: ['tabular-nums'] }, sans(pastille ? '600' : '500')]}>
        {court ? badge.court : badge.texte}
      </Texte>
    </View>
  );
}
