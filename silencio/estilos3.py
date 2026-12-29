"""Dois mundos desenhados ponto a ponto, sem 3D: jogo de 16 bits e desenho animado dos anos 30. Uso: python estilos3.py jogo16 cartoon"""
import sys, os, math, random, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = os.environ.get('OUT', 'imagens'); pi = math.pi
def suave(a, s): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))) / 255.
HEROI = '''
..................kkk...
.................kmmmk..
......kkkkkk.....kmgmk..
....kkrrrrrrkk...kgggk..
...krrrrpprrrrk...kgk...
...krrrpprrrrrrkkkkgkk..
..krrrrrrrrrRRRRRkssssk.
..kRRRRRRRkkkkkkkkssssk.
..kkkkkkkkssssssk.kSssk.
.kkakkSssskwksssk.kssk..
.kaaakSssskwkssssk.yyk..
.kkakkSsssskksssSkkyyk..
..kkkSSssssssssskkyyyk..
...kkSSsssswwwwkkyyyYk..
....kkSSsssskkkkyyyyk...
.....kkSSSSSkkyyyyyYk...
...kkyyYkkkkyyyyyyYk....
..kyyyyyywwyyyyyyYk.....
.kyyyyyyywwyyyyyYk......
kyyyykyyyyyyyyyYk.......
kYyyk.kyyyyyyyyYk.......
ksssk.kyyyyyyyYYk.......
kssSk.kYYYYYYYYYkkk.....
.kkk..kbbbbbbbbbbbbk....
.....kbbbbbBbbbbbbbbk...
....kbbbbBBkkbbbbbbbk...
...kbbbbBkk..kkkkbbbk...
..kbbbbBk.......kbbbk...
.kwbbbkk........kbbBk...
kwwwBk..........kBBBkk..
krwwwk..........kwwwwwk.
.krwk...........krrrrrk.
..kk.............kkkkk..'''.strip('\n').split('\n')
CARANG = '''
.kk..............kk.
kook............kook
kokok..kw..wk..kokok
kook...kk..kk...kook
.kok..kookkook..kok.
..kokkooooooookkok..
...kooOoooooOoook...
...koooowwwwooook...
..kOoooooooooooOk...
.kkOOOOOOOOOOOOOkk..
kok.kOkkOkkOkkOk.kok
.k..k..k..k..k..k.k.'''.strip('\n').split('\n')
def jogo16():
    W, H = 270, 338; R = random.Random(4); a = np.zeros((H, W, 3)); B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16; bt = np.tile(B, (H // 4 + 1, W // 4 + 1))[:H, :W]; yy, xx = np.mgrid[0:H, 0:W]; hx = lambda s: tuple(int(s[i:i + 2], 16) / 255 for i in (0, 2, 4))
    ceu = [hx(c) for c in ('1a4fc4', '2a74e0', '3f98f0', '66baf8', '98d8fc', 'c8eefc', 'fdf3d0', 'fdd9a0')]; t = np.clip(yy / 205 * (len(ceu) - 1), 0, len(ceu) - 1.001); i = (t + (bt - .5) * .9).round().astype(int).clip(0, len(ceu) - 1); a = np.array(ceu)[i]
    im = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(im); px = im.load(); C = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
    def disco(x, y, r, c): d.ellipse([x - r, y - r, x + r, y + r], fill=C(c))
    disco(206, 92, 21, 'fff6c0'); disco(206, 92, 18, 'ffe96a'); disco(204, 90, 14, 'fff3a0')
    def nuv(x, y, s):
        for dy, c in ((2, '7fb6e8'), (0, 'ffffff')): [d.ellipse([x + q * s - r * s, y + p * s + dy - r * s, x + q * s + r * s, y + p * s + dy + r * s], fill=C(c)) for q, p, r in ((-1.5, .2, .6), (-.7, -.2, .85), (.2, -.45, 1.0), (1.1, 0, .75), (1.8, .25, .5))]; d.rectangle([x - 2.1 * s, y + .35 * s, x + 2.2 * s, y + .8 * s + dy], fill=C(c))
        [d.line([x - 1.4 * s + q * 5, y + .55 * s + (q % 2), x - 1.4 * s + q * 5 + 2, y + .55 * s + (q % 2)], fill=C('c8e4fa')) for q in range(int(3 * s / 5))]
    nuv(48, 62, 13); nuv(150, 40, 9); nuv(232, 142, 10); nuv(18, 128, 8)
    def monte(cx, by, h, l, cs, nv=0, corta=0):
        for y in range(by - h, by):
            k = (y - by + h) / h; w = l * (corta + (1 - corta) * k ** 1.25); 
            for x in range(int(cx - w), int(cx + w) + 1):
                if not 0 <= x < W or not 0 <= y < H: continue
                n = math.sin(x * .33 + y * .10) + math.sin(x * .13 - y * .21) * 1.2 + math.sin(y * .5 + x * .05) * .5; u = (x - cx) / max(1, w) * 1.4 + n * .30 + (bt[y, x] - .5) * .55; px[x, y] = C(cs[0] if u < -.45 else cs[1] if u < .25 else cs[2])
    monte(98, 206, 122, 92, ('8f7fc8', '6d5cae', '4c3f8c'), corta=.13); d.ellipse([85, 80, 111, 88], fill=C('3a2f70')); d.ellipse([89, 81, 107, 86], fill=C('ff7a3c')); d.ellipse([93, 82, 103, 85], fill=C('ffd84a'))
    for x0, x1, L_ in ((94, 86, 40), (102, 109, 56)): [px.__setitem__((int(x0 + (x1 - x0) * q / L_ + 1.5 * math.sin(q * .4)) + u, 86 + q), C('ff7a3c' if u else 'ffd84a')) for q in range(L_) for u in (0, 1)]
    for q in range(7): x, y, r = 99 + 5 * q * .9 + 3 * math.sin(q), 74 - q * 8.5, 5 + q * 1.5; disco(x, y + 1, r, 'a99bd0'); disco(x - 1, y - 1, r - 1, 'd8cdf0'); disco(x - 2, y - 2, r * .5, 'efe8ff')
    monte(20, 206, 50, 62, ('6fae9e', '4c8f8c', '34706f')); monte(218, 206, 38, 74, ('6fae9e', '4c8f8c', '34706f'))
    for y in range(204, 262):
        k = (y - 204) / 58; cs = [C(c) for c in ('5fd8ec', '2fb4e0', '1c8cd0', '1668b0', '104c90')]; 
        for x in range(W): u = k * 4 + (bt[y, x] - .5) * .9; px[x, y] = cs[int(min(4, max(0, round(u))))]
    for _ in range(240): y = R.randint(206, 258); l = R.randint(2, 4 + (y - 204) // 5); x = R.randint(0, W); d.line([x, y, x + l, y], fill=C('d8fbff') if abs(x - 206) < 30 - (y - 204) * .1 or R.random() < .25 else C('46c4ea'))
    d.polygon([(28, 214), (62, 214), (57, 221), (33, 221)], fill=C('c83828')); d.line([28, 214, 62, 214], fill=C('fff0d0')); d.line([44, 196, 44, 214], fill=C('5a3a20')); d.polygon([(46, 196), (46, 211), (60, 211)], fill=C('fff8e0')); d.polygon([(42, 199), (42, 211), (32, 211)], fill=C('ffc84a'))
    def palm(x, by, h, s=1):
        for q in range(h): w = 3 if q > h * .7 else 2; X = x + 7 * s * math.sin(q / h * 1.5); d.line([X - w, by - q, X + w, by - q], fill=C(('8a5630', 'b87a44', '6a3e20')[q % 4 % 3])); d.point((X - w, by - q), fill=C('d89c60'))
        tx, ty = x + 7 * s * math.sin(1.5), by - h
        for an in (-2.9, -2.35, -1.75, -1.2, -.6, -.1, .35, 2.8): 
            for q in range(31): f = q / 30; X, Y = tx + math.cos(an) * 34 * f, ty + math.sin(an) * 24 * f + 24 * f * f - 2; w = 5.5 * math.sin(pi * min(1, f * .85 + .15)); d.line([X, Y - w * .35, X, Y + w + (q % 3) * 1.5], fill=C('1f7a34')); d.line([X, Y - w * .35, X, Y + w * .35], fill=C('3fb648')); d.point((X, Y - w * .35), fill=C('b8f070'))
        [disco(tx + u, ty + 3 + v, 3, c) for u, v, c in ((-3, 1, '6a3e20'), (3, 2, '6a3e20'), (0, 3, '8a5630'))]; [d.point((tx + u, ty + 2), fill=C('d89c60')) for u in (-4, 2)]
    palm(30, 262, 96); palm(236, 236, 84, -1)
    TA, TB, TC, TD = C('d8823c'), C('a8582c'), C('783818'), C('f4b060')
    def plat(x0, y0, w, h):
        for y in range(y0, min(H, y0 + h)):
            for x in range(x0, x0 + w):
                if not 0 <= x < W: continue
                u, v = (x - x0) // 12, (y - y0) // 12; p, q = (x - x0) % 12, (y - y0) % 12; c = TA if (u + v) % 2 else TB; c = TD if (u + v) % 2 and (p == 0 or q == 0) else TC if (p == 11 or q == 11) else c; c = TC if x in (x0, x0 + w - 1) else c; px[x, y] = c
        for x in range(x0 - 2, x0 + w + 2):
            if not 0 <= x < W: continue
            l = 7 + int(3 * abs(math.sin(x * .52)) + 2 * math.sin(x * .21)); d.line([x, y0 - 3, x, y0 - 3 + l], fill=C('2f9a3a')); d.line([x, y0 - 3, x, y0 - 1 + l // 3], fill=C('58d048')); px[x, max(0, y0 - 4)] = C('c8f878'); px[x, min(H - 1, y0 - 2 + l)] = C('14581e')
            if x % 7 == 3: px[x, y0 - 6] = px[x, y0 - 5] = C('58d048')
    plat(0, 262, 104, 80); plat(104, 290, 74, 50); plat(178, 236, 92, 110); plat(104, 176, 52, 14)
    def flor(x, y, c): d.line([x, y - 7, x, y], fill=C('2f9a3a')); [d.point((x + u, y - 8 + v), fill=C(c)) for u, v in ((-1, 0), (1, 0), (0, -1), (0, 1), (-2, 0), (2, 0), (0, -2))]; d.point((x, y - 8), fill=C('fff080'))
    [flor(*q) for q in ((8, 259, 'ff5a8a'), (62, 259, 'ffffff'), (92, 259, 'ff5a8a'), (188, 233, 'ffffff'), (262, 233, 'ffa030'), (150, 287, 'ff5a8a'))]
    def vinil(x, y, k=1): r = 7; w = r * k; d.ellipse([x - w - 1, y - r - 1, x + w + 1, y + r + 1], fill=C('7a4a00')); d.ellipse([x - w, y - r, x + w, y + r], fill=C('ffd030')); d.ellipse([x - w * .72, y - r * .72, x + w * .72, y + r * .72], outline=C('e09010')); d.ellipse([x - w * .35, y - r * .35, x + w * .35, y + r * .35], fill=C('e03030')); d.point((x, y), fill=C('ffffff')); d.line([x - w * .6, y - r * .6, x - w * .3, y - r * .8], fill=C('fffbd0'))
    [vinil(*q) for q in ((118, 160), (130, 160, .6), (142, 160), (186, 168), (203, 150, .6), (222, 142), (241, 150, .3))]
    def spr(L_, x, y, P):
        for j, l in enumerate(L_):
            for i, ch in enumerate(l):
                if ch != '.' and 0 <= x + i < W and 0 <= y + j < H: px[x + i, y + j] = C(P[ch])
    spr(CARANG, 132, 275, dict(k='401008', o='f05828', O='b83018', w='ffffff')); PH = dict(k='1c1020', r='e83030', R='a01828', p='ff9080', s='a8683c', S='7a4424', a='3a2418', y='ffd030', Y='d08a10', b='3868d8', B='2040a0', w='ffffff', g='8890a8', m='d8e0f0')
    for q, (dx, dy) in enumerate(((-26, 22), (-18, 13), (-10, 5))): spr([''.join(c if (i + j) % 2 == 0 and c != '.' else '.' for i, c in enumerate(l)) for j, l in enumerate(HEROI)], 158 + dx, 186 + dy, {k: ('8fd8ff', '6ab8f8', 'c0ecff')[q] for k in PH})
    spr(HEROI, 158, 186, PH); [d.line([p, q], fill=C('ffffff')) for p, q in (((184, 180), (188, 176)), ((186, 186), (191, 186)), ((178, 178), (178, 173)))]
    d.rectangle([70, 239, 73, 262], fill=C('6a3e20')); d.rectangle([54, 228, 90, 243], fill=C('401c08')); d.rectangle([55, 229, 89, 242], fill=C('d89048')); d.rectangle([56, 230, 88, 231], fill=C('f8c880')); f1 = ImageFont.truetype('/usr/share/fonts/opentype/unifont/unifont.otf', 16); d.fontmode = '1'
    d.polygon([(76, 233), (84, 236), (76, 239)], fill=C('401c08')); d.rectangle([60, 235, 77, 237], fill=C('401c08')); d.rectangle([208, 224, 226, 236], fill=C('401c08')); d.rectangle([209, 225, 225, 229], fill=C('e83030')); d.rectangle([209, 230, 225, 235], fill=C('8890a8')); d.line([210, 226, 224, 226], fill=C('ff9080')); [d.line([210 + q * 4, 231, 212 + q * 4, 234], fill=C('d8e0f0')) for q in range(4)]
    def tt(x, y, t, c='ffffff', an='la'): [d.text((x + u, y + v), t, font=f1, fill=C('181038'), anchor=an) for u in (-1, 0, 1, 2) for v in (-1, 0, 1, 2)]; d.text((x, y), t, font=f1, fill=C(c), anchor=an)
    tt(8, 6, 'PONTOS', 'ffd848'); tt(62, 6, '009600'); tt(8, 22, 'TEMPO', 'ffd848'); tt(62, 22, '0:60'); vinil(W - 46, 14); tt(W - 34, 6, 'x25'); tt(W - 8, H - 20, 'ILHA DO FOGO 1', 'ffd848', 'ra'); 
    d.rectangle([6, H - 26, 25, H - 7], fill=C('181038')); d.rectangle([7, H - 25, 24, H - 8], fill=C('66baf8')); spr([l[1:17] for l in HEROI[2:17]], 8, H - 24, PH); tt(30, H - 22, 'x3')
    a = np.asarray(im) / 255.; a = np.repeat(np.repeat(a, 4, 0), 4, 1); y = np.arange(a.shape[0]) % 4; g = suave(a, 1.5); a = a * .6 + g * .4; a *= np.array([.98, 1.04, 1.03, .88])[y][:, None, None]; a += suave(np.clip(a - .55, 0, 1), 16) * .22; Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/07_jogo_16_bits.png')
def spl(P, n=16, fecha=False):
    P = [np.array(p, float) for p in P]; Q = [P[-1]] + P + P[:2] if fecha else [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; r = []
    for i in range(1, len(Q) - 2): a, b, c, d = Q[i - 1:i + 3]; r += [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)) for t in np.linspace(0, 1, n, endpoint=False)]
    return r + ([] if fecha else [tuple(P[-1])])
def cartoon():
    K = 2; W, H = 1080 * K, 1350 * K; R = random.Random(6); rg = np.random.default_rng(5); PT = 14; BR = 246
    def ruido(s): n = rg.standard_normal((max(2, H // s), max(2, W // s))).astype(np.float32); return np.asarray(Image.fromarray(n).resize((W, H), 3))
    ag = ruido(260) * .5 + ruido(90) * .3 + ruido(30) * .15; yy, xx = np.mgrid[0:H, 0:W] / float(K); lu = (835, 235); f = 62 + 70 * np.exp(-np.hypot(xx - lu[0], yy - lu[1]) / 260) + 34 * np.clip(yy / 800, 0, 1) + ag * 13; im = Image.fromarray(np.clip(f, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); S = lambda P: [(x * K, y * K) for x, y in P]
    def poly(P, c, o=PT, w=6): d.polygon(S(P), fill=c); (d.line(S(list(P) + [P[0], P[1]]), fill=o, width=int(w * K), joint='curve') if w else None)
    def bol(x, y, r, c): d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=c)
    def el(x, y, a, b, r=0, n=60, i=0, j=2 * pi): return [(x + a * math.cos(t) * math.cos(r) - b * math.sin(t) * math.sin(r), y + a * math.cos(t) * math.sin(r) + b * math.sin(t) * math.cos(r)) for t in np.linspace(i, j, n)]
    def tra(P, w, c=PT, var=True, n=16): Q = spl(P, n); N = len(Q); [bol(x, y, w / 2 * ((.35 + .65 * math.sin(pi * i / (N - 1)) ** .5) if var else 1), c) for i in range(N - 1) for q in range(max(1, int(math.dist(Q[i], Q[i + 1]) / 1.2))) for x, y in [tuple(np.array(Q[i]) + (np.array(Q[i + 1]) - np.array(Q[i])) * q / max(1, int(math.dist(Q[i], Q[i + 1]) / 1.2)))]]
    def membro(P, w, c=PT): tra(P, w, c, False); Q = [(x - w * .18, y - w * .18) for x, y in spl(P)]; tra([Q[i] for i in range(4, len(Q) - 3, max(1, len(Q) // 6))], w * .13, 120)
    for x, y, r in ((90, 90, 13), (250, 190, 9), (430, 80, 11), (560, 170, 7), (330, 330, 8), (120, 300, 7), (660, 90, 8), (985, 60, 9), (610, 300, 7)): poly([(x + (r if i % 2 == 0 else r * .42) * math.cos(i * pi / 5 - pi / 2 + .2), y + (r if i % 2 == 0 else r * .42) * math.sin(i * pi / 5 - pi / 2 + .2)) for i in range(10)], 235, w=0)
    lx, ly = lu; [poly(el(lx, ly, 132 + q, 132 + q), 150 + (30 - q) // 1, w=0) for q in (30, 15)]; poly(el(lx, ly, 132, 132), 236, w=7); [poly(el(lx + u, ly + v, r, r * .9), 214, w=0) for u, v, r in ((-80, -58, 18), (70, -84, 14), (92, 30, 13), (-30, 104, 14))]
    def olho(x, y, a, b, rot=0, dirx=.25, bx=0, cor=BR): poly(el(x, y, a, b, rot), cor, w=6); px, py, r = x + a * dirx, y + b * .22, (a * .62, b * .62); poly(el(px, py, *r, rot), PT, w=0); an = -2.2 + bx; d.polygon(S([(px, py)] + [(px + r[0] * 1.08 * math.cos(t), py + r[1] * 1.08 * math.sin(t)) for t in np.linspace(an - .34, an + .34, 8)]), fill=cor)
    olho(lx - 38, ly - 28, 22, 40, .1); tra([(lx + 22, ly - 14), (lx + 44, ly - 36), (lx + 68, ly - 16)], 9); poly(spl([(lx - 72, ly + 30), (lx - 20, ly + 50), (lx + 40, ly + 46), (lx + 78, ly + 18), (lx + 52, ly + 80), (lx + 4, ly + 98), (lx - 46, ly + 76)], fecha=True), PT, w=5); poly(spl([(lx - 24, ly + 86), (lx + 4, ly + 70), (lx + 36, ly + 82), (lx + 6, ly + 95)], fecha=True), 160, w=0); poly(el(lx + 6, ly + 10, 26, 19), 200, w=6); tra([(lx - 84, ly + 22), (lx - 74, ly + 34), (lx - 60, ly + 32)], 6); tra([(lx + 68, ly + 14), (lx + 84, ly + 16), (lx + 90, ly + 4)], 6); tra([(lx - 66, ly - 82), (lx - 40, ly - 96), (lx - 16, ly - 84)], 8)
    def casa(x, w, y0, y1, inc, c, por=True, rosto=False):
        b = lambda u, v: (x + w * (u - .5) * (1 + .16 * math.sin(v * pi) + .10 * v) + inc * v * v, y1 + (y0 - y1) * v + 10 * math.sin(u * pi) * (v > .9)); P = [b(0, v) for v in np.linspace(0, 1, 14)] + [b(u, 1) for u in np.linspace(0, 1, 8)] + [b(1, v) for v in np.linspace(1, 0, 14)]; poly(P, c, w=8); q = [b(-.10, .985), b(.5, 1.20), b(1.10, .985)]; poly(q, c - 46, w=8); [tra([b(.5 + (u - .5) * .15, 1.18), b(u, .99)], 4, PT) for u in np.linspace(.05, .95, 7)]
        for k in range(26): u, v = R.uniform(.08, .9), R.uniform(.1, .92); p = b(u, v); tra([p, (p[0] + 13, p[1] + 1), (p[0] + 24, p[1])], 3, c - 34)
        for v in (.68, .36) if not rosto else (.68,):
            for u in (.28, .72): p, z = b(u, v), .115 * w; Q = [(p[0] - z, p[1] + z * 1.25), (p[0] - z, p[1] - z), (p[0], p[1] - z * 1.45), (p[0] + z, p[1] - z), (p[0] + z, p[1] + z * 1.25)]; poly(Q, 232, w=7); tra([(p[0], p[1] - z * 1.4), (p[0], p[1] + z * 1.2)], 5, PT, False); tra([(p[0] - z, p[1]), (p[0] + z, p[1])], 5, PT, False); poly([(p[0] - z * 1.3, p[1] + z * 1.25), (p[0] + z * 1.3, p[1] + z * 1.25), (p[0] + z * 1.25, p[1] + z * 1.55), (p[0] - z * 1.25, p[1] + z * 1.55)], c + 34, w=5)
        if por: p = b(.5, .12); z = .13 * w; poly(spl([(p[0] - z, y1), (p[0] - z, p[1] - z), (p[0], p[1] - 2.1 * z), (p[0] + z, p[1] - z), (p[0] + z, y1)]), 50, w=7); bol(p[0] + z * .55, p[1] - z * .1, 5, 235)
    casa(318, 170, 520, 850, -30, 92); casa(762, 180, 545, 850, 34, 86); casa(100, 250, 400, 890, 46, 128); casa(985, 240, 455, 890, -40, 120)
    fl = 118 + ag * 9 + 88 * np.exp(-(((xx - 540) / 380) ** 2 + ((yy - 1130) / 150) ** 2) ** 1.6) - 40 * np.clip((yy - 1150) / 200, 0, 1); A = np.asarray(im).astype(float).copy(); ho = 850 + 14 * np.sin(xx / 170); m = yy > ho; A[m] = fl[m]; im = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); tra([(-10, 852), (270, 864), (540, 850), (800, 838), (1090, 852)], 9, PT, False)
    for j in range(9): y = 880 + j * j * 5.2 + j * 14; r = 7 + j * 5; [tra(el(x + (j % 2) * r * 1.6 + R.uniform(-4, 4), y + R.uniform(-3, 3), r * 1.25, r * .5, 0, 7, pi, 2 * pi), 3 + j * .25, 74) for x in np.arange(-20, 1110, r * 3.2) if R.random() < .72]
    sm = Image.new('L', im.size); q = ImageDraw.Draw(sm); [q.ellipse([v * K for v in b], fill=170) for b in ((365, 1165, 745, 1225), (65, 1120, 335, 1175), (775, 1118, 1040, 1175))]; im = Image.composite(Image.new('L', im.size, 34), im, sm.filter(ImageFilter.GaussianBlur(9 * K))); d = ImageDraw.Draw(im)
    def luva(x, y, an, esp=1, s=1., aberta=True):
        c, z = math.cos(an), math.sin(an); T = lambda P: [(x + s * (u * c - v * esp * z), y + s * (u * z + v * esp * c)) for u, v in P]
        for F in ((((30, -22), (62, -40), (84, -44)), ((34, -4), (74, -8), (100, -6)), ((28, 14), (62, 24), (84, 30))) if aberta else (((22, -26), (46, -30), (52, -14)), ((26, -8), (54, -8), (58, 8)), ((22, 10), (48, 14), (48, 28)))): tra(T(F), 34 * s, PT, False); tra(T(F), 23 * s, BR, False)
        tra(T(((4, -18), (8, -46), (26, -60))), 32 * s, PT, False); tra(T(((4, -18), (8, -46), (26, -60))), 21 * s, BR, False); poly(T(el(12, 0, 36, 33)), BR, w=6 * s); [tra(T(((-2, v), (14, v * .8), (26, v * .7))), 5 * s, PT) for v in (-13, 0, 13)]; poly(T(spl([(-34, -24), (-20, -28), (-14, 0), (-20, 28), (-34, 24), (-40, 0)], fecha=True)), BR, w=6 * s)
    def sapato(x, y, s=1, an=0, c=30): z = lambda P: [(x + abs(s) * (u * (1 if s > 0 else -1) * math.cos(an) - v * math.sin(an)), y + abs(s) * (u * (1 if s > 0 else -1) * math.sin(an) + v * math.cos(an))) for u, v in P]; poly(z(spl([(-34, -6), (-30, -44), (0, -52), (30, -46), (78, -52), (112, -26), (104, 0), (30, 4), (-26, 4)], fecha=True)), c, w=7); poly(z(spl([(-36, -2), (30, -3), (108, -5), (104, 11), (20, 13), (-34, 11)], fecha=True)), 205, w=6); poly(z(el(72, -36, 17, 7, .1)), 175, w=0); tra(z(((-32, -40), (-4, -58), (26, -46))), 15, 220, False)
    # gato com cavaquinho
    x, y = 205, 1010; membro([(x - 40, y + 78), (x - 108, y + 70), (x - 128, y + 6), (x - 96, y - 30), (x - 112, y - 70)], 21); membro([(x - 14, y + 70), (x - 44, y + 112), (x - 32, y + 142)], 24); membro([(x + 26, y + 70), (x + 58, y + 104), (x + 52, y + 138)], 24); sapato(x - 34, y + 150, -.62, 0, 150); sapato(x + 50, y + 146, .62, -.22, 150); poly(el(x, y + 30, 54, 66), PT, w=6); poly(el(x + 6, y + 42, 32, 46), 226, w=0); cx, cy = x + 2, y - 96; [poly(P, PT, w=6) for P in ([(cx - 74, cy - 26), (cx - 84, cy - 108), (cx - 24, cy - 66)], [(cx + 74, cy - 26), (cx + 88, cy - 106), (cx + 24, cy - 66)])]; [poly(P, 170, w=0) for P in ([(cx - 66, cy - 46), (cx - 72, cy - 86), (cx - 42, cy - 66)], [(cx + 66, cy - 46), (cx + 74, cy - 84), (cx + 42, cy - 66)])]; poly(el(cx, cy, 84, 74), PT, w=6); poly(spl([(cx - 70, cy + 18), (cx - 44, cy - 50), (cx - 6, cy - 34), (cx + 34, cy - 52), (cx + 70, cy + 14), (cx + 40, cy + 62), (cx - 34, cy + 64)], fecha=True), 236, w=4); olho(cx - 22, cy - 14, 17, 31, 0, .3); olho(cx + 24, cy - 14, 17, 31, 0, .3); poly(el(cx + 4, cy + 21, 15, 10), PT, w=0); poly(spl([(cx - 42, cy + 24), (cx + 2, cy + 38), (cx + 46, cy + 22), (cx + 30, cy + 56), (cx + 2, cy + 64), (cx - 26, cy + 56)], fecha=True), PT, w=5); poly(el(cx + 2, cy + 56, 17, 8), 165, w=0); [tra([(cx + g * 52, cy + 16 + v), (cx + g * 84, cy + 8 + v * 1.6), (cx + g * 112, cy + 6 + v * 2.2)], 4) for g in (-1, 1) for v in (0, 11)]
    an = -.42; T = lambda P: [(x - 8 + u * math.cos(an) - v * math.sin(an), y + 34 + u * math.sin(an) + v * math.cos(an)) for u, v in P]; poly(T([(44, -9), (158, -7), (158, 7), (44, 9)]), 70, w=5); poly(T([(152, -14), (190, -18), (190, 16), (152, 13)]), 110, w=5); poly(T(spl([(-62, 0), (-50, -46), (-8, -44), (12, -30), (40, -38), (58, 0), (40, 38), (12, 30), (-8, 44), (-50, 46)], fecha=True)), 182, w=7); poly(T(el(14, 0, 16, 16)), PT, w=4); [tra(T(((-40, v), (180, v * .8))), 2.5, 235, False) for v in (-4, 0, 4)]; membro([(x - 46, y - 2), (x - 92, y + 26), (x - 56, y + 58)], 21); luva(x - 40, y + 52, -.3, 1, .60, False); membro([(x + 44, y - 4), (x + 92, y + 16), (x + 116, y - 6)], 21); luva(x + 124, y - 18, -1.5, 1, .60, False)
    # a gaita que toca sozinha
    x, y = 878, 1000; membro([(x - 40, y + 84), (x - 66, y + 118), (x - 50, y + 146)], 24); membro([(x + 40, y + 84), (x + 84, y + 104), (x + 74, y + 134)], 24); sapato(x - 52, y + 152, -.62, 0, 30); sapato(x + 72, y + 142, .62, -.25, 30); ar = lambda u, v: (x + (u - .5) * 236, y - 20 - 34 * math.sin(u * pi) + (v - .5) * (178 - 18 * math.sin(u * pi)))
    n = 13; P = [ar((i + .5 * 0) / n, 0) for i in range(n + 1)]; Q = [ar(i / n, 1) for i in range(n + 1)]; zz = lambda P, s: [(p[0], p[1] + (s * 11 if i % 2 else 0)) for i, p in enumerate(P)]; P, Q = zz(P, -1), zz(Q, 1); poly(P + Q[::-1], 205, w=7); [poly([P[i], P[i + 1], Q[i + 1], Q[i]], 232 if i % 2 else 158, w=5) for i in range(n)]
    for g in (-1, 1): X = x + g * 138; r = g * .16; T = lambda P: [(X + u * math.cos(r) - v * math.sin(r), y - 18 + u * math.sin(r) + v * math.cos(r)) for u, v in P]; poly(T([(-34, -104), (34, -104), (34, 104), (-34, 104)]), 52, w=8); poly(T([(-23, -92), (23, -92), (23, 92), (-23, 92)]), 84, w=0); [poly(T(el(u, v, 7, 7)), 238, w=3) for v in np.arange(-76, 80, 25) for u in (-10, 10)]
    fx, fy = x, y - 40; poly(el(fx, fy, 74, 68), 240, w=7); olho(fx - 24, fy - 18, 18, 32, 0, -.3); olho(fx + 24, fy - 18, 18, 32, 0, -.3); poly(el(fx, fy + 14, 13, 10), PT, w=0); poly(spl([(fx - 50, fy + 18), (fx, fy + 34), (fx + 50, fy + 18), (fx + 32, fy + 54), (fx, fy + 62), (fx - 32, fy + 54)], fecha=True), PT, w=5); poly(spl([(fx - 38, fy + 27), (fx, fy + 38), (fx + 38, fy + 27), (fx + 30, fy + 38), (fx, fy + 46), (fx - 30, fy + 38)], fecha=True), 240, w=0)
    membro([(x - 168, y - 30), (x - 206, y - 66), (x - 176, y - 104)], 21); luva(x - 170, y - 108, -.5, 1, .60, False); membro([(x + 164, y - 30), (x + 192, y - 4), (x + 170, y + 26)], 21); luva(x + 160, y + 30, 3.3, 1, .60, False)
    # o microfone
    x, y = 540, 800; membro([(x - 26, y + 176), (x - 84, y + 246), (x - 44, y + 318), (x - 60, y + 372)], 32); membro([(x + 26, y + 176), (x + 116, y + 214), (x + 150, y + 288)], 32); sapato(x - 66, y + 392, -1.15, 0); sapato(x + 158, y + 296, 1.15, -.55)
    membro([(x + 62, y + 24), (x + 150, y + 40), (x + 196, y - 40), (x + 214, y - 92)], 29); poly(spl([(x - 74, y - 24), (x - 66, y + 60), (x - 44, y + 176), (x, y + 200), (x + 44, y + 176), (x + 66, y + 60), (x + 74, y - 24), (x, y - 40)], fecha=True), 34, w=8); poly(spl([(x - 54, y + 6), (x - 46, y + 70), (x - 32, y + 150), (x - 22, y + 150), (x - 34, y + 60), (x - 38, y + 4)], fecha=True), 118, w=0); [poly(el(x + 6, y + 62 + q * 40, 10, 10), 240, w=4) for q in range(3)]; poly([(x - 6, y + 8), (x - 70, y - 24), (x - 66, y + 46)], 240, w=7); poly([(x + 6, y + 8), (x + 70, y - 24), (x + 66, y + 46)], 240, w=7); poly(el(x, y + 9, 15, 17), 240, w=7)
    hx, hy = x + 4, y - 196; r0 = .07; E_ = el(hx, hy, 146, 172, r0); poly(E_, 176, w=0); mk = Image.new('L', im.size); ImageDraw.Draw(mk).polygon(S(E_), fill=255); g = Image.new('L', im.size, 176); q = ImageDraw.Draw(g)
    for t in np.linspace(-1.35, 1.35, 15): q.line(S(el(hx, hy, 146 * math.sin(t), 172, r0, 40, -pi / 2, pi / 2)), fill=70, width=5 * K); q.line(S([(hx - 160 + r0 * 0, hy + 172 * math.sin(t) - 10), (hx, hy + 172 * math.sin(t) + 10), (hx + 160, hy + 172 * math.sin(t) + 8)]), fill=70, width=5 * K, joint='curve')
    sh = Image.new('L', im.size); ImageDraw.Draw(sh).polygon(S(el(hx - 34, hy - 26, 140, 168, r0)), fill=255); g = Image.composite(g, Image.eval(g, lambda v: int(v * .58)), sh.filter(ImageFilter.GaussianBlur(9 * K))); im.paste(g, (0, 0), mk); d = ImageDraw.Draw(im); poly(E_ + E_[:1], None, w=9) if 0 else d.line(S(E_ + E_[:2]), fill=PT, width=9 * K, joint='curve'); poly(spl([(hx - 116, hy + 122), (hx, hy + 148), (hx + 110, hy + 132), (hx + 92, hy + 172), (hx - 8, hy + 190), (hx - 100, hy + 164)], fecha=True), 222, w=8); tra([(hx - 90, hy + 148), (hx - 6, hy + 168), (hx + 88, hy + 154)], 5)
    poly(spl([(hx - 104, hy + 20), (hx - 86, hy - 74), (hx - 34, hy - 96), (hx + 2, hy - 66), (hx + 40, hy - 98), (hx + 92, hy - 72), (hx + 108, hy + 18), (hx + 74, hy + 96), (hx, hy + 122), (hx - 70, hy + 96)], fecha=True), 242, w=6); olho(hx - 38, hy - 30, 31, 56, .04, .28); olho(hx + 42, hy - 30, 31, 56, -.04, .28); poly(el(hx + 6, hy + 28, 25, 17), PT, w=0); poly(el(hx - 2, hy + 22, 8, 4), 225, w=0); poly(spl([(hx - 84, hy + 32), (hx - 30, hy + 50), (hx + 6, hy + 54), (hx + 42, hy + 48), (hx + 92, hy + 28), (hx + 70, hy + 84), (hx + 4, hy + 114), (hx - 60, hy + 86)], fecha=True), PT, w=6); poly(spl([(hx - 70, hy + 42), (hx + 4, hy + 60), (hx + 78, hy + 38), (hx + 66, hy + 60), (hx + 4, hy + 78), (hx - 60, hy + 62)], fecha=True), 244, w=0); [tra([(hx + u, hy + 48 - abs(u) * .10), (hx + u * .96, hy + 74 - abs(u) * .10)], 3.5, PT, False) for u in (-44, -20, 5, 30, 54)]; poly(el(hx + 4, hy + 98, 28, 12), 158, w=0); [tra([(hx + g * 88, hy + 22), (hx + g * 102, hy + 34), (hx + g * 98, hy + 48)], 6) for g in (-1, 1)]; tra([(hx - 74, hy - 104), (hx - 46, hy - 122), (hx - 16, hy - 106)], 11); tra([(hx + 24, hy - 112), (hx + 52, hy - 128), (hx + 82, hy - 108)], 11)
    T = lambda P: [(hx + 46 + u * math.cos(.30) - v * math.sin(.30), hy - 158 + u * math.sin(.30) + v * math.cos(.30)) for u, v in P]; poly(T(spl([(-66, 4), (-74, -124), (0, -134), (74, -124), (66, 4), (0, 14)], fecha=True)), 24, w=7); poly(T([(-67, -24), (0, -14), (67, -24), (67, 4), (0, 14), (-67, 4)]), 205, w=5); poly(T(el(0, 6, 118, 19)), 24, w=7); poly(T([(-54, -108), (-38, -112), (-36, -36), (-50, -34)]), 130, w=0); poly(T(el(0, -124, 73, 13)), 58, w=5)
    luva(x + 218, y - 104, -1.35, 1, .92); tra([(x - 250, y + 112), (x - 196, y - 40), (x - 172, y - 108)], 17, PT, False); tra([(x - 246, y + 100), (x - 194, y - 44), (x - 174, y - 100)], 5, 200); poly(el(x - 170, y - 116, 15, 15), 240, w=6); membro([(x - 62, y + 24), (x - 128, y + 62), (x - 176, y + 6), (x - 196, y - 18)], 29); luva(x - 206, y - 30, -2.2, -1, .86, False)
    def nota(x, y, s, r, dup=0): T = lambda P: [(x + s * (u * math.cos(r) - v * math.sin(r)), y + s * (u * math.sin(r) + v * math.cos(r))) for u, v in P]; poly(T(el(0, 0, 17, 12, -.35)), PT, w=0); tra(T(((14, -4), (14, -34), (14, -66))), 6 * s, PT, False); (poly(T(el(48, -6, 17, 12, -.35)), PT, w=0), tra(T(((62, -10), (62, -40), (62, -74))), 6 * s, PT, False), poly(T([(12, -70), (65, -80), (65, -62), (12, -52)]), PT, w=0)) if dup else tra(T(((14, -66), (32, -48), (36, -28))), 9 * s, PT)
    [(nota(a + 3, b + 3, s, r, q)) for a, b, s, r, q in ((330, 700, 1.0, -.2, 1), (705, 660, .9, .25, 0), (118, 770, .8, .1, 0), (960, 790, .9, -.15, 1), (420, 430, .8, -.3, 0))]; [tra(P, 5, 214) for P in ([(300, 740), (330, 760), (370, 742), (404, 758)], [(690, 700), (722, 716), (752, 700)])]; [tra([(x + 292 + 0 * q, y - 180 + q * 30), (x + 318, y - 186 + q * 34), (x + 336, y - 190 + q * 38)], 6, 225) for q in range(3)]
    f = ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf', 84 * K); L_ = Image.new('L', im.size); q = ImageDraw.Draw(L_); t = 'Noti di Gaita'; X = 540 * K - q.textlength(t, font=f) / 2; 
    for i, ch in enumerate(t): d.text((X + 5 * K, (1262 + 9 * math.sin(i * .9)) * K + 5 * K), ch, font=f, fill=PT, anchor='lm', stroke_width=6 * K, stroke_fill=PT); d.text((X, (1262 + 9 * math.sin(i * .9)) * K), ch, font=f, fill=244, anchor='lm', stroke_width=4 * K, stroke_fill=PT); X += q.textlength(ch, font=f)
    a = np.asarray(im.resize((1080, 1350), Image.LANCZOS)) / 255.; g3 = lambda b: np.repeat(b[..., None], 3, 2); b = suave(g3(a), .9)[..., 0]; b = b * .86 + suave(g3(np.clip(b - .5, 0, 1)), 14)[..., 0] * .5 + .025; y, x = np.mgrid[0:1350, 0:1080]; v = np.clip(1.10 - (np.abs(x / 540 - 1) ** 3.2 + np.abs(y / 675 - 1) ** 3.4) * .52, 0, 1); n = rg.standard_normal((1350, 1080)); n = suave(g3(n * .16 + .5), .7)[..., 0] - .5; b = b * v * (1 + .03 * math.sin(3)) + n * .52 * (.5 + .5 * v); q = Image.new('L', (1080, 1350)); e = ImageDraw.Draw(q)
    for _ in range(9): X = R.uniform(40, 1040); Y = R.uniform(0, 1100); e.line([(X, Y), (X + R.uniform(-3, 3), Y + R.uniform(90, 500))], fill=R.choice((70, 110)), width=1)
    for _ in range(80): X, Y, r = R.uniform(0, 1080), R.uniform(0, 1350), R.choice((1, 1, 1.6, 2.4)); e.ellipse([X - r, Y - r, X + r, Y + r], fill=130)
    for _ in range(4): X, Y = R.uniform(80, 1000), R.uniform(80, 1250); e.line([(X + 26 * math.sin(k * .5 + X), Y + 5 * k + 8 * math.cos(k * .9)) for k in range(12)], fill=120, width=2, joint='curve')
    b += np.asarray(q) / 255. * .55 * np.where(np.random.default_rng(1).random((1350, 1080)) < 2, 1, 0); co = 26; yy, xx = y, x; m = (np.maximum(0, np.abs(xx - 540) - 540 + 70 + co) ** 2 + np.maximum(0, np.abs(yy - 675) - 675 + 70 + co) ** 2) ** .5; b *= np.clip((70 - m) / 5, 0, 1); b = np.clip(b, 0, 1); Image.fromarray((np.clip(np.stack([b * 1.0, b * .975, b * .92], -1), 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/02_anos_30.png')
if __name__ == '__main__': os.makedirs(OUT, exist_ok=True); [globals()[a]() for a in sys.argv[1:]]
