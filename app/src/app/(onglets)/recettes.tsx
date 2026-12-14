import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Assiette } from '@/composants/Assiette';
import { BadgeNote } from '@/composants/BadgeNote';
import { Fond } from '@/composants/Fond';
import { Segments } from '@/composants/Segments';
import { Etiquette, Texte, Titre } from '@/composants/Texte';
import { RECETTES, resume } from '@/logique/recettes';
import { creme, DOUX, NUIT, SERIF } from '@/theme';

type Genre = 'salé' | 'sucré';

const CUISINABLES = RECETTES.filter((r) => r.cuisinable);

/** L'onglet « Recettes » : toutes les fiches qu'on peut cuisiner (cet écran n'existe pas dans la maquette). */
export default function Recettes() {
  const [genre, setGenre] = useState<Genre>('salé');
  const liste = CUISINABLES.filter((r) => r.categorie === genre);

  const marges = useSafeAreaInsets();

  // Plus de 200 fiches : la liste ne dessine que les lignes visibles.
  return (
    <View style={{ flex: 1, backgroundColor: NUIT }}>
      <Fond x={0.8} y={0.236} rx={0.9} ry={0.315} />
      <FlatList
        data={liste}
        keyExtractor={(r) => r.id}
        initialNumToRender={10}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          width: '100%',
          maxWidth: 480,
          alignSelf: 'center',
          paddingHorizontal: 24,
          paddingTop: 62 + Math.max(0, marges.top - 46),
          paddingBottom: 30 + Math.max(0, marges.bottom - 34) + 84,
        }}
        ListHeaderComponent={
          <View style={{ marginBottom: 10 }}>
            <Etiquette>Recettes</Etiquette>
            <Titre taille={42} interligne={1.02} style={{ marginTop: 8, letterSpacing: -1.26 }} accessibilityRole="header">
              {'Le carnet,\nà l’airfryer.'}
            </Titre>
            <Texte testID="nombre-recettes" style={{ marginTop: 12, fontSize: 15, lineHeight: 21, color: DOUX }}>
              {CUISINABLES.length} recettes, chacune avec sa température et son temps.
            </Texte>
            <View style={{ marginTop: 22 }}>
              <Segments
                titre="Type de recette"
                valeur={genre}
                onChange={setGenre}
                choix={[
                  { cle: 'salé', libelle: 'Salé' },
                  { cle: 'sucré', libelle: 'Sucré' },
                ]}
              />
            </View>
          </View>
        }
        renderItem={({ item: r }) => (
          <Pressable
            accessibilityRole="link"
            testID={`recette-${r.id}`}
            onPress={() => router.push({ pathname: '/recette/[id]', params: { id: r.id } })}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: creme(0.1),
              opacity: pressed ? 0.6 : 1,
            })}>
            <Assiette recette={r} taille={66} ombre="0 8px 14px rgba(0,0,0,0.35)" />
            <View style={{ flex: 1 }}>
              <Texte numberOfLines={2} style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 21.5 }}>
                {r.titre}
              </Texte>
              <Texte style={{ marginTop: 3, fontSize: 13, color: DOUX }}>{resume(r)}</Texte>
              <BadgeNote recette={r} style={{ marginTop: 3 }} />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}
