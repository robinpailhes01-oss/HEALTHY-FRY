// Le minuteur de cuisson. Il compte à partir d'une heure de fin, pas en retirant une seconde à chaque tic :
// le temps reste juste même si l'app passe un moment en arrière-plan.

export type Minuteur = {
  /** Durée de référence, en secondes (le tour complet du cadran). */
  total: number;
  /** Secondes restantes quand le minuteur est arrêté. */
  reste: number;
  /** Heure de fin (ms) quand il tourne, sinon null. */
  finA: number | null;
};

export function creerMinuteur(totalSecondes: number): Minuteur {
  return { total: totalSecondes, reste: totalSecondes, finA: null };
}

export function enMarche(m: Minuteur): boolean {
  return m.finA !== null;
}

export function resteA(m: Minuteur, maintenant: number): number {
  if (m.finA === null) return m.reste;
  return Math.max(0, Math.ceil((m.finA - maintenant) / 1000));
}

/** À appeler régulièrement : arrête le minuteur quand le temps est écoulé. */
export function tic(m: Minuteur, maintenant: number): Minuteur {
  if (m.finA !== null && resteA(m, maintenant) === 0) return { ...m, reste: 0, finA: null };
  return m;
}

/** Le gros bouton : lance, met en pause, ou remet à zéro quand c'est fini. */
export function basculer(m: Minuteur, maintenant: number): Minuteur {
  const reste = resteA(m, maintenant);
  if (reste === 0) return creerMinuteur(m.total);
  if (m.finA !== null) return { ...m, reste, finA: null };
  return { ...m, reste, finA: maintenant + reste * 1000 };
}

/** −1 min / +1 min. */
export function ajuster(m: Minuteur, minutes: number, maintenant: number): Minuteur {
  const avant = resteA(m, maintenant);
  const reste = Math.max(0, avant + minutes * 60);
  const total = Math.max(m.total, reste);
  const tourne = m.finA !== null && reste > 0;
  return { total, reste, finA: tourne ? maintenant + reste * 1000 : null };
}

export type Statut = 'pret-a-lancer' | 'ca-cuit' | 'en-pause' | 'cest-pret';

export function statut(m: Minuteur, maintenant: number): Statut {
  const reste = resteA(m, maintenant);
  if (reste === 0) return 'cest-pret';
  if (m.finA !== null) return 'ca-cuit';
  return reste === m.total ? 'pret-a-lancer' : 'en-pause';
}

export const TEXTE_STATUT: Record<Statut, string> = {
  'pret-a-lancer': 'Prêt à lancer',
  'ca-cuit': 'Ça cuit.',
  'en-pause': 'En pause',
  'cest-pret': 'C’est prêt.',
};

/** Part du cadran encore dorée, de 0 à 1. */
export function partRestante(m: Minuteur, maintenant: number): number {
  return m.total ? Math.min(1, resteA(m, maintenant) / m.total) : 0;
}

// ——— Une cuisson en plusieurs temps : « 15 min + 5 à 10 min » ———

export type Cuisson = {
  /** La durée de chaque temps, en secondes, dans l'ordre de la fiche. */
  phases: number[];
  /** Le temps en cours (0 = le premier). */
  phase: number;
  minuteur: Minuteur;
};

export function creerCuisson(phases: number[]): Cuisson {
  return { phases, phase: 0, minuteur: creerMinuteur(phases[0] ?? 0) };
}

export function dernierTemps(c: Cuisson): boolean {
  return c.phase >= c.phases.length - 1;
}

/**
 * Le gros bouton. Pendant un temps : lance ou met en pause. Quand un temps est fini : lance le suivant
 * (on a fait le geste de la recette entre les deux). Quand tout est fini : remet la cuisson au début.
 */
export function appuyer(c: Cuisson, maintenant: number): Cuisson {
  if (resteA(c.minuteur, maintenant) > 0) return { ...c, minuteur: basculer(c.minuteur, maintenant) };
  if (dernierTemps(c)) return creerCuisson(c.phases);
  const suivant = c.phase + 1;
  return { ...c, phase: suivant, minuteur: basculer(creerMinuteur(c.phases[suivant]), maintenant) };
}

export type StatutCuisson = Statut | 'temps-fini';

/** Comme le statut du minuteur, sauf qu'un temps fini qui n'est pas le dernier n'est pas « C'est prêt ». */
export function statutCuisson(c: Cuisson, maintenant: number): StatutCuisson {
  const s = statut(c.minuteur, maintenant);
  return s === 'cest-pret' && !dernierTemps(c) ? 'temps-fini' : s;
}
