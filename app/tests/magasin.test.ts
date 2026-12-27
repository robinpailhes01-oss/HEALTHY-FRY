import AsyncStorage from '@react-native-async-storage/async-storage';

import { NIVEAUX_DES_MENUS } from '@/donnees/reglages';
import {
  appuyerCuisson, basculerCoche, changerPlat, CLE_STOCKAGE, composerSemaine, finirTunnel, lireEtat, majMinuteur,
  ouvrirCuisson, personnesDe, platsDe, rafraichirSemaine, reglerPersonnes, relire, repondre, toutDecocher, toutEffacer,
} from '@/etat/magasin';
import { listeDeCourses } from '@/logique/courses';
import { basculer, enMarche, resteA } from '@/logique/minuteur';
import { QUESTIONS } from '@/logique/questionnaire';
import { recette } from '@/logique/recettes';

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

  it('ne garde que le nécessaire : les réponses, la semaine, le nombre de personnes, les cases cochées, les plats cuisinés le choix sur la mesure et l’abonnement', async () => {
    await relire();
    repondre(q('source'), 'tiktok');
    expect(Object.keys(await garde()).sort()).toEqual(['abonne', 'coches', 'cuisines', 'dejaServis', 'idMesure', 'mesure', 'personnes', 'reponses', 'semaine', 'tunnelFini']);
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
    expect(e.reponses).toEqual({ foyer: 'deux', marque: 'ninja', objectif: ['temps'], exclus: ['porc'], source: 'tiktok' });
    // Ce qui n'existait pas encore dans l'ancienne version part de zéro.
    expect(e.personnes).toBeNull();
    expect(e.coches).toEqual([]);
    expect(e.dejaServis).toEqual([]);
    expect(personnesDe(e)).toBe(2);
    // À la prochaine écriture, l'ancienne réponse n'est plus gardée.
    repondre(q('foyer'), 'solo');
    expect(JSON.stringify(await garde())).not.toContain('panier');
  });

  it('relit sans rien casser une réponse « objectif » qui n’est plus proposée, et garde la semaine', async () => {
    const ancien = {
      reponses: { foyer: 'deux', marque: 'ninja', objectif: ['sain', 'budget'], exclus: [], source: 'tiktok' },
      semaine: { debut: '2026-12-13', plats: Array(7).fill('poulet-parmigiana') },
      tunnelFini: true,
      personnes: 4,
      coches: ['citron'],
      dejaServis: [],
    };
    await AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify(ancien));
    await relire();
    const e = lireEtat();
    expect(e.reponses.objectif).toEqual([]);
    expect(e.tunnelFini).toBe(true);
    expect(e.semaine).toEqual(ancien.semaine);
    expect(personnesDe(e)).toBe(4);
    expect(e.coches).toEqual(['citron']);
    // La question est reposée ; la nouvelle réponse est gardée et ne touche pas à la semaine.
    repondre(q('objectif'), 'varier');
    expect(lireEtat().semaine).toEqual(ancien.semaine);
    expect((await garde()).reponses.objectif).toEqual(['varier']);
    expect(JSON.stringify(await garde())).not.toMatch(/sain|budget/);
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
    const plats = platsDe(lireEtat().semaine);
    expect(plats).toHaveLength(7);
    for (const r of plats) expect(r.contient).not.toContain('poisson');
  });

  it('ne compose la semaine qu’avec des recettes notées par des cuisiniers', async () => {
    await relire();
    repondre(q('objectif'), 'temps');
    repondre(q('objectif'), 'varier');
    composerSemaine(DIMANCHE);
    for (const r of platsDe(lireEtat().semaine)) expect(NIVEAUX_DES_MENUS).toContain(r.preuve);
  });

  it('sert d’autres plats la semaine suivante', async () => {
    await relire();
    composerSemaine(DIMANCHE);
    const premiere = lireEtat().semaine!.plats;
    rafraichirSemaine(new Date(2026, 11, 21));
    const deuxieme = lireEtat().semaine!.plats;
    for (const id of deuxieme) expect(premiere).not.toContain(id);
    expect((await garde()).dejaServis).toEqual(expect.arrayContaining(premiere));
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

describe('le nombre de personnes', () => {
  it('suit la réponse « Tu cuisines pour combien ? »', async () => {
    await relire();
    expect(personnesDe(lireEtat())).toBe(2);
    repondre(q('foyer'), 'solo');
    expect(personnesDe(lireEtat())).toBe(1);
    repondre(q('foyer'), 'trois-quatre');
    expect(personnesDe(lireEtat())).toBe(4);
  });

  it('se règle à la main, reste entre 1 et 12, et se garde', async () => {
    await relire();
    repondre(q('foyer'), 'deux');
    reglerPersonnes(6);
    expect(personnesDe(lireEtat())).toBe(6);
    reglerPersonnes(99);
    expect(personnesDe(lireEtat())).toBe(12);
    reglerPersonnes(0);
    expect(personnesDe(lireEtat())).toBe(1);
    reglerPersonnes(3);
    await relire();
    expect(personnesDe(lireEtat())).toBe(3);
  });

  it('revient à la réponse quand on répond de nouveau à la question', async () => {
    await relire();
    repondre(q('foyer'), 'deux');
    reglerPersonnes(6);
    repondre(q('foyer'), 'cinq-plus');
    expect(lireEtat().personnes).toBeNull();
    expect(personnesDe(lireEtat())).toBe(5);
  });
});

describe('une fiche dont les allergènes sont corrigés par une mise à jour', () => {
  // Le bol de riz au saumon (nori) contient peut-être des crustacés depuis le 27/12/2026.
  const BOL = 'bol-de-riz-au-saumon-laque-edamame-concombre';
  const semaineAvecLeBol = async (cuisines: string[]) => {
    await relire();
    repondre(q('exclus'), 'fruits-de-mer');
    composerSemaine(DIMANCHE);
    const e = await garde();
    const plats = [e.semaine.plats[0], BOL, ...e.semaine.plats.filter((id: string) => id !== BOL).slice(2)].slice(0, 7);
    await AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify({ ...e, semaine: { ...e.semaine, plats }, cuisines: [plats[0], ...cuisines] }));
    await relire();
    rafraichirSemaine(new Date(2026, 11, 15));
    return { avant: plats, apres: lireEtat().semaine!.plats };
  };

  it('quitte la semaine commencée de quelqu’un qui n’en mange pas, sans toucher aux autres plats', async () => {
    const { avant, apres } = await semaineAvecLeBol([]);
    expect(apres).toHaveLength(avant.length);
    expect(apres).not.toContain(BOL);
    expect(apres.filter((_, i) => i !== 1)).toEqual(avant.filter((_: string, i: number) => i !== 1));
    expect(recette(apres[1])!.contient).not.toContain('fruits-de-mer');
  });

  it('reste si le plat est déjà cuisiné', async () => {
    const { avant, apres } = await semaineAvecLeBol([BOL]);
    expect(apres).toEqual(avant);
  });
});

describe('les cases cochées de la liste de courses', () => {
  const cles = () => listeDeCourses(platsDe(lireEtat().semaine), personnesDe(lireEtat())).flatMap((r) => r.articles.map((a) => a.cle));

  it('se cochent, se décochent et se gardent sur le téléphone', async () => {
    await relire();
    composerSemaine(DIMANCHE);
    const [a, b] = cles();
    basculerCoche(a);
    basculerCoche(b);
    basculerCoche(a);
    expect(lireEtat().coches).toEqual([b]);
    expect((await garde()).coches).toEqual([b]);
    await relire();
    expect(lireEtat().coches).toEqual([b]);
    toutDecocher();
    expect(lireEtat().coches).toEqual([]);
  });

  it('restent cochées quand on change le nombre de personnes', async () => {
    await relire();
    composerSemaine(DIMANCHE);
    const [a] = cles();
    basculerCoche(a);
    reglerPersonnes(5);
    expect(lireEtat().coches).toEqual([a]);
    expect(cles()).toContain(a);
  });

  it('repartent de zéro avec une nouvelle semaine', async () => {
    await relire();
    composerSemaine(DIMANCHE);
    basculerCoche(cles()[0]);
    composerSemaine(new Date(2026, 11, 21));
    expect(lireEtat().coches).toEqual([]);
  });

  it('oublient un article qui disparaît quand on change un plat', async () => {
    await relire();
    composerSemaine(DIMANCHE);
    const semaine = lireEtat().semaine!;
    const reste = listeDeCourses(platsDe({ ...semaine, plats: semaine.plats.slice(1) }), 2).flatMap((r) => r.articles.map((a) => a.cle));
    const propre = cles().find((c) => !reste.includes(c))!; // un article que seul le plat du premier jour demande
    const commun = reste[0];
    expect(propre).toBeDefined();
    basculerCoche(propre);
    basculerCoche(commun);
    changerPlat(0, semaine.plats[1]);
    expect(lireEtat().coches).toEqual([commun]);
  });
});

describe('le minuteur en cours', () => {
  it('enchaîne les temps d’une cuisson en plusieurs temps, sans rien écrire sur le téléphone', async () => {
    await relire();
    const parmigiana = recette('poulet-parmigiana')!;
    const phases = parmigiana.phases.map((p) => p.min * 60);
    expect(phases.length).toBeGreaterThan(1);
    ouvrirCuisson(parmigiana.id, phases);
    appuyerCuisson(1000);
    expect(enMarche(lireEtat().cuisson!.minuteur)).toBe(true);
    const finDuPremier = 1000 + phases[0] * 1000;
    expect(resteA(lireEtat().cuisson!.minuteur, finDuPremier)).toBe(0);
    expect(lireEtat().cuisson!.phase).toBe(0);
    appuyerCuisson(finDuPremier + 30_000);
    expect(lireEtat().cuisson!.phase).toBe(1);
    expect(resteA(lireEtat().cuisson!.minuteur, finDuPremier + 30_000)).toBe(phases[1]);
    expect(JSON.stringify(await garde())).not.toContain('cuisson');
  });

  it('reste le même quand on revient sur la recette, et n’est pas écrit sur le téléphone', async () => {
    await relire();
    ouvrirCuisson('mini-tacos-croustillants', [480]);
    majMinuteur((m) => basculer(m, 1000));
    const lance = lireEtat().cuisson!.minuteur;
    ouvrirCuisson('mini-tacos-croustillants', [480]);
    expect(lireEtat().cuisson!.minuteur).toBe(lance);
    expect(JSON.stringify(await garde())).not.toContain('minuteur');
    ouvrirCuisson('crevettes-ail-et-paprika', [600]);
    expect(lireEtat().cuisson!.minuteur.finA).toBeNull();
  });
});
