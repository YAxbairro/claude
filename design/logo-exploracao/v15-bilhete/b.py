exec(open('../v14-caudas/c2.py').read().split("V=[")[0])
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
B4=dict(aE=100); B8=dict(aE=90,cont=1,L=80,wk='taper',wv=1.2); B9=dict(aE=70,cont=1,L=60)
V=[]
for nm,b,dist in (('4',B4,24),('8',B8,46),('9',B9,26)):
    V+=[(nm,'base',b,None,dist,False),(nm,'talão',b,'talao',dist,False),(nm,'picotado',b,'picote',dist,False),(nm,'entalhe de bilhete',b,'entalhe',dist,False),(nm,'entalhe + picote',b,'entalhe_picote',dist,False)]
V+=[('8','rota tracejada',B8,None,0,(20,40,60)),('9','rota tracejada',B9,None,0,(16,34))]
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg'); meta=[]
for i,(nm,lab,b,k,dist,dash) in enumerate(V,1):
    L=build(b,k,dist,dash); meta.append(f'{nm} · {lab}')
    for kk,p in PAL.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -130 400 260"><rect x="-200" y="-130" width="400" height="260" fill="{p["bg"]}"/>'
        for g,c in L: s+=f'<path fill="{p[c]}" d="{path(g)}"/>'
        open(f'svg/{i:02d}-{kk}.svg','w').write(s+'</svg>')
open('meta.txt','w').write('\n'.join(meta))
