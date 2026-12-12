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
