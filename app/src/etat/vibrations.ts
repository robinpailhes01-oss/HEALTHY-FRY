// Les vibrations légères de l'iPhone. Sans effet sur le web.
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const actif = Platform.OS === 'ios' || Platform.OS === 'android';
const silence = () => {};

/** Un appui sur un bouton. */
export function touche() {
  if (actif) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(silence);
}

/** Un choix coché, un cran qui passe. */
export function cran() {
  if (actif) Haptics.selectionAsync().catch(silence);
}

/** Quelque chose est terminé : la semaine est prête, la cuisson est finie. */
export function reussite() {
  if (actif) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(silence);
}
