import { View } from 'react-native';

import { Texte, Titre } from '@/composants/Texte';
import { majuscule } from '@/logique/recettes';
import { SELON_LA_MARQUE, type Allergene } from '@/logique/regimes';
import { creme, DOUX } from '@/theme';

/**
 * Les allergènes de la fiche. On montre ce qui est écrit, sans rien promettre : ni « sans gluten », ni « garanti ».
 * `liste` vaut null quand personne ne les a relevés (les fiches d'origine).
 */
export function Allergenes({ liste }: { liste: Allergene[] | null }) {
  // Les allergènes présents d'abord, puis ceux qui dépendent du produit acheté.
  const ordre = liste ? [...liste].sort((a, b) => Number(a.statut === SELON_LA_MARQUE) - Number(b.statut === SELON_LA_MARQUE)) : [];
  return (
    <View testID="allergenes" style={{ marginTop: 36 }}>
      <Titre taille={28} style={{ letterSpacing: -0.56 }} accessibilityRole="header">
        Allergènes
      </Titre>
      <View style={{ marginTop: 6 }}>
        {ordre.map((a) => (
          <View
            key={a.allergene}
            testID="allergene"
            accessible
            style={{ minHeight: 46, paddingVertical: 8, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: creme(0.1) }}>
            <Texte style={{ fontSize: 16, lineHeight: 21 }}>{majuscule(a.allergene)}</Texte>
            {a.statut === SELON_LA_MARQUE ? (
              <Texte style={{ marginTop: 1, fontSize: 13, lineHeight: 17, color: DOUX }}>Selon la marque, vérifie l’étiquette</Texte>
            ) : null}
          </View>
        ))}
        {ordre.length === 0 ? (
          <Texte testID="allergenes-aucun" style={{ marginTop: 8, fontSize: 16, lineHeight: 21 }}>
            {liste ? 'Aucun repéré dans les ingrédients.' : 'Pas encore relevés pour cette recette.'}
          </Texte>
        ) : null}
      </View>
      <Texte testID="allergenes-note" style={{ marginTop: 12, fontSize: 13, lineHeight: 18, color: DOUX }}>
        {liste ? 'Cette liste t’aide, mais ne remplace pas la lecture des étiquettes.' : 'Lis les étiquettes de tes produits.'}
      </Texte>
    </View>
  );
}
