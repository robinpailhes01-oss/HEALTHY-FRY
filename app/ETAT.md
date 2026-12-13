# État du socle de l'app — 13 décembre 2026

Session HF-APP-SOCLE. Ce fichier ne parle que du dossier `app/`. L'état du projet entier reste dans `docs/etat.md`.

## Fini quand… où on en est

| Critère | Résultat |
|---|---|
| L'app se lance, on va de l'accueil à la fin d'une cuisson sans erreur | Oui, dans l'aperçu navigateur : `npm run parcours`, 16 étapes, aucune erreur. **Pas encore vu sur un vrai iPhone.** |
| Des captures de chaque écran sont comparées à la maquette | Oui : 13 images dans `captures/comparaison/`, plus 6 écrans annexes dans `captures/app/`. |
| Les tests automatiques passent | Oui : 77 tests (`npm test`). Types, style et `expo-doctor` passent aussi. |

## Ce qui marche

| Écran | Ce qu'il fait |
|---|---|
| Accueil | Cadran qui se dessine, 3 plats qui se succèdent, bouton à glisser (un simple appui marche aussi). |
| 6 questions | Une réponse est demandée avant de continuer. Retour possible. Réponses gardées. |
| Préparation | Reprend les réponses, compose la semaine. |
| Semaine | 7 dîners à partir d'aujourd'hui, sans les plats écartés, et la liste de courses par rayon. |
| Changer un plat | Feuille qui monte du bas, avec les plats possibles. La liste de courses suit. |
| Offre | Affichée comme la maquette. Le bouton ne lance aucun paiement, c'est écrit dessous. |
| Ce soir | Le plat du jour, sa température, son temps. |
| Recette | Ingrédients et étapes de la fiche. Frais ou surgelé : en surgelé le temps affiche « à tester ». |
| Cuisson | Minuteur : lancer, pause, +1 / −1 min, fin avec vibration. L'écran reste allumé. |
| Onglets | Ma semaine, Recettes, Courses (barre d'onglets de l'iPhone). |
| Mémoire | On ferme, on rouvre : réponses et semaine sont là. Semaine finie : une nouvelle est composée. |

## Ce qui diffère de la maquette, et pourquoi

| Différence | Pourquoi |
|---|---|
| Pas de lien « J'ai déjà un compte » | Il n'y a pas de compte pour l'instant. |
| Aucune réponse cochée d'avance (sauf « Je mange de tout ») | Une réponse précochée fausserait ce qu'on apprend, surtout « Comment tu nous as connus ». |
| Barre d'onglets de l'iPhone au lieu de la barre flottante | Règle du chantier : composants du système quand ils existent. La barre flottante ne sert que dans l'aperçu navigateur. |
| Changer un plat ouvre une feuille | Règle du chantier. La maquette échangeait le plat d'un coup. |
| Ingrédients, étapes et courses viennent des vraies fiches | Les textes de la maquette étaient des exemples. Portions « — » quand la fiche ne le dit pas. Pas de quantités dans les courses. |
| Mention « Version de test : ce bouton ne lance aucun paiement » | Pour que personne ne croie s'abonner. |
| Onglet Recettes | Il n'existe pas dans la maquette : fait dans le même style. |
| Pas de reflet qui passe sur le bouton à glisser, pas de flou derrière les pastilles | Effets du navigateur, pas fiables sur iPhone. À revoir si ça manque. |
| Note « Sel, poivre et huile d’olive ne sont pas dans la liste » | On suppose que tout le monde en a : autant le dire. |

## Ce que l'écran dit et que les données ne tiennent pas encore

À régler avant la sortie, sinon l'app promet plus qu'elle ne fait.

| Ce qui est écrit | La réalité aujourd'hui |
|---|---|
| « Pour 2 personnes » | Les quantités ne changent pas selon le foyer : les fiches n'ont pas de quantités par personne. |
| « Cuissons réglées pour ton Ninja », « temps calés sur ton panier » | Un seul temps par fiche. Rien n'est réglé par machine ni par panier. |
| « On choisit tes plats en fonction » (objectif) | L'objectif est gardé, mais ne change pas encore le choix des plats. |
| Plats écartés (allergies, régimes) | Tri automatique par mots-clés, large exprès. À faire relire par un humain. |

## Limites connues

- 13 dîners seulement, dont 5 sans photo (assiette vide).
- Le minuteur ne sonne pas si l'app est fermée ou le téléphone verrouillé (pas de notification).
- Une nouvelle semaine est composée gratuitement quand l'ancienne est finie : à brancher sur l'abonnement.
- Icône provisoire. L'identifiant de l'app chez Apple n'est pas choisi.
- Rien n'a été testé sur un vrai iPhone : vibrations, barre d'onglets, feuille du bas et polices sont à vérifier là.

## Ce qui attend Robin

1. Tester sur son iPhone (app gratuite « Expo Go », puis `npm start` sur un ordinateur du même wifi).
2. Un compte Expo et l'accès au compte Apple Developer, le jour où on veut une version installable (TestFlight).
3. Choisir l'identifiant de l'app chez Apple.
4. Dire oui ou non aux écarts ci-dessus (pas de réponse précochée, lien « compte » retiré, 3 onglets, liste des dîners provisoire).

## Chantiers suivants, hors de ce socle

Abonnement (paiement Apple), banque de recettes avec `type_repas` et photos, temps surgelé testés en cuisine,
notification de fin de cuisson, compte.
