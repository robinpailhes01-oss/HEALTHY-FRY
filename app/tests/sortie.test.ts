import { MODE_TEST, PAGE_CONDITIONS, PAGE_CONFIDENTIALITE } from '@/donnees/reglages';

/** Ce qui manque pour sortir l'app : Apple exige les deux pages pour un abonnement. */
const manque = (modeTest: boolean, confidentialite: string) => !modeTest && !confidentialite.startsWith('https://');

describe('avant la sortie', () => {
  it('la page de confidentialité est obligatoire dès que la période de test est finie', () => {
    expect(manque(MODE_TEST, PAGE_CONFIDENTIALITE)).toBe(false);
  });

  it('ce contrôle attrape bien une adresse oubliée', () => {
    expect(manque(false, '')).toBe(true);
    expect(manque(false, 'https://exemple.fr/confidentialite')).toBe(false);
    expect(manque(true, '')).toBe(false);
  });

  it('les conditions sont celles d’Apple', () => {
    expect(PAGE_CONDITIONS).toMatch(/^https:\/\/www\.apple\.com\/legal\//);
  });
});
