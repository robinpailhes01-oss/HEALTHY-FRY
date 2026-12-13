# Maquette du tunnel de l'app

Copie de sauvegarde des 11 écrans de la maquette cliquable (version 2 du 12/12/2026, style « natif iOS éditorial »).
La version à regarder et à commenter est en ligne, privée : https://claude.ai/artifact/KwMhUAYNLxBE5UTDiyf4Gd

Ordre des écrans : `Main` (promesse) → `Foyer` → `Airfryer` → `Objectif` → `Gouts` → `Source` → `Preparation`
→ `Semaine` → `Offre` → `Accueil` (version gratuite) → `Recette` (mode cuisson).

## Le style retenu

| Élément | Choix |
|---|---|
| Couleurs | Crème `#F4EFE4`, vert forêt `#2E5E3A`, encre `#16261B`. Rien d'autre du TikTok n'est repris. |
| Titres | Police à empattements (Newsreader ; sur iPhone, l'équivalent système « New York »). |
| Textes et boutons | Police système de l'iPhone (San Francisco ; Inter ailleurs). |
| Boutons | En forme de gélule, 56 px de haut. |
| Listes | Groupées, séparées par des filets fins, comme les réglages de l'iPhone. |
| Images des plats | Illustrations dessinées, provisoires. À remplacer par de vraies photos. |

`outils/ecrans.py` régénère les 11 écrans ; `outils/illustrations.py` régénère les illustrations des plats.

## Trois directions à comparer (12/12/2026)

Retour de Robin sur la version 2 : « un peu fade, pas très designer, c'est toujours la même chose ».
Trois directions ont été dessinées sur les deux écrans qui comptent (accueil « Ce soir » et offre), avec le même contenu,
les mêmes prix et seulement le crème, le vert et l'encre. Fichiers dans `directions/`, page « 3 directions » du canvas en ligne.

| Direction | Idée | Polices | Risque principal |
|---|---|---|---|
| A · Nuit verte (`Nuit*.dc.html`) | Le soir, à table : fond vert nuit, grand titre en italique, assiette qui sort de l'écran. | Newsreader + police système | Moins « énergie TikTok » |
| B · Affiche (`Affiche*.dc.html`) | Une affiche : lettres géantes, blocs de couleur, pastilles collées. | Anton + Bricolage Grotesque | Plus bruyant au quotidien |
| C · Cadran (`Cadran*.dc.html`) | Un instrument de cuisine : le cadran de l'airfryer comme signature. | Space Grotesk + JetBrains Mono | Plus technique, moins gourmand |

Grille de notes (sur 5, avis de Claude, à contester) :

| Critère | A · Nuit verte | B · Affiche | C · Cadran |
|---|---|---|---|
| Colle à « ultra qualitatif, vraie app iOS » | 5 | 3 | 4 |
| Se distingue des autres apps de recettes | 4 | 5 | 4 |
| On s'en souvient après un coup d'œil | 4 | 5 | 4 |
| Tient sur les 11 écrans sans fatiguer | 4 | 3 | 5 |
| Total | 17 | 16 | 17 |

Recommandation : A pour l'app de tous les jours, en gardant le cadran de C pour le mode cuisson (là où il est utile)
et le ton « affiche » de B pour les vidéos TikTok et les captures de l'App Store. Choix final : Robin.

`outils/directions.py` régénère les six écrans des directions.

## Direction retenue : A « Nuit verte » allégée, avec cadrans (12/12/2026)

Retour de Robin sur les trois directions : « La A est bien mais trop d'info. Récupère les designs des apps de nourriture,
les cadrans, etc. et fais à notre image ». Trois écrans dans `nuit-verte-allegee/`, page « A allégée + cadrans » du canvas.

| Écran | Ce qu'il montre | Ce qui a été retiré |
|---|---|---|
| `Nuit2Accueil` | Le plat du soir, un arc de cadran autour de l'assiette, un seul bouton « Cuisiner ». | Frise des 7 jours, blocs température / durée / panier, ligne « Demain ». |
| `Nuit2Cuisson` | Cadran rond, temps restant au centre, lecture / pause, −1 et +1 min. Le compte à rebours marche. | (nouvel écran) |
| `Nuit2Offre` | Titre, demi-cadran des 3 jours d'essai, 3 avantages, 2 formules, un bouton. | Assiette, frise en 3 colonnes, numéros, 4e avantage, lien « Continuer en gratuit » (la croix le fait). |

Codes repris des apps de cuisine (principes, pas la copie d'une app) : un cadran rond avec le temps au centre,
une seule chose par écran, des réglages rapides « +1 min », l'écran qui reste allumé pendant la cuisson.
Sources : guide Cooklang (https://platform.cooklang.org/help/android/using-the-app), fiche de Mela sur l'App Store,
parcours de Crouton (https://lazyweb.com/canvas/flows/crouton/set-step-timer),
article ScreensDesign (https://screensdesign.com/articles/recipe-cooking-mode-step-navigation-ux/),
cadran « Thermal Dial Widget » sur 21st.dev (https://21st.dev/@abushaidislam7/components/thermal-dial-widget) pour la structure du cadran.

`outils/nuit_verte_allegee.py` régénère ces trois écrans.

## Tunnel complet en « Nuit verte dorée » (13/12/2026)

Demande de Robin : appliquer le style aux 11 écrans, ajouter parfois des composants dans le style de ses références
Dribbble, une troisième couleur, des photos réalistes et une vraie page d'accueil animée.

Sur le canvas : page « Tunnel — Nuit verte dorée » → https://claude.ai/artifact/KwMhUAYNLxBE5UTDiyf4Gd#page-nuit3
Copie des écrans : `nuit-verte-doree/`. Outil qui les fabrique : `outils/nuit_verte_doree.py`
(il lit `outils/blobs5.json`, l'adresse de chaque photo sur le canvas, et `outils/tall5.json`, la hauteur des deux écrans longs).

| N° | Écran | Fichier | Ce qu'il a de particulier |
|---|---|---|---|
| 1 | Bienvenue | `NvBienvenue` | Animé : le cadran se dessine, trois plats se succèdent, le titre puis le bouton arrivent |
| 2 à 7 | Questionnaire | `NvFoyer`, `NvMarque`, `NvAirfryer`, `NvObjectif`, `NvGouts`, `NvSource` | Règle de progression graduée, une question par écran ; la marque de l'airfryer en tuiles |
| 8 | Préparation | `NvPreparation` | Jauge en 7 segments qui se remplit, quatre lignes cochées une à une |
| 9 | Sa semaine | `NvSemaine` | Carte du soir avec la photo, six jours en liste, liste de courses par rayon |
| 10 | Offre | `NvOffre` | Demi-cadran de l'essai de 3 jours |
| 11 | Accueil | `NvAccueil` | « Ce soir », une assiette, un bouton, barre d'onglets flottante |
| 12 | Recette | `NvRecette` | Pastilles sur la photo, trois tuiles de chiffres, frais / surgelé |
| 13 | Cuisson | `NvCuisson` | Cadran minuteur qui tourne vraiment, −1 / +1 min |

### Les couleurs

| Rôle | Couleur | Où |
|---|---|---|
| Fond | Vert nuit `#14281B`, halo `#2B5539` | Partout |
| Texte et boutons | Crème `#F4EFE4`, texte secondaire `#A9BDA5` | Partout |
| Accent | Doré `#F4A259` | Seulement ce qui se touche ou avance : flèche des boutons, choix cochés, arc des cadrans, lecture, numéros d'étape |

Le doré est une proposition (à confirmer par Robin). Règle : jamais en grande surface, sinon il perd son rôle de signal.

### Composants repris des références de Robin (l'idée, pas le dessin)

| Composant | Référence | Où |
|---|---|---|
| Bouton pilule crème, flèche ronde dorée à gauche, chevrons à droite | Nourish | Tous les boutons principaux |
| Pastilles sur la photo, reliées par un trait et un point | Nixtio (AI Scan) | Bienvenue, Recette |
| Jauge en gros segments | Nixtio (AI Scan) | Préparation |
| Barre d'onglets flottante, onglet actif en pilule | Nourish | Accueil |
| Trois tuiles de chiffres | Nixtio (Nutrition Scanner) | Recette |

### Les photos

8 photos générées (kie.ai, seedream 5 pro), toutes avec la même consigne de décor : vue de dessus, assiette crème mate,
fond vert nuit, lumière de fenêtre. Recadrées en rond, 760 px. Fichiers et consignes dans `nuit-verte-doree/photos/`.
Coût : 14 crédits la photo, 112 au total (environ 0,56 $).

**Provisoire.** Une photo générée montre un plat plausible, pas le vrai plat de Robin. Dans l'app, chaque photo devra
être soit prise par Robin, soit générée puis vérifiée contre la vraie recette.

### Les animations

Toutes en CSS, coupées si le téléphone demande moins d'animations (réglage d'accessibilité). Une seule séquence
marquante par écran : l'arrivée de la page de bienvenue, le remplissage de la jauge, le tracé de l'arc des cadrans.

### Ce qui a été vérifié

- Dans un navigateur local, les 12 écrans : rien ne déborde, aucune zone vide inattendue, polices chargées.
- Page de bienvenue et préparation regardées à 0,7 s, 2 s, 4 s et 9 s : l'enchaînement est le bon.
- Le minuteur (même code que la version du 12/12, testé alors : lancer, pause, ±1 min, fin, relance).
- Pas vérifié : le rendu dans le canvas en ligne.

### Deuxième passe du 13/12/2026

| Élément | Ce qui change |
|---|---|
| Barre de progression | Une règle graduée : le cadran de l'app, déplié en ligne. Le trait doré et son curseur avancent d'une question à l'autre. |
| Boutons à chevrons | Ils se glissent : le rond doré se tire vers la droite, lâché avant 80 % il revient. Un simple appui marche aussi (accessibilité). Reflet qui passe sur le texte, petit à-coup du rond pour montrer le geste. Les boutons « Continuer » du questionnaire restent de simples boutons. |
| Marque de l'airfryer | Nouvel écran `NvMarque`, 8 tuiles sur deux colonnes. Liste provisoire. Noms en texte, pas de logos (les logos appartiennent aux marques). |

Vérifié en simulant la souris dans un navigateur local (`drag5.js`) : appui simple, glisser à moitié puis lâcher (retour, pas de
navigation), glisser jusqu'au bout (une seule navigation). Pas vérifié : le même geste dans le canvas en ligne et au doigt.
