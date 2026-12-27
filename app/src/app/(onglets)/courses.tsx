import { View } from 'react-native';

import { BoutonReglages } from '@/composants/BoutonReglages';
import { Fond } from '@/composants/Fond';
import { Page } from '@/composants/Page';
import { SemaineFermee } from '@/composants/SemaineFermee';
import { VueSemaine } from '@/composants/VueSemaine';
import { useSemaineFermee } from '@/etat/acces';

/** L'onglet « Courses » : la semaine entière et sa liste de courses, comme le lien de la maquette. */
export default function Courses() {
  if (useSemaineFermee()) return <SemaineFermee titre={'Une seule liste\nde courses'} />;
  return (
    <Page defile sousOnglets haut={62} bas={30} fond={<Fond x={0.8} y={0.236} rx={0.9} ry={0.315} />}>
      <View>
        <VueSemaine liste="complete" />
        <BoutonReglages style={{ right: 0, top: -8 }} />
      </View>
    </Page>
  );
}
