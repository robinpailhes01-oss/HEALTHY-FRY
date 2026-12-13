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
