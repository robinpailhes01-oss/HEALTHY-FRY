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
