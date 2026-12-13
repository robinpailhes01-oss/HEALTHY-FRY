import donnees from '@/donnees/modes-airfryer.json';
import { marquesACompleter, MODE_GENERIQUE, modeCourt, modePour, MODES, phraseMode, promesseMode } from '@/logique/modes';
import { QUESTIONS } from '@/logique/questionnaire';

const marquesDesQuestions = QUESTIONS.find((q) => q.cle === 'marque')!.options;
const SANS_MARQUE = ['autre', 'inconnue'];

describe('le fichier des modes', () => {
  it('a une fiche pour chaque marque nommée des questions, et aucune pour « Une autre » et « Aucune idée »', () => {
    const nommees = marquesDesQuestions.map((o) => o.cle).filter((c) => !SANS_MARQUE.includes(c));
    expect(Object.keys(MODES).sort()).toEqual([...nommees].sort());
    for (const o of marquesDesQuestions) if (MODES[o.cle]) expect(MODES[o.cle].marque).toBe(o.libelle);
  });

  it('ne contient aucun nom de mode sans l’adresse de sa source', () => {
    for (const f of Object.values(MODES)) {
      expect(['sourcé', 'à compléter']).toContain(f.statut);
      if (f.statut === 'sourcé') {
        expect(f.mode).toBeTruthy();
        expect(f.source).toMatch(/^https:\/\/\S+$/);
      } else {
        // Pas de source : pas de nom, et on dit pourquoi.
        expect(f.mode).toBeNull();
        expect(f.note.length).toBeGreaterThan(10);
      }
    }
  });

  it('a un texte générique', () => {
    expect(MODE_GENERIQUE).toBe('cuisson à air chaud');
  });
});

describe('le mode affiché selon la marque', () => {
  it('donne le nom sourcé et cite la marque', () => {
    const sourcees = Object.entries(MODES).filter(([, f]) => f.statut === 'sourcé');
    for (const [cle, f] of sourcees) {
      expect(modePour(cle)).toEqual({ marque: f.marque, nom: f.mode, generique: false });
      expect(phraseMode(cle)).toBe(`Sur ton ${f.marque} : mode ${f.mode}`);
      expect(modeCourt(cle)).toBe(`mode ${f.mode}`);
      expect(promesseMode(cle)).toBe(`Le bon mode pour ton ${f.marque}`);
    }
  });

  it('se replie sur le texte générique, sans citer de marque, quand on ne sait pas', () => {
    const aCompleter = Object.entries(MODES).filter(([, f]) => f.statut !== 'sourcé').map(([cle]) => cle);
    for (const cle of [...SANS_MARQUE, null, undefined, '', 'marque-inconnue', ...aCompleter]) {
      expect(modePour(cle)).toEqual({ marque: null, nom: 'cuisson à air chaud', generique: true });
      expect(phraseMode(cle)).toBe('Mode cuisson à air chaud');
      expect(modeCourt(cle)).toBe('mode cuisson à air chaud');
      expect(promesseMode(cle)).toBe('Le bon mode pour ton airfryer');
    }
  });

  it('liste les marques à compléter', () => {
    const attendu = Object.values(MODES).filter((f) => f.statut !== 'sourcé').map((f) => f.marque);
    expect(marquesACompleter()).toEqual(attendu);
  });
});

describe('avec un fichier de modes donné (indépendant des données du jour)', () => {
  const charger = (marques: Record<string, unknown>) => {
    let m!: typeof import('@/logique/modes');
    jest.isolateModules(() => {
      jest.doMock('@/donnees/modes-airfryer.json', () => ({ generique: 'cuisson à air chaud', marques }));
      m = require('@/logique/modes');
    });
    jest.dontMock('@/donnees/modes-airfryer.json');
    return m;
  };

  it('affiche le mode d’une marque sourcée', () => {
    const m = charger({
      ninja: { marque: 'Ninja', mode: 'Mode Test', source: 'https://exemple.test/notice', statut: 'sourcé', note: '' },
    });
    expect(m.phraseMode('ninja')).toBe('Sur ton Ninja : mode Mode Test');
    expect(m.modeCourt('ninja')).toBe('mode Mode Test');
    expect(m.promesseMode('ninja')).toBe('Le bon mode pour ton Ninja');
    expect(m.marquesACompleter()).toEqual([]);
  });

  it('refuse un nom sans source, même s’il est écrit dans le fichier', () => {
    const m = charger({
      ninja: { marque: 'Ninja', mode: 'Mode Test', source: null, statut: 'sourcé', note: '' },
      philips: { marque: 'Philips', mode: 'Mode Test', source: 'https://exemple.test', statut: 'à compléter', note: '' },
    });
    for (const cle of ['ninja', 'philips']) {
      expect(m.phraseMode(cle)).toBe('Mode cuisson à air chaud');
      expect(m.promesseMode(cle)).toBe('Le bon mode pour ton airfryer');
    }
    expect(m.marquesACompleter()).toEqual(['Philips']);
  });
});

it('le fichier lu par l’app est bien celui des données', () => {
  expect(donnees.marques).toBe(MODES);
});
