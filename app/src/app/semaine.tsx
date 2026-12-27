import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { BoutonAction } from '@/composants/BoutonAction';
import { Fond } from '@/composants/Fond';
import { Page } from '@/composants/Page';
import { Texte } from '@/composants/Texte';
import { VueSemaine } from '@/composants/VueSemaine';
import { suivre } from '@/etat/mesure';
import { DOUX } from '@/theme';

/** La semaine, telle qu'on la découvre à la fin du questionnaire. */
export default function Semaine() {
  useEffect(() => suivre({ nom: 'semaine_vue' }), []);
  return (
    <Page defile haut={62} bas={30} fond={<Fond x={0.8} y={0.236} rx={0.9} ry={0.315} />}>
      <VueSemaine liste="apercu" />
      <View style={{ marginTop: 30 }}>
        <BoutonAction glisser testID="garder-ma-semaine" libelle="Garder ma semaine" onPress={() => router.push('/offre')} />
      </View>
      <Texte style={{ marginTop: 12, textAlign: 'center', fontSize: 13, color: DOUX }}>Cette première semaine est offerte.</Texte>
    </Page>
  );
}
