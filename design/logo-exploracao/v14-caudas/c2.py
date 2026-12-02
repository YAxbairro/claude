exec(open('../v12-aviao-negativo/n.py').read().split("V={")[0])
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
V=[dict(),                                          # 1 original
   dict(aE=150),                                    # 2 mais curtas
   dict(aE=125),                                    # 3 curtas
   dict(aE=100),                                    # 4 so ate ao fundo
   dict(wk='taper',wv=1),                           # 5 afilam
   dict(aE=150,wk='taper',wv=1.4),                  # 6 curtas e afiladas
   dict(aE=90,cont=1,L=80),                         # 7 horizonte (reta)
   dict(aE=90,cont=1,L=80,wk='taper',wv=1.2),       # 8 horizonte a afilar
   dict(aE=70,cont=1,L=60),                         # 9 rasto para baixo
   dict(aE=110,cont=1,L=70),                        # 10 reta a subir
   dict(aE=110,cont=1,L=90,R2=-150),                # 11 em S (swoosh)
   dict(aE=150,round_=True),                        # 12 pontas redondas
   dict(wk='thin',wv=20),                           # 13 caudas finas
   dict(aE=150,wk='thin',wv=20),                    # 14 finas e curtas
   dict(aE=180,lE=120),                             # 15 creme longa, lima curta
   dict(aE=120,lE=180),                             # 16 lima longa, creme curta
   dict(aE=150,hcut=True),                          # 17 curtas, corte horizontal
   dict(aE=110,cont=1,L=70,wk='taper',wv=1.2),      # 18 reta a subir, afila
   dict(aE=110,cont=1,L=90,R2=-150,wk='taper',wv=1),# 19 swoosh a afilar
   dict(aE=90,cont=1,L=40),                         # 20 base curta
]
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<2: continue
        for r in [p.exterior,*p.interiors]:
            d.append('M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in list(r.coords)[:-1])+'Z')
    return ' '.join(d)
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
for i,kw in enumerate(V,1):
    L=make(**kw)
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -130 400 260"><rect x="-200" y="-130" width="400" height="260" fill="{p["bg"]}"/>'
        for g,c in L: s+=f'<path fill="{p[c]}" d="{path(g)}"/>'
        open(f'svg/{i:02d}-{kk}.svg','w').write(s+'</svg>')
