import {
  aRepondu, choix, cocher, lignesPreparation, NB_QUESTIONS, phraseObjectif, phraseSemaine, questionAReposer, QUESTIONS,
  reponsesConnues, REPONSES_VIDES, type Reponses,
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

  it('accepte plusieurs réponses à « Qu’est-ce qui t’aiderait le plus ? »', () => {
    expect(q('objectif').plusieurs).toBe(true);
    expect(q('objectif').aide).toMatch(/plusieurs choix/i);
    let r = cocher(q('objectif'), REPONSES_VIDES, 'temps');
    r = cocher(q('objectif'), r, 'varier');
    expect(r.objectif).toEqual(['temps', 'varier']);
    expect(choix(q('objectif'), r)).toEqual(['temps', 'varier']);
    // Un deuxième appui décoche.
    r = cocher(q('objectif'), r, 'temps');
    expect(r.objectif).toEqual(['varier']);
    expect(REPONSES_VIDES.objectif).toEqual([]);
  });

  it('ne propose plus que « Gagner du temps le soir » et « Varier »', () => {
    expect(q('objectif').options.map((o) => o.cle)).toEqual(['temps', 'varier']);
    expect(JSON.stringify(q('objectif'))).not.toMatch(/sain|budget|dépenser/i);
  });

  it('demande au moins une réponse pour continuer', () => {
    expect(aRepondu(q('objectif'), REPONSES_VIDES)).toBe(false);
    let r = cocher(q('objectif'), REPONSES_VIDES, 'varier');
    expect(aRepondu(q('objectif'), r)).toBe(true);
    r = cocher(q('objectif'), r, 'varier');
    expect(aRepondu(q('objectif'), r)).toBe(false);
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
  const r: Reponses = { ...REPONSES_VIDES, foyer: 'deux', marque: 'ninja', objectif: ['temps'] };

  it('reprend le foyer et l’objectif', () => {
    const lignes = lignesPreparation(r, 2);
    expect(lignes).toHaveLength(4);
    expect(lignes[0]).toBe('7 dîners pour 2 personnes');
    expect(lignes[2]).toBe('Des plats rapides pour tes soirs');
    expect(lignes[3]).toBe('Ta liste de courses, regroupée');
    expect(phraseSemaine(r, 2)).toMatch(/^Pour 2 personnes\. (Le bon mode pour ton \S+, l|L)a bonne température, le bon temps\.$/);
  });

  it('suit le nombre de personnes réglé, au singulier comme au pluriel', () => {
    expect(lignesPreparation(r, 1)[0]).toBe('7 dîners pour 1 personne');
    expect(lignesPreparation(r, 5)[0]).toBe('7 dîners pour 5 personnes');
    expect(phraseSemaine(r, 1)).toMatch(/^Pour 1 personne\. /);
  });

  it('reprend une réponse, ou une formule quand il y en a plusieurs', () => {
    expect(phraseObjectif(['temps'])).toBe('Des plats rapides pour tes soirs');
    expect(phraseObjectif(['varier'])).toBe('Des plats variés pour tes soirs');
    expect(phraseObjectif(['temps', 'varier'])).toBe('Des plats rapides et variés pour tes soirs');
    // L'ordre des appuis ne change pas la phrase.
    expect(phraseObjectif(['varier', 'temps'])).toBe('Des plats rapides et variés pour tes soirs');
    // Les réponses retirées le 15/12/2026 ne donnent plus aucune phrase.
    for (const objectifs of [['sain'], ['budget'], ['sain', 'budget'], ['sain', 'temps'], ['sain', 'temps', 'budget', 'varier']]) {
      expect(phraseObjectif(objectifs)).not.toMatch(/sain|budget|économique|envies/i);
    }
    expect(phraseObjectif(['sain', 'temps'])).toBe('Des plats rapides pour tes soirs');
    expect(phraseObjectif(['sain', 'temps', 'budget', 'varier'])).toBe('Des plats rapides et variés pour tes soirs');
    expect(lignesPreparation({ ...r, objectif: ['varier', 'temps'] }, 2)[2]).toBe('Des plats rapides et variés pour tes soirs');
  });

  it('parle du mode, sans citer de marque quand on ne la connaît pas', () => {
    for (const marque of ['autre', 'inconnue', null]) {
      expect(lignesPreparation({ ...r, marque }, 2)[1]).toBe('Le bon mode pour ton airfryer');
      expect(phraseSemaine({ ...r, marque }, 2)).toBe(
        'Pour 2 personnes. Le bon mode pour ton airfryer, la bonne température, le bon temps.',
      );
    }
  });

  it('ne promet plus de temps réglé par machine ni par panier', () => {
    const marques = QUESTIONS.find((x) => x.cle === 'marque')!.options.map((o) => o.cle);
    const ecrits = QUESTIONS.flatMap((x) => [x.titre, x.aide, ...x.options.flatMap((o) => [o.libelle, o.detail ?? ''])]);
    for (const marque of marques) ecrits.push(...lignesPreparation({ ...r, marque }, 2), phraseSemaine({ ...r, marque }, 2));
    for (const texte of ecrits) expect(texte).not.toMatch(/r[èé]gl|cal[eé]s?\b|panier/i);
  });
});

describe('des réponses relues sur le téléphone', () => {
  it('laisse de côté une ancienne réponse « panier » et garde le reste', () => {
    const anciennes = { foyer: 'deux', marque: 'ninja', panier: 'grand', objectif: 'temps', exclus: ['porc'], source: 'tiktok' };
    expect(reponsesConnues(anciennes)).toEqual({ foyer: 'deux', marque: 'ninja', objectif: ['temps'], exclus: ['porc'], source: 'tiktok' });
  });

  it('relit une ancienne réponse unique à « objectif » comme une liste d’un seul choix', () => {
    expect(reponsesConnues({ objectif: 'varier' }).objectif).toEqual(['varier']);
    expect(reponsesConnues({ objectif: ['temps', 'varier'] }).objectif).toEqual(['temps', 'varier']);
    // Une clé inconnue, un doublon ou autre chose que du texte ne sont pas gardés.
    expect(reponsesConnues({ objectif: ['temps', 'temps', 'inconnu', 3] }).objectif).toEqual(['temps']);
    expect(reponsesConnues({ objectif: 'inconnu' }).objectif).toEqual([]);
    expect(reponsesConnues({ objectif: null }).objectif).toEqual([]);
  });

  it('laisse de côté « sain » et « budget », retirées de la question, sans rien casser', () => {
    expect(reponsesConnues({ objectif: ['sain', 'temps'] }).objectif).toEqual(['temps']);
    expect(reponsesConnues({ objectif: ['budget', 'varier', 'sain'] }).objectif).toEqual(['varier']);
    expect(reponsesConnues({ objectif: ['sain', 'budget'] }).objectif).toEqual([]);
    expect(reponsesConnues({ objectif: 'sain' }).objectif).toEqual([]);
    // Le reste des réponses est gardé tel quel.
    const garde = reponsesConnues({ foyer: 'deux', marque: 'ninja', objectif: ['sain'], exclus: ['porc'], source: 'tiktok' });
    expect(garde).toEqual({ foyer: 'deux', marque: 'ninja', objectif: [], exclus: ['porc'], source: 'tiktok' });
  });

  it('repose la question dont il ne reste aucune réponse', () => {
    const complet: Reponses = { foyer: 'deux', marque: 'ninja', objectif: ['temps'], exclus: [], source: 'tiktok' };
    expect(questionAReposer(complet)).toBeNull();
    expect(questionAReposer(reponsesConnues({ ...complet, objectif: ['sain', 'temps'] }))).toBeNull();
    expect(questionAReposer(reponsesConnues({ ...complet, objectif: ['sain', 'budget'] }))).toBe(3);
    expect(QUESTIONS[3 - 1].cle).toBe('objectif');
    expect(questionAReposer(REPONSES_VIDES)).toBe(1);
  });

  it('repart de réponses vides quand ce qui est gardé est absent ou abîmé', () => {
    for (const abime of [null, undefined, 'texte', 12, [], { foyer: 3, exclus: 'porc', marque: null }]) {
      expect(reponsesConnues(abime)).toEqual(REPONSES_VIDES);
    }
    expect(reponsesConnues({ exclus: ['porc', 4, null, 'gluten'] }).exclus).toEqual(['porc', 'gluten']);
  });
});
