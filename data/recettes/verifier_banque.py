#!/usr/bin/env python3
"""Vérifie la banque de dîners prouvés (banque_diners.json), la réserve (reserve_sans_preuve.json)
et les repères de cuisson (reperes_cuisson.json).

    python3 data/recettes/verifier_banque.py            champs, doublons, sources, preuves, repères
    python3 data/recettes/verifier_banque.py --sources  relit en plus chaque page source : temps, température,
                                                        note et nombre d'avis (il faut Internet)
    python3 data/recettes/verifier_banque.py --md       réécrit les tableaux de BANQUE.md

Une recette n'entre dans la banque que si sa fiche source vient d'un des trois sites retenus
(BBC Good Food, Skinnytaste, Well Plated) ET porte au moins 10 avis de cuisiniers avec une note de 4/5 ou plus.
Les autres vont dans la réserve.

Le script sort avec le code 1 dès qu'une erreur est trouvée.
"""
import json, os, re, sys, unicodedata, subprocess, html
from collections import Counter, defaultdict

ICI = os.path.dirname(os.path.abspath(__file__))
BANQUE = os.path.join(ICI, 'banque_diners.json')
RESERVE = os.path.join(ICI, 'reserve_sans_preuve.json')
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
F_VERS_C = {350: 180, 360: 180, 370: 190, 375: 190, 380: 190, 390: 200, 400: 200, 425: 220}
SITES_RETENUS = ['BBC Good Food', 'Skinnytaste', 'Well Plated']
SEUIL_AVIS, SEUIL_NOTE = 10, 4.0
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


def verifier_preuves(banque, reserve):
    """Banque : la fiche principale vient d'un des trois sites retenus, avec au moins 10 avis et 4/5.
    Réserve : aucune recette n'y passe la barre (sinon elle doit monter dans la banque)."""
    def passe(r):
        s = r['sources'][0]
        return s.get('site') in SITES_RETENUS and (s.get('avis') or 0) >= SEUIL_AVIS and (s.get('note') or 0) >= SEUIL_NOTE
    banque, reserve = [r for r in banque if r.get('sources')], [r for r in reserve if r.get('sources')]
    for r in banque:
        s, p = r['sources'][0], r.get('preuve') or {}
        if s.get('site') not in SITES_RETENUS: err(r, f"source principale « {s.get('site')} » hors des trois sites retenus")
        if not isinstance(s.get('note'), (int, float)) or not isinstance(s.get('avis'), int):
            err(r, "note ou nombre d'avis absent sur la source principale"); continue
        if s['avis'] < SEUIL_AVIS: err(r, f"seulement {s['avis']} avis (il en faut {SEUIL_AVIS})")
        if s['note'] < SEUIL_NOTE: err(r, f"note {s['note']}/5 sous la barre de {SEUIL_NOTE}")
        if p.get('niveau') != 'notée par des cuisiniers': err(r, f"niveau de preuve inattendu : {p.get('niveau')}")
        if (p.get('note'), p.get('avis')) != (s['note'], s['avis']): err(r, "la preuve ne reprend pas la note de la source principale")
        if r['testee']: alerte(r, "marquée testée : vérifie que Robin l'a bien cuisinée")
    ids = {r['id'] for r in banque}
    for r in reserve:
        p = r.get('preuve') or {}
        if r['id'] in ids: err(r, "présente à la fois dans la banque et dans la réserve")
        if p.get('niveau') != 'aucune' or not p.get('raison'): err(r, "recette de réserve sans raison écrite")
        if passe(r): err(r, "passe la barre de preuve : elle doit monter dans la banque")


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
        if not re.search(rf'\b{temp}\s?(?:°\s?[CF]?|[CF]\b|degrees)', t): err(qui, f"{temp}° introuvable sur {url}")
    for duree in nombres(temps):
        # « 8 min », « 6 to 8 minutes », « 4 to 7 more minutes », ou « for 6 to 8 » quand la page oublie l'unité
        motif = (rf'\b{duree}\s?(?:-|–|à|to)?\s?(?:\d+\s?)?(?:more\s|additional\s|extra\s)?(?:min|mins|minutes?)\b'
                 rf'|\b(?:for|pendant)\s(?:\d+\s?(?:-|–|à|to)\s?)?{duree}\b')
        if not re.search(motif, t): err(qui, f"{duree} min introuvable sur {url}")
    return True


def relire_note(qui, url, note, avis):
    n, a = note_page(url)
    if n is None: err(qui, f"note introuvable sur {url}"); return
    if a < SEUIL_AVIS or n < SEUIL_NOTE: err(qui, f"la page affiche {n}/5 sur {a} avis, sous la barre : {url}")
    elif abs(n - note) > 0.1 or a < avis: alerte(qui, f"la note a bougé : {note}/5 · {avis} avis notés, {n}/5 · {a} avis sur la page {url}")


def relire_sources(banque, reserve, reperes):
    """Relit chaque page : la température et chaque durée notées doivent s'y trouver, et pour les fiches
    qui servent de preuve, la note et le nombre d'avis aussi. Les fils Reddit ne sont pas relus (lus via Treg)."""
    for r in banque + reserve:
        for s in r['sources']:
            if relire_reglage(r, s['url'], s['temperature'], s['temps_cuisson']) and r in banque:
                relire_note(r, s['url'], s['note'], s['avis'])
    for rep in reperes:
        rid = {'id': 'repère ' + rep['id']}
        for x in rep['references']:
            if x['type'] != 'fiche notée': continue
            if relire_reglage(rid, x['url'], x['temperature'], x['temps_cuisson']): relire_note(rid, x['url'], x['note'], x['avis'])
    print(f"{len(PAGES)} pages relues")


def tableau_familles(recettes, existant, classement):
    lignes = ["| Famille | Dîners prouvés (banque) | Dîners complets déjà là (72 d'origine) | Total | En réserve, sans preuve |", "|---|---|---|---|---|"]
    banque, reserve = recettes
    nouveaux = Counter(r['famille'] for r in banque if r['type_repas'] == 'dîner')
    attente = Counter(r['famille'] for r in reserve if r['type_repas'] == 'dîner')
    complets = {e['titre'] for e in existant if e.get('complete')}
    deja = Counter(c['famille'] for t, c in classement.items() if c['type_repas'] == 'dîner' and t in complets)
    for f in FAMILLES:
        lignes.append(f"| {f.capitalize()} | {nouveaux[f]} | {deja[f]} | {nouveaux[f] + deja[f]} | {attente[f]} |")
    tn, td, ta = (sum(c[f] for f in FAMILLES) for c in (nouveaux, deja, attente))
    lignes.append(f"| **Total** | **{tn}** | **{td}** | **{tn + td}** | **{ta}** |")
    return '\n'.join(lignes), tn + td


def fr(x):
    return str(x).replace('.', ',')


def ecrire_md(banque, reserve, reperes, existant, classement):
    tab, total = tableau_familles((banque, reserve), existant, classement)
    sites = Counter(s['site'] for r in banque for s in r['sources'][:1])
    blocs = [tab, '', f"Soit {total} dîners complets : de quoi remplir {total // 7} semaines de 7 dîners sans répéter un plat.", '',
             "Sources principales de la banque : " + ', '.join(f"{s} ({n})" for s, n in sites.most_common()) + '.', '']
    blocs += ["## Les recettes de la banque", "",
              "La colonne « Preuve » donne la note et le nombre d'avis de cuisiniers lus sur la fiche source. "
              "La colonne « Face au repère » compare le temps de la recette aux autres fiches notées du même aliment "
              "(tableau des repères plus bas) ; un tiret veut dire que le plat n'a pas d'aliment comparable.", ""]
    for f in FAMILLES:
        blocs += [f"### {f.capitalize()}", "", "| Recette | Cuisson | Preuve | Face au repère | Cuisinée par Robin |", "|---|---|---|---|---|"]
        for r in [x for x in banque if x['famille'] == f]:
            preuve = ' + '.join(f"[{s['site']}]({s['url']}) {fr(s['note'])}/5 · {s['avis']} avis" for s in r['sources'])
            blocs.append(f"| {r['titre']} | {r['temperature']} · {r['temps_cuisson']} | {preuve} | {r.get('_verdict', '—')} | {'oui' if r['testee'] else 'non'} |")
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
    pas_cuisinees = [r for r in banque if not r['testee']]
    hors = [r for r in pas_cuisinees if r.get('_verdict', 'dans le repère') != 'dans le repère']
    blocs += ["## Ce qui reste à tester en cuisine", "",
              f"**Dans la banque : {len(pas_cuisinees)} recettes sur {len(banque)} n'ont pas encore été cuisinées par Robin.** "
              "Leur réglage est prouvé par d'autres cuisiniers, donc rien ne bloque pour les mettre dans l'app. "
              "Quand tu en cuisines une, passe « testee » à true dans `banque_diners.json` et corrige le temps si ton airfryer chauffe différemment.", ""]
    if hors:
        blocs += ["Celles à regarder d'abord, parce que leur temps sort de la fourchette des fiches comparables "
                  "(c'est expliqué par la recette elle-même, mais c'est là qu'un écart se verrait) :", "",
                  "| Recette | Cuisson | Écart | Pourquoi |", "|---|---|---|---|"]
        for r in hors:
            blocs.append(f"| {r['titre']} | {r['temperature']} · {r['temps_cuisson']} | {r['_verdict']} | {r.get('note_cuisson') or ''} |")
        blocs.append('')
    blocs += [f"**Dans la réserve : {len(reserve)} recettes sans preuve.** Elles ne sont pas dans la banque. "
              "Chacune a une source et un réglage, mais pas assez d'avis de cuisiniers pour s'y fier sans essai. "
              "Une recette de réserve entre dans la banque le jour où tu l'as cuisinée et validée.", ""]
    for f in FAMILLES:
        blocs += [f"### Réserve — {f}", "", "| Recette | Réglage de la source | Source | Pourquoi elle reste en réserve |", "|---|---|---|---|"]
        for r in [x for x in reserve if x['famille'] == f]:
            s = r['sources'][0]
            blocs.append(f"| {r['titre']} | {r['temperature']} · {r['temps_cuisson']} | [{s['site']}]({s['url']}) | {r['preuve']['raison']} |")
        blocs.append('')
    genere = '\n'.join(blocs)
    debut, fin = '<!-- DÉBUT TABLEAUX (écrits par verifier_banque.py --md) -->', '<!-- FIN TABLEAUX -->'
    doc = open(MD, encoding='utf-8').read()
    if debut not in doc or fin not in doc: sys.exit("BANQUE.md : repères de tableaux introuvables")
    doc = doc[:doc.index(debut) + len(debut)] + '\n\n' + genere + '\n' + doc[doc.index(fin):]
    open(MD, 'w', encoding='utf-8').write(doc)
    print("BANQUE.md mis à jour")


def main():
    banque = json.load(open(BANQUE, encoding='utf-8'))
    reserve = json.load(open(RESERVE, encoding='utf-8'))
    reperes = json.load(open(REPERES, encoding='utf-8'))['reperes']
    existant = json.load(open(EXISTANT, encoding='utf-8'))
    classement = json.load(open(CLASSEMENT, encoding='utf-8'))['recettes']
    verifier_champs(banque + reserve)
    if not erreurs:
        verifier_sources(banque + reserve)
        verifier_doublons(banque, existant)
        verifier_doublons(reserve, existant)
        verifier_preuves(banque, reserve)
        verifier_reperes(banque, reperes)
    manquants = [e['titre'] for e in existant if e['titre'] not in classement]
    if manquants: erreurs.append(f"recettes existantes sans classement : {manquants}")
    if '--sources' in sys.argv and not erreurs: relire_sources(banque, reserve, reperes)
    tab, total = tableau_familles((banque, reserve), existant, classement)
    print(f"{len(banque)} recettes prouvées dans la banque ({sum(1 for r in banque if not r['testee'])} pas encore cuisinées par Robin), "
          f"{len(reserve)} en réserve, {len(reperes)} repères de cuisson\n")
    print(tab + '\n')
    vus = set()
    for a in alertes:
        if a not in vus: print("À REGARDER", a)
        vus.add(a)
    for e in erreurs: print("ERREUR", e)
    if erreurs: sys.exit(1)
    print(f"OK : champs présents, pas de doublon, source présente, preuve présente pour chaque recette de la banque "
          f"({len(vus)} point(s) à regarder).")
    if '--md' in sys.argv: ecrire_md(banque, reserve, reperes, existant, classement)


if __name__ == '__main__':
    main()
