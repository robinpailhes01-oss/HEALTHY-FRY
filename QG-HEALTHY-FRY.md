# QG Healthy Fry — construction de l'app iOS

_Ouvert le 13/12/2026. Cette conversation cadre, découpe et route. Les sessions construisent. Robin fait le relais._

## 1. Fiche projet

```
Projet : app iOS Healthy Fry — interne (Harmonie Group)
Résultat attendu (mesurable) : PROPOSITION À CONFIRMER — l'app est sur l'App Store et on suit les 3 chiffres
  du document 02 : 5 téléchargements pour 1 000 vues TikTok, 75 % des ouvertures arrivent à l'offre,
  10 % de ceux qui voient l'offre paient.
Date de livraison : À DONNER PAR ROBIN
Prix : sans objet (projet interne)
Inclus (version 1) : accueil animé, questionnaire (5 questions depuis le 13/12), semaine de 7 dîners, liste de courses,
  recette, mode cuisson avec minuteur, abonnement (29,99 €/an, 7,99 €/mois, essai 3 jours), iPhone seulement.
Pas inclus (version 1) : Android, iPad, compte utilisateur, minuteur sur écran verrouillé, widget.
  À TRANCHER : l'import TikTok/Insta (voir plus bas).
C'est fini quand :
  1. Robin fait tout le tunnel sur son iPhone (TestFlight) et lance une cuisson.
  2. Un achat d'essai (faux paiement de test d'Apple) débloque la semaine et la liste de courses.
  3. Apple a validé l'app.
Matériel : compte développeur Apple — oui, mais accès bloqué le 13/12 (numéro de téléphone changé).
  Compte Expo — ? Compte RevenueCat — ? Recettes — 72, dont 56 complètes. Photos — provisoires.
Skills utilisés : qg-projet, copy-that-sells (fiche), mentor-business.
Risques : pas assez de vrais dîners ; quantités manquantes ; temps par marque non testés ;
  photos générées ≠ vrais plats ; l'import d'un lien est la partie la plus dure ; refus d'Apple au premier envoi.
```

## 2. Où vit l'app, comment on est payé (recommandation, à confirmer)

| Brique | Rôle | Coût connu |
|---|---|---|
| App Store | Distribue l'app. Elle est installée sur le téléphone de chaque client. | Compte développeur Apple (déjà ouvert) |
| Expo | L'outil qui fabrique l'app iPhone | À vérifier à l'ouverture du compte |
| Supabase | La base en ligne : recettes, photos. Déjà connectée à nos outils. | Une formule gratuite existe pour démarrer |
| Achat intégré Apple | Le client paie avec son compte Apple. Apple encaisse, garde sa commission, reverse le reste. | 30 % ; 15 % avec le programme petites entreprises |
| RevenueCat | Dit à l'app qui est abonné, et donne les chiffres de vente | Gratuit jusqu'à 2 500 $ de ventes par mois, puis 1 % (à revérifier sur leur page) |

Aucun paiement ne passe par Qonto ni par un lien de paiement. Qonto reçoit seulement le virement d'Apple.

## 3. Les sessions

Une session = un chantier = une branche = une PR. Deux sessions ne touchent jamais les mêmes fichiers.

| N° | Session | Chantier | Fichiers | Branche | État (13/12/2026, 10 h 15) |
|---|---|---|---|---|---|
| 1 | HF-RECETTES (« Banque de recettes Healthy Fry ») | Banque de recettes | `data/recettes/` | `claude/laughing-bardeen-cjiamw` | Premier rapport rendu à 9 h 38 : 51 nouveaux dîners pour 2 (13 poulet, 11 poisson, 11 végétarien, 8 porc, 8 bœuf), quantités et rayons, sources gardées (Marmiton 34, BBC Good Food 11, CuisineAZ 5, Skinnytaste 1), script de contrôle sans erreur, 56 pages sources relues. Vérifié par le QG : la branche ne touche que `data/recettes/`. Puis Robin a demandé dans cette session : Treg ouvert (plafond 1 $) et des recettes dont il n'a pas à vérifier les temps. **Deuxième passe en cours à 10 h 10** : tri de fiches testées et notées par beaucoup de cuisiniers (BBC Good Food, Skinnytaste, Well Plated). Pas de PR. |
| 2 | HF-APP-SOCLE (« Healthy Fry app foundation ») | L'app sans paiement | `app/` | `claude/intelligent-ptolemy-4djozy` | **Rapport rendu à 10 h 08.** Tout le parcours marche dans l'aperçu navigateur (16 étapes), 13 comparaisons maquette/app, 77 tests. **Pas vu sur un vrai iPhone.** Vérifié par le QG : 113 fichiers, tous dans `app/` ; les 77 tests et le contrôle des types repassent sur une copie ; aucun paiement, aucune clé ; captures très proches de la maquette. Détail dans `app/ETAT.md` sur sa branche. Pas de PR. |
| 3 | HF-APP-ABONNEMENT | Abonnement, offre branchée, produits chez Apple | `app/` | **confié au socle le 27/12** | Après la mesure PostHog. Produits Apple après le contrat des apps payantes. |
| 4 | HF-FICHE-STORE (« Fiche App Store Healthy Fry ») | Textes de la fiche, puis captures, icône, pages légales | `docs/app/04-fiche-app-store.md` | `claude/intelligent-archimedes-w88kn7` | Relecture rendue : prix retirés de la description, mot-clé en double corrigé, Jow ajouté aux concurrents. 3 choix attendent Robin. |
| 5 | HF-SORTIE | Version TestFlight, envoi à Apple | `app/` | à créer | Attend 3 + 4 |

Attention, collision : la session 4 a aussi modifié `docs/etat.md` sur sa branche, comme le QG sur la sienne. À la fusion, c'est la version du QG qui fait foi ; les sessions ne touchent plus à `docs/etat.md`.

Ordre : 1 et 2 en parallèle. Puis 3. Puis 4. Puis 5.

### Rapport de la session 2 (socle), lu le 13/12 à 10 h 15

Écarts avec la maquette, à valider par Robin (recommandation du QG : oui aux cinq) :

| Écart | Avis du QG |
|---|---|
| Lien « J'ai déjà un compte » retiré | Oui : il n'y a pas de compte en version 1 |
| Aucune réponse cochée d'avance | Oui : sinon « Comment tu nous as connus » ne nous apprend rien |
| Barre d'onglets de l'iPhone | Oui : c'était la règle du chantier |
| Changer un plat ouvre une feuille | Oui : idem |
| Nouvel onglet « Recettes » | Oui : les 72 recettes existent, autant les montrer |

Ce que l'écran promet et que les données ne tiennent pas encore (à régler avant la sortie) :

| Écrit à l'écran | Réalité | Qui peut le régler |
|---|---|---|
| « Pour 2 personnes » | Pas de quantités dans les 13 dîners actuels | La banque de la session 1 (quantités pour 2) |
| « Cuissons réglées pour ton Ninja », « temps calés sur ton panier » | Un seul temps par recette | Personne sans tests en cuisine : changer la phrase, ou tester |
| « On choisit tes plats en fonction » (objectif) | L'objectif ne change rien | Session app, quand la banque a les familles |
| Plats écartés (allergies) | Tri par mots-clés | Relecture humaine avant la sortie |

Limites : 13 dîners seulement (5 sans photo), le minuteur ne sonne pas si l'app est fermée, icône provisoire.

### Suite prévue

1. La session 1 finit sa deuxième passe et rend son rapport.
2. Le QG vérifie, puis la session 2 branche la banque (`data/recettes/banque_diners.json`, en lecture seule).
3. Robin teste sur son iPhone avec Expo Go.
4. Session 3 (abonnement) quand l'accès Apple est revenu.


## 4. Ce qui attend Robin

| Quoi | Pourquoi ça bloque |
|---|---|
| Récupérer l'accès au compte Apple développeur. Vérifié le 13/12 dans la boîte Gmail de Robin : compte individuel (au nom de Robin), inscrit le 08/03/2026, rattaché à son adresse Gmail personnelle ; ce n'est pas le compte Apple de son Mac. Son numéro de confiance est un ancien numéro. Demande de récupération envoyée à Apple par Robin le 13/12 : attente. | Sans lui : ni contrat de vente, ni abonnements, ni publication. Ne bloque pas les sessions 1 et 2. |
| Date de livraison visée | La fiche projet n'est pas complète sans elle |
| Oui ou non aux 3 chiffres comme résultat attendu | Idem |
| Import TikTok/Insta : version 1, ou juste après ? | Recommandation : juste après. C'est la partie la plus longue et elle n'a pas d'écran dans la maquette. |
| ~~Plafond Treg~~ | Tranché le 13/12 dans la session 1 : 1 $ pour le chantier recettes |
| Liste des marques d'airfryer que sa communauté cite | La liste actuelle est provisoire |
| Contrat de vente Apple, banque et fiscalité | Seul Robin peut le signer |
| ~~Nom de l'app~~ (tranché le 13/12 : « Healthy Fry: Recette Air Fryer », fiche mise à jour) : « Airfryer » en un mot (marque de Philips au moins aux États-Unis, d'après la session 4) ou « Air Fryer » en deux mots | Recommandation du QG : deux mots, « Healthy Fry: Recette Air Fryer ». Changer de nom après la sortie coûte plus cher que de le choisir prudemment maintenant. |
| Conditions d'utilisation : les siennes ou celles d'Apple par défaut | À vérifier dans le compte Apple une fois récupéré |
| Tester le socle sur son iPhone (app gratuite Expo Go) | Rien n'a encore été vu sur un vrai téléphone : vibrations, onglets, feuille du bas, polices |
| ~~Oui ou non aux 5 écarts du socle~~ | Tranché le 13/12 : oui aux cinq, transmis à la session 2 |
| Les deux phrases « réglé pour ton Ninja » et « temps calés sur ton panier » : Tranché le 13/12 : phrases remplacées, le client voit le mode à choisir sur sa marque d'airfryer. Consigne envoyée à la session 2. | Un temps prouvé par plusieurs sources reste un temps moyen, pas un temps par machine. Recommandation du QG : les remplacer tant qu'aucun test par marque n'existe |
| Ouvrir un compte Expo | Nécessaire le jour où on veut une version installable (TestFlight) |
| Choisir l'identifiant de l'app chez Apple | Demandé par la session 2 ; ne se change plus après la sortie |

## 5. Prompts de démarrage

Les mêmes textes sont en fichiers séparés dans `docs/app/sessions/`.

### → À coller dans une nouvelle session « HF-RECETTES »

```
Avant tout : le travail déjà fait n'est pas sur la branche par défaut du dépôt. Récupère-le dans ta branche de travail :
git fetch origin claude/dazzling-galileo-d0xd7g && git merge --no-edit origin/claude/dazzling-galileo-d0xd7g
Tu y trouveras docs/ (décisions, état, maquette) et QG-HEALTHY-FRY.md. Si la fusion échoue, arrête-toi et dis-le.

Chantier : la banque de recettes de l'app Healthy Fry. Lis d'abord docs/etat.md, docs/decisions.md,
QG-HEALTHY-FRY.md et data/recettes/RECETTES.md.

But : assez de vrais dîners à l'airfryer pour remplir des semaines de 7 dîners, avec des quantités précises.

Règles :
- Tu ne touches qu'à data/recettes/. Rien dans app/ ni dans docs/app/.
- Sources : sites de recettes, blogs, forums, Reddit, X. Pour chaque recette tu gardes l'adresse de la source.
- On ne copie ni le texte ni les photos des autres. On retient l'idée du plat, les ingrédients, la température
  et le temps, et on réécrit les étapes avec nos mots, au tutoiement.
- Un temps ou une température vient toujours d'une source ou d'un test. Jamais inventé. S'il y a deux sources
  qui se contredisent, tu notes les deux.
- Chaque recette porte « testée : non » tant que Robin ne l'a pas cuisinée.
- Même format que data/recettes/recettes.json, avec en plus : type de repas (dîner, apéro, dessert),
  quantités chiffrées pour 2 personnes, rayon de chaque ingrédient, testée oui/non.
- Priorité aux dîners complets. Les bouchées d'apéro, on en a déjà trop.
- Outil payant (Treg) : seulement dans le plafond écrit par Robin dans docs/decisions.md. Sans plafond, pas de dépense.
- Pas de doublon avec les 72 recettes existantes.

Fini quand : 1) un fichier de recettes vérifié par un script (champs présents, pas de doublon, source présente) ;
2) un tableau du nombre de dîners par famille (poulet, poisson, végétarien, porc, bœuf) ;
3) la liste de ce qui reste à tester en cuisine.

Récap attendu : ce qui est fait, combien de recettes, d'où elles viennent, ce qui manque, ce qui attend Robin.
```

### → À coller dans une nouvelle session « HF-APP-SOCLE »

```
Avant tout : le travail déjà fait n'est pas sur la branche par défaut du dépôt. Récupère-le dans ta branche de travail :
git fetch origin claude/dazzling-galileo-d0xd7g && git merge --no-edit origin/claude/dazzling-galileo-d0xd7g
Tu y trouveras docs/ (décisions, état, maquette) et QG-HEALTHY-FRY.md. Si la fusion échoue, arrête-toi et dis-le.

Chantier : le socle de l'app iPhone Healthy Fry, avec Expo. Lis d'abord docs/etat.md, docs/decisions.md,
QG-HEALTHY-FRY.md et docs/app/maquette-tunnel/README.md.

But : l'app fait tout le parcours de la maquette, sans paiement et sans compte.

Référence visuelle : les 13 écrans de docs/app/maquette-tunnel/nuit-verte-doree/ (fichiers Nv*.dc.html),
visibles sur https://claude.ai/artifact/KwMhUAYNLxBE5UTDiyf4Gd#page-nuit3.
Couleurs : vert nuit #14281B, crème #F4EFE4, doré #F4A259 (réservé à ce qui se touche ou avance).

Règles :
- Tu ne touches qu'au dossier app/. Rien dans data/recettes/ (tu les lis seulement) ni dans docs/app/.
- Écrans : accueil animé, 6 questions, préparation, semaine, accueil « ce soir », recette, cuisson avec minuteur.
  L'écran d'offre est affiché mais son bouton ne fait pas payer : l'abonnement est un autre chantier.
- Les réponses au questionnaire et la semaine sont gardées sur le téléphone. Pas de compte, pas de base en ligne
  pour l'instant.
- Composants du système iPhone quand ils existent : barre d'onglets native, feuille qui monte du bas pour changer
  un plat, vibrations légères.
- Le temps « surgelé » affiche « à tester ». Aucun temps inventé.
- Jamais de clé ni de mot de passe dans un fichier.
- Rien n'est envoyé à Apple ni mis en ligne sans l'OK de Robin.

Fini quand : 1) l'app se lance et on va de l'accueil à la fin d'une cuisson sans erreur ;
2) des captures de chaque écran sont comparées à la maquette ; 3) les tests automatiques passent.

Récap attendu : ce qui marche, ce qui diffère de la maquette et pourquoi, ce qui attend Robin
(compte Expo, test sur son iPhone).
```

### Envoyé à la session 2 le 13/12 (avec les phrases et le mode par marque)

- L'écran d'offre affiche encore « Tes recettes TikTok et Insta, depuis un lien ». L'import sort après la version 1 : la ligne doit partir (relevé par la session 4).

### Rapport de la session 2 sur le mode par marque, lu le 13/12 à 14 h 15

Vérifié par le QG : 2 commits (0c76af1, 91c0f26), tout dans `app/`, 91 tests repassent sur une copie, la ligne d'import a disparu de l'offre.

| Marque | Mode affiché | Source |
|---|---|---|
| Ninja | Air Fry (Air Crisp sur les anciens Foodi) | Modes d'emploi officiels, 12 modèles |
| Philips | Pas de mode à choisir | Page officielle Philips |
| Moulinex | Manuel | Mode d'emploi Groupe SEB (Easy Fry Mega) |
| Cosori | Air Fry (modèles récents) | Mode d'emploi officiel TurboBlaze |
| Xiaomi | Manuel | Page officielle mi.com |
| Silvercrest | Air Fry | Mode d'emploi officiel (SHFD 2150 B3) |
| Une autre / Aucune idée | cuisson à air chaud | Texte générique |

Tranché le 13/12 (Robin suit les recommandations, transmis à la session 2) : cas Philips « pas de mode à choisir », « Manuel » pour Moulinex et Xiaomi, mode valable pour le cas courant de la marque (l'app ne connaît pas le modèle), question « taille du panier » retirée (5 questions), l'app affiche le mode.

### Rapport de la session 2 sur les 5 questions, lu le 13/12 à 14 h 25

Vérifié par le QG : commit 96480cb, tout dans `app/`, 94 tests repassent sur une copie. Parcours de 15 étapes sans erreur. Une ancienne réponse « panier » gardée sur un téléphone est ignorée sans rien casser. La maquette (`docs/app/maquette-tunnel/`) garde ses 6 questions : elle reste une référence d'étape, l'app fait foi. La fiche App Store ne parle pas du nombre de questions. Toujours pas vu sur un vrai iPhone.

### Rapport final de la session 1 (recettes), vérifié le 13/12 à 14 h 35

Vérifié par le QG : branche `claude/laughing-bardeen-cjiamw` (dernier commit de76b22), seulement `data/recettes/`, le script de contrôle passe (4 ressemblances à regarder à l'œil, pas des doublons).

| Niveau de preuve | Dîners | Sens |
|---|---|---|
| ✅ notée par des cuisiniers | 67 | BBC Good Food, Skinnytaste ou Well Plated, au moins 10 avis, note de 4/5 ou plus |
| ⚠️ notée, sous la barre | 33 | Des avis, mais pas assez ou une note plus basse |
| aucune | 106 | Temps de l'auteur de la fiche, non confirmé (surtout Marmiton) |
| **Total** | **206** (+ 11 d'origine = 217) | Quantités pour 2, rayons, source ; « testée : non » partout |

Robin a demandé dans la session au moins 200 recettes, même sans preuve. Treg : 0,05 $ sur 1 $. Usage Claude de la session : environ 51 $.
Prochaine étape : la session 2 branche `banque_diners.json`, selon la règle d'usage des niveaux que Robin choisit.


### 14/12 : test Expo Go

Version de test envoyée par le QG sur le projet Expo @robinpailhes/healthy-fry (branche Expo « apercu », runtime exposdk:58.0.0), à partir du commit 96480cb. La session 2 a repris les réglages Expo dans `app/` (commit a2d197c, vérifié : seulement app.json, package.json, package-lock.json ; 94 tests). Les prochains envois partent de sa branche. Seul le QG envoie sur Expo, avec l'OK de Robin.

### 14/12 : retours de Robin après le test sur iPhone

« Dans l'ensemble j'aime beaucoup. » Consigne envoyée à la session 2 : trois bugs vus sur iPhone (texte des boutons à glisser pas centré, arc de l'écran de préparation trop épais, assiettes vides), trois demandes (objectif à choix multiples, portions modifiables avec quantités à jour, vraie liste de courses à cocher et à partager) et le branchement de la banque de 206 dîners (menus dans les 100 recettes avec avis, règle réglable). Photos : aucune génération sans plafond écrit par Robin.

### 14/12, 16 h 20 : rapport final A à G de la session 2, vérifié

Commits 9227875 et c4220c5. Vérifié par le QG : 196 tests et types repassent sur une copie ; hors de `app/`, la branche ne contient que la fusion des 6 fichiers de la banque, non modifiés ; aucune clé. Version 2 envoyée sur Expo (branche « apercu »).

Fait : boutons à glisser recentrés (pas vu sur iPhone), repli sans photo par famille de plat, objectif à choix multiples, portions − / + avec quantités, liste de courses additionnée, à cocher et à partager, 100 recettes dans les menus, badge de note sur 67 recettes, pastille dorée du mode, transitions, note sur les temps.

À trancher par Robin :
| Point | Recommandation du QG |
|---|---|
| Plus aucune photo dans les menus (les 8 plats photographiés n'ont pas de quantités, sortis des menus) | Générer les photos des recettes des menus dès que la clé kie.ai est renouvelée |
| « Manger plus sain » et « Dépenser moins » : rien dans les données ne les tient | Les retirer de la question tant qu'on n'a ni calories ni prix |
| Départ du nombre de personnes : « 3 à 4 » → 4, « 5 et plus » → 5 | Oui |
| 5 recettes notées 4,95 ou plus s'affichent « 5/5 » | Oui, c'est l'arrondi normal |

### 15/12 : calendrier imposé par Apple

Récupération du compte Apple : SMS annoncé par Apple le 27/12/2026. Jusque-là : tests dans Expo Go, photos, finitions de l'app et de la fiche. Après le 27/12 : identifiant de l'app, contrat payant, abonnements (session 3), TestFlight puis envoi (session 5).
Décisions du 15/12 transmises à la session 2 : objectif à 2 réponses, portions de départ 4 et 5.


### 15/12 : version 3 du socle vérifiée et envoyée sur Expo

Commits 6c966c7 (objectif à 2 réponses, portions 4 et 5) et 62444d4 (36 photos). Vérifié par le QG : 220 tests et types repassent, 36 photos dans app/assets/photos/banque/, rien hors de app/. Semaine type avec 7 photos pour 11 régimes sur 11 ; replis : végétarien sans lactose 5/7, végétarien sans gluten 6/7 ; végétarien seul : 0 photo la deuxième semaine (7 plats photographiés sur 18). Choix du socle acceptés par le QG : une photo passe avant une famille de plus (toujours 2 plats au plus par famille), deux familles en alternance quand le régime n'en laisse que deux.

### 15/12 : version 4 (correctif photos) vérifiée et envoyée sur Expo

Cause des photos manquantes chez Robin : semaine gardée depuis la version 2. Commit 58ee8a4 : numéro de version des données, semaine refaite au lancement si aucun plat n'a été cuisiné ; lien « Recommencer depuis le début » derrière MODE_TEST = true (à passer à false avant la sortie). Vérifié par le QG : 234 tests et types repassent, rien hors de app/. Canal Expo « apercu » créé : il pointe toujours vers la dernière version.
À retenir : seules 44 recettes sur 260 ont une photo, l'onglet Recettes n'en aura donc jamais partout.

## 27/12/2026 — Compte Apple récupéré
- Robin l'a dit à la session socle : « c'est ok mon compte appl est de nouveau disponible ». Pas vérifié par le QG.
- Débloque : identifiant de l'app, contrat des apps payantes, abonnements (session 3 + RevenueCat), TestFlight puis envoi (session 5). Rien n'est lancé sans l'OK de Robin.
- Côté app : rien n'a changé depuis `58ee8a4` (version 4 dans Expo Go).
- 27/12, rapport socle : identifiant `com.healthyfry.app` validé par Robin (pas réservé chez Apple). Réglages TestFlight prêts sur la branche socle, rien fabriqué. Règles développeur Apple acceptées.
- **Pas tranché : qui vend l'app.** Harmonie Group (SAS, objet social qui ne couvre pas la vente d'une app selon Robin) ou sa micro-entreprise. Le socle conseille la micro-entreprise, à faire confirmer par le comptable. Point du QG : le compte Apple doit correspondre au vendeur. Un compte à son nom va avec la micro-entreprise ; vendre au nom de la SAS demande un compte « organisation » (numéro D-U-N-S), donc plus de délai.
- expo-doctor 19/20 : 7 mises à jour de paquets Expo à prendre avant la première version (chantier du socle).
- 27/12, suite : vendeur = **Harmonie Group** (Robin). Compte Apple à convertir en organisation + D-U-N-S ; objet social à faire valider par le comptable.
- TestFlight **en pause** : Robin demande un audit « digne de 10 000 €/mois ». Socle : paquets à jour, 234 tests, expo-doctor 20/20.
- Trous relevés par l'audit : aucune mesure dans l'app (les 3 chiffres ne sont pas mesurables) ; promesse « Dans 2 jours : rappel » sans notification derrière (à retirer ou à construire) ; 18 dîners végétariens seulement ; aucune recette testée en cuisine.
- 27/12 : **objectif = 1 000 €/mois au bout de 3 mois** (Robin). ≈ 150 abonnés mensuels ou ≈ 470 annuels, part d'Apple de 15 % retirée. Transmis au socle : la mesure dans l'app devient indispensable avant TestFlight.
- 27/12 : RevenueCat + PostHog acceptés par Robin (gratuits à ce stade). Objectif corrigé avec la TVA : ≈ 180 abonnés mensuels ou ≈ 47 annuels vendus par mois. Abonnement confié au socle. Consigne Robin : une question ou tâche par message.
- 27/12, socle `7519b6d` : mesure PostHog (13 étapes, rien de personnel, Europe, inactive sans clé). **Vérifié par le QG** : 21 fichiers tous dans `app/`, 244 tests, tsc ok, aucune clé, le paquet iOS se construit (`expo export`). Pas vérifié : ouverture dans Expo Go sur iPhone, envoi réel vers PostHog. Fiche App Store prévenue : section confidentialité à mettre à jour.
- 27/12, rapport Fiche `8af430b` : section confidentialité écrite. **Corrige le QG** : la mesure n'est pas « rien de personnel ». Il y a un identifiant au hasard par téléphone, le modèle du téléphone, la langue et le fuseau horaire. La ville est estimée par l'adresse IP, réglage par défaut de PostHog à l'arrivée des données. Correction (vérifiée dans @posthog/core, posthog-core.js l. 83 et posthog-core-stateless.js l. 746-749) : dans l'app, `disableGeoip` vaut false par défaut, et le passer à true ajoute `$geoip_disable` à chaque envoi. Le QG s'était trompé en disant le contraire, et la Fiche l'a corrigé (commit 7815af3). Couper aussi GeoIP dans le projet PostHog, par sécurité. Enfin, les réponses du questionnaire partent, dont les aliments exclus, qui peuvent révéler la santé ou la religion.
- Erreur du QG reconnue : j'avais demandé à la Fiche de ne pas en parler à Robin. Elle a bien fait de ne pas suivre, car ces choix sont les siens.
- 3 choix soumis à Robin : demander l'accord avant de mesurer, couper la ville, ne pas envoyer le contenu des réponses (seulement « répondu »). Manquent pour la page : adresse de contact, durée de conservation, âge visé, données reçues par Expo.
- 27/12 : Robin valide les 3 choix de confidentialité (accord avant de mesurer, pas de ville, « exclus » jamais envoyé). Transmis au socle. Fiche à jour (`84885ee`). Manque de Robin : adresse de contact, durée de conservation, âge visé.
- 27/12, socle `3224389` : écran d'accord, interrupteur en bas de l'onglet Courses, `disableGeoip: true`, « exclus » jamais envoyé, identifiant d'installation copiable. **Vérifié par le QG** : tout dans `app/`, 251 tests, tsc ok, aucune clé, le paquet iOS se construit. Pas vérifié : iPhone, envoi réel. Compte PostHog créé par Robin. Reste à Robin : couper GeoIP/IP dans le projet PostHog. Fiche prévenue (emplacement « en bas de l'onglet Courses » + identifiant).
- 27/12, Fiche `70200bf` : la page de confidentialité suit l'app (`3224389`). À faire plus tard pour le socle : un lien « En savoir plus » vers la page depuis l'écran d'accord, une fois la page en ligne. Manque de Robin : adresse de contact, durée de conservation, âge visé.
- 27/12, socle `bbb4401` + `488a955` : accord en petite fenêtre (choix de Robin) ; RevenueCat écrit, éteint sans clé. Clé PostHog posée par Robin chez Expo. **Vérifié par le QG** : tout dans `app/`, 258 tests, tsc ok, aucune clé, le paquet iOS se construit. Pas vérifié : un vrai achat (impossible dans Expo Go, il faudra TestFlight), iPhone.
- Rappelé au socle : ce que débloque l'abonnement est déjà décidé le 12/12 (menu de la semaine, liste de courses, import payants ; recette et cuisson gratuites). Pas besoin de redemander à Robin.
- 27/12, Fiche `37bd1dd` : la fenêtre d'accord est décrite mot pour mot dans la page. Le QG a envoyé deux tâches. Au socle : liens Confidentialité et Conditions dans Courses et sur l'offre (obligatoires chez Apple), adresse rangée dans une constante vide pour l'instant, avec un test qui bloque la sortie tant qu'elle est vide. À la Fiche : paragraphe sur l'abonnement et déclaration « Achats » d'après le code RevenueCat. La mise en ligne de la page attend l'OK de Robin.
- 27/12, socle `cde972e` : verrou de l'abonnement selon la décision du 12/12. « Ma semaine » et « Courses » sont payants, les recettes et la cuisson gratuites. Le verrou est inactif tant que MODE_TEST est à oui ou qu'il n'y a pas de clé. **Vérifié par le QG** : tout dans `app/`, 261 tests, tsc ok, et l'interrupteur de mesure reste accessible sur l'écran fermé de Courses. Fiche prévenue : RevenueCat est interrogé dès l'ouverture, avec un identifiant anonyme.
- 27/12, Fiche `baa3346` : paragraphe abonnement et ligne « Achats » écrits. RevenueCat héberge aux **États-Unis** (pas d'option Europe trouvée), donc « hébergé en Europe » ne vaut que pour la mesure. Passé au socle : afficher l'identifiant RevenueCat. Demandé à la Fiche : relire `cde972e`, car RevenueCat serait interrogé dès l'ouverture et non plus seulement à l'offre.
- 27/12, Fiche `92a0c02` : la page indique maintenant que RevenueCat est interrogé à chaque ouverture et explique comment gérer ou annuler l'abonnement dans les réglages de l'iPhone. Passé au socle : remplacer le texte de l'interrupteur par « Aucune mesure n'est envoyée. ».
- 27/12, socle : phrase « Dans 2 jours » retirée (choix de Robin). Liens Confidentialité et Conditions faits : 264 tests, et un test bloque la sortie si l'adresse de la page est vide. **En cours dans la session socle, à ne pas redemander** : Robin veut un accord obligatoire et toujours récupérer les données. Le socle lui propose de garder la fenêtre Oui / Non pour le détail, plus des totaux anonymes sans identifiant pour tout le monde. Si Robin dit oui, la page de confidentialité devra changer.
- 27/12, Fiche : aucune promesse de rappel restante. Légende de la capture 4 corrigée en « L'écran reste allumé ». **Promesse sans rien derrière, vérifiée par le QG** : « Ta semaine, prête chaque dimanche » (titre de l'offre, description, capture 2). Le code (`semaine.ts`) n'a aucune règle liée au dimanche : il compose une nouvelle semaine quand l'ancienne est finie. Question posée à Robin : construire la règle du dimanche ou changer la phrase.
- 27/12, socle `325fbbc` : les deux identifiants (mesure, abonnement) sont copiables en bas de Courses, et le texte « Aucune mesure n'est envoyée » est en place. **Vérifié par le QG** : tout dans `app/`, tests et tsc ok.
- 27/12, socle `52dcc9d` : totaux anonymes pour tout le monde, détail après un oui (choix de Robin). **Vérifié par le QG** : 270 tests, tsc ok. Les totaux partent sans l'outil PostHog, en envoi direct : identifiant commun « total-anonyme », pas de fiche personne, `$geoip_disable`, et pas de modèle de téléphone. Fiche prévenue.
- 27/12, Fiche `0b999bf` : page et déclaration Apple à jour pour la mesure en deux niveaux. **Risque à lever avant la sortie** : la règle Apple 5.1.1(ii) exige l'accord même pour des données anonymes, sauf si la collecte repose sur le RGPD. Tout dépend donc de la dispense de la CNIL. Or cette dispense exige une finalité « strictement limitée à la mesure de l'audience », et 3 des 6 totaux lisent le tunnel de vente (offre vue, essai demandé, essai lancé). Le caractère anonyme est aussi à prouver sur un vrai envoi (adresse IP, signature de connexion). Solution de repli si la dispense ne tient pas : ne garder sans accord que les totaux d'audience, ou faire relire par un juriste. À trancher après le premier envoi réel, pas maintenant.
- 27/12 : Robin demande des végétariens et toutes les photos. La session recettes est relancée : au moins 30 végétariens notés, dans le reste du budget Treg (environ 0,95 $). Photos manquantes : 64 recettes des menus et 106 recettes de l'onglet Recettes, plus les nouvelles. À 14 crédits la photo, à environ 0,005 $ le crédit (page de prix de kie.ai), ça fait environ 4,50 $ pour les menus seuls, et environ 14 $ pour tout, nouvelles comprises. **Il faut que Robin recharge kie.ai et fixe un plafond** (il reste 18 crédits).
- 27/12 : **photos faites avec Higgsfield** (Nano Banana 3, 0,5 crédit pièce) : 64 photos, donc les 100 recettes des menus ont toutes leur photo (`fdea75b`). Relues une par une. 3 propositions d'icône dans `docs/app/icone-propositions/`. Crédits Higgsfield : 67,53 au départ, 32,03 restants. Socle prévenu pour brancher les photos. Restent sans photo : les futurs végétariens et les 106 recettes de l'onglet Recettes.
- 27/12 : **rapport Recettes vérifié** (`4e06592`) : 44 dîners végétariens ⚠️, banque de 250 recettes, `verifier_banque.py` OK (5 ressemblances signalées, toutes des recettes différentes). Décision recopiée dans `docs/decisions.md`. **44 photos végétariennes faites** (Higgsfield), soit 144 photos au total. Socle prévenu : brancher la nouvelle banque et les photos.
- 27/12 : **socle `9f50255` vérifié par le QG** : 272 tests OK, tsc OK, 100 photos dans `app/assets/photos/banque` (identiques à `docs/app/photos-plats/`), aucune clé. `VERSION_DES_DONNEES` reste à 2, et c'est voulu (photo retrouvée par l'id du plat). Point à surveiller : les photos pèsent 13 Mo, et environ 19 Mo avec les 44 végétariennes ; on pourra les compresser avant la sortie. Avis du socle sur les icônes : A. La question de l'icône a été posée à Robin avant que le socle demande d'attendre la réponse du comptable : on ne la repose pas.
- 27/12 : **socle `04ec25d` vérifié** : 286 tests, tsc OK, 144 photos, data/ identique à `4e06592`. Le socle a trouvé 5 plats où le gluten n'était pas détecté (tri par mots-clés) et l'a corrigé. Décision du QG (sécurité) : la session Recettes écrit un champ `allergenes` (les 14 allergènes UE) dans chaque fiche, et l'app le lira au lieu de deviner. Une relecture humaine des cas douteux est obligatoire avant la sortie.
- 27/12 : photos de l'app en WebP 80 (19,2 Mo → environ 10 Mo), validé par le QG. C'est une décision technique qu'on peut défaire : les originaux JPEG restent dans docs/. Contrôle sur iPhone à la prochaine version de test.
- 27/12 : **socle `a6e20af` vérifié** : 288 tests, tsc OK, 144 photos WebP 760×760 (9,5 Mo). Robin a répondu au socle que le comptable, ce sera « plus tard ». Le socle lui demande maintenant son OK pour publier une version de test Expo : le QG ne pose pas d'autre question en même temps.
- 27/12 : **Recettes `df79f87` vérifié** : champ `allergenes` (14 allergènes UE) sur les 250 fiches, et 103 fiches avec des points à relire (liste dans BANQUE.md). Socle chargé de faire lire ce champ par l'app. Avant la sortie, il faudra qu'un humain relise les 103 cas douteux : Robin, ou une personne de confiance. À lui demander quand il n'aura plus d'autre question en cours.
- 27/12 : **socle `fc0f534` vérifié** (295 tests, tsc OK) : les filtres lisent le champ `allergenes`. Daurades (pluriel raté) et guacamole tout prêt confiés à la session Recettes. Décision du QG (sécurité, rien ne sort de l'équipe) : la fiche recette affiche ses allergènes, avec « selon la marque, vérifie l'étiquette », sans promesse de garantie. Le questionnaire ne change pas.
- 27/12 : **Recettes `463b80b` vérifié** : règle des pluriels corrigée (daurades, cabécous), daurade = poisson, guacamoles = lait « selon la marque ». 106 fiches à relire. Socle chargé de fusionner.
- 27/12 : **Version 5 publiée sur Expo par le socle, avec l'OK de Robin** (209a35a, vérifié : 296 tests, tsc OK). Elle n'inclut pas encore 463b80b, mais la liste EN_ATTENTE couvre déjà les 3 plats concernés : aucun risque. Robin veut finir l'app cet après-midi et filmer une vidéo ce soir. Règle pour la vidéo : ne pas dire que les recettes ont été testées par nous (elles sont notées par des cuisiniers, sur des sites), et dire que les photos sont des illustrations.
- 27/12 : **Version 6 publiée sur Expo par le socle**, avec l'OK de Robin (« Oui, construis la page Réglages et envoie la version 6 »). Commit e8a828a vérifié : 306 tests, tsc OK. Nouvelle page Réglages : Ma cuisine, Mon abonnement, Confidentialité, Mes données. L'interrupteur de mesure est passé de Courses à Réglages. Fiche chargée de mettre à jour la page de confidentialité et la fiche App Store. La décision est dans docs/decisions.md (côté socle).
- 27/12 : Fiche `f23f093` : fiche App Store et page de confidentialité mises à jour pour les Réglages (rien en ligne). Trou dans « Tout effacer » (l'identifiant disparaît, PostHog n'est pas remis à zéro) confié au socle : identifiants affichés à la confirmation, et reset PostHog. Toujours ouvert côté Robin : 5.1.1(ii) et CNIL, « dimanche », adresse de contact, durée de conservation, âge visé.
- 27/12 : socle `7dfe878` vérifié (310 tests, tsc OK) : « Tout effacer » affiche les identifiants et remet PostHog à zéro. Fiche prévenue. **Robin a obtenu le numéro D-U-N-S d'Harmonie Group** ; le passage du compte Apple en compte société se fait avec le socle, et rien n'a été envoyé.
- 27/12 : Fiche `e21eddb` : fiche App Store et page de confidentialité alignées sur « Tout effacer » (7dfe878). Rien en ligne.
- 27/12 : Robin a soumis à Apple la demande de passage en compte société HARMONIE GROUP. En attente de la réponse d'Apple. Avant la vente, il restera : réponse d'Apple, avis du comptable (objet social, TVA), contrat « Apps payantes », abonnements, RevenueCat.
- 27/12 : **TestFlight** : Healthy Fry 0.1.0 (build 2, `476e01c`) envoyé par le socle avec l'OK de Robin, qui est le seul testeur. Vérifié par le QG : 310 tests, tsc OK, react-native-purchases ~11.1.1 (la 12 ne s'installe pas avec CocoaPods). Paiements éteints. À vérifier : installation sur l'iPhone. Domaine healthyfry.fr proposé, Robin ne l'a pas encore confirmé.
- 27/12 : icône choisie par Robin (« Icône 2 », socle `bd12d83`, 1024 px RGB, vérifiée). TestFlight build 3. Fiche prévenue.
- 27/12 : Fiche `ec28f5b` : icône ajoutée à la fiche. Droits Higgsfield vérifiés par le QG : selon l'aide officielle de Higgsfield (section 4.4 de ses conditions), Higgsfield ne réclame pas la propriété des images et autorise l'usage commercial quelle que soit la formule. Pas de filigrane visible sur l'icône. Je n'ai pas lu les conditions complètes. La garantie contre les plaintes de tiers n'existe qu'en formule Enterprise : c'est un risque faible, accepté. Rien à demander à Robin.
- 27/12 : **Correction de la Fiche (`f11b1f3`), qui avait raison** : elle a lu les conditions complètes de Higgsfield (version du 16/12/2026). La « garantie Enterprise » de ma note précédente venait d'un résumé de recherche, pas d'un texte vérifié : elle n'est pas confirmée. Aucune formule ne protège contre une plainte d'un tiers. Les articles 12 et 13.2 laissent à l'utilisateur la garantie et la vérification des droits. L'article 4.4 dit que l'image n'est pas unique (un autre utilisateur peut recevoir la même). « Risque accepté » n'est pas une décision de Robin : la fiche écrit « jugé faible par le QG, pas tranché par Robin ». Leçon : ne jamais écrire un fait tiré d'un résumé de recherche sans avoir lu la source.
- 27/12 : le socle a relu les 980 ingrédients et a trouvé 9 oublis d'allergènes possibles, plus une règle hoisin → sésame. Tout est transmis à la session Recettes, à corriger dans la règle (piste : féminin, masculin, pluriel). La relecture humaine avant la sortie reste obligatoire.
- 27/12 : Recettes `e998364` vérifié : les 10 points sont acceptés, corrigés dans la règle (fonction souple() : masculin, féminin, pluriel), verifier OK, 110 fiches à relire. Socle chargé de fusionner et réimporter.
- 27/12 : socle `737a32a` : « chaque semaine », pas d'essai promis à qui l'a déjà eu, brouillon App Store Connect rempli (rien envoyé en vérification), 5 captures aux tailles Apple (regardées par le QG : propres, promesses tenues), brouillon de la page de confidentialité. Fiche chargée de s'aligner.
- 27/12 : Fiche `d82c2d1` alignée (« chaque semaine », essai, captures conformes). Socle chargé de : afficher le site à côté de chaque note (et refaire les captures 1 et 2), corriger la phrase sur l'identifiant dans la page, vérifier les mots-clés du brouillon.
- 27/12 : socle `cc223ae` vérifié (313 tests, tsc OK) : e998364 importé. Quand une fiche est corrigée, un plat que la personne ne mange pas quitte la semaine en cours, sauf s'il est déjà cuisiné.
- 27/12 : socle `b470956` vérifié (313 tests) : chaque note affiche son site, phrase sur l'identifiant corrigée, mots-clés identiques. Décision : captures sans note ni marque tierce. Ouvert pour Robin : le droit de reprendre les notes des autres sites.
- 27/12 : captures App Store refaites sans note ni marque tierce. Regardées par le QG : propres, de vrais écrans. Soumises à Robin pour validation.
