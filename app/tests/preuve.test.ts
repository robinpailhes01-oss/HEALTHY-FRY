import brut from '@/donnees/recettes.gen.json';
import { NIVEAUX_AVEC_BADGE } from '@/donnees/reglages';
import { badgeDe, ecrireAvis, ecrireNote } from '@/logique/preuve';
import { RECETTES } from '@/logique/recettes';

const fiche = (id: string) => brut.find((b) => b.id === id)!;
const AVEC = RECETTES.filter((r) => badgeDe(r) !== null);

describe('le badge de preuve', () => {
  it('n’est affiché que sur les 67 recettes « notée par des cuisiniers »', () => {
    expect(NIVEAUX_AVEC_BADGE).toEqual(['notée par des cuisiniers']);
    const notees = RECETTES.filter((r) => r.preuve === 'notée par des cuisiniers');
    expect(notees).toHaveLength(67);
    expect(AVEC).toHaveLength(67);
    expect(new Set(AVEC)).toEqual(new Set(notees));
  });

  it('ne dit rien sur les autres niveaux ni sur les fiches d’origine', () => {
    const autres = RECETTES.filter((r) => r.preuve !== 'notée par des cuisiniers');
    expect(autres.length).toBe(RECETTES.length - 67);
    expect(autres.some((r) => r.preuve === 'notée, sous la barre' && r.note !== null)).toBe(true);
    for (const r of autres) expect(badgeDe(r)).toBeNull();
  });

  it('écrit les vrais chiffres de la fiche : la note arrondie au dixième, le nombre d’avis exact', () => {
    for (const r of AVEC) {
      const f = fiche(r.id);
      const badge = badgeDe(r)!;
      expect(r.note).toBe(f.note);
      expect(r.avis).toBe(f.avis);
      const m = badge.texte.match(/^(\d(?:,\d)?)\/5 · ([\d ]+) avis sur (.+)$/);
      expect(m).not.toBeNull();
      const note = Number(m![1].replace(',', '.'));
      expect(Math.abs(note - f.note!)).toBeLessThanOrEqual(0.05 + 1e-9);
      expect(Number(m![2].replace(/ /g, ''))).toBe(f.avis);
      expect(m![3]).toBe(f.site_note);
      // La barre de la banque : au moins 4/5 et au moins 10 avis.
      expect(f.note!).toBeGreaterThanOrEqual(4);
      expect(f.avis!).toBeGreaterThanOrEqual(10);
      expect(note).toBeLessThanOrEqual(5);
    }
  });

  it('dit sur quel site la note a été lue', () => {
    for (const r of AVEC) {
      const badge = badgeDe(r)!;
      expect(['BBC Good Food', 'Skinnytaste', 'Well Plated']).toContain(r.siteNote);
      for (const texte of [badge.texte, badge.court, badge.aLire]) expect(texte.endsWith(` sur ${r.siteNote}`)).toBe(true);
      expect(badge.aLire).toContain(String(r.avis));
    }
  });

  it('reprend l’exemple du poulet parmigiana : 4,65 et 12 avis sur BBC Good Food', () => {
    const badge = badgeDe(RECETTES.find((r) => r.id === 'poulet-parmigiana')!)!;
    expect(fiche('poulet-parmigiana').note).toBe(4.65);
    expect(badge.texte).toBe('4,7/5 · 12 avis sur BBC Good Food');
    expect(badge.court).toBe('4,7/5 sur BBC Good Food');
  });

  it('ne prétend jamais que la recette a été testée ou validée par nous', () => {
    for (const r of AVEC) {
      const badge = badgeDe(r)!;
      for (const texte of [badge.texte, badge.court, badge.aLire]) {
        expect(texte).not.toMatch(/test[ée]|valid[ée]|healthy fry|par nous/i);
      }
    }
  });

  it('ne montre rien quand il manque un chiffre', () => {
    const base = { preuve: 'notée par des cuisiniers', note: 4.7, avis: 12, siteNote: 'BBC Good Food' };
    expect(badgeDe(base)).not.toBeNull();
    expect(badgeDe({ ...base, note: null })).toBeNull();
    expect(badgeDe({ ...base, avis: null })).toBeNull();
    expect(badgeDe({ ...base, avis: 0 })).toBeNull();
    expect(badgeDe({ ...base, preuve: null })).toBeNull();
    expect(badgeDe({ ...base, preuve: 'notée, sous la barre' })).toBeNull();
    expect(badgeDe({ ...base, preuve: 'aucune' })).toBeNull();
    // Jamais de note sans sa source.
    expect(badgeDe({ ...base, siteNote: null })).toBeNull();
    expect(badgeDe({ ...base, siteNote: ' ' })).toBeNull();
  });
});

describe('écrire la note et les avis', () => {
  it('arrondit au dixième, la demie vers le haut', () => {
    expect(ecrireNote(4.65)).toBe('4,7');
    expect(ecrireNote(4.35)).toBe('4,4');
    expect(ecrireNote(4.15)).toBe('4,2');
    expect(ecrireNote(4.25)).toBe('4,3');
    expect(ecrireNote(4.72)).toBe('4,7');
    expect(ecrireNote(4.94)).toBe('4,9');
    expect(ecrireNote(4.1)).toBe('4,1');
  });

  it('n’écrit pas de virgule inutile', () => {
    expect(ecrireNote(4)).toBe('4');
    expect(ecrireNote(4.96)).toBe('5');
    expect(ecrireNote(5)).toBe('5');
  });

  it('écrit le nombre d’avis exact', () => {
    expect(ecrireAvis(12)).toBe('12 avis');
    expect(ecrireAvis(852)).toBe('852 avis');
    expect(ecrireAvis(1077)).toBe('1 077 avis');
  });
});
