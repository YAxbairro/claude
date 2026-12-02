import math,re
N='#012776';L='#ECFA4D';CR='#FCF5E2'
src2=open('/home/user/claude/materiais/00-logo/logo-horizontal-claro.svg').read()
WM=re.search(r'<g transform="translate\(502\.0,80\.0\)">.*?</g>', src2, re.S).group(0).replace('translate(502.0,80.0)','translate(0,0)')
R,SW,D=100,34,118; H=math.sqrt(R*R-(D/2)**2)
def P(cx,a): return (cx+R*math.cos(math.radians(a)), R*math.sin(math.radians(a)))
def arc(cx,a0,a1):
    x0,y0=P(cx,a0);x1,y1=P(cx,a1);return f'M{x0:.2f},{y0:.2f} A{R},{R} 0 {1 if a1-a0>180 else 0} 1 {x1:.2f},{y1:.2f}'
def sym(v,cc,cl,cd,bg,tag):
    th=math.degrees(math.atan2(H,D/2)); e=-16; g=SW*10/34; sy=v.get('sy',1)
    cream=arc(D/2,180-th-e,360); lime=arc(-D/2,180,360+th+e)
    over=arc(-D/2,360+th-14,360+th+e)
    arcs=(f'<path d="{cream}" stroke="{cc}" stroke-width="{SW}" fill="none"/>'
          f'<path d="{over}" stroke="{bg}" stroke-width="{SW+2*g}" fill="none"/>'
          f'<path d="{lime}" stroke="{cl}" stroke-width="{SW}" fill="none"/>')
    ny=-H*sy
    arcs=(f'<path d="{cream}" stroke="{cc}" stroke-width="{SW}" fill="none"/><path d="{lime}" stroke="{cl}" stroke-width="{SW}" fill="none"/>')
    s=(f'<g transform="scale(1 {sy})">{arcs}</g><circle cx="0" cy="{ny:.2f}" r="{SW*.82:.2f}" fill="{bg}"/>'
       f'<circle cx="0" cy="{ny:.2f}" r="{SW*.5}" fill="{cd}"/>')
    return f'<g transform="rotate({v.get("rot",0)}) translate(0 {v.get("oy",0)})">{s}</g>'
V={'A':dict(oy=-8),'B':dict(sy=.75,oy=-4),'C':dict(sy=.75,oy=-4,rot=35)}
for k,v in V.items():
    for m,cols in (('cor',(CR,L,L,N)),('pb',('#000',)*3+('#fff',))):
        open(f'{k}-{m}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-210 -210 420 420"><rect x="-210" y="-210" width="420" height="420" fill="{cols[3]}"/>{sym(v,*cols,k+m)}</svg>')
    wm=WM.replace('#012776',CR).replace('#36659E',L)
    open(f'{k}-lockup.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1140 468"><rect width="1140" height="468" fill="{N}"/><g transform="translate(256 234) scale(1.15)">{sym(v,CR,L,L,N,k+"l")}</g><g transform="translate(502 80)">{wm}</g></svg>')
