import { Alert, Platform } from 'react-native';

import { choisirMesure } from '@/etat/magasin';

const TITRE = 'Nous aider à améliorer l’app ?';
const MESSAGE = 'Oui : nous voyons ton parcours dans l’app, sans ton nom. Non : seulement des totaux anonymes. Tu peux changer d’avis dans l’onglet Courses.';

/** La petite fenêtre du système, avant toute mesure (choix de Robin du 27/12/2026 : pas de page entière). */
export function demanderAccord(ensuite: () => void) {
  const repondre = (choix: 'oui' | 'non') => {
    choisirMesure(choix);
    ensuite();
  };
  // Dans le navigateur, la boîte de dialogue du système n'existe pas : on prend celle du navigateur.
  if (Platform.OS === 'web') {
    repondre(window.confirm(`${TITRE}\n\n${MESSAGE}`) ? 'oui' : 'non');
    return;
  }
  Alert.alert(TITRE, MESSAGE, [
    { text: 'Non merci', onPress: () => repondre('non') },
    { text: 'Oui', onPress: () => repondre('oui') },
  ]);
}
