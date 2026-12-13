# Banque de dîners à l'airfryer

_Mis à jour le 13/12/2026 par la session HF-RECETTES._

## En bref

- **44 dîners prouvés**, tous avec des quantités pour 2 personnes, le rayon de chaque ingrédient et l'adresse de la source.
- « Prouvé » veut dire : la fiche d'origine est notée **4/5 ou plus par au moins 10 personnes qui l'ont cuisinée**, sur un des trois sites retenus. La note et le nombre d'avis sont écrits dans chaque recette, et le script les relit sur la page.
- Avec les 11 dîners complets déjà présents dans les 72 recettes d'origine, on arrive à **55 dîners** : 7 semaines de 7 dîners sans répéter un plat.
- **45 autres recettes sont en réserve** : elles ont une source et un réglage, mais pas d'avis de cuisiniers. Elles ne sont pas dans la banque.
- « testée » reste à « non » partout : ni Robin ni la session n'ont cuisiné ces plats. Ce qui a changé, c'est que le temps et la température ne reposent plus sur une fiche que personne n'a notée.

| Fichier | À quoi il sert |
|---|---|
| `banque_diners.json` | Les 44 recettes prouvées. Même forme que `recettes.json`, avec des champs en plus. C'est le fichier à donner à l'app. |
| `reserve_sans_preuve.json` | Les 45 recettes sans preuve, même forme. À ne pas mettre dans l'app avant un essai en cuisine. |
| `reperes_cuisson.json` | 20 aliments (haut de cuisse, pavé de saumon, côte de porc…) avec la fourchette de température et de temps tirée des fiches notées, plus des retours lus sur Reddit. |
| `verifier_banque.py` | Le script qui contrôle les trois fichiers et réécrit les tableaux de cette page. |
| `classement_existant.json` | Le type de repas et la famille de chacune des 72 recettes d'origine. `recettes.json` n'est pas touché. |

Pour vérifier :

```bash
python3 data/recettes/verifier_banque.py
```

```bash
python3 data/recettes/verifier_banque.py --sources
```

La première commande contrôle les champs, les doublons, les sources, la preuve de chaque recette et les repères. La deuxième relit en plus chaque page sur Internet : la température et chaque durée notées doivent s'y trouver, et la note comme le nombre d'avis doivent toujours passer la barre. Dernier passage le 13/12/2026 : 118 pages relues, aucune erreur.

## Comment une recette entre dans la banque

Trois conditions, toutes contrôlées par le script :

1. La fiche vient d'un des trois sites retenus : **BBC Good Food**, **Skinnytaste**, **Well Plated**.
2. Elle porte **au moins 10 avis** de cuisiniers.
3. Sa note est de **4/5 ou plus**.

Pourquoi ces trois sites. BBC Good Food écrit que ses recettes sont testées trois fois. Well Plated écrit que les siennes sont testées plusieurs fois dans une cuisine de maison. Skinnytaste ne l'écrit pas (rien trouvé sur le site) : ce sont les recettes d'une seule autrice, mais ses fiches sont celles qui portent le plus d'avis. Dans les trois cas, ce qui compte ici est la note laissée par les gens qui ont fait le plat.

Ce que ça donne pour les 44 recettes : de 11 à 381 avis par fiche (la moitié en ont plus de 35), des notes de 4,0 à 4,96 sur 5. Douze recettes ont moins de 20 avis : ce sont les moins solides de la banque.

Pourquoi les 51 recettes de la première version n'ont pas toutes tenu. 34 venaient de Marmiton, et sur les 327 fiches airfryer de Marmiton, 291 ne portent aucun avis. 5 venaient d'une série de fiches CuisineAZ qui affichent toutes 11 à 13 avis, presque tous à 5/5 : trop uniforme pour servir de preuve. Ces 39 recettes sont passées en réserve, avec 6 fiches BBC Good Food trop peu notées ou mal notées.

Les repères de cuisson servent de deuxième contrôle. Pour 32 recettes sur 44, le temps est comparé à celui des autres fiches notées du même aliment. 30 tombent dans la fourchette ; les 2 qui en sortent sont plus longues, et la raison est écrite dans la recette. Aucune n'est plus courte que son repère. Les 12 autres sont des plats sans aliment comparable (gratin, frittata, galettes…).

## Ce que contient une recette

Les champs de `recettes.json` sont tous là (`titre`, `categorie`, `portions`, `ingredients`, `etapes`, `temperature`, `temps_cuisson`, `sources`, `complete`, `vues_max`). S'y ajoutent :

| Champ | Contenu |
|---|---|
| `id` | Un nom court et unique, sans accent. |
| `type_repas` | `dîner`, `apéro` ou `dessert`. Ici : toujours `dîner`. |
| `famille` | `poulet` (toute la volaille, dinde comprise), `poisson` (et fruits de mer), `végétarien`, `porc`, `bœuf`. |
| `ingredients_detail` | Pour chaque ingrédient : `nom`, `quantite` (un nombre), `unite`, `rayon`, et parfois `precision`. Le sel, le poivre et quelques « au goût » n'ont pas de nombre : ils portent `placard: true`. |
| `temps_preparation` | Le temps de préparation donné par la source. |
| `accompagnement` | Une idée pour compléter l'assiette. Sans quantité : il n'entre pas dans la liste de courses. |
| `materiel` | Ce qu'il faut en plus du panier (plat, moule). |
| `note_cuisson` | Ce qu'il faut savoir sur la cuisson : sources qui ne donnent pas le même réglage, temps plus long que le repère, étape hors airfryer. |
| `adaptation` | Comment les quantités de la source ont été ramenées à 2 personnes, et les conversions depuis les mesures américaines. |
| `testee` | `false` tant que Robin ne l'a pas cuisinée. |
| `preuve` | `niveau` (« notée par des cuisiniers » dans la banque, « aucune » dans la réserve), `note`, `avis`, et dans la réserve la `raison`. Quand plusieurs sources sont notées : `sources_notees` et `avis_cumules`. |
| `repere` | L'aliment de `reperes_cuisson.json` auquel la recette est comparée, avec sa température et son temps total en minutes. Absent quand aucun aliment ne correspond. |
| `sources` | Pour chaque source : l'adresse, le site, le titre d'origine, le nombre de portions, la température et le temps tels qu'ils sont écrits sur la page, la note, le nombre d'avis et la date de consultation. |

Les 12 rayons : Fruits et légumes, Boucherie et volaille, Poissonnerie, Charcuterie, Crèmerie et œufs, Épicerie salée, Épicerie sucrée, Épices et condiments, Boulangerie, Surgelés, Rayon frais, Boissons.

## Les règles suivies

- On garde l'idée du plat, les ingrédients, la température et le temps. Les étapes sont réécrites avec nos mots, au tutoiement. Aucun texte ni aucune photo ne sont repris.
- La température et le temps viennent toujours de la page source. `temperature` et `temps_cuisson` reprennent ceux de la source principale (la première de la liste).
- Quand deux sources ne donnent pas le même réglage, les deux sont gardées dans `sources` et l'écart est expliqué dans `note_cuisson`.
- Les quantités de la source sont ramenées à 2 personnes. Ce qui ne se coupe pas (un œuf, une gousse d'ail) est arrondi, et c'est écrit dans `adaptation`.
- Skinnytaste et Well Plated sont américains. Les degrés Fahrenheit sont convertis (400°F = 200°C, 375°F = 190°C, 350°F = 180°C), les onces et les livres passent en grammes, les « cups » en cuillères à soupe (1 tasse = 16 c. à s.). La page d'origine garde ses chiffres dans `sources`.
- Le temps de la source vaut pour ses quantités et son appareil. Avec moitié moins dans le panier ou un airfryer plus puissant, il peut bouger de quelques minutes.

<!-- DÉBUT TABLEAUX (écrits par verifier_banque.py --md) -->

| Famille | Dîners prouvés (banque) | Dîners complets déjà là (72 d'origine) | Total | En réserve, sans preuve |
|---|---|---|---|---|
| Poulet | 13 | 3 | 16 | 10 |
| Poisson | 9 | 3 | 12 | 9 |
| Végétarien | 9 | 3 | 12 | 10 |
| Porc | 7 | 1 | 8 | 10 |
| Bœuf | 6 | 1 | 7 | 6 |
| **Total** | **44** | **11** | **55** | **45** |

Soit 55 dîners complets : de quoi remplir 7 semaines de 7 dîners sans répéter un plat.

Sources principales de la banque : BBC Good Food (26), Skinnytaste (17), Well Plated (1).

## Les recettes de la banque

La colonne « Preuve » donne la note et le nombre d'avis de cuisiniers lus sur la fiche source. La colonne « Face au repère » compare le temps de la recette aux autres fiches notées du même aliment (tableau des repères plus bas) ; un tiret veut dire que le plat n'a pas d'aliment comparable.

### Poulet

| Recette | Cuisson | Preuve | Face au repère | Cuisinée par Robin |
|---|---|---|---|---|
| Poulet parmigiana | 180°C · 15 min + 5 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-parmigiana) 4,65/5 · 12 avis | dans le repère | non |
| Gyros de poulet, frites & tzatziki | 200°C puis 180°C · 15 à 20 min + 20 à 25 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-gyros) 4,9/5 · 11 avis | dans le repère | non |
| Poulet à la grecque, courgette, pois chiches & feta | 200°C · 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-greek-chicken/) 4,87/5 · 45 avis | — | non |
| Bol de poulet à la méditerranéenne, semoule perlée & crudités | 190°C · 20 à 25 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-mediterranean-style-chicken-bowl) 4,6/5 · 84 avis | dans le repère | non |
| Poulet laqué miel & soja, pommes de terre croustillantes | 190°C · 8 min + 15 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-sticky-chicken-with-crispy-potatoes) 4,15/5 · 80 avis | dans le repère | non |
| Fajitas de poulet aux poivrons | 190°C · 15 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-chicken-fajitas) 4,75/5 · 56 avis | dans le repère | non |
| Poulet sel & poivre, poivrons & pak choï | 200°C · 15 min + 10 min + 5 min + 2 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-salt-pepper-chicken) 4,45/5 · 27 avis | dans le repère | non |
| Blancs de poulet au bacon, sauce barbecue & cheddar | 190°C · 15 min + 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-hunters-chicken) 4,25/5 · 15 avis | plus long que le repère (8 à 20 min) | non |
| Poulet tikka & naans | 180°C · 15 à 20 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-tikka-kebabs) 4,95/5 · 14 avis | dans le repère | non |
| Hauts de cuisse de poulet laqués soja & balsamique | 200°C · 14 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-asian-glazed-boneless-chicken-thighs/) 4,9/5 · 169 avis | dans le repère | non |
| Escalopes de poulet milanaises & roquette au citron | 200°C · 7 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-milanese/) 4,85/5 · 38 avis | dans le repère | non |
| Hauts de cuisse de poulet croustillants, citron & épices | 200°C · 12 min + 12 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-thighs/) 4,93/5 · 381 avis + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-thighs) 4,65/5 · 62 avis + [Well Plated](https://www.wellplated.com/air-fryer-chicken-thighs/) 4,8/5 · 245 avis | dans le repère | non |
| Boulettes de dinde à l'asiatique, riz & edamame | 200°C · 8 à 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-asian-meatballs/) 4,84/5 · 36 avis | dans le repère | non |

### Poisson

| Recette | Cuisson | Preuve | Face au repère | Cuisinée par Robin |
|---|---|---|---|---|
| Tacos de poisson épicé, chou rouge & avocat | 180°C · 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-fish-tacos) 4,45/5 · 16 avis | dans le repère | non |
| Gratin de pâtes au thon & mozzarella | 190°C puis 170°C · 3 min + 5 min + 5 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-tuna-pasta-bake) 4,2/5 · 41 avis | — | non |
| Bol de riz au saumon laqué, edamame & concombre | 175°C · 5 à 7 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/sticky-air-fryer-salmon-rice-bowl) 4,75/5 · 71 avis | dans le repère | non |
| Crevettes kung pao aux cacahuètes | 200°C · 6 à 8 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-kung-pao-style-peanut-prawns) 4,9/5 · 11 avis | dans le repère | non |
| Saumon glacé érable & soja | 200°C · 7 à 8 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-salmon-with-maple-soy-glaze/) 4,93/5 · 210 avis + [Well Plated](https://www.wellplated.com/air-fryer-salmon/) 4,85/5 · 427 avis + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-salmon) 4,6/5 · 63 avis | dans le repère | non |
| Crevettes cajun, saucisse fumée & courgettes | 200°C · 8 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-cajun-shrimp-dinner/) 4,93/5 · 157 avis | dans le repère | non |
| Bouchées de saumon aux épices cajun | 200°C · 5 à 7 min | [Skinnytaste](https://www.skinnytaste.com/blackened-air-fryer-salmon-bites/) 4,96/5 · 126 avis | dans le repère | non |
| Croquettes de saumon à l'aneth | 200°C · 8 à 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-salmon-patties/) 4,92/5 · 48 avis | — | non |
| Bâtonnets de cabillaud panés, sauce tartare au yaourt | 200°C · 8 min | [Skinnytaste](https://www.skinnytaste.com/fish-sticks-in-air-fryer/) 4,75/5 · 24 avis | dans le repère | non |

### Végétarien

| Recette | Cuisson | Preuve | Face au repère | Cuisinée par Robin |
|---|---|---|---|---|
| Patates douces rôties, yaourt au tahini & ail confit | 200°C · 35 min + 15 min + 5 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sweet-potato-jackets-with-tahini-yogurt) 4,35/5 · 11 avis | — | non |
| Wraps de halloumi aux épices shawarma, chou rouge & carotte | 200°C · 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-shawarma-spiced-halloumi-wraps) 4,7/5 · 38 avis | dans le repère | non |
| Falafels aux herbes | 180°C · 14 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-falafel/) 4,68/5 · 78 avis | dans le repère | non |
| Tofu croustillant au curry, sauce cacahuète & riz de chou-fleur | 190°C · 12 à 14 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-peanut-curry-tofu/) 4,72/5 · 35 avis | dans le repère | non |
| Tacos de chou-fleur rôti & oignons rouges marinés | 200°C · 12 à 15 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-roasted-cauliflower-tacos/) 4,94/5 · 15 avis | dans le repère | non |
| Feuilletés filo épinards & feta | 180°C · 12 à 14 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-spinach-feta-filo-parcels) 4,45/5 · 15 avis | — | non |
| Poêlée de patate douce rôtie, poivron & œuf au plat | 200°C · 15 à 20 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-sweet-potato-hash) 4,0/5 · 33 avis | — | non |
| Pommes de terre au four à la peau croustillante | 200°C · 40 à 50 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-baked-potatoes) 4,3/5 · 103 avis + [Skinnytaste](https://www.skinnytaste.com/air-fryer-baked-potato/) 4,98/5 · 77 avis + [Well Plated](https://www.wellplated.com/air-fryer-baked-potato/) 4,97/5 · 114 avis | dans le repère | non |
| Galettes de maïs | 200°C · 12 à 15 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sweetcorn-fritters) 4,0/5 · 16 avis | — | non |

### Porc

| Recette | Cuisson | Preuve | Face au repère | Cuisinée par Robin |
|---|---|---|---|---|
| Côtes de porc panées croustillantes | 200°C · 12 min | [Skinnytaste](https://www.skinnytaste.com/crispy-breaded-pork-chops-in-the-air-fryer/) 4,88/5 · 165 avis | dans le repère | non |
| Côtes de porc miel & moutarde en croûte de panko | 200°C · 10 à 12 min | [Skinnytaste](https://www.skinnytaste.com/honey-mustard-air-fryer-pork-chops/) 4,89/5 · 34 avis | dans le repère | non |
| Filet mignon de porc lardé | 200°C · 20 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-bacon-wrapped-pork-tenderloin/) 4,83/5 · 47 avis | dans le repère | non |
| Côtes de porc aux épices & parmesan | 190°C · 5 min + 5 à 8 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pork-chops) 4,25/5 · 33 avis + [Well Plated](https://www.wellplated.com/air-fryer-pork-chops/) 4,88/5 · 63 avis | dans le repère | non |
| Koftas de porc & pomme de terre, salade de boulgour | 190°C · 15 à 18 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-pork-potato-kofte) 4,3/5 · 24 avis | plus long que le repère (7 à 12 min) | non |
| Frittata au bacon & cheddar | 200°C puis 170°C · 5 à 7 min + 8 à 12 min + 1 à 2 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-loaded-frittata-with-bacon-cheddar) 4,4/5 · 13 avis | — | non |
| Croque au jambon, cheddar & moutarde | 190°C · 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-cheese-ham-toastie) 4,5/5 · 46 avis | — | non |

### Bœuf

| Recette | Cuisson | Preuve | Face au repère | Cuisinée par Robin |
|---|---|---|---|---|
| Bœuf croustillant au piment | 220°C · 6 min + 4 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-crispy-chilli-beef) 4,35/5 · 99 avis | — | non |
| Entrecôte grillée | 200°C · 6 min + 2 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-steak) 4,1/5 · 34 avis + [Skinnytaste](https://www.skinnytaste.com/air-fryer-steak/) 4,81/5 · 72 avis + [Well Plated](https://www.wellplated.com/air-fryer-steak/) 4,82/5 · 33 avis | dans le repère | non |
| Smash burgers fromage & bacon | 200°C · 8 à 9 min + 8 à 10 min + 1 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-smash-burgers-with-cheese-bacon) 4,65/5 · 48 avis + [Well Plated](https://www.wellplated.com/air-fryer-hamburgers/) 4,57/5 · 51 avis | dans le repère | non |
| Boulettes de bœuf & saucisse | 180°C · 10 à 12 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-meatballs) 4,55/5 · 32 avis | dans le repère | non |
| Steak pané croustillant | 200°C · 5 min + 5 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-breaded-cubed-steak/) 4,88/5 · 25 avis | — | non |
| Bouchées de steak soja & sucre roux | 200°C · 4 à 6 min | [Well Plated](https://www.wellplated.com/air-fryer-steak-bites/) 4,67/5 · 12 avis | — | non |

## Les repères de cuisson

Pour chaque aliment, la fourchette vient des fiches notées (détail et adresses dans `reperes_cuisson.json`). Les retours Reddit sont un complément : ils n'entrent pas dans la fourchette.

| Aliment | Température | Temps | Fiches notées | Avis cumulés | Retours Reddit |
|---|---|---|---|---|---|
| Haut de cuisse de poulet, avec os et peau | 180 à 200°C | 16 à 25 min | 3 | 688 | 3 |
| Haut de cuisse de poulet désossé, sans peau | 190 à 200°C | 14 à 25 min | 3 | 282 | — |
| Blanc de poulet entier | 180 à 190°C | 8 à 20 min | 3 | 1077 | 1 |
| Escalope de poulet fine, panée | 180 à 200°C | 7 à 25 min | 3 | 80 | — |
| Poulet en lanières ou en bouchées | 180 à 200°C | 12 à 20 min | 4 | 151 | — |
| Pavé de saumon (environ 130 à 170 g) | 180 à 200°C | 6 à 11 min | 3 | 700 | 3 |
| Saumon en cubes de 2 à 2,5 cm | 175 à 200°C | 5 à 7 min | 2 | 197 | — |
| Grosses crevettes crues décortiquées | 200°C | 4 à 8 min | 4 | 325 | — |
| Poisson blanc en bâtonnets ou en bouchées | 180 à 200°C | 8 à 10 min | 2 | 40 | 1 |
| Côte de porc (2 cm, avec ou sans os) | 190 à 200°C | 9 à 13 min | 4 | 295 | 2 |
| Filet mignon de porc (demi-filet de 300 à 350 g) | 200°C | 11 à 20 min | 2 | 108 | — |
| Steak de 2 à 2,5 cm (entrecôte, faux-filet) | 200°C | 6 à 12 min | 3 | 139 | 2 |
| Steak haché frais (1 à 1,3 cm) | 190 à 200°C | 8 à 10 min | 2 | 99 | 3 |
| Boulettes de viande hachée (environ 30 g pièce) | 180 à 200°C | 7 à 12 min | 4 | 98 | — |
| Saucisses crues | 180°C | 10 à 15 min | 1 | 40 | — |
| Pomme de terre entière, avec la peau (200 à 250 g) | 200°C | 35 à 50 min | 3 | 294 | 2 |
| Tofu extra-ferme en cubes | 190 à 200°C | 11 à 14 min | 2 | 125 | — |
| Falafels (boules de 6 pour 220 g de pois chiches en boîte) | 180°C | 14 min | 1 | 78 | — |
| Halloumi en tranches ou en bâtonnets | 200°C | 8 à 13 min | 2 | 65 | — |
| Chou-fleur en petits bouquets | 200°C | 12 à 15 min | 2 | 26 | — |

Ce que disent les retours Reddit (r/airfryer), avec le nombre de votes du commentaire :

- Haut de cuisse de poulet, avec os et peau — L'auteur du fil : 360°F pendant 25 min, retourné après 15 min, peau vers le bas au départ. ([155 votes](https://www.reddit.com/r/airfryer/comments/1htw4kp/got_an_air_fryer_for_christmas_cooking_chicken/))
- Haut de cuisse de poulet, avec os et peau — Avec os et peau : 400°F, 12 min par côté. ([93 votes](https://www.reddit.com/r/airfryer/comments/1bjx92p/air_fryer_chicken_breasts_were_amazing_not_sure/))
- Haut de cuisse de poulet, avec os et peau — 20 min à 400°F, peau vers le bas au départ, retourné à mi-cuisson. ([17 votes](https://www.reddit.com/r/airfryer/comments/1vo5fru/crispiest_thighs_ever/))
- Blanc de poulet entier — L'auteur du fil : blancs marinés, 375°F pendant 15 à 20 min, température à cœur vérifiée en fin de cuisson. ([31 votes](https://www.reddit.com/r/airfryer/comments/1bjx92p/air_fryer_chicken_breasts_were_amazing_not_sure/))
- Pavé de saumon (environ 130 à 170 g) — Pavés avec la peau : 10 min à 180°C, peau vers le haut. ([3 votes](https://www.reddit.com/r/airfryer/comments/1g1m8vw/hooked_on_salmon_filets/))
- Pavé de saumon (environ 130 à 170 g) — 7 min à 360°F ; au-delà, le saumon sèche. ([4 votes](https://www.reddit.com/r/airfryer/comments/tkzts7/air_fryer_salmon/))
- Pavé de saumon (environ 130 à 170 g) — Un saumon nature sèche au-delà de 400°F et 10 min. ([18 votes](https://www.reddit.com/r/airfryer/comments/1mz8515/who_else_likes_salmon_in_the_air_fryer_slightly/))
- Poisson blanc en bâtonnets ou en bouchées — Filet de cabillaud entier, très épais : 400°F, 6 min par côté. ([41 votes](https://www.reddit.com/r/airfryer/comments/q1vf5j/omg_i_just_put_a_fillet_of_cod_fish_in_the/))
- Côte de porc (2 cm, avec ou sans os) — Côtes avec os : 12 min en tout à 400°F, retournées à mi-cuisson, sorties à 61°C puis repos 5 min. ([5 votes](https://www.reddit.com/r/airfryer/comments/1qdgf4z/pork_chop_in_the_air_fryer/))
- Côte de porc (2 cm, avec ou sans os) — Réponse à l'auteur, qui cuisait 35 à 45 min : 190°C, 10 min par côté suffisent. ([44 votes](https://www.reddit.com/r/airfryer/comments/1qdgf4z/pork_chop_in_the_air_fryer/))
- Steak de 2 à 2,5 cm (entrecôte, faux-filet) — Basse côte : 400°F pendant 15 min, retournée à mi-cuisson. ([25 votes](https://www.reddit.com/r/airfryer/comments/1g4lk2v/air_fried_steak/))
- Steak de 2 à 2,5 cm (entrecôte, faux-filet) — Entrecôtes : environ 8 min par côté à 400°F. ([3 votes](https://www.reddit.com/r/airfryer/comments/1g4lk2v/air_fried_steak/))
- Steak haché frais (1 à 1,3 cm) — Steaks décongelés : 400°F, 7 min par côté. ([67 votes](https://www.reddit.com/r/airfryer/comments/xqfum8/hamburgers/))
- Steak haché frais (1 à 1,3 cm) — Steaks frais : 375°F environ 7 min, retournés à mi-cuisson. ([18 votes](https://www.reddit.com/r/airfryer/comments/1stsiox/air_fryer_burger/))
- Steak haché frais (1 à 1,3 cm) — 400°F : 8 min, retournés, puis 3 min. ([2 votes](https://www.reddit.com/r/airfryer/comments/1stsiox/air_fryer_burger/))
- Pomme de terre entière, avec la peau (200 à 250 g) — Raccourci le plus voté : 5 à 6 min au micro-ondes d'abord, puis 5 à 10 min à 180-200°C pour la peau. ([122 votes](https://www.reddit.com/r/airfryer/comments/11605fa/any_of_you_that_cook_baked_potatoes_in_the_air/))
- Pomme de terre entière, avec la peau (200 à 250 g) — Même raccourci : 10 à 12 min au micro-ondes, puis environ 15 min à 190-200°C. ([37 votes](https://www.reddit.com/r/airfryer/comments/1ex6lzk/i_will_never_make_baked_potatoes_any_other_way/))

## Ce qui reste à tester en cuisine

**Dans la banque : 44 recettes sur 44 n'ont pas encore été cuisinées par Robin.** Leur réglage est prouvé par d'autres cuisiniers, donc rien ne bloque pour les mettre dans l'app. Quand tu en cuisines une, passe « testee » à true dans `banque_diners.json` et corrige le temps si ton airfryer chauffe différemment.

Celles à regarder d'abord, parce que leur temps sort de la fourchette des fiches comparables (c'est expliqué par la recette elle-même, mais c'est là qu'un écart se verrait) :

| Recette | Cuisson | Écart | Pourquoi |
|---|---|---|---|
| Blancs de poulet au bacon, sauce barbecue & cheddar | 190°C · 15 min + 10 min | plus long que le repère (8 à 20 min) | Plus long qu'un blanc de poulet nature (8 à 20 min dans les autres fiches notées) : ici le blanc est enroulé dans la poitrine fumée, puis recuit avec la sauce et le fromage. Si les blancs sont très épais, la source les cuit d'abord 10 min seuls, avant de les enrouler dans la poitrine fumée. |
| Koftas de porc & pomme de terre, salade de boulgour | 190°C · 15 à 18 min | plus long que le repère (7 à 12 min) | Plus long que des boulettes ordinaires (7 à 12 min dans les autres fiches notées) : ici ce sont 4 grosses pièces, avec de la pomme de terre crue râpée dedans. Le temps est celui de la fiche BBC Good Food. |

**Dans la réserve : 45 recettes sans preuve.** Elles ne sont pas dans la banque. Chacune a une source et un réglage, mais pas assez d'avis de cuisiniers pour s'y fier sans essai. Une recette de réserve entre dans la banque le jour où tu l'as cuisinée et validée.

### Réserve — poulet

| Recette | Réglage de la source | Source | Pourquoi elle reste en réserve |
|---|---|---|---|
| Cuisses de poulet rôties, butternut & patate douce | 200°C · 30 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cuisses-de-poulet-et-petits-legumes-au-airfryer_538204.aspx) | fiche sans avis de cuisiniers |
| Poulet basquaise | 180°C · 20 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-basquaise-au-airfryer_538208.aspx) | fiche sans avis de cuisiniers |
| Poulet au curry vert & lait de coco | 180°C · 5 min + 15 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-poulet-au-curry-au-airfryer_538446.aspx) | fiche sans avis de cuisiniers |
| Brochettes de poulet mariné aux poivrons | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_brochettes-de-poulet-au-airfryer_537901.aspx) | fiche sans avis de cuisiniers |
| Poivrons farcis au poulet & parmesan | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_poivrons-farcis-au-poulet-au-airfryer_537429.aspx) | fiche sans avis de cuisiniers |
| Poulet croustillant à la coréenne | 200°C · 13 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-frit-a-la-coreenne-au-airfryer_538224.aspx) | fiche sans avis de cuisiniers |
| Escalopes de dinde panées au paprika | 200°C · 5 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_escalopes-de-dinde-panees-au-airfryer_536782.aspx) | fiche sans avis de cuisiniers |
| Boulettes de dinde, carottes rôties & pois chiches | 180°C · 16 min | [Marmiton](https://www.marmiton.org/recettes/recette_boulettes-de-dinde-aux-carottes-au-airfryer_538108.aspx) | fiche sans avis de cuisiniers |
| Aiguillettes de poulet, champignons & carottes au cumin | 180°C · 10 min + 6 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_aiguillettes-de-poulet-au-airfryer_537887.aspx) | fiche sans avis de cuisiniers |
| Blancs de poulet rôtis, fenouil & pois chiches | 200°C · 20 à 25 min | [CuisineAZ](https://www.cuisineaz.com/recettes/blancs-de-poulet-rotis-au-fenouil-et-pois-chiches-minceur-au-airfryer-117376.aspx) | seulement 12 avis, sur un site qui n'est pas dans les trois retenus |

### Réserve — poisson

| Recette | Réglage de la source | Source | Pourquoi elle reste en réserve |
|---|---|---|---|
| Cabillaud rôti au paprika & haricots verts | 200°C · 10 à 12 min | [CuisineAZ](https://www.cuisineaz.com/recettes/cabillaud-roti-aux-haricots-verts-minceur-au-airfryer-117375.aspx) | seulement 12 avis, sur un site qui n'est pas dans les trois retenus |
| Fish and chips | 200°C · 18 à 22 min + 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-fish-chips) | seulement 7 avis de cuisiniers (il en faut 10) |
| Saumon teriyaki caramélisé | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-teriyaki-tendre-et-caramelise-au-airfryer_538063.aspx) | fiche sans avis de cuisiniers |
| Filets de maquereau & brocoli rôti à l'ail | 190°C puis 180°C · 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filets-de-maquereau-au-airfryer_537885.aspx) | fiche sans avis de cuisiniers |
| Daurade grillée citron & thym | 200°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_daurade-grillee-au-airfryer_536992.aspx) | fiche sans avis de cuisiniers |
| Gnocchis aux crevettes & pesto de courgette | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_gnocchis-aux-crevettes-au-airfryer_538236.aspx) | fiche sans avis de cuisiniers |
| Saumon à la toscane, épinards & tomates séchées | 180°C · 6 min + 3 min + 4 min + 2 min + 2 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-a-la-toscane-au-airfryer_537425.aspx) | fiche sans avis de cuisiniers |
| Crevettes au curry rouge & lait de coco | 180°C · 15 min | [CuisineAZ](https://www.cuisineaz.com/recettes/crevettes-au-curry-et-lait-de-coco-au-airfryer-122040.aspx) | seulement 12 avis, sur un site qui n'est pas dans les trois retenus |
| Sardines grillées & légumes du soleil | 200°C · 10 min + 5 min | [CuisineAZ](https://www.cuisineaz.com/recettes/sardines-aux-legumes-minceur-au-airfryer-120655.aspx) | seulement 13 avis, sur un site qui n'est pas dans les trois retenus |

### Réserve — végétarien

| Recette | Réglage de la source | Source | Pourquoi elle reste en réserve |
|---|---|---|---|
| Falafels maison | 180°C · 18 min | [Marmiton](https://www.marmiton.org/recettes/recette_falafels-au-airfryer_537793.aspx) | fiche sans avis de cuisiniers |
| Aubergines façon parmigiana | 210°C puis 200°C · 15 min + 8 min + 3 min | [Marmiton](https://www.marmiton.org/recettes/recette_aubergines-parmigiana-express-au-airfryer_537433.aspx) | fiche sans avis de cuisiniers |
| Moussaka végétarienne à la feta | 180°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_moussaka-vegetarienne-savoureuse-et-legere-au-airfryer_538065.aspx) | fiche sans avis de cuisiniers |
| Gnocchis croustillants au parmesan & sauce tomate | 200°C et 190°C · 15 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_gnocchis-rotis-au-parmesan-et-sauce-tomate-au-airfryer_538227.aspx) | fiche sans avis de cuisiniers |
| Chakchouka aux œufs | 180°C · 10 min + 5 à 7 min + 3 à 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_chakchouka-inratable-au-airfryer_538064.aspx) | fiche sans avis de cuisiniers |
| Fajitas aux légumes grillés & haricots rouges | 180°C · 15 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_fajitas-legeres-aux-legumes-au-airfryer_538030.aspx) | fiche sans avis de cuisiniers |
| Quiche sans pâte courgette & feta | 170°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_quiche-sans-pate-courgette-et-feta-au-airfryer_537352.aspx) | fiche sans avis de cuisiniers |
| Curry de patate douce & pois chiches | 200°C · 15 min + 5 min + 2 min + 4 à 5 min + 8 à 12 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-veggie-curry) | seulement 7 avis de cuisiniers (il en faut 10) |
| Cocotte de saucisses végétales & haricots blancs | 180°C · 5 min + 5 min + 20 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-veggie-sausage-casserole) | seulement 3 avis de cuisiniers (il en faut 10) |
| Bricks ricotta & épinards | 180°C · 10 min | [CuisineAZ](https://www.cuisineaz.com/recettes/bricks-legeres-a-la-ricotta-et-aux-epinards-au-airfryer-117372.aspx) | seulement 11 avis, sur un site qui n'est pas dans les trois retenus |

### Réserve — porc

| Recette | Réglage de la source | Source | Pourquoi elle reste en réserve |
|---|---|---|---|
| Côtes de porc à la moutarde & grenailles au paprika fumé | 200°C · 20 min + 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_cote-de-porc-au-airfryer_537781.aspx) | fiche sans avis de cuisiniers |
| Côtelettes de porc laquées miel & soja | 190°C · 10 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cotelettes-de-porc-laquees-au-airfryer_538014.aspx) | fiche sans avis de cuisiniers |
| Travers de porc laqués soja, miel & gingembre | 180°C · 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_travers-de-porc-au-airfryer_537790.aspx) | fiche sans avis de cuisiniers |
| Rougail saucisse express | 180°C · 8 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_rougail-saucisse-rapide-au-airfryer_538454.aspx) | fiche sans avis de cuisiniers |
| Saucisses & lentilles vertes aux carottes | 180°C · 12 à 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_saucisses-aux-lentilles-au-airfryer_538460.aspx) | fiche sans avis de cuisiniers |
| Endives au jambon gratinées | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_endives-au-jambon-express-au-airfryer_538010.aspx) | fiche sans avis de cuisiniers |
| Croziflette | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_croziflette-au-airfryer_538196.aspx) | fiche sans avis de cuisiniers |
| Saucisses à la harissa, butternut & chou kale | 180°C · 15 min + 5 min + 15 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-harissa-sausage-veg-traybake) | seulement 5 avis de cuisiniers (il en faut 10) |
| Gnocchis gratinés au jambon & fromage frais | 170°C · 5 min + 5 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/easy-air-fryer-cheese-ham-hock-gnocchi) | note trop basse : 3,5/5 |
| Chipolatas en pâte dorée (toad-in-the-hole) | 200°C · 3 min + 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-toad-in-the-hole) | note trop basse : 3,85/5 |

### Réserve — bœuf

| Recette | Réglage de la source | Source | Pourquoi elle reste en réserve |
|---|---|---|---|
| Bavette & pommes de terre au paprika fumé | 200°C puis 180°C · 8 min + 6 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_bavette-et-pommes-de-terre-au-airfryer_538060.aspx) | fiche sans avis de cuisiniers |
| Hachis parmentier gratiné | 180°C · 3 min + 3 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_hachis-parmentier-facile-au-airfryer_538175.aspx) | fiche sans avis de cuisiniers |
| Keftas aux épices & salade de poivrons grillés | 200°C puis 190°C · 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_kefta-aux-epices-et-sa-salade-de-poivrons-au-airfryer_538867.aspx) | fiche sans avis de cuisiniers |
| Chili con carne | 180°C puis 160°C · 5 min + 5 min + 25 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_chili-con-carne-au-airfryer_538197.aspx) | fiche sans avis de cuisiniers |
| Courgettes farcies au bœuf | 180°C · 5 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_courgettes-farcies-au-airfryer_537784.aspx) | fiche sans avis de cuisiniers |
| Tomates farcies | 190°C puis 180°C · 20 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_tomates-farcies-au-airfryer-livoo_539096.aspx) | fiche sans avis de cuisiniers |

<!-- FIN TABLEAUX -->
## D'où viennent les recettes et les repères

- **Sites de recettes.** 976 fiches airfryer lues sur 7 sites. Trois sites donnent assez de fiches bien notées pour servir : BBC Good Food (89 fiches à 10 avis et 4/5 ou plus), Skinnytaste (57), Well Plated (34). Les 44 recettes de la banque en viennent : 26 de BBC Good Food, 17 de Skinnytaste, 1 de Well Plated. 6 recettes ont une deuxième ou une troisième fiche notée qui donne son propre réglage.
- **Reddit** (lu avec Treg). 28 recherches et 24 fils de discussion sur r/airfryer. 17 retours avec une température et un temps sont rangés dans `reperes_cuisson.json`, avec leur nombre de votes. 8 tombent dans la fourchette des fiches notées (par exemple le haut de cuisse 25 min à 180°C, 155 votes), 6 donnent un temps plus long (un filet de cabillaud très épais, des steaks décongelés, une basse côte), 1 un temps plus court, et 2 décrivent un raccourci au micro-ondes pour la pomme de terre. Reddit ne donne pas de recettes complètes avec quantités : il sert de contrôle, pas de source, et il n'entre pas dans les fourchettes.
- **X** (lu avec Treg). Quelques recherches, rien d'utilisable : des publicités et des photos, pas de réglages. Arrêté tout de suite.
- **Treg : 0,05 $ dépensés sur le plafond de 1 $** (solde lu avant et après).
- **Marmiton et CuisineAZ** : les recettes qui en viennent sont toutes dans la réserve.
- **Sites non lus.** Allrecipes, Delish, Ninja, Tesco, 750g et Cuisine Actuelle refusent la lecture depuis nos outils. Budget Bytes, Feel Good Foodie et Hungry Healthy Happy n'affichent pas leurs notes d'une façon lisible par le script.

## Ce qui manque

- **Les classiques français.** Hachis parmentier, tomates farcies, endives au jambon, croziflette, poulet basquaise, rougail saucisse : ils sont dans la réserve, parce qu'aucune fiche airfryer bien notée n'existe pour eux sur les sites lus. La banque est donc très anglo-saxonne (halloumi, cheddar, burgers, tacos). C'est le prix de la preuve.
- **Porc et bœuf** : 7 et 6 dîners prouvés, contre 9 à 13 pour les autres familles.
- **Dix fiches BBC Good Food sont dans la rubrique « premium » du site.** Elles se lisaient sans compte le 13/12/2026. Si le site les ferme, l'adresse restera juste mais la page demandera un abonnement.
- **Quelques ingrédients américains ont été remplacés** : le mélange d'épices Old Bay (deux recettes de poisson) et le Tajín (tacos de chou-fleur) sont notés comme « mélange d'épices pour poisson » et « assaisonnement piment & citron vert », avec le nom d'origine entre parenthèses. Sept recettes gardent une mesure en cuillères issue d'une « cup » (la chapelure surtout). Trois ingrédients restent mesurés en millilitres parce que la source ne donne pas leur poids : le riz cuit et les edamame des boulettes de dinde, le chou-fleur des tacos. Un verre mesureur suffit, mais ce n'est pas pratique pour une liste de courses.
- **Les 11 dîners d'origine** n'ont ni quantités pour 2 personnes ni rayons. Ce sont les recettes de Robin : les chiffres doivent venir de lui, pas d'une estimation.
- **Temps « surgelé », par marque et par taille de panier** : aucun. Ils demandent des essais en cuisine.
- **Accompagnements** : ce sont des idées, sans quantités. La liste de courses ne les compte pas.
- **Photos** : aucune.
- **Apéros et desserts** : aucun ajouté, c'était voulu.

## Décisions de Robin (à recopier par le QG dans `docs/decisions.md`)

- **13/12/2026 — Plafond Treg pour ce chantier : 1 $.** Raison : Reddit et X ne se lisent qu'avec cet outil payant, et une recherche coûte 0,001 à 0,002 $. Dépensé : 0,05 $.
- **13/12/2026 — Robin veut des recettes dont il n'a pas à vérifier les temps lui-même.** Raison : il ne peut pas cuisiner 50 plats avant de sortir l'app. Conséquence : une recette n'entre dans la banque que si sa fiche est notée 4/5 ou plus par au moins 10 cuisiniers sur un des trois sites retenus ; les autres passent en réserve. « testée : non » reste écrit, parce que personne chez nous ne l'a cuisinée : c'est la preuve qui change, pas l'étiquette.
- **13/12/2026 — Il faut au moins 200 recettes dans la banque, y compris celles qui n'ont pas de preuve.** Raison, avec les mots de Robin : « même si elles ne sont pas testées, il nous faut au moins 200 recettes ». Conséquence : les recettes sans avis de cuisiniers entrent dans la banque, chacune avec son niveau de preuve écrit, pour que l'app puisse les distinguer.

## Choix faits par la session, à confirmer par Robin

- La barre de preuve (trois sites, 10 avis, 4/5) est un choix de la session. La monter à 20 avis ferait sortir 12 recettes ; la baisser ne ferait rien entrer d'utile.
- Les recettes prouvées vont dans un fichier à part (`banque_diners.json`) pour ne pas gêner la session qui construit l'app et qui lit `recettes.json`.
- La dinde est rangée avec le poulet. Les crevettes et les pâtes au thon sont rangées avec le poisson. Les plats au jambon, au bacon et aux saucisses de porc sont rangés avec le porc.
- Les recettes de la réserve sont gardées plutôt que jetées : le travail de quantités et de rayons est fait, il ne leur manque qu'un essai.
- Le script signale deux titres proches de recettes d'origine. Ce ne sont pas des doublons : le poulet à la grecque n'est pas le plat de gnocchis au poulet, et les croquettes de saumon ne sont pas les feuilletés au saumon.
- Quand une source annonce plus de portions que ce que le plat nourrit vraiment au dîner (par exemple 1 haut de cuisse par personne), la quantité est recomptée et c'est écrit dans `adaptation`.

## État du chantier

| Attendu | État |
|---|---|
| Un fichier de recettes vérifié par un script | Fait : 44 recettes prouvées, script sans erreur, 118 pages relues (réglages, notes et avis). |
| Un tableau des dîners par famille | Fait, ci-dessus. |
| La liste de ce qui reste à tester | Fait, ci-dessus : les 45 recettes de la réserve, et 2 recettes de la banque à regarder en premier. |
| Reddit et X | Fait avec Treg, 0,05 $ sur 1 $. Reddit sert aux repères, X n'a rien donné. |
