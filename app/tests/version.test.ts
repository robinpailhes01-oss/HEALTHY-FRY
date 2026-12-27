import AsyncStorage from '@react-native-async-storage/async-storage';

import { MODE_TEST } from '@/donnees/reglages';
import { VERSION_DES_DONNEES } from '@/donnees/version';
import {
  appuyerCuisson, basculerCoche, changerPlat, CLE_STOCKAGE, composerSemaine, lireEtat, ouvrirCuisson, personnesDe,
  platsDe, rafraichirSemaine, reglerPersonnes, relire, toutEffacer,
} from '@/etat/magasin';
import { listeDeCourses } from '@/logique/courses';
import { REPONSES_VIDES } from '@/logique/questionnaire';
import { LES_DINERS, recette, RECETTES } from '@/logique/recettes';
import { choisirPlats, estDepassee } from '@/logique/semaine';

/** L'empreinte des données (voir le premier test). Version 3, 27/12/2026 : 44 dîners de plus, avec leur photo. */
const EMPREINTE = 1783695596;

const garde = async () => JSON.parse((await AsyncStorage.getItem(CLE_STOCKAGE)) ?? 'null');
const LUNDI = new Date(2026, 11, 14, 12, 0);
const MARDI = new Date(2026, 11, 15, 8, 0);
const photos = (plats: string[]) => plats.filter((id) => recette(id)!.photo).length;
const cles = (plats: string[], personnes: number) =>
  listeDeCourses(platsDe({ debut: '2026-12-14', plats }), personnes).flatMap((r) => r.articles.map((a) => a.cle));

/** Une semaine gardée par une ancienne version : d'autres plats que ceux que l'app choisirait aujourd'hui. */
const NOUVEAUX = choisirPlats(LES_DINERS, [], { objectifs: ['temps'] });
const ANCIENS = choisirPlats(LES_DINERS, [], { objectifs: ['temps'], dejaServis: NOUVEAUX });

/** Pose sur le téléphone ce qu'une ancienne version y a laissé, puis relance l'app. */
async function telephoneAvec(plus: Record<string, unknown> = {}) {
  const ancien = {
    reponses: { ...REPONSES_VIDES, foyer: 'trois-quatre', marque: 'ninja', objectif: ['temps'], source: 'tiktok' },
    semaine: { debut: '2026-12-14', plats: ANCIENS },
    tunnelFini: true,
    personnes: 3,
    coches: [],
    dejaServis: [],
    ...plus,
  };
  await AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify(ancien));
  await relire();
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await toutEffacer();
});

describe('le numéro de version des données', () => {
  it('bouge quand la banque ou les photos changent', () => {
    // L'empreinte des données : chaque recette, et si elle a une photo.
    let h = 5381;
    for (const c of RECETTES.map((r) => r.id + (r.photo ? '+photo' : '')).sort().join('|')) h = (h * 33 + c.charCodeAt(0)) >>> 0;
    // Si ce test échoue : la banque ou les photos ont changé. Décide si les semaines déjà composées doivent être
    // refaites (donnees/version.ts dit quand), puis écris ici le numéro et la nouvelle empreinte.
    expect({ version: VERSION_DES_DONNEES, empreinte: h }).toEqual({ version: 3, empreinte: EMPREINTE });
  });

  it('une semaine de la version actuelle garde ses plats, et leurs photos apparaissent', async () => {
    await telephoneAvec({ semaine: { debut: '2026-12-14', plats: ANCIENS, donnees: VERSION_DES_DONNEES } });
    rafraichirSemaine(MARDI);
    expect(lireEtat().semaine!.plats).toEqual(ANCIENS);
    expect(photos(ANCIENS)).toBe(7);
  });

  it('est enregistré avec la semaine', async () => {
    await relire();
    composerSemaine(LUNDI);
    expect(lireEtat().semaine!.donnees).toBe(VERSION_DES_DONNEES);
    expect((await garde()).semaine.donnees).toBe(VERSION_DES_DONNEES);
    expect(estDepassee(lireEtat().semaine!)).toBe(false);
  });

  it('une semaine gardée sans numéro date d’avant les photos', () => {
    expect(estDepassee({ debut: '2026-12-14', plats: ANCIENS })).toBe(true);
    expect(estDepassee({ debut: '2026-12-14', plats: ANCIENS, donnees: VERSION_DES_DONNEES - 1 })).toBe(true);
  });
});

describe('une semaine composée par une ancienne version (le cas du test de Robin du 15/12)', () => {
  it('n’a aucun plat en commun avec celle d’aujourd’hui', () => {
    expect(ANCIENS).toHaveLength(7);
    for (const id of ANCIENS) expect(NOUVEAUX).not.toContain(id);
  });

  it('est recomposée au lancement, sur les mêmes jours, avec ses 7 photos', async () => {
    await telephoneAvec();
    expect(lireEtat().semaine!.plats).toEqual(ANCIENS);
    rafraichirSemaine(MARDI);
    const s = lireEtat().semaine!;
    expect(s.debut).toBe('2026-12-14');
    expect(s.donnees).toBe(VERSION_DES_DONNEES);
    expect(new Set(s.plats).size).toBe(7);
    expect(photos(s.plats)).toBe(7);
    expect((await garde()).semaine).toEqual(s);
  });

  it('garde les réponses, le nombre de personnes et la fin du tunnel', async () => {
    await telephoneAvec();
    rafraichirSemaine(MARDI);
    const e = lireEtat();
    expect(e.reponses).toMatchObject({ foyer: 'trois-quatre', marque: 'ninja', objectif: ['temps'], source: 'tiktok' });
    expect(e.personnes).toBe(3);
    expect(personnesDe(e)).toBe(3);
    expect(e.tunnelFini).toBe(true);
    expect(e.dejaServis).toEqual([]);
  });

  it('garde les cases cochées des articles encore dans la liste, et retire les autres', async () => {
    const nouveaux = NOUVEAUX;
    const avant = cles(ANCIENS, 3);
    const apres = cles(nouveaux, 3);
    const reste = avant.find((c) => apres.includes(c))!;
    const disparait = avant.find((c) => !apres.includes(c))!;
    expect(reste).toBeDefined();
    expect(disparait).toBeDefined();
    await telephoneAvec({ coches: [reste, disparait] });
    rafraichirSemaine(MARDI);
    expect(lireEtat().semaine!.plats).toEqual(nouveaux);
    expect(lireEtat().coches).toEqual([reste]);
  });

  it('respecte toujours ce que la personne ne mange pas', async () => {
    const sansPorc = choisirPlats(LES_DINERS, ['porc']);
    await telephoneAvec({
      reponses: { ...REPONSES_VIDES, foyer: 'deux', objectif: ['varier'], exclus: ['porc'] },
      semaine: { debut: '2026-12-14', plats: sansPorc },
    });
    rafraichirSemaine(MARDI);
    for (const r of platsDe(lireEtat().semaine)) expect(r.contient).not.toContain('porc');
    expect(photos(lireEtat().semaine!.plats)).toBe(7);
  });

  it('n’est pas touchée si un de ses plats a déjà été cuisiné', async () => {
    await telephoneAvec({ cuisines: [ANCIENS[0]] });
    rafraichirSemaine(MARDI);
    expect(lireEtat().semaine).toEqual({ debut: '2026-12-14', plats: ANCIENS });
  });

  it('une fois finie, laisse la place à une nouvelle semaine comme d’habitude', async () => {
    await telephoneAvec({ cuisines: [ANCIENS[0]] });
    rafraichirSemaine(new Date(2026, 11, 21, 9, 0));
    const s = lireEtat().semaine!;
    expect(s.debut).toBe('2026-12-21');
    expect(s.donnees).toBe(VERSION_DES_DONNEES);
    expect(lireEtat().cuisines).toEqual([]);
    for (const id of s.plats) expect(ANCIENS).not.toContain(id);
  });
});

describe('une semaine composée par cette version', () => {
  it('n’est jamais recomposée au lancement, même après un changement de plat', async () => {
    await relire();
    composerSemaine(LUNDI);
    const autre = LES_DINERS.find((r) => r.preuve && !r.photo && !lireEtat().semaine!.plats.includes(r.id))!;
    changerPlat(2, autre.id);
    reglerPersonnes(5);
    const liste = listeDeCourses(platsDe(lireEtat().semaine), 5);
    basculerCoche(liste[0].articles[0].cle);
    const avant = lireEtat();
    await relire();
    rafraichirSemaine(MARDI);
    expect(lireEtat().semaine).toEqual(avant.semaine);
    expect(lireEtat().coches).toEqual(avant.coches);
    expect(lireEtat().personnes).toBe(5);
  });

  it('retient le plat dont la cuisson est lancée, et seulement s’il est dans la semaine', async () => {
    await relire();
    composerSemaine(LUNDI);
    const duSoir = lireEtat().semaine!.plats[0];
    ouvrirCuisson(duSoir, [600]);
    expect(lireEtat().cuisines).toEqual([]);
    appuyerCuisson(1000); // lancer
    expect(lireEtat().cuisines).toEqual([duSoir]);
    expect((await garde()).cuisines).toEqual([duSoir]);
    appuyerCuisson(5000); // pause
    appuyerCuisson(9000); // reprise
    expect(lireEtat().cuisines).toEqual([duSoir]);

    const horsSemaine = LES_DINERS.find((r) => !lireEtat().semaine!.plats.includes(r.id) && r.phases.length === 1)!;
    ouvrirCuisson(horsSemaine.id, [600]);
    appuyerCuisson(20_000);
    expect(lireEtat().cuisines).toEqual([duSoir]);
  });
});

describe('le lien « Recommencer depuis le début » de la période de test', () => {
  it('est derrière un seul réglage', () => {
    expect(typeof MODE_TEST).toBe('boolean');
  });

  it('efface tout ce que le téléphone garde', async () => {
    await telephoneAvec({ coches: ['x'], cuisines: [ANCIENS[0]] });
    await toutEffacer();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
    const e = lireEtat();
    expect(e).toMatchObject({ semaine: null, tunnelFini: false, personnes: null, coches: [], dejaServis: [], cuisines: [], cuisson: null });
    expect(e.reponses).toEqual(REPONSES_VIDES);
  });
});
