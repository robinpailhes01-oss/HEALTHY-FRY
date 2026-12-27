import { LES_DINERS, lignesDe, recette, RECETTES } from '@/logique/recettes';
import { contenu, contenuDetail, contenuEcrit, convient, EN_ATTENTE, type Allergene, type Regime } from '@/logique/regimes';
import { dinersPossibles } from '@/logique/semaine';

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

describe('ce qu’un plat de la banque contient : on lit les ingrédients et la famille, pas le titre', () => {
  it('suit la famille écrite dans la fiche', () => {
    expect(contenuDetail('poulet', ['riz'])).toEqual(['viande']);
    expect(contenuDetail('bœuf', ['riz'])).toEqual(['viande']);
    expect(contenuDetail('porc', ['riz']).sort()).toEqual(['porc', 'viande']);
    expect(contenuDetail('végétarien', ['riz', 'courgette'])).toEqual([]);
  });

  it('trouve le porc caché dans un plat d’une autre famille', () => {
    expect(contenuDetail('poulet', ['blancs de poulet', 'tranches de lard fumé']).sort()).toEqual(['porc', 'viande']);
    expect(contenuDetail('végétarien', ['lardons'])).toEqual(expect.arrayContaining(['viande', 'porc']));
  });

  it('trouve le poisson dans une sauce', () => {
    expect(contenuDetail('bœuf', ['steak haché', 'sauce Worcestershire'])).toEqual(expect.arrayContaining(['poisson']));
    expect(contenuDetail('poisson', ['filets de bar'])).toContain('poisson');
  });

  it('ne prend pas une saucisse végétale pour de la viande, mais lit quand même ses allergènes', () => {
    const c = contenuDetail('végétarien', ['saucisses végétales', 'pains à hot-dog']);
    expect(c).not.toContain('viande');
    expect(c).not.toContain('porc');
    expect(c).toContain('gluten');
  });

  it('ne se trompe pas sur les faux amis', () => {
    expect(contenuDetail('végétarien', ['noix de beurre'])).toEqual(['lactose']);
    expect(contenuDetail('végétarien', ['crème de coco', 'lait de coco'])).toEqual([]);
    expect(contenuDetail('végétarien', ['1 pincée de noix de muscade', 'patate douce'])).toEqual([]);
  });

  it.each([
    'tortellini ricotta-épinards', 'rigatoni', 'mélange de céréales cuites', 'chèvres panés', 'taboulé',
    'falafels frais', 'salmorejo', 'nouilles chinoises aux œufs', 'saucisses végétales',
  ])('voit le gluten dans « %s »', (ingredient) => {
    expect(contenuDetail('végétarien', [ingredient])).toContain('gluten');
  });

  it.each(['tortellini ricotta-épinards', 'ravioles du Dauphiné', 'cabécous', 'fourme d’Ambert', 'guacamole'])(
    'voit le lactose dans « %s »',
    (ingredient) => {
      expect(contenuDetail('végétarien', [ingredient])).toContain('lactose');
    },
  );

  it('reste large : dans la banque, tout plat de viande ou de poisson est bien marqué', () => {
    for (const r of RECETTES.filter((x) => x.origine === 'banque')) {
      if (r.famille === 'poulet' || r.famille === 'bœuf' || r.famille === 'porc') expect(r.contient).toContain('viande');
      if (r.famille === 'porc') expect(r.contient).toContain('porc');
      if (r.famille === 'poisson') expect(r.contient.some((c) => c === 'poisson' || c === 'fruits-de-mer')).toBe(true);
    }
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

describe('les allergènes écrits dans les fiches de la banque', () => {
  const FICHES = require('../src/donnees/recettes.gen.json') as { id: string; origine: string; allergenes: Allergene[] | null }[];
  const ecrits = new Map(FICHES.map((f) => [f.id, f.allergenes]));
  const BANQUE = RECETTES.filter((r) => r.origine === 'banque');

  it('sont sur chaque fiche, avec un statut connu', () => {
    for (const r of BANQUE) {
      expect([r.id, Array.isArray(ecrits.get(r.id))]).toEqual([r.id, true]);
      for (const a of ecrits.get(r.id)!) expect(['présent', 'selon la marque']).toContain(a.statut);
    }
  });

  it('comptent aussi quand c’est « selon la marque »', () => {
    expect(contenuEcrit('végétarien', ['falafels'], [{ allergene: 'gluten', statut: 'selon la marque' }])).toEqual(['gluten']);
  });

  it('remplacent les mots-clés, sauf pour la viande et le porc', () => {
    expect(contenuEcrit('végétarien', ['farine', 'lardons'], [])).toEqual(expect.arrayContaining(['viande', 'porc']));
    expect(contenuEcrit('végétarien', ['farine'], [])).toEqual([]);
  });

  it('relient chaque allergène à la bonne réponse du questionnaire', () => {
    const lu = (allergene: string) => contenuEcrit(null, [], [{ allergene, statut: 'présent' }]);
    expect(['gluten', 'lait', 'fruits à coque', 'poisson', 'crustacés', 'mollusques'].map(lu)).toEqual([
      ['gluten'], ['lactose'], ['fruits-a-coque'], ['poisson'], ['fruits-de-mer'], ['fruits-de-mer'],
    ]);
  });

  it('contrôle : les mots-clés ne trouvent rien que le champ aurait oublié', () => {
    // Si ce test échoue : soit la fiche a un oubli (le signaler à la session Recettes, l'ajouter à EN_ATTENTE), soit
    // le mot-clé se trompe (l'ajouter ici, avec la raison), soit un oubli est corrigé (l'enlever d'EN_ATTENTE).
    const FAUSSES_ALERTES: Record<string, Regime> = {
      'po-boys-aux-crevettes-epicees-remoulade-de-celeri': 'poisson', // « mélange d'épices pour poisson »
      'quenelles-gratinees-a-la-bechamel': 'poisson', // « sans viande ni poisson »
    };
    const oublis: Record<string, Regime> = {};
    for (const r of BANQUE) {
      const lignes = lignesDe(r.detail!);
      const champ = contenuEcrit(r.famille, lignes, ecrits.get(r.id)!);
      for (const x of contenuDetail(r.famille, lignes)) if (!champ.includes(x)) oublis[r.id] = x;
    }
    const attendus = Object.entries(EN_ATTENTE).map(([id, a]) => [id, contenuEcrit(null, [], [a])[0]]);
    expect(oublis).toEqual({ ...Object.fromEntries(attendus), ...FAUSSES_ALERTES });
  });

  it('l’app reste prudente sur les oublis signalés', () => {
    for (const [id, a] of Object.entries(EN_ATTENTE)) {
      expect(recette(id)!.contient).toEqual(expect.arrayContaining(contenuEcrit(null, [], [a])));
      expect(recette(id)!.allergenes).toContainEqual(a);
    }
  });

  it('ne sont pas inventés pour les fiches d’origine, où personne ne les a relevés', () => {
    for (const r of RECETTES.filter((x) => x.origine === 'maison')) expect(r.allergenes).toBeNull();
  });

  it('aucun plat proposé ne porte un allergène écarté', () => {
    const cas = { gluten: 'gluten', lactose: 'lait', 'fruits-a-coque': 'fruits à coque', poisson: 'poisson' };
    for (const [reponse, allergene] of Object.entries(cas))
      for (const r of dinersPossibles(LES_DINERS, [reponse])) expect(ecrits.get(r.id)!.map((a) => a.allergene)).not.toContain(allergene);
  });
});
