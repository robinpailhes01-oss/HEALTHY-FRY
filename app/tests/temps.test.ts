import brut from '@/donnees/recettes.gen.json';
import {
  A_TESTER, dureeTotale, ecrireChrono, ecrireDuree, ecrirePhases, ecrireTemperature, ecrireTemperatures, libelleDuree,
  lireDuree, lirePhases, lireTemperature, lireTemperatures,
} from '@/logique/temps';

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
    for (const t of temps) expect(lirePhases(t)).not.toBeNull();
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
    for (const t of temperatures) expect(lireTemperatures(t)).not.toBeNull();
  });
});

describe('lire une cuisson en plusieurs temps', () => {
  it('découpe sur le « + »', () => {
    expect(lirePhases('10 min')).toEqual([{ min: 10, max: 10 }]);
    expect(lirePhases('15 min + 5 à 10 min')).toEqual([{ min: 15, max: 15 }, { min: 5, max: 10 }]);
    expect(dureeTotale(lirePhases('15 min + 5 à 10 min')!)).toEqual({ min: 20, max: 25 });
  });

  it('compte une heure pour 60 min et « par face » pour deux temps', () => {
    expect(lirePhases('1 heure + 10 min')).toEqual([{ min: 60, max: 60 }, { min: 10, max: 10 }]);
    expect(lirePhases('4 min par face')).toEqual([{ min: 4, max: 4 }, { min: 4, max: 4 }]);
  });

  it('n’ajoute pas ce qui est entre parenthèses', () => {
    expect(lirePhases('12 min (légumes : 12 min en même temps)')).toEqual([{ min: 12, max: 12 }]);
  });

  it('ne devine rien si un morceau ne se lit pas', () => {
    for (const t of [null, '', 'jusqu’à ce que ce soit doré', '10 min + un peu', '10 à 5 min']) expect(lirePhases(t)).toBeNull();
  });

  it('lit plusieurs températures dans l’ordre', () => {
    expect(lireTemperatures('180°C')).toEqual([180]);
    expect(lireTemperatures('200°C puis 180°C')).toEqual([200, 180]);
    expect(lireTemperatures('190°C et 200°C')).toEqual([190, 200]);
    expect(lireTemperatures('chaud puis 180°C')).toBeNull();
    expect(lireTemperatures(null)).toBeNull();
  });

  it('comprend les temps et les températures de toutes les recettes de la banque', () => {
    for (const r of brut.filter((x) => x.origine === 'banque')) {
      expect(lirePhases(r.temps_cuisson)).not.toBeNull();
      expect(lireTemperatures(r.temperature)).not.toBeNull();
    }
  });
});

describe('écrire', () => {
  it('écrit une heure et plus en heures', () => {
    expect(ecrireDuree({ min: 60, max: 60 })).toBe('1 h');
    expect(ecrireDuree({ min: 70, max: 70 })).toBe('1 h 10');
    expect(ecrireDuree({ min: 65, max: 65 })).toBe('1 h 05');
  });

  it('écrit les temps et les températures d’une cuisson en plusieurs temps', () => {
    expect(ecrirePhases([{ min: 15, max: 15 }, { min: 5, max: 10 }])).toBe('15 min + 5 à 10 min');
    expect(ecrireTemperatures([200, 180])).toBe('200 °C puis 180 °C');
    expect(ecrireTemperatures([180])).toBe('180 °C');
  });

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
