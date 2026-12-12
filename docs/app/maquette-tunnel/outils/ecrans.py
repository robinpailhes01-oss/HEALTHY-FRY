# Génère les 11 écrans de la maquette (style "natif iOS éditorial") dans project/
import json, os

SANS = "-apple-system, 'SF Pro Text', Inter, sans-serif"
SERIF = "Newsreader, ui-serif, Georgia, serif"
INK, GREEN, MUTED, BG, SURF, LINE, SAGE = "#16261B", "#2E5E3A", "#56635A", "#F4EFE4", "#FBF8F1", "#E6DFD0", "#EEF2E7"
BTN = ("display: flex; align-items: center; justify-content: center; height: 56px; border-radius: 28px; background: #2E5E3A; "
       "color: #FBF8F1; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; text-decoration: none; "
       "box-shadow: 0 10px 24px rgba(46,94,58,0.24)")
EYE = "font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #56635A"
H1 = "margin: 0; font-family: " + SERIF + "; font-weight: 500; letter-spacing: -0.015em; color: #16261B"
IMG = {
 "hero": "/_blob/e7f9175c83f568302433042618abf602",
 "saumon": "/_blob/f8a0ed74b3c1d73b4f56bbc343033f9e",
 "tacos": "/_blob/2fb899a05ce293bcbd114177cd3bdbb7",
 "poulet-citron": "/_blob/b2140fa445c193fd699d0802a449ef20",
 "crevettes": "/_blob/3ae386dbf58916e152b2b0652cfbf0a5",
 "lasagnes": "/_blob/bd948ed8ad098410d5a539b54205c2f1",
 "filet-mignon": "/_blob/48af50c3c3f589d9e13d4b22febbf084",
 "poulet-miel": "/_blob/6a4640d4138b599093e583f78d8b4576",
 "legumes": "/_blob/60bc439cc1baf664390ffc401fc68091",
}
CHECK = ('<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="flex: none"><circle cx="11" cy="11" r="11" fill="#2E5E3A"/>'
         '<path d="M6.2 11.4l3.2 3.2 6.4-7" stroke="#FBF8F1" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')
BACK = ('<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="#16261B" stroke-width="2.2" '
        'fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')

PAGE = '''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>@TITLE@</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap" rel="stylesheet">
<style>
body{margin:0}
a{color:#2E5E3A}a:hover{color:#16261B}
@CSS@</style>
</helmet>
@BODY@
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":@H@}}'>
class Component extends DCLogic {
@JS@
}
</script>
</body>
</html>
'''
ROOT = ("width: 390px; height: @H@px; box-sizing: border-box; background: #F4EFE4; font-family: " + SANS +
        "; color: #16261B; -webkit-font-smoothing: antialiased")

def page(name, title, h, body, js="renderVals() {\nreturn {};\n}", css=""):
    s = PAGE.replace("@BODY@", body).replace("@JS@", js).replace("@CSS@", css).replace("@TITLE@", title)
    for k, v in (("@ROOT@", ROOT), ("@BTN@", BTN), ("@EYE@", EYE), ("@H1@", H1), ("@SERIF@", SERIF), ("@SANS@", SANS),
                 ("@CHECK@", CHECK), ("@BACK@", BACK)):
        s = s.replace(k, v)
    for k, v in IMG.items():
        s = s.replace("@IMG:" + k + "@", v)
    s = s.replace("@H@", str(h))
    assert "@" not in s.replace("@keyframes", "").replace("@media", "").replace("wght@", "").replace("family=Inter:wght", ""), name
    open("project/" + name + ".dc.html", "w").write(s)
    return h

H = {}

# ---------- 1. La promesse ----------
H["Main"] = page("Main", "La promesse", 844, '''<div style="@ROOT@; display: flex; flex-direction: column">
<div style="position: relative; height: 448px; border-radius: 0 0 40px 40px; overflow: hidden; background: #2E5E3A">
<img src="@IMG:hero@" alt="Assiette de saumon doré, citron et herbes" style="display: block; width: 100%; height: 100%; object-fit: cover">
<div style="position: absolute; top: 56px; left: 24px; font-family: @SERIF@; font-style: italic; font-size: 23px; color: #FBF8F1">Healthy Fry</div>
</div>
<div style="flex: 1; padding: 28px 24px 16px; display: flex; flex-direction: column; gap: 12px">
<h1 style="@H1@; font-size: 38px; line-height: 1.05">Ta semaine airfryer, décidée en deux minutes.</h1>
<p style="margin: 0; font-size: 16px; line-height: 1.45; color: #56635A">Le menu, la liste de courses, la cuisson sans se rater.</p>
<div style="margin-top: auto; display: flex; flex-direction: column; align-items: center; gap: 8px">
<a href="Foyer.dc.html" style="@BTN@; width: 100%">Préparer ma semaine</a>
<div style="font-size: 13px; color: #56635A">5 questions · sans créer de compte</div>
<a href="Accueil.dc.html" style="display: flex; align-items: center; height: 44px; font-size: 15px; font-weight: 600; text-decoration: none">J'ai déjà un compte</a>
</div>
</div>
</div>''')

# ---------- 2 à 6. Les questions ----------
QS = [
 dict(f="Foyer", title="Pour combien", step=1, prev="Main", nxt="Airfryer", q="Tu cuisines pour combien ?",
      h="Pour ajuster les quantités et ta liste de courses.", chips=False, multi=False, default=[2],
      opts=[("Juste moi", ""), ("2 personnes", ""), ("3 à 4 personnes", ""), ("5 et plus", "")]),
 dict(f="Airfryer", title="Quel airfryer", step=2, prev="Foyer", nxt="Objectif", q="C'est quoi, ton airfryer ?",
      h="Chaque modèle cuit différemment. On règle les temps sur le tien.", chips=False, multi=False, default=[2],
      opts=[("Petit panier", "Moins de 4 litres"), ("Panier moyen", "De 4 à 6 litres"), ("Grand panier", "Plus de 6 litres"),
            ("Double tiroir", "Deux paniers côte à côte"), ("Je ne sais pas", "On part sur un réglage moyen")]),
 dict(f="Objectif", title="Objectif", step=3, prev="Airfryer", nxt="Gouts", q="Qu'est-ce qui t'aiderait le plus ?",
      h="On choisit tes plats en fonction.", chips=False, multi=False, default=[2],
      opts=[("Manger plus sain", ""), ("Gagner du temps le soir", ""), ("Dépenser moins en courses", ""), ("Varier, sortir des frites", "")]),
 dict(f="Gouts", title="Ce que tu ne manges pas", step=4, prev="Objectif", nxt="Source", q="Des choses que tu ne manges pas ?",
      h="Plusieurs choix possibles. On les écarte de ta semaine.", chips=True, multi=True, default=[8],
      opts=[("Viande", ""), ("Porc", ""), ("Poisson", ""), ("Fruits de mer", ""), ("Lactose", ""), ("Gluten", ""), ("Fruits à coque", ""), ("Je mange de tout", "")]),
 dict(f="Source", title="D'où tu viens", step=5, prev="Gouts", nxt="Preparation", q="Comment tu nous as connus ?",
      h="Ça nous aide à savoir où te retrouver.", chips=False, multi=False, default=[1],
      opts=[("TikTok", ""), ("Instagram", ""), ("Un proche m'en a parlé", ""), ("En cherchant sur l'App Store", ""), ("Autre", "")]),
]
QJS = '''cur() {
return (this.state && this.state.sel) || @DEF@;
}
toggle(i) {
var multi = @MULTI@;
var last = @N@;
var sel = this.cur().slice();
if (!multi) { sel = [i]; }
else if (i === last) { sel = [last]; }
else {
sel = sel.filter(function (x) { return x !== last; });
var at = sel.indexOf(i);
if (at >= 0) { sel.splice(at, 1); } else { sel.push(i); }
}
this.setState({ sel: sel });
}
renderVals() {
var v = {};
var self = this;
var chips = @CHIPS@;
for (var i = 1; i <= @N@; i++) {
(function (k) {
var on = self.cur().indexOf(k) >= 0;
v['on' + k] = on ? 'true' : 'false';
v['op' + k] = on ? '1' : '0';
if (chips) {
v['bg' + k] = on ? '#2E5E3A' : '#FBF8F1';
v['fg' + k] = on ? '#FBF8F1' : '#16261B';
v['bd' + k] = on ? '#2E5E3A' : '#E6DFD0';
} else {
v['bg' + k] = on ? '#EEF2E7' : '#FBF8F1';
}
v['pick' + k] = function () { self.toggle(k); };
})(i);
}
return v;
}'''
for s in QS:
    n = len(s["opts"])
    seg = "".join('<div style="flex: 1; height: 4px; border-radius: 2px; background: %s"></div>' % (GREEN if i < s["step"] else "#DDD6C6") for i in range(5))
    rows = []
    for i, (lab, sub) in enumerate(s["opts"], 1):
        if s["chips"]:
            rows.append('<button type="button" aria-pressed="{{on%d}}" onClick="{{pick%d}}" style="height: 54px; border-radius: 27px; border: 1px solid {{bd%d}}; background: {{bg%d}}; color: {{fg%d}}; font-family: @SANS@; font-size: 16px; font-weight: 500; cursor: pointer">%s</button>' % (i, i, i, i, i, lab))
        else:
            top = "" if i == 1 else " border-top: 1px solid #E6DFD0;"
            subh = '<span style="font-size: 13px; color: #56635A">%s</span>' % sub if sub else ""
            rows.append('<button type="button" aria-pressed="{{on%d}}" onClick="{{pick%d}}" style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: %dpx; padding: 10px 18px; border: none;%s background: {{bg%d}}; font-family: @SANS@; text-align: left; cursor: pointer; color: #16261B"><span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 17px; font-weight: 500; letter-spacing: -0.01em">%s</span>%s</span><span style="display: flex; opacity: {{op%d}}">@CHECK@</span></button>' % (i, i, 66 if sub else 60, top, i, lab, subh, i))
    if s["chips"]:
        lst = '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">\n' + "\n".join(rows) + "\n</div>"
    else:
        lst = '<div style="background: #FBF8F1; border: 1px solid #E6DFD0; border-radius: 22px; overflow: hidden; display: flex; flex-direction: column">\n' + "\n".join(rows) + "\n</div>"
    body = '''<div style="@ROOT@; padding: 52px 24px 28px; display: flex; flex-direction: column; gap: 26px">
<div style="display: flex; align-items: center; gap: 14px">
<a href="%s.dc.html" aria-label="Retour" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-left: -12px">@BACK@</a>
<div style="flex: 1; display: flex; gap: 6px">%s</div>
</div>
<div style="display: flex; flex-direction: column; gap: 10px">
<div style="@EYE@">Question %d sur 5</div>
<h1 style="@H1@; font-size: 34px; line-height: 1.08">%s</h1>
<p style="margin: 0; font-size: 15px; line-height: 1.45; color: #56635A">%s</p>
</div>
%s
<a href="%s.dc.html" style="@BTN@; margin-top: auto">Continuer</a>
</div>''' % (s["prev"], seg, s["step"], s["q"], s["h"], lst, s["nxt"])
    js = QJS.replace("@DEF@", json.dumps(s["default"])).replace("@MULTI@", json.dumps(s["multi"])).replace("@CHIPS@", json.dumps(s["chips"])).replace("@N@", str(n))
    H[s["f"]] = page(s["f"], s["title"], 844, body, js)

# ---------- 7. On prépare ta semaine ----------
def prow(cls, txt):
    return '<div class="%s" style="display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 0 18px; font-size: 15px; font-weight: 500%s">@CHECK@%s</div>' % (cls, "" if cls == "hf-r1" else "; border-top: 1px solid #E6DFD0", txt)
H["Preparation"] = page("Preparation", "On prépare ta semaine", 844, '''<div style="@ROOT@; padding: 108px 24px 28px; display: flex; flex-direction: column; align-items: center; gap: 28px">
<div style="position: relative; width: 176px; height: 176px; display: flex; align-items: center; justify-content: center">
<img src="@IMG:saumon@" alt="" style="width: 148px; height: 148px; border-radius: 74px; object-fit: cover">
<svg width="176" height="176" viewBox="0 0 176 176" aria-hidden="true" style="position: absolute; inset: 0; transform: rotate(-90deg)"><circle cx="88" cy="88" r="85" fill="none" stroke="#DDD6C6" stroke-width="3"/><circle class="hf-ring" cx="88" cy="88" r="85" fill="none" stroke="#2E5E3A" stroke-width="3" stroke-linecap="round" stroke-dasharray="534" stroke-dashoffset="0"/></svg>
</div>
<div style="display: flex; flex-direction: column; gap: 10px; text-align: center">
<h1 style="@H1@; font-size: 34px; line-height: 1.08">Ta semaine se prépare.</h1>
<p style="margin: 0; font-size: 15px; line-height: 1.45; color: #56635A">Quelques secondes, le temps de tout régler pour toi.</p>
</div>
<div style="width: 100%; box-sizing: border-box; background: #FBF8F1; border: 1px solid #E6DFD0; border-radius: 22px; display: flex; flex-direction: column">
''' + prow("hf-r1", "7 dîners pour 2 personnes") + "\n" + prow("hf-r2", "Temps réglés pour un panier moyen") + "\n" + prow("hf-r3", "Des plats rapides pour tes soirs") + "\n" + prow("hf-r4", "Ta liste de courses, regroupée") + '''
</div>
<a href="Semaine.dc.html" style="@BTN@; width: 100%; margin-top: auto">Voir ma semaine</a>
</div>''', css='''@keyframes hf-draw{from{stroke-dashoffset:534}to{stroke-dashoffset:0}}
@keyframes hf-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.hf-ring{animation:hf-draw 3s ease-out both}
.hf-r1,.hf-r2,.hf-r3,.hf-r4{animation:hf-in .5s ease-out both}
.hf-r1{animation-delay:.3s}.hf-r2{animation-delay:1s}.hf-r3{animation-delay:1.7s}.hf-r4{animation-delay:2.4s}
@media (prefers-reduced-motion: reduce){.hf-ring,.hf-r1,.hf-r2,.hf-r3,.hf-r4{animation:none}}
''')

# ---------- 8. Sa semaine ----------
SWAP = ('<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8a6 6 0 0 1 10.5-3.2L16 6.5M16 3v3.5h-3.5M16 12a6 6 0 0 1-10.5 3.2L4 13.5M4 17v-3.5h3.5" '
        'stroke="#2E5E3A" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')
def crow(name, qty, first=False):
    return ('<label style="display: flex; align-items: center; gap: 14px; min-height: 48px; font-size: 16px%s"><input type="checkbox">'
            '<span style="flex: 1">%s</span><span style="font-size: 15px; color: #56635A">%s</span></label>') % ("" if first else "; border-top: 1px solid #E6DFD0", name, qty)
def cgroup(label, rows, first=False):
    return ('<div style="@EYE@; padding: %s 0 6px">%s</div>\n' % ("6px" if first else "22px", label)) + "\n".join(crow(n, q, i == 0) for i, (n, q) in enumerate(rows))
SEM_H = 2190
H["Semaine"] = page("Semaine", "Sa semaine", SEM_H, '''<div style="@ROOT@; padding: 56px 24px 28px; display: flex; flex-direction: column; gap: 24px">
<div style="display: flex; flex-direction: column; gap: 10px">
<div style="@EYE@">Ta semaine</div>
<h1 style="@H1@; font-size: 38px; line-height: 1.05">Sept dîners, tout est réglé.</h1>
<p style="margin: 0; font-size: 15px; line-height: 1.45; color: #56635A">Pour 2 personnes, temps calés sur ton panier moyen. Un plat ne te dit rien ? Change-le.</p>
</div>
<div style="display: flex; flex-direction: column; gap: 14px">
<img src="{{first.img}}" alt="" style="display: block; width: 100%; height: 240px; border-radius: 28px; object-fit: cover">
<div style="display: flex; align-items: center; gap: 12px">
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px">
<div style="@EYE@">Lundi · ce soir</div>
<a href="Recette.dc.html" style="font-family: @SERIF@; font-size: 25px; line-height: 1.12; font-weight: 500; letter-spacing: -0.01em; color: #16261B; text-decoration: none">{{first.title}}</a>
<div style="font-size: 14px; color: #56635A">{{first.meta}}</div>
</div>
<button type="button" onClick="{{first.swap}}" aria-label="Changer le plat de lundi" style="flex: none; width: 44px; height: 44px; border-radius: 22px; border: 1px solid #D5DDC9; background: #FBF8F1; cursor: pointer; display: flex; align-items: center; justify-content: center">''' + SWAP + '''</button>
</div>
</div>
<div style="display: flex; flex-direction: column">
<sc-for list="{{rest}}" as="d" hint-placeholder-count="6">
<div style="display: flex; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid #E0D9C9">
<img src="{{d.img}}" alt="" style="width: 64px; height: 64px; border-radius: 18px; object-fit: cover; flex: none">
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px">
<div style="@EYE@">{{d.day}}</div>
<a href="Recette.dc.html" style="font-family: @SERIF@; font-size: 19px; line-height: 1.15; font-weight: 500; color: #16261B; text-decoration: none">{{d.title}}</a>
<div style="font-size: 13px; color: #56635A">{{d.meta}}</div>
</div>
<button type="button" onClick="{{d.swap}}" aria-label="{{d.swapLabel}}" style="flex: none; width: 44px; height: 44px; border-radius: 22px; border: 1px solid #D5DDC9; background: #FBF8F1; cursor: pointer; display: flex; align-items: center; justify-content: center">''' + SWAP + '''</button>
</div>
</sc-for>
</div>
<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 12px">
<div style="@EYE@">Courses</div>
<h2 style="@H1@; font-size: 30px; line-height: 1.08">Une seule liste.</h2>
<p style="margin: 0; font-size: 15px; line-height: 1.45; color: #56635A">Les sept dîners regroupés, rangés par rayon.</p>
</div>
<div style="background: #FBF8F1; border: 1px solid #E6DFD0; border-radius: 22px; padding: 12px 18px; display: flex; flex-direction: column">
''' + cgroup("Boucherie et poisson", [("Pavés de saumon", "2"), ("Filets de poulet", "3"), ("Filet mignon de porc", "1"), ("Crevettes", "300 g")], True) + "\n"
 + cgroup("Fruits et légumes", [("Citrons", "3"), ("Potimarron", "300 g"), ("Ail et oignon", "1 de chaque"), ("Persil, thym, romarin", "")]) + "\n"
 + cgroup("Crèmerie et épicerie", [("Ricotta", "200 g"), ("Fromage râpé", ""), ("Tortillas, lasagnes fraîches", ""), ("Miel, moutarde, paprika", "")]) + '''
</div>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px; align-items: center">
<a href="Offre.dc.html" style="@BTN@; width: 100%">Garder ma semaine</a>
<div style="font-size: 13px; color: #56635A">Cette première semaine est offerte.</div>
</div>
</div>''', js='''renderVals() {
var self = this;
var names = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
var all = [
{ title: 'Pavé de saumon, citron et herbes', meta: '180 °C · 10 min', img: '@IMG:saumon@' },
{ title: 'Mini tacos croustillants', meta: '180 °C · 8 à 10 min', img: '@IMG:tacos@' },
{ title: 'Filet de poulet, citron et ail', meta: '180 °C · 15 min', img: '@IMG:poulet-citron@' },
{ title: 'Crevettes, ail et paprika', meta: '180 °C · 8 min', img: '@IMG:crevettes@' },
{ title: 'Lasagnes potimarron et ricotta', meta: '170 °C · 15 min', img: '@IMG:lasagnes@' },
{ title: 'Filet mignon, miel et romarin', meta: '180 °C · 20 min', img: '@IMG:filet-mignon@' },
{ title: 'Mini rôtis de poulet, miel et thym', meta: '190 °C · 22 à 25 min', img: '@IMG:poulet-miel@' },
{ title: 'Légumes rôtis, miel et romarin', meta: '180 °C · 15 min', img: '@IMG:legumes@' }
];
var order = (this.state && this.state.order) || [0, 1, 2, 3, 4, 5, 6, 7];
var days = names.map(function (day, i) {
var r = all[order[i]];
return {
day: day, title: r.title, meta: r.meta, img: r.img,
swapLabel: 'Changer le plat de ' + day.toLowerCase(),
swap: function () {
var next = order.slice();
var bench = next[7];
next[7] = next[i];
next[i] = bench;
self.setState({ order: next });
}
};
});
return { first: days[0], rest: days.slice(1) };
}''', css="input[type=checkbox]{width:22px;height:22px;accent-color:#2E5E3A;flex:none;margin:0}\n")

# ---------- 9. L'offre ----------
def benefit(icon, txt):
    return '<div style="display: flex; align-items: center; gap: 12px; min-height: 30px; font-size: 15px; font-weight: 500"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="flex: none">%s</svg>%s</div>' % (icon, txt)
S_ = 'stroke="#2E5E3A" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"'
I_CAL = '<rect x="3" y="4.5" width="16" height="14" rx="3.5" %s/><path d="M3 9h16M7.5 2.5v4M14.5 2.5v4" %s/>' % (S_, S_)
I_SWAP = '<path d="M4.5 9a6.5 6.5 0 0 1 11.3-3.4L17.5 7.5M17.5 3.5v4h-4M17.5 13a6.5 6.5 0 0 1-11.3 3.4L4.5 14.5M4.5 18.5v-4h4" %s/>' % S_
I_BAG = '<path d="M5 8h12l-1 10.5H6L5 8z" %s/><path d="M8 8V6.5a3 3 0 0 1 6 0V8" %s/>' % (S_, S_)
I_LINK = '<path d="M9.5 12.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1" %s/><path d="M12.5 9.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" %s/>' % (S_, S_)
def tstep(dot, a, b):
    return ('<div style="position: relative; display: flex; align-items: center; gap: 14px; min-height: 36px"><div style="flex: none; width: 20px; height: 20px; box-sizing: border-box; border-radius: 10px; %s"></div>'
            '<div style="font-size: 14px; line-height: 1.3"><span style="font-weight: 600">%s</span><span style="color: #56635A"> · %s</span></div></div>') % (dot, a, b)
H["Offre"] = page("Offre", "L'offre", 844, '''<div style="@ROOT@; padding: 44px 24px 14px; display: flex; flex-direction: column; gap: 18px">
<div style="display: flex; align-items: center; justify-content: space-between">
<a href="Accueil.dc.html" aria-label="Fermer et continuer en gratuit" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-left: -10px"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="#56635A" stroke-width="2" fill="none" stroke-linecap="round"/></svg></a>
<a href="#restaurer" style="display: flex; align-items: center; height: 44px; font-size: 14px; font-weight: 500; color: #56635A; text-decoration: none">Restaurer</a>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<h1 style="@H1@; font-size: 34px; line-height: 1.06">Chaque dimanche, ta semaine est prête.</h1>
<p style="margin: 0; font-size: 15px; line-height: 1.45; color: #56635A">Essaie Healthy Fry+ gratuitement pendant 3 jours.</p>
</div>
<div style="display: flex; flex-direction: column">
''' + benefit(I_CAL, "Un nouveau menu chaque semaine") + "\n" + benefit(I_SWAP, "« Changer ce plat » autant que tu veux") + "\n" + benefit(I_BAG, "Une seule liste de courses, déjà regroupée") + "\n" + benefit(I_LINK, "Tes recettes TikTok et Insta, depuis un lien") + '''
</div>
<div style="position: relative; display: flex; flex-direction: column">
<div style="position: absolute; left: 9px; top: 18px; bottom: 18px; width: 2px; background: #C9D3BF"></div>
''' + tstep("background: #2E5E3A", "Aujourd'hui", "tout est ouvert, 0 €") + "\n" + tstep("background: #F4EFE4; border: 2px solid #2E5E3A", "Dans 2 jours", "on te prévient") + "\n" + tstep("background: #F4EFE4; border: 2px solid #2E5E3A", "Dans 3 jours", "début de l'abonnement") + '''
</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
<button type="button" aria-pressed="{{onYear}}" onClick="{{pickYear}}" style="display: flex; flex-direction: column; align-items: flex-start; gap: 3px; padding: 14px; border-radius: 20px; border: 1.5px solid {{bdYear}}; background: {{bgYear}}; font-family: @SANS@; text-align: left; cursor: pointer; color: #16261B">
<span style="display: flex; align-items: center; gap: 8px"><span style="font-size: 13px; font-weight: 600">Annuel</span><span style="padding: 2px 8px; border-radius: 9px; background: #2E5E3A; color: #FBF8F1; font-size: 11px; font-weight: 700">−68 %</span></span>
<span style="font-family: @SERIF@; font-size: 29px; line-height: 1.1; font-weight: 500">29,99 €</span>
<span style="font-size: 13px; color: #56635A">par an</span>
<span style="font-size: 12px; color: #56635A">soit 2,50 € par mois</span>
</button>
<button type="button" aria-pressed="{{onMonth}}" onClick="{{pickMonth}}" style="display: flex; flex-direction: column; align-items: flex-start; gap: 3px; padding: 14px; border-radius: 20px; border: 1.5px solid {{bdMonth}}; background: {{bgMonth}}; font-family: @SANS@; text-align: left; cursor: pointer; color: #16261B">
<span style="font-size: 13px; font-weight: 600; line-height: 19px">Mensuel</span>
<span style="font-family: @SERIF@; font-size: 29px; line-height: 1.1; font-weight: 500">7,99 €</span>
<span style="font-size: 13px; color: #56635A">par mois</span>
<span style="font-size: 12px; color: #56635A">sans engagement</span>
</button>
</div>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px; align-items: center">
<a href="Accueil.dc.html" style="@BTN@; width: 100%">Commencer mes 3 jours gratuits</a>
<div style="font-size: 12px; line-height: 1.4; text-align: center; color: #56635A">{{legal}}</div>
<div style="display: flex; gap: 20px">
<a href="#conditions" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #56635A">Conditions</a>
<a href="#confidentialite" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #56635A">Confidentialité</a>
<a href="Accueil.dc.html" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #56635A">Continuer en gratuit</a>
</div>
</div>
</div>''', js='''renderVals() {
var self = this;
var year = ((this.state && this.state.plan) || 'year') === 'year';
return {
onYear: year ? 'true' : 'false',
onMonth: year ? 'false' : 'true',
bdYear: year ? '#2E5E3A' : '#E6DFD0',
bgYear: year ? '#EEF2E7' : '#FBF8F1',
bdMonth: year ? '#E6DFD0' : '#2E5E3A',
bgMonth: year ? '#FBF8F1' : '#EEF2E7',
pickYear: function () { self.setState({ plan: 'year' }); },
pickMonth: function () { self.setState({ plan: 'month' }); },
legal: year
? '3 jours gratuits, puis 29,99 € par an. Tu annules quand tu veux dans les réglages de ton iPhone.'
: '3 jours gratuits, puis 7,99 € par mois. Tu annules quand tu veux dans les réglages de ton iPhone.'
};
}''')

# ---------- 10. Version gratuite ----------
def arow(img, day, title):
    return ('<a href="Recette.dc.html" style="display: flex; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid #E0D9C9; text-decoration: none; color: #16261B">'
            '<img src="@IMG:%s@" alt="" style="width: 64px; height: 64px; border-radius: 18px; object-fit: cover; flex: none">'
            '<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="@EYE@">%s</span><span style="font-family: @SERIF@; font-size: 19px; line-height: 1.15; font-weight: 500">%s</span></span>'
            '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" style="flex: none"><path d="M7.5 4l6 6-6 6" stroke="#8A948B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a>') % (img, day, title)
def tab(href, label, icon, on):
    col = GREEN if on else MUTED
    return ('<a href="%s"%s style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; height: 52px; border-radius: 26px; background: %s; font-size: 11px; font-weight: 600; color: %s; text-decoration: none">'
            '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">%s</svg>%s</a>') % (href, ' aria-current="page"' if on else "", "#E4EBDB" if on else "transparent", col, icon.replace("@C@", col), label)
T_ = 'stroke="@C@" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"'
T_CAL = '<rect x="4" y="5.5" width="16" height="14" rx="3.5" %s/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" %s/>' % (T_, T_)
T_BOOK = '<path d="M6.5 4h10a1.5 1.5 0 0 1 1.5 1.5V20l-6.5-3.6L5 20V5.5A1.5 1.5 0 0 1 6.5 4z" %s/>' % T_
T_BAG = '<path d="M5.5 9h13l-1 11h-11l-1-11z" %s/><path d="M9 9V7.5a3 3 0 0 1 6 0V9" %s/>' % (T_, T_)
ACC_H = 1330
H["Accueil"] = page("Accueil", "Ma semaine, version gratuite", ACC_H, '''<div style="@ROOT@; position: relative; padding: 56px 24px 112px; display: flex; flex-direction: column; gap: 24px">
<div style="display: flex; align-items: flex-end; justify-content: space-between">
<div style="display: flex; flex-direction: column; gap: 6px">
<div style="@EYE@">Lundi</div>
<h1 style="@H1@; font-size: 40px; line-height: 1">Ce soir</h1>
</div>
<div style="padding: 6px 12px; border-radius: 15px; border: 1px solid #B9C7AE; font-size: 12px; font-weight: 600; color: #2E5E3A">Semaine offerte</div>
</div>
<div style="display: flex; flex-direction: column; gap: 16px">
<img src="@IMG:saumon@" alt="Assiette de saumon doré, citron et herbes" style="display: block; width: 100%; height: 300px; border-radius: 30px; object-fit: cover">
<div style="display: flex; flex-direction: column; gap: 4px">
<div style="font-family: @SERIF@; font-size: 27px; line-height: 1.1; font-weight: 500; letter-spacing: -0.01em">Pavé de saumon, citron et herbes</div>
<div style="font-size: 14px; color: #56635A">180 °C · 10 min · réglé pour ton panier</div>
</div>
<a href="Recette.dc.html" style="@BTN@">Cuisiner ce plat</a>
</div>
<div style="display: flex; flex-direction: column">
<h2 style="margin: 0 0 12px; @EYE@">La suite de ta semaine</h2>
''' + arow("tacos", "Mardi", "Mini tacos croustillants") + "\n" + arow("poulet-citron", "Mercredi", "Filet de poulet, citron et ail") + "\n" + arow("crevettes", "Jeudi", "Crevettes, ail et paprika") + '''
</div>
<a href="#importer" style="display: flex; align-items: center; gap: 14px; padding: 16px 18px; background: #FBF8F1; border: 1px solid #E6DFD0; border-radius: 22px; text-decoration: none; color: #16261B">
<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="flex: none">''' + I_LINK + '''</svg>
<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">Ajouter une recette TikTok ou Insta</span><span style="font-size: 13px; color: #56635A">Colle le lien. 3 imports offerts.</span></span>
</a>
<div style="background: #2E5E3A; border-radius: 28px; padding: 24px; display: flex; flex-direction: column; align-items: flex-start; gap: 16px">
<div style="font-family: @SERIF@; font-size: 24px; line-height: 1.12; font-weight: 500; color: #FBF8F1">Dimanche, ta nouvelle semaine arrive.</div>
<a href="Offre.dc.html" style="display: flex; align-items: center; justify-content: center; height: 44px; padding: 0 20px; border-radius: 22px; background: #F4EFE4; color: #16261B; font-size: 15px; font-weight: 600; text-decoration: none">Découvrir Healthy Fry+</a>
</div>
<nav aria-label="Navigation principale" style="position: absolute; left: 20px; right: 20px; bottom: 22px; padding: 6px; border-radius: 34px; background: rgba(251,248,241,0.9); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid rgba(22,38,27,0.07); box-shadow: 0 14px 34px rgba(22,38,27,0.16); display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px">
''' + tab("Accueil.dc.html", "Ma semaine", T_CAL, True) + "\n" + tab("#recettes", "Recettes", T_BOOK, False) + "\n" + tab("Semaine.dc.html", "Courses", T_BAG, False) + '''
</nav>
</div>''')

# ---------- 11. Recette et mode cuisson ----------
def stat(label, val, first=False):
    return '<div style="display: flex; flex-direction: column; gap: 4px; padding-left: %s"><div style="@EYE@">%s</div><div style="font-size: 19px; font-weight: 600; letter-spacing: -0.01em">%s</div></div>' % ("0" if first else "16px; border-left: 1px solid #E0D9C9", label, val)
def irow(name, qty, first=False):
    return '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; font-size: 16px%s"><span>%s</span><span style="color: #56635A">%s</span></div>' % ("" if first else "; border-top: 1px solid #E0D9C9", name, qty)
def step(n, txt, tip=""):
    t = '<div style="font-family: @SERIF@; font-style: italic; font-size: 16px; line-height: 1.4; color: #56635A">%s</div>' % tip if tip else ""
    return ('<div style="display: flex; gap: 16px"><div style="flex: none; width: 24px; font-family: @SERIF@; font-size: 30px; line-height: 1; font-weight: 500; color: #2E5E3A">%d</div>'
            '<div style="display: flex; flex-direction: column; gap: 6px; padding-top: 3px"><div style="font-size: 16px; line-height: 1.5">%s</div>%s</div></div>') % (n, txt, t)
REC_H = 1700
H["Recette"] = page("Recette", "Recette et mode cuisson", REC_H, '''<div style="@ROOT@; display: flex; flex-direction: column">
<div style="position: relative; height: 380px; background: #DCE4D1">
<img src="@IMG:saumon@" alt="Assiette de saumon doré, citron et herbes" style="display: block; width: 100%; height: 100%; object-fit: cover">
<a href="Accueil.dc.html" aria-label="Retour" style="position: absolute; top: 52px; left: 20px; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 22px; background: rgba(251,248,241,0.92); box-shadow: 0 6px 16px rgba(22,38,27,0.12)">@BACK@</a>
</div>
<div style="position: relative; margin-top: -32px; border-radius: 32px 32px 0 0; background: #F4EFE4; padding: 30px 24px 32px; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-direction: column; gap: 20px">
<h1 style="@H1@; font-size: 34px; line-height: 1.06">Pavé de saumon, citron et herbes</h1>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0">
''' + stat("Portions", "2", True) + "\n" + stat("Chaleur", "180 °C") + '''
<div style="display: flex; flex-direction: column; gap: 4px; padding-left: 16px; border-left: 1px solid #E0D9C9"><div style="@EYE@">Cuisson</div><div style="font-size: 19px; font-weight: 600; letter-spacing: -0.01em">{{timeLabel}}</div></div>
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; align-items: baseline; justify-content: space-between; gap: 12px"><div style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">Réglé pour ton airfryer</div><div style="font-size: 14px; color: #56635A">Panier moyen</div></div>
<div role="group" aria-label="État du saumon" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; background: #E7E0D0; border-radius: 16px">
<button type="button" aria-pressed="{{onFresh}}" onClick="{{pickFresh}}" style="height: 44px; border-radius: 12px; border: none; background: {{bgFresh}}; box-shadow: {{shFresh}}; color: #16261B; font-family: @SANS@; font-size: 15px; font-weight: 600; cursor: pointer">Frais</button>
<button type="button" aria-pressed="{{onFrozen}}" onClick="{{pickFrozen}}" style="height: 44px; border-radius: 12px; border: none; background: {{bgFrozen}}; box-shadow: {{shFrozen}}; color: #16261B; font-family: @SANS@; font-size: 15px; font-weight: 600; cursor: pointer">Surgelé</button>
</div>
</div>
<div style="display: flex; flex-direction: column">
<h2 style="@H1@; font-size: 26px; line-height: 1.1; margin-bottom: 8px">Ingrédients</h2>
''' + irow("Pavés de saumon", "2", True) + "\n" + irow("Huile d'olive", "2 c. à c.") + "\n" + irow("Citron", "1") + "\n" + irow("Aneth ou persil", "") + "\n" + irow("Sel, poivre", "") + '''
</div>
<div style="display: flex; flex-direction: column; gap: 20px">
<h2 style="@H1@; font-size: 26px; line-height: 1.1">Préparation</h2>
''' + step(1, "Badigeonne le saumon d'huile et de citron.", "Sèche-le bien avant, il dorera mieux.") + "\n" + step(2, "Saupoudre d'herbes, de sel et de poivre.") + "\n" + step(3, "Dans l'airfryer à 180 °C. Lance le minuteur juste en dessous.", "Une seule couche dans le panier, sans chevaucher.") + '''
</div>
<div style="background: #2E5E3A; border-radius: 30px; padding: 26px 24px 24px; display: flex; flex-direction: column; align-items: center; gap: 14px; color: #FBF8F1">
<div style="font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #D5DDC9">Minuteur</div>
<div style="font-size: 76px; line-height: 1; font-weight: 500; letter-spacing: -0.03em; font-variant-numeric: tabular-nums">{{clock}}</div>
<div style="font-size: 14px; line-height: 1.4; text-align: center; color: #D5DDC9">{{hint}}</div>
<div style="width: 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 6px">
<button type="button" onClick="{{toggleRun}}" style="height: 52px; border-radius: 26px; border: none; background: #F4EFE4; color: #16261B; font-family: @SANS@; font-size: 16px; font-weight: 600; cursor: pointer">{{runLabel}}</button>
<button type="button" onClick="{{reset}}" style="height: 52px; border-radius: 26px; border: 1.5px solid #A9BDA5; background: #2E5E3A; color: #FBF8F1; font-family: @SANS@; font-size: 16px; font-weight: 600; cursor: pointer">Remettre à zéro</button>
</div>
</div>
<div style="font-size: 13px; line-height: 1.45; color: #56635A; text-align: center">Le minuteur reste visible sur l'écran verrouillé. On te demande la permission d'envoyer une notification ici, et seulement ici.</div>
</div>
</div>''', js='''st() {
var s = this.state || {};
return { frozen: !!s.frozen, left: s.left == null ? 600 : s.left, run: !!s.run };
}
stop() {
if (this.timer) { clearInterval(this.timer); this.timer = null; }
}
componentWillUnmount() {
this.stop();
}
renderVals() {
var self = this;
var s = this.st();
var mm = Math.floor(s.left / 60);
var ss = s.left % 60;
var lift = '0 1px 3px rgba(22,38,27,0.16)';
return {
clock: (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss,
hint: s.left === 0 ? 'C\\'est prêt. Attention, ça continue de cuire un peu après l\\'arrêt.' : 'On te prévient dès que c\\'est cuit.',
timeLabel: s.frozen ? '[À TESTER]' : '10 min',
runLabel: s.run ? 'Pause' : 'Démarrer',
onFresh: s.frozen ? 'false' : 'true',
onFrozen: s.frozen ? 'true' : 'false',
bgFresh: s.frozen ? 'transparent' : '#FBF8F1',
bgFrozen: s.frozen ? '#FBF8F1' : 'transparent',
shFresh: s.frozen ? 'none' : lift,
shFrozen: s.frozen ? lift : 'none',
pickFresh: function () { self.setState({ frozen: false }); },
pickFrozen: function () { self.setState({ frozen: true }); },
toggleRun: function () {
if (self.st().run) { self.stop(); self.setState({ run: false }); return; }
if (self.st().left === 0) { self.setState({ left: 600 }); }
self.setState({ run: true });
self.stop();
self.timer = setInterval(function () {
var left = self.st().left;
if (left <= 1) { self.stop(); self.setState({ left: 0, run: false }); }
else { self.setState({ left: left - 1 }); }
}, 1000);
},
reset: function () { self.stop(); self.setState({ left: 600, run: false }); }
};
}''')

json.dump(H, open("heights.json", "w"))
print(H)
