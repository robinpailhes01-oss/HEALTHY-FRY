// Le catalogue : les fiches de data/recettes/ mises en forme pour l'app.
// Deux origines : « maison » (les 72 fiches de départ) et « banque » (les dîners avec quantités pour 2).

import { CURATION } from '@/donnees/curation';
import { PHOTOS_BANQUE } from '@/donnees/photos-banque';
import brut from '@/donnees/recettes.gen.json';

import type { Detail } from './portions';
import { contenu, contenuEcrit, EN_ATTENTE, type Allergene, type Regime } from './regimes';
import { dureeTotale, ecrireDuree, ecrireTemperatures, lirePhases, lireTemperatures, type Duree } from './temps';

export type Ingredient = { nom: string; quantite: string };

export type Famille = 'poulet' | 'poisson' | 'végétarien' | 'porc' | 'bœuf' | 'autre';
const FAMILLES: Famille[] = ['poulet', 'poisson', 'végétarien', 'porc', 'bœuf', 'autre'];

export type Recette = {
  id: string;
  origine: 'maison' | 'banque';
  titre: string;
  /** Le début du titre, pour l'en-tête de la cuisson. */
  titreCourt: string;
  categorie: string;
  /** La famille écrite dans la fiche : elle sert au tri et à l'assiette sans photo. */
  famille: Famille | null;
  /** Le niveau de preuve écrit par la banque. Jamais affiché pour l'instant. */
  preuve: string | null;
  /** La note de la fiche d'origine (sur 5), le nombre d'avis qui va avec, et le site où on la lit. */
  note: number | null;
  avis: number | null;
  siteNote: string | null;
  /** Tel qu'écrit dans la fiche, ou null si la fiche ne le dit pas. */
  portions: string | null;
  /** Pour combien de personnes la fiche est écrite, quand elle le dit (« 2 personnes » → 2). */
  personnes: number | null;
  /** Les ingrédients lus dans le texte de la fiche (fiches d'origine). */
  ingredients: Ingredient[];
  /** Les ingrédients avec leur quantité chiffrée et leur rayon (fiches de la banque), sinon null. */
  detail: Detail[] | null;
  /** Les allergènes écrits dans la fiche, ou null s'ils n'ont pas été relevés (fiches d'origine). */
  allergenes: Allergene[] | null;
  etapes: string[];
  /** Les remarques de la fiche : « Résultat : … », ou ce qu'il faut savoir sur la cuisson. */
  notes: string[];
  /** La première température à régler, ou null. */
  temperature: number | null;
  /** Toutes les températures de la fiche, dans l'ordre. */
  temperatures: number[];
  /** Les temps de cuisson, dans l'ordre : « 15 min + 5 à 10 min » → deux temps. */
  phases: Duree[];
  /** Le temps de cuisson en tout (la somme des temps), ou null. */
  duree: Duree | null;
  /** Les minutes de préparation écrites en tête de la fiche (sans marinade ni repos), ou null. */
  preparation: number | null;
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

export function majuscule(s: string): string {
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

/** Ce qu'on lit de chaque ingrédient : son nom et sa précision. */
export function lignesDe(detail: Detail[]): string[] {
  return detail.map((i) => (i.precision ? `${i.nom} (${i.precision})` : i.nom));
}

/** Les allergènes écrits dans la fiche, plus ceux qu'elle a oubliés (voir EN_ATTENTE). null : pas relevés. */
function allergenesDe(r: Brute): Allergene[] | null {
  if (!r.allergenes) {
    if (r.origine === 'banque') throw new Error(`Pas d'allergènes écrits pour ${r.id}`);
    return null;
  }
  const ecrits = r.allergenes as Allergene[];
  const oubli = EN_ATTENTE[r.id];
  return oubli && !ecrits.some((a) => a.allergene === oubli.allergene) ? [...ecrits, oubli] : ecrits;
}

function preparer(r: Brute): Recette {
  const fiche = CURATION[r.id] ?? {};
  const titre = fiche.titre ?? titrePropre(r.titre);
  const temperatures = lireTemperatures(r.temperature) ?? [];
  const phases = lirePhases(r.temps_cuisson) ?? [];
  const etapesBrutes = r.etapes as string[];
  const estNote = (e: string) => /^résultat\s*:/i.test(e.trim());
  const cuisinable = r.complete && temperatures.length > 0 && phases.length > 0 && etapesBrutes.length > 0;
  const detail = (r.detail as Detail[] | null) ?? null;
  const famille = FAMILLES.includes(r.famille as Famille) ? (r.famille as Famille) : null;
  const allergenes = allergenesDe(r);
  const personnes = r.portions?.match(/^(\d+)\s+personnes?$/i);
  const preparation = r.temps_preparation?.match(/^(\d+)\s*min/i);
  const notes = etapesBrutes.filter(estNote).map((e) => e.replace(/^résultat\s*:\s*/i, '').trim());
  if (r.note_cuisson) notes.push(typo(r.note_cuisson));
  return {
    id: r.id,
    origine: r.origine === 'banque' ? 'banque' : 'maison',
    titre,
    titreCourt: titre.split(/,| et | au | aux /)[0].trim(),
    categorie: r.categorie,
    famille,
    preuve: r.preuve ?? null,
    note: r.note ?? null,
    avis: r.avis ?? null,
    siteNote: r.site_note ?? null,
    portions: r.portions ?? null,
    personnes: personnes ? Number(personnes[1]) : null,
    ingredients: (r.ingredients as string[]).map(lireIngredient),
    detail,
    allergenes,
    etapes: etapesBrutes.filter((e) => !estNote(e)).map(typo),
    notes,
    temperature: temperatures[0] ?? null,
    temperatures,
    phases,
    duree: phases.length ? dureeTotale(phases) : null,
    preparation: preparation ? Number(preparation[1]) : null,
    photo: fiche.photo ?? PHOTOS_BANQUE[r.id] ?? null,
    contient: detail
      ? contenuEcrit(famille, lignesDe(detail), allergenes ?? [])
      : contenu(r.titre, r.ingredients as string[]),
    diner: /^d[iî]ner$/i.test(r.type_repas ?? '') && cuisinable,
    cuisinable,
  };
}

export const RECETTES: Recette[] = brut.map(preparer);

const PAR_ID = new Map(RECETTES.map((r) => [r.id, r]));

export function recette(id: string | undefined | null): Recette | undefined {
  return id ? PAR_ID.get(id) : undefined;
}

/** Tous les dîners qu'on peut cuisiner (le choix de ceux qui entrent dans les menus est dans logique/semaine). */
export const LES_DINERS: Recette[] = RECETTES.filter((r) => r.diner);

/** « 180 °C · 10 min » ; avec deux températures : « 200 °C puis 180 °C · 35 min ». */
export function resume(r: Recette): string {
  const t = r.temperatures.length ? ecrireTemperatures(r.temperatures) : null;
  const d = r.duree ? ecrireDuree(r.duree) : null;
  return [t, d].filter(Boolean).join(' · ');
}

/** Coupe le titre après la première virgule, comme sur la maquette. */
export function titreSurDeuxLignes(titre: string): string {
  return titre.replace(', ', ',\n');
}
