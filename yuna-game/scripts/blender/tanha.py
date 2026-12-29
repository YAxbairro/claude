"""Tanha standing on four legs: original painted head and collar on a new, seamless sculpted body.
usage: python tanha.py <original.glb> <out.glb>"""
import bpy, bmesh, sys, colorsys, numpy as np
from skimage import measure
src, out = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
old = next(o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.vertices) > 5000); m = old.data; n = len(m.vertices)
co = np.empty(n * 3); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3); mw = np.array(old.matrix_world); co = co @ mw[:3, :3].T + mw[:3, 3]
P = np.c_[co[:, 1], -co[:, 0], co[:, 2]]  # faces -Y
uv = np.empty(len(m.loops) * 2); m.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); li = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', li)
im = [i for i in bpy.data.images if i.size[0] > 0][0]; W, H = im.size; px = np.array(im.pixels[:]).reshape(H, W, 4)[:, :, :3]
u = np.zeros((n, 2)); u[li] = uv; c = px[np.clip((u[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((u[:, 0] % 1 * W).astype(int), 0, W - 1)]
hsv = np.array([colorsys.rgb_to_hsv(*x) for x in c]); pur = (hsv[:, 0] > .68) & (hsv[:, 0] < .88) & (hsv[:, 1] > .3) & (np.abs(P[:, 2]) < .25)
q = P[pur]; ctr = q.mean(0); nrm = np.linalg.svd(q - ctr)[2][2]; nrm = nrm * np.sign(nrm[2]); hgt = (q - ctr) @ nrm; rad = np.linalg.norm((q - ctr) - np.outer(hgt, nrm), axis=1)
print('collar', ctr.round(3), nrm.round(3), 'h', np.percentile(hgt, [2, 50, 98]).round(3), 'r', np.percentile(rad, [5, 50, 95]).round(3), 'bbox', P.min(0).round(2), P.max(0).round(2))
gold = (hsv[:, 0] > .08) & (hsv[:, 0] < .15) & (hsv[:, 1] > .55) & (P[:, 1] < ctr[1] - .07) & (np.abs(P[:, 0] - ctr[0]) < .09) & (P[:, 2] < ctr[2] + .03) & (P[:, 2] > ctr[2] - .2)
keepv = (((P - ctr) @ nrm > .002) | gold) & ~pur
nm = m.copy(); nm.vertices.foreach_set('co', P.ravel()); head = bpy.data.objects.new('TanhaHead', nm); bpy.context.scene.collection.objects.link(head)
JUNK = []; bm = bmesh.new(); bm.from_mesh(nm); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(keepv[v.index] for v in f.verts)], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
# drop loose scraps of the old neck, keep the medal
seen = set(); hh = lambda v: (np.array(v.co) - ctr) @ nrm
for v0 in list(bm.verts):
    if v0 in seen: continue
    st, comp = [v0], []
    seen.add(v0)
    while st:
        a = st.pop(); comp.append(a)
        for e in a.link_edges:
            b = e.other_vert(a)
            if b not in seen: seen.add(b); st.append(b)
    if len(comp) < 60 and np.mean([hh(a) for a in comp]) < .03 and not any(gold[a.index] for a in comp if a.index < n): JUNK.extend(comp)
bmesh.ops.delete(bm, geom=JUNK, context='VERTS')
bm.to_mesh(nm); bm.free(); nm.shade_smooth(); bpy.data.objects.remove(old)
# move head so that the collar sits on the new neck
R = float(np.percentile(rad, 50)); neck = np.array([0, -.235, .47]); shift = neck - ctr
hv = np.empty(len(nm.vertices) * 3); nm.vertices.foreach_get('co', hv); hv = hv.reshape(-1, 3) + shift; md_ = ((hv - neck) @ nrm < -.03) & (np.abs(hv[:, 0]) < .09) & (hv[:, 1] < neck[1] - .05); hv[md_] += [0, .034, .022]; nm.vertices.foreach_set('co', hv.ravel()); nm.update()
# ---- body: smooth union of rounded shapes, one continuous skin
def cap(p, a, b, r1, r2, sx=1.0):
    a, b = np.array(a), np.array(b); s = np.array([sx, 1, 1]); d = (b - a); t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm((p - a - t[..., None] * d) / s, axis=-1) - (r1 + (r2 - r1) * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
g = .0105; lo = np.array([-.27, -.46, -.02]); hi = np.array([.27, .62, .8]); N = np.ceil((hi - lo) / g).astype(int); G = lo + np.stack(np.meshgrid(*[np.arange(k) for k in N], indexing='ij'), -1) * g
fy, by, lx = -.20, .17, .082
d = cap(G, (0, -.15, .315), (0, .15, .30), .142, .150)          # trunk
d = smin(d, cap(G, (0, -.17, .32), neck - nrm * .02, .128, R * .90), .07)   # chest to collar
d = smin(d, cap(G, (0, .15, .295), (0, .19, .29), .145, .135), .05)
legs = {}
for s, k in ((1, 'L'), (-1, 'R')):
    for f, yy in (('f', fy), ('b', by)):
        top = (s * lx * .9, yy, .27); kn = (s * lx, yy + (.0 if f == 'f' else .03), .155); an = (s * lx, yy - .0, .05); legs[f + k] = (top, kn, an)
        l = smin(cap(G, top, kn, .078 if f == 'f' else .098, .056), cap(G, kn, an, .055, .048), .03)
        l = smin(l, cap(G, (s * lx, yy - .012, .038), (s * lx, yy - .05, .034), .05, .041, 1.12), .025)
        d = smin(d, l, .035)
tail = np.array([(0, .28, .335), (0, .37, .40), (0, .415, .50), (0, .41, .60), (0, .455, .68)])
for i in range(4): d = smin(d, cap(G, tail[i], tail[i + 1], .056 - .002 * i, .054 - .002 * i), .04 if i == 0 else .02)
d = np.maximum(d, -(G[..., 2] - .0))
v, f, _, _ = measure.marching_cubes(d, 0); v = v * g + lo
bmsh = bpy.data.meshes.new('body'); bmsh.from_pydata(v.tolist(), [], f[:, ::-1].tolist()); body = bpy.data.objects.new('TanhaBody', bmsh); bpy.context.scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body; md = body.modifiers.new('s', 'SMOOTH'); md.iterations = 6; md.factor = .5; bpy.ops.object.modifier_apply(modifier='s'); bmsh.shade_smooth()
if sum(p.normal.dot(p.center - body.location) > 0 for p in bmsh.polygons) < len(bmsh.polygons) / 2: bmsh.flip_normals()
v = np.empty(len(bmsh.vertices) * 3); bmsh.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
# ---- fur colours: ginger back, cream belly, chest, socks and tail tip, soft edges
rng = np.random.default_rng(3); K = rng.normal(size=(14, 3)) * 14; ph = rng.uniform(0, 6.3, 14); no = np.sin(v @ K.T + ph).mean(1) * 1.6
def ss(a, b, t): t = np.clip((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
gin, dark, cream = np.array([.74, .33, .10]), np.array([.60, .225, .05]), np.array([.78, .66, .53])
o = ss(.245, .315, v[:, 2] + no * .035)                          # up = ginger
o *= 1 - ss(.115, .06, np.abs(v[:, 0]) + no * .012) * ss(-.24, -.29, v[:, 1])   # chest bib
o = np.maximum(o, ss(.13, .19, v[:, 2] + no * .03) * ss(.09, .13, v[:, 1]))      # hind legs
tz = ss(.27, .30, v[:, 1]) * ss(.33, .36, v[:, 2]); o = np.maximum(o, tz); o *= 1 - ss(.585, .625, v[:, 2] + no * .015) * ss(.3, .34, v[:, 1])
st = ss(.35, .75, np.sin(v[:, 1] * 38 + no * 1.0 + np.abs(v[:, 0]) * 9)) * ss(.36, .42, v[:, 2]) * .55; st = np.where(v[:, 1] > .29, ss(.3, .8, np.sin(v[:, 2] * 52)) * .5, st)
col = cream + (gin - cream) * o[:, None]; col = col + (dark - col) * (st * o)[:, None]
pad = ss(.012, .004, v[:, 2]); col *= (1 - .25 * pad)[:, None]
for s_ in (-1, 1):                                            # toe lines
    for y0 in (fy, by):
        for dx in (-.017, .017): q_ = np.exp(-((v[:, 0] - s_ * lx - dx) / .0045) ** 2) * ss(y0 - .055, y0 - .075, v[:, 1]) * ss(.052, .035, v[:, 2]) * (v[:, 1] > y0 - .12); col *= (1 - .38 * q_)[:, None]
a = bmsh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[col, np.ones(len(col))].astype('f').ravel())
mt = bpy.data.materials.new('fur'); mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = .85; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Color'; nt.links.new(vc.outputs[0], bs.inputs['Base Color']); bmsh.materials.append(mt)
# ---- new collar: one clean band
def ring(a=64, b=12):
    e1_ = np.cross(nrm, [0, 1., 0]); e1_ /= np.linalg.norm(e1_); e2_ = np.cross(nrm, e1_); vs, fs = [], []
    for i in range(a):
        th = 2 * np.pi * i / a; o_ = np.cos(th) * e1_ + np.sin(th) * e2_
        for j in range(b): ph_ = 2 * np.pi * j / b; vs.append(neck - nrm * .004 + o_ * (R * 1.0 + .018 * np.cos(ph_)) + nrm * .027 * np.sign(np.sin(ph_)) * abs(np.sin(ph_)) ** .6)
        for j in range(b): fs.append((i * b + j, ((i + 1) % a) * b + j, ((i + 1) % a) * b + (j + 1) % b, i * b + (j + 1) % b))
    return vs, fs
cv, cf = ring(); cm = bpy.data.meshes.new('collar'); cm.from_pydata([tuple(x_) for x_ in cv], [], cf); cm.update(); cm.shade_smooth()
bm = bmesh.new(); bm.from_mesh(cm); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(cm); bm.free()
ca = cm.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.tile([.20, .055, .36, 1], len(cv)).astype('f')); cm.materials.append(mt)
collar = bpy.data.objects.new('TanhaCollar', cm); bpy.context.scene.collection.objects.link(collar); collar.vertex_groups.new(name='head').add(list(range(len(cv))), 1, 'REPLACE')
# ---- rig
J = {'hips': (None, (0, .14, .30)), 'chest': ('hips', (0, -.10, .32)), 'head': ('chest', tuple(neck))}
for k, (a_, b_, c_) in legs.items(): J['up' + k] = ('chest' if k[0] == 'f' else 'hips', a_); J['lo' + k] = ('up' + k, b_); J['ft' + k] = ('lo' + k, c_)
for i in range(4): J[f'tail{i}'] = ('hips' if i == 0 else f'tail{i-1}', tuple(tail[i]))
B = list(J); ix = {b: i for i, b in enumerate(B)}; w = np.zeros((len(v), len(B)))
t = ss(.09, -.09, v[:, 1]); w[:, ix['hips']] = 1 - t; w[:, ix['chest']] = t
nk = ss(-.09, -.0, (v - neck) @ nrm); w *= (1 - nk)[:, None]; w[:, ix['head']] += nk
for k, (a_, b_, c_) in legs.items():
    s = 1 if k[1] == 'L' else -1; y0 = fy if k[0] == 'f' else by; r = np.hypot(v[:, 0] - s * lx, v[:, 1] - y0 - .01)
    L = ss(.27, .17, v[:, 2]) * (v[:, 0] * s > 0) * (r < .16); kn = ss(.185, .125, v[:, 2]); an = ss(.07, .045, v[:, 2]); w *= (1 - L)[:, None]; w[:, ix['up' + k]] += L * (1 - kn); w[:, ix['lo' + k]] += L * kn * (1 - an); w[:, ix['ft' + k]] += L * kn * an
D = np.linalg.norm(v[:, None] - tail[None], axis=2); tw = ss(.255, .32, v[:, 1]) * ss(.30, .36, v[:, 2] + (v[:, 1] - .28)); s_ = np.stack([np.linalg.norm(v - (tail[i] + tail[i + 1]) / 2, axis=1) for i in range(4)], 1); p = np.exp(-(s_ / .05) ** 2) + 1e-9; p /= p.sum(1, keepdims=True); w *= (1 - tw)[:, None]
for i in range(4): w[:, ix[f'tail{i}']] += tw * p[:, i]
E = np.empty(len(bmsh.edges) * 2, int); bmsh.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); nv = len(v); deg = np.bincount(E.ravel(), minlength=nv)[:, None].clip(1)
for _ in range(5): w = .5 * w + .5 * np.stack([np.bincount(E[:, 0], w[E[:, 1], j], nv) + np.bincount(E[:, 1], w[E[:, 0], j], nv) for j in range(len(B))], 1) / deg
np.put_along_axis(w, np.argsort(-w, 1)[:, 4:], 0, 1); w /= w.sum(1, keepdims=True)
for a_ in list(bpy.data.actions): bpy.data.actions.remove(a_)
ad = bpy.data.armatures.new('TanhaRig'); ao = bpy.data.objects.new('Tanha', ad); bpy.context.scene.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
for b, (p_, h) in J.items():
    e = ad.edit_bones.new(b); e.head = h; e.tail = (h[0], h[1], h[2] + .05)
    if p_: e.parent = ad.edit_bones[p_]
bpy.ops.object.mode_set(mode='OBJECT')
for j, b in enumerate(B):
    gr = body.vertex_groups.new(name=b)
    for i in np.nonzero(w[:, j] > .004)[0]: gr.add([int(i)], float(w[i, j]), 'REPLACE')
head.vertex_groups.clear(); head.vertex_groups.new(name='head').add(list(range(len(nm.vertices))), 1, 'REPLACE')
for o_ in (body, head, collar): o_.parent = ao; md = o_.modifiers.new('a', 'ARMATURE'); md.object = ao
for o_ in list(bpy.data.objects):
    if o_ not in (ao, body, head, collar): bpy.data.objects.remove(o_)
print('verts', len(nm.vertices), len(v)); bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_yup=True, export_skins=True, export_vertex_color='ACTIVE')
