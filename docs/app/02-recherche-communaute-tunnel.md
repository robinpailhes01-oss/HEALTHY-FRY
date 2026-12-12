# App Healthy Fry — Étape 2 : ce que disent Reddit, X et les forums (tunnel, structure, parcours, design)

_Recherche du 12/12/2026. Budget Treg autorisé : 1 $. Dépensé : **0,13 $** (≈ 60 recherches Reddit, 55 fils de
commentaires lus, 24 recherches X, 16 articles longs X). Le reste (articles, skills) vient de recherches web gratuites._

**Comment lire ce document.** Deux niveaux de preuve, à ne pas mélanger :
- **Solide** : ce que des clients écrivent eux-mêmes (Reddit, avis App Store) et les rapports chiffrés RevenueCat / Adapty.
- **À prendre comme une piste** : les chiffres de revenus annoncés par des créateurs d'apps sur X. Personne ne les a
  vérifiés, et beaucoup vendent un outil ou une formation derrière. On garde la *méthode*, pas les montants.

---

## 1. La décision de Robin : « un ensemble de toutes ces apps, ultra simple »

La recherche confirme l'idée… et montre où est le piège.

| Ce que la recherche dit | Conséquence pour nous |
|---|---|
| Les gens trouvent les apps de repas **« trop chargées »** (calories, coaching, mille réglages). Un planificateur « ajoute du travail ». | « Ultra simple » n'est pas un bonus, c'est **l'argument de vente**. |
| **Mealime a fermé le 21/10/2026.** Ses utilisateurs cherchent un remplaçant et regrettent trois choses : la simplicité, des menus proposés qu'on peut échanger, une liste de courses sans ingrédient à moitié utilisé. | Il y a des clients orphelins qui cherchent exactement ça, maintenant. |
| En France, **Jow a rendu payante la création de la liste de courses** : des utilisateurs cherchent une alternative. | Même chose côté français. |
| Le vrai problème n'est pas « trouver des recettes ». C'est **« qu'est-ce qu'on mange ce soir ? »**. Les gens tournent sur ~10 plats. | L'app doit **décider à leur place**, pas offrir un catalogue. |
| Des centaines de recettes enregistrées sur TikTok/Insta, jamais cuisinées. | L'import de recettes a du sens **si** ça finit dans un menu, pas dans un tiroir de plus. |

**Le piège :** « un ensemble de tout » peut vite devenir l'app chargée que les gens fuient. La règle que je propose :
**une seule promesse, trois écrans.**

> Promesse : *« Ta semaine airfryer décidée en 2 minutes : le menu, la liste de courses, la cuisson sans se rater. »*

| Écran | Ce qu'il fait | Famille d'app qu'il remplace |
|---|---|---|
| **Ma semaine** | Un menu de la semaine déjà rempli. Un bouton « changer ce plat ». | Yuma, Basta, Jow, Mealime |
| **Recettes** | Les recettes Healthy Fry + un bouton « coller un lien TikTok/Insta » pour ajouter les siennes. | ReciMe, Whipp, Citron |
| **Courses** | Une seule liste regroupée, à cocher, à partager. | Jow, Mealime |
| _(dans chaque recette)_ **Mode cuisson** | Réglage selon **ton** airfryer, minuteur, rappel « retourne à mi-cuisson », frais ou surgelé. | Cookofry, AirfryAddict (qui ne l'ont pas) |

Tout le reste (calories détaillées, coaching, communauté, badges) : **pas dans la première version.**

---

## 2. Ce que les clients veulent vraiment (Reddit — solide)

### Repas de la semaine

| Constat | Ce que ça change dans l'app |
|---|---|
| Fatigue de décider chaque soir, pas manque de recettes. | Le menu arrive **déjà rempli**. On ne part jamais d'une page vide. |
| Parcours attendu : « je choisis mes plats → je les pose sur des jours → une liste de courses ». Rien de plus. | Trois gestes maximum entre l'ouverture et la liste. |
| Ils veulent réutiliser les mêmes ingrédients sur la semaine (pas de demi-botte de coriandre perdue) et gérer les restes. | Les menus sont composés pour partager des ingrédients. C'est un argument à afficher. |
| Les estimations de budget sont fausses (exemple ReciMe : 70 $ annoncés, 196 $ au vrai, car le prix est calculé à la portion et pas au paquet). | **Ne jamais promettre un prix de panier exact.** |
| Ils détestent : les longs textes avant la recette, la pub, l'e-mail obligatoire, les apps bricolées par IA avec des recettes inventées. | Recettes testées, vraies photos, pas de compte avant d'avoir vu quelque chose. |
| Ras-le-bol des abonnements : Paprika est aimé parce qu'on paie une fois. En France : « 10 €/mois c'est inaccessible », « je fais pareil avec ChatGPT ». | Prix annuel bas, clair, sans surprise. Le gratuit doit déjà servir à quelque chose. |

### Airfryer

| Constat | Ce que ça change dans l'app |
|---|---|
| **« Les temps des recettes mentent toujours »** : chaque modèle chauffe différemment, la taille compte, frais ≠ surgelé. | Demander le modèle/la taille une fois, puis adapter les temps. C'est **la** feature que personne n'a. |
| Les conseils les plus approuvés : une seule couche, ne pas surcharger (675 votes) ; nettoyer à chaque fois (509) ; bien sécher, un peu d'huile en spray ; les marinades sucrées brûlent ; ça continue de cuire après l'arrêt. | Ces conseils apparaissent **au bon moment dans la recette**, pas dans un article. |
| Les débutants ne font que frites et nuggets et ont l'impression de « sous-utiliser » l'appareil. | Angle de vente : « ton airfryer sait faire bien plus que des frites ». |
| En France : portions trop petites pour une famille de 4 ; le vrai plaisir = pas de préchauffage, pas de vaisselle. | Indiquer « tient dans un panier de X L », proposer les fournées en deux fois. |

---

## 3. Le tunnel de vente : ce qui marche chez ceux qui en vivent

### 3.1 La méthode (article du cofondateur de Cal AI — la plus utile de toute la recherche)

| Règle | Explication simple |
|---|---|
| **Construire dans cet ordre : l'écran d'offre → le questionnaire d'accueil → l'app.** | L'écran d'offre, c'est le commerce. Le questionnaire, c'est le pont qui y mène. |
| **L'écran d'offre est un détecteur de mensonge.** | « Les gens téléchargent » ne prouve rien. « Les gens paient » prouve tout. |
| **Longueur du questionnaire = intensité de la douleur.** Douleur forte (poids, argent, addiction) → long. Besoin léger → **court**. | Copier les 30 écrans de Cal AI pour une app de recettes = « cimetière de l'App Store » (ses mots). |
| **Chaque écran apprend quelque chose** : à nous sur le client, ou au client sur son problème. Sinon on le supprime. | Pas de question décorative. |
| **3 chiffres à suivre chaque semaine.** | Voir tableau ci-dessous. |
| **Prix bas pour devenir le choix évident**, pas de vente « à vie », tester sans arrêt. | « Ton premier écran d'offre sera mauvais, accepte-le. » |

**Les 3 chiffres repères (annoncés par Cal AI, à prendre comme cible, pas comme promesse) :**

| Chiffre | Repère | S'il est mauvais, le problème est… |
|---|---|---|
| Téléchargements pour 1 000 vues TikTok | 5 | le contenu ou le positionnement |
| Personnes qui ouvrent l'app et **arrivent** à l'écran d'offre | 75 % et plus | le questionnaire d'accueil |
| Personnes qui voient l'offre et paient | 10 % | l'offre elle-même |

### 3.2 Où se situe Healthy Fry : besoin « moyen », donc tunnel **court**

« Qu'est-ce qu'on mange » fatigue, mais ce n'est pas une douleur comme le poids. Donc **8 à 10 écrans, pas 30.**

Proposition de tunnel (à valider par Robin, puis à tester) :

| # | Écran | Rôle |
|---|---|---|
| 1 | **La promesse** en une phrase + 10 secondes de vidéo de l'app en action | Comprendre tout de suite |
| 2 | « Tu cuisines pour combien ? » | Personnalise les quantités |
| 3 | « Quel airfryer ? » (taille du panier, 1 ou 2 tiroirs) | Sert au mode cuisson — vraie utilité |
| 4 | « Ton objectif ? » (manger plus sain / gagner du temps / dépenser moins / varier) | Sert au choix des plats et au texte de l'offre |
| 5 | « Ce que tu n'aimes pas / ne manges pas » | Évite le menu à côté de la plaque |
| 6 | « Comment tu nous as connus ? » | La seule façon fiable de savoir d'où viennent les clients |
| 7 | Écran « on prépare ta semaine… » (3 secondes) | Montre que l'app a travaillé pour lui |
| 8 | **Sa semaine**, datée (lundi → dimanche), avec les vraies photos + sa liste de courses | Le moment « ah oui ! ». Il voit **son** plan avant qu'on parle d'argent |
| 9 | **L'offre** : son objectif rappelé, 2 formules, l'annuelle mise en avant, calendrier de l'essai | Le commerce |
| 10 | S'il ferme : il entre dans la version gratuite (voir 3.4) | On ne perd pas le client |

Pas de création de compte avant l'écran 8 : plusieurs créateurs d'apps constatent que le mur « inscris-toi » avant d'avoir vu quoi
que ce soit fait fuir.

### 3.3 Le grand désaccord : faut-il bloquer toute l'app derrière le paiement ?

| Camp | Ce qu'il dit | Preuve |
|---|---|---|
| Les créateurs d'apps | Bloquer l'app (« mur payant ») convertit ~5 fois mieux que le gratuit avec options payantes : 10,7 % contre 2,1 % ; au bout d'un an, la fidélité est la même (27 % / 28 %). | RevenueCat 2026 (solide) |
| Les clients | Colère quand on doit payer avant d'avoir rien vu, quand le prix n'est pas clair, quand le prélèvement surprend. Sur l'app Air Diet : 15 avis sur 20 à une étoile. | Avis App Store (solide) |
| Le modèle « recettes » qui marche | **Mob** (Royaume-Uni) : la recette vue en vidéo est gratuite dans l'app ; le payant (6,99 £/mois) = menus de la semaine, liste de courses automatique, filtres alimentaires. Le fondateur a demandé à son audience « pour quoi paieriez-vous ? » : réponse = pas plus de recettes, mais menus + listes. | Article X (chiffres non vérifiés, mécanique crédible) |

**Ma recommandation pour Healthy Fry** — le modèle Mob, parce que notre communauté vient de TikTok :

| | Gratuit | Payant |
|---|---|---|
| La recette vue sur TikTok | ✅ complète | ✅ |
| Mode cuisson réglé sur son airfryer | ✅ (c'est ce qui fait dire « waouh ») | ✅ |
| Menu de la semaine | la 1ʳᵉ semaine | ✅ toutes, avec « changer ce plat » |
| Liste de courses regroupée | la 1ʳᵉ semaine | ✅ |
| Import de recettes TikTok/Insta | 3 pour goûter | ✅ illimité |

Raison : quelqu'un qui arrive d'un carrousel pour **une** recette et tombe sur un mur payant met une étoile et repart.
Quelqu'un qui obtient sa recette, cuisine, puis voit sa semaine prête… a une raison de payer.
C'est une hypothèse de départ : on la mesure avec les 3 chiffres, et on durcit si l'offre ne convertit pas.

### 3.4 L'écran d'offre

| Élément | Ce que dit la recherche | Pour nous |
|---|---|---|
| Nombre de formules | 2 à 3 maximum, l'annuelle mise en avant. Les apps dont la formule la plus vendue est l'annuelle gagnent ~2 fois plus par téléchargement (RevenueCat). Adapty : deux durées font mieux qu'une seule. | **Annuel + mensuel.** L'annuel en avant. |
| Hebdomadaire | Très utilisé par les apps américaines. Mais vendre de l'annuel présenté « par mois » ou de l'hebdo cher est ce que les clients détestent le plus. | **Non.** Prix affiché en entier, tel qu'il sera prélevé. |
| Essai gratuit | 55 % des annulations d'un essai de 3 jours arrivent le jour même (RevenueCat). Les essais longs (17–32 jours) convertissent mieux que les courts (42,5 % contre 25,5 %). Cal AI : « l'essai ne sauve pas un produit qui ne convainc pas ». | Notre marché fait 3 jours (étape 1). À tester ensuite : 7 jours, car un essai doit couvrir **une vraie semaine de menus**. |
| Calendrier de l'essai | « Aujourd'hui : accès complet → J-1 : on te prévient → Jour J : début de l'abonnement ». Réduit la peur du prélèvement surprise. | **Oui**, avec un vrai rappel envoyé. |
| Offre de rattrapage à la fermeture | Très répandue (réductions 50–90 %, roue de la chance). | **Non au départ** : Apple a déjà sanctionné ces pratiques (voir § 6), et ça abîme la confiance. |
| Achat « à vie » | Déconseillé par presque tous (casse-tête, rapporte peu). | Non. |

---

## 4. Parcours client : du carrousel TikTok au réabonnement

| Moment | Ce que vit le client | Ce qu'on a appris |
|---|---|---|
| **1. TikTok** | Il voit une recette en carrousel et l'enregistre. | « Le contenu **est** le produit » : une recette en vidéo montre déjà ce que l'app donne. C'est l'avantage des apps de cuisine sur toutes les autres. Nos carrousels font 3 fois les vues de nos vidéos (voir `ANALYSE.md`) : on a déjà le bon format. |
| **2. Lien en bio** | Il clique. | Un lien différent par réseau pour savoir d'où il vient. |
| **3. Page App Store** | Il regarde les captures d'écran 3 secondes. | La **première capture porte tout l'argumentaire** ; écrire le résultat (« Ta semaine airfryer en 2 min »), pas la fonction. Des créateurs disent être passés de 8 à 30 % de conversion rien qu'avec ça (non vérifié). Le nom de l'app doit contenir les mots que les gens tapent. |
| **4. Première ouverture** | Tunnel court (§ 3.2), il voit sa semaine. | 80 % des essais démarrent le jour du téléchargement : la première session décide de tout. |
| **5. Premier repas** | Il cuisine avec le mode cuisson. | La mesure qui compte : **a-t-il cuisiné une recette dans les 48 h ?** Un créateur est passé de 21 % à 44 % d'essais convertis en suivant ce genre d'étape clé. |
| **6. Dimanche** | Notification : « Ta semaine est prête ». | Le rendez-vous hebdo est ce qui crée l'habitude (modèle Basta / Yuma). |
| **7. Fin d'essai** | Rappel la veille, puis prélèvement. | Tenir la promesse du rappel = moins d'avis à une étoile et de remboursements. |
| **8. Avis** | On lui demande une note **après** un repas réussi, dans l'app. | Pas pendant le questionnaire d'accueil (risque Apple, § 6). |

---

## 5. Design : ce qui revient partout

| Principe | Détail |
|---|---|
| **On ne livre jamais un écran vide.** | L'accueil = « ta semaine », déjà remplie et datée. |
| **Montrer plutôt qu'expliquer.** | Une courte vidéo de l'app en action (moins de 15 s) vaut mieux qu'une liste d'avantages. |
| **Un visage.** | Une mascotte simple qui réagit aux choix rend le questionnaire moins « formulaire ». À tester : un petit airfryer souriant, dans le ton de la marque. |
| **Progression visible.** | Barre d'étapes : le questionnaire doit sembler court et aller quelque part. |
| **Sensation « vraie app iPhone ».** | Petites vibrations au toucher, transitions fluides, composants natifs. Expo le permet (interface native, widgets d'écran d'accueil, activités en direct pour le minuteur). |
| **Le minuteur visible hors de l'app.** | Minuteur de cuisson sur l'écran verrouillé : utile, et ça rappelle l'app à chaque repas. |
| **Vraies photos, zéro image IA.** | Les clients repèrent et sanctionnent les recettes et images inventées. On a 72 recettes maison : c'est un atout. |
| **Les autorisations au bon moment.** | Demander les notifications quand elles servent (« je te préviens quand c'est cuit »), jamais collées à l'écran d'offre. |
| **Prix lisible.** | Le montant exact prélevé, en gros. Pas de « 0,57 €/semaine » en gros et l'annuel en petit. |

---

## 6. Les risques (à connaître avant de copier les « gourous »)

| Risque | Ce qu'on sait | Notre règle |
|---|---|---|
| **Demande de note pendant le questionnaire d'accueil** | Recommandée partout sur X. Mais un développeur raconte un refus d'Apple pour ça, et le cofondateur de Cal AI écrit lui-même qu'Apple a sévi là-dessus. | On demande la note après un repas réussi. |
| **Remises « à la fermeture », bouton d'essai trompeur** | Même source : Apple a sévi aussi. Les règles Apple interdisent les prix trompeurs. | Pas dans la V1. |
| **Contourner le paiement Apple dans l'app** | Un article X affirme que Cal AI a été retiré de l'App Store pour ça (non vérifié). | Paiement Apple classique, point. |
| **Vendre sur un site web avant l'app (« web2app »)** | Légal, à la mode. Mais sous 1 M$ de revenus par an, Apple ne prend que 15 % (programme petites entreprises) et le site **fait perdre** de l'argent d'après l'article le plus détaillé. | Pas maintenant. À revoir si on fait de la pub payante. |
| **Programme petites entreprises d'Apple (15 % au lieu de 30 %)** | L'inscription n'est pas automatique ; des développeurs parlent de 3 semaines à 3 mois d'attente. | S'inscrire dès l'ouverture du compte développeur. |
| **Faux comptes TikTok en masse, automatisation cachée** | Des articles X conseillent comptes achetés, adresses masquées, contournement de la détection. C'est contraire aux règles de TikTok et ça met le compte @healthyfry en danger. | **Non.** On publie sur notre vrai compte, avec nos vraies recettes. |
| **Chiffres X** | Presque tous les « 100 k$/mois » viennent de gens qui vendent un outil. | On garde la méthode, on mesure nos propres chiffres. |

---

## 7. Faire venir les clients (distribution)

| Constat | Pour nous |
|---|---|
| Les carrousels/diaporamas TikTok sont le format le plus simple à répéter pour vendre une app. | C'est déjà notre meilleur format. |
| Il faut du **volume** : les succès viennent d'une vidéo sur des dizaines (l'app Mob a posté des années avant que ça prenne). | **Le compte doit publier régulièrement avant le lancement.** Au 04/11/2026 il était à l'arrêt depuis le 25/01/2026 : c'est le vrai point faible du projet. |
| L'app n'est pas « pitchée » : la recette donne envie, l'app est l'endroit où la retrouver. | Fin de carrousel : « la recette complète + les réglages pour ton airfryer sont dans l'app ». |
| Un format qui marche → on le refait 20 fois. | On a les données : le meilleur post a fait 997 000 vues et 41 500 enregistrements. |
| Des pages « manger sain » qui vendent des e-books sont citées comme le cas idéal pour mettre une app en lien de bio. | C'est littéralement nous. |

---

## 8. Skills, outils et articles pour construire

### Outils à brancher sur Claude (aucun n'est installé pour l'instant)

| Outil | À quoi il sert | Priorité |
|---|---|---|
| **Expo** (plugin officiel) | Construire l'app iPhone. | 1 |
| **Mobile App Design (iOS)** | Modèles de questionnaires d'accueil et d'écrans d'offre, basés sur 300+ parcours d'apps réelles. | 1 |
| **RevenueCat AI Toolkit** (`RevenueCat/ai-toolkit`) | Gérer les abonnements et créer/tester les écrans d'offre. | 1 au moment de l'offre |
| **Adapty** (plugin) | Audit du tunnel : analyse du questionnaire, de l'écran d'offre, conformité Apple. | 2 |
| **asodev** | Fiche App Store : mots-clés, brief des captures d'écran, abonnements. | 2 (avant mise en ligne) |
| **Superwall** (`npx superwall skills`) | Autre outil d'écrans d'offre testables sans mise à jour de l'app. | Choisir **un seul** entre RevenueCat, Superwall, Adapty |
| appstore-screenshots, Mobile Release Check | Captures d'écran et vérifications avant envoi à Apple. | 3 |

Skills communautaires repérés (à lire avant d'installer, qualité variable) : `adamlyttleapps/claude-skill-app-onboarding-questionnaire`
(une annonce le vend 27 $), `borghei/paywall-upgrade-cro`, `robertguss/paywall-pricing-optimizer`, `Nikolai-Iakubovskii/app-paywall-pilot`.

### Articles à garder

| Article | Pourquoi |
|---|---|
| « The Ultimate Paywall & Onboarding Playbook » — cofondateur de Cal AI (X) | La méthode du § 3.1. |
| « I studied more than 200 app onboarding flows » — @cesaralvarezll (X) | Mascotte, vidéo de démo, question « d'où viens-tu ». |
| « A recipe app is quietly making $350K/mo » — @lucaspatiri_ (X) | Le modèle Mob : recette gratuite, menus payants. |
| « Cal AI's delisting… » — @lucaspatiri_ (X) | Vente par site web : quand ça vaut le coup (pas avant 1 M$). |
| RevenueCat — State of Subscription Apps 2026 ; « Guide to mobile paywalls » | Les chiffres de référence. |
| Adapty — State of Paywalls / « High-performing paywall 2026 » ; State of Onboarding 2026 | Questionnaire + offre = un seul tunnel. |

---

## 9. Ce qu'il reste à trancher (Robin)

1. **Gratuit ou bloqué ?** Ma recommandation : modèle Mob (§ 3.3) — recette + mode cuisson gratuits, semaine + courses + import payants.
2. **Prix** : 29,99 €/an et 7,99 €/mois (cœur du marché, étape 1). Essai 3 jours au départ.
3. **La reprise des publications TikTok** : sans elle, l'app n'a pas de clients, quel que soit le tunnel.

---

## Sources

**Reddit (clients)**
- Mealime ferme : https://www.reddit.com/r/mealime/comments/1w5qlb1/mealime_shutting_down/ · https://www.reddit.com/r/mealime/comments/1wkmla2/tested_30_mealime_alternatives/
- Fatigue de planifier : https://www.reddit.com/r/PlannerAddicts/comments/1ved2n3/is_anyone_else_exhausted_by_weekly_meal_planning/ · https://www.reddit.com/r/MealPrepSunday/comments/1rfmx8q/is_there_actually_a_meal_planning_tool_that/ · https://www.reddit.com/r/dinnersuggestions/comments/1rc57ct/i_built_a_recipe_app_because_i_was_tired_of/
- ReciMe et budget : https://www.reddit.com/r/Frugal/comments/1xp0ui2/does_anyone_use_the_recime_app_am_i_using_it_wrong/
- Jow (France) : https://www.reddit.com/r/cuisine/comments/1viq9mx/alternative_%C3%A0_jow/
- Apps de recettes préférées : https://www.reddit.com/r/CookbookLovers/comments/1ulkbpp/whats_your_favorite_cookingrecipe_app/
- Airfryer, « ce que personne ne dit » : https://www.reddit.com/r/airfryer/comments/1rw8sxw/can_we_talk_about_the_stuff_no_one_tells_you/ · https://www.reddit.com/r/airfryer/comments/1vdfa3e/whats_your_masterpiece_air_fryer_recipe/

**Reddit (créateurs d'apps — chiffres déclarés, non vérifiés)**
- Passage au mur payant : https://www.reddit.com/r/AppBusiness/comments/1qpd4dq/switched_from_freemium_to_a_hard_paywall_and/ · https://www.reddit.com/r/AppBusiness/comments/1qu3d1n/switched_from_a_soft_paywall_to_a_hard_paywall/
- Huit écrans avant l'offre : https://www.reddit.com/r/indiehackers/comments/1xp4yjt/about_eight_onboarding_screens_before_the_paywall/
- Programme petites entreprises Apple : https://www.reddit.com/r/iOSProgramming/comments/1tg21o2/apples_small_business_program/
- Refus Apple sur les abonnements : https://www.reddit.com/r/appledevelopers/comments/1tyuuca/apple_keeps_rejecting_my_first_subscription_with/

**X (articles longs — chiffres déclarés, non vérifiés)**
- Cal AI, méthode tunnel : https://x.com/i/article/2080664878327398400
- 200 parcours d'accueil étudiés : https://x.com/i/article/2048320843617337344
- App de recettes Mob : https://x.com/i/article/2086889266706006017
- Retrait de Cal AI et vente par site web : https://x.com/i/article/2044780250001707009
- Diaporamas TikTok (contient des pratiques qu'on **ne** reprend pas) : https://x.com/i/article/2037147419423444992

**Rapports** : RevenueCat, State of Subscription Apps 2026 ; Adapty, State of Paywalls et State of Onboarding 2026 (chiffres repris tels que cités dans les articles ci-dessus et dans `01-recherche-features.md`).
