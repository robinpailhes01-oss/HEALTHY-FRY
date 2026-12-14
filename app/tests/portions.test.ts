import brut from '@/donnees/recettes.gen.json';
import {
  arrondir, bornerPersonnes, ecrireNombre, ecrireQuantite, notePortions, personnesDuFoyer, pourPersonnes, precisionPour,
  type Detail,
} from '@/logique/portions';

const d = (quantite: number | null, unite: string, precision?: string): Detail => ({
  nom: 'ingrédient', quantite, unite, rayon: 'Épicerie salée', precision,
});
const ecrit = (detail: Detail, personnes: number, base = 2) => ecrireQuantite(pourPersonnes(detail, personnes, base));

describe('le nombre de personnes', () => {
  it('part de la réponse « Tu cuisines pour combien ? »', () => {
    expect(personnesDuFoyer('solo')).toBe(1);
    expect(personnesDuFoyer('deux')).toBe(2);
    expect(personnesDuFoyer('trois-quatre')).toBe(4);
    expect(personnesDuFoyer('cinq-plus')).toBe(5);
    expect(personnesDuFoyer(null)).toBe(2);
    expect(personnesDuFoyer('inconnu')).toBe(2);
  });

  it('reste entre 1 et 12', () => {
    expect(bornerPersonnes(0)).toBe(1);
    expect(bornerPersonnes(-4)).toBe(1);
    expect(bornerPersonnes(99)).toBe(12);
    expect(bornerPersonnes(3)).toBe(3);
  });
});

describe('les quantités pour un autre nombre de personnes', () => {
  it('ne touche à rien quand on cuisine pour le nombre de la fiche', () => {
    expect(pourPersonnes(d(455, 'g'), 2, 2)).toEqual({ quantite: 455, unite: 'g' });
    expect(pourPersonnes(d(0.125, 'c. à c.'), 2, 2)).toEqual({ quantite: 0.125, unite: 'c. à c.' });
  });

  it('double pour 4 et divise pour 1', () => {
    expect(ecrit(d(250, 'g'), 4)).toBe('500 g');
    expect(ecrit(d(60, 'g'), 1)).toBe('30 g');
    expect(ecrit(d(2, 'pièce'), 4)).toBe('4');
    expect(ecrit(d(2, 'c. à s.'), 1)).toBe('1 c. à s.');
  });

  it('arrondit les grammes et les millilitres à 5 ou à 10', () => {
    expect(ecrit(d(45, 'g'), 1)).toBe('25 g'); // 22,5
    expect(ecrit(d(45, 'g'), 3)).toBe('70 g'); // 67,5
    expect(ecrit(d(250, 'g'), 3)).toBe('380 g'); // 375
    expect(ecrit(d(125, 'ml'), 3)).toBe('190 ml'); // 187,5
    expect(ecrit(d(5, 'g'), 1)).toBe('3 g'); // 2,5 : sous 10 g on reste au gramme
    expect(arrondir(0.2, 'poids', true)).toBe(1);
  });

  it('garde entier ce qui ne se coupe pas : jamais « 0,75 œuf »', () => {
    const oeuf = d(1, 'pièce');
    expect([1, 2, 3, 4, 5].map((n) => ecrit(oeuf, n))).toEqual(['1', '1', '2', '2', '3']);
    const blancs = d(2, 'pièce');
    expect([1, 3, 5].map((n) => ecrit(blancs, n))).toEqual(['1', '3', '5']);
  });

  it('garde en parts simples ce que la fiche donne déjà en part', () => {
    const citron = d(0.5, 'pièce');
    expect([1, 2, 3, 4, 5].map((n) => ecrit(citron, n))).toEqual(['1/4', '1/2', '3/4', '1', '1,5']);
  });

  it('compte les cuillères au quart puis à la demie', () => {
    expect(ecrit(d(1, 'c. à s.'), 1)).toBe('1/2 c. à s.');
    expect(ecrit(d(1, 'c. à s.'), 3)).toBe('1,5 c. à s.');
    expect(ecrit(d(0.5, 'c. à c.'), 1)).toBe('1/4 c. à c.');
    expect(ecrit(d(0.5, 'c. à c.'), 5)).toBe('1,5 c. à c.'); // 1,25 → à la demie
  });

  it('passe des kilos aux grammes quand il le faut', () => {
    expect(ecrit(d(1.8, 'kg'), 1)).toBe('900 g');
    expect(ecrit(d(1.8, 'kg'), 4)).toBe('3,6 kg');
  });

  it('laisse sans nombre ce que la fiche donne « au goût »', () => {
    expect(pourPersonnes(d(null, 'au goût'), 5, 2)).toEqual({ quantite: null, unite: 'au goût' });
    expect(ecrit(d(null, 'au goût'), 5)).toBe('');
  });

  it('cache une précision chiffrée dès qu’on s’écarte de la fiche', () => {
    expect(precisionPour(d(2, 'pièce', 'environ 300 g'), 2, 2)).toBe('environ 300 g');
    expect(precisionPour(d(2, 'pièce', 'environ 300 g'), 4, 2)).toBeNull();
    expect(precisionPour(d(2, 'pièce', 'bien mûres'), 4, 2)).toBe('bien mûres');
    expect(precisionPour(d(2, 'pièce'), 4, 2)).toBeNull();
  });
});

describe('la note quand on change le nombre de personnes', () => {
  it('dit pour combien le temps est donné, sans jamais donner un autre temps', () => {
    expect(notePortions(4, 2)).toBe(
      'Quantités pour 4 personnes. Temps donné pour 2 personnes. Pour plus, fie-toi aussi aux repères de ton airfryer.',
    );
    expect(notePortions(1, 2)).toBe('Quantités pour 1 personne. Temps donné pour 2 personnes.');
    for (let n = 1; n <= 12; n++) expect(notePortions(n, 2)).not.toMatch(/\d+\s*(?:min|h\b|°)/);
  });

  it('ne renvoie aux repères de l’airfryer que pour une plus grande quantité', () => {
    for (let n = 3; n <= 12; n++) expect(notePortions(n, 2)).toContain('repères de ton airfryer');
    expect(notePortions(1, 2)).not.toContain('repères');
  });
});

describe('écrire une quantité', () => {
  it('écrit les fractions et la virgule', () => {
    expect(ecrireNombre(0.5)).toBe('1/2');
    expect(ecrireNombre(1 / 3)).toBe('1/3');
    expect(ecrireNombre(0.75)).toBe('3/4');
    expect(ecrireNombre(1.5)).toBe('1,5');
    expect(ecrireNombre(250)).toBe('250');
  });

  it('accorde l’unité et n’écrit pas « pièce »', () => {
    expect(ecrireQuantite({ quantite: 300, unite: 'g' })).toBe('300 g');
    expect(ecrireQuantite({ quantite: 2, unite: 'pièce' })).toBe('2');
    expect(ecrireQuantite({ quantite: 1, unite: 'pincée' })).toBe('1 pincée');
    expect(ecrireQuantite({ quantite: 2, unite: 'pincée' })).toBe('2 pincées');
    expect(ecrireQuantite({ quantite: null, unite: 'au goût' })).toBe('');
  });
});

describe('sur toutes les recettes de la banque, de 1 à 8 personnes', () => {
  const fiches = brut.filter((r) => r.detail);

  it('donne toujours une quantité qui se lit et se mesure', () => {
    const LISIBLE = /^(?:\d+(?:,\d{1,2})?|1\/8|1\/4|1\/3|1\/2|2\/3|3\/4)(?: \D.*)?$/;
    for (const fiche of fiches) {
      for (const detail of fiche.detail as Detail[]) {
        for (let n = 1; n <= 8; n++) {
          const q = pourPersonnes(detail, n, 2);
          if (detail.quantite === null) {
            expect(q.quantite).toBeNull();
            continue;
          }
          expect(q.quantite).toBeGreaterThan(0);
          expect(ecrireQuantite(q)).toMatch(LISIBLE);
          // Ce que la fiche compte en pièces entières (œuf, pavé, tortilla) reste entier.
          if (/^pièces?$/.test(detail.unite) && Number.isInteger(detail.quantite)) {
            expect(Number.isInteger(q.quantite)).toBe(true);
          }
          // Les grammes au-delà de 10 tombent sur un multiple de 5.
          if (n !== 2 && q.unite === 'g' && q.quantite! >= 10) expect(q.quantite! % 5).toBe(0);
        }
      }
    }
  });

  it('augmente avec le nombre de personnes, jamais l’inverse', () => {
    for (const fiche of fiches) {
      for (const detail of fiche.detail as Detail[]) {
        if (detail.quantite === null || /^kg$/i.test(detail.unite)) continue;
        const pour = (n: number) => pourPersonnes(detail, n, 2).quantite!;
        for (let n = 1; n < 8; n++) expect(pour(n + 1)).toBeGreaterThanOrEqual(pour(n));
      }
    }
  });
});
