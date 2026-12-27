import * as Clipboard from 'expo-clipboard';
import { Alert, type AlertButton } from 'react-native';

const faux = { ready: jest.fn(async () => {}), reset: jest.fn(), optIn: jest.fn(async () => {}), optOut: jest.fn(async () => {}), setPersistedProperty: jest.fn(), getDistinctId: jest.fn(() => 'ancien'), capture: jest.fn() };
const mockCreer = jest.fn((..._: unknown[]) => faux);
jest.mock('posthog-react-native', () => ({ PostHogPersistedProperty: { AnonymousId: 'anonymous_id', DistinctId: 'distinct_id', Queue: 'queue' }, PostHog: function (...a: unknown[]) { return mockCreer(...a); } }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('expo-router', () => ({ router: { canDismiss: () => false, dismissAll: jest.fn(), replace: jest.fn() } }));
jest.mock('@/etat/abonnement', () => ({ idAbonnement: jest.fn(async () => 'abo-1') }));

const attendre = () => new Promise((f) => setTimeout(f, 0));

type Mesure = typeof import('@/etat/mesure');
function avecCle(f: (m: Mesure) => Promise<void>) {
  let m!: Mesure;
  process.env.EXPO_PUBLIC_POSTHOG_KEY = 'cle-de-test';
  jest.isolateModules(() => {
    m = jest.requireActual<Mesure>('@/etat/mesure');
  });
  delete process.env.EXPO_PUBLIC_POSTHOG_KEY;
  return f(m);
}

beforeEach(() => jest.clearAllMocks());

describe('l’outil de mesure oublie son identifiant', () => {
  it('quand il tourne : remise à zéro, puis arrêt', () =>
    avecCle(async (m) => {
      m.reglerMesure('oui');
      await m.oublierMesure(true);
      expect(faux.reset).toHaveBeenCalledTimes(1);
      expect(faux.optOut.mock.invocationCallOrder[0]).toBeGreaterThan(faux.reset.mock.invocationCallOrder[0]);
    }));

  it('quand il ne tourne pas (refus, puis relance) : ouvert sans rien compter, juste pour effacer', () =>
    avecCle(async (m) => {
      m.reglerMesure('non');
      await m.oublierMesure(true);
      expect(mockCreer.mock.calls[0][1]).toMatchObject({ defaultOptIn: false, disabled: true });
      expect(faux.optIn).not.toHaveBeenCalled();
      for (const c of ['anonymous_id', 'distinct_id', 'queue']) expect(faux.setPersistedProperty).toHaveBeenCalledWith(c, null);
      // Un oui donné ensuite ouvre un outil qui compte vraiment.
      m.reglerMesure('oui');
      expect(mockCreer.mock.calls[1][1]).toMatchObject({ disabled: false });
    }));

  it('jamais ouvert pour quelqu’un qui n’a jamais dit oui', () =>
    avecCle(async (m) => {
      await m.oublierMesure(false);
      expect(mockCreer).not.toHaveBeenCalled();
    }));
});

describe('la confirmation de « Tout effacer »', () => {
  it('montre les identifiants, les copie, et reste ouverte', async () => {
    const { demanderEffacement } = jest.requireActual<typeof import('@/composants/effacerTout')>('@/composants/effacerTout');
    const AsyncStorage = jest.requireMock('@react-native-async-storage/async-storage').default ?? jest.requireMock('@react-native-async-storage/async-storage');
    const { relire, CLE_STOCKAGE } = jest.requireActual<typeof import('@/etat/magasin')>('@/etat/magasin');
    await AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify({ idMesure: 'mes-1' }));
    await relire();
    const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await demanderEffacement();
    const [, message, boutons] = alerte.mock.calls[0] as [string, string, AlertButton[]];
    expect(message).toContain('mes-1');
    expect(message).toContain('abo-1');
    expect(message).toContain('Garde-les si tu veux nous demander d’effacer ce que nous avons déjà reçu.');
    boutons.find((b) => b.text === 'Copier les identifiants')!.onPress!();
    await attendre();
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('Identifiant de mesure : mes-1\nIdentifiant d’abonnement : abo-1');
    expect(alerte).toHaveBeenCalledTimes(2);
  });
});
