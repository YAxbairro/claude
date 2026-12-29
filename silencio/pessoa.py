"""Pessoa: anatomia livre do MakeHuman (CC0) + pele, olhos, cabelo fio a fio, roupa e luz por código."""
from lab import *
import gzip, json, glob
A = os.environ.get('HUM', 'humano')            # pasta com os pacotes CC0 (ver README)
D = f'{A}/mpfb/data'
def le_obj(p):
    V, T, F, FT, G, g = [], [], [], [], {}, ''
    for l in open(p):
        s = l.split()
        if not s: continue
        if s[0] == 'v': V.append([float(x) for x in s[1:4]])
        elif s[0] == 'vt': T.append([float(x) for x in s[1:3]])
        elif s[0] in 'go': g = s[1] if len(s) > 1 else ''
        elif s[0] == 'f': q = [k.split('/') for k in s[1:]]; G.setdefault(g, []).append(len(F)); F.append([int(k[0]) - 1 for k in q]); FT.append([int(k[1]) - 1 for k in q] if len(q[0]) > 1 and q[0][1] else [0] * len(q))
    return np.array(V), np.array(T) if T else np.zeros((1, 2)), F, FT, G
def alvo_mh(V, p, w=1.):
    f = gzip.open(p, 'rt') if p.endswith('.gz') else open(p)
    for l in f:
        s = l.split()
        if len(s) == 4 and s[0] != '#': V[int(s[0])] += w * np.array([float(x) for x in s[1:]])
def veste(p, B):
    """ajusta uma peça .mhclo ao corpo B"""
    sc = {}; R = []; on = False
    for l in open(p):
        s = l.split()
        if not s: continue
        if s[0] in ('x_scale', 'y_scale', 'z_scale'): k = 'xyz'.index(s[0][0]); sc[k] = abs(B[int(s[1])][k] - B[int(s[2])][k]) / float(s[3])
        elif s[0] == 'verts': on = True
        elif on and s[0].lstrip('-').isdigit():
            if len(s) >= 9: i = [int(x) for x in s[:3]]; w = [float(x) for x in s[3:6]]; d = [float(x) for x in s[6:9]]; R.append(sum(B[a] * b for a, b in zip(i, w)) + np.array([d[k] * sc.get(k, 1) for k in range(3)]))
            elif len(s) == 1: R.append(B[int(s[0])].copy())
        elif on: on = False
    return np.array(R)
cv = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) / 10
def malha(V, F, T, FT, m, nome='o', fs=None, sub=0):
    if fs is not None: F = [F[i] for i in fs]; FT = [FT[i] for i in fs]
    u = sorted({a for f in F for a in f}); ix = {a: i for i, a in enumerate(u)}; me = bpy.data.meshes.new(nome); me.from_pydata([tuple(V[a]) for a in u], [], [[ix[a] for a in f] for f in F]); uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', np.array([T[a] for f in FT for a in f], np.float32).ravel()); me.update(); o = obj(me, m, nome); o['ids'] = u
    if sub: mod(o, 'SUBSURF', levels=sub, render_levels=sub)
    return o
def tex(p, nc=False):
    im = bpy.data.images.load(os.path.abspath(p)); 
    if nc: im.colorspace_settings.name = 'Non-Color'
    return im
class Corpo:
    def __init__(s, idade=(('young', 1.),), gen='female', raça=(('african', 1.),), extra=(), cara=None, exp=None):
        s.V, s.T, s.F, s.FT, s.G = le_obj(f'{D}/3dobjs/base.obj'); t = f'{D}/targets'
        for a, w in idade:
            for rc, rw in raça: alvo_mh(s.V, f'{t}/macrodetails/{rc}-{gen}-{a}.target.gz', w * rw)
            alvo_mh(s.V, f'{t}/macrodetails/universal-{gen}-{a}-averagemuscle-averageweight.target.gz', w); alvo_mh(s.V, f'{t}/macrodetails/proportions/{gen}-{a}-averagemuscle-averageweight-idealproportions.target.gz', w)
        for p, w in extra:
            for q in ([p.replace('*', c) for c in 'lr'] if '*' in p else [p]): alvo_mh(s.V, f'{t}/{q}.target.gz', w)
        s.N = s.V.copy()
        for k, w in (cara or {}).items():
            for q in ([k + 'Left', k + 'Right'] if os.path.exists(f'{A}/fu/targets/faceunits/{k}Left.target') else [k]): alvo_mh(s.V, f'{A}/fu/targets/faceunits/{q}.target', w)
        for k, w in (exp or {}).items():
            for rc, rw in raça:
                for q in ([k.replace('*', c) for c in ('left', 'right')] if '*' in k else [k]): alvo_mh(s.V, f'{t}/expression/units/{rc}/{q}.target.gz', w * rw)
        s.rig = json.load(open(f'{D}/rigs/standard/rig.default.json')); s.rig = s.rig.get('bones', s.rig); s.W = json.load(open(f'{D}/rigs/standard/weights.default.json'))['weights']; s.cubo = {g: sorted({a for f in fs for a in s.F[f]}) for g, fs in s.G.items() if g.startswith('joint')}
    def junta(s, b, e='head'):
        h = s.rig[b][e]; st = h['strategy']; return s.N[s.cubo[h['cube_name']]].mean(0) if st == 'CUBE' else s.N[h['vertex_indices']].mean(0) if st == 'MEAN' else s.N[h['vertex_index']]
    def pose(s, rot):
        """rot={osso: (x, y, z) graus, eixos do mundo MakeHuman}. Mistura linear pelos pesos do esqueleto."""
        M = {}
        def mt(b):
            if b in M: return M[b]
            p = s.rig[b].get('parent'); P = mt(p) if p else np.eye(4); L = np.eye(4)
            if b in rot: j = s.junta(b); R = np.array(__import__('mathutils').Euler([math.radians(a) for a in rot[b]]).to_matrix()); L[:3, :3] = R; L[:3, 3] = j - R @ j
            M[b] = P @ L; return M[b]
        n = len(s.V); acc = np.zeros((n, 4, 4)); tw = np.zeros(n)
        for b, w in s.W.items():
            if b in s.rig and len(w): i = np.array([a[0] for a in w], int); q = np.array([a[1] for a in w]); acc[i] += q[:, None, None] * mt(b); tw[i] += q
        z = tw < 1e-6; acc[z] = np.eye(4); tw[z] = 1; H = np.c_[s.V, np.ones(n)]; s.V = np.einsum('nij,nj->ni', acc / tw[:, None, None], H)[:, :3]
    def pronto(s): s.P = cv(s.V); return s
# ---- materiais da pele ----
def pele(img, tom=1., sss=1.):
    m = mat((.3, .12, .06), .42, coord='UV'); N, L, b, tc, nz, rmp, mix = m_api[m.name]; t = N.new('ShaderNodeTexImage'); t.image = tex(img); L.new(tc, t.inputs[0]); ob = N.new('ShaderNodeTexCoord').outputs['Object']
    hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = tom; hs.inputs['Saturation'].default_value = .93; L.new(t.outputs[0], hs.inputs['Color'])
    man = rmp(nz(55, 6, .6, ob), .3, .7, .86, 1.12); mu = N.new('ShaderNodeVectorMath'); mu.operation = 'SCALE'; L.new(hs.outputs[0], mu.inputs[0]); L.new(man, mu.inputs['Scale']); sar = N.new('ShaderNodeTexVoronoi'); sar.inputs['Scale'].default_value = 120; L.new(ob, sar.inputs['Vector']); fr = rmp(sar.outputs[0], .16, .06, 0, .4); mk = rmp(nz(23, 3, .5, ob), .5, .66); f2 = N.new('ShaderNodeMath'); f2.operation = 'MULTIPLY'; L.new(fr, f2.inputs[0]); L.new(mk, f2.inputs[1]); L.new(mix(f2.outputs[0], mu.outputs[0], (.07, .022, .010)), b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = .17 * sss; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = .006; b.inputs['Specular IOR Level'].default_value = .5; b.inputs['IOR'].default_value = 1.4
    b.inputs['Coat Weight'].default_value = .12; b.inputs['Coat Roughness'].default_value = .28; L.new(rmp(nz(38, 5, .6, ob), .3, .7, .36, .56), b.inputs['Roughness'])
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 1150; vo.inputs['Randomness'].default_value = 1; L.new(ob, vo.inputs['Vector']); por = rmp(vo.outputs[0], 0, .45, 0, 1); fi = nz(700, 4, .7, ob); ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; L.new(fi, ad.inputs[0]); L.new(por, ad.inputs[2]); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .6; u.inputs['Distance'].default_value = .0006; L.new(ad.outputs[0], u.inputs['Height']); u2 = N.new('ShaderNodeBump'); u2.inputs['Strength'].default_value = .25; u2.inputs['Distance'].default_value = .0015; L.new(nz(110, 4, .55, ob), u2.inputs['Height']); L.new(u.outputs[0], u2.inputs['Normal']); L.new(u2.outputs[0], b.inputs['Normal']); m['col'] = 1; return m
def recorte(img, cor=(.012, .008, .006), rough=.5):
    m = mat(cor, rough); N, L, b, *_ = m_api[m.name]; t = N.new('ShaderNodeTexImage'); t.image = tex(img); L.new(t.outputs[1], b.inputs['Alpha']); return m
def olho(c, r, mira, iris=(.060, .022, .008)):
    """globo com íris em relevo, pupila e córnea de vidro. mira = direção"""
    q = Vector(mira).to_track_quat('Z', 'Y').to_euler(); a0 = .50; es = mat((.80, .76, .72), .22, sss=.25, coat=.6, var=((.72, .56, .50), 180, 1.3)); es.node_tree.nodes['Principled BSDF'].inputs['Subsurface Scale'].default_value = .002
    e1 = lathe([(max(1e-5, r * math.sin(a)), r * math.cos(a)) for a in np.linspace(pi, a0, 40)], es, 96, loc=c, rot=q)
    ri = r * math.sin(a0); zi = r * math.cos(a0); im = mat(iris, .35, coord='Object'); N, L, b, tc, nz, rmp, mix = m_api[im.name]; sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc, sp.inputs[0]); at = N.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; L.new(sp.outputs[1], at.inputs[0]); L.new(sp.outputs[0], at.inputs[1]); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; sc = N.new('ShaderNodeVectorMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = (1 / ri, 1 / ri, 0); L.new(tc, sc.inputs[0]); L.new(sc.outputs[0], ln.inputs[0]); R = ln.outputs['Value']; cb = N.new('ShaderNodeCombineXYZ'); L.new(at.outputs[0], cb.inputs[0]); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = .35; L.new(R, m2.inputs[0]); L.new(m2.outputs[0], cb.inputs[1]); f = nz(9, 6, .65, cb.outputs[0]); c1 = mix(rmp(f, .35, .65), iris, tuple(min(1, x * 3.4) for x in iris)); c2 = mix(rmp(R, .70, 1.0), c1, (.012, .006, .004)); c3 = mix(rmp(R, .40, .37), c2, (.001, .001, .001)); L.new(c3, b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Roughness'].default_value = .9
    e2 = lathe([(1e-5, zi - .0007), (ri * .38, zi - .0007), (ri * .6, zi - .0009), (ri * .98, zi - .0003), (ri * 1.02, zi + .0001)], im, 96, loc=c, rot=q); co = mat((1, 1, 1), .0, trans=1, ior=1.37); k = lathe([(max(1e-5, ri * 1.12 * t), (r * 1.004 * math.cos(math.asin(min(1, ri * 1.12 * t / (r * 1.004)))) + .0011 * max(0, 1 - (t * 1.05) ** 2))) for t in np.linspace(1, 0, 24)], co, 96, loc=c, rot=q); k.visible_shadow = False; return [e1, e2, k]
# ---- pelos ----
def fios(L, m, r0=.00004, r1=.000012, nome='fios'):
    """L = lista de arrays (n,3): curvas de cabelo do Cycles"""
    h = bpy.data.hair_curves.new(nome); h.add_curves([len(a) for a in L]); P = np.concatenate(L).astype(np.float32); h.points.foreach_set('position', P.ravel()); t = np.concatenate([np.linspace(0, 1, len(a)) for a in L]).astype(np.float32); R = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); R.data.foreach_set('value', r0 + (r1 - r0) * t ** 1.5); h.materials.append(m); o = bpy.data.objects.new(nome, h); bpy.context.scene.collection.objects.link(o); return o
def cabelo_mat(mel=.86, verm=.45, rough=.28, rr=.35):
    m = bpy.data.materials.new('cab'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); h = t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'MELANIN'
    for k, v in (('Melanin', mel), ('Melanin Redness', verm), ('Roughness', rough), ('Radial Roughness', rr), ('Random Color', .25), ('Random Roughness', .2)):
        if k in h.inputs: h.inputs[k].default_value = v
    u = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(h.outputs[0], u.inputs[0]); return m
def amostra(V, F, T, FT, fs, n, img=None, teste=None):
    """pontos ao acaso na malha: (ponto, normal, uv)"""
    tr = []; 
    for i in fs:
        f, g = F[i], FT[i]
        for k in range(1, len(f) - 1): tr.append((f[0], f[k], f[k + 1], g[0], g[k], g[k + 1]))
    tr = np.array(tr); a, b, c = V[tr[:, 0]], V[tr[:, 1]], V[tr[:, 2]]; nn = np.cross(b - a, c - a); ar = np.linalg.norm(nn, axis=1); vn = np.zeros_like(V)
    for k in range(3): np.add.at(vn, tr[:, k], nn)
    vn /= np.linalg.norm(vn, axis=1)[:, None] + 1e-12; q = np.random.choice(len(tr), n, p=ar / ar.sum()); u = np.random.rand(n, 2); fl = u.sum(1) > 1; u[fl] = 1 - u[fl]; w = np.c_[1 - u.sum(1), u]; P = sum(V[tr[q, k]] * w[:, k:k + 1] for k in range(3)); Nn = sum(vn[tr[q, k]] * w[:, k:k + 1] for k in range(3)); Nn /= np.linalg.norm(Nn, axis=1)[:, None]; U = sum(T[tr[q, k + 3]] * w[:, k:k + 1] for k in range(3)); return P, Nn, U
def cor_uv(img, U):
    from PIL import Image; a = np.asarray(Image.open(img).convert('RGBA')) / 255.; h, w = a.shape[:2]; return a[np.clip(((1 - U[:, 1] % 1) * h).astype(int), 0, h - 1), np.clip((U[:, 0] % 1 * w).astype(int), 0, w - 1)]
