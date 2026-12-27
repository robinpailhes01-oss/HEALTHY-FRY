// Le test de bout en bout : de la page d'accueil à la fin d'une cuisson, dans la version web de l'app.
// Il échoue à la moindre erreur, et prend une capture de chaque écran dans captures/app/.
// Usage : npm run parcours   (construit d'abord la version web avec « npx expo export -p web »)
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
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

// Les recettes embarquées dans l'app : le parcours y lit ce que l'écran doit montrer (temps, quantités).
const RECETTES = JSON.parse(readFileSync(resolve(ici, '../src/donnees/recettes.gen.json'), 'utf8'));
const fiche = (id) => RECETTES.find((r) => r.id === id) ?? assert.fail(`recette inconnue : ${id}`);
/** Les minutes de départ de chaque temps de cuisson : « 15 min + 5 à 10 min » → [15, 5]. */
const tempsDe = (r) => r.temps_cuisson.split('+').map((t) => Number(t.match(/\d+/)[0]));
const deux = (n) => String(n).padStart(2, '0');

const { serveur, url } = await servir(resolve(ici, '../dist'));
const navigateur = await chromium.launch();
const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: ECHELLE, locale: 'fr-FR', hasTouch: false });
const page = await contexte.newPage();
// Le navigateur de test n'a pas de feuille de partage : on note le texte que l'app veut partager.
await page.addInitScript(() => {
  window.__partages = [];
  navigator.share = async (quoi) => {
    window.__partages.push(quoi);
  };
});
const erreurs = [];
page.on('pageerror', (e) => erreurs.push('erreur de page : ' + e.message));
// Sans clé de mesure (c'est le cas ici), rien ne doit partir vers l'outil de mesure.
const mesuresParties = [];
page.on('request', (q) => {
  if (q.url().includes('posthog')) mesuresParties.push(q.url());
});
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

// Les photos des plats : de vraies images chargées (760 points de large), et pas une assiette dessinée à la place.
const chargees = (zone) =>
  zone.locator('img').evaluateAll((l) => l.filter((i) => i.complete && i.naturalWidth >= 300 && i.getClientRects().length).length);
const photos = () => chargees(page.locator('body'));
const dessins = () => page.getByTestId('assiette-sans-photo').filter({ visible: true }).count();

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
    ['05-objectif', ['Gagner du temps le soir', 'Varier, sortir des frites']],
    ['06-gouts', null],
    ['07-source', 'TikTok'],
  ];
  await etape('Bouton à glisser de l’accueil', async () => {
    let demande = '';
    page.once('dialog', (d) => {
      demande = d.message();
      d.dismiss();
    });
    await appuyer('preparer-ma-semaine');
    assert.match(demande, /^Nous aider à améliorer l’app \?/, 'l’accord est demandé avant toute mesure');
    await attendre(600);
    assert.match(page.url(), /\/questions\/1$/);
  });
  for (const [i, [nom, choix]] of reponses.entries()) {
    await etape(`Question ${i + 1} sur ${reponses.length}`, async () => {
      await visible(texte(`${i + 1}`), `le compteur ${i + 1}/${reponses.length}`);
      assert.equal(await page.getByText(/panier/i).filter({ visible: true }).count(), 0, 'plus de question sur le panier');
      const continuer = page.getByTestId('continuer').last();
      assert.equal(await page.getByText(/Manger plus sain|Dépenser moins/i).count(), 0, 'réponses retirées le 15/12');
      if (choix) {
        assert.equal(await continuer.getAttribute('aria-disabled'), 'true', 'Continuer doit attendre une réponse');
        for (const c of [choix].flat()) await texte(c).last().click();
        if (Array.isArray(choix)) {
          // Plusieurs réponses possibles : les deux cases restent cochées, et on peut en décocher une.
          const cochees = () => page.getByRole('checkbox', { checked: true }).filter({ visible: true }).count();
          assert.equal(await cochees(), choix.length, 'les deux réponses doivent rester cochées');
          await texte(choix[0]).last().click();
          assert.equal(await cochees(), choix.length - 1);
          await texte(choix[0]).last().click();
        }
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
    await visible(texte('Des plats rapides et variés pour tes soirs'));
    await attendre(4600);
    await capture('08-preparation');
    await appuyer('voir-ma-semaine');
    await attendre(600);
  });

  const titres = () => page.getByTestId(/^titre-plat-/).filter({ visible: true }).allInnerTexts();
  await etape('Semaine : 7 dîners et l’aperçu de la liste de courses', async () => {
    assert.match(page.url(), /\/semaine$/);
    await visible(texte('Lundi · ce soir'));
    await visible(texte(`Pour 2 personnes. ${MODE.promesse}, la bonne température, le bon temps.`));
    for (const jour of ['Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']) await visible(texte(jour));
    assert.equal(new Set(await titres()).size, 7, 'sept plats différents');
    await visible(texte('Fruits et légumes'));
    assert.match(await page.getByTestId('resume-courses').last().innerText(), /^Les sept dîners regroupés : \d+ articles, rangés par rayon\.$/);
    await attendre(1500);
    assert.equal(await dessins(), 0, 'la semaine type ne montre aucune assiette dessinée');
    assert.equal(await photos(), 7, 'les sept plats de la semaine ont leur photo');
    // Jamais une note sans le nom du site d'où elle vient.
    const sites = [...new Set(RECETTES.map((r) => r.site_note).filter(Boolean))];
    const notes = await page.getByTestId('badge-note').filter({ visible: true }).allInnerTexts();
    assert.ok(notes.length > 0 && notes.every((n) => sites.some((s) => n.trim().endsWith(`sur ${s}`))), `note sans son site : ${notes}`);
    await capture('09-semaine', 2100);
  });

  await etape('Changer un plat (feuille du bas)', async () => {
    const avant = await titres();
    await appuyer('changer-1');
    await attendre(600);
    await visible(texte('Un autre plat\npour mardi ?'), 'la feuille pour changer le plat de mardi');
    await capture('09b-changer-un-plat');
    const premier = page.getByTestId(/^choisir-/).first();
    assert.equal(await chargees(premier), 1, 'le premier plat proposé a sa photo');
    const nouveau = fiche((await premier.getAttribute('data-testid')).replace('choisir-', ''));
    await premier.click();
    await attendre(600);
    assert.match(page.url(), /\/semaine$/);
    const apres = await titres();
    assert.equal(apres.length, 7);
    assert.notDeepEqual(apres, avant, 'le plat de mardi devait changer');
    assert.equal(apres.filter((t, i) => t !== avant[i]).length, 1, 'un seul plat change');
    assert.ok(nouveau.preuve && nouveau.preuve !== 'aucune', 'le plat proposé vient des recettes qui ont des avis');
  });

  await etape('Offre (affichée, sans paiement)', async () => {
    await page.getByTestId('garder-ma-semaine').last().scrollIntoViewIfNeeded();
    await appuyer('garder-ma-semaine');
    await attendre(2600);
    assert.match(page.url(), /\/offre$/);
    await visible(page.getByText('29,99 €'));
    await visible(page.getByText('7,99 €').first());
    await visible('mention-test');
    assert.equal(await page.getByText(/rappel/i).filter({ visible: true }).count(), 0, 'pas de rappel promis (Robin, 27/12)');
    await contexte.route(/apple\.com/, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: 'page' }));
    const [pageApple] = await Promise.all([contexte.waitForEvent('page', { timeout: 10000 }), appuyer('lien-conditions')]);
    await pageApple.waitForURL(/apple/, { timeout: 10000 });
    const conditions = pageApple.url();
    await pageApple.close();
    assert.match(conditions, /apple\.com\/legal/, 'le lien Conditions de l’offre ouvre la page d’Apple');
    assert.equal(await page.getByTestId('lien-confidentialite').count(), 0, 'pas de lien mort tant que la page n’est pas en ligne');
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
    assert.equal(await dessins(), 0, 'le plat du soir a sa photo');
    assert.ok((await photos()) >= 1, 'la photo du plat du soir est chargée');
    await capture('11-ce-soir');
    await appuyer('cuisiner');
    await attendre(600);
  });

  const tuile = (nom) => page.getByTestId(`tuile-${nom}`).last().innerText();
  const quantites = () => page.getByTestId('ingredient').filter({ visible: true }).allInnerTexts();
  let duSoir;
  await etape('Recette : portions qui changent, frais et surgelé', async () => {
    assert.match(page.url(), /\/recette\/[a-z0-9-]+$/);
    duSoir = fiche(page.url().split('/').pop());
    await visible('lancer-la-cuisson');
    assert.equal(duSoir.origine, 'banque');
    assert.equal(await tuile('portions'), '2', 'la fiche part du foyer : 2 personnes');
    assert.equal(await page.getByTestId('note-portions').count(), 0);
    const temps = await tuile('temps');
    const pour2 = await quantites();
    assert.equal(pour2.length, duSoir.detail.length);
    await attendre(1600);
    assert.equal(await mode(), MODE.phrase);
    // Le badge : la vraie note et le vrai nombre d'avis de la fiche d'origine, seulement pour le bon niveau de preuve.
    const badge = page.getByTestId('badge-note').filter({ visible: true });
    if (duSoir.preuve === 'notée par des cuisiniers') {
      assert.equal(await badge.count(), 1);
      const ecrit = (await badge.first().innerText()).replace(/\s+/g, ' ').trim();
      assert.ok(ecrit.endsWith(`/5 · ${duSoir.avis} avis sur ${duSoir.site_note}`), `badge inattendu : ${ecrit}`);
      assert.ok(Math.abs(Number(ecrit.split('/')[0].replace(',', '.')) - duSoir.note) <= 0.05, `note inattendue : ${ecrit}`);
    } else {
      assert.equal(await badge.count(), 0, 'pas de badge sous ce niveau de preuve');
    }
    assert.equal(await page.getByText(/test[ée]e? par|valid[ée]e? par/i).count(), 0, 'on ne dit jamais que nous avons testé la recette');
    assert.equal(await dessins(), 0, 'la fiche du soir a sa photo');
    assert.ok((await photos()) >= 1, 'la photo de la fiche est chargée');
    // Les allergènes : ceux de la fiche, tous, avec la mention quand ça dépend de la marque. Aucune promesse.
    const lus = (await page.getByTestId('allergene').filter({ visible: true }).allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim().toLowerCase());
    const attendus = duSoir.allergenes.map((a) => (a.statut === 'selon la marque' ? `${a.allergene} selon la marque, vérifie l’étiquette` : a.allergene));
    assert.deepEqual([...lus].sort(), attendus.map((t) => t.toLowerCase()).sort());
    assert.match(await page.getByTestId('allergenes-note').last().innerText(), /ne remplace pas la lecture des étiquettes/);
    assert.equal(await page.getByText(/garanti|sans allergène/i).count(), 0, 'on ne promet rien sur les allergènes');
    await capture('12-recette', 1700);

    // + deux fois : 4 personnes. Les quantités changent, le temps et la température non.
    await appuyer('portions-plus');
    await appuyer('portions-plus');
    await attendre(200);
    assert.equal(await tuile('portions'), '4');
    assert.equal(await tuile('temps'), temps, 'le temps ne change pas avec le nombre de personnes');
    assert.equal(
      await page.getByTestId('note-portions').last().innerText(),
      'Quantités pour 4 personnes. Temps donné pour 2 personnes. Pour plus, fie-toi aussi aux repères de ton airfryer.',
    );
    const pour4 = await quantites();
    assert.notDeepEqual(pour4, pour2);
    const i = duSoir.detail.findIndex((d) => d.unite === 'g' && d.quantite >= 50 && d.quantite % 10 === 0);
    if (i >= 0) assert.ok(pour4[i].includes(`${duSoir.detail[i].quantite * 2} g`), `« ${duSoir.detail[i].nom} » devait doubler : ${pour4[i]}`);
    for (const q of pour4) assert.doesNotMatch(q, /\d[.,]\d\d/, `quantité illisible : ${q}`);
    await capture('12c-recette-4-personnes', 1700);
    await appuyer('portions-moins');
    await appuyer('portions-moins');
    await attendre(200);
    assert.deepEqual(await quantites(), pour2, 'revenu à 2 personnes, on retrouve la fiche');

    await texte('Surgelé').last().click();
    await attendre(200);
    assert.equal(await tuile('temps'), 'à tester');
    assert.equal(await page.getByTestId('pastille-temps').last().innerText(), 'à tester');
    await capture('12b-recette-surgele', 1700);
    await texte('Frais').last().click();
    await attendre(200);
    assert.equal(await tuile('temps'), temps);
    await page.getByTestId('lancer-la-cuisson').last().scrollIntoViewIfNeeded();
    await appuyer('lancer-la-cuisson');
    await attendre(600);
  });

  const chrono = () => page.getByTestId('chrono').last().innerText();
  const statut = () => page.getByTestId('statut').last().innerText();
  await etape('Cuisson : le minuteur jusqu’au bout', async () => {
    assert.match(page.url(), new RegExp(`/cuisson/${duSoir.id}`));
    const [minutes] = tempsDe(duSoir);
    await visible('lecture');
    await attendre(600);
    assert.equal(await chrono(), `${deux(minutes)}:00`);
    assert.equal(await statut(), 'Prêt à lancer');
    assert.equal(await mode(), MODE.court);
    await capture('13-cuisson');

    await appuyer('lecture');
    await attendre(300);
    assert.equal(await statut(), 'Ça cuit.');
    await sauter(59_500);
    assert.equal(await chrono(), `${deux(minutes - 1)}:00`);
    await capture('13b-cuisson-en-cours');

    await appuyer('plus-une-minute');
    await attendre(300);
    assert.equal(await chrono(), `${deux(minutes)}:00`);
    await appuyer('moins-une-minute');
    await attendre(300);
    assert.equal(await chrono(), `${deux(minutes - 1)}:00`);

    await appuyer('lecture');
    await attendre(300);
    assert.equal(await statut(), 'En pause');
    await sauter(30_000);
    assert.equal(await chrono(), `${deux(minutes - 1)}:00`, 'en pause, le temps ne doit pas avancer');

    await appuyer('lecture');
    await sauter((minutes - 1) * 60_000 + 2000);
    assert.equal(await chrono(), '00:00');
    if (tempsDe(duSoir).length === 1) assert.equal(await statut(), 'C’est prêt.');
    await capture('13c-cuisson-finie');
  });

  await etape('Cuisson en plusieurs temps', async () => {
    // Une recette de la banque qui cuit en deux temps : « 15 min + 5 à 10 min ».
    const r = fiche('poulet-parmigiana');
    const temps = tempsDe(r);
    assert.ok(temps.length > 1);
    await page.goto(`${url}/recette/${r.id}`);
    await visible('lancer-la-cuisson');
    assert.equal(await page.getByTestId('temps-detail').last().innerText(), `Cuisson en ${temps.length} temps : 15 min + 5 à 10 min`);
    assert.equal(await tuile('temps'), '20 à 25 min');
    await page.getByTestId('lancer-la-cuisson').last().scrollIntoViewIfNeeded();
    await appuyer('lancer-la-cuisson');
    await attendre(600);
    for (const [i, minutes] of temps.entries()) {
      assert.equal(await page.getByTestId('temps-en-cours').last().innerText(), `TEMPS ${i + 1} SUR ${temps.length}`.toUpperCase());
      if (i === 0) {
        assert.equal(await chrono(), `${deux(minutes)}:00`);
        await appuyer('lecture');
        await attendre(300);
      }
      assert.equal(await statut(), 'Ça cuit.');
      await sauter(minutes * 60_000 + 2000);
      assert.equal(await chrono(), '00:00');
      if (i < temps.length - 1) {
        assert.equal(await statut(), `Temps ${i + 1} terminé.`);
        await capture('13d-cuisson-entre-deux-temps');
        // Le gros bouton lance le temps suivant.
        await appuyer('lecture');
        await attendre(300);
        assert.equal(await chrono(), `${deux(temps[i + 1])}:00`);
      } else {
        assert.equal(await statut(), 'C’est prêt.');
      }
    }
  });

  const article = () => page.getByTestId(/^article-/).filter({ visible: true });
  await etape('Liste de courses : cocher, changer le nombre de personnes, partager', async () => {
    await page.goto(url);
    await visible('cuisiner');
    await page.getByLabel('Courses').last().click();
    await attendre(1500);
    await visible(texte('Une seule liste.'));
    const total = await article().count();
    assert.ok(total > 20, `une vraie liste : ${total} articles`);
    assert.equal(await page.getByTestId('resume-courses').last().innerText(), `${total} articles pour tes 7 dîners, rangés par rayon.`);
    assert.equal(await page.getByTestId('foyer-valeur').last().innerText(), '2 personnes');
    const pour2 = await article().allInnerTexts();
    await capture('14-onglet-courses', 2400);

    // On coche les deux premiers articles.
    await article().nth(0).click();
    await article().nth(1).click();
    await attendre(200);
    assert.equal(await page.getByRole('checkbox', { checked: true }).filter({ visible: true }).count(), 2);
    assert.equal(await page.getByTestId('resume-courses').last().innerText(), `2 sur ${total} dans le panier.`);

    // 4 personnes : les quantités montent, ce qui est coché le reste.
    await appuyer('foyer-plus');
    await appuyer('foyer-plus');
    await attendre(200);
    assert.equal(await page.getByTestId('foyer-valeur').last().innerText(), '4 personnes');
    const pour4 = await article().allInnerTexts();
    assert.notDeepEqual(pour4, pour2);
    assert.equal(await page.getByRole('checkbox', { checked: true }).filter({ visible: true }).count(), 2);
    await capture('14b-courses-cochees', 2400);

    // Le bouton Partager envoie la liste en texte, sans ce qui est déjà coché.
    await appuyer('partager');
    await attendre(300);
    const partages = await page.evaluate(() => window.__partages);
    assert.equal(partages.length, 1, 'un partage');
    const envoye = partages[0].text ?? partages[0].message ?? '';
    assert.match(envoye, /^Reste à acheter — 7 dîners pour 4 personnes\n\nFRUITS ET LÉGUMES\n- /);
    assert.equal(envoye.split('\n').filter((l) => l.startsWith('- ')).length, total - 2, 'les deux articles cochés ne sont pas envoyés');
  });

  await etape('Retour dans l’app : tout est gardé sur le téléphone', async () => {
    await page.goto(url);
    await visible('cuisiner');
    assert.match(page.url(), /127\.0\.0\.1:\d+\/?$/);
    assert.ok((await page.getByTestId('titre-du-soir').last().innerText()).length > 3);
    await page.getByLabel('Courses').last().click();
    await attendre(1500);
    assert.equal(await page.getByTestId('foyer-valeur').last().innerText(), '4 personnes', 'le nombre de personnes est gardé');
    assert.equal(await page.getByRole('checkbox', { checked: true }).filter({ visible: true }).count(), 2, 'les cases cochées sont gardées');
    await page.getByLabel('Recettes').last().click();
    await attendre(800);
    await visible(texte('Salé'));
    const nombre = Number((await page.getByTestId('nombre-recettes').last().innerText()).match(/^(\d+) recettes/)[1]);
    assert.ok(nombre > 200, `la banque est branchée : ${nombre} recettes`);
    assert.ok((await photos()) >= 4, 'le carnet montre les photos des plats');
    await capture('15-onglet-recettes');
  });

  await etape('Une réponse retirée de l’app : la question est reposée, seule, et rien n’est perdu', async () => {
    const CLE = 'healthyfry.etat.v1';
    const avant = JSON.parse(await page.evaluate((c) => localStorage.getItem(c), CLE));
    assert.deepEqual([...avant.reponses.objectif].sort(), ['temps', 'varier']);
    // Comme un téléphone qui avait gardé les deux réponses retirées le 15/12/2026.
    await page.evaluate(([c, v]) => localStorage.setItem(c, v), [CLE, JSON.stringify({ ...avant, reponses: { ...avant.reponses, objectif: ['sain', 'budget'] } })]);
    await page.goto(url);
    await visible('continuer');
    assert.match(page.url(), /\/questions\/3\?seule=1$/);
    assert.equal(await page.getByText(/Manger plus sain|Dépenser moins/i).count(), 0, 'les deux réponses retirées ne sont plus proposées');
    assert.equal(await page.getByRole('checkbox').filter({ visible: true }).count(), 2, 'il reste deux réponses');
    const continuer = page.getByTestId('continuer').last();
    assert.equal(await continuer.getAttribute('aria-disabled'), 'true');
    await texte('Varier, sortir des frites').last().click();
    await attendre(1200);
    await capture('05b-objectif-repose');
    await continuer.click();
    await visible('cuisiner');
    const apres = JSON.parse(await page.evaluate((c) => localStorage.getItem(c), CLE));
    assert.deepEqual(apres.reponses.objectif, ['varier']);
    assert.deepEqual(apres.semaine, avant.semaine, 'la semaine en cours est gardée');
    assert.deepEqual(apres.coches, avant.coches);
    assert.equal(apres.personnes, avant.personnes);
  });

  await etape('Badge de note : seulement sur les recettes notées par des cuisiniers', async () => {
    const badges = () => page.getByTestId('badge-note').filter({ visible: true });
    for (const niveau of ['aucune', 'notée, sous la barre']) {
      const sans = RECETTES.find((r) => r.origine === 'banque' && r.preuve === niveau && r.complete);
      await page.goto(`${url}/recette/${sans.id}`);
      await visible('lancer-la-cuisson');
      await attendre(900);
      assert.equal(await badges().count(), 0, `pas de badge pour « ${niveau} » (${sans.id})`);
      assert.equal(await page.getByText(/sans avis|pas encore confirm|non test/i).count(), 0, 'aucune mention négative');
    }
    const notee = RECETTES.find((r) => r.preuve === 'notée par des cuisiniers' && r.avis >= 100);
    await page.goto(`${url}/recette/${notee.id}`);
    await visible('lancer-la-cuisson');
    await attendre(1800);
    assert.equal(await badges().count(), 1);
    assert.ok((await badges().first().innerText()).includes(`${notee.avis} avis sur ${notee.site_note}`));
    await capture('12d-recette-badge', 1200);
  });

  const CLE = 'healthyfry.etat.v1';
  const garde = async () => JSON.parse(await page.evaluate((c) => localStorage.getItem(c), CLE));
  const poser = (v) => page.evaluate(([c, t]) => localStorage.setItem(c, t), [CLE, JSON.stringify(v)]);
  const rouvrirSurCourses = async () => {
    await page.goto(url);
    await visible('cuisiner');
    await page.getByLabel('Courses').last().click();
    await attendre(1500);
  };

  await etape('Une semaine gardée par une ancienne version est recomposée au lancement, avec ses photos', async () => {
    const avant = await garde();
    // Une semaine sans numéro de version, avec des plats de la banque qui ne sont pas dans les menus d'aujourd'hui.
    const photographies = new Set(readdirSync(resolve(ici, '../assets/photos/banque')).map((f) => f.replace(/\.webp$/, '')));
    const anciens = RECETTES.filter((r) => r.origine === 'banque' && !photographies.has(r.id))
      .slice(0, 7)
      .map((r) => r.id);
    assert.equal(anciens.length, 7);
    const ancienne = { debut: avant.semaine.debut, plats: anciens };

    // Un plat de cette semaine a déjà été cuisiné : on n'y touche pas.
    await poser({ ...avant, semaine: ancienne, cuisines: [anciens[0]] });
    await rouvrirSurCourses();
    assert.deepEqual((await garde()).semaine, ancienne, 'une semaine commencée reste telle quelle');
    assert.equal(await dessins(), 7);

    // Rien n'a été cuisiné : la semaine est refaite au lancement.
    await poser({ ...avant, semaine: ancienne, cuisines: [] });
    await rouvrirSurCourses();
    const apres = await garde();
    assert.equal(apres.semaine.debut, avant.semaine.debut, 'les jours ne bougent pas');
    assert.equal(new Set(apres.semaine.plats).size, 7);
    assert.ok(apres.semaine.plats.every((id) => photographies.has(id)), 'les sept nouveaux plats ont une photo');
    assert.ok(apres.semaine.donnees >= 2, 'la semaine porte le numéro de version des données');
    assert.deepEqual(apres.reponses, avant.reponses, 'les réponses sont gardées');
    assert.equal(apres.personnes, avant.personnes, 'le nombre de personnes est gardé');
    assert.equal(apres.tunnelFini, true);
    assert.equal(await dessins(), 0, 'plus aucune assiette dessinée');

    // Un titre long, sur trois lignes, ne doit pas monter sur « Lundi · ce soir » (vu par Robin sur son iPhone le 27/12).
    const long = 'bouchees-de-steak-soja-sucre-roux';
    await poser({ ...apres, semaine: { ...apres.semaine, plats: [long, ...apres.semaine.plats.slice(1)] } });
    await rouvrirSurCourses();
    const jour = await page.getByTestId('jour-du-soir').last().boundingBox();
    const titre = await page.getByTestId('titre-plat-0').last().boundingBox();
    assert.ok(titre.y >= jour.y + jour.height, 'le titre du soir ne recouvre pas le jour');
    await poser(apres);
    await rouvrirSurCourses();
    assert.equal(await photos(), 7, 'les sept photos sont à l’écran');
  });

  await etape('Réglages : changer l’airfryer, le nombre de personnes et ce qu’on ne mange pas', async () => {
    await page.goto(url);
    await visible('cuisiner');
    await attendre(1800);
    // « Ce soir » finit à gauche du bouton, et rien d'invisible ne le recouvre (appuyer échouerait).
    const boite = async (l) => l.boundingBox();
    const bouton = await boite(page.getByTestId('ouvrir-reglages').last());
    assert.ok(bouton.width >= 44 && bouton.height >= 44, 'assez grand pour le doigt');
    assert.ok(bouton.x + bouton.width <= 390);
    await capture('16-bouton-reglages');
    await appuyer('ouvrir-reglages');
    await visible('etat-abonnement');
    await attendre(900);
    assert.equal(await page.getByTestId('etat-abonnement').last().innerText(), 'L’abonnement n’est pas encore ouvert.');
    for (const id of ['reglages-offre', 'reglages-restaurer', 'gerer-abonnement']) assert.equal(await page.getByTestId(id).count(), 0);
    await capture('16a-reglages', 1500);

    const avant = await garde();
    await appuyer('reglage-personnes-plus');
    assert.equal((await garde()).personnes, (avant.personnes ?? 2) + 1);
    await appuyer('regler-marque');
    await texte('Cosori').last().click();
    await appuyer('enregistrer');
    await attendre(900);
    assert.equal(await page.getByTestId('regler-marque-valeur').last().innerText(), 'Cosori');
    assert.deepEqual((await garde()).semaine, avant.semaine, 'changer d’airfryer ne change pas les plats');

    // Quitter sans enregistrer ne change rien.
    await appuyer('regler-exclus');
    await texte('Gluten').last().click();
    await attendre(900);
    await capture('16b-reglages-exclus');
    await page.getByLabel('Retour sans enregistrer').last().click();
    await attendre(700);
    assert.deepEqual((await garde()).reponses.exclus, avant.reponses.exclus);

    await appuyer('regler-exclus');
    for (const t of ['Viande', 'Poisson']) await texte(t).last().click();
    await appuyer('enregistrer');
    await attendre(900);
    const apres = await garde();
    assert.ok(apres.reponses.exclus.includes('viande') && apres.reponses.exclus.includes('poisson'));
    assert.notDeepEqual(apres.semaine.plats, avant.semaine.plats, 'les plats écartés sont remplacés');
    assert.equal(apres.semaine.debut, avant.semaine.debut);
  });

  await etape('Réglages : « Tout effacer » efface tout, après confirmation', async () => {
    const lien = page.getByTestId('tout-effacer').last();
    await lien.scrollIntoViewIfNeeded();
    await attendre(400);
    await capture('16c-reglages-bas');
    const avant = await garde();
    let question = '';
    // Première fois : on répond non. Rien ne change.
    page.once('dialog', (d) => {
      question = d.message();
      d.dismiss();
    });
    await lien.click();
    await attendre(600);
    assert.match(question, /^Tout effacer \?/);
    assert.deepEqual(await garde(), avant, 'sans confirmation, rien n’est effacé');
    // Deuxième fois : on confirme.
    page.once('dialog', (d) => d.accept());
    await lien.click();
    await attendre(1500);
    await visible('preparer-ma-semaine');
    assert.match(page.url(), /\/bienvenue$/);
    assert.equal(await page.evaluate((c) => localStorage.getItem(c), CLE), null, 'plus rien n’est gardé sur le téléphone');
    await page.goto(url);
    await visible('preparer-ma-semaine', 'l’accueil au lancement suivant');
    assert.match(page.url(), /\/bienvenue$/, 'au lancement suivant, l’app repart de l’accueil');
    assert.equal(await page.evaluate((c) => localStorage.getItem(c), CLE), null);
  });

  assert.deepEqual(erreurs, [], 'des erreurs sont apparues pendant le parcours');
  assert.deepEqual(mesuresParties, [], 'sans clé, aucune mesure ne doit partir');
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
