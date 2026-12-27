import { Alert } from 'react-native';

import type { Issue } from '@/etat/abonnement';

// Ce qu'on dit quand l'achat ou la restauration n'aboutit pas. Une annulation ne dit rien.
const MESSAGES: Partial<Record<Issue, [string, string]>> = {
  attente: ['Achat en attente', 'Il doit encore être validé. Ton abonnement s’activera ensuite.'],
  rien: ['Aucun abonnement trouvé', 'Vérifie que tu utilises le même compte Apple que lors de l’achat.'],
  erreur: ['Ça n’a pas marché', 'Vérifie ta connexion, puis réessaie.'],
};

/** Affiche le message qui va avec, s'il y en a un. */
export function direIssue(issue: Issue) {
  const message = MESSAGES[issue];
  if (message) Alert.alert(...message);
}
