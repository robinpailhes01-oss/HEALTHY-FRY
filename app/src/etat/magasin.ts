// Ce que l'app retient sur le téléphone : les réponses, la semaine, et si le tunnel est fini.
// Pas de compte, pas de base en ligne. Tout est dans le stockage local de l'app.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { cochesValides, listeDeCourses } from '@/logique/courses';
import { appuyer, creerCuisson, enMarche, type Cuisson, type Minuteur } from '@/logique/minuteur';
import { bornerPersonnes, personnesDuFoyer } from '@/logique/portions';
import { cocher, reponsesConnues, REPONSES_VIDES, type Question, type Reponses } from '@/logique/questionnaire';
import { LES_DINERS, recette, type Recette } from '@/logique/recettes';
import { convient } from '@/logique/regimes';
import { corriger, creerSemaine, estDepassee, estFinie, remplacer, type Semaine } from '@/logique/semaine';

import { oublierMesure, reglerMesure, suivre, type Accord } from './mesure';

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
  /** Les plats de la semaine en cours dont la cuisson a été lancée : une semaine commencée n'est plus recomposée. */
  cuisines: string[];
  /** La réponse à « Nous aider à améliorer l'app ? ». null : pas encore demandé, donc rien n'est envoyé. */
  mesure: Accord;
  /** L'identifiant de cette installation chez l'outil de mesure, connu après un oui. Sert à retrouver ses données. */
  idMesure: string | null;
  /** Le dernier état connu de l'abonnement : sert à l'ouverture, avant la réponse d'Apple, et sans réseau. */
  abonne: boolean;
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
  cuisines: [],
  mesure: null,
  idMesure: null,
  abonne: false,
  pret: false,
  cuisson: null,
};

let etat: Etat = DEPART;
const abonnes = new Set<() => void>();

function publier(suivant: Etat, garder = true) {
  etat = suivant;
  abonnes.forEach((f) => f());
  if (garder && etat.pret) {
    const { reponses, semaine, tunnelFini, personnes, coches, dejaServis, cuisines, mesure, idMesure, abonne } = etat;
    const garde: Garde = { reponses, semaine, tunnelFini, personnes, coches, dejaServis, cuisines, mesure, idMesure, abonne };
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
      cuisines: textes(garde.cuisines),
      mesure: garde.mesure === 'oui' || garde.mesure === 'non' ? garde.mesure : null,
      idMesure: typeof garde.idMesure === 'string' ? garde.idMesure : null,
      abonne: garde.abonne === true,
      pret: true,
    },
    false,
  );
  // La mesure ne démarre que si la personne a déjà dit oui.
  reglerMesure(etat.mesure, noterIdMesure);
}

/** Retient si la personne est abonnée (dit par Apple, à travers RevenueCat). */
export function noterAbonne(abonne: boolean) {
  if (abonne !== etat.abonne) publier({ ...etat, abonne });
}

function noterIdMesure(identifiant: string) {
  if (identifiant && identifiant !== etat.idMesure) publier({ ...etat, idMesure: identifiant });
}

/** Enregistre la réponse à « Nous aider à améliorer l'app ? », et démarre ou arrête la mesure tout de suite. */
export function choisirMesure(choix: 'oui' | 'non') {
  publier({ ...etat, mesure: choix });
  reglerMesure(choix, noterIdMesure);
}

export function repondre(q: Question, cle: string) {
  const reponses = cocher(q, etat.reponses, cle);
  // Une nouvelle réponse « pour combien ? » remet le nombre de personnes sur cette réponse.
  publier({ ...etat, reponses, personnes: q.cle === 'foyer' ? null : etat.personnes });
}

/**
 * Enregistre des réponses changées dans les Réglages. Si la personne écarte autre chose, sa semaine en cours suit
 * tout de suite : un plat qui contient ce qu'elle ne mange pas ne doit pas y rester.
 */
export function modifierReponses(reponses: Reponses, aujourdhui = new Date()) {
  const s = etat.semaine;
  const envies = { dejaServis: etat.dejaServis, objectifs: reponses.objectif };
  const semaine = s?.plats.length ? corriger(LES_DINERS, reponses.exclus, s, envies) : s && creerSemaine(LES_DINERS, reponses.exclus, aujourdhui, envies);
  const liste = listeDeCourses(platsDe(semaine), personnesDe(etat));
  publier({ ...etat, reponses, semaine, coches: cochesValides(liste, etat.coches) });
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
  // Une nouvelle semaine : une nouvelle liste de courses, plus rien n'est coché, aucun plat cuisiné.
  publier({ ...etat, semaine, dejaServis, coches: [], cuisines: [] });
  suivre({ nom: 'semaine_composee', plats: new Set(semaine.plats).size, photos: platsDe(semaine).filter((r) => r.photo).length });
}

/** Compose la semaine à partir des réponses. */
export function composerSemaine(aujourdhui = new Date()) {
  composer(aujourdhui, etat.dejaServis);
}

/**
 * La semaine gardée a été composée avec d'anciennes données (avant de nouvelles recettes ou de nouvelles photos)
 * et aucun de ses plats n'a encore été cuisiné : on la recompose, sur les mêmes jours. Les réponses et le nombre
 * de personnes ne bougent pas ; les cases cochées restent pour les articles qui sont encore dans la liste.
 * Si un plat a déjà été cuisiné, on ne touche à rien : les courses sont peut-être faites.
 */
function recomposerSiDepassee(s: Semaine, aujourdhui: Date): void {
  if (!estDepassee(s) || etat.cuisines.some((id) => s.plats.includes(id))) return;
  const envies = { dejaServis: etat.dejaServis, objectifs: etat.reponses.objectif };
  const semaine = { ...creerSemaine(LES_DINERS, etat.reponses.exclus, aujourdhui, envies), debut: s.debut };
  const liste = listeDeCourses(platsDe(semaine), personnesDe(etat));
  publier({ ...etat, semaine, coches: cochesValides(liste, etat.coches), cuisines: [] });
}

/**
 * Une mise à jour de l'app peut corriger les allergènes d'une fiche : un plat déjà dans la semaine contient alors ce que
 * la personne ne mange pas. On remplace ce plat-là, même dans une semaine commencée. Un plat déjà cuisiné reste.
 */
function retirerPlatsEcartes(): void {
  const s = etat.semaine;
  const { exclus, objectif } = etat.reponses;
  const ecarte = (id: string) => {
    const r = recette(id);
    return !!r && !convient(r.contient, exclus) && !etat.cuisines.includes(id);
  };
  if (!s || !s.plats.some(ecarte)) return;
  const corrigee = corriger(LES_DINERS, exclus, s, { dejaServis: etat.dejaServis, objectifs: objectif });
  const semaine = corrigee.plats.length ? { ...s, plats: s.plats.map((id, i) => (ecarte(id) ? corrigee.plats[i] : id)) } : corrigee;
  const liste = listeDeCourses(platsDe(semaine), personnesDe(etat));
  publier({ ...etat, semaine, coches: cochesValides(liste, etat.coches) });
}

/**
 * Si la semaine gardée est terminée, on en compose une nouvelle, avec d'autres plats :
 * ceux de la semaine finie passent derrière tous ceux qui n'ont pas encore été servis.
 * (Le renouvellement sera réservé aux abonnés dans le chantier « abonnement ».)
 * Si elle n'est pas terminée mais date d'anciennes données, voir `recomposerSiDepassee`.
 */
export function rafraichirSemaine(aujourdhui = new Date()) {
  const s = etat.semaine;
  if (!s || s.plats.length === 0) return composerSemaine(aujourdhui);
  if (!estFinie(s, aujourdhui)) {
    recomposerSiDepassee(s, aujourdhui);
    return retirerPlatsEcartes();
  }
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
  suivre({ nom: 'plat_change' });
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
  const { recetteId } = etat.cuisson;
  const avant = etat.cuisson.minuteur;
  const cuisson = { recetteId, ...appuyer(etat.cuisson, maintenant) };
  // Premier départ du premier temps : la cuisson est lancée.
  if (etat.cuisson.phase === 0 && !enMarche(avant) && avant.reste === avant.total && enMarche(cuisson.minuteur)) suivre({ nom: 'cuisson_lancee', recette: recetteId });
  // La cuisson d'un plat de la semaine démarre : la semaine est commencée, on le retient.
  const commence = enMarche(cuisson.minuteur) && !!etat.semaine?.plats.includes(recetteId) && !etat.cuisines.includes(recetteId);
  if (commence) publier({ ...etat, cuisson, cuisines: [...etat.cuisines, recetteId] });
  else publier({ ...etat, cuisson }, false);
}

/** Efface tout ce que le téléphone garde : « Tout effacer » dans les Réglages, et les tests automatiques. */
export async function toutEffacer() {
  const mesureConnue = etat.idMesure !== null;
  await AsyncStorage.removeItem(CLE_STOCKAGE).catch(() => {});
  publier({ ...DEPART, pret: true }, false);
  // L'accord est effacé avec le reste : la mesure s'arrête, et l'outil oublie son identifiant.
  await oublierMesure(mesureConnue);
}
