import { aAcheter, listeDeCourses, phraseRayon, PLACARD, rayonDe, RAYONS } from '@/logique/courses';
import { LES_DINERS, recette, type Recette } from '@/logique/recettes';

const plat = (noms: string[]): Recette =>
  ({ ingredients: noms.map((nom) => ({ nom, quantite: '' })) }) as unknown as Recette;

describe('la liste de courses', () => {
  it('range par rayon', () => {
    expect(rayonDe('Pavés de saumon')).toBe('Boucherie et poisson');
    expect(rayonDe('Crevettes')).toBe('Boucherie et poisson');
    expect(rayonDe('citron')).toBe('Fruits et légumes');
    expect(rayonDe('Potimarron')).toBe('Fruits et légumes');
    expect(rayonDe('ricotta')).toBe('Crèmerie et épicerie');
    expect(rayonDe('miel')).toBe('Crèmerie et épicerie');
  });

  it('garde le produit à acheter, pas sa préparation', () => {
    expect(aAcheter('Jus d’un demi-citron')).toBe('citron');
    expect(aAcheter('gousses d’ail')).toBe('ail');
    expect(aAcheter('beurre fondu')).toBe('beurre');
    expect(aAcheter('persil haché')).toBe('persil');
    expect(aAcheter('miel')).toBe('miel');
  });

  it('n’écrit pas deux fois le même article, même au pluriel', () => {
    const liste = listeDeCourses([plat(['Citron', 'miel']), plat(['citrons', 'Miel', 'thym'])]);
    const tout = liste.flatMap((r) => r.articles);
    expect(tout).toEqual(['citron', 'thym', 'miel']);
  });

  it('laisse de côté ce qui est déjà dans le placard', () => {
    const liste = listeDeCourses([plat(['Romarin, sel, poivre', 'huile d’olive', 'Sel'])]);
    expect(liste.flatMap((r) => r.articles)).toEqual(['romarin']);
  });

  it('ne montre pas un rayon vide et garde l’ordre des rayons', () => {
    const liste = listeDeCourses([plat(['miel', 'saumon'])]);
    expect(liste.map((r) => r.nom)).toEqual(['Boucherie et poisson', 'Crèmerie et épicerie']);
    expect(phraseRayon(liste[0])).toBe('Saumon');
  });

  it('couvre tous les ingrédients d’une vraie semaine', () => {
    const semaine = LES_DINERS.slice(0, 7);
    const liste = listeDeCourses(semaine);
    expect(liste.length).toBeGreaterThan(0);
    for (const r of liste) expect(RAYONS).toContain(r.nom);
    const tout = liste.flatMap((r) => r.articles);
    expect(new Set(tout).size).toBe(tout.length);
    for (const a of tout) expect(PLACARD).not.toContain(a);
    expect(tout.join(' ')).toContain('saumon');
    expect(recette(semaine[0].id)).toBeDefined();
  });
});
