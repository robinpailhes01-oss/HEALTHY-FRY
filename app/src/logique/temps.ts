// Lecture des temps et des températures tels qu'ils sont écrits dans les fiches.
// Règle du projet : aucun temps inventé. Ce qui n'est pas dans la fiche reste « inconnu ».

export type Duree = { min: number; max: number };

/** « 10 min », « 8 à 10 min », « 22-25 min » → minutes. Tout le reste → null. */
export function lireDuree(texte: string | null | undefined): Duree | null {
  if (!texte) return null;
  const m = texte.trim().match(/^(\d{1,3})(?:\s*(?:à|-|–)\s*(\d{1,3}))?\s*min(?:utes?)?\.?$/i);
  if (!m) return null;
  const min = Number(m[1]);
  const max = m[2] ? Number(m[2]) : min;
  if (min <= 0 || max < min) return null;
  return { min, max };
}

/** « 180°C », « 180 °C » → 180. Tout le reste → null. */
export function lireTemperature(texte: string | null | undefined): number | null {
  if (!texte) return null;
  const m = texte.trim().match(/^(\d{2,3})\s*°\s*C$/i);
  return m ? Number(m[1]) : null;
}

export function ecrireDuree(d: Duree): string {
  return d.min === d.max ? `${d.min} min` : `${d.min} à ${d.max} min`;
}

export function ecrireTemperature(t: number): string {
  return `${t} °C`;
}

/** Le texte affiché quand on ne connaît pas un temps (le surgelé, pour l'instant). */
export const A_TESTER = 'à tester';

export type Etat = 'frais' | 'surgele';

/** Le temps à afficher selon l'état du produit. Le surgelé n'a pas encore été testé en cuisine. */
export function libelleDuree(d: Duree, etat: Etat): string {
  return etat === 'surgele' ? A_TESTER : ecrireDuree(d);
}

/** « 09:05 » */
export function ecrireChrono(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  const deux = (n: number) => (n < 10 ? '0' : '') + n;
  return `${deux(Math.floor(s / 60))}:${deux(s % 60)}`;
}
