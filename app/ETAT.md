# État du socle de l'app — 13 décembre 2026 (mis à jour le 14 : mode par marque, 5 questions, projet Expo)

Session HF-APP-SOCLE. Ce fichier ne parle que du dossier `app/`. L'état du projet entier reste dans `docs/etat.md`.

## Fini quand… où on en est

| Critère | Résultat |
|---|---|
| L'app se lance, on va de l'accueil à la fin d'une cuisson sans erreur | Oui, dans l'aperçu navigateur : `npm run parcours`, 15 étapes, aucune erreur. **Pas encore vu sur un vrai iPhone.** |
| Des captures de chaque écran sont comparées à la maquette | Oui : 12 images dans `captures/comparaison/`, plus 6 écrans annexes dans `captures/app/`. |
| Les tests automatiques passent | Oui : 94 tests (`npm test`). Types, style et `expo-doctor` passent aussi. |

## Ce qui marche

| Écran | Ce qu'il fait |
|---|---|
| Accueil | Cadran qui se dessine, 3 plats qui se succèdent, bouton à glisser (un simple appui marche aussi). |
| 5 questions | Foyer, marque de l'airfryer, objectif, ce qu'on ne mange pas, comment tu nous as connus. Une réponse est demandée avant de continuer. Retour possible. Réponses gardées. |
| Préparation | Reprend les réponses, compose la semaine. |
| Semaine | 7 dîners à partir d'aujourd'hui, sans les plats écartés, et la liste de courses par rayon. |
| Changer un plat | Feuille qui monte du bas, avec les plats possibles. La liste de courses suit. |
| Offre | Affichée comme la maquette, sans la ligne sur l'import TikTok / Insta (il sort après la version 1). Le bouton ne lance aucun paiement, c'est écrit dessous. |
| Ce soir | Le plat du jour, sa température, son temps, et le mode à choisir sur l'airfryer de la marque donnée. |
| Recette | Ingrédients et étapes de la fiche, et le mode à choisir. Frais ou surgelé : en surgelé le temps affiche « à tester ». |
| Cuisson | Minuteur : lancer, pause, +1 / −1 min, fin avec vibration. Le mode est rappelé dans le cadran. L'écran reste allumé. |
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
| 5 questions au lieu de 6 : la question « taille du panier » est retirée | Décision transmise par le QG le 13/12/2026 : elle ne servait plus depuis qu'aucun temps ne change selon le panier. L'accueil dit « 5 questions », la règle et le compteur vont jusqu'à 5. Une ancienne réponse « panier » déjà gardée sur un téléphone est simplement ignorée. |
| Mention « Version de test : ce bouton ne lance aucun paiement » | Pour que personne ne croie s'abonner. |
| Offre : la ligne « Tes recettes TikTok et Insta, depuis un lien » est retirée | Décision transmise par le QG le 13/12/2026 : l'import sort après la version 1, l'offre ne promet que ce que l'app fait. |
| « Cuissons réglées pour ton Ninja » et « temps calés sur ton panier » sont remplacées | Décision transmise par le QG le 13/12/2026 : aucun temps n'existe par machine. Voir « Le mode par marque » plus bas. |
| Une ligne « Sur ton Ninja : mode Air Fry » sur Ce soir, la recette et la cuisson | Même décision : le client voit le mode à choisir sur son airfryer. |
| Onglet Recettes | Il n'existe pas dans la maquette : fait dans le même style. |
| Pas de reflet qui passe sur le bouton à glisser, pas de flou derrière les pastilles | Effets du navigateur, pas fiables sur iPhone. À revoir si ça manque. |
| Note « Sel, poivre et huile d’olive ne sont pas dans la liste » | On suppose que tout le monde en a : autant le dire. |

## Le mode par marque

Décision transmise par le QG le 13/12/2026 : on ne promet plus de temps par machine, mais le client voit le mode
à choisir sur son airfryer. Un seul mode par marque (la cuisson à air chaud de base), le même pour toutes les
recettes. La température et le temps restent ceux de la fiche, quelle que soit la marque.

Les noms sont dans `src/donnees/modes-airfryer.json`, chacun avec l'adresse de sa source et la phrase lue.
Tous ont été lus le 13/12/2026 dans un mode d'emploi ou une page du fabricant.

| Marque | Ce que l'app affiche | D'où ça vient | Modèles qui diffèrent |
|---|---|---|---|
| Ninja | Sur ton Ninja : mode Air Fry | Mode d'emploi officiel de l'AF400EU (copie chez un revendeur : le site Ninja refuse la lecture automatique) | Anciens multicuiseurs Foodi OP300 / OP500 : « Air Crisp » |
| Philips | Sur ton Philips : pas de mode à choisir | Page officielle philips.fr de la Série 2000 | Série 3000 à un panier et Combi 7000 : pas vérifiés |
| Moulinex | Sur ton Moulinex : mode Manuel | Mode d'emploi officiel (Groupe SEB) de l'Easy Fry Mega | Easy Fry Infrared : « Air Fry ». Easy Fry Max et Pop 5 L : seulement des modes par aliment. Essential : deux boutons |
| Cosori | Sur ton Cosori : mode Air Fry | Mode d'emploi officiel du TurboBlaze 6 L | Modèles plus anciens (Pro LE, Premium 5,5 L, Lite) : pas de fonction Air Fry, réglage manuel |
| Xiaomi | Sur ton Xiaomi : mode Manuel | Page officielle mi.com/fr du Smart Air Fryer 6.5L | Air Fryer 6.5L : « mode personnalisé (M) ». Dual Zone 10L : « mode DIY ». Essential 6L : deux boutons |
| Silvercrest | Sur ton Silvercrest : mode Air Fry | Mode d'emploi officiel du 6,7 L SHFD 2150 B3 (hébergeur de notices de Lidl) | Modèles à pictogrammes (8 L verre, 9-en-1, 2,5 L gril) : réglage manuel. Anciens modèles : pas vérifiés |
| Une autre, Aucune idée | Mode cuisson à air chaud | Texte générique, aucune marque citée | |

Marques « à compléter » : aucune. Trois choix de cette session, validés par Robin d'après le QG (13/12/2026) :

1. **Philips** : la source montre qu'il n'y a pas de mode à choisir (on règle la température et la durée). Plutôt que le
   texte générique, l'app dit « pas de mode à choisir ».
2. **Moulinex et Xiaomi** : ces marques n'ont pas de mode « air chaud » nommé. Le mode affiché, « Manuel », est celui où
   l'on règle soi-même température et temps.
3. **Cosori** : « modèles récents = cas le plus courant » est un choix, pas un chiffre de ventes. Un client qui a un
   ancien Cosori ne trouvera pas « Air Fry » sur sa machine. Accepté : le mode vaut pour le cas courant de la marque.

Lecture confirmée : l'app dit au client quel mode choisir, le client ne le saisit pas lui-même.

Les phrases qui ont remplacé les promesses :

| Où | Avant | Maintenant |
|---|---|---|
| Préparation | Cuissons réglées pour ton Ninja | Le bon mode pour ton Ninja |
| Semaine | Pour 2 personnes, temps calés sur ton panier moyen. | Pour 2 personnes. Le bon mode pour ton Ninja, la bonne température, le bon temps. |
| Marque inconnue, « Une autre », « Aucune idée » | Cuissons réglées pour ton airfryer | Le bon mode pour ton airfryer |
| Marque sans mode (Philips) | | La bonne température, le bon temps |
| Question « ton airfryer » | On règle les cuissons sur ta machine. | Pour te dire quel mode choisir sur ta machine. |
| Question « taille du panier » | Un grand panier ne cuit pas comme un petit. On cale les temps sur le tien. | Question retirée |

## Ce que l'écran dit et que les données ne tiennent pas encore

À régler avant la sortie, sinon l'app promet plus qu'elle ne fait.

| Ce qui est écrit | La réalité aujourd'hui |
|---|---|
| « Pour 2 personnes » | Les quantités ne changent pas selon le foyer : les fiches n'ont pas de quantités par personne. |
| Le mode affiché (« Sur ton Cosori : mode Air Fry ») | Il vaut pour le cas le plus courant de la marque, pas pour chaque modèle : l'app ne connaît pas le modèle. Certains modèles n'ont pas ce mode (voir le tableau). |
| « On choisit tes plats en fonction » (objectif) | L'objectif est gardé, mais ne change pas encore le choix des plats. |
| Plats écartés (allergies, régimes) | Tri automatique par mots-clés, large exprès. À faire relire par un humain. |

## Limites connues

- 13 dîners seulement, dont 5 sans photo (assiette vide).
- Le minuteur ne sonne pas si l'app est fermée ou le téléphone verrouillé (pas de notification).
- Une nouvelle semaine est composée gratuitement quand l'ancienne est finie : à brancher sur l'abonnement.
- Icône provisoire. L'identifiant de l'app chez Apple n'est pas choisi.
- Rien n'a été testé sur un vrai iPhone : vibrations, barre d'onglets, feuille du bas et polices sont à vérifier là.

## Ce qui attend Robin

1. Tester sur son iPhone dans l'app gratuite « Expo Go ». D'après le QG (14/12/2026), une première version de test
   y a été envoyée avec l'accord de Robin, sur son projet Expo `@robinpailhes/healthy-fry`. `app.json` pointe maintenant
   sur ce projet (identifiant vérifié auprès d'Expo). Cette session n'envoie rien sur Expo : c'est le QG, avec l'OK de Robin.
2. L'accès au compte Apple Developer, le jour où on veut une version installable (TestFlight).
3. Choisir l'identifiant de l'app chez Apple.
4. La liste des dîners reste provisoire, en attendant la banque de recettes. Les autres écarts sont validés (transmis par le QG le 13/12/2026).

## Chantiers suivants, hors de ce socle

Abonnement (paiement Apple), banque de recettes avec `type_repas` et photos, temps surgelé testés en cuisine,
notification de fin de cuisson, compte.
