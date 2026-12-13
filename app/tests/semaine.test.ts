import { LES_DINERS, recette } from '@/logique/recettes';
import {
  choisirPlats, cleDuJour, creerSemaine, dinersPossibles, estFinie, NB_JOURS, nomDuJour, numeroDuJour, remplacants, remplacer,
} from '@/logique/semaine';

const DIMANCHE = new Date(2026, 11, 13, 19, 30); // dimanche 13 décembre 2026, le soir

describe('composer la semaine', () => {
  it('donne 7 dîners différents à quelqu’un qui mange de tout', () => {
    const plats = choisirPlats(LES_DINERS, []);
    expect(plats).toHaveLength(NB_JOURS);
    expect(new Set(plats).size).toBe(NB_JOURS);
    for (const id of plats) expect(recette(id)?.cuisinable).toBe(true);
  });

  it('commence par les plats de la maquette', () => {
    expect(choisirPlats(LES_DINERS, [])[0]).toBe('pave-de-saumon-au-citron-et-herbes');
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
