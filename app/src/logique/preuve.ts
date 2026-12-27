// Le badge de preuve : la vraie note et le vrai nombre d'avis de la fiche d'origine.
// Affiché seulement pour les niveaux listés dans donnees/reglages. Aucun chiffre n'est calculé ici :
// la note est seulement arrondie à un chiffre après la virgule, le nombre d'avis est écrit tel quel.
// On ne dit jamais que nous avons testé ou validé la recette : ce sont les avis des cuisiniers du site source.

import { NIVEAUX_AVEC_BADGE } from '@/donnees/reglages';

import type { Recette } from './recettes';

export type Badge = {
  /** « 4,7/5 » */
  note: string;
  /** « 12 avis » */
  avis: string;
  /** « 4,7/5 · 12 avis sur BBC Good Food » */
  texte: string;
  /** Quand la place manque : « 4,7/5 sur BBC Good Food ». Le nom du site reste toujours. */
  court: string;
  /** Ce que le lecteur d'écran annonce. */
  aLire: string;
};

/** 4,65 → « 4,7 » ; 4 → « 4 » ; 4,96 → « 5 ». Arrondi au dixième, la demie vers le haut. */
export function ecrireNote(note: number): string {
  const dixiemes = Math.round(Math.round(note * 100) / 10);
  return dixiemes % 10 === 0 ? String(dixiemes / 10) : `${Math.floor(dixiemes / 10)},${dixiemes % 10}`;
}

/** « 1 234 avis » : le nombre exact, avec l'espace des milliers. */
export function ecrireAvis(avis: number): string {
  return `${String(avis).replace(/\B(?=(\d{3})+$)/g, ' ')} avis`;
}

type Notee = Pick<Recette, 'preuve' | 'note' | 'avis' | 'siteNote'>;

/**
 * Le badge d'une recette, ou null : pas le bon niveau, pas de chiffres dans la fiche, ou pas de site à nommer.
 * Jamais de note sans sa source (QG, 27/12/2026) : on croirait lire les avis des utilisateurs de Healthy Fry.
 */
export function badgeDe(r: Notee): Badge | null {
  if (!r.preuve || !NIVEAUX_AVEC_BADGE.includes(r.preuve)) return null;
  if (r.note === null || r.avis === null || r.note <= 0 || r.avis <= 0) return null;
  const site = r.siteNote?.trim();
  if (!site) return null;
  const note = `${ecrireNote(r.note)}/5`;
  const avis = ecrireAvis(r.avis);
  return {
    note,
    avis,
    texte: `${note} · ${avis} sur ${site}`,
    court: `${note} sur ${site}`,
    aLire: `Notée ${ecrireNote(r.note)} sur 5 par ${r.avis} cuisiniers sur ${site}`,
  };
}
