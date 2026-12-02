import math, os, shutil
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity as af
NAVY,LIME,CREAM,B3="#012776","#ECFA4D","#FCF5E2","#1E56C8"
PAL={'escuro':dict(a=CREAM,b=LIME,bg=NAVY),'claro':dict(a=NAVY,b=B3,bg="#FFFFFF")}
D=59; R=100; SW=34; KN=27.88; DOT=17
def arc(cx,cy,rx,ry,a0,a1,n=240):
    return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def sym(rx=R,ry=R,ext=0,tipcut=None,sw=SW):
    # ponto de encontro em cima
    ty=-ry*math.sqrt(1-(D/rx)**2)
    aL=math.degrees(math.atan2(ty/ry,D/rx)); aR=math.degrees(math.atan2(ty/ry,-D/rx))+360
    cream=LineString(arc(-D,0,rx,ry,aL,180+ext)).buffer(sw/2,cap_style=2)
    lime=LineString(arc(D,0,rx,ry,-ext,aR)).buffer(sw/2,cap_style=2)
    # entrelace: creme passa por cima da lima no cruzamento de baixo
    by=ry*math.sqrt(1-(D/rx)**2)
    seg=LineString(arc(-D,0,rx,ry,40,110)).buffer(sw/2+10)
    seg=seg.intersection(Point(0,by).buffer(60))
    lime=lime.difference(seg)
    kn=Point(0,ty).buffer(KN,resolution=64)
    cream=cream.difference(kn); lime=lime.difference(kn)
    dot=Point(0,ty).buffer(DOT,resolution=64)
    if tipcut is not None:
        # corta as pontas em bisel (angulo tipcut) como pontas de asa
        ex=rx+D+sw
        for side in (-1,1):
            t=(side*(D+rx*math.cos(math.radians(ext))), -ry*math.sin(math.radians(ext)))
            ang=math.radians(tipcut)
            big=box(-400,-400,400,0)
            h=af.rotate(af.translate(big,0,0),side*tipcut,origin=(0,0))
            h=af.translate(h,t[0],t[1]+0)
            if side<0: cream=cream.difference(h.intersection(box(-400,-400,t[0]+sw,400)))
            else: lime=lime.difference(h.intersection(box(t[0]-sw,-400,400,400)))
    return cream,lime,dot
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<1: continue
        for r in [p.exterior,*p.interiors]:
            d.append("M"+" L".join(f"{x:.2f},{y:.2f}" for x,y in list(r.coords)[:-1])+"Z")
    return " ".join(d)
def out(name,gs,size=200):
    allg=unary_union(gs); x0,y0,x1,y1=allg.bounds
    k=size/max(x1-x0,y1-y0); cx,cy=(x0+x1)/2,(y0+y1)/2
    gs=[af.scale(af.translate(g,-cx,-cy),k,k,origin=(0,0)) for g in gs]
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -120 240 240"><rect x="-120" y="-120" width="240" height="240" fill="{p["bg"]}"/>'
        for g,c in zip(gs,[p['a'],p['b'],p['b']]): s+=f'<path fill="{c}" d="{path(g)}"/>'
        open(f'svg/{name}-{kk}.svg','w').write(s+'</svg>')
T=lambda gs,f: [f(g) for g in gs]
rot=lambda a: (lambda g: af.rotate(g,a,origin=(0,0)))
skew=lambda x,y=0: (lambda g: af.skew(g,x,y,origin=(0,0)))
scl=lambda x,y: (lambda g: af.scale(g,x,y,origin=(0,0)))
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
out('00',sym())                                          # original
out('01',sym(ry=62))                                     # asas abertas (frente)
out('02',sym(ry=62,ext=22))                              # asas em V (diedro)
out('03',T(sym(ry=62,ext=22),rot(-14)))                  # a inclinar / descolar
out('04',T(sym(ry=70,ext=10),skew(-22)))                 # perspetiva, em movimento
out('05',T(sym(),rot(90)))                               # vista de cima: ponto = nariz
out('06',T(sym(rx=100,ry=100,ext=-18),lambda g: af.rotate(af.scale(g,1,1),45,origin=(0,0))))  # de cima, a subir
out('07',T(sym(ry=70,ext=-18),lambda g: af.rotate(g,45,origin=(0,0))))   # de cima, mais longo
out('08',T(sym(ry=62,ext=22),lambda g: af.rotate(af.scale(g,1,1),-28,origin=(0,0))))
