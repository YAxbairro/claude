# Simbolo final Conecta Diaspora 2027: simbolo original + aviao em espaco negativo + cauda com talao de bilhete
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

def line(aE,cont=None,L=0,R2=None):
    """linha central do creme: arco (-D,0) de -53.84 ate aE; depois continuacao tangente (reta ou curva R2; R2<0 curva ao contrario)"""
    pts=[pt((-D,0),R,-53.84+(aE+53.84)*i/500) for i in range(501)]
    if cont:
        t=math.radians(aE); x,y=pts[-1]; dx,dy=-math.sin(t),math.cos(t)
        if R2 is None: pts+=[(x+dx*L*i/80,y+dy*L*i/80) for i in range(1,81)]
        else:
            s=1 if R2>0 else -1; r=abs(R2)
            cx,cy=(x-r*math.cos(t),y-r*math.sin(t)) if s>0 else (x+r*math.cos(t),y+r*math.sin(t))
            a0=math.degrees(math.atan2(y-cy,x-cx)); span=math.degrees(L/r)*s
            pts+=[pt((cx,cy),r,a0+span*i/120) for i in range(1,121)]
    return pts
def rib(pts,wf):
    n=len(pts); cum=[0]
    for i in range(1,n): cum.append(cum[-1]+math.dist(pts[i],pts[i-1]))
    T=cum[-1]; o=[];ii=[]
    for i,p in enumerate(pts):
        a=pts[max(i-1,0)]; b=pts[min(i+1,n-1)]; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1
        nx,ny=-dy/l,dx/l; w=max(wf(cum[i],T),0.2)/2
        o.append((p[0]+nx*w,p[1]+ny*w)); ii.append((p[0]-nx*w,p[1]-ny*w))
    return Polygon(o+ii[::-1]).buffer(0)
S0=R*math.radians(90+53.84)   # comprimento ate ao fundo (90 graus)
def W(kind='const',w=SW,start=None):
    st=S0 if start is None else start
    def f(s,T):
        if s<=st or kind=='const': 
            if kind=='thin' and s>188: return SW+(w-SW)*min(1,(s-188)/115)
            return SW
        u=(s-st)/max(T-st,1)
        if kind=='taper': return SW*(1-u)**w
        if kind=='thin': return SW+(w-SW)*min(1,(s-188)/115)
        return SW
    return f
def make(aE=180,cont=None,L=0,R2=None,wk='const',wv=SW,lE=None,lcont=None,lL=None,lR2=None,round_=False,hcut=False):
    cp=line(aE,cont,L,R2); cr=rib(cp,W(wk,wv))
    lp=line(lE if lE is not None else aE,lcont if lcont is not None else cont,lL if lL is not None else L,lR2 if lR2 is not None else R2)
    li=af.scale(rib(lp,W(wk,wv)),-1,1,origin=(0,0))
    if round_:
        cr=cr.union(Point(*cp[-1]).buffer(SW/2,resolution=64)); li=li.union(Point(-lp[-1][0],lp[-1][1]).buffer(SW/2,resolution=64))
    if hcut:
        for g in ('c','l'):
            e=cp[-1] if g=='c' else (-lp[-1][0],lp[-1][1])
            clip=box(e[0]-40,e[1]-60,e[0]+40,e[1]).difference(Point(0,0).buffer(R-30))
            if g=='c': cr=cr.difference(clip.intersection(box(-400,-400,-60,400)))
            else: li=li.difference(clip.intersection(box(60,-400,400,400)))
    k=Point(0,TY).buffer(27.88,resolution=128); cr=cr.difference(k); li=li.difference(k)
    li=li.difference(cr.buffer(10,join_style=2).intersection(Point(0,BY).buffer(60)))
    cut=wings(-8,26,14,28,75); cr=cr.difference(cut); li=li.difference(cut)
    return [(cr,'a'),(li,'b'),(Point(0,TY).buffer(17,resolution=128),'b')]

def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<2: continue
        for r in [p.exterior,*p.interiors]:
            d.append('M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in list(r.coords)[:-1])+'Z')
    return ' '.join(d)
def at(pts,dist_from_end):
    # ponto e tangente a uma distancia do fim
    acc=0
    for i in range(len(pts)-1,0,-1):
        seg=math.dist(pts[i],pts[i-1])
        if acc+seg>=dist_from_end:
            u=(dist_from_end-acc)/seg; p=(pts[i][0]+(pts[i-1][0]-pts[i][0])*u,pts[i][1]+(pts[i-1][1]-pts[i][1])*u)
            dx,dy=pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]; l=math.hypot(dx,dy); return p,(dx/l,dy/l)
        acc+=seg
    return pts[0],(1,0)
def feat(kind,p,t,w=SW):
    n=(-t[1],t[0]); g=[]
    if kind=='talao':
        a=(p[0]+n[0]*(w/2+3),p[1]+n[1]*(w/2+3)); b=(p[0]-n[0]*(w/2+3),p[1]-n[1]*(w/2+3))
        return LineString([a,b]).buffer(3.2,cap_style=2)
    if kind=='picote':
        return unary_union([Point(p[0]+n[0]*k,p[1]+n[1]*k).buffer(3.2,resolution=32) for k in (-10,0,10)])
    if kind=='entalhe':
        return unary_union([Point(p[0]+n[0]*s*w/2,p[1]+n[1]*s*w/2).buffer(7.5,resolution=48) for s in (-1,1)])
    if kind=='entalhe_picote':
        return unary_union([feat('entalhe',p,t,w),Point(p[0],p[1]).buffer(2.6,resolution=32)])
def tailpts(kw):
    cp=line(kw.get('aE',180),kw.get('cont'),kw.get('L',0),kw.get('R2'))
    return cp,[(-x,y) for x,y in cp]
def build(kw,kind=None,d=26,dash=False):
    L=make(**kw); cr,li,dot=L[0][0],L[1][0],L[2][0]
    cp,lp=tailpts(kw)
    if kind:
        for pts,side in ((cp,'c'),(lp,'l')):
            p,t=at(pts,d); g=feat(kind,p,t)
            if side=='c': cr=cr.difference(g)
            else: li=li.difference(g)
    if dash:
        for pts,side in ((cp,'c'),(lp,'l')):
            for dd in dash:
                p,t=at(pts,dd); n=(-t[1],t[0]); g=LineString([(p[0]+n[0]*30,p[1]+n[1]*30),(p[0]-n[0]*30,p[1]-n[1]*30)]).buffer(4,cap_style=2)
                if side=='c': cr=cr.difference(g)
                else: li=li.difference(g)
    return [(cr,'a'),(li,'b'),(dot,'b')]

if __name__=='__main__':
    import sys
    out=sys.argv[1] if len(sys.argv)>1 else '.'
    os.makedirs(out,exist_ok=True)
    B9=dict(aE=70,cont=1,L=60)
    L=build(B9,'talao',26)
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -130 400 260">'
        if kk=='escuro': s+=f'<rect x="-200" y="-130" width="400" height="260" fill="{p["bg"]}"/>'
        for g,c in L: s+=f'<path fill="{p[c]}" d="{path(g)}"/>'
        s+='</svg>'
        if kk=='escuro': open(f'{out}/simbolo-aviao-{kk}.svg','w').write(s)
        s2=s.replace(f'<rect x="-200" y="-130" width="400" height="260" fill="{p["bg"]}"/>','')
        open(f'{out}/simbolo-aviao-{kk}-transparente.svg','w').write(s2)
    print('ok',out)
