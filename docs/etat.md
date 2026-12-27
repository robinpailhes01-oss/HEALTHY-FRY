# Healthy Fry — état du projet

_Mis à jour le 13/12/2026._

## App mobile (nouveau chantier)

| Étape | État |
|---|---|
| 1. Recherche des features qui rapportent | Fait → `docs/app/01-recherche-features.md` |
| 2. Recherche Reddit / X / forums : tunnel, structure, parcours, design | Fait → `docs/app/02-recherche-communaute-tunnel.md` |
| 3. Concept | Tranché le 12/12/2026 : un ensemble des familles gagnantes, ultra simple (`docs/decisions.md`) |
| 4. Offre : gratuit ou bloqué, prix, durée de l'essai | Tranché le 12/12/2026 (`docs/decisions.md`) |
| 5. Maquette cliquable du tunnel | 13 écrans dans le style « Nuit verte » doré (13/12/2026) : page d'accueil animée, questionnaire de 6 questions avec la marque de l'airfryer, règle de progression, boutons à glisser, photos réalistes provisoires. Robin : « dans l'ensemble c'est vraiment cool ». → https://claude.ai/artifact/KwMhUAYNLxBE5UTDiyf4Gd#page-nuit3 (copie dans `docs/app/maquette-tunnel/nuit-verte-doree/`). Vérifié dans un navigateur local ; le glisser du bouton n'est pas encore vérifié dans le canvas en ligne. L'app a depuis 5 questions (taille du panier retirée le 13/12) : la maquette n'est plus mise à jour, l'app fait foi. |
| 6. Fiche App Store | Textes relus et mis à jour le 13/12/2026 avec les choix de Robin : nom « Healthy Fry: Recette Air Fryer », import retiré (après la version 1), conditions d'utilisation d'Apple. Sur la branche `claude/intelligent-archimedes-w88kn7` → `docs/app/04-fiche-app-store.md`. Rien n'est publié. |
| 7. Construction de l'app | Go de Robin le 13/12/2026. Découpée en 5 sessions dans `QG-HEALTHY-FRY.md`. **Socle de l'app** : rendu le 13/12 sur la branche `claude/intelligent-ptolemy-4djozy`, tout le parcours marche dans l'aperçu navigateur, 77 tests, pas encore vu sur un vrai iPhone, sans paiement. **Banque de recettes** : 51 nouveaux dîners pour 2 sur la branche `claude/laughing-bardeen-cjiamw` ; deuxième passe en cours (recettes dont les temps sont prouvés par plusieurs sources). Rien n'est fusionné ni envoyé à Apple. |

Choix faits dans la maquette, à confirmer par Robin :
- Nom de la formule payante : « Healthy Fry+ » (provisoire).
- L'essai de 3 jours s'applique aux deux formules.
- Tailles d'airfryer proposées : moins de 4 L, 4 à 6 L, plus de 6 L, double tiroir.
- Questionnaire : 5 questions depuis le 13/12/2026 (la taille du panier est retirée). L'app dit le mode à choisir selon la marque.
- Style : A « Nuit verte » allégée (fond vert nuit, titres en italique, une seule chose par écran, cadran rond en signature), plus le doré `#F4A259` en troisième couleur. Détail dans `docs/app/maquette-tunnel/README.md`.
- Troisième couleur : le doré, validé par Robin le 13/12/2026.
- Liste des marques d'airfryer : provisoire (Ninja, Philips, Moulinex, Cosori, Xiaomi, Silvercrest). À remplacer par les marques que la communauté cite le plus.
- Images des plats : photos réalistes générées, provisoires. Pour la vraie app, il faut les vrais plats : photos prises par Robin, ou génération vérifiée recette par recette (environ 0,07 $ la photo).
- Sur l'offre, le bouton dit « Commencer l'essai gratuit » (plus court que « Commencer mes 3 jours gratuits »).
- Sur la recette, les deux astuces qui n'étaient pas dans la fiche d'origine ont été retirées, et le temps « surgelé » affiche « à tester » au lieu d'un chiffre.

Travail de contenu révélé par la maquette (avant de construire) :
- Environ la moitié des recettes salées les plus vues sont des bouchées d'apéro ou de fêtes : il manque des vrais dîners pour remplir des semaines.
- Plusieurs recettes n'ont pas de quantités précises (« tortillas », « cuisses ou pilons ») : la liste de courses en a besoin.
- Les temps « surgelé », par taille et par marque d'airfryer n'existent pas encore : ils doivent être testés en cuisine, pas inventés.

Composants iOS à faire directement dans la vraie app (pas dans la maquette), par ordre d'intérêt : le minuteur sur l'écran verrouillé (Live Activity), la feuille qui monte du bas pour changer un plat, la barre d'onglets en verre du système, les vibrations, le widget « Ce soir ».

Ce qui attend Robin (détail dans `QG-HEALTHY-FRY.md`) :
- ~~Récupérer l'accès à son compte Apple~~ : fait le 27/12/2026 selon Robin. Vendeur choisi le 27/12 : Harmonie Group. Numéro D-U-N-S obtenu le 27/12. Demande de passage du compte Apple en compte société (HARMONIE GROUP) soumise par Robin le 27/12 : Apple n'a pas encore répondu, et n'annonce pas de délai. Apple peut encore demander des papiers, un site ou un email au nom de la société. Comptable : OK selon Robin, avec un numéro de TVA (pas d'écrit dans le dossier). RevenueCat est configuré (produits healthyfry_annuel et healthyfry_mensuel), la vente reste éteinte. Ensuite : contrat « Apps payantes », abonnements chez Apple, liaison RevenueCat, achat de test sur TestFlight (avec l'OK de Robin). TestFlight en pause en attendant l'audit « 10 000 €/mois » de la session socle.
- Donner une date de livraison visée. (Objectif fixé le 27/12 : 1 000 €/mois au bout de 3 mois.)
- Import TikTok/Insta : dans la version 1 ou juste après.
- Tester le socle de l'app sur son iPhone (Expo Go).
- Les marques d'airfryer que sa communauté cite.
- Le compte TikTok (10 000 abonnés) a-t-il repris les publications ?
- Combien d'e-books vendus à ce jour, et à quel prix ?

## Contenu TikTok

Voir `ANALYSE.md` (analyse du 04/11/2026), `montage/` et `motion/` (vidéos recettes), `data/recettes/` (72 recettes, 56 complètes).

## Point du 27/12/2026 (après-midi)
- **App** : sur TestFlight depuis le 27/12 (0.1.0 build 3, Robin seul testeur, paiements éteints), et version 6 sur Expo (page Réglages). Branche socle à `7dfe878` : 310 tests. 250 recettes, 144 plats dans les menus, tous avec photo (WebP, 9,5 Mo). Allergènes UE écrits dans chaque fiche et affichés sur la fiche recette.
- **À relire par un humain avant la sortie** : 106 fiches qui ont un point d'allergène à vérifier.
- **Icône** : choisie par Robin le 27/12 (« Icône 2 », panier crème et frites sur fond vert), dans l'app depuis TestFlight build 3.
- **Crédits Higgsfield** : environ 5,5 restants.
- **Ouvert côté Robin** : adresse de contact, durée de conservation, âge visé, « prête chaque dimanche », règle Apple 5.1.1(ii) et dispense CNIL, contrat des apps payantes.
