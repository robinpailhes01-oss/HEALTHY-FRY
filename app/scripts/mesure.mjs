// Vérifie la mesure de bout en bout : sans accord, seulement des totaux anonymes ; après un oui, les
// étapes du tunnel dans l'ordre.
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
const totaux = [];
const identifiants = new Set();
const ailleurs = [];
await page.route(/posthog\.com/, async (route) => {
  const requete = route.request();
  if (requete.url().endsWith('/i/v0/e/')) {
    const corps = requete.postDataJSON();
    totaux.push(corps.event);
    assert.deepEqual(Object.keys(corps).sort(), ['api_key', 'distinct_id', 'event', 'properties']);
    if (corps.distinct_id !== 'total-anonyme' || Object.keys(corps.properties).sort().join() !== '$geoip_disable,$process_person_profile,version_test') ailleurs.push('total avec un détail');
  } else if (requete.url().includes('/events')) {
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
      for (const e of JSON.parse(texte).batch) {
        recus.push({ nom: e.event, details: { ...e.properties, ...e.options } });
        identifiants.add(e.distinct_id);
      }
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

const toutes = [];
page.on('request', (q) => {
  // Les totaux anonymes partent chez tout le monde : on les compte à part.
  if (q.url().includes('posthog') && !q.url().endsWith('/i/v0/e/')) toutes.push(q.url());
});
// L'outil envoie ses paquets environ toutes les 30 secondes : on attend plus longtemps que ça.
const UN_ENVOI = 36000;
const metier = () => recus.map((e) => e.nom).filter((n) => !n.startsWith('$') && !n.startsWith('Application'));
const questions = async () => {
  for (const reponse of ['2 personnes', 'Ninja', 'Gagner du temps le soir', 'Porc', 'TikTok']) {
    await texte(reponse).waitFor({ state: 'visible', timeout: 15000 });
    await texte(reponse).click();
    await appuyer('continuer');
  }
};

try {
  // 1. Pas encore de réponse à la demande d'accord : rien ne part, même pas « application ouverte ».
  await page.goto(url);
  await page.getByTestId('preparer-ma-semaine').last().waitFor({ state: 'visible' });
  await page.waitForTimeout(UN_ENVOI);
  assert.deepEqual(toutes, [], 'aucun détail ne part avant l’accord');
  assert.deepEqual(totaux, ['total_ouverture']);
  console.log('1. Avant l’accord : seulement le total des ouvertures.');

  // 2. Refus : rien ne part, ni maintenant ni au lancement suivant.
  page.once('dialog', (d) => d.dismiss());
  await appuyer('preparer-ma-semaine');
  await questions();
  await page.waitForTimeout(UN_ENVOI);
  await page.goto(url);
  await page.waitForTimeout(5000);
  assert.deepEqual(toutes, [], 'aucun détail ne part après un refus');
  assert.deepEqual(totaux, ['total_ouverture', 'total_tunnel_commence', 'total_ouverture']);
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), ['healthyfry.etat.v1'], 'la mesure ne garde rien sur le téléphone');
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('healthyfry.etat.v1'))).idMesure, null);
  totaux.length = 0;
  console.log('2. Après un refus : seulement des totaux anonymes, même au lancement suivant.');

  // 3. Accord : les étapes arrivent, dans l'ordre.
  await page.evaluate(() => localStorage.clear());
  await page.goto(url);
  page.once('dialog', (d) => d.accept());
  await appuyer('preparer-ma-semaine');
  await questions();
  await appuyer('voir-ma-semaine');
  await appuyer('garder-ma-semaine');
  await appuyer('formule-mensuel');
  await appuyer('commencer-essai');
  await page.getByTestId('cuisiner').last().waitFor({ state: 'visible', timeout: 15000 });
  for (let i = 0; i < 100 && !recus.some((e) => e.nom === 'essai_demande'); i++) await page.waitForTimeout(500);
  assert.deepEqual(
    metier(),
    [
      'tunnel_commence',
      'question_repondue', 'question_repondue', 'question_repondue', 'question_repondue', 'question_repondue',
      'semaine_composee', 'semaine_vue', 'offre_vue', 'essai_demande',
    ],
    'les étapes du tunnel, dans l’ordre',
  );
  const lues = recus.filter((e) => e.nom === 'question_repondue').map((e) => `${e.details.etape}:${e.details.question}=${e.details.reponse}`);
  assert.deepEqual(lues, ['1:foyer=deux', '2:marque=ninja', '3:objectif=temps', '4:exclus=undefined', '5:source=tiktok']);
  assert.ok(!/porc/i.test(JSON.stringify(recus)), 'ce que la personne ne mange pas n’est jamais envoyé');
  assert.ok(recus.every((e) => e.details.$geoip_disable === true), 'chaque envoi demande de ne pas estimer la ville');
  assert.deepEqual(totaux, ['total_ouverture', 'total_tunnel_commence', 'total_semaine_vue', 'total_offre_vue', 'total_essai_demande']);
  assert.equal(recus.find((e) => e.nom === 'essai_demande').details.formule, 'mensuel');
  console.log(`3. Après un oui : ${metier().length} étapes dans l’ordre, sans les aliments écartés ni la ville.`);

  // 4. On change d'avis : une étape encore en attente est jetée, et plus rien ne part.
  const avant = recus.length;
  await appuyer('ouvrir-reglages');
  await page.getByTestId('identifiant-mesure').last().waitFor({ state: 'visible' });
  const identifiant = await page.getByTestId('identifiant-mesure').last().innerText();
  assert.equal(identifiant, [...identifiants][0], 'l’identifiant affiché est celui des envois');
  assert.equal(identifiants.size, 1);
  await page.getByTestId('retour').last().click();
  await page.getByLabel('Courses').last().click();
  await page.evaluate(() => {
    navigator.share = () => Promise.resolve();
  });
  await appuyer('partager');
  const nb = toutes.length;
  await page.getByTestId('ouvrir-reglages').last().click();
  await appuyer('reglage-mesure');
  await page.waitForTimeout(UN_ENVOI);
  assert.equal(recus.length, avant, 'l’étape en attente n’est pas partie');
  assert.equal(toutes.length, nb, 'plus aucun appel après le refus');
  assert.deepEqual(ailleurs, [], 'aucun total ne porte de détail');
  console.log('4. Après avoir changé d’avis : l’étape en attente est jetée, plus aucun détail envoyé.');

  // 5. « Tout effacer », même après un refus et une relance : l'identifiant est montré, puis oublié pour de bon.
  await page.goto(url);
  await appuyer('ouvrir-reglages');
  let question = '';
  page.once('dialog', (d) => {
    question = d.message();
    d.accept();
  });
  await appuyer('tout-effacer');
  await page.getByTestId('preparer-ma-semaine').last().waitFor({ state: 'visible', timeout: 15000 });
  assert.ok(question.includes(identifiant), 'la confirmation montre l’identifiant');
  await page.waitForTimeout(1000);
  const reste = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  assert.ok(!reste.includes(identifiant), 'l’ancien identifiant n’est plus sur le téléphone');
  assert.equal(toutes.length, nb, 'effacer n’envoie rien');
  page.once('dialog', (d) => d.accept());
  await appuyer('preparer-ma-semaine');
  for (let i = 0; i < 100 && identifiants.size < 2; i++) await page.waitForTimeout(500);
  assert.equal(identifiants.size, 2, 'un nouvel accord part avec un nouvel identifiant');
  assert.ok(recus.slice(avant).some((e) => e.nom === 'tunnel_commence'));
  console.log('5. Après « Tout effacer » : ancien identifiant oublié, un nouvel accord repart de zéro.');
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
