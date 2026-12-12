# Direction A « Nuit verte », version allégée avec cadrans (accueil, cuisson, offre).
# Usage : python3 gen4.py  -> écrit project/Nuit2*.dc.html et heights4.json
import json, math, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "project")
SAUMON = "/_blob/d86ba5b75c16bb4fe56bbea862005a2c"

FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap"
SANS = "-apple-system, 'SF Pro Text', Inter, sans-serif"
SERIF = "Newsreader, ui-serif, Georgia, serif"
CSS = "a{color:#F4EFE4}a:hover{color:#FFFFFF}button{-webkit-tap-highlight-color:transparent}"
CREAM, NIGHT, MUTED = "#F4EFE4", "#14281B", "#A9BDA5"

HEAD = """<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>@TITLE@</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="@FONTS@" rel="stylesheet">
<style>
body{margin:0}
@CSS@
</style>
</helmet>
@BODY@
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
renderVals() {
@JS@
}
}
</script>
</body>
</html>
"""


def page(name, title, body, js):
    s = (HEAD.replace("@TITLE@", title).replace("@FONTS@", FONTS).replace("@CSS@", CSS)
         .replace("@BODY@", body.strip()).replace("@JS@", js.strip())
         .replace("@SANS@", SANS).replace("@SERIF@", SERIF).replace("@SAUMON@", SAUMON))
    open(os.path.join(OUT, name + ".dc.html"), "w").write(s)


def pt(cx, cy, r, deg):
    a = math.radians(deg)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def ticks(cx, cy, a0, a1, n, r_in, r_out, r_major, every, lo="0.3", hi="0.8"):
    out = []
    for i in range(n + 1):
        deg = a0 + (a1 - a0) * i / n
        major = i % every == 0
        x1, y1 = pt(cx, cy, r_major if major else r_in, deg)
        x2, y2 = pt(cx, cy, r_out, deg)
        out.append('<path d="M%.1f %.1fL%.1f %.1f" stroke="#F4EFE4" stroke-opacity="%s" stroke-width="%s" stroke-linecap="round"/>' % (x1, y1, x2, y2, hi if major else lo, "1.8" if major else "1.3"))
    return "".join(out)


def ic(path, c, w=22):
    return '<svg width="%d" height="%d" viewBox="0 0 22 22" aria-hidden="true">%s</svg>' % (w, w, path.replace("@C@", c))


CAL = '<rect x="3" y="4.5" width="16" height="14" rx="3.5" stroke="@C@" stroke-width="1.7" fill="none"/><path d="M3 9h16M7.5 2.5v4M14.5 2.5v4" stroke="@C@" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
BOOK = '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H18v13H6.5A2.5 2.5 0 0 0 4 17.5v-13zM4 17.5A2.5 2.5 0 0 0 6.5 20H18v-5" stroke="@C@" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
BAG = '<path d="M5 8h12l-1 10.5H6L5 8z" stroke="@C@" stroke-width="1.7" fill="none" stroke-linejoin="round"/><path d="M8 8V6.5a3 3 0 0 1 6 0V8" stroke="@C@" stroke-width="1.7" fill="none" stroke-linecap="round"/>'


def tab(href, path, label, active):
    col = CREAM if active else MUTED
    cur = ' aria-current="page"' if active else ""
    return '<a href="%s"%s style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; height: 64px; color: %s; text-decoration: none; font-size: 11px; font-weight: 600">%s%s</a>' % (href, cur, col, ic(path, col), label)


# ------------------------------------------------------------------ Accueil
def accueil_dial():
    cx, cy = 292, 392
    a0, a1, am = 128, 256, 214
    p = ['<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position: absolute; left: 0; top: 0; pointer-events: none">']
    p.append(ticks(cx, cy, a0, a1, 48, 184, 194, 177, 6))
    r = 162
    sx, sy = pt(cx, cy, r, a0)
    ex, ey = pt(cx, cy, r, a1)
    mx, my = pt(cx, cy, r, am)
    p.append('<path d="M%.1f %.1fA%d %d 0 0 1 %.1f %.1f" stroke="#F4EFE4" stroke-opacity="0.18" stroke-width="3" fill="none" stroke-linecap="round"/>' % (sx, sy, r, r, ex, ey))
    p.append('<path d="M%.1f %.1fA%d %d 0 0 1 %.1f %.1f" stroke="#F4EFE4" stroke-width="3" fill="none" stroke-linecap="round"/>' % (sx, sy, r, r, mx, my))
    p.append('<circle cx="%.1f" cy="%.1f" r="6.5" fill="#14281B" stroke="#F4EFE4" stroke-width="3"/>' % (mx, my))
    lx, ly = pt(cx, cy, 222, am)
    p.append('<text x="%.0f" y="%.0f" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-size="22" fill="#F4EFE4">180°</text>' % (lx - 6, ly + 6))
    p.append("</svg>")
    return "".join(p)


ACCUEIL = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: radial-gradient(70% 38% at 76% 47%, #2B5539 0%, #14281B 100%); font-family: @SANS@; color: #F4EFE4; -webkit-font-smoothing: antialiased">
<div style="position: absolute; left: 24px; top: 52px; font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: #A9BDA5">Lundi</div>
<h1 style="position: absolute; left: 22px; top: 90px; margin: 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 92px; line-height: 0.9; letter-spacing: -0.035em">Ce soir</h1>
<img src="@SAUMON@" alt="Pavé de saumon, citron et herbes" style="position: absolute; left: 122px; top: 222px; width: 340px; height: 340px; filter: drop-shadow(0 30px 36px rgba(0,0,0,0.5))">
@DIAL@
<div style="position: absolute; left: 24px; right: 24px; top: 590px; font-family: @SERIF@; font-size: 29px; line-height: 1.06; letter-spacing: -0.015em">Pavé de saumon,<br>citron et herbes</div>
<div style="position: absolute; left: 24px; top: 660px; font-size: 15px; color: #A9BDA5">180 °C · 10 min</div>
<a href="Nuit2Cuisson.dc.html" style="position: absolute; left: 24px; top: 694px; width: 342px; height: 56px; box-sizing: border-box; border-radius: 28px; background: #F4EFE4; color: #14281B; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; text-decoration: none; display: flex; align-items: center; justify-content: space-between; padding: 0 10px 0 26px">Cuisiner<span style="width: 38px; height: 38px; border-radius: 19px; background: #14281B; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 11h13M12 5.5l5.5 5.5-5.5 5.5" stroke="#F4EFE4" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<nav aria-label="Navigation" style="position: absolute; left: 16px; right: 16px; bottom: 14px; height: 64px; display: flex">
@TABS@
</nav>
</div>
"""

# ------------------------------------------------------------------ Cuisson
R_ARC = 128
CIRC = 2 * math.pi * R_ARC


def cuisson_dial():
    p = ['<svg width="330" height="330" viewBox="0 0 330 330" aria-hidden="true" style="position: absolute; left: 30px; top: 150px">']
    p.append(ticks(165, 165, -90, 270 - 6, 59, 151, 160, 145, 5, lo="0.26", hi="0.7"))
    p.append('<circle cx="165" cy="165" r="%d" stroke="#F4EFE4" stroke-opacity="0.16" stroke-width="6" fill="none"/>' % R_ARC)
    p.append('<circle cx="165" cy="165" r="%d" stroke="#F4EFE4" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="{{dash}}" transform="rotate(-90 165 165)"/>' % R_ARC)
    p.append("</svg>")
    return "".join(p)


CUISSON = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: radial-gradient(62% 34% at 50% 37%, #254A33 0%, #14281B 100%); font-family: @SANS@; color: #F4EFE4; -webkit-font-smoothing: antialiased">
<a href="Nuit2Accueil.dc.html" aria-label="Retour" style="position: absolute; left: 12px; top: 48px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center"><svg width="11" height="19" viewBox="0 0 11 19" aria-hidden="true"><path d="M9.5 1.5l-8 8 8 8" stroke="#F4EFE4" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
<div style="position: absolute; left: 64px; right: 64px; top: 48px; height: 44px; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 500; color: #A9BDA5">Pavé de saumon</div>
@DIAL@
<div style="position: absolute; left: 30px; top: 150px; width: 330px; height: 330px; display: flex; flex-direction: column; align-items: center; justify-content: center">
<div style="font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #A9BDA5">Reste</div>
<div style="font-family: @SERIF@; font-size: 82px; line-height: 1.02; letter-spacing: -0.03em; font-variant-numeric: tabular-nums lining-nums">{{time}}</div>
<div style="font-size: 15px; color: #A9BDA5">à 180 °C</div>
</div>
<div style="position: absolute; left: 24px; right: 24px; top: 512px; text-align: center; font-family: @SERIF@; font-style: italic; font-size: 28px; line-height: 1.1; letter-spacing: -0.015em">{{status}}</div>
<div style="position: absolute; left: 0; right: 0; top: 584px; display: flex; align-items: center; justify-content: center; gap: 30px">
<button type="button" aria-label="Retirer une minute" onClick="{{minus}}" style="width: 64px; height: 64px; border-radius: 32px; border: 1.5px solid rgba(244,239,228,0.3); background: transparent; color: #F4EFE4; font-family: @SANS@; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0"><span style="font-size: 18px; font-weight: 600; line-height: 1.1">−1</span><span style="font-size: 11px; color: #A9BDA5">min</span></button>
<button type="button" aria-label="{{toggleLabel}}" onClick="{{toggle}}" style="width: 88px; height: 88px; border-radius: 44px; border: 0; background: #F4EFE4; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0">
<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" style="display: {{playDisp}}"><path d="M10 6.5v17l14-8.5-14-8.5z" fill="#14281B"/></svg>
<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" style="display: {{pauseDisp}}"><rect x="7.5" y="6" width="5.5" height="18" rx="1.5" fill="#14281B"/><rect x="17" y="6" width="5.5" height="18" rx="1.5" fill="#14281B"/></svg>
</button>
<button type="button" aria-label="Ajouter une minute" onClick="{{plus}}" style="width: 64px; height: 64px; border-radius: 32px; border: 1.5px solid rgba(244,239,228,0.3); background: transparent; color: #F4EFE4; font-family: @SANS@; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0"><span style="font-size: 18px; font-weight: 600; line-height: 1.1">+1</span><span style="font-size: 11px; color: #A9BDA5">min</span></button>
</div>
<div style="position: absolute; left: 24px; right: 24px; top: 730px; text-align: center; font-size: 13px; line-height: 1.4; color: #A9BDA5">L'écran reste allumé pendant la cuisson.</div>
</div>
"""

CUISSON_JS = """
var self = this;
var st = this.state || {};
var total = st.total == null ? 600 : st.total;
var left = st.left == null ? total : st.left;
var run = !!st.run;
function two(n) { return (n < 10 ? '0' : '') + n; }
function set(l, t, r) { self.setState({ left: l, total: t, run: r }); }
function now() {
var s = self.state || {};
var t = s.total == null ? 600 : s.total;
return { total: t, left: s.left == null ? t : s.left, run: !!s.run };
}
return {
time: two(Math.floor(left / 60)) + ':' + two(left % 60),
dash: (%CIRC% * (total ? left / total : 0)).toFixed(1) + ' %CIRC%',
status: left === 0 ? 'C\\u2019est prêt.' : (run ? 'Ça cuit.' : (left === total ? 'Prêt à lancer' : 'En pause')),
playDisp: run ? 'none' : 'block',
pauseDisp: run ? 'block' : 'none',
toggleLabel: run ? 'Mettre en pause' : 'Lancer la cuisson',
toggle: function () {
var c = now();
if (c.left === 0) { set(c.total, c.total, false); return; }
if (!c.run && !self._timer) {
self._timer = setInterval(function () {
var d = now();
if (!d.run) { return; }
if (d.left <= 1) { set(0, d.total, false); } else { set(d.left - 1, d.total, true); }
}, 1000);
}
set(c.left, c.total, !c.run);
},
plus: function () { var c = now(); var l = c.left + 60; set(l, Math.max(c.total, l), c.run); },
minus: function () { var c = now(); set(Math.max(0, c.left - 60), c.total, c.left > 60 ? c.run : false); }
};
""".replace("%CIRC%", "%.1f" % CIRC)

# ------------------------------------------------------------------ Offre
def offre_dial():
    cx, cy, r = 171, 150, 120
    p = ['<svg width="342" height="204" viewBox="0 0 342 204" role="img" aria-label="Aujourd\'hui : 0 euro. Dans 2 jours : un rappel. Dans 3 jours : début de l\'abonnement." style="display: block">']
    p.append(ticks(cx, cy, 180, 360, 36, 97, 104, 92, 12, lo="0.26", hi="0.7"))
    p.append('<path d="M%d %dA%d %d 0 0 1 %d %d" stroke="#F4EFE4" stroke-width="3" fill="none" stroke-linecap="round"/>' % (cx - r, cy, r, r, cx + r, cy))
    p.append('<circle cx="%d" cy="%d" r="7" fill="#F4EFE4"/>' % (cx - r, cy))
    mx, my = pt(cx, cy, r, 300)
    p.append('<circle cx="%.1f" cy="%.1f" r="6.5" fill="#14281B" stroke="#F4EFE4" stroke-width="3"/>' % (mx, my))
    p.append('<circle cx="%d" cy="%d" r="6.5" fill="#14281B" stroke="#F4EFE4" stroke-width="3"/>' % (cx + r, cy))
    sans = "font-family=\"-apple-system, 'SF Pro Text', Inter, sans-serif\""
    p.append('<text x="171" y="126" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-style="italic" font-size="50" letter-spacing="-1.2" fill="#F4EFE4">3 jours</text>')
    p.append('<text x="171" y="150" text-anchor="middle" %s font-size="14" fill="#A9BDA5">offerts</text>' % sans)
    p.append('<text x="30" y="180" %s font-size="13" font-weight="600" fill="#F4EFE4">Aujourd\'hui</text>' % sans)
    p.append('<text x="30" y="197" %s font-size="12.5" fill="#A9BDA5">0 €</text>' % sans)
    p.append('<text x="312" y="180" text-anchor="end" %s font-size="13" font-weight="600" fill="#F4EFE4">Dans 3 jours</text>' % sans)
    p.append('<text x="312" y="197" text-anchor="end" %s font-size="12.5" fill="#A9BDA5">abonnement</text>' % sans)
    p.append('<text x="338" y="%.0f" text-anchor="end" %s font-size="12.5" fill="#A9BDA5">Dans 2 jours : rappel</text>' % (my - 18, sans))
    p.append("</svg>")
    return "".join(p)


CHECK = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style="flex: none"><path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="#F4EFE4" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
BEN = ["Un menu neuf chaque semaine", "Ta liste de courses, déjà regroupée", "Tes recettes TikTok et Insta, depuis un lien"]

OFFRE = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: radial-gradient(70% 30% at 50% 30%, #254A33 0%, #14281B 100%); font-family: @SANS@; color: #F4EFE4; -webkit-font-smoothing: antialiased; padding: 44px 24px 14px; display: flex; flex-direction: column">
<div style="display: flex; align-items: center; justify-content: space-between">
<a href="Nuit2Accueil.dc.html" aria-label="Fermer et continuer en gratuit" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-left: -10px"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="#A9BDA5" stroke-width="2" fill="none" stroke-linecap="round"/></svg></a>
<a href="#restaurer" style="display: flex; align-items: center; height: 44px; font-size: 14px; font-weight: 500; color: #A9BDA5; text-decoration: none">Restaurer</a>
</div>
<h1 style="margin: 4px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 39px; line-height: 1; letter-spacing: -0.025em">Ta semaine, prête<br>chaque dimanche.</h1>
<div style="margin-top: 22px">@DIAL@</div>
<div style="margin-top: 20px; display: flex; flex-direction: column; gap: 10px">
@BENEFITS@
</div>
<div style="margin-top: 22px; display: flex; flex-direction: column; gap: 8px">
<button type="button" aria-pressed="{{onYear}}" onClick="{{pickYear}}" style="display: flex; align-items: center; justify-content: space-between; height: 60px; padding: 0 18px; border-radius: 20px; border: 1.5px solid {{y.bd}}; background: {{y.bg}}; color: {{y.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="display: flex; flex-direction: column; gap: 2px"><span style="display: flex; align-items: center; gap: 8px"><span style="font-size: 15px; font-weight: 600">Annuel</span><span style="padding: 2px 8px; border-radius: 9px; background: {{y.bbg}}; color: {{y.bfg}}; font-size: 11px; font-weight: 700">−68 %</span></span><span style="font-size: 12px; color: {{y.sub}}">soit 2,50 € par mois</span></span>
<span style="font-family: @SERIF@; font-size: 26px; letter-spacing: -0.01em">29,99 €<span style="font-family: @SANS@; font-size: 12px; color: {{y.sub}}"> / an</span></span>
</button>
<button type="button" aria-pressed="{{onMonth}}" onClick="{{pickMonth}}" style="display: flex; align-items: center; justify-content: space-between; height: 60px; padding: 0 18px; border-radius: 20px; border: 1.5px solid {{m.bd}}; background: {{m.bg}}; color: {{m.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="font-size: 15px; font-weight: 600">Mensuel</span>
<span style="font-family: @SERIF@; font-size: 26px; letter-spacing: -0.01em">7,99 €<span style="font-family: @SANS@; font-size: 12px; color: {{m.sub}}"> / mois</span></span>
</button>
</div>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px; align-items: center">
<a href="Nuit2Accueil.dc.html" style="display: flex; align-items: center; justify-content: center; width: 100%; height: 56px; border-radius: 28px; background: #F4EFE4; color: #14281B; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; text-decoration: none">Commencer mes 3 jours gratuits</a>
<div style="font-size: 12px; line-height: 1.4; text-align: center; color: #A9BDA5">{{legal}}</div>
<div style="display: flex; gap: 22px">
<a href="#conditions" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #A9BDA5">Conditions</a>
<a href="#confidentialite" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #A9BDA5">Confidentialité</a>
</div>
</div>
</div>
"""

OFFRE_JS = """
var self = this;
var year = ((this.state && this.state.plan) || 'year') === 'year';
var on = { bg: '#F4EFE4', fg: '#14281B', bd: '#F4EFE4', sub: '#3D5244', bbg: '#14281B', bfg: '#F4EFE4' };
var off = { bg: 'transparent', fg: '#F4EFE4', bd: 'rgba(244,239,228,0.28)', sub: '#A9BDA5', bbg: '#F4EFE4', bfg: '#14281B' };
return {
onYear: year ? 'true' : 'false',
onMonth: year ? 'false' : 'true',
y: year ? on : off,
m: year ? off : on,
pickYear: function () { self.setState({ plan: 'year' }); },
pickMonth: function () { self.setState({ plan: 'month' }); },
legal: year
? '3 jours gratuits, puis 29,99 € par an. Tu annules quand tu veux dans les réglages de ton iPhone.'
: '3 jours gratuits, puis 7,99 € par mois. Tu annules quand tu veux dans les réglages de ton iPhone.'
};
"""


def build():
    tabs = "\n".join([
        tab("#semaine", CAL, "Ma semaine", True),
        tab("#recettes", BOOK, "Recettes", False),
        tab("Nuit2Offre.dc.html", BAG, "Courses", False),
    ])
    page("Nuit2Accueil", "Nuit verte allégée — Accueil", ACCUEIL.replace("@DIAL@", accueil_dial()).replace("@TABS@", tabs), "return {};")
    page("Nuit2Cuisson", "Nuit verte allégée — Cuisson", CUISSON.replace("@DIAL@", cuisson_dial()), CUISSON_JS)
    ben = "\n".join('<div style="display: flex; align-items: center; gap: 12px; font-size: 15px; font-weight: 500">%s%s</div>' % (CHECK, b) for b in BEN)
    page("Nuit2Offre", "Nuit verte allégée — Offre", OFFRE.replace("@DIAL@", offre_dial()).replace("@BENEFITS@", ben), OFFRE_JS)


build()
names = ["Nuit2Accueil", "Nuit2Cuisson", "Nuit2Offre"]
json.dump({n: 844 for n in names}, open(os.path.join(os.path.dirname(OUT), "heights4.json"), "w"))
print("ok", names)
