"""Objetos da série."""
from lab import *
def fita(P, W, Nn, m, nu=12, arc=1.1, th=.0045, n=60):
    """tira curva (secção em arco) ao longo de um caminho: braços e pernas da cadeira"""
    P = np.array(P, float); t = np.linspace(0, 1, len(P)); T = np.linspace(0, 1, n + 1)
    def cr(A): A = np.array(A, float); return np.stack([np.interp(T, t, A[:, i]) for i in range(A.shape[1])], 1)
    def sm(A, k=7): 
        for _ in range(3): B = A.copy(); B[1:-1] = (A[:-2] + A[1:-1] * 2 + A[2:]) / 4; A = B
        return A
    c = P
    for _ in range(4): q = [c[0]]; [q.extend([.75 * a + .25 * b, .25 * a + .75 * b]) for a, b in zip(c[:-1], c[1:])]; q.append(c[-1]); c = np.array(q)   # Chaikin
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; s /= s[-1]; C = np.stack([np.interp(T, s, c[:, i]) for i in range(3)], 1); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; NN = sm(cr(Nn)); NN -= (NN * D).sum(1)[:, None] * D; NN /= np.linalg.norm(NN, axis=1)[:, None]; S = np.cross(D, NN); w = np.interp(T, t, W)
    def fn(u, v): j = round(v * n); a = (u - .5) * 2 * arc; R = w[j] / 2 / math.sin(arc); return C[j] + S[j] * R * math.sin(a) + NN[j] * R * (math.cos(a) - 1)
    o = grid(fn, nu, n, m); mod(o, 'SOLIDIFY', thickness=th, offset=-1); mod(o, 'BEVEL', width=.0012, segments=2); return o
def cadeira(loc=(0, 0, 0), rz=0, m=None):
    """a cadeira de plástico branca que toda a gente conhece"""
    m = m or mat((.78, .77, .73), .34, sss=.12, var=((.62, .58, .5), 7, 1.7), rvar=(.5, 14), bump=(260, .06, 3, .002)); r = []
    def slot(u, v, xs, hw, v0, v1): return any(abs(u - x) < hw * math.sqrt(max(0, 1 - max(0, (v0 + .05 - v) / .05, (v - v1 + .05) / .05) ** 2)) and v0 < v < v1 for x in xs)
    def back(u, v): x = (u - .5) * 2; w = .205 + .035 * math.sin(v * pi * .62); top = .035 * (1 - x * x) * v ** 3; return (x * w, .185 + .085 * v + .045 * v * v - .055 * (1 - x * x) + .0, .425 + .40 * v + top)
    o = grid(back, 74, 56, m, skip=lambda u, v: slot(u, v, [.2, .32, .44, .56, .68, .8], .021, .2, .86)); mod(o, 'SMOOTH', factor=.5, iterations=4); mod(o, 'SOLIDIFY', thickness=.0055, offset=0); mod(o, 'BEVEL', width=.0015, segments=2); mod(o, 'SUBSURF', levels=1, render_levels=1); r.append(o)
    def seat(u, v): x = (u - .5) * 2; y = -.235 + .42 * v; e = max(0, abs(x) - .9) / .1; fr = max(0, .12 - v) / .12; return (x * (.232 - .03 * v), y - .012 * fr * fr * 0 + .018 * (1 - x * x) * -(1 - v), .425 - .016 * (1 - x * x) * math.sin(pi * min(1, v * 1.1)) - .03 * e * e - .034 * fr * fr)
    o = grid(seat, 74, 60, m, skip=lambda u, v: slot(v, u, [.3, .42, .54, .66, .78], .013, .22, .78)); mod(o, 'SMOOTH', factor=.5, iterations=4); mod(o, 'SOLIDIFY', thickness=.0055, offset=0); mod(o, 'BEVEL', width=.0015, segments=2); mod(o, 'SUBSURF', levels=1, render_levels=1); r.append(o)
    for s in (-1, 1):
        r.append(fita([(s * .218, .262, .69), (s * .262, .17, .668), (s * .282, .02, .655), (s * .285, -.13, .652), (s * .283, -.232, .635), (s * .274, -.238, .52), (s * .268, -.236, .40), (s * .282, -.262, .15), (s * .29, -.275, 0)], [.036, .052, .056, .056, .058, .062, .066, .052, .042], [(s * .2, .2, 1), (0, 0, 1), (0, 0, 1), (0, -.1, 1), (s * .3, -1, .8), (s * .7, -1, .1), (s * .8, -1, 0), (s * .8, -1, 0), (s * .8, -1, 0)], m))
        r.append(fita([(s * .205, .175, .47), (s * .212, .195, .40), (s * .228, .245, .18), (s * .236, .285, 0)], [.05, .07, .054, .042], [(s * .8, 1, 0)] * 4, m))
        r.append(fita([(s * .226, .19, .40), (s * .243, 0, .402), (s * .258, -.215, .398)], [.036, .04, .044], [(s, 0, .1)] * 3, m, arc=.35))
        r.append(fita([(s * .19, .19, .44), (s * .222, .235, .58), (s * .222, .275, .72), (s * .2, .305, .81)], [.045, .05, .045, .03], [(s * 1, -.4, 0)] * 4, m, arc=.8))
    r.append(fita([(-.25, -.246, .39), (0, -.256, .392), (.25, -.246, .39)], [.04, .036, .04], [(0, -1, .1)] * 3, m, arc=.4))
    e = bpy.data.objects.new('cad', None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = (0, 0, rz)
    for o in r: o.parent = e
    return e
def candeeiro(x=0, y=0, h=4.2, braço=1.1, w=900, ang=62, col=AMBAR, dx=-1):
    f = mat((.05, .05, .055), .45, metal=.8, rvar=(.7, 20), bump=(60, .2, 5)); cyl(.055, h, f, loc=(x, y, 0)); cyl(.1, .3, f, loc=(x, y, 0)); lx = x + dx * braço
    tube([(x, y, h - .05), (x + dx * .1, y, h + .2), (x + dx * .5, y, h + .32), (lx, y, h + .25)], .028, f); lathe([(.02, .12), (.05, .1), (.075, .02), (.2, -.07), (.215, -.09), (.205, -.088), (.06, -.0)], f, loc=(lx, y, h + .22)); sphere(.055, glow(col, 60), loc=(lx, y, h + .15)); foco((lx, y, h + .08), (lx, y, 0), w, col, ang, .25, .05); return lx, y, h

def voz(t, s=0):
    """envolvente de voz (sílabas, pausas). Trocar pela gravação real quando existir."""
    t = np.asarray(t, float); e = np.abs(np.sin(t * 9.1 + s)) ** .7 * (.55 + .45 * np.sin(t * 2.3 + s * 1.7)) * (.6 + .4 * np.sin(t * 23.7 + s)); return np.clip(e, .02, 1) * np.clip(np.sin(t * .9 + .5 + s * .3) + .75, .05, 1)
def ico(r, m, sub=2, **k):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); me = bpy.data.meshes.new('i'); bm.to_mesh(me); bm.free(); return obj(me, m, **k)
def gotas(f, n, r0=.0004, r1=.0016, m=None):
    """gotas pousadas numa superfície: f() devolve (ponto, normal)"""
    p = ico(1, m or agua(), 2); bpy.context.view_layer.update(); L = []
    for _ in range(n): q, nn = f(); r = random.uniform(r0 ** .5, r1 ** .5) ** 2; L.append((q, Vector(nn).to_track_quat('Z', 'Y').to_euler(), (r, r * random.uniform(.85, 1.2), r * .55)))
    return scatter([p], L)
def microfone(m4=None):
    """microfone dinâmico, cabeça para baixo no eixo z, topo da cabeça em z=0"""
    ferro = mat((.55, .55, .56), .28, metal=1, rvar=(.45, 90)); preto = mat((.028, .028, .032), .42, metal=.35, bump=(900, .12, 2, .0006), rvar=(.3, 40)); R = .0262
    n, k = 60, 34; v = []; f = []
    for j in range(k + 1):
        a = -pi / 2 + (j / k) * pi * .74
        for i in range(n): t = 2 * pi * (i + .5 * (j % 2)) / n; v.append((R * math.cos(a) * math.cos(t), R * math.cos(a) * math.sin(t), R * 1.02 + R * math.sin(a)))
    for j in range(0, k - 1):
        for i in range(n): d = j % 2; f.append((j * n + i, (j + 1) * n + (i + d - 1 + (1 - d) * 0) % n if d == 0 else (j + 1) * n + i, (j + 2) * n + i, (j + 1) * n + (i + 0) % n if d == 0 else (j + 1) * n + (i + 1) % n))
    g = mesh(v, f, m=ferro); mod(g, 'WIREFRAME', thickness=.00062, use_even_offset=False); sphere(R * .955, mat((.012, .012, .013), .95, bump=(1500, .8, 2, .0008)), 48, loc=(0, 0, R * 1.02))
    lathe([(R * .99, .0245), (R * 1.055, .0252), (R * 1.075, .0275), (R * 1.055, .0298), (R * .99, .0305)], ferro, 96)
    lathe([(R * .74, .0445), (R * .82, .046), (R * .80, .049), (R * .76, .052), (.0185, .058), (.0178, .07), (.0125, .185), (.0122, .188), (.0108, .1895), (.0105, .20), (1e-4, .2005)], preto, 96)
    lathe([(R * .745, .043), (R * .85, .0438), (R * .86, .0462), (R * .8, .047)], ferro, 96); lathe([(.0095, .199), (.0098, .2005), (.0098, .243), (.0085, .246), (.005, .25), (.0042, .29), (1e-4, .291)], ferro, 64)
    cube(.0052, .0025, .013, mat((.3, .3, .3), .4, metal=1), loc=(0, -.0158, .092), bev=.0008)
def bola(r=.11, loc=(0, 0, .11), rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); V = [np.array(v.co) for v in bm.verts]; ed = [(e.verts[0].index, e.verts[1].index) for e in bm.edges]; F3 = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    P = {}; [P.__setitem__((a, b), V[a] * 2 / 3 + V[b] / 3) for x, y in ed for a, b in ((x, y), (y, x))]; faces = []
    for f in F3: a, b, c = f; faces.append(([P[a, b], P[b, a], P[b, c], P[c, b], P[c, a], P[a, c]], 0))
    for i, v in enumerate(V):
        q = [p for (a, _), p in P.items() if a == i]; z = v / np.linalg.norm(v); x = np.cross(z, [0, .3, 1]); x /= np.linalg.norm(x); y = np.cross(z, x); q.sort(key=lambda p: math.atan2(p @ y, p @ x)); faces.append((q, 1))
    vs, fs, mi = [], [], []; N = 14
    for q, bl in faces:
        c = sum(q) / len(q)
        for i in range(len(q)):
            a, b = q[i], q[(i + 1) % len(q)]; o = len(vs); ix = {}
            for j in range(N + 1):
                for k in range(N + 1 - j): l = 1 - (j + k) / N; p = c * l + a * j / N + b * k / N; p = p / np.linalg.norm(p); h = r * (1 - .03 * math.exp(-(l / .05) ** 2) + .008 * min(1, l * 3)); ix[j, k] = len(vs); vs.append(p * h)
            for j in range(N):
                for k in range(N - j):
                    fs.append((ix[j, k], ix[j + 1, k], ix[j, k + 1])); mi.append(bl)
                    if j + k < N - 1: fs.append((ix[j + 1, k], ix[j + 1, k + 1], ix[j, k + 1])); mi.append(bl)
    o = mesh(vs, fs, loc=loc, rot=rot); o.data.materials.append(mat((.62, .56, .46), .5, var=((.2, .14, .09), 16, 1.5), rvar=(.3, 30), bump=(320, .3, 6, .001))); o.data.materials.append(mat((.03, .028, .027), .45, var=((.16, .11, .08), 26, 1.8), rvar=(.65, 30), bump=(320, .3, 6, .001))); o.data.polygons.foreach_set('material_index', mi)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def parede(x=5, z=5, y=2, cor=(.03, .2, .21), cor2=(.35, .3, .24), n=1):
    m = mat(cor, .82, var=(cor2, 1.6, 2.6), rvar=(.6, 7), bump=(16, .5, 10, .02)); return cube(2 * x, .2, z, m, loc=(0, y + .1, z / 2), bev=.01)
def vela(x, y, z, h, r=.02, acesa=True, k=26, cera=None, luz=None):
    cera = cera or mat((.85, .72, .5), .42, sss=1, bump=(60, .2, 3, .002)); p = [(1e-4, 0), (r * 1.25, 0), (r * 1.1, .004), (r, .012), (r * .99, h - .006), (r * .93, h), (r * .8, h - .001), (r * .5, h - .006), (1e-4, h - .008)]; o = lathe(p, cera, 28, loc=(x, y, z)); o.rotation_euler = (random.gauss(0, .02), random.gauss(0, .02), 0)
    for _ in range(random.randint(1, 3)): a = random.uniform(0, 6.28); L = random.uniform(.2, .7) * h; tube([(x + r * math.cos(a), y + r * math.sin(a), z + h - .004, .5), (x + r * 1.04 * math.cos(a), y + r * 1.04 * math.sin(a), z + h - L * .5, .8), (x + r * 1.03 * math.cos(a), y + r * 1.03 * math.sin(a), z + h - L, 1.3)], .0028, cera, res=3)
    tube([(x, y, z + h - .008), (x + .001, y, z + h + .004), (x + .003, y, z + h + .009)], .0008, mat((.02, .015, .01), .9), res=2)
    if acesa: dx = random.gauss(0, .003); fl = lathe([(1e-5, 0), (.0035, .004), (.0052, .010), (.0046, .018), (.0025, .028), (.0009, .037), (1e-5, .042)], luz, 14, loc=(x, y, z + h + .003)); fl.rotation_euler = (0, dx * 20, 0); fl.visible_shadow = False; ponto((x, y, z + h + .02), .16, (1, .5, .16), .008)
def hiace(loc=(0, 0, 0), rz=0):
    tinta = mat((.6, .56, .48), .3, coat=1, var=((.42, .36, .28), 2, 1.5), rvar=(.5, 9)); vid = mat((.004, .005, .006), .04, coat=1); pr = mat((.015, .015, .016), .55, bump=(300, .2, 3, .001)); cr = mat((.7, .7, .7), .16, metal=1, rvar=(.4, 30)); R = []
    pf = [(-2.38, .42), (-2.33, 1.75), (-2.27, 1.95), (-2.1, 2.03), (1.35, 2.04), (1.52, 2.0), (1.66, 1.88), (2.2, 1.17), (2.31, 1.06), (2.36, .95), (2.40, .5), (2.36, .38), (1.95, .36), (1.9, .52), (1.77, .69), (1.5, .77), (1.23, .69), (1.1, .52), (1.05, .36), (-1.0, .36), (-1.05, .52), (-1.18, .69), (-1.45, .77), (-1.72, .69), (-1.85, .52), (-1.9, .36), (-2.32, .36)]
    tp = lambda z: .86 * (1 - .11 * max(0, (z - 1.05)) ** 1.2); n = len(pf); v = [(s * tp(z), -y, z) for s in (-1, 1) for y, z in pf]; o = mesh(v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m=tinta); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); mod(o, 'BEVEL', width=.06, segments=5, limit_method='ANGLE', angle_limit=.6); mod(o, 'WEIGHTED_NORMAL'); R.append(o)
    a = math.atan2(1.88 - 1.17, 2.2 - 1.66); R.append(cube(1.42, .76, .012, vid, loc=(0, -1.945, 1.535), rot=(a, 0, 0), bev=.005)); R.append(cube(1.5, .84, .008, pr, loc=(0, -1.935, 1.525), rot=(a, 0, 0), bev=.003))
    for s in (-1, 1):
        for y0, y1 in ((-1.72, -1.0), (-.92, -.05), (.05, 1.0), (1.08, 2.05)): R.append(cube(.012, y1 - y0, .56, vid, loc=(s * .846, (y0 + y1) / 2, 1.5), rot=(0, s * -.115, 0), bev=.005))
        R += [cube(.012, 4.3, .09, mat((.5, .06, .03), .35, coat=1), loc=(s * .862, 0, .98), bev=.003), cube(.012, 4.3, .05, mat((.02, .1, .3), .35, coat=1), loc=(s * .862, 0, .88), bev=.003)]
        for y in (-1.5, 1.45): R += [torus(.255, .085, pr, loc=(s * .77, y, .34), rot=(0, pi / 2, 0)), cyl(.2, .1, cr, loc=(s * .8 - .05, y, .34), rot=(0, pi / 2, 0))]
        R += [cube(.36, .05, .2, cr, loc=(s * .57, -2.385, .82), bev=.03, seg=5), cube(.31, .02, .155, glow((1, .74, .42), 11), loc=(s * .57, -2.412, .82), bev=.008), cube(.09, .04, .19, glow((1, .3, .03), 5), loc=(s * .8, -2.37, .82), bev=.01)]
        R += [tube([(s * .82, -1.75, 1.3), (s * .98, -1.85, 1.3)], .012, pr), cube(.05, .1, .26, pr, loc=(s * 1.02, -1.86, 1.36), bev=.02)]
        R += [tube([(s * .66, -1.1, 2.14), (s * .66, 1.9, 2.14)], .018, cr)]; foco((0, 0, 0), (0, 0, -1), 1, ang=10).data.energy = 0
        l = foco((s * .57, -2.45, .82), (s * .75, -9, .1), 95, (1, .72, .4), 58, .6, .05); R.append(l)
    for i in range(8): R.append(tube([(-.66, -1.0 + i * .4, 2.13), (.66, -1.0 + i * .4, 2.13)], .012, cr))
    R += [cube(.74, .04, .17, pr, loc=(0, -2.38, .82), bev=.01), cube(1.74, .2, .2, pr, loc=(0, -2.4, .5), bev=.04, seg=5), cube(.46, .01, .11, mat((.7, .68, .6), .4), loc=(0, -2.508, .5), bev=.003)] + [cube(.7, .012, .012, cr, loc=(0, -2.405, .76 + i * .04), bev=.003) for i in range(4)]
    R += [text('ST·60·SL', .085, pr, .001, .0005, loc=(0, -2.516, .47), rot=(pi / 2, 0, 0))]; R.append(cube(1.2, .15, .012, mat((.8, .42, .06), .5), loc=(0, -1.80, 1.77), rot=(a, 0, 0), bev=.002)); R[-1].location = (0, -1.785, 1.80); R.append(text('SILENCIO', .105, pr, .001, .0004, loc=(0, -1.822, 1.772), rot=(a, 0, 0)))
    e = bpy.data.objects.new('h', None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = (0, 0, rz); [setattr(o, 'parent', e) for o in R]; return e
def coluna(loc, w=.75, h=1.0, d=.6, rz=0, cones=((0, .36, .29), (0, .78, .13))):
    cx = mat((.022, .021, .021), .62, bump=(220, .7, 5, .003), rvar=(.42, 20)); cr = mat((.45, .43, .4), .35, metal=1, rvar=(.6, 40)); bor = mat((.012, .012, .012), .5); pap = mat((.05, .045, .042), .7, bump=(150, .3, 4, .002)); caixa = cube(w, d, h, cx, loc=(0, 0, h / 2), bev=.015); R = [caixa]
    for x, z, r in cones:
        k = cyl(r * w / .75 * 1.0, .3, cx, .001, 96, loc=(x * w, -d / 2 + .16, z * h), rot=(pi / 2, 0, 0)); k.hide_render = True; R.append(k); mod(caixa, 'BOOLEAN', operation='DIFFERENCE', object=k, solver='EXACT')
        q = dict(loc=(x * w, -d / 2 - .002, z * h), rot=(pi / 2, 0, 0)); r *= w / .75; R += [lathe([(r * 1.02, -.01), (r * 1.1, 0), (r * 1.1, .012), (r * 1.02, .018), (r * .98, .012)], cr, 96, **q), torus(r * .9, r * .075, bor, **q), lathe([(r * .84, .0), (r * .6, -.05 * r / .29), (r * .3, -.1 * r / .29)], pap, 96, **q), lathe([(r * .33, -.1 * r / .29), (r * .27, -.075 * r / .29), (r * .14, -.055 * r / .29), (1e-4, -.05 * r / .29)], bor, 64, **q)] + [cyl(.009, .012, cr, loc=(x * w + math.cos(k * pi / 4) * r * 1.06, -d / 2 - .014, z * h + math.sin(k * pi / 4) * r * 1.06), rot=(pi / 2, 0, 0)) for k in range(8)]
    for sx in (-1, 1):
        for sz in (0, 1): R.append(cube(.09, .09, .09, cr, loc=(sx * (w / 2 - .036), -d / 2 + .036, sz * h + (.036 if not sz else -.036)), bev=.012))
    e = bpy.data.objects.new('c', None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = (0, 0, rz); [setattr(o, 'parent', e) for o in R]; return e
def imagem(a, nome):
    a = np.asarray(a, np.float32); h, w = a.shape[:2]; im = bpy.data.images.new(nome, w, h, float_buffer=False); b = np.ones((h, w, 4), np.float32); b[..., :3] = a[::-1] if a.ndim == 3 else a[::-1, :, None]; im.pixels.foreach_set(b.ravel()); im.update(); im.pack(); return im
def pano_tex(W=1400, H=2000, faixas=6):
    """Desenho inspirado no pano di terra: faixas tecidas, geometria preta e branca. A forma do meio é a onda da voz em degraus."""
    a = np.full((H, W, 3), (.80, .74, .62)); pt = np.array((.018, .02, .035)); fw = W // faixas; c = 20; ny = H // c
    for b in range(faixas):
        nx = fw // c; g = np.zeros((ny, nx), bool); mid = (nx - 1) / 2; e = voz(np.arange(ny // 2 + 1) * .11, b % 3)
        for j in range(ny):
            hw = round(float(e[j // 2]) * mid * .92 + .5) if b % 2 == 0 else round(abs((j % 14) - 7) / 7 * mid * .85)
            for i in range(nx): d = abs(i - mid); g[j, i] = d <= hw and not (hw - 2.5 < d < hw - 1 and hw > 2.5) if b % 2 == 0 else (hw - 1 <= d <= hw + .5 or d < hw - 2.6)
            if i in (0,): pass
        g[:, 0] = g[:, -1] = [(j // 2) % 2 == 0 for j in range(ny)]; k = np.kron(g, np.ones((c, c), bool)); s = a[:k.shape[0], b * fw:b * fw + k.shape[1]]; s[k] = pt; a[:, b * fw:b * fw + 5] = (.12, .1, .08)
    return a
def pano_mat():
    m = mat((1, 1, 1), .88, sheen=.35); N, L, b, *_ = m_api[m.name]; t = N.new('ShaderNodeTexImage'); t.image = imagem(pano_tex() ** (1 / 2.2), 'pano'); uv = N.new('ShaderNodeUVMap'); L.new(uv.outputs[0], t.inputs[0]); L.new(t.outputs[0], b.inputs['Base Color']); h = None
    for d, s in (('X', 330), ('Y', 470)): w = N.new('ShaderNodeTexWave'); w.bands_direction = d; w.inputs['Scale'].default_value = s / 6.28 * 1.0; w.inputs['Distortion'].default_value = .6; L.new(uv.outputs[0], w.inputs[0]); 
    ws = [n for n in N if n.type == 'TEX_WAVE']; x = N.new('ShaderNodeMath'); x.operation = 'MAXIMUM'; L.new(ws[0].outputs[1], x.inputs[0]); L.new(ws[1].outputs[1], x.inputs[1]); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .5; u.inputs['Distance'].default_value = .0012; L.new(x.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal']); return m
def tecido(fn, nu, nv, m, th=.0016):
    o = grid(fn, nu, nv, m); uv = o.data.uv_layers.new(name='UVMap'); vi = np.empty(len(o.data.loops), int); o.data.loops.foreach_get('vertex_index', vi); uv.data.foreach_set('uv', np.stack([(vi % (nu + 1)) / nu, (vi // (nu + 1)) / nv], 1).ravel().astype(np.float32)); mod(o, 'SOLIDIFY', thickness=th, offset=0); mod(o, 'SUBSURF', levels=1, render_levels=1); return o
def lampada(loc, k=140, r=.03, w=16):
    x, y, z = loc; v = mat((1, .97, .92), 0, trans=1, ior=1.12); o = lathe([(.012, .075), (.0125, .06), (.016, .048), (.026, .028), (.030, .006), (.028, -.012), (.018, -.026), (1e-4, -.031)], v, 48, loc=loc); o.visible_shadow = False; me = mat((.5, .4, .2), .35, metal=1); lathe([(.0135, .07), (.0142, .075), (.0142, .1), (.012, .104), (1e-4, .105)], me, 40, loc=loc); tube([(x, y, z + .1), (x, y, z + 1.5)], .0032, mat((.02, .02, .02), .5)); tube([(x - .008, y, z + .012)] + [(x + .008 * math.cos(a * 1.0) * (1 if i % 2 else -1), y + .004 * math.sin(a), z + .004 + .003 * (i % 2)) for i, a in enumerate(np.linspace(0, 3, 9))] + [(x + .008, y, z + .012)], .0006, glow((1, .5, .14), k * 2), res=2); ponto((x, y, z), w, AMBAR, .012)
def gradceu(hz, zen, k=1, p=.35):
    w = bpy.context.scene.world.node_tree; N, L = w.nodes, w.links; c = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(c.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (*hz[0], 1); e[0].position = .0; e[1].color = (*zen, 1); e[1].position = p * 2; q = e.new(p * .45); q.color = (*hz[1], 1); L.new(s.outputs[2], r.inputs[0]); L.new(r.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = k
