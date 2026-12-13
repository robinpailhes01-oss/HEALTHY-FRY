import { ajuster, basculer, creerMinuteur, enMarche, partRestante, resteA, statut, TEXTE_STATUT, tic } from '@/logique/minuteur';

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
