// L'envoi des mesures à PostHog (outil choisi avec Robin le 27/12/2026, hébergé en Europe).
//
// Trois règles, décidées avec Robin le 27/12/2026 :
//  1. Le détail ne part qu'après un oui. Sans oui, l'outil n'est même pas démarré. Chez tout le monde, l'app
//     compte seulement des totaux anonymes : rien n'est lu ni gardé sur le téléphone pour ça, aucun identifiant.
//  2. Pas d'estimation de la ville.
//  3. Ce que la personne ne mange pas n'est jamais envoyé (voir logique/mesure).
//
// La clé du projet n'est jamais dans le dépôt : elle vient de la variable EXPO_PUBLIC_POSTHOG_KEY, posée
// dans les réglages du projet chez Expo. Sans clé (tests, aperçu navigateur), rien n'est envoyé.

import { MODE_TEST } from '@/donnees/reglages';
import { decrire, envoiDuTotal, TOTAL_OUVERTURE, TOTAUX, type Mesure } from '@/logique/mesure';

export type Accord = 'oui' | 'non' | null;

type Envoi = (nom: string, details: Record<string, string | number>) => void;
type Client = InstanceType<typeof import('posthog-react-native').PostHog>;

const CLE = process.env.EXPO_PUBLIC_POSTHOG_KEY;
const ADRESSE = process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://eu.i.posthog.com';

let accord: Accord = null;
let client: Client | null = null;
let envoi: Envoi | null | undefined;

/** `accorde` à faux : l'outil est ouvert seulement pour effacer ce qu'il garde, il ne compte rien. */
function brancher(noter: (identifiant: string) => void, accorde = true): Envoi | null {
  if (!CLE) return null;
  try {
    // Chargé seulement quand une clé existe et que la personne a dit oui.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PostHog } = require('posthog-react-native') as typeof import('posthog-react-native');
    const c = new PostHog(CLE, {
      host: ADRESSE,
      // « Application ouverte », « installée », « mise à jour » : comptées par l'outil lui-même.
      captureAppLifecycleEvents: true,
      // Pas de fiche par personne : des compteurs anonymes.
      personProfiles: 'identified_only',
      // Pas d'estimation de la ville à partir de la connexion.
      disableGeoip: true,
      defaultOptIn: accorde,
      // Coupé : pas un seul appel vers l'outil, même pas pour lire ses réglages.
      disabled: !accorde,
      // On ne s'en sert pas : pas d'appel inutile vers l'outil, même après une remise à zéro.
      disableRemoteFeatureFlags: true,
      preloadFeatureFlags: false,
      disableSurveys: true,
    });
    client = c;
    if (accorde) {
    // Un accord redonné après un refus : l'outil se souvient du refus, on le lève.
    c.optIn().catch(() => {});
    // L'identifiant de cette installation : il sert à retrouver ses données sans compte.
    c.ready()
      .then(() => {
        // Effacé entre-temps : l'ancien identifiant ne doit pas revenir.
        if (accord === 'oui') noter(c.getDistinctId());
      })
      .catch(() => {});
    }
    return (nom, details) => c.capture(nom, details);
  } catch {
    return null;
  }
}

/**
 * Applique le choix de la personne. À appeler au lancement (avec le choix gardé) et à chaque changement.
 * `noter` reçoit l'identifiant de l'installation quand l'outil démarre.
 */
export function reglerMesure(choix: Accord, noter: (identifiant: string) => void = () => {}) {
  accord = choix;
  if (choix === 'oui') {
    if (envoi === undefined || (envoi === null && !client)) envoi = brancher(noter);
    else if (client) {
      client.optIn().catch(() => {});
      noter(client.getDistinctId());
    }
    return;
  }
  // Refus, ou pas encore de réponse : on arrête l'outil s'il tournait.
  if (!client) return;
  client.optOut().catch(() => {});
  jeterAttente(client);
}

/** Les étapes déjà comptées mais pas encore parties : on les jette, sinon elles partiraient après le refus. */
function jeterAttente(c: Client) {
  try {
    c.setPersistedProperty('queue' as Parameters<Client['setPersistedProperty']>[0], null);
  } catch {
    // Rien à jeter.
  }
}

/**
 * « Tout effacer » : arrête la mesure et oublie l'identifiant que l'outil garde sur le téléphone. Un accord redonné
 * plus tard part avec un nouvel identifiant. `connu` : la personne a dit oui un jour, donc un identifiant existe,
 * même si l'outil ne tourne pas (refus depuis, app relancée).
 */
export async function oublierMesure(connu: boolean): Promise<void> {
  accord = null;
  const jetable = !client && connu;
  if (jetable) brancher(() => {}, false);
  const c = client;
  // Un outil ouvert coupé ne sert qu'ici : un oui donné plus tard en ouvrira un vrai.
  if (jetable) client = null;
  if (!c) return;
  try {
    await c.ready();
    if (jetable) {
      // Un outil coupé ignore reset() : on vide une à une les cases qu'il garde sur le téléphone.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PostHogPersistedProperty: cases } = require('posthog-react-native') as typeof import('posthog-react-native');
      for (const nom of Object.values(cases)) c.setPersistedProperty(nom, null);
      return;
    }
    jeterAttente(c);
    c.reset();
    // La remise à zéro oublie aussi le refus : on arrête de nouveau l'outil, sauf si un oui vient d'arriver.
    if (accord !== 'oui') await c.optOut();
  } catch {
    // L'effacement du reste ne doit pas en dépendre.
  }
}

type Total = (nom: string) => void;

const envoyerTotal: Total = (nom) => {
  if (!CLE) return;
  // Envoi direct, sans l'outil : il créerait un identifiant et le garderait sur le téléphone.
  fetch(`${ADRESSE}/i/v0/e/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(envoiDuTotal(CLE, nom, MODE_TEST)),
  }).catch(() => {});
};
let total: Total = envoyerTotal;
let ouvertureComptee = false;

/** Compte l'ouverture de l'app, une fois par lancement. */
export function compterOuverture() {
  if (ouvertureComptee) return;
  ouvertureComptee = true;
  total(TOTAL_OUVERTURE);
}

/** Compte une étape : un total anonyme chez tout le monde, le détail seulement après un oui. Ne plante jamais. */
export function suivre(m: Mesure) {
  const nomDuTotal = TOTAUX[m.nom];
  if (nomDuTotal) total(nomDuTotal);
  if (accord !== 'oui' || !envoi) return;
  try {
    const { nom, details } = decrire(m);
    envoi(nom, details);
  } catch {
    // Une mesure perdue ne doit rien casser.
  }
}

/** Pour les tests : remplace l'envoi des totaux (null : l'envoi normal). */
export function remplacerTotal(f: Total | null) {
  total = f ?? envoyerTotal;
  ouvertureComptee = false;
}

/** Pour les tests : remplace l'envoi (null : plus rien n'est envoyé). */
export function remplacerEnvoi(f: Envoi | null) {
  envoi = f;
}
