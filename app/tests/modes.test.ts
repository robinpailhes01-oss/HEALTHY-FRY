import donnees from '@/donnees/modes-airfryer.json';
import { marquesACompleter, MODE_GENERIQUE, modeCourt, modePour, MODES, phraseMode, promesseMode } from '@/logique/modes';
import { lignesPreparation, phraseSemaine, QUESTIONS, REPONSES_VIDES } from '@/logique/questionnaire';

const marquesDesQuestions = QUESTIONS.find((q) => q.cle === 'marque')!.options;
const SANS_MARQUE = ['autre', 'inconnue'];
const fiches = Object.entries(MODES);

describe('le fichier des modes', () => {
  it('a une fiche pour chaque marque nommée des questions, et aucune pour « Une autre » et « Aucune idée »', () => {
    const nommees = marquesDesQuestions.map((o) => o.cle).filter((c) => !SANS_MARQUE.includes(c));
    expect(Object.keys(MODES).sort()).toEqual([...nommees].sort());
    for (const o of marquesDesQuestions) if (MODES[o.cle]) expect(MODES[o.cle].marque).toBe(o.libelle);
  });

  it('ne contient aucun nom de mode sans l’adresse de sa source', () => {
    for (const [, f] of fiches) {
      expect(['sourcé', 'sans mode', 'à compléter']).toContain(f.statut);
      // Dans tous les cas, on explique : gammes qui diffèrent, ou pourquoi il n'y a pas de source.
      expect(f.note.length).toBeGreaterThan(10);
      if (f.statut === 'sourcé') {
        expect(f.mode).toBeTruthy();
        expect(f.source).toMatch(/^https:\/\/\S+$/);
      } else if (f.statut === 'sans mode') {
        expect(f.mode).toBeNull();
        expect(f.source).toMatch(/^https:\/\/\S+$/);
      } else {
        expect(f.mode).toBeNull();
        expect(f.source).toBeNull();
      }
    }
  });

  it('garde la citation lue dans la source pour chaque marque vérifiée', () => {
    const brutes = donnees.marques as Record<string, { statut: string; citation?: string; type_source?: string }>;
    for (const f of Object.values(brutes)) {
      if (f.statut === 'à compléter') continue;
      expect(f.citation?.length ?? 0).toBeGreaterThan(10);
      expect(f.type_source?.length ?? 0).toBeGreaterThan(10);
    }
  });

  it('a un texte générique', () => {
    expect(MODE_GENERIQUE).toBe('cuisson à air chaud');
  });
});

describe('le mode affiché selon la marque', () => {
  it('donne le nom sourcé et cite la marque', () => {
    for (const [cle, f] of fiches.filter(([, x]) => x.statut === 'sourcé')) {
      expect(modePour(cle)).toEqual({ genre: 'nomme', marque: f.marque, nom: f.mode });
      expect(phraseMode(cle)).toBe(`Sur ton ${f.marque} : mode ${f.mode}`);
      expect(modeCourt(cle)).toBe(`mode ${f.mode}`);
      expect(promesseMode(cle)).toBe(`Le bon mode pour ton ${f.marque}`);
    }
  });

  it('dit qu’il n’y a pas de mode à choisir quand la source le montre', () => {
    for (const [cle, f] of fiches.filter(([, x]) => x.statut === 'sans mode')) {
      expect(modePour(cle)).toEqual({ genre: 'sans-mode', marque: f.marque });
      expect(phraseMode(cle)).toBe(`Sur ton ${f.marque} : pas de mode à choisir`);
      expect(modeCourt(cle)).toBe('pas de mode à choisir');
      expect(promesseMode(cle)).toBeNull();
    }
  });

  it('se replie sur le texte générique, sans citer de marque, quand on ne sait pas', () => {
    const aCompleter = fiches.filter(([, f]) => f.statut === 'à compléter').map(([cle]) => cle);
    for (const cle of [...SANS_MARQUE, null, undefined, '', 'marque-inconnue', ...aCompleter]) {
      expect(modePour(cle)).toEqual({ genre: 'generique', nom: 'cuisson à air chaud' });
      expect(phraseMode(cle)).toBe('Mode cuisson à air chaud');
      expect(modeCourt(cle)).toBe('mode cuisson à air chaud');
      expect(promesseMode(cle)).toBe('Le bon mode pour ton airfryer');
    }
  });

  it('liste les marques à compléter', () => {
    const attendu = fiches.filter(([, f]) => f.statut === 'à compléter').map(([, f]) => f.marque);
    expect(marquesACompleter()).toEqual(attendu);
  });

  it('ne met aucun chiffre dans le mode : ni temps ni température par marque', () => {
    for (const o of marquesDesQuestions) {
      expect(phraseMode(o.cle)).not.toMatch(/\d/);
      expect(modeCourt(o.cle)).not.toMatch(/\d/);
    }
  });
});

describe('avec un fichier de modes donné (indépendant des données du jour)', () => {
  const charger = (marques: Record<string, unknown>) => {
    let m!: typeof import('@/logique/modes');
    let q!: typeof import('@/logique/questionnaire');
    jest.isolateModules(() => {
      jest.doMock('@/donnees/modes-airfryer.json', () => ({ generique: 'cuisson à air chaud', marques }));
      m = require('@/logique/modes');
      q = require('@/logique/questionnaire');
    });
    jest.dontMock('@/donnees/modes-airfryer.json');
    return { m, q };
  };
  const reponses = { ...REPONSES_VIDES, foyer: 'deux' };

  it('affiche le mode d’une marque sourcée', () => {
    const { m, q } = charger({
      ninja: { marque: 'Ninja', mode: 'Mode Test', source: 'https://exemple.test/notice', statut: 'sourcé', note: '' },
    });
    expect(m.phraseMode('ninja')).toBe('Sur ton Ninja : mode Mode Test');
    expect(m.modeCourt('ninja')).toBe('mode Mode Test');
    expect(m.marquesACompleter()).toEqual([]);
    expect(q.lignesPreparation({ ...reponses, marque: 'ninja' }, 2)[1]).toBe('Le bon mode pour ton Ninja');
    expect(q.phraseSemaine({ ...reponses, marque: 'ninja' }, 2)).toBe(
      'Pour 2 personnes. Le bon mode pour ton Ninja, la bonne température, le bon temps.',
    );
  });

  it('ne promet pas de mode à une marque qui n’en a pas', () => {
    const { m, q } = charger({
      philips: { marque: 'Philips', mode: null, source: 'https://exemple.test/page', statut: 'sans mode', note: '' },
    });
    expect(m.phraseMode('philips')).toBe('Sur ton Philips : pas de mode à choisir');
    expect(q.lignesPreparation({ ...reponses, marque: 'philips' }, 2)[1]).toBe('La bonne température, le bon temps');
    expect(q.phraseSemaine({ ...reponses, marque: 'philips' }, 2)).toBe('Pour 2 personnes. La bonne température, le bon temps.');
  });

  it('refuse un nom ou une affirmation sans source, même écrits dans le fichier', () => {
    const { m } = charger({
      ninja: { marque: 'Ninja', mode: 'Mode Test', source: null, statut: 'sourcé', note: '' },
      philips: { marque: 'Philips', mode: null, source: null, statut: 'sans mode', note: '' },
      cosori: { marque: 'Cosori', mode: 'Mode Test', source: 'https://exemple.test', statut: 'à compléter', note: '' },
    });
    for (const cle of ['ninja', 'philips', 'cosori']) {
      expect(m.phraseMode(cle)).toBe('Mode cuisson à air chaud');
      expect(m.promesseMode(cle)).toBe('Le bon mode pour ton airfryer');
    }
    expect(m.marquesACompleter()).toEqual(['Cosori']);
  });
});

it('les phrases de la semaine suivent le mode de la marque choisie', () => {
  for (const o of marquesDesQuestions) {
    const r = { ...REPONSES_VIDES, foyer: 'deux', marque: o.cle };
    const promesse = promesseMode(o.cle);
    expect(lignesPreparation(r, 2)[1]).toBe(promesse ?? 'La bonne température, le bon temps');
    expect(phraseSemaine(r, 2)).toContain('la bonne température, le bon temps.'.slice(promesse ? 0 : 3));
  }
});
