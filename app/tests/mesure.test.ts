import { appuyerCuisson, changerPlat, composerSemaine, lireEtat, ouvrirCuisson, relire, toutEffacer } from '@/etat/magasin';
import { remplacerEnvoi, suivre } from '@/etat/mesure';
import { decrire, ecrireReponse, ETAPES_DU_TUNNEL } from '@/logique/mesure';
import { LES_DINERS } from '@/logique/recettes';

let recus: { nom: string; details: Record<string, string | number> }[] = [];
const noms = () => recus.map((e) => e.nom);

beforeEach(async () => {
  await toutEffacer();
  await relire();
  recus = [];
  remplacerEnvoi((nom, details) => recus.push({ nom, details }));
});
afterAll(() => remplacerEnvoi(null));

describe('ce que l’app compte', () => {
  it('sépare le nom de l’étape et ses détails', () => {
    expect(decrire({ nom: 'essai_demande', formule: 'annuel' })).toEqual({ nom: 'essai_demande', details: { formule: 'annuel' } });
    expect(decrire({ nom: 'offre_vue' })).toEqual({ nom: 'offre_vue', details: {} });
  });

  it('écrit une réponse à plusieurs choix toujours dans le même ordre', () => {
    expect(ecrireReponse(['porc', 'lactose'])).toBe('lactose, porc');
    expect(ecrireReponse(['ninja'])).toBe('ninja');
  });

  it('suit le tunnel de vente de l’accueil à la demande d’essai', () => {
    expect(ETAPES_DU_TUNNEL).toEqual(['tunnel_commence', 'question_repondue', 'semaine_vue', 'offre_vue', 'essai_demande']);
  });

  it('compte la semaine composée, avec son nombre de photos', () => {
    composerSemaine(new Date(2026, 11, 14));
    expect(recus).toEqual([{ nom: 'semaine_composee', details: { plats: 7, photos: 7 } }]);
  });

  it('compte un plat changé', () => {
    composerSemaine(new Date(2026, 11, 14));
    const autre = LES_DINERS.find((r) => r.preuve && !lireEtat().semaine!.plats.includes(r.id))!;
    changerPlat(1, autre.id);
    expect(noms()).toEqual(['semaine_composee', 'plat_change']);
  });

  it('compte une cuisson lancée une seule fois, pas à chaque pause', () => {
    const id = LES_DINERS[0].id;
    ouvrirCuisson(id, [600]);
    appuyerCuisson(1000); // lancer
    appuyerCuisson(5000); // pause
    appuyerCuisson(9000); // reprise
    expect(recus).toEqual([{ nom: 'cuisson_lancee', details: { recette: id } }]);
  });

  it('n’envoie rien de personnel : seulement des textes courts et des nombres', () => {
    composerSemaine(new Date(2026, 11, 14));
    suivre({ nom: 'question_repondue', etape: 2, question: 'marque', reponse: 'ninja' });
    for (const e of recus) {
      for (const [cle, v] of Object.entries(e.details)) {
        expect(['string', 'number']).toContain(typeof v);
        expect(cle).not.toMatch(/nom|mail|adresse|telephone/i);
      }
    }
  });
});

describe('sans clé (tests, aperçu, version de travail)', () => {
  it('n’a pas de clé dans le dépôt', () => {
    expect(process.env.EXPO_PUBLIC_POSTHOG_KEY).toBeUndefined();
  });

  it('n’envoie rien et ne plante pas', () => {
    remplacerEnvoi(null);
    expect(() => suivre({ nom: 'offre_vue' })).not.toThrow();
    expect(recus).toEqual([]);
  });

  it('une panne de l’outil de mesure ne casse pas l’app', () => {
    remplacerEnvoi(() => {
      throw new Error('panne');
    });
    expect(() => composerSemaine(new Date(2026, 11, 14))).not.toThrow();
    expect(lireEtat().semaine!.plats).toHaveLength(7);
  });
});
