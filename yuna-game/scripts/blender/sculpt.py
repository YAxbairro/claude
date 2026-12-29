"""Soft clay sculpting: smooth union of rounded shapes, painted by vertex colour. Used by friends.py and extras.py."""
import bpy, numpy as np
from skimage import measure
def rgb(h): h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def ss(a, b, t): t = np.clip((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rotm(rx=0, ry=0, rz=0):
    c, s = np.cos, np.sin; X = np.array([[1, 0, 0], [0, c(rx), -s(rx)], [0, s(rx), c(rx)]]); Y = np.array([[c(ry), 0, s(ry)], [0, 1, 0], [-s(ry), 0, c(ry)]]); Z = np.array([[c(rz), -s(rz), 0], [s(rz), c(rz), 0], [0, 0, 1]]); return Z @ Y @ X
class E:
    """ellipsoid"""
    def __init__(s, c, r, col, rot=None, k=.05): s.c = np.array(c, float); s.r = np.array(r if np.ndim(r) else (r, r, r), float); s.col = rgb(col); s.R = rotm(*rot) if rot else None; s.k = k
    def d(s, p): q = p - s.c; q = q @ s.R if s.R is not None else q; a = np.linalg.norm(q / s.r, axis=-1); b = np.linalg.norm(q / s.r ** 2, axis=-1); return a * (a - 1) / np.maximum(b, 1e-6)
    def box(s): m = s.r.max(); return s.c - m, s.c + m
class L:
    """tapered limb from a to b"""
    def __init__(s, a, b, r1, r2, col, k=.04): s.a, s.b = np.array(a, float), np.array(b, float); s.r1, s.r2 = r1, r2; s.col = rgb(col); s.k = k
    def d(s, p): e = s.b - s.a; t = np.clip(((p - s.a) @ e) / max(e @ e, 1e-9), 0, 1); return np.linalg.norm(p - s.a - t[..., None] * e, axis=-1) - (s.r1 + (s.r2 - s.r1) * t)
    def box(s): m = max(s.r1, s.r2); return np.minimum(s.a, s.b) - m, np.maximum(s.a, s.b) + m
class BX:
    """rounded box"""
    def __init__(s, c, h, r, col, rot=None, k=.0): s.c = np.array(c, float); s.h = np.array(h, float); s.r = r; s.col = rgb(col); s.R = rotm(*rot) if rot else None; s.k = k
    def d(s, p): q = p - s.c; q = q @ s.R if s.R is not None else q; q = np.abs(q) - s.h + s.r; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - s.r
    def box(s): m = np.linalg.norm(s.h); return s.c - m, s.c + m
class CY:
    """rounded cylinder standing on z, radius r1 at the bottom and r2 on top"""
    def __init__(s, c, r1, r2, h, col, rnd=.02, rot=None, k=.0): s.c = np.array(c, float); s.r1, s.r2, s.h, s.rnd = r1, r2, h, rnd; s.col = rgb(col); s.R = rotm(*rot) if rot else None; s.k = k
    def d(s, p): q = p - s.c; q = q @ s.R if s.R is not None else q; t = np.clip(q[..., 2] / s.h + .5, 0, 1); rr = s.r1 + (s.r2 - s.r1) * t; a = np.stack([np.linalg.norm(q[..., :2], axis=-1) - rr + s.rnd, np.abs(q[..., 2]) - s.h / 2 + s.rnd], -1); return np.linalg.norm(np.maximum(a, 0), axis=-1) + np.minimum(a.max(-1), 0) - s.rnd
    def box(s): m = np.array([max(s.r1, s.r2)] * 2 + [s.h / 2]); m = np.full(3, np.linalg.norm(m)) if s.R is not None else m; return s.c - m, s.c + m
class T:
    """ring (torus), axis along y unless rotated; arc=True keeps only z above the centre"""
    def __init__(s, c, R, r, col, rot=None, arc=False, k=.0): s.c = np.array(c, float); s.Rr, s.r = R, r; s.col = rgb(col); s.R = rotm(*rot) if rot else None; s.arc = arc; s.k = k
    def d(s, p):
        q = p - s.c; q = q @ s.R if s.R is not None else q; d = np.hypot(np.hypot(q[..., 0], q[..., 2]) - s.Rr, q[..., 1]) - s.r
        return np.maximum(d, -q[..., 2]) if s.arc else d
    def box(s): m = s.Rr + s.r; return s.c - m, s.c + m
def cut(q): q.cut = 1; return q
def mir(*pr):
    out = []
    for q in pr:
        out.append(q); import copy; m = copy.copy(q)
        for n in ('c', 'a', 'b'):
            if hasattr(m, n) and isinstance(getattr(m, n), np.ndarray): v = getattr(m, n).copy(); v[0] *= -1; setattr(m, n, v)
        if getattr(m, 'R', None) is not None: F = np.diag([-1., 1, 1]); m.R = F @ m.R @ F
        out.append(m)
    return out
MATS = {}
def mat(gloss):
    if gloss not in MATS or MATS[gloss].name not in bpy.data.materials:
        m = bpy.data.materials.new('clay' if gloss > .5 else 'gloss'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = gloss; v = m.node_tree.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Color'; m.node_tree.links.new(v.outputs[0], b.inputs['Base Color']); MATS[gloss] = m
    return MATS[gloss]
def sculpt(name, groups, paint=None, cells=62, tris=3000, soft=.012, gloss=.85, ao=True, smooth=2):
    """groups: list of lists. Shapes inside a list melt together, lists touch with a crisp edge. paint(v, col) -> col"""
    allp = [q for g in groups for q in g]; lo = np.min([q.box()[0] for q in allp], 0) - .03; hi = np.max([q.box()[1] for q in allp], 0) + .03; vs, fs, cs, off = [], [], [], 0
    for g in groups:
        l = np.min([q.box()[0] for q in g], 0) - .02; h = np.max([q.box()[1] for q in g], 0) + .02; st = max((h - l).max() / cells, (hi - lo).max() / 260); l -= st; N = np.ceil((h - l) / st).astype(int) + 2
        G = l + np.stack(np.meshgrid(*[np.arange(k) for k in N], indexing='ij'), -1) * st; d = None
        for q in g:
            e = q.d(G)
            if d is None: d = e
            elif getattr(q, 'cut', 0): d = np.maximum(d, -e)
            elif q.k <= 0: d = np.minimum(d, e)
            else: hh = np.clip(.5 + .5 * (e - d) / q.k, 0, 1); d = e * (1 - hh) + d * hh - q.k * hh * (1 - hh)
        v, f, _, _ = measure.marching_cubes(d, 0); v = v * st + l; D = np.stack([np.abs(q.d(v)) if getattr(q, 'cut', 0) else q.d(v) for q in g], 1); w = np.exp(-(D - D.min(1, keepdims=True)) / soft); w /= w.sum(1, keepdims=True); c = w @ np.stack([q.col for q in g])
        vs.append(v); fs.append(f[:, ::-1] + off); cs.append(c); off += len(v)
    v, f, c = np.concatenate(vs), np.concatenate(fs), np.concatenate(cs)
    if paint: c = paint(v, c.copy())
    if ao: z0, z1 = v[:, 2].min(), v[:, 2].max(); c = c * (.80 + .20 * ss(z0, z0 + .45 * (z1 - z0), v[:, 2]))[:, None]
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); a = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.clip(c, 0, 1), np.ones(len(c))].astype('f').ravel()); me.materials.append(mat(gloss)); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    if smooth: md = ob.modifiers.new('s', 'SMOOTH'); md.iterations = smooth; bpy.ops.object.modifier_apply(modifier='s')
    if len(me.polygons) > tris: md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = tris / len(me.polygons); bpy.ops.object.modifier_apply(modifier='d')
    me = ob.data; me.shade_smooth()
    if sum(p.normal.z * (p.center.z - (lo[2] + hi[2]) / 2) for p in me.polygons) < 0: me.flip_normals()
    return ob
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def join(name, *obs):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); obs[0].name = name; return obs[0]
def save(path): bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animations=False, export_yup=True, export_vertex_color='ACTIVE')
