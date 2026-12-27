// Ce qu'un plat contient, deviné à partir des mots de ses ingrédients (et de sa famille quand elle est écrite).
// ATTENTION : c'est un tri automatique, large exprès (dans le doute, on écarte le plat).
// Avant la sortie, les allergènes (gluten, lactose, fruits à coque) doivent être relus par un humain,
// ou venir d'un champ écrit dans la fiche.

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
  'lait de coco', 'creme de coco', 'pour le moule', 'ble noir',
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
 * Les fiches de la banque : on lit le nom de chaque ingrédient (pas le titre), plus la famille.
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

/** Vrai si le plat ne contient rien de ce que la personne a écarté. */
export function convient(contient: Regime[], exclus: string[]): boolean {
  return !contient.some((r) => exclus.includes(r));
}
