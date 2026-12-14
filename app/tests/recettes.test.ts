import { CURATION } from '@/donnees/curation';
import brut from '@/donnees/recettes.gen.json';
import { LES_DINERS, lireIngredient, recette, RECETTES, resume, titreSurDeuxLignes } from '@/logique/recettes';

const fiche = (id: string) => brut.find((b) => b.id === id)!;

describe('le catalogue', () => {
  it('reprend toutes les fiches, avec des identifiants uniques', () => {
    expect(RECETTES).toHaveLength(brut.length);
    expect(new Set(RECETTES.map((r) => r.id)).size).toBe(RECETTES.length);
  });

  it('réunit les fiches d’origine et la banque de dîners', () => {
    const banque = RECETTES.filter((r) => r.origine === 'banque');
    const maison = RECETTES.filter((r) => r.origine === 'maison');
    expect(banque.length).toBe(brut.filter((b) => b.origine === 'banque').length);
    expect(banque.length).toBeGreaterThanOrEqual(200);
    expect(maison.length).toBeGreaterThan(0);
    for (const r of maison) expect(r.detail).toBeNull();
  });

  it('ne cite dans la sélection que des fiches qui existent', () => {
    for (const id of Object.keys(CURATION)) expect(recette(id)).toBeDefined();
  });

  it('ne donne à cuisiner que des fiches complètes : étapes, température et temps écrits', () => {
    for (const r of RECETTES.filter((x) => x.cuisinable)) {
      expect(r.etapes.length).toBeGreaterThan(0);
      expect(r.temperature).not.toBeNull();
      expect(r.duree).not.toBeNull();
      expect(r.phases.length).toBeGreaterThan(0);
    }
  });

  it('n’invente ni temps ni température : ils viennent tels quels de la fiche', () => {
    for (const r of RECETTES) {
      const f = fiche(r.id);
      if (r.temperature === null) expect(r.cuisinable).toBe(false);
      for (const t of r.temperatures) expect(f.temperature).toContain(String(t));
      expect(r.temperature).toBe(r.temperatures[0] ?? null);
      // Chaque temps est un nombre écrit dans la fiche (« 1 heure » compte 60 min).
      for (const p of r.phases) {
        for (const minutes of [p.min, p.max]) {
          const ecrit = f.temps_cuisson!.includes(String(minutes)) || (minutes % 60 === 0 && /h/i.test(f.temps_cuisson!.replace(/min/g, '')));
          expect(ecrit).toBe(true);
        }
      }
      // Le temps en tout est la somme des temps de la fiche, rien de plus.
      if (r.duree) {
        expect(r.duree.min).toBe(r.phases.reduce((t, p) => t + p.min, 0));
        expect(r.duree.max).toBe(r.phases.reduce((t, p) => t + p.max, 0));
      } else expect(r.phases).toEqual([]);
    }
  });

  it('ne dit pour combien de personnes est une fiche que si elle l’écrit', () => {
    for (const r of RECETTES) {
      const f = fiche(r.id);
      if (!f.portions) {
        expect(r.portions).toBeNull();
        expect(r.personnes).toBeNull();
      } else if (r.personnes !== null) expect(f.portions).toContain(String(r.personnes));
    }
  });

  it('a pour chaque recette de la banque des quantités chiffrées, pour 2, et une famille', () => {
    for (const r of RECETTES.filter((x) => x.origine === 'banque')) {
      expect(r.personnes).toBe(2);
      expect(r.detail!.length).toBeGreaterThan(0);
      expect(['poulet', 'poisson', 'végétarien', 'porc', 'bœuf']).toContain(r.famille);
      expect(r.preuve).not.toBeNull();
      for (const d of r.detail!) expect(d.rayon).toBeTruthy();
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

  it('résume une cuisson en plusieurs temps par son temps en tout', () => {
    const parmigiana = recette('poulet-parmigiana')!;
    expect(parmigiana.phases.length).toBeGreaterThan(1);
    expect(resume(parmigiana)).toMatch(/^\d{2,3} °C( puis \d{2,3} °C)* · /);
    expect(resume(parmigiana)).not.toContain('+');
  });

  it('coupe le titre après la première virgule', () => {
    expect(titreSurDeuxLignes('Pavé de saumon, citron et herbes')).toBe('Pavé de saumon,\ncitron et herbes');
    expect(titreSurDeuxLignes('Mini tacos croustillants')).toBe('Mini tacos croustillants');
  });
});
