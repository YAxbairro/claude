exec(open('o.py').read().split("shutil.rmtree")[0])
def cline(d,r,th1,L,R2=None,th0=None):
    """linha central do arco creme: circulo centro (-d,0), sentido horario, desde o topo ate th1, depois asa tangente de comprimento L (reta ou arco R2)"""
    ty=-math.sqrt(r*r-d*d); a0=math.degrees(math.atan2(ty,d))
    pts=arc(-d,0,r,r,a0,th1)
    x,y=pts[-1]; t=math.radians(th1); dx,dy=-math.sin(t),math.cos(t)
    if not L: return pts,ty
    if R2 is None:
        pts+= [(x+dx*L*i/40,y+dy*L*i/40) for i in range(1,41)]
    else:
        # continua a rodar no mesmo sentido com raio R2
        cx,cy=x-R2*math.cos(t),y-R2*math.sin(t)
        span=math.degrees(L/abs(R2))*(1 if R2>0 else -1)
        rr=abs(R2)
        if R2<0: cx,cy=x+rr*math.cos(t),y+rr*math.sin(t); base=th1+180
        else: base=th1
        pts+=arc(cx,cy,rr,rr,base,base+span)[1:]
    return pts,ty
def mk(d=40,r=62,th1=115,L=110,R2=None,sw=30,kn=None,dot=None,taper=False):
    pts,ty=cline(d,r,th1,L,R2)
    cream=LineString(pts).buffer(sw/2,cap_style=2,join_style=1)
    if taper:
        tip=Point(pts[-1]); cream=cream.difference(LineString(pts[-8:]).buffer(sw/2+2).difference(LineString(pts).buffer(sw*0.2)).intersection(tip.buffer(L*0.5)))
    lime=af.scale(cream,-1,1,origin=(0,0))
    by=math.sqrt(r*r-d*d)
    a1=math.degrees(math.atan2(by,d))
    seg=LineString(arc(-d,0,r,r,a1-30,a1+30)).buffer(sw/2+sw*0.3)
    lime=lime.difference(seg)
    kn=kn or sw*0.82; dot=dot or sw*0.5
    k=Point(0,ty).buffer(kn,resolution=64)
    return cream.difference(k),lime.difference(k),Point(0,ty).buffer(dot,resolution=64)
shutil.rmtree('svg',ignore_errors=True); os.makedirs('svg')
out('00',sym())
out('01',mk(d=50,r=80,sw=32,th1=112,L=80))                      # perto do original, asas curtas em V
out('02',mk(d=46,r=72,sw=30,th1=100,L=120,R2=300))              # gaivota
out('03',mk(d=46,r=72,sw=30,th1=108,L=110))                     # asas retas, diedro
out('04',mk(d=46,r=72,sw=30,th1=96,L=120,R2=-420))              # asas planas
out('05',T(mk(d=46,r=72,sw=30,th1=100,L=120,R2=300),rot(-12)))  # gaivota a inclinar
out('06',mk(d=46,r=72,sw=30,th1=95,L=130,R2=200))               # gaivota acentuada
out('07',T(mk(d=50,r=80,sw=32,th1=112,L=80),rot(-15)))          # perto do original, a inclinar
out('08',mk(d=40,r=66,sw=28,th1=120,L=100))                     # V mais aberto
