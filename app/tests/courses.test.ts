import { PLACARD } from '@/donnees/reglages';
import {
  aAcheter, cleArticle, cochesValides, estAuPlacard, listeDeCourses, nombreArticles, nomDeCourse, nomSansNombre,
  phraseRayon, rayonDe, RAYONS, texteDePartage,
} from '@/logique/courses';
import type { Detail } from '@/logique/portions';
import { LES_DINERS, recette, type Recette } from '@/logique/recettes';
import { choisirPlats } from '@/logique/semaine';

type Ligne = [nom: string, quantite: number | null, unite: string, rayon?: string];

/** Un plat comme ceux de la banque : écrit pour 2, avec des quantités chiffrées. */
const plat = (lignes: Ligne[], personnes = 2): Recette =>
  ({
    personnes,
    ingredients: [],
    detail: lignes.map(([nom, quantite, unite, rayon]): Detail => ({ nom, quantite, unite, rayon: rayon ?? 'Épicerie salée' })),
  }) as unknown as Recette;

/** Une fiche d'origine : des noms, pas de quantité chiffrée. */
const maison = (noms: string[]): Recette =>
  ({ personnes: null, detail: null, ingredients: noms.map((nom) => ({ nom, quantite: '' })) }) as unknown as Recette;

const articles = (plats: Recette[], personnes = 2) =>
  Object.fromEntries(listeDeCourses(plats, personnes).flatMap((r) => r.articles.map((a) => [a.nom, a.quantite])));

describe('additionner la liste de courses', () => {
  it('additionne le même ingrédient de plusieurs plats, même au pluriel', () => {
    const a = articles([
      plat([['citron', 1, 'pièce'], ['feta', 100, 'g']]),
      plat([['Citrons', 2, 'pièce'], ['Feta', 150, 'g'], ['thym', 1, 'c. à c.']]),
    ]);
    expect(a).toEqual({ Citron: '3', Feta: '250 g', Thym: '1 c. à c.' });
  });

  it('compte deux fois un plat servi deux fois', () => {
    const saumon = plat([['pavés de saumon', 2, 'pièce']]);
    expect(articles([saumon, saumon])).toEqual({ 'Pavés de saumon': '4' });
  });

  it('additionne les cuillères entre elles (1 c. à s. = 3 c. à c.)', () => {
    expect(articles([plat([['miel', 1, 'c. à s.']]), plat([['miel', 2, 'c. à c.']])])).toEqual({ Miel: '1,5 c. à s.' });
    expect(articles([plat([['cumin', 0.5, 'c. à c.']]), plat([['cumin', 1, 'c. à c.']])])).toEqual({ Cumin: '1,5 c. à c.' });
  });

  it('n’additionne pas des grammes avec des cuillères : les deux sont écrits', () => {
    expect(articles([plat([['parmesan', 50, 'g']]), plat([['parmesan', 2, 'c. à s.']])])).toEqual({
      Parmesan: '50 g + 2 c. à s.',
    });
  });

  it('passe aux kilos au-delà de 1000 g', () => {
    expect(articles([plat([['pommes de terre', 600, 'g']]), plat([['pommes de terre', 0.6, 'kg']])])).toEqual({
      'Pommes de terre': '1,2 kg',
    });
  });

  it('réunit « grosses gousses d’ail » et « petite gousse d’ail »', () => {
    const a = articles([plat([["grosses gousses d'ail", 2, 'pièce']]), plat([["petite gousse d'ail", 1, 'pièce']])]);
    expect(a).toEqual({ "Gousses d'ail": '3' });
    expect(nomDeCourse('ciboulette ciselée')).toBe('ciboulette');
    expect(nomDeCourse('beurre mou')).toBe('beurre');
    expect(nomDeCourse('petits pois')).toBe('petits pois');
    expect(nomDeCourse('petits pains ronds')).toBe('petits pains ronds');
  });
});

describe('la liste suit le nombre de personnes', () => {
  const semaine = [
    plat([['citron', 1, 'pièce'], ['feta', 100, 'g'], ['miel', 1, 'c. à s.']]),
    plat([['citron', 0.5, 'pièce'], ['feta', 150, 'g']]),
  ];

  it('double pour 4', () => {
    expect(articles(semaine, 4)).toEqual({ Citron: '3', Feta: '500 g', Miel: '2 c. à s.' });
  });

  it('pour 1, on achète des pièces entières (arrondi au-dessus) et des grammes ronds', () => {
    expect(articles(semaine, 1)).toEqual({ Citron: '1', Feta: '130 g', Miel: '1,5 c. à c.' });
  });

  it('tient compte du nombre de personnes écrit dans chaque fiche', () => {
    expect(articles([plat([['riz', 200, 'g']], 4)], 2)).toEqual({ Riz: '100 g' });
  });

  it('garde la même clé quand la quantité change : la case cochée reste cochée', () => {
    const cles = (n: number) => listeDeCourses(semaine, n).flatMap((r) => r.articles.map((a) => a.cle));
    expect(cles(1)).toEqual(cles(6));
    expect(cleArticle('Gousses d’ail')).toBe(cleArticle("gousse d'ail"));
  });
});

describe('ce qui n’entre pas dans la liste', () => {
  it('laisse de côté ce qui est déjà dans le placard', () => {
    for (const nom of ['sel', 'Sel fin', 'poivre noir du moulin', "huile d'olive", 'un filet d’huile d’olive', 'eau tiède']) {
      expect(estAuPlacard(nom)).toBe(true);
    }
    expect(estAuPlacard('huile de sésame')).toBe(false);
    const a = articles([plat([['sel', 1, 'pincée'], ["huile d'olive", 1, 'c. à s.'], ['paprika', 1, 'c. à c.']])]);
    expect(a).toEqual({ Paprika: '1 c. à c.' });
  });

  it('garde sans nombre ce que la fiche donne « au goût », sauf le placard', () => {
    expect(nomSansNombre('sel, poivre')).toBe('');
    expect(nomSansNombre('sel, poivre, paprika')).toBe('paprika');
    expect(nomSansNombre('quelques feuilles de basilic')).toBe('feuilles de basilic');
    expect(nomSansNombre('sauce sriracha (facultatif)')).toBe('sauce sriracha');
    expect(articles([plat([['sel, poivre', null, 'au goût'], ['coriandre fraîche', null, 'au goût']])])).toEqual({
      'Coriandre fraîche': '',
    });
  });

  it('ne perd pas la quantité d’un ingrédient donné chiffré dans un plat et « au goût » dans un autre', () => {
    expect(articles([plat([['persil', null, 'au goût']]), plat([['persil', 2, 'c. à s.']])])).toEqual({ Persil: '2 c. à s.' });
  });
});

describe('les rayons', () => {
  it('range dans l’ordre du magasin et ne montre pas un rayon vide', () => {
    const liste = listeDeCourses(
      [plat([['miel', 1, 'c. à s.', 'Épicerie sucrée'], ['saumon', 2, 'pièce', 'Poissonnerie'], ['citron', 1, 'pièce', 'Fruits et légumes']])],
      2,
    );
    expect(liste.map((r) => r.nom)).toEqual(['Fruits et légumes', 'Poissonnerie', 'Épicerie sucrée']);
    expect(nombreArticles(liste)).toBe(3);
    expect(phraseRayon(liste[1])).toBe('Saumon');
  });

  it('met dans l’épicerie salée un rayon qu’il ne connaît pas', () => {
    expect(listeDeCourses([plat([['tofu', 200, 'g', 'Rayon inventé']])], 2).map((r) => r.nom)).toEqual(['Épicerie salée']);
  });

  it('devine le rayon des fiches d’origine, qui n’en ont pas', () => {
    expect(rayonDe('Pavés de saumon')).toBe('Poissonnerie');
    expect(rayonDe('Crevettes')).toBe('Poissonnerie');
    expect(rayonDe('filets de poulet')).toBe('Boucherie et volaille');
    expect(rayonDe('citron')).toBe('Fruits et légumes');
    expect(rayonDe('Potimarron')).toBe('Fruits et légumes');
    expect(rayonDe('miel')).toBe('Épicerie salée');
  });

  it('note seulement quoi acheter pour une fiche d’origine, sans inventer de quantité', () => {
    expect(aAcheter('Jus d’un demi-citron')).toBe('citron');
    expect(aAcheter('gousses d’ail')).toBe('ail');
    expect(aAcheter('beurre fondu')).toBe('beurre');
    expect(aAcheter('persil haché')).toBe('persil');
    const a = articles([maison(['Citron', 'miel']), maison(['citrons', 'Romarin, sel, poivre'])], 4);
    expect(a).toEqual({ Citron: '', Miel: '', Romarin: '' });
  });
});

describe('cocher et partager', () => {
  const liste = listeDeCourses(
    [plat([['citron', 1, 'pièce', 'Fruits et légumes'], ['feta', 100, 'g', 'Crèmerie et œufs'], ['coriandre', null, 'au goût', 'Fruits et légumes']])],
    2,
  );

  it('oublie une case cochée dont l’article a disparu', () => {
    expect(cochesValides(liste, ['citron', 'saumon', 'feta'])).toEqual(['citron', 'feta']);
  });

  it('écrit la liste en texte, rayon par rayon', () => {
    expect(texteDePartage(liste, [], 2, 7)).toBe(
      'Liste de courses — 7 dîners pour 2 personnes\n\nFRUITS ET LÉGUMES\n- Citron : 1\n- Coriandre\n\nCRÈMERIE ET ŒUFS\n- Feta : 100 g',
    );
    expect(texteDePartage(liste, [], 1, 7)).toMatch(/pour 1 personne\n/);
  });

  it('n’envoie pas ce qui est déjà dans le panier', () => {
    const texte = texteDePartage(liste, ['citron', 'feta'], 2, 7);
    expect(texte).toBe('Reste à acheter — 7 dîners pour 2 personnes\n\nFRUITS ET LÉGUMES\n- Coriandre');
  });

  it('envoie la liste entière quand tout est coché', () => {
    const tout = liste.flatMap((r) => r.articles.map((a) => a.cle));
    expect(texteDePartage(liste, tout, 2, 7)).toBe(texteDePartage(liste, [], 2, 7));
  });
});

describe('sur une vraie semaine de la banque', () => {
  const semaine = choisirPlats(LES_DINERS, []).map((id) => recette(id)!);

  it.each([1, 2, 4, 5])('donne une liste propre pour %i personne(s)', (personnes) => {
    const liste = listeDeCourses(semaine, personnes);
    expect(liste.length).toBeGreaterThan(1);
    for (const r of liste) expect(RAYONS).toContain(r.nom);
    const tout = liste.flatMap((r) => r.articles);
    expect(new Set(tout.map((a) => a.cle)).size).toBe(tout.length);
    for (const a of tout) {
      expect(PLACARD).not.toContain(a.nom.toLowerCase());
      expect(a.quantite).not.toMatch(/\d[.,]\d{2,}|NaN|undefined|null/);
    }
  });

  it('demande plus pour 4 que pour 2', () => {
    const grammes = (n: number) =>
      listeDeCourses(semaine, n)
        .flatMap((r) => r.articles)
        .map((a) => a.quantite.match(/^(\d+) g$/))
        .reduce((total, m) => total + (m ? Number(m[1]) : 0), 0);
    expect(grammes(4)).toBeGreaterThan(grammes(2));
    expect(grammes(2)).toBeGreaterThan(grammes(1));
  });
});
