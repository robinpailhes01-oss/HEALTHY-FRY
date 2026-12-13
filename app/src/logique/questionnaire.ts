// Les 6 questions du départ. Les listes viennent de la maquette validée par Robin.
// La liste des marques est provisoire (voir docs/decisions.md du 13/12/2026).

export type Option = { cle: string; libelle: string; detail?: string };

export type Question = {
  cle: 'foyer' | 'marque' | 'panier' | 'objectif' | 'exclus' | 'source';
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
    aide: 'On règle les cuissons sur ta machine.',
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
    cle: 'panier',
    titre: 'Et la taille\ndu panier ?',
    aide: 'Un grand panier ne cuit pas comme un petit. On cale les temps sur le tien.',
    forme: 'liste',
    options: [
      { cle: 'petit', libelle: 'Petit panier', detail: 'Moins de 4 litres' },
      { cle: 'moyen', libelle: 'Panier moyen', detail: 'De 4 à 6 litres' },
      { cle: 'grand', libelle: 'Grand panier', detail: 'Plus de 6 litres' },
      { cle: 'double', libelle: 'Double tiroir', detail: 'Deux paniers côte à côte' },
      { cle: 'inconnu', libelle: 'Je ne sais pas', detail: 'On part sur un réglage moyen' },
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
  panier: string | null;
  objectif: string | null;
  /** Vide = « Je mange de tout ». */
  exclus: string[];
  source: string | null;
};

export const REPONSES_VIDES: Reponses = {
  foyer: null,
  marque: null,
  panier: null,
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

export function aRepondu(q: Question, r: Reponses): boolean {
  return choix(q, r).length > 0;
}

function libelleDe(cleQuestion: Question['cle'], cle: string | null): string | null {
  const q = QUESTIONS.find((x) => x.cle === cleQuestion)!;
  return q.options.find((o) => o.cle === cle)?.libelle ?? null;
}

const FOYER: Record<string, string> = {
  solo: '1 personne',
  deux: '2 personnes',
  'trois-quatre': '3 à 4 personnes',
  'cinq-plus': '5 personnes et plus',
};

const MARQUES_NOMMEES = ['ninja', 'philips', 'moulinex', 'cosori', 'xiaomi', 'silvercrest'];

const OBJECTIF: Record<string, string> = {
  sain: 'Des plats plus sains pour tes soirs',
  temps: 'Des plats rapides pour tes soirs',
  budget: 'Des plats qui ménagent ton budget',
  varier: 'Des plats variés pour tes soirs',
};

const PANIER: Record<string, string> = {
  petit: 'ton petit panier',
  moyen: 'ton panier moyen',
  grand: 'ton grand panier',
  double: 'ton double tiroir',
  inconnu: 'un panier moyen',
};

export function texteFoyer(r: Reponses): string {
  return FOYER[r.foyer ?? 'deux'] ?? FOYER.deux;
}

/** Les quatre lignes de l'écran « Ta semaine se prépare ». */
export function lignesPreparation(r: Reponses): string[] {
  const marque = r.marque && MARQUES_NOMMEES.includes(r.marque) ? libelleDe('marque', r.marque) : null;
  return [
    `7 dîners pour ${texteFoyer(r)}`,
    marque ? `Cuissons réglées pour ton ${marque}` : 'Cuissons réglées pour ton airfryer',
    OBJECTIF[r.objectif ?? 'temps'] ?? OBJECTIF.temps,
    'Ta liste de courses, regroupée',
  ];
}

/** La phrase sous le titre de la semaine. */
export function phraseSemaine(r: Reponses): string {
  return `Pour ${texteFoyer(r)}, temps calés sur ${PANIER[r.panier ?? 'inconnu'] ?? PANIER.inconnu}.`;
}
