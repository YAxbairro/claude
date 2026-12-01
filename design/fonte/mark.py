import math, sys, os
N, B3, L, CR, W = '#012776', '#1E56C8', '#ECFA4D', '#FCF5E2', '#FFFFFF'
BIG = '<rect x="-600" y="-600" width="1800" height="1800" fill="white"/>'
def mask(id_, inner): return f'<mask id="{id_}" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1800" height="1800">{BIG}{inner}</mask>'

def arc(cx, cy, r, s, e):
    """clockwise (SVG) arc from angle s to e in degrees"""
    span = (e - s) % 360
    a, b = math.radians(s), math.radians(s + span)
    p0 = (cx + r * math.cos(a), cy + r * math.sin(a)); p1 = (cx + r * math.cos(b), cy + r * math.sin(b))
    return f'M{p0[0]:.2f},{p0[1]:.2f} A{r},{r} 0 {1 if span > 180 else 0} 1 {p1[0]:.2f},{p1[1]:.2f}'

def mark(ca, cb, dotc, A, B, tag, r=100, sw=34, g=10, cx=0, cy=0):
    """Two arcs from the 'elo' rings, A (left, Cabo Verde) and B (right, Diáspora).
    A passes over B at the bottom crossing; the dot is the meeting point at the top crossing."""
    d = r * 1.18; ax, bx = cx - d / 2, cx + d / 2
    h = math.sqrt(r * r - (d / 2) ** 2); th = math.degrees(math.atan2(h, d / 2))
    dot = (cx, cy - h)
    knock = f'<circle cx="{dot[0]:.2f}" cy="{dot[1]:.2f}" r="{sw * 0.82:.2f}" fill="black"/>'
    over = f'<path d="{arc(ax, cy, r, th - 24, th + 24)}" fill="none" stroke="black" stroke-width="{sw + 2 * g}"/>'
    s = '<defs>' + mask('ma' + tag, knock) + mask('mb' + tag, knock + over) + '</defs>'
    s += ''.join(f'<path d="{arc(ax, cy, r, a0, a1)}" fill="none" stroke="{ca}" stroke-width="{sw}" mask="url(#ma{tag})"/>' for a0, a1 in A)
    s += ''.join(f'<path d="{arc(bx, cy, r, b0, b1)}" fill="none" stroke="{cb}" stroke-width="{sw}" mask="url(#mb{tag})"/>' for b0, b1 in B)
    s += f'<circle cx="{dot[0]:.2f}" cy="{dot[1]:.2f}" r="{sw * 0.5:.2f}" fill="{dotc}"/>'
    bb = (ax - r - sw / 2, cy - r - sw / 2, bx + r + sw / 2, cy + r + sw / 2)
    return s, bb, th

th = math.degrees(math.atan2(math.sqrt(1 - 0.59 ** 2), 0.59))
OPTS = {
  # 1: the shape that was sent, cleaned up
  '1': ([(th - 14, 180)], [(0, 180 + th)]),
  # 2: left arc continues up into a C (open towards the meeting point)
  '2': ([(th - 14, 292)], [(0, 180 + th)]),
  # 3: C + D: right arc closes over the top towards the dot
  '3': ([(th - 14, 292)], [(-82, 180 + th - 360 + 360)]),
}
if __name__ == '__main__':
    OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    cells = []
    for k, (A, B) in OPTS.items():
        for bg, ca, cb, dc in [(CR, N, B3, B3), (N, CR, L, L)]:
            body, bb, _ = mark(ca, cb, dc, A, B, k + bg[1:])
            cells.append((bg, body, k))
    S = 360
    s = f'<svg xmlns="http://www.w3.org/2000/svg" width="{S * 2}" height="{S * 3}">'
    for i, (bg, body, k) in enumerate(cells):
        s += f'<g transform="translate({(i % 2) * S},{(i // 2) * S})"><rect width="{S}" height="{S}" fill="{bg}"/><g transform="translate({S / 2},{S / 2 + 10})">{body}</g><text x="16" y="34" font-family="Inter" font-weight="700" font-size="26" fill="{L if bg == N else N}">{k}</text></g>'
    open(os.path.join(OUT, 'opts.svg'), 'w').write(s + '</svg>')
