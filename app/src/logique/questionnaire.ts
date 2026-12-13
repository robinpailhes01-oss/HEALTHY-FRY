// Les 5 questions du départ. Les listes viennent de la maquette validée par Robin.
// La question « taille du panier » a été retirée le 13/12/2026 : aucun temps ne change selon le panier.
// La liste des marques est provisoire (voir docs/decisions.md du 13/12/2026).

import { promesseMode } from './modes';

export type Option = { cle: string; libelle: string; detail?: string };

export type Question = {
  cle: 'foyer' | 'marque' | 'objectif' | 'exclus' | 'source';
  titre: string;
  aide: string;
  options: Option[];
  forme: 'liste' | 'grille' | 'pastilles';
  plusieurs?: boolean;
  /** Pour les questions à plusieurs choix : l'option qui annule toutes les autres. */
  aucun?: string;
};

export const QUESTIONS: Question[] = [
  {
    cle: 'foyer',
    titre: 'Tu cuisines\npour combien ?',
    aide: 'Pour ajuster les quantités et ta liste de courses.',
    forme: 'liste',
    options: [
      { cle: 'solo', libelle: 'Juste moi' },
      { cle: 'deux', libelle: '2 personnes' },
      { cle: 'trois-quatre', libelle: '3 à 4 personnes' },
      { cle: 'cinq-plus', libelle: '5 et plus' },
    ],
  },
  {
    cle: 'marque',
    titre: 'C’est quoi,\nton airfryer ?',
    aide: 'Pour te dire quel mode choisir sur ta machine.',
    forme: 'grille',
    options: [
      { cle: 'ninja', libelle: 'Ninja' },
      { cle: 'philips', libelle: 'Philips' },
      { cle: 'moulinex', libelle: 'Moulinex' },
      { cle: 'cosori', libelle: 'Cosori' },
      { cle: 'xiaomi', libelle: 'Xiaomi' },
      { cle: 'silvercrest', libelle: 'Silvercrest', detail: 'Lidl' },
      { cle: 'autre', libelle: 'Une autre' },
      { cle: 'inconnue', libelle: 'Aucune idée' },
    ],
  },
  {
    cle: 'objectif',
    titre: 'Qu’est-ce qui t’aiderait le plus ?',
    aide: 'On choisit tes plats en fonction.',
    forme: 'liste',
    options: [
      { cle: 'sain', libelle: 'Manger plus sain' },
      { cle: 'temps', libelle: 'Gagner du temps le soir' },
      { cle: 'budget', libelle: 'Dépenser moins en courses' },
      { cle: 'varier', libelle: 'Varier, sortir des frites' },
    ],
  },
  {
    cle: 'exclus',
    titre: 'Des choses que tu ne manges pas ?',
    aide: 'Plusieurs choix possibles. On les écarte de ta semaine.',
    forme: 'pastilles',
    plusieurs: true,
    aucun: 'rien',
    options: [
      { cle: 'viande', libelle: 'Viande' },
      { cle: 'porc', libelle: 'Porc' },
      { cle: 'poisson', libelle: 'Poisson' },
      { cle: 'fruits-de-mer', libelle: 'Fruits de mer' },
      { cle: 'lactose', libelle: 'Lactose' },
      { cle: 'gluten', libelle: 'Gluten' },
      { cle: 'fruits-a-coque', libelle: 'Fruits à coque' },
      { cle: 'rien', libelle: 'Je mange de tout' },
    ],
  },
  {
    cle: 'source',
    titre: 'Comment tu nous as connus ?',
    aide: 'Ça nous aide à savoir où te retrouver.',
    forme: 'liste',
    options: [
      { cle: 'tiktok', libelle: 'TikTok' },
      { cle: 'instagram', libelle: 'Instagram' },
      { cle: 'proche', libelle: 'Un proche m’en a parlé' },
      { cle: 'app-store', libelle: 'En cherchant sur l’App Store' },
      { cle: 'autre', libelle: 'Autre' },
    ],
  },
];

export const NB_QUESTIONS = QUESTIONS.length;

export type Reponses = {
  foyer: string | null;
  marque: string | null;
  objectif: string | null;
  /** Vide = « Je mange de tout ». */
  exclus: string[];
  source: string | null;
};

export const REPONSES_VIDES: Reponses = {
  foyer: null,
  marque: null,
  objectif: null,
  exclus: [],
  source: null,
};

/** Ce qui est coché pour une question, sous forme de liste de clés. */
export function choix(q: Question, r: Reponses): string[] {
  if (q.cle === 'exclus') return r.exclus.length ? r.exclus : [q.aucun!];
  const v = r[q.cle];
  return v ? [v] : [];
}

/** Applique un appui sur une option et rend les nouvelles réponses. */
export function cocher(q: Question, r: Reponses, cle: string): Reponses {
  if (q.cle !== 'exclus') return { ...r, [q.cle]: cle };
  if (cle === q.aucun) return { ...r, exclus: [] };
  const deja = r.exclus.includes(cle);
  return { ...r, exclus: deja ? r.exclus.filter((x) => x !== cle) : [...r.exclus, cle] };
}

/**
 * Remet en forme des réponses relues sur le téléphone : on ne garde que les questions qui existent encore
 * (une ancienne réponse « panier » est laissée de côté) et que des valeurs du bon type.
 */
export function reponsesConnues(garde: unknown): Reponses {
  const g = (garde && typeof garde === 'object' ? garde : {}) as Record<string, unknown>;
  const texte = (v: unknown) => (typeof v === 'string' ? v : null);
  return {
    foyer: texte(g.foyer),
    marque: texte(g.marque),
    objectif: texte(g.objectif),
    exclus: Array.isArray(g.exclus) ? g.exclus.filter((x): x is string => typeof x === 'string') : [],
    source: texte(g.source),
  };
}

export function aRepondu(q: Question, r: Reponses): boolean {
  return choix(q, r).length > 0;
}

const FOYER: Record<string, string> = {
  solo: '1 personne',
  deux: '2 personnes',
  'trois-quatre': '3 à 4 personnes',
  'cinq-plus': '5 personnes et plus',
};

const OBJECTIF: Record<string, string> = {
  sain: 'Des plats plus sains pour tes soirs',
  temps: 'Des plats rapides pour tes soirs',
  budget: 'Des plats qui ménagent ton budget',
  varier: 'Des plats variés pour tes soirs',
};

export function texteFoyer(r: Reponses): string {
  return FOYER[r.foyer ?? 'deux'] ?? FOYER.deux;
}

/** Les quatre lignes de l'écran « Ta semaine se prépare ». */
export function lignesPreparation(r: Reponses): string[] {
  return [
    `7 dîners pour ${texteFoyer(r)}`,
    promesseMode(r.marque) ?? 'La bonne température, le bon temps',
    OBJECTIF[r.objectif ?? 'temps'] ?? OBJECTIF.temps,
    'Ta liste de courses, regroupée',
  ];
}

/**
 * La phrase sous le titre de la semaine.
 * Aucun temps n'est réglé par marque : on ne promet que le mode, la température et le temps de la fiche.
 */
export function phraseSemaine(r: Reponses): string {
  const mode = promesseMode(r.marque);
  return mode
    ? `Pour ${texteFoyer(r)}. ${mode}, la bonne température, le bon temps.`
    : `Pour ${texteFoyer(r)}. La bonne température, le bon temps.`;
}
