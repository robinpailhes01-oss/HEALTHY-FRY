# Session HF-RECETTES — prompt de démarrage

_À copier tel quel dans une nouvelle session Claude Code ouverte sur le dépôt HEALTHY-FRY. Tout le texte sous le trait est le prompt._

---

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
