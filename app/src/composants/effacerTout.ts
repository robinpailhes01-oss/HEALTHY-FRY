import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';

import { lireEtat, noterAbonne, toutEffacer } from '@/etat/magasin';

const TITRE = 'Tout effacer ?';
const MESSAGE = 'Tes réponses, ta semaine et ta liste de courses seront effacées de ce téléphone. Tu repartiras du début.';

async function effacer() {
  // L'abonnement appartient au compte Apple, pas à ce téléphone : il n'est pas perdu.
  const { abonne } = lireEtat();
  await toutEffacer();
  noterAbonne(abonne);
  if (router.canDismiss()) router.dismissAll();
  // On nomme l'écran d'accueil : « / » est aussi l'adresse des onglets.
  router.replace('/bienvenue');
}

/** Demande confirmation, puis efface tout ce que le téléphone garde et ramène à l'accueil. */
export function demanderEffacement() {
  // Dans le navigateur, la boîte de dialogue du système n'existe pas : on prend celle du navigateur.
  if (Platform.OS === 'web') {
    if (window.confirm(`${TITRE}\n\n${MESSAGE}`)) void effacer();
    return;
  }
  Alert.alert(TITRE, MESSAGE, [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Tout effacer', style: 'destructive', onPress: () => void effacer() },
  ]);
}
