#!/usr/bin/env python3
"""Vérifie la banque de dîners (banque_diners.json) et les repères de cuisson (reperes_cuisson.json).

    python3 data/recettes/verifier_banque.py            champs, doublons, sources, preuves, repères
    python3 data/recettes/verifier_banque.py --sources  relit en plus chaque page source : temps, température,
                                                        note et nombre d'avis (il faut Internet)
    python3 data/recettes/verifier_banque.py --md       réécrit les tableaux de BANQUE.md

Chaque recette porte un niveau de preuve :
  « notée par des cuisiniers » : fiche d'un des trois sites retenus (BBC Good Food, Skinnytaste, Well Plated)
                                 avec au moins 10 avis et une note de 4/5 ou plus ;
  « notée, sous la barre »     : la fiche a des avis, mais pas assez, ou une note plus basse, ou un autre site ;
  « aucune »                   : la fiche n'a aucun avis.

Le script sort avec le code 1 dès qu'une erreur est trouvée.
"""
import json, os, re, sys, unicodedata, subprocess, html, warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
from collections import Counter, defaultdict

ICI = os.path.dirname(os.path.abspath(__file__))
BANQUE = os.path.join(ICI, 'banque_diners.json')
REPERES = os.path.join(ICI, 'reperes_cuisson.json')
EXISTANT = os.path.join(ICI, 'recettes.json')
CLASSEMENT = os.path.join(ICI, 'classement_existant.json')
MD = os.path.join(ICI, 'BANQUE.md')

FAMILLES = ['poulet', 'poisson', 'végétarien', 'porc', 'bœuf']
TYPES = ['dîner', 'apéro', 'dessert']
RAYONS = ['Fruits et légumes', 'Boucherie et volaille', 'Poissonnerie', 'Charcuterie', 'Crèmerie et œufs',
          'Épicerie salée', 'Épicerie sucrée', 'Épices et condiments', 'Boulangerie', 'Surgelés', 'Rayon frais', 'Boissons']
CHAMPS = ['id', 'titre', 'categorie', 'type_repas', 'famille', 'portions', 'ingredients', 'ingredients_detail', 'etapes',
          'temperature', 'temps_cuisson', 'sources', 'testee', 'complete', 'vues_max', 'preuve']
F_VERS_C = {300: 150, 325: 160, 330: 165, 350: 180, 360: 180, 370: 190, 375: 190, 380: 190, 390: 200, 400: 200, 425: 220}
SITES_RETENUS = ['BBC Good Food', 'Skinnytaste', 'Well Plated']
SEUIL_AVIS, SEUIL_NOTE = 10, 4.0
PROUVEE = 'notée par des cuisiniers'
NIVEAUX = [PROUVEE, 'notée, sous la barre', 'aucune']
MINIMUM = 200
EN_LETTRES = dict(enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()))
EN_LETTRES.update({30: 'thirty', 40: 'forty', 45: 'forty-five'})
MOTS_VIDES = set("de du des la le les au aux a et en d l un une facon maison express sur avec ou airfryer air fryer mini".split())

erreurs, alertes = [], []
def err(r, msg): erreurs.append(f"[{r.get('id') or r.get('titre') or '?'}] {msg}")
def alerte(r, msg): alertes.append(f"[{r.get('id') or r.get('titre') or '?'}] {msg}")

def norm(s):
    s = unicodedata.normalize('NFD', s.lower().replace('œ', 'oe'))
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()

def mots(s):
    return {m.rstrip('sx') for m in norm(s).split() if m not in MOTS_VIDES and len(m) > 2}

def nombres(s):
    return [int(n) for n in re.findall(r'\d+', s or '')]


def verifier_champs(recettes):
    for r in recettes:
        for c in CHAMPS:
            if c not in r: err(r, f"champ manquant : {c}")
        if erreurs and any(e.startswith(f"[{r.get('id')}] champ manquant") for e in erreurs): continue
        if r['type_repas'] not in TYPES: err(r, f"type de repas inconnu : {r['type_repas']}")
        if r['famille'] not in FAMILLES: err(r, f"famille inconnue : {r['famille']}")
        if r['portions'] != '2 personnes': err(r, "les quantités doivent être pour 2 personnes")
        if not isinstance(r['testee'], bool): err(r, "« testee » doit valoir true ou false")
        if len(r['etapes']) < 3: err(r, "moins de 3 étapes")
        if not re.search(r'\d{3}°C', r['temperature'] or ''): err(r, "température absente ou mal écrite")
        if 'min' not in (r['temps_cuisson'] or ''): err(r, "temps de cuisson absent")
        if any('vous' in norm(e).split() or 'votre' in norm(e).split() for e in r['etapes']): err(r, "une étape vouvoie")
        det = r['ingredients_detail']
        if not det or len(det) != len(r['ingredients']): err(r, "ingrédients et détail ne correspondent pas")
        for i in det:
            if not i.get('nom'): err(r, "ingrédient sans nom")
            if i.get('rayon') not in RAYONS: err(r, f"rayon inconnu pour « {i.get('nom')} » : {i.get('rayon')}")
            q = i.get('quantite')
            if q is None:
                if not i.get('placard'): err(r, f"quantité manquante pour « {i.get('nom')} »")
            elif not isinstance(q, (int, float)) or q <= 0: err(r, f"quantité non chiffrée pour « {i.get('nom')} »")
            if not i.get('unite'): err(r, f"unité manquante pour « {i.get('nom')} »")
        chiffres = [i for i in det if i.get('quantite') is not None]
        if len(chiffres) < 3 and len(det) > 3: err(r, "moins de 3 ingrédients chiffrés")


def verifier_sources(recettes):
    for r in recettes:
        src = r.get('sources') or []
        if not src: err(r, "aucune source"); continue
        for s in src:
            if not re.match(r'https://[^/]+\.[a-z]+/', s.get('url') or ''): err(r, f"adresse de source invalide : {s.get('url')}")
            for c in ('site', 'temperature', 'temps_cuisson'):
                if not s.get(c): err(r, f"source sans « {c} » : {s.get('url')}")
        p = src[0]
        if r.get('temps_cuisson') != p.get('temps_cuisson'):
            err(r, f"temps « {r.get('temps_cuisson')} » différent de la source principale « {p.get('temps_cuisson')} »")
        ts, tr = nombres(p.get('temperature')), nombres(r.get('temperature'))
        if '°F' in (p.get('temperature') or ''): ts = [F_VERS_C.get(t) for t in ts]
        if ts != tr: err(r, f"température « {r.get('temperature')} » différente de la source principale « {p.get('temperature')} »")
        if len(src) > 1 and not r.get('note_cuisson'): err(r, "plusieurs sources mais aucune note pour dire si elles concordent")


def verifier_doublons(recettes, existant):
    ids, titres = {}, {}
    for r in recettes:
        for vus, cle in ((ids, r.get('id')), (titres, norm(r.get('titre', '')))):
            if cle in vus: err(r, f"doublon dans la banque avec « {vus[cle]} »")
            vus[cle] = r.get('titre')
    urls = Counter(s['url'] for r in recettes for s in r.get('sources', [])[:1])
    for u, n in urls.items():
        if n > 1: erreurs.append(f"la même page sert de source principale à {n} recettes : {u}")
    anciens = [(e['titre'], norm(e['titre']), mots(e['titre'])) for e in existant]
    for r in recettes:
        m = mots(r['titre'])
        for titre, n, me in anciens:
            if n == norm(r['titre']): err(r, f"même titre qu'une recette existante : « {titre} »"); continue
            if not m or not me: continue
            j = len(m & me) / len(m | me)
            if j >= 0.6: err(r, f"trop proche d'une recette existante : « {titre} » ({j:.0%} de mots communs)")
            elif j >= 0.4: alerte(r, f"ressemble à « {titre} » ({j:.0%} de mots communs) — à regarder à l'œil")
    for i, a in enumerate(recettes):
        for b in recettes[i + 1:]:
            ma, mb = mots(a['titre']), mots(b['titre'])
            if ma and mb and len(ma & mb) / len(ma | mb) >= 0.6: err(a, f"trop proche de « {b['titre']} » dans la banque")


def verifier_preuves(banque):
    """Le niveau de preuve écrit doit correspondre à la note et au nombre d'avis de la source principale."""
    def passe(src):
        return src.get('site') in SITES_RETENUS and (src.get('avis') or 0) >= SEUIL_AVIS and (src.get('note') or 0) >= SEUIL_NOTE
    for r in [x for x in banque if x.get('sources')]:
        s, p = r['sources'][0], r.get('preuve') or {}
        if p.get('niveau') not in NIVEAUX: err(r, f"niveau de preuve inconnu : {p.get('niveau')}"); continue
        if 'avis' not in s or 'note' not in s: err(r, "note ou nombre d'avis absent sur la source principale"); continue
        if (p.get('note'), p.get('avis')) != (s['note'], s['avis'] or 0): err(r, "la preuve ne reprend pas la note de la source principale")
        if p['niveau'] == PROUVEE:
            if not passe(s): err(r, f"dite « {PROUVEE} » mais {s.get('site')} · {s['note']}/5 · {s['avis']} avis ne passe pas la barre")
        else:
            if passe(s): err(r, f"passe la barre de preuve : son niveau doit être « {PROUVEE} »")
            if not p.get('raison'): err(r, "recette sans preuve et sans raison écrite")
            if p['niveau'] == 'aucune' and s['avis']: err(r, "niveau « aucune » alors que la fiche a des avis")
        if r['testee']: alerte(r, "marquée testée : vérifie que Robin l'a bien cuisinée")


def verifier_reperes(banque, reperes):
    """Chaque fourchette doit sortir de ses fiches notées ; chaque recette rattachée reçoit un verdict."""
    par_id = {}
    for rep in reperes:
        rid = {'id': 'repère ' + str(rep.get('id'))}
        if rep.get('id') in par_id: err(rid, "repère en double")
        par_id[rep.get('id')] = rep
        fiches = [x for x in rep.get('references', []) if x.get('type') == 'fiche notée']
        if not fiches: err(rid, "aucune fiche notée"); continue
        for x in rep['references']:
            if not re.match(r'https://[^/]+\.[a-z]+/', x.get('url') or ''): err(rid, f"référence sans adresse : {x.get('url')}")
            if not x.get('temperature_c') or not x.get('minutes'): err(rid, f"référence sans réglage : {x.get('url')}")
        for x in fiches:
            if x.get('site') not in SITES_RETENUS: err(rid, f"fiche hors des trois sites retenus : {x.get('url')}")
            if (x.get('avis') or 0) < SEUIL_AVIS or (x.get('note') or 0) < SEUIL_NOTE: err(rid, f"fiche sous la barre de preuve : {x.get('url')}")
        f = rep.get('fourchette') or {}
        if any(not x.get('temperature_c') or not x.get('minutes') for x in fiches): continue
        calc_t = [min(x['temperature_c'] for x in fiches), max(x['temperature_c'] for x in fiches)]
        calc_m = [min(x['minutes'][0] for x in fiches), max(x['minutes'][1] for x in fiches)]
        if f.get('temperature_c') != calc_t or f.get('minutes') != calc_m:
            err(rid, f"fourchette {f} différente de celle des fiches ({calc_t} °C, {calc_m} min)")
    for r in banque:
        lien = r.get('repere')
        if not lien: continue
        rep = par_id.get(lien.get('id'))
        if not rep: err(r, f"repère inconnu : {lien.get('id')}"); continue
        if lien['temperature_c'] not in nombres(r['temperature']): err(r, "la température du repère n'est pas celle de la recette")
        r['_verdict'] = verdict(lien, rep)
        if r['_verdict'].startswith('plus court'): alerte(r, f"temps {r['_verdict']} ({rep['aliment']})")


def verdict(lien, rep):
    (flo, fhi), (tlo, thi) = rep['fourchette']['minutes'], rep['fourchette']['temperature_c']
    lo, hi = lien['minutes']
    ou = f"{flo} à {fhi} min" if flo != fhi else f"{flo} min"
    if hi < flo: v = f"plus court que le repère ({ou})"
    elif lo > fhi: v = f"plus long que le repère ({ou})"
    else: v = "dans le repère"
    if not tlo <= lien['temperature_c'] <= thi: v += f", température hors repère ({tlo} à {thi}°C)"
    return v


PAGES = {}
def page(url):
    if url not in PAGES:
        out = subprocess.run(['curl', '-sL', '-m', '40', '--compressed', '-A',
                              'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
                              '-H', 'Accept-Language: fr-FR,fr;q=0.9,en;q=0.8', url], capture_output=True).stdout
        PAGES[url] = out.decode('utf-8', 'replace')
    return PAGES[url]


def texte_page(url):
    p = page(url)
    # Le texte utile est souvent dans la fiche structurée (JSON-LD) : on la garde, on retire styles et autres scripts.
    fiches = ' '.join(re.findall(r'(?is)<script[^>]*application/ld\+json[^>]*>(.*?)</script>', p))
    fiches = fiches.encode().decode('unicode_escape', 'ignore') if '\\u00' in fiches else fiches
    corps = re.sub(r'(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>', ' ', p)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', corps + ' ' + fiches))
    return re.sub(r'\s+', ' ', t.replace(' ', ' ').replace('\xa0', ' '))


def note_page(url):
    """(note sur 5, nombre d'avis) affichés par la page elle-même."""
    p = page(url)
    m = re.search(r'"userRatings"\s*:\s*\{"avg":([\d.]+),"total":(\d+)', p)   # BBC Good Food : note non arrondie
    if m: return float(m.group(1)), int(m.group(2))
    best = (None, 0)
    for m in re.finditer(r'"aggregateRating"\s*:\s*\{(.*?)\}', p, re.S):
        v = re.search(r'"ratingValue"\s*:\s*"?([\d.,]+)', m.group(1))
        n = re.search(r'"(?:ratingCount|reviewCount)"\s*:\s*"?(\d+)', m.group(1))
        if v and n and int(n.group(1)) >= best[1]:
            best = (round(float(v.group(1).replace(',', '.').rstrip('.')), 2), int(n.group(1)))
    return best


def relire_reglage(qui, url, temperature, temps):
    t = texte_page(url)
    if len(t) < 2000: err(qui, f"page source illisible ({len(t)} caractères) : {url}"); return False
    for temp in nombres(temperature):
        if not re.search(rf'\b{temp}\s?(?:[°º]\s?[CF]?|[CFcf]\b|[cC]/|degrees)', t): err(qui, f"{temp}° introuvable sur {url}")
    for duree in nombres(temps):
        # « 8 min », « 6 to 8 minutes », « 4 to 7 more minutes », ou « for 6 to 8 » quand la page oublie l'unité
        motif = (rf'\b{duree}\s?(?:-|–|à|to)?\s?(?:\d+\s?)?(?:more\s|additional\s|extra\s)?(?:min|mins|minutes?)\b'
                 rf'|\b(?:for|pendant)\s(?:\d+\s?(?:-|–|à|to)\s?)?{duree}\b'
                 rf'|\b{duree}\s?(?:h\b|heures?\b|hours?\b|hrs?\b)'
                 + (rf'|\b{EN_LETTRES[duree]}\s(?:(?:to|or|à)\s\w+\s)?(?:more\s|additional\s|extra\s)?(?:minutes?|heures?|hours?)\b' if duree in EN_LETTRES else ''))
        if not re.search(motif, t): err(qui, f"{duree} min introuvable sur {url}")
    return True


def relire_note(qui, url, note, avis):
    n, a = note_page(url)
    if n is None: err(qui, f"note introuvable sur {url}"); return
    if a < SEUIL_AVIS or n < SEUIL_NOTE: err(qui, f"la page affiche {n}/5 sur {a} avis, sous la barre : {url}")
    elif abs(n - note) > 0.1 or a < avis: alerte(qui, f"la note a bougé : {note}/5 · {avis} avis notés, {n}/5 · {a} avis sur la page {url}")


def relire_sources(banque, reperes):
    """Relit chaque page : la température et chaque durée notées doivent s'y trouver, et pour les fiches
    qui servent de preuve, la note et le nombre d'avis aussi. Les fils Reddit ne sont pas relus (lus via Treg)."""
    for r in banque:
        for s in r['sources']:
            if relire_reglage(r, s['url'], s['temperature'], s['temps_cuisson']) and r['preuve']['niveau'] == PROUVEE:
                relire_note(r, s['url'], s['note'], s['avis'])
    for rep in reperes:
        rid = {'id': 'repère ' + rep['id']}
        for x in rep['references']:
            if x['type'] != 'fiche notée': continue
            if relire_reglage(rid, x['url'], x['temperature'], x['temps_cuisson']): relire_note(rid, x['url'], x['note'], x['avis'])
    print(f"{len(PAGES)} pages relues")


def tableau_familles(banque, existant, classement):
    lignes = ["| Famille | Prouvées (10 avis et 4/5) | Sans preuve | Nouveaux dîners | Dîners complets déjà là (72 d'origine) | Total |",
              "|---|---|---|---|---|---|"]
    diners = [r for r in banque if r['type_repas'] == 'dîner']
    prouv = Counter(r['famille'] for r in diners if r['preuve']['niveau'] == PROUVEE)
    sans = Counter(r['famille'] for r in diners if r['preuve']['niveau'] != PROUVEE)
    complets = {e['titre'] for e in existant if e.get('complete')}
    deja = Counter(c['famille'] for t, c in classement.items() if c['type_repas'] == 'dîner' and t in complets)
    for f in FAMILLES:
        lignes.append(f"| {f.capitalize()} | {prouv[f]} | {sans[f]} | {prouv[f] + sans[f]} | {deja[f]} | {prouv[f] + sans[f] + deja[f]} |")
    tp, ts, td = (sum(c[f] for f in FAMILLES) for c in (prouv, sans, deja))
    lignes.append(f"| **Total** | **{tp}** | **{ts}** | **{tp + ts}** | **{td}** | **{tp + ts + td}** |")
    return '\n'.join(lignes), tp + ts + td


def fr(x):
    return str(x).replace('.', ',')


def ecrire_md(banque, reperes, existant, classement):
    tab, total = tableau_familles(banque, existant, classement)
    sites = Counter(s['site'] for r in banque for s in r['sources'][:1])
    niv = Counter(r['preuve']['niveau'] for r in banque)
    blocs = [tab, '', f"Soit {total} dîners complets : de quoi remplir {total // 7} semaines de 7 dîners sans répéter un plat.", '',
             "Niveaux de preuve : " + ', '.join(f"« {n} » {niv[n]}" for n in NIVEAUX) + '.', '',
             "Sources principales : " + ', '.join(f"{s} ({n})" for s, n in sites.most_common()) + '.', '']
    blocs += ["## Les recettes de la banque", "",
              "« Preuve » donne le niveau, puis la note et le nombre d'avis lus sur la fiche source. "
              "« Face au repère » compare le temps aux autres fiches notées du même aliment (tableau des repères plus bas) ; "
              "un tiret veut dire que le plat n'a pas été rattaché à un aliment.", ""]
    def preuve(r):
        p = r['preuve']
        if p['niveau'] == PROUVEE: return f"✅ {fr(p['note'])}/5 · {p['avis']} avis"
        if p['niveau'] == 'aucune': return "aucun avis"
        return f"⚠️ {fr(p['note'])}/5 · {p['avis']} avis"
    for f in FAMILLES:
        blocs += [f"### {f.capitalize()}", "", "| Recette | Cuisson | Source | Preuve | Face au repère |", "|---|---|---|---|---|"]
        for r in sorted([x for x in banque if x['famille'] == f], key=lambda x: NIVEAUX.index(x['preuve']['niveau'])):
            src = ' + '.join(f"[{s['site']}]({s['url']})" for s in r['sources'])
            blocs.append(f"| {r['titre']} | {r['temperature']} · {r['temps_cuisson']} | {src} | {preuve(r)} | {r.get('_verdict', '—')} |")
        blocs.append('')
    blocs += ["## Les repères de cuisson", "",
              "Pour chaque aliment, la fourchette vient des fiches notées (détail et adresses dans `reperes_cuisson.json`). "
              "Les retours Reddit sont un complément : ils n'entrent pas dans la fourchette.", "",
              "| Aliment | Température | Temps | Fiches notées | Avis cumulés | Retours Reddit |", "|---|---|---|---|---|---|"]
    reddit = []
    for rep in reperes:
        fiches = [x for x in rep['references'] if x['type'] == 'fiche notée']
        retours = [x for x in rep['references'] if x['type'] != 'fiche notée']
        reddit += [(rep['aliment'], x) for x in retours]
        (tlo, thi), (mlo, mhi) = rep['fourchette']['temperature_c'], rep['fourchette']['minutes']
        blocs.append(f"| {rep['aliment']} | {tlo if tlo == thi else f'{tlo} à {thi}'}°C | {mlo if mlo == mhi else f'{mlo} à {mhi}'} min | "
                     f"{len(fiches)} | {sum(x['avis'] for x in fiches)} | {len(retours) or '—'} |")
    blocs += ['', "Ce que disent les retours Reddit (r/airfryer), avec le nombre de votes du commentaire :", '']
    for aliment, x in reddit:
        blocs.append(f"- {aliment} — {x['resume']} ([{x['votes_commentaire']} votes]({x['url']}))")
    blocs.append('')
    sans = [r for r in banque if r['preuve']['niveau'] != PROUVEE and not r['testee']]
    hors = [r for r in banque if r.get('_verdict', 'dans le repère') != 'dans le repère']
    blocs += ["## Ce qui reste à tester en cuisine", "",
              f"Aucune des {len(banque)} recettes n'a encore été cuisinée par Robin. Quand tu en cuisines une, passe « testee » à true "
              "dans `banque_diners.json` et corrige le temps si ton airfryer chauffe différemment.", "",
              f"**En priorité : les {len(sans)} recettes sans preuve.** Leur temps et leur température viennent bien de leur fiche, "
              "mais aucun groupe de cuisiniers ne les a confirmés. Ce sont elles qu'il faut essayer avant de les mettre en avant dans l'app.", ""]
    for f in FAMILLES:
        blocs += [f"### Sans preuve — {f}", "", "| Recette | Réglage de la source | Source | Pourquoi |", "|---|---|---|---|"]
        for r in [x for x in sans if x['famille'] == f]:
            s = r['sources'][0]
            blocs.append(f"| {r['titre']} | {r['temperature']} · {r['temps_cuisson']} | [{s['site']}]({s['url']}) | {r['preuve']['raison']} |")
        blocs.append('')
    if hors:
        blocs += ["**À regarder aussi : les recettes dont le temps sort de la fourchette des fiches comparables.**", "",
                  "| Recette | Cuisson | Écart | Explication |", "|---|---|---|---|"]
        for r in hors:
            blocs.append(f"| {r['titre']} | {r['temperature']} · {r['temps_cuisson']} | {r['_verdict']} | {r.get('note_cuisson') or ''} |")
        blocs.append('')
    genere = '\n'.join(blocs)
    debut, fin = '<!-- DÉBUT TABLEAUX (écrits par verifier_banque.py --md) -->', '<!-- FIN TABLEAUX -->'
    doc = open(MD, encoding='utf-8').read()
    if debut not in doc or fin not in doc: sys.exit("BANQUE.md : repères de tableaux introuvables")
    doc = doc[:doc.index(debut) + len(debut)] + '\n\n' + genere + '\n' + doc[doc.index(fin):]
    open(MD, 'w', encoding='utf-8').write(doc)
    print("BANQUE.md mis à jour")


def verifier_allergenes(banque):
    """Chaque fiche doit avoir « allergenes » (les 14 de l'UE) et « allergenes_a_relire », et ils doivent
    correspondre à ce que allergenes.py lit dans ses ingrédients (sinon : relancer allergenes.py)."""
    sys.path.insert(0, ICI)
    import allergenes as A
    for pb in A.tester_formes():   # chaque mot-clé au masculin, féminin et pluriel, et les exemples réels
        erreurs.append(f"allergenes.py : {pb}")
    for r in banque:
        if 'allergenes' not in r or not isinstance(r['allergenes'], list):
            err(r, "champ « allergenes » absent : lance python3 data/recettes/allergenes.py"); continue
        if not isinstance(r.get('allergenes_a_relire'), list):
            err(r, "champ « allergenes_a_relire » absent : lance python3 data/recettes/allergenes.py"); continue
        for a in r['allergenes']:
            if a.get('allergene') not in A.ALLERGENES: err(r, f"allergène inconnu : {a.get('allergene')}")
            if a.get('statut') not in (A.P, A.M): err(r, f"statut d'allergène inconnu : {a.get('statut')}")
            if not a.get('ingredients'): err(r, f"allergène {a.get('allergene')} sans ingrédient qui l'apporte")
        if r['allergenes'] != A.allergenes(r) or r['allergenes_a_relire'] != A.a_relire(r, r['allergenes']):
            err(r, "allergènes pas à jour avec les ingrédients : relance python3 data/recettes/allergenes.py")


def main():
    banque = json.load(open(BANQUE, encoding='utf-8'))
    reperes = json.load(open(REPERES, encoding='utf-8'))['reperes']
    existant = json.load(open(EXISTANT, encoding='utf-8'))
    classement = json.load(open(CLASSEMENT, encoding='utf-8'))['recettes']
    verifier_champs(banque)
    if not erreurs:
        verifier_sources(banque)
        verifier_doublons(banque, existant)
        verifier_preuves(banque)
        verifier_reperes(banque, reperes)
        verifier_allergenes(banque)
    if len(banque) < MINIMUM: erreurs.append(f"seulement {len(banque)} recettes : Robin en veut au moins {MINIMUM}")
    manquants = [e['titre'] for e in existant if e['titre'] not in classement]
    if manquants: erreurs.append(f"recettes existantes sans classement : {manquants}")
    if '--sources' in sys.argv and not erreurs: relire_sources(banque, reperes)
    tab, total = tableau_familles(banque, existant, classement)
    niv = Counter(r['preuve']['niveau'] for r in banque if 'preuve' in r)
    print(f"{len(banque)} recettes dans la banque : " + ', '.join(f"{niv[n]} « {n} »" for n in NIVEAUX)
          + f" ; {sum(1 for r in banque if not r['testee'])} pas encore cuisinées par Robin ; {len(reperes)} repères de cuisson\n")
    print(tab + '\n')
    vus = set()
    for a in alertes:
        if a not in vus: print("À REGARDER", a)
        vus.add(a)
    for e in erreurs: print("ERREUR", e)
    if erreurs: sys.exit(1)
    print(f"OK : champs présents, pas de doublon, source présente, niveau de preuve juste et allergènes à jour pour chaque recette "
          f"({len(vus)} point(s) à regarder).")
    if '--md' in sys.argv: ecrire_md(banque, reperes, existant, classement)


if __name__ == '__main__':
    main()
