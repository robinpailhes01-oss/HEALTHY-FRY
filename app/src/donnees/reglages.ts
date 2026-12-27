// Les réglages de l'app qu'on change à un seul endroit.
// Chaque ligne est une décision : la changer ici suffit, rien d'autre n'est à toucher dans le code.

/**
 * Les niveaux de preuve des recettes de la banque qui ont le droit d'entrer dans les menus de la semaine,
 * dans l'ordre de préférence. Les recettes « aucune » (sans avis de cuisiniers) restent visibles dans
 * l'onglet Recettes mais n'entrent pas dans les menus.
 * Recommandation du QG du 14/12/2026, à confirmer par Robin.
 */
export const NIVEAUX_DES_MENUS: string[] = ['notée par des cuisiniers', 'notée, sous la barre'];

/**
 * Les niveaux de preuve qui affichent un badge avec la note et le nombre d'avis de la fiche d'origine.
 * Décision de Robin du 14/12/2026 : seulement « notée par des cuisiniers ». Rien sur les autres niveaux,
 * ni badge ni mention négative. On n'écrit jamais « testée » ni « validée par nous » : personne chez nous
 * n'a encore cuisiné ces plats.
 */
export const NIVEAUX_AVEC_BADGE: string[] = ['notée par des cuisiniers'];

/**
 * Les dîners « maison » (les 72 fiches d'origine, dont les 8 qui ont une photo) dans les menus ?
 * Non pour l'instant : ces fiches ne disent pas pour combien de personnes elles sont écrites, donc
 * ni les portions ni la liste de courses ne peuvent suivre. Elles restent dans l'onglet Recettes.
 */
export const MAISON_DANS_LES_MENUS = false;

/** Pas plus de tant de plats de la même famille (poulet, poisson…) dans une semaine, quand c'est possible. */
export const MAX_PAR_FAMILLE = 2;

/**
 * Le nombre de personnes de départ selon la réponse « Tu cuisines pour combien ? ».
 * « 3 à 4 » part sur 4 et « 5 et plus » sur 5 : le client ajuste ensuite avec − et +.
 */
export const PERSONNES_DU_FOYER: Record<string, number> = {
  solo: 1,
  deux: 2,
  'trois-quatre': 4,
  'cinq-plus': 5,
};

export const PERSONNES_MIN = 1;
export const PERSONNES_MAX = 12;

/**
 * La période de test : la semaine et les courses restent ouvertes sans abonnement, et les totaux anonymes portent
 * la marque « version de test ». À passer à false avant la sortie.
 */
export const MODE_TEST = true;

/**
 * L'adresse de la page de confidentialité. Vide : la page n'est pas encore en ligne, le lien ne s'affiche pas.
 * Obligatoire avant la sortie : un test échoue si MODE_TEST passe à false sans adresse.
 */
export const PAGE_CONFIDENTIALITE: string = '';

/** La page d'Apple où l'on arrête ou change un abonnement. */
export const PAGE_ABONNEMENTS = 'https://apps.apple.com/account/subscriptions';

/** Les conditions d'utilisation : le contrat de licence standard d'Apple (choix de Robin du 13/12/2026). */
export const PAGE_CONDITIONS = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

/** Ce qu'on suppose déjà dans le placard : jamais dans la liste de courses. */
export const PLACARD = ['sel', 'poivre', "huile d'olive", 'eau'];
