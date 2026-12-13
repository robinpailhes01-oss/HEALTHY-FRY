import {
  aRepondu, choix, cocher, lignesPreparation, NB_QUESTIONS, phraseSemaine, QUESTIONS, reponsesConnues, REPONSES_VIDES,
  type Reponses,
} from '@/logique/questionnaire';

const q = (cle: string) => QUESTIONS.find((x) => x.cle === cle)!;

describe('le questionnaire', () => {
  it('a 5 questions, dans l’ordre de la maquette, sans la taille du panier', () => {
    expect(NB_QUESTIONS).toBe(5);
    expect(QUESTIONS.map((x) => x.cle)).toEqual(['foyer', 'marque', 'objectif', 'exclus', 'source']);
    expect(JSON.stringify(QUESTIONS)).not.toMatch(/panier/i);
    expect(Object.keys(REPONSES_VIDES).sort()).toEqual(['exclus', 'foyer', 'marque', 'objectif', 'source']);
  });

  it('n’a aucune option en double', () => {
    for (const question of QUESTIONS) {
      const cles = question.options.map((o) => o.cle);
      expect(new Set(cles).size).toBe(cles.length);
    }
  });

  it('ne précoche rien, sauf « Je mange de tout »', () => {
    for (const question of QUESTIONS) {
      if (question.cle === 'exclus') expect(choix(question, REPONSES_VIDES)).toEqual(['rien']);
      else expect(aRepondu(question, REPONSES_VIDES)).toBe(false);
    }
  });

  it('garde une seule réponse par question simple', () => {
    let r = cocher(q('foyer'), REPONSES_VIDES, 'solo');
    r = cocher(q('foyer'), r, 'deux');
    expect(r.foyer).toBe('deux');
    expect(choix(q('foyer'), r)).toEqual(['deux']);
    expect(REPONSES_VIDES.foyer).toBeNull();
  });

  it('cumule ce qu’on ne mange pas, et « Je mange de tout » efface tout', () => {
    let r = cocher(q('exclus'), REPONSES_VIDES, 'porc');
    r = cocher(q('exclus'), r, 'gluten');
    expect(r.exclus).toEqual(['porc', 'gluten']);
    r = cocher(q('exclus'), r, 'porc');
    expect(r.exclus).toEqual(['gluten']);
    r = cocher(q('exclus'), r, 'rien');
    expect(r.exclus).toEqual([]);
    expect(choix(q('exclus'), r)).toEqual(['rien']);
  });
});

describe('les phrases qui reprennent les réponses', () => {
  const r: Reponses = { ...REPONSES_VIDES, foyer: 'deux', marque: 'ninja', objectif: 'temps' };

  it('reprend le foyer et l’objectif', () => {
    const lignes = lignesPreparation(r);
    expect(lignes).toHaveLength(4);
    expect(lignes[0]).toBe('7 dîners pour 2 personnes');
    expect(lignes[2]).toBe('Des plats rapides pour tes soirs');
    expect(lignes[3]).toBe('Ta liste de courses, regroupée');
    expect(phraseSemaine(r)).toMatch(/^Pour 2 personnes\. (Le bon mode pour ton \S+, l|L)a bonne température, le bon temps\.$/);
  });

  it('parle du mode, sans citer de marque quand on ne la connaît pas', () => {
    for (const marque of ['autre', 'inconnue', null]) {
      expect(lignesPreparation({ ...r, marque })[1]).toBe('Le bon mode pour ton airfryer');
      expect(phraseSemaine({ ...r, marque })).toBe(
        'Pour 2 personnes. Le bon mode pour ton airfryer, la bonne température, le bon temps.',
      );
    }
  });

  it('ne promet plus de temps réglé par machine ni par panier', () => {
    const marques = QUESTIONS.find((x) => x.cle === 'marque')!.options.map((o) => o.cle);
    const ecrits = QUESTIONS.flatMap((x) => [x.titre, x.aide, ...x.options.flatMap((o) => [o.libelle, o.detail ?? ''])]);
    for (const marque of marques) ecrits.push(...lignesPreparation({ ...r, marque }), phraseSemaine({ ...r, marque }));
    for (const texte of ecrits) expect(texte).not.toMatch(/r[èé]gl|cal[eé]s?\b|panier/i);
  });
});

describe('des réponses relues sur le téléphone', () => {
  it('laisse de côté une ancienne réponse « panier » et garde le reste', () => {
    const anciennes = { foyer: 'deux', marque: 'ninja', panier: 'grand', objectif: 'temps', exclus: ['porc'], source: 'tiktok' };
    expect(reponsesConnues(anciennes)).toEqual({ foyer: 'deux', marque: 'ninja', objectif: 'temps', exclus: ['porc'], source: 'tiktok' });
  });

  it('repart de réponses vides quand ce qui est gardé est absent ou abîmé', () => {
    for (const abime of [null, undefined, 'texte', 12, [], { foyer: 3, exclus: 'porc', marque: null }]) {
      expect(reponsesConnues(abime)).toEqual(REPONSES_VIDES);
    }
    expect(reponsesConnues({ exclus: ['porc', 4, null, 'gluten'] }).exclus).toEqual(['porc', 'gluten']);
  });
});
