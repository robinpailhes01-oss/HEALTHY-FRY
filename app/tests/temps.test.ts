import brut from '@/donnees/recettes.gen.json';
import { A_TESTER, ecrireChrono, ecrireDuree, ecrireTemperature, libelleDuree, lireDuree, lireTemperature } from '@/logique/temps';

describe('lire un temps de cuisson', () => {
  it('comprend un temps simple', () => {
    expect(lireDuree('10 min')).toEqual({ min: 10, max: 10 });
  });

  it('comprend une fourchette, écrite « à » ou avec un tiret', () => {
    expect(lireDuree('8 à 10 min')).toEqual({ min: 8, max: 10 });
    expect(lireDuree('22-25 min')).toEqual({ min: 22, max: 25 });
    expect(lireDuree('8–10 minutes')).toEqual({ min: 8, max: 10 });
  });

  it('ne devine rien quand le texte n’est pas un temps', () => {
    for (const t of [null, undefined, '', 'environ 10 min', 'à tester', '10', '0 min', '12 à 8 min', '1 h']) {
      expect(lireDuree(t)).toBeNull();
    }
  });

  it('comprend tous les temps écrits dans les fiches', () => {
    const temps = [...new Set(brut.map((r) => r.temps_cuisson).filter(Boolean))] as string[];
    expect(temps.length).toBeGreaterThan(5);
    for (const t of temps) expect(lireDuree(t)).not.toBeNull();
  });
});

describe('lire une température', () => {
  it('comprend « 180°C » et « 180 °C »', () => {
    expect(lireTemperature('180°C')).toBe(180);
    expect(lireTemperature('180 °C')).toBe(180);
  });

  it('ne devine rien sinon', () => {
    for (const t of [null, '', 'chaud', '180', '180 à 200°C']) expect(lireTemperature(t)).toBeNull();
  });

  it('comprend toutes les températures écrites dans les fiches', () => {
    const temperatures = [...new Set(brut.map((r) => r.temperature).filter(Boolean))] as string[];
    for (const t of temperatures) expect(lireTemperature(t)).not.toBeNull();
  });
});

describe('écrire', () => {
  it('écrit un temps ou une fourchette', () => {
    expect(ecrireDuree({ min: 10, max: 10 })).toBe('10 min');
    expect(ecrireDuree({ min: 8, max: 10 })).toBe('8 à 10 min');
    expect(ecrireTemperature(180)).toBe('180 °C');
  });

  it('écrit le chrono sur deux chiffres', () => {
    expect(ecrireChrono(545)).toBe('09:05');
    expect(ecrireChrono(600)).toBe('10:00');
    expect(ecrireChrono(0)).toBe('00:00');
    expect(ecrireChrono(-3)).toBe('00:00');
  });
});

describe('le surgelé', () => {
  it('affiche « à tester » et jamais un temps', () => {
    const fiche = { min: 8, max: 10 };
    expect(libelleDuree(fiche, 'surgele')).toBe(A_TESTER);
    expect(libelleDuree(fiche, 'surgele')).toBe('à tester');
    expect(libelleDuree(fiche, 'surgele')).not.toMatch(/\d/);
    expect(libelleDuree(fiche, 'frais')).toBe('8 à 10 min');
  });
});
