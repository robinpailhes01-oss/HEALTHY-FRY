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
Inclus (version 1) : accueil animé, questionnaire (6 questions), semaine de 7 dîners, liste de courses,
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

| N° | Session | Chantier | Fichiers | Branche | État (13/12/2026, 9 h 40) |
|---|---|---|---|---|---|
| 1 | HF-RECETTES (« Banque de recettes Healthy Fry ») | Banque de recettes | `data/recettes/` | `claude/laughing-bardeen-cjiamw` | En cours. Dernier point lu : 51 recettes écrites (13 poulet, 11 poisson, 11 végétarien, 8 porc, 8 bœuf), vérification passée, enregistrement en cours. Rapport final pas encore rendu. |
| 2 | HF-APP-SOCLE (« Healthy Fry app foundation ») | L'app sans paiement | `app/` | `claude/intelligent-ptolemy-4djozy` | En cours. Dernier point lu : logique, stockage, accueil, 6 questions et préparation écrits ; semaine, offre, recette et cuisson en cours. Rapport final pas encore rendu. |
| 3 | HF-APP-ABONNEMENT | Abonnement, offre branchée, produits chez Apple | `app/` | à créer | Attend 2 + accès Apple + compte RevenueCat |
| 4 | HF-FICHE-STORE (« Fiche App Store Healthy Fry ») | Textes de la fiche, puis captures, icône, pages légales | `docs/app/04-fiche-app-store.md` | `claude/intelligent-archimedes-w88kn7` | Relecture rendue : prix retirés de la description, mot-clé en double corrigé, Jow ajouté aux concurrents. 3 choix attendent Robin. |
| 5 | HF-SORTIE | Version TestFlight, envoi à Apple | `app/` | à créer | Attend 3 + 4 |

Attention, collision : la session 4 a aussi modifié `docs/etat.md` sur sa branche, comme le QG sur la sienne. À la fusion, c'est la version du QG qui fait foi ; les sessions ne touchent plus à `docs/etat.md`.

Ordre : 1 et 2 en parallèle. Puis 3. Puis 4. Puis 5.

## 4. Ce qui attend Robin

| Quoi | Pourquoi ça bloque |
|---|---|
| Récupérer l'accès au compte Apple développeur. Vérifié le 13/12 dans la boîte Gmail de Robin : compte individuel (au nom de Robin), inscrit le 08/03/2026, rattaché à son adresse Gmail personnelle ; ce n'est pas le compte Apple de son Mac. Son numéro de confiance est un ancien numéro. Demande de récupération envoyée à Apple par Robin le 13/12 : attente. | Sans lui : ni contrat de vente, ni abonnements, ni publication. Ne bloque pas les sessions 1 et 2. |
| Date de livraison visée | La fiche projet n'est pas complète sans elle |
| Oui ou non aux 3 chiffres comme résultat attendu | Idem |
| Import TikTok/Insta : version 1, ou juste après ? | Recommandation : juste après. C'est la partie la plus longue et elle n'a pas d'écran dans la maquette. |
| Plafond de dépense pour chercher des recettes sur Reddit et X (outil payant Treg) | La recherche gratuite sur le web démarre sans attendre |
| Liste des marques d'airfryer que sa communauté cite | La liste actuelle est provisoire |
| Contrat de vente Apple, banque et fiscalité | Seul Robin peut le signer |
| Nom de l'app : « Airfryer » en un mot (marque de Philips au moins aux États-Unis, d'après la session 4) ou « Air Fryer » en deux mots | Recommandation du QG : deux mots, « Healthy Fry: Recette Air Fryer ». Changer de nom après la sortie coûte plus cher que de le choisir prudemment maintenant. |
| Conditions d'utilisation : les siennes ou celles d'Apple par défaut | À vérifier dans le compte Apple une fois récupéré |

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
