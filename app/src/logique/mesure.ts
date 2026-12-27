// Ce que l'app compte pour savoir où les gens s'arrêtent entre l'ouverture et l'achat.
// Rien de personnel : pas de nom, pas d'adresse, pas de compte. Seulement des étapes, et les réponses
// au questionnaire (foyer, marque, objectif, plats écartés, « comment tu nous as connus »).

export type Mesure =
  | { nom: 'tunnel_commence' }
  | { nom: 'question_repondue'; etape: number; question: string; reponse: string }
  | { nom: 'semaine_composee'; plats: number; photos: number }
  | { nom: 'semaine_vue' }
  | { nom: 'offre_vue' }
  | { nom: 'offre_fermee' }
  | { nom: 'essai_demande'; formule: string }
  | { nom: 'plat_change' }
  | { nom: 'recette_ouverte'; recette: string }
  | { nom: 'cuisson_lancee'; recette: string }
  | { nom: 'cuisson_finie'; recette: string }
  | { nom: 'liste_partagee' };

/** Les étapes du tunnel de vente, dans l'ordre : c'est ce qu'on lit dans l'outil de mesure. */
export const ETAPES_DU_TUNNEL: Mesure['nom'][] = ['tunnel_commence', 'question_repondue', 'semaine_vue', 'offre_vue', 'essai_demande'];

/** Sépare le nom de l'événement et ce qui l'accompagne. */
export function decrire(m: Mesure): { nom: string; details: Record<string, string | number> } {
  const { nom, ...details } = m;
  return { nom, details };
}

/** La réponse à une question, en un texte court : « ninja », « porc, lactose », « rien ». */
export function ecrireReponse(choix: string[]): string {
  return [...choix].sort().join(', ');
}
