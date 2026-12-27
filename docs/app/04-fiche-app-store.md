# Fiche App Store — premier jet relu (13/12/2026)

Statut : **brouillon, rien n'est publié.** Relu et vérifié le 13/12/2026, puis mis à jour avec les trois choix de Robin du même jour (nom en deux mots, import après la version 1, conditions d'Apple) : tout est listé dans « Relecture » plus bas. Le 27/12/2026 : ajout de la partie « Confidentialité de l'app », écrite d'après le code de l'app. Tout ce qui est en citation (trait à gauche) est du texte prêt à coller. Le reste est du commentaire.
Demande de Robin : « commence aussi à travailler les fiches App Store ».

## L'idée

« On mange quoi ce soir ? » : l'app a déjà répondu. Les apps d'airfryer vendent un catalogue de recettes ; nous vendons la semaine décidée. Une seule app vend déjà « menus + courses » : Jow, mais pour toute la cuisine, pas pour l'airfryer.

Idées écartées, et pourquoi :

| Idée | Pourquoi elle passe après |
|---|---|
| « Ton airfryer sait faire autre chose que des frites » | Vraie et drôle, mais c'est un constat, pas une raison d'installer. Gardée comme titre de paragraphe. |
| « 180 °C, 10 minutes, zéro raté » (le cadran) | Parle de la cuisson, qui est gratuite. Ne donne pas envie de l'abonnement. |
| « Les recettes TikTok que tu as enregistrées et jamais cuisinées » | Fort, mais repose sur l'import, la fonction la plus risquée à construire. À ressortir quand elle marche. |

## Ce qu'on a en face (App Store France, recherche du 13/12/2026)

| App | Avis | Ce qu'elle promet dans son nom |
|---|---|---|
| AirfryAddict: Recette Airfryer | 1 035 | Des recettes |
| Recettes Airfryer - Cookofry | 987 | Des recettes |
| Recettes Air Fryer Faciles | 525 | Des recettes |
| Recette Air Fryer en Français | 252 | Des recettes |
| Jow - Recettes, Menus, Courses | 49 946 | Les menus et les courses, toute cuisine confondue |

Jow sort sur la recherche « recette airfryer ». C'est le seul qui promet la même chose que nous (le menu et les courses), avec 50 fois plus d'avis que les apps d'airfryer. Notre différence tient en un mot : l'airfryer, avec la cuisson réglée.

Aucune app nommée « Healthy Fry » n'est sortie dans cette recherche. Ce n'est pas une garantie : Apple confirme le nom au moment où on le réserve.

## Les textes

| Champ | Limite | Texte | Mesuré |
|---|---|---|---|
| Nom | 30 | > Healthy Fry: Recette Air Fryer | 30 |
| Sous-titre | 30 | > Menu de la semaine et courses | 29 |
| Mots-clés | 100 | > friteuse,sans,huile,diner,repas,rapide,facile,liste,minuteur,cuisson,sain,poulet,soir,idee,planning | 99 |
| Texte promotionnel | 170 | voir ci-dessous | 159 |
| Description | 4 000 | voir ci-dessous | 1416 |

Texte promotionnel :

> Ce soir, c'est déjà choisi. Sept dîners à l'airfryer, une seule liste de courses, et la cuisson réglée au degré et à la minute. Les recettes restent gratuites.

Description (les trois premières lignes sont les seules visibles avant « plus » : elles portent toute la promesse) :

> « On mange quoi ce soir ? » Healthy Fry a déjà répondu.
> Sept dîners à l'airfryer pour ta semaine, une seule liste de courses, et un minuteur qui connaît la température de chaque plat.
> Les recettes et le mode cuisson sont gratuits.
>
> TON AIRFRYER SAIT FAIRE AUTRE CHOSE QUE DES FRITES
> Pavé de saumon au citron en 10 minutes. Filet mignon au miel et au romarin. Lasagnes au potimarron. De vrais dîners, avec les quantités pour ta tablée.
>
> CE QUI EST GRATUIT
> • Les recettes Healthy Fry, avec la température et le temps de cuisson
> • Le mode cuisson : un cadran, un minuteur, l'écran qui reste allumé
>
> CE QUE HEALTHY FRY+ AJOUTE
> • Ta semaine de dîners, refaite chaque semaine pour ton foyer, sans ce que tu ne manges pas
> • La liste de courses de la semaine, regroupée et rangée par rayon
> • Un plat ne te dit rien ? Tu le changes d'un geste
>
> COMBIEN ÇA COÛTE
> 3 jours d'essai gratuit, puis un abonnement à l'année ou au mois. Le prix s'affiche avant que tu valides : c'est celui qui est prélevé, rien de plus. Tu annules quand tu veux dans les réglages de ton iPhone, et les recettes restent gratuites.
>
> L'abonnement se renouvelle automatiquement, sauf si tu l'annules au moins 24 heures avant la fin de la période en cours. Le paiement est débité sur ton compte Apple à la confirmation de l'achat.
> Conditions d'utilisation : https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
> Confidentialité : [lien à créer]

## Les captures d'écran

La capture est la publicité ; la légende dit ce que l'image ne peut pas dire.

| N° | Écran | Légende | Mots |
|---|---|---|---|
| 1 | Accueil « Ce soir » | > Ce soir, c'est déjà choisi. | 5 |
| 2 | Sa semaine | > Sept dîners, prêts chaque semaine. | 5 |
| 3 | Liste de courses | > Une seule liste, rangée par rayon. | 6 |
| 4 | Cuisson (cadran) | > 180 °C, 10 minutes. L'écran reste allumé. | 7 |
| 5 | Recette | > La recette reste gratuite. | 4 |

Aucune capture ne doit montrer ni promettre un rappel ou une notification : l'app n'en envoie pas (choix de Robin du 27/12/2026, la phrase « Dans 2 jours : rappel » est retirée de l'offre). Les captures se feront sur la vraie app, pas sur la maquette. Cinq captures : celle de l'import d'un lien est retirée, l'import sort après la version 1.

### Les captures aux tailles d'Apple (commit `737a32a`)

La session de l'app a fabriqué les cinq captures dans `app/captures/store/`. Je les ai ouvertes le 27/12/2026. Elles ne sont pas déposées chez Apple : Robin doit d'abord les valider.

| Point | Résultat |
|---|---|
| Tailles | Deux jeux de cinq images : 1320 × 2868 et 1206 × 2622 pixels. Je n'ai pas revérifié ces tailles sur la page d'Apple. |
| Titres | Les cinq titres sont mot pour mot les légendes de cette fiche. |
| Fond | Un vert dans la famille de l'icône, plus clair en haut. Cohérent. |
| Rappel ou notification | Aucun, sur aucune capture. |
| Interrupteur de mesure | Sur aucune capture. Le bouton rond des Réglages se voit sur la capture 1. |

Chaque titre, comparé au code :

| N° | Titre | Ce que l'écran montre | Tenu par le code ? |
|---|---|---|---|
| 1 | Ce soir, c'est déjà choisi. | Une entrecôte grillée, 200 °C, 8 min | Oui. Un vrai dîner, comme demandé pour aller avec l'icône. |
| 2 | Sept dîners, prêts chaque semaine. | « Sept dîners, tout est réglé. », pour 2 personnes | Oui : une nouvelle semaine tous les sept jours, à l'ouverture de l'app. |
| 3 | Une seule liste, rangée par rayon. | « 32 articles pour tes 7 dîners, rangés par rayon. » | Oui. |
| 4 | 180 °C, 10 minutes. L'écran reste allumé. | Pavé de saumon, 09:55 restantes à 180 °C, « L'écran reste allumé pendant la cuisson. » | Oui : l'app empêche la mise en veille pendant la cuisson (`expo-keep-awake`). |
| 5 | La recette reste gratuite. | Pavé de saumon, citron et herbes, 180 °C, 10 min | Oui : les recettes et la cuisson ne sont pas derrière l'abonnement. |

Un point à trancher, sur les captures 1 et 2 : on y lit « ★ 4,1/5 · 34 avis » sous un plat. Dans le code, cette note vient d'un autre site (pour l'entrecôte : BBC Good Food, champ `site_note`). Sur une capture de l'App Store, sans le nom du site, on peut croire que ce sont les avis des utilisateurs de Healthy Fry. Deux façons de l'éviter : prendre les captures sans cette note, ou afficher le nom du site à côté. Je n'ai pas vérifié si l'app a le droit de reprendre ces notes.

## Variantes

| Champ | Variante | Mesuré | Pourquoi |
|---|---|---|---|
| Nom | > Healthy Fry: menus air fryer | 28 | Plus fidèle à la promesse (les menus), mais « recette airfryer » est ce que les gens tapent. |
| Sous-titre | > Le menu de ta semaine en 2 min | 30 | La promesse la plus forte. À n'utiliser qu'après avoir chronométré le questionnaire sur la vraie app. |
| Sous-titre | > Ta semaine air fryer, décidée | 29 | Sans chiffre, plus de ton, moins de mots cherchés. |

## À fournir avant de publier

| Élément | État |
|---|---|
| Catégorie | Proposition : Cuisine et boissons |
| Page « Confidentialité » en ligne (obligatoire, dans la fiche et dans l'app) | Texte en brouillon dans « Confidentialité de l'app ». Pas en ligne. Les trois choix de Robin sont faits (27/12/2026). Il manque l'adresse de contact, la durée de conservation et l'âge visé. |
| Lien « Conditions d'utilisation » (obligatoire avec un abonnement, dans la fiche et dans l'app) | Celles d'Apple par défaut, choix de Robin du 13/12/2026 : pas de page à écrire. À vérifier dans App Store Connect quand Robin aura récupéré son compte : que l'option existe bien, et que le lien écrit dans la description est le bon. |
| Adresse de contact pour l'assistance | À donner par Robin |
| Icône de l'app | Choisie par Robin le 27/12/2026 : « Icône 2 ». Fichier `app/assets/images/icon.png` (commit `bd12d83`). Voir « L'icône » plus bas. |
| Déclaration des données collectées (Apple pose la question) | Proposition dans « Confidentialité de l'app », abonnement et totaux anonymes compris. |

## L'icône (27/12/2026)

Choix de Robin, noté dans `docs/decisions.md` : « Icône 2 », un panier d'airfryer crème avec trois frites et une feuille, sur fond vert. Elle sert aussi d'écran de démarrage.

Vérifié sur le fichier `app/assets/images/icon.png` (commit `bd12d83`) :

| Point | Résultat |
|---|---|
| Taille | 1024 × 1024 pixels, ce qu'Apple demande |
| Transparence | Aucune (image en trois couleurs de base, sans couche transparente) |
| Coins | Carrés, image pleine : c'est Apple qui arrondit les coins |
| Texte dans l'image | Aucun |
| Lisibilité en petit | Réduite à 60 pixels, on distingue encore le panier, les trois frites, la feuille et la poignée |

Couleurs mesurées, comparées à celles de l'app :

| Élément | Icône | App (`app/src/theme.ts`) | Accord |
|---|---|---|---|
| Fond vert | de `#33774A` en haut à `#183F28` en bas | fond `#14281B`, halo `#254A33` | Même famille de vert. L'icône est plus claire que les écrans. |
| Panier | `#EEE2CF` | crème `#F4EFE4` | Très proche |
| Poignée | `#EB9646` | doré `#F4A259` | Très proche |

Captures : elles sont prises sur la vraie app, donc sur son fond vert foncé. À côté de l'icône, dans les résultats de recherche, l'ensemble reste dans la même famille de couleurs. Si un jour on encadre les captures d'un fond, prendre le vert foncé de l'app ou le vert de l'icône, pas une autre couleur. Aucune légende ne change.

Trois points à connaître :

| Point | Détail |
|---|---|
| Droits sur l'image | L'icône a été faite avec un outil d'image (Higgsfield). Ses conditions d'utilisation, lues le 27/12/2026 (version du 16/12/2026, article 4.4), disent : « Company does not claim ownership of any of your Inputs or Outputs, nor does it restrict your commercial use of Outputs. » Sa page d'aide précise que ce droit ne dépend pas de la formule. L'usage commercial est donc permis. |
| Ce que ces conditions ne garantissent pas | L'image n'est pas garantie unique : « Other users may receive an Output that is similar or possibly identical to yours. » Higgsfield ne couvre pas une plainte d'un tiers et laisse à l'utilisateur la vérification des droits (article 13.2). Je n'ai trouvé aucune garantie de ce type dans les conditions, y compris pour les entreprises : elles renvoient à un contrat à part, que je n'ai pas lu. Risque jugé faible par le QG. Robin ne l'a pas tranché. |
| Filigrane | Aucun sur l'icône, vérifié en ouvrant le fichier. D'après l'aide de Higgsfield, seule la formule gratuite peut en poser un. |
| Ce que l'icône raconte | Elle montre des frites. La fiche, elle, vend des dîners et une semaine décidée. Ce n'est pas une erreur : l'icône dit « airfryer » en un coup d'œil, et le sous-titre porte la promesse. À garder en tête pour la capture 1, qui doit montrer un vrai dîner. |
| Ressemblance | Je n'ai pas comparé l'icône à celles des apps concurrentes. Apple refuse une icône trop proche d'une autre. |

## Ce qui doit être vrai le jour de la publication

Chaque ligne est une promesse écrite plus haut. Si elle n'est pas tenue, on retire la phrase.

| Promesse | État au 13/12/2026 |
|---|---|
| « Sept dîners pour ta semaine » | Pas assez de vrais dîners dans la banque de recettes |
| « Les quantités pour ta tablée » | Plusieurs recettes sans quantités précises |
| « Refaite chaque semaine », « prêts chaque semaine » | Fait dans l'app, relu dans le code (commit `737a32a`) : une nouvelle semaine est composée sept jours après le début de la précédente, à l'ouverture de l'app. Il n'y a pas de notification : « prête » veut dire « prête quand tu ouvres l'app ». D'après le code, ce renouvellement doit encore être réservé aux abonnés. |
| Aucun rappel, aucune notification promis | Vérifié le 27/12/2026 dans le nom, le sous-titre, le texte promotionnel, la description, les légendes et la page de confidentialité. L'app vibre à la fin d'une cuisson seulement si elle est ouverte. |
| « Pavé de saumon en 10 minutes », filet mignon, lasagnes | Recettes présentes dans `data/recettes/recettes.json` |
| « Si tu dis non, nous comptons seulement des totaux anonymes » (page de confidentialité) | Fait dans l'app (commit `52dcc9d`), relu dans le code. À vérifier sur un vrai iPhone. |
| « Rien ne relie un total à ton téléphone » | Vrai dans ce que l'app envoie. Reste à vérifier chez PostHog, sur le projet de Robin : le réglage qui jette l'adresse IP est bien actif, et un total reçu ne porte ni adresse IP ni ville ni signature du téléphone. |
| Compter des totaux sans accord est permis | À vérifier avant la sortie avec l'outil d'auto-évaluation de la CNIL (dispense pour la mesure d'audience). Apple l'accepte seulement si la loi européenne est respectée. |
| « Tu peux arrêter le suivi de ton parcours à tout moment », interrupteur dans les Réglages, rubrique « Confidentialité » | Fait dans l'app (commit `6198892`), relu dans le code. Les Réglages s'ouvrent aussi sans abonnement. |
| « Donne-nous ton identifiant », affiché sous l'interrupteur, dans les Réglages | Fait dans l'app, relu dans le code. |
| « Tout effacer et recommencer » efface du téléphone les réponses, la semaine, la liste, le choix sur la mesure et l'identifiant de mesure ; la confirmation montre les identifiants | Fait dans l'app (commits `6198892` à `7dfe878`), relu dans le code. À vérifier sur un vrai iPhone : la boîte de confirmation, le bouton « Copier les identifiants », et le nouvel identifiant après un nouveau oui. |
| « Ce que tu ne manges pas reste sur ton téléphone » | Fait dans l'app, relu dans le code |
| « Nous n'enregistrons ni ta position ni ta ville » | Réglé dans l'app. Reste : le réglage dans le projet PostHog, puis la vérification sur un envoi réel (ville absente, adresse IP non gardée). |
| « L'app interroge RevenueCat à chaque ouverture » et la liste de ce qu'il reçoit | Vrai dans le code de l'app, éteint sans clé. Ce que RevenueCat reçoit vient de ses pages, pas d'un envoi observé : à vérifier sur un achat de test. |
| « Écris-nous pour effacer tes données d'abonnement », identifiant d'abonnement affiché | Fait dans l'app (commit `325fbbc`), relu dans le code. S'affiche seulement avec la clé RevenueCat. |
| Lien « Confidentialité » dans l'app | Prévu dans l'app, dans les Réglages (rubrique « Confidentialité ») et sur l'écran d'offre. Il ne s'affiche pas tant que la page n'a pas d'adresse ; un test empêche de sortir l'app sans elle. |
| « Healthy Fry+ ouvre Ma semaine et Courses, les recettes et la cuisson restent gratuites » | Fait dans l'app (commit `cde972e`), relu dans le code. Inactif pendant la période de test et sans clé. |
| Prix et essai | Décidés (voir `docs/decisions.md`). Les montants ne sont plus écrits dans la description : ils s'affichent sur l'écran d'offre de l'app. |

## Relecture du 13/12/2026

Chaque fait de la fiche a été revérifié. Ce qui a changé, et pourquoi :

| Point | Ce qui a été trouvé | Ce qui a été fait |
|---|---|---|
| Prix dans la description | Apple demande de ne pas écrire de prix précis dans la description : il est déjà affiché sur la page, et il serait faux dans un pays qui ne paie pas en euros. Sa règle 2.3.7 dit aussi que les textes de la fiche ne doivent pas contenir de prix. | « 29,99 € par an ou 7,99 € par mois » retiré de la description. L'essai de 3 jours et le renouvellement automatique restent. |
| Mot-clé en double | « courses » était dans le sous-titre et dans les mots-clés. Apple demande de ne pas répéter un mot du nom ou du sous-titre. | « courses » retiré, remplacé par « soir » et « idee ». |
| Concurrents | Les trois chiffres d'avis sont confirmés (1 035, 987, 252). Deux apps manquaient : Recettes Air Fryer Faciles (525 avis) et Jow (49 946 avis). | Ajoutées au tableau. La phrase de « L'idée » est nuancée. |
| Nom « Healthy Fry » | Aucune app de ce nom dans la recherche App Store France. | Rien à changer. Apple confirme à la réservation. |
| Recettes citées | Saumon citron et herbes (180 °C, 10 min), filet mignon miel et romarin (180 °C, 20 min), lasagnes potimarron et ricotta (170 °C, 15 min) : toutes dans `data/recettes/recettes.json`. | Rien à changer. |
| Limites de caractères | Nom 30, sous-titre 30, texte promotionnel 170, description 4 000, mots-clés 100 : confirmées sur les pages d'Apple. | Compteurs remesurés. |
| Captures | Apple montre la première à la troisième capture dans les résultats de recherche, 10 au maximum, et elles doivent montrer l'app en train de servir. | L'ordre actuel est le bon : les trois premières portent la promesse payante. |

### Vérification du 27/12/2026 : rappels et notifications

Robin a fait retirer « Dans 2 jours : rappel » de l'offre. La fiche ne promettait aucun rappel ni aucune notification. Une seule légende pouvait le laisser croire : « Le cadran veille. » (capture 4). Elle devient « L'écran reste allumé. », qui est vrai dans l'app.

### Choix de Robin du 13/12/2026 (transmis par le QG, notés dans `docs/decisions.md`)

| Choix | Ce qui a changé dans la fiche |
|---|---|
| Nom en deux mots : « Healthy Fry: Recette Air Fryer ». « Airfryer » en un mot est une marque déposée par Philips, au moins aux États-Unis. | Nom remplacé (30 caractères). « air » et « fryer » retirés des mots-clés, puisqu'ils sont maintenant dans le nom ; « planning » prend la place. Les deux variantes qui contenaient « airfryer » passent en deux mots. |
| L'import TikTok/Insta sort après la version 1. La fiche ne promet que ce que la version 1 fait. | Ligne retirée de la description, capture 6 retirée, promesse retirée du tableau « Ce qui doit être vrai ». Les mots-clés n'en parlaient pas. |
| Conditions d'utilisation : celles d'Apple par défaut. | Le lien vers les conditions standard d'Apple est écrit dans la description. À vérifier dans App Store Connect. |

Ce qui reste à surveiller :

| Point | Détail |
|---|---|
| Recherche « airfryer » en un mot | Le mot n'est plus ni dans le nom ni dans les mots-clés. On ne sait pas si Apple fait le lien entre « air fryer » et « airfryer » : à regarder après la sortie, en tapant les deux dans l'App Store. |
| « airfryer » dans la description | Le mot reste écrit en un mot dans la description, comme un nom commun et comme dans l'app. La description ne sert pas au classement dans la recherche. À passer en deux mots seulement si Robin le veut partout. |
| Écran d'offre de l'app | Il affiche encore « Tes recettes TikTok et Insta, depuis un lien ». Ce n'est pas dans ce fichier : à transmettre à la session de l'app. |
| Quand l'import existera | Remettre la ligne « Tes recettes TikTok et Instagram, importées depuis un lien » dans la description et la capture « Colle un lien. La recette arrive. » |

Sources de la relecture : recherche publique de l'App Store France (13/12/2026) ; pages d'Apple « App Review Guidelines » (règles 2.3.3, 2.3.7, 3.1.2), « Product page », « Search » et « Subscriptions ».

## Confidentialité de l'app (27/12/2026)

Statut : **brouillon, rien n'est en ligne, rien n'est déclaré chez Apple.** Écrit d'après le code de l'app (branche `claude/intelligent-ptolemy-4djozy`, commit `7519b6d`) et d'après le code de l'outil de mesure lui-même (PostHog pour iPhone, version 5.6.2).

### Ce que l'app envoie vraiment

État de l'app au commit `7519b6d`, **avant** les trois changements décidés par Robin plus bas (faits depuis, au commit `3224389`). Tant que la clé PostHog n'est pas posée chez Expo, rien ne part. Une fois posée :

| Ce qui part | D'où ça vient | Détail |
|---|---|---|
| Les étapes du parcours | Notre code (`app/src/logique/mesure.ts`) | Ouverture de l'app, début du questionnaire, semaine composée et vue, offre vue ou fermée, essai demandé (avec la formule), plat changé, recette ouverte, cuisson lancée ou finie (avec la recette), liste partagée. |
| Les réponses au questionnaire | Notre code | Taille du foyer, marque de l'airfryer, objectif, **ce que la personne ne mange pas** (viande, porc, lactose, gluten…), comment elle nous a connus. |
| Un identifiant au hasard par installation | L'outil, tout seul | Créé à la première ouverture, gardé sur le téléphone, joint à chaque envoi. Il change si l'app est réinstallée. Il ne contient ni nom ni compte, mais il relie entre eux tous les envois d'un même téléphone. |
| Des informations sur le téléphone | L'outil, tout seul | Modèle et fabricant, version d'iOS, version de l'app, langue, fuseau horaire, taille de l'écran. |
| Une ville et un pays estimés | Les serveurs de PostHog | Calculés à partir de l'adresse IP de chaque envoi. C'est le réglage par défaut : l'app ne l'a pas coupé. |

Ce qui ne part pas : pas de nom, pas d'adresse e-mail, pas de compte, pas de position GPS, pas d'identifiant publicitaire, pas d'enregistrement de l'écran. L'app n'appelle jamais la fonction qui rattache les envois à une personne. Les données sont envoyées à l'adresse européenne de PostHog (`eu.i.posthog.com`, serveurs à Francfort d'après PostHog).

Vérifié dans le code. Pas vérifié : un envoi réel (le compte PostHog n'existe pas encore), ni les réglages du futur projet PostHog.

### Écart avec ce qui a été annoncé

La consigne reçue disait « rien de personnel ». C'est vrai pour le nom, l'adresse et le compte. Ce n'est pas tout à fait vrai pour trois choses, et la page de confidentialité ne peut pas le cacher :

| Point | Pourquoi ça compte |
|---|---|
| L'identifiant par installation | Aux yeux de la loi européenne, un identifiant qui suit un téléphone est une donnée personnelle, même sans nom. |
| La ville estimée par l'adresse IP | Apple demande de déclarer une « localisation approximative » si on la garde. PostHog le dit lui-même pour ce réglage par défaut. |
| « Ce que tu ne manges pas » | Une intolérance (lactose, gluten, fruits à coque) touche à la santé ; « porc » peut laisser deviner une pratique religieuse. Ce sont les données les plus protégées. |

### Choix de Robin du 27/12/2026

Robin a dit « Oui » aux trois recommandations. À noter par le QG dans `docs/decisions.md`.

| Choix | Ce qui est décidé | Où ça se fait |
|---|---|---|
| L'accord avant de mesurer | L'app demande l'accord avant le premier envoi. Sans oui, rien ne part. La personne peut changer d'avis ensuite. D'abord une page entière, puis, à la demande de Robin le même jour, une petite fenêtre du système. **« Sans oui, rien ne part » est remplacé le même jour : voir « Mesure en deux niveaux ».** | Dans l'app |
| L'estimation de la ville | Coupée. | Dans l'app (`disableGeoip: true`, qui ajoute `$geoip_disable: true` à chaque envoi ; vérifié dans `@posthog/core` 1.74.5, où ce réglage vaut `false` par défaut pour une app) et dans le projet PostHog, par sécurité. |
| « Ce que tu ne manges pas » | Le contenu de la réponse n'est plus envoyé. L'app envoie seulement que la question a reçu une réponse. | Dans l'app |

Raison : la CNIL demande l'accord pour ce qui n'est pas nécessaire au fonctionnement, et ne dispense que les mesures qui produisent uniquement des statistiques anonymes. Ici on suit un parcours de vente téléphone par téléphone. Ce n'est pas un avis juridique.

Ces trois changements sont dans l'app depuis le commit `3224389`, et la fenêtre d'accord depuis le commit `bbb4401` (branche `claude/intelligent-ptolemy-4djozy`). Relu dans le code le 27/12/2026. Les deux premières lignes décrivent l'app avant le commit `52dcc9d` : elles sont remplacées par « Mesure en deux niveaux ».

| Ce que le code fait | Où |
|---|---|
| L'outil de mesure n'est démarré qu'après un oui. Avant la réponse, et après un non, rien ne part, pas même « application ouverte ». | `app/src/etat/mesure.ts` |
| Une petite fenêtre du système s'ouvre à l'appui sur « Préparer ma semaine », une seule fois, avant tout envoi. Titre : « Nous aider à améliorer l'app ? ». Texte : « Nous comptons comment elle est utilisée, sans ton nom. Tu peux changer d'avis dans l'onglet Courses. » Boutons : « Non merci » et « Oui ». | `app/src/composants/demanderAccord.ts` |
| Un interrupteur « Aider à améliorer l'app » arrête ou reprend la mesure. Après un non, les étapes en attente sont jetées. D'abord en bas de l'onglet Courses ; depuis le commit `6198892`, dans les Réglages, rubrique « Confidentialité ». | `app/src/composants/ReglageMesure.tsx` |
| L'identifiant de l'installation est affiché sous l'interrupteur et peut être copié. Il n'apparaît qu'après un premier oui, et reste affiché ensuite. Depuis le commit `325fbbc`, l'identifiant d'abonnement est affiché au même endroit quand la clé RevenueCat est posée. | même fichier |
| La réponse à « ce que tu ne manges pas » n'est jamais envoyée. | `app/src/logique/mesure.ts` |
| L'estimation de la ville est coupée côté app (`disableGeoip: true`). | `app/src/etat/mesure.ts` |

Pas vérifié : un envoi réel (pas de compte PostHog), donc l'absence de ville et d'adresse IP gardée chez PostHog. La coupure dans le projet PostHog reste à faire à sa création.

La fenêtre ne donne plus de détails : c'est la page de confidentialité qui les porte tous. Deux conséquences à signaler :

| Point | Détail |
|---|---|
| La page doit se trouver depuis l'app | Une fenêtre du système ne peut pas contenir de lien. Un accord compte mieux quand la personne peut lire le détail avant de répondre. Le lien « Confidentialité » est prévu dans les Réglages (rubrique « Confidentialité ») et sur l'écran d'offre ; il attend l'adresse de la page. Apple demande ce lien dans l'app. |
| L'abonnement est écrit dans l'app (commit `488a955`), éteint tant que sa clé n'est pas posée | Une nouvelle étape « essai lancé » est comptée. Voir « L'abonnement (RevenueCat) » plus bas. |

### Mesure en deux niveaux (choix de Robin du 27/12/2026, après les trois premiers)

Noté dans `docs/decisions.md` : Robin a dit « Oui », dans la session de l'app. Il veut des données pour améliorer l'app dans tous les cas. Ce choix remplace « rien ne part après un non ».

| Niveau | Pour qui | Ce qui part |
|---|---|---|
| Totaux anonymes | Tout le monde, même après un « Non merci », et avant la réponse | Six compteurs : ouverture de l'app, tunnel commencé, semaine vue, offre vue, essai demandé, essai lancé |
| Parcours détaillé | Seulement après un oui | Comme avant : les étapes, quatre réponses, un identifiant au hasard, les informations sur le téléphone |

Relu dans le code le 27/12/2026 (commit `52dcc9d`, `app/src/logique/mesure.ts` et `app/src/etat/mesure.ts`) :

| Ce que le code fait | Détail |
|---|---|
| Un total part directement chez PostHog en Europe, sans démarrer l'outil de mesure | Rien n'est lu ni écrit sur le téléphone pour ça. |
| Un total contient | La clé du projet, le nom de l'étape, le même mot « total-anonyme » pour tout le monde à la place de l'identifiant, l'ordre de ne pas créer de fiche, l'ordre de ne pas estimer la ville, et une marque « version de test ». Aucune réponse, aucune formule, aucune recette, aucun modèle de téléphone. |
| L'ouverture est comptée une fois par lancement | Dès le lancement, donc avant que la fenêtre d'accord ait été vue. |
| Les personnes qui ont dit oui envoient aussi les totaux | En plus du détail. |
| Éteint sans clé | Sans la clé PostHog chez Expo, rien ne part. C'est l'état actuel. |
| Nouveau texte de la fenêtre | « Oui : nous voyons ton parcours dans l'app, sans ton nom. Non : seulement des totaux anonymes. Tu peux changer d'avis dans les Réglages. » (fin de phrase changée au commit `6198892`) |
| Nouveau texte sous l'interrupteur | Allumé : « Nous voyons ton parcours, sans ton nom. » Éteint : « Seulement des totaux anonymes. » |

Ce que le code ne peut pas garantir seul :

| Point | Détail |
|---|---|
| L'adresse IP | Chaque envoi est une connexion : PostHog reçoit forcément l'adresse IP du téléphone. Sa documentation dit qu'elle n'est pas gardée quand le réglage « IP data capture » du projet est sur « discard », et que c'est le réglage par défaut des organisations PostHog en Europe. À vérifier sur le projet de Robin. |
| La signature technique de la connexion | Une connexion annonce d'habitude l'app et la version du système. Je n'ai pas trouvé si PostHog la garde. À regarder sur un total réellement reçu. |
| Le mot « anonyme » | Il tient seulement si ces deux points sont bons. Pas vérifié : aucun envoi réel n'existe encore. |

Deux règles à connaître. Ce n'est pas un avis juridique.

| Règle | Ce qu'elle dit | Conséquence |
|---|---|---|
| Apple, règle 5.1.1 (ii), lue sur sa page le 27/12/2026 | « Apps that collect user or usage data must secure user consent for the collection, even if such data is considered to be anonymous at the time of or immediately following collection. » Puis : une app qui collecte sans accord en s'appuyant sur le RGPD doit respecter toute cette loi. | Apple demande l'accord même pour des données anonymes, sauf si la loi européenne permet de s'en passer. Tout repose donc sur la dispense de la CNIL. Je ne sais pas si Apple contrôle ce point à l'examen. |
| CNIL, dispense pour la mesure d'audience | La mesure doit être « strictement limitée à la seule mesure de l'audience », « produire des données statistiques anonymes uniquement », sans recoupement avec d'autres traitements ni suivi d'une app à l'autre. La CNIL recommande d'informer les personnes, par exemple dans la politique de confidentialité. | La page de confidentialité décrit les totaux. Deux points à passer dans l'outil d'auto-évaluation : les six totaux servent aussi à lire le tunnel de vente (offre vue, essai demandé, essai lancé), et les personnes qui ont dit oui envoient au même moment un total et un détail. Je n'ai pas lu l'outil lui-même (un fichier PDF, écrit pour les fournisseurs d'outils de mesure). |

### Ce qu'on déclarera à Apple (« Confidentialité de l'app »)

| Type de données (nom chez Apple) | À déclarer ? | Usage | Liée à la personne ? |
|---|---|---|---|
| Interaction avec le produit | Oui | Analyse | Non |
| Autres données d'utilisation | Oui | Analyse | Non |
| Autres types de données (réponses au questionnaire : foyer, marque, objectif, comment tu nous as connus) | Oui | Analyse | Non |
| Localisation approximative (ville, par la mesure) | Non. Coupée dans l'app ; reste à la couper dans le projet PostHog et à vérifier sur un envoi réel. | | |
| Achats (historique d'achats) | Oui, dès que la clé RevenueCat est posée. Demandé par RevenueCat à toutes les apps qui l'utilisent. L'app l'interroge à chaque ouverture, avec un identifiant au hasard, que la personne ait accepté la mesure ou non. | Analyse et Fonctionnement de l'app (les deux, d'après RevenueCat) | Non : identifiant au hasard, pas de compte |
| Localisation approximative (pays) | Oui par prudence, dès que la clé RevenueCat est posée : son guide dit que le pays déduit de l'adresse IP peut compter comme localisation approximative. | Fonctionnement de l'app | Non |

- Suivi publicitaire (« tracking » chez Apple) : **non**. Aucune donnée n'est croisée avec celles d'une autre entreprise pour de la publicité, ni vendue.
- « Non liée à la personne » tient tant que l'app ne rattache jamais les envois à un compte. Le jour où il y a un compte, la réponse change.
- L'accord demandé dans l'app ne dispense pas de déclarer : Apple veut la liste de ce qui est collecté quand la personne dit oui.
- Les totaux anonymes entrent dans « Interaction avec le produit », déjà déclarée. Ils sont collectés chez tout le monde : cette ligne est vraie même pour quelqu'un qui a dit non. La liste des types ne change pas.
- Un doute reste sur l'identifiant par installation : le guide de PostHog ne demande pas de le déclarer comme identifiant, mais la définition d'Apple (« identifiant attribué à un utilisateur ») peut se lire dans l'autre sens. À trancher au moment de remplir le formulaire.

### L'abonnement (RevenueCat)

Écrit le 27/12/2026 d'après le code de l'app (commits `488a955` et `cde972e` ; `app/src/etat/abonnement.ts`, `app/src/etat/acces.ts` et `app/src/app/offre.tsx`) et d'après la documentation et le contrat de RevenueCat. Le code de RevenueCat lui-même n'a pas été lu : ce qu'il envoie vient de ses propres pages.

| Ce que le code de l'app fait | Détail |
|---|---|
| Éteint sans clé | Sans la clé RevenueCat chez Expo, RevenueCat n'est jamais contacté. C'est l'état actuel. |
| Démarre à chaque ouverture de l'app | Avec une clé, l'app interroge RevenueCat dès son lancement pour savoir si la personne est abonnée, puis à l'écran d'offre pour lire les prix d'Apple. Donc pour toute personne qui ouvre l'app, abonnée ou non. |
| Ne dépend pas de l'accord de mesure | La fenêtre « Nous aider à améliorer l'app ? » ne règle que la mesure. RevenueCat sert à vendre et à vérifier l'abonnement : il démarre aussi après un « Non merci ». |
| Aucun compte | L'app ne donne à RevenueCat ni nom, ni e-mail, ni identifiant choisi par nous. RevenueCat crée alors son propre identifiant au hasard, gardé sur le téléphone, différent de celui de la mesure. |
| Quatre actions | Savoir si la personne est abonnée, lire les prix, acheter une formule, restaurer un achat. Rien d'autre. |
| Ce qui est fermé sans abonnement | « Ma semaine » et « Courses ». Les recettes et la cuisson restent ouvertes. Rien n'est fermé pendant la période de test ni sans clé. |
| L'interrupteur de mesure reste accessible sans abonnement | Il est dans les Réglages. Le bouton des Réglages est aussi sur l'écran fermé de « Ce soir » et de « Courses ». |
| Une étape de mesure en plus | « essai lancé », avec la formule, après un achat réussi. Elle part chez PostHog seulement si la personne a dit oui à la mesure. |

| Ce que RevenueCat dit recevoir et faire | Source |
|---|---|
| L'historique d'achats : le reçu d'Apple, la dernière utilisation de l'app | Sa politique de confidentialité |
| Le type d'appareil et le système | Sa politique de confidentialité |
| Le pays : celui de l'achat, sinon celui de l'adresse IP. L'adresse IP n'est pas gardée. | Sa documentation |
| Données hébergées aux États-Unis. Aucune option d'hébergement en Europe trouvée. | Sa politique de confidentialité |
| RevenueCat agit pour notre compte (sous-traitant). Le transfert hors d'Europe repose sur les clauses contractuelles types de la Commission européenne. | Son contrat de traitement des données |
| Les données sont gardées jusqu'à la fin de notre contrat avec RevenueCat. On peut effacer une personne depuis le tableau de bord. | Son contrat et sa documentation |

Trois points à passer :

| Point | Détail |
|---|---|
| Les données d'abonnement partent aux États-Unis | La mesure reste en Europe, pas l'abonnement. La page le dit. Le contrat de traitement des données de RevenueCat est à accepter à la création du compte. |
| Effacer les données d'abonnement d'une personne | Il faut l'identifiant RevenueCat de son téléphone. Fait dans l'app (commit `325fbbc`) : « Identifiant d'abonnement », à copier, sous l'interrupteur, dans les Réglages. |
| Le texte de l'interrupteur dans l'app | Corrigé dans l'app. Éteint, il affiche maintenant « Seulement des totaux anonymes. » (commit `52dcc9d`). |
| L'essai gratuit | Depuis le commit `737a32a`, l'offre ne promet plus l'essai à quelqu'un qui l'a déjà eu : Apple ne le donne qu'une fois. L'app pose la question à RevenueCat à l'ouverture de l'offre ; dans le doute, elle affiche « M'abonner » et le prix. « Essai demandé » et « essai lancé » ne sont alors pas comptés. Vérifié par la session de l'app avec un faux magasin, pas en vrai. |
| Version de l'outil RevenueCat | L'app utilise maintenant la version 11 (la 12 ne s'installait plus, d'après `app/ETAT.md`). Ce que cette fiche dit de RevenueCat vient de ses pages, pas d'une version précise. |
| Pas vérifié | Un vrai achat ; ce que le code de RevenueCat envoie réellement ; s'il lit un identifiant de l'appareil sans qu'on le demande (rien trouvé dans ses pages). |

### Les Réglages (commits `6198892` à `7dfe878`)

Relu dans le code le 27/12/2026 (`app/src/app/reglages/index.tsx`, `app/src/composants/effacerTout.ts`, `app/src/etat/magasin.ts`, `app/src/etat/mesure.ts`). D'après `app/ETAT.md`, Robin a dit « Oui, construis la page Réglages ».

| Ce que le code fait | Détail |
|---|---|
| Un bouton rond ouvre les Réglages | En haut à droite de « Ce soir » et de « Courses », y compris sur leur écran fermé sans abonnement. |
| Quatre rubriques | Ma cuisine, Mon abonnement, Confidentialité, Mes données. |
| Confidentialité | L'interrupteur « Aider à améliorer l'app », les deux identifiants à copier, les liens « Confidentialité » et « Conditions d'utilisation ». Plus rien de tout ça dans l'onglet Courses. |
| Mon abonnement | Pour un abonné : « Gérer ou arrêter chez Apple », qui ouvre la page des abonnements d'Apple. Sinon : « Voir l'offre » et « Restaurer mon abonnement ». |
| Mes données | « Tout effacer et recommencer », après une confirmation : « Tes réponses, ta semaine et ta liste de courses seront effacées de ce téléphone. Tu repartiras du début. » Depuis le commit `b1a210f`, la confirmation affiche aussi les identifiants de mesure et d'abonnement quand ils existent, avec la phrase « Garde-les si tu veux nous demander d'effacer ce que nous avons déjà reçu. » et un bouton « Copier les identifiants ». |

Ce que « Tout effacer » fait exactement :

| Effacé du téléphone | Pas effacé |
|---|---|
| Les réponses au questionnaire, dont « ce que je ne mange pas » | L'abonnement : il tient au compte Apple |
| La semaine, la liste de courses et ses cases cochées, les plats cuisinés, le nombre de personnes | Ce que PostHog a déjà reçu : le parcours détaillé d'une personne qui avait dit oui, et les totaux |
| Le choix oui ou non sur la mesure : le parcours détaillé s'arrête, et la question sera reposée | Ce que RevenueCat a déjà reçu, et son identifiant sur le téléphone |
| L'identifiant de mesure : celui affiché dans les Réglages, et celui que l'outil PostHog garde de son côté sur le téléphone (commit `7dfe878`). Un nouveau oui repart avec un nouvel identifiant. Pas vérifié sur un téléphone. | L'identifiant d'abonnement : il reste le même sur le téléphone |

Les totaux anonymes continuent après « Tout effacer ».

Le point signalé le 27/12/2026 est corrigé dans l'app : avant d'effacer, la confirmation montre les identifiants et permet de les copier. Sans eux, la personne ne pourrait plus nous dire quelles données effacer chez PostHog.

Captures prévues : aucune des cinq ne montrait l'interrupteur. La capture 1 (« Ce soir ») et la capture 3 (liste de courses) montreront maintenant le bouton rond des Réglages, en haut à droite. Rien à changer dans les légendes.

### Texte de la page de confidentialité (brouillon)

Écrit pour l'app au commit `737a32a`, clés PostHog et RevenueCat posées et période de test terminée. Les passages entre crochets manquent encore. À ne pas mettre en ligne en l'état.

> **Confidentialité de Healthy Fry**
>
> Dernière mise à jour : [date de mise en ligne]
>
> Healthy Fry est une app éditée par Harmonie Group. Pour toute question sur tes données : [adresse de contact à donner par Robin].
>
> **En bref**
> Pas de compte, pas de nom, pas d'adresse e-mail. Pas de publicité, et nous ne vendons aucune donnée. Pour tout le monde, nous comptons six totaux anonymes, par exemple combien de fois l'app est ouverte. Si tu es d'accord, nous voyons en plus ton parcours dans l'app, sans ton nom, pour l'améliorer. Enfin, l'app vérifie si tu es abonné.
>
> **Ce qui reste sur ton téléphone**
> Tes réponses au questionnaire, ta semaine de dîners et ta liste de courses sont gardées sur ton téléphone. Elles servent à composer ta semaine. Ce que tu ne manges pas reste sur ton téléphone : nous ne le recevons jamais. Tu peux tout effacer depuis les Réglages de l'app (voir « Effacer ce que ton téléphone garde »). Si tu supprimes l'app, tout est effacé aussi.
>
> **Ce que nous comptons chez tout le monde**
> Six totaux, que tu aies dit oui ou non, et dès la première ouverture : l'app a été ouverte, le questionnaire a été commencé, la semaine a été vue, l'offre a été vue, un essai a été demandé, un essai a été lancé. Chaque total dit seulement « cette étape a eu lieu une fois de plus ». Il ne contient ni identifiant, ni réponse, ni information sur ton téléphone, et l'app ne lit ni n'écrit rien sur ton téléphone pour l'envoyer. Rien ne relie un total à toi, ni deux totaux entre eux. Ton adresse IP sert à acheminer l'envoi, comme pour toute connexion : elle n'est pas gardée. Ces totaux servent uniquement à savoir combien de personnes utilisent l'app et où elles s'arrêtent. L'interrupteur des Réglages ne les arrête pas.
>
> **Ce que nous mesurons en plus, si tu as dit oui**
> La première fois que tu touches « Préparer ma semaine », une petite fenêtre s'ouvre : « Nous aider à améliorer l'app ? Oui : nous voyons ton parcours dans l'app, sans ton nom. Non : seulement des totaux anonymes. Tu peux changer d'avis dans les Réglages. » Tu réponds « Oui » ou « Non merci ». L'app marche de la même façon dans les deux cas, et la question n'est posée qu'une fois. La fenêtre est courte : le détail est ici.
>
> Si tu dis oui, l'app nous envoie :
> • les étapes de ton parcours : ouverture de l'app, questionnaire, semaine affichée, offre vue ou fermée, essai demandé ou lancé, plat changé, recette ouverte, cuisson lancée ou terminée, liste partagée ;
> • quatre réponses au questionnaire : la taille de ton foyer, la marque de ton airfryer, ton objectif et comment tu nous as connus ;
> • un identifiant créé au hasard la première fois que tu dis oui. Il ne contient ni ton nom ni ton adresse. Il sert à savoir que plusieurs étapes viennent du même téléphone. Il change si tu réinstalles l'app ou si tu touches « Tout effacer » ;
> • le modèle de ton téléphone, la version d'iOS et celle de l'app, ta langue, ton fuseau horaire et la taille de ton écran.
>
> Pour la mesure, nous n'enregistrons ni ta position ni ta ville.
>
> **À quoi ça sert**
> À comprendre où l'app est claire et où elle ne l'est pas, quelles recettes sont cuisinées, et si l'offre est comprise. À rien d'autre : pas de publicité, pas de profil vendu ou partagé.
>
> **Changer d'avis**
> Tu peux arrêter ou reprendre le suivi de ton parcours à tout moment, avec ou sans abonnement : ouvre les Réglages de l'app (le bouton rond en haut à droite de « Ce soir » ou de « Courses »), va à « Confidentialité », et touche l'interrupteur « Aider à améliorer l'app ». Dès que tu l'éteins, seuls les totaux anonymes continuent.
>
> **Effacer ce que ton téléphone garde**
> Dans les Réglages de l'app, sous « Mes données », le bouton « Tout effacer et recommencer » efface de ton téléphone tes réponses, ta semaine, ta liste de courses, ton choix sur la mesure et ton identifiant de mesure. L'app repart du début et te reposera la question ; si tu redis oui, un nouvel identifiant est créé. Ce bouton n'efface pas ce que nous avons déjà reçu : si tu avais dit oui, ton parcours reste chez PostHog, et tes données d'abonnement restent chez RevenueCat. Pour les faire effacer, il nous faut tes identifiants : avant d'effacer, l'app te les montre et te propose de les copier. Écris-nous ensuite : voir « Tes droits ». Ce bouton n'arrête pas ton abonnement.
>
> **Qui reçoit ces données**
> Les totaux et les mesures vont chez PostHog, notre outil de mesure, qui les héberge pour nous sur des serveurs situés dans l'Union européenne (Francfort, en Allemagne). PostHog les traite pour notre compte et ne les utilise pas pour de la publicité. Les données d'abonnement vont chez RevenueCat : voir « L'abonnement » plus bas.
>
> **Combien de temps**
> [Durée à fixer et à régler dans PostHog. Repère de la CNIL pour une mesure d'audience : 25 mois au plus.]
>
> **L'abonnement**
> Healthy Fry+ ouvre ta semaine de dîners et ta liste de courses. Les recettes et la cuisson restent gratuites. Le paiement passe par ton compte Apple : nous ne voyons ni ta carte ni tes coordonnées bancaires. Ton abonnement se gère et s'annule chez Apple. Depuis l'app : Réglages, « Mon abonnement », puis « Gérer ou arrêter chez Apple ». Ou depuis ton iPhone : l'app Réglages, ton nom, puis Abonnements.
>
> Pour savoir si tu es abonné et pour afficher les prix, l'app utilise RevenueCat. Elle l'interroge à chaque ouverture, que tu sois abonné ou non, et quel que soit ton choix sur la mesure : sans lui, l'app ne peut pas savoir ce qu'elle doit t'ouvrir. RevenueCat reçoit :
> • un identifiant créé au hasard pour ton installation, différent de celui de la mesure. Il ne contient ni ton nom ni ton adresse ;
> • le type de ton téléphone et sa version d'iOS ;
> • ton pays : celui de ton achat, ou sinon celui de ton adresse IP, qui n'est pas gardée ;
> • si tu t'abonnes ou si tu restaures un achat : le reçu d'Apple, c'est-à-dire la formule, les dates et le renouvellement.
>
> RevenueCat est une entreprise américaine. Ces données sont hébergées aux États-Unis, dans le cadre des clauses contractuelles types de la Commission européenne. RevenueCat les traite pour notre compte et ne s'en sert pas pour de la publicité. Elles sont gardées [durée à fixer ; au plus tard jusqu'à la fin de notre contrat avec RevenueCat].
>
> Pour effacer tes données d'abonnement, écris-nous à [adresse de contact] en nous donnant ton « Identifiant d'abonnement » : il est affiché dans les Réglages de l'app, rubrique « Confidentialité », et tu peux le copier d'un geste. Effacer ces données n'arrête pas ton abonnement : lui se résilie dans les réglages de ton iPhone.
>
> **Tes droits**
> Tu peux demander à voir, corriger ou effacer les données qui te concernent en écrivant à [adresse de contact]. Comme il n'y a pas de compte, nous ne savons pas quelles mesures viennent de ton téléphone. Pour que nous les retrouvions, donne-nous ton « Identifiant de mesure » : il est affiché dans les Réglages de l'app, rubrique « Confidentialité », et tu peux le copier d'un geste. Il n'apparaît que si tu as dit oui au moins une fois. Si tu touches « Tout effacer », l'app te le montre une dernière fois avant de l'effacer. S'il n'y est pas et que tu n'as jamais dit oui, c'est que nous n'avons reçu de ton téléphone que des totaux anonymes : rien ne les relie à toi, nous ne pouvons donc ni les retrouver ni les effacer un par un. Si tu estimes que tes droits ne sont pas respectés, tu peux saisir la CNIL (cnil.fr).
>
> **Enfants**
> Healthy Fry ne s'adresse pas aux enfants. [Âge à fixer avec la classification choisie chez Apple.]
>
> **Changements**
> Si cette page change, la date en haut change aussi.

La session de l'app a recopié ce texte dans `app/pages/confidentialite.html` (commit `737a32a`). Comparé le 27/12/2026 : même texte, avec sept passages à compléter. Un seul écart, corrigé ici après coup : la phrase sur l'identifiant de mesure, qui disait « créé quand tu installes l'app » alors qu'il est créé au premier oui et change aussi après « Tout effacer ». À reporter dans le fichier de l'app.

Ce que le texte ne dit pas encore, faute de vérification : ce que le service de mise à jour de l'app (Expo) reçoit quand l'app cherche une nouvelle version.

Sources : code de l'app et de l'outil de mesure ; page d'Apple « App privacy details » et règle 5.1.1 de ses « App Review Guidelines » ; page de PostHog « Capture API » ; pages de PostHog « Store privacy details », « Data collection » et « GDPR compliance » ; pages de la CNIL sur les applications mobiles et sur la mesure d'audience (lues le 27/12/2026).

## Notes de rédaction

- Lecteur visé : quelqu'un qui a déjà un airfryer et qui cherche quoi en faire le soir (il connaît le problème, pas encore l'app).
- Ton : tutoiement, phrases courtes, comme dans l'app.
- Mots-clés : pas de nom de marque d'airfryer ni de réseau social, Apple les refuse dans ce champ. Les mots du nom et du sous-titre ne sont pas répétés, ils comptent déjà : « air » et « fryer » sont sortis des mots-clés depuis qu'ils sont dans le nom. Pas d'accent (« diner », « idee ») : une lettre accentuée peut compter double dans la limite. « soir », « idee » et « planning » sont choisis au jugé, sans chiffre de recherche.
- Aucun chiffre d'audience ni nombre de recettes dans les textes : à ajouter quand ils seront exacts le jour de la sortie.
- Compteurs mesurés par script, pas estimés.
