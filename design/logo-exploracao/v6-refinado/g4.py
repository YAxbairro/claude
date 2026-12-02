exec(open('g.py').read().split('# ---------- conceitos ----------')[0])
import math, os, shutil
G=6
def ves(h,w,cx=0,cy=0):
    a=w/2; b=h/2; R=(b*b+a*a)/(2*a); d=R-a
    return C(cx-d,cy,R).intersection(C(cx+d,cy,R))
def wing(span,depth,t0,t1,cy):
    hs=span/2; R=(hs*hs+depth*depth)/(2*depth)
    o=C(0,cy+R,R)
    # circulo interior: espessura t0 ao centro, t1 nas pontas
    yo=cy+depth                     # y do arco exterior nas pontas
    # procurar R2,c2: c2-R2 = cy+t0 ; dist((hs,yo+t1),(0,c2)) = R2
    Y=yo+t1; a=cy+t0
    # (hs)^2 + (Y-c2)^2 = (c2-a)^2  -> hs^2 + Y^2 -2Yc2 = a^2 - 2ac2
    c2=(hs*hs+Y*Y-a*a)/(2*(Y-a)); R2=c2-a
    band=o.difference(C(0,c2,R2)).intersection(box(-hs,-400,hs,400))
    return band
def plane():
    fus=ves(204,30,0,0)
    w=wing(204,34,34,16,-26)
    tl=wing(78,12,16,8,62)
    return rnd(unary_union([fus,w,tl]),1.2)

def b1(p):  # Duas margens (circulo)
    pl=sc(plane(),.8)
    rest=C(0,0,100).difference(unary_union([pl.buffer(G,join_style=2),box(-G/2,-200,G/2,200)]))
    L=[q for q in rest.geoms if q.centroid.x<0]; R=[q for q in rest.geoms if q.centroid.x>0]
    return [(unary_union(L),p['a']),(unary_union(R),p['b'])]

def b2(p):  # Dois circulos (do logo original) com aviao no encontro
    pl=mv(sc(plane(),.72),0,-4)
    d=40; r=80
    Lc=C(-d,0,r); Rc=C(d,0,r)
    cut=unary_union([pl.buffer(G,join_style=2),box(-G/2,-200,G/2,200)])
    L=Lc.difference(box(0,-200,200,200)).difference(cut)
    R=Rc.difference(box(-200,-200,0,200)).difference(cut)
    return [(L,p['a']),(R,p['b'])]

def b3(p):  # Descolagem
    pl=mv(rot(sc(plane(),.6),45),22,-30)
    cr=C(-10,-150,190).difference(C(-2,-168,190)).intersection(box(-200,-200,200,200))
    cr=cr.difference(pl.buffer(G))
    return [(pl,p['a']),(cr,p['b'])]

def b6(p):  # C + D com aviao ao centro
    pl=sc(plane(),.86)
    Cc=C(0,0,100).difference(C(0,0,62)).intersection(box(-200,-200,-G/2-24,200))
    D=C(0,0,100).intersection(box(24+G/2,-200,200,200))
    stem=box(-24,-100,24,100)
    D=unary_union([D]).difference(pl.buffer(G,join_style=2))
    Cc=Cc.difference(pl.buffer(G,join_style=2))
    return [(Cc,p['a']),(D,p['a']),(pl,p['b'])]

def b4(p):  # Bilhete
    t=rnd(box(-104,-64,104,64),16)
    nx=50
    t=t.difference(C(nx,-64,14)).difference(C(nx,64,14))
    pl=mv(rot(sc(plane(),.6),90),-24,0)
    main=t.intersection(box(-120,-80,nx-G/2,80)).difference(pl)
    stub=t.intersection(box(nx+G/2,-80,120,80))
    return [(main,p['a']),(stub,p['b'])]

def b5(p):  # Aviao solido simples
    pl=rot(plane(),45)
    return [(pl,p['a'])]

CON=[('A','Entre margens',b2),('B','Duas metades',b1),('C','Bilhete',b4)]
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
for n,name,f in CON:
    for k,p in PAL.items():
        open(f'svg/{n}-{k}.svg','w').write(svg(f(p),p['bg']))
