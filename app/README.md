# Healthy Fry — l'app iPhone (socle)

L'app fait tout le parcours de la maquette « nuit verte dorée » : accueil animé, 5 questions, préparation,
semaine, offre, « ce soir », recette, cuisson avec minuteur. **Sans paiement et sans compte.**
Elle est faite avec Expo (l'outil qui fabrique une app iPhone à partir d'un seul code).

Où on en est, ce qui diffère de la maquette et ce qui reste à faire : voir [`ETAT.md`](ETAT.md).

## Les règles de ce dossier

| Règle | Comment c'est tenu |
|---|---|
| Aucun temps inventé | Les temps et températures viennent tels quels des fiches. Le surgelé affiche « à tester ». Changer le nombre de personnes ne change que les quantités. Des tests le vérifient. |
| Aucune note inventée | Le badge « 4,7/5 · 12 avis » reprend la note et le nombre d'avis relevés par la banque sur la fiche d'origine, avec le nom du site. Il n'apparaît que sur les recettes « notée par des cuisiniers ». On n'écrit jamais que nous avons testé une recette. |
| Aucun nom de mode inventé | Le mode affiché par marque vient d'une source officielle, gardée dans `src/donnees/modes-airfryer.json`. Sans source : texte générique. |
| Pas de compte, pas de base en ligne | Les réponses, la semaine, le nombre de personnes et les cases cochées de la liste de courses sont gardés sur le téléphone, c'est tout (`src/etat/magasin.ts`). |
| Pas de paiement | Le bouton de l'offre fait seulement entrer dans l'app. L'abonnement est un autre chantier. |
| Les recettes ne sont que lues | `data/recettes/` n'est jamais modifié. `npm run recettes` en fait une copie dans l'app. |
| Jamais de clé ni de mot de passe dans un fichier | Il n'y en a aucun ici, et l'app n'en a besoin d'aucun pour l'instant. |
| Rien n'est envoyé à Apple ni mis en ligne sans l'OK de Robin | Aucune commande d'envoi n'est branchée. `app.json` désigne le projet Expo de Robin (`@robinpailhes/healthy-fry`) pour les versions de test dans Expo Go ; les envois sont faits par le QG, avec son accord. La clé Expo n'est dans aucun fichier. |

## Lancer l'app

À faire une seule fois : `npm install` dans ce dossier.

| Pour… | Commande |
|---|---|
| Voir l'app sur un iPhone (avec l'app gratuite « Expo Go ») | `npm start`, puis scanner le QR code avec l'iPhone |
| Voir l'aperçu dans un navigateur | `npm run web` |
| Lancer les tests automatiques | `npm test` |
| Vérifier le code (types et style) | `npm run types` et `npm run lint` |
| Rejouer tout le parcours et refaire les captures | `npm run web:construire` puis `npm run parcours` |
| Refaire les images « maquette à côté de l'app » | `npm run comparer` (après `npm run parcours`) |
| Vérifier que les mesures partent dans l'ordre du tunnel | `npm run mesure` (fausse clé, rien n'est envoyé) |
| Reprendre les recettes après un changement dans `data/recettes/` | `npm run recettes` |

L'aperçu navigateur sert à vérifier et à faire les captures. Ce n'est pas le produit : la barre d'onglets,
la feuille qui monte du bas et les vibrations sont celles de l'iPhone, et ne se voient vraiment que sur un iPhone.

## Comment c'est rangé

| Dossier | Ce qu'il contient |
|---|---|
| `src/app/` | Les écrans. Un fichier = un écran. |
| `src/composants/` | Les briques d'écran : cadran, assiette, bouton à glisser, compteur − / +, liste de courses, textes, fond. |
| `src/logique/` | Les règles, sans affichage : temps, minuteur, questionnaire, semaine, portions, courses, badge de note, transitions, mode par marque, tri de ce qu'un plat contient. |
| `src/etat/` | Ce que le téléphone retient, et les vibrations. |
| `src/donnees/` | La copie des recettes (`recettes.gen.json`, ne pas modifier à la main), les réglages (`reglages.ts`), les titres et photos de la maquette (`curation.ts`), les photos des plats de la banque (`photos-banque.ts`), le numéro de version des données (`version.ts`, à augmenter quand la banque ou les photos changent) et le mode par marque avec ses sources (`modes-airfryer.json`). |
| `assets/` | Photos des plats (`photos/` : les 8 de la maquette ; `photos/banque/` : 100 images générées, une par recette, nommées par l'identifiant de la recette), police Newsreader (licence libre OFL), icône provisoire. |
| `tests/` | Les tests automatiques de la logique. |
| `scripts/` | Copie des recettes, parcours de bout en bout, comparaison avec la maquette. |
| `captures/` | `app/` : chaque écran de l'app. `comparaison/` : la maquette à gauche, l'app à droite. |

## Ce qui se règle, et ce qui est provisoire

`src/donnees/reglages.ts` réunit les décisions qu'on peut changer sans toucher au reste : quels niveaux de preuve
entrent dans les menus, lesquels affichent un badge de note, combien de plats de la même famille par semaine, le nombre de personnes de départ selon la
réponse au questionnaire, ce qu'on suppose dans le placard.

`npm run recettes` copie dans l'app les 72 fiches d'origine (`recettes.json`) et la banque de 206 dîners
(`banque_diners.json`). C'est le champ `type_repas` des fiches qui dit ce qui est un dîner.
`src/donnees/curation.ts` ne garde que les titres de la maquette et les 8 photos.

`src/logique/regimes.ts` devine ce qu'un plat contient (viande, porc, poisson, fruits de mer, lactose, gluten,
fruits à coque) à partir des mots de ses ingrédients et de sa famille. Dans le doute, il écarte le plat. **À faire
relire par un humain avant la sortie** : c'est un sujet d'allergies.
