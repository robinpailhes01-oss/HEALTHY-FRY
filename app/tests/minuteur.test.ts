import {
  ajuster, appuyer, basculer, creerCuisson, creerMinuteur, dernierTemps, enMarche, partRestante, resteA, statut,
  statutCuisson, TEXTE_STATUT, tic,
} from '@/logique/minuteur';

const T0 = 1_000_000;
const s = (n: number) => T0 + n * 1000;

describe('le minuteur', () => {
  it('attend qu’on le lance', () => {
    const m = creerMinuteur(600);
    expect(enMarche(m)).toBe(false);
    expect(resteA(m, T0)).toBe(600);
    expect(statut(m, T0)).toBe('pret-a-lancer');
    expect(partRestante(m, T0)).toBe(1);
  });

  it('compte à partir de l’heure de fin', () => {
    const m = basculer(creerMinuteur(600), T0);
    expect(enMarche(m)).toBe(true);
    expect(statut(m, s(1))).toBe('ca-cuit');
    expect(resteA(m, s(60))).toBe(540);
    // Même si rien n'a tourné pendant 5 minutes (app en arrière-plan), le temps est juste.
    expect(resteA(m, s(300))).toBe(300);
    expect(partRestante(m, s(300))).toBe(0.5);
  });

  it('ne bouge plus en pause, puis repart d’où il en était', () => {
    let m = basculer(creerMinuteur(600), T0);
    m = basculer(m, s(100));
    expect(enMarche(m)).toBe(false);
    expect(statut(m, s(100))).toBe('en-pause');
    expect(resteA(m, s(5000))).toBe(500);
    m = basculer(m, s(5000));
    expect(resteA(m, s(5010))).toBe(490);
  });

  it('ajoute et retire une minute, à l’arrêt comme en marche', () => {
    let m = creerMinuteur(600);
    m = ajuster(m, 1, T0);
    expect(resteA(m, T0)).toBe(660);
    expect(m.total).toBe(660);
    m = ajuster(m, -1, T0);
    expect(resteA(m, T0)).toBe(600);

    m = basculer(m, T0);
    m = ajuster(m, -1, s(30));
    expect(enMarche(m)).toBe(true);
    expect(resteA(m, s(30))).toBe(510);
  });

  it('ne descend jamais sous zéro', () => {
    let m = ajuster(creerMinuteur(30), -1, T0);
    expect(resteA(m, T0)).toBe(0);
    m = ajuster(basculer(creerMinuteur(30), T0), -1, s(1));
    expect(resteA(m, s(1))).toBe(0);
    expect(enMarche(m)).toBe(false);
  });

  it('s’arrête tout seul à la fin', () => {
    let m = basculer(creerMinuteur(60), T0);
    expect(tic(m, s(59))).toBe(m);
    m = tic(m, s(60));
    expect(enMarche(m)).toBe(false);
    expect(resteA(m, s(999))).toBe(0);
    expect(statut(m, s(60))).toBe('cest-pret');
    expect(TEXTE_STATUT[statut(m, s(60))]).toBe('C’est prêt.');
    expect(partRestante(m, s(60))).toBe(0);
  });

  it('se remet à zéro quand on rappuie après la fin', () => {
    let m = tic(basculer(creerMinuteur(60), T0), s(60));
    m = basculer(m, s(70));
    expect(resteA(m, s(70))).toBe(60);
    expect(enMarche(m)).toBe(false);
    expect(statut(m, s(70))).toBe('pret-a-lancer');
  });
});

describe('une cuisson en plusieurs temps', () => {
  it('commence par le premier temps de la fiche, sans rien lancer', () => {
    const c = creerCuisson([900, 300]);
    expect(c.phase).toBe(0);
    expect(resteA(c.minuteur, T0)).toBe(900);
    expect(enMarche(c.minuteur)).toBe(false);
    expect(dernierTemps(c)).toBe(false);
    expect(statutCuisson(c, T0)).toBe('pret-a-lancer');
  });

  it('lance et met en pause avec le gros bouton', () => {
    let c = appuyer(creerCuisson([900, 300]), T0);
    expect(statutCuisson(c, s(10))).toBe('ca-cuit');
    c = appuyer(c, s(100));
    expect(statutCuisson(c, s(100))).toBe('en-pause');
    expect(resteA(c.minuteur, s(5000))).toBe(800);
  });

  it('ne dit pas « C’est prêt » à la fin du premier temps, et attend qu’on lance le suivant', () => {
    let c = appuyer(creerCuisson([900, 300]), T0);
    expect(statutCuisson(c, s(900))).toBe('temps-fini');
    // Rien ne démarre tout seul : on a le temps de retourner le plat.
    expect(statutCuisson(c, s(1500))).toBe('temps-fini');
    expect(c.phase).toBe(0);
    c = appuyer(c, s(960));
    expect(c.phase).toBe(1);
    expect(dernierTemps(c)).toBe(true);
    expect(resteA(c.minuteur, s(960))).toBe(300);
    expect(statutCuisson(c, s(970))).toBe('ca-cuit');
    expect(statutCuisson(c, s(1260))).toBe('cest-pret');
  });

  it('garde pour chaque temps la durée écrite dans la fiche', () => {
    let c = appuyer(creerCuisson([360, 120]), T0);
    c = appuyer(c, s(400));
    expect(c.minuteur.total).toBe(120);
    expect(c.phases).toEqual([360, 120]);
  });

  it('recommence au début quand tout est fini', () => {
    let c = appuyer(creerCuisson([60, 30]), T0);
    c = appuyer(c, s(60));
    c = appuyer(c, s(200));
    expect(c.phase).toBe(0);
    expect(enMarche(c.minuteur)).toBe(false);
    expect(resteA(c.minuteur, s(200))).toBe(60);
  });

  it('se comporte comme avant avec un seul temps', () => {
    const c = appuyer(creerCuisson([600]), T0);
    expect(dernierTemps(c)).toBe(true);
    expect(statutCuisson(c, s(300))).toBe('ca-cuit');
    expect(statutCuisson(c, s(600))).toBe('cest-pret');
  });
});
