import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  changerPlat, CLE_STOCKAGE, composerSemaine, finirTunnel, lireEtat, majMinuteur, ouvrirCuisson, rafraichirSemaine,
  relire, repondre, toutEffacer,
} from '@/etat/magasin';
import { basculer } from '@/logique/minuteur';
import { QUESTIONS } from '@/logique/questionnaire';

const q = (cle: string) => QUESTIONS.find((x) => x.cle === cle)!;
const garde = async () => JSON.parse((await AsyncStorage.getItem(CLE_STOCKAGE)) ?? 'null');
const DIMANCHE = new Date(2026, 11, 13, 19, 0);

beforeEach(async () => {
  await AsyncStorage.clear();
  await toutEffacer();
});

describe('ce que le téléphone retient', () => {
  it('part de zéro au premier lancement', async () => {
    await relire();
    const e = lireEtat();
    expect(e.pret).toBe(true);
    expect(e.tunnelFini).toBe(false);
    expect(e.semaine).toBeNull();
    expect(e.reponses.foyer).toBeNull();
  });

  it('garde les réponses, la semaine et la fin du tunnel', async () => {
    await relire();
    repondre(q('foyer'), 'deux');
    repondre(q('exclus'), 'porc');
    composerSemaine(DIMANCHE);
    finirTunnel();
    const ecrit = await garde();
    expect(ecrit.reponses.foyer).toBe('deux');
    expect(ecrit.reponses.exclus).toEqual(['porc']);
    expect(ecrit.semaine.plats).toHaveLength(7);
    expect(ecrit.semaine.debut).toBe('2026-12-13');
    expect(ecrit.tunnelFini).toBe(true);
  });

  it('retrouve tout après une fermeture de l’app', async () => {
    await relire();
    repondre(q('marque'), 'ninja');
    composerSemaine(DIMANCHE);
    finirTunnel();
    const avant = lireEtat().semaine;

    await relire(); // comme un nouveau lancement
    const e = lireEtat();
    expect(e.reponses.marque).toBe('ninja');
    expect(e.semaine).toEqual(avant);
    expect(e.tunnelFini).toBe(true);
  });

  it('ne garde que le nécessaire : rien d’autre que les réponses et la semaine', async () => {
    await relire();
    repondre(q('source'), 'tiktok');
    expect(Object.keys(await garde()).sort()).toEqual(['reponses', 'semaine', 'tunnelFini']);
    expect(await AsyncStorage.getAllKeys()).toEqual([CLE_STOCKAGE]);
  });

  it('relit sans rien casser des réponses gardées avant le retrait de la question « panier »', async () => {
    const ancien = {
      reponses: { foyer: 'deux', marque: 'ninja', panier: 'grand', objectif: 'temps', exclus: ['porc'], source: 'tiktok' },
      semaine: { debut: '2026-12-13', plats: Array(7).fill('mini-tacos-croustillants') },
      tunnelFini: true,
    };
    await AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify(ancien));
    await relire();
    const e = lireEtat();
    expect(e.tunnelFini).toBe(true);
    expect(e.semaine).toEqual(ancien.semaine);
    expect(e.reponses).toEqual({ foyer: 'deux', marque: 'ninja', objectif: 'temps', exclus: ['porc'], source: 'tiktok' });
    // À la prochaine écriture, l'ancienne réponse n'est plus gardée.
    repondre(q('foyer'), 'solo');
    expect(JSON.stringify(await garde())).not.toContain('panier');
  });

  it('repart de zéro si ce qui est gardé est abîmé', async () => {
    await AsyncStorage.setItem(CLE_STOCKAGE, '{pas du json');
    await relire();
    expect(lireEtat().pret).toBe(true);
    expect(lireEtat().semaine).toBeNull();
  });

  it('efface tout sur demande', async () => {
    await relire();
    repondre(q('foyer'), 'solo');
    await toutEffacer();
    expect(await garde()).toBeNull();
    expect(lireEtat().reponses.foyer).toBeNull();
  });
});

describe('la semaine dans le temps', () => {
  it('écarte les plats refusés', async () => {
    await relire();
    repondre(q('exclus'), 'poisson');
    composerSemaine(DIMANCHE);
    expect(lireEtat().semaine!.plats).not.toContain('pave-de-saumon-au-citron-et-herbes');
  });

  it('garde la semaine en cours, et en compose une nouvelle quand elle est finie', async () => {
    await relire();
    composerSemaine(DIMANCHE);
    rafraichirSemaine(new Date(2026, 11, 16));
    expect(lireEtat().semaine!.debut).toBe('2026-12-13');
    rafraichirSemaine(new Date(2026, 11, 21));
    expect(lireEtat().semaine!.debut).toBe('2026-12-21');
  });

  it('change un plat et le garde', async () => {
    await relire();
    composerSemaine(DIMANCHE);
    changerPlat(1, 'legumes-rotis-au-miel-et-herbes');
    expect(lireEtat().semaine!.plats[1]).toBe('legumes-rotis-au-miel-et-herbes');
    expect((await garde()).semaine.plats[1]).toBe('legumes-rotis-au-miel-et-herbes');
  });
});

describe('le minuteur en cours', () => {
  it('reste le même quand on revient sur la recette, et n’est pas écrit sur le téléphone', async () => {
    await relire();
    ouvrirCuisson('mini-tacos-croustillants', 480);
    majMinuteur((m) => basculer(m, 1000));
    const lance = lireEtat().cuisson!.minuteur;
    ouvrirCuisson('mini-tacos-croustillants', 480);
    expect(lireEtat().cuisson!.minuteur).toBe(lance);
    expect(JSON.stringify(await garde())).not.toContain('minuteur');
    ouvrirCuisson('crevettes-ail-et-paprika', 600);
    expect(lireEtat().cuisson!.minuteur.finA).toBeNull();
  });
});
