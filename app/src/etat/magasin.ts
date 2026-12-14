// Ce que l'app retient sur le téléphone : les réponses, la semaine, et si le tunnel est fini.
// Pas de compte, pas de base en ligne. Tout est dans le stockage local de l'app.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { cochesValides, listeDeCourses } from '@/logique/courses';
import { appuyer, creerCuisson, type Cuisson, type Minuteur } from '@/logique/minuteur';
import { bornerPersonnes, personnesDuFoyer } from '@/logique/portions';
import { cocher, reponsesConnues, REPONSES_VIDES, type Question, type Reponses } from '@/logique/questionnaire';
import { LES_DINERS, recette, type Recette } from '@/logique/recettes';
import { creerSemaine, estFinie, remplacer, type Semaine } from '@/logique/semaine';

export const CLE_STOCKAGE = 'healthyfry.etat.v1';

export type Formule = 'annuel' | 'mensuel';

type Garde = {
  reponses: Reponses;
  semaine: Semaine | null;
  /** Vrai une fois l'écran d'offre passé : l'app s'ouvre alors sur « Ce soir ». */
  tunnelFini: boolean;
  /** Le nombre de personnes réglé à la main avec − et +. null : on suit la réponse « Tu cuisines pour combien ? ». */
  personnes: number | null;
  /** Les articles cochés dans la liste de courses. */
  coches: string[];
  /** Les plats des semaines passées, pour ne pas les resservir tout de suite. */
  dejaServis: string[];
};

export type Etat = Garde & {
  /** Vrai quand ce qui était gardé sur le téléphone a été relu. */
  pret: boolean;
  /** La cuisson en cours. Elle vit en mémoire : elle ne survit pas à la fermeture de l'app. */
  cuisson: ({ recetteId: string } & Cuisson) | null;
};

const DEPART: Etat = {
  reponses: REPONSES_VIDES,
  semaine: null,
  tunnelFini: false,
  personnes: null,
  coches: [],
  dejaServis: [],
  pret: false,
  cuisson: null,
};

let etat: Etat = DEPART;
const abonnes = new Set<() => void>();

function publier(suivant: Etat, garder = true) {
  etat = suivant;
  abonnes.forEach((f) => f());
  if (garder && etat.pret) {
    const { reponses, semaine, tunnelFini, personnes, coches, dejaServis } = etat;
    const garde: Garde = { reponses, semaine, tunnelFini, personnes, coches, dejaServis };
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

const textes = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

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
      reponses: reponsesConnues(garde.reponses),
      semaine: garde.semaine && Array.isArray(garde.semaine.plats) ? garde.semaine : null,
      tunnelFini: garde.tunnelFini === true,
      personnes: typeof garde.personnes === 'number' ? bornerPersonnes(garde.personnes) : null,
      coches: textes(garde.coches),
      dejaServis: textes(garde.dejaServis),
      pret: true,
    },
    false,
  );
}

export function repondre(q: Question, cle: string) {
  const reponses = cocher(q, etat.reponses, cle);
  // Une nouvelle réponse « pour combien ? » remet le nombre de personnes sur cette réponse.
  publier({ ...etat, reponses, personnes: q.cle === 'foyer' ? null : etat.personnes });
}

/** Pour combien de personnes on cuisine : le réglage à la main s'il existe, sinon la réponse du questionnaire. */
export function personnesDe(e: Pick<Etat, 'personnes' | 'reponses'>): number {
  return e.personnes ?? personnesDuFoyer(e.reponses.foyer);
}

export function reglerPersonnes(n: number) {
  publier({ ...etat, personnes: bornerPersonnes(n) });
}

/** Les plats de la semaine, dans l'ordre des jours (un plat introuvable est laissé de côté). */
export function platsDe(semaine: Semaine | null): Recette[] {
  return (semaine?.plats ?? []).map((id) => recette(id)).filter((r): r is Recette => !!r);
}

function composer(aujourdhui: Date, dejaServis: string[]) {
  const semaine = creerSemaine(LES_DINERS, etat.reponses.exclus, aujourdhui, { dejaServis, objectifs: etat.reponses.objectif });
  // Une nouvelle semaine : une nouvelle liste de courses, plus rien n'est coché.
  publier({ ...etat, semaine, dejaServis, coches: [] });
}

/** Compose la semaine à partir des réponses. */
export function composerSemaine(aujourdhui = new Date()) {
  composer(aujourdhui, etat.dejaServis);
}

/**
 * Si la semaine gardée est terminée, on en compose une nouvelle, avec d'autres plats :
 * ceux de la semaine finie passent derrière tous ceux qui n'ont pas encore été servis.
 * (Le renouvellement sera réservé aux abonnés dans le chantier « abonnement ».)
 */
export function rafraichirSemaine(aujourdhui = new Date()) {
  const s = etat.semaine;
  if (!s || s.plats.length === 0) return composerSemaine(aujourdhui);
  if (!estFinie(s, aujourdhui)) return;
  const servis = [...new Set([...etat.dejaServis, ...s.plats])];
  // Quand tout a été servi une fois, on repart de zéro en gardant seulement la semaine qui vient de finir.
  const possibles = creerSemaine(LES_DINERS, etat.reponses.exclus, aujourdhui, { dejaServis: servis }).plats;
  composer(aujourdhui, possibles.some((id) => !servis.includes(id)) ? servis : [...new Set(s.plats)]);
}

export function changerPlat(jour: number, recetteId: string) {
  if (!etat.semaine) return;
  const semaine = remplacer(etat.semaine, jour, recetteId);
  const liste = listeDeCourses(platsDe(semaine), personnesDe(etat));
  publier({ ...etat, semaine, coches: cochesValides(liste, etat.coches) });
}

/** Coche ou décoche un article de la liste de courses. */
export function basculerCoche(cle: string) {
  const deja = etat.coches.includes(cle);
  publier({ ...etat, coches: deja ? etat.coches.filter((c) => c !== cle) : [...etat.coches, cle] });
}

export function toutDecocher() {
  publier({ ...etat, coches: [] });
}

export function finirTunnel() {
  publier({ ...etat, tunnelFini: true });
}

/** Prépare la cuisson d'une recette (un temps ou plusieurs), ou garde celle qui tourne déjà pour elle. */
export function ouvrirCuisson(recetteId: string, phasesEnSecondes: number[]) {
  if (etat.cuisson?.recetteId === recetteId) return;
  publier({ ...etat, cuisson: { recetteId, ...creerCuisson(phasesEnSecondes) } }, false);
}

export function majMinuteur(f: (m: Minuteur) => Minuteur) {
  if (!etat.cuisson) return;
  const minuteur = f(etat.cuisson.minuteur);
  if (minuteur === etat.cuisson.minuteur) return;
  publier({ ...etat, cuisson: { ...etat.cuisson, minuteur } }, false);
}

/** Le gros bouton de la cuisson : lancer, mettre en pause, passer au temps suivant, recommencer. */
export function appuyerCuisson(maintenant: number) {
  if (!etat.cuisson) return;
  publier({ ...etat, cuisson: { recetteId: etat.cuisson.recetteId, ...appuyer(etat.cuisson, maintenant) } }, false);
}

/** Efface tout (bouton caché des réglages de test, et tests automatiques). */
export async function toutEffacer() {
  await AsyncStorage.removeItem(CLE_STOCKAGE).catch(() => {});
  publier({ ...DEPART, pret: true }, false);
}
