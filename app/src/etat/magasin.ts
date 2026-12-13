// Ce que l'app retient sur le téléphone : les réponses, la semaine, et si le tunnel est fini.
// Pas de compte, pas de base en ligne. Tout est dans le stockage local de l'app.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { creerMinuteur, type Minuteur } from '@/logique/minuteur';
import { cocher, REPONSES_VIDES, type Question, type Reponses } from '@/logique/questionnaire';
import { LES_DINERS } from '@/logique/recettes';
import { creerSemaine, estFinie, remplacer, type Semaine } from '@/logique/semaine';

export const CLE_STOCKAGE = 'healthyfry.etat.v1';

export type Formule = 'annuel' | 'mensuel';

type Garde = {
  reponses: Reponses;
  semaine: Semaine | null;
  /** Vrai une fois l'écran d'offre passé : l'app s'ouvre alors sur « Ce soir ». */
  tunnelFini: boolean;
};

export type Etat = Garde & {
  /** Vrai quand ce qui était gardé sur le téléphone a été relu. */
  pret: boolean;
  /** Le minuteur en cours. Il vit en mémoire : il ne survit pas à la fermeture de l'app. */
  cuisson: { recetteId: string; minuteur: Minuteur } | null;
};

const DEPART: Etat = {
  reponses: REPONSES_VIDES,
  semaine: null,
  tunnelFini: false,
  pret: false,
  cuisson: null,
};

let etat: Etat = DEPART;
const abonnes = new Set<() => void>();

function publier(suivant: Etat, garder = true) {
  etat = suivant;
  abonnes.forEach((f) => f());
  if (garder && etat.pret) {
    const { reponses, semaine, tunnelFini } = etat;
    const garde: Garde = { reponses, semaine, tunnelFini };
    AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify(garde)).catch(() => {});
  }
}

export function lireEtat(): Etat {
  return etat;
}

export function useEtat<T>(choisir: (e: Etat) => T): T {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    () => choisir(etat),
    () => choisir(etat),
  );
}

/** Relit ce qui est gardé sur le téléphone. À appeler une fois au lancement. */
export async function relire(): Promise<void> {
  let garde: Partial<Garde> = {};
  try {
    const texte = await AsyncStorage.getItem(CLE_STOCKAGE);
    if (texte) garde = JSON.parse(texte);
  } catch {
    garde = {};
  }
  publier(
    {
      ...DEPART,
      reponses: { ...REPONSES_VIDES, ...(garde.reponses ?? {}) },
      semaine: garde.semaine && Array.isArray(garde.semaine.plats) ? garde.semaine : null,
      tunnelFini: garde.tunnelFini === true,
      pret: true,
    },
    false,
  );
}

export function repondre(q: Question, cle: string) {
  publier({ ...etat, reponses: cocher(q, etat.reponses, cle) });
}

/** Compose la semaine à partir des réponses. */
export function composerSemaine(aujourdhui = new Date()) {
  publier({ ...etat, semaine: creerSemaine(LES_DINERS, etat.reponses.exclus, aujourdhui) });
}

/**
 * Si la semaine gardée est terminée, on en compose une nouvelle.
 * (Le renouvellement sera réservé aux abonnés dans le chantier « abonnement ».)
 */
export function rafraichirSemaine(aujourdhui = new Date()) {
  if (!etat.semaine || estFinie(etat.semaine, aujourdhui) || etat.semaine.plats.length === 0) {
    composerSemaine(aujourdhui);
  }
}

export function changerPlat(jour: number, recetteId: string) {
  if (!etat.semaine) return;
  publier({ ...etat, semaine: remplacer(etat.semaine, jour, recetteId) });
}

export function finirTunnel() {
  publier({ ...etat, tunnelFini: true });
}

/** Prépare le minuteur d'une recette, ou garde celui qui tourne déjà pour elle. */
export function ouvrirCuisson(recetteId: string, secondes: number) {
  if (etat.cuisson?.recetteId === recetteId) return;
  publier({ ...etat, cuisson: { recetteId, minuteur: creerMinuteur(secondes) } }, false);
}

export function majMinuteur(f: (m: Minuteur) => Minuteur) {
  if (!etat.cuisson) return;
  const minuteur = f(etat.cuisson.minuteur);
  if (minuteur === etat.cuisson.minuteur) return;
  publier({ ...etat, cuisson: { ...etat.cuisson, minuteur } }, false);
}

/** Efface tout (bouton caché des réglages de test, et tests automatiques). */
export async function toutEffacer() {
  await AsyncStorage.removeItem(CLE_STOCKAGE).catch(() => {});
  publier({ ...DEPART, pret: true }, false);
}
