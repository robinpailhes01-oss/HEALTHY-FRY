# État du socle de l'app — 27 décembre 2026 (banque de 250 dîners, portions, liste de courses, badge de note, question objectif à deux réponses)

Session HF-APP-SOCLE. Ce fichier ne parle que du dossier `app/`. L'état du projet entier reste dans `docs/etat.md`.

## Fini quand… où on en est

| Critère | Résultat |
|---|---|
| L'app se lance, on va de l'accueil à la fin d'une cuisson sans erreur | Oui, dans l'aperçu navigateur : `npm run parcours`, 22 étapes, aucune erreur. Robin l'a testée une première fois sur son iPhone (Expo Go) le 14/12 ; **les corrections faites depuis ne sont pas encore revues sur iPhone** (voir plus bas). |
| Des captures de chaque écran sont comparées à la maquette | Oui : 12 images dans `captures/comparaison/`, plus 11 écrans annexes dans `captures/app/`. Refaites le 15/12. |
| Les tests automatiques passent | Oui : 310 tests (`npm test`). Types, style et `expo-doctor` (20 sur 20) passent aussi. |

## Ce qui marche

| Écran | Ce qu'il fait |
|---|---|
| Accueil | Cadran qui se dessine, 3 plats qui se succèdent, bouton à glisser (un simple appui marche aussi). |
| 5 questions | Foyer, marque de l'airfryer, objectif, ce qu'on ne mange pas, comment tu nous as connus. Une réponse est demandée avant de continuer. « Qu'est-ce qui t'aiderait le plus ? » propose « Gagner du temps le soir » et « Varier, sortir des frites », une ou les deux (cases à cocher). Retour possible. Réponses gardées. |
| Préparation | Reprend les réponses (« Des plats rapides », « variés », ou « rapides et variés pour tes soirs »), compose la semaine. |
| Semaine | 7 dîners de la banque à partir d'aujourd'hui, sans les plats écartés, en variant les familles (poulet, poisson, végétarien, porc, bœuf), et un aperçu de la liste de courses. |
| Changer un plat | Feuille qui monte du bas, avec les plats possibles. La liste de courses suit. |
| Offre | Affichée comme la maquette, sans la ligne sur l'import TikTok / Insta (il sort après la version 1). Le bouton ne lance aucun paiement, c'est écrit dessous. |
| Ce soir | Le plat du jour, sa température, son temps, sa note quand il en a une, et le mode à choisir sur l'airfryer dans une pastille au contour doré. |
| Recette | Ingrédients et étapes de la fiche, le mode à choisir dans une pastille au contour doré, et pour les recettes notées par des cuisiniers le badge « 4,7/5 · 12 avis » avec la ligne « Note des cuisiniers sur BBC Good Food ». Nombre de personnes réglable avec − et + : les quantités suivent, la température et le temps ne bougent pas. Frais ou surgelé : en surgelé le temps affiche « à tester ». |
| Cuisson | Minuteur : lancer, pause, +1 / −1 min, fin avec vibration. Une cuisson en plusieurs temps (« 15 min + 5 à 10 min ») s'enchaîne temps par temps : rien ne repart tout seul. Le mode est rappelé dans le cadran. L'écran reste allumé. |
| Courses | Une seule liste pour la semaine : quantités additionnées par ingrédient, rangée par rayon, pour le nombre de personnes du foyer (réglable). Cases à cocher gardées sur le téléphone. Bouton « Partager la liste » : la feuille de partage de l'iPhone, avec la liste en texte. |
| Onglets | Ma semaine, Recettes (260 recettes cuisinables), Courses (barre d'onglets de l'iPhone). |
| Réglages | Ouverts par le petit rond en haut de « Ce soir » et de « Courses », même sans abonnement. Quatre parties, voir « Les Réglages » plus bas. |
| Transitions | Fondu de 250 ms entre les écrans du tunnel, fondu qui monte à l'ouverture d'une recette. Coupées si « Réduire les animations » est actif sur l'iPhone. |
| Vibrations | Légères : à chaque réponse cochée, au − / +, à chaque article coché, quand le bouton à glisser arrive au bout, à la fin d'un temps de cuisson. |
| Mémoire | On ferme, on rouvre : réponses, semaine, nombre de personnes et cases cochées sont là. Semaine finie : une nouvelle est composée, avec d'autres plats. |

## Ce qui diffère de la maquette, et pourquoi

| Différence | Pourquoi |
|---|---|
| Pas de « Dans 2 jours : rappel » sur l'offre, ni son point sur le cadran | Rien n'envoie ce rappel. Robin, le 27/12/2026 : « Retire la phrase ». |
| Pas de lien « J'ai déjà un compte » | Il n'y a pas de compte pour l'instant. |
| Aucune réponse cochée d'avance (sauf « Je mange de tout ») | Une réponse précochée fausserait ce qu'on apprend, surtout « Comment tu nous as connus ». |
| Barre d'onglets de l'iPhone au lieu de la barre flottante | Règle du chantier : composants du système quand ils existent. La barre flottante ne sert que dans l'aperçu navigateur. |
| Changer un plat ouvre une feuille | Règle du chantier. La maquette échangeait le plat d'un coup. |
| Ingrédients, étapes et courses viennent des vraies fiches | Les textes de la maquette étaient des exemples. |
| Les plats sans photo ont une assiette avec le dessin de leur famille | Les 144 plats des menus ont leur photo (voir « Les photos des plats ») ; les autres recettes de la banque, visibles dans l'onglet Recettes, n'en ont pas. Poulet, poisson, végétarien, porc, bœuf ont chacun leur dessin ; le reste a des couverts. |
| Recette : un − / + à côté de « Ingrédients » et une note sous le titre | Demande de Robin du 14/12 : portions modifiables. La note dit que température, temps et étapes sont ceux de la fiche. |
| Liste de courses : cases à cocher, − / +, bouton « Partager la liste » | Demande de Robin du 14/12. Sur l'écran d'avant l'offre, la liste reste un aperçu par rayon. |
| La question objectif n'a plus que deux réponses | Décision de Robin du 15/12 : « Manger plus sain » et « Dépenser moins en courses » sont retirées, la banque n'a ni calories ni prix. Une ancienne réponse gardée sur un téléphone est ignorée ; s'il ne reste rien, la question est reposée seule au lancement, sans toucher à la semaine en cours. |
| Un badge « ★ 4,7/5 · 12 avis » sous les plats notés, et la ligne « Note des cuisiniers sur… » sur la recette | Décision de Robin du 14/12. Seulement sur les 67 recettes « notée par des cuisiniers ». Rien sur les autres. Le badge n'est pas doré : il ne se touche pas. |
| Le mode de la machine dans une pastille au contour doré | Décision de Robin du 14/12 : en petit texte gris, on le ratait. Contour et icône dorés, pas de fond plein (la pastille ne se touche pas). |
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

## La banque de dîners et les réglages

`data/recettes/banque_diners.json` (250 dîners, écrits pour 2 personnes) est copiée dans l'app par `npm run recettes`,
avec les 72 fiches d'origine. L'app ne modifie jamais ce dossier.

| Chiffre | Valeur |
|---|---|
| Recettes dans l'app | 322 (72 fiches d'origine + 250 de la banque) |
| Recettes qu'on peut cuisiner (étapes, température et temps lus) | 304 |
| Dîners | 260 |
| Dîners qui entrent dans les menus | 144 (67 « notée par des cuisiniers » + 77 « notée, sous la barre ») |

Tout ce qui se règle est dans un seul fichier, `src/donnees/reglages.ts` :

| Réglage | Valeur aujourd'hui | À savoir |
|---|---|---|
| Niveaux de preuve admis dans les menus | « notée par des cuisiniers », puis « notée, sous la barre » | Règle posée par le QG le 14/12, **à confirmer par Robin**. Les 106 recettes sans avis restent dans l'onglet Recettes. |
| Niveaux de preuve qui affichent un badge | « notée par des cuisiniers » seulement (67 recettes) | Décision de Robin du 14/12. |
| Fiches d'origine dans les menus | Non | Elles ne disent pas pour combien de personnes elles sont écrites : ni les portions ni la liste de courses ne peuvent suivre. Leurs 8 photos (celles de la maquette) restent sur ces fiches, visibles dans l'onglet Recettes. |
| Plats de la même famille dans une semaine | 2 au plus | Quand le régime le permet. |
| Personnes au départ | Juste moi : 1 · 2 personnes : 2 · 3 à 4 : 4 · 5 et plus : 5 | Validé par Robin le 15/12. Réglable ensuite de 1 à 12. |
| Placard (jamais dans la liste de courses) | Sel, poivre, huile d'olive, eau | |
| Période de test (`MODE_TEST`) | Oui | Laisse la semaine et les courses ouvertes sans abonnement. **À passer à non avant la sortie.** |

Comment la semaine est choisie : d'abord les plats pas encore servis, puis ceux qui ont une photo, puis le niveau de
preuve, puis, pour qui a coché « Gagner du temps le soir », les plus rapides. Un plat de chaque famille, puis un deuxième.
Depuis le 15/12, une photo passe avant une famille de plus (toujours 2 plats au plus par famille), et quand le régime
ne laisse que deux familles, elles alternent (4 poissons et 3 végétariens, au lieu de 5 et 2).

## Quand l'app est mise à jour : la semaine gardée sur le téléphone

Le 15/12, Robin a testé la version avec les photos et a vu qu'il en manquait. Cause : sa semaine avait été composée
la veille, quand aucun plat des menus n'avait de photo, et l'app la relisait telle quelle. Mesuré : une semaine
composée avant les photos en montre 3 à 6 sur 7 selon les réponses.

| Question | Réponse |
|---|---|
| Ce qui a été ajouté | Un numéro de version des données (banque + photos), dans `src/donnees/version.ts`, enregistré avec chaque semaine. Aujourd'hui : 3. |
| Ce que fait l'app au lancement | Si la semaine gardée porte un numéro plus ancien (ou aucun) **et** qu'aucun de ses plats n'a été cuisiné, elle est recomposée sur les mêmes jours. |
| Ce qui est gardé | Les réponses, le nombre de personnes, et les cases cochées des articles encore dans la nouvelle liste. |
| « Cuisiné », ça veut dire quoi | La cuisson d'un plat de la semaine a été lancée (bouton du minuteur). L'app le retient depuis cette version. Pour une semaine plus ancienne elle ne le sait pas : elle la considère comme pas commencée. |
| Si un plat a déjà été cuisiné | La semaine reste telle quelle jusqu'à sa fin : les courses sont peut-être faites. |
| À ne pas oublier | Augmenter le numéro d'un à chaque changement de la banque ou des photos. Un test échoue si on oublie. |

## Les Réglages

Robin, le 27/12/2026 : « Oui, construis la page Réglages ». Pas de compte ni de mot de passe : tout est sur le téléphone.

| Partie | Ce qu'on peut y faire |
|---|---|
| Ma cuisine | Changer son airfryer, le nombre de personnes, ce qu'on ne mange pas. Rien n'est enregistré avant « Enregistrer ». |
| Mon abonnement | Voir s'il est actif, l'arrêter chez Apple, le restaurer. Sans la clé RevenueCat : « L'abonnement n'est pas encore ouvert. », sans bouton. |
| Confidentialité | L'interrupteur « Aider à améliorer l'app », les identifiants à copier, les liens vers les pages. |
| Mes données | Tout effacer, après confirmation, et repartir de l'accueil. La confirmation montre les identifiants de mesure et d'abonnement, à copier : ils servent à demander l'effacement de ce que nous avons déjà reçu. PostHog oublie son identifiant (remise à zéro). Remplace le lien de test « Recommencer depuis le début ». Un abonnement n'est pas perdu. |

Quand on écarte un aliment, les plats de la semaine qui ne conviennent plus sont remplacés tout de suite, même si la
semaine est commencée ; les autres restent à leur jour et la liste de courses suit (`corriger` dans `src/logique/semaine.ts`).

## La mesure : savoir où les gens s'arrêtent

Décidé le 27/12/2026 : Robin a dit « Oui » à RevenueCat (abonnement) et PostHog (mesure), après avoir vu les
prix. Objectif de départ : 1 000 € par mois, trois mois après la sortie.

**Construit ici : la mesure avec PostHog (hébergement en Europe).** L'abonnement a sa propre partie, plus bas.

| Ce que l'app compte | Quand |
|---|---|
| `Application Opened` | À chaque ouverture (compté par l'outil lui-même) |
| `tunnel_commence` | Appui sur « Préparer ma semaine » |
| `question_repondue` (numéro, question, réponse) | Appui sur « Continuer » à chaque question |
| `semaine_composee` (plats, photos) | Une semaine est composée |
| `semaine_vue` | L'écran de la semaine s'affiche à la fin du questionnaire |
| `offre_vue` | L'écran d'offre s'affiche |
| `offre_fermee` | Croix de l'offre |
| `essai_demande` (formule) | Bouton « Commencer l'essai gratuit ». **C'est une intention : aucun paiement n'existe encore.** |
| `plat_change`, `recette_ouverte`, `cuisson_lancee`, `cuisson_finie`, `liste_partagee` | L'usage au quotidien |

**L'accord d'abord** (choix de Robin du 27/12/2026, noté par le QG dans `docs/decisions.md`) :

| Règle | Dans l'app |
|---|---|
| Des totaux anonymes chez tout le monde | Robin, « Oui » le 27/12/2026. Six compteurs : ouverture, tunnel commencé, semaine vue, offre vue, essai demandé, essai lancé (`total_…`). Aucun détail, le même mot à la place de l'identifiant, rien de gardé sur le téléphone. Ils partent même après un non. `version_test` sépare les essais de Robin. |
| Le détail ne part pas sans un oui | Petite fenêtre du système « Nous aider à améliorer l'app ? » à l'appui sur « Préparer ma semaine » (`demanderAccord.ts`). Robin n'a pas voulu d'une page entière (27/12/2026). Avant la réponse, ou après un non, l'outil n'est pas démarré, il ne reste que les totaux ci-dessus. L'app marche pareil. |
| On peut changer d'avis | Interrupteur « Aider à améliorer l'app » dans les Réglages. Après un refus, les étapes en attente sont jetées. |
| Pas de ville | `disableGeoip` : chaque envoi porte `$geoip_disable`. À couper aussi dans le projet PostHog. |
| Ce que la personne ne mange pas reste sur le téléphone | Pour cette question, l'app envoie seulement qu'elle a reçu une réponse. Les quatre autres réponses partent. |
| Exercer ses droits sans compte | Après un oui, l'identifiant de l'installation s'affiche sous l'interrupteur et se copie. |

Pas de nom, pas d'adresse, pas de compte, pas de fiche par personne. Un téléphone qui avait déjà passé le
questionnaire ne revoit pas la demande d'accord : seuls les totaux partent tant que l'interrupteur n'est pas activé.

**Tant que la clé n'est pas posée, rien n'est envoyé.** La clé du projet PostHog n'est jamais dans le dépôt :
elle se pose chez Expo, dans les variables du projet, sous le nom `EXPO_PUBLIC_POSTHOG_KEY`. Sans elle
(tests, aperçu navigateur, version actuelle), l'app ne contacte pas PostHog : le parcours le vérifie.

Vérifié : `npm run mesure` fabrique une version web avec une fausse clé, intercepte les envois et contrôle
cinq cas : seulement des totaux avant l'accord et après un refus (même au lancement suivant), les 10 étapes
dans l'ordre après un oui, plus aucun détail après un changement d'avis, et un nouvel identifiant après « Tout effacer ». Il dure environ deux minutes et demie. Pas vérifié : un envoi réel vers PostHog (pas de compte
encore), ni le comptage sur un vrai iPhone. Les étapes partent par paquets, environ toutes les 30 secondes.

À faire ensuite : dire dans la page de confidentialité et dans la fiche App Store (« Confidentialité de
l'app ») que l'app collecte des données d'usage anonymes ; début d'essai, achat et désabonnement réels
viendront de RevenueCat.

## L'abonnement : écrit, éteint

Le code RevenueCat est dans `src/etat/abonnement.ts` et branché sur l'écran d'offre. Sans la variable
`EXPO_PUBLIC_REVENUECAT_KEY` chez Expo, rien ne change : le bouton fait entrer dans l'app sans payer.

| Avec une clé | Ce qui se passe |
|---|---|
| « Commencer l'essai gratuit » | Ouvre la fenêtre de paiement d'Apple. Annuler ne fait rien ; une panne ou un achat en attente est dit simplement. |
| Prix | Ceux d'Apple remplacent ceux de l'app. S'ils diffèrent, « −68 % » et « soit 2,50 € par mois » disparaissent. |
| « Restaurer » | Retrouve un abonnement déjà payé. |
| Mesure | `essai_lance` après un achat réussi. |

**Ce qui est payant** (Robin, 12/12/2026) : le menu de la semaine et la liste de courses. La recette et la cuisson
restent gratuites. Sans abonnement, « Ma semaine » et « Courses » montrent un écran qui mène à l'offre ou aux recettes.
Son identifiant d'abonnement s'affiche et se copie dans les Réglages, à côté de l'identifiant de mesure.
Rien n'est fermé tant que `MODE_TEST` est à oui, ni sans clé RevenueCat. La semaine reste montrée avant l'offre, à la
fin du questionnaire. Sans réseau, l'app garde le dernier état connu de l'abonnement.

Vérifié avec un faux magasin (tests). **Pas vérifié : un vrai achat.** Il faut le contrat « Apps payantes » signé, les
deux formules créées chez Apple avec l'essai de 3 jours, et chez RevenueCat un droit nommé `abonnement` relié
à une offre « annual » et « monthly ».

Reste à faire avant la vente :
- Fait le 27/12/2026 : Apple ne donne l'essai qu'une fois par personne. L'app le lui demande ; si la réponse est non
  ou inconnue, l'offre montre « M'abonner » et le prix, sans parler d'essai. Vérifié avec un faux magasin, pas en vrai.
- Compléter puis mettre en ligne la page de confidentialité, prête en brouillon dans `pages/confidentialite.html` (sept passages surlignés à remplir ; OK de Robin), puis écrire son adresse dans `PAGE_CONFIDENTIALITE`
  (`src/donnees/reglages.ts`). Vide, le lien ne s'affiche pas, et un test échoue si `MODE_TEST` est à non.
  « Conditions d'utilisation » ouvre le contrat standard d'Apple.

**Projet RevenueCat « Healthy Fry » configuré le 27/12/2026** (clé créée par Robin, rangée dans son environnement, jamais dans le dépôt) :

| Réglage | Valeur |
|---|---|
| App iPhone | `com.healthyfry.app` |
| Droit | `abonnement`, ouvert par les deux formules |
| Offre courante | `default`, avec `$rc_annual` et `$rc_monthly` |
| Abonnements à créer chez Apple, avec ces identifiants exacts | `healthyfry_annuel` et `healthyfry_mensuel` |

Les prix se fixent chez Apple, pas dans RevenueCat. Il manque la liaison avec Apple (clé d'achat intégré) et la clé
publique dans les variables Expo. Ne pas la poser pour la branche `apercu` : dans Expo Go, l'achat ne peut pas marcher.
L'ancien projet « Airfry Pro » du même compte ne se touche pas.

## Les photos des plats

| Question | Réponse |
|---|---|
| D'où elles viennent | 144 images générées par le QG, 36 le 15/12/2026 et 108 le 27/12/2026 (accord de Robin, voir `docs/decisions.md`). Ce ne sont pas les vrais plats cuisinés : elles illustrent la recette, elles ne la prouvent pas. Cette session n'a généré aucune image. |
| Où elles sont | `assets/photos/banque/`, 144 images WebP (qualité 80) de 760 × 760, 9,6 Mo en tout au lieu de 19,2 en JPEG (27/12/2026). Les originaux JPEG restent dans `docs/app/photos-plats/`, chez le QG. Le nom du fichier est l'identifiant de la recette dans la banque. |
| Comment elles sont reliées | `src/donnees/photos-banque.ts` : une ligne par photo. Un test vérifie que chaque fichier correspond à une recette de la banque, et que chaque ligne a son fichier. Un autre échoue si un plat des menus n'a pas de photo. |
| Où on les voit | La semaine, « Ce soir », la fiche recette, l'onglet Recettes, la feuille « changer un plat ». |
| Les 8 photos de la maquette | Inchangées, sur les fiches d'origine, hors menus. |

Tous les plats des menus ont une photo : une semaine montre toujours 7 photos, quoi que la personne ne mange pas.
Une nouvelle photo seule apparaît dans une semaine déjà composée sans la refaire. L'arrivée des 44 dîners végétariens,
elle, a fait passer `VERSION_DES_DONNEES` à 3 : une semaine pas encore commencée est recomposée au lancement.
Plats possibles : tout 144, sans viande 80, sans porc 117, sans poisson 125, sans fruits de mer 140, sans lactose 51,
sans gluten 45, sans fruits à coque 133, sans lactose ni gluten 24, végétarien 62, végétarien sans gluten 17,
végétarien sans lactose 15, végétarien sans gluten ni lactose 6 (un plat revient alors une deuxième fois).

## Le badge de note

| Question | Réponse |
|---|---|
| Quels chiffres ? | La note et le nombre d'avis de la fiche d'origine, tels que la banque les a relevés (champ `preuve`). La note est arrondie à un chiffre après la virgule, le nombre d'avis est exact. |
| `avis` ou `avis_cumules` ? | `avis`. D'après `BANQUE.md`, `note` et `avis` sont ceux de la source principale ; `avis_cumules` additionne les avis de plusieurs sites, et ne va donc pas avec cette note. C'est aussi ce que le tableau de `BANQUE.md` écrit (« 4,93/5 · 210 avis »). 10 recettes sur 67 sont dans ce cas. |
| Quel site est cité ? | Celui de la source qui porte exactement cette note et ce nombre d'avis : BBC Good Food (32), Skinnytaste (29), Well Plated (6). |
| Le site à côté de la note | Toujours (QG, 27/12/2026) : « 4,1/5 · 34 avis sur BBC Good Food », ou « 4,1/5 sur BBC Good Food » dans la semaine, où la place manque. Sans nom de site, pas de badge. Un test le vérifie. |
| Ce qu'on n'écrit jamais | « testée » ou « validée par nous » : personne chez nous n'a cuisiné ces plats. Aucune mention négative sur les recettes sans badge. |
| À savoir | 5 recettes notées 4,95 ou plus s'affichent « 5/5 » à cause de l'arrondi. Les notes datent du relevé de la banque (13/12/2026) : elles ne se mettent pas à jour toutes seules. |

## Les portions et la liste de courses : les arrondis

La température, le temps et les étapes ne changent jamais avec le nombre de personnes. Seules les quantités changent.

| Ce qu'on mesure | Arrondi |
|---|---|
| Grammes, millilitres | À 5 près jusqu'à 100, à 10 près au-delà, au gramme sous 10. |
| Cuillères | Au quart sous 1, à la demie au-delà. |
| Pièces données entières dans la fiche (œuf, pavé, tortilla) | Toujours entières : jamais « 0,75 œuf ». |
| Pièces données en part (1/2 citron) | Parts simples : 1/4, 1/3, 1/2, 2/3, 3/4, puis à la demie. |
| Liste de courses | Même ingrédient additionné entre les plats (les cuillères entre elles, les grammes entre eux), pièces arrondies au-dessus. |

## Ce que l'écran dit et que les données ne tiennent pas encore

À régler avant la sortie, sinon l'app promet plus qu'elle ne fait.

| Ce qui est écrit | La réalité aujourd'hui |
|---|---|
| « Quantités pour 4 personnes. Temps donné pour 2 personnes. Pour plus, fie-toi aussi aux repères de ton airfryer. » | C'est honnête : aucun temps n'est recalculé (décision de Robin du 14/12 : les repères sont inscrits sur l'airfryer). Un panier deux fois plus rempli ne cuit pas forcément dans le même temps. Les nombres écrits dans le texte des étapes (« ajoute les 2 œufs ») ne changent pas non plus. |
| Le mode affiché (« Sur ton Cosori : mode Air Fry ») | Il vaut pour le cas le plus courant de la marque, pas pour chaque modèle : l'app ne connaît pas le modèle. Certains modèles n'ont pas ce mode (voir le tableau). |
| Allergènes affichés | Sur la fiche recette, sous les ingrédients (27/12, décision du QG) : la liste écrite, « Selon la marque, vérifie l'étiquette » quand ça dépend du produit, et « Cette liste t'aide, mais ne remplace pas la lecture des étiquettes. » Fiches d'origine : « Pas encore relevés pour cette recette. » Le questionnaire ne change pas. |
| Plats écartés (allergies, régimes) | Depuis le 27/12, les 250 fiches de la banque portent leurs allergènes (champ `allergenes`, écrit par la session Recettes) : l'app lit ce champ, « selon la marque » compris. La viande et le porc viennent toujours de la famille et des ingrédients. Les 72 fiches d'origine n'ont pas ce champ : mots-clés, mais elles ne sont pas dans les menus. Un test échoue si les mots-clés trouvent un allergène absent du champ. Ce contrôle a trouvé trois oublis le 27/12 (daurade, deux guacamoles), corrigés dans les fiches. **À faire relire par un humain avant la sortie** (110 fiches ont un point à relire). Relecture d'appoint de cette session le 27/12 : 10 points de plus corrigés côté Recettes (commit e998364). Au lancement, un plat dont la fiche vient d'être corrigée quitte la semaine en cours si la personne n'en mange pas, sauf s'il est déjà cuisiné. |

## À vérifier sur l'iPhone de Robin

Corrigé d'après son test du 14/12, mais vu seulement dans l'aperçu navigateur :

| Point | Ce qui a été fait | Ce qui reste à voir |
|---|---|---|
| Texte collé en haut des boutons à glisser | Le texte est maintenant dans une boîte qui le centre. Vérifié par un calcul avec le moteur de mise en page de l'iPhone, pas sur un iPhone. | Les trois boutons : « Préparer ma semaine », « Voir ma semaine », « Garder ma semaine », et « Cuisiner », « Lancer la cuisson ». |
| Arc de « Ta semaine se prépare » | Ce n'était pas un bug (confirmé par le QG : la maquette a bien des pastilles épaisses). Les 7 segments sont quand même devenus de simples blocs arrondis, sans dessin vectoriel, avec le même rendu. | Que les 7 pastilles ressemblent toujours à la capture `captures/app/08-preparation.png`. |
| Transitions entre les écrans | Réglées dans la navigation de l'iPhone. **Invisibles dans le navigateur** : rien n'a pu être vu. | Le fondu entre les questions, l'ouverture d'une recette, et qu'elles disparaissent avec « Réduire les animations ». |
| Vibrations | Branchées, sans effet dans le navigateur. | Qu'on les sente, et qu'il n'y en ait pas trop. |
| Pastille dorée du mode, badge de note | Vus dans le navigateur. | La lisibilité sur l'écran du téléphone, surtout avec un long nom de mode. |
| Feuille de partage | Le bouton appelle le partage du système. Dans le navigateur, seul le texte envoyé a pu être vérifié. | Que la feuille s'ouvre bien et que la liste arrive dans Notes ou Messages. |
| Cases à cocher, − / + | Marchent dans le navigateur. | Le confort au doigt, les vibrations. |
| « Tout effacer » (Réglages) | Vérifié dans le navigateur avec sa boîte de confirmation. Sur l'iPhone, c'est la boîte du système (« Annuler » / « Tout effacer ») : pas testée ici. | Que la boîte s'ouvre et que l'app revient bien à l'accueil. |
| Semaine refaite au lancement | Vérifié dans le navigateur avec une semaine d'avant les photos. | Que la semaine de Robin a bien ses 7 photos après la mise à jour. |

## Limites connues

- Les photos sont des images générées, pas les vrais plats : à dire ou non dans l'app, décision de Robin.
- Les noms d'ingrédients ne s'accordent pas quand la quantité change (« Œuf : 2 »).
- Les fiches d'origine n'ont pas de portions : pas de − / + sur ces recettes, et pas de quantités dans la liste de courses.
- Liste de courses : deux écritures proches du même produit restent sur deux lignes (« Pavés de saumon » et « Pavés de saumon avec la peau »).
- La remarque de cuisson de la banque est affichée telle quelle sous les étapes : ton à relire. L'accompagnement proposé par la banque n'est pas affiché.
- Le partage n'envoie pas les articles déjà cochés (il envoie ce qui reste à acheter).
- Le minuteur ne sonne pas si l'app est fermée ou le téléphone verrouillé (pas de notification).
- Une nouvelle semaine est composée gratuitement quand l'ancienne est finie : à brancher sur l'abonnement.
- Icône : choisie par Robin le 27/12/2026 (panier d'airfryer, trois frites et une feuille sur fond vert, faite avec Nano Banana 3). L'identifiant `com.healthyfry.app` est réservé chez Apple.

## Ce qui attend Robin

1. Retester sur son iPhone dans « Expo Go », surtout les quatre points du tableau « À vérifier sur l'iPhone ».
   Cette session n'envoie rien sur Expo : c'est le QG qui envoie la version de test, avec l'OK de Robin, sur son
   projet `@robinpailhes/healthy-fry`.
2. Accès Apple : la clé d'envoi et le certificat sont rangés chez Expo (certificat valable jusqu'au 11/03/2027). Rien dans le dépôt.
3. TestFlight : version 0.1.0, build 3 (nouvelle icône) installée par Robin le 27/12/2026. Les changements faits après ce build (offre sans essai, « chaque semaine ») n'y sont pas. Fiche App Store Connect 6852780973, groupe interne « Team (Expo) », Robin seul testeur. `react-native-purchases` reste en version 11 : la 12 ne s'installe plus avec CocoaPods et bloque la fabrication.
4. Confirmer la règle des niveaux de preuve dans les menus.
5. Dire s'il faut remettre dans les menus les 8 plats des fiches d'origine (ils n'ont pas de portions réglables).
6. Avant la sortie : passer `MODE_TEST` à non.
7. Regarder les 144 photos sur l'iPhone et dire si l'une d'elles ne ressemble pas à son plat.
8. Compte PostHog créé et clé posée chez Expo par Robin le 27/12/2026 (présence vérifiée dans les trois environnements). Reste à couper l'adresse IP dans le projet PostHog, puis à vérifier un envoi réel.
9. Avant la sortie : vérifier avec l'outil d'auto-évaluation de la CNIL que les totaux anonymes entrent bien dans la dispense d'accord, et les expliquer dans la page de confidentialité.
10. Fiche App Store : sous-titre, description, mots-clés, texte promotionnel et catégorie remplis en brouillon le 27/12/2026, rien n'est envoyé en vérification. « Chaque dimanche » y est devenu « chaque semaine », comme sur l'offre : l'app compose la semaine suivante quand l'ancienne est finie. Captures sans aucune note ni nom de site tiers (décision du QG), à valider par Robin dans `captures/store/` (`node scripts/captures-store.mjs`), pas encore déposées chez Apple.
11. Faire confirmer par le comptable l'objet social d'Harmonie Group avant de signer le contrat « Apps payantes ».

## Chantiers suivants, hors de ce socle

Abonnement (paiement Apple), temps surgelé testés en cuisine, temps pour un panier
plus rempli, notification de fin de cuisson, compte.
