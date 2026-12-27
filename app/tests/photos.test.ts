import { CURATION } from '@/donnees/curation';
import { PHOTOS_BANQUE } from '@/donnees/photos-banque';
import { MAISON_DANS_LES_MENUS } from '@/donnees/reglages';
import { LES_DINERS, recette, RECETTES } from '@/logique/recettes';
import { choisirPlats, dinersDesMenus, dinersPossibles } from '@/logique/semaine';

// Les outils de fichiers de Node, sans leurs définitions de types (le projet ne les installe pas).
declare const __dirname: string;
const { readdirSync, readFileSync } = require('fs') as {
  readdirSync: (dossier: string) => string[];
  readFileSync: (fichier: string, codage: string) => string;
};
const { join } = require('path') as { join: (...morceaux: string[]) => string };

const DOSSIER = join(__dirname, '..', 'assets', 'photos', 'banque');
const FICHIERS = readdirSync(DOSSIER).filter((f) => f.endsWith('.webp')).map((f) => f.replace(/\.webp$/, ''));
const BANQUE = new Set(RECETTES.filter((r) => r.origine === 'banque').map((r) => r.id));

describe('les photos de la banque', () => {
  it('chaque fichier de photo correspond à un id existant de la banque', () => {
    expect(FICHIERS.length).toBeGreaterThan(0);
    for (const id of FICHIERS) expect(BANQUE.has(id)).toBe(true);
  });

  it('toutes les photos sont de vrais fichiers WebP, deux fois plus légers que les JPEG', () => {
    expect(readdirSync(DOSSIER).filter((f) => !f.endsWith('.webp'))).toEqual([]);
    for (const id of FICHIERS) {
      // On lit la signature du fichier : un JPEG renommé en .webp ne passe pas.
      const debut = readFileSync(join(DOSSIER, `${id}.webp`), 'latin1').slice(0, 12);
      expect([id, debut.slice(0, 4), debut.slice(8)]).toEqual([id, 'RIFF', 'WEBP']);
    }
  });

  it('chaque plat des menus a son fichier WebP', () => {
    const fichiers = new Set(FICHIERS);
    expect(dinersDesMenus(LES_DINERS).filter((r) => !fichiers.has(r.id)).map((r) => r.id)).toEqual([]);
  });

  it('chaque fichier est relié, et rien n’est relié sans fichier', () => {
    expect(Object.keys(PHOTOS_BANQUE).sort()).toEqual([...FICHIERS].sort());
  });

  it('la recette porte bien sa photo', () => {
    for (const id of FICHIERS) expect(recette(id)?.photo).toBeTruthy();
  });

  it('ne met des photos que sur des plats des menus', () => {
    const menus = new Set(dinersDesMenus(LES_DINERS).map((r) => r.id));
    for (const id of FICHIERS) expect(menus.has(id)).toBe(true);
  });

  it('chaque plat qui peut entrer dans un menu a sa photo', () => {
    // Si ce test échoue : une recette est entrée dans les menus sans photo. Il faut la lui faire, ou la sortir des menus.
    const menus = dinersDesMenus(LES_DINERS);
    expect(menus.length).toBeGreaterThan(0);
    expect(menus.filter((r) => !r.photo).map((r) => r.id)).toEqual([]);
  });

  it('laisse les 8 photos de la maquette sur leurs fiches d’origine, hors menus', () => {
    const anciennes = Object.keys(CURATION).filter((id) => CURATION[id].photo);
    expect(anciennes).toHaveLength(8);
    expect(MAISON_DANS_LES_MENUS).toBe(false);
    const menus = new Set(dinersDesMenus(LES_DINERS).map((r) => r.id));
    for (const id of anciennes) {
      expect(recette(id)?.origine).toBe('maison');
      expect(recette(id)?.photo).toBeTruthy();
      expect(menus.has(id)).toBe(false);
      expect(PHOTOS_BANQUE[id]).toBeUndefined();
    }
  });
});

describe('la semaine type et ses photos', () => {
  const photos = (plats: string[]) => plats.filter((id) => recette(id)!.photo).length;

  const REGIMES: string[][] = [
    [], ['viande'], ['porc'], ['poisson'], ['fruits-de-mer'], ['lactose'], ['gluten'], ['fruits-a-coque'],
    ['viande', 'poisson', 'fruits-de-mer'], ['lactose', 'gluten'], ['porc', 'fruits-de-mer'],
  ];
  it.each(REGIMES.map((c) => [c.join(' + ') || 'mange de tout', c]))('sort avec 7 photos (%s)', (_nom, exclus) => {
    for (const objectifs of [[], ['temps'], ['varier'], ['temps', 'varier']]) {
      const plats = choisirPlats(LES_DINERS, exclus as string[], { objectifs });
      expect(new Set(plats).size).toBe(7);
      expect(photos(plats)).toBe(7);
    }
  });

  it('sans assez de photos, sert toutes celles qui existent et complète avec des plats sans photo', () => {
    // Toutes les recettes des menus ont une photo : on en retire pour vérifier que la règle tient encore.
    const exclus = ['viande', 'poisson', 'fruits-de-mer', 'lactose'];
    const gardees = new Set(dinersPossibles(LES_DINERS, exclus).slice(0, 3).map((r) => r.id));
    const diners = LES_DINERS.map((r) => (gardees.has(r.id) ? r : { ...r, photo: null }));
    const plats = choisirPlats(diners, exclus);
    expect(plats).toHaveLength(7);
    for (const id of gardees) expect(plats).toContain(id);
  });

  it('la deuxième semaine garde 7 photos quand il en reste assez', () => {
    for (const exclus of [[], ['porc'], ['poisson'], ['lactose'], ['gluten']]) {
      const une = choisirPlats(LES_DINERS, exclus);
      const deux = choisirPlats(LES_DINERS, exclus, { dejaServis: une });
      for (const id of deux) expect(une).not.toContain(id);
      expect(photos(deux)).toBe(7);
    }
  });
});
