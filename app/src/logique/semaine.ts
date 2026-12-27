// La semaine : 7 dîners, un par jour, à partir du jour où elle est créée.

import { MAISON_DANS_LES_MENUS, MAX_PAR_FAMILLE, NIVEAUX_DES_MENUS } from '@/donnees/reglages';
import { VERSION_DES_DONNEES } from '@/donnees/version';

import { convient } from './regimes';
import type { Recette } from './recettes';

export type Semaine = {
  /** Le premier jour, au format AAAA-MM-JJ (heure du téléphone). */
  debut: string;
  /** Les identifiants des 7 plats, dans l'ordre des jours. */
  plats: string[];
  /** La version des données (banque + photos) qui a servi à la composer. Absente : une semaine d'avant le 15/12/2026. */
  donnees?: number;
};

export const NB_JOURS = 7;
const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export function cleDuJour(d: Date): string {
  const deux = (n: number) => (n < 10 ? '0' : '') + n;
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

function minuit(cle: string): Date {
  const [a, m, j] = cle.split('-').map(Number);
  return new Date(a, m - 1, j);
}

/** Les dîners qui ont le droit d'entrer dans les menus (voir donnees/reglages). */
export function dinersDesMenus(diners: Recette[]): Recette[] {
  return diners.filter((r) =>
    r.origine === 'maison' ? MAISON_DANS_LES_MENUS : r.preuve !== null && NIVEAUX_DES_MENUS.includes(r.preuve),
  );
}

export type Envies = {
  /** Les plats des semaines passées : on les ressert le plus tard possible. */
  dejaServis?: string[];
  /** Les réponses à « Qu'est-ce qui t'aiderait le plus ? ». */
  objectifs?: string[];
};

/** Le temps devant soi pour un plat : préparation écrite dans la fiche + cuisson la plus longue. */
function minutes(r: Recette): number {
  return (r.preparation ?? 0) + (r.duree?.max ?? 0);
}

/**
 * Les plats que la personne peut manger, dans l'ordre de préférence :
 * 1. ceux qui n'ont pas été servis les semaines passées ;
 * 2. ceux qui ont une photo ;
 * 3. le niveau de preuve, dans l'ordre des réglages ;
 * 4. si la personne veut gagner du temps le soir : les plus rapides d'abord.
 * À égalité, l'ordre de la banque est gardé.
 */
export function dinersPossibles(diners: Recette[], exclus: string[], envies: Envies = {}): Recette[] {
  const servis = new Set(envies.dejaServis ?? []);
  const presse = (envies.objectifs ?? []).includes('temps');
  const niveau = (r: Recette) => {
    const i = NIVEAUX_DES_MENUS.indexOf(r.preuve ?? '');
    return i < 0 ? NIVEAUX_DES_MENUS.length : i;
  };
  const rang = (r: Recette) => [servis.has(r.id) ? 1 : 0, r.photo ? 0 : 1, niveau(r), presse ? minutes(r) : 0];
  return dinersDesMenus(diners)
    .filter((r) => convient(r.contient, exclus))
    .map((r, i) => ({ r, i, rang: rang(r) }))
    .sort((a, b) => {
      for (let k = 0; k < a.rang.length; k++) if (a.rang[k] !== b.rang[k]) return a.rang[k] - b.rang[k];
      return a.i - b.i;
    })
    .map((x) => x.r);
}

/**
 * Choisit les 7 plats en suivant l'ordre de préférence, et en variant les familles (poulet, poisson,
 * végétarien, porc, bœuf).
 *
 * On avance par paliers : d'abord les plats pas encore servis qui ont une photo, puis ceux sans photo, puis
 * les plats déjà servis. Dans chaque palier : un plat de chaque famille, puis un deuxième, sans dépasser le
 * maximum des réglages. Une semaine sort donc avec 7 photos dès qu'il y en a assez dans assez de familles.
 *
 * Si le maximum par famille ne laisse pas 7 plats (régime strict), on continue les tours sans maximum, toujours
 * une famille après l'autre. S'il y a moins de 7 plats possibles, on recommence la liste : un plat peut alors
 * revenir deux fois dans la semaine. Aucun plat écarté n'est jamais servi.
 */
export function choisirPlats(diners: Recette[], exclus: string[], envies: Envies = {}): string[] {
  const possibles = dinersPossibles(diners, exclus, envies);
  if (!possibles.length) return [];
  const servis = new Set(envies.dejaServis ?? []);
  const choisis: Recette[] = [];
  const parFamille = new Map<string, number>();
  /** Un tour : au plus `plafond` plats par famille, en comptant ceux déjà choisis. Dit si un plat a été pris. */
  const tour = (liste: Recette[], plafond: number): boolean => {
    let pris = false;
    for (const r of liste) {
      if (choisis.length === NB_JOURS) break;
      if (choisis.includes(r)) continue;
      const famille = r.famille ?? r.id;
      const n = parFamille.get(famille) ?? 0;
      if (n >= plafond) continue;
      parFamille.set(famille, n + 1);
      choisis.push(r);
      pris = true;
    }
    return pris;
  };
  const paliers = [
    possibles.filter((r) => !servis.has(r.id) && r.photo),
    possibles.filter((r) => !servis.has(r.id) && !r.photo),
    possibles.filter((r) => servis.has(r.id)),
  ];
  for (const palier of paliers) {
    for (let plafond = 1; plafond <= MAX_PAR_FAMILLE; plafond++) tour(palier, plafond);
  }
  // Pas assez de familles différentes (régime strict) : on continue, une famille après l'autre.
  for (let plafond = MAX_PAR_FAMILLE + 1; choisis.length < NB_JOURS; plafond++) {
    if (!tour(possibles, plafond) && choisis.length === possibles.length) break;
  }
  return Array.from({ length: NB_JOURS }, (_, i) => choisis[i % choisis.length].id);
}

export function creerSemaine(diners: Recette[], exclus: string[], aujourdhui: Date, envies: Envies = {}): Semaine {
  return { debut: cleDuJour(aujourdhui), plats: choisirPlats(diners, exclus, envies), donnees: VERSION_DES_DONNEES };
}

/** Vrai si la semaine a été composée avec des données plus anciennes que celles de l'app (voir donnees/version). */
export function estDepassee(s: Semaine): boolean {
  return (typeof s.donnees === 'number' ? s.donnees : 1) < VERSION_DES_DONNEES;
}

/** Le numéro du jour dans la semaine (0 = premier jour). Peut dépasser 6 si la semaine est finie. */
export function numeroDuJour(s: Semaine, aujourdhui: Date): number {
  const ecart = minuit(cleDuJour(aujourdhui)).getTime() - minuit(s.debut).getTime();
  return Math.round(ecart / 86_400_000);
}

export function estFinie(s: Semaine, aujourdhui: Date): boolean {
  const n = numeroDuJour(s, aujourdhui);
  return n < 0 || n >= NB_JOURS;
}

/** « Lundi », « Mardi »… pour le plat numéro i de la semaine. */
export function nomDuJour(s: Semaine, i: number): string {
  const d = minuit(s.debut);
  d.setDate(d.getDate() + i);
  return JOURS[d.getDay()];
}

/** Les plats proposés à la place de celui du jour i : d'abord ceux qui ne sont pas déjà dans la semaine. */
export function remplacants(diners: Recette[], exclus: string[], s: Semaine, i: number, envies: Envies = {}): Recette[] {
  const possibles = dinersPossibles(diners, exclus, envies).filter((r) => r.id !== s.plats[i]);
  const absents = possibles.filter((r) => !s.plats.includes(r.id));
  const presents = possibles.filter((r) => s.plats.includes(r.id));
  return [...absents, ...presents];
}

/**
 * La semaine après un changement de « ce que je ne mange pas » : les plats qui ne conviennent plus sont remplacés,
 * les autres restent à leur jour. Si plus aucun dîner ne convient, la semaine est vide.
 */
export function corriger(diners: Recette[], exclus: string[], s: Semaine, envies: Envies = {}): Semaine {
  const possibles = new Set(dinersPossibles(diners, exclus, envies).map((r) => r.id));
  if (possibles.size === 0) return { ...s, plats: [] };
  const gardes = s.plats.filter((id) => possibles.has(id));
  if (gardes.length === s.plats.length) return s;
  const choix = choisirPlats(diners, exclus, { ...envies, dejaServis: [...(envies.dejaServis ?? []), ...gardes] });
  // D'abord des plats absents de la semaine ; s'il n'y en a pas assez, un plat qui convient revient.
  const neufs = [...choix.filter((id) => !gardes.includes(id)), ...choix];
  return { ...s, plats: s.plats.map((id) => (possibles.has(id) ? id : neufs.shift()!)) };
}

export function remplacer(s: Semaine, i: number, id: string): Semaine {
  return { ...s, plats: s.plats.map((p, k) => (k === i ? id : p)) };
}
