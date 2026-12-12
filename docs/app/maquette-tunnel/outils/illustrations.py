import random, math
G="#3E7A4C"
def defs():
    return '''<defs>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="sf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
<linearGradient id="gSal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2A583"/><stop offset="1" stop-color="#DB7652"/></linearGradient>
<linearGradient id="gShell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1CF7E"/><stop offset="1" stop-color="#D8A23F"/></linearGradient>
<linearGradient id="gChk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EECB8C"/><stop offset="1" stop-color="#CF9547"/></linearGradient>
<linearGradient id="gLas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3CE78"/><stop offset="1" stop-color="#DE9F40"/></linearGradient>
<radialGradient id="gPork" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#EBC2AC"/><stop offset="1" stop-color="#D59A80"/></radialGradient>
<linearGradient id="gDrum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9923F"/><stop offset="1" stop-color="#A65E1D"/></linearGradient>
<radialGradient id="gPlate" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#F6F1E6"/></radialGradient>
</defs>'''
def plate(dark):
    op = ".42" if dark else ".22"
    return f'''<ellipse cx="400" cy="424" rx="286" ry="282" fill="#16261B" opacity="{op}" filter="url(#sh)"/>
<circle cx="400" cy="400" r="290" fill="url(#gPlate)"/>
<circle cx="400" cy="400" r="226" fill="none" stroke="#E9E2D2" stroke-width="5"/>'''
def specks(rnd,n,cx,cy,rx,ry,col=G,rot=0):
    o=[]
    for _ in range(n):
        a=rnd.uniform(0,6.283); r=math.sqrt(rnd.random())
        x=cx+math.cos(a)*r*rx; y=cy+math.sin(a)*r*ry
        o.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rnd.uniform(5,8):.1f}" ry="2.6" fill="{col}" transform="rotate({rnd.uniform(0,180):.0f} {x:.0f} {y:.0f})"/>')
    return f'<g transform="rotate({rot} {cx} {cy})">'+"".join(o)+'</g>'
def lemon(x,y,r=50,rot=0):
    seg="".join(f'<line x1="0" y1="0" x2="{math.cos(i*math.pi/4)*(r-9):.1f}" y2="{math.sin(i*math.pi/4)*(r-9):.1f}" stroke="#F1D050" stroke-width="3.5"/>' for i in range(8))
    return f'<g transform="translate({x} {y}) rotate({rot})"><ellipse cx="3" cy="8" rx="{r}" ry="{r}" fill="#16261B" opacity=".18" filter="url(#sf)"/><circle r="{r}" fill="#EFC93F"/><circle r="{r-7}" fill="#F9E68E"/>{seg}<circle r="5" fill="#F1D050"/></g>'
def saumon(rnd):
    lines="".join(f'<path d="M{296+i*52},318 q24,82 0,164" stroke="#FBE3D6" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"/>' for i in range(5))
    return f'''<g transform="rotate(-22 400 400)">
<rect x="254" y="322" width="300" height="180" rx="48" fill="#16261B" opacity=".25" filter="url(#sf)"/>
<rect x="250" y="310" width="300" height="180" rx="48" fill="url(#gSal)"/>
<rect x="253" y="313" width="294" height="174" rx="45" fill="none" stroke="#C5603D" stroke-width="5" opacity=".45"/>
{lines}</g>{specks(rnd,26,400,400,135,70,rot=-22)}{lemon(548,262,48,15)}{lemon(585,330,40,40)}
<circle cx="262" cy="520" r="9" fill="#EBD88C" opacity=".8"/><circle cx="290" cy="548" r="5" fill="#EBD88C" opacity=".8"/><circle cx="236" cy="492" r="5" fill="#EBD88C" opacity=".8"/>'''
def taco(x,y,rot,rnd):
    cols=["#8A4B2F","#6FA35A","#D2543B","#8A4B2F","#F3E9C9","#6FA35A","#8A4B2F","#D2543B"]
    fill="".join(f'<circle cx="{-92+i*26}" cy="{rnd.uniform(-10,-2):.0f}" r="{rnd.uniform(13,17):.0f}" fill="{cols[i%8]}"/>' for i in range(8))
    return f'''<g transform="translate({x} {y}) rotate({rot})"><path d="M-116,4 A116,116 0 0 0 116,4 Z" fill="#16261B" opacity=".25" filter="url(#sf)" transform="translate(4 12)"/>
{fill}<path d="M-116,4 A116,116 0 0 0 116,4 Z" fill="url(#gShell)"/><path d="M-100,10 A100,100 0 0 0 100,10" fill="none" stroke="#C48C2E" stroke-width="3" opacity=".5"/>
<circle cx="-40" cy="60" r="5" fill="#C48C2E" opacity=".6"/><circle cx="30" cy="48" r="4" fill="#C48C2E" opacity=".6"/><circle cx="0" cy="86" r="4" fill="#C48C2E" opacity=".6"/></g>'''
def tacos(rnd):
    lime='<g transform="translate(560 520) rotate(-30)"><path d="M-46,0 A46,46 0 0 0 46,0 Z" fill="#7DB35C"/><path d="M-36,0 A36,36 0 0 0 36,0 Z" fill="#D7EBB5"/></g>'
    return taco(318,300,-14,rnd)+taco(430,390,6,rnd)+taco(352,490,-4,rnd)+lime+specks(rnd,10,540,330,50,60)
def poulet(rnd):
    asp="".join(f'<g transform="translate({250+i*34} {548+i*10}) rotate({-14+i*3})"><rect x="0" y="-7" width="170" height="14" rx="7" fill="#6E9E58"/><rect x="150" y="-9" width="34" height="18" rx="9" fill="#4F7F43"/></g>' for i in range(4))
    return f'''<path d="M270,412 C258,318 352,262 452,282 C548,300 592,388 550,452 C510,514 398,520 332,496 C292,482 274,452 270,412 Z" fill="#16261B" opacity=".25" filter="url(#sf)" transform="translate(4 12)"/>
<path d="M270,412 C258,318 352,262 452,282 C548,300 592,388 550,452 C510,514 398,520 332,496 C292,482 274,452 270,412 Z" fill="url(#gChk)"/>
<path d="M330,330 l70,120 M392,306 l84,146 M456,300 l66,112" stroke="#A56B2B" stroke-width="10" stroke-linecap="round" opacity=".5"/>
{specks(rnd,20,410,395,110,80)}{lemon(545,255,44,20)}{asp}'''
def shrimp(x,y,rot,s=1.0):
    r=44
    def pt(a): return (math.cos(math.radians(a))*r, math.sin(math.radians(a))*r)
    x1,y1=pt(20); x2,y2=pt(290)
    arc=f'M{x1:.1f},{y1:.1f} A{r},{r} 0 1 1 {x2:.1f},{y2:.1f}'
    return f'''<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="{arc}" stroke="#16261B" stroke-width="30" fill="none" stroke-linecap="round" opacity=".22" filter="url(#sf)" transform="translate(3 9)"/>
<path d="{arc}" stroke="#F39B76" stroke-width="30" fill="none" stroke-linecap="round"/>
<path d="{arc}" stroke="#DD6F49" stroke-width="30" fill="none" stroke-dasharray="3 19" opacity=".55"/>
<path d="M{x2:.1f},{y2:.1f} l26,-18 l-2,26 z" fill="#DD6F49"/><circle cx="{x1:.1f}" cy="{y1-2:.1f}" r="3" fill="#16261B"/></g>'''
def crevettes(rnd):
    o=shrimp(400,400,rnd.uniform(0,360))
    for i in range(6):
        a=i*60+15
        o+=shrimp(400+math.cos(math.radians(a))*128,400+math.sin(math.radians(a))*128,rnd.uniform(0,360))
    return o+specks(rnd,30,400,400,180,180)+lemon(578,300,38,10)
def lasagnes(rnd):
    bl=""
    for _ in range(18):
        x=rnd.uniform(292,508); y=rnd.uniform(302,498)
        c,op=rnd.choice([("#C46F27",".5"),("#F9E3A2",".7"),("#B9631F",".35")])
        bl+=f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rnd.uniform(12,30):.0f}" ry="{rnd.uniform(10,22):.0f}" fill="{c}" opacity="{op}"/>'
    return f'''<g transform="rotate(8 400 400)"><rect x="276" y="296" width="260" height="240" rx="26" fill="#16261B" opacity=".28" filter="url(#sf)"/>
<rect x="270" y="298" width="260" height="232" rx="24" fill="#C8752E"/><rect x="270" y="290" width="260" height="232" rx="24" fill="#F6E3B0"/><rect x="270" y="282" width="260" height="232" rx="24" fill="#D9843B"/>
<rect x="270" y="274" width="260" height="232" rx="24" fill="url(#gLas)"/><clipPath id="cl"><rect x="270" y="274" width="260" height="232" rx="24"/></clipPath><g clip-path="url(#cl)" transform="translate(0 -14)">{bl}</g></g>
<g transform="translate(402 382) rotate(-30)"><ellipse cx="-20" cy="0" rx="30" ry="15" fill="#3E7A4C"/><ellipse cx="24" cy="-6" rx="24" ry="12" fill="#4F8F5C"/></g>
<path d="M212,300 q30,-60 90,-70" stroke="#EFE3C4" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>'''
def filet(rnd):
    o=""
    for i in range(5):
        x=292+i*54; y=478-i*38
        o+=f'<ellipse cx="{x+4}" cy="{y+12}" rx="78" ry="76" fill="#16261B" opacity=".22" filter="url(#sf)"/><circle cx="{x}" cy="{y}" r="76" fill="#9E5B38"/><circle cx="{x}" cy="{y}" r="64" fill="url(#gPork)"/><path d="M{x-30},{y-18} q22,-22 50,-12" stroke="#F6DCCD" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>'
    leaves=""
    for i in range(11):
        t=i/10; x=250+t*170; y=300-t*70-math.sin(t*3.14)*22
        leaves+=f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-6:.0f}" y2="{y-24:.0f}" stroke="{G}" stroke-width="5" stroke-linecap="round"/><line x1="{x:.0f}" y1="{y:.0f}" x2="{x+16:.0f}" y2="{y+18:.0f}" stroke="{G}" stroke-width="5" stroke-linecap="round"/>'
    return o+f'<path d="M250,300 q90,-70 170,-70" stroke="#2E5E3A" stroke-width="5" fill="none" stroke-linecap="round"/>'+leaves+'<circle cx="560" cy="500" r="12" fill="#D9982F" opacity=".85"/><circle cx="590" cy="470" r="6" fill="#D9982F" opacity=".85"/><circle cx="540" cy="536" r="6" fill="#D9982F" opacity=".85"/>'
def drum(x,y,rot):
    return f'''<g transform="translate({x} {y}) rotate({rot})"><path d="M-96,0 C-96,-70 20,-78 70,-30 L150,-14 L150,14 L70,30 C20,78 -96,70 -96,0 Z" fill="#16261B" opacity=".25" filter="url(#sf)" transform="translate(4 12)"/>
<circle cx="170" cy="-12" r="17" fill="#F3EBD8"/><circle cx="170" cy="12" r="17" fill="#F3EBD8"/><rect x="120" y="-13" width="50" height="26" fill="#F3EBD8"/>
<path d="M-96,0 C-96,-70 20,-78 70,-30 L138,-15 L138,15 L70,30 C20,78 -96,70 -96,0 Z" fill="url(#gDrum)"/>
<path d="M-60,-34 C-20,-58 30,-50 60,-26" stroke="#F4C98A" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/></g>'''
def poulet_miel(rnd):
    car="".join(f'<rect x="-64" y="-13" width="128" height="26" rx="13" fill="{c}" transform="translate({x} {y}) rotate({r})"/>' for x,y,r,c in [(520,250,-40,"#E58B3A"),(556,300,-58,"#EE9C4E"),(470,222,-22,"#D97A2B")])
    return car+drum(330,390,-24)+drum(370,510,10)+specks(rnd,22,380,400,150,120)
def legumes(rnd):
    o=""
    pts=[]
    def place(minr=50):
        for _ in range(200):
            a=rnd.uniform(0,6.283); r=math.sqrt(rnd.random())*180
            x=400+math.cos(a)*r; y=400+math.sin(a)*r
            if all((x-px)**2+(y-py)**2>minr**2 for px,py in pts): pts.append((x,y)); return x,y
        return None
    for _ in range(11):
        p=place()
        if not p: continue
        x,y=p; c=rnd.choice(["#E8924A","#EFA35E","#DE8238"]); s=rnd.uniform(48,60)
        o+=f'<rect x="{-s/2:.0f}" y="{-s/2:.0f}" width="{s:.0f}" height="{s:.0f}" rx="12" fill="{c}" transform="translate({x:.0f} {y:.0f}) rotate({rnd.uniform(0,90):.0f})"/>'
    for _ in range(7):
        p=place()
        if not p: continue
        x,y=p
        o+=f'<g transform="translate({x:.0f} {y:.0f}) rotate({rnd.uniform(0,360):.0f})"><path d="M-30,0 A30,30 0 0 1 30,0 Z" fill="#5F8F4C"/><path d="M-23,0 A23,23 0 0 1 23,0 Z" fill="#DCEAC0"/></g>'
    for _ in range(6):
        p=place()
        if not p: continue
        x,y=p
        o+=f'<g transform="translate({x:.0f} {y:.0f}) rotate({rnd.uniform(0,360):.0f})"><path d="M-30,6 A32,32 0 0 1 30,6" stroke="#8A4777" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-16,10 A18,18 0 0 1 16,10" stroke="#B77BA6" stroke-width="7" fill="none" stroke-linecap="round"/></g>'
    for _ in range(5):
        p=place()
        if not p: continue
        x,y=p
        o+=f'<rect x="-44" y="-10" width="88" height="20" rx="10" fill="#D9702A" transform="translate({x:.0f} {y:.0f}) rotate({rnd.uniform(0,180):.0f})"/>'
    return f'<g filter="none">{o}</g>'+specks(rnd,24,400,400,190,190)
D={"saumon":saumon,"tacos":tacos,"poulet-citron":poulet,"crevettes":crevettes,"lasagnes":lasagnes,"filet-mignon":filet,"poulet-miel":poulet_miel,"legumes":legumes}
def svg(name,bg="#DCE4D1",dark=False,seed=7,cx=400,cy=400,sc=1.2):
    rnd=random.Random(seed)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">{defs()}<rect width="800" height="800" fill="{bg}"/><g transform="translate({cx} {cy}) scale({sc}) translate(-400 -400)">{plate(dark)}{D[name](rnd)}</g></svg>'
if __name__=="__main__":
    for k in D: open(k+".svg","w").write(svg(k))
    open("saumon-hero.svg","w").write(svg("saumon",bg="#2E5E3A",dark=True,cx=500,cy=440,sc=1.08))
    print("ok")
