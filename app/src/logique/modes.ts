// Le mode à choisir sur l'airfryer, selon la marque donnée dans les questions.
// Les noms viennent des modes d'emploi ou des pages officielles des fabricants : voir donnees/modes-airfryer.json,
// où chaque nom a l'adresse de sa source. Aucun nom inventé : sans source, on affiche le texte générique.
// Un seul mode par marque pour l'instant (la cuisson à air chaud), le même pour toutes les recettes.

import donnees from '@/donnees/modes-airfryer.json';

export type FicheMode = {
  /** Le nom de la marque tel qu'on l'écrit dans une phrase. */
  marque: string;
  /** Le nom du mode, écrit comme sur la machine. null = pas de nom sourcé. */
  mode: string | null;
  /** L'adresse où ce nom a été lu. null tant que la marque est « à compléter ». */
  source: string | null;
  statut: 'sourcé' | 'à compléter';
  /** Ce qu'il faut savoir : gammes qui diffèrent, ce qui reste à vérifier. */
  note: string;
};

export const MODE_GENERIQUE: string = donnees.generique;
export const MODES: Record<string, FicheMode> = donnees.marques as Record<string, FicheMode>;

export type Mode = {
  /** La marque à citer, ou null si on ne la connaît pas ou si son mode n'est pas sourcé. */
  marque: string | null;
  /** Le nom à afficher après « mode ». */
  nom: string;
  /** Vrai quand c'est le texte générique. */
  generique: boolean;
};

/** Le mode pour une marque choisie dans les questions (« ninja », « autre », null…). */
export function modePour(cleMarque: string | null | undefined): Mode {
  const fiche = cleMarque ? MODES[cleMarque] : undefined;
  if (!fiche || fiche.statut !== 'sourcé' || !fiche.mode || !fiche.source) {
    return { marque: null, nom: MODE_GENERIQUE, generique: true };
  }
  return { marque: fiche.marque, nom: fiche.mode, generique: false };
}

/** « mode Air Fry » : la forme courte, pour le cadran de cuisson. */
export function modeCourt(cleMarque: string | null | undefined): string {
  return `mode ${modePour(cleMarque).nom}`;
}

/** « Sur ton Ninja : mode Air Fry », ou « Mode cuisson à air chaud » quand on ne sait pas. */
export function phraseMode(cleMarque: string | null | undefined): string {
  const m = modePour(cleMarque);
  return m.marque ? `Sur ton ${m.marque} : mode ${m.nom}` : `Mode ${m.nom}`;
}

/** « Le bon mode pour ton Ninja », ou « pour ton airfryer » quand on ne peut pas citer la marque. */
export function promesseMode(cleMarque: string | null | undefined): string {
  return `Le bon mode pour ton ${modePour(cleMarque).marque ?? 'airfryer'}`;
}

/** Les marques dont le mode n'a pas encore de source. */
export function marquesACompleter(): string[] {
  return Object.values(MODES)
    .filter((f) => f.statut !== 'sourcé')
    .map((f) => f.marque);
}
