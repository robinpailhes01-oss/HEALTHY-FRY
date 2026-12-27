// L'envoi des mesures à PostHog (outil choisi avec Robin le 27/12/2026, hébergé en Europe).
//
// La clé du projet n'est jamais dans le dépôt : elle vient de la variable EXPO_PUBLIC_POSTHOG_KEY, posée
// dans les réglages du projet chez Expo. Sans clé (tests, aperçu navigateur, version de travail), rien
// n'est envoyé et rien ne plante.

import { decrire, type Mesure } from '@/logique/mesure';

type Envoi = (nom: string, details: Record<string, string | number>) => void;

const CLE = process.env.EXPO_PUBLIC_POSTHOG_KEY;
const ADRESSE = process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://eu.i.posthog.com';

let envoi: Envoi | null | undefined;

function brancher(): Envoi | null {
  if (!CLE) return null;
  try {
    // Chargé seulement quand une clé existe : les tests et l'aperçu sans clé n'y touchent pas.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PostHog } = require('posthog-react-native') as typeof import('posthog-react-native');
    const client = new PostHog(CLE, {
      host: ADRESSE,
      // « Application ouverte », « installée », « mise à jour » : comptées par l'outil lui-même.
      captureAppLifecycleEvents: true,
      // Pas de fiche par personne : des compteurs anonymes.
      personProfiles: 'identified_only',
    });
    return (nom, details) => client.capture(nom, details);
  } catch {
    return null;
  }
}

/** Compte une étape. Ne fait jamais planter l'app. */
export function suivre(m: Mesure) {
  if (envoi === undefined) envoi = brancher();
  if (!envoi) return;
  try {
    const { nom, details } = decrire(m);
    envoi(nom, details);
  } catch {
    // Une mesure perdue ne doit rien casser.
  }
}

/** À appeler au lancement : c'est ce qui fait compter l'ouverture de l'app. */
export function demarrerMesure() {
  if (envoi === undefined) envoi = brancher();
}

/** Pour les tests : remplace l'envoi (null : plus rien n'est envoyé). */
export function remplacerEnvoi(f: Envoi | null) {
  envoi = f;
}
