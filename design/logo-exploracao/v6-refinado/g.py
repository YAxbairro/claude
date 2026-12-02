import math, os
from shapely.geometry import Polygon, Point, LineString, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity as af

NAVY,LIME,CREAM,B3,SKY="#012776","#ECFA4D","#FCF5E2","#1E56C8","#6E98E8"
PAL={'claro':dict(a=NAVY,b=B3,c=SKY,bg="#FFFFFF"),'escuro':dict(a=CREAM,b=LIME,c=SKY,bg=NAVY)}

def C(x,y,r): return Point(x,y).buffer(r,resolution=256)
def P(*pts): return Polygon(pts)
def rnd(g,r): return g.buffer(-r,join_style=1).buffer(r,join_style=1) if r else g
def rot(g,a,o=(0,0)): return af.rotate(g,a,origin=o)
def sc(g,s,o=(0,0)): return af.scale(g,s,s,origin=o)
def mv(g,x,y): return af.translate(g,x,y)

def path(g):
    polys = g.geoms if hasattr(g,'geoms') else [g]
    d=[]
    for p in polys:
        if p.is_empty: continue
        for ring in [p.exterior,*p.interiors]:
            cs=list(ring.coords)[:-1]
            d.append("M"+" L".join(f"{x:.2f},{y:.2f}" for x,y in cs)+"Z")
    return " ".join(d)

def plane():
    """aviao visto de cima, nariz para cima, ~200 de comprimento"""
    fus = LineString([(0,-88),(0,86)]).buffer(10,resolution=64)
    wing = P((-9,-26),(9,-26),(98,26),(98,40),(9,12),(-9,12),(-98,40),(-98,26))
    tail = P((-8,58),(8,58),(40,82),(40,92),(8,84),(-8,84),(-40,92),(-40,82))
    return rnd(unary_union([fus,wing,tail]),2.5)

def svg(layers,bg,vb=(-120,-120,240,240)):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}">'
    s+=f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="{bg}"/>'
    for g,c in layers: s+=f'<path fill-rule="evenodd" fill="{c}" d="{path(g)}"/>'
    return s+'</svg>'

# ---------- conceitos ----------
def c1(p):  # Dobra: aviao de papel, 2 facetas + fenda
    N=(98,-78); A=(-100,-8); F=(-18,22); K=(-46,88)
    up=P(N,A,F); lo=P(N,F,K)
    g=5
    up=up.difference(LineString([N,F]).buffer(g/2)); lo=lo.difference(LineString([N,F]).buffer(g/2))
    lo=lo.difference(LineString([F,(-4,46)]).buffer(g/2))   # fenda
    return [(up,p['a']),(lo,p['b'])]

def c2(p):  # Duas margens: aviao em espaco negativo entre duas metades
    pl=rot(sc(plane(),.78),45)
    circ=C(0,0,100)
    ax=rot(LineString([(0,-200),(0,200)]),45).buffer(4)
    cut=unary_union([pl.buffer(5,join_style=1),ax])
    rest=circ.difference(cut)
    parts=sorted(rest.geoms,key=lambda q:q.area,reverse=True)
    # separa por lado do eixo
    L=[q for q in parts if q.centroid.x+q.centroid.y<0]; R=[q for q in parts if q.centroid.x+q.centroid.y>=0]
    return [(unary_union(L),p['a']),(unary_union(R),p['b'])]

def c3(p):  # Descolagem: aviao + rasto em crescente
    pl=mv(rot(sc(plane(),.62),45),22,-26)
    sw=C(-10,-40,118).difference(C(4,-62,118))
    sw=sw.intersection(box(-120,-20,120,120))
    sw=sw.difference(pl.buffer(8))
    return [(pl,p['a']),(sw,p['b'])]

def c4(p):  # Bilhete: talao com aviao em negativo
    t=rnd(box(-104,-62,104,62),14)
    nx=46
    t=t.difference(C(nx,-62,13)).difference(C(nx,62,13))
    for y in range(-38,39,19): t=t.difference(C(nx,y,3.2))
    pl=mv(rot(sc(plane(),.46),45),-26,0)
    main=t.intersection(box(-120,-80,nx,80)).difference(pl)
    stub=t.intersection(box(nx,-80,120,80))
    return [(main,p['a']),(stub,p['b'])]

def c5(p):  # C de partida: C grosso, aviao a sair pela abertura
    r=74; w=30
    ring=C(0,0,r+w/2).difference(C(0,0,r-w/2))
    wedge=P((0,0),(220*math.cos(math.radians(-70)),220*math.sin(math.radians(-70))),(220,-220),(220*math.cos(math.radians(20)),220*math.sin(math.radians(20))))
    Cc=ring.difference(wedge)
    pl=mv(rot(sc(plane(),.5),45),40,-40)
    return [(Cc,p['a']),(pl,p['b'])]

def c6(p):  # Facetas: dardo com duas asas sobrepostas
    N=(96,-96)
    T1=P(N,(-104,-6),(-2,4)); T2=P(N,(6,104),(-4,2))
    ov=T1.intersection(T2)
    T1=T1.difference(ov); T2=T2.difference(ov)
    return [(T1,p['a']),(T2,p['b']),(ov,p['c'])]

CON=[('01','Dobra',c1),('02','Duas margens',c2),('03','Descolagem',c3),('04','Bilhete',c4),('05','C de partida',c5),('06','Facetas',c6)]
os.makedirs('svg',exist_ok=True)
for n,name,f in CON:
    for k,p in PAL.items():
        open(f'svg/{n}-{k}.svg','w').write(svg(f(p),p['bg']))
