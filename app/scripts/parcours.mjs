// Le test de bout en bout : de la page d'accueil à la fin d'une cuisson, dans la version web de l'app.
// Il échoue à la moindre erreur, et prend une capture de chaque écran dans captures/app/.
// Usage : npm run parcours   (construit d'abord la version web avec « npx expo export -p web »)
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { servir } from './serveur.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const ici = dirname(fileURLToPath(import.meta.url));
const CAPTURES = resolve(ici, '../captures/app');
const ECHELLE = Number(process.env.ECHELLE ?? 1);
mkdirSync(CAPTURES, { recursive: true });

// Le parcours choisit « Ninja ». Ce qu'on attend à l'écran suit le fichier des modes : nom sourcé, ou texte générique.
const modes = JSON.parse(readFileSync(resolve(ici, '../src/donnees/modes-airfryer.json'), 'utf8'));
const ninja = modes.marques.ninja;
const source = ninja.statut === 'sourcé' && ninja.mode && ninja.source;
const MODE = {
  promesse: source ? 'Le bon mode pour ton Ninja' : 'Le bon mode pour ton airfryer',
  phrase: source ? `Sur ton Ninja : mode ${ninja.mode}` : `Mode ${modes.generique}`,
  court: `mode ${source ? ninja.mode : modes.generique}`,
};
const mode = () => page.getByTestId('mode').last().innerText();

const { serveur, url } = await servir(resolve(ici, '../dist'));
const navigateur = await chromium.launch();
const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: ECHELLE, locale: 'fr-FR', hasTouch: false });
const page = await contexte.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push('erreur de page : ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') erreurs.push('console : ' + m.text());
});

// Un lundi midi, pour que la semaine commence un lundi comme sur la maquette. L'horloge est pilotée par le test.
await page.clock.install({ time: new Date(2026, 11, 14, 12, 0, 0) });

const etapes = [];
const etape = async (nom, f) => {
  await f();
  etapes.push(nom);
  console.log('  ✓ ' + nom);
};
const attendre = (ms) => page.clock.runFor(ms);
// Pour les longues durées (la cuisson) : l'horloge saute d'un coup, puis on laisse l'écran se mettre à jour.
const sauter = async (ms) => {
  await page.clock.fastForward(ms);
  await page.clock.runFor(600);
};
const capture = async (nom, hauteur) => {
  if (hauteur) await page.setViewportSize({ width: 390, height: hauteur });
  await attendre(400);
  await page.screenshot({ path: `${CAPTURES}/${nom}.png` });
  if (hauteur) await page.setViewportSize({ width: 390, height: 844 });
};
const texte = (t) => page.getByText(t, { exact: true });
const visible = async (cible, quoi) => {
  const l = typeof cible === 'string' ? page.getByTestId(cible) : cible;
  await l.last().waitFor({ state: 'visible', timeout: 8000 }).catch(() => assert.fail(`${quoi ?? cible} n'est pas affiché`));
};
// L'écran visible est le dernier de la pile : on vise toujours le dernier élément qui porte ce nom.
const appuyer = async (id) => {
  await visible(page.getByTestId(id).last(), id);
  await page.getByTestId(id).last().click();
};

try {
  await etape('Accueil animé', async () => {
    await page.goto(url);
    await visible('preparer-ma-semaine');
    assert.match(page.url(), /\/bienvenue$/);
    await attendre(4500);
    await capture('01-bienvenue');
  });

  const reponses = [
    ['02-foyer', '2 personnes'],
    ['03-marque', 'Ninja'],
    ['05-objectif', 'Gagner du temps le soir'],
    ['06-gouts', null],
    ['07-source', 'TikTok'],
  ];
  await etape('Bouton à glisser de l’accueil', async () => {
    await appuyer('preparer-ma-semaine');
    await attendre(600);
    assert.match(page.url(), /\/questions\/1$/);
  });
  for (const [i, [nom, choix]] of reponses.entries()) {
    await etape(`Question ${i + 1} sur ${reponses.length}`, async () => {
      await visible(texte(`${i + 1}`), `le compteur ${i + 1}/${reponses.length}`);
      assert.equal(await page.getByText(/panier/i).filter({ visible: true }).count(), 0, 'plus de question sur le panier');
      const continuer = page.getByTestId('continuer').last();
      if (choix) {
        assert.equal(await continuer.getAttribute('aria-disabled'), 'true', 'Continuer doit attendre une réponse');
        await texte(choix).last().click();
      }
      await attendre(1600);
      assert.notEqual(await continuer.getAttribute('aria-disabled'), 'true');
      await capture(nom);
      await continuer.click();
      await attendre(600);
    });
  }

  await etape('Préparation de la semaine', async () => {
    assert.match(page.url(), /\/preparation$/);
    await visible(texte('7 dîners pour 2 personnes'));
    await visible(texte(MODE.promesse));
    await attendre(4600);
    await capture('08-preparation');
    await appuyer('voir-ma-semaine');
    await attendre(600);
  });

  await etape('Semaine : 7 dîners et la liste de courses', async () => {
    assert.match(page.url(), /\/semaine$/);
    await visible(texte('Lundi · ce soir'));
    await visible(texte(`Pour 2 personnes. ${MODE.promesse}, la bonne température, le bon temps.`));
    for (const jour of ['Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']) await visible(texte(jour));
    await visible(texte('Boucherie et poisson'));
    await attendre(1500);
    await capture('09-semaine', 1660);
  });

  await etape('Changer un plat (feuille du bas)', async () => {
    await visible(texte('Mini tacos croustillants'));
    await appuyer('changer-1');
    await attendre(600);
    await visible(texte('Un autre plat\npour mardi ?'), 'la feuille pour changer le plat de mardi');
    await capture('09b-changer-un-plat');
    await appuyer('choisir-legumes-rotis-miel-et-romarin');
    await attendre(600);
    assert.match(page.url(), /\/semaine$/);
    await visible(texte('Légumes rôtis, miel et romarin'));
    assert.equal(await texte('Mini tacos croustillants').filter({ visible: true }).count(), 0, 'les tacos devaient quitter la semaine');
    // On remet les tacos, pour que la suite ressemble à la maquette.
    await appuyer('changer-1');
    await attendre(600);
    await appuyer('choisir-mini-tacos-croustillants');
    await attendre(600);
    await visible(texte('Mini tacos croustillants'));
  });

  await etape('Offre (affichée, sans paiement)', async () => {
    await page.getByTestId('garder-ma-semaine').last().scrollIntoViewIfNeeded();
    await appuyer('garder-ma-semaine');
    await attendre(2600);
    assert.match(page.url(), /\/offre$/);
    await visible(page.getByText('29,99 €'));
    await visible(page.getByText('7,99 €').first());
    await visible('mention-test');
    assert.equal(await page.getByText(/depuis un lien|import/i).count(), 0, "l'offre ne promet pas l'import");
    await capture('10-offre');
    await appuyer('formule-mensuel');
    await visible(page.getByText('3 jours gratuits, puis 7,99 € par mois.', { exact: false }));
    await appuyer('formule-annuel');
    await appuyer('commencer-essai');
    await attendre(600);
  });

  await etape('Accueil « Ce soir »', async () => {
    await visible('cuisiner');
    await visible(texte('Ce soir'));
    await attendre(2600);
    assert.equal(await mode(), MODE.phrase);
    await capture('11-ce-soir');
    await appuyer('cuisiner');
    await attendre(600);
  });

  await etape('Recette, frais et surgelé', async () => {
    assert.match(page.url(), /\/recette\/pave-de-saumon-au-citron-et-herbes$/);
    await visible('lancer-la-cuisson');
    assert.equal(await page.getByTestId('tuile-temps').last().innerText(), '10 min');
    await attendre(1600);
    assert.equal(await mode(), MODE.phrase);
    await capture('12-recette', 1366);
    await texte('Surgelé').last().click();
    await attendre(200);
    assert.equal(await page.getByTestId('tuile-temps').last().innerText(), 'à tester');
    assert.equal(await page.getByTestId('pastille-temps').last().innerText(), 'à tester');
    await capture('12b-recette-surgele', 1366);
    await texte('Frais').last().click();
    await attendre(200);
    assert.equal(await page.getByTestId('tuile-temps').last().innerText(), '10 min');
    await page.getByTestId('lancer-la-cuisson').last().scrollIntoViewIfNeeded();
    await appuyer('lancer-la-cuisson');
    await attendre(600);
  });

  const chrono = () => page.getByTestId('chrono').last().innerText();
  const statut = () => page.getByTestId('statut').last().innerText();
  await etape('Cuisson : le minuteur jusqu’au bout', async () => {
    assert.match(page.url(), /\/cuisson\/pave-de-saumon-au-citron-et-herbes/);
    await visible('lecture');
    await attendre(600);
    assert.equal(await chrono(), '10:00');
    assert.equal(await statut(), 'Prêt à lancer');
    assert.equal(await mode(), MODE.court);
    await capture('13-cuisson');

    await appuyer('lecture');
    await attendre(300);
    assert.equal(await statut(), 'Ça cuit.');
    await sauter(59_500);
    assert.equal(await chrono(), '09:00');
    await capture('13b-cuisson-en-cours');

    await appuyer('plus-une-minute');
    await attendre(300);
    assert.equal(await chrono(), '10:00');
    await appuyer('moins-une-minute');
    await attendre(300);
    assert.equal(await chrono(), '09:00');

    await appuyer('lecture');
    await attendre(300);
    assert.equal(await statut(), 'En pause');
    await sauter(30_000);
    assert.equal(await chrono(), '09:00', 'en pause, le temps ne doit pas avancer');

    await appuyer('lecture');
    await sauter(9 * 60_000 + 2000);
    assert.equal(await chrono(), '00:00');
    assert.equal(await statut(), 'C’est prêt.');
    await capture('13c-cuisson-finie');
  });

  await etape('Retour dans l’app : tout est gardé sur le téléphone', async () => {
    await page.goto(url);
    await visible('cuisiner');
    assert.match(page.url(), /127\.0\.0\.1:\d+\/?$/);
    await visible(texte('Pavé de saumon,\ncitron et herbes'));
    await page.getByLabel('Courses').last().click();
    await attendre(1500);
    await visible(texte('Une seule liste.'));
    await capture('14-onglet-courses', 1560);
    await page.getByLabel('Recettes').last().click();
    await attendre(800);
    await visible(texte('Salé'));
    await capture('15-onglet-recettes');
  });

  assert.deepEqual(erreurs, [], 'des erreurs sont apparues pendant le parcours');
  console.log(`\nParcours complet : ${etapes.length} étapes, aucune erreur. Captures dans captures/app/.`);
} catch (e) {
  await page.screenshot({ path: `${CAPTURES}/echec.png` }).catch(() => {});
  console.error('\nLe parcours a échoué après : ' + (etapes.at(-1) ?? 'le départ'));
  console.error(e.message);
  if (erreurs.length) console.error(erreurs.join('\n'));
  process.exitCode = 1;
} finally {
  await navigateur.close();
  serveur.close();
}
