// Petit serveur local pour la version web de vérification (dossier dist/). Rien n'est mis en ligne.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
};

export function servir(dossier, port = 0) {
  const racine = resolve(dossier);
  const serveur = createServer((req, res) => {
    const chemin = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    let fichier = join(racine, chemin);
    // Toute adresse inconnue rend la page de l'app : c'est elle qui choisit l'écran.
    if (!fichier.startsWith(racine) || !existsSync(fichier) || statSync(fichier).isDirectory()) fichier = join(racine, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(fichier)] ?? 'application/octet-stream' });
    createReadStream(fichier).pipe(res);
  });
  return new Promise((ok) => serveur.listen(port, '127.0.0.1', () => ok({ serveur, url: `http://127.0.0.1:${serveur.address().port}` })));
}
