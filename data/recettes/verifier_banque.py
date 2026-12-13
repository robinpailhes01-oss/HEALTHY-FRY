#!/usr/bin/env python3
"""Vérifie la banque de dîners (banque_diners.json).

    python3 data/recettes/verifier_banque.py            champs, doublons, sources
    python3 data/recettes/verifier_banque.py --sources  relit en plus chaque page source (il faut Internet)
    python3 data/recettes/verifier_banque.py --md       réécrit les tableaux de BANQUE.md

Le script sort avec le code 1 dès qu'une erreur est trouvée.
"""
import json, os, re, sys, unicodedata, subprocess, html
from collections import Counter, defaultdict

ICI = os.path.dirname(os.path.abspath(__file__))
BANQUE = os.path.join(ICI, 'banque_diners.json')
EXISTANT = os.path.join(ICI, 'recettes.json')
CLASSEMENT = os.path.join(ICI, 'classement_existant.json')
MD = os.path.join(ICI, 'BANQUE.md')

FAMILLES = ['poulet', 'poisson', 'végétarien', 'porc', 'bœuf']
TYPES = ['dîner', 'apéro', 'dessert']
RAYONS = ['Fruits et légumes', 'Boucherie et volaille', 'Poissonnerie', 'Charcuterie', 'Crèmerie et œufs',
          'Épicerie salée', 'Épicerie sucrée', 'Épices et condiments', 'Boulangerie', 'Surgelés', 'Rayon frais', 'Boissons']
CHAMPS = ['id', 'titre', 'categorie', 'type_repas', 'famille', 'portions', 'ingredients', 'ingredients_detail', 'etapes',
          'temperature', 'temps_cuisson', 'sources', 'testee', 'complete', 'vues_max', 'priorite_test']
F_VERS_C = {350: 180, 370: 190, 375: 190, 400: 200, 425: 220}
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
        if r['priorite_test'] not in ('haute', 'normale'): err(r, "priorité de test inconnue")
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


def texte_page(url):
    out = subprocess.run(['curl', '-sL', '-m', '40', '--compressed', '-A',
                          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
                          '-H', 'Accept-Language: fr-FR,fr;q=0.9,en;q=0.8', url], capture_output=True).stdout
    page = out.decode('utf-8', 'replace')
    # Le texte utile est souvent dans la fiche structurée (JSON-LD) : on la garde, on retire styles et autres scripts.
    fiches = ' '.join(re.findall(r'(?is)<script[^>]*application/ld\+json[^>]*>(.*?)</script>', page))
    fiches = fiches.encode().decode('unicode_escape', 'ignore') if '\\u00' in fiches else fiches
    corps = re.sub(r'(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>', ' ', page)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', corps + ' ' + fiches))
    return re.sub(r'\s+', ' ', t.replace(' ', ' ').replace('\xa0', ' '))


def relire_sources(recettes):
    """Relit chaque page source : la température et chaque durée notées doivent s'y trouver."""
    n = 0
    for r in recettes:
        for s in r['sources']:
            t = texte_page(s['url']); n += 1
            if len(t) < 2000: err(r, f"page source illisible ({len(t)} caractères) : {s['url']}"); continue
            for temp in nombres(s['temperature']):
                if not re.search(rf'\b{temp}\s?°?\s?[CF°]', t): err(r, f"{temp}° introuvable sur {s['url']}")
            for duree in nombres(s['temps_cuisson']):
                motif = rf'\b{duree}\s?(?:-|–|à|to)?\s?(?:\d+\s?)?(?:min|mins|minutes?)\b'
                if not re.search(motif, t): err(r, f"{duree} min introuvable sur {s['url']}")
    print(f"{n} pages sources relues")


def tableau_familles(recettes, existant, classement):
    lignes = ["| Famille | Nouveaux dîners (banque) | Dîners complets déjà là (72 d'origine) | Total |", "|---|---|---|---|"]
    nouveaux = Counter(r['famille'] for r in recettes if r['type_repas'] == 'dîner')
    complets = {e['titre'] for e in existant if e.get('complete')}
    deja = Counter(c['famille'] for t, c in classement.items() if c['type_repas'] == 'dîner' and t in complets)
    for f in FAMILLES:
        lignes.append(f"| {f.capitalize()} | {nouveaux[f]} | {deja[f]} | {nouveaux[f] + deja[f]} |")
    tn, td = sum(nouveaux[f] for f in FAMILLES), sum(deja[f] for f in FAMILLES)
    lignes.append(f"| **Total** | **{tn}** | **{td}** | **{tn + td}** |")
    return '\n'.join(lignes), tn + td


def ecrire_md(recettes, existant, classement):
    tab, total = tableau_familles(recettes, existant, classement)
    sites = Counter(s['site'] for r in recettes for s in r['sources'][:1])
    blocs = [tab, '', f"Soit {total} dîners complets : de quoi remplir {total // 7} semaines de 7 dîners sans répéter un plat.", '',
             "Sources principales : " + ', '.join(f"{s} ({n})" for s, n in sites.most_common()) + '.', '']
    blocs += ["## Les recettes de la banque", ""]
    for f in FAMILLES:
        blocs += [f"### {f.capitalize()}", "", "| Recette | Cuisson | Source | Testée |", "|---|---|---|---|"]
        for r in [x for x in recettes if x['famille'] == f]:
            src = ' + '.join(f"[{s['site']}]({s['url']})" for s in r['sources'])
            blocs.append(f"| {r['titre']} | {r['temperature']} · {r['temps_cuisson']} | {src} | {'oui' if r['testee'] else 'non'} |")
        blocs.append('')
    reste = [r for r in recettes if not r['testee']]
    blocs += ["## Ce qui reste à tester en cuisine", "",
              f"{len(reste)} recettes sur {len(recettes)} ne sont pas encore testées. Quand une recette est cuisinée et validée, "
              "passe « testee » à true dans `banque_diners.json` et corrige le temps si besoin.", "",
              "### À tester en premier", "", "| Recette | Famille | Ce qu'il faut vérifier |", "|---|---|---|"]
    for r in [x for x in reste if x['priorite_test'] == 'haute']:
        blocs.append(f"| {r['titre']} | {r['famille']} | {r.get('note_cuisson') or ''} |")
    blocs += ["", "### Ensuite", "", "| Recette | Famille | Réglage à confirmer | Point d'attention |", "|---|---|---|---|"]
    for r in [x for x in reste if x['priorite_test'] != 'haute']:
        blocs.append(f"| {r['titre']} | {r['famille']} | {r['temperature']} · {r['temps_cuisson']} | {r.get('note_cuisson') or r.get('materiel') or ''} |")
    genere = '\n'.join(blocs) + '\n'
    debut, fin = '<!-- DÉBUT TABLEAUX (écrits par verifier_banque.py --md) -->', '<!-- FIN TABLEAUX -->'
    doc = open(MD, encoding='utf-8').read()
    if debut not in doc or fin not in doc: sys.exit("BANQUE.md : repères de tableaux introuvables")
    doc = doc[:doc.index(debut) + len(debut)] + '\n\n' + genere + '\n' + doc[doc.index(fin):]
    open(MD, 'w', encoding='utf-8').write(doc)
    print("BANQUE.md mis à jour")


def main():
    recettes = json.load(open(BANQUE, encoding='utf-8'))
    existant = json.load(open(EXISTANT, encoding='utf-8'))
    classement = json.load(open(CLASSEMENT, encoding='utf-8'))['recettes']
    verifier_champs(recettes)
    if not erreurs:
        verifier_sources(recettes)
        verifier_doublons(recettes, existant)
    manquants = [e['titre'] for e in existant if e['titre'] not in classement]
    if manquants: erreurs.append(f"recettes existantes sans classement : {manquants}")
    if '--sources' in sys.argv and not erreurs: relire_sources(recettes)
    tab, total = tableau_familles(recettes, existant, classement)
    print(f"{len(recettes)} recettes dans la banque, {sum(1 for r in recettes if not r['testee'])} non testées\n")
    print(tab + '\n')
    for a in alertes: print("À REGARDER", a)
    for e in erreurs: print("ERREUR", e)
    if erreurs: sys.exit(1)
    print(f"OK : champs présents, pas de doublon, source présente pour chaque recette ({len(alertes)} point(s) à regarder).")
    if '--md' in sys.argv: ecrire_md(recettes, existant, classement)


if __name__ == '__main__':
    main()
