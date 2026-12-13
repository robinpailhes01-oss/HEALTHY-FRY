import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Assiette } from '@/composants/Assiette';
import { Fond } from '@/composants/Fond';
import { Page } from '@/composants/Page';
import { Segments } from '@/composants/Segments';
import { Etiquette, Texte, Titre } from '@/composants/Texte';
import { RECETTES, resume } from '@/logique/recettes';
import { creme, DOUX, SERIF } from '@/theme';

type Genre = 'salé' | 'sucré';

const CUISINABLES = RECETTES.filter((r) => r.cuisinable);

/** L'onglet « Recettes » : toutes les fiches qu'on peut cuisiner (cet écran n'existe pas dans la maquette). */
export default function Recettes() {
  const [genre, setGenre] = useState<Genre>('salé');
  const liste = CUISINABLES.filter((r) => r.categorie === genre);

  return (
    <Page defile sousOnglets haut={62} bas={30} fond={<Fond x={0.8} y={0.236} rx={0.9} ry={0.315} />}>
      <Etiquette>Recettes</Etiquette>
      <Titre taille={42} interligne={1.02} style={{ marginTop: 8, letterSpacing: -1.26 }} accessibilityRole="header">
        {'Le carnet,\nà l’airfryer.'}
      </Titre>
      <Texte style={{ marginTop: 12, fontSize: 15, lineHeight: 21, color: DOUX }}>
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
      <View style={{ marginTop: 10 }}>
        {liste.map((r) => (
          <Pressable
            key={r.id}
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
              <Texte style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 21.5 }}>{r.titre}</Texte>
              <Texte style={{ marginTop: 3, fontSize: 13, color: DOUX }}>{resume(r)}</Texte>
            </View>
          </Pressable>
        ))}
      </View>
    </Page>
  );
}
