# Trois directions de design (accueil + offre) pour Healthy Fry.
# Usage : python3 gen3.py  -> écrit project/<Nom>.dc.html et heights3.json
import json, math, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "project")
SAUMON = "/_blob/d86ba5b75c16bb4fe56bbea862005a2c"
CREVETTES = "/_blob/6fbad8fb3f3282d904c4996cfd01100e"
TACOS = "/_blob/c7a4cbaa7712c902b848b57b6beca55b"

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

JS_NONE = "return {};"


def js_plan(on_bg, on_fg, on_bd, off_bg, off_fg, off_bd, on_sub, off_sub, on_badge_bg, on_badge_fg, off_badge_bg, off_badge_fg):
    return """var self = this;
var year = ((this.state && this.state.plan) || 'year') === 'year';
var on = { bg: '%s', fg: '%s', bd: '%s', sub: '%s', bbg: '%s', bfg: '%s' };
var off = { bg: '%s', fg: '%s', bd: '%s', sub: '%s', bbg: '%s', bfg: '%s' };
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
};""" % (on_bg, on_fg, on_bd, on_sub, on_badge_bg, on_badge_fg, off_bg, off_fg, off_bd, off_sub, off_badge_bg, off_badge_fg)


def page(name, title, fonts, css, body, js):
    s = HEAD.replace("@TITLE@", title).replace("@FONTS@", fonts).replace("@CSS@", css).replace("@BODY@", body.strip()).replace("@JS@", js)
    open(os.path.join(OUT, name + ".dc.html"), "w").write(s)


def ic_cal(c):
    return '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><rect x="3" y="4.5" width="16" height="14" rx="3.5" stroke="%s" stroke-width="1.7" fill="none"/><path d="M3 9h16M7.5 2.5v4M14.5 2.5v4" stroke="%s" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>' % (c, c)


def ic_book(c):
    return '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H18v13H6.5A2.5 2.5 0 0 0 4 18.5v-13zM4 18.5A2.5 2.5 0 0 0 6.5 21H18v-5" stroke="%s" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,-1)"/></svg>' % c


def ic_bag(c):
    return '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M5 8h12l-1 10.5H6L5 8z" stroke="%s" stroke-width="1.7" fill="none" stroke-linejoin="round"/><path d="M8 8V6.5a3 3 0 0 1 6 0V8" stroke="%s" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>' % (c, c)


def ic_x(c):
    return '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="%s" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' % c


def ic_arrow(c, w=22):
    return '<svg width="%d" height="%d" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 11h13M12 5.5l5.5 5.5-5.5 5.5" stroke="%s" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' % (w, w, c)


# ---------------------------------------------------------------- A · Nuit verte
A_FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap"
A_SANS = "-apple-system, 'SF Pro Text', Inter, sans-serif"
A_SERIF = "Newsreader, ui-serif, Georgia, serif"
A_CSS = "a{color:#F4EFE4}a:hover{color:#FFFFFF}"
A_BG = "radial-gradient(95% 52% at 92% 42%, #2B5539 0%, #14281B 64%)"


def a_days():
    out = []
    for i, d in enumerate(["L", "M", "M", "J", "V", "S", "D"]):
        if i == 0:
            out.append('<div style="width: 44px; height: 44px; border-radius: 22px; background: #F4EFE4; color: #14281B; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700">L</div>')
        else:
            out.append('<div style="width: 44px; height: 44px; border-radius: 22px; border: 1px solid rgba(244,239,228,0.16); box-sizing: border-box; color: #A9BDA5; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500">%s</div>' % d)
    return "\n".join(out)


def a_tab(href, icon, label, active):
    col = "#F4EFE4" if active else "#A9BDA5"
    cur = ' aria-current="page"' if active else ""
    return '<a href="%s"%s style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; height: 64px; color: %s; text-decoration: none; font-size: 11px; font-weight: 600">%s%s</a>' % (href, cur, col, icon(col), label)


A_ACCUEIL = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: @BG@; font-family: @SANS@; color: #F4EFE4; -webkit-font-smoothing: antialiased">
<div aria-label="Semaine, lundi sélectionné" style="position: absolute; left: 20px; right: 20px; top: 50px; display: flex; justify-content: space-between">
@DAYS@
</div>
<h1 style="position: absolute; left: 22px; top: 116px; margin: 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 90px; line-height: 0.9; letter-spacing: -0.035em; color: #F4EFE4">Ce soir</h1>
<img src="@SAUMON@" alt="Pavé de saumon, citron et herbes" style="position: absolute; top: 186px; right: -136px; width: 384px; height: 384px; filter: drop-shadow(0 34px 40px rgba(0,0,0,0.5))">
<div style="position: absolute; left: 24px; top: 250px; width: 116px; display: flex; flex-direction: column">
<div style="font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #A9BDA5">Température</div>
<div style="font-family: @SERIF@; font-size: 50px; line-height: 1.05; letter-spacing: -0.02em">180<span style="font-size: 26px; color: #A9BDA5"> °C</span></div>
<div style="height: 1px; background: rgba(244,239,228,0.18); margin: 14px 0"></div>
<div style="font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #A9BDA5">Durée</div>
<div style="font-family: @SERIF@; font-size: 50px; line-height: 1.05; letter-spacing: -0.02em">10<span style="font-size: 26px; color: #A9BDA5"> min</span></div>
<div style="height: 1px; background: rgba(244,239,228,0.18); margin: 14px 0"></div>
<div style="font-size: 13px; line-height: 1.35; color: #A9BDA5">Réglé pour ton panier</div>
</div>
<div style="position: absolute; left: 24px; right: 24px; top: 562px; font-family: @SERIF@; font-size: 31px; line-height: 1.06; letter-spacing: -0.015em">Pavé de saumon,<br>citron et herbes</div>
<button type="button" style="position: absolute; left: 24px; right: 24px; top: 642px; width: 342px; height: 56px; border: 0; border-radius: 28px; background: #F4EFE4; color: #14281B; font-family: @SANS@; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; display: flex; align-items: center; justify-content: space-between; padding: 0 10px 0 26px; cursor: pointer">Cuisiner ce plat<span style="width: 38px; height: 38px; border-radius: 19px; background: #14281B; display: flex; align-items: center; justify-content: center">@ARROW@</span></button>
<div style="position: absolute; left: 24px; right: 24px; top: 706px; height: 48px; display: flex; align-items: center; justify-content: space-between; font-size: 14px"><span><span style="color: #A9BDA5">Demain</span><span style="margin-left: 10px; font-weight: 500">Mini tacos croustillants</span></span><svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" stroke="#A9BDA5" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
<nav aria-label="Navigation" style="position: absolute; left: 16px; right: 16px; bottom: 16px; height: 64px; border-radius: 32px; background: rgba(20,40,27,0.72); border: 1px solid rgba(244,239,228,0.16); box-sizing: border-box; display: flex; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px)">
@TABS@
</nav>
</div>
"""

A_OFFRE = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: radial-gradient(80% 40% at 96% 18%, #2B5539 0%, #14281B 66%); font-family: @SANS@; color: #F4EFE4; -webkit-font-smoothing: antialiased; padding: 44px 24px 12px; display: flex; flex-direction: column">
<img src="@CREVETTES@" alt="" style="position: absolute; top: 58px; right: -104px; width: 260px; height: 260px; filter: drop-shadow(0 26px 30px rgba(0,0,0,0.5))">
<div style="position: relative; display: flex; align-items: center; justify-content: space-between">
<a href="NuitAccueil.dc.html" aria-label="Fermer et continuer en gratuit" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-left: -10px">@X@</a>
<a href="#restaurer" style="display: flex; align-items: center; height: 44px; font-size: 14px; font-weight: 500; color: #A9BDA5; text-decoration: none">Restaurer</a>
</div>
<h1 style="position: relative; margin: 6px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 43px; line-height: 0.98; letter-spacing: -0.025em">Ta semaine,<br>prête chaque<br>dimanche.</h1>
<p style="position: relative; margin: 12px 0 0; font-size: 15px; line-height: 1.4; color: #A9BDA5">Essaie Healthy Fry+ gratuitement<br>pendant 3 jours.</p>
<div style="position: relative; margin-top: 16px; display: flex; flex-direction: column">
@BENEFITS@
</div>
<div style="position: relative; margin-top: 16px">
<div style="position: absolute; left: 6px; right: 100px; top: 6px; height: 1px; background: rgba(244,239,228,0.3)"></div>
<div style="position: relative; display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, 1.1fr); gap: 8px">
<div><div style="width: 13px; height: 13px; border-radius: 7px; background: #F4EFE4"></div><div style="margin-top: 8px; font-size: 13px; font-weight: 600">Aujourd'hui</div><div style="font-size: 12px; line-height: 1.3; color: #A9BDA5">Tout est ouvert, 0&nbsp;€</div></div>
<div><div style="width: 13px; height: 13px; border-radius: 7px; box-sizing: border-box; background: #14281B; border: 1.5px solid #F4EFE4"></div><div style="margin-top: 8px; font-size: 13px; font-weight: 600">Dans 2 jours</div><div style="font-size: 12px; line-height: 1.3; color: #A9BDA5">On te prévient</div></div>
<div><div style="width: 13px; height: 13px; border-radius: 7px; box-sizing: border-box; background: #14281B; border: 1.5px solid #F4EFE4"></div><div style="margin-top: 8px; font-size: 13px; font-weight: 600">Dans 3 jours</div><div style="font-size: 12px; line-height: 1.3; color: #A9BDA5">Début de l'abonnement</div></div>
</div>
</div>
<div style="position: relative; margin-top: 16px; display: flex; flex-direction: column; gap: 8px">
<button type="button" aria-pressed="{{onYear}}" onClick="{{pickYear}}" style="display: flex; align-items: center; justify-content: space-between; height: 62px; padding: 0 18px; border-radius: 20px; border: 1.5px solid {{y.bd}}; background: {{y.bg}}; color: {{y.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="display: flex; flex-direction: column; gap: 2px"><span style="display: flex; align-items: center; gap: 8px"><span style="font-size: 15px; font-weight: 600">Annuel</span><span style="padding: 2px 8px; border-radius: 9px; background: {{y.bbg}}; color: {{y.bfg}}; font-size: 11px; font-weight: 700">−68 %</span></span><span style="font-size: 12px; color: {{y.sub}}">soit 2,50 € par mois</span></span>
<span style="font-family: @SERIF@; font-size: 26px; letter-spacing: -0.01em">29,99 €<span style="font-family: @SANS@; font-size: 12px; color: {{y.sub}}"> / an</span></span>
</button>
<button type="button" aria-pressed="{{onMonth}}" onClick="{{pickMonth}}" style="display: flex; align-items: center; justify-content: space-between; height: 62px; padding: 0 18px; border-radius: 20px; border: 1.5px solid {{m.bd}}; background: {{m.bg}}; color: {{m.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 600">Mensuel</span><span style="font-size: 12px; color: {{m.sub}}">sans engagement</span></span>
<span style="font-family: @SERIF@; font-size: 26px; letter-spacing: -0.01em">7,99 €<span style="font-family: @SANS@; font-size: 12px; color: {{m.sub}}"> / mois</span></span>
</button>
</div>
<div style="position: relative; margin-top: auto; display: flex; flex-direction: column; gap: 6px; align-items: center">
<a href="NuitAccueil.dc.html" style="display: flex; align-items: center; justify-content: center; width: 100%; height: 56px; border-radius: 28px; background: #F4EFE4; color: #14281B; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; text-decoration: none">Commencer mes 3 jours gratuits</a>
<div style="font-size: 12px; line-height: 1.4; text-align: center; color: #A9BDA5">{{legal}}</div>
<div style="display: flex; gap: 20px">
<a href="#conditions" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #A9BDA5">Conditions</a>
<a href="#confidentialite" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #A9BDA5">Confidentialité</a>
<a href="NuitAccueil.dc.html" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #A9BDA5">Continuer en gratuit</a>
</div>
</div>
</div>
"""

BEN = ["Un nouveau menu chaque semaine", "« Changer ce plat » autant que tu veux", "Une seule liste de courses, déjà regroupée", "Tes recettes TikTok et Insta, depuis un lien"]


def a_benefits():
    out = []
    for i, b in enumerate(BEN):
        bd = "border-top: 1px solid rgba(244,239,228,0.14); " if i else ""
        out.append('<div style="%sdisplay: flex; align-items: baseline; gap: 14px; padding: 8px 0; font-size: 15px; font-weight: 500"><span style="flex: none; width: 22px; font-family: %s; font-style: italic; font-size: 16px; color: #A9BDA5">0%d</span>%s</div>' % (bd, A_SERIF, i + 1, b))
    return "\n".join(out)


def build_a():
    tabs = "\n".join([
        a_tab("#semaine", ic_cal, "Ma semaine", True),
        a_tab("#recettes", ic_book, "Recettes", False),
        a_tab("NuitOffre.dc.html", ic_bag, "Courses", False),
    ])
    b = (A_ACCUEIL.replace("@DAYS@", a_days()).replace("@TABS@", tabs).replace("@ARROW@", ic_arrow("#F4EFE4", 20))
         .replace("@BG@", A_BG).replace("@SANS@", A_SANS).replace("@SERIF@", A_SERIF).replace("@SAUMON@", SAUMON))
    page("NuitAccueil", "A · Nuit verte — Accueil", A_FONTS, A_CSS, b, JS_NONE)
    b = (A_OFFRE.replace("@BENEFITS@", a_benefits()).replace("@X@", ic_x("#A9BDA5"))
         .replace("@SANS@", A_SANS).replace("@SERIF@", A_SERIF).replace("@CREVETTES@", CREVETTES))
    js = js_plan("#F4EFE4", "#14281B", "#F4EFE4", "transparent", "#F4EFE4", "rgba(244,239,228,0.28)", "#3D5244", "#A9BDA5", "#14281B", "#F4EFE4", "#F4EFE4", "#14281B")
    page("NuitOffre", "A · Nuit verte — Offre", A_FONTS, A_CSS, b, js)


# ---------------------------------------------------------------- B · Affiche
B_FONTS = "https://fonts.googleapis.com/css2?family=Anton&family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap"
B_SANS = "'Bricolage Grotesque', -apple-system, sans-serif"
B_DISP = "Anton, 'Arial Narrow', sans-serif"
B_CSS = "a{color:#16261B}a:hover{color:#2E5E3A}"

B_ACCUEIL = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: #F4EFE4; font-family: @SANS@; color: #16261B; -webkit-font-smoothing: antialiased">
<div style="position: absolute; left: 0; right: 0; top: 0; height: 404px; background: #2E5E3A"></div>
<div style="position: absolute; left: 20px; right: 20px; top: 48px; display: flex; align-items: center; justify-content: space-between">
<div style="font-family: @DISP@; font-size: 17px; letter-spacing: 0.08em; color: #F4EFE4">LUNDI</div>
<a href="AfficheOffre.dc.html" style="display: flex; align-items: center; height: 44px; padding: 0 14px; border: 2px solid #F4EFE4; border-radius: 10px; box-sizing: border-box; font-family: @DISP@; font-size: 14px; letter-spacing: 0.06em; color: #F4EFE4; text-decoration: none">SEMAINE OFFERTE</a>
</div>
<h1 style="position: absolute; left: 18px; top: 104px; margin: 0; font-family: @DISP@; font-weight: 400; font-size: 144px; line-height: 0.9; letter-spacing: -0.005em; color: #F4EFE4; text-transform: uppercase">Ce<br>soir</h1>
<img src="@SAUMON@" alt="Pavé de saumon, citron et herbes" style="position: absolute; top: 302px; right: -72px; width: 318px; height: 318px; filter: drop-shadow(0 22px 22px rgba(22,38,27,0.32))">
<div style="position: absolute; left: 20px; top: 362px; width: 104px; height: 104px; border-radius: 52px; background: #16261B; color: #F4EFE4; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: rotate(-11deg)">
<div style="font-family: @DISP@; font-size: 40px; line-height: 1">10<span style="font-size: 17px; letter-spacing: 0.04em"> MIN</span></div>
<div style="margin-top: 3px; font-size: 13px; font-weight: 700; letter-spacing: 0.02em">à 180 °C</div>
</div>
<div style="position: absolute; left: 22px; top: 488px; color: #2E5E3A">
<div style="font-family: @DISP@; font-size: 60px; line-height: 1">1/7</div>
<div style="font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase">dîners</div>
</div>
<div style="position: absolute; left: 20px; right: 20px; top: 610px; font-size: 27px; font-weight: 800; line-height: 1.04; letter-spacing: -0.02em">Pavé de saumon,<br>citron et herbes</div>
<button type="button" style="position: absolute; left: 20px; top: 678px; width: 350px; height: 58px; border: 0; border-radius: 14px; background: #16261B; color: #F4EFE4; font-family: @DISP@; font-size: 21px; letter-spacing: 0.05em; display: flex; align-items: center; justify-content: space-between; padding: 0 20px 0 22px; cursor: pointer">CUISINER CE PLAT@ARROW@</button>
<div aria-label="La suite de ta semaine" style="position: absolute; left: 0; right: 0; top: 744px; height: 28px; background: #2E5E3A; color: #F4EFE4; display: flex; align-items: center; white-space: nowrap; overflow: hidden; font-family: @DISP@; font-size: 13px; letter-spacing: 0.08em; padding-left: 20px; box-sizing: border-box">DEMAIN · MINI TACOS CROUSTILLANTS &nbsp;—&nbsp; MERCREDI · FILET DE POULET, CITRON ET AIL</div>
<nav aria-label="Navigation" style="position: absolute; left: 0; right: 0; bottom: 0; height: 72px; display: flex; background: #F4EFE4">
<a href="#semaine" aria-current="page" style="flex: 1; display: flex; align-items: center; justify-content: center; padding-bottom: 12px; background: #16261B; color: #F4EFE4; font-family: @DISP@; font-size: 15px; letter-spacing: 0.06em; text-decoration: none">MA SEMAINE</a>
<a href="#recettes" style="flex: 1; display: flex; align-items: center; justify-content: center; padding-bottom: 12px; border-right: 2px solid #16261B; color: #16261B; font-family: @DISP@; font-size: 15px; letter-spacing: 0.06em; text-decoration: none">RECETTES</a>
<a href="AfficheOffre.dc.html" style="flex: 1; display: flex; align-items: center; justify-content: center; padding-bottom: 12px; color: #16261B; font-family: @DISP@; font-size: 15px; letter-spacing: 0.06em; text-decoration: none">COURSES</a>
</nav>
</div>
"""

B_OFFRE = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: #F4EFE4; font-family: @SANS@; color: #16261B; -webkit-font-smoothing: antialiased; padding: 44px 20px 12px; display: flex; flex-direction: column">
<div style="display: flex; align-items: center; justify-content: space-between">
<a href="AfficheAccueil.dc.html" aria-label="Fermer et continuer en gratuit" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-left: -10px">@X@</a>
<a href="#restaurer" style="display: flex; align-items: center; height: 44px; font-family: @DISP@; font-size: 14px; letter-spacing: 0.08em; color: #16261B; text-decoration: none">RESTAURER</a>
</div>
<h1 style="margin: 0; font-family: @DISP@; font-weight: 400; font-size: 63px; line-height: 1.2; letter-spacing: -0.005em; text-transform: uppercase">7 dîners.<br>1 liste.<br><span style="color: #2E5E3A">Zéro stress.</span></h1>
<div style="position: absolute; right: 12px; top: 92px; width: 100px; height: 100px; border-radius: 50px; background: #16261B; color: #F4EFE4; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: rotate(11deg)">
<div style="font-family: @DISP@; font-size: 25px; line-height: 1; letter-spacing: 0.02em">3 JOURS</div>
<div style="margin-top: 3px; font-family: @DISP@; font-size: 15px; letter-spacing: 0.1em">OFFERTS</div>
</div>
<div style="margin-top: 14px; display: flex; flex-direction: column">
@BENEFITS@
</div>
<div style="margin-top: 14px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 2px solid #16261B; border-radius: 14px; overflow: hidden">
<div style="padding: 9px 10px; background: #2E5E3A; color: #F4EFE4"><div style="font-family: @DISP@; font-size: 14px; letter-spacing: 0.05em">AUJOURD'HUI</div><div style="font-size: 12px; font-weight: 600; line-height: 1.25">Tout est ouvert,&nbsp;0&nbsp;€</div></div>
<div style="padding: 9px 10px; border-left: 2px solid #16261B"><div style="font-family: @DISP@; font-size: 14px; letter-spacing: 0.05em">DANS 2 JOURS</div><div style="font-size: 12px; font-weight: 600; line-height: 1.25">On te prévient</div></div>
<div style="padding: 9px 10px; border-left: 2px solid #16261B"><div style="font-family: @DISP@; font-size: 14px; letter-spacing: 0.05em">DANS 3 JOURS</div><div style="font-size: 12px; font-weight: 600; line-height: 1.25">Début de l'abonnement</div></div>
</div>
<div style="margin-top: 12px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
<button type="button" aria-pressed="{{onYear}}" onClick="{{pickYear}}" style="position: relative; display: flex; flex-direction: column; align-items: flex-start; padding: 12px 14px 12px; border-radius: 14px; border: 2px solid {{y.bd}}; background: {{y.bg}}; color: {{y.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="display: flex; align-items: center; gap: 8px"><span style="font-family: @DISP@; font-size: 15px; letter-spacing: 0.08em">ANNUEL</span><span style="padding: 1px 7px; border-radius: 6px; background: {{y.bbg}}; color: {{y.bfg}}; font-family: @DISP@; font-size: 13px; letter-spacing: 0.04em">−68 %</span></span>
<span style="margin-top: 2px; font-family: @DISP@; font-size: 44px; line-height: 1.12">29,99 €</span>
<span style="font-size: 12px; font-weight: 600; line-height: 1.3; color: {{y.sub}}">par an<br>soit 2,50&nbsp;€ par mois</span>
</button>
<button type="button" aria-pressed="{{onMonth}}" onClick="{{pickMonth}}" style="display: flex; flex-direction: column; align-items: flex-start; padding: 12px 14px 12px; border-radius: 14px; border: 2px solid {{m.bd}}; background: {{m.bg}}; color: {{m.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="font-family: @DISP@; font-size: 15px; letter-spacing: 0.08em; line-height: 22px">MENSUEL</span>
<span style="margin-top: 2px; font-family: @DISP@; font-size: 44px; line-height: 1.12">7,99 €</span>
<span style="font-size: 12px; font-weight: 600; line-height: 1.3; color: {{m.sub}}">par mois<br>sans engagement</span>
</button>
</div>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 6px; align-items: center">
<a href="AfficheAccueil.dc.html" style="display: flex; align-items: center; justify-content: center; width: 100%; height: 58px; border-radius: 14px; background: #16261B; color: #F4EFE4; font-family: @DISP@; font-size: 20px; letter-spacing: 0.05em; text-decoration: none">COMMENCER MES 3 JOURS GRATUITS</a>
<div style="font-size: 12px; line-height: 1.4; text-align: center; color: #3F4D43">{{legal}}</div>
<div style="display: flex; gap: 20px">
<a href="#conditions" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #3F4D43">Conditions</a>
<a href="#confidentialite" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #3F4D43">Confidentialité</a>
<a href="AfficheAccueil.dc.html" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #3F4D43">Continuer en gratuit</a>
</div>
</div>
</div>
"""


def b_benefits():
    out = []
    for b in BEN:
        out.append('<div style="display: flex; align-items: center; gap: 12px; min-height: 29px; font-size: 15px; font-weight: 600; letter-spacing: -0.005em"><span style="flex: none; width: 10px; height: 10px; background: #2E5E3A"></span>%s</div>' % b)
    return "\n".join(out)


def build_b():
    b = (B_ACCUEIL.replace("@ARROW@", ic_arrow("#F4EFE4", 26)).replace("@SANS@", B_SANS).replace("@DISP@", B_DISP).replace("@SAUMON@", SAUMON))
    page("AfficheAccueil", "B · Affiche — Accueil", B_FONTS, B_CSS, b, JS_NONE)
    b = (B_OFFRE.replace("@BENEFITS@", b_benefits()).replace("@X@", ic_x("#16261B")).replace("@SANS@", B_SANS).replace("@DISP@", B_DISP))
    js = js_plan("#2E5E3A", "#F4EFE4", "#2E5E3A", "transparent", "#16261B", "#16261B", "#DCE6D4", "#3F4D43", "#F4EFE4", "#16261B", "#16261B", "#F4EFE4")
    page("AfficheOffre", "B · Affiche — Offre", B_FONTS, B_CSS, b, js)


# ---------------------------------------------------------------- C · Cadran
C_FONTS = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
C_SANS = "'Space Grotesk', -apple-system, sans-serif"
C_MONO = "'JetBrains Mono', ui-monospace, Menlo, monospace"
C_CSS = "a{color:#2E5E3A}a:hover{color:#16261B}"


def pt(cx, cy, r, deg):
    a = math.radians(deg)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def dial_full():
    # cadran 300x300, jauge de 135° à 405° (270°), 180 °C sur 200 = 90 %
    cx = cy = 150
    parts = ['<svg width="300" height="300" viewBox="0 0 300 300" aria-hidden="true" style="position: absolute; left: 21px; top: 74px">']
    n = 54
    for i in range(n + 1):
        deg = 135 + 270 * i / n
        major = i % 6 == 0
        x1, y1 = pt(cx, cy, 128 if major else 133, deg)
        x2, y2 = pt(cx, cy, 142, deg)
        op = "0.85" if major else "0.38"
        parts.append('<path d="M%.1f %.1fL%.1f %.1f" stroke="#F4EFE4" stroke-opacity="%s" stroke-width="%s" stroke-linecap="round"/>' % (x1, y1, x2, y2, op, "2" if major else "1.4"))
    r = 116
    sx, sy = pt(cx, cy, r, 135)
    ex, ey = pt(cx, cy, r, 405)
    parts.append('<path d="M%.1f %.1fA%d %d 0 1 1 %.1f %.1f" stroke="#F4EFE4" stroke-opacity="0.2" stroke-width="6" fill="none" stroke-linecap="round"/>' % (sx, sy, r, r, ex, ey))
    px, py = pt(cx, cy, r, 135 + 270 * 0.9)
    parts.append('<path d="M%.1f %.1fA%d %d 0 1 1 %.1f %.1f" stroke="#F4EFE4" stroke-width="6" fill="none" stroke-linecap="round"/>' % (sx, sy, r, r, px, py))
    parts.append('<circle cx="%.1f" cy="%.1f" r="9" fill="#2E5E3A" stroke="#F4EFE4" stroke-width="4"/>' % (px, py))
    parts.append("</svg>")
    return "".join(parts)


def dial_half():
    # demi-cadran de l'essai : J0 à gauche, J+2 aux deux tiers, J+3 à droite
    cx, cy, r = 171, 172, 118
    parts = ['<svg width="342" height="212" viewBox="0 0 342 212" role="img" aria-label="Aujourd\'hui : tout est ouvert, 0 euro. Dans 2 jours : on te prévient. Dans 3 jours : début de l\'abonnement." style="display: block">']
    n = 36
    for i in range(n + 1):
        deg = 180 + 180 * i / n
        major = i % 12 == 0
        x1, y1 = pt(cx, cy, 90 if major else 95, deg)
        x2, y2 = pt(cx, cy, 102, deg)
        parts.append('<path d="M%.1f %.1fL%.1f %.1f" stroke="#F4EFE4" stroke-opacity="%s" stroke-width="1.4" stroke-linecap="round"/>' % (x1, y1, x2, y2, "0.8" if major else "0.34"))
    parts.append('<path d="M%d %dA%d %d 0 0 1 %d %d" stroke="#F4EFE4" stroke-width="4" fill="none" stroke-linecap="round"/>' % (cx - r, cy, r, r, cx + r, cy))
    parts.append('<circle cx="%d" cy="%d" r="8" fill="#F4EFE4"/>' % (cx - r, cy))
    mx, my = pt(cx, cy, r, 180 + 120)
    parts.append('<circle cx="%.1f" cy="%.1f" r="7" fill="#2E5E3A" stroke="#F4EFE4" stroke-width="3"/>' % (mx, my))
    parts.append('<circle cx="%d" cy="%d" r="7" fill="#2E5E3A" stroke="#F4EFE4" stroke-width="3"/>' % (cx + r, cy))
    mono = "font-family=\"'JetBrains Mono', ui-monospace, monospace\" font-size=\"10.5\" font-weight=\"500\" letter-spacing=\"0.4\" fill=\"#F4EFE4\""
    parts.append('<text x="20" y="200" %s>AUJOURD\'HUI · 0 €</text>' % mono)
    parts.append('<text x="322" y="200" text-anchor="end" %s>J+3 · ABONNEMENT</text>' % mono)
    parts.append('<text x="%.0f" y="%.0f" %s>J+2 · ON TE PRÉVIENT</text>' % (mx - 38, my - 30, mono))
    parts.append('<text x="171" y="150" text-anchor="middle" font-family="\'Space Grotesk\', sans-serif" font-size="42" font-weight="600" letter-spacing="-1.2" fill="#F4EFE4">3 jours</text>')
    parts.append('<text x="171" y="172" text-anchor="middle" %s>OFFERTS</text>' % mono)
    parts.append("</svg>")
    return "".join(parts)


C_ACCUEIL = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: #F4EFE4; font-family: @SANS@; color: #16261B; -webkit-font-smoothing: antialiased">
<div style="position: absolute; left: 24px; right: 24px; top: 50px; display: flex; align-items: center; justify-content: space-between">
<div style="font-family: @MONO@; font-size: 12px; font-weight: 500; letter-spacing: 0.06em; color: #3F4D43">LUN — CE SOIR</div>
<a href="CadranOffre.dc.html" style="display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px; border: 1px solid #D9D1BF; border-radius: 22px; box-sizing: border-box; background: #FBF8F1; font-family: @MONO@; font-size: 11px; font-weight: 500; letter-spacing: 0.06em; color: #16261B; text-decoration: none"><span style="width: 7px; height: 7px; border-radius: 4px; background: #2E5E3A"></span>SEMAINE OFFERTE</a>
</div>
<div style="position: absolute; left: 24px; top: 106px; width: 342px; height: 388px; border-radius: 34px; background: #2E5E3A; color: #F4EFE4; overflow: hidden">
<div style="position: absolute; left: 22px; top: 18px"><div style="font-family: @MONO@; font-size: 10.5px; font-weight: 500; letter-spacing: 0.1em; opacity: 0.8">TEMP.</div><div style="font-size: 34px; font-weight: 500; line-height: 1.1; letter-spacing: -0.03em">180°</div></div>
<div style="position: absolute; right: 22px; top: 18px; text-align: right"><div style="font-family: @MONO@; font-size: 10.5px; font-weight: 500; letter-spacing: 0.1em; opacity: 0.8">DURÉE</div><div style="font-size: 34px; font-weight: 500; line-height: 1.1; letter-spacing: -0.03em">10:00</div></div>
@DIAL@
<img src="@SAUMON@" alt="Pavé de saumon, citron et herbes" style="position: absolute; left: 61px; top: 114px; width: 220px; height: 220px; filter: drop-shadow(0 14px 16px rgba(10,24,15,0.4))">
<div style="position: absolute; left: 0; right: 0; bottom: 16px; text-align: center; font-family: @MONO@; font-size: 10.5px; font-weight: 500; letter-spacing: 0.1em; opacity: 0.8">RÉGLÉ POUR TON PANIER</div>
</div>
<div style="position: absolute; left: 24px; right: 24px; top: 508px; font-size: 23px; font-weight: 600; line-height: 1.14; letter-spacing: -0.025em">Pavé de saumon,<br>citron et herbes</div>
<button type="button" style="position: absolute; left: 24px; top: 574px; width: 342px; height: 56px; border: 0; border-radius: 28px; background: #16261B; color: #F4EFE4; font-family: @SANS@; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; display: flex; align-items: center; justify-content: space-between; padding: 0 22px 0 26px; cursor: pointer">Cuisiner ce plat<span style="font-family: @MONO@; font-size: 13px; font-weight: 500; letter-spacing: 0.04em; padding: 5px 10px; border-radius: 12px; background: rgba(244,239,228,0.14)">10:00</span></button>
<div style="position: absolute; left: 24px; top: 642px; width: 342px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">
<div style="position: relative; height: 104px; border-radius: 26px; background: #FBF8F1; border: 1px solid #E6DFD0; box-sizing: border-box; padding: 14px 16px; overflow: hidden">
<div style="font-family: @MONO@; font-size: 10.5px; font-weight: 500; letter-spacing: 0.1em; color: #3F4D43">DEMAIN</div>
<div style="margin-top: 6px; width: 96px; font-size: 15px; font-weight: 600; line-height: 1.15; letter-spacing: -0.015em">Mini tacos croustillants</div>
<img src="@TACOS@" alt="" style="position: absolute; right: -36px; bottom: -44px; width: 100px; height: 100px">
</div>
<div style="height: 104px; border-radius: 26px; background: #FBF8F1; border: 1px solid #E6DFD0; box-sizing: border-box; padding: 14px 16px">
<div style="font-family: @MONO@; font-size: 10.5px; font-weight: 500; letter-spacing: 0.1em; color: #3F4D43">SEMAINE</div>
<div style="margin-top: 2px; font-size: 30px; font-weight: 500; line-height: 1.15; letter-spacing: -0.03em">1<span style="color: #6B776D">/7</span></div>
<div style="margin-top: 8px; display: flex; gap: 6px">@DOTS@</div>
</div>
</div>
<nav aria-label="Navigation" style="position: absolute; left: 24px; right: 24px; bottom: 16px; height: 64px; border-radius: 32px; background: #FBF8F1; border: 1px solid #E6DFD0; box-sizing: border-box; display: flex; padding: 6px; gap: 4px">
<a href="#semaine" aria-current="page" style="flex: 1.35; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 26px; background: #2E5E3A; color: #F4EFE4; font-size: 14px; font-weight: 600; text-decoration: none">@I1@Ma semaine</a>
<a href="#recettes" style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px; border-radius: 26px; color: #16261B; font-size: 14px; font-weight: 500; text-decoration: none">@I2@Recettes</a>
<a href="CadranOffre.dc.html" style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px; border-radius: 26px; color: #16261B; font-size: 14px; font-weight: 500; text-decoration: none">@I3@Courses</a>
</nav>
</div>
"""

C_OFFRE = """
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; background: #F4EFE4; font-family: @SANS@; color: #16261B; -webkit-font-smoothing: antialiased; padding: 44px 24px 12px; display: flex; flex-direction: column">
<div style="display: flex; align-items: center; justify-content: space-between">
<a href="CadranAccueil.dc.html" aria-label="Fermer et continuer en gratuit" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-left: -10px">@X@</a>
<a href="#restaurer" style="display: flex; align-items: center; height: 44px; font-family: @MONO@; font-size: 12px; font-weight: 500; letter-spacing: 0.06em; color: #3F4D43; text-decoration: none">RESTAURER</a>
</div>
<h1 style="margin: 2px 0 0; font-size: 30px; font-weight: 600; line-height: 1.08; letter-spacing: -0.035em">Chaque dimanche,<br>ta semaine est prête.</h1>
<div style="margin-top: 12px; width: 342px; height: 212px; border-radius: 30px; background: #2E5E3A; overflow: hidden">@DIAL@</div>
<div style="margin-top: 10px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
@BENEFITS@
</div>
<div style="margin-top: 10px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
<button type="button" aria-pressed="{{onYear}}" onClick="{{pickYear}}" style="display: flex; flex-direction: column; align-items: flex-start; padding: 12px 14px; border-radius: 22px; border: 1.5px solid {{y.bd}}; background: {{y.bg}}; color: {{y.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="display: flex; align-items: center; gap: 8px"><span style="font-family: @MONO@; font-size: 11px; font-weight: 500; letter-spacing: 0.1em">ANNUEL</span><span style="padding: 2px 7px; border-radius: 8px; background: {{y.bbg}}; color: {{y.bfg}}; font-family: @MONO@; font-size: 11px; font-weight: 700">−68 %</span></span>
<span style="margin-top: 3px; font-size: 28px; font-weight: 600; line-height: 1.15; letter-spacing: -0.04em">29,99 €</span>
<span style="font-size: 12px; line-height: 1.3; color: {{y.sub}}">par an<br>soit 2,50&nbsp;€ par mois</span>
</button>
<button type="button" aria-pressed="{{onMonth}}" onClick="{{pickMonth}}" style="display: flex; flex-direction: column; align-items: flex-start; padding: 12px 14px; border-radius: 22px; border: 1.5px solid {{m.bd}}; background: {{m.bg}}; color: {{m.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="font-family: @MONO@; font-size: 11px; font-weight: 500; letter-spacing: 0.1em; line-height: 19px">MENSUEL</span>
<span style="margin-top: 3px; font-size: 28px; font-weight: 600; line-height: 1.15; letter-spacing: -0.04em">7,99 €</span>
<span style="font-size: 12px; line-height: 1.3; color: {{m.sub}}">par mois<br>sans engagement</span>
</button>
</div>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 6px; align-items: center">
<a href="CadranAccueil.dc.html" style="display: flex; align-items: center; justify-content: center; width: 100%; height: 56px; border-radius: 28px; background: #16261B; color: #F4EFE4; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; text-decoration: none">Commencer mes 3 jours gratuits</a>
<div style="font-size: 12px; line-height: 1.4; text-align: center; color: #3F4D43">{{legal}}</div>
<div style="display: flex; gap: 20px">
<a href="#conditions" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #3F4D43">Conditions</a>
<a href="#confidentialite" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #3F4D43">Confidentialité</a>
<a href="CadranAccueil.dc.html" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: #3F4D43">Continuer en gratuit</a>
</div>
</div>
</div>
"""


def c_benefits():
    out = []
    for i, b in enumerate(BEN):
        out.append('<div style="min-height: 68px; border-radius: 20px; background: #FBF8F1; border: 1px solid #E6DFD0; box-sizing: border-box; padding: 9px 13px 10px"><div style="font-family: %s; font-size: 10.5px; font-weight: 500; letter-spacing: 0.1em; color: #2E5E3A">0%d</div><div style="margin-top: 2px; font-size: 13.5px; font-weight: 500; line-height: 1.22; letter-spacing: -0.01em">%s</div></div>' % (C_MONO, i + 1, b))
    return "\n".join(out)


def c_dots():
    out = ['<span style="width: 20px; height: 8px; border-radius: 4px; background: #2E5E3A"></span>']
    for _ in range(6):
        out.append('<span style="width: 8px; height: 8px; border-radius: 4px; background: #D9D1BF"></span>')
    return "".join(out)


def build_c():
    b = (C_ACCUEIL.replace("@DIAL@", dial_full()).replace("@DOTS@", c_dots())
         .replace("@I1@", ic_cal("#F4EFE4")).replace("@I2@", ic_book("#16261B")).replace("@I3@", ic_bag("#16261B"))
         .replace("@SANS@", C_SANS).replace("@MONO@", C_MONO).replace("@SAUMON@", SAUMON).replace("@TACOS@", TACOS))
    page("CadranAccueil", "C · Cadran — Accueil", C_FONTS, C_CSS, b, JS_NONE)
    b = (C_OFFRE.replace("@DIAL@", dial_half()).replace("@BENEFITS@", c_benefits()).replace("@X@", ic_x("#3F4D43"))
         .replace("@SANS@", C_SANS).replace("@MONO@", C_MONO))
    js = js_plan("#2E5E3A", "#F4EFE4", "#2E5E3A", "#FBF8F1", "#16261B", "#E6DFD0", "#DCE6D4", "#3F4D43", "#F4EFE4", "#16261B", "#2E5E3A", "#F4EFE4")
    page("CadranOffre", "C · Cadran — Offre", C_FONTS, C_CSS, b, js)


build_a()
build_b()
build_c()
names = ["NuitAccueil", "NuitOffre", "AfficheAccueil", "AfficheOffre", "CadranAccueil", "CadranOffre"]
json.dump({n: 844 for n in names}, open(os.path.join(os.path.dirname(OUT), "heights3.json"), "w"))
print("ok", names)
