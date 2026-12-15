import { MAISON_DANS_LES_MENUS, MAX_PAR_FAMILLE, NIVEAUX_DES_MENUS } from '@/donnees/reglages';
import { LES_DINERS, recette, RECETTES, type Recette } from '@/logique/recettes';
import {
  choisirPlats, cleDuJour, creerSemaine, dinersDesMenus, dinersPossibles, estFinie, NB_JOURS, nomDuJour, numeroDuJour,
  remplacants, remplacer,
} from '@/logique/semaine';

/** Un plat inventé pour les tests, avec juste ce que le choix regarde. */
const faux = (id: string, plus: Partial<Recette> = {}): Recette =>
  ({
    id, origine: 'banque', preuve: NIVEAUX_DES_MENUS[0], famille: 'poulet', photo: null, contient: [],
    preparation: 10, duree: { min: 10, max: 10 }, ...plus,
  }) as Recette;

const minutes = (r: Recette) => (r.preparation ?? 0) + (r.duree?.max ?? 0);

const DIMANCHE = new Date(2026, 11, 13, 19, 30); // dimanche 13 décembre 2026, le soir

describe('composer la semaine', () => {
  it('donne 7 dîners différents à quelqu’un qui mange de tout', () => {
    const plats = choisirPlats(LES_DINERS, []);
    expect(plats).toHaveLength(NB_JOURS);
    expect(new Set(plats).size).toBe(NB_JOURS);
    for (const id of plats) expect(recette(id)?.cuisinable).toBe(true);
  });

  it('varie les familles : pas plus de deux plats de la même dans la semaine', () => {
    const familles = choisirPlats(LES_DINERS, []).map((id) => recette(id)!.famille);
    const compte = new Map<string | null, number>();
    for (const f of familles) compte.set(f, (compte.get(f) ?? 0) + 1);
    expect(Math.max(...compte.values())).toBeLessThanOrEqual(MAX_PAR_FAMILLE);
    expect(compte.size).toBeGreaterThanOrEqual(4);
  });

  const CAS: string[][] = [
    ['viande'], ['porc'], ['poisson'], ['fruits-de-mer'], ['lactose'], ['gluten'], ['fruits-a-coque'],
    ['viande', 'poisson', 'fruits-de-mer'], ['lactose', 'gluten'],
  ];
  it.each(CAS.map((c) => [c.join(' + '), c]))('ne sert jamais un plat écarté (%s)', (_nom, exclus) => {
    const plats = choisirPlats(LES_DINERS, exclus as string[]);
    for (const id of plats) {
      const r = recette(id)!;
      for (const e of exclus as string[]) expect(r.contient).not.toContain(e);
    }
  });

  it('remplit quand même les 7 jours quand il reste peu de plats', () => {
    const exclus = ['viande', 'poisson', 'fruits-de-mer'];
    const possibles = dinersPossibles(LES_DINERS, exclus);
    expect(possibles.length).toBeGreaterThan(0);
    expect(choisirPlats(LES_DINERS, exclus)).toHaveLength(NB_JOURS);
  });

  it('rend une semaine vide si rien ne convient, sans planter', () => {
    expect(choisirPlats([], [])).toEqual([]);
  });
});

describe('les niveaux de preuve (réglés à un seul endroit : donnees/reglages)', () => {
  const SANS_AVIS = RECETTES.filter((r) => r.origine === 'banque' && !NIVEAUX_DES_MENUS.includes(r.preuve ?? ''));

  it('les recettes sans avis existent bien dans le carnet', () => {
    expect(SANS_AVIS.length).toBeGreaterThan(0);
    expect(SANS_AVIS.some((r) => r.diner)).toBe(true);
    for (const r of SANS_AVIS) expect(RECETTES).toContain(r);
  });

  it('n’a aucune recette sans avis parmi les dîners des menus', () => {
    const menus = dinersDesMenus(LES_DINERS);
    expect(menus.length).toBeGreaterThanOrEqual(NB_JOURS);
    for (const r of menus) {
      if (r.origine === 'banque') expect(NIVEAUX_DES_MENUS).toContain(r.preuve);
      else expect(MAISON_DANS_LES_MENUS).toBe(true);
    }
    for (const r of SANS_AVIS) expect(menus).not.toContain(r);
  });

  const REGIMES: string[][] = [[], ['viande'], ['poisson', 'fruits-de-mer'], ['viande', 'poisson', 'fruits-de-mer'], ['lactose', 'gluten'], ['porc']];
  it.each(REGIMES.map((c) => [c.join(' + ') || 'tout', c]))('ne sert ni ne propose jamais une recette sans avis (%s)', (_nom, exclus) => {
    const sansAvis = new Set(SANS_AVIS.map((r) => r.id));
    // Dix semaines de suite, pour passer par le renouvellement des plats.
    let dejaServis: string[] = [];
    for (let semaine = 0; semaine < 10; semaine++) {
      const plats = choisirPlats(LES_DINERS, exclus as string[], { dejaServis, objectifs: ['temps'] });
      for (const id of plats) expect(sansAvis.has(id)).toBe(false);
      dejaServis = [...dejaServis, ...plats];
    }
    const s = creerSemaine(LES_DINERS, exclus as string[], DIMANCHE);
    for (const r of remplacants(LES_DINERS, exclus as string[], s, 0)) expect(sansAvis.has(r.id)).toBe(false);
  });

  it('préfère « notée par des cuisiniers » à « notée, sous la barre »', () => {
    const rangs = dinersPossibles(LES_DINERS, []).map((r) => NIVEAUX_DES_MENUS.indexOf(r.preuve!));
    expect([...rangs].sort((a, b) => a - b)).toEqual(rangs);
    expect(new Set(rangs).size).toBe(NIVEAUX_DES_MENUS.length);
    const ordre = dinersPossibles([faux('b', { preuve: NIVEAUX_DES_MENUS[1] }), faux('a'), faux('c', { preuve: 'aucune' })], []);
    expect(ordre.map((r) => r.id)).toEqual(['a', 'b']);
  });
});

describe('ce que le choix préfère', () => {
  it('sert d’abord les plats qui ont une photo', () => {
    const ordre = dinersPossibles([faux('sans'), faux('avec', { photo: 3 }), faux('sans-2')], []);
    expect(ordre.map((r) => r.id)).toEqual(['avec', 'sans', 'sans-2']);
    expect(choisirPlats([faux('sans'), faux('avec', { photo: 3, famille: 'poisson' })], [])[0]).toBe('avec');
  });

  it('préfère un plat avec photo à une famille de plus, sans dépasser deux plats par famille', () => {
    const avec = ['poulet', 'poisson', 'porc', 'bœuf'].flatMap((f) =>
      [1, 2, 3].map((n) => faux(`${f}-${n}`, { famille: f as Recette['famille'], photo: 3 })),
    );
    const plats = choisirPlats([faux('vegetarien-sans-photo', { famille: 'végétarien' }), ...avec], []);
    expect(plats).not.toContain('vegetarien-sans-photo');
    const compte = new Map<string, number>();
    for (const id of plats) compte.set(id.split('-')[0], (compte.get(id.split('-')[0]) ?? 0) + 1);
    expect(Math.max(...compte.values())).toBe(MAX_PAR_FAMILLE);
  });

  it('avec deux familles seulement, alterne au lieu de finir sur la même', () => {
    const plats = [1, 2, 3, 4, 5, 6, 7].flatMap((n) => [
      faux(`poisson-${n}`, { famille: 'poisson' }),
      faux(`vegetarien-${n}`, { famille: 'végétarien' }),
    ]);
    const familles = choisirPlats(plats, []).map((id) => id.split('-')[0]);
    expect(familles.filter((f) => f === 'poisson')).toHaveLength(4);
    expect(familles.filter((f) => f === 'vegetarien')).toHaveLength(3);
    for (let i = 1; i < familles.length; i++) expect(familles[i]).not.toBe(familles[i - 1]);
  });

  it('sert d’abord les plus rapides à qui veut gagner du temps le soir', () => {
    const plats = [faux('long', { duree: { min: 40, max: 45 } }), faux('court', { duree: { min: 8, max: 8 }, preparation: 5 })];
    expect(dinersPossibles(plats, []).map((r) => r.id)).toEqual(['long', 'court']);
    expect(dinersPossibles(plats, [], { objectifs: ['temps'] }).map((r) => r.id)).toEqual(['court', 'long']);
    expect(dinersPossibles(plats, [], { objectifs: ['varier'] }).map((r) => r.id)).toEqual(['long', 'court']);

    const total = (objectifs: string[]) =>
      choisirPlats(LES_DINERS, [], { objectifs }).reduce((t, id) => t + minutes(recette(id)!), 0);
    expect(total(['temps'])).toBeLessThan(total([]));
    expect(total(['temps', 'varier'])).toBe(total(['temps']));
  });

  it('ne ressert pas les plats des semaines passées tant qu’il en reste d’autres', () => {
    const premiere = choisirPlats(LES_DINERS, []);
    const deuxieme = choisirPlats(LES_DINERS, [], { dejaServis: premiere });
    expect(deuxieme).toHaveLength(NB_JOURS);
    for (const id of deuxieme) expect(premiere).not.toContain(id);
  });

  it('ressert un plat déjà servi plutôt que de laisser un jour vide', () => {
    const plats = [faux('a'), faux('b', { famille: 'poisson' })];
    const semaine = choisirPlats(plats, [], { dejaServis: ['a', 'b'] });
    expect(semaine).toHaveLength(NB_JOURS);
    expect(new Set(semaine)).toEqual(new Set(['a', 'b']));
  });
});

describe('les jours', () => {
  const semaine = creerSemaine(LES_DINERS, [], DIMANCHE);

  it('commence le jour où elle est créée', () => {
    expect(semaine.debut).toBe('2026-12-13');
    expect(cleDuJour(DIMANCHE)).toBe('2026-12-13');
    expect(nomDuJour(semaine, 0)).toBe('Dimanche');
    expect(nomDuJour(semaine, 1)).toBe('Lundi');
    expect(nomDuJour(semaine, 6)).toBe('Samedi');
  });

  it('sait quel jour on est, quelle que soit l’heure', () => {
    expect(numeroDuJour(semaine, new Date(2026, 11, 13, 0, 5))).toBe(0);
    expect(numeroDuJour(semaine, new Date(2026, 11, 13, 23, 55))).toBe(0);
    expect(numeroDuJour(semaine, new Date(2026, 11, 16, 8, 0))).toBe(3);
  });

  it('est finie au bout de 7 jours', () => {
    expect(estFinie(semaine, new Date(2026, 11, 19, 23, 0))).toBe(false);
    expect(estFinie(semaine, new Date(2026, 11, 20, 0, 1))).toBe(true);
    expect(estFinie(semaine, new Date(2026, 11, 12, 12, 0))).toBe(true);
  });

  it('tient le compte au passage à l’heure d’été', () => {
    const mars = creerSemaine(LES_DINERS, [], new Date(2027, 2, 25, 20, 0));
    expect(numeroDuJour(mars, new Date(2027, 2, 29, 9, 0))).toBe(4);
  });
});

describe('changer un plat', () => {
  const semaine = creerSemaine(LES_DINERS, [], DIMANCHE);

  it('propose d’abord des plats qui ne sont pas déjà dans la semaine', () => {
    const propositions = remplacants(LES_DINERS, [], semaine, 0);
    expect(propositions.length).toBeGreaterThan(0);
    expect(propositions.map((r) => r.id)).not.toContain(semaine.plats[0]);
    expect(semaine.plats).not.toContain(propositions[0].id);
  });

  it('ne propose jamais un plat écarté', () => {
    for (const r of remplacants(LES_DINERS, ['porc', 'lactose'], semaine, 2)) {
      expect(r.contient).not.toContain('porc');
      expect(r.contient).not.toContain('lactose');
    }
  });

  it('change un seul jour et laisse l’ancienne semaine intacte', () => {
    const nouveau = remplacants(LES_DINERS, [], semaine, 2)[0].id;
    const apres = remplacer(semaine, 2, nouveau);
    expect(apres.plats[2]).toBe(nouveau);
    expect(apres.plats.filter((p, i) => p !== semaine.plats[i])).toHaveLength(1);
    expect(apres.debut).toBe(semaine.debut);
    expect(semaine.plats[2]).not.toBe(nouveau);
  });
});
