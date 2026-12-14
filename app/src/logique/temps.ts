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

const UNE_PARTIE = /^(\d{1,3})(?:\s*(?:à|-|–)\s*(\d{1,3}))?\s*(min(?:utes?)?|h(?:eures?)?)\.?(\s+par face)?$/i;

/**
 * Une cuisson en plusieurs temps : « 15 min + 5 à 10 min » → deux temps.
 * « 1 heure » compte 60 min, « 3 min par face » fait deux temps de 3 min, et ce qui est entre
 * parenthèses (« légumes : 12 min en même temps ») ne s'ajoute pas. Si un morceau ne se lit pas → null.
 */
export function lirePhases(texte: string | null | undefined): Duree[] | null {
  if (!texte) return null;
  const phases: Duree[] = [];
  for (const brut of texte.split('+')) {
    const m = brut.replace(/\([^)]*\)/g, '').trim().match(UNE_PARTIE);
    if (!m) return null;
    const k = /^h/i.test(m[3]) ? 60 : 1;
    const min = Number(m[1]) * k;
    const max = (m[2] ? Number(m[2]) : Number(m[1])) * k;
    if (min <= 0 || max < min) return null;
    phases.push({ min, max });
    if (m[4]) phases.push({ min, max });
  }
  return phases.length ? phases : null;
}

/** « 200°C puis 180°C » → [200, 180]. Si un morceau ne se lit pas → null. */
export function lireTemperatures(texte: string | null | undefined): number[] | null {
  if (!texte) return null;
  const lues = texte.split(/\s+(?:puis|et)\s+/i).map((t) => lireTemperature(t));
  return lues.every((t): t is number => t !== null) ? lues : null;
}

/** Le temps de cuisson en tout : la somme des temps de la fiche, rien de plus. */
export function dureeTotale(phases: Duree[]): Duree {
  return phases.reduce((t, p) => ({ min: t.min + p.min, max: t.max + p.max }), { min: 0, max: 0 });
}

function ecrireMinutes(n: number): string {
  const reste = n % 60;
  return `${Math.floor(n / 60)} h${reste ? ` ${reste < 10 ? '0' : ''}${reste}` : ''}`;
}

/** « 10 min », « 8 à 10 min », et à partir d'une heure « 1 h 10 ». */
export function ecrireDuree(d: Duree): string {
  if (d.max >= 60) return d.min === d.max ? ecrireMinutes(d.min) : `${ecrireMinutes(d.min)} à ${ecrireMinutes(d.max)}`;
  return d.min === d.max ? `${d.min} min` : `${d.min} à ${d.max} min`;
}

/** « 15 min + 5 à 10 min » */
export function ecrirePhases(phases: Duree[]): string {
  return phases.map(ecrireDuree).join(' + ');
}

/** « 180 °C », « 200 °C puis 180 °C » */
export function ecrireTemperatures(t: number[]): string {
  return t.map(ecrireTemperature).join(' puis ');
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
