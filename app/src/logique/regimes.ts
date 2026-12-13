// Ce qu'un plat contient, deviné à partir des mots de ses ingrédients.
// ATTENTION : c'est un tri automatique, large exprès (dans le doute, on écarte le plat).
// Avant la sortie, les allergènes (gluten, lactose, fruits à coque) doivent être relus par un humain,
// ou venir d'un champ écrit dans la fiche.

export type Regime = 'viande' | 'porc' | 'poisson' | 'fruits-de-mer' | 'lactose' | 'gluten' | 'fruits-a-coque';

const MOTS: Record<Regime, string[]> = {
  porc: ['porc', 'filet mignon', 'bacon', 'jambon', 'lardon', 'chorizo', 'saucisse', 'saucisson'],
  viande: [
    'viande', 'poulet', 'boeuf', 'veau', 'canard', 'magret', 'dinde', 'escalope', 'steak', 'agneau',
    'porc', 'filet mignon', 'bacon', 'jambon', 'lardon', 'chorizo', 'saucisse', 'saucisson',
  ],
  poisson: ['saumon', 'thon', 'cabillaud', 'poisson', 'truite', 'colin', 'sardine', 'anchois'],
  'fruits-de-mer': ['crevette', 'gambas', 'crabe', 'moule', 'saint-jacques', 'calamar', 'homard', 'langoustine'],
  lactose: [
    'beurre', 'fromage', 'ricotta', 'feta', 'lait', 'creme', 'camembert', 'brie', 'chevre', 'mozzarella',
    'parmesan', 'yaourt', 'emmental', 'comte', 'raclette', 'mascarpone', 'cheddar', 'skyr',
    // Presque toujours faits avec du beurre ou du fromage :
    'feuillete', 'brioche', 'croissant', 'pesto', 'chocolat',
  ],
  gluten: [
    'farine', 'tortilla', 'pate', 'lasagne', 'gnocchi', 'gnochi', 'pain', 'brioche', 'croissant', 'chapelure',
    'feuillete', 'avoine', 'semoule', 'wrap', 'biscuit', 'panko', 'toast',
  ],
  'fruits-a-coque': ['noix', 'noisette', 'amande', 'pistache', 'cajou', 'pecan', 'praline', 'pesto', 'marron', 'frangipane'],
};

/** Des mots qui contiennent un mot de la liste sans en être. */
const FAUX_AMIS = ['noix de muscade', 'noix de coco', 'patate', 'sweet potato toast', 'beurre de cacahuete', 'lait de coco'];

function nettoyer(s: string): string {
  let t = s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[’']/g, ' ');
  for (const f of FAUX_AMIS) t = t.split(f).join(' ');
  return t;
}

export function contenu(titre: string, ingredients: string[]): Regime[] {
  const texte = ' ' + nettoyer([titre, ...ingredients].join(' | ')) + ' ';
  return (Object.keys(MOTS) as Regime[]).filter((r) =>
    MOTS[r].some((mot) => new RegExp(`[^a-z]${mot}s?x?[^a-z]`).test(texte)),
  );
}

/** Vrai si le plat ne contient rien de ce que la personne a écarté. */
export function convient(contient: Regime[], exclus: string[]): boolean {
  return !contient.some((r) => exclus.includes(r));
}
