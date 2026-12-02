import math, os, shutil
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union
from shapely import affinity as af
NAVY,LIME,CREAM,B3="#012776","#ECFA4D","#FCF5E2","#1E56C8"
PAL={'claro':dict(a=NAVY,b=B3,d=B3,bg="#FFFFFF"),'escuro':dict(a=CREAM,b=LIME,d=LIME,bg=NAVY)}
def bez(p0,p1,p2,p3,n=160):
    out=[]
    for i in range(n+1):
        t=i/n;u=1-t
        out.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return out
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<1: continue
        for r in [p.exterior,*p.interiors]:
            d.append("M"+" L".join(f"{x:.2f},{y:.2f}" for x,y in list(r.coords)[:-1])+"Z")
    return " ".join(d)
def svg(layers,bg,vb=120):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-vb} {-vb} {2*vb} {2*vb}"><rect x="{-vb}" y="{-vb}" width="{2*vb}" height="{2*vb}" fill="{bg}"/>'
    for g,c in layers: s+=f'<path fill="{c}" d="{path(g)}"/>'
    return s+'</svg>'
def fit(layers,size=200):
    allg=unary_union([g for g,c in layers]); x0,y0,x1,y1=allg.bounds
    k=size/max(x1-x0,y1-y0); cx,cy=(x0+x1)/2,(y0+y1)/2
    return [(af.scale(af.translate(g,-cx,-cy),k,k,origin=(0,0)),c) for g,c in layers]

H=100; G=8
def build(dw,dpk,cw,cin,cpk,gap=G,dot=False):
    """vertical: nariz em cima. D a direita (haste = dobra), C a esquerda abrindo para o D."""
    N=(0,-H); B=(0,H)
    # D: haste reta + barriga (cubica), pk = onde fica o bojo (0=nariz,1=cauda)
    D=Polygon([N]+bez(N,(dw*(1-dpk)*1.2,-H+2*H*dpk*0.4),(dw*1.33,H*(2*dpk-1)+H*0.9),B)[1:])
    D=D.buffer(0)
    # C: crescente; pontas encostadas a dobra (com folga)
    cN=(-gap,-H+gap*1.2); cB=(-gap,H-gap*0.4)
    outer=bez(cN,(-cw*(1-cpk)*1.2,-H+2*H*cpk*0.4),(-cw*1.33,H*(2*cpk-1)+H*0.9),cB)
    inner=bez(cB,(-cin*1.33,H*(2*cpk-1)+H*0.9),(-cin*(1-cpk)*1.2,-H+2*H*cpk*0.4),cN)
    Cs=Polygon(outer+inner[1:]).buffer(0)
    L=[(Cs,'a'),(D,'b')]
    if dot:
        L.append((Point(-gap-6,-H+gap+40).buffer(11,resolution=64),'d'))
    return L
VAR=[dict(dw=78,dpk=.62,cw=96,cin=44,cpk=.62),
     dict(dw=70,dpk=.70,cw=110,cin=58,cpk=.72),
     dict(dw=86,dpk=.55,cw=92,cin=36,cpk=.55),
     dict(dw=62,dpk=.75,cw=118,cin=70,cpk=.78)]
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
for i,v in enumerate(VAR,1):
    for k,p in PAL.items():
        L=[(g,p[c]) for g,c in build(**v)]
        open(f'svg/{i}-cd-{k}.svg','w').write(svg(fit(L),p['bg']))
        Lr=[(af.rotate(g,45,origin=(0,0)),c) for g,c in L]
        open(f'svg/{i}-aviao-{k}.svg','w').write(svg(fit(Lr),p['bg']))
