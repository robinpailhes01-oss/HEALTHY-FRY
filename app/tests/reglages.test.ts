import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  basculerCoche, CLE_STOCKAGE, composerSemaine, lireEtat, modifierReponses, platsDe, reglerPersonnes, repondre, toutEffacer,
} from '@/etat/magasin';
import { listeDeCourses } from '@/logique/courses';
import { QUESTIONS, REPONSES_VIDES, resumeReponse } from '@/logique/questionnaire';
import { LES_DINERS } from '@/logique/recettes';
import { dinersPossibles } from '@/logique/semaine';

const LUNDI = new Date(2026, 11, 28, 12);
const q = (cle: string) => QUESTIONS.find((x) => x.cle === cle)!;

beforeEach(async () => {
  await toutEffacer();
  repondre(q('foyer'), 'deux');
  repondre(q('marque'), 'ninja');
  repondre(q('objectif'), 'varier');
  composerSemaine(LUNDI);
});

describe('changer une réponse dans les Réglages', () => {
  it.each(q('exclus').options.map((o) => o.cle).filter((c) => c !== 'rien'))('« %s » écarté : plus aucun plat concerné dans la semaine, les autres restent à leur jour', (cle) => {
    const avant = lireEtat().semaine!;
    modifierReponses({ ...lireEtat().reponses, exclus: [cle] }, LUNDI);
    const apres = lireEtat().semaine!;
    const permis = new Set(dinersPossibles(LES_DINERS, [cle]).map((r) => r.id));
    expect(apres.debut).toBe(avant.debut);
    expect(apres.plats).toHaveLength(7);
    expect(new Set(apres.plats).size).toBe(7);
    apres.plats.forEach((id, i) => {
      expect(permis.has(id)).toBe(true);
      if (permis.has(avant.plats[i])) expect(id).toBe(avant.plats[i]);
    });
  });

  it('régime très strict : sept soirs remplis, avec seulement des plats permis', () => {
    const exclus = ['viande', 'poisson', 'fruits-de-mer', 'lactose', 'gluten'];
    modifierReponses({ ...lireEtat().reponses, exclus }, LUNDI);
    const permis = new Set(dinersPossibles(LES_DINERS, exclus).map((r) => r.id));
    const { plats } = lireEtat().semaine!;
    expect(plats).toHaveLength(7);
    expect(plats.every((id) => permis.has(id))).toBe(true);
    // Tous les plats permis servent avant qu'un seul ne revienne.
    expect(new Set(plats).size).toBe(Math.min(7, permis.size));
  });

  it('un autre airfryer ne change ni la semaine, ni les cases cochées, ni le nombre de personnes', () => {
    reglerPersonnes(5);
    basculerCoche(listeDeCourses(platsDe(lireEtat().semaine), 5)[0].articles[0].cle);
    const { semaine, coches } = lireEtat();
    modifierReponses({ ...lireEtat().reponses, marque: 'cosori' }, LUNDI);
    expect(lireEtat()).toMatchObject({ semaine, coches, personnes: 5, reponses: { marque: 'cosori' } });
  });

  it('le changement est gardé sur le téléphone', async () => {
    modifierReponses({ ...lireEtat().reponses, exclus: ['porc'] }, LUNDI);
    const garde = JSON.parse((await AsyncStorage.getItem(CLE_STOCKAGE))!);
    expect(garde.reponses.exclus).toEqual(['porc']);
    expect(garde.semaine).toEqual(lireEtat().semaine);
  });
});

it('écrit la réponse en clair', () => {
  expect(resumeReponse('marque', REPONSES_VIDES)).toBe('À choisir');
  expect(resumeReponse('marque', { ...REPONSES_VIDES, marque: 'ninja' })).toBe('Ninja');
  expect(resumeReponse('exclus', REPONSES_VIDES)).toBe('Je mange de tout');
  expect(resumeReponse('exclus', { ...REPONSES_VIDES, exclus: ['gluten', 'porc'] })).toBe('Porc, gluten');
});
