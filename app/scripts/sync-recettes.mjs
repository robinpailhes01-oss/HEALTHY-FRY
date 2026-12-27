// Copie les recettes de ../data/recettes/ dans l'app (lecture seule côté data/).
// Usage : npm run recettes
// L'app ne lit jamais data/ directement : elle embarque src/donnees/recettes.gen.json.
//
// Trois fichiers sont lus :
//  - recettes.json             les 72 fiches d'origine (« maison »)
//  - classement_existant.json  leur type de repas et leur famille
//  - banque_diners.json        les dîners de la banque, avec quantités pour 2 et niveau de preuve
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const data = resolve(ici, '../../data/recettes');
const cible = resolve(ici, '../src/donnees/recettes.gen.json');
const lire = (nom) => JSON.parse(readFileSync(resolve(data, nom), 'utf8'));

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' et ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const classement = lire('classement_existant.json').recettes;

const maison = lire('recettes.json').map((r) => {
  const classe = classement[r.titre];
  if (!classe) throw new Error(`Pas de classement pour la fiche d'origine « ${r.titre} »`);
  return {
    id: slug(r.titre),
    origine: 'maison',
    titre: r.titre,
    categorie: r.categorie,
    type_repas: classe.type_repas ?? null,
    famille: classe.famille ?? null,
    portions: r.portions ?? null,
    ingredients: r.ingredients ?? [],
    detail: null,
    allergenes: null,
    etapes: r.etapes ?? [],
    temperature: r.temperature ?? null,
    temps_cuisson: r.temps_cuisson ?? null,
    temps_preparation: null,
    note_cuisson: null,
    preuve: null,
    note: null,
    avis: null,
    site_note: null,
    complete: r.complete === true,
  };
});

/**
 * La note d'une recette de la banque : celle de la fiche d'origine, avec le nombre d'avis qui va avec
 * (`preuve.avis`, pas `preuve.avis_cumules` qui additionne plusieurs sites) et le nom du site où on la lit.
 * Le site est celui de la source qui porte exactement cette note et ce nombre d'avis.
 */
function noteDe(r) {
  const p = r.preuve ?? {};
  if (typeof p.note !== 'number' || typeof p.avis !== 'number') return { note: null, avis: null, site_note: null };
  const source = (r.sources ?? []).find((x) => x.note === p.note && x.avis === p.avis);
  return { note: p.note, avis: p.avis, site_note: source?.site ?? null };
}

/** Les allergènes écrits dans la fiche. Une fiche de la banque sans ce champ arrête tout : on ne devine plus. */
function allergenesDe(r) {
  if (!Array.isArray(r.allergenes)) throw new Error(`Pas d'allergènes écrits pour « ${r.titre} »`);
  return r.allergenes.map((a) => ({ allergene: a.allergene, statut: a.statut }));
}

const banque = lire('banque_diners.json').map((r) => ({
  id: r.id,
  origine: 'banque',
  titre: r.titre,
  categorie: r.categorie,
  type_repas: r.type_repas ?? null,
  famille: r.famille ?? null,
  portions: r.portions ?? null,
  ingredients: r.ingredients ?? [],
  detail: (r.ingredients_detail ?? []).map((i) => ({
    nom: i.nom,
    quantite: typeof i.quantite === 'number' ? i.quantite : null,
    unite: i.unite,
    rayon: i.rayon,
    ...(i.precision ? { precision: i.precision } : {}),
  })),
  allergenes: allergenesDe(r),
  etapes: r.etapes ?? [],
  temperature: r.temperature ?? null,
  temps_cuisson: r.temps_cuisson ?? null,
  temps_preparation: r.temps_preparation ?? null,
  note_cuisson: r.note_cuisson ?? null,
  preuve: r.preuve?.niveau ?? null,
  ...noteDe(r),
  complete: r.complete === true,
}));

const recettes = [...maison, ...banque];
const vus = new Set();
for (const r of recettes) {
  if (!r.id) throw new Error(`Recette sans identifiant : ${r.titre}`);
  if (vus.has(r.id)) throw new Error(`Deux recettes ont le même identifiant : ${r.id}`);
  vus.add(r.id);
}

writeFileSync(cible, JSON.stringify(recettes, null, 1) + '\n');
console.log(`${recettes.length} recettes copiées : ${maison.length} d'origine, ${banque.length} de la banque`);
