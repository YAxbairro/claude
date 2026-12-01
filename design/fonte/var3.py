import math
from mark import N, B3, L, CR
SKY='#6E98E8'
def M(id_, inner):
    return f'<mask id="{id_}" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1800" height="1800"><rect x="-600" y="-600" width="1800" height="1800" fill="white"/>{inner}</mask>'
def ring(cx,r,s,e,wf,n=120):
    span=(e-s)%360; o=[]; i_=[]
    for j in range(n+1):
        u=j/n; t=s+span*u; a=math.radians(t); w=wf(t,u)
        o.append((cx+(r+w/2)*math.cos(a),(r+w/2)*math.sin(a))); i_.append((cx+(r-w/2)*math.cos(a),(r-w/2)*math.sin(a)))
    return 'M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in o+i_[::-1])+'Z'
def star(cx,cy,R,ri=0.45):
    p=[]
    for k in range(10):
        a=math.radians(-90+36*k); rr=R if k%2==0 else R*ri; p.append(f'{cx+rr*math.cos(a):.2f},{cy+rr*math.sin(a):.2f}')
    return 'M'+' L'.join(p)+'Z'
def pin(cx,ty,R):
    cy=ty-R*1.9; D=ty-cy; b=math.acos(R/D)
    px,py=R*math.sin(b),cy+R*math.cos(b)
    return f'M{cx},{ty} L{cx+px:.2f},{py:.2f} A{R},{R} 0 1 0 {cx-px:.2f},{py:.2f} Z', cy
def mk(tag, r=100, k=1.18, sw=34, g=10, ca=N, cb=B3, dc=B3, wmax=1.35, wmin=0.35, prof='bottom',
       endA=180, endB=0, dot='dot', dotr=0.42, knockr=0.7, routes=False, seed=None):
    d=r*k; ax,bx=-d/2,d/2; h=math.sqrt(r*r-(d/2)**2); th=math.degrees(math.atan2(h,d/2))
    def wf(t,u):
        if prof=='bottom': f=((math.cos(math.radians(t-90))+1)/2)**1.4
        else: f=math.sin(math.pi*u)**0.9
        return sw*(wmin+(wmax-wmin)*f)
    knock=f'<circle cx="0" cy="{-h:.2f}" r="{sw*knockr:.2f}" fill="black"/>'
    # cut where A passes over B at the bottom crossing
    cut=f'<path d="{ring(ax,r,th-22,th+22,lambda t,u: wf(t,0.5)+2*g)}" fill="black"/>'
    s='<defs>'+M('a'+tag,knock)+M('b'+tag,knock+cut)
    s+=f'<clipPath id="c{tag}"><circle cx="{ax}" cy="0" r="{r-sw*0.55:.1f}"/></clipPath></defs>'
    b=''
    if seed:
        b+=f'<g clip-path="url(#c{tag})"><circle cx="{bx}" cy="0" r="{r-sw*0.55:.1f}" fill="{seed}" mask="url(#a{tag})"/></g>'
    A=(ax,-th,endA); B=(bx,endB,180+th)
    for (cx,s0,s1),col,m in [(A,ca,'a'+tag),(B,cb,'b'+tag)]:
        if routes:
            for off in (-sw*0.42, sw*0.42):
                b+=f'<path d="{ring(cx,r+off,s0,s1,lambda t,u: wf(t,u)*0.42)}" fill="{col}" mask="url(#{m})"/>'
        else:
            b+=f'<path d="{ring(cx,r,s0,s1,wf)}" fill="{col}" mask="url(#{m})"/>'
    if dot=='dot': b+=f'<circle cx="0" cy="{-h:.2f}" r="{sw*dotr:.2f}" fill="{dc}"/>'
    elif dot=='star': b+=f'<path d="{star(0,-h-4,sw*0.78)}" fill="{dc}"/>'
    elif dot=='pin':
        p,cy=pin(0,-h+sw*0.15,sw*0.55); b+=f'<path d="{p}" fill="{dc}"/><circle cx="0" cy="{cy:.2f}" r="{sw*0.22:.2f}" fill="{CR}"/>'
    return s+b
V=[
 ('03 · como escolheste', {}, None),
 ('Pincel · mais contraste', dict(wmax=1.7, wmin=0.12), None),
 ('Pontas afiadas', dict(prof='mid', wmax=1.5, wmin=0.08), None),
 ('Voo · a diáspora que parte e volta', dict(prof='mid', wmax=1.5, wmin=0.05, endA=226, endB=-46), None),
 ('Bandeira · ponto vira estrela', dict(dot='star', dc='#E3A500', knockr=1.0), None),
 ('Local · ponto vira pin', dict(dot='pin', knockr=1.05), None),
 ('Rotas · cada arco em 2 linhas', dict(routes=True, wmax=1.6, wmin=0.4), None),
 ('Semente · o encontro gera fruto', dict(seed=L), None),
 ('Uma cor + ponto lima', dict(cb=N, dc=L, dotr=0.5), None),
 ('Avatar / ícone', dict(ca=CR, cb=SKY, dc=L), N),
]
S=420; cols=5
out=f'<svg xmlns="http://www.w3.org/2000/svg" width="{S*cols}" height="{S*2+20}"><rect width="100%" height="100%" fill="white"/>'
for i,(name,kw,bg) in enumerate(V):
    x,y=(i%cols)*S,(i//cols)*(S+20)
    sc=0.86 if not bg else 0.62
    out+=f'<g transform="translate({x},{y})"><rect x="6" y="6" width="{S-12}" height="{S-12}" rx="10" fill="{CR}"/>'
    if bg: out+=f'<circle cx="{S/2}" cy="{S/2-6}" r="140" fill="{bg}"/>'
    out+=f'<g transform="translate({S/2},{S/2+(-6-14*sc if bg else 8)}) scale({sc})">{mk(str(i),**kw)}</g>'
    out+=f'<text x="26" y="48" font-family="Inter" font-weight="800" font-size="30" fill="{N}">{i+1:02d}</text>'
    out+=f'<text x="26" y="{S-30}" font-family="Inter" font-weight="600" font-size="19" fill="{N}">{name}</text></g>'
open('var3.svg','w').write(out+'</svg>')
