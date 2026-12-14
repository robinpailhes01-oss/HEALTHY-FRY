// La liste de courses : les ingrédients des dîners de la semaine, additionnés par ingrédient,
// ramenés au nombre de personnes du foyer et rangés par rayon.

import { PLACARD } from '@/donnees/reglages';

import { arrondir, ecrireNombre, ecrireQuantite } from './portions';
import { majuscule, type Recette } from './recettes';

export type Article = {
  /** L'identité de l'article : elle ne change pas quand la quantité change, la case cochée la suit. */
  cle: string;
  nom: string;
  /** « 300 g », « 3 », « 2 c. à s. » ; vide quand aucune fiche ne donne de nombre. */
  quantite: string;
};

export type Rayon = { nom: string; articles: Article[] };

/** Les rayons, dans l'ordre où on les croise dans un magasin. */
export const RAYONS = [
  'Fruits et légumes',
  'Boucherie et volaille',
  'Poissonnerie',
  'Charcuterie',
  'Crèmerie et œufs',
  'Rayon frais',
  'Boulangerie',
  'Épicerie salée',
  'Épicerie sucrée',
  'Épices et condiments',
  'Surgelés',
  'Boissons',
] as const;

const AUTRE_RAYON = 'Épicerie salée';

function simple(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[’]/g, "'")
    .trim();
}

/** « Gousses d'ail » et « gousse d'ail » sont le même article. */
export function cleArticle(nom: string): string {
  return simple(nom)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((mot) => (mot.length > 3 ? mot.replace(/[sx]$/, '') : mot))
    .join(' ');
}

const DEBUT = /^(?:un peu d['e]\s*|une? (?:filet|pointe|trait|noix) d['e]\s*|filet d['e]\s*|trait d['e]\s*|gros\s+)/;
const FIN = /\s+(?:fin|noir|blanc|moulu|du moulin|concasse|vierge extra|en spray|tiede|pour .*)$/;

/** Sel, poivre, huile d'olive : on suppose que tu en as (la liste est dans donnees/reglages). */
export function estAuPlacard(nom: string): boolean {
  let t = simple(nom).replace(DEBUT, '');
  for (let i = 0; i < 3; i++) t = t.replace(FIN, '');
  return PLACARD.map(simple).includes(t.trim());
}

// ——— Les fiches d'origine n'ont pas de rayon écrit : on le devine d'après le mot. ———

const POISSON = ['saumon', 'crevette', 'gambas', 'crabe', 'thon', 'cabillaud', 'poisson', 'truite'];
const BOUCHERIE = [
  'poulet', 'porc', 'filet mignon', 'viande', 'bacon', 'jambon', 'escalope', 'boeuf', 'veau', 'canard', 'lardon', 'dinde',
];
const PRIMEUR = [
  'citron', 'potimarron', 'ail', 'oignon', 'persil', 'thym', 'romarin', 'aneth', 'courgette', 'carotte',
  'patate', 'pomme', 'brocoli', 'poivron', 'champignon', 'avocat', 'epinard', 'herbes', 'figue', 'poire',
  'tomate', 'concombre', 'fruits rouges', 'banane', 'orange', 'basilic', 'ciboulette', 'legume', 'ananas',
];

function contientMot(texte: string, mots: string[]): boolean {
  const t = ' ' + texte.replace(/'/g, ' ') + ' ';
  return mots.some((m) => new RegExp(`[^a-z]${m}s?[^a-z]`).test(t));
}

export function rayonDe(article: string): (typeof RAYONS)[number] {
  const t = simple(article);
  if (contientMot(t, POISSON)) return 'Poissonnerie';
  if (contientMot(t, BOUCHERIE)) return 'Boucherie et volaille';
  if (contientMot(t, PRIMEUR)) return 'Fruits et légumes';
  return AUTRE_RAYON;
}

const AVANT = /^(?:jus d['’]un demi-|jus d['’]un |jus de |gousses? d['’]|branches? de |feuilles de |brins? de )/i;
const APRES = /\s+(?:haché|hachée|fondu|frais|râpées?|cuits?)$/i;

/** « Jus d'un demi-citron » → « citron », « gousses d'ail » → « ail », « beurre fondu » → « beurre ». */
export function aAcheter(nom: string): string {
  return nom.trim().replace(AVANT, '').replace(APRES, '').trim();
}

// ——— L'addition ———

/** Dans quoi on additionne : les grammes entre eux, les cuillères entre elles, les pièces entre elles. */
type Mesure = 'g' | 'ml' | 'cuillere' | string;

function mesure(unite: string, quantite: number): { mesure: Mesure; valeur: number } {
  const u = unite.toLowerCase();
  if (u === 'g') return { mesure: 'g', valeur: quantite };
  if (u === 'kg') return { mesure: 'g', valeur: quantite * 1000 };
  if (u === 'ml') return { mesure: 'ml', valeur: quantite };
  if (u === 'cl') return { mesure: 'ml', valeur: quantite * 10 };
  if (u === 'l') return { mesure: 'ml', valeur: quantite * 1000 };
  // Une cuillère à soupe vaut trois cuillères à café : on compte en cuillères à café.
  if (u === 'c. à s.') return { mesure: 'cuillere', valeur: quantite * 3 };
  if (u === 'c. à c.') return { mesure: 'cuillere', valeur: quantite };
  if (/^pièces?$/.test(u)) return { mesure: 'pièce', valeur: quantite };
  if (/pincée/.test(u)) return { mesure: 'pincée', valeur: quantite };
  if (/poignée/.test(u)) return { mesure: 'poignée', valeur: quantite };
  return { mesure: u.replace(/s$/, ''), valeur: quantite };
}

/** Le total d'une mesure, arrondi pour qu'il se lise : on achète des pièces entières. */
function ecrireTotal(m: Mesure, total: number): string {
  if (m === 'g' || m === 'ml') {
    const rond = arrondir(total, 'poids', true);
    if (rond >= 1000) return `${ecrireNombre(Math.round(rond / 100) / 10)} ${m === 'g' ? 'kg' : 'l'}`;
    return `${rond} ${m}`;
  }
  if (m === 'cuillere') {
    if (total >= 3) return `${ecrireNombre(Math.max(1, Math.round((total / 3) * 2) / 2))} c. à s.`;
    return `${ecrireNombre(arrondir(total, 'cuillere', false))} c. à c.`;
  }
  const entier = Math.max(1, Math.ceil(total - 1e-6));
  return ecrireQuantite({ quantite: entier, unite: m });
}

type Ligne = { nom: string; rayon: string; totaux: Map<Mesure, number> };

// « Grosses gousses d'ail » et « petite gousse d'ail » s'achètent ensemble ; « ciboulette ciselée » s'achète entière.
// On garde « gros sel », « petits pois » et « petits pains », qui sont des noms de produits.
const TAILLE = /^(?:petite?s?|grosse?s?|gros|grande?s?)\s+(?!sel\b|pois\b|pains?\b|suisses?\b)/i;
const GESTE = /\s+(?:finement\s+)?(?:ciselée?s?|déchirée?s?|émincée?s?|mou|molle|fondue?|ramollie?)$/i;

/** Le nom tel qu'on l'écrit sur une liste de courses : sans la taille ni le geste de cuisine. */
export function nomDeCourse(nom: string): string {
  return nom.trim().replace(TAILLE, '').replace(GESTE, '').trim();
}

const PETIT_DEBUT = /^(?:quelques\s+|une?\s+(?:petite\s+|grosse\s+)?(?:pointe|noix|poignée|pincée)\s+d['’e]\s*|un peu d['’e]\s*|(?:un\s+)?(?:filet|trait)\s+d['’e]\s*)/i;
const PETITE_FIN = /\s+pour\s+(?:servir|le\s.*|la\s.*)$/i;

/**
 * Le nom à mettre dans la liste pour un ingrédient donné sans nombre :
 * « sel, poivre, paprika » → paprika ; « quelques feuilles de basilic » → feuilles de basilic ;
 * « sauce sriracha (facultatif) » → sauce sriracha. Rien du tout s'il ne reste que du placard.
 */
export function nomSansNombre(nom: string): string {
  return nom
    .replace(/\([^)]*\)/g, '')
    .split(/\s*,\s*/)
    .map((t) => t.trim().replace(PETIT_DEBUT, '').replace(PETITE_FIN, '').trim())
    .filter((t) => t && !/^pour\b/i.test(t) && !estAuPlacard(t))
    .join(', ');
}

/**
 * La liste de courses des plats donnés, pour `personnes`.
 * Un plat servi deux fois dans la semaine compte deux fois.
 */
export function listeDeCourses(plats: Recette[], personnes: number): Rayon[] {
  const lignes = new Map<string, Ligne>();
  const ligne = (brut: string, rayon: string): Ligne | null => {
    if (estAuPlacard(brut)) return null;
    const nom = nomDeCourse(brut);
    const cle = cleArticle(nom);
    if (!cle) return null;
    let l = lignes.get(cle);
    if (!l) lignes.set(cle, (l = { nom, rayon, totaux: new Map() }));
    return l;
  };

  for (const plat of plats) {
    if (plat.detail) {
      const facteur = personnes / (plat.personnes ?? 2);
      for (const d of plat.detail) {
        if (d.quantite === null) {
          const nom = nomSansNombre(d.nom);
          if (nom) ligne(nom, d.rayon);
          continue;
        }
        const l = ligne(d.nom, d.rayon);
        if (!l) continue;
        const { mesure: m, valeur } = mesure(d.unite, d.quantite);
        l.totaux.set(m, (l.totaux.get(m) ?? 0) + valeur * facteur);
      }
    } else {
      // Fiche d'origine : pas de quantité chiffrée, on note seulement quoi acheter.
      for (const i of plat.ingredients) {
        for (const nom of i.nom.split(/\s*,\s*/).map(aAcheter)) if (nom) ligne(nom.toLowerCase(), rayonDe(nom));
      }
    }
  }

  const parRayon = new Map<string, Article[]>();
  for (const [cle, l] of lignes) {
    const quantite = [...l.totaux].map(([m, total]) => ecrireTotal(m, total)).join(' + ');
    const rayon = (RAYONS as readonly string[]).includes(l.rayon) ? l.rayon : AUTRE_RAYON;
    if (!parRayon.has(rayon)) parRayon.set(rayon, []);
    parRayon.get(rayon)!.push({ cle, nom: majuscule(l.nom), quantite });
  }
  return RAYONS.filter((nom) => parRayon.has(nom)).map((nom) => ({
    nom,
    articles: parRayon.get(nom)!.sort((a, b) => a.cle.localeCompare(b.cle)),
  }));
}

export function nombreArticles(rayons: Rayon[]): number {
  return rayons.reduce((n, r) => n + r.articles.length, 0);
}

/** « Courgette, citron, oignon rouge » : les noms d'un rayon en une phrase (l'aperçu avant l'offre). */
export function phraseRayon(r: Rayon): string {
  return majuscule(r.articles.map((a) => a.nom.charAt(0).toLowerCase() + a.nom.slice(1)).join(', '));
}

/** Les cases cochées qui existent encore dans la liste (un plat changé peut en faire disparaître). */
export function cochesValides(rayons: Rayon[], coches: string[]): string[] {
  const cles = new Set(rayons.flatMap((r) => r.articles.map((a) => a.cle)));
  return coches.filter((c) => cles.has(c));
}

/**
 * La liste en texte, pour la feuille de partage de l'iPhone (Notes, Rappels, Messages).
 * Ce qui est déjà coché n'est pas envoyé ; si tout est coché, on envoie la liste entière.
 */
export function texteDePartage(rayons: Rayon[], coches: string[], personnes: number, diners: number): string {
  const reste = rayons
    .map((r) => ({ ...r, articles: r.articles.filter((a) => !coches.includes(a.cle)) }))
    .filter((r) => r.articles.length);
  const aEnvoyer = reste.length ? reste : rayons;
  const partiel = reste.length > 0 && nombreArticles(reste) < nombreArticles(rayons);
  const titre = `${partiel ? 'Reste à acheter' : 'Liste de courses'} — ${diners} dîners pour ${personnes} ${personnes > 1 ? 'personnes' : 'personne'}`;
  const blocs = aEnvoyer.map(
    (r) => `${r.nom.toUpperCase()}\n${r.articles.map((a) => `- ${a.nom}${a.quantite ? ` : ${a.quantite}` : ''}`).join('\n')}`,
  );
  return [titre, ...blocs].join('\n\n');
}
