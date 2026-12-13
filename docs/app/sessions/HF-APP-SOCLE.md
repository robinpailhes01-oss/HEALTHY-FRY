# Session HF-APP-SOCLE — prompt de démarrage

_À copier tel quel dans une nouvelle session Claude Code ouverte sur le dépôt HEALTHY-FRY. Tout le texte sous le trait est le prompt._

---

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
