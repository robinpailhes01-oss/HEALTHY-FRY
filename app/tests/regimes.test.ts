import { contenu, convient } from '@/logique/regimes';

describe('ce qu’un plat contient', () => {
  it('reconnaît la viande, et le porc comme une viande', () => {
    expect(contenu('Filet de poulet citron', ['2 filets de poulet'])).toEqual(expect.arrayContaining(['viande']));
    const porc = contenu('Filet mignon miel et romarin', ['1 filet mignon de porc']);
    expect(porc).toEqual(expect.arrayContaining(['viande', 'porc']));
  });

  it('reconnaît le poisson et les fruits de mer', () => {
    expect(contenu('Pavé de saumon', ['2 pavés de saumon'])).toContain('poisson');
    expect(contenu('Crevettes ail et paprika', ['300 g de crevettes'])).toContain('fruits-de-mer');
  });

  it('reconnaît le lactose, le gluten et les fruits à coque', () => {
    const c = contenu('Lasagnes', ['plaques de lasagnes', '250 g de ricotta', 'noisettes']);
    expect(c).toEqual(expect.arrayContaining(['lactose', 'gluten', 'fruits-a-coque']));
  });

  it('ne se trompe pas sur les faux amis', () => {
    expect(contenu('Patate douce rôtie', ['1 patate douce'])).not.toContain('gluten');
    expect(contenu('Curry', ['lait de coco', 'noix de coco râpée'])).toEqual([]);
    expect(contenu('Gratin', ['1 pincée de noix de muscade'])).not.toContain('fruits-a-coque');
  });

  it('ne voit rien dans un plat de légumes', () => {
    expect(contenu('Légumes rôtis', ['2 carottes', '1 courgette', 'huile d’olive'])).toEqual([]);
  });
});

describe('ce qui convient', () => {
  it('écarte un plat dès qu’il contient une chose refusée', () => {
    expect(convient(['viande', 'porc'], ['porc'])).toBe(false);
    expect(convient(['viande'], ['porc'])).toBe(true);
    expect(convient([], ['viande', 'gluten'])).toBe(true);
    expect(convient(['lactose'], [])).toBe(true);
  });
});
