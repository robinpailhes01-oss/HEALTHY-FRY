// Le mode à choisir sur l'airfryer, selon la marque donnée dans les questions.
// Les noms viennent des modes d'emploi ou des pages officielles des fabricants : voir donnees/modes-airfryer.json,
// où chaque nom a l'adresse de sa source. Aucun nom inventé : sans source, on affiche le texte générique.
// Un seul mode par marque pour l'instant (la cuisson à air chaud), le même pour toutes les recettes.
// Aucun temps ni température ne change selon la marque : seul le nom du mode change.

import donnees from '@/donnees/modes-airfryer.json';

/**
 * - « sourcé » : le nom du mode a été lu dans une source officielle.
 * - « sans mode » : la source officielle montre qu'il n'y a pas de mode à choisir (on règle température et temps).
 * - « à compléter » : pas de source vérifiée ; l'app affiche le texte générique.
 */
export type Statut = 'sourcé' | 'sans mode' | 'à compléter';

export type FicheMode = {
  /** Le nom de la marque tel qu'on l'écrit dans une phrase. */
  marque: string;
  /** Le nom du mode, écrit comme dans le mode d'emploi. null = pas de nom. */
  mode: string | null;
  /** L'adresse où l'information a été lue. null tant que la marque est « à compléter ». */
  source: string | null;
  statut: Statut;
  /** Ce qu'il faut savoir : gammes qui diffèrent, ce qui reste à vérifier. */
  note: string;
};

export const MODE_GENERIQUE: string = donnees.generique;
export const MODES: Record<string, FicheMode> = donnees.marques as Record<string, FicheMode>;

export type Mode =
  /** Un nom de mode sourcé : « Sur ton Ninja : mode Air Fry ». */
  | { genre: 'nomme'; marque: string; nom: string }
  /** La marque n'a pas de mode à choisir : « Sur ton Philips : pas de mode à choisir ». */
  | { genre: 'sans-mode'; marque: string }
  /** On ne sait pas : « Mode cuisson à air chaud », sans citer de marque. */
  | { genre: 'generique'; nom: string };

/** Le mode pour une marque choisie dans les questions (« ninja », « autre », null…). */
export function modePour(cleMarque: string | null | undefined): Mode {
  const fiche = cleMarque ? MODES[cleMarque] : undefined;
  // Sans adresse de source, on n'affirme rien sur la machine.
  if (fiche?.source) {
    if (fiche.statut === 'sourcé' && fiche.mode) return { genre: 'nomme', marque: fiche.marque, nom: fiche.mode };
    if (fiche.statut === 'sans mode') return { genre: 'sans-mode', marque: fiche.marque };
  }
  return { genre: 'generique', nom: MODE_GENERIQUE };
}

/** « mode Air Fry » : la forme courte, pour le cadran de cuisson. */
export function modeCourt(cleMarque: string | null | undefined): string {
  const m = modePour(cleMarque);
  return m.genre === 'sans-mode' ? 'pas de mode à choisir' : `mode ${m.nom}`;
}

/** « Sur ton Ninja : mode Air Fry », ou « Mode cuisson à air chaud » quand on ne sait pas. */
export function phraseMode(cleMarque: string | null | undefined): string {
  const m = modePour(cleMarque);
  if (m.genre === 'nomme') return `Sur ton ${m.marque} : mode ${m.nom}`;
  if (m.genre === 'sans-mode') return `Sur ton ${m.marque} : pas de mode à choisir`;
  return `Mode ${m.nom}`;
}

/**
 * Ce qu'on promet sur le mode : « Le bon mode pour ton Ninja », « pour ton airfryer » quand on ne peut pas
 * citer la marque, et rien (null) quand la marque n'a pas de mode à choisir.
 */
export function promesseMode(cleMarque: string | null | undefined): string | null {
  const m = modePour(cleMarque);
  if (m.genre === 'sans-mode') return null;
  return `Le bon mode pour ton ${m.genre === 'nomme' ? m.marque : 'airfryer'}`;
}

/** Les marques dont le mode n'a pas encore de source. */
export function marquesACompleter(): string[] {
  return Object.values(MODES)
    .filter((f) => f.statut === 'à compléter')
    .map((f) => f.marque);
}
