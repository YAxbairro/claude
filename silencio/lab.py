"""Estúdio: geometria, materiais, luz, chuva, neblina e revelação final. Tudo por código (Blender/Cycles)."""
import bpy, bmesh, math, os, sys, time, random, warnings
import numpy as np
from mathutils import Vector, Matrix, noise
warnings.filterwarnings('ignore')
AMBAR = (1.0, .46, .13); AZUL = (.25, .45, 1.0); pi = math.pi
Q = float(os.environ.get('Q', 1))      # 1 = final; .35 = rascunho
AM = float(os.environ.get('AM', .4))  # amostras: .4 chega com denoise; 1 = máximo
OUT = os.environ.get('OUT', 'imagens')

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.012, .018, .035, 1); bg.inputs[1].default_value = .35
    c.max_bounces = 10; c.diffuse_bounces = 3; c.glossy_bounces = 5; c.transmission_bounces = 9; c.volume_bounces = 1; c.sample_clamp_indirect = 6; c.sample_clamp_direct = 0; c.caustics_reflective = False; c.caustics_refractive = False
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    random.seed(3); np.random.seed(3); return s
def world(col, k): b = bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = k

# ---- materiais ----
def _set(b, **k):
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
def mat(col=(.5, .5, .5), rough=.5, metal=0, coat=0, trans=0, emit=0, ecol=None, sss=0, ior=1.5, bump=None, var=None, rvar=None, sheen=0, coord='Object', film=0):
    """bump=(escala, força, detalhe)  var=(cor2, escala, contraste)  rvar=(rug2, escala)"""
    m = bpy.data.materials.new('m'); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; b = N['Principled BSDF']
    _set(b, Base_Color=(*col, 1), Roughness=rough, Metallic=metal, Coat_Weight=coat, Transmission_Weight=trans, IOR=ior, Subsurface_Weight=sss, Sheen_Weight=sheen, Coat_Roughness=.04)
    if sss: b.inputs['Subsurface Radius'].default_value = (1, .45, .25); b.inputs['Subsurface Scale'].default_value = .02
    if film: b.inputs['Thin Film Thickness'].default_value = film
    if emit: b.inputs['Emission Color'].default_value = (*(ecol or col), 1); b.inputs['Emission Strength'].default_value = emit
    tc = N.new('ShaderNodeTexCoord').outputs[coord]
    def nz(sc, det=8, r=.6, src=None): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = r; L.new(src or tc, n.inputs['Vector']); return n.outputs[0]
    def rmp(v, a, c, A=0, C=1): n = N.new('ShaderNodeMapRange'); n.inputs[1].default_value = a; n.inputs[2].default_value = c; n.inputs[3].default_value = A; n.inputs[4].default_value = C; L.new(v, n.inputs[0]); return n.outputs[0]
    def mix(f, a, c): n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; L.new(f, n.inputs[0]); [L.new(x, n.inputs[i]) if hasattr(x, 'links') else setattr(n.inputs[i], 'default_value', (*x, 1)) for i, x in ((6, a), (7, c))]; return n.outputs[2]
    if var: L.new(mix(rmp(nz(var[1]), .5 - .5 / var[2], .5 + .5 / var[2]), col, var[0]), b.inputs['Base Color'])
    if rvar: L.new(rmp(nz(rvar[1], 6), .35, .65, rough, rvar[0]), b.inputs['Roughness'])
    if bump: u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump[1]; u.inputs['Distance'].default_value = bump[3] if len(bump) > 3 else .01; L.new(nz(bump[0], bump[2]), u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    m['t'] = 1; m_api[m.name] = (N, L, b, tc, nz, rmp, mix); return m
m_api = {}
def glow(col, k): m = bpy.data.materials.new('g'); m.use_nodes = True; N = m.node_tree.nodes; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = k; return m
def agua(): return mat((.9, .95, 1), .015, trans=1, ior=1.33, bump=(5, .05, 2))

# ---- geometria ----
def obj(me, m=None, name='o', loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, scl=(1, 1, 1)):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = scl if hasattr(scl, '__len__') else (scl,) * 3
    if m: me.materials.clear(); me.materials.append(m)
    if smooth and hasattr(me, 'polygons'): me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def mesh(v, f, **k): me = bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); me.validate(); me.update(); return obj(me, **k)
def mod(o, ty, **k): m = o.modifiers.new(ty, ty); [setattr(m, a, b) for a, b in k.items()]; return m
def cube(sx, sy, sz, m=None, loc=(0, 0, 0), rot=(0, 0, 0), bev=.004, seg=3, **k):
    x, y, z = sx / 2, sy / 2, sz / 2; o = mesh([(a * x, b * y, c * z) for c in (-1, 1) for b in (-1, 1) for a in (-1, 1)], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m=m, loc=loc, rot=rot, **k)
    if bev: mod(o, 'BEVEL', width=bev, segments=seg, harden_normals=False)
    mod(o, 'WEIGHTED_NORMAL'); return o
def lathe(pts, m=None, n=64, close=False, **k):
    """pts = [(raio, z)] de baixo para cima"""
    v = [(r * math.cos(2 * pi * i / n), r * math.sin(2 * pi * i / n), z) for r, z in pts for i in range(n)]; P = len(pts)
    f = [(j * n + i, j * n + (i + 1) % n, ((j + 1) % P) * n + (i + 1) % n, ((j + 1) % P) * n + i) for j in range(P if close else P - 1) for i in range(n)]; o = mesh(v, f, m=m, **k)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def cyl(r, h, m=None, bev=.002, n=64, **k): b = min(bev, r * .4, h * .4); return lathe([(1e-4, 0), (r - b, 0), (r - b * .3, b * .3), (r, b), (r, h - b), (r - b * .3, h - b * .3), (r - b, h), (1e-4, h)], m, n, **k)
def sphere(r, m=None, seg=48, **k): return lathe([(max(1e-5, r * math.cos(a)), r * math.sin(a)) for a in np.linspace(-pi / 2, pi / 2, seg // 2 + 1)], m, seg, **k)
def torus(R, r, m=None, n=96, k2=20, **k): return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, 2 * pi, k2, endpoint=False)], m, n, close=True, **k)
def tube(pts, r, m=None, cyc=False, res=6, **k):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new('NURBS' if len(pts) > 3 else 'POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q[:3], 1); p.radius = q[3] if len(q) > 3 else 1
    if s.type == 'NURBS': s.order_u = 3; s.use_endpoint_u = not cyc; s.resolution_u = 4
    s.use_cyclic_u = cyc; return obj(c, m, smooth=False, **k)
def grid(fn, nu, nv, m=None, skip=None, **k):
    v = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; f = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu) if not (skip and skip((i + .5) / nu, (j + .5) / nv))]; return mesh(v, f, m=m, **k)
FONT = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
def text(t, size, m=None, ext=.02, bev=.004, font=FONT, al='CENTER', space=1, **k):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = size; c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 4; c.align_x = al; c.space_character = space; c.font = bpy.data.fonts.load(font); return obj(c, m, smooth=False, **k)
def inst(src, places):
    """cópias leves: [(loc, rot, escala)]"""
    r = []
    for l, ro, s in places: o = bpy.data.objects.new('i', src.data); [setattr(n, a.identifier, getattr(x, a.identifier)) for x in src.modifiers for n in [o.modifiers.new(x.name, x.type)] for a in x.bl_rna.properties if not a.is_readonly and a.identifier in ('width', 'segments', 'levels', 'render_levels', 'thickness', 'offset')]; bpy.context.scene.collection.objects.link(o); o.location = l; o.rotation_euler = ro; o.scale = s if hasattr(s, '__len__') else (s,) * 3; r.append(o)
    return r
def scatter(protos, places):
    """milhares de cópias numa só malha por protótipo aplicado"""
    dg = bpy.context.evaluated_depsgraph_get(); D = []
    for p in protos: e = p.evaluated_get(dg).to_mesh(); v = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('co', v); D.append((v.reshape(-1, 3), [tuple(q.vertices) for q in e.polygons]))
    V, F, n = [], [], 0
    for i, (l, ro, s) in enumerate(places):
        v, f = D[i % len(D)]; M = np.array(Matrix.LocRotScale(Vector(l), __import__('mathutils').Euler(ro), Vector(s if hasattr(s, '__len__') else (s,) * 3))); V.append(v @ M[:3, :3].T + M[:3, 3]); F += [tuple(a + n for a in q) for q in f]; n += len(v)
    o = mesh(np.concatenate(V), F, m=protos[0].data.materials[0]); [bpy.data.objects.remove(p) for p in dict.fromkeys(protos)]; return o

# ---- chão ----
def calcada(x=4, y0=-3, y1=9, agua_z=.034, tam=.125, seco=False):
    """paralelepípedos de basalto, pedra a pedra, com poças"""
    m = mat((.035, .033, .034), .42, var=((.085, .075, .07), 3, 2), rvar=(.16, 9), bump=(38, .55, 8, .006), coord='Object'); P = []
    for k in range(5):
        o = cube(tam * .93, tam * .93, .1, m, bev=.022, seg=3); mod(o, 'SUBSURF', levels=1, render_levels=1); P.append(o)
    bpy.context.view_layer.update(); L = []; r = 0; yy = y0
    while yy < y1:
        xx = -x + (r % 2) * tam * .5 + random.uniform(-.02, .02)
        while xx < x: w = random.uniform(.85, 1.18); xx += tam * w / 2; h = noise.noise(Vector((xx * .7, yy * .7, 3))) * .034 + random.uniform(-.006, .006); L.append(((xx, yy + random.uniform(-.006, .006), -.022 + h), (random.gauss(0, .035), random.gauss(0, .035), random.gauss(0, .045)), (w, random.uniform(.92, 1.04), 1))); xx += tam * w / 2
        yy += tam * .98; r += 1
    scatter(P, L); g = mat((.02, .017, .015), .8, bump=(60, .8, 6)); plano(40, g, z=.006)
    if not seco: plano(40, agua(), z=agua_z)
def plano(s, m, z=0): return mesh([(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [(0, 1, 2, 3)], m=m, smooth=False)
def fbm(x, y, z=0, o=6): return noise.fractal(Vector((x, y, z)), 1.0, 2.0, o)
def areia(x=6, y0=-3, y1=10, amp=.05, m=None, n=420, h=None, cor=(.018, .017, .018)):
    """areia negra vulcânica com grão"""
    m = m or mat(cor, .6, var=((.05, .046, .045), 40, 1.6), rvar=(.3, 200), bump=(420, .7, 4, .004)); f = h or (lambda a, b: 0)
    return grid(lambda u, v: (lambda X, Y: (X, Y, fbm(X * .8, Y * .8) * amp + fbm(X * 9, Y * 9, 2, 3) * amp * .07 + f(X, Y)))(-x + 2 * x * u, y0 + (y1 - y0) * v), n, int(n * (y1 - y0) / (2 * x)), m)
# ---- atmosfera ----
def neblina(d=.03, size=(30, 40, 14), loc=(0, 8, 6.9), an=.55, col=(1, 1, 1)):
    o = cube(*size, None, loc=loc, bev=0); m = bpy.data.materials.new('v'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); v = t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = d; v.inputs['Anisotropy'].default_value = an; v.inputs['Color'].default_value = (*col, 1); u = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs[0], u.inputs['Volume']); o.data.materials.append(m); return o
def chuva(n=900, x=3, y0=-2, y1=7, z=5, L=.13, r=.0011, tilt=.09):
    m = mat((1, 1, 1), .0, trans=1, ior=1.33); p = lathe([(1e-5, 0), (1, .1), (.8, .6), (1e-5, 1)], m, 6); bpy.context.view_layer.update()
    scatter([p], [((random.uniform(-x, x), random.uniform(y0, y1), random.uniform(0, z)), (0, tilt + random.gauss(0, .012), 0), (r, r, L * random.uniform(.6, 1.4))) for _ in range(n)])
def salpicos(n=130, x=1.6, y0=-1.5, y1=2.5, z=.036):
    m = agua(); a = torus(1, .05, m, 24, 8); b = sphere(1, m, 10); bpy.context.view_layer.update(); L = []
    scatter([a], [((random.uniform(-x, x), random.uniform(y0, y1), z), (0, 0, 0), (s := random.uniform(.008, .03), s, .03)) for _ in range(n)])
    for _ in range(n * 4): X, Y = random.uniform(-x, x), random.uniform(y0, y1); L.append(((X, Y, z + abs(random.gauss(0, .025))), (0, 0, 0), random.uniform(.0009, .0024)))
    scatter([b], L)
# ---- luz e câmara ----
def alvo(o, t): o.rotation_euler = (Vector(t) - o.location).to_track_quat('-Z', 'Y').to_euler()
def foco(loc, to, w, col=AMBAR, ang=40, blend=.35, r=.04): l = bpy.data.lights.new('s', 'SPOT'); l.energy = w; l.color = col; l.spot_size = math.radians(ang); l.spot_blend = blend; l.shadow_soft_size = r; o = obj(l, loc=loc, smooth=False); alvo(o, to); return o
def area(loc, to, w, sx=1, sy=None, col=(1, 1, 1), vis=False, brilho=True): l = bpy.data.lights.new('a', 'AREA'); l.energy = w; l.color = col; l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy or sx; o = obj(l, loc=loc, smooth=False); alvo(o, to); o.visible_camera = vis; o.visible_glossy = brilho; return o
def ponto(loc, w, col=AMBAR, r=.02): l = bpy.data.lights.new('p', 'POINT'); l.energy = w; l.color = col; l.shadow_soft_size = r; return obj(l, loc=loc, smooth=False)
def cam(loc, to, lens=50, foc=None, f=2.8, roll=0, shift=(0, 0)):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; o = obj(c, loc=loc, smooth=False); alvo(o, to); o.rotation_euler.rotate_axis('Z', roll); bpy.context.scene.camera = o; c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(foc or to) - Vector(loc)).length; c.dof.aperture_blades = 7; c.shift_x, c.shift_y = shift; return o
# ---- revelação ----
def blur(a, s):
    H0, W0 = a.shape[:2]; P = int(min(H0, W0) * .25); a = np.pad(a, ((P, P), (P, P), (0, 0)), mode='edge'); h, w = a.shape[:2]; fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.rfftfreq(w)[None]; g = np.exp(-2 * (pi * s) ** 2 * (fx ** 2 + fy ** 2)); return np.stack([np.fft.irfft2(np.fft.rfft2(a[..., c]) * g, (h, w)) for c in range(3)], -1)[P:P + H0, P:P + W0]
def revelar(x, exp=1, glowk=.16, sat=1.05, grao=.013, vin=.5, frio=.5):
    from PIL import Image
    if x.shape[1] > 800: k = 1080 / x.shape[1]; x = np.stack([np.asarray(Image.fromarray(x[..., c].astype(np.float32)).resize((1080, round(x.shape[0] * k)), Image.LANCZOS)) for c in range(3)], -1).astype(float)
    h, w = x.shape[:2]; x = np.minimum(np.maximum(x, 0) * exp, 60); k = w / 1080; g = sum(blur(np.minimum(x, 25), s * k) * a for s, a in ((5, .45), (18, .3), (60, .17), (170, .08))); hal = blur(np.minimum(x, 25), 11 * k) * np.array([1, .28, .08]); x = x * (1 - glowk) + g * glowk + hal * glowk * .22
    yy, xx = np.mgrid[0:h, 0:w]; d = ((xx / w - .5) ** 2 + ((yy / h - .5) * 1.1) ** 2); x = np.maximum(x, 0) * (1 - vin * d * 1.6)[..., None]
    M = np.array([[.84, .11, .05], [.06, .88, .06], [.04, .1, .86]]); x = x @ M.T; x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); l = (x @ np.array([.2126, .7152, .0722]))[..., None]; x = l + (x - l) * sat * 1.12
    x += (1 - np.clip(l * 5, 0, 1)) * np.array([-.004, .0005, .007]) * frio; x = np.clip(x, 0, 1) ** (1 / 2.2); n = np.random.default_rng(1).standard_normal((h, w)); n = n * .7 + .6 * blur(np.repeat(n[..., None], 3, 2), .8 * k)[..., 0]; x += (n * grao * (1.1 - l[..., 0]))[..., None]; return Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))
def render(nome, w=1080, h=1920, spp=160, **rv):
    s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y = int(w * min(1, Q ** .5)), int(h * min(1, Q ** .5)); s.cycles.samples = max(14, int(spp * Q * AM)); r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '32'; os.makedirs(OUT, exist_ok=True); r.filepath = os.path.abspath(f'{OUT}/{nome}.exr'); t = time.time(); fd = os.dup(1); nul = os.open(os.devnull, os.O_WRONLY); os.dup2(nul, 1); bpy.ops.render.render(write_still=True); os.dup2(fd, 1)
    im = bpy.data.images.load(r.filepath); im.colorspace_settings.name = 'Non-Color'; a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], -1)[::-1, :, :3].astype(float); np.save(f'{OUT}/{nome}.npy', a.astype(np.float16)); os.remove(r.filepath); revelar(a, **rv).save(f'{OUT}/{nome}.png'); print(nome, f'{time.time() - t:.0f}s', 'mediana', round(float(np.median(a)), 4), flush=True)
