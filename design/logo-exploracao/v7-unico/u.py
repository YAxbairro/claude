import math, os, shutil
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely import affinity as af
NAVY,LIME,CREAM,B3="#012776","#ECFA4D","#FCF5E2","#1E56C8"
PAL={'claro':dict(a=NAVY,b=B3,bg="#FFFFFF"),'escuro':dict(a=CREAM,b=LIME,bg=NAVY)}
G=7
def arcpts(p0,p1,sag,n=120):
    # pontos de um arco de p0 a p1 com flecha sag (positivo = para a esquerda do sentido p0->p1)
    mx,my=(p0[0]+p1[0])/2,(p0[1]+p1[1])/2; dx,dy=p1[0]-p0[0],p1[1]-p0[1]; L=math.hypot(dx,dy)
    nx,ny=-dy/L,dx/L
    if abs(sag)<1e-6: return [p0,p1]
    R=(sag*sag+(L/2)**2)/(2*sag); cx,cy=mx+nx*(sag-R),my+ny*(sag-R)
    a0=math.atan2(p0[1]-cy,p0[0]-cx); a1=math.atan2(p1[1]-cy,p1[0]-cx)
    # escolher o sentido que passa pelo ponto de flecha
    top=(mx+nx*sag,my+ny*sag); at=math.atan2(top[1]-cy,top[0]-cx)
    def norm(a): return (a+2*math.pi)%(2*math.pi)
    d1=norm(a1-a0); dt=norm(at-a0)
    if dt>d1: d1=d1-2*math.pi
    r=abs(R)
    return [(cx+r*math.cos(a0+d1*i/n),cy+r*math.sin(a0+d1*i/n)) for i in range(n+1)]
def band(p0,p1,sag,w): return LineString(arcpts(p0,p1,sag)).buffer(w/2,cap_style=2,join_style=2,resolution=64)
def lens(p0,p1,s1,s2): return Polygon(arcpts(p0,p1,s1)+arcpts(p1,p0,-s2)[1:])
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<1: continue
        for ring in [p.exterior,*p.interiors]:
            d.append("M"+" L".join(f"{x:.2f},{y:.2f}" for x,y in list(ring.coords)[:-1])+"Z")
    return " ".join(d)
def svg(layers,bg):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -120 240 240"><rect x="-120" y="-120" width="240" height="240" fill="{bg}"/>'
    for g,c in layers: s+=f'<path fill-rule="evenodd" fill="{c}" d="{path(g)}"/>'
    return s+'</svg>'


def fit(layers,size=196):
    allg=unary_union([g for g,c in layers]); x0,y0,x1,y1=allg.bounds
    k=size/max(x1-x0,y1-y0); cx,cy=(x0+x1)/2,(y0+y1)/2
    return [(af.scale(af.translate(g,-cx,-cy),k,k,origin=(0,0)),c) for g,c in layers]
N=(90,-90)
def facets(N,A,F,K,sA,sAF,sFN,sFK,sK):
    up=Polygon(arcpts(N,A,sA)+arcpts(A,F,sAF)[1:]+arcpts(F,N,sFN)[1:-1])
    lo=Polygon(arcpts(N,F,-sFN)+arcpts(F,K,sFK)[1:]+arcpts(K,N,sK)[1:-1])
    cut=LineString(arcpts(N,F,-sFN)).buffer(G/2)
    return up.difference(cut),lo.difference(cut)
def v1(p):  # aviao de papel curvo
    up,lo=facets(N,(-100,-6),(-16,18),(-30,100),18,-6,-6,-4,18)
    return [(up,p['a']),(lo,p['b'])]
def v2(p):  # dardo simetrico, costas concavas
    up,lo=facets(N,(-100,-10),(-22,22),(10,100),16,-10,0,-10,16)
    return [(up,p['a']),(lo,p['b'])]
def v3(p):  # ave/aviao: facetas desiguais, asa grande
    up,lo=facets(N,(-100,-30),(-26,26),(-6,74),24,-16,-4,-8,10)
    return [(up,p['a']),(lo,p['b'])]
def v4(p):  # dois arcos em V (asas varridas), pontas retas
    w=30
    a=band(N,(-100,-4),20,w); b=band((4,100),N,20,w)
    a=a.difference(b.buffer(G/2))
    return [(a,p['a']),(b,p['b'])]
def v5(p):  # duas laminas afiladas
    a=lens(N,(-100,-4),22,4); b=lens((4,100),N,22,4)
    a=a.difference(b.buffer(G/2))
    return [(a,p['a']),(b,p['b'])]
def v6(p):  # aviao de papel com dobra em arco (fenda curva)
    up,lo=facets(N,(-100,0),(-10,10),(0,100),14,-8,-14,-8,14)
    return [(up,p['a']),(lo,p['b'])]
CON=[v2,v1,v6,v3]
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
for i,f in enumerate(CON,1):
    for k,p in PAL.items(): open(f'svg/{i:02d}-{k}.svg','w').write(svg(fit(f(p)),p['bg']))
