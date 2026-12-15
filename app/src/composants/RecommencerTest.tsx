import { router } from 'expo-router';
import { Alert, Platform, Pressable } from 'react-native';

import { MODE_TEST } from '@/donnees/reglages';
import { toutEffacer } from '@/etat/magasin';
import { DOUX } from '@/theme';

import { Texte } from './Texte';

const TITRE = 'Recommencer depuis le début ?';
const MESSAGE = 'Tes réponses, ta semaine et ta liste de courses seront effacées de ce téléphone.';

async function recommencer() {
  await toutEffacer();
  if (router.canDismiss()) router.dismissAll();
  // On nomme l'écran d'accueil : « / » est aussi l'adresse des onglets, où l'on se trouve déjà.
  router.replace('/bienvenue');
}

function demander() {
  // Dans le navigateur, la boîte de dialogue du système n'existe pas : on prend celle du navigateur.
  if (Platform.OS === 'web') {
    if (window.confirm(`${TITRE}\n\n${MESSAGE}`)) void recommencer();
    return;
  }
  Alert.alert(TITRE, MESSAGE, [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Tout effacer', style: 'destructive', onPress: () => void recommencer() },
  ]);
}

/**
 * Période de test seulement : efface tout ce que le téléphone garde et ramène à l'accueil.
 * Disparaît quand `MODE_TEST` passe à false dans donnees/reglages.
 */
export function RecommencerTest() {
  if (!MODE_TEST) return null;
  return (
    <Pressable
      testID="recommencer"
      accessibilityRole="button"
      onPress={demander}
      hitSlop={8}
      style={{ marginTop: 34, alignSelf: 'center', height: 44, justifyContent: 'center' }}>
      <Texte style={{ fontSize: 13, lineHeight: 18, color: DOUX, textDecorationLine: 'underline' }}>
        Version de test · Recommencer depuis le début
      </Texte>
    </Pressable>
  );
}
