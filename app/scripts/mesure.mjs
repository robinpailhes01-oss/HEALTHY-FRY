// Vérifie que les mesures partent vraiment, dans l'ordre du tunnel, de l'accueil à la demande d'essai.
// Usage : npm run mesure   (construit une version web avec une fausse clé, dans dist-mesure/, et intercepte
// les envois : rien ne part chez PostHog).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

import { servir } from './serveur.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const ici = dirname(fileURLToPath(import.meta.url));
const { serveur, url } = await servir(resolve(ici, '../dist-mesure'));
const navigateur = await chromium.launch();
const page = await (await navigateur.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' })).newPage();

const recus = [];
const ailleurs = [];
await page.route(/posthog\.com/, async (route) => {
  const requete = route.request();
  if (requete.url().includes('/events')) {
    // Les étapes partent par paquets compressés ; la clé voyage dans l'en-tête.
    const brut = requete.postDataBuffer();
    let texte;
    try {
      texte = gunzipSync(brut).toString();
    } catch {
      texte = brut.toString();
    }
    try {
      assert.equal(requete.headers().authorization, 'Bearer cle-de-test');
      for (const e of JSON.parse(texte).batch) recus.push({ nom: e.event, details: e.properties ?? {} });
    } catch {
      ailleurs.push(requete.url());
    }
  }
  await route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Ok"}' });
});

const appuyer = async (id) => {
  const b = page.getByTestId(id).last();
  await b.waitFor({ state: 'visible', timeout: 15000 });
  await b.click();
};
const texte = (t) => page.getByText(t, { exact: true }).last();

try {
  await page.goto(url);
  await appuyer('preparer-ma-semaine');
  for (const reponse of ['2 personnes', 'Ninja', 'Gagner du temps le soir', 'Porc', 'TikTok']) {
    await texte(reponse).waitFor({ state: 'visible', timeout: 15000 });
    await texte(reponse).click();
    await appuyer('continuer');
  }
  await appuyer('voir-ma-semaine');
  await appuyer('garder-ma-semaine');
  await appuyer('formule-mensuel');
  await appuyer('commencer-essai');
  await page.getByTestId('cuisiner').last().waitFor({ state: 'visible', timeout: 15000 });
  // L'outil envoie par paquets, environ toutes les 30 secondes : on lui laisse le temps de vider sa file.
  for (let i = 0; i < 100 && !recus.some((e) => e.nom === 'essai_demande'); i++) await page.waitForTimeout(500);

  const noms = recus.map((e) => e.nom).filter((n) => !n.startsWith('$') && !n.startsWith('Application'));
  const attendu = [
    'tunnel_commence',
    'question_repondue', 'question_repondue', 'question_repondue', 'question_repondue', 'question_repondue',
    'semaine_composee', 'semaine_vue', 'offre_vue', 'essai_demande',
  ];
  assert.deepEqual(noms, attendu, 'les étapes du tunnel, dans l’ordre');
  const questions = recus.filter((e) => e.nom === 'question_repondue').map((e) => `${e.details.etape}:${e.details.question}=${e.details.reponse}`);
  assert.deepEqual(questions, ['1:foyer=deux', '2:marque=ninja', '3:objectif=temps', '4:exclus=porc', '5:source=tiktok']);
  assert.equal(recus.find((e) => e.nom === 'essai_demande').details.formule, 'mensuel');
  assert.equal(recus.find((e) => e.nom === 'semaine_composee').details.photos, 7);
  console.log(`Mesure : ${noms.length} étapes reçues dans l'ordre, de l'accueil à la demande d'essai.`);
  console.log('Autres envois de l’outil : ' + [...new Set(recus.map((e) => e.nom).filter((n) => !noms.includes(n)))].join(', '));
} catch (e) {
  console.error('La vérification de la mesure a échoué.');
  console.error(e.message);
  console.error('Reçus : ' + recus.map((x) => x.nom).join(', '));
  if (ailleurs.length) console.error('Envois non lus : ' + ailleurs.slice(0, 5).join(', '));
  process.exitCode = 1;
} finally {
  await navigateur.close();
  serveur.close();
}
