// Met côte à côte chaque écran de la maquette (à gauche) et sa capture dans l'app (à droite).
// La maquette est lue dans docs/app/maquette-tunnel/ (jamais modifiée) ; le résultat va dans captures/comparaison/.
// Usage : npm run comparer   (après « npm run parcours », qui prend les captures de l'app)
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ici = dirname(fileURLToPath(import.meta.url));
const MAQUETTE = resolve(ici, '../../docs/app/maquette-tunnel');
const ECRANS = resolve(MAQUETTE, 'nuit-verte-doree');
const SORTIE = resolve(ici, '../captures');
const ECHELLE = Number(process.env.ECHELLE ?? 1);
for (const d of ['maquette', 'comparaison']) mkdirSync(`${SORTIE}/${d}`, { recursive: true });

// Écran de la maquette → capture de l'app.
const PAIRES = [
  ['NvBienvenue', '01-bienvenue', 'Bienvenue'],
  ['NvFoyer', '02-foyer', 'Question 1'],
  ['NvMarque', '03-marque', 'Question 2'],
  // « NvAirfryer » (la taille du panier) n'a plus d'écran dans l'app : question retirée le 13/12/2026.
  ['NvObjectif', '05-objectif', 'Question 3 (4 sur la maquette)'],
  ['NvGouts', '06-gouts', 'Question 4 (5 sur la maquette)'],
  ['NvSource', '07-source', 'Question 5 (6 sur la maquette)'],
  ['NvPreparation', '08-preparation', 'Préparation'],
  ['NvSemaine', '09-semaine', 'Semaine'],
  ['NvOffre', '10-offre', 'Offre'],
  ['NvAccueil', '11-ce-soir', 'Ce soir'],
  ['NvRecette', '12-recette', 'Recette'],
  ['NvCuisson', '13-cuisson', 'Cuisson'],
];

const photos = JSON.parse(readFileSync(resolve(MAQUETTE, 'outils/blobs5.json'), 'utf8'));
const hauteurs = JSON.parse(readFileSync(resolve(MAQUETTE, 'outils/tall5.json'), 'utf8'));
const lire = (o, chemin) => chemin.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const remplir = (t, v) =>
  t
    .replace(/\s(on[A-Z]\w+)="\{\{[^}]+\}\}"/g, '')
    .replace(/\{\{\s*([\w.$]+)\s*\}\}/g, (_, p) => {
      const x = lire(v, p);
      return x == null ? '' : typeof x === 'function' ? '' : String(x);
    });

/** Transforme un écran du canvas (.dc.html) en page web ordinaire, avec ses photos. */
function page(nom) {
  const s = readFileSync(`${ECRANS}/${nom}.dc.html`, 'utf8');
  let corps = s.split('<x-dc>')[1].split('</x-dc>')[0];
  const tete = corps.match(/<helmet>([\s\S]*?)<\/helmet>/);
  corps = corps.replace(tete[0], '');
  const code = s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
  let valeurs = {};
  if (code) {
    class DCLogic {
      constructor() {
        this.state = undefined;
        this.props = {};
      }
      setState(p) {
        this.state = { ...(this.state ?? {}), ...p };
      }
    }
    const Composant = new Function('DCLogic', code[1] + ';return Component;')(DCLogic);
    valeurs = new Composant().renderVals();
  }
  corps = corps.replace(/<sc-for list="\{\{(\w+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (_, liste, nomVar, dedans) =>
    valeurs[liste].map((x) => remplir(dedans, { ...valeurs, [nomVar]: x })).join(''),
  );
  let html = `<!doctype html><html><head><meta charset="utf-8">${tete[1]}</head><body>${remplir(corps, valeurs)}</body></html>`;
  for (const [plat, adresse] of Object.entries(photos)) {
    const image = readFileSync(`${ECRANS}/photos/${plat}.jpg`).toString('base64');
    html = html.split(adresse).join(`data:image/jpeg;base64,${image}`);
  }
  return html;
}

const navigateur = await chromium.launch();
for (const [maquette] of PAIRES) {
  const p = await navigateur.newPage({ viewport: { width: 390, height: hauteurs[maquette] ?? 844 }, deviceScaleFactor: ECHELLE });
  await p.setContent(page(maquette), { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.screenshot({ path: `${SORTIE}/maquette/${maquette}.png` });
  await p.close();
}

const uri = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
let faites = 0;
for (const [maquette, app, titre] of PAIRES) {
  const a = `${SORTIE}/maquette/${maquette}.png`;
  const b = `${SORTIE}/app/${app}.png`;
  if (!existsSync(b)) {
    console.log(`  manque la capture de l'app : ${app}.png (lance d'abord « npm run parcours »)`);
    continue;
  }
  const p = await navigateur.newPage({ viewport: { width: 860, height: 600 }, deviceScaleFactor: ECHELLE });
  await p.setContent(`<body style="margin:0;background:#0B1710;font:600 15px system-ui,sans-serif;color:#F4EFE4">
    <div style="display:flex;gap:20px;padding:20px;align-items:flex-start">
      <div><div style="padding:0 0 10px">${titre} · maquette</div><img src="${uri(a)}" style="width:390px;display:block;border-radius:18px"></div>
      <div><div style="padding:0 0 10px">${titre} · app</div><img src="${uri(b)}" style="width:390px;display:block;border-radius:18px"></div>
    </div></body>`);
  await p.locator('body > div').screenshot({ path: `${SORTIE}/comparaison/${app}.png` });
  await p.close();
  faites++;
}
await navigateur.close();
console.log(`${faites} comparaisons écrites dans captures/comparaison/ (${readdirSync(`${SORTIE}/comparaison`).length} fichiers).`);
