// La semaine : 7 dîners, un par jour, à partir du jour où elle est créée.

import { convient } from './regimes';
import type { Recette } from './recettes';

export type Semaine = {
  /** Le premier jour, au format AAAA-MM-JJ (heure du téléphone). */
  debut: string;
  /** Les identifiants des 7 plats, dans l'ordre des jours. */
  plats: string[];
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

/** Les plats que la personne peut manger, dans l'ordre de préférence. */
export function dinersPossibles(diners: Recette[], exclus: string[]): Recette[] {
  return diners.filter((r) => convient(r.contient, exclus));
}

/**
 * Choisit les 7 plats. S'il y a moins de 7 plats possibles, on recommence la liste :
 * un plat peut alors revenir deux fois dans la semaine. Aucun plat écarté n'est jamais servi.
 */
export function choisirPlats(diners: Recette[], exclus: string[]): string[] {
  const possibles = dinersPossibles(diners, exclus);
  if (!possibles.length) return [];
  return Array.from({ length: NB_JOURS }, (_, i) => possibles[i % possibles.length].id);
}

export function creerSemaine(diners: Recette[], exclus: string[], aujourdhui: Date): Semaine {
  return { debut: cleDuJour(aujourdhui), plats: choisirPlats(diners, exclus) };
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
export function remplacants(diners: Recette[], exclus: string[], s: Semaine, i: number): Recette[] {
  const possibles = dinersPossibles(diners, exclus).filter((r) => r.id !== s.plats[i]);
  const absents = possibles.filter((r) => !s.plats.includes(r.id));
  const presents = possibles.filter((r) => s.plats.includes(r.id));
  return [...absents, ...presents];
}

export function remplacer(s: Semaine, i: number, id: string): Semaine {
  return { ...s, plats: s.plats.map((p, k) => (k === i ? id : p)) };
}
