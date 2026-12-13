import { useEffect } from 'react';

import Onglets from '@/composants/Onglets';
import { rafraichirSemaine } from '@/etat/magasin';

export default function MiseEnPageOnglets() {
  // Si la semaine gardée sur le téléphone est terminée, on en prépare une nouvelle.
  useEffect(() => {
    rafraichirSemaine();
  }, []);
  return <Onglets />;
}
