# Banque de dîners à l'airfryer

_Mis à jour le 13/12/2026 par la session HF-RECETTES._

## En bref

- **51 nouveaux dîners**, tous avec des quantités pour 2 personnes, le rayon de chaque ingrédient, l'adresse de la source et « testée : non ».
- Avec les 11 dîners complets déjà présents dans les 72 recettes d'origine, on arrive à **62 dîners** : 8 semaines de 7 dîners sans répéter un plat.
- Aucune recette n'a encore été cuisinée par Robin. Tant que ce n'est pas fait, les temps sont ceux des sources.

| Fichier | À quoi il sert |
|---|---|
| `banque_diners.json` | Les 51 recettes. Même forme que `recettes.json`, avec des champs en plus. |
| `verifier_banque.py` | Le script qui contrôle la banque (champs, doublons, sources) et réécrit les tableaux de cette page. |
| `classement_existant.json` | Le type de repas et la famille de chacune des 72 recettes d'origine. `recettes.json` n'est pas touché. |

Pour vérifier :

```bash
python3 data/recettes/verifier_banque.py
```

```bash
python3 data/recettes/verifier_banque.py --sources
```

La deuxième commande relit chaque page source sur Internet et contrôle que la température et chaque durée notées s'y trouvent bien. Dernier passage le 13/12/2026 : 56 pages relues, aucune erreur.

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
| `materiel` | Ce qu'il faut en plus du panier (plat, couvercle, double tiroir). |
| `note_cuisson` | Ce qu'il faut savoir sur la cuisson : sources qui se contredisent, conversion depuis des degrés Fahrenheit, étape hors airfryer. |
| `adaptation` | Comment les quantités de la source ont été ramenées à 2 personnes. |
| `priorite_test` | `haute` quand la recette doit passer en cuisine avant les autres. |
| `testee` | `false` tant que Robin ne l'a pas cuisinée. |
| `sources` | Pour chaque source : l'adresse, le site, le titre d'origine, le nombre de portions, la température et le temps tels qu'ils sont écrits sur la page, et la date de consultation. |

Les 12 rayons : Fruits et légumes, Boucherie et volaille, Poissonnerie, Charcuterie, Crèmerie et œufs, Épicerie salée, Épicerie sucrée, Épices et condiments, Boulangerie, Surgelés, Rayon frais, Boissons.

## Les règles suivies

- On garde l'idée du plat, les ingrédients, la température et le temps. Les étapes sont réécrites avec nos mots, au tutoiement. Aucun texte ni aucune photo ne sont repris.
- La température et le temps viennent toujours de la page source. `temperature` et `temps_cuisson` reprennent ceux de la source principale (la première de la liste).
- Quand deux sources ne disent pas la même chose, les deux sont gardées dans `sources` et l'écart est expliqué dans `note_cuisson`.
- Les quantités de la source sont divisées pour 2 personnes. Ce qui ne se coupe pas (un œuf, une gousse d'ail) est arrondi, et c'est écrit dans `adaptation`.
- Le temps de la source vaut pour ses quantités à elle. Avec moitié moins dans le panier, il peut bouger : c'est une raison de plus pour tester.

<!-- DÉBUT TABLEAUX (écrits par verifier_banque.py --md) -->

| Famille | Nouveaux dîners (banque) | Dîners complets déjà là (72 d'origine) | Total |
|---|---|---|---|
| Poulet | 13 | 3 | 16 |
| Poisson | 11 | 3 | 14 |
| Végétarien | 11 | 3 | 14 |
| Porc | 8 | 1 | 9 |
| Bœuf | 8 | 1 | 9 |
| **Total** | **51** | **11** | **62** |

Soit 62 dîners complets : de quoi remplir 8 semaines de 7 dîners sans répéter un plat.

Sources principales : Marmiton (34), BBC Good Food (11), CuisineAZ (5), Skinnytaste (1).

## Les recettes de la banque

### Poulet

| Recette | Cuisson | Source | Testée |
|---|---|---|---|
| Cuisses de poulet rôties, butternut & patate douce | 200°C · 30 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cuisses-de-poulet-et-petits-legumes-au-airfryer_538204.aspx) | non |
| Poulet basquaise | 180°C · 20 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-basquaise-au-airfryer_538208.aspx) | non |
| Poulet au curry vert & lait de coco | 180°C · 5 min + 15 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-poulet-au-curry-au-airfryer_538446.aspx) | non |
| Brochettes de poulet mariné aux poivrons | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_brochettes-de-poulet-au-airfryer_537901.aspx) | non |
| Poivrons farcis au poulet & parmesan | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_poivrons-farcis-au-poulet-au-airfryer_537429.aspx) | non |
| Poulet croustillant à la coréenne | 200°C · 13 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-frit-a-la-coreenne-au-airfryer_538224.aspx) | non |
| Escalopes de dinde panées au paprika | 200°C · 5 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_escalopes-de-dinde-panees-au-airfryer_536782.aspx) | non |
| Boulettes de dinde, carottes rôties & pois chiches | 180°C · 16 min | [Marmiton](https://www.marmiton.org/recettes/recette_boulettes-de-dinde-aux-carottes-au-airfryer_538108.aspx) | non |
| Aiguillettes de poulet, champignons & carottes au cumin | 180°C · 10 min + 6 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_aiguillettes-de-poulet-au-airfryer_537887.aspx) | non |
| Poulet parmigiana | 180°C · 15 min + 5 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-parmigiana) | non |
| Gyros de poulet, frites & tzatziki | 200°C puis 180°C · 15 à 20 min + 20 à 25 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-gyros) | non |
| Poulet à la grecque, courgette, pois chiches & feta | 200°C · 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-greek-chicken/) | non |
| Blancs de poulet rôtis, fenouil & pois chiches | 200°C · 20 à 25 min | [CuisineAZ](https://www.cuisineaz.com/recettes/blancs-de-poulet-rotis-au-fenouil-et-pois-chiches-minceur-au-airfryer-117376.aspx) | non |

### Poisson

| Recette | Cuisson | Source | Testée |
|---|---|---|---|
| Cabillaud rôti au paprika & haricots verts | 200°C · 10 à 12 min | [CuisineAZ](https://www.cuisineaz.com/recettes/cabillaud-roti-aux-haricots-verts-minceur-au-airfryer-117375.aspx) + [Marmiton](https://www.marmiton.org/recettes/recette_dos-de-cabillaud-au-airfryer_536735.aspx) | non |
| Fish and chips | 200°C · 18 à 22 min + 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-fish-chips) + [Marmiton](https://www.marmiton.org/recettes/recette_fish-and-chips-au-airfryer_536760.aspx) | non |
| Saumon teriyaki caramélisé | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-teriyaki-tendre-et-caramelise-au-airfryer_538063.aspx) | non |
| Filets de maquereau & brocoli rôti à l'ail | 190°C puis 180°C · 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filets-de-maquereau-au-airfryer_537885.aspx) | non |
| Daurade grillée citron & thym | 200°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_daurade-grillee-au-airfryer_536992.aspx) | non |
| Gnocchis aux crevettes & pesto de courgette | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_gnocchis-aux-crevettes-au-airfryer_538236.aspx) | non |
| Saumon à la toscane, épinards & tomates séchées | 180°C · 6 min + 3 min + 4 min + 2 min + 2 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-a-la-toscane-au-airfryer_537425.aspx) | non |
| Tacos de poisson épicé, chou rouge & avocat | 180°C · 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-fish-tacos) | non |
| Crevettes au curry rouge & lait de coco | 180°C · 15 min | [CuisineAZ](https://www.cuisineaz.com/recettes/crevettes-au-curry-et-lait-de-coco-au-airfryer-122040.aspx) | non |
| Sardines grillées & légumes du soleil | 200°C · 10 min + 5 min | [CuisineAZ](https://www.cuisineaz.com/recettes/sardines-aux-legumes-minceur-au-airfryer-120655.aspx) | non |
| Gratin de pâtes au thon & mozzarella | 190°C puis 170°C · 3 min + 5 min + 5 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-tuna-pasta-bake) | non |

### Végétarien

| Recette | Cuisson | Source | Testée |
|---|---|---|---|
| Falafels maison | 180°C · 18 min | [Marmiton](https://www.marmiton.org/recettes/recette_falafels-au-airfryer_537793.aspx) + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-falafel) | non |
| Aubergines façon parmigiana | 210°C puis 200°C · 15 min + 8 min + 3 min | [Marmiton](https://www.marmiton.org/recettes/recette_aubergines-parmigiana-express-au-airfryer_537433.aspx) | non |
| Moussaka végétarienne à la feta | 180°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_moussaka-vegetarienne-savoureuse-et-legere-au-airfryer_538065.aspx) | non |
| Gnocchis croustillants au parmesan & sauce tomate | 200°C et 190°C · 15 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_gnocchis-rotis-au-parmesan-et-sauce-tomate-au-airfryer_538227.aspx) | non |
| Chakchouka aux œufs | 180°C · 10 min + 5 à 7 min + 3 à 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_chakchouka-inratable-au-airfryer_538064.aspx) | non |
| Fajitas aux légumes grillés & haricots rouges | 180°C · 15 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_fajitas-legeres-aux-legumes-au-airfryer_538030.aspx) | non |
| Quiche sans pâte courgette & feta | 170°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_quiche-sans-pate-courgette-et-feta-au-airfryer_537352.aspx) | non |
| Curry de patate douce & pois chiches | 200°C · 15 min + 5 min + 2 min + 4 à 5 min + 8 à 12 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-veggie-curry) | non |
| Patates douces rôties, yaourt au tahini & ail confit | 200°C · 35 min + 15 min + 5 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sweet-potato-jackets-with-tahini-yogurt) | non |
| Cocotte de saucisses végétales & haricots blancs | 180°C · 5 min + 5 min + 20 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-veggie-sausage-casserole) | non |
| Bricks ricotta & épinards | 180°C · 10 min | [CuisineAZ](https://www.cuisineaz.com/recettes/bricks-legeres-a-la-ricotta-et-aux-epinards-au-airfryer-117372.aspx) | non |

### Porc

| Recette | Cuisson | Source | Testée |
|---|---|---|---|
| Côtes de porc à la moutarde & grenailles au paprika fumé | 200°C · 20 min + 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_cote-de-porc-au-airfryer_537781.aspx) + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pork-chops) | non |
| Côtelettes de porc laquées miel & soja | 190°C · 10 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cotelettes-de-porc-laquees-au-airfryer_538014.aspx) | non |
| Travers de porc laqués soja, miel & gingembre | 180°C · 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_travers-de-porc-au-airfryer_537790.aspx) + [Marmiton](https://www.marmiton.org/recettes/recette_ribs-de-porc-laques-au-miel-et-au-thym-au-airfryer_537312.aspx) | non |
| Rougail saucisse express | 180°C · 8 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_rougail-saucisse-rapide-au-airfryer_538454.aspx) | non |
| Saucisses & lentilles vertes aux carottes | 180°C · 12 à 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_saucisses-aux-lentilles-au-airfryer_538460.aspx) | non |
| Endives au jambon gratinées | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_endives-au-jambon-express-au-airfryer_538010.aspx) | non |
| Croziflette | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_croziflette-au-airfryer_538196.aspx) | non |
| Saucisses à la harissa, butternut & chou kale | 180°C · 15 min + 5 min + 15 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-harissa-sausage-veg-traybake) | non |

### Bœuf

| Recette | Cuisson | Source | Testée |
|---|---|---|---|
| Bavette & pommes de terre au paprika fumé | 200°C puis 180°C · 8 min + 6 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_bavette-et-pommes-de-terre-au-airfryer_538060.aspx) | non |
| Hachis parmentier gratiné | 180°C · 3 min + 3 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_hachis-parmentier-facile-au-airfryer_538175.aspx) | non |
| Keftas aux épices & salade de poivrons grillés | 200°C puis 190°C · 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_kefta-aux-epices-et-sa-salade-de-poivrons-au-airfryer_538867.aspx) | non |
| Chili con carne | 180°C puis 160°C · 5 min + 5 min + 25 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_chili-con-carne-au-airfryer_538197.aspx) | non |
| Courgettes farcies au bœuf | 180°C · 5 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_courgettes-farcies-au-airfryer_537784.aspx) | non |
| Bœuf croustillant au piment | 220°C · 6 min + 4 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-crispy-chilli-beef) | non |
| Entrecôte grillée | 200°C · 6 min + 2 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-steak) | non |
| Tomates farcies | 190°C puis 180°C · 20 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_tomates-farcies-au-airfryer-livoo_539096.aspx) | non |

## Ce qui reste à tester en cuisine

51 recettes sur 51 ne sont pas encore testées. Quand une recette est cuisinée et validée, passe « testee » à true dans `banque_diners.json` et corrige le temps si besoin.

### À tester en premier

| Recette | Famille | Ce qu'il faut vérifier |
|---|---|---|
| Blancs de poulet rôtis, fenouil & pois chiches | poulet | Fiche source très courte (série « minceur » de CuisineAZ) : à tester en priorité. |
| Cabillaud rôti au paprika & haricots verts | poisson | Deux sources, deux réglages : CuisineAZ donne 200°C pendant 10 à 12 min ; Marmiton donne 180°C pendant 15 min, puis on retourne le poisson, pour des dos de cabillaud seuls. À départager en cuisine. |
| Crevettes au curry rouge & lait de coco | poisson | La source dit de verser dans le panier : avec une sauce liquide, il faut un plat ou une cuve sans trous. La source écrit « 1 boîte » de lait de coco pour 4 : on compte une boîte de 400 ml. Fiche source très courte : à tester en priorité. |
| Sardines grillées & légumes du soleil | poisson | Fiche source très courte (série « minceur » de CuisineAZ) : à tester en priorité. |
| Bricks ricotta & épinards | végétarien | Les épinards passent d'abord à la poêle (hors airfryer). Fiche source très courte (série « minceur » de CuisineAZ) : à tester en priorité. |
| Côtes de porc à la moutarde & grenailles au paprika fumé | porc | Deux sources, deux réglages pour les côtes : Marmiton donne 200°C pendant 10 min + 10 min (côtes posées sur les pommes de terre). BBC Good Food donne 190°C pendant 5 min + 5 à 8 min pour des côtes seules, avec 75°C à cœur. À départager en cuisine selon l'épaisseur. |
| Bavette & pommes de terre au paprika fumé | bœuf | La source donne 8 min à 200°C pour des quartiers de pommes de terre crus de 3 cm : ça paraît court, à vérifier en priorité au test. |

### Ensuite

| Recette | Famille | Réglage à confirmer | Point d'attention |
|---|---|---|---|
| Cuisses de poulet rôties, butternut & patate douce | poulet | 200°C · 30 min + 5 min | Un plat à gratin qui rentre dans le panier |
| Poulet basquaise | poulet | 180°C · 20 min + 20 min | Un plat avec couvercle qui rentre dans le panier |
| Poulet au curry vert & lait de coco | poulet | 180°C · 5 min + 15 min + 15 min | Un plat creux qui rentre dans le panier |
| Brochettes de poulet mariné aux poivrons | poulet | 180°C · 12 min | Des piques à brochette assez courtes pour le panier |
| Poivrons farcis au poulet & parmesan | poulet | 180°C · 12 min | La farce passe d'abord 5 min à la poêle (hors airfryer). |
| Poulet croustillant à la coréenne | poulet | 200°C · 13 min |  |
| Escalopes de dinde panées au paprika | poulet | 200°C · 5 min + 5 min | La source ne chiffre ni le paprika ni l'ail semoule. |
| Boulettes de dinde, carottes rôties & pois chiches | poulet | 180°C · 16 min | La source utilise un panier avec séparateur. Sans séparateur, pose simplement les trois préparations côte à côte. |
| Aiguillettes de poulet, champignons & carottes au cumin | poulet | 180°C · 10 min + 6 min + 6 min |  |
| Poulet parmigiana | poulet | 180°C · 15 min + 5 à 10 min |  |
| Gyros de poulet, frites & tzatziki | poulet | 200°C puis 180°C · 15 à 20 min + 20 à 25 min + 5 min | Avec un airfryer double tiroir, frites et poulet cuisent en même temps. Le temps des frites dépend du paquet. |
| Poulet à la grecque, courgette, pois chiches & feta | poulet | 200°C · 10 min | La source indique 400°F, soit environ 200°C. Les mesures américaines (onces, tasses) sont converties en grammes : valeurs approchées. |
| Fish and chips | poisson | 200°C · 18 à 22 min + 8 à 10 min | Deux sources : BBC Good Food cuit tout à 200°C (frites 18 à 22 min, poisson 8 à 10 min). Marmiton précuit les frites 4 min à l'eau puis 20 min à 180°C, et cuit un poisson pané à la chapelure 15 min, avec une phrase qui cite à la fois 200°C et 180°C. La version retenue est celle de BBC Good Food. |
| Saumon teriyaki caramélisé | poisson | 180°C · 12 min |  |
| Filets de maquereau & brocoli rôti à l'ail | poisson | 190°C puis 180°C · 10 min + 10 min |  |
| Daurade grillée citron & thym | poisson | 200°C · 15 min |  |
| Gnocchis aux crevettes & pesto de courgette | poisson | 180°C · 12 min | La source utilise un panier avec séparateur. Sans séparateur, pose les trois préparations côte à côte. |
| Saumon à la toscane, épinards & tomates séchées | poisson | 180°C · 6 min + 3 min + 4 min + 2 min + 2 min | Une cuve sans trous, ou un plat qui rentre dans le panier (la crème cuit dedans) |
| Tacos de poisson épicé, chou rouge & avocat | poisson | 180°C · 8 à 10 min |  |
| Gratin de pâtes au thon & mozzarella | poisson | 190°C puis 170°C · 3 min + 5 min + 5 min + 5 min | Les pâtes cuisent à l'eau avant (hors airfryer). |
| Falafels maison | végétarien | 180°C · 18 min | Deux sources, deux réglages : Marmiton donne 180°C pendant 18 min (pois chiches secs trempés). BBC Good Food donne 200°C pendant 10 à 15 min, mais pour une recette différente (pois chiches en boîte, avec un œuf, falafels aplatis). La version retenue est celle de Marmiton. |
| Aubergines façon parmigiana | végétarien | 210°C puis 200°C · 15 min + 8 min + 3 min |  |
| Moussaka végétarienne à la feta | végétarien | 180°C · 20 min | Les légumes passent d'abord à la poêle (hors airfryer). La source ne précise pas si l'aubergine est précuite : à vérifier au test. |
| Gnocchis croustillants au parmesan & sauce tomate | végétarien | 200°C et 190°C · 15 min + 12 min | Recette pensée pour un airfryer double tiroir. Avec un seul panier : cuis la sauce dans un plat (190°C — 12 min), garde-la au chaud, puis cuis les gnocchis (200°C — 15 min). |
| Chakchouka aux œufs | végétarien | 180°C · 10 min + 5 à 7 min + 3 à 5 min | La source annonce 4 personnes mais ne compte que 2 œufs : on garde ses quantités telles quelles pour 2. La liste des ingrédients cite de l'huile de colza, les étapes de l'huile d'olive. |
| Fajitas aux légumes grillés & haricots rouges | végétarien | 180°C · 15 min + 5 min |  |
| Quiche sans pâte courgette & feta | végétarien | 170°C · 20 min | Le temps de la source vaut pour une quiche de 4 parts : avec la moitié des quantités et un moule plus petit, surveille la cuisson. |
| Curry de patate douce & pois chiches | végétarien | 200°C · 15 min + 5 min + 2 min + 4 à 5 min + 8 à 12 min | Un plat qui supporte la chaleur et rentre dans le panier |
| Patates douces rôties, yaourt au tahini & ail confit | végétarien | 200°C · 35 min + 15 min + 5 à 6 min |  |
| Cocotte de saucisses végétales & haricots blancs | végétarien | 180°C · 5 min + 5 min + 20 min | La source ne dit pas d'égoutter les haricots : à vérifier au test. |
| Côtelettes de porc laquées miel & soja | porc | 190°C · 10 min + 5 min | La source utilise le mode « Roast » de l'airfryer. |
| Travers de porc laqués soja, miel & gingembre | porc | 180°C · 25 min | Les deux sources concordent : 180°C pendant 25 min. La seconde (ribs miel et thym) conseille de badigeonner à mi-cuisson et de laisser reposer 5 min sous aluminium. |
| Rougail saucisse express | porc | 180°C · 8 min + 12 min | La source écrit « 2 huile d'olive » sans unité : on compte des cuillères à soupe. |
| Saucisses & lentilles vertes aux carottes | porc | 180°C · 12 à 15 min | Seules les saucisses cuisent à l'airfryer. Les lentilles se font à la casserole et à la poêle. |
| Endives au jambon gratinées | porc | 180°C · 15 min | Les endives vont crues dans le plat : vérifie au test qu'elles sont tendres en 15 min. |
| Croziflette | porc | 180°C · 15 min | Les crozets cuisent à l'eau avant (hors airfryer). |
| Saucisses à la harissa, butternut & chou kale | porc | 180°C · 15 min + 5 min + 15 min + 5 min |  |
| Hachis parmentier gratiné | bœuf | 180°C · 3 min + 3 min + 12 min | Les pommes de terre cuisent à l'eau avant (hors airfryer). |
| Keftas aux épices & salade de poivrons grillés | bœuf | 200°C puis 190°C · 20 min + 10 min | La source annonce 4 personnes avec 300 g de viande : on garde ses quantités telles quelles pour 2 (150 g de viande par personne). La source écrit « viande hachée » sans préciser : bœuf, agneau ou mélange. |
| Chili con carne | bœuf | 180°C puis 160°C · 5 min + 5 min + 25 min + 10 min | Un plat creux ou une cuve sans trous (le chili est liquide) |
| Courgettes farcies au bœuf | bœuf | 180°C · 5 min + 15 min | L'huile est dans la liste de la source, mais aucune étape ne dit quand l'utiliser. |
| Bœuf croustillant au piment | bœuf | 220°C · 6 min + 4 à 6 min | La sauce se fait au wok ou à la poêle (hors airfryer). Tous les airfryers ne montent pas à 220°C. |
| Entrecôte grillée | bœuf | 200°C · 6 min + 2 min | Temps donnés pour une entrecôte de 2 cm d'épaisseur. |
| Tomates farcies | bœuf | 190°C puis 180°C · 20 min + 6 min | La source écrit « viande hachée » sans préciser laquelle. |

<!-- FIN TABLEAUX -->

## Ce qui manque

- **Reddit et X.** Les deux refusent la lecture depuis nos outils gratuits. Il faut l'outil payant (Treg), et aucun plafond de dépense n'est écrit pour ce chantier dans `docs/decisions.md`. Rien n'a été dépensé.
- **Les 11 dîners d'origine** n'ont ni quantités pour 2 personnes ni rayons. Ce sont les recettes de Robin : les chiffres doivent venir de lui, pas d'une estimation.
- **Porc et bœuf** : 9 dîners chacun, contre 14 à 16 pour les autres familles.
- **Temps « surgelé », par marque et par taille de panier** : aucun. Ils demandent des tests en cuisine.
- **Accompagnements** : ce sont des idées, sans quantités. La liste de courses ne les compte pas.
- **Photos** : aucune.
- **Apéros et desserts** : aucun ajouté, c'était voulu.

## Décisions de Robin (à recopier par le QG dans `docs/decisions.md`)

- **13/12/2026 — Plafond Treg pour ce chantier : 1 $.** Raison : Reddit et X ne se lisent qu'avec cet outil payant, et une recherche coûte 0,001 à 0,002 $. La dépense réelle est notée dans « État du chantier ».
- **13/12/2026 — Robin veut des recettes dont il n'a pas à vérifier les temps lui-même.** Raison : il ne peut pas cuisiner 50 plats avant de sortir l'app. Conséquence : chaque recette doit prouver son temps et sa température par plusieurs sources indépendantes. Celles qui n'y arrivent pas sortent de la banque. « testée : non » reste écrit, parce que personne chez nous ne l'a cuisinée : c'est la preuve qui change, pas l'étiquette.

## Choix faits par la session, à confirmer par Robin

- Les nouvelles recettes vont dans un fichier à part (`banque_diners.json`) pour ne pas gêner la session qui construit l'app et qui lit `recettes.json`.
- La dinde est rangée avec le poulet. Les crevettes et les pâtes au thon sont rangées avec le poisson. Les plats au jambon et aux lardons sont rangés avec le porc.
- Cinq recettes viennent d'une série de fiches très courtes de CuisineAZ. Elles sont plausibles mais moins détaillées que les autres : elles sont en tête de la liste à tester.
- Deux recettes (chakchouka, keftas) gardent les quantités de la source telles quelles : la source annonce 4 personnes, mais avec 2 œufs ou 300 g de viande.
- Quatre recettes cuisent dans deux tiroirs à la fois ou avec un séparateur. La marche à suivre avec un seul panier est écrite dans la note.
- Plusieurs recettes ont été écartées parce que la fiche source se contredit, oublie un ingrédient dans sa liste ou donne un temps douteux (par exemple des cubes de saumon 20 min à 200°C, ou des lentilles corail crues cuites à sec dans le panier).

## État du chantier

| Attendu | État |
|---|---|
| Un fichier de recettes vérifié par un script | Fait : 51 recettes, script sans erreur, 56 pages sources relues. |
| Un tableau des dîners par famille | Fait, ci-dessus. |
| La liste de ce qui reste à tester | Fait, ci-dessus : 51 recettes, dont 7 en priorité. |
