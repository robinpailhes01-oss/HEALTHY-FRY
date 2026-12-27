import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { CREME, DOUX, sans } from '@/theme';

import { BoutonAction } from './BoutonAction';
import { Fond } from './Fond';
import { CocheFine } from './Icones';
import { Page } from './Page';
import { Texte, Titre } from './Texte';

/** À la place de « Ce soir » et de « Courses » pour quelqu'un qui n'est pas abonné. */
export function SemaineFermee({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <Page defile sousOnglets haut={88} bas={30} fond={<Fond x={0.76} y={0.3} rx={0.7} ry={0.38} />} style={{ flexGrow: 1 }}>
      <Titre taille={48} interligne={1} accessibilityRole="header">
        {titre}
      </Titre>
      <Texte style={{ marginTop: 16, fontSize: 16, lineHeight: 23, color: DOUX }}>
        Ta semaine et ta liste de courses font partie de l’abonnement. Les recettes et la cuisson restent gratuites.
      </Texte>
      <View style={{ marginTop: 26, gap: 12 }}>
        {['Un menu neuf chaque semaine', 'Ta liste de courses, déjà regroupée'].map((b) => (
          <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <CocheFine />
            <Texte style={[{ flex: 1, fontSize: 15 }, sans('500')]}>{b}</Texte>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 'auto', paddingTop: 32, gap: 6 }}>
        <BoutonAction testID="voir-offre" libelle="Voir l’offre" onPress={() => router.push('/offre')} />
        <Pressable
          testID="voir-recettes"
          accessibilityRole="button"
          onPress={() => router.navigate('/recettes')}
          style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Texte style={[{ fontSize: 15, color: CREME }, sans('500')]}>Voir les recettes gratuites</Texte>
        </Pressable>
      </View>
      {children}
    </Page>
  );
}
