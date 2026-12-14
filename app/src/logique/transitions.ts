// Les transitions entre les écrans : douces et courtes, et coupées quand le réglage
// « Réduire les animations » de l'iPhone est actif.

/** La durée d'une transition, en millisecondes. Demande de Robin du 14/12/2026 : entre 200 et 300. */
export const DUREE_TRANSITION = 250;

export type Passage =
  /** Les écrans du tunnel : questions, préparation, semaine. Un fondu. */
  | 'tunnel'
  /** L'ouverture d'une recette et de sa cuisson : un fondu qui monte légèrement. */
  | 'recette'
  /** L'offre : elle monte du bas, comme une feuille. */
  | 'offre'
  /** L'accueil et l'entrée dans l'app : un fondu. */
  | 'fondu';

export type Transition = {
  animation: 'fade' | 'fade_from_bottom' | 'slide_from_bottom' | 'none';
  /** Absent quand rien ne bouge. */
  animationDuration?: number;
};

const ANIMATION: Record<Passage, Transition['animation']> = {
  tunnel: 'fade',
  recette: 'fade_from_bottom',
  offre: 'slide_from_bottom',
  fondu: 'fade',
};

/** Les réglages de transition d'un écran. `reduit` : le réglage « Réduire les animations » est actif. */
export function transition(passage: Passage, reduit: boolean): Transition {
  if (reduit) return { animation: 'none' };
  return { animation: ANIMATION[passage], animationDuration: DUREE_TRANSITION };
}
