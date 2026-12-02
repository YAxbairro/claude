import math, sys
exec(open('build.py').read().split("K = '#000'")[0])
def ticket_symbol(cx, cy, r, sw, ca='#000', cb='#000', cd='#000', bg='#fff', stub=None, tilt=0, perf=24, tag='t'):
    G = geo(cx, cy, r, sw)
    X, Y, S = cx-4*r, cy-4*r, 8*r
    big = f'<rect x="{X}" y="{Y}" width="{S}" height="{S}" fill="white"/>'
    kn = f'<circle cx="{cx}" cy="{cy-G["h"]:.2f}" r="{sw*.82:.2f}" fill="black"/>'
    cut = f'<path d="{arc(G, G["ax"], G["th"]-24, 48)}" fill="none" stroke="black" stroke-width="{sw+2*G["g"]:.2f}"/>'
    def perf_cut(x, ang):
        a = math.radians(ang); nr = sw*.2; s = ''
        for rr in (r-sw/2, r+sw/2): s += f'<circle cx="{x+rr*math.cos(a):.2f}" cy="{cy+rr*math.sin(a):.2f}" r="{nr:.2f}" fill="black"/>'
        for k in (-.13, .13): rr = r+k*sw; s += f'<circle cx="{x+rr*math.cos(a):.2f}" cy="{cy+rr*math.sin(a):.2f}" r="{sw*.075:.2f}" fill="black"/>'
        return s
    pa, pb = perf_cut(G['ax'], 180-perf), perf_cut(G['bx'], perf)
    m = lambda i, inner: f'<mask id="{i}" maskUnits="userSpaceOnUse" x="{X}" y="{Y}" width="{S}" height="{S}">{big}{inner}</mask>'
    s = '<defs>'+m('a'+tag, kn+pa)+m('b'+tag, kn+cut+pb)+'</defs>'
    s += f'<g transform="rotate({tilt} {cx} {cy})">'
    s += f'<path d="{arc(G, G["ax"], -G["th"], 180+G["th"])}" fill="none" stroke="{ca}" stroke-width="{sw}" mask="url(#a{tag})"/>'
    s += f'<path d="{arc(G, G["bx"], 0, 180+G["th"])}" fill="none" stroke="{cb}" stroke-width="{sw}" mask="url(#b{tag})"/>'
    if stub:  # talão noutra cor
        s += f'<path d="{arc(G, G["ax"], 180-perf+2.5, perf-2.5)}" fill="none" stroke="{stub[0]}" stroke-width="{sw}" mask="url(#a{tag})"/>'
        s += f'<path d="{arc(G, G["bx"], 0, perf-2.5)}" fill="none" stroke="{stub[1]}" stroke-width="{sw}" mask="url(#b{tag})"/>'
    s += f'<circle cx="{cx}" cy="{cy-G["h"]:.2f}" r="{sw*.5:.2f}" fill="{cd}"/></g>'
    return s
if __name__ == '__main__':
    out = {
      'T1-bilhetes': ticket_symbol(128, 146, 58, 25, tag='a'),
      'T2-bilhetes-inclinado': ticket_symbol(128, 140, 58, 25, tilt=-14, tag='b'),
      'T3-bilhetes-finos': ticket_symbol(128, 146, 60, 21, perf=26, tag='c'),
    }
    for k, v in out.items(): open(f'{k}.svg', 'w').write(svg(v))
    N, CR, L = '#012776', '#FCF5E2', '#ECFA4D'
    col = svg(f'<rect width="256" height="256" fill="{N}"/>'+ticket_symbol(128, 146, 58, 25, CR, L, L, N, tag='d'))
    col2 = svg(f'<rect width="256" height="256" fill="{N}"/>'+ticket_symbol(128, 140, 58, 25, CR, L, L, N, tilt=-14, tag='e'))
    open('T1-cor.svg','w').write(col); open('T2-cor.svg','w').write(col2)
