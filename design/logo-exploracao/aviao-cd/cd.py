import math,re
N='#012776'; L='#ECFA4D'; CR='#FCF5E2'
src=open('/home/user/claude/materiais/00-logo/logo-horizontal-claro.svg').read()
WM=re.search(r'<g transform="translate\(502\.0,80\.0\)">.*?</g>', src, re.S).group(0).replace('translate(502.0,80.0)','translate(0,0)')
def arc(cx,cy,rx,ry,a0,a1):
    p=lambda a:(cx+rx*math.cos(math.radians(a)),cy+ry*math.sin(math.radians(a)))
    x0,y0=p(a0);x1,y1=p(a1); big=1 if (a1-a0)%360>180 else 0
    return f'M{x0:.2f},{y0:.2f} A{rx},{ry} 0 {big} 1 {x1:.2f},{y1:.2f}'
SW=24
def sym(v,fc,wc,dc,bg):
    # local: voo para +x. D = asa (haste) + nariz (barriga do D). C = cauda/rasto.
    span=v.get('span',112); nx=v.get('nx',64); ny=v.get('ny',40); cr_=v.get('cr',40); cx=v.get('cx',-62); op=v.get('op',42)
    D=(f'<path d="M0,{-span} V{span}" stroke="{wc}" stroke-width="{SW}" fill="none"/>'
       f'<path d="M{-SW/2},{-ny} H0 {arc(0,0,nx,ny,-90,90)[arc(0,0,nx,ny,-90,90).index("A"):]} H{-SW/2}" stroke="{wc}" stroke-width="{SW}" fill="none" stroke-linejoin="miter"/>')
    C=f'<path d="{arc(cx,0,cr_,cr_,op,360-op)}" stroke="{fc}" stroke-width="{SW}" fill="none"/>'
    dp={'nariz':(nx*.42,0),'c':(cx,0)}[v.get('dot','nariz')]
    dot=f'<circle cx="{dp[0]:.1f}" cy="{dp[1]}" r="{SW*.55:.1f}" fill="{dc}"/>'
    return f'<g transform="translate(160 160) rotate({v.get("rot",-35)}) translate({v.get("ox",0)} 0)">{C}{D}{dot}</g>'
V={'A':dict(rot=-35,dot='nariz',ox=10,span=124,nx=74,ny=42,cr=36,cx=-56,op=50),'B':dict(rot=-35,dot='c',ox=10,span=124,nx=74,ny=42,cr=36,cx=-56,op=50),'C':dict(rot=0,dot='nariz',ox=8,span=124,nx=74,ny=42,cr=36,cx=-56,op=50)}
def svg(k,mode,lock=False):
    if mode=='cor': fc,wc,dc,bg,wmc=CR,L,L,N,(CR,L)
    else: fc=wc=dc='#000'; bg='#fff'; wmc=('#000','#000')
    s=sym(V[k],fc,wc,dc,bg)
    if not lock: return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><rect width="320" height="320" fill="{bg}"/>{s}</svg>'
    wm=WM.replace('#012776',wmc[0]).replace('#36659E',wmc[1])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1140 468"><rect width="1140" height="468" fill="{bg}"/><g transform="translate(36 34) scale(1.25)">{s}</g><g transform="translate(502 80)">{wm}</g></svg>'
for k in V:
    for m in ('cor','pb'): open(f'{k}-cor.svg' if m=='cor' else f'{k}-pb.svg','w').write(svg(k,m))
    open(f'{k}-lockup.svg','w').write(svg(k,'cor',True))
