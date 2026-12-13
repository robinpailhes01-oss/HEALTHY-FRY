// Le catalogue : les fiches de data/recettes/ mises en forme pour l'app.

import { CURATION, DINERS } from '@/donnees/curation';
import brut from '@/donnees/recettes.gen.json';

import { contenu, type Regime } from './regimes';
import { ecrireDuree, ecrireTemperature, lireDuree, lireTemperature, type Duree } from './temps';

export type Ingredient = { nom: string; quantite: string };

export type Recette = {
  id: string;
  titre: string;
  /** Le début du titre, pour l'en-tête de la cuisson. */
  titreCourt: string;
  categorie: string;
  /** Tel qu'écrit dans la fiche, ou null si la fiche ne le dit pas. */
  portions: string | null;
  ingredients: Ingredient[];
  ingredientsBruts: string[];
  etapes: string[];
  /** Les lignes « Résultat : … » de la fiche : une remarque, pas une étape. */
  notes: string[];
  temperature: number | null;
  duree: Duree | null;
  photo: number | null;
  contient: Regime[];
  diner: boolean;
  /** Une fiche qu'on peut cuisiner : étapes, température et temps connus. */
  cuisinable: boolean;
};

type Brute = (typeof brut)[number];

const UNITES: [RegExp, string][] = [
  [/^(?:c\.?\s?à\.?\s?s\.?|càs|cs)$/i, 'c. à s.'],
  [/^(?:c\.?\s?à\.?\s?c\.?|càc|cc)$/i, 'c. à c.'],
];

function majuscule(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** « 300 g de crevettes » → Crevettes · 300 g. Ce qui ne commence pas par un chiffre reste tel quel. */
export function lireIngredient(texte: string): Ingredient {
  const t = texte.trim();
  const m = t.match(
    /^(\d+(?:[.,]\d+)?(?:\s?\/\s?\d+)?|½|¼|¾)\s*(kg|g|ml|cl|l|c\.?\s?à\.?\s?[sc]\.?|càs|càc|cs|cc)?\s+(?:de\s+|d[’']\s*)?(.+)$/i,
  );
  if (!m) return { nom: majuscule(t), quantite: '' };
  const [, nombre, unite, reste] = m;
  let u = unite ?? '';
  for (const [motif, propre] of UNITES) if (motif.test(u)) u = propre;
  return { nom: majuscule(reste.trim()), quantite: u ? `${nombre} ${u}` : nombre };
}

/** Petite toilette typographique : « 180°C » → « 180 °C ». Le sens ne change pas. */
function typo(texte: string): string {
  return texte.replace(/(\d)\s?°\s?C/g, '$1 °C').trim();
}

function titrePropre(titre: string): string {
  return titre.replace(/\s*&\s*/g, ' et ').replace(/\s+/g, ' ').trim();
}

function preparer(r: Brute, auMoinsUnType: boolean): Recette {
  const fiche = CURATION[r.id] ?? {};
  const titre = fiche.titre ?? titrePropre(r.titre);
  const temperature = lireTemperature(r.temperature);
  const duree = lireDuree(r.temps_cuisson);
  const etapesBrutes = r.etapes as string[];
  const estNote = (e: string) => /^résultat\s*:/i.test(e.trim());
  const cuisinable = r.complete && temperature !== null && duree !== null && etapesBrutes.length > 0;
  const type = r.type_repas as string | null;
  const diner = auMoinsUnType ? /d[iî]ner/i.test(type ?? '') : DINERS.includes(r.id);
  return {
    id: r.id,
    titre,
    titreCourt: titre.split(/,| et | au | aux /)[0].trim(),
    categorie: r.categorie,
    portions: r.portions ?? null,
    ingredients: (r.ingredients as string[]).map(lireIngredient),
    ingredientsBruts: r.ingredients as string[],
    etapes: etapesBrutes.filter((e) => !estNote(e)).map(typo),
    notes: etapesBrutes.filter(estNote).map((e) => e.replace(/^résultat\s*:\s*/i, '').trim()),
    temperature,
    duree,
    photo: fiche.photo ?? null,
    contient: contenu(r.titre, r.ingredients as string[]),
    diner: diner && cuisinable,
    cuisinable,
  };
}

const auMoinsUnType = brut.some((r) => r.type_repas);

export const RECETTES: Recette[] = brut.map((r) => preparer(r, auMoinsUnType));

const PAR_ID = new Map(RECETTES.map((r) => [r.id, r]));

export function recette(id: string | undefined | null): Recette | undefined {
  return id ? PAR_ID.get(id) : undefined;
}

/** Les dîners, ceux de la maquette d'abord. */
export const LES_DINERS: Recette[] = RECETTES.filter((r) => r.diner).sort((a, b) => {
  const ia = DINERS.indexOf(a.id);
  const ib = DINERS.indexOf(b.id);
  return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
});

/** « 180 °C · 10 min » */
export function resume(r: Recette): string {
  const t = r.temperature !== null ? ecrireTemperature(r.temperature) : null;
  const d = r.duree ? ecrireDuree(r.duree) : null;
  return [t, d].filter(Boolean).join(' · ');
}

/** Coupe le titre après la première virgule, comme sur la maquette. */
export function titreSurDeuxLignes(titre: string): string {
  return titre.replace(', ', ',\n');
}
