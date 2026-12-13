import { CURATION, DINERS } from '@/donnees/curation';
import brut from '@/donnees/recettes.gen.json';
import { LES_DINERS, lireIngredient, recette, RECETTES, resume, titreSurDeuxLignes } from '@/logique/recettes';

describe('le catalogue', () => {
  it('reprend toutes les fiches, avec des identifiants uniques', () => {
    expect(RECETTES).toHaveLength(brut.length);
    expect(new Set(RECETTES.map((r) => r.id)).size).toBe(RECETTES.length);
  });

  it('ne cite dans la sélection que des fiches qui existent', () => {
    for (const id of [...Object.keys(CURATION), ...DINERS]) expect(recette(id)).toBeDefined();
    expect(new Set(DINERS).size).toBe(DINERS.length);
  });

  it('ne donne à cuisiner que des fiches complètes : étapes, température et temps écrits', () => {
    for (const r of RECETTES.filter((x) => x.cuisinable)) {
      expect(r.etapes.length).toBeGreaterThan(0);
      expect(r.temperature).not.toBeNull();
      expect(r.duree).not.toBeNull();
    }
  });

  it('n’invente ni temps ni température : ils viennent tels quels de la fiche', () => {
    for (const r of RECETTES) {
      const fiche = brut.find((b) => b.id === r.id)!;
      if (r.temperature !== null) expect(fiche.temperature).toContain(String(r.temperature));
      else expect(r.cuisinable).toBe(false);
      if (r.duree) {
        expect(fiche.temps_cuisson).toContain(String(r.duree.min));
        expect(fiche.temps_cuisson).toContain(String(r.duree.max));
      }
      if (!fiche.portions) expect(r.portions).toBeNull();
    }
  });

  it('a au moins 7 dîners, tous cuisinables', () => {
    expect(LES_DINERS.length).toBeGreaterThanOrEqual(7);
    for (const r of LES_DINERS) expect(r.cuisinable).toBe(true);
  });

  it('range les lignes « Résultat : » à part des étapes', () => {
    for (const r of RECETTES) for (const e of r.etapes) expect(e).not.toMatch(/^résultat\s*:/i);
  });

  it('ne trouve rien pour un identifiant inconnu', () => {
    expect(recette('nimporte-quoi')).toBeUndefined();
    expect(recette(undefined)).toBeUndefined();
  });
});

describe('lire un ingrédient', () => {
  it('sépare la quantité du nom', () => {
    expect(lireIngredient('300 g de crevettes')).toEqual({ nom: 'Crevettes', quantite: '300 g' });
    expect(lireIngredient('120 g farine')).toEqual({ nom: 'Farine', quantite: '120 g' });
    expect(lireIngredient('1 œuf')).toEqual({ nom: 'Œuf', quantite: '1' });
    expect(lireIngredient('½ càc levure chimique')).toEqual({ nom: 'Levure chimique', quantite: '½ c. à c.' });
    expect(lireIngredient('2 gousses d’ail')).toEqual({ nom: 'Gousses d’ail', quantite: '2' });
  });

  it('laisse tel quel ce qui n’a pas de quantité', () => {
    expect(lireIngredient('sel, poivre')).toEqual({ nom: 'Sel, poivre', quantite: '' });
  });
});

describe('l’affichage', () => {
  it('résume la cuisson', () => {
    const saumon = recette('pave-de-saumon-au-citron-et-herbes')!;
    expect(resume(saumon)).toMatch(/^\d{2,3} °C · \d+( à \d+)? min$/);
  });

  it('coupe le titre après la première virgule', () => {
    expect(titreSurDeuxLignes('Pavé de saumon, citron et herbes')).toBe('Pavé de saumon,\ncitron et herbes');
    expect(titreSurDeuxLignes('Mini tacos croustillants')).toBe('Mini tacos croustillants');
  });
});
