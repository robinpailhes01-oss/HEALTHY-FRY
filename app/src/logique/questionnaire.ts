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
    aide: 'Plusieurs choix possibles. On choisit tes plats en fonction.',
    forme: 'liste',
    plusieurs: true,
    options: [
      // « Manger plus sain » et « Dépenser moins en courses » ont été retirées le 15/12/2026 (décision de Robin) :
      // la banque n'a ni calories ni prix, l'app ne pouvait pas tenir ces deux promesses.
      { cle: 'temps', libelle: 'Gagner du temps le soir' },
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
  /** Plusieurs réponses possibles, dans l'ordre où elles ont été cochées. Vide = pas encore répondu. */
  objectif: string[];
  /** Vide = « Je mange de tout ». */
  exclus: string[];
  source: string | null;
};

export const REPONSES_VIDES: Reponses = {
  foyer: null,
  marque: null,
  objectif: [],
  exclus: [],
  source: null,
};

/** Ce qui est coché pour une question, sous forme de liste de clés. */
export function choix(q: Question, r: Reponses): string[] {
  if (q.cle === 'exclus') return r.exclus.length ? r.exclus : [q.aucun!];
  if (q.cle === 'objectif') return r.objectif;
  const v = r[q.cle];
  return v ? [v] : [];
}

/** Applique un appui sur une option et rend les nouvelles réponses. */
export function cocher(q: Question, r: Reponses, cle: string): Reponses {
  if (q.cle === 'objectif') {
    const deja = r.objectif.includes(cle);
    return { ...r, objectif: deja ? r.objectif.filter((x) => x !== cle) : [...r.objectif, cle] };
  }
  if (q.cle !== 'exclus') return { ...r, [q.cle]: cle };
  if (cle === q.aucun) return { ...r, exclus: [] };
  const deja = r.exclus.includes(cle);
  return { ...r, exclus: deja ? r.exclus.filter((x) => x !== cle) : [...r.exclus, cle] };
}

/**
 * Remet en forme des réponses relues sur le téléphone : on ne garde que les questions qui existent encore
 * (une ancienne réponse « panier » est laissée de côté) et que des valeurs du bon type.
 * Avant le 14/12/2026 la question « objectif » n'avait qu'une réponse : elle est relue comme une liste d'un seul choix.
 * Une réponse qui n'est plus proposée (« sain », « budget ») est laissée de côté ; s'il ne reste rien, la question est reposée.
 */
export function reponsesConnues(garde: unknown): Reponses {
  const g = (garde && typeof garde === 'object' ? garde : {}) as Record<string, unknown>;
  const texte = (v: unknown) => (typeof v === 'string' ? v : null);
  const liste = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  const connus = QUESTIONS.find((q) => q.cle === 'objectif')!.options.map((o) => o.cle);
  const objectif = (typeof g.objectif === 'string' ? [g.objectif] : liste(g.objectif)).filter((o) => connus.includes(o));
  return {
    foyer: texte(g.foyer),
    marque: texte(g.marque),
    objectif: [...new Set(objectif)],
    exclus: liste(g.exclus),
    source: texte(g.source),
  };
}

/** La réponse écrite en clair pour la page Réglages : « Ninja », « Porc, gluten », « Je mange de tout ». */
export function resumeReponse(cle: Question['cle'], r: Reponses): string {
  const q = QUESTIONS.find((x) => x.cle === cle)!;
  const coches = choix(q, r);
  const libelles = q.options.filter((o) => coches.includes(o.cle)).map((o) => o.libelle);
  return libelles.length ? libelles.map((l, i) => (i ? l.toLowerCase() : l)).join(', ') : 'À choisir';
}

export function aRepondu(q: Question, r: Reponses): boolean {
  return choix(q, r).length > 0;
}

/**
 * La première question restée sans réponse (1 pour la première), ou null si tout est répondu.
 * Sert au lancement : quand une réponse gardée sur le téléphone n'existe plus dans l'app
 * (« Manger plus sain », retirée le 15/12/2026), la question est reposée, seule.
 */
export function questionAReposer(r: Reponses): number | null {
  const i = QUESTIONS.findIndex((q) => !aRepondu(q, r));
  return i < 0 ? null : i + 1;
}

const OBJECTIF: Record<string, string> = {
  temps: 'Des plats rapides pour tes soirs',
  varier: 'Des plats variés pour tes soirs',
};

/** La ligne « objectif » de l'écran de préparation : une réponse, ou les deux. */
export function phraseObjectif(objectifs: string[]): string {
  // Dans l'ordre de la question, pas dans l'ordre des appuis : la phrase ne dépend pas du doigt.
  const connus = Object.keys(OBJECTIF).filter((o) => objectifs.includes(o));
  if (connus.length === 2) return 'Des plats rapides et variés pour tes soirs';
  return OBJECTIF[connus[0] ?? 'temps'];
}

function personnes(n: number): string {
  return `${n} ${n > 1 ? 'personnes' : 'personne'}`;
}

/** Les quatre lignes de l'écran « Ta semaine se prépare ». */
export function lignesPreparation(r: Reponses, pour: number): string[] {
  return [
    `7 dîners pour ${personnes(pour)}`,
    promesseMode(r.marque) ?? 'La bonne température, le bon temps',
    phraseObjectif(r.objectif),
    'Ta liste de courses, regroupée',
  ];
}

/**
 * La phrase sous le titre de la semaine.
 * Aucun temps n'est réglé par marque : on ne promet que le mode, la température et le temps de la fiche.
 */
export function phraseSemaine(r: Reponses, pour: number): string {
  const mode = promesseMode(r.marque);
  return mode
    ? `Pour ${personnes(pour)}. ${mode}, la bonne température, le bon temps.`
    : `Pour ${personnes(pour)}. La bonne température, le bon temps.`;
}
