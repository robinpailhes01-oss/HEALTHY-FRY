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

  it('reprend le foyer, la machine et l’objectif', () => {
    expect(lignesPreparation(r)).toEqual([
      '7 dîners pour 2 personnes',
      'Cuissons réglées pour ton Ninja',
      'Des plats rapides pour tes soirs',
      'Ta liste de courses, regroupée',
    ]);
    expect(phraseSemaine(r)).toBe('Pour 2 personnes, temps calés sur ton grand panier.');
  });

  it('ne nomme pas une marque qu’on ne connaît pas', () => {
    expect(lignesPreparation({ ...r, marque: 'autre' })[1]).toBe('Cuissons réglées pour ton airfryer');
    expect(lignesPreparation({ ...r, marque: 'inconnue' })[1]).toBe('Cuissons réglées pour ton airfryer');
  });
});
