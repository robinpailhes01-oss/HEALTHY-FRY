#!/usr/bin/env python3
"""Allergènes de chaque recette de banque_diners.json (les 14 allergènes réglementaires de l'UE).

usage :  python3 data/recettes/allergenes.py            -> écrit le champ « allergenes » dans banque_diners.json
         python3 data/recettes/allergenes.py --liste    -> montre, ingrédient par ingrédient, ce que les règles trouvent

Comment c'est lu : chaque ingrédient (son nom + sa précision) est comparé à la liste RÈGLES ci-dessous.
  « présent »         : l'ingrédient contient l'allergène, quelle que soit la marque (farine de blé -> gluten).
  « selon la marque » : produit du commerce dont la recette varie (saucisses, pâte feuilletée, bouillon…) : on le
                        signale sans deviner ; il faut lire l'étiquette du produit acheté.
Si un même allergène est « présent » par un ingrédient et « selon la marque » par un autre, il est « présent ».
Le champ est une liste, vide si la recette ne contient aucun des 14. Les cas où la session a hésité sont dans
DOUTES (relus par un humain avant la sortie) et dans BANQUE.md.
"""
import json, os, re, sys, unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))
ALLERGENES = ['gluten', 'crustacés', 'œufs', 'poisson', 'arachide', 'soja', 'lait', 'fruits à coque',
              'céleri', 'moutarde', 'sésame', 'sulfites', 'lupin', 'mollusques']
P, M = 'présent', 'selon la marque'


def norm(s):
    s = unicodedata.normalize('NFD', (s or '').lower().replace('œ', 'oe').replace('’', "'"))
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


# (motif sur le texte sans accents, {allergène: statut}). Plusieurs règles peuvent toucher le même ingrédient.
# Les motifs « sauf » sont retirés du texte avant la lecture (ex. « noix de coco » n'est pas un fruit à coque UE).
SAUF = [r"noix(?= de coco| de muscade| de saint| de beurre| de veau)",
        r"lait(?= d'amandes?| d'avoine| de soja| de riz| de coco)", r"creme(?= de coco| de cajou| de balsamique| balsamique)",
        r"beurre(?= d'amandes?| de cacahuetes?| d'arachide| de cajou| de noisettes?)",
        r"sans gluten", r"sans lactose", r"farine de (?:riz|mais|pois chiches?|coco|sarrasin)", r"fecule", r"maizena",
        r"pignons?( de pin)?", r"ail semoule", r"(?:pour|dans|du|au) (?:le )?moule\b", r"au lieu d[eu']", r"en julienne", r"rotis?\b", r"roties?\b"]
R = [
    # ── gluten (blé, seigle, orge, avoine, épeautre) ──
    (r"\bfarine\b(?! d'amande)", {'gluten': P}),
    (r"\b(chapelure|panko|pain|pains|baguette|ciabatta|brioche|bun|buns|bagels?|croutons?|crackers?|biscuits?|gressins?)\b", {'gluten': P}),
    (r"\b(tortillas?|wraps?|pitas?|naans?|chapatis?|pate feuilletee|pate brisee|pate a pizza|pate a tarte|brick|filo|phyllo)\b", {'gluten': P}),
    (r"\b(pates|spaghettis?|tagliatelles?|penne|rigatoni|fusilli|macaronis?|coquillettes|linguine|lasagnes?|orzo|udon|ramen)\b", {'gluten': P}),
    (r"\bvermicelles?\b(?! de riz)", {'gluten': P}),
    (r"\bnouilles\b(?! de riz)", {'gluten': P}),
    (r"\b(gnocchis?|tortellinis?|ravioles?|raviolis?|couscous|semoule|boulgour|taboule|ebly|ble|orge|epeautre|seigle|avoine|son de ble)\b", {'gluten': P}),
    (r"\b(biere|seitan|cannellonis?|crozets|salmorejo)\b", {'gluten': P}),
    (r"\b(corn flakes|cornflakes|frites a cuire|frites surgelees|riz precuit a la mexicaine)\b", {'gluten': M}),
    (r"\bcannellonis?\b", {'œufs': M}),
    (r"\bmelange de cereales\b", {'gluten': M}),
    (r"\b(levure chimique|poudre a lever)\b", {'gluten': M}),
    # ── œufs ──
    (r"\b(oeufs?|jaunes? d'oeufs?|blancs? d'oeufs?|egg)\b", {'œufs': P}),
    (r"\b(mayonnaise|mayo|aioli|sauce tartare|sauce caesar|sauce cesar)\b", {'œufs': P}),
    (r"\bbrioche\b", {'œufs': P, 'lait': P}),
    (r"\bnouilles aux oeufs\b", {'œufs': P}),
    (r"\b(gnocchis?|pates fraiches|tagliatelles fraiches)\b", {'œufs': M}),
    (r"\b(tortellinis?|ravioles?|raviolis?)\b", {'œufs': M, 'lait': M}),
    # ── lait ──
    (r"\b(lait|creme|beurre|fromages?|yaourts?|yogourt|skyr|babeurre|lactoserum|ghee|bechamel|kefir|petit-suisse)\b", {'lait': P}),
    (r"\b(parmesans?|parmigianos?|granas?|pecorinos?|mozzarellas?|burratas?|fetas?|cheddars?|chevres?|chevres|camemberts?|bries?|halloumis?|ricottas?|mascarpones?|roqueforts?|gruyeres?|emmentals?|comtes?|raclettes?|mont d'or|fourmes?|cabecous?|caprice des dieux|reblochons?|beauforts?|tommes?|cantals?|goudas?|edams?|manchegos?|philadelphias?|kiris?|boursins?|tzatzikis?|raitas?|creme fraiche|cottages?|paneers?|provolones?|montereys?|colbys?|quesos?|cotijas?)\b", {'lait': P}),
    (r"\b(margarine|chocolat)\b", {'lait': M}),
    (r"\b(pate feuilletee|pate brisee|pain de mie|naans?|pate a pizza)\b", {'lait': M}),
    # ── poisson ──
    (r"\b(poisson(?:s|x)?|saumon(?:s|x)?|cabillaud(?:s|x)?|morue(?:s|x)?|thon(?:s|x)?|merlu(?:s|x)?|colin(?:s|x)?|lieu noir(?:s|x)?|lieu jaune(?:s|x)?|sardine(?:s|x)?|maquereau(?:s|x)?|truite(?:s|x)?|dorade(?:s|x)?|daurade(?:s|x)?|bar(?:s|x)?|loup(?:s|x)?|sole(?:s|x)?|fletan(?:s|x)?|eglefin(?:s|x)?|haddock(?:s|x)?|tilapia(?:s|x)?|anchois|rouget(?:s|x)?|merlan(?:s|x)?|hareng(?:s|x)?|espadon(?:s|x)?|lotte(?:s|x)?|limande(?:s|x)?|carrelet(?:s|x)?|turbot(?:s|x)?|raie(?:s|x)?|mulet(?:s|x)?|perche(?:s|x)?|sandre(?:s|x)?|brochet(?:s|x)?|sprat(?:s|x)?|eperlan(?:s|x)?|surimi|nuoc[- ]mam|sauce poisson|fish sauce|worcestershire|cod)\b", {'poisson': P}),   # chaque nom accepte son pluriel (s ou x)
    # ── crustacés ──
    (r"\b(crevettes?|gambas|crabe|homard|langoustines?|ecrevisses?|scampi|shrimps?|prawns?)\b", {'crustacés': P}),
    (r"\bsurimi\b", {'crustacés': M, 'œufs': M, 'gluten': M}),
    (r"\b(pate de curry (rouge|vert|jaune|thai|massaman|panang)|curry thai)\b", {'crustacés': M, 'poisson': M}),   # pâte de crevette et sauce poisson dans beaucoup de pâtes thaïes
    # ── mollusques ──
    (r"\b(moules?|calamars?|encornets?|seiches?|poulpes?|saint[- ]jacques|huitres?|palourdes?|coques|bulots?|escargots?|sauce (d')?huitre)\b", {'mollusques': P}),
    # ── arachide (allergène à part, pas un fruit à coque) ──
    (r"\b(cacahuetes?|arachides?|beurre de cacahuetes?|beurre d'arachide|satay)\b", {'arachide': P}),
    # ── soja ──
    (r"\b(soja|soy|tofu|tempeh|edamame|miso|tamari|teriyaki|hoisin)\b", {'soja': P}),
    (r"\bsauce soja\b", {'gluten': M}),
    (r"\b(gochujang|sauce yakitori)\b", {'soja': P, 'gluten': M, 'sulfites': M}),
    (r"\b(teriyaki|hoisin)\b", {'gluten': M}),
    (r"\bhoisin\b", {'sésame': M}),
    (r"\b(saucisses? vegetales?|steaks? vegetaux|galettes? vegetales?|nuggets? vegetaux|quorn|haché végétal|hache vegetal)\b", {'soja': M, 'gluten': M, 'œufs': M, 'lait': M}),
    (r"\bchocolat\b", {'soja': M}),
    # ── fruits à coque (amande, noisette, noix, cajou, pécan, pistache, macadamia, noix du Brésil) ──
    (r"\b(amandes?|noisettes?|noix|cajou|pecan|pistaches?|macadamia|praline|frangipane|dukkah)\b", {'fruits à coque': P}),
    (r"\bpesto\b", {'lait': P, 'fruits à coque': M}),
    # ── céleri ──
    (r"\b(celeri|celeri-rave|sel de celeri)\b", {'céleri': P}),
    (r"\b(bouillon|fond de (volaille|veau|legumes)|old bay|cajun|epices? cajun|melange d'epices|epices? (a|pour) (fajitas?|tacos?|burger|barbecue|bbq|poulet|poisson)|epices? mexicaines?|tex-mex|melange d'epices chili)\b", {'céleri': M, 'gluten': M, 'moutarde': M}),
    (r"\b(curry|garam masala|tandoori|tikka|colombo|ras el hanout)\b", {'céleri': M, 'moutarde': M}),
    # ── moutarde ──
    (r"\b(moutarde|mustard)\b", {'moutarde': P, 'sulfites': M}),
    (r"\b(mayonnaise|mayo|aioli|sauce tartare|sauce caesar|sauce cesar|vinaigrette|sauce barbecue|sauce bbq|barbecue sauce|ketchup|sauce burger|ranch|sauce cocktail|sauce samourai|sauce algerienne)\b", {'moutarde': M}),
    (r"\b(sauce barbecue|sauce bbq|barbecue sauce|sauce burger|ranch)\b", {'gluten': M, 'céleri': M, 'sulfites': M}),
    # ── sésame ──
    (r"\b(sesame|tahini|tahin|houmous|hummus|gomasio|za'atar|zaatar|halva)\b", {'sésame': P}),
    (r"\b(falafels?)\b", {'sésame': M, 'gluten': M}),
    (r"\b(pains? (a )?burger|buns?|bagels?)\b", {'sésame': M}),
    (r"\b(briochee?s?|pains moelleux)\b", {'œufs': M, 'lait': M}),
    (r"\b(pains? (a )?burger|buns?)\b", {'lait': M}),   # beaucoup de pains à burger contiennent du lait
    (r"\bpain d'epices\b", {'œufs': M, 'lait': M}),
    (r"\bcrozets?\b", {'œufs': M}),   # crozets : farine et souvent œufs
    (r"\bboudins? blancs?\b", {'œufs': M}),   # le boudin blanc est lié aux œufs et au lait dans la plupart des recettes
    (r"\bnori\b", {'crustacés': M, 'mollusques': M}),   # algues ramassées en mer : les marques indiquent souvent « peut contenir crustacés, mollusques »
    (r"\bchapelure (assaisonnee|aux herbes)|chapelure panko assaisonnee\b", {'lait': M}),
    # ── sulfites ──
    (r"\b(vin|vins|vin blanc|vin rouge|porto|madere|marsala|xeres|sherry|cognac|vermouth|mirin|sake|champagne)\b", {'sulfites': P}),
    (r"(?<!vinaigre de )\bcidre\b", {'sulfites': P}),
    (r"\bvinaigre balsamique|balsamique\b", {'sulfites': P}),
    (r"\bvinaigre\b", {'sulfites': M}),
    (r"\b(cornichons?|capres|tomates sechees|abricots secs|raisins secs|figues seches|pruneaux|canneberges sechees|cranberries sechees|fruits secs|jus de citron en bouteille|confit d'oignons|confiture d'oignons)\b", {'sulfites': M}),
    (r"\b(crevettes?|gambas|shrimps?|prawns?)\b", {'sulfites': M}),
    # ── produits de charcuterie et plats tout prêts ──
    (r"\b(saucisses?|saucisson|chipolatas?|merguez|chorizos?|boudins?|knacks?|francfort|hot[- ]dogs?|cervelas|andouillettes?)\b", {'gluten': M, 'lait': M, 'sulfites': M, 'moutarde': M, 'céleri': M, 'soja': M}),
    (r"\b(paupiettes?)\b", {'gluten': M, 'œufs': M, 'lait': M, 'sulfites': M}),
    (r"\b(lard|lard fume|poitrine fumee)\b", {'lait': M, 'sulfites': M}),
    (r"\b(jambon|bacon|lardons|pancetta|prosciutto|coppa|bresaola|pepperoni|salami)\b", {'lait': M, 'sulfites': M}),
    (r"\b(cordon bleu|nuggets?|panes?|panees?|beignets?|croquettes?|galettes? de legumes|palets?)\b", {'gluten': M, 'œufs': M, 'lait': M}),
    (r"\b(cordon bleu|nuggets?|panes?|panees?|beignets?|croquettes?)\b", {'gluten': P}),   # la panure du commerce est presque toujours de la chapelure de blé
    (r"\bgalettes? de legumes\b", {'céleri': M}),
    (r"\boignons frits\b", {'gluten': M}),
    (r"\b(spaetzle|spatzle)\b", {'gluten': P, 'œufs': P}),
    (r"\blasagnes?\b", {'œufs': M}),
    (r"\bquenelles?\b", {'gluten': P, 'œufs': P, 'lait': P}),
    (r"\bvinaigre de malt\b", {'gluten': P}),
    (r"\bshaoxing\b", {'gluten': M}),
    (r"\bworcestershire\b", {'gluten': M}),
    (r"\bchili crisp|huile pimentee\b", {'soja': M}),
    (r"\bguacamole\b", {'lait': M}),   # des guacamoles du commerce ajoutent crème ou fromage frais
    (r"\b(sauce tomate|ratatouille)\b", {'céleri': M}),
    (r"\b(sriracha|sweet chili|sauce chili|sauce aigre-douce)\b", {'sulfites': M}),
    (r"\bpate de curry\b", {'gluten': M}),
    (r"\b(chutney|pickle|gingembre marine|jalapenos? marines?|poivrons? (rouges? )?grilles en bocal|salmorejo)\b", {'sulfites': M}),
    (r"\b(chutney|pickle)\b", {'gluten': M, 'moutarde': M, 'céleri': M}),
    (r"\b(chou|choux|oignon|legume|carotte|concombre|piment|radis) (rouge |blanc |vert )?marine\b", {'sulfites': M}),   # légumes au vinaigre
    (r"\b(bouquet garni|epices a volaille|riz precuit a la mexicaine)\b", {'céleri': M}),
    (r"\bpuree de pommes de terre\b", {'lait': M}),
    # ── lupin ──
    (r"\blupin\b", {'lupin': P}),
]
FIN = '(?:e|s|es|x)?'


def souple(motif):
    """Chaque mot-clé d'un motif accepte ses formes masculin, féminin, singulier, pluriel : « vert » reconnaît vert,
    verte, verts, vertes ; « oeufs? » reconnaît oeuf, oeufe, oeufs… Les mots de moins de 3 lettres, les crochets et
    les lookarounds ((?!…), (?<!…)) ne sont pas touchés."""
    out, i, pile, crochet = [], 0, [], False
    while i < len(motif):
        c = motif[i]
        if c == '\\':
            out.append(motif[i:i + 2]); i += 2; continue
        if crochet:
            out.append(c); crochet = c != ']'; i += 1; continue
        if c == '[':
            crochet = True; out.append(c); i += 1; continue
        if c == '(':
            look = motif.startswith(('(?=', '(?!', '(?<=', '(?<!'), i)
            pile.append(look); out.append(c); i += 1; continue
        if c == ')':
            if pile: pile.pop()
            out.append(c); i += 1; continue
        if c.isalpha() and not any(pile):
            j = i
            while j < len(motif) and (motif[j].isalpha() or motif[j] == "'"): j += 1
            mot = motif[i:j]
            if motif[i - 1:i] == '?' and motif[i - 2:i] in ('(?', ):   # « (?: » « (?P » : syntaxe, pas un mot
                out.append(mot); i = j; continue
            if j < len(motif) and motif[j] == '?' and mot[-1] in 'sx' and len(mot) >= 4:
                mot = mot[:-1]; j += 1          # « oeufs? » -> « oeuf » + FIN
            if len(mot) >= 3 and "'" not in mot[-1]:
                racine = mot[:-1] if mot.endswith('e') and len(mot) >= 4 else mot
                out.append(racine + FIN)
            else:
                out.append(mot)
            i = j; continue
        out.append(c); i += 1
    return ''.join(out)


def formes(mot):
    """Masculin, féminin, pluriels d'un mot-clé (pour le test)."""
    r = mot[:-1] if mot.endswith('e') and len(mot) >= 4 else mot
    return {r, r + 'e', r + 's', r + 'es'}


# phrases réelles qui doivent toujours être reconnues, sous toutes leurs formes
EXEMPLES = [("pate de curry vert", 'poisson'), ("pates de curry vertes", 'poisson'), ("pate de curry verte", 'crustacés'),
            ("daurade", 'poisson'), ("daurades", 'poisson'), ("bar", 'poisson'), ("bars", 'poisson'), ("maquereaux", 'poisson'),
            ("crevette", 'crustacés'), ("crevettes", 'crustacés'), ("moules", 'mollusques'), ("calamars", 'mollusques'),
            ("cabecou", 'lait'), ("cabecous", 'lait'), ("boudin blanc", 'œufs'), ("boudins blancs", 'œufs'),
            ("crozet", 'œufs'), ("crozets", 'œufs'), ("chou rouge marine", 'sulfites'), ("choux rouges marines", 'sulfites'),
            ("oignons rouges marines", 'sulfites'), ("oeuf", 'œufs'), ("oeufs", 'œufs'), ("noix", 'fruits à coque'),
            ("pain a burger", 'lait'), ("pains a burger", 'lait'), ("feuille de nori", 'crustacés'), ("sauce hoisin", 'sésame')]


def tester_formes():
    """Liste des erreurs : un mot-clé d'une règle qui ne reconnaît pas l'une de ses formes, ou un exemple non lu."""
    pb = []
    for m, d in R:
        rx = re.compile(souple(m))
        for mot in set(re.findall(r"(?<![\\?(])\b[a-z][a-z']{2,}", re.sub(r"\[[^]]*\]|\(\?<?[=!][^)]*\)|\\[a-zA-Z]", ' ', m))):
            base = mot[:-1] if mot.endswith(('s', 'x')) and len(mot) >= 4 and re.search(re.escape(mot) + r"\?", m) else mot
            for f in formes(base):
                if not re.compile(souple(re.escape(base).replace('\\ ', ' '))).fullmatch(f):
                    pb.append(f"forme « {f} » de « {base} » non reconnue")
    for phrase, a in EXEMPLES:
        if a not in lire_ingredient(phrase): pb.append(f"« {phrase} » ne donne pas {a}")
    return pb


REGLES = [(re.compile(souple(m)), d) for m, d in R]
SAUF_RE = re.compile('|'.join(SAUF))

# Corrections faites à l'œil, ingrédient par ingrédient : (début de « nom ; précision » sans accents, {allergène: statut ou None pour retirer})
# Les raisons sont écrites à côté ; elles sont aussi dans DOUTES quand la session a hésité.
CORRECTIONS = [
    # la précision entre crochets parle d'un autre aliment que l'ingrédient lui-même
    ("feuilles de laitue ; type laitue beurre", {'lait': None}),                         # « laitue beurre » est une variété de laitue
    ("gousses d'ail ; dont 1 tres petite pour le tzatziki", {'lait': None}),                      # gousse d'ail dont une part va dans le tzatziki (le yaourt est compté à part)
    ("huile d'olive ; pour la vinaigrette", {'moutarde': None}),               # huile d'olive « pour la vinaigrette »
    ("huile vegetale ; 2 pour les frites, 4 pour le poisson", {'poisson': None}),                    # huile « 2 pour les frites, 4 pour le poisson »
    ("fecule de mais ; pour enrober le tofu", {'soja': None}),                       # fécule de maïs « pour enrober le tofu » (le tofu est compté à part)
    ("melange d'epices pour poisson", {'poisson': None}),     # épices pour poisson, sans poisson dedans
    ("quenelles nature ; sans viande ni poisson", {'poisson': None}),             # quenelles nature : la précision dit « sans poisson »
    ("feuilles de curry", {'céleri': None, 'moutarde': None}), # feuilles fraîches de la plante, pas un mélange
    # maïs pur ou blé : on ne sait pas
    ("petites tortillas de mais", {'gluten': M}),
    ("chips de mais", {'gluten': M}),
    ("epices a fajitas", {'gluten': M}),
    ("melange d'epices chili", {'gluten': M}),
    ("mirin", {'sulfites': M}),
    ("sauce verte aux herbes", {'lait': M, 'œufs': M}),
    ("pains a burger brioches", {'œufs': M, 'lait': M}),        # pain « façon brioche » : œufs et lait selon la marque, pas une brioche        # sauce péruvienne d'une autre recette de la source : souvent mayonnaise et fromage frais
    ("trait de sauce worcestershire ; en version vegetarienne", {'poisson': M}),  # version végétarienne annoncée, mais l'anchois est la règle : à lire sur l'étiquette
]

# Cas où la session a hésité (repris dans le rapport et dans BANQUE.md) : texte libre.
DOUTES = [  # (motif sur « nom ; précision » sans accents, ce qui a été décidé et pourquoi)
    (r"quenelles", "Quenelles nature : la source ne donne pas la composition. Des quenelles nature du commerce sont faites de semoule ou farine de blé, d'œufs, de lait et de beurre : gluten, œufs et lait mis « présent »."),
    (r"worcestershire ; en version vegetarienne", "Sauce Worcestershire « en version végétarienne » : la sauce classique contient de l'anchois. Poisson mis « selon la marque », pas retiré."),
    (r"sauce verte aux herbes", "Sauce verte péruvienne : c'est une autre recette de la source, non lue. Ces sauces contiennent souvent mayonnaise et fromage frais : lait et œufs mis « selon la marque »."),
    (r"tortillas? de mais|chips de mais", "Tortillas et chips de maïs : sans gluten si elles sont 100 % maïs, mais beaucoup de marques ajoutent du blé : gluten « selon la marque »."),
    (r"ble ou (?:de )?mais", "Tortillas « de blé ou de maïs » : le blé est proposé, gluten mis « présent »."),
    (r"gnocchis?", "Gnocchis : farine de blé dans les gnocchis du commerce (gluten « présent ») ; œufs selon la marque."),
    (r"sauce soja", "Sauce soja : contient du soja ; presque toutes contiennent aussi du blé, sauf le tamari : gluten « selon la marque »."),
    (r"mirin|shaoxing|cidre", "Mirin, vin de Shaoxing, cidre : sulfites probables (« présent » pour le cidre, « selon la marque » pour le mirin) ; le Shaoxing est souvent fait avec du blé : gluten « selon la marque »."),
    (r"pesto", "Pesto : le parmesan donne le lait ; les pignons ne sont pas un des 14 allergènes, mais des pestos du commerce ajoutent des noix de cajou : fruits à coque « selon la marque »."),
    (r"avoine", "Flocons d'avoine : l'avoine fait partie des céréales à gluten de la liste UE : gluten « présent »."),
    (r"vinaigre de malt", "Vinaigre de malt : fait à partir d'orge, gluten mis « présent »."),
    (r"melange de cereales", "Mélange de céréales cuites (Jow) : la marque n'est pas donnée ; ces mélanges ont souvent du blé ou de l'épeautre : gluten « selon la marque »."),
    (r"\bou\b", "Ingrédient avec une alternative (« ou… ») : les allergènes des deux choix sont comptés (ex. yaourt ou mayonnaise -> œufs)."),
    (r"\bnori\b", "Feuilles de nori : ce n'est pas un ingrédient allergène, mais les algues ramassées en mer portent souvent la mention « peut contenir crustacés, mollusques » : mis « selon la marque » (traces, à lire sur le paquet)."),
    (r"chutney|pickle", "Chutney : le Branston pickle de la source ne contient pas de céleri, mais d'autres chutneys de légumes en mettent : céleri « selon la marque », avec gluten (vinaigre de malt) et moutarde."),
    (r"boudins? blancs?", "Boudin blanc : la plupart des recettes lient la farce avec des œufs et du lait : œufs ajoutés « selon la marque », comme le reste."),
    (r"pate de curry", "Pâte de curry thaïe (rouge, verte, jaune) : beaucoup contiennent de la pâte de crevette et parfois de la sauce poisson : crustacés et poisson « selon la marque »."),
    (r"guacamole", "Guacamole tout prêt : la recette maison n'a ni lait ni crème, mais des guacamoles du commerce en ajoutent (crème, fromage frais) : lait mis « selon la marque »."),
    (r"lait ; la source utilise une boisson a la noix de coco|sans lactose", "Lait ou fromage « sans lactose » / lait que la source remplace par une boisson coco : sans lactose ne veut pas dire sans protéines de lait, lait laissé « présent »."),
]


def lire_ingredient(nom, precision=''):
    """{allergène: statut} trouvé dans un ingrédient (nom + précision)."""
    t = SAUF_RE.sub(' ', norm(nom + ' ; ' + (precision or '')))
    trouve = {}
    for rx, d in REGLES:
        if rx.search(t):
            for a, s in d.items():
                if trouve.get(a) != P: trouve[a] = s
    for morceau, d in CORRECTIONS:
        if norm(nom + ' ; ' + (precision or '')).startswith(morceau):
            for a, s in d.items():
                if s is None: trouve.pop(a, None)
                else: trouve[a] = s
    return trouve


def allergenes(recette):
    par = {}
    for i in recette['ingredients_detail']:
        for a, s in lire_ingredient(i.get('nom', ''), i.get('precision', '')).items():
            e = par.setdefault(a, {'allergene': a, 'statut': s, 'ingredients': []})
            if s == P: e['statut'] = P
            if i['nom'] not in e['ingredients']: e['ingredients'].append(i['nom'])
    # si présent par un ingrédient, garder la liste complète des ingrédients concernés
    return [par[a] for a in ALLERGENES if a in par]


def a_relire(recette, liste):
    """Les cas de doute de la recette, pour la relecture humaine."""
    out = []
    for i in recette['ingredients_detail']:
        t = norm(i['nom'] + ' ; ' + (i.get('precision') or ''))
        if not lire_ingredient(i['nom'], i.get('precision', '')): continue
        for motif, raison in DOUTES:
            if re.search(motif, t):
                ligne = f"{i['nom']} : {raison}"
                if ligne not in out: out.append(ligne)
    deja = {a['allergene'] for a in liste}
    acc = recette.get('accompagnement') or ''
    en_plus = [a for a in lire_ingredient(acc) if a not in deja]
    if en_plus:
        out.append(f"Accompagnement proposé « {acc} » : pas compté dans la liste, mais il peut apporter : {', '.join(en_plus)}.")
    return out


def ecrire(banque):
    for r in banque:
        r['allergenes'] = allergenes(r)
        r['allergenes_a_relire'] = a_relire(r, r['allergenes'])
    return banque


def main():
    f = os.path.join(ICI, 'banque_diners.json')
    banque = json.load(open(f, encoding='utf-8'))
    if '--liste' in sys.argv:
        vus = {}
        for r in banque:
            for i in r['ingredients_detail']:
                k = (i['nom'], i.get('precision', ''))
                vus[k] = lire_ingredient(*k)
        for (n, p), d in sorted(vus.items(), key=lambda x: norm(x[0][0])):
            print(f"{n}{' [' + p + ']' if p else ''}\t" + ', '.join(f"{a}{'?' if s == M else ''}" for a, s in d.items()))
        return
    ecrire(banque)
    json.dump(banque, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    n = sum(1 for r in banque if r['allergenes_a_relire'])
    print(len(banque), "fiches : champs « allergenes » et « allergenes_a_relire » écrits ;", n, 'fiches ont au moins un point à relire.')


if __name__ == '__main__':
    main()
