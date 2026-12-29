"""Big soft 3D letters and numbers, carved from the game font. usage: python glyphs.py <font.ttf> <out.glb>"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from sculpt import *
from PIL import Image, ImageDraw, ImageFont
from skimage import morphology
from scipy.ndimage import distance_transform_edt as edt, zoom, gaussian_filter
f = ImageFont.truetype(sys.argv[1], 400); reset()
for ch in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+':
    im = Image.new('L', (700, 700)); ImageDraw.Draw(im).text((350, 350), ch, 255, font=f, anchor='mm'); a = morphology.remove_small_objects(np.array(im) > 127, 400); ys, xs = np.where(a); hp = ys.max() - ys.min(); s = (1 if ch != '+' else .7) / hp
    a = a[ys.min() - 30:ys.max() + 31, xs.min() - 30:xs.max() + 31]; d = gaussian_filter((edt(~a) - edt(a)) * s, 3); k = .125; d = np.pad(zoom(d, k, order=1, mode='nearest')[1:-1, 1:-1], 1, constant_values=.3); st = s / k; h, w = d.shape
    Y = np.arange(-.21, .2101, st); D = d[:, :, None]; r = .075; q0 = D + r; q1 = np.abs(Y)[None, None] - .15 + r; vol = np.hypot(np.maximum(q0, 0), np.maximum(q1, 0)) + np.minimum(np.maximum(q0, q1), 0) - r
    v, fc, _, _ = measure.marching_cubes(vol, 0); v = np.c_[(v[:, 1] - w / 2) * st, Y[0] + v[:, 2] * st, (h - v[:, 0]) * st]; v[:, 2] -= v[:, 2].min()
    me = bpy.data.meshes.new('g_' + ('plus' if ch == '+' else ch)); me.from_pydata(v.tolist(), [], fc.tolist()); me.materials.append(mat(.6)); c = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); sh = .82 + .18 * ss(0, .6, v[:, 2]); c.data.foreach_set('color', np.c_[sh, sh, sh, np.ones(len(v))].astype('f').ravel())
    o = bpy.data.objects.new(me.name, me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('s', 'SMOOTH'); m.iterations = 2; bpy.ops.object.modifier_apply(modifier='s'); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 900 / len(o.data.polygons)); bpy.ops.object.modifier_apply(modifier='d'); me = o.data; me.shade_smooth()
    if sum(p.normal.y * p.center.y * p.area for p in me.polygons) < 0: me.flip_normals()
save(sys.argv[2])
