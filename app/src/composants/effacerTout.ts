import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';

import { idAbonnement } from '@/etat/abonnement';
import { lireEtat, noterAbonne, toutEffacer } from '@/etat/magasin';

const TITRE = 'Tout effacer ?';
const MESSAGE = 'Tes réponses, ta semaine et ta liste de courses seront effacées de ce téléphone. Tu repartiras du début.';

/** Ce que nous avons déjà reçu ne s'efface pas d'ici : sans ces identifiants, on ne pourrait plus nous le demander. */
async function identifiants(): Promise<string> {
  const abonnement = await idAbonnement();
  const { idMesure } = lireEtat();
  return [idMesure && `Identifiant de mesure : ${idMesure}`, abonnement && `Identifiant d’abonnement : ${abonnement}`].filter(Boolean).join('\n');
}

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
export async function demanderEffacement() {
  const ids = await identifiants();
  const message = ids ? `${MESSAGE}\n\n${ids}\n\nGarde-les si tu veux nous demander d’effacer ce que nous avons déjà reçu.` : MESSAGE;
  // Dans le navigateur, la boîte de dialogue du système n'existe pas : on prend celle du navigateur.
  if (Platform.OS === 'web') {
    if (window.confirm(`${TITRE}\n\n${message}`)) void effacer();
    return;
  }
  const montrer = (copie: boolean) =>
    Alert.alert(TITRE, message, [
      { text: 'Annuler', style: 'cancel' },
      // Toucher un bouton ferme la fenêtre du système : on la rouvre, pour pouvoir continuer.
      ...(ids ? [{ text: copie ? 'Copié' : 'Copier les identifiants', onPress: () => void Clipboard.setStringAsync(ids).then(() => montrer(true), () => montrer(false)) }] : []),
      { text: 'Tout effacer', style: 'destructive' as const, onPress: () => void effacer() },
    ]);
  montrer(false);
}
