// La liste de courses : les ingrédients des 7 dîners, sans doublon, rangés par rayon.
// Les quantités ne sont pas additionnées pour l'instant : les fiches n'ont pas toutes des quantités chiffrées.

import type { Recette } from './recettes';

export type Rayon = { nom: string; articles: string[] };

export const RAYONS = ['Boucherie et poisson', 'Fruits et légumes', 'Crèmerie et épicerie'] as const;

/** Ce qu'on suppose déjà dans le placard : pas dans la liste. */
export const PLACARD = ['sel', 'poivre', "huile d'olive", "huile d'olives"];

const BOUCHERIE = [
  'saumon', 'poulet', 'porc', 'filet mignon', 'crevette', 'viande', 'bacon', 'jambon', 'escalope', 'boeuf',
  'gambas', 'crabe', 'veau', 'canard', 'lardon', 'thon', 'dinde', 'cabillaud',
];
const PRIMEUR = [
  'citron', 'potimarron', 'ail', 'oignon', 'persil', 'thym', 'romarin', 'aneth', 'courgette', 'carotte',
  'patate', 'pomme', 'brocoli', 'poivron', 'champignon', 'avocat', 'epinard', 'herbes', 'figue', 'poire',
  'tomate', 'concombre', 'fruits rouges', 'banane', 'orange', 'basilic', 'ciboulette', 'legume', 'ananas',
];

function simple(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[’]/g, "'")
    .trim();
}

function contientMot(texte: string, mots: string[]): boolean {
  const t = ' ' + texte.replace(/'/g, ' ') + ' ';
  return mots.some((m) => new RegExp(`[^a-z]${m}s?[^a-z]`).test(t));
}

export function rayonDe(article: string): (typeof RAYONS)[number] {
  const t = simple(article);
  if (contientMot(t, BOUCHERIE)) return 'Boucherie et poisson';
  if (contientMot(t, PRIMEUR)) return 'Fruits et légumes';
  return 'Crèmerie et épicerie';
}

const AVANT = /^(?:jus d['’]un demi-|jus d['’]un |jus de |gousses? d['’]|branches? de |feuilles de |brins? de )/i;
const APRES = /\s+(?:haché|hachée|fondu|frais|râpées?|cuits?)$/i;

/** « Jus d'un demi-citron » → « citron », « gousses d'ail » → « ail », « beurre fondu » → « beurre ». */
export function aAcheter(nom: string): string {
  return nom.trim().replace(AVANT, '').replace(APRES, '').trim();
}

/** « Romarin, sel, poivre » → ['romarin'] ; « 300 g de crevettes » → ['crevettes']. */
function articles(r: Recette): string[] {
  return r.ingredients
    .flatMap((i) => i.nom.split(/\s*,\s*/))
    .map(aAcheter)
    .filter((a) => a && !PLACARD.includes(simple(a)));
}

export function listeDeCourses(plats: Recette[]): Rayon[] {
  const vus = new Set<string>();
  const parRayon = new Map<string, string[]>(RAYONS.map((r) => [r, []]));
  for (const plat of plats) {
    for (const a of articles(plat)) {
      const cle = simple(a).replace(/s$/, '');
      if (vus.has(cle)) continue;
      vus.add(cle);
      parRayon.get(rayonDe(a))!.push(a.charAt(0).toLowerCase() + a.slice(1));
    }
  }
  return RAYONS.map((nom) => ({ nom, articles: parRayon.get(nom)! })).filter((r) => r.articles.length);
}

/** « Pavé de saumon, tortillas, miel » : une phrase par rayon, première lettre en majuscule. */
export function phraseRayon(r: Rayon): string {
  const t = r.articles.join(', ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
