import math,re
N='#012776'; L='#ECFA4D'; CR='#FCF5E2'
src=open('/home/user/claude/materiais/00-logo/logo-horizontal-claro.svg').read()
WM=re.search(r'<g transform="translate\(502\.0,80\.0\)">.*?</g>', src, re.S).group(0).replace('translate(502.0,80.0)','translate(0,0)')
SW=22
def P(x,y,a):  # rotação -38 já aplicada pelo grupo
    return f'{x:.1f},{y:.1f}'
def sym(v,fc,wc,dc,bg):
    # referencial local: voo para +x. D (lima) = corpo (haste) + asa (barriga). C (creme) = cauda.
    s0,s1=-44,70                       # haste do D = fuselagem
    ax,ay=v['apex']                    # ponta da asa (barriga do D)
    nose=v.get('nose',108)
    D=(f'<path d="M{s0},0 H{nose}" stroke="{wc}" stroke-width="{SW}"/><circle cx="{nose}" cy="0" r="{SW/2}" fill="{wc}"/>'
       f'<path d="M{s1-SW/2},0 C{s1-10},{ay*.55} {ax+40},{ay} {ax},{ay} C{ax-34},{ay} {s0+4},{ay*.5} {s0+SW/2},0" fill="none" stroke="{wc}" stroke-width="{SW}"/>')
    if v.get('stub'): D+=f'<path d="M34,0 L4,{v["stub"]}" stroke="{wc}" stroke-width="{SW}"/>'
    cx,r,op=-84,34,52
    a0,a1=math.radians(op),math.radians(360-op)
    C=f'<path d="M{cx+r*math.cos(a0):.1f},{r*math.sin(a0):.1f} A{r},{r} 0 1 1 {cx+r*math.cos(a1):.1f},{r*math.sin(a1):.1f}" fill="none" stroke="{fc}" stroke-width="{SW}"/>'
    dot=f'<circle cx="{s1}" cy="0" r="{SW*.85:.1f}" fill="{bg}"/><circle cx="{s1}" cy="0" r="{SW*.55:.1f}" fill="{dc}"/>'
    return f'<g transform="translate(164 166) rotate({v["rot"]})">{C}{D}{dot}</g>'
V0={'A':dict(rot=-38,apex=(-10,-104)),'B':dict(rot=-38,apex=(-10,-104),stub=52),'C':dict(rot=-38,apex=(-24,-92))}
V={'A':dict(rot=-38,apex=(-14,-100),stub=50),'B':dict(rot=-38,apex=(-14,-100)),'C':dict(rot=-38,apex=(-14,-100),stub=50,nose=94)}
def svg(k,mode,lock=False):
    if mode=='cor': fc,wc,dc,bg,wmc=CR,L,L,N,(CR,L)
    else: fc=wc=dc='#000'; bg='#fff'; wmc=('#000','#000')
    s=sym(V[k],fc,wc,dc,bg)
    if not lock: return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><rect width="320" height="320" fill="{bg}"/>{s}</svg>'
    wm=WM.replace('#012776',wmc[0]).replace('#36659E',wmc[1])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1140 468"><rect width="1140" height="468" fill="{bg}"/><g transform="translate(30 30) scale(1.3)">{s}</g><g transform="translate(502 80)">{wm}</g></svg>'
for k in V:
    for m in ('cor','pb'): open(f'{k}-{m}.svg','w').write(svg(k,m))
    open(f'{k}-lockup.svg','w').write(svg(k,'cor',True))
