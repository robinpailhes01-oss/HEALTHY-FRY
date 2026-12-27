import { Fond } from '@/composants/Fond';
import { Page } from '@/composants/Page';
import { ReglageMesure } from '@/composants/ReglageMesure';
import { RecommencerTest } from '@/composants/RecommencerTest';
import { VueSemaine } from '@/composants/VueSemaine';

/** L'onglet « Courses » : la semaine entière et sa liste de courses, comme le lien de la maquette. */
export default function Courses() {
  return (
    <Page defile sousOnglets haut={62} bas={30} fond={<Fond x={0.8} y={0.236} rx={0.9} ry={0.315} />}>
      <VueSemaine liste="complete" />
      <ReglageMesure />
      <RecommencerTest />
    </Page>
  );
}
