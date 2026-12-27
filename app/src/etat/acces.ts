import { MODE_TEST } from '@/donnees/reglages';
import { semaineFermee } from '@/logique/acces';

import { suivreAbonnement, venteOuverte } from './abonnement';
import { noterAbonne, useEtat } from './magasin';

/** Vrai quand la semaine et les courses demandent l'abonnement. */
export function useSemaineFermee(): boolean {
  const abonne = useEtat((e) => e.abonne);
  return semaineFermee({ modeTest: MODE_TEST, vente: venteOuverte(), abonne });
}

/** À appeler une fois au lancement : relit l'abonnement, puis suit ses changements (fin, remboursement). */
export function demarrerAcces() {
  suivreAbonnement(noterAbonne);
}
