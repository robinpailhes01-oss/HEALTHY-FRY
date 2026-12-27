// Ce qu'un plat contient, deviné à partir des mots de ses ingrédients (et de sa famille quand elle est écrite).
// Les fiches de la banque portent leurs allergènes, écrits par la session Recettes : l'app lit ce champ (voir
// `contenuEcrit`). Les mots-clés ne servent plus, pour elles, qu'à la viande et au porc, et de contrôle dans les tests.
// Les 72 fiches d'origine n'ont pas ce champ : pour elles, tout vient encore des mots-clés, larges exprès.
// Avant la sortie, les allergènes doivent quand même être relus par un humain.

export type Regime = 'viande' | 'porc' | 'poisson' | 'fruits-de-mer' | 'lactose' | 'gluten' | 'fruits-a-coque';

const PORC = [
  'porc', 'filet mignon', 'bacon', 'jambon', 'lardon', 'lard', 'chorizo', 'saucisse', 'saucisson', 'poitrine fumee',
  'pancetta', 'prosciutto', 'speck', 'coppa', 'guanciale', 'nduja', 'saindoux', 'travers', 'echine', 'rillette',
  'andouille', 'boudin', 'knack', 'chipolata', 'merguez',
];

const MOTS: Record<Regime, string[]> = {
  porc: PORC,
  viande: [
    'viande', 'poulet', 'boeuf', 'veau', 'canard', 'magret', 'dinde', 'escalope', 'steak', 'agneau', 'volaille',
    'pintade', 'coquelet', 'lapin', 'caille', 'gesier', 'foie', 'bavette', 'entrecote', 'rumsteck', 'paleron',
    ...PORC,
  ],
  poisson: [
    'saumon', 'thon', 'cabillaud', 'poisson', 'truite', 'colin', 'sardine', 'anchois', 'haddock', 'merlu', 'lieu',
    'dorade', 'daurade', 'bar', 'loup', 'sole', 'lotte', 'maquereau', 'eglefin', 'tilapia', 'surimi', 'merlan', 'fletan',
    // Sauces faites avec du poisson :
    'worcestershire', 'worcester', 'nuoc mam', 'nuoc-mam',
  ],
  'fruits-de-mer': [
    'crevette', 'gambas', 'crabe', 'moules', 'saint-jacques', 'calamar', 'encornet', 'poulpe', 'homard',
    'langoustine', 'huitre', 'coquillage', 'fruits de mer',
  ],
  lactose: [
    'beurre', 'fromage', 'ricotta', 'feta', 'lait', 'creme', 'camembert', 'brie', 'chevre', 'mozzarella',
    'parmesan', 'yaourt', 'emmental', 'comte', 'raclette', 'mascarpone', 'cheddar', 'skyr', 'babeurre', 'halloumi',
    'gruyere', 'burrata', 'gouda', 'reblochon', 'roquefort', 'gorgonzola', 'pecorino', 'paneer', 'labneh', 'tzatziki',
    'ghee', 'kefir', 'cabecou', 'fourme', 'bleu', 'raviole', 'ravioli', 'tortellini',
    // Presque toujours faits avec du beurre ou du fromage :
    'feuillete', 'brioche', 'croissant', 'pesto', 'chocolat', 'naan',
    // Tout prêt, il contient souvent de la crème :
    'guacamole',
  ],
  gluten: [
    'farine', 'tortilla', 'pate', 'lasagne', 'gnocchi', 'gnochi', 'pain', 'brioche', 'croissant', 'chapelure',
    'feuillete', 'avoine', 'semoule', 'wrap', 'biscuit', 'panko', 'toast', 'naan', 'pita', 'couscous', 'boulgour',
    'ble', 'orge', 'epeautre', 'seigle', 'spaetzle', 'nouille', 'ramen', 'udon', 'biere', 'baguette', 'ciabatta',
    'bun', 'galette', 'brick', 'filo', 'raviole', 'ravioli', 'spaghetti', 'penne', 'macaroni', 'linguine',
    'tagliatelle', 'crouton', 'biscotte', 'cracker', 'batbout', 'muffin', 'sandwich', 'burger',
    'tortellini', 'tortelloni', 'rigatoni', 'fusilli', 'farfalle', 'cannelloni', 'fettuccine', 'vermicelle', 'coquillette',
    'orzo', 'cereale', 'taboule',
    // Un produit pané, ou presque toujours fait avec du blé ou du pain :
    'pane', 'panee', 'saucisse vegetale', 'saucisses vegetales', 'falafel', 'salmorejo', 'sauce soja',
  ],
  'fruits-a-coque': [
    'noix', 'noisette', 'amande', 'pistache', 'cajou', 'pecan', 'praline', 'pesto', 'marron', 'frangipane', 'pignon',
  ],
};

/** Ce que la famille écrite dans la fiche dit du plat. « végétarien » et « autre » ne disent rien. */
const PAR_FAMILLE: Record<string, Regime[]> = {
  poulet: ['viande'],
  bœuf: ['viande'],
  porc: ['viande', 'porc'],
  poisson: [],
};

/** Des mots qui contiennent un mot de la liste sans en être. */
const FAUX_AMIS = [
  'noix de muscade', 'noix de coco', 'patate', 'sweet potato toast', 'beurre de cacahuete',
  'lait de coco', 'creme de coco', 'pour le moule', 'ble noir', 'ail semoule',
];

function nettoyer(s: string): string {
  let t = s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[’']/g, ' ')
    // « Une noix de beurre » : c'est du beurre, pas un fruit à coque.
    .replace(/noix de beurre/g, 'beurre');
  for (const f of FAUX_AMIS) t = t.split(f).join(' ');
  return t;
}

function trouve(texte: string, regimes: Regime[]): Regime[] {
  const t = ' ' + nettoyer(texte) + ' ';
  return regimes.filter((r) => MOTS[r].some((mot) => new RegExp(`[^a-z]${mot}s?x?[^a-z]`).test(t)));
}

const TOUS = Object.keys(MOTS) as Regime[];
const CHAIR: Regime[] = ['viande', 'porc', 'poisson', 'fruits-de-mer'];
const ALLERGENES: Regime[] = ['lactose', 'gluten', 'fruits-a-coque'];

/** Les fiches d'origine : on lit le titre et les lignes d'ingrédients. */
export function contenu(titre: string, ingredients: string[]): Regime[] {
  return trouve([titre, ...ingredients].join(' | '), TOUS);
}

/**
 * Le contrôle des fiches de la banque : on lit le nom de chaque ingrédient (pas le titre), plus la famille.
 * Un ingrédient « végétal » (saucisses végétales) ne compte pas comme de la viande ou du poisson,
 * mais reste lu pour le gluten, le lactose et les fruits à coque.
 */
export function contenuDetail(famille: string | null, ingredients: string[]): Regime[] {
  const vegetal = (i: string) => /v[ée]g[ée]ta(?:l|le|les|ux)\b|vegan|végane/i.test(i);
  const chair = trouve(ingredients.filter((i) => !vegetal(i)).join(' | '), CHAIR);
  const allergenes = trouve(ingredients.join(' | '), ALLERGENES);
  const tout = new Set<Regime>([...(PAR_FAMILLE[famille ?? ''] ?? []), ...chair, ...allergenes]);
  return TOUS.filter((r) => tout.has(r));
}

/** Un allergène écrit dans la fiche. « selon la marque » : à lire sur l'étiquette du produit acheté. */
export type Allergene = { allergene: string; statut: string };
export const SELON_LA_MARQUE = 'selon la marque';

/** Les allergènes de la fiche qui correspondent à une réponse du questionnaire. */
const PAR_ALLERGENE: Record<string, Regime> = {
  gluten: 'gluten',
  lait: 'lactose',
  'fruits à coque': 'fruits-a-coque',
  poisson: 'poisson',
  crustacés: 'fruits-de-mer',
  mollusques: 'fruits-de-mer',
};

/**
 * Les oublis repérés dans le champ des fiches (27/12/2026), signalés à la session Recettes. En attendant sa correction,
 * l'app reste prudente. Un test échoue dès qu'une ligne n'est plus utile, ou s'il en manque une.
 */
export const EN_ATTENTE: Record<string, Allergene> = {
  'daurade-grillee-citron-thym': { allergene: 'poisson', statut: 'présent' },
  // Le guacamole tout prêt peut contenir de la crème : « selon la marque ».
  'patates-douces-roties-farcies-haricots-rouges-mais-guacamole': { allergene: 'lait', statut: SELON_LA_MARQUE },
  'tacos-de-champignons-portobello': { allergene: 'lait', statut: SELON_LA_MARQUE },
};

/**
 * Les fiches de la banque : les allergènes viennent du champ écrit, « selon la marque » compris (on reste prudent).
 * La viande et le porc ne sont pas des allergènes : ils viennent toujours de la famille et des ingrédients.
 */
export function contenuEcrit(famille: string | null, ingredients: string[], allergenes: Allergene[]): Regime[] {
  const tout = new Set<Regime>(contenuDetail(famille, ingredients).filter((r) => r === 'viande' || r === 'porc'));
  for (const a of allergenes) if (PAR_ALLERGENE[a.allergene]) tout.add(PAR_ALLERGENE[a.allergene]);
  return TOUS.filter((r) => tout.has(r));
}

/** Vrai si le plat ne contient rien de ce que la personne a écarté. */
export function convient(contient: Regime[], exclus: string[]): boolean {
  return !contient.some((r) => exclus.includes(r));
}
