// L'abonnement, par RevenueCat (choisi avec Robin le 27/12/2026). Le paiement lui-même est celui d'Apple.
//
// Éteint tant que la clé n'est pas posée : elle vient de la variable EXPO_PUBLIC_REVENUECAT_KEY, dans les
// réglages du projet chez Expo, jamais du dépôt. Sans clé, l'écran d'offre s'affiche et ne fait pas payer.

import { Platform } from 'react-native';

import type { Formule } from './magasin';

/** Le nom du droit à créer chez RevenueCat, relié aux deux formules. */
export const DROIT = 'abonnement';

type Client = { entitlements: { active: Record<string, unknown> } };
type Paquet = { product: { identifier: string; priceString: string } };
type Offres = { current: { annual: Paquet | null; monthly: Paquet | null } | null };

/** Ce dont l'app se sert dans RevenueCat. Les tests en fournissent un faux. */
export type Boutique = {
  getOfferings(): Promise<Offres>;
  purchasePackage(p: never): Promise<{ customerInfo: Client }>;
  restorePurchases(): Promise<Client>;
  getCustomerInfo(): Promise<Client>;
  getAppUserID(): Promise<string>;
  checkTrialOrIntroductoryPriceEligibility(ids: string[]): Promise<Record<string, { status: number }>>;
  addCustomerInfoUpdateListener(f: (c: Client) => void): void;
};

/** abonne : payé ou en essai. annule : la personne a fermé la fenêtre d'Apple. attente : un parent doit valider. */
export type Issue = 'abonne' | 'annule' | 'attente' | 'rien' | 'erreur';

const CLE = process.env.EXPO_PUBLIC_REVENUECAT_KEY;

let boutique: Boutique | null | undefined;

function ouvrir(): Boutique | null {
  if (boutique !== undefined) return boutique;
  boutique = null;
  if (!CLE || Platform.OS !== 'ios') return boutique;
  try {
    // Chargé seulement avec une clé : Expo Go et les tests n'ont pas la partie iPhone de ce paquet.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Purchases = (require('react-native-purchases') as typeof import('react-native-purchases')).default;
    Purchases.configure({ apiKey: CLE });
    boutique = Purchases as unknown as Boutique;
  } catch {
    boutique = null;
  }
  return boutique;
}

/** Vrai quand le bouton de l'offre fait vraiment payer. */
export function venteOuverte(): boolean {
  return ouvrir() !== null;
}

const abonne = (c: Client) => c.entitlements.active[DROIT] !== undefined;

/**
 * Dit si la personne est abonnée, au lancement puis à chaque changement. Sans réponse (pas de réseau),
 * `noter` n'est pas appelé : l'app garde ce qu'elle savait.
 */
export function suivreAbonnement(noter: (abonne: boolean) => void) {
  const b = ouvrir();
  if (!b) return;
  b.addCustomerInfoUpdateListener((c) => noter(abonne(c)));
  b.getCustomerInfo()
    .then((c) => noter(abonne(c)))
    .catch(() => {});
}

/** L'identifiant anonyme chez RevenueCat, à donner pour faire effacer ses données d'abonnement. null sans clé. */
export async function idAbonnement(): Promise<string | null> {
  const b = ouvrir();
  if (!b) return null;
  try {
    return (await b.getAppUserID()) || null;
  } catch {
    return null;
  }
}

async function paquets(): Promise<Record<Formule, Paquet | null>> {
  const { current } = await ouvrir()!.getOfferings();
  return { annuel: current?.annual ?? null, mensuel: current?.monthly ?? null };
}

/** Les prix d'Apple, dans la monnaie de la personne. null s'il en manque un : on garde alors ceux de l'app. */
export async function prixApple(): Promise<Record<Formule, string> | null> {
  if (!ouvrir()) return null;
  try {
    const p = await paquets();
    return p.annuel && p.mensuel ? { annuel: p.annuel.product.priceString, mensuel: p.mensuel.product.priceString } : null;
  } catch {
    return null;
  }
}

/** INTRO_ELIGIBILITY_STATUS_ELIGIBLE chez RevenueCat. */
const ESSAI_POSSIBLE = 2;

/**
 * Vrai si Apple donnera bien les 3 jours gratuits : il ne les donne qu'une fois par personne. Au moindre doute
 * (pas de réseau, réponse inconnue), non : on ne promet pas un essai qui pourrait être payant.
 */
export async function essaiPossible(): Promise<boolean> {
  const b = ouvrir();
  if (!b) return false;
  try {
    const p = await paquets();
    if (!p.annuel || !p.mensuel) return false;
    const ids = [p.annuel.product.identifier, p.mensuel.product.identifier];
    const reponse = await b.checkTrialOrIntroductoryPriceEligibility(ids);
    return ids.every((id) => reponse[id]?.status === ESSAI_POSSIBLE);
  } catch {
    return false;
  }
}

/** Ouvre la fenêtre de paiement d'Apple pour cette formule. */
export async function acheter(formule: Formule): Promise<Issue> {
  const b = ouvrir();
  if (!b) return 'erreur';
  try {
    const paquet = (await paquets())[formule];
    if (!paquet) return 'erreur';
    const { customerInfo } = await b.purchasePackage(paquet as never);
    return abonne(customerInfo) ? 'abonne' : 'erreur';
  } catch (e) {
    const { userCancelled, code } = (e ?? {}) as { userCancelled?: boolean; code?: string };
    if (userCancelled) return 'annule';
    // 20 : paiement en attente (« demander l'autorisation d'achat » en famille).
    return code === '20' ? 'attente' : 'erreur';
  }
}

/** « Restaurer » : retrouve un abonnement déjà payé avec le même compte Apple (obligatoire pour Apple). */
export async function restaurer(): Promise<Issue> {
  const b = ouvrir();
  if (!b) return 'erreur';
  try {
    return abonne(await b.restorePurchases()) ? 'abonne' : 'rien';
  } catch {
    return 'erreur';
  }
}

/** Pour les tests : remplace RevenueCat. undefined : état de départ. */
export function remplacerBoutique(b: Boutique | null | undefined) {
  boutique = b;
}
