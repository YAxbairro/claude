import sys, json, os
sys.path.insert(0, sys.argv[1])
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
OUT = sys.argv[3]; os.makedirs(OUT, exist_ok=True)
font = TTFont(sys.argv[2]); gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
def text(txt, size, tracking=0):
    s = size / upm; x = 0; d = []; bb = [1e9, 1e9, -1e9, -1e9]
    for ch in txt:
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs); gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, 0))); d.append(pen.getCommands())
        bp = BoundsPen(gs); gs[g].draw(bp)
        if bp.bounds:
            x0, y0, x1, y1 = bp.bounds
            bb = [min(bb[0], x + x0 * s), min(bb[1], -y1 * s), max(bb[2], x + x1 * s), max(bb[3], -y0 * s)]
        x += gs[g].width * s + tracking
    return ' '.join(d), bb   # bb in y-down coords relative to baseline

N, B3, L, CR, W = '#012776', '#1E56C8', '#ECFA4D', '#FCF5E2', '#FFFFFF'



def symbol(cx, cy, r, sw, ca, cb, bg, tag):
    # two interlocking rings: the "elo" between the diaspora and Cabo Verde (gaps cut with masks, so it works on any background)
    import math
    d = r * 1.18
    ax, bx = cx - d / 2, cx + d / 2
    h = math.sqrt(r * r - (d / 2) ** 2)
    th = math.atan2(h, d / 2)
    gap = sw * 0.42
    def arc(x, y, a0, a1):
        p0 = (x + r * math.cos(a0), y + r * math.sin(a0)); p1 = (x + r * math.cos(a1), y + r * math.sin(a1))
        return f'M{p0[0]:.2f},{p0[1]:.2f} A{r},{r} 0 0 1 {p1[0]:.2f},{p1[1]:.2f}'
    nx, ny, nr = cx, cy - h, sw * 0.78
    big = f'<rect x="{cx - 4 * r}" y="{cy - 4 * r}" width="{8 * r}" height="{8 * r}" fill="white"/>'
    s = f'<defs><mask id="ma{tag}" maskUnits="userSpaceOnUse" x="{cx - 4 * r}" y="{cy - 4 * r}" width="{8 * r}" height="{8 * r}">{big}<circle cx="{nx}" cy="{ny}" r="{nr}" fill="black"/></mask>'
    s += f'<mask id="mb{tag}" maskUnits="userSpaceOnUse" x="{cx - 4 * r}" y="{cy - 4 * r}" width="{8 * r}" height="{8 * r}">{big}<circle cx="{nx}" cy="{ny}" r="{nr}" fill="black"/>'
    s += f'<path d="{arc(ax, cy, th - 0.42, th + 0.42)}" fill="none" stroke="black" stroke-width="{sw + gap * 2}"/></mask></defs>'
    s += f'<circle cx="{ax}" cy="{cy}" r="{r}" fill="none" stroke="{ca}" stroke-width="{sw}" mask="url(#ma{tag})"/>'
    s += f'<circle cx="{bx}" cy="{cy}" r="{r}" fill="none" stroke="{cb}" stroke-width="{sw}" mask="url(#mb{tag})"/>'
    s += f'<circle cx="{nx}" cy="{ny}" r="{sw * 0.5}" fill="{cb}"/>'
    return s, (ax - r - sw / 2, cy - r - sw / 2, bx + r + sw / 2, cy + r + sw / 2)

def svg(w, h, body, bg=None):
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{rect}{body}</svg>'

def wordmark(x, y, size, c1, c2, align='left', width=None):
    d1, b1 = text('CONECTA', size, size * 0.02)
    d2, b2 = text('DIÁSPORA', size, size * 0.02)
    lh = (b1[3] - b1[1])  # cap height
    gap = size * 0.30     # room for the accent
    w1, w2 = b1[2], b2[2]
    W_ = max(w1, w2)
    o1 = (W_ - w1) / 2 if align == 'center' else 0
    o2 = (W_ - w2) / 2 if align == 'center' else 0
    y1 = y - b1[1]; y2 = y1 + lh + gap
    body = f'<path transform="translate({x + o1},{y1})" d="{d1}" fill="{c1}"/><path transform="translate({x + o2},{y2})" d="{d2}" fill="{c2}"/>'
    return body, W_, (y2 + b2[3]) - y

def sub(x, y, txt, size, color, anchor='start'):
    return f'<text x="{x}" y="{y}" font-family="Inter" font-weight="600" font-size="{size}" letter-spacing="{size*0.32}" fill="{color}" text-anchor="{anchor}">{txt}</text>'

variants = {
  'escuro': dict(bg=N, ca=CR, cb=L, c1=CR, c2=L, sc=CR),
  'claro':  dict(bg=CR, ca=N, cb=B3, c1=N, c2=B3, sc=N),
  'branco': dict(bg=None, ca=W, cb=W, c1=W, c2=W, sc=W, gapbg=N),
  'azul':   dict(bg=None, ca=N, cb=N, c1=N, c2=N, sc=N, gapbg='#FFFFFF'),
}
files = {}
for name, v in variants.items():
    gbg = v['bg'] or v.get('gapbg')
    # horizontal lockup
    pad = 80
    sym, sb = symbol(0, 0, 100, 34, v['ca'], v['cb'], gbg, 'h' + name)
    sw, sh = sb[2] - sb[0], sb[3] - sb[1]
    wm, ww, wh = wordmark(0, 0, 150, v['c1'], v['c2'])
    H = max(sh, wh) + pad * 2; Wd = pad + sw + 70 + ww + pad
    body = f'<g transform="translate({pad - sb[0]},{H / 2 - (sb[1] + sh / 2)})">{sym}</g><g transform="translate({pad + sw + 70},{(H - wh) / 2})">{wm}</g>'
    files[f'logo-horizontal-{name}'] = svg(round(Wd), round(H), body, v['bg'])
    # stacked lockup with year
    sym2, sb2 = symbol(0, 0, 120, 40, v['ca'], v['cb'], gbg, 'v' + name)
    sw2, sh2 = sb2[2] - sb2[0], sb2[3] - sb2[1]
    wm2, ww2, wh2 = wordmark(0, 0, 160, v['c1'], v['c2'], align='center')
    Wd2 = max(sw2, ww2) + pad * 2; yy = pad
    body = f'<g transform="translate({Wd2 / 2 - (sb2[0] + sw2 / 2)},{yy - sb2[1]})">{sym2}</g>'
    yy += sh2 + 60
    body += f'<g transform="translate({(Wd2 - ww2) / 2},{yy})">{wm2}</g>'
    yy += wh2 + 70
    body += sub(Wd2 / 2, yy + 34, '2 0 2 7', 44, v['sc'], 'middle')
    files[f'logo-vertical-{name}'] = svg(round(Wd2), round(yy + 34 + pad), body, v['bg'])
    # symbol only
    sym3, sb3 = symbol(0, 0, 100, 34, v['ca'], v['cb'], gbg, 's' + name)
    S = 420
    files[f'simbolo-{name}'] = svg(S, S, f'<g transform="translate({S / 2 - (sb3[0] + (sb3[2] - sb3[0]) / 2)},{S / 2 - (sb3[1] + (sb3[3] - sb3[1]) / 2)})">{sym3}</g>', v['bg'])

# Instagram avatar: symbol on navy circle canvas (1080)
sym4, sb4 = symbol(0, 0, 230, 78, CR, L, N, 'ig')
files['avatar-instagram'] = svg(1080, 1080, f'<g transform="translate({540 - (sb4[0] + (sb4[2] - sb4[0]) / 2)},{540 - (sb4[1] + (sb4[3] - sb4[1]) / 2)})">{sym4}</g>', N)
for k, s in files.items():
    open(os.path.join(OUT, k + '.svg'), 'w').write(s)
print('\n'.join(sorted(files)))
