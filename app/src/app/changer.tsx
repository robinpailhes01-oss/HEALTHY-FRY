import { useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Assiette } from '@/composants/Assiette';
import { retour } from '@/composants/navigation';
import { Texte, Titre } from '@/composants/Texte';
import { changerPlat, useEtat } from '@/etat/magasin';
import { cran } from '@/etat/vibrations';
import { LES_DINERS, resume } from '@/logique/recettes';
import { nomDuJour, remplacants } from '@/logique/semaine';
import { creme, DOUX, SERIF } from '@/theme';

/** La feuille qui monte du bas pour choisir un autre plat. */
export default function Changer() {
  const { jour } = useLocalSearchParams<{ jour: string }>();
  const i = Number(jour);
  const semaine = useEtat((e) => e.semaine);
  const exclus = useEtat((e) => e.reponses.exclus);
  const marges = useSafeAreaInsets();

  if (!semaine || !(i >= 0 && i < semaine.plats.length)) return <View />;
  const choix = remplacants(LES_DINERS, exclus, semaine, i);

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 30, paddingBottom: 24 + marges.bottom }}>
      <Titre taille={30} accessibilityRole="header">
        {`Un autre plat\npour ${nomDuJour(semaine, i).toLowerCase()} ?`}
      </Titre>
      <Texte style={{ marginTop: 8, fontSize: 15, lineHeight: 21, color: DOUX }}>
        {choix.length ? 'Choisis-en un, ta liste de courses suit.' : 'Pas d’autre plat qui te convienne pour l’instant.'}
      </Texte>
      <View style={{ marginTop: 14 }}>
        {choix.map((r) => (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            testID={`choisir-${r.id}`}
            onPress={() => {
              cran();
              changerPlat(i, r.id);
              retour();
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: creme(0.1),
              opacity: pressed ? 0.6 : 1,
            })}>
            <Assiette recette={r} taille={58} ombre="0 8px 14px rgba(0,0,0,0.35)" />
            <View style={{ flex: 1 }}>
              <Texte style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 21.5 }}>{r.titre}</Texte>
              <Texte style={{ marginTop: 3, fontSize: 13, color: DOUX }}>
                {resume(r)}
                {semaine.plats.includes(r.id) ? ' · déjà dans ta semaine' : ''}
              </Texte>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
