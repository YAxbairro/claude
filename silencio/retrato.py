from pessoa import *
def cachos(c, sk, n=2500, per=17, comp=.125, seed=5):
    """caracóis: cada madeixa é uma mola; cada fio da madeixa segue-a com pequenas diferenças"""
    rg = np.random.default_rng(seed); np.random.seed(seed); P, Nn, U = amostra(c.P, c.F, c.T, c.FT, c.G['body'], 90000); al = c.P[c.F[c.G['body'][0]][0]]; k = cor_uv(sk, U)[:, :3].max(1); top = c.P[:13380, 2].max(); vv = 1 - U[:, 1]; ok = (P[:, 2] > top - .23) & (k < .26) & (U[:, 0] > .6) & ~((U[:, 0] > .765) & (vv > .37) & (vv < .66)) & (vv < .88); fina = ok & (k > .15); P0, N0 = P[fina], Nn[fina]; P, Nn = P[ok][:n], Nn[ok][:n]; ct = P.mean(0) + np.array([0, 0, -.005]); print('raizes', ok.sum(), top); L = []; T = np.linspace(0, 1, 46)
    for p, nn in zip(P, Nn):
        ln = comp * rg.uniform(.7, 1.15) * (1 + .25 * max(0, nn[2])); d = (p - ct); d /= np.linalg.norm(d); d = d * .75 + nn * .5 + rg.normal(0, .2, 3); d += np.array([.15 * rg.normal(), -.55, -.10]) * (nn[1] < -.2) * (p[2] < top - .02); d /= np.linalg.norm(d); ln *= 1 - .45 * (nn[1] < -.35) * (p[2] < top - .055); w = ln * T; sp = p + d * (w - .38 * w ** 2 / ln)[:, None] + np.array([0, 0, -1]) * (.42 * w ** 2 / ln)[:, None] + np.array([d[0], d[1], 0]) * (.12 * w ** 2 / ln)[:, None]
        t = np.gradient(sp, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; a = np.cross(t, rg.normal(0, 1, 3)); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(t, a); R = rg.uniform(.0050, .0095); vt = ln / rg.uniform(.017, .027) * 2 * pi; ph = rg.uniform(0, 6.28); s = rg.choice((-1, 1)); g = np.minimum(1, T * 5)
        for _ in range(per):
            q = ph + rg.normal(0, .2) + s * vt * T * (1 + rg.normal(0, .006)); r = R * g * rg.uniform(.85, 1.12); o = rg.normal(0, .0011, 3); fz = rg.normal(0, .0016, 3) * (rg.random() < .07) * 6; L.append(sp + a * (np.cos(q) * r)[:, None] + b * (np.sin(q) * r)[:, None] + o * (.4 + T)[:, None] + fz * (T ** 2)[:, None])
    ff = np.argsort(rg.random(len(P0)))[:1100]
    for p, nn in zip(P0[ff], N0[ff]):
        if nn[1] > .3: continue
        ln = rg.uniform(.022, .045); d = nn * .55 + np.array([rg.normal(0, .4), -.1, rg.uniform(-.2, .7)]); d /= np.linalg.norm(d); t = np.linspace(0, 1, 26); sp = p + d * (ln * t)[:, None] + np.array([0, 0, -1]) * (ln * .5 * t ** 2)[:, None]; a = np.cross(d, rg.normal(0, 1, 3)); a /= np.linalg.norm(a); b = np.cross(d, a); R = rg.uniform(.002, .0045); vt = ln / .011 * 2 * pi; ph = rg.uniform(0, 6.28)
        for _ in range(7): q = ph + rg.normal(0, .25) + vt * t; g = np.minimum(1, t * 4) * R * rg.uniform(.8, 1.15); L.append(sp + a * (np.cos(q) * g)[:, None] + b * (np.sin(q) * g)[:, None] + rg.normal(0, .0009, 3) * t[:, None])
    return fios(L, cabelo_mat(.9, .5), .00006, .00003)
def sobrancelha(W, F, T, FT, png, n=9000):
    P, Nn, U = amostra(W, F, T, FT, range(len(F)), n); al = cor_uv(png, U)[:, 3]; rg = np.random.default_rng(2); L = []; Nn = np.where(Nn[:, 1:2] > 0, -Nn, Nn); mx = P[:, 0].mean()
    for p, q, a in zip(P, Nn, al):
        if a < rg.uniform(.25, .9): continue
        s = 1 if p[0] > mx else -1; hf = P[(P[:, 0] > mx) == (p[0] > mx)]; t = abs(p[0] - (hf[:, 0].min() if s > 0 else hf[:, 0].max())) / (np.ptp(hf[:, 0]) + 1e-9); d = np.array([s * (.25 + .9 * t), 0, .95 - 1.15 * t]) + rg.normal(0, .13, 3); d -= q * (d @ q); d /= np.linalg.norm(d); ln = rg.uniform(.0035, .0065); L.append(np.array([p + q * .0001, p + d * ln * .5 + q * .0009, p + d * ln + q * .0005]))
    return fios(L, cabelo_mat(.96, .4), .00005, .000012, 'sobr')
def casco(c, n=360):
    """raio exterior do tronco (com braços) por ângulo e altura, para assentar o folho"""
    from mathutils.bvhtree import BVHTree
    b = BVHTree.FromPolygons([tuple(v) for v in c.P], [c.F[i] for i in c.G['body']] + [c.F[i] for i in c.G['helper-tights']]); eixo = c.P[c.cubo['joint-spine-1']].mean(0)
    def R(z):
        r = np.array([.0] * n)
        for i in range(n):
            a = 2 * pi * i / n; d = Vector((math.cos(a), math.sin(a), 0)); h = b.ray_cast(Vector((eixo[0], eixo[1], z)) + d * .6, -d); r[i] = .6 - h[3] if h[0] else .1
        x = np.arange(n); k = np.exp(-(np.minimum(x, n - x) / 7) ** 2); k /= k.sum(); m = np.max([np.roll(r, s) for s in range(-7, 8)], 0); return np.maximum(np.real(np.fft.ifft(np.fft.fft(m) * np.fft.fft(k))), r)
    return eixo, R
def vestido(c, cor=(.80, .36, .02), z0=.500, h=.135):
    m = mat(cor, .78, var=(tuple(x * .82 for x in cor), 9, 1.5), sheen=.25, bump=(24, .35, 5, .006)); N, L, b, tc, nz, rmp, mix = m_api[m.name]; b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Scale'].default_value = .004
    bu = [n for n in N if n.type == 'BUMP'][0]; ws = []
    for d in 'XZ': w = N.new('ShaderNodeTexWave'); w.bands_direction = d; w.inputs['Scale'].default_value = 330; w.inputs['Distortion'].default_value = 1.2; L.new(tc, w.inputs[0]); ws.append(w)
    x = N.new('ShaderNodeMath'); x.operation = 'ADD'; L.new(ws[0].outputs[1], x.inputs[0]); L.new(ws[1].outputs[1], x.inputs[1]); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .35; u.inputs['Distance'].default_value = .0006; L.new(x.outputs[0], u.inputs['Height']); L.new(bu.outputs[0], u.inputs['Normal']); L.new(u.outputs[0], b.inputs['Normal'])
    arm = {a for q in 'LR' for o in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'shoulder01') for a, w in c.W.get(f'{o}.{q}', []) if w > .5}; fs = [i for i in c.G['helper-tights'] if c.P[c.F[i], 2].mean() < z0 - .03 and c.P[c.F[i], 2].min() > -.15]; o = malha(c.P, c.F, c.T, c.FT, m, 'vestido', fs, 0); mod(o, 'SMOOTH', factor=.5, iterations=3); mod(o, 'SUBSURF', levels=2, render_levels=2); mod(o, 'SOLIDIFY', thickness=.007, offset=1)
    e, R = casco(c); zs = np.linspace(0, 1, 15); RR = np.array([R(z0 - h * t) for t in zs]); nu = 1080; rg = np.random.default_rng(4); ph = rg.uniform(0, 6.28, 6)
    def folho(z1, hh, off, amp, frq, sd):
        def fn(u, v):
            a = 2 * pi * u; t = (z0 - (z1 - hh * v)) / h; i = u * 360; j = min(max(t, 0), 1) * 14; j0 = int(min(j, 13)); i0 = int(i) % 360; fi = i - int(i); fj = j - j0; r = (RR[j0, i0] * (1 - fi) + RR[j0, (i0 + 1) % 360] * fi) * (1 - fj) + (RR[j0 + 1, i0] * (1 - fi) + RR[j0 + 1, (i0 + 1) % 360] * fi) * fj
            f = frq + 0; w = math.sin(a * f + 1.6 * math.sin(a * 7 + sd) + 1.1 * math.sin(a * 13 + sd * 2)); g = v ** .8; r += off + amp * g * (w * .5 + .5) + .010 * g + .0012 * math.sin(a * 170 + sd) * (1 - g) + .002 * math.sin(a * 61 + v * 3) * g
            return e[0] + r * math.cos(a), e[1] + r * math.sin(a), z1 - hh * v + .006 * g * math.sin(a * f * .5 + sd) + .010 * math.sin(a) * -1 * 0
        o = grid(fn, nu, 26, m); mod(o, 'SOLIDIFY', thickness=.0012, offset=0); return o
    folho(z0, .115, .003, .017, 38, 1.); folho(z0 + .010, .062, .008, .013, 47, 4.); [tube([folhinho(a) for a in np.linspace(0, 2 * pi, 180, endpoint=False)], .0036, m, cyc=True) for folhinho in [lambda a: (e[0] + (RR[0, int(a / 2 / pi * 360) % 360] + .007) * math.cos(a), e[1] + (RR[0, int(a / 2 / pi * 360) % 360] + .007) * math.sin(a), z0 + .010)]]
def brincos(c):
    ou = mat((.95, .62, .22), .12, metal=1, rvar=(.25, 60)); ids = c.P[:13380]; top = ids[:, 2].max()
    for s in (1, -1):
        e = c.G['body']; q = ids[(ids[:, 2] > top - .165) & (ids[:, 2] < top - .10)]; k = q[np.argmax(q[:, 0] * s)]; near = q[np.linalg.norm(q - k, axis=1) < .03]; lo = near[np.argmin(near[:, 2])]; torus(.024, .0016, ou, 128, 20, name='BR', loc=(lo[0] + .002 * s, lo[1], lo[2] - .021), rot=(pi / 2, 0, 1.2 * s)); sphere(.0032, ou, 24, name='BR', loc=(lo[0] + .003 * s, lo[1] - .001, lo[2] + .004))
OLHOS = {}; CARTAO = [None, None]
ROSTO = dict(raça=(('african', .62), ('caucasian', .38)), extra=[('head/head-oval', .7), ('mouth/mouth-upperlip-volume-incr', .75), ('mouth/mouth-lowerlip-volume-incr', .45), ('mouth/mouth-upperlip-height-incr', .4), ('mouth/mouth-laugh-lines-in', .15), ('cheek/*-cheek-volume-incr', .25), ('eyes/*-eye-scale-incr', .35), ('cheek/*-cheek-bones-incr', .4), ('eyebrows/eyebrows-trans-up', .3), ('chin/chin-triangle', .35), ('neck/neck-scale-vert-decr', .45), ('torso/measure-shoulder-dist-decr', .6), ('head/head-scale-vert-decr', .12)], exp={'mouth-corner-puller': .38, 'mouth-upward-retraction': .62, 'mouth-parling': .15, 'eyebrows-*-inner-up': .4}, cara=dict(cheekSquint=.32, eyeSquint=.1))
def cena(rasc=False, R=ROSTO, brow='010', pose=None):
    s = reset(); c = Corpo(**R)
    c.pose(pose or {'upperarm01.L': (0, 0, -32), 'upperarm01.R': (0, 0, 32), 'spine03': (0, -10, 0), 'spine02': (0, -10, 0), 'neck01': (0, 12, 0), 'neck02': (0, 12, -2), 'head': (-1, 13, -5)}); c.pronto(); sk = glob.glob(f'{A}/sys/skins/young_african_female/*.png')[0]; body = malha(c.P, c.F, c.T, c.FT, pele(sk, 1.6), 'corpo', c.G['body'], 2)
    top = c.P[:13380, 2].max(); hd = {}
    for l in 'lr': v = c.P[sorted({a for f in c.G[f'helper-{l}-eye'] for a in c.F[f]})]; hd[l] = v.mean(0); re = (v.max(0) - v.min(0))[2] / 2
    CA = Vector((.58, -1.5, top - .12)); OLHOS.update({l: olho(tuple(hd[l]), re, CA - Vector(hd[l])) for l in 'lr'})
    for n, d, mt in (('teeth/teeth_base', 'teeth_base', None), ('tongue/tongue01', 'tongue01', None), ('eyelashes/eyelashes01', 'eyelashes01', 1), (f'eyebrows/eyebrow{brow}', f'eyebrow{brow}', 1)):
        p = f'{A}/sys/{n}/{d}'; V, T, F, FT, G = le_obj(p + '.obj'); W = cv(veste(p + '.mhclo', c.V)); png = [x for x in glob.glob(f'{A}/sys/{n}/*.png')][0]
        if mt: m = recorte(png)
        else: m = mat((.86, .82, .76), .16, sss=.2, coat=.5); N, L, b, tc, nz, rmp, mix = m_api[m.name]; t = N.new('ShaderNodeTexImage'); t.image = tex(png); q = N.new('ShaderNodeGamma'); q.inputs[1].default_value = .38; bw = N.new('ShaderNodeRGBToBW'); L.new(t.outputs[0], bw.inputs[0]); mu = N.new('ShaderNodeVectorMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = (1.2, 1.1, .95); L.new(bw.outputs[0], q.inputs[0]); L.new(q.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], b.inputs['Base Color']) if 'teeth' in n else L.new(t.outputs[0], b.inputs['Base Color'])
        if 'brow' in n: CARTAO[:] = [W, p + '.mhclo']; sobrancelha(W, F, T, FT, png);
        else: malha(W, F, T, FT, m, d, None, 1)
    vestido(c); brincos(c)
    if not rasc: cachos(c, sk)
    return c, sk, top
TH = math.atan2(.58, 1.5)
def loc(x, y, z=0): return (x * math.cos(TH) - y * math.sin(TH), x * math.sin(TH) + y * math.cos(TH), z)
CORES = [(.90, .50, .06), (.85, .20, .13), (.05, .45, .48), (.88, .36, .38), (.10, .30, .62), (.90, .80, .62), (.32, .55, .18), (.95, .62, .30), (.62, .16, .30), (.30, .62, .62)]
def casario(ch):
    R = random.Random(8); br = mat((.85, .82, .76), .8); vd = mat((.03, .06, .08), .08, coat=1); T = {c: mat(c, .82, var=(tuple(x * .8 + .06 for x in c), 1.3, 2), bump=(9, .4, 9, .02)) for c in CORES}; k = 0
    for y, zb, n in ((13, -.2, 5), (19, 1.3, 7), (26, 3.0, 9), (34, 4.9, 12)):
        x = -n * 1.35 + R.uniform(-.6, .6)
        for i in range(n):
            w, h, d = R.uniform(2.1, 3.3), R.uniform(2.6, 4.4), 3; cx = x + w / 2; x += w + R.choice((.0, .05, .3)); c = CORES[(k * 3 + i) % 10]; k += 1; dz = R.uniform(-.3, .4); z = ch + zb + dz
            def P(o, u, v, zz): o.location = loc(cx + u, y + v, zz); o.rotation_euler = (0, 0, TH); return o
            P(cube(w, d, h + 2, T[c], bev=.02), 0, d / 2, z + h / 2 - 1); P(cube(w + .12, d + .1, .12, br, bev=.01), 0, d / 2, z + h)
            nj = 2 if w < 2.7 else 3; por = R.randrange(nj); f = T[CORES[(k + 4) % 10]]
            for a in range(2 if h > 3.2 else 1):
                for j in range(nj):
                    u = (j - (nj - 1) / 2) * w / nj * .92; zz = z + 1.45 + a * 1.75
                    if a == 0 and j == por: P(cube(.92, .08, 2.12, br, bev=.01), u, -.01, z + 1.0); P(cube(.76, .1, 1.98, f, bev=.01), u, -.02, z + .97)
                    else: P(cube(.86, .08, 1.06, br, bev=.01), u, -.01, zz); P(cube(.7, .1, .9, vd, bev=0), u, -.02, zz); [P(cube(.36, .05, .96, f, bev=.01), u + s * .56, -.03, zz) for s in (-1, 1)]; P(cube(.98, .2, .06, br, bev=.01), u, -.06, zz - .55)
            if R.random() < .45: q = cyl(.42, .8, mat((.04, .16, .5), .4), loc=loc(cx + w * .2, y + 1.2, z + h + .05))
    mesh([loc(-30, 6, ch), loc(30, 6, ch), loc(40, 60, ch + 11), loc(-40, 60, ch + 11)], [(0, 1, 2, 3)], m=mat((.30, .19, .10), .95, var=((.2, .16, .07), .6, 2), bump=(2, 1, 8, .3))); plano(60, mat((.42, .35, .27), .85, bump=(20, .5, 8, .01)), ch)
def bandeiras(z):
    R = random.Random(3); M = [mat(c, .7, sss=0) for c in ((.95, .55, .03), (.85, .06, .12), (.02, .35, .65), (.95, .9, .82), (.05, .5, .2), (.9, .2, .45))]
    for m in M: b = m_api[m.name][2]; b.inputs['Thin Wall'].default_value = True; b.inputs['Transmission Weight'].default_value = .35; b.inputs['Roughness'].default_value = .9
    for y, za, zb, fl in ((2.0, .42, .60, .17), (3.4, .82, .62, .22), (5.2, .95, 1.25, .3)):
        x0, x1 = -1.9 - y * .15, 1.9 + y * .15; f = lambda t: (x0 + (x1 - x0) * t, za + (zb - za) * t - fl * 4 * t * (1 - t) * .55); tube([loc(f(t)[0], y, z + f(t)[1]) for t in np.linspace(0, 1, 40)], .003, mat((.8, .78, .7), .8), res=2); n = int((x1 - x0) / .165)
        for i in range(n):
            u = (i + .5) / n; a, b = f(u); w = .125; h = .17; cu = R.uniform(-.05, .05); tw = R.uniform(-.5, .5); m = M[(i * 5 + int(y)) % 6]
            def fn(s, v, a=a, b=b, cu=cu, tw=tw): e = (s - .5) * w; ph = v * v; zz = -h * v + (h * .30 * (1 - abs(s - .5) * 2) if v > .99 else 0); return loc(a + e * math.cos(tw * ph), y + e * math.sin(tw * ph) + cu * ph + .012 * math.sin(s * 5 + v * 4), z + b + zz)
            o = grid(fn, 6, 8, m, name='band'); p = Vector(loc(a, y, z + b)); o.data.transform(Matrix.Translation(-p)); o.location = p; o['i'] = i + int(y) * 3
def buganvilia(ce, n=1500, r=(.22, .2, .42), seed=2):
    """três brácteas e uma flor por ramo, com folhas"""
    R = random.Random(seed); M = [mat(c, .55, sss=.0) for c in ((.80, .03, .22), (.70, .02, .30), (.90, .08, .20))]; F = mat((.07, .20, .03), .4, var=((.12, .28, .05), 20, 2))
    for m in M + [F]: b = m_api[m.name][2]; b.inputs['Thin Wall'].default_value = True; b.inputs['Transmission Weight'].default_value = .4 if m is not F else .25
    def pet(m, L, W, cup):
        o = grid(lambda u, v: (lambda s: ((u - .5) * W * s, L * v, cup * L * (v * v * 1.1 - .15) + .16 * W * abs(u - .5) * 2 * s - .02 * L * math.sin(v * 9)))(math.sin(pi * min(1, v * .93 + .05)) ** .75), 6, 9, m); return o
    pr = []
    for m in M:
        for q in range(2):
            v, f = [], []
            for k in range(3): p = pet(m, .024, .021, .75); a = k * 2 * pi / 3; ro = Matrix.Rotation(a, 3, 'Z'); o0 = len(v); v += [ro @ x.co for x in p.data.vertices]; f += [tuple(i + o0 for i in g.vertices) for g in p.data.polygons]; bpy.data.objects.remove(p)
            pr.append(mesh(v, f, m=m))
    bpy.context.view_layer.update(); P = [[] for _ in pr]; Lf = []; cl = [(R.gauss(0, .55), R.gauss(0, .5), R.gauss(0, .5)) for _ in range(26)]
    for i in range(n): c = R.choice(cl); d = Vector((c[0] + R.gauss(0, .16), c[1] + R.gauss(0, .2), c[2] + R.gauss(0, .11))); q = (ce[0] + d.x * r[0], ce[1] + d.y * r[1], ce[2] + d.z * r[2]); P[R.randrange(len(pr))].append((q, (R.uniform(-1.4, 1.4), R.uniform(-1.4, 1.4), R.uniform(0, 6)), R.uniform(.75, 1.25)))
    for i in range(n // 2): d = Vector((R.gauss(0, .55), R.gauss(0, .55), R.gauss(0, .55))); Lf.append(((ce[0] + d.x * r[0], ce[1] + d.y * r[1] + .02, ce[2] + d.z * r[2]), (R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(0, 6)), R.uniform(.9, 1.7)))
    [scatter([a], b) for a, b in zip(pr, P)]; lf = pet(F, .036, .024, .25); bpy.context.view_layer.update(); scatter([lf], Lf); md = mat((.12, .07, .04), .9)
    for _ in range(9): a = [ce[k] + R.gauss(0, .5) * r[k] for k in range(3)]; tube([(ce[0] - .25 + .1 * R.random(), ce[1] + .1, ce[2] + r[2] * 1.4), ((a[0] + ce[0]) / 2 - .05, a[1], (a[2] + ce[2]) / 2 + .18), tuple(a), (a[0] + .06, a[1], a[2] - .14)], .0024, md, res=2)
def penugem(c, sk, n=42000):
    P, Nn, U = amostra(c.P, c.F, c.T, c.FT, [i for i in c.G['body'] if c.P[c.F[i], 2].min() > .50], n); k = cor_uv(sk, U)[:, :3].max(1) > .24; rg = np.random.default_rng(1); L = []
    for p, q in zip(P[k], Nn[k]): d = q * .45 + np.array([0, 0, -.6]) + rg.normal(0, .25, 3); ln = rg.uniform(.0007, .0019); L.append(np.array([p, p + (q * .7 + d * .4) * ln * .5, p + (q * .5 + d * .8) * ln]))
    return fios(L, cabelo_mat(.32, .5), .000009, .000003, 'penugem')
def dia(el=38, az=-60, k=.125):
    w = bpy.context.scene.world.node_tree; N, L = w.nodes, w.links; s = N.new('ShaderNodeTexSky'); s.sun_elevation = math.radians(el); s.sun_disc = False; s.sun_rotation = math.radians(az); L.new(s.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = k
def sol(d, k=4.2, col=(1, .86, .66)): l = bpy.data.lights.new('sol', 'SUN'); l.energy = k; l.color = col; l.angle = .012; o = obj(l, smooth=False); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); return o
def retrato():
    c, sk, top = cena(); penugem(c, sk); ch = c.P[:13380, 2].min(); antes = set(bpy.data.objects); casario(ch); bandeiras(top - .02); col = bpy.data.collections.new('fundo'); [col.objects.link(o) for o in set(bpy.data.objects) - antes]
    buganvilia(loc(-.40, .42, top - .16)); buganvilia(loc(.47, .62, top + .02), 1100, (.15, .2, .34), 5); dia()
    d = loc(.95, .42); sol((-d[0], -d[1], -1.12), 6.5); d = loc(-.7, -1); s2 = sol((-d[0], -d[1], -.9), 2.7); s2.light_linking.receiver_collection = col
    area(loc(-1.2, -1.7, top + .3), (0, 0, top - .15), 30, 1.2, 1.2, (1, .95, .88)); area(loc(.9, -1.3, top - .7), (0, 0, top - .15), 8, .9, .6, (1, .8, .6))
    pt = 'perto' in sys.argv; cam((.58, -1.5, top - .20), (.01, 0, top - (.10 if pt else .125)), 215 if pt else 92, (.03, -.115, top - .105), 7 if pt else 3.2); render('perto' if pt else '21_mulher_ao_sol', 960, 1200, spp=int(os.environ.get('N', 150)), exp=.92, glowk=.09, sat=1.12, vin=.22, frio=0, grao=.008)
if __name__ == '__main__': retrato()
