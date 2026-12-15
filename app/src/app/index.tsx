import { Redirect } from 'expo-router';

import { useEtat } from '@/etat/magasin';
import { questionAReposer } from '@/logique/questionnaire';

/**
 * Le point d'entrée : le tunnel la première fois, « Ce soir » ensuite.
 * Si une réponse gardée n'existe plus dans l'app, sa question est reposée, seule, avant d'entrer.
 */
export default function Entree() {
  const tunnelFini = useEtat((e) => e.tunnelFini);
  const aReposer = useEtat((e) => questionAReposer(e.reponses));
  if (!tunnelFini) return <Redirect href="/bienvenue" />;
  if (aReposer) return <Redirect href={{ pathname: '/questions/[etape]', params: { etape: String(aReposer), seule: '1' } }} />;
  return <Redirect href="/(onglets)" />;
}
