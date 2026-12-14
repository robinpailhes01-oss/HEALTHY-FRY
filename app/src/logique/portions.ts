// Les quantités d'une recette pour un autre nombre de personnes.
// Les fiches de la banque sont écrites pour 2. La température et le temps ne changent jamais ici :
// aucun temps n'est inventé pour un panier plus ou moins rempli.

import { PERSONNES_DU_FOYER, PERSONNES_MAX, PERSONNES_MIN } from '@/donnees/reglages';

export type Detail = {
  nom: string;
  /** null : « au goût », pas de nombre dans la fiche. */
  quantite: number | null;
  unite: string;
  rayon: string;
  precision?: string;
};

/** Le nombre de personnes de départ d'après la réponse « Tu cuisines pour combien ? ». */
export function personnesDuFoyer(foyer: string | null): number {
  return PERSONNES_DU_FOYER[foyer ?? 'deux'] ?? 2;
}

export function bornerPersonnes(n: number): number {
  return Math.max(PERSONNES_MIN, Math.min(PERSONNES_MAX, Math.round(n)));
}

export type Genre = 'poids' | 'cuillere' | 'piece' | 'aucun';

export function genreDe(unite: string): Genre {
  if (/^(?:g|kg|ml|cl|l)$/i.test(unite)) return 'poids';
  if (/^c\. à [sc]\.$/i.test(unite)) return 'cuillere';
  if (/^au goût$/i.test(unite)) return 'aucun';
  return 'piece';
}

const FRACTIONS: [number, string][] = [
  [1 / 8, '1/8'],
  [1 / 4, '1/4'],
  [1 / 3, '1/3'],
  [1 / 2, '1/2'],
  [2 / 3, '2/3'],
  [3 / 4, '3/4'],
];
/** Les parts qu'on sait couper en cuisine. */
const PARTS = [1 / 8, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1];

function auPlusProche(v: number, choix: number[]): number {
  return choix.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
}

const demi = (v: number) => Math.round(v * 2) / 2;

/**
 * Arrondit une quantité qui vient d'être multipliée, pour qu'elle se lise et se mesure :
 * - grammes et millilitres : à 5 près jusqu'à 100, à 10 près au-delà (à 1 près sous 10) ;
 * - cuillères : au quart sous 1 (un huitième pour les toutes petites doses), à la demie au-delà ;
 * - pièces : un ingrédient donné entier dans la fiche (1 œuf) reste entier ; un ingrédient donné
 *   en part (1/2 citron) reste en parts simples (1/4, 1/3, 1/2, 2/3, 3/4), puis à la demie.
 */
export function arrondir(valeur: number, genre: Genre, baseEntiere: boolean): number {
  if (genre === 'poids') {
    if (valeur < 10) return Math.max(1, Math.round(valeur));
    if (valeur < 100) return Math.round(valeur / 5) * 5;
    return Math.round(valeur / 10) * 10;
  }
  if (genre === 'cuillere') return valeur < 1 ? auPlusProche(valeur, [1 / 8, 1 / 4, 1 / 2, 3 / 4, 1]) : demi(valeur);
  if (baseEntiere) return Math.max(1, Math.round(valeur + 1e-9));
  return valeur < 1 ? auPlusProche(valeur, PARTS) : demi(valeur);
}

export type Quantite = { quantite: number | null; unite: string };

/** La quantité d'un ingrédient pour `personnes`, la fiche étant écrite pour `base`. */
export function pourPersonnes(d: Detail, personnes: number, base: number): Quantite {
  if (d.quantite === null) return { quantite: null, unite: d.unite };
  if (personnes === base) return { quantite: d.quantite, unite: d.unite };
  const genre = genreDe(d.unite);
  // Les kilos sont comptés en grammes pour l'arrondi (1,8 kg pour 2 → 900 g pour 1).
  const enGrammes = /^kg$/i.test(d.unite);
  const brut = ((enGrammes ? d.quantite * 1000 : d.quantite) * personnes) / base;
  const rond = arrondir(brut, genre, Number.isInteger(d.quantite));
  if (enGrammes) return rond >= 1000 ? { quantite: Math.round(rond / 100) / 10, unite: 'kg' } : { quantite: rond, unite: 'g' };
  return { quantite: rond, unite: d.unite };
}

/** 0,5 → « 1/2 », 1,5 → « 1,5 », 0,33 → « 1/3 », 250 → « 250 ». */
export function ecrireNombre(n: number): string {
  if (n < 1) {
    const [valeur, texte] = FRACTIONS.reduce((a, b) => (Math.abs(b[0] - n) < Math.abs(a[0] - n) ? b : a));
    if (Math.abs(valeur - n) < 0.02) return texte;
  }
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

const PLURIELS: Record<string, [string, string]> = {
  pincée: ['pincée', 'pincées'],
  pincées: ['pincée', 'pincées'],
  poignée: ['poignée', 'poignées'],
  poignées: ['poignée', 'poignées'],
  'grosse poignée': ['grosse poignée', 'grosses poignées'],
  'grosses poignées': ['grosse poignée', 'grosses poignées'],
  tasse: ['tasse', 'tasses'],
  tasses: ['tasse', 'tasses'],
};

/** « 300 g », « 1/2 », « 2 c. à s. », « 1 pincée ». Rien quand la fiche ne donne pas de nombre. */
export function ecrireQuantite(q: Quantite): string {
  if (q.quantite === null) return '';
  const nombre = ecrireNombre(q.quantite);
  if (/^pièces?$/i.test(q.unite)) return nombre;
  const formes = PLURIELS[q.unite.toLowerCase()];
  const unite = formes ? formes[q.quantite >= 2 ? 1 : 0] : q.unite;
  return `${nombre} ${unite}`;
}

/** Une précision qui contient un chiffre (« environ 60 g ») ne vaut que pour les quantités de la fiche. */
export function precisionPour(d: Detail, personnes: number, base: number): string | null {
  if (!d.precision) return null;
  if (personnes !== base && /\d|[½¼¾]/.test(d.precision)) return null;
  return d.precision;
}

const gens = (n: number) => `${n} ${n > 1 ? 'personnes' : 'personne'}`;

/**
 * La note sous « Ingrédients » quand on cuisine pour un autre nombre que celui de la fiche.
 * Aucun temps n'est recalculé : on dit pour combien le temps est donné, et pour une plus grande quantité
 * on renvoie aussi aux repères inscrits sur l'airfryer (rappel de Robin du 14/12/2026).
 */
export function notePortions(personnes: number, base: number): string {
  const debut = `Quantités pour ${gens(personnes)}. Temps donné pour ${gens(base)}.`;
  return personnes > base ? `${debut} Pour plus, fie-toi aussi aux repères de ton airfryer.` : debut;
}
