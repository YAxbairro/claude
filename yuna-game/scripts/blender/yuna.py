"""Clean rig for Yuna. usage: python yuna.py <original.glb> <out.glb>
The generated rig had knees and hips in the wrong place, so clothes tore when walking.
Bones are placed by hand and weights come from body regions, then get smoothed."""
import bpy, sys, colorsys, numpy as np
src, out = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
old = next(o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.vertices) > 5000); m = old.data; n = len(m.vertices)
co = np.empty(n * 3); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3) * .01
P = np.c_[co[:, 1], -co[:, 0], co[:, 2]]
uv = np.empty(len(m.loops) * 2); m.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
li = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', li)
im = [i for i in bpy.data.images if i.size[0] > 0][0]; W, H = im.size; px = np.array(im.pixels[:]).reshape(H, W, 4)[:, :, :3]
u = np.zeros((n, 2)); u[li] = uv; c = px[np.clip((u[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((u[:, 0] % 1 * W).astype(int), 0, W - 1)]
hsv = np.array([colorsys.rgb_to_hsv(*x) for x in c]); hue, sat, val = hsv.T
yel = (hue > .1) & (hue < .17) & (sat > .45); skin = (hue < .1) & (sat > .4) & (val > .25)
x, y, z = P.T; ax = np.abs(x)
def ss(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
J = { # name: (parent, head)
 'hips': (None, (0, 0, .39)), 'spine': ('hips', (0, 0, .45)), 'chest': ('spine', (0, .005, .52)), 'head': ('chest', (0, .005, .625)), 'hair': ('head', (0, .03, .74)), 'pack': ('chest', (0, .07, .52)),
}
for s, k in ((1, 'L'), (-1, 'R')):
    J['arm' + k] = ('chest', (s * .088, .01, .568)); J['fore' + k] = ('arm' + k, (s * .16, .005, .505)); J['hand' + k] = ('fore' + k, (s * .212, -.012, .437))
    J['leg' + k] = ('hips', (s * .055, 0, .385)); J['shin' + k] = ('leg' + k, (.07 if s > 0 else -.075, .0, .235)); J['foot' + k] = ('shin' + k, (.07 if s > 0 else -.105, .012, .085))
for k in 'LR':  # measured depth of ankles and wrists
    s = 1 if k == 'L' else -1; q = P[(z > .075) & (z < .11) & (x * s > 0)]; p, h = J['foot' + k]; J['foot' + k] = (p, (float(q[:, 0].mean()), float(q[:, 1].mean()), .085))
    q = P[(np.abs(z - .437) < .02) & (x * s > .19)]; p, h = J['hand' + k]; J['hand' + k] = (p, (h[0], float(q[:, 1].mean()), h[2])) if len(q) else (p, h)
    a, b = J['leg' + k][1], J['foot' + k][1]; J['shin' + k] = ('leg' + k, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .006, .236))
print({k: [round(t, 3) for t in v[1]] for k, v in J.items()})
B = list(J); ix = {b: i for i, b in enumerate(B)}; w = np.zeros((n, len(B)))
arm = (ax > .108 + np.clip(.545 - z, 0, 1) * .4) & (z > .3) & (z < .62) & ~yel
head = (z > .655) | ((z > .6) & (ax < .2) & ~yel & (sat < .75) & (val < .3)) | ((z > .635) & skin)
pack = yel & (y > .035) & (z > .3); feet = z < .105
# trunk and legs
side = ss(-.03, .03, x); low = ss(.41, .335, z); knee = ss(.275, .195, z); ank = ss(.112, .088, z)
up = 1 - low
hs = ss(.40, .46, z); sc = ss(.47, .54, z)
w[:, ix['hips']] = up * (1 - hs); w[:, ix['spine']] = up * hs * (1 - sc); w[:, ix['chest']] = up * hs * sc
# keep each leg on its own side below the crotch
side = np.where(z < .35, (x > 0).astype(float), side)
for k, sd in (('L', side), ('R', 1 - side)):
    w[:, ix['leg' + k]] = low * sd * (1 - knee); w[:, ix['shin' + k]] = low * sd * knee * (1 - ank); w[:, ix['foot' + k]] = low * sd * knee * ank
# neck
nk = ss(.6, .645, z) * (~yel); nk = np.where(ax < .075, nk, 0)
w *= (1 - nk)[:, None]; w[:, ix['head']] += nk
# shoulders (sleeve) and arms
for k, s in (('L', 1), ('R', -1)):
    on = (x * s > 0) & (z > .3) & (z < .64) & ~head
    t = ss(.072, .118, x * s - np.clip(.55 - z, 0, 1) * .4) * on * np.where(yel, .25, 1) * (~pack)
    t = np.where((z < .545) & ~arm, 0, t); t = np.where(arm & on, np.maximum(t, ss(.09, .12, x * s)), t)
    d = np.array(J['hand' + k][1]) - np.array(J['arm' + k][1]); d2 = np.array(J['fore' + k][1]); e = d / np.linalg.norm(d)
    r = (P - d2) @ e; el = ss(-.024, .024, r); r2 = (P - np.array(J['hand' + k][1])) @ e; wr = ss(-.014, .016, r2)
    w *= (1 - t)[:, None]; w[:, ix['arm' + k]] += t * (1 - el); w[:, ix['fore' + k]] += t * el * (1 - wr); w[:, ix['hand' + k]] += t * el * wr
w[pack] = 0; w[pack, ix['pack']] = 1
strap = yel & (z > .3) & ~pack; w[strap & (z > .47)] = 0; w[strap & (z > .47), ix['chest']] = 1
w[head] = 0; hb = ss(.03, .17, np.linalg.norm((P - np.array([0, .0, .78])) * [1, 1, .8], axis=1) - .07) * .55 * (val < .33); w[head, ix['hair']] = hb[head]; w[head, ix['head']] = 1 - hb[head]
# smooth on the welded surface (seams share weights, so nothing can open)
key = np.round(P * 4000).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); k = inv.max() + 1
cnt = np.bincount(inv, minlength=k)[:, None]; ww = np.stack([np.bincount(inv, w[:, j], k) for j in range(len(B))], 1) / cnt
lo = np.empty(len(m.polygons) * 3, int); m.polygons.foreach_get('vertices', lo); T = inv[lo.reshape(-1, 3)]
E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); E = E[E[:, 0] != E[:, 1]]
rigid = np.zeros(k, bool); rigid[inv[pack]] = 1
deg = np.bincount(E.ravel(), minlength=k)[:, None].clip(1)
for _ in range(9):
    a = np.stack([np.bincount(E[:, 0], ww[E[:, 1], j], k) + np.bincount(E[:, 1], ww[E[:, 0], j], k) for j in range(len(B))], 1) / deg
    ww = np.where(rigid[:, None], ww, .5 * ww + .5 * a)
o4 = np.argsort(-ww, 1)[:, 4:]; np.put_along_axis(ww, o4, 0, 1); ww /= ww.sum(1, keepdims=True); w = ww[inv]
# new object
nm = m.copy(); nm.vertices.foreach_set('co', P.ravel()); nm.update(); nm.shade_smooth()
ob = bpy.data.objects.new('YunaMesh', nm); bpy.context.scene.collection.objects.link(ob)
for o in list(bpy.data.objects):
    if o is not ob: bpy.data.objects.remove(o)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
ad = bpy.data.armatures.new('YunaRig'); ao = bpy.data.objects.new('Yuna', ad); bpy.context.scene.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
for b, (p, h) in J.items():
    e = ad.edit_bones.new(b); e.head = h; e.tail = (h[0], h[1], h[2] + .05)
    if p: e.parent = ad.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
ob.vertex_groups.clear()
for j, b in enumerate(B):
    g = ob.vertex_groups.new(name=b)
    for i in np.nonzero(w[:, j] > .004)[0]: g.add([int(i)], float(w[i, j]), 'REPLACE')
ob.parent = ao; md = ob.modifiers.new('a', 'ARMATURE'); md.object = ao
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_yup=True, export_skins=True)
