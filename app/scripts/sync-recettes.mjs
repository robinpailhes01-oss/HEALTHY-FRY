// Copie les recettes de ../data/recettes/ dans l'app (lecture seule côté data/).
// Usage : npm run recettes [-- chemin/vers/un/autre/fichier.json]
// L'app ne lit jamais data/ directement : elle embarque src/donnees/recettes.gen.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const source = resolve(process.argv[2] ?? resolve(ici, '../../data/recettes/recettes.json'));
const cible = resolve(ici, '../src/donnees/recettes.gen.json');

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' et ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const brut = JSON.parse(readFileSync(source, 'utf8'));
const vus = new Set();
const recettes = brut.map((r) => {
  const id = slug(r.titre);
  if (vus.has(id)) throw new Error(`Deux recettes ont le même identifiant : ${id}`);
  vus.add(id);
  return {
    id,
    titre: r.titre,
    categorie: r.categorie,
    portions: r.portions ?? null,
    ingredients: r.ingredients ?? [],
    etapes: r.etapes ?? [],
    temperature: r.temperature ?? null,
    temps_cuisson: r.temps_cuisson ?? null,
    complete: r.complete === true,
    // Champs que la session « banque de recettes » ajoutera ; absents pour l'instant.
    type_repas: r.type_repas ?? null,
    testee: r.testee ?? null,
  };
});

writeFileSync(cible, JSON.stringify(recettes, null, 1) + '\n');
console.log(`${recettes.length} recettes copiées depuis ${source}`);
