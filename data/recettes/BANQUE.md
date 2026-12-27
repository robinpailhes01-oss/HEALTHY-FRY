# Banque de dîners à l'airfryer

_Mis à jour le 27/12/2026 par la session HF-RECETTES._

## En bref

- **250 dîners**, tous avec des quantités pour 2 personnes, le rayon de chaque ingrédient et l'adresse de la source.
- Avec les 11 dîners complets déjà présents dans les 72 recettes d'origine, on arrive à **261 dîners** : 37 semaines de 7 dîners sans répéter un plat.
- Chaque recette dit **à quel point son réglage est sûr**, dans le champ `preuve` :

| Niveau | Combien | Ce que ça veut dire |
|---|---|---|
| ✅ « notée par des cuisiniers » | 67 | La fiche d'origine (BBC Good Food, Skinnytaste ou Well Plated) est notée 4/5 ou plus par au moins 10 personnes qui l'ont cuisinée. |
| ⚠️ « notée, sous la barre » | 77 | La fiche a des avis, mais pas assez, ou une note plus basse, ou elle vient d'un autre site. |
| « aucune » | 106 | La fiche n'a aucun avis : le temps et la température sont ceux de l'auteur de la fiche, personne ne les a confirmés. |

- « testée » reste à « non » partout : ni Robin ni la session n'ont cuisiné ces plats.
- Dans tous les cas, **le temps et la température viennent de la page source**, et le script les y retrouve.

| Fichier | À quoi il sert |
|---|---|
| `banque_diners.json` | Les 250 recettes. Même forme que `recettes.json`, avec des champs en plus. C'est le fichier à donner à l'app. |
| `reperes_cuisson.json` | 20 aliments (haut de cuisse, pavé de saumon, côte de porc…) avec la fourchette de température et de temps tirée des fiches notées, plus des retours lus sur Reddit. |
| `allergenes.py` | Calcule les allergènes de chaque fiche (14 allergènes de l'UE) à partir de ses ingrédients. |
| `verifier_banque.py` | Le script qui contrôle la banque, les allergènes et les repères, et réécrit les tableaux de cette page. |
| `classement_existant.json` | Le type de repas et la famille de chacune des 72 recettes d'origine. `recettes.json` n'est pas touché. |

Pour vérifier :

```bash
python3 data/recettes/verifier_banque.py
```

```bash
python3 data/recettes/verifier_banque.py --sources
```

La première commande contrôle les champs, les doublons, les sources, le niveau de preuve de chaque recette, les repères, et refuse la banque sous 200 recettes. La deuxième relit en plus chaque page sur Internet : la température et chaque durée notées doivent s'y trouver ; pour les recettes ✅, la note et le nombre d'avis doivent toujours passer la barre. Dernier passage le 27/12/2026 : 273 pages relues, aucune erreur.

## Les niveaux de preuve

Trois conditions pour le niveau ✅, toutes contrôlées par le script :

1. La fiche vient d'un des trois sites retenus : **BBC Good Food**, **Skinnytaste**, **Well Plated**.
2. Elle porte **au moins 10 avis** de cuisiniers.
3. Sa note est de **4/5 ou plus**.

Pourquoi ces trois sites. BBC Good Food écrit que ses recettes sont testées trois fois. Well Plated écrit que les siennes sont testées plusieurs fois dans une cuisine de maison. Skinnytaste ne l'écrit pas (rien trouvé sur le site) : ce sont les recettes d'une seule autrice, mais ses fiches sont celles qui portent le plus d'avis.

Pourquoi tant de recettes sans avis. Marmiton fournit 97 recettes, et sur les 327 fiches airfryer de Marmiton, 291 ne portent aucun avis. Taste of Home, Pinch of Nom et Jamie Oliver ont des fiches peu notées. Robin a demandé au moins 200 recettes, même sans preuve : elles sont donc dans la banque, avec leur niveau écrit, pour que l'app puisse les distinguer (par exemple mettre les ✅ en avant, ou afficher « recette pas encore confirmée »).

Les repères de cuisson servent de deuxième contrôle. Pour 32 recettes, le temps est comparé à celui des autres fiches notées du même aliment. 30 tombent dans la fourchette ; les 2 qui en sortent sont plus longues, et la raison est écrite dans la recette.

## Ce que contient une recette

Les champs de `recettes.json` sont tous là (`titre`, `categorie`, `portions`, `ingredients`, `etapes`, `temperature`, `temps_cuisson`, `sources`, `complete`, `vues_max`). S'y ajoutent :

| Champ | Contenu |
|---|---|
| `id` | Un nom court et unique, sans accent. |
| `type_repas` | `dîner`, `apéro` ou `dessert`. Ici : toujours `dîner`. |
| `famille` | `poulet` (toute la volaille : dinde, canard, pintade, coquelet), `poisson` (et fruits de mer), `végétarien`, `porc`, `bœuf` (le veau et l'agneau y sont rangés). |
| `ingredients_detail` | Pour chaque ingrédient : `nom`, `quantite` (un nombre), `unite`, `rayon`, et parfois `precision`. Le sel, le poivre et quelques « au goût » n'ont pas de nombre : ils portent `placard: true`. |
| `temps_preparation` | Le temps de préparation donné par la source. |
| `accompagnement` | Une idée pour compléter l'assiette. Sans quantité : il n'entre pas dans la liste de courses. |
| `materiel` | Ce qu'il faut en plus du panier (plat, moule, papier cuisson). |
| `note_cuisson` | Ce qu'il faut savoir sur la cuisson : sources qui ne donnent pas le même réglage, airfryer à deux tiroirs, temps plus long que le repère, étape hors airfryer, chiffre que la source ne donne pas. |
| `adaptation` | Comment les quantités de la source ont été ramenées à 2 personnes, et les conversions depuis les mesures américaines. |
| `testee` | `false` tant que Robin ne l'a pas cuisinée. |
| `preuve` | `niveau`, `note`, `avis`, et pour les recettes sans ✅ la `raison`. Quand plusieurs sources sont notées : `sources_notees` et `avis_cumules`. |
| `repere` | L'aliment de `reperes_cuisson.json` auquel la recette est comparée. Absent quand aucun aliment ne correspond. |
| `sources` | Pour chaque source : l'adresse, le site, le titre d'origine, le nombre de portions, la température et le temps tels qu'ils sont écrits sur la page, la note, le nombre d'avis et la date de consultation. |

Les 12 rayons : Fruits et légumes, Boucherie et volaille, Poissonnerie, Charcuterie, Crèmerie et œufs, Épicerie salée, Épicerie sucrée, Épices et condiments, Boulangerie, Surgelés, Rayon frais, Boissons.

## Les allergènes

Chaque fiche porte deux champs, calculés par `allergenes.py` à partir de ses ingrédients (nom et précision), pour les **14 allergènes réglementaires de l'UE** : gluten, crustacés, œufs, poisson, arachide, soja, lait, fruits à coque, céleri, moutarde, sésame, sulfites, lupin, mollusques. L'arachide est comptée à part, jamais dans les fruits à coque.

| Champ | Contenu |
|---|---|
| `allergenes` | Une ligne par allergène trouvé : `allergene`, `statut`, et `ingredients` (ceux qui l'apportent). Liste vide si la recette n'en contient aucun (23 fiches : viande, poisson ou légumes simples, vérifiées une par une). |
| `allergenes_a_relire` | Les cas où la session a hésité, avec la raison. Vide s'il n'y en a pas. 110 fiches en ont au moins un. |

- **« présent »** : l'ingrédient contient l'allergène quelle que soit la marque (farine de blé, feta, œuf, tofu, moutarde…).
- **« selon la marque »** : produit du commerce dont la composition change d'une marque à l'autre (saucisses, boudin, chorizo, pâte feuilletée, bouillon, mélanges d'épices, sauce soja, falafels, chapelure assaisonnée…). Il faut lire l'étiquette du produit acheté. On ne devine pas : on signale.
- Si un ingrédient apporte un allergène « présent » et un autre le même « selon la marque », la recette dit « présent ».
- L'**accompagnement proposé** (champ `accompagnement`, sans quantité) n'est pas compté, car il n'est pas dans la liste de courses. Quand il peut apporter un allergène de plus (pain, pâtes, crème…), c'est écrit dans `allergenes_a_relire` (31 fiches).
- `verifier_banque.py` échoue si une fiche n'a pas ces champs ou s'ils ne correspondent plus à ses ingrédients : après une modification d'ingrédient, relancer `python3 data/recettes/allergenes.py`.
- Les 980 ingrédients différents de la banque ont été relus à l'œil après le calcul : ceux sans allergène (pour attraper un oubli) et ceux avec (pour attraper une fausse alerte, par exemple « beurre pour le moule » lu comme des moules). Le 27/12, le contrôle du socle a trouvé un oubli (« daurades » au pluriel, liste vide) : chaque nom de poisson et de fromage accepte maintenant son pluriel, et un test met chaque ingrédient au singulier et au pluriel pour vérifier qu'aucun allergène ne disparaît. Depuis le second contrôle du socle (27/12), chaque mot-clé des règles reconnaît automatiquement son masculin, son féminin et ses pluriels (« vert » lit vert, verte, verts, vertes), et `verifier_banque.py` échoue si un mot-clé ou un exemple réel (pâte de curry vert, boudins blancs, daurades…) n'est plus reconnu.

| Allergène | Fiches où il est présent | Fiches « selon la marque » seulement |
|---|---|---|
| gluten | 118 | 47 |
| crustacés | 6 | 2 |
| œufs | 61 | 18 |
| poisson | 31 | 3 |
| arachide | 4 | 0 |
| soja | 33 | 14 |
| lait | 127 | 21 |
| fruits à coque | 9 | 5 |
| céleri | 1 | 59 |
| moutarde | 24 | 52 |
| sésame | 20 | 6 |
| sulfites | 28 | 75 |
| lupin | 0 | 0 |
| mollusques | 2 | 1 |

**Cas où la session a hésité** (à relire par un humain avant la sortie) :

- Quenelles nature : la source ne donne pas la composition. Des quenelles nature du commerce sont faites de semoule ou farine de blé, d'œufs, de lait et de beurre : gluten, œufs et lait mis « présent ». (1 fiche(s))
- Sauce Worcestershire « en version végétarienne » : la sauce classique contient de l'anchois. Poisson mis « selon la marque », pas retiré. (1 fiche(s))
- Sauce verte péruvienne : c'est une autre recette de la source, non lue. Ces sauces contiennent souvent mayonnaise et fromage frais : lait et œufs mis « selon la marque ». (1 fiche(s))
- Tortillas et chips de maïs : sans gluten si elles sont 100 % maïs, mais beaucoup de marques ajoutent du blé : gluten « selon la marque ». (2 fiche(s))
- Tortillas « de blé ou de maïs » : le blé est proposé, gluten mis « présent ». (1 fiche(s))
- Gnocchis : farine de blé dans les gnocchis du commerce (gluten « présent ») ; œufs selon la marque. (4 fiche(s))
- Sauce soja : contient du soja ; presque toutes contiennent aussi du blé, sauf le tamari : gluten « selon la marque ». (30 fiche(s))
- Mirin, vin de Shaoxing, cidre : sulfites probables (« présent » pour le cidre, « selon la marque » pour le mirin) ; le Shaoxing est souvent fait avec du blé : gluten « selon la marque ». (6 fiche(s))
- Pesto : le parmesan donne le lait ; les pignons ne sont pas un des 14 allergènes, mais des pestos du commerce ajoutent des noix de cajou : fruits à coque « selon la marque ». (5 fiche(s))
- Flocons d'avoine : l'avoine fait partie des céréales à gluten de la liste UE : gluten « présent ». (1 fiche(s))
- Vinaigre de malt : fait à partir d'orge, gluten mis « présent ». (1 fiche(s))
- Mélange de céréales cuites (Jow) : la marque n'est pas donnée ; ces mélanges ont souvent du blé ou de l'épeautre : gluten « selon la marque ». (1 fiche(s))
- Ingrédient avec une alternative (« ou… ») : les allergènes des deux choix sont comptés (ex. yaourt ou mayonnaise -> œufs). (31 fiche(s))
- Feuilles de nori : ce n'est pas un ingrédient allergène, mais les algues ramassées en mer portent souvent la mention « peut contenir crustacés, mollusques » : mis « selon la marque » (traces, à lire sur le paquet). (1 fiche(s))
- Chutney : le Branston pickle de la source ne contient pas de céleri, mais d'autres chutneys de légumes en mettent : céleri « selon la marque », avec gluten (vinaigre de malt) et moutarde. (2 fiche(s))
- Boudin blanc : la plupart des recettes lient la farce avec des œufs et du lait : œufs ajoutés « selon la marque », comme le reste. (1 fiche(s))
- Pâte de curry thaïe (rouge, verte, jaune) : beaucoup contiennent de la pâte de crevette et parfois de la sauce poisson : crustacés et poisson « selon la marque ». (4 fiche(s))
- Guacamole tout prêt : la recette maison n'a ni lait ni crème, mais des guacamoles du commerce en ajoutent (crème, fromage frais) : lait mis « selon la marque ». (5 fiche(s))
- Lait ou fromage « sans lactose » / lait que la source remplace par une boisson coco : sans lactose ne veut pas dire sans protéines de lait, lait laissé « présent ». (1 fiche(s))

## Les règles suivies

- On garde l'idée du plat, les ingrédients, la température et le temps. Les étapes sont réécrites avec nos mots, au tutoiement. Aucun texte ni aucune photo ne sont repris.
- La température et le temps viennent toujours de la page source. `temperature` et `temps_cuisson` reprennent ceux de la source principale (la première de la liste). Quand la source ne donne pas un réglage, c'est écrit dans `note_cuisson`, sans chiffre inventé.
- Quand deux sources ne donnent pas le même réglage, les deux sont gardées dans `sources` et l'écart est expliqué dans `note_cuisson`.
- Les quantités de la source sont ramenées à 2 personnes. Ce qui ne se coupe pas (un œuf, une gousse d'ail, un poulet entier, un rôti) est gardé entier ou arrondi, et c'est écrit dans `adaptation` (avec « il y aura des restes » quand c'est le cas).
- Les sites américains sont convertis : degrés Fahrenheit (400°F = 200°C, 375°F = 190°C, 350°F = 180°C, 300°F = 150°C), onces et livres en grammes, « cups » en cuillères à soupe (1 tasse = 16 c. à s.). La page d'origine garde ses chiffres dans `sources`.
- Le temps de la source vaut pour ses quantités et son appareil. Avec moitié moins dans le panier ou un airfryer plus puissant, il peut bouger de quelques minutes.

<!-- DÉBUT TABLEAUX (écrits par verifier_banque.py --md) -->

| Famille | Prouvées (10 avis et 4/5) | Sans preuve | Nouveaux dîners | Dîners complets déjà là (72 d'origine) | Total |
|---|---|---|---|---|---|
| Poulet | 25 | 32 | 57 | 3 | 60 |
| Poisson | 11 | 27 | 38 | 3 | 41 |
| Végétarien | 13 | 71 | 84 | 3 | 87 |
| Porc | 11 | 26 | 37 | 1 | 38 |
| Bœuf | 7 | 27 | 34 | 1 | 35 |
| **Total** | **67** | **183** | **250** | **11** | **261** |

Soit 261 dîners complets : de quoi remplir 37 semaines de 7 dîners sans répéter un plat.

Niveaux de preuve : « notée par des cuisiniers » 67, « notée, sous la barre » 77, « aucune » 106.

Sources principales : Marmiton (97), BBC Good Food (44), Jow (33), Skinnytaste (29), Taste of Home (11), Pinch of Nom (8), Jamie Oliver (8), Well Plated (6), CuisineAZ (5), Air Fryer Eats (5), Recipe This (3), Love and Lemons (1).

## Les recettes de la banque

« Preuve » donne le niveau, puis la note et le nombre d'avis lus sur la fiche source. « Face au repère » compare le temps aux autres fiches notées du même aliment (tableau des repères plus bas) ; un tiret veut dire que le plat n'a pas été rattaché à un aliment.

### Poulet

| Recette | Cuisson | Source | Preuve | Face au repère |
|---|---|---|---|---|
| Poulet parmigiana | 180°C · 15 min + 5 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-parmigiana) | ✅ 4,65/5 · 12 avis | dans le repère |
| Gyros de poulet, frites & tzatziki | 200°C puis 180°C · 15 à 20 min + 20 à 25 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-gyros) | ✅ 4,9/5 · 11 avis | dans le repère |
| Poulet à la grecque, courgette, pois chiches & feta | 200°C · 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-greek-chicken/) | ✅ 4,87/5 · 45 avis | — |
| Bol de poulet à la méditerranéenne, semoule perlée & crudités | 190°C · 20 à 25 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-mediterranean-style-chicken-bowl) | ✅ 4,6/5 · 84 avis | dans le repère |
| Poulet laqué miel & soja, pommes de terre croustillantes | 190°C · 8 min + 15 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-sticky-chicken-with-crispy-potatoes) | ✅ 4,15/5 · 80 avis | dans le repère |
| Fajitas de poulet aux poivrons | 190°C · 15 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-chicken-fajitas) | ✅ 4,75/5 · 56 avis | dans le repère |
| Poulet sel & poivre, poivrons & pak choï | 200°C · 15 min + 10 min + 5 min + 2 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-salt-pepper-chicken) | ✅ 4,45/5 · 27 avis | dans le repère |
| Blancs de poulet au bacon, sauce barbecue & cheddar | 190°C · 15 min + 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-hunters-chicken) | ✅ 4,25/5 · 15 avis | plus long que le repère (8 à 20 min) |
| Poulet tikka & naans | 180°C · 15 à 20 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-tikka-kebabs) | ✅ 4,95/5 · 14 avis | dans le repère |
| Hauts de cuisse de poulet laqués soja & balsamique | 200°C · 14 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-asian-glazed-boneless-chicken-thighs/) | ✅ 4,9/5 · 169 avis | dans le repère |
| Escalopes de poulet milanaises & roquette au citron | 200°C · 7 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-milanese/) | ✅ 4,85/5 · 38 avis | dans le repère |
| Hauts de cuisse de poulet croustillants, citron & épices | 200°C · 12 min + 12 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-thighs/) + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-thighs) + [Well Plated](https://www.wellplated.com/air-fryer-chicken-thighs/) | ✅ 4,93/5 · 381 avis | dans le repère |
| Boulettes de dinde à l'asiatique, riz & edamame | 200°C · 8 à 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-asian-meatballs/) | ✅ 4,84/5 · 36 avis | dans le repère |
| Blancs de poulet au paprika, juteux & dorés | 190°C · 6 min + 2 à 8 min | [Well Plated](https://www.wellplated.com/air-fryer-chicken-breast/) + [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-breast/) + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-chicken-breasts) | ✅ 4,7/5 · 852 avis | — |
| Aiguillettes de poulet panées au citron | 200°C · 5 à 6 min + 5 à 6 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-tenders/) | ✅ 4,9/5 · 227 avis | — |
| Burger de poulet croustillant, mayo sriracha & cornichons | 190°C · 15 à 18 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-sandwich/) | ✅ 4,69/5 · 122 avis | — |
| Poulet rôti entier au paprika & herbes | 180°C puis 200°C · 30 min + 10 min + 10 à 15 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-roast-chicken) + [Skinnytaste](https://www.skinnytaste.com/air-fryer-rotisserie-chicken/) | ✅ 4,7/5 · 65 avis | — |
| Blanc de dinde rôti sur l'os, épices à volaille | 180°C · 20 min + 30 à 40 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-turkey-breast/) + [Well Plated](https://www.wellplated.com/air-fryer-turkey-breast/) | ✅ 4,98/5 · 67 avis | — |
| Bouchées de poulet marinées à l'italienne | 200°C · 12 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-chicken-bites/) | ✅ 4,78/5 · 54 avis | — |
| Mini pains de viande à la dinde & courgette | 180°C · 15 min + 5 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-turkey-meatloaf/) | ✅ 4,73/5 · 43 avis | — |
| Blanc de poulet sur l'os mariné au babeurre & fines herbes | 150°C puis 180°C · 10 min + 30 à 35 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-herbed-buttermilk-chicken-breast/) | ✅ 4,84/5 · 36 avis | — |
| Hauts de cuisse de poulet marinés au yaourt & épices cajun | 200°C · 14 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-boneless-chicken-thighs/) | ✅ 5,0/5 · 29 avis | — |
| Pilons de poulet au paprika fumé & cassonade | 200°C · 10 min + 8 min | [Well Plated](https://www.wellplated.com/air-fryer-chicken-legs/) | ✅ 4,61/5 · 84 avis | — |
| Blancs de poulet roulés dans le lard | 190°C puis 200°C · 6 min + 6 min + 1 min | [Skinnytaste](https://www.skinnytaste.com/bacon-wrapped-air-fryer-chicken-breast/) | ✅ 4,66/5 · 20 avis | — |
| Sandwichs aux boulettes de poulet, sauce tomate & mozzarella | 200°C · 8 à 10 min + 1 min + 1 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-meatball-subs/) + [Well Plated](https://www.wellplated.com/air-fryer-meatballs/) | ✅ 4,92/5 · 12 avis | — |
| Blancs de poulet rôtis, fenouil & pois chiches | 200°C · 20 à 25 min | [CuisineAZ](https://www.cuisineaz.com/recettes/blancs-de-poulet-rotis-au-fenouil-et-pois-chiches-minceur-au-airfryer-117376.aspx) | ⚠️ 4,7/5 · 12 avis | — |
| Burgers de poulet pané au gochujang & salade croquante | 200°C · 16 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/chicken/air-fryer-gochujang-chicken-burgers/) | ⚠️ 5,0/5 · 6 avis | — |
| Blancs de poulet farcis façon fajitas & cheddar | 190°C · 6 min + 6 à 8 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-fajita-stuffed-chicken/) | ⚠️ 5,0/5 · 2 avis | — |
| Blancs de poulet citron, feta & origan | 200°C · 20 à 25 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-lemon-feta-chicken/) | ⚠️ 5,0/5 · 1 avis | — |
| Poulet entier rôti aux épices à volaille & romarin | 160°C · 35 min + 10 à 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-roti-au-airfryer_536732.aspx) | ⚠️ 5,0/5 · 1 avis | — |
| Pilons de poulet panés, marinés au yaourt & paprika | 180°C · 20 à 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-frit-au-airfryer_536747.aspx) | ⚠️ 5,0/5 · 1 avis | — |
| Cuisses de poulet rôties, butternut & patate douce | 200°C · 30 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cuisses-de-poulet-et-petits-legumes-au-airfryer_538204.aspx) | aucun avis | — |
| Poulet basquaise | 180°C · 20 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-basquaise-au-airfryer_538208.aspx) | aucun avis | — |
| Poulet au curry vert & lait de coco | 180°C · 5 min + 15 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-poulet-au-curry-au-airfryer_538446.aspx) | aucun avis | — |
| Brochettes de poulet mariné aux poivrons | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_brochettes-de-poulet-au-airfryer_537901.aspx) | aucun avis | — |
| Poivrons farcis au poulet & parmesan | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_poivrons-farcis-au-poulet-au-airfryer_537429.aspx) | aucun avis | — |
| Poulet croustillant à la coréenne | 200°C · 13 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-frit-a-la-coreenne-au-airfryer_538224.aspx) | aucun avis | — |
| Escalopes de dinde panées au paprika | 200°C · 5 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_escalopes-de-dinde-panees-au-airfryer_536782.aspx) | aucun avis | — |
| Boulettes de dinde, carottes rôties & pois chiches | 180°C · 16 min | [Marmiton](https://www.marmiton.org/recettes/recette_boulettes-de-dinde-aux-carottes-au-airfryer_538108.aspx) | aucun avis | — |
| Aiguillettes de poulet, champignons & carottes au cumin | 180°C · 10 min + 6 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_aiguillettes-de-poulet-au-airfryer_537887.aspx) | aucun avis | — |
| Coquelet rôti au citron confit & herbes | 200°C · 50 min | [Marmiton](https://www.marmiton.org/recettes/recette_coquelet-roti-au-citron-et-aux-herbes-au-airfryer_537351.aspx) | aucun avis | — |
| Cordons bleus de poulet maison | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_cordons-bleus-au-airfryer_536990.aspx) | aucun avis | — |
| Escalopes de dinde à la crème & moutarde | 190°C · 6 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_escalope-de-dinde-a-la-creme-au-airfryer_537162.aspx) | aucun avis | — |
| Paprikash de poulet & spaetzle | 180°C · 30 min (spaetzle : 15 min en même temps) | [Marmiton](https://www.marmiton.org/recettes/recette_paprikash-de-poulet-et-spaetzle-au-airfryer_538223.aspx) | aucun avis | — |
| Paupiettes de poulet aux champignons & carotte | 160°C · 30 min | [Marmiton](https://www.marmiton.org/recettes/recette_paupiette-de-poulet-au-airfryer_537134.aspx) | aucun avis | — |
| Pintade au cidre & lardons | 160°C et 180°C · 8 min + 3 min + 20 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_pintade-au-cidre-au-airfryer_537778.aspx) | aucun avis | — |
| Tajine de poulet aux olives | 180°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_tajine-de-poulet-aux-olives-au-airfryer_536823.aspx) | aucun avis | — |
| Aiguillettes de canard caramélisées miel & balsamique | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_aiguillettes-de-canard-caramelisees-au-airfryer_537137.aspx) | aucun avis | — |
| Suprêmes de pintade à l'orange & dés de butternut | 180°C · 20 min + 5 min + 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_supremes-de-pintade-au-airfryer_537777.aspx) | aucun avis | — |
| Batbouts farcis au poulet épicé & poivrons | 180°C et 200°C · 18 min (légumes : 12 min en même temps) + 8 à 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_batbouts-farcis-au-poulet-et-aux-legumes-au-airfryer_538260.aspx) | aucun avis | — |
| Burgers de poulet sel & poivre, salade croquante & mayo sriracha | 180°C · 10 à 15 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-salt-and-pepper-chicken-burgers/) | aucun avis | — |
| Rôti de dinde au paprika & thym | 180°C · 45 à 50 min | [Marmiton](https://www.marmiton.org/recettes/recette_roti-de-dinde-au-airfryer_536741.aspx) | aucun avis | — |
| Pilons de poulet marinés soja, miel & romarin | 200°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_pilon-de-poulet-airfryer_539367.aspx) | aucun avis | — |
| Filets de dinde grillés, marinade ail, romarin & paprika | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-dinde-grille-au-airfryer_537136.aspx) | aucun avis | — |
| Magret de canard laqué miel & vinaigre balsamique | 200°C · 7 min + 8 min | [Marmiton](https://www.marmiton.org/recettes/recette_magret-de-canard-caramelise-au-airfryer_538461.aspx) | aucun avis | — |
| Tenders de poulet en double panure, paprika & herbes | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_tenders-de-poulet-croustillants-au-airfryer_537329.aspx) | aucun avis | — |
| Pintade rôtie, champignons & châtaignes | 180°C · 45 min + 5 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_pintade-au-airfryer_537751.aspx) | aucun avis | — |

### Poisson

| Recette | Cuisson | Source | Preuve | Face au repère |
|---|---|---|---|---|
| Tacos de poisson épicé, chou rouge & avocat | 180°C · 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-fish-tacos) | ✅ 4,45/5 · 16 avis | dans le repère |
| Gratin de pâtes au thon & mozzarella | 190°C puis 170°C · 3 min + 5 min + 5 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-tuna-pasta-bake) | ✅ 4,2/5 · 41 avis | — |
| Bol de riz au saumon laqué, edamame & concombre | 175°C · 5 à 7 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/sticky-air-fryer-salmon-rice-bowl) | ✅ 4,75/5 · 71 avis | dans le repère |
| Crevettes kung pao aux cacahuètes | 200°C · 6 à 8 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-kung-pao-style-peanut-prawns) | ✅ 4,9/5 · 11 avis | dans le repère |
| Saumon glacé érable & soja | 200°C · 7 à 8 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-salmon-with-maple-soy-glaze/) + [Well Plated](https://www.wellplated.com/air-fryer-salmon/) + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-salmon) | ✅ 4,93/5 · 210 avis | dans le repère |
| Crevettes cajun, saucisse fumée & courgettes | 200°C · 8 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-cajun-shrimp-dinner/) | ✅ 4,93/5 · 157 avis | dans le repère |
| Bouchées de saumon aux épices cajun | 200°C · 5 à 7 min | [Skinnytaste](https://www.skinnytaste.com/blackened-air-fryer-salmon-bites/) | ✅ 4,96/5 · 126 avis | dans le repère |
| Croquettes de saumon à l'aneth | 200°C · 8 à 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-salmon-patties/) | ✅ 4,92/5 · 48 avis | — |
| Bâtonnets de cabillaud panés, sauce tartare au yaourt | 200°C · 8 min | [Skinnytaste](https://www.skinnytaste.com/fish-sticks-in-air-fryer/) | ✅ 4,75/5 · 24 avis | dans le repère |
| Saumon piment & citron vert | 200°C · 6 à 8 min | [Skinnytaste](https://www.skinnytaste.com/chili-lime-air-fryer-salmon/) | ✅ 4,98/5 · 37 avis | — |
| Burger de saumon pané, mayo citron & câpres | 200°C · 8 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-salmon-sandwich/) | ✅ 4,91/5 · 11 avis | — |
| Cabillaud rôti au paprika & haricots verts | 200°C · 10 à 12 min | [CuisineAZ](https://www.cuisineaz.com/recettes/cabillaud-roti-aux-haricots-verts-minceur-au-airfryer-117375.aspx) + [Marmiton](https://www.marmiton.org/recettes/recette_dos-de-cabillaud-au-airfryer_536735.aspx) | ⚠️ 4,8/5 · 12 avis | — |
| Fish and chips | 200°C · 18 à 22 min + 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-fish-chips) + [Marmiton](https://www.marmiton.org/recettes/recette_fish-and-chips-au-airfryer_536760.aspx) | ⚠️ 4,85/5 · 7 avis | — |
| Crevettes au curry rouge & lait de coco | 180°C · 15 min | [CuisineAZ](https://www.cuisineaz.com/recettes/crevettes-au-curry-et-lait-de-coco-au-airfryer-122040.aspx) | ⚠️ 5,0/5 · 12 avis | — |
| Sardines grillées & légumes du soleil | 200°C · 10 min + 5 min | [CuisineAZ](https://www.cuisineaz.com/recettes/sardines-aux-legumes-minceur-au-airfryer-120655.aspx) | ⚠️ 5,0/5 · 13 avis | — |
| Poisson blanc au jambon cru, haricots blancs à l'ail & épinards | 200°C · 5 min + 10 min + 10 min + 2 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/fish/air-fryer-prosciutto-baked-fish/) | ⚠️ 4,33/5 · 9 avis | — |
| Saumon farci aux herbes, légumes verts & salsa de poivrons | 200°C · 20 min + 4 min + 8 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/salmon/air-fryer-crispy-herb-stuffed-salmon/) | ⚠️ 4,67/5 · 3 avis | — |
| Saumon sur lit de pommes de terre croustillantes au thym & asperges | 180°C puis 190°C · 15 min + 10 min + 10 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/fish/air-fryer-salmon-with-crispy-potatoes/) | ⚠️ 4,5/5 · 2 avis | — |
| Cabillaud mariné à l'italienne, curry & paprika | 190°C · 8 à 10 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-cod/) | ⚠️ 5,0/5 · 3 avis | — |
| Saumon teriyaki caramélisé | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-teriyaki-tendre-et-caramelise-au-airfryer_538063.aspx) | aucun avis | — |
| Filets de maquereau & brocoli rôti à l'ail | 190°C puis 180°C · 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filets-de-maquereau-au-airfryer_537885.aspx) | aucun avis | — |
| Daurade grillée citron & thym | 200°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_daurade-grillee-au-airfryer_536992.aspx) | aucun avis | — |
| Gnocchis aux crevettes & pesto de courgette | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_gnocchis-aux-crevettes-au-airfryer_538236.aspx) | aucun avis | — |
| Saumon à la toscane, épinards & tomates séchées | 180°C · 6 min + 3 min + 4 min + 2 min + 2 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-a-la-toscane-au-airfryer_537425.aspx) | aucun avis | — |
| Bar en papillote de courgettes & pamplemousse rôti au miel | 200°C puis 180°C · 15 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_bar-aux-courgettes-et-au-pamplemousse-cuit-au-airfryer_538251.aspx) | aucun avis | — |
| Bricks au thon, fromage frais & persil | 180°C · 9 min | [Marmiton](https://www.marmiton.org/recettes/recette_bricks-au-thon-au-airfryer_536824.aspx) | aucun avis | — |
| Calamars à la romaine | 190°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_calamars-a-la-romaine-a-l-airfryer_536819.aspx) | aucun avis | — |
| Crevettes caramélisées sauce yakitori | 200°C · 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_crevettes-caramelisees-au-airfryer_537138.aspx) | aucun avis | — |
| Filets de bar à l'ail, échalote & persil | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-bar-au-airfryer_536799.aspx) | aucun avis | — |
| Filets de merlan aux herbes de Provence & citron | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-merlan-au-airfryer_537160.aspx) | aucun avis | — |
| Cabillaud en croûte d'herbes & butternut Hasselback | 180°C · 20 à 25 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filets-de-poisson-en-croute-et-butternut-au-airfryer_538103.aspx) | aucun avis | — |
| Moules marinière | 180°C · 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_moules-a-la-mariniere-au-airfryer_537330.aspx) | aucun avis | — |
| Papillotes de cabillaud, carottes & tomates cerises | 180°C · 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_papillote-de-poisson-au-airfryer_537173.aspx) | aucun avis | — |
| Tarte thon-tomate à la moutarde | 180°C · 20 à 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_tarte-thon-tomate-croustillante-au-airfryer_538456.aspx) | aucun avis | — |
| Burgers de cabillaud pané, roquette & sauce tartare | 180°C · 10 min + 10 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-crispy-fish-burgers/) | aucun avis | — |
| Po'boys aux crevettes épicées & rémoulade de céleri | 190°C · 7 à 9 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-spiced-shrimp-po-boys-with-celeriac-remoulade) | aucun avis | — |
| Batbouts farcis au thon, olives & œuf dur | 200°C · 2 min + 2 min | [Marmiton](https://www.marmiton.org/recettes/recette_batbouts-farcis-au-thon-au-airfryer_538405.aspx) | aucun avis | — |
| Filets de merlu au beurre d'ail & persil | 180°C · 9 min + 1 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-poisson-grille-au-airfryer_537431.aspx) | aucun avis | — |

### Végétarien

| Recette | Cuisson | Source | Preuve | Face au repère |
|---|---|---|---|---|
| Patates douces rôties, yaourt au tahini & ail confit | 200°C · 35 min + 15 min + 5 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sweet-potato-jackets-with-tahini-yogurt) | ✅ 4,35/5 · 11 avis | — |
| Wraps de halloumi aux épices shawarma, chou rouge & carotte | 200°C · 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-shawarma-spiced-halloumi-wraps) | ✅ 4,7/5 · 38 avis | dans le repère |
| Falafels aux herbes | 180°C · 14 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-falafel/) | ✅ 4,68/5 · 78 avis | dans le repère |
| Tofu croustillant au curry, sauce cacahuète & riz de chou-fleur | 190°C · 12 à 14 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-peanut-curry-tofu/) | ✅ 4,72/5 · 35 avis | dans le repère |
| Tacos de chou-fleur rôti & oignons rouges marinés | 200°C · 12 à 15 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-roasted-cauliflower-tacos/) | ✅ 4,94/5 · 15 avis | dans le repère |
| Feuilletés filo épinards & feta | 180°C · 12 à 14 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-spinach-feta-filo-parcels) | ✅ 4,45/5 · 15 avis | — |
| Poêlée de patate douce rôtie, poivron & œuf au plat | 200°C · 15 à 20 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-sweet-potato-hash) | ✅ 4,0/5 · 33 avis | — |
| Pommes de terre au four à la peau croustillante | 200°C · 40 à 50 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-baked-potatoes) + [Skinnytaste](https://www.skinnytaste.com/air-fryer-baked-potato/) + [Well Plated](https://www.wellplated.com/air-fryer-baked-potato/) | ✅ 4,3/5 · 103 avis | dans le repère |
| Galettes de maïs | 200°C · 12 à 15 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sweetcorn-fritters) | ✅ 4,0/5 · 16 avis | — |
| Tofu croustillant soja & érable | 200°C · 9 min + 2 à 4 min | [Well Plated](https://www.wellplated.com/air-fryer-tofu/) | ✅ 4,79/5 · 90 avis | — |
| Tomates cerises rôties, burrata & roquette | 200°C · 10 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-burst-tomato-burrata-caprese-salad/) | ✅ 4,94/5 · 15 avis | — |
| Croque végétarien cheddar & gruyère, moutarde au yaourt | 180°C · 4 à 6 min + 3 à 4 min | [Well Plated](https://www.wellplated.com/air-fryer-grilled-cheese/) | ✅ 4,9/5 · 19 avis | — |
| Halloumi grillé au paprika fumé | 200°C · 8 min + 2 à 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-halloumi) | ✅ 4,75/5 · 27 avis | — |
| Curry de patate douce & pois chiches | 200°C · 15 min + 5 min + 2 min + 4 à 5 min + 8 à 12 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-veggie-curry) | ⚠️ 3,55/5 · 7 avis | — |
| Cocotte de saucisses végétales & haricots blancs | 180°C · 5 min + 5 min + 20 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-veggie-sausage-casserole) | ⚠️ 5,0/5 · 3 avis | — |
| Bricks ricotta & épinards | 180°C · 10 min | [CuisineAZ](https://www.cuisineaz.com/recettes/bricks-legeres-a-la-ricotta-et-aux-epinards-au-airfryer-117372.aspx) | ⚠️ 5,0/5 · 11 avis | — |
| Macaroni au cheddar gratinés | 180°C · 15 à 20 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-mac-cheese) | ⚠️ 4,75/5 · 4 avis | — |
| Chou-fleur du général Tso & riz | 200°C · 10 à 12 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-general-tso-s-cauliflower/) | ⚠️ 5,0/5 · 1 avis | — |
| Riz frit aux petits pois, carotte & œufs brouillés | 180°C · 8 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_riz-frit-au-airfryer_536828.aspx) | ⚠️ 4,5/5 · 2 avis | — |
| Tortellini crémeux au curry, coco & épinards | 200°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tortellini-au-curry-et-lait-de-coco-au-air-fryer-926eklrohoy8034610t1) | ⚠️ 4,1/5 · 137 avis | — |
| Patate douce garnie au pesto, œuf cocotte & feta | 200°C puis 180°C · 30 à 35 min + 5 à 6 min | [Jow](https://jow.fr/recipes/oeuf-cocotte-et-patate-douce-au-air-fryer-95sg4zbvc5x1hgv60gpv) | ⚠️ 4,2/5 · 88 avis | — |
| Ramequins d'œufs à la crème, pesto & tomates séchées | 200°C · 6 min | [Jow](https://jow.fr/recipes/oeufs-cocotte-a-l-italienne-au-air-fryer-925w4mik5mfk02tt0o34) | ⚠️ 4,6/5 · 80 avis | — |
| Ravioles dorées, crème de feta & salade concombre-tomate | 200°C · 6 à 8 min | [Jow](https://jow.fr/recipes/ravioles-croustillantes-au-air-fryer-et-creme-de-feta-95gah2l837d22sut13ov) | ⚠️ 4,1/5 · 71 avis | — |
| Pommes de terre rôties aux tomates cerises & parmesan, œuf mollet | 200°C · 15 à 20 min + 10 min | [Jow](https://jow.fr/recipes/oeuf-mollet-et-pommes-de-terre-a-l-italienne-au-air-fryer-93ywcyg8f1ne1teu0o14) | ⚠️ 4,2/5 · 70 avis | — |
| Petit fromage crémeux pané & grenailles rôties | 200°C · 20 min + 15 à 17 min | [Jow](https://jow.fr/recipes/caprice-des-dieux-pane-et-pommes-grenailles-au-air-fryer-97bk9vat0pzreyfs0haz) | ⚠️ 4,8/5 · 67 avis | — |
| Gnocchis gratinés à l'aubergine, tomate & câpres | 200°C · 10 à 12 min + 7 à 8 min | [Jow](https://jow.fr/recipes/gnocchi-gratines-facon-caponata-au-air-fryer-95x4kwjv2hzy7oqr10x9) | ⚠️ 4,1/5 · 49 avis | — |
| Potimarron & pommes de terre rôtis, salade balsamique & œuf mollet | 200°C · 15 min + 10 à 15 min | [Jow](https://jow.fr/recipes/salade-de-legumes-rotis-au-air-fryer-et-oeuf-mollet-938jfij3ljvk02u10hv1) | ⚠️ 4,5/5 · 42 avis | — |
| Patates douces rôties farcies haricots rouges, maïs & guacamole | 200°C · 30 à 35 min | [Jow](https://jow.fr/recipes/patates-douces-au-air-fryer-facon-tex-mex-97af16hk0win2hzh0fa7) | ⚠️ 4,2/5 · 34 avis | — |
| Rigatoni à la sicilienne, aubergine rôtie & ricotta | 200°C · 10 à 12 min + 5 min | [Jow](https://jow.fr/recipes/pates-a-la-norma-au-air-fryer-944ue1f4a5m28d7x16xe) | ⚠️ 4,5/5 · 33 avis | — |
| Tortilla croustillante aux trois fromages | 180°C · 5 min | [Jow](https://jow.fr/recipes/tortilla-facon-pizza-3-fromages-au-air-fryer-96ec9pujjl2qksum10vl) | ⚠️ 4,9/5 · 31 avis | — |
| Bouchées de feta panée, tomates cerises & concombre | 190°C · 10 min | [Jow](https://jow.fr/recipes/salade-de-feta-panee-au-air-fryer-95sg7g0rc5x1hgv60skk) | ⚠️ 4,6/5 · 27 avis | — |
| Feta en croûte de brick au miel & salade balsamique | 200°C · 8 à 10 min | [Jow](https://jow.fr/recipes/croustillants-de-feta-au-air-fryer-et-salade-9ade96uwcojm7re91aj5) | ⚠️ 4,2/5 · 26 avis | — |
| Brochettes de légumes au paprika fumé & salade verte | 200°C · 8 à 10 min | [Jow](https://jow.fr/recipes/brochettes-vege-au-air-fryer-et-salade-95c33s19ceoj31160kk4) | ⚠️ 4,8/5 · 23 avis | — |
| Tartes rustiques oignon rouge, chèvre & confiture de figue | 180°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tartelettes-aux-oignons-chevre-et-figue-au-air-fryer-983t65l16o7k7rjg0jbz) | ⚠️ 5,0/5 · 19 avis | — |
| Ratatouille rôtie, céréales & œuf mollet | 180°C · 20 min + 10 min | [Jow](https://jow.fr/recipes/oeuf-mollet-et-ratatouille-au-air-fryer-93uwc0tgenhc032x0i6h) | ⚠️ 4,2/5 · 18 avis | — |
| Patates douces entières gratinées au roquefort & noix | 200°C · 30 à 35 min + 10 min | [Jow](https://jow.fr/recipes/patates-douces-au-roquefort-au-air-fryer-98lelhhn2woumgqk0jpw) | ⚠️ 4,7/5 · 18 avis | — |
| Rondelles de patate douce au chèvre, miel & romarin | 200°C · 20 min + 10 min | [Jow](https://jow.fr/recipes/patate-douce-chevre-et-miel-au-air-fryer-99i2m4kt8aff72ba0e0x) | ⚠️ 4,5/5 · 17 avis | — |
| Semoule, carottes rôties & chèvres panés au tzatziki | 200°C · 15 à 20 min | [Jow](https://jow.fr/recipes/bowl-chevre-pane-et-carottes-roties-au-air-fryer-99tcfqpufeas5qz909o1) | ⚠️ 4,9/5 · 15 avis | — |
| Quinoa, concombre & tofu croustillant, sauce cacahuète-soja | 200°C · 10 à 12 min | [Jow](https://jow.fr/recipes/bowl-quinoa-concombre-et-tofu-au-air-fryer-95si3sfd9dffdvq519qz) | ⚠️ 3,9/5 · 15 avis | — |
| Œufs cocotte aux épinards, feta & mouillettes | 200°C · 6 min | [Jow](https://jow.fr/recipes/oeuf-cocotte-epinards-et-feta-au-air-fryer-993lfu6k59c74jud115n) | ⚠️ 4,4/5 · 12 avis | — |
| Nouilles sautées brocoli-carotte & tofu croustillant | 200°C · 10 à 12 min | [Jow](https://jow.fr/recipes/nouilles-sautees-aux-legumes-et-tofu-crispy-au-air-fryer-9by2bobwjhbmm4ay0wq2) | ⚠️ 4,2/5 · 11 avis | — |
| Buddha bowl au chèvre pané, patate douce & quinoa | 200°C · 20 min | [Jow](https://jow.fr/recipes/buddha-bowl-au-chevre-pane-et-patates-douces-au-air-fryer-99lo0k1v361599430yso) | ⚠️ 4,3/5 · 10 avis | — |
| Potimarron gratiné à la fourme d'Ambert | 200°C · 25 à 30 min | [Jow](https://jow.fr/recipes/potimarron-a-la-fourme-d-ambert-au-air-fryer-98hche297ho39p2r0i7y) | ⚠️ 3,7/5 · 10 avis | — |
| Salade tiède de patate douce, feta & noix de pécan | 200°C · 20 min | [Jow](https://jow.fr/recipes/salade-de-patate-douce-rotie-au-air-fryer-98zj0h3g2ghxjaz60z1z) | ⚠️ 4,8/5 · 10 avis | — |
| Palets de légumes croustillants, salade mozzarella & pesto | 200°C · 10 min | [Jow](https://jow.fr/recipes/palets-vege-express-au-air-fryer-et-salade-99i34u5p8aff72ba125y) | ⚠️ 4,7/5 · 9 avis | — |
| Assiette taboulé, falafels & carottes rôties au cumin | 200°C · 15 à 20 min | [Jow](https://jow.fr/recipes/taboule-carottes-roties-au-air-fryer-et-sauce-yaourt-9ad9cjie02qr3e4e08mh) | ⚠️ 4,8/5 · 9 avis | — |
| Brick croustillante chèvre, poire & pistaches | 180°C · 10 min | [Jow](https://jow.fr/recipes/brick-chevre-et-poire-au-air-fryer-98tn3pj9563y85aq15ts) | ⚠️ 4,9/5 · 8 avis | — |
| Bowl patate douce, pois chiches croustillants & houmous | 200°C · 20 à 25 min | [Jow](https://jow.fr/recipes/bowl-houmous-et-legumes-rotis-au-air-fryer-999zfjy8453baikh0sd9) | ⚠️ 4,1/5 · 7 avis | — |
| Samoussas chèvre frais, tomates séchées & miel | 200°C · 7 min | [Jow](https://jow.fr/recipes/samoussas-chevre-et-tomates-sechees-au-air-fryer-98zign0s2ghxjaz50nid) | ⚠️ 4,7/5 · 7 avis | — |
| Tartelettes feuilletées courgette, pesto & cabécou | 180°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tartelette-courgette-pesto-et-cabecou-au-air-fryer-9adb1r2g1wi5di7x0zc9) | ⚠️ 4,7/5 · 6 avis | — |
| Tartelettes rustiques tomates cerises, pesto & feta | 180°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tartelette-pesto-tomates-au-air-fryer-et-salade-9a684vqa4kbohenn103x) | ⚠️ 4,8/5 · 6 avis | — |
| Salade de feta panée & salmorejo | 190°C · 10 min | [Jow](https://jow.fr/recipes/salade-de-feta-panee-au-air-fryer-et-salmorejo-9aiei4uq1ucqifp706lp) | ⚠️ 4,2/5 · 11 avis | — |
| Nachos gratinés aux haricots noirs & salsa de tomate fraîche | 200°C · 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-nachos) | ⚠️ 4,6/5 · 5 avis | — |
| Pizza express à la pâte au yaourt, sauce tomate & deux fromages | 210°C · 4 à 6 min + 1 min + 6 à 8 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pizza) | ⚠️ 4,5/5 · 2 avis | — |
| Aubergines panées au parmesan, pâtes & sauce tomate | 190°C · 17 à 20 min | [Love and Lemons](https://www.loveandlemons.com/air-fryer-eggplant/) | ⚠️ 4,87/5 · 73 avis | — |
| Tacos de champignons portobello | 180°C · 9 à 11 min | [Air Fryer Eats](https://airfryereats.com/air-fryer-mushroom-tacos/) | ⚠️ 5,0/5 · 5 avis | — |
| Bowl de chou-fleur épicé, riz, maïs & sauce crémeuse au citron vert | 190°C · 12 à 14 min | [Air Fryer Eats](https://airfryereats.com/airfryertacosbowls/) | ⚠️ 5,0/5 · 6 avis | — |
| Patates douces farcies à la salsa de haricots noirs & maïs | 200°C · 35 à 40 min | [Air Fryer Eats](https://airfryereats.com/mexican-sweet-potatoes/) | ⚠️ 5,0/5 · 2 avis | — |
| Tostadas croustillantes aux haricots noirs & fromage fondu | 200°C · 4 min + 1 à 2 min | [Air Fryer Eats](https://airfryereats.com/air-fryer-tostadas/) | ⚠️ 5,0/5 · 4 avis | — |
| Burritos riz, haricots frits & fromage | 200°C · 5 à 8 min | [Air Fryer Eats](https://airfryereats.com/air-fryer-burrito/) | ⚠️ 5,0/5 · 5 avis | — |
| Salade grecque au halloumi grillé & roquette | 180°C · 6 min | [Recipe This](https://recipethis.com/air-fryer-halloumi-greek-salad/) | ⚠️ 5,0/5 · 1 avis | — |
| Galette de purée & chou au cheddar (bubble & squeak) | 180°C puis 200°C · 8 min + 4 min | [Recipe This](https://recipethis.com/leftovers-bubble-squeak-in-the-air-fryer/) | ⚠️ 4,6/5 · 5 avis | — |
| Quesadillas haricots noirs, maïs & cheddar | 180°C puis 200°C · 4 min + 2 min | [Recipe This](https://recipethis.com/air-fryer-quesadilla/) | ⚠️ 5,0/5 · 3 avis | — |
| Falafels maison | 180°C · 18 min | [Marmiton](https://www.marmiton.org/recettes/recette_falafels-au-airfryer_537793.aspx) + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-falafel) | aucun avis | — |
| Aubergines façon parmigiana | 210°C puis 200°C · 15 min + 8 min + 3 min | [Marmiton](https://www.marmiton.org/recettes/recette_aubergines-parmigiana-express-au-airfryer_537433.aspx) | aucun avis | — |
| Moussaka végétarienne à la feta | 180°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_moussaka-vegetarienne-savoureuse-et-legere-au-airfryer_538065.aspx) | aucun avis | — |
| Gnocchis croustillants au parmesan & sauce tomate | 200°C et 190°C · 15 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_gnocchis-rotis-au-parmesan-et-sauce-tomate-au-airfryer_538227.aspx) | aucun avis | — |
| Chakchouka aux œufs | 180°C · 10 min + 5 à 7 min + 3 à 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_chakchouka-inratable-au-airfryer_538064.aspx) | aucun avis | — |
| Fajitas aux légumes grillés & haricots rouges | 180°C · 15 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_fajitas-legeres-aux-legumes-au-airfryer_538030.aspx) | aucun avis | — |
| Quiche sans pâte courgette & feta | 170°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_quiche-sans-pate-courgette-et-feta-au-airfryer_537352.aspx) | aucun avis | — |
| Aubergines façon pizza margherita | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_aubergines-facon-pizza-margherita-au-airfryer_538936.aspx) | aucun avis | — |
| Avocat grillé aux pois chiches rôtis & sauce tahini | 200°C · 5 min + 7 min | [Marmiton](https://www.marmiton.org/recettes/recette_avocat-grille-aux-pois-chiches-rotis-au-airfryer_536930.aspx) | aucun avis | — |
| Galettes de courgette, carotte & pomme de terre à la feta | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_galettes-de-legumes-et-feta-au-airfryer_538644.aspx) | aucun avis | — |
| Gratin de chou-fleur au parmesan & paprika fumé | 180°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_gratin-de-chou-fleur-au-airfryer_537426.aspx) | aucun avis | — |
| Quenelles gratinées à la béchamel | 180°C puis 200°C · 10 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_quenelles-gratinees-a-la-bechamel-au-airfryer_537355.aspx) | aucun avis | — |
| Mont d'Or chaud à l'ail & au vin blanc | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_mont-d-or-au-airfryer_537767.aspx) | aucun avis | — |
| Chou-fleur katsu, sauce curry maison | 180°C · 10 à 12 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-cauliflower-katsu/) | aucun avis | — |
| Mini Kyivs de tofu à l'ail & au persil | 180°C · 10 à 15 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-mini-tofu-kyivs/) | aucun avis | — |
| Curry de chou-fleur rôti & rotis coco-oignon | 190°C puis 200°C · 15 min + 4 à 6 min + 8 à 10 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/vegetables/air-fryer-cauliflower-curry/) | aucun avis | — |
| Pâtes à la feta rôtie & tomates cerises | 200°C · 15 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/pasta/air-fryer-feta-and-tomato-pasta/) | aucun avis | — |
| Burgers de haricots noirs | 190°C · 3 à 4 min + 3 à 4 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-black-bean-veggie-burgers/) | aucun avis | — |
| Pommes de terre au four façon turque, chou rouge & maïs | 200°C · 15 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-turkish-style-baked-potato/) | aucun avis | — |
| Nouilles udon à l'aubergine laquée & pak choï | 200°C · 15 min + 5 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/aubergine/air-fryer-sticky-aubergine-noodles/) | aucun avis | — |
| Tacos de patate douce & haricots noirs, salsa de pastèque | 180°C · 30 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/beans/air-fryer-sweet-potato-black-bean-tacos/) | aucun avis | — |

### Porc

| Recette | Cuisson | Source | Preuve | Face au repère |
|---|---|---|---|---|
| Côtes de porc panées croustillantes | 200°C · 12 min | [Skinnytaste](https://www.skinnytaste.com/crispy-breaded-pork-chops-in-the-air-fryer/) | ✅ 4,88/5 · 165 avis | dans le repère |
| Côtes de porc miel & moutarde en croûte de panko | 200°C · 10 à 12 min | [Skinnytaste](https://www.skinnytaste.com/honey-mustard-air-fryer-pork-chops/) | ✅ 4,89/5 · 34 avis | dans le repère |
| Filet mignon de porc lardé | 200°C · 20 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-bacon-wrapped-pork-tenderloin/) | ✅ 4,83/5 · 47 avis | dans le repère |
| Côtes de porc aux épices & parmesan | 190°C · 5 min + 5 à 8 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pork-chops) + [Well Plated](https://www.wellplated.com/air-fryer-pork-chops/) | ✅ 4,25/5 · 33 avis | dans le repère |
| Koftas de porc & pomme de terre, salade de boulgour | 190°C · 15 à 18 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-pork-potato-kofte) | ✅ 4,3/5 · 24 avis | plus long que le repère (7 à 12 min) |
| Frittata au bacon & cheddar | 200°C puis 170°C · 5 à 7 min + 8 à 12 min + 1 à 2 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-loaded-frittata-with-bacon-cheddar) | ✅ 4,4/5 · 13 avis | — |
| Croque au jambon, cheddar & moutarde | 190°C · 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-cheese-ham-toastie) | ✅ 4,5/5 · 46 avis | — |
| Rôti de porc à la couenne croustillante | 210°C puis 160°C · 20 min + 40 à 50 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pork-joint) | ✅ 4,8/5 · 36 avis | — |
| Poitrine de porc rôtie, peau croustillante à l'ail | 200°C puis 180°C · 30 min + 20 à 30 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pork-belly) | ✅ 4,6/5 · 36 avis | — |
| Filet mignon de porc au balsamique, romarin & ail | 200°C · 11 à 14 min | [Well Plated](https://www.wellplated.com/air-fryer-pork-tenderloin/) | ✅ 4,68/5 · 61 avis | — |
| Saucisses grillées à l'airfryer | 180°C · 10 à 15 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sausages) | ✅ 4,55/5 · 40 avis | — |
| Saucisses à la harissa, butternut & chou kale | 180°C · 15 min + 5 min + 15 min + 5 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-harissa-sausage-veg-traybake) | ⚠️ 2,6/5 · 5 avis | — |
| Gnocchis gratinés au jambon & fromage frais | 170°C · 5 min + 5 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/easy-air-fryer-cheese-ham-hock-gnocchi) | ⚠️ 3,5/5 · 24 avis | — |
| Chipolatas en pâte dorée (toad-in-the-hole) | 200°C · 3 min + 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-toad-in-the-hole) | ⚠️ 3,85/5 · 22 avis | — |
| Boudin noir croustillant | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_boudin-noir-au-airfryer_536753.aspx) | ⚠️ 5,0/5 · 1 avis | — |
| Joues de porc confites au miel, thym & romarin | 120°C puis 200°C · 1 heure + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_joue-de-porc-confite-au-airfryer_538450.aspx) | ⚠️ 5,0/5 · 1 avis | — |
| Brochettes de porc au parmesan & moutarde | 190°C · 6 min + 4 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-parmesan-pork-skewers/) | ⚠️ 5,0/5 · 2 avis | — |
| Tacos de poitrine de porc caramélisée, salsa prune & piment | 190°C · 15 à 18 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sticky-pork-tacos-with-plum-chilli-salsa) | ⚠️ 4,9/5 · 8 avis | — |
| Quesadillas au chorizo & cheddar | 180°C · 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-cheese-chorizo-quesadillas) | ⚠️ 4,9/5 · 8 avis | — |
| Rôti de porc à la moutarde, carottes au bouillon | 200°C · 15 min + 15 min + 30 min | [Marmiton](https://www.marmiton.org/recettes/recette_roti-de-porc-au-airfryer_536744.aspx) | ⚠️ 5,0/5 · 1 avis | — |
| Côtes de porc à la moutarde & grenailles au paprika fumé | 200°C · 20 min + 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_cote-de-porc-au-airfryer_537781.aspx) + [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pork-chops) | aucun avis | — |
| Côtelettes de porc laquées miel & soja | 190°C · 10 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cotelettes-de-porc-laquees-au-airfryer_538014.aspx) | aucun avis | — |
| Travers de porc laqués soja, miel & gingembre | 180°C · 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_travers-de-porc-au-airfryer_537790.aspx) + [Marmiton](https://www.marmiton.org/recettes/recette_ribs-de-porc-laques-au-miel-et-au-thym-au-airfryer_537312.aspx) | aucun avis | — |
| Rougail saucisse express | 180°C · 8 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_rougail-saucisse-rapide-au-airfryer_538454.aspx) | aucun avis | — |
| Saucisses & lentilles vertes aux carottes | 180°C · 12 à 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_saucisses-aux-lentilles-au-airfryer_538460.aspx) | aucun avis | — |
| Endives au jambon gratinées | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_endives-au-jambon-express-au-airfryer_538010.aspx) | aucun avis | — |
| Croziflette | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_croziflette-au-airfryer_538196.aspx) | aucun avis | — |
| Burgers de porc à la pomme & chutney | 200°C · 6 à 8 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-ploughmans-burgers/) | aucun avis | — |
| Andouillettes rôties | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_andouillette-au-airfryer_537899.aspx) | aucun avis | — |
| Boudin blanc doré | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_boudin-blanc-au-airfryer_537765.aspx) | aucun avis | — |
| Jarret de porc rôti au vin blanc & herbes | 180°C · 30 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_jarret-de-porc-au-airfryer_537167.aspx) | aucun avis | — |
| Tarte poireaux & lardons | 150°C puis 180°C · 3 min + 3 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_tarte-poireaux-et-lardons-au-airfryer_538206.aspx) | aucun avis | — |
| Hot-dogs maison, petits pains aux amandes | 160°C puis 200°C · 14 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_hot-dogs-au-airfryer_538253.aspx) | aucun avis | — |
| Escalopes de porc parmigiana | 200°C · 12 min + 3 à 4 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-pork-parmigiana/) | aucun avis | — |
| Médaillons de filet mignon panés, sauce abricot & brocoli | 190°C · 4 à 5 min + 4 à 5 min + 4 à 6 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-pork-tenderloin-medallions/) | aucun avis | — |
| Travers de porc barbecue, rub paprika & cumin | 180°C · 25 min + 5 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-pork-ribs/) | aucun avis | — |
| Poitrine de porc rôtie à la couenne croustillante | 200°C · 25 min + 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_poitrine-de-porc-au-airfryer_537795.aspx) | aucun avis | — |

### Bœuf

| Recette | Cuisson | Source | Preuve | Face au repère |
|---|---|---|---|---|
| Bœuf croustillant au piment | 220°C · 6 min + 4 à 6 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-crispy-chilli-beef) | ✅ 4,35/5 · 99 avis | — |
| Entrecôte grillée | 200°C · 6 min + 2 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-steak) + [Skinnytaste](https://www.skinnytaste.com/air-fryer-steak/) + [Well Plated](https://www.wellplated.com/air-fryer-steak/) | ✅ 4,1/5 · 34 avis | dans le repère |
| Smash burgers fromage & bacon | 200°C · 8 à 9 min + 8 à 10 min + 1 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-smash-burgers-with-cheese-bacon) + [Well Plated](https://www.wellplated.com/air-fryer-hamburgers/) | ✅ 4,65/5 · 48 avis | dans le repère |
| Boulettes de bœuf & saucisse | 180°C · 10 à 12 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-meatballs) | ✅ 4,55/5 · 32 avis | dans le repère |
| Steak pané croustillant | 200°C · 5 min + 5 min | [Skinnytaste](https://www.skinnytaste.com/air-fryer-breaded-cubed-steak/) | ✅ 4,88/5 · 25 avis | — |
| Bouchées de steak soja & sucre roux | 200°C · 4 à 6 min | [Well Plated](https://www.wellplated.com/air-fryer-steak-bites/) | ✅ 4,67/5 · 12 avis | — |
| Rôti de bœuf au thym & moutarde | 220°C puis 170°C · 10 min + 30 à 40 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-beef-joint) | ✅ 4,35/5 · 30 avis | — |
| Mini pains de viande glacés au ketchup | 160°C · 20 min + 10 à 15 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-meat-loaf/) | ⚠️ 5,0/5 · 5 avis | — |
| Fajitas de bœuf, salsa fraîche au citron vert | 200°C · 6 à 8 min + 6 à 8 min + 2 à 3 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-steak-fajitas/) | ⚠️ 5,0/5 · 1 avis | — |
| Tournedos au lard, sauce champignons & whisky | 180°C puis 190°C · 3 à 4 min + 7 à 10 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-bacon-wrapped-filet-mignon/) | ⚠️ 5,0/5 · 2 avis | — |
| Brochettes de bœuf au gingembre & sriracha | 200°C · 4 à 5 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-spicy-ginger-beef-skewers/) | ⚠️ 4,0/5 · 1 avis | — |
| Bavette & pommes de terre au paprika fumé | 200°C puis 180°C · 8 min + 6 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_bavette-et-pommes-de-terre-au-airfryer_538060.aspx) | aucun avis | — |
| Hachis parmentier gratiné | 180°C · 3 min + 3 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_hachis-parmentier-facile-au-airfryer_538175.aspx) | aucun avis | — |
| Keftas aux épices & salade de poivrons grillés | 200°C puis 190°C · 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_kefta-aux-epices-et-sa-salade-de-poivrons-au-airfryer_538867.aspx) | aucun avis | — |
| Chili con carne | 180°C puis 160°C · 5 min + 5 min + 25 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_chili-con-carne-au-airfryer_538197.aspx) | aucun avis | — |
| Courgettes farcies au bœuf | 180°C · 5 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_courgettes-farcies-au-airfryer_537784.aspx) | aucun avis | — |
| Tomates farcies | 190°C puis 180°C · 20 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_tomates-farcies-au-airfryer-livoo_539096.aspx) | aucun avis | — |
| Bricks croustillantes au bœuf & persil | 200°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_bricks-a-la-viande-hachee-au-airfryer_538218.aspx) | aucun avis | — |
| Cannellonis à la viande gratinés | 170°C · 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_cannellonis-italiens-au-airfryer_538214.aspx) | aucun avis | — |
| Carbonade flamande à la bière brune | 180°C puis 200°C puis 150°C · 2 min + 3 min + 1 min par face + 50 min + 50 min | [Marmiton](https://www.marmiton.org/recettes/recette_carbonade-flamande-au-airfryer_538205.aspx) | aucun avis | — |
| Côte de bœuf au vin rouge & échalotes rôties | 200°C · 15 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cote-de-boeuf-au-vin-rouge-et-echalotes-au-airfryer_537356.aspx) | aucun avis | — |
| Steaks hachés au paprika | 200°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_steaks-haches-au-airfryer_536998.aspx) | aucun avis | — |
| Tournedos saignants | 200°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_tournedos-airfryer_538668.aspx) | aucun avis | — |
| Paupiettes de veau, carottes & panais | 180°C · 15 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_paupiettes-de-veau-au-airfryer_538203.aspx) | aucun avis | — |
| Rôti de veau & petits légumes au paprika | 180°C · 25 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_roti-de-veau-et-petits-legumes-au-airfryer_537000.aspx) | aucun avis | — |
| Osso bucco de veau au vin blanc | 180°C · 3 min + 3 min + 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_osso-bucco-de-veau-au-airfryer_538207.aspx) | aucun avis | — |
| Moussaka express au bœuf | 180°C · 10 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_moussaka-revisitee-au-airfryer_538457.aspx) | aucun avis | — |
| Carré d'agneau en croûte de pistaches & romarin | 180°C · 19 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_carre-d-agneau-en-croute-de-pistaches-au-airfryer_537061.aspx) | aucun avis | — |
| Gozleme à l'agneau, poivron vert & sumac | 200°C · 4 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_gozleme-d-agneau-au-airfryer_538232.aspx) | aucun avis | — |
| Boureks à la viande hachée & au fromage fondu | 200°C · 10 à 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_bourek-a-la-viande-hachee-et-au-fromage-au-airfryer_538259.aspx) | aucun avis | — |
| Bricks marocaines au bœuf, œuf & harissa | 180°C · 6 min + 4 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_bricks-marocaines-au-airfryer_538406.aspx) | aucun avis | — |
| Empanadas au bœuf, jalapeños & cheddar | 200°C · 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_empanadas-airfryer_538670.aspx) | aucun avis | — |
| Msemen farcis au bœuf épicé & coriandre | 180°C · 6 min + 4 min + 5 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_msemen-farcis-au-airfryer_538408.aspx) | aucun avis | — |
| Lasagnes roulées façon cannellonis, bolognaise & béchamel | 205°C · 10 à 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_lasagnes-roulees-facon-cannellonis-au-airfryer_539250.aspx) | aucun avis | — |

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

Aucune des 250 recettes n'a encore été cuisinée par Robin. Quand tu en cuisines une, passe « testee » à true dans `banque_diners.json` et corrige le temps si ton airfryer chauffe différemment.

**En priorité : les 183 recettes sans preuve.** Leur temps et leur température viennent bien de leur fiche, mais aucun groupe de cuisiniers ne les a confirmés. Ce sont elles qu'il faut essayer avant de les mettre en avant dans l'app.

### Sans preuve — poulet

| Recette | Réglage de la source | Source | Pourquoi |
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
| Blancs de poulet rôtis, fenouil & pois chiches | 200°C · 20 à 25 min | [CuisineAZ](https://www.cuisineaz.com/recettes/blancs-de-poulet-rotis-au-fenouil-et-pois-chiches-minceur-au-airfryer-117376.aspx) | 12 avis, mais sur un site qui n'est pas dans les trois retenus |
| Coquelet rôti au citron confit & herbes | 200°C · 50 min | [Marmiton](https://www.marmiton.org/recettes/recette_coquelet-roti-au-citron-et-aux-herbes-au-airfryer_537351.aspx) | fiche sans avis de cuisiniers |
| Cordons bleus de poulet maison | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_cordons-bleus-au-airfryer_536990.aspx) | fiche sans avis de cuisiniers |
| Escalopes de dinde à la crème & moutarde | 190°C · 6 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_escalope-de-dinde-a-la-creme-au-airfryer_537162.aspx) | fiche sans avis de cuisiniers |
| Paprikash de poulet & spaetzle | 180°C · 30 min (spaetzle : 15 min en même temps) | [Marmiton](https://www.marmiton.org/recettes/recette_paprikash-de-poulet-et-spaetzle-au-airfryer_538223.aspx) | fiche sans avis de cuisiniers |
| Paupiettes de poulet aux champignons & carotte | 160°C · 30 min | [Marmiton](https://www.marmiton.org/recettes/recette_paupiette-de-poulet-au-airfryer_537134.aspx) | fiche sans avis de cuisiniers |
| Pintade au cidre & lardons | 160°C et 180°C · 8 min + 3 min + 20 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_pintade-au-cidre-au-airfryer_537778.aspx) | fiche sans avis de cuisiniers |
| Tajine de poulet aux olives | 180°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_tajine-de-poulet-aux-olives-au-airfryer_536823.aspx) | fiche sans avis de cuisiniers |
| Aiguillettes de canard caramélisées miel & balsamique | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_aiguillettes-de-canard-caramelisees-au-airfryer_537137.aspx) | fiche sans avis de cuisiniers |
| Suprêmes de pintade à l'orange & dés de butternut | 180°C · 20 min + 5 min + 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_supremes-de-pintade-au-airfryer_537777.aspx) | fiche sans avis de cuisiniers |
| Batbouts farcis au poulet épicé & poivrons | 180°C et 200°C · 18 min (légumes : 12 min en même temps) + 8 à 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_batbouts-farcis-au-poulet-et-aux-legumes-au-airfryer_538260.aspx) | fiche sans avis de cuisiniers |
| Burgers de poulet sel & poivre, salade croquante & mayo sriracha | 180°C · 10 à 15 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-salt-and-pepper-chicken-burgers/) | fiche sans avis de cuisiniers |
| Burgers de poulet pané au gochujang & salade croquante | 200°C · 16 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/chicken/air-fryer-gochujang-chicken-burgers/) | 6 avis, mais sur un site qui n'est pas dans les trois retenus |
| Blancs de poulet farcis façon fajitas & cheddar | 190°C · 6 min + 6 à 8 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-fajita-stuffed-chicken/) | 2 avis, mais sur un site qui n'est pas dans les trois retenus |
| Blancs de poulet citron, feta & origan | 200°C · 20 à 25 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-lemon-feta-chicken/) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Rôti de dinde au paprika & thym | 180°C · 45 à 50 min | [Marmiton](https://www.marmiton.org/recettes/recette_roti-de-dinde-au-airfryer_536741.aspx) | fiche sans avis de cuisiniers |
| Pilons de poulet marinés soja, miel & romarin | 200°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_pilon-de-poulet-airfryer_539367.aspx) | fiche sans avis de cuisiniers |
| Poulet entier rôti aux épices à volaille & romarin | 160°C · 35 min + 10 à 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-roti-au-airfryer_536732.aspx) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Pilons de poulet panés, marinés au yaourt & paprika | 180°C · 20 à 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_poulet-frit-au-airfryer_536747.aspx) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Filets de dinde grillés, marinade ail, romarin & paprika | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-dinde-grille-au-airfryer_537136.aspx) | fiche sans avis de cuisiniers |
| Magret de canard laqué miel & vinaigre balsamique | 200°C · 7 min + 8 min | [Marmiton](https://www.marmiton.org/recettes/recette_magret-de-canard-caramelise-au-airfryer_538461.aspx) | fiche sans avis de cuisiniers |
| Tenders de poulet en double panure, paprika & herbes | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_tenders-de-poulet-croustillants-au-airfryer_537329.aspx) | fiche sans avis de cuisiniers |
| Pintade rôtie, champignons & châtaignes | 180°C · 45 min + 5 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_pintade-au-airfryer_537751.aspx) | fiche sans avis de cuisiniers |

### Sans preuve — poisson

| Recette | Réglage de la source | Source | Pourquoi |
|---|---|---|---|
| Cabillaud rôti au paprika & haricots verts | 200°C · 10 à 12 min | [CuisineAZ](https://www.cuisineaz.com/recettes/cabillaud-roti-aux-haricots-verts-minceur-au-airfryer-117375.aspx) | 12 avis, mais sur un site qui n'est pas dans les trois retenus |
| Fish and chips | 200°C · 18 à 22 min + 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-fish-chips) | seulement 7 avis de cuisiniers (il en faut 10) |
| Saumon teriyaki caramélisé | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-teriyaki-tendre-et-caramelise-au-airfryer_538063.aspx) | fiche sans avis de cuisiniers |
| Filets de maquereau & brocoli rôti à l'ail | 190°C puis 180°C · 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filets-de-maquereau-au-airfryer_537885.aspx) | fiche sans avis de cuisiniers |
| Daurade grillée citron & thym | 200°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_daurade-grillee-au-airfryer_536992.aspx) | fiche sans avis de cuisiniers |
| Gnocchis aux crevettes & pesto de courgette | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_gnocchis-aux-crevettes-au-airfryer_538236.aspx) | fiche sans avis de cuisiniers |
| Saumon à la toscane, épinards & tomates séchées | 180°C · 6 min + 3 min + 4 min + 2 min + 2 min | [Marmiton](https://www.marmiton.org/recettes/recette_saumon-a-la-toscane-au-airfryer_537425.aspx) | fiche sans avis de cuisiniers |
| Crevettes au curry rouge & lait de coco | 180°C · 15 min | [CuisineAZ](https://www.cuisineaz.com/recettes/crevettes-au-curry-et-lait-de-coco-au-airfryer-122040.aspx) | 12 avis, mais sur un site qui n'est pas dans les trois retenus |
| Sardines grillées & légumes du soleil | 200°C · 10 min + 5 min | [CuisineAZ](https://www.cuisineaz.com/recettes/sardines-aux-legumes-minceur-au-airfryer-120655.aspx) | 13 avis, mais sur un site qui n'est pas dans les trois retenus |
| Bar en papillote de courgettes & pamplemousse rôti au miel | 200°C puis 180°C · 15 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_bar-aux-courgettes-et-au-pamplemousse-cuit-au-airfryer_538251.aspx) | fiche sans avis de cuisiniers |
| Bricks au thon, fromage frais & persil | 180°C · 9 min | [Marmiton](https://www.marmiton.org/recettes/recette_bricks-au-thon-au-airfryer_536824.aspx) | fiche sans avis de cuisiniers |
| Calamars à la romaine | 190°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_calamars-a-la-romaine-a-l-airfryer_536819.aspx) | fiche sans avis de cuisiniers |
| Crevettes caramélisées sauce yakitori | 200°C · 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_crevettes-caramelisees-au-airfryer_537138.aspx) | fiche sans avis de cuisiniers |
| Filets de bar à l'ail, échalote & persil | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-bar-au-airfryer_536799.aspx) | fiche sans avis de cuisiniers |
| Filets de merlan aux herbes de Provence & citron | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-merlan-au-airfryer_537160.aspx) | fiche sans avis de cuisiniers |
| Cabillaud en croûte d'herbes & butternut Hasselback | 180°C · 20 à 25 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_filets-de-poisson-en-croute-et-butternut-au-airfryer_538103.aspx) | fiche sans avis de cuisiniers |
| Moules marinière | 180°C · 10 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_moules-a-la-mariniere-au-airfryer_537330.aspx) | fiche sans avis de cuisiniers |
| Papillotes de cabillaud, carottes & tomates cerises | 180°C · 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_papillote-de-poisson-au-airfryer_537173.aspx) | fiche sans avis de cuisiniers |
| Tarte thon-tomate à la moutarde | 180°C · 20 à 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_tarte-thon-tomate-croustillante-au-airfryer_538456.aspx) | fiche sans avis de cuisiniers |
| Burgers de cabillaud pané, roquette & sauce tartare | 180°C · 10 min + 10 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-crispy-fish-burgers/) | fiche sans avis de cuisiniers |
| Po'boys aux crevettes épicées & rémoulade de céleri | 190°C · 7 à 9 min | [BBC Good Food](https://www.bbcgoodfood.com/premium/air-fryer-spiced-shrimp-po-boys-with-celeriac-remoulade) | seulement 0 avis de cuisiniers (il en faut 10) |
| Poisson blanc au jambon cru, haricots blancs à l'ail & épinards | 200°C · 5 min + 10 min + 10 min + 2 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/fish/air-fryer-prosciutto-baked-fish/) | 9 avis, mais sur un site qui n'est pas dans les trois retenus |
| Saumon farci aux herbes, légumes verts & salsa de poivrons | 200°C · 20 min + 4 min + 8 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/salmon/air-fryer-crispy-herb-stuffed-salmon/) | 3 avis, mais sur un site qui n'est pas dans les trois retenus |
| Saumon sur lit de pommes de terre croustillantes au thym & asperges | 180°C puis 190°C · 15 min + 10 min + 10 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/fish/air-fryer-salmon-with-crispy-potatoes/) | 2 avis, mais sur un site qui n'est pas dans les trois retenus |
| Cabillaud mariné à l'italienne, curry & paprika | 190°C · 8 à 10 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-cod/) | 3 avis, mais sur un site qui n'est pas dans les trois retenus |
| Batbouts farcis au thon, olives & œuf dur | 200°C · 2 min + 2 min | [Marmiton](https://www.marmiton.org/recettes/recette_batbouts-farcis-au-thon-au-airfryer_538405.aspx) | fiche sans avis de cuisiniers |
| Filets de merlu au beurre d'ail & persil | 180°C · 9 min + 1 min | [Marmiton](https://www.marmiton.org/recettes/recette_filet-de-poisson-grille-au-airfryer_537431.aspx) | fiche sans avis de cuisiniers |

### Sans preuve — végétarien

| Recette | Réglage de la source | Source | Pourquoi |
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
| Bricks ricotta & épinards | 180°C · 10 min | [CuisineAZ](https://www.cuisineaz.com/recettes/bricks-legeres-a-la-ricotta-et-aux-epinards-au-airfryer-117372.aspx) | 11 avis, mais sur un site qui n'est pas dans les trois retenus |
| Aubergines façon pizza margherita | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_aubergines-facon-pizza-margherita-au-airfryer_538936.aspx) | fiche sans avis de cuisiniers |
| Avocat grillé aux pois chiches rôtis & sauce tahini | 200°C · 5 min + 7 min | [Marmiton](https://www.marmiton.org/recettes/recette_avocat-grille-aux-pois-chiches-rotis-au-airfryer_536930.aspx) | fiche sans avis de cuisiniers |
| Galettes de courgette, carotte & pomme de terre à la feta | 180°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_galettes-de-legumes-et-feta-au-airfryer_538644.aspx) | fiche sans avis de cuisiniers |
| Gratin de chou-fleur au parmesan & paprika fumé | 180°C · 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_gratin-de-chou-fleur-au-airfryer_537426.aspx) | fiche sans avis de cuisiniers |
| Quenelles gratinées à la béchamel | 180°C puis 200°C · 10 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_quenelles-gratinees-a-la-bechamel-au-airfryer_537355.aspx) | fiche sans avis de cuisiniers |
| Mont d'Or chaud à l'ail & au vin blanc | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_mont-d-or-au-airfryer_537767.aspx) | fiche sans avis de cuisiniers |
| Chou-fleur katsu, sauce curry maison | 180°C · 10 à 12 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-cauliflower-katsu/) | fiche sans avis de cuisiniers |
| Mini Kyivs de tofu à l'ail & au persil | 180°C · 10 à 15 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-mini-tofu-kyivs/) | fiche sans avis de cuisiniers |
| Curry de chou-fleur rôti & rotis coco-oignon | 190°C puis 200°C · 15 min + 4 à 6 min + 8 à 10 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/vegetables/air-fryer-cauliflower-curry/) | fiche sans avis de cuisiniers |
| Pâtes à la feta rôtie & tomates cerises | 200°C · 15 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/pasta/air-fryer-feta-and-tomato-pasta/) | fiche sans avis de cuisiniers |
| Macaroni au cheddar gratinés | 180°C · 15 à 20 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-mac-cheese) | seulement 4 avis de cuisiniers (il en faut 10) |
| Chou-fleur du général Tso & riz | 200°C · 10 à 12 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-general-tso-s-cauliflower/) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Burgers de haricots noirs | 190°C · 3 à 4 min + 3 à 4 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-black-bean-veggie-burgers/) | fiche sans avis de cuisiniers |
| Pommes de terre au four façon turque, chou rouge & maïs | 200°C · 15 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-turkish-style-baked-potato/) | fiche sans avis de cuisiniers |
| Nouilles udon à l'aubergine laquée & pak choï | 200°C · 15 min + 5 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/aubergine/air-fryer-sticky-aubergine-noodles/) | fiche sans avis de cuisiniers |
| Tacos de patate douce & haricots noirs, salsa de pastèque | 180°C · 30 min | [Jamie Oliver](https://www.jamieoliver.com/recipes/beans/air-fryer-sweet-potato-black-bean-tacos/) | fiche sans avis de cuisiniers |
| Riz frit aux petits pois, carotte & œufs brouillés | 180°C · 8 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_riz-frit-au-airfryer_536828.aspx) | 2 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tortellini crémeux au curry, coco & épinards | 200°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tortellini-au-curry-et-lait-de-coco-au-air-fryer-926eklrohoy8034610t1) | 137 avis, mais sur un site qui n'est pas dans les trois retenus |
| Patate douce garnie au pesto, œuf cocotte & feta | 200°C puis 180°C · 30 à 35 min + 5 à 6 min | [Jow](https://jow.fr/recipes/oeuf-cocotte-et-patate-douce-au-air-fryer-95sg4zbvc5x1hgv60gpv) | 88 avis, mais sur un site qui n'est pas dans les trois retenus |
| Ramequins d'œufs à la crème, pesto & tomates séchées | 200°C · 6 min | [Jow](https://jow.fr/recipes/oeufs-cocotte-a-l-italienne-au-air-fryer-925w4mik5mfk02tt0o34) | 80 avis, mais sur un site qui n'est pas dans les trois retenus |
| Ravioles dorées, crème de feta & salade concombre-tomate | 200°C · 6 à 8 min | [Jow](https://jow.fr/recipes/ravioles-croustillantes-au-air-fryer-et-creme-de-feta-95gah2l837d22sut13ov) | 71 avis, mais sur un site qui n'est pas dans les trois retenus |
| Pommes de terre rôties aux tomates cerises & parmesan, œuf mollet | 200°C · 15 à 20 min + 10 min | [Jow](https://jow.fr/recipes/oeuf-mollet-et-pommes-de-terre-a-l-italienne-au-air-fryer-93ywcyg8f1ne1teu0o14) | 70 avis, mais sur un site qui n'est pas dans les trois retenus |
| Petit fromage crémeux pané & grenailles rôties | 200°C · 20 min + 15 à 17 min | [Jow](https://jow.fr/recipes/caprice-des-dieux-pane-et-pommes-grenailles-au-air-fryer-97bk9vat0pzreyfs0haz) | 67 avis, mais sur un site qui n'est pas dans les trois retenus |
| Gnocchis gratinés à l'aubergine, tomate & câpres | 200°C · 10 à 12 min + 7 à 8 min | [Jow](https://jow.fr/recipes/gnocchi-gratines-facon-caponata-au-air-fryer-95x4kwjv2hzy7oqr10x9) | 49 avis, mais sur un site qui n'est pas dans les trois retenus |
| Potimarron & pommes de terre rôtis, salade balsamique & œuf mollet | 200°C · 15 min + 10 à 15 min | [Jow](https://jow.fr/recipes/salade-de-legumes-rotis-au-air-fryer-et-oeuf-mollet-938jfij3ljvk02u10hv1) | 42 avis, mais sur un site qui n'est pas dans les trois retenus |
| Patates douces rôties farcies haricots rouges, maïs & guacamole | 200°C · 30 à 35 min | [Jow](https://jow.fr/recipes/patates-douces-au-air-fryer-facon-tex-mex-97af16hk0win2hzh0fa7) | 34 avis, mais sur un site qui n'est pas dans les trois retenus |
| Rigatoni à la sicilienne, aubergine rôtie & ricotta | 200°C · 10 à 12 min + 5 min | [Jow](https://jow.fr/recipes/pates-a-la-norma-au-air-fryer-944ue1f4a5m28d7x16xe) | 33 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tortilla croustillante aux trois fromages | 180°C · 5 min | [Jow](https://jow.fr/recipes/tortilla-facon-pizza-3-fromages-au-air-fryer-96ec9pujjl2qksum10vl) | 31 avis, mais sur un site qui n'est pas dans les trois retenus |
| Bouchées de feta panée, tomates cerises & concombre | 190°C · 10 min | [Jow](https://jow.fr/recipes/salade-de-feta-panee-au-air-fryer-95sg7g0rc5x1hgv60skk) | 27 avis, mais sur un site qui n'est pas dans les trois retenus |
| Feta en croûte de brick au miel & salade balsamique | 200°C · 8 à 10 min | [Jow](https://jow.fr/recipes/croustillants-de-feta-au-air-fryer-et-salade-9ade96uwcojm7re91aj5) | 26 avis, mais sur un site qui n'est pas dans les trois retenus |
| Brochettes de légumes au paprika fumé & salade verte | 200°C · 8 à 10 min | [Jow](https://jow.fr/recipes/brochettes-vege-au-air-fryer-et-salade-95c33s19ceoj31160kk4) | 23 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tartes rustiques oignon rouge, chèvre & confiture de figue | 180°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tartelettes-aux-oignons-chevre-et-figue-au-air-fryer-983t65l16o7k7rjg0jbz) | 19 avis, mais sur un site qui n'est pas dans les trois retenus |
| Ratatouille rôtie, céréales & œuf mollet | 180°C · 20 min + 10 min | [Jow](https://jow.fr/recipes/oeuf-mollet-et-ratatouille-au-air-fryer-93uwc0tgenhc032x0i6h) | 18 avis, mais sur un site qui n'est pas dans les trois retenus |
| Patates douces entières gratinées au roquefort & noix | 200°C · 30 à 35 min + 10 min | [Jow](https://jow.fr/recipes/patates-douces-au-roquefort-au-air-fryer-98lelhhn2woumgqk0jpw) | 18 avis, mais sur un site qui n'est pas dans les trois retenus |
| Rondelles de patate douce au chèvre, miel & romarin | 200°C · 20 min + 10 min | [Jow](https://jow.fr/recipes/patate-douce-chevre-et-miel-au-air-fryer-99i2m4kt8aff72ba0e0x) | 17 avis, mais sur un site qui n'est pas dans les trois retenus |
| Semoule, carottes rôties & chèvres panés au tzatziki | 200°C · 15 à 20 min | [Jow](https://jow.fr/recipes/bowl-chevre-pane-et-carottes-roties-au-air-fryer-99tcfqpufeas5qz909o1) | 15 avis, mais sur un site qui n'est pas dans les trois retenus |
| Quinoa, concombre & tofu croustillant, sauce cacahuète-soja | 200°C · 10 à 12 min | [Jow](https://jow.fr/recipes/bowl-quinoa-concombre-et-tofu-au-air-fryer-95si3sfd9dffdvq519qz) | 15 avis, mais sur un site qui n'est pas dans les trois retenus |
| Œufs cocotte aux épinards, feta & mouillettes | 200°C · 6 min | [Jow](https://jow.fr/recipes/oeuf-cocotte-epinards-et-feta-au-air-fryer-993lfu6k59c74jud115n) | 12 avis, mais sur un site qui n'est pas dans les trois retenus |
| Nouilles sautées brocoli-carotte & tofu croustillant | 200°C · 10 à 12 min | [Jow](https://jow.fr/recipes/nouilles-sautees-aux-legumes-et-tofu-crispy-au-air-fryer-9by2bobwjhbmm4ay0wq2) | 11 avis, mais sur un site qui n'est pas dans les trois retenus |
| Buddha bowl au chèvre pané, patate douce & quinoa | 200°C · 20 min | [Jow](https://jow.fr/recipes/buddha-bowl-au-chevre-pane-et-patates-douces-au-air-fryer-99lo0k1v361599430yso) | 10 avis, mais sur un site qui n'est pas dans les trois retenus |
| Potimarron gratiné à la fourme d'Ambert | 200°C · 25 à 30 min | [Jow](https://jow.fr/recipes/potimarron-a-la-fourme-d-ambert-au-air-fryer-98hche297ho39p2r0i7y) | 10 avis, mais sur un site qui n'est pas dans les trois retenus |
| Salade tiède de patate douce, feta & noix de pécan | 200°C · 20 min | [Jow](https://jow.fr/recipes/salade-de-patate-douce-rotie-au-air-fryer-98zj0h3g2ghxjaz60z1z) | 10 avis, mais sur un site qui n'est pas dans les trois retenus |
| Palets de légumes croustillants, salade mozzarella & pesto | 200°C · 10 min | [Jow](https://jow.fr/recipes/palets-vege-express-au-air-fryer-et-salade-99i34u5p8aff72ba125y) | 9 avis, mais sur un site qui n'est pas dans les trois retenus |
| Assiette taboulé, falafels & carottes rôties au cumin | 200°C · 15 à 20 min | [Jow](https://jow.fr/recipes/taboule-carottes-roties-au-air-fryer-et-sauce-yaourt-9ad9cjie02qr3e4e08mh) | 9 avis, mais sur un site qui n'est pas dans les trois retenus |
| Brick croustillante chèvre, poire & pistaches | 180°C · 10 min | [Jow](https://jow.fr/recipes/brick-chevre-et-poire-au-air-fryer-98tn3pj9563y85aq15ts) | 8 avis, mais sur un site qui n'est pas dans les trois retenus |
| Bowl patate douce, pois chiches croustillants & houmous | 200°C · 20 à 25 min | [Jow](https://jow.fr/recipes/bowl-houmous-et-legumes-rotis-au-air-fryer-999zfjy8453baikh0sd9) | 7 avis, mais sur un site qui n'est pas dans les trois retenus |
| Samoussas chèvre frais, tomates séchées & miel | 200°C · 7 min | [Jow](https://jow.fr/recipes/samoussas-chevre-et-tomates-sechees-au-air-fryer-98zign0s2ghxjaz50nid) | 7 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tartelettes feuilletées courgette, pesto & cabécou | 180°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tartelette-courgette-pesto-et-cabecou-au-air-fryer-9adb1r2g1wi5di7x0zc9) | 6 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tartelettes rustiques tomates cerises, pesto & feta | 180°C · 15 à 20 min | [Jow](https://jow.fr/recipes/tartelette-pesto-tomates-au-air-fryer-et-salade-9a684vqa4kbohenn103x) | 6 avis, mais sur un site qui n'est pas dans les trois retenus |
| Salade de feta panée & salmorejo | 190°C · 10 min | [Jow](https://jow.fr/recipes/salade-de-feta-panee-au-air-fryer-et-salmorejo-9aiei4uq1ucqifp706lp) | 11 avis, mais sur un site qui n'est pas dans les trois retenus |
| Nachos gratinés aux haricots noirs & salsa de tomate fraîche | 200°C · 8 à 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-nachos) | seulement 5 avis de cuisiniers (il en faut 10) |
| Pizza express à la pâte au yaourt, sauce tomate & deux fromages | 210°C · 4 à 6 min + 1 min + 6 à 8 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-pizza) | seulement 2 avis de cuisiniers (il en faut 10) |
| Aubergines panées au parmesan, pâtes & sauce tomate | 190°C · 17 à 20 min | [Love and Lemons](https://www.loveandlemons.com/air-fryer-eggplant/) | 73 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tacos de champignons portobello | 180°C · 9 à 11 min | [Air Fryer Eats](https://airfryereats.com/air-fryer-mushroom-tacos/) | 5 avis, mais sur un site qui n'est pas dans les trois retenus |
| Bowl de chou-fleur épicé, riz, maïs & sauce crémeuse au citron vert | 190°C · 12 à 14 min | [Air Fryer Eats](https://airfryereats.com/airfryertacosbowls/) | 6 avis, mais sur un site qui n'est pas dans les trois retenus |
| Patates douces farcies à la salsa de haricots noirs & maïs | 200°C · 35 à 40 min | [Air Fryer Eats](https://airfryereats.com/mexican-sweet-potatoes/) | 2 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tostadas croustillantes aux haricots noirs & fromage fondu | 200°C · 4 min + 1 à 2 min | [Air Fryer Eats](https://airfryereats.com/air-fryer-tostadas/) | 4 avis, mais sur un site qui n'est pas dans les trois retenus |
| Burritos riz, haricots frits & fromage | 200°C · 5 à 8 min | [Air Fryer Eats](https://airfryereats.com/air-fryer-burrito/) | 5 avis, mais sur un site qui n'est pas dans les trois retenus |
| Salade grecque au halloumi grillé & roquette | 180°C · 6 min | [Recipe This](https://recipethis.com/air-fryer-halloumi-greek-salad/) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Galette de purée & chou au cheddar (bubble & squeak) | 180°C puis 200°C · 8 min + 4 min | [Recipe This](https://recipethis.com/leftovers-bubble-squeak-in-the-air-fryer/) | 5 avis, mais sur un site qui n'est pas dans les trois retenus |
| Quesadillas haricots noirs, maïs & cheddar | 180°C puis 200°C · 4 min + 2 min | [Recipe This](https://recipethis.com/air-fryer-quesadilla/) | 3 avis, mais sur un site qui n'est pas dans les trois retenus |

### Sans preuve — porc

| Recette | Réglage de la source | Source | Pourquoi |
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
| Burgers de porc à la pomme & chutney | 200°C · 6 à 8 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-ploughmans-burgers/) | fiche sans avis de cuisiniers |
| Andouillettes rôties | 180°C · 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_andouillette-au-airfryer_537899.aspx) | fiche sans avis de cuisiniers |
| Boudin blanc doré | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_boudin-blanc-au-airfryer_537765.aspx) | fiche sans avis de cuisiniers |
| Boudin noir croustillant | 180°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_boudin-noir-au-airfryer_536753.aspx) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Jarret de porc rôti au vin blanc & herbes | 180°C · 30 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_jarret-de-porc-au-airfryer_537167.aspx) | fiche sans avis de cuisiniers |
| Joues de porc confites au miel, thym & romarin | 120°C puis 200°C · 1 heure + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_joue-de-porc-confite-au-airfryer_538450.aspx) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tarte poireaux & lardons | 150°C puis 180°C · 3 min + 3 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_tarte-poireaux-et-lardons-au-airfryer_538206.aspx) | fiche sans avis de cuisiniers |
| Hot-dogs maison, petits pains aux amandes | 160°C puis 200°C · 14 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_hot-dogs-au-airfryer_538253.aspx) | fiche sans avis de cuisiniers |
| Escalopes de porc parmigiana | 200°C · 12 min + 3 à 4 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-pork-parmigiana/) | fiche sans avis de cuisiniers |
| Brochettes de porc au parmesan & moutarde | 190°C · 6 min + 4 min | [Pinch of Nom](https://pinchofnom.com/recipes/air-fryer-parmesan-pork-skewers/) | 2 avis, mais sur un site qui n'est pas dans les trois retenus |
| Médaillons de filet mignon panés, sauce abricot & brocoli | 190°C · 4 à 5 min + 4 à 5 min + 4 à 6 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-pork-tenderloin-medallions/) | fiche sans avis de cuisiniers |
| Travers de porc barbecue, rub paprika & cumin | 180°C · 25 min + 5 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-pork-ribs/) | fiche sans avis de cuisiniers |
| Tacos de poitrine de porc caramélisée, salsa prune & piment | 190°C · 15 à 18 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-sticky-pork-tacos-with-plum-chilli-salsa) | seulement 8 avis de cuisiniers (il en faut 10) |
| Quesadillas au chorizo & cheddar | 180°C · 10 min | [BBC Good Food](https://www.bbcgoodfood.com/recipes/air-fryer-cheese-chorizo-quesadillas) | seulement 8 avis de cuisiniers (il en faut 10) |
| Rôti de porc à la moutarde, carottes au bouillon | 200°C · 15 min + 15 min + 30 min | [Marmiton](https://www.marmiton.org/recettes/recette_roti-de-porc-au-airfryer_536744.aspx) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Poitrine de porc rôtie à la couenne croustillante | 200°C · 25 min + 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_poitrine-de-porc-au-airfryer_537795.aspx) | fiche sans avis de cuisiniers |

### Sans preuve — bœuf

| Recette | Réglage de la source | Source | Pourquoi |
|---|---|---|---|
| Bavette & pommes de terre au paprika fumé | 200°C puis 180°C · 8 min + 6 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_bavette-et-pommes-de-terre-au-airfryer_538060.aspx) | fiche sans avis de cuisiniers |
| Hachis parmentier gratiné | 180°C · 3 min + 3 min + 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_hachis-parmentier-facile-au-airfryer_538175.aspx) | fiche sans avis de cuisiniers |
| Keftas aux épices & salade de poivrons grillés | 200°C puis 190°C · 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_kefta-aux-epices-et-sa-salade-de-poivrons-au-airfryer_538867.aspx) | fiche sans avis de cuisiniers |
| Chili con carne | 180°C puis 160°C · 5 min + 5 min + 25 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_chili-con-carne-au-airfryer_538197.aspx) | fiche sans avis de cuisiniers |
| Courgettes farcies au bœuf | 180°C · 5 min + 15 min | [Marmiton](https://www.marmiton.org/recettes/recette_courgettes-farcies-au-airfryer_537784.aspx) | fiche sans avis de cuisiniers |
| Tomates farcies | 190°C puis 180°C · 20 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_tomates-farcies-au-airfryer-livoo_539096.aspx) | fiche sans avis de cuisiniers |
| Bricks croustillantes au bœuf & persil | 200°C · 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_bricks-a-la-viande-hachee-au-airfryer_538218.aspx) | fiche sans avis de cuisiniers |
| Cannellonis à la viande gratinés | 170°C · 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_cannellonis-italiens-au-airfryer_538214.aspx) | fiche sans avis de cuisiniers |
| Carbonade flamande à la bière brune | 180°C puis 200°C puis 150°C · 2 min + 3 min + 1 min par face + 50 min + 50 min | [Marmiton](https://www.marmiton.org/recettes/recette_carbonade-flamande-au-airfryer_538205.aspx) | fiche sans avis de cuisiniers |
| Côte de bœuf au vin rouge & échalotes rôties | 200°C · 15 min + 5 min | [Marmiton](https://www.marmiton.org/recettes/recette_cote-de-boeuf-au-vin-rouge-et-echalotes-au-airfryer_537356.aspx) | fiche sans avis de cuisiniers |
| Steaks hachés au paprika | 200°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_steaks-haches-au-airfryer_536998.aspx) | fiche sans avis de cuisiniers |
| Tournedos saignants | 200°C · 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_tournedos-airfryer_538668.aspx) | fiche sans avis de cuisiniers |
| Paupiettes de veau, carottes & panais | 180°C · 15 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_paupiettes-de-veau-au-airfryer_538203.aspx) | fiche sans avis de cuisiniers |
| Rôti de veau & petits légumes au paprika | 180°C · 25 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_roti-de-veau-et-petits-legumes-au-airfryer_537000.aspx) | fiche sans avis de cuisiniers |
| Osso bucco de veau au vin blanc | 180°C · 3 min + 3 min + 20 min + 10 min | [Marmiton](https://www.marmiton.org/recettes/recette_osso-bucco-de-veau-au-airfryer_538207.aspx) | fiche sans avis de cuisiniers |
| Moussaka express au bœuf | 180°C · 10 min + 20 min | [Marmiton](https://www.marmiton.org/recettes/recette_moussaka-revisitee-au-airfryer_538457.aspx) | fiche sans avis de cuisiniers |
| Mini pains de viande glacés au ketchup | 160°C · 20 min + 10 à 15 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-meat-loaf/) | 5 avis, mais sur un site qui n'est pas dans les trois retenus |
| Fajitas de bœuf, salsa fraîche au citron vert | 200°C · 6 à 8 min + 6 à 8 min + 2 à 3 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-steak-fajitas/) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Tournedos au lard, sauce champignons & whisky | 180°C puis 190°C · 3 à 4 min + 7 à 10 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-bacon-wrapped-filet-mignon/) | 2 avis, mais sur un site qui n'est pas dans les trois retenus |
| Brochettes de bœuf au gingembre & sriracha | 200°C · 4 à 5 min | [Taste of Home](https://www.tasteofhome.com/recipes/air-fryer-spicy-ginger-beef-skewers/) | 1 avis, mais sur un site qui n'est pas dans les trois retenus |
| Carré d'agneau en croûte de pistaches & romarin | 180°C · 19 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_carre-d-agneau-en-croute-de-pistaches-au-airfryer_537061.aspx) | fiche sans avis de cuisiniers |
| Gozleme à l'agneau, poivron vert & sumac | 200°C · 4 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_gozleme-d-agneau-au-airfryer_538232.aspx) | fiche sans avis de cuisiniers |
| Boureks à la viande hachée & au fromage fondu | 200°C · 10 à 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_bourek-a-la-viande-hachee-et-au-fromage-au-airfryer_538259.aspx) | fiche sans avis de cuisiniers |
| Bricks marocaines au bœuf, œuf & harissa | 180°C · 6 min + 4 min + 6 min | [Marmiton](https://www.marmiton.org/recettes/recette_bricks-marocaines-au-airfryer_538406.aspx) | fiche sans avis de cuisiniers |
| Empanadas au bœuf, jalapeños & cheddar | 200°C · 25 min | [Marmiton](https://www.marmiton.org/recettes/recette_empanadas-airfryer_538670.aspx) | fiche sans avis de cuisiniers |
| Msemen farcis au bœuf épicé & coriandre | 180°C · 6 min + 4 min + 5 min + 4 min | [Marmiton](https://www.marmiton.org/recettes/recette_msemen-farcis-au-airfryer_538408.aspx) | fiche sans avis de cuisiniers |
| Lasagnes roulées façon cannellonis, bolognaise & béchamel | 205°C · 10 à 12 min | [Marmiton](https://www.marmiton.org/recettes/recette_lasagnes-roulees-facon-cannellonis-au-airfryer_539250.aspx) | fiche sans avis de cuisiniers |

**À regarder aussi : les recettes dont le temps sort de la fourchette des fiches comparables.**

| Recette | Cuisson | Écart | Explication |
|---|---|---|---|
| Blancs de poulet au bacon, sauce barbecue & cheddar | 190°C · 15 min + 10 min | plus long que le repère (8 à 20 min) | Plus long qu'un blanc de poulet nature (8 à 20 min dans les autres fiches notées) : ici le blanc est enroulé dans la poitrine fumée, puis recuit avec la sauce et le fromage. Si les blancs sont très épais, la source les cuit d'abord 10 min seuls, avant de les enrouler dans la poitrine fumée. |
| Koftas de porc & pomme de terre, salade de boulgour | 190°C · 15 à 18 min | plus long que le repère (7 à 12 min) | Plus long que des boulettes ordinaires (7 à 12 min dans les autres fiches notées) : ici ce sont 4 grosses pièces, avec de la pomme de terre crue râpée dedans. Le temps est celui de la fiche BBC Good Food. |

<!-- FIN TABLEAUX -->

## D'où viennent les recettes et les repères

- **Sites de recettes.** Sources principales : Marmiton 97, BBC Good Food 44, Jow 33, Skinnytaste 29, Taste of Home 11, Pinch of Nom 8, Jamie Oliver 8, Well Plated 6, CuisineAZ 5, Air Fryer Eats 5, Recipe This 3, Love and Lemons 1. 15 recettes ont une deuxième ou une troisième fiche qui donne son propre réglage.
- **Reddit** (lu avec Treg). 28 recherches et 24 fils de discussion sur r/airfryer. 17 retours avec une température et un temps sont rangés dans `reperes_cuisson.json`, avec leur nombre de votes. Reddit ne donne pas de recettes complètes avec quantités : il sert de contrôle, pas de source.
- **X** (lu avec Treg). Quelques recherches, rien d'utilisable. Arrêté tout de suite.
- **Treg : 0,05 $ dépensés sur le plafond de 1 $** (solde lu avant et après). Les 44 végétariens du 27/12 n'ont rien coûté : plans de site et pages lus directement.
- **Végétariens du 27/12/2026.** Jow (site français, chaque fiche porte la note et le nombre d'avis de ses utilisateurs : de 6 à 137 avis), plus BBC Good Food, Love and Lemons, Air Fryer Eats et Recipe This. Une soixantaine de fiches lues, 50 retenues pour l'écriture, 6 écartées (déjà dans la banque).
- **Sites non lus.** Allrecipes, Delish, Ninja, Tesco, 750g et Cuisine Actuelle refusent la lecture depuis nos outils. Budget Bytes, Feel Good Foodie et Hungry Healthy Happy n'affichent pas leurs notes d'une façon lisible par le script.

## Ce qui manque

- **La plupart des recettes n'ont pas le niveau ✅.** 183 recettes reposent sur une seule fiche peu ou pas notée. Leur réglage n'est pas inventé, mais personne ne l'a confirmé.
- **Bœuf** : 34 dîners, dont seulement 7 ✅.
- **Recettes pour airfryer à deux tiroirs.** Une dizaine de fiches Marmiton et Jamie Oliver cuisent deux choses en même temps. La marche à suivre avec un seul panier est écrite dans `note_cuisson`.
- **Grosses pièces** (poulet entier, rôtis, dinde sur l'os, poitrine) : elles ne se divisent pas ; elles font plusieurs repas, c'est écrit dans `adaptation`.
- **Quelques ingrédients américains remplacés** (Old Bay, Tajín, buttermilk, adobo…), avec le nom d'origine entre parenthèses. Quelques ingrédients restent en millilitres ou en tasses parce que la source ne donne pas leur poids.
- **Dix fiches BBC Good Food sont dans la rubrique « premium » du site.** Elles se lisaient sans compte le 13/12/2026.
- **Les 11 dîners d'origine** n'ont ni quantités pour 2 personnes ni rayons. Ce sont les recettes de Robin : les chiffres doivent venir de lui.
- **Temps « surgelé », par marque et par taille de panier, photos** : aucun.
- **Végétariens ✅** : toujours 13. Les 44 ajoutés le 27/12 sont tous ⚠️ : notés par des cuisiniers, mais sur des sites hors des trois retenus (Jow surtout) ou avec moins de 10 avis.
- **Apéros et desserts** : aucun ajouté, c'était voulu.

## Décisions de Robin (à recopier par le QG dans `docs/decisions.md`)

- **13/12/2026 — Plafond Treg pour ce chantier : 1 $.** Raison : Reddit et X ne se lisent qu'avec cet outil payant, et une recherche coûte 0,001 à 0,002 $. Dépensé : 0,05 $.
- **13/12/2026 — Robin veut des recettes dont il n'a pas à vérifier les temps lui-même.** Raison : il ne peut pas cuisiner 50 plats avant de sortir l'app. Conséquence : une recette n'entre dans la banque que si sa fiche est notée 4/5 ou plus par au moins 10 cuisiniers sur un des trois sites retenus ; les autres passent en réserve. « testée : non » reste écrit, parce que personne chez nous ne l'a cuisinée : c'est la preuve qui change, pas l'étiquette.
- **13/12/2026 — Il faut au moins 200 recettes dans la banque, y compris celles qui n'ont pas de preuve.** Raison, avec les mots de Robin : « même si elles ne sont pas testées, il nous faut au moins 200 recettes ». Conséquence : les recettes sans avis de cuisiniers entrent dans la banque, chacune avec son niveau de preuve écrit, pour que l'app puisse les distinguer.
- **27/12/2026 — Allergènes sur chaque fiche** (demande de Robin transmise par le QG). Raison : l'app devinait les allergènes par mots-clés et a raté du gluten sur 5 plats ; c'est une question de sécurité. Fait : champs `allergenes` et `allergenes_a_relire` sur les 250 fiches, script qui échoue si un champ manque.
- **27/12/2026 — « Rajoute des dîners végétariens »** (demande de Robin transmise par le QG : au moins 30 nouveaux dîners végétariens notés). Raison : la banque n'en avait que 19 utilisables dans les menus. Fait : 44 ajoutés, tous notés (⚠️), soit 63 végétariens notés en tout. Treg : 0 $ de plus.

## Choix faits par la session, à confirmer par Robin

- La barre du niveau ✅ (trois sites, 10 avis, 4/5) est un choix de la session.
- Les recettes vont dans un fichier à part (`banque_diners.json`) pour ne pas gêner la session qui construit l'app et qui lit `recettes.json`.
- La dinde, le canard, la pintade et le coquelet sont rangés avec le poulet ; le veau et l'agneau avec le bœuf ; les crevettes, moules et calamars avec le poisson ; les plats au jambon, au bacon, au chorizo et aux saucisses de porc avec le porc.
- Les doublons ont été jugés plat par plat : un même plat avec une autre sauce est écarté, une autre viande ou une autre façon de servir est gardée. Le script signale 5 titres proches à regarder à l'œil (poulet à la grecque, croquettes de saumon, filet mignon au balsamique, magret au balsamique, bowl patate douce & houmous) : ils ont été gardés parce que le plat est différent.
- Une quarantaine de fiches lues ont été écartées : plat déjà présent, page qui se contredit, pas de température d'airfryer, pas de portions, accompagnement ou apéro plutôt que dîner.
- Quand une source annonce plus de portions que ce que le plat nourrit vraiment au dîner, la quantité est recomptée et c'est écrit dans `adaptation`.

## État du chantier

| Attendu | État |
|---|---|
| Au moins 200 recettes | Fait : 250 (67 ✅, 77 ⚠️, 106 sans avis). |
| Au moins 30 dîners végétariens notés en plus (27/12) | Fait : 44 ajoutés, tous ⚠️ ; 63 végétariens notés en tout (13 ✅, 50 ⚠️). |
| Un fichier de recettes vérifié par un script | Fait : script sans erreur, 273 pages relues (réglages, notes et avis). |
| Allergènes UE sur chaque fiche (27/12) | Fait : 250 fiches, 110 avec un point à relire par un humain. |
| Un tableau des dîners par famille | Fait, ci-dessus. |
| La liste de ce qui reste à tester | Fait, ci-dessus : les 183 recettes sans ✅, plus 2 recettes ✅ dont le temps sort du repère. |
| Reddit et X | Fait avec Treg, 0,05 $ sur 1 $. Reddit sert aux repères, X n'a rien donné. |
