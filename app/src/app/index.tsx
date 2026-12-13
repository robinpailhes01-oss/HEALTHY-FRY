import { Redirect } from 'expo-router';

import { useEtat } from '@/etat/magasin';

/** Le point d'entrée : le tunnel la première fois, « Ce soir » ensuite. */
export default function Entree() {
  const tunnelFini = useEtat((e) => e.tunnelFini);
  return <Redirect href={tunnelFini ? '/(onglets)' : '/bienvenue'} />;
}
