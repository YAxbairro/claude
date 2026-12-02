import math, re, sys
N='#012776'; L='#ECFA4D'; CR='#FCF5E2'
src=open('/home/user/claude/materiais/00-logo/logo-horizontal-claro.svg').read()
WM=re.search(r'<g transform="translate\(502\.0,80\.0\)">.*?</g>', src, re.S).group(0)
WM=WM.replace('translate(502.0,80.0)','translate(0,0)')

def cr(pts, n=40):
    P=[pts[0]]+pts+[pts[-1]]; out=[]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(n):
            t=k/n; t2=t*t; t3=t2*t
            out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    out.append(pts[-1]); return out
def arcpts(cx,cy,R,a0,a1,n=120):
    return [(cx+R*math.cos(math.radians(a0+(a1-a0)*i/n)), cy+R*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def ribbon(pts,wf):
    # arc-length param
    d=[0]
    for i in range(1,len(pts)): d.append(d[-1]+math.dist(pts[i],pts[i-1]))
    Lt=d[-1]; A=[];B=[]
    for i,p in enumerate(pts):
        a=pts[max(i-1,0)]; b=pts[min(i+1,len(pts)-1)]
        dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1
        nx,ny=-dy/l,dx/l; w=wf(d[i]/Lt)/2
        A.append((p[0]+nx*w,p[1]+ny*w)); B.append((p[0]-nx*w,p[1]-ny*w))
    poly=A+B[::-1]
    return 'M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in poly)+'Z'
def lin(*kp):
    def f(t):
        for (t0,v0),(t1,v1) in zip(kp,kp[1:]):
            if t<=t1: return v0+(v1-v0)*(t-t0)/(t1-t0 or 1)
        return kp[-1][1]
    return f

# local frame: nose -> +x ; rotated -35deg at the end
FUS=cr([(104,0),(40,0),(-25,5),(-75,24),(-112,50),(-136,36),(-138,4),(-118,-26),(-92,-42)],50)
def variant(kind):
    if kind=='A':   # caligráfico (como a referência)
        fw=lin((0,28),(.32,30),(.55,36),(.8,16),(1,3)); ww=lin((0,12),(.5,30),(1,12)); dot=15
    elif kind=='B': # traço uniforme, pontas retas (ADN do logo)
        fw=lambda t:26; ww=lambda t:26; dot=13
    else:           # híbrido: uniforme, só o rasto afina
        fw=lin((0,26),(.55,26),(1,5)); ww=lambda t:26; dot=13
    wing=arcpts(-48,0,98,-68,68)
    return ribbon(FUS,fw), ribbon(wing,ww), dot

def symbol(kind, fc, wc, dc, bg, tr):
    f,w,dot=variant(kind)
    g=6 if kind!='A' else 6
    gap=ribbon(arcpts(-48,0,98,-20,20),lambda t:(26 if kind!='A' else 30)+2*g)
    return (f'<g transform="{tr} rotate(-35)"><path d="{f}" fill="{fc}"/>'
            f'<path d="{gap}" fill="{bg}"/><path d="{w}" fill="{wc}"/>'
            f'<circle cx="{104+8+dot}" cy="0" r="{dot}" fill="{dc}"/></g>')

def svg(kind, mode, lock=False):
    if mode=='cor': fc,wc,dc,bg,wmc=CR,L,L,N,(CR,L)
    else: fc=wc=dc='#000'; bg='#fff'; wmc=('#000','#000')
    if not lock:
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><rect width="320" height="320" fill="{bg}"/>{symbol(kind,fc,wc,dc,bg,"translate(168 158)")}</svg>'
    wm=WM
    cols=re.findall(r'fill="(#[0-9A-Fa-f]{6})"',wm)
    wm=re.sub(r'#012776',wmc[0],wm); wm=re.sub(r'#36659E',wmc[1],wm)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1140 468"><rect width="1140" height="468" fill="{bg}"/>'
            f'{symbol(kind,fc,wc,dc,bg,"translate(250 236) scale(1.22)")}<g transform="translate(502 80)">{wm}</g></svg>')

for k in 'ABC':
    for m in ('cor','pb'):
        open(f'{k}-{m}.svg','w').write(svg(k,m))
    open(f'{k}-lockup.svg','w').write(svg(k,'cor',True))
