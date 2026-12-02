exec(open('../v12-aviao-negativo/n.py').read().split("V={")[0])
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<2: continue
        for r in [p.exterior,*p.interiors]:
            d.append('M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in list(r.coords)[:-1])+'Z')
    return ' '.join(d)
CEN={-1:(D,0),1:(-D,0)}   # lado esquerdo corta a lima (centro +D), direito corta o creme (centro -D)
def cutp(side,y0=-6,s=25,w=10,depth=1.0,shape='band',outer=False,L=90):
    t=math.radians(s); d=(side*math.cos(t),math.sin(t)); n=(-d[1],d[0])
    w0,w1=(w,w) if shape=='band' else ((w,w*0.25) if shape=='wedge' else (w*0.4,w*1.4))
    p0=(0,y0)
    q=lambda p,dd,k:(p[0]+dd[0]*k,p[1]+dd[1]*k)
    poly=Polygon([q(p0,n,w0/2),q(q(p0,d,L),n,w1/2),q(q(p0,d,L),n,-w1/2),q(p0,n,-w0/2)])
    c=CEN[side]
    zone=Point(*c).buffer(R+SW/2+2).difference(Point(*c).buffer(R-SW/2-40)).intersection(box(-120,-60,120,45))
    if depth<1:
        if outer: zone=zone.difference(Point(*c).buffer(R+SW/2-SW*depth))
        else: zone=zone.intersection(Point(*c).buffer(R-SW/2+SW*depth))
    return poly.intersection(zone)
def mk(cuts,ends=None):
    cr,li,dot=base()
    for c in cuts:
        g=cutp(**c); cr=cr.difference(g); li=li.difference(g)
    if ends is not None:
        t=math.radians(ends)
        for side in (-1,1):
            p=(side*(D+R),0); d=(side*math.cos(t),math.sin(t)); n=(d[1],-d[0]) if side<0 else (-d[1],d[0]); big=300
            hp=Polygon([(p[0]-d[0]*big,p[1]-d[1]*big),(p[0]+d[0]*big,p[1]+d[1]*big),(p[0]+d[0]*big+n[0]*big,p[1]+d[1]*big+n[1]*big),(p[0]-d[0]*big+n[0]*big,p[1]-d[1]*big+n[1]*big)])
            if hp.contains(Point(p[0],p[1]+40)): hp=af.rotate(hp,180,origin=p)
            hp=hp.intersection(Point(*p).buffer(45))
            if side<0: cr=cr.difference(hp)
            else: li=li.difference(hp)
    return [(cr,'a'),(li,'b'),(dot,'b')]
B=lambda **k:[dict(side=-1,**k),dict(side=1,**k)]
V=[B(),                                   #1 corte fino, atravessa
   B(depth=.5),                           #2 entalhe a meio
   B(y0=0,s=0),                           #3 horizontal
   B(y0=0,s=0,depth=.5),                  #4 horizontal, entalhe
   B(w=22,shape='wedge',s=30),            #5 cunha
   B(w=24,shape='wedge',s=30,depth=.6),   #6 cunha curta
   [dict(side=-1,w=12)],                  #7 so asa esquerda
   [dict(side=1,w=12)],                   #8 so asa direita
   B(y0=-22,s=35),                        #9 asas mais a frente
   B(y0=10,s=15),                         #10 asas mais atras
   B(s=-12,y0=4),                         #11 asas para cima
   B(shape='rev',w=12,s=25),              #12 abre para a ponta
   B(w=26,shape='wedge',depth=.38,s=28),  #13 so um V no interior
   B(w=16,s=20),                          #14 corte forte
   B(w=6,s=25),                           #15 corte fio
   B(depth=.5,outer=True),                #16 entalhe por fora
   [dict(side=-1),dict(side=1,depth=.5)], #17 assimetrico
   B(s=45,y0=-14),                        #18 muito recuadas
   B(w=10,s=25,depth=.7),                 #19 quase atravessa
   B()]                                   #20 + pontas no angulo

shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
for i,cuts in enumerate(V,1):
    L=mk(cuts,ends=25 if i==20 else None)
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -130 400 260"><rect x="-200" y="-130" width="400" height="260" fill="{p["bg"]}"/>'
        for g,c in L: s+=f'<path fill="{p[c]}" d="{path(g)}"/>'
        open(f'svg/{i:02d}-{kk}.svg','w').write(s+'</svg>')
