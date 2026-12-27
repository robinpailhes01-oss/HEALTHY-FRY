import AsyncStorage from '@react-native-async-storage/async-storage';

import { appuyerCuisson, changerPlat, choisirMesure, composerSemaine, lireEtat, ouvrirCuisson, relire, toutEffacer } from '@/etat/magasin';
import { compterOuverture, remplacerEnvoi, remplacerTotal, suivre } from '@/etat/mesure';
import { decrire, ecrireReponse, envoiDuTotal, ETAPES_DU_TUNNEL, mesureQuestion } from '@/logique/mesure';
import { LES_DINERS } from '@/logique/recettes';

let recus: { nom: string; details: Record<string, string | number> }[] = [];
const noms = () => recus.map((e) => e.nom);

beforeEach(async () => {
  await toutEffacer();
  await relire();
  recus = [];
  remplacerEnvoi((nom, details) => recus.push({ nom, details }));
  choisirMesure('oui');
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

describe('l’accord', () => {
  it('rien ne part tant que la personne n’a pas répondu', async () => {
    await toutEffacer();
    expect(lireEtat().mesure).toBeNull();
    suivre({ nom: 'offre_vue' });
    composerSemaine(new Date(2026, 11, 14));
    expect(recus).toEqual([]);
  });

  it('rien ne part après un refus, et l’app marche pareil', () => {
    choisirMesure('non');
    composerSemaine(new Date(2026, 11, 14));
    suivre({ nom: 'offre_vue' });
    expect(recus).toEqual([]);
    expect(lireEtat().semaine!.plats).toHaveLength(7);
  });

  it('on peut changer d’avis dans les deux sens', () => {
    suivre({ nom: 'semaine_vue' });
    choisirMesure('non');
    suivre({ nom: 'offre_vue' });
    choisirMesure('oui');
    suivre({ nom: 'offre_fermee' });
    expect(noms()).toEqual(['semaine_vue', 'offre_fermee']);
  });

  it('le choix est gardé sur le téléphone', async () => {
    choisirMesure('non');
    await relire();
    expect(lireEtat().mesure).toBe('non');
  });

  it('un choix gardé illisible vaut « pas de réponse »', async () => {
    await AsyncStorage.setItem('healthyfry.etat.v1', JSON.stringify({ mesure: true, idMesure: 12 }));
    await relire();
    expect(lireEtat().mesure).toBeNull();
    expect(lireEtat().idMesure).toBeNull();
  });
});

describe('ce que la personne ne mange pas', () => {
  it('n’est jamais envoyé : seulement le fait qu’elle a répondu', () => {
    suivre(mesureQuestion(4, 'exclus', ['porc', 'lactose']));
    expect(recus).toEqual([{ nom: 'question_repondue', details: { etape: 4, question: 'exclus' } }]);
    expect(JSON.stringify(recus)).not.toMatch(/porc|lactose/);
  });

  it('les autres réponses partent comme avant', () => {
    suivre(mesureQuestion(2, 'marque', ['ninja']));
    expect(recus[0].details).toEqual({ etape: 2, question: 'marque', reponse: 'ninja' });
  });
});

describe('les totaux anonymes, chez tout le monde', () => {
  let totaux: string[] = [];
  beforeEach(() => {
    totaux = [];
    remplacerTotal((nom) => totaux.push(nom));
  });
  afterAll(() => remplacerTotal(null));

  it.each(['oui', 'non'] as const)('comptent les mêmes étapes après un « %s »', (choix) => {
    choisirMesure(choix);
    compterOuverture();
    suivre({ nom: 'tunnel_commence' });
    suivre({ nom: 'semaine_vue' });
    suivre({ nom: 'offre_vue' });
    suivre({ nom: 'essai_demande', formule: 'annuel' });
    expect(totaux).toEqual(['total_ouverture', 'total_tunnel_commence', 'total_semaine_vue', 'total_offre_vue', 'total_essai_demande']);
  });

  it('ne comptent ni les réponses, ni les recettes, ni les courses', () => {
    choisirMesure('non');
    suivre(mesureQuestion(2, 'marque', ['ninja']));
    suivre({ nom: 'recette_ouverte', recette: 'x' });
    suivre({ nom: 'liste_partagee' });
    composerSemaine(new Date(2026, 11, 14));
    expect(totaux).toEqual([]);
  });

  it('comptent l’ouverture une seule fois par lancement', () => {
    compterOuverture();
    compterOuverture();
    expect(totaux).toEqual(['total_ouverture']);
  });

  it('ne contiennent rien qui distingue une personne ou un téléphone', () => {
    const a = envoiDuTotal('cle', 'total_offre_vue', false);
    expect(a).toEqual({
      api_key: 'cle',
      event: 'total_offre_vue',
      distinct_id: 'total-anonyme',
      properties: { $process_person_profile: false, $geoip_disable: true, version_test: false },
    });
    expect(envoiDuTotal('cle', 'total_offre_vue', false)).toEqual(a);
  });
});
