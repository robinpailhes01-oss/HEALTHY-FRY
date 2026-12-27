import { Fond } from '@/composants/Fond';
import { Page } from '@/composants/Page';
import { ReglageMesure } from '@/composants/ReglageMesure';
import { RecommencerTest } from '@/composants/RecommencerTest';
import { SemaineFermee } from '@/composants/SemaineFermee';
import { VueSemaine } from '@/composants/VueSemaine';
import { useSemaineFermee } from '@/etat/acces';

/** L'onglet « Courses » : la semaine entière et sa liste de courses, comme le lien de la maquette. */
export default function Courses() {
  // Le réglage de la mesure reste accessible sans abonnement : c'est ici qu'on dit de le trouver.
  const fermee = useSemaineFermee();
  if (fermee) {
    return (
      <SemaineFermee titre={'Une seule liste\nde courses'}>
        <ReglageMesure />
      </SemaineFermee>
    );
  }
  return (
    <Page defile sousOnglets haut={62} bas={30} fond={<Fond x={0.8} y={0.236} rx={0.9} ry={0.315} />}>
      <VueSemaine liste="complete" />
      <ReglageMesure />
      <RecommencerTest />
    </Page>
  );
}
