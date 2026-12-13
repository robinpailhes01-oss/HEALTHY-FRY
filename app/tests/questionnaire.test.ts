import {
  aRepondu, choix, cocher, lignesPreparation, NB_QUESTIONS, phraseSemaine, QUESTIONS, REPONSES_VIDES, type Reponses,
} from '@/logique/questionnaire';

const q = (cle: string) => QUESTIONS.find((x) => x.cle === cle)!;

describe('le questionnaire', () => {
  it('a 6 questions, dans l’ordre de la maquette', () => {
    expect(NB_QUESTIONS).toBe(6);
    expect(QUESTIONS.map((x) => x.cle)).toEqual(['foyer', 'marque', 'panier', 'objectif', 'exclus', 'source']);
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
  const r: Reponses = { ...REPONSES_VIDES, foyer: 'deux', marque: 'ninja', panier: 'grand', objectif: 'temps' };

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
    const paniers = QUESTIONS.find((x) => x.cle === 'panier')!.options.map((o) => o.cle);
    const marques = QUESTIONS.find((x) => x.cle === 'marque')!.options.map((o) => o.cle);
    // Les textes des questions : plus de « on règle », « on cale ».
    const aides = QUESTIONS.flatMap((x) => [x.aide, ...x.options.map((o) => o.detail ?? '')]);
    for (const texte of aides) expect(texte).not.toMatch(/r[èé]gl|cal[eé]s?\b/i);
    // Les phrases qui reprennent les réponses : rien sur le panier, rien de « réglé ».
    for (const marque of marques) {
      for (const panier of paniers) {
        const rep = { ...r, marque, panier };
        for (const texte of [...lignesPreparation(rep), phraseSemaine(rep)]) {
          expect(texte).not.toMatch(/r[èé]gl|cal[eé]s?\b|panier/i);
        }
      }
    }
    // La taille du panier ne change aucune phrase.
    expect(phraseSemaine({ ...r, panier: 'petit' })).toBe(phraseSemaine({ ...r, panier: 'double' }));
  });
});
