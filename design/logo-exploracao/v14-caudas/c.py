exec(open('../v12-aviao-negativo/n.py').read().split("V={")[0])
def rib(c,a0,a1,wf,n=500):
    o=[];i=[]
    for k in range(n+1):
        a=a0+(a1-a0)*k/n; w=max(wf(a),0.3)
        o.append(pt(c,R+w/2,a)); i.append(pt(c,R-w/2,a))
    return Polygon(o+i[::-1]).buffer(0)
def endcut(g,p,ang,keep):
    t=math.radians(ang); d=(math.cos(t),math.sin(t)); n=(-d[1],d[0]); big=400
    hp=Polygon([(p[0]-d[0]*big,p[1]-d[1]*big),(p[0]+d[0]*big,p[1]+d[1]*big),(p[0]+d[0]*big+n[0]*big,p[1]+d[1]*big+n[1]*big),(p[0]-d[0]*big+n[0]*big,p[1]-d[1]*big+n[1]*big)])
    if not hp.contains(Point(*keep)): hp=af.rotate(hp,180,origin=p)
    return g.intersection(hp.union(Point(*keep).buffer(0)).union(box(-400,-400,400,400).difference(Point(*p).buffer(40))))
def tail(cE=180,lS=0,taper=0,cut=None,w=SW,round_=False,cw=None,lw=None):
    """cE: angulo final do creme (180=original); lS: angulo inicial da lima (0=original)"""
    cw=cw or w; lw=lw or w
    def wc(a):
        base=SW if a<=90 else cw
        if taper and a>90: base=base*max(0,1-(a-90)/(cE-90))**taper if cE>90 else base
        return base
    def wl(a):
        base=SW if a>=90 else lw
        if taper and a<90: base=base*max(0,1-(90-a)/(90-lS))**taper if lS<90 else base
        return base
    cr=rib((-D,0),-53.84,cE,wc); li=rib((D,0),lS,233.84,wl)
    k=Point(0,TY).buffer(27.88,resolution=128)
    cr=cr.difference(k); li=li.difference(k)
    li=li.difference(cr.buffer(10,join_style=2).intersection(Point(0,BY).buffer(60)))
    cut_=wings(-8,26,14,28,75); cr=cr.difference(cut_); li=li.difference(cut_)
    pc=pt((-D,0),R,cE); pl=pt((D,0),R,lS)
    if round_:
        if cE<175: cr=cr.union(Point(*pc).buffer(cw/2,resolution=64))
        li=li.union(Point(*pl).buffer(lw/2,resolution=64))
    if cut is not None:
        # cut: angulo da linha de corte (graus); para a lima espelhado
        cr=cr.difference(Point(*pc).buffer(60).difference(endcut(Point(*pc).buffer(60),pc,cut,pt((-D,0),R,cE-25))))
        li=li.difference(Point(*pl).buffer(60).difference(endcut(Point(*pl).buffer(60),pl,180-cut,pt((D,0),R,lS+25))))
    return [(cr,'a'),(li,'b'),(Point(0,TY).buffer(17,resolution=128),'b')]
V=[dict(),                               # 1 original (referencia)
   dict(cE=150,lS=30),                   # 2 mais curtas
   dict(cE=125,lS=55),                   # 3 curtas
   dict(cE=105,lS=75),                   # 4 so ate ao cruzamento
   dict(taper=1),                        # 5 afilam (rasto)
   dict(cE=150,lS=30,taper=1),           # 6 curtas e afiladas
   dict(cE=125,lS=55,taper=.8),          # 7 rasto curto
   dict(cE=150,lS=30,cut=0),             # 8 curtas, corte horizontal
   dict(cE=140,lS=40,cut=90),            # 9 curtas, corte vertical
   dict(cE=150,lS=30,cut=28),            # 10 corte no angulo das asas
   dict(cE=135,lS=45,cut=-28),           # 11 corte inverso
   dict(cE=150,lS=30,round_=True),       # 12 pontas redondas
   dict(cw=22,lw=22),                    # 13 caudas mais finas
   dict(cE=150,lS=30,cw=22,lw=22),       # 14 finas e curtas
   dict(cE=180,lS=60),                   # 15 creme longa, lima curta
   dict(cE=120,lS=0),                    # 16 lima longa, creme curta
   dict(cE=150,lS=30,cw=22,lw=22,taper=1), # 17 finas a afilar
   dict(cE=165,lS=15),                   # 18 ligeiramente curtas
   dict(cE=125,lS=55,cut=0),             # 19 curtas, corte horizontal
   dict(cE=150,lS=30,taper=2.2),         # 20 afiladas em ponta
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
    L=tail(**kw)
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -130 400 260"><rect x="-200" y="-130" width="400" height="260" fill="{p["bg"]}"/>'
        for g,c in L: s+=f'<path fill="{p[c]}" d="{path(g)}"/>'
        open(f'svg/{i:02d}-{kk}.svg','w').write(s+'</svg>')
