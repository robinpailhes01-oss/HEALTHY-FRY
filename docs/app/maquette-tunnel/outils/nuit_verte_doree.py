# Tunnel complet, style « Nuit verte » : 12 écrans (bienvenue animée, 5 questions,
# préparation, semaine, offre, accueil, recette, cuisson).
# Usage : python3 gen5.py  -> écrit project/Nv*.dc.html et heights5.json
import json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "project")
BLOBS = json.load(open(os.path.join(HERE, "blobs5.json")))  # nom du plat -> /_blob/...

NIGHT, CREAM, MUTED, GOLD = "#14281B", "#F4EFE4", "#A9BDA5", "#F4A259"
FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap"
SANS = "-apple-system, 'SF Pro Text', Inter, sans-serif"
SERIF = "Newsreader, ui-serif, Georgia, serif"
GLASS = "background: rgba(244,239,228,0.07); border: 1px solid rgba(244,239,228,0.16); box-sizing: border-box"
BASE_CSS = """a{color:#F4EFE4}a:hover{color:#FFFFFF}
button{-webkit-tap-highlight-color:transparent}
@keyframes nvUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@keyframes nvIn{from{opacity:0}to{opacity:1}}
@keyframes nvChev{0%,100%{opacity:.22}50%{opacity:1}}
@keyframes nvDraw{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes nvPlate{from{opacity:0;transform:scale(.6) rotate(-35deg)}to{opacity:1;transform:none}}
.up{animation:nvUp .7s cubic-bezier(.2,.8,.2,1) both}
.in{animation:nvIn .8s ease both}
.draw{stroke-dasharray:100;animation:nvDraw 1.4s cubic-bezier(.3,.7,.2,1) both}
.plate{animation:nvPlate 1s cubic-bezier(.2,.9,.25,1) both}
.chev path{animation:nvChev 1.4s ease-in-out infinite}
.chev path:nth-child(2){animation-delay:.18s}
.chev path:nth-child(3){animation-delay:.36s}
@keyframes nvNudge{0%,55%,100%{transform:none}28%{transform:translateX(10px)}}
@keyframes nvShim{from{background-position:130% 0}to{background-position:-130% 0}}
.knob{animation:nvNudge 2.8s cubic-bezier(.4,0,.2,1) 1.6s infinite}
.shim{background:linear-gradient(100deg,#14281B 40%,#86A38C 50%,#14281B 60%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:nvShim 3.2s linear infinite}"""
REDUCED = "@media (prefers-reduced-motion: reduce){*{animation:none !important}}"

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
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":@H@}}'>
class Component extends DCLogic {
@JS@
}
</script>
</body>
</html>
"""
HEIGHTS = {}


def tok(s):
    for k, v in BLOBS.items():
        s = s.replace("@IMG:%s@" % k, v)
    return (s.replace("@SANS@", SANS).replace("@SERIF@", SERIF).replace("@GLASS@", GLASS)
            .replace("@GOLD@", GOLD).replace("@MUTED@", MUTED))


def page(name, title, h, body, js="renderVals() {\nreturn {};\n}", css=""):
    if "data-slide" in body:
        assert js.count("renderVals() {") == 1, name
        js = js.strip().replace("renderVals() {", "nvVals() {") + "\n" + SLIDE_JS
    s = (HEAD.replace("@TITLE@", title).replace("@FONTS@", FONTS)
         .replace("@CSS@", BASE_CSS + ("\n" + css.strip() if css else "") + "\n" + REDUCED)
         .replace("@BODY@", body.strip()).replace("@JS@", js.strip()).replace("@H@", str(h)))
    s = tok(s)
    assert "@IMG:" not in s, name
    open(os.path.join(OUT, name + ".dc.html"), "w").write(s)
    HEIGHTS[name] = h


def pt(cx, cy, r, deg):
    a = math.radians(deg)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def ticks(cx, cy, a0, a1, n, r_in, r_out, r_major, every, lo="0.28", hi="0.75"):
    out = []
    for i in range(n + 1):
        deg = a0 + (a1 - a0) * i / n
        major = i % every == 0
        x1, y1 = pt(cx, cy, r_major if major else r_in, deg)
        x2, y2 = pt(cx, cy, r_out, deg)
        out.append('<path d="M%.1f %.1fL%.1f %.1f" stroke="#F4EFE4" stroke-opacity="%s" stroke-width="%s" stroke-linecap="round"/>' % (x1, y1, x2, y2, hi if major else lo, "1.8" if major else "1.3"))
    return "".join(out)


ARROW = '<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 11h13M12 5.5l5.5 5.5-5.5 5.5" stroke="#14281B" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CHEV = '<svg class="chev" width="34" height="14" viewBox="0 0 34 14" aria-hidden="true" style="flex: none"><path d="M3 2l5 5-5 5" stroke="#14281B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 2l5 5-5 5" stroke="#14281B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 2l5 5-5 5" stroke="#14281B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
BACK = '<svg width="11" height="19" viewBox="0 0 11 19" aria-hidden="true"><path d="M9.5 1.5l-8 8 8 8" stroke="#F4EFE4" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CTA_STYLE = "display: flex; align-items: center; height: 60px; box-sizing: border-box; border-radius: 30px; background: #F4EFE4; color: #14281B; padding: 0 18px 0 7px; text-decoration: none; font-family: @SANS@; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; box-shadow: 0 14px 30px rgba(0,0,0,0.28)"


def cta(label, href, extra="", delay=None, chev=True):
    d = (' class="up"', "animation-delay: %ss; " % delay) if delay is not None else ("", "")
    if not chev:
        return ('<a href="%s"%s style="%s%s; %s"><span style="flex: none; width: 46px; height: 46px; border-radius: 23px; background: @GOLD@; display: flex; align-items: center; justify-content: center">%s</span><span style="flex: 1; text-align: center">%s</span><span style="flex: none; width: 34px"></span></a>'
                % (href, d[0], d[1], CTA_STYLE, extra, ARROW, label))
    # Bouton à glisser : le rond doré se tire vers la droite ; un simple appui marche aussi.
    return ('<a href="%s"%s data-slide draggable="false" onPointerDown="{{sDown}}" onPointerMove="{{sMove}}" onPointerUp="{{sUp}}" onPointerCancel="{{sUp}}" onClick="{{sClick}}" style="%sposition: relative; %s; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-user-drag: none; %s">'
            '<span data-fill style="position: absolute; left: 7px; top: 7px; width: 46px; height: 46px; border-radius: 23px; background: rgba(244,162,89,0.42); pointer-events: none"></span>'
            '<span data-knob class="knob" style="position: relative; flex: none; width: 46px; height: 46px; border-radius: 23px; background: @GOLD@; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 14px rgba(244,162,89,0.5); pointer-events: none">%s</span>'
            '<span data-label class="shim" style="flex: 1; text-align: center; pointer-events: none">%s</span>'
            '<span data-chev style="flex: none; display: flex; pointer-events: none">%s</span></a>'
            % (href, d[0], d[1], CTA_STYLE, extra, ARROW, label, CHEV))


SLIDE_JS = """slideDown(e) {
var el = e.currentTarget;
var box = el.getBoundingClientRect();
this.sl = { x: e.clientX, k: (box.width / el.offsetWidth) || 1, max: el.offsetWidth - 60, dx: 0, moved: false, on: true };
this.slBlock = false;
this.slDone = false;
try { el.setPointerCapture(e.pointerId); } catch (err) {}
}
slideMove(e) {
var s = this.sl;
if (!s || !s.on) { return; }
var dx = Math.max(0, Math.min(s.max, (e.clientX - s.x) / s.k));
s.dx = dx;
if (dx > 6) { s.moved = true; }
this.slidePaint(e.currentTarget, dx, s.max, false);
}
slideUp(e) {
var s = this.sl;
if (!s || !s.on) { return; }
s.on = false;
var el = e.currentTarget;
var self = this;
var ok = s.dx >= s.max * 0.8;
this.slBlock = s.moved && !ok;
this.slidePaint(el, ok ? s.max : 0, s.max, true);
if (ok) {
setTimeout(function () { if (!self.slDone) { el.click(); } }, 260);
setTimeout(function () { self.slidePaint(el, 0, s.max, true); }, 1400);
}
}
slideClick(e) {
if (this.slBlock) { this.slBlock = false; e.preventDefault(); e.stopPropagation(); return; }
this.slDone = true;
}
slidePaint(el, dx, max, ease) {
var k = el.querySelector('[data-knob]');
var f = el.querySelector('[data-fill]');
var l = el.querySelector('[data-label]');
var c = el.querySelector('[data-chev]');
if (!k || !f || !l || !c) { return; }
var t = ease ? 'transform .28s cubic-bezier(.2,.8,.2,1), width .28s cubic-bezier(.2,.8,.2,1), opacity .28s ease' : 'none';
var fade = String(Math.max(0, 1 - (dx / max) * 1.6));
k.style.animation = dx > 0 ? 'none' : '';
k.style.transition = t; f.style.transition = t; l.style.transition = t; c.style.transition = t;
k.style.transform = 'translateX(' + dx + 'px)';
f.style.width = (46 + dx) + 'px';
l.style.opacity = fade;
c.style.opacity = fade;
}
renderVals() {
var v = this.nvVals();
var self = this;
v.sDown = function (e) { self.slideDown(e); };
v.sMove = function (e) { self.slideMove(e); };
v.sUp = function (e) { self.slideUp(e); };
v.sClick = function (e) { self.slideClick(e); };
return v;
}"""


ROOT = "position: relative; width: 390px; height: @H@px; overflow: hidden; box-sizing: border-box; font-family: @SANS@; color: #F4EFE4; -webkit-font-smoothing: antialiased"


def photo(name, size, extra="", alt="", cls=""):
    c = ' class="%s"' % cls if cls else ""
    return '<img%s src="@IMG:%s@" alt="%s" style="width: %dpx; height: %dpx; border-radius: 50%%; display: block; %s">' % (c, name, alt, size, size, extra)


# ================================================================ 1. Bienvenue
def bienvenue():
    r_arc = 136
    circ = 2 * math.pi * r_arc
    ring = ['<svg width="324" height="324" viewBox="0 0 324 324" aria-hidden="true" class="in" style="position: absolute; left: 0; top: 0; animation-delay: .15s">']
    ring.append(ticks(162, 162, -90, 270 - 5, 71, 151, 160, 145, 6))
    ring.append('<circle cx="162" cy="162" r="%d" stroke="#F4EFE4" stroke-opacity="0.16" stroke-width="3" fill="none"/>' % r_arc)
    ring.append('<circle class="sweep" cx="162" cy="162" r="%d" stroke="%s" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="%.1f" transform="rotate(-90 162 162)"/>' % (r_arc, GOLD, circ))
    ring.append("</svg>")
    dishes = [("saumon", "Pavé de saumon, citron et herbes", "180 °C", "10 min"),
              ("tacos", "Mini tacos croustillants", "180 °C", "8 à 10 min"),
              ("crevettes", "Crevettes, ail et paprika", "180 °C", "8 min")]
    imgs, names, ta, tb = [], [], [], []
    pill = "position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center"
    for i, (k, n, t, m) in enumerate(dishes):
        c = "cyc c%d" % (i + 1)
        imgs.append(photo(k, 240, "position: absolute; left: 0; top: 0; box-shadow: 0 30px 44px rgba(0,0,0,0.5)", "", c))
        names.append('<div class="%s" style="position: absolute; left: 0; right: 0; top: 0; text-align: center">%s</div>' % (c, n))
        ta.append('<span class="%s" style="%s">%s</span>' % (c, pill, t))
        tb.append('<span class="%s" style="%s">%s</span>' % (c, pill, m))
    tag = "position: absolute; height: 34px; border-radius: 17px; background: rgba(20,40,27,0.62); border: 1px solid rgba(244,239,228,0.3); box-sizing: border-box; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); font-size: 13px; font-weight: 600"
    body = """
<div style="@ROOT@; background: radial-gradient(64% 36% at 50% 32%, #2B5539 0%, #14281B 100%)">
<div class="in" style="position: absolute; left: 24px; top: 52px; font-family: @SERIF@; font-style: italic; font-size: 24px; letter-spacing: -0.01em">Healthy Fry</div>
<div style="position: absolute; left: 33px; top: 108px; width: 324px; height: 324px">
@RING@
<div class="plate" style="position: absolute; left: 42px; top: 42px; width: 240px; height: 240px; animation-delay: .45s"><div class="sway" style="position: relative; width: 240px; height: 240px">
@IMGS@
</div></div>
<svg width="324" height="324" viewBox="0 0 324 324" aria-hidden="true" class="in" style="position: absolute; left: 0; top: 0; animation-delay: 1.25s"><path d="M78 30V112" stroke="#F4EFE4" stroke-opacity="0.75" stroke-width="1"/><circle cx="78" cy="114" r="4" fill="#F4EFE4"/><path d="M258 104V186" stroke="#F4EFE4" stroke-opacity="0.75" stroke-width="1"/><circle cx="258" cy="188" r="4" fill="#F4EFE4"/></svg>
<div class="pop" style="@TAG@; left: 42px; top: -2px; width: 72px; animation-delay: 1.2s">@TA@</div>
<div class="pop" style="@TAG@; left: 208px; top: 72px; width: 100px; animation-delay: 1.38s">@TB@</div>
</div>
<div class="in" style="position: absolute; left: 24px; right: 24px; top: 446px; height: 22px; font-family: @SERIF@; font-style: italic; font-size: 17px; color: @MUTED@; animation-delay: 1.2s">
@NAMES@
</div>
<h1 style="position: absolute; left: 24px; right: 24px; top: 486px; margin: 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 37px; line-height: 1.02; letter-spacing: -0.025em"><span class="up" style="display: block; animation-delay: 1.45s">Ta semaine airfryer,</span><span class="up" style="display: block; animation-delay: 1.58s">décidée en</span><span class="up" style="display: block; animation-delay: 1.71s">deux minutes.</span></h1>
<p class="up" style="position: absolute; left: 24px; right: 60px; top: 608px; margin: 0; font-size: 15px; line-height: 1.4; color: @MUTED@; animation-delay: 1.95s">Le menu, la liste de courses, la cuisson sans se rater.</p>
@CTA@
<div class="in" style="position: absolute; left: 0; right: 0; top: 742px; text-align: center; font-size: 13px; color: @MUTED@; animation-delay: 2.5s">6 questions · sans créer de compte</div>
<a class="in" href="NvAccueil.dc.html" style="position: absolute; left: 95px; width: 200px; top: 766px; height: 44px; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; animation-delay: 2.5s">J'ai déjà un compte</a>
</div>
"""
    body = (body.replace("@ROOT@", ROOT).replace("@H@", "844").replace("@RING@", "".join(ring))
            .replace("@IMGS@", "\n".join(imgs)).replace("@NAMES@", "\n".join(names))
            .replace("@TAG@", tag).replace("@TA@", "".join(ta)).replace("@TB@", "".join(tb))
            .replace("@CTA@", cta("Préparer ma semaine", "NvFoyer.dc.html", "position: absolute; left: 24px; top: 672px; width: 342px", delay=2.2)))
    css = """@keyframes nvCyc{0%{opacity:0}3%{opacity:1}30%{opacity:1}36%{opacity:0}100%{opacity:0}}
@keyframes nvSweep{from{stroke-dashoffset:%.1f}to{stroke-dashoffset:0}}
@keyframes nvSway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes nvPop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
.cyc{opacity:0;animation:nvCyc 12s linear infinite both}
.c1{opacity:1}
.c2{animation-delay:4s}
.c3{animation-delay:8s}
.sweep{animation:nvSweep 4s cubic-bezier(.4,0,.3,1) infinite}
.sway{animation:nvSway 7s ease-in-out infinite alternate}
.pop{animation:nvPop .5s cubic-bezier(.2,1.3,.4,1) both}""".replace("%.1f", "%.1f" % circ)
    page("NvBienvenue", "Bienvenue", 844, body, css=css)


# ================================================================ 2-6. Questions
Q_JS = """cur() {
return (this.state && this.state.sel) || [%(dflt)d];
}
toggle(i) {
var multi = %(multi)s;
var last = %(n)d;
var sel = this.cur().slice();
if (!multi) { sel = [i]; }
else if (i === last) { sel = [last]; }
else {
sel = sel.filter(function (x) { return x !== last; });
var at = sel.indexOf(i);
if (at >= 0) { sel.splice(at, 1); } else { sel.push(i); }
if (!sel.length) { sel = [last]; }
}
this.setState({ sel: sel });
}
renderVals() {
var v = {};
var self = this;
var chips = %(chips)s;
for (var i = 1; i <= %(n)d; i++) {
(function (k) {
var on = self.cur().indexOf(k) >= 0;
v['on' + k] = on ? 'true' : 'false';
v['op' + k] = on ? '1' : '0';
if (chips) {
v['bg' + k] = on ? '#F4EFE4' : 'rgba(244,239,228,0.07)';
v['fg' + k] = on ? '#14281B' : '#F4EFE4';
v['bd' + k] = on ? '#F4EFE4' : 'rgba(244,239,228,0.2)';
} else {
v['bg' + k] = on ? 'rgba(244,239,228,0.14)' : 'rgba(244,239,228,0.06)';
v['bd' + k] = on ? '#F4EFE4' : 'rgba(244,239,228,0.16)';
v['dot' + k] = on ? '#F4A259' : 'transparent';
v['dbd' + k] = on ? '#F4A259' : 'rgba(244,239,228,0.4)';
}
v['pick' + k] = function () { self.toggle(k); };
})(i);
}
return v;
}"""
CHECK_INK = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style="opacity: {{op%d}}"><path d="M3 7.5l2.6 2.6L11 4.4" stroke="#14281B" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'


NQ = 6


def ruler(idx):
    """Règle graduée : le cadran de l'app, déplié en ligne. Le doré avance d'une question à l'autre."""
    x0, span, y = 4.0, 218.0, 28
    xs = lambda i: x0 + span * i / NQ
    t = []
    for i in range(NQ * 5 + 1):
        x = x0 + span * i / (NQ * 5)
        major = i % 5 == 0
        done = i <= idx * 5
        t.append('<path d="M%.1f %dV21" stroke="%s" stroke-opacity="%s" stroke-width="%s" stroke-linecap="round"/>'
                 % (x, 11 if major else 16, GOLD if (done and major) else "#F4EFE4", "1" if (done and major) else ("0.6" if major else "0.26"), "1.8" if major else "1.2"))
    p0, p1 = 100.0 * (idx - 1) / NQ, 100.0 * idx / NQ
    svg = ('<svg role="img" aria-label="Question %d sur %d" width="226" height="44" viewBox="0 0 226 44" style="flex: none; overflow: visible">%s'
           '<path d="M%.1f %dH%.1f" stroke="#F4EFE4" stroke-opacity="0.16" stroke-width="3" stroke-linecap="round"/>'
           '<path class="prog" d="M%.1f %dH%.1f" pathLength="100" stroke="%s" stroke-width="3" stroke-linecap="round" fill="none" style="stroke-dasharray: %.2f 100"/>'
           '<g class="pknob" style="transform: translateX(%.1fpx)"><circle cx="0" cy="%d" r="10" fill="%s" fill-opacity="0.24"/><circle cx="0" cy="%d" r="5.5" fill="%s"/></g></svg>'
           % (idx, NQ, "".join(t), x0, y, x0 + span, x0, y, x0 + span, GOLD, p1, xs(idx), y, GOLD, y, GOLD))
    css = ("@keyframes nvProg{from{stroke-dasharray:%.2f 100}to{stroke-dasharray:%.2f 100}}\n"
           "@keyframes nvKnob{from{transform:translateX(%.1fpx)}to{transform:translateX(%.1fpx)}}\n"
           ".prog{animation:nvProg .9s cubic-bezier(.3,.7,.2,1) .25s both}\n"
           ".pknob{animation:nvKnob .9s cubic-bezier(.3,.7,.2,1) .25s both}" % (p0, p1, xs(idx - 1), xs(idx)))
    return svg, css


def question(name, idx, title, sub, opts, prev, nxt, dflt, multi=False, chips=False, grid=False):
    bars, css = ruler(idx)
    rows = []
    for i, o in enumerate(opts, 1):
        label, small = o if isinstance(o, tuple) else (o, None)
        delay = 0.25 + 0.07 * i
        if chips:
            rows.append('<button type="button" class="up" aria-pressed="{{on%d}}" onClick="{{pick%d}}" style="animation-delay: %.2fs; height: 52px; padding: 0 22px; border-radius: 26px; border: 1.5px solid {{bd%d}}; background: {{bg%d}}; color: {{fg%d}}; font-family: @SANS@; font-size: 16px; font-weight: 500; cursor: pointer">%s</button>' % (i, i, delay, i, i, i, label))
        else:
            sm = '<span style="font-size: 13px; color: @MUTED@">%s</span>' % small if small else ""
            geo = ("min-height: 66px; padding: 0 12px 0 16px; border-radius: 22px", "16px; font-weight: 600") if grid else ("min-height: %dpx; padding: 0 18px 0 22px; border-radius: 24px" % (66 if small else 62), "17px; font-weight: 500")
            rows.append('<button type="button" class="up" aria-pressed="{{on%d}}" onClick="{{pick%d}}" style="animation-delay: %.2fs; display: flex; align-items: center; justify-content: space-between; gap: 6px; %s; border: 1.5px solid {{bd%d}}; background: {{bg%d}}; color: #F4EFE4; font-family: @SANS@; text-align: left; cursor: pointer"><span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: %s">%s</span>%s</span><span style="flex: none; width: 26px; height: 26px; border-radius: 13px; box-sizing: border-box; border: 1.5px solid {{dbd%d}}; background: {{dot%d}}; display: flex; align-items: center; justify-content: center">%s</span></button>'
                        % (i, i, delay, geo[0], i, i, geo[1], label, sm, i, i, CHECK_INK % i))
    wrap = "display: flex; flex-wrap: wrap; gap: 10px" if chips else ("display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px" if grid else "display: flex; flex-direction: column; gap: 10px")
    body = """
<div style="@ROOT@; background: radial-gradient(80%% 34%% at 86%% 4%%, #24482F 0%%, #14281B 100%%); padding: 46px 24px 34px; display: flex; flex-direction: column">
<div style="display: flex; align-items: center; justify-content: space-between">
<a href="%s" aria-label="Retour" style="display: flex; align-items: center; width: 44px; height: 44px; margin-left: -4px">%s</a>
%s
<div style="width: 40px; text-align: right; font-size: 13px; font-weight: 500; color: @MUTED@; font-variant-numeric: tabular-nums"><span style="color: #F4EFE4">%d</span>/%d</div>
</div>
<h1 class="up" style="margin: 26px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 39px; line-height: 1.02; letter-spacing: -0.025em">%s</h1>
<p class="up" style="margin: 12px 0 0; font-size: 15px; line-height: 1.4; color: @MUTED@; animation-delay: .1s">%s</p>
<div style="margin-top: 28px; %s">
%s
</div>
<div style="margin-top: auto">%s</div>
</div>
""" % (prev, BACK, bars, idx, NQ, title, sub, wrap, "\n".join(rows), cta("Continuer", nxt, chev=False))
    body = body.replace("@ROOT@", ROOT).replace("@H@", "844")
    js = Q_JS % {"dflt": dflt, "multi": "true" if multi else "false", "n": len(opts), "chips": "true" if chips else "false"}
    page(name, title.replace("<br>", " "), 844, body, js, css=css)


# ================================================================ 7. Préparation
def preparation():
    cx, cy, r = 171, 170, 128
    segs = []
    slot = 180 / 7.0
    for i in range(7):
        a0 = 180 + slot * i + 8.2
        a1 = 180 + slot * (i + 1) - 8.2
        x0, y0 = pt(cx, cy, r, a0)
        x1, y1 = pt(cx, cy, r, a1)
        d = "M%.1f %.1fA%d %d 0 0 1 %.1f %.1f" % (x0, y0, r, r, x1, y1)
        segs.append('<path d="%s" stroke="#F4EFE4" stroke-opacity="0.14" stroke-width="26" fill="none" stroke-linecap="round"/>' % d)
        segs.append('<path class="seg" d="%s" stroke="%s" stroke-width="26" fill="none" stroke-linecap="round" style="animation-delay: %.2fs"/>' % (d, GOLD, 0.5 + 0.42 * i))
    lines = ["7 dîners pour 2 personnes", "Cuissons réglées pour ton Ninja", "Des plats rapides pour tes soirs", "Ta liste de courses, regroupée"]
    li = "\n".join('<div class="up" style="animation-delay: %.2fs; display: flex; align-items: center; gap: 12px; font-size: 16px; font-weight: 500"><span style="flex: none; width: 24px; height: 24px; border-radius: 12px; background: @GOLD@; display: flex; align-items: center; justify-content: center"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.5l2.6 2.6L11 4.4" stroke="#14281B" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>%s</div>' % (0.9 + 0.75 * i, t) for i, t in enumerate(lines))
    body = """
<div style="@ROOT@; background: radial-gradient(70%% 34%% at 50%% 30%%, #2B5539 0%%, #14281B 100%%); padding: 96px 24px 34px; display: flex; flex-direction: column">
<div style="position: relative; width: 342px; height: 196px">
<svg width="342" height="196" viewBox="0 0 342 196" aria-hidden="true" style="position: absolute; left: 0; top: 0">%s</svg>
<div style="position: absolute; left: 0; right: 0; top: 78px; text-align: center"><div style="font-family: @SERIF@; font-size: 76px; line-height: 0.9; letter-spacing: -0.03em">7</div><div style="margin-top: 4px; font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: @MUTED@">dîners</div></div>
</div>
<h1 class="up" style="margin: 34px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 39px; line-height: 1.02; letter-spacing: -0.025em; text-align: center">Ta semaine<br>se prépare.</h1>
<div style="margin: 34px auto 0; display: flex; flex-direction: column; gap: 16px">
%s
</div>
<div style="margin-top: auto">%s</div>
</div>
""" % ("".join(segs), li, cta("Voir ma semaine", "NvSemaine.dc.html", delay=3.9))
    css = "@keyframes nvSeg{from{opacity:0}to{opacity:1}}\n.seg{animation:nvSeg .35s ease both}"
    page("NvPreparation", "On prépare ta semaine", 844, body.replace("@ROOT@", ROOT).replace("@H@", "844"), css=css)


# ================================================================ 8. Semaine
SWAP = '<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true"><path d="M4.5 9a6.5 6.5 0 0 1 11.3-3.4L17.5 7.5M17.5 3.5v4h-4M17.5 13a6.5 6.5 0 0 1-11.3 3.4L4.5 14.5M4.5 18.5v-4h4" stroke="#F4EFE4" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
SEMAINE_JS = """renderVals() {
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
}"""


def semaine(h):
    rayons = [("Boucherie et poisson", "Pavés de saumon, filets de poulet, filet mignon de porc, crevettes"),
              ("Fruits et légumes", "Citrons, potimarron, ail et oignon, persil, thym, romarin"),
              ("Crèmerie et épicerie", "Ricotta, fromage râpé, tortillas, lasagnes fraîches, miel, moutarde, paprika")]
    cards = "\n".join('<div style="@GLASS@; border-radius: 24px; padding: 16px 18px"><div style="display: flex; align-items: baseline; justify-content: space-between"><span style="font-size: 16px; font-weight: 600">%s</span></div><div style="margin-top: 5px; font-size: 14px; line-height: 1.4; color: @MUTED@">%s</div></div>' % x for x in rayons)
    body = """
<div style="@ROOT@; background: radial-gradient(90%% 16%% at 80%% 12%%, #2B5539 0%%, #14281B 100%%); padding: 62px 24px 30px; display: flex; flex-direction: column">
<div style="font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: @MUTED@">Ta semaine</div>
<h1 class="up" style="margin: 8px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 42px; line-height: 1; letter-spacing: -0.03em">Sept dîners,<br>tout est réglé.</h1>
<p class="up" style="margin: 12px 0 0; font-size: 15px; line-height: 1.4; color: @MUTED@; animation-delay: .1s">Pour 2 personnes, temps calés sur ton panier moyen.</p>
<div style="position: relative; margin-top: 26px; height: 252px; border-radius: 34px; @GLASS@; overflow: hidden">
<div style="position: absolute; left: 20px; top: 18px; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: @GOLD@">Lundi · ce soir</div>
<img class="plate" src="{{first.img}}" alt="" style="position: absolute; right: -88px; top: 21px; width: 210px; height: 210px; border-radius: 50%%; box-shadow: 0 24px 34px rgba(0,0,0,0.45); animation-delay: .2s">
<div style="position: absolute; left: 20px; bottom: 18px; width: 178px">
<a href="NvRecette.dc.html" style="display: block; font-family: @SERIF@; font-size: 25px; line-height: 1.06; letter-spacing: -0.015em; text-decoration: none">{{first.title}}</a>
<div style="margin-top: 6px; font-size: 14px; color: @MUTED@">{{first.meta}}</div>
<button type="button" aria-label="{{first.swapLabel}}" onClick="{{first.swap}}" style="margin-top: 12px; display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px 0 12px; border-radius: 22px; background: rgba(244,239,228,0.1); border: 1px solid rgba(244,239,228,0.22); color: #F4EFE4; font-family: @SANS@; font-size: 14px; font-weight: 500; cursor: pointer">%s Changer</button>
</div>
</div>
<div style="margin-top: 8px; display: flex; flex-direction: column">
<sc-for list="{{rest}}" as="d" hint-placeholder-count="6">
<div style="display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid rgba(244,239,228,0.1)">
<img src="{{d.img}}" alt="" style="flex: none; width: 66px; height: 66px; border-radius: 50%%; box-shadow: 0 8px 14px rgba(0,0,0,0.35)">
<div style="flex: 1; min-width: 0"><div style="font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: @MUTED@">{{d.day}}</div><a href="NvRecette.dc.html" style="display: block; margin-top: 2px; font-family: @SERIF@; font-size: 19px; line-height: 1.12; text-decoration: none">{{d.title}}</a><div style="margin-top: 3px; font-size: 13px; color: @MUTED@">{{d.meta}}</div></div>
<button type="button" aria-label="{{d.swapLabel}}" onClick="{{d.swap}}" style="flex: none; width: 44px; height: 44px; border-radius: 22px; background: rgba(244,239,228,0.07); border: 1px solid rgba(244,239,228,0.16); display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0">%s</button>
</div>
</sc-for>
</div>
<div style="margin-top: 40px; font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: @MUTED@">Courses</div>
<h2 style="margin: 8px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 34px; line-height: 1; letter-spacing: -0.025em">Une seule liste.</h2>
<p style="margin: 10px 0 0; font-size: 15px; line-height: 1.4; color: @MUTED@">Les sept dîners regroupés, rangés par rayon.</p>
<div style="margin-top: 18px; display: flex; flex-direction: column; gap: 10px">
%s
</div>
<div style="margin-top: 30px">%s</div>
<div style="margin-top: 12px; text-align: center; font-size: 13px; color: @MUTED@">Cette première semaine est offerte.</div>
</div>
""" % (SWAP, SWAP, cards, cta("Garder ma semaine", "NvOffre.dc.html"))
    page("NvSemaine", "Sa semaine", h, body.replace("@ROOT@", ROOT).replace("@H@", str(h)), tok(SEMAINE_JS))


# ================================================================ 9. Offre
def offre():
    cx, cy, r = 171, 150, 120
    p = ['<svg width="342" height="204" viewBox="0 0 342 204" role="img" aria-label="Aujourd\'hui : 0 euro. Dans 2 jours : un rappel. Dans 3 jours : début de l\'abonnement." style="display: block">']
    p.append(ticks(cx, cy, 180, 360, 36, 97, 104, 92, 12, lo="0.26", hi="0.7"))
    p.append('<path d="M%d %dA%d %d 0 0 1 %d %d" stroke="#F4EFE4" stroke-opacity="0.2" stroke-width="4" fill="none" stroke-linecap="round"/>' % (cx - r, cy, r, r, cx + r, cy))
    p.append('<path class="draw" pathLength="100" d="M%d %dA%d %d 0 0 1 %d %d" stroke="%s" stroke-width="4" fill="none" stroke-linecap="round" style="animation-delay: .3s"/>' % (cx - r, cy, r, r, cx + r, cy, GOLD))
    p.append('<circle cx="%d" cy="%d" r="7" fill="%s"/>' % (cx - r, cy, GOLD))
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
    check = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style="flex: none"><path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="%s" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' % GOLD
    ben = "\n".join('<div style="display: flex; align-items: center; gap: 12px; font-size: 15px; font-weight: 500">%s%s</div>' % (check, b) for b in ["Un menu neuf chaque semaine", "Ta liste de courses, déjà regroupée", "Tes recettes TikTok et Insta, depuis un lien"])
    body = """
<div style="@ROOT@; background: radial-gradient(70%% 30%% at 50%% 30%%, #254A33 0%%, #14281B 100%%); padding: 44px 24px 14px; display: flex; flex-direction: column">
<div style="display: flex; align-items: center; justify-content: space-between">
<a href="NvAccueil.dc.html" aria-label="Fermer et continuer en gratuit" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-left: -10px"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="#A9BDA5" stroke-width="2" fill="none" stroke-linecap="round"/></svg></a>
<a href="#restaurer" style="display: flex; align-items: center; height: 44px; font-size: 14px; font-weight: 500; color: @MUTED@; text-decoration: none">Restaurer</a>
</div>
<h1 class="up" style="margin: 4px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 39px; line-height: 1; letter-spacing: -0.025em">Ta semaine, prête<br>chaque dimanche.</h1>
<div style="margin-top: 22px">%s</div>
<div style="margin-top: 20px; display: flex; flex-direction: column; gap: 10px">
%s
</div>
<div style="margin-top: 22px; display: flex; flex-direction: column; gap: 8px">
<button type="button" aria-pressed="{{onYear}}" onClick="{{pickYear}}" style="display: flex; align-items: center; justify-content: space-between; height: 60px; padding: 0 18px; border-radius: 22px; border: 1.5px solid {{y.bd}}; background: {{y.bg}}; color: {{y.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="display: flex; flex-direction: column; gap: 2px"><span style="display: flex; align-items: center; gap: 8px"><span style="font-size: 15px; font-weight: 600">Annuel</span><span style="padding: 2px 8px; border-radius: 9px; background: @GOLD@; color: #14281B; font-size: 11px; font-weight: 700">−68 %%</span></span><span style="font-size: 12px; color: {{y.sub}}">soit 2,50 € par mois</span></span>
<span style="font-family: @SERIF@; font-size: 26px; letter-spacing: -0.01em">29,99 €<span style="font-family: @SANS@; font-size: 12px; color: {{y.sub}}"> / an</span></span>
</button>
<button type="button" aria-pressed="{{onMonth}}" onClick="{{pickMonth}}" style="display: flex; align-items: center; justify-content: space-between; height: 60px; padding: 0 18px; border-radius: 22px; border: 1.5px solid {{m.bd}}; background: {{m.bg}}; color: {{m.fg}}; font-family: @SANS@; text-align: left; cursor: pointer">
<span style="font-size: 15px; font-weight: 600">Mensuel</span>
<span style="font-family: @SERIF@; font-size: 26px; letter-spacing: -0.01em">7,99 €<span style="font-family: @SANS@; font-size: 12px; color: {{m.sub}}"> / mois</span></span>
</button>
</div>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px; align-items: center">
%s
<div style="font-size: 12px; line-height: 1.4; text-align: center; color: @MUTED@">{{legal}}</div>
<div style="display: flex; gap: 22px">
<a href="#conditions" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: @MUTED@">Conditions</a>
<a href="#confidentialite" style="display: flex; align-items: center; height: 32px; font-size: 12px; color: @MUTED@">Confidentialité</a>
</div>
</div>
</div>
""" % ("".join(p), ben, cta("Commencer l'essai gratuit", "NvAccueil.dc.html", "width: 100%", chev=False))
    js = """renderVals() {
var self = this;
var year = ((this.state && this.state.plan) || 'year') === 'year';
var on = { bg: '#F4EFE4', fg: '#14281B', bd: '#F4EFE4', sub: '#3D5244' };
var off = { bg: 'transparent', fg: '#F4EFE4', bd: 'rgba(244,239,228,0.28)', sub: '#A9BDA5' };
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
}"""
    page("NvOffre", "L'offre", 844, body.replace("@ROOT@", ROOT).replace("@H@", "844"), js)


# ================================================================ 10. Accueil
def ic(path, c, w=22):
    return '<svg width="%d" height="%d" viewBox="0 0 22 22" aria-hidden="true" style="flex: none">%s</svg>' % (w, w, path.replace("@C@", c))


CAL = '<rect x="3" y="4.5" width="16" height="14" rx="3.5" stroke="@C@" stroke-width="1.8" fill="none"/><path d="M3 9h16M7.5 2.5v4M14.5 2.5v4" stroke="@C@" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
BOOK = '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H18v13H6.5A2.5 2.5 0 0 0 4 17.5v-13zM4 17.5A2.5 2.5 0 0 0 6.5 20H18v-5" stroke="@C@" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
BAG = '<path d="M5 8h12l-1 10.5H6L5 8z" stroke="@C@" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M8 8V6.5a3 3 0 0 1 6 0V8" stroke="@C@" stroke-width="1.8" fill="none" stroke-linecap="round"/>'


def accueil():
    cx, cy = 292, 386
    a0, a1, am, r = 128, 256, 214, 162
    p = ['<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position: absolute; left: 0; top: 0; pointer-events: none">']
    p.append(ticks(cx, cy, a0, a1, 48, 184, 194, 177, 6))
    sx, sy = pt(cx, cy, r, a0)
    ex, ey = pt(cx, cy, r, a1)
    mx, my = pt(cx, cy, r, am)
    p.append('<path d="M%.1f %.1fA%d %d 0 0 1 %.1f %.1f" stroke="#F4EFE4" stroke-opacity="0.18" stroke-width="4" fill="none" stroke-linecap="round"/>' % (sx, sy, r, r, ex, ey))
    p.append('<path class="draw" pathLength="100" d="M%.1f %.1fA%d %d 0 0 1 %.1f %.1f" stroke="%s" stroke-width="4" fill="none" stroke-linecap="round" style="animation-delay: .5s"/>' % (sx, sy, r, r, mx, my, GOLD))
    p.append('<circle class="in" cx="%.1f" cy="%.1f" r="7" fill="#14281B" stroke="%s" stroke-width="3.5" style="animation-delay: 1.6s"/>' % (mx, my, GOLD))
    lx, ly = pt(cx, cy, 222, am)
    p.append('<text class="in" x="%.0f" y="%.0f" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-size="22" fill="#F4EFE4" style="animation-delay: 1.6s">180°</text>' % (lx - 6, ly + 6))
    p.append("</svg>")
    week = "".join('<span style="width: 16px; height: 5px; border-radius: 3px; background: %s"></span>' % (GOLD if i == 0 else "rgba(244,239,228,0.2)") for i in range(7))
    body = """
<div style="@ROOT@; background: radial-gradient(70%% 38%% at 76%% 46%%, #2B5539 0%%, #14281B 100%%)">
<div style="position: absolute; left: 24px; right: 24px; top: 52px; display: flex; align-items: center; justify-content: space-between"><span style="font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: @MUTED@">Lundi</span><span role="img" aria-label="Dîner 1 sur 7" style="display: flex; gap: 4px">%s</span></div>
<h1 class="up" style="position: absolute; left: 22px; top: 88px; margin: 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 92px; line-height: 0.9; letter-spacing: -0.035em">Ce soir</h1>
<img class="plate" src="@IMG:saumon@" alt="Pavé de saumon, citron et herbes" style="position: absolute; left: 150px; top: 244px; width: 284px; height: 284px; border-radius: 50%%; box-shadow: 0 32px 44px rgba(0,0,0,0.5); animation-delay: .15s">
%s
<div class="up" style="position: absolute; left: 24px; right: 24px; top: 582px; font-family: @SERIF@; font-size: 29px; line-height: 1.06; letter-spacing: -0.015em; animation-delay: .5s">Pavé de saumon,<br>citron et herbes</div>
<div class="up" style="position: absolute; left: 24px; top: 652px; font-size: 15px; color: @MUTED@; animation-delay: .6s">180 °C · 10 min</div>
%s
<nav aria-label="Navigation" style="position: absolute; left: 24px; right: 24px; bottom: 16px; height: 64px; border-radius: 32px; background: rgba(244,239,228,0.08); border: 1px solid rgba(244,239,228,0.16); box-sizing: border-box; padding: 6px; display: flex; align-items: center; gap: 4px; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px)">
<a href="NvAccueil.dc.html" aria-current="page" style="flex: 1; height: 50px; border-radius: 25px; background: #F4EFE4; color: #14281B; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 15px; font-weight: 600; text-decoration: none">%sMa semaine</a>
<a href="#recettes" aria-label="Recettes" style="width: 72px; height: 50px; display: flex; align-items: center; justify-content: center">%s</a>
<a href="NvSemaine.dc.html" aria-label="Courses" style="width: 72px; height: 50px; display: flex; align-items: center; justify-content: center">%s</a>
</nav>
</div>
""" % (week, "".join(p), cta("Cuisiner", "NvRecette.dc.html", "position: absolute; left: 24px; top: 686px; width: 342px", delay=0.7),
       ic(CAL, "#14281B"), ic(BOOK, "#F4EFE4", 24), ic(BAG, "#F4EFE4", 24))
    page("NvAccueil", "Accueil", 844, body.replace("@ROOT@", ROOT).replace("@H@", "844"))


# ================================================================ 11. Recette
def recette(h):
    tile = '<div style="@GLASS@; border-radius: 22px; padding: 14px 8px 12px; text-align: center"><div style="display: flex; justify-content: center">%s</div><div style="margin-top: 8px; font-family: @SERIF@; font-size: 24px; line-height: 1.05; letter-spacing: -0.02em">%s</div><div style="margin-top: 2px; font-size: 12px; color: @MUTED@">%s</div></div>'
    i_people = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="6.5" r="3.2" stroke="%s" stroke-width="1.8" fill="none"/><path d="M3.5 17a6.5 6.5 0 0 1 13 0" stroke="%s" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>' % (GOLD, GOLD)
    i_heat = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c.6 3.2 4.5 4.6 4.5 8.8a4.5 4.5 0 0 1-9 0c0-1.7.8-2.8 1.8-3.8.3 1.4 1 2 1.7 2.2C8.600 7.200 9 4.700 10 2.500z" stroke="%s" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>' % GOLD
    i_time = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10.5" r="6.8" stroke="%s" stroke-width="1.8" fill="none"/><path d="M10 6.5v4l2.6 1.6M8 1.8h4" stroke="%s" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>' % (GOLD, GOLD)
    ingr = [("Pavés de saumon", "2"), ("Huile d'olive", "2 c. à c."), ("Citron", "1"), ("Aneth ou persil", ""), ("Sel, poivre", "")]
    il = "\n".join('<div style="display: flex; align-items: center; justify-content: space-between; min-height: 46px; border-bottom: 1px solid rgba(244,239,228,0.1); font-size: 16px"><span>%s</span><span style="color: @MUTED@">%s</span></div>' % x for x in ingr)
    steps = ["Badigeonne le saumon d'huile et de citron.", "Saupoudre d'herbes, de sel et de poivre.", "Dans l'airfryer à 180 °C, pendant 10 min."]
    sl = "\n".join('<div style="display: flex; gap: 16px; align-items: baseline"><span style="flex: none; width: 22px; font-family: @SERIF@; font-style: italic; font-size: 26px; color: @GOLD@">%d</span><span style="font-size: 17px; line-height: 1.4">%s</span></div>' % (i + 1, s) for i, s in enumerate(steps))
    tag = "position: absolute; height: 34px; padding: 0 14px; border-radius: 17px; background: rgba(20,40,27,0.62); border: 1px solid rgba(244,239,228,0.3); box-sizing: border-box; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); font-size: 13px; font-weight: 600; display: flex; align-items: center"
    seg = "flex: 1; height: 40px; border-radius: 20px; border: 0; font-family: @SANS@; font-size: 15px; font-weight: 600; cursor: pointer"
    body = """
<div style="@ROOT@; background: radial-gradient(80%% 22%% at 50%% 17%%, #2B5539 0%%, #14281B 100%%); padding: 46px 24px 30px; display: flex; flex-direction: column">
<a href="NvAccueil.dc.html" aria-label="Retour" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 22px; @GLASS@">%s</a>
<div style="position: relative; margin: 6px auto 0; width: 342px; height: 300px">
<img class="plate" src="@IMG:saumon@" alt="Pavé de saumon, citron et herbes" style="position: absolute; left: 31px; top: 10px; width: 280px; height: 280px; border-radius: 50%%; box-shadow: 0 30px 44px rgba(0,0,0,0.5)">
<svg class="in" width="342" height="300" viewBox="0 0 342 300" aria-hidden="true" style="position: absolute; left: 0; top: 0; animation-delay: .9s"><path d="M70 44V118" stroke="#F4EFE4" stroke-opacity="0.75" stroke-width="1"/><circle cx="70" cy="120" r="4" fill="#F4EFE4"/><path d="M278 100V176" stroke="#F4EFE4" stroke-opacity="0.75" stroke-width="1"/><circle cx="278" cy="178" r="4" fill="#F4EFE4"/></svg>
<div class="in" style="%s; left: 34px; top: 10px; animation-delay: .9s">180 °C</div>
<div class="in" style="%s; left: 240px; top: 66px; animation-delay: 1.05s">{{timeLabel}}</div>
</div>
<h1 class="up" style="margin: 14px 0 0; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 38px; line-height: 1.02; letter-spacing: -0.025em; animation-delay: .2s">Pavé de saumon,<br>citron et herbes</h1>
<div style="margin-top: 22px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
%s
%s
%s
</div>
<div role="group" aria-label="État du produit" style="margin-top: 14px; display: flex; gap: 4px; padding: 4px; border-radius: 24px; @GLASS@">
<button type="button" aria-pressed="{{onFresh}}" onClick="{{pickFresh}}" style="%s; background: {{bgFresh}}; color: {{fgFresh}}">Frais</button>
<button type="button" aria-pressed="{{onFrozen}}" onClick="{{pickFrozen}}" style="%s; background: {{bgFrozen}}; color: {{fgFrozen}}">Surgelé</button>
</div>
<h2 style="margin: 36px 0 6px; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 28px; letter-spacing: -0.02em">Ingrédients</h2>
%s
<h2 style="margin: 36px 0 14px; font-family: @SERIF@; font-style: italic; font-weight: 400; font-size: 28px; letter-spacing: -0.02em">Préparation</h2>
<div style="display: flex; flex-direction: column; gap: 16px">
%s
</div>
<div style="margin-top: 36px">%s</div>
</div>
""" % (BACK, tag, tag, tile % (i_people, "2", "portions"), tile % (i_heat, "180 °C", "chaleur"), tile % (i_time, "{{timeLabel}}", "cuisson"),
       seg, seg, il, sl, cta("Lancer la cuisson", "NvCuisson.dc.html"))
    js = """renderVals() {
var self = this;
var frozen = !!(this.state && this.state.frozen);
return {
timeLabel: frozen ? 'à tester' : '10 min',
onFresh: frozen ? 'false' : 'true',
onFrozen: frozen ? 'true' : 'false',
bgFresh: frozen ? 'transparent' : '#F4EFE4',
fgFresh: frozen ? '#F4EFE4' : '#14281B',
bgFrozen: frozen ? '#F4EFE4' : 'transparent',
fgFrozen: frozen ? '#14281B' : '#F4EFE4',
pickFresh: function () { self.setState({ frozen: false }); },
pickFrozen: function () { self.setState({ frozen: true }); }
};
}"""
    page("NvRecette", "Recette", h, body.replace("@ROOT@", ROOT).replace("@H@", str(h)), js)


# ================================================================ 12. Cuisson
R_ARC = 128
CIRC = 2 * math.pi * R_ARC


def cuisson():
    p = ['<svg width="330" height="330" viewBox="0 0 330 330" aria-hidden="true" class="in" style="position: absolute; left: 30px; top: 150px">']
    p.append(ticks(165, 165, -90, 270 - 6, 59, 151, 160, 145, 5, lo="0.26", hi="0.7"))
    p.append('<circle cx="165" cy="165" r="%d" stroke="#F4EFE4" stroke-opacity="0.16" stroke-width="7" fill="none"/>' % R_ARC)
    p.append('<circle cx="165" cy="165" r="%d" stroke="%s" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="{{dash}}" transform="rotate(-90 165 165)"/>' % (R_ARC, GOLD))
    p.append("</svg>")
    side = "width: 64px; height: 64px; border-radius: 32px; border: 1.5px solid rgba(244,239,228,0.3); background: rgba(244,239,228,0.06); color: #F4EFE4; font-family: @SANS@; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0"
    body = """
<div style="@ROOT@; background: radial-gradient(62%% 34%% at 50%% 37%%, #254A33 0%%, #14281B 100%%)">
<a href="NvRecette.dc.html" aria-label="Retour" style="position: absolute; left: 24px; top: 46px; width: 44px; height: 44px; border-radius: 22px; @GLASS@; display: flex; align-items: center; justify-content: center">%s</a>
<div style="position: absolute; left: 76px; right: 76px; top: 46px; height: 44px; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 500; color: @MUTED@">Pavé de saumon</div>
%s
<div style="position: absolute; left: 30px; top: 150px; width: 330px; height: 330px; display: flex; flex-direction: column; align-items: center; justify-content: center">
<div style="font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: @MUTED@">Reste</div>
<div style="font-family: @SERIF@; font-size: 82px; line-height: 1.02; letter-spacing: -0.03em; font-variant-numeric: tabular-nums lining-nums">{{time}}</div>
<div style="font-size: 15px; color: @MUTED@">à 180 °C</div>
</div>
<div style="position: absolute; left: 24px; right: 24px; top: 512px; text-align: center; font-family: @SERIF@; font-style: italic; font-size: 28px; line-height: 1.1; letter-spacing: -0.015em">{{status}}</div>
<div style="position: absolute; left: 0; right: 0; top: 584px; display: flex; align-items: center; justify-content: center; gap: 30px">
<button type="button" aria-label="Retirer une minute" onClick="{{minus}}" style="%s"><span style="font-size: 18px; font-weight: 600; line-height: 1.1">−1</span><span style="font-size: 11px; color: @MUTED@">min</span></button>
<button type="button" aria-label="{{toggleLabel}}" onClick="{{toggle}}" style="width: 88px; height: 88px; border-radius: 44px; border: 0; background: @GOLD@; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; box-shadow: 0 14px 30px rgba(0,0,0,0.3)">
<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" style="display: {{playDisp}}"><path d="M10 6.5v17l14-8.5-14-8.5z" fill="#14281B"/></svg>
<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" style="display: {{pauseDisp}}"><rect x="7.5" y="6" width="5.5" height="18" rx="1.5" fill="#14281B"/><rect x="17" y="6" width="5.5" height="18" rx="1.5" fill="#14281B"/></svg>
</button>
<button type="button" aria-label="Ajouter une minute" onClick="{{plus}}" style="%s"><span style="font-size: 18px; font-weight: 600; line-height: 1.1">+1</span><span style="font-size: 11px; color: @MUTED@">min</span></button>
</div>
<div style="position: absolute; left: 24px; right: 24px; top: 730px; text-align: center; font-size: 13px; line-height: 1.4; color: @MUTED@">L'écran reste allumé pendant la cuisson.</div>
</div>
""" % (BACK, "".join(p), side, side)
    js = """renderVals() {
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
}""".replace("%CIRC%", "%.1f" % CIRC)
    page("NvCuisson", "Cuisson", 844, body.replace("@ROOT@", ROOT).replace("@H@", "844"), js)


# ================================================================ build
H_TALL = json.load(open(os.path.join(HERE, "tall5.json"))) if os.path.exists(os.path.join(HERE, "tall5.json")) else {}
bienvenue()
question("NvFoyer", 1, "Tu cuisines<br>pour combien ?", "Pour ajuster les quantités et ta liste de courses.",
         ["Juste moi", "2 personnes", "3 à 4 personnes", "5 et plus"], "NvBienvenue.dc.html", "NvMarque.dc.html", 2)
# Liste de marques provisoire (à valider par Robin). Le nom en texte, jamais le logo.
question("NvMarque", 2, "C'est quoi,<br>ton airfryer ?", "On règle les cuissons sur ta machine.",
         ["Ninja", "Philips", "Moulinex", "Cosori", "Xiaomi", ("Silvercrest", "Lidl"), "Une autre", "Aucune idée"],
         "NvFoyer.dc.html", "NvAirfryer.dc.html", 1, grid=True)
question("NvAirfryer", 3, "Et la taille<br>du panier ?", "Un grand panier ne cuit pas comme un petit. On cale les temps sur le tien.",
         [("Petit panier", "Moins de 4 litres"), ("Panier moyen", "De 4 à 6 litres"), ("Grand panier", "Plus de 6 litres"), ("Double tiroir", "Deux paniers côte à côte"), ("Je ne sais pas", "On part sur un réglage moyen")],
         "NvMarque.dc.html", "NvObjectif.dc.html", 2)
question("NvObjectif", 4, "Qu'est-ce qui t'aiderait le plus ?", "On choisit tes plats en fonction.",
         ["Manger plus sain", "Gagner du temps le soir", "Dépenser moins en courses", "Varier, sortir des frites"], "NvAirfryer.dc.html", "NvGouts.dc.html", 2)
question("NvGouts", 5, "Des choses que tu ne manges pas ?", "Plusieurs choix possibles. On les écarte de ta semaine.",
         ["Viande", "Porc", "Poisson", "Fruits de mer", "Lactose", "Gluten", "Fruits à coque", "Je mange de tout"], "NvObjectif.dc.html", "NvSource.dc.html", 8, multi=True, chips=True)
question("NvSource", 6, "Comment tu nous as connus ?", "Ça nous aide à savoir où te retrouver.",
         ["TikTok", "Instagram", "Un proche m'en a parlé", "En cherchant sur l'App Store", "Autre"], "NvGouts.dc.html", "NvPreparation.dc.html", 1)
preparation()
semaine(H_TALL.get("NvSemaine", 1700))
offre()
accueil()
recette(H_TALL.get("NvRecette", 1500))
cuisson()
json.dump(HEIGHTS, open(os.path.join(HERE, "heights5.json"), "w"))
print("ok", HEIGHTS)
