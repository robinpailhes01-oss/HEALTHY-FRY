// Les cinq captures de l'App Store, faites avec les vrais écrans de l'app (version web), aux deux tailles qu'Apple demande.
// Usage : npx expo export -p web, puis node scripts/captures-store.mjs   → captures/store/<largeur>x<hauteur>/
// Le bas de chaque écran sort du cadre : la barre d'onglets du navigateur n'est pas celle de l'iPhone.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { servir } from './serveur.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const ici = dirname(fileURLToPath(import.meta.url));
const SORTIE = resolve(process.argv[2] ?? resolve(ici, '../captures/store'));
const PLAT = 'pave-de-saumon-au-citron-et-herbes';
const TAILLES = [
  { l: 440, h: 956 }, // grand écran : 1320 × 2868
  { l: 402, h: 874 }, // écran moyen : 1206 × 2622
];
const police = readFileSync(resolve(ici, '../assets/polices/Newsreader-Italique.ttf')).toString('base64');

const { serveur, url } = await servir(resolve(process.env.DIST ?? resolve(ici, '../dist')));
const navigateur = await chromium.launch();

async function ecrans({ l, h }) {
  const page = await navigateur.newPage({ viewport: { width: l, height: h }, deviceScaleFactor: 3, locale: 'fr-FR' });
  page.on('dialog', (d) => d.dismiss());
  await page.clock.install({ time: new Date(2026, 11, 14, 19, 0, 0) });
  const attendre = (ms) => page.clock.runFor(ms);
  const appuyer = async (id) => {
    const cible = page.getByTestId(id).last();
    await cible.waitFor({ state: 'visible', timeout: 8000 });
    await cible.click();
    await attendre(900);
  };
  const vus = {};
  const prendre = async (nom) => {
    // Laisse finir les fondus : l'horloge de l'app est pilotée, les photos arrivent en temps réel.
    for (let i = 0; i < 6; i++) {
      await attendre(700);
      await page.waitForTimeout(150);
    }
    // Aucune note ni nom de site tiers dans la fiche App Store (QG, 27/12/2026) ; l'app, elle, les garde.
    await page.addStyleTag({ content: '[data-testid="badge-note"]{display:none!important}' });
    assert.equal(await page.getByTestId('badge-note').filter({ visible: true }).count(), 0, `une note se voit sur ${nom}`);
    vus[nom] = (await page.screenshot()).toString('base64');
  };

  await page.goto(url);
  await attendre(4500);
  await appuyer('preparer-ma-semaine');
  // « Autre marque » : aucune marque d'airfryer ne doit apparaître dans la fiche.
  for (const choix of ['2 personnes', 'Une autre', 'Gagner du temps le soir', null, 'TikTok']) {
    if (choix) await page.getByText(choix, { exact: true }).last().click({ timeout: 5000 });
    await attendre(1600);
    await appuyer('continuer');
  }
  await attendre(4600);
  await appuyer('voir-ma-semaine');
  await prendre('semaine');
  await page.getByTestId('garder-ma-semaine').last().scrollIntoViewIfNeeded();
  await appuyer('garder-ma-semaine');
  await appuyer('fermer-offre');
  await prendre('ce-soir');
  await page.goto(`${url}/courses`);
  await attendre(3000);
  await page.getByTestId('resume-courses').last().evaluate((e) => {
    e.scrollIntoView({ block: 'start' });
    let p = e.parentElement;
    while (p && p.scrollHeight <= p.clientHeight + 1) p = p.parentElement;
    if (p) p.scrollTop -= 120; // garde le titre de la liste
  });
  await prendre('courses');
  await page.goto(`${url}/cuisson/${PLAT}`);
  await attendre(1500);
  await appuyer('lecture');
  await prendre('cuisson');
  await page.goto(`${url}/recette/${PLAT}`);
  await prendre('recette');
  await page.close();
  return vus;
}

const CAPTURES = [
  ['1-ce-soir', 'ce-soir', 'Ce soir,<br>c’est déjà choisi.'],
  ['2-semaine', 'semaine', 'Sept dîners, prêts<br>chaque semaine.'],
  ['3-courses', 'courses', 'Une seule liste,<br>rangée par rayon.'],
  ['4-cuisson', 'cuisson', '180 °C, 10 minutes.<br>L’écran reste allumé.'],
  ['5-recette', 'recette', 'La recette<br>reste gratuite.'],
];

const planche = ({ l, h }, legende, image) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:N;src:url(data:font/ttf;base64,${police})}
*{margin:0;box-sizing:border-box}
body{width:${l}px;height:${h}px;overflow:hidden;background:radial-gradient(90% 55% at 50% 22%,#3d7350,#2B5539 45%,#14281B);text-align:center}
h1{font:400 ${l * 0.106}px/1.08 N;color:#F4EFE4;padding-top:${h * 0.068}px;letter-spacing:-.01em}
.tel{position:absolute;left:5%;top:${h * 0.225}px;width:90%;border-radius:${l * 0.125}px;padding:${l * 0.018}px;background:#0b140e;box-shadow:0 0 0 1.5px rgba(244,239,228,.28),0 30px 70px rgba(0,0,0,.5)}
img{display:block;width:100%;border-radius:${l * 0.108}px}
</style><h1>${legende}</h1><div class="tel"><img src="data:image/png;base64,${image}"></div>`;

async function fabriquer(taille) {
  const vus = await ecrans(taille);
  const dossier = `${SORTIE}/${taille.l * 3}x${taille.h * 3}`;
  mkdirSync(dossier, { recursive: true });
  const page = await navigateur.newPage({ viewport: { width: taille.l, height: taille.h }, deviceScaleFactor: 3 });
  for (const [nom, ecran, legende] of CAPTURES) {
    await page.setContent(planche(taille, legende, vus[ecran]));
    await page.evaluate(() => document.fonts.ready);
    // JPEG : Apple refuse les images avec transparence.
    await page.screenshot({ path: `${dossier}/${nom}.jpg`, type: 'jpeg', quality: 92 });
  }
  console.log(dossier);
}

try {
  await Promise.all(TAILLES.map(fabriquer));
} finally {
  await navigateur.close();
  serveur.close();
}
