import math, os, shutil
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity as af
NAVY,LIME,CREAM,B3="#012776","#ECFA4D","#FCF5E2","#1E56C8"
PAL={'escuro':dict(a=CREAM,b=LIME,bg=NAVY),'claro':dict(a=NAVY,b=B3,bg="#FFFFFF")}
D=59;R=100;SW=34;TY=-80.74;BY=80.74
def pt(c,r,a): return (c[0]+r*math.cos(math.radians(a)),c[1]+r*math.sin(math.radians(a)))
def ring(c,a0,a1,n=400):
    o=[pt(c,R+SW/2,a0+(a1-a0)*i/n) for i in range(n+1)]; i_=[pt(c,R-SW/2,a0+(a1-a0)*i/n) for i in range(n+1)]
    return Polygon(o+i_[::-1]).buffer(0)
def base(gap=10):
    cr=ring((-D,0),-53.84,180); li=ring((D,0),0,233.84)
    k=Point(0,TY).buffer(27.88,resolution=128)
    cr=cr.difference(k); li=li.difference(k)
    li=li.difference(cr.buffer(gap,join_style=2).intersection(Point(0,BY).buffer(60)))
    return cr,li,Point(0,TY).buffer(17,resolution=128)
def wings(y0,root,tip,sweep,X=75):
    # asa esquerda+direita (corte): raiz no eixo de y0 a y0+root, ponta em x=X, recuada sweep graus
    dy=math.tan(math.radians(sweep))*X
    L=Polygon([(0,y0),(-X,y0+dy),(-X,y0+dy+tip),(0,y0+root)])
    return unary_union([L,af.scale(L,-1,1,origin=(0,0))])
def mk(y0=-8,root=26,tip=14,sweep=28,X=75,tail=None,ends=None,gap=10):
    cr,li,dot=base(gap)
    cut=wings(y0,root,tip,sweep,X)
    if tail:
        ty0,troot,ttip,tsw,tX=tail; cut=unary_union([cut,wings(ty0,troot,ttip,tsw,tX)])
    cr=cr.difference(cut); li=li.difference(cut)
    if ends is not None:
        t=math.radians(ends)
        for side in (-1,1):
            p=(side*(D+R),0); d=(side*math.cos(t),math.sin(t))
            n=(d[1],-d[0]) if side<0 else (-d[1],d[0])
            big=300
            hp=Polygon([(p[0]-d[0]*big,p[1]-d[1]*big),(p[0]+d[0]*big,p[1]+d[1]*big),(p[0]+d[0]*big+n[0]*big,p[1]+d[1]*big+n[1]*big),(p[0]-d[0]*big+n[0]*big,p[1]-d[1]*big+n[1]*big)])
            if hp.contains(Point(p[0],p[1]+40)): hp=af.rotate(hp,180,origin=p)
            hp=hp.intersection(Point(*p).buffer(45))
            if side<0: cr=cr.difference(hp)
            else: li=li.difference(hp)
    return [(cr,'a'),(li,'b'),(dot,'b')]
V={
 '01':dict(),
 '02':dict(root=14,tip=10,sweep=26),
 '03':dict(y0=-12,root=34,tip=16,sweep=22),
 '04':dict(ends=28),
 '05':dict(y0=-12,root=34,tip=16,sweep=22,ends=22),
 '06':dict(y0=-22,root=24,tip=12,sweep=34),
}
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<2: continue
        for r in [p.exterior,*p.interiors]:
            d.append("M"+" L".join(f"{x:.2f},{y:.2f}" for x,y in list(r.coords)[:-1])+"Z")
    return " ".join(d)
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
for n,kw in V.items():
    L=mk(**kw)
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -130 400 260"><rect x="-200" y="-130" width="400" height="260" fill="{p["bg"]}"/>'
        for g,c in L: s+=f'<path fill="{p[c]}" d="{path(g)}"/>'
        open(f'svg/{n}-{kk}.svg','w').write(s+'</svg>')
