# Healthy Fry — état du projet

_Mis à jour le 13/12/2026._

## App mobile (nouveau chantier)

| Étape | État |
|---|---|
| 1. Recherche des features qui rapportent | Fait → `docs/app/01-recherche-features.md` |
| 2. Recherche Reddit / X / forums : tunnel, structure, parcours, design | Fait → `docs/app/02-recherche-communaute-tunnel.md` |
| 3. Concept | Tranché le 12/12/2026 : un ensemble des familles gagnantes, ultra simple (`docs/decisions.md`) |
| 4. Offre : gratuit ou bloqué, prix, durée de l'essai | Tranché le 12/12/2026 (`docs/decisions.md`) |
| 5. Maquette cliquable du tunnel | Les 12 écrans sont faits dans le style « Nuit verte » avec le doré en troisième couleur, des photos réalistes et une page d'accueil animée (13/12/2026), **en attente de la validation de Robin** → https://claude.ai/artifact/KwMhUAYNLxBE5UTDiyf4Gd#page-nuit3 (copie dans `docs/app/maquette-tunnel/nuit-verte-doree/`). Vérifié dans un navigateur local (mise en page, animations, minuteur) ; pas encore vérifié dans le canvas en ligne. |
| 6. Installation des outils (Expo, Mobile App Design, puis RevenueCat) | En attente de Robin |
| 7. Construction de l'app | Pas commencé |

Choix faits dans la maquette, à confirmer par Robin :
- Nom de la formule payante : « Healthy Fry+ » (provisoire).
- L'essai de 3 jours s'applique aux deux formules.
- Tailles d'airfryer proposées : moins de 4 L, 4 à 6 L, plus de 6 L, double tiroir.
- Style : A « Nuit verte » allégée (fond vert nuit, titres en italique, une seule chose par écran, cadran rond en signature), plus le doré `#F4A259` en troisième couleur. Détail dans `docs/app/maquette-tunnel/README.md`.
- Troisième couleur : le doré est une proposition, à confirmer.
- Images des plats : photos réalistes générées, provisoires. Pour la vraie app, il faut les vrais plats : photos prises par Robin, ou génération vérifiée recette par recette (environ 0,07 $ la photo).
- Sur l'offre, le bouton dit « Commencer l'essai gratuit » (plus court que « Commencer mes 3 jours gratuits »).
- Sur la recette, les deux astuces qui n'étaient pas dans la fiche d'origine ont été retirées, et le temps « surgelé » affiche « à tester » au lieu d'un chiffre.

Travail de contenu révélé par la maquette (avant de construire) :
- Environ la moitié des recettes salées les plus vues sont des bouchées d'apéro ou de fêtes : il manque des vrais dîners pour remplir des semaines.
- Plusieurs recettes n'ont pas de quantités précises (« tortillas », « cuisses ou pilons ») : la liste de courses en a besoin.
- Les temps « surgelé » et par taille d'airfryer n'existent pas encore : ils doivent être testés en cuisine, pas inventés.

Questions ouvertes pour Robin :
- Le compte TikTok a-t-il repris les publications ? (point faible n°1 : sans audience active, pas de clients pour l'app)
- Combien d'e-books vendus à ce jour, et à quel prix ?
- Compte développeur Apple (99 $/an) : déjà ouvert ? Si oui, s'inscrire au programme petites entreprises (15 % au lieu de 30 %).

## Contenu TikTok

Voir `ANALYSE.md` (analyse du 04/11/2026), `montage/` et `motion/` (vidéos recettes), `data/recettes/` (72 recettes, 56 complètes).
