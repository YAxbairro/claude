import math, os, sys
from mark import arc, mask, N, B3, L, CR
def mk(tag, r=100, k=1.18, sw=34, g=10, cap='butt', dotr=0.5, knockr=0.82, endA=180, endB=0,
       over='A', ca=N, cb=B3, dc=B3, dotdy=0):
    d=r*k; ax,bx=-d/2,d/2; h=math.sqrt(r*r-(d/2)**2); th=math.degrees(math.atan2(h,d/2))
    dot=(0,-h+dotdy)
    knock=f'<circle cx="0" cy="{dot[1]:.2f}" r="{sw*knockr:.2f}" fill="black"/>'
    if over=='A':
        cut=f'<path d="{arc(ax,0,r,th-24,th+24)}" fill="none" stroke="black" stroke-width="{sw+2*g}"/>'
        ma,mb=knock,knock+cut
    else:
        cut=f'<path d="{arc(bx,0,r,180-th-24,180-th+24)}" fill="none" stroke="black" stroke-width="{sw+2*g}"/>'
        ma,mb=knock+cut,knock
    s='<defs>'+mask('a'+tag,ma)+mask('b'+tag,mb)+'</defs>'
    s+=f'<path d="{arc(ax,0,r,-th,endA)}" fill="none" stroke="{ca}" stroke-width="{sw}" stroke-linecap="{cap}" mask="url(#a{tag})"/>'
    s+=f'<path d="{arc(bx,0,r,endB,180+th)}" fill="none" stroke="{cb}" stroke-width="{sw}" stroke-linecap="{cap}" mask="url(#b{tag})"/>'
    s+=f'<circle cx="0" cy="{dot[1]:.2f}" r="{sw*dotr:.2f}" fill="{dc}"/>'
    bb=(-d/2-r-sw/2, dot[1]-sw*max(dotr,knockr), d/2+r+sw/2, r+sw/2)
    return s,bb
V=[
 ('B · base', {}),
 ('Pontas redondas', dict(cap='round')),
 ('Traço mais fino', dict(sw=26, cap='round')),
 ('Ponto maior', dict(cap='round', dotr=0.68, knockr=1.0)),
 ('Arcos mais curtos', dict(cap='round', endA=160, endB=20)),
 ('Anéis mais juntos', dict(cap='round', k=1.0)),
 ('Anéis mais abertos', dict(cap='round', k=1.34)),
 ('Diáspora por cima', dict(cap='round', over='B')),
 ('Ponto lima', dict(cap='round', dc=L)),
 ('Uma só cor', dict(cap='round', cb=N, dc=N)),
]
S=420; cols=5
out=f'<svg xmlns="http://www.w3.org/2000/svg" width="{S*cols}" height="{S*2+40}"><rect width="100%" height="100%" fill="white"/>'
for i,(name,kw) in enumerate(V):
    x,y=(i%cols)*S,(i//cols)*(S+20)
    body,bb=mk(str(i),**kw); w,h=bb[2]-bb[0],bb[3]-bb[1]; sc=min(290/w,250/h); cx,cy=(bb[0]+bb[2])/2,(bb[1]+bb[3])/2
    out+=f'<g transform="translate({x},{y})"><rect x="6" y="6" width="{S-12}" height="{S-12}" rx="10" fill="{CR}"/>'
    out+=f'<g transform="translate({S/2-cx*sc},{S/2-6-cy*sc}) scale({sc:.3f})">{body}</g>'
    # small-size test
    out+=f'<g transform="translate({S-60},{S-58}) scale(0.13)">{mk("s"+str(i),**kw)[0]}</g>'
    out+=f'<text x="26" y="48" font-family="Inter" font-weight="800" font-size="30" fill="{N}">{i+1:02d}</text>'
    out+=f'<text x="26" y="{S-34}" font-family="Inter" font-weight="600" font-size="20" fill="{N}">{name}</text></g>'
open('var.svg','w').write(out+'</svg>')
