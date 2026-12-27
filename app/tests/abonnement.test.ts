import { lireEtat, noterAbonne, relire, toutEffacer } from '@/etat/magasin';
import { semaineFermee } from '@/logique/acces';
import { acheter, DROIT, essaiPossible, idAbonnement, prixApple, remplacerBoutique, restaurer, suivreAbonnement, venteOuverte, type Boutique } from '@/etat/abonnement';

const client = (actif: boolean) => ({ entitlements: { active: actif ? { [DROIT]: {} } : {} } });
const annual = { product: { identifier: 'healthyfry_annuel', priceString: '29,99 €' } };
const monthly = { product: { identifier: 'healthyfry_mensuel', priceString: '7,99 €' } };

function fausse(remplace: Partial<Record<keyof Boutique, jest.Mock>> = {}) {
  const b = {
    getOfferings: jest.fn(async () => ({ current: { annual, monthly } })),
    purchasePackage: jest.fn(async () => ({ customerInfo: client(true) })),
    restorePurchases: jest.fn(async () => client(true)),
    getCustomerInfo: jest.fn(async () => client(true)),
    addCustomerInfoUpdateListener: jest.fn(),
    getAppUserID: jest.fn(async () => '$RCAnonymousID:abc'),
    checkTrialOrIntroductoryPriceEligibility: essais(2, 2),
    ...remplace,
  };
  remplacerBoutique(b as unknown as Boutique);
  return b;
}
const essais = (annuel: number, mensuel: number) =>
  jest.fn(async () => ({ healthyfry_annuel: { status: annuel }, healthyfry_mensuel: { status: mensuel } }));
const echoue = (e: object) => jest.fn(async () => Promise.reject(e));

afterEach(() => remplacerBoutique(undefined));

describe('sans clé', () => {
  it('la vente est fermée et rien n’est acheté', async () => {
    expect(process.env.EXPO_PUBLIC_REVENUECAT_KEY).toBeUndefined();
    expect(venteOuverte()).toBe(false);
    expect(await prixApple()).toBeNull();
    expect(await acheter('annuel')).toBe('erreur');
    expect(await restaurer()).toBe('erreur');
    expect(await idAbonnement()).toBeNull();
    expect(await essaiPossible()).toBe(false);
  });
});

describe('avec RevenueCat', () => {
  it('achète la formule choisie', async () => {
    const b = fausse();
    expect(venteOuverte()).toBe(true);
    expect(await acheter('annuel')).toBe('abonne');
    expect(b.purchasePackage).toHaveBeenLastCalledWith(annual);
    await acheter('mensuel');
    expect(b.purchasePackage).toHaveBeenLastCalledWith(monthly);
  });

  it('affiche les prix d’Apple, ou garde ceux de l’app s’il en manque un', async () => {
    fausse();
    expect(await prixApple()).toEqual({ annuel: '29,99 €', mensuel: '7,99 €' });
    fausse({ getOfferings: jest.fn(async () => ({ current: { annual, monthly: null } })) });
    expect(await prixApple()).toBeNull();
    fausse({ getOfferings: echoue({}) });
    expect(await prixApple()).toBeNull();
  });

  it('ne promet l’essai gratuit que si Apple le donne', async () => {
    const b = fausse();
    expect(await essaiPossible()).toBe(true);
    expect(b.checkTrialOrIntroductoryPriceEligibility).toHaveBeenCalledWith(['healthyfry_annuel', 'healthyfry_mensuel']);
    // 1 : déjà utilisé, 0 : inconnu, 3 : pas d'essai sur ce produit.
    for (const statut of [0, 1, 3]) {
      fausse({ checkTrialOrIntroductoryPriceEligibility: essais(2, statut) });
      expect(await essaiPossible()).toBe(false);
    }
    fausse({ checkTrialOrIntroductoryPriceEligibility: echoue({}) });
    expect(await essaiPossible()).toBe(false);
    fausse({ getOfferings: jest.fn(async () => ({ current: null })) });
    expect(await essaiPossible()).toBe(false);
  });

  it('distingue annulation, attente et panne', async () => {
    fausse({ purchasePackage: echoue({ userCancelled: true, code: '1' }) });
    expect(await acheter('annuel')).toBe('annule');
    fausse({ purchasePackage: echoue({ code: '20' }) });
    expect(await acheter('annuel')).toBe('attente');
    fausse({ purchasePackage: echoue({ code: '10' }) });
    expect(await acheter('annuel')).toBe('erreur');
  });

  it('ne déclare jamais abonné quelqu’un sans droit actif', async () => {
    fausse({ purchasePackage: jest.fn(async () => ({ customerInfo: client(false) })), restorePurchases: jest.fn(async () => client(false)) });
    expect(await acheter('annuel')).toBe('erreur');
    expect(await restaurer()).toBe('rien');
  });

  it('donne l’identifiant à fournir pour effacer ses données', async () => {
    fausse();
    expect(await idAbonnement()).toBe('$RCAnonymousID:abc');
    fausse({ getAppUserID: echoue({}) });
    expect(await idAbonnement()).toBeNull();
  });

  it('restaure un abonnement déjà payé', async () => {
    fausse();
    expect(await restaurer()).toBe('abonne');
  });

  it('une offre vide chez RevenueCat ne lance pas d’achat', async () => {
    const b = fausse({ getOfferings: jest.fn(async () => ({ current: null })) });
    expect(await acheter('annuel')).toBe('erreur');
    expect(b.purchasePackage).not.toHaveBeenCalled();
  });
});

describe('ce qui est payant : la semaine et les courses', () => {
  it('est fermé seulement si la vente est ouverte, hors période de test, à quelqu’un qui n’est pas abonné', () => {
    expect(semaineFermee({ modeTest: false, vente: true, abonne: false })).toBe(true);
    expect(semaineFermee({ modeTest: false, vente: true, abonne: true })).toBe(false);
    expect(semaineFermee({ modeTest: true, vente: true, abonne: false })).toBe(false);
    // Pas de clé : impossible de payer, donc rien n'est fermé.
    expect(semaineFermee({ modeTest: false, vente: false, abonne: false })).toBe(false);
  });

  it('suit l’abonnement au lancement, puis sa fin', async () => {
    const b = fausse();
    const recus: boolean[] = [];
    suivreAbonnement((a) => recus.push(a));
    await Promise.resolve();
    expect(recus).toEqual([true]);
    b.addCustomerInfoUpdateListener.mock.calls[0][0](client(false));
    expect(recus).toEqual([true, false]);
  });

  it('sans réseau, garde ce qui était connu', async () => {
    await toutEffacer();
    noterAbonne(true);
    fausse({ getCustomerInfo: echoue({}) });
    suivreAbonnement(noterAbonne);
    await relire();
    expect(lireEtat().abonne).toBe(true);
  });
});
