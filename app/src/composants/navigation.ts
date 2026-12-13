import { router } from 'expo-router';

/** Revient à l'écran d'avant ; s'il n'y en a pas (lien ouvert directement), retourne au départ. */
export function retour() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Fin du tunnel : on vide la pile des écrans et on arrive sur « Ce soir ». */
export function entrerDansLApp() {
  if (router.canDismiss()) router.dismissAll();
  router.replace('/(onglets)');
}
