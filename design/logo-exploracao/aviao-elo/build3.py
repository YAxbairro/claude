exec(open('build.py').read().split('# local frame')[0])
FUS=cr([(256,84),(218,122),(180,160),(146,196),(112,226),(84,236),(66,214),(72,182),(92,154)],50)
WING=cr([(60,108),(120,126),(170,144),(204,166),(226,198)],50)
best=min(((math.dist(p,q),p,q) for p in FUS for q in WING))
X=((best[1][0]+best[2][0])/2,(best[1][1]+best[2][1])/2)
def parts(kind):
    if kind=='A': fw=lin((0,30),(.12,36),(.4,34),(.62,28),(.86,12),(1,3)); ww=lin((0,6),(.6,32),(1,22)); sw=32
    elif kind=='B': fw=lambda t:28; ww=lambda t:28; sw=28
    else: fw=lin((0,30),(.5,30),(1,6)); ww=lin((0,12),(.6,30),(1,26)); sw=30
    return ribbon(FUS,fw), ribbon(WING,ww), sw
def symbol(kind,fc,wc,dc,bg):
    f,w,sw=parts(kind)
    cap=f'<circle cx="{FUS[0][0]}" cy="{FUS[0][1]}" r="15" fill="{fc}"/>' if kind!='B' else ''
    return (cap+f'<path d="{f}" fill="{fc}"/><path d="{w}" fill="{wc}"/>'
            f'<circle cx="{X[0]:.2f}" cy="{X[1]:.2f}" r="{sw*.82:.2f}" fill="{bg}"/><circle cx="{X[0]:.2f}" cy="{X[1]:.2f}" r="{sw*.5:.2f}" fill="{dc}"/>')
def svg(kind,mode,lock=False):
    if mode=='cor': fc,wc,dc,bg,wmc=CR,L,L,N,(CR,L)
    else: fc=wc=dc='#000'; bg='#fff'; wmc=('#000','#000')
    if not lock: return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 40 280 240"><rect x="0" y="0" width="320" height="320" fill="{bg}"/>{symbol(kind,fc,wc,dc,bg)}</svg>'
    wm=WM.replace('#012776',wmc[0]).replace('#36659E',wmc[1])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1140 468"><rect width="1140" height="468" fill="{bg}"/><g transform="translate(-40 -2) scale(1.5)">{symbol(kind,fc,wc,dc,bg)}</g><g transform="translate(502 80)">{wm}</g></svg>'
for k in 'ABC':
    for m in ('cor','pb'): open(f'{k}-{m}.svg','w').write(svg(k,m))
    open(f'{k}-lockup.svg','w').write(svg(k,'cor',True))
