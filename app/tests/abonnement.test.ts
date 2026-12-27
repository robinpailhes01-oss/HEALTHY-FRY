import { acheter, DROIT, prixApple, remplacerBoutique, restaurer, venteOuverte, type Boutique } from '@/etat/abonnement';

const client = (actif: boolean) => ({ entitlements: { active: actif ? { [DROIT]: {} } : {} } });
const annual = { product: { priceString: '29,99 €' } };
const monthly = { product: { priceString: '7,99 €' } };

function fausse(remplace: Partial<Record<keyof Boutique, jest.Mock>> = {}) {
  const b = {
    getOfferings: jest.fn(async () => ({ current: { annual, monthly } })),
    purchasePackage: jest.fn(async () => ({ customerInfo: client(true) })),
    restorePurchases: jest.fn(async () => client(true)),
    ...remplace,
  };
  remplacerBoutique(b as unknown as Boutique);
  return b;
}
const echoue = (e: object) => jest.fn(async () => Promise.reject(e));

afterEach(() => remplacerBoutique(undefined));

describe('sans clé', () => {
  it('la vente est fermée et rien n’est acheté', async () => {
    expect(process.env.EXPO_PUBLIC_REVENUECAT_KEY).toBeUndefined();
    expect(venteOuverte()).toBe(false);
    expect(await prixApple()).toBeNull();
    expect(await acheter('annuel')).toBe('erreur');
    expect(await restaurer()).toBe('erreur');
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
