import math, os, shutil
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union, nearest_points
from shapely import affinity as af
NAVY,LIME,CREAM,B3="#012776","#ECFA4D","#FCF5E2","#1E56C8"
PAL={'escuro':dict(a=CREAM,b=LIME,bg=NAVY),'claro':dict(a=NAVY,b=B3,bg="#FFFFFF")}
DOTP=(0,-80.74); GAP=9
def pt(c,r,a): return (c[0]+r*math.cos(math.radians(a)), c[1]+r*math.sin(math.radians(a)))
def ribbon(c,r,a0,a1,wf,n=300):
    """faixa ao longo de um arco (a0->a1), largura variavel wf(t), t=0 em a0"""
    o=[];i=[]
    for k in range(n+1):
        t=k/n; a=a0+(a1-a0)*t; w=max(wf(t),0.01)
        o.append(pt(c,r+w/2,a)); i.append(pt(c,r-w/2,a))
    return Polygon(o+i[::-1]).buffer(0)
def halfplane(p,ang,keep_side_pt):
    # semiplano limitado pela reta que passa em p com angulo ang (graus); fica o lado de keep_side_pt
    d=(math.cos(math.radians(ang)),math.sin(math.radians(ang))); n=(-d[1],d[0])
    big=1000
    a=(p[0]-d[0]*big,p[1]-d[1]*big); b=(p[0]+d[0]*big,p[1]+d[1]*big)
    s=1 if (keep_side_pt[0]-p[0])*n[0]+(keep_side_pt[1]-p[1])*n[1]>0 else -1
    return Polygon([a,b,(b[0]+n[0]*big*s,b[1]+n[1]*big*s),(a[0]+n[0]*big*s,a[1]+n[1]*big*s)])
def cut(g,p,ang,keep): return g.intersection(halfplane(p,ang,keep))
CL=(-59,0); CR=(59,0); R=100
A_L0=-53.84; A_L1=180     # creme: do ponto ate a ponta esquerda
A_R0=0; A_R1=233.84       # lima: da ponta direita ate ao ponto
def finish(cream,lime,dot,knock=27.88,under='lime',cross=(0,80.74),gap=GAP,band=None):
    k=Point(*DOTP).buffer(knock,resolution=96)
    cream=cream.difference(k); lime=lime.difference(k)
    # entrelace no cruzamento de baixo: creme por cima
    zone=Point(*cross).buffer(60)
    lime=lime.difference(cream.buffer(gap,join_style=2).intersection(zone))
    return [(cream,'a'),(lime,'b'),(dot,'b')]
def dotc(r=17): return Point(*DOTP).buffer(r,resolution=96)

# ---------------- conceitos ----------------
def k0():  # original
    W=lambda t:34
    return finish(ribbon(CL,R,A_L0,A_L1,W),ribbon(CR,R,A_R0,A_R1,W),dotc())
def k1():  # laminas: arcos em crescente, afiam ate ponta aguda nas asas
    cr=ribbon(CL,R,A_L0,A_L1+14,lambda t: 46*(1-t)**0.75+2)
    li=ribbon(CR,R,A_R0-14,A_R1,lambda t: 46*(t)**0.75+2)
    return finish(cr,li,dotc())
def k2():  # cortes em bisel paralelos (todas as pontas cortadas no mesmo angulo, sentido de voo)
    W=lambda t:34
    cr=ribbon(CL,R,A_L0,A_L1+20,W); li=ribbon(CR,R,A_R0-20,A_R1,W)
    ang=-35
    cr=cut(cr,pt(CL,R,A_L1),ang,(0,60)); li=cut(li,pt(CR,R,A_R0),ang,(0,60))
    return finish(cr,li,dotc())
def k3():  # asa perto / asa longe: creme grande e pesado, lima menor e leve
    cr=ribbon(CL,R,A_L0,A_L1,lambda t:38)
    c2=(40,-18); r2=math.dist(c2,DOTP)
    a1=math.degrees(math.atan2(DOTP[1]-c2[1],DOTP[0]-c2[0]))+360
    li=ribbon(c2,r2,-10,a1,lambda t:20)
    return finish(cr,li,dotc(15),cross=nearest(cr,c2,r2))
def nearest(cr,c2,r2):
    a=LineString([pt(CL,R,x) for x in range(-50,181)]); b=LineString([pt(c2,r2,x) for x in range(0,200)])
    I=a.intersection(b)
    ps=[I] if I.geom_type=='Point' else list(I.geoms)
    p=max(ps,key=lambda q:q.y); return (p.x,p.y)
def k4():  # espessura que afina para fora: corpo grosso no centro, pontas de asa finas cortadas em bisel
    cr=ribbon(CL,R,A_L0,A_L1+10,lambda t: 44-32*t)
    li=ribbon(CR,R,A_R0-10,A_R1,lambda t: 12+32*t)
    cr=cut(cr,pt(CL,R,A_L1+10),-60,(0,0)); li=cut(li,pt(CR,R,A_R0-10),60,(0,0))
    return finish(cr,li,dotc())
def k5():  # facetado: arcos em segmentos retos (estilo origami), ponto em losango
    def chain(c,a0,a1,n):
        return LineString([pt(c,R,a0+(a1-a0)*i/n) for i in range(n+1)]).buffer(17,cap_style=2,join_style=2,mitre_limit=5)
    cr=chain(CL,A_L0,A_L1,4); li=chain(CR,A_R0,A_R1,4)
    d=Polygon([(0,-80.74-20),(20,-80.74),(0,-80.74+20),(-20,-80.74)])
    return finish(cr,li,d,knock=30)
def k6():  # ponto vira nariz: gota apontada para cima, arcos-lamina
    cr=ribbon(CL,R,A_L0,A_L1+14,lambda t: 44*(1-t)**0.7+2)
    li=ribbon(CR,R,A_R0-14,A_R1,lambda t: 44*(t)**0.7+2)
    drop=unary_union([Point(0,-74).buffer(16,resolution=96),Polygon([(-15.2,-79),(15.2,-79),(0,-112)])])
    res=finish(cr,li,drop,knock=28)
    return res
def k7():  # asas abertas: pontas de fora prolongadas na horizontal e cortadas a direito (como asas), espessura do original
    W=lambda t:34
    cr=ribbon(CL,R,A_L0,A_L1,W); li=ribbon(CR,R,A_R0,A_R1,W)
    wl=Polygon([(-159-17,0),(-159+17,0),(-159+17-70,-26),(-159-17-70,-26)])
    wr=af.scale(wl,-1,1,origin=(0,0))
    cr=unary_union([cr,wl]).buffer(0); li=unary_union([li,wr]).buffer(0)
    cr=cr.intersection(box(-400,-400,400,400))
    return finish(cr,li,dotc())
def k8():  # rasto: lima continua como rasto que afina, creme corpo com corte em bisel
    cr=ribbon(CL,R,A_L0,A_L1+20,lambda t:34); cr=cut(cr,pt(CL,R,A_L1+20),-45+0,(0,0))
    li=ribbon(CR,R,A_R0-55,A_R1,lambda t: 2+32*min(1,t*4.5))
    return finish(cr,li,dotc())
CON=[k0,k1,k2,k3,k4,k5,k6,k7,k8]
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<2: continue
        for r in [p.exterior,*p.interiors]:
            d.append("M"+" L".join(f"{x:.2f},{y:.2f}" for x,y in list(r.coords)[:-1])+"Z")
    return " ".join(d)
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
for i,f in enumerate(CON):
    L=f(); allg=unary_union([g for g,c in L]); x0,y0,x1,y1=allg.bounds
    k=200/max(x1-x0,y1-y0); cx,cy=(x0+x1)/2,(y0+y1)/2
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -120 240 240"><rect x="-120" y="-120" width="240" height="240" fill="{p["bg"]}"/>'
        for g,c in L:
            g=af.scale(af.translate(g,-cx,-cy),k,k,origin=(0,0)); s+=f'<path fill="{p[c]}" d="{path(g)}"/>'
        open(f'svg/{i:02d}-{kk}.svg','w').write(s+'</svg>')
