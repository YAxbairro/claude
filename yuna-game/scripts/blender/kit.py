"""Cuts the painted 3D islands into separate props. usage: python kit.py <island.glb> <nn> <out.glb>
Every prop is moved to the origin with its foot at z=0 and keeps the painted texture."""
import bpy, bmesh, sys, colorsys, numpy as np
src, nn, out = sys.argv[1:4]
# shapes: ('c', x, y, r) circle | ('b', x0, x1, y0, y1) box, optional z range at the end. flags: g = remove leaves, tris = budget
def C(x, y, r, *z): return ('c', x, y, r, *z)
def B(a, b, c, d, *z): return ('b', a, b, c, d, *z)
KIT = {
 '00': [('easel', [B(-.17, .185, -.04, .215)], 'g', 5000), ('palette', [B(-.17, .17, -.33, -.035)], '', 2500), ('brushes', [C(-.255, .06, .115)], 'g', 3000), ('potred', [C(-.255, -.105, .055)], 'g', 900), ('potyellow', [C(-.232, -.205, .055)], 'g', 900), ('potblue', [C(.21, -.088, .056)], 'g', 900), ('flowers0', [C(.02, .43, .055)], '', 1200)],
 '01': [('ball', [C(-.165, -.11, .112)], 'g', 3000), ('cube', [C(0, .172, .14)], 'g', 1200), ('pyramid', [C(.09, -.122, .14)], 'g', 1200)],
 '02': [('apples', [B(-.27, .025, -.3, .012)], 'g', 3500), ('bananas', [B(-.145, .13, -.045, .24)], 'g', 3000), ('oranges', [B(.075, .37, -.31, .02)], 'g', 3500), ('tree2', [C(-.26, .24, .12)], '', 4000)],
 '04': [('barn', [B(-.205, .283, .01, .335)], 'g', 8000), ('cow', [B(-.27, .072, -.345, -.1)], 'g', 5000), ('sheep', [C(.23, -.19, .112)], 'g', 4000), ('palm4', [C(-.27, .18, .14)], '', 4500)],
 '05': [('treeapple', [C(-.3, .04, .18)], '', 7000), ('treeorange', [C(-.03, .27, .19)], '', 7000), ('treelemon', [C(.3, .06, .19)], '', 7000), ('crateapple', [C(-.1, -.09, .1)], 'g', 2500), ('cratelemon', [C(.12, -.15, .1)], 'g', 2500)],
 '06': [('swing', [B(-.32, -.005, .095, .3)], 'g', 3000), ('slide', [B(0, .2, -.13, .2)], 'g', 4000), ('sandbox', [B(-.245, -.05, -.105, .09)], 'g', 1200), ('palm6', [C(.31, .12, .12)], '', 4000), ('dock', [B(-.1, .035, -.51, -.285)], 'g', 1600)],
 '07': [('house', [B(-.295, .11, -.005, .3)], 'g', 6000), ('armchair', [B(-.235, 0, -.335, -.095)], 'g', 2500), ('lamptable', [C(.105, -.14, .082)], 'g', 2000), ('bed', [B(.195, .41, -.28, .035)], 'g', 3000), ('shelf', [B(.13, .3, .07, .19)], 'g', 2500)],
 '08': [('shell', [B(-.175, .18, -.025, .31)], 'g', 4500), ('starfish', [B(-.08, .31, -.31, .035)], '', 2500), ('snail', [C(-.215, -.09, .108)], '', 3000), ('conch', [B(-.225, -.03, -.335, -.21)], '', 2500), ('palm8', [C(-.26, .26, .13)], '', 4500), ('palm8b', [C(.32, .02, .14)], '', 4500), ('pine8', [C(.03, .38, .09)], '', 2500)],
 '09': [('coralpink', [B(-.42, -.105, -.185, .015)], '', 4000), ('coralball', [C(-.19, -.235, .09)], '', 1200), ('coralpurple', [B(.065, .385, .03, .215)], '', 4000), ('coralorange', [B(.15, .375, -.315, -.095)], '', 4000), ('seaweed', [C(-.25, .2, .11)], '', 2500), ('clownfish', [B(-.085, .2, -.22, .045)], '', 4500), ('coralblue', [C(.18, -.005, .068)], '', 2500), ('seaweed2', [C(.02, .32, .09)], '', 2500), ('anemone', [C(-.02, -.235, .1)], '', 2500)],
 '10': [('train', [B(-.245, -.075, -.29, .2)], 'g', 7000), ('bus', [B(.112, .268, -.095, .262)], 'g', 4000), ('busstop', [B(.062, .19, -.355, -.165)], 'g', 3000), ('tunnel', [B(-.21, .08, .265, .48)], '', 3500), ('lamp', [C(.22, -.165, .04)], 'g', 900)],
 '11': [('restaurant', [B(-.295, .11, -.0, .33)], 'g', 6500), ('tablered', [C(-.135, -.13, .15)], 'g', 4500), ('tablepizza', [B(.065, .32, -.225, .06)], 'g', 3500)],
 '12': [('piano', [B(-.215, .135, -.295, .2)], 'g', 5500), ('drum', [C(.215, -.225, .09)], 'g', 2200), ('guitar', [B(.17, .375, -.13, .09)], 'g', 3500), ('palm12b', [C(-.065, .35, .15)], '', 5000)],
 '13': [('sunflower', [C(-.145, .0, .15, .08, 9), C(-.145, .02, .035, -9, .08)], '', 3500), ('hibiscus', [C(.185, .04, .175, .0, 9), C(.17, .06, .04, -9, .0)], '', 3500), ('daisy', [C(0, -.165, .11, -.09, 9), C(0, -.155, .05, -9, -.09)], '', 3000), ('wateringcan', [B(.07, .37, -.19, .02, -9, .0)], 'g', 3500), ('bush13', [C(.28, -.26, .07)], '', 2000)],
 '14': [('trafficlight', [B(-.175, -.065, .15, .26)], 'g', 1800), ('tree14', [C(.28, .19, .125)], '', 5000), ('tree14b', [C(.23, -.31, .13)], '', 5000), ('bush14', [C(-.1, .335, .07)], '', 1800)],
 '15': [('balloon', [C(0, .03, .33, -.12, 9), C(0, .02, .12, -9, -.12)], '', 6000), ('palm15', [C(.36, .05, .12)], '', 4000), ('tree15', [C(-.37, .19, .13)], '', 4000), ('flowers15', [C(-.37, -.03, .05)], '', 1200)],
 '16': [('school', [B(-.295, .268, .035, .33), B(-.09, .072, -.035, .05)], 'g', 7000), ('backpack', [B(-.275, -.05, -.355, -.14)], 'g', 4000), ('books', [B(-.015, .175, -.32, -.115)], 'g', 1500), ('globe', [C(.21, -.125, .105)], 'g', 3000)],
}[nn]
# extra rules: drop = colours that belong to a neighbour, one = biggest piece only, h = max height, dz = cut a bit higher, min = smallest piece kept
R = {
 'bed': dict(dz=.01),
 'tree14': dict(dz=.014, min=.02),
 'treeorange': dict(dz=.014, min=.02),
 'treelemon': dict(dz=.014, min=.02),
 'treeapple': dict(dz=.014, min=.02),
 'tree2': dict(dz=.014, min=.02),
 'potyellow': dict(one=1, dz=.012),
 'house': dict(dz=.016),
 'easel': dict(one=1, nog=1), 'palette': dict(one=1), 'brushes': dict(one=1, dz=.006), 'pyramid': dict(drop='grey pink'), 'apples': dict(drop='yellow'), 'bananas': dict(one=1, nog=1, drop='red'), 'oranges': dict(min=.1), 'cube': dict(dz=.004),
 'cow': dict(one=1, drop='yellow'), 'hay': dict(one=1, nog=1, dz=-.006), 'sheep': dict(one=1), 'palm4': dict(drop='red grey white', min=.03), 'crateapple': dict(h=.1), 'cratelemon': dict(h=.1), 'fence5': dict(h=.11, one=1),
 'beachball': dict(nog=1, one=1), 'dock': dict(drop='grey'), 'rock1': dict(drop='sand'), 'rock6': dict(drop='sand'), 'rock8': dict(drop='sand yellow'), 'rock8b': dict(drop='sand yellow'), 'tree6': dict(one=1), 'armchair': dict(one=1, drop='blue', dz=.012), 'lamptable': dict(nog=1, min=.1), 'shelf': dict(dz=.014, nog=1, one=1),
 'conch': dict(one=1, dz=.008), 'palm8': dict(drop='pink'), 'palm8b': dict(drop='grey'), 'pine8': dict(drop='pink grey'), 'starfish': dict(one=1, dz=.006, drop='green pink'), 'busstop': dict(min=.1),
 'coralpink': dict(drop='grey blue dark'), 'coralpurple': dict(drop='grey yellow dark', min=.1), 'coralorange': dict(drop='grey blue green sand white dark', one=1), 'coralball': dict(drop='pink green grey dark sand', one=1), 'coralblue': dict(drop='grey purple dark'), 'clownfish': dict(drop='grey blue purple pink', min=.2), 'seaweed': dict(drop='grey pink', one=1), 'seaweed2': dict(drop='grey', one=1), 'coraltube': dict(drop='grey'), 'anemone': dict(drop='grey orange blue dark'),
 'tablered': dict(dz=.03), 'tablepizza': dict(dz=.04, min=.2), 'drum': dict(dz=.012, one=1), 'guitar': dict(dz=.034, one=1), 'piano': dict(dz=.034), 'daisy': dict(drop='red'), 'palm15': dict(h=.36, drop='pink grey'), 'tree15': dict(h=.36, drop='pink'), 'books': dict(h=.1, one=1), 'globe': dict(nog=1, min=.12, dz=.006), 'tree16': dict(drop='red sand white'), 'tree16c': dict(drop='red sand white orange pink', min=.1), 'wateringcan': dict(min=.05), 'tree14b': dict(dz=.014, drop='grey', min=.02), 'palm12b': dict(drop='sand grey'), 'palm12': dict(drop='sand grey'),
}
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
ob = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices)); me = ob.data; me.transform(ob.matrix_world)
for o in list(bpy.data.objects):
    if o is not ob: bpy.data.objects.remove(o)
ob.parent = None; ob.matrix_world.identity()
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0006); bm.to_mesh(me); bm.free()
im = [n.inputs['Base Color'].links[0].from_node.image for n in me.materials[0].node_tree.nodes if n.type == 'BSDF_PRINCIPLED'][0]; W, H = im.size; px = np.array(im.pixels[:]).reshape(H, W, 4)[:, :, :3]
def inside(p, sh, pad=0):
    m = np.zeros(len(p), bool)
    for s in sh:
        if s[0] == 'c': k = np.hypot(p[:, 0] - s[1], p[:, 1] - s[2]) < s[3] + pad; z = s[4:]
        else: k = (p[:, 0] > s[1] - pad) & (p[:, 0] < s[2] + pad) & (p[:, 1] > s[3] - pad) & (p[:, 1] < s[4] + pad); z = s[5:]
        if z: k &= (p[:, 2] > z[0]) & (p[:, 2] < z[1])
        m |= k
    return m
BASE = me
def arrays(me):
    global nf, cen, nor, area, uv, ls, col, green, sand, V, F, hue, sat, mx, r, g, b
    nf = len(me.polygons); cen = np.empty(nf * 3); me.polygons.foreach_get('center', cen); cen = cen.reshape(-1, 3); nor = np.empty(nf * 3); me.polygons.foreach_get('normal', nor); nor = nor.reshape(-1, 3); area = np.empty(nf); me.polygons.foreach_get('area', area)
    uv = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); ls = np.empty(nf, int); me.polygons.foreach_get('loop_start', ls)
    fu = (uv[ls] + uv[ls + 1] + uv[ls + 2]) / 3; col = px[np.clip((fu[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((fu[:, 0] % 1 * W).astype(int), 0, W - 1)]
    mx, mn = col.max(1), col.min(1); r, g, b = col.T; sat = (mx - mn) / np.maximum(mx, 1e-3); green = (g >= r * .98) & (g > b * 1.25) & (sat > .25); sand = (r > .5) & (r > b * 1.2) & (sat < .55) & (sat > .12) & (g > .4)
    hue = np.array([colorsys.rgb_to_hsv(*q)[0] for q in np.round(col, 3)])
    V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); F = np.empty(nf * 3, int); me.polygons.foreach_get('vertices', F); F = F.reshape(-1, 3)
def shade(n):
    h, s, v = hue * 360, sat, mx; c = s > .38
    return {'green': c & (h > 62) & (h < 170), 'dark': v < .22, 'red': c & ((h < 12) | (h > 348)) & (v > .3), 'orange': c & (h >= 8) & (h < 32) & (v > .5) & (s > .6), 'yellow': c & (h > 38) & (h < 62) & (v > .45) & (s > .55), 'blue': (s > .25) & (h > 170) & (h < 240), 'purple': c & (h > 240) & (h < 295), 'pink': (s > .15) & (((h > 295) & (h < 352)) | ((h < 22) & (s < .45) & (v > .6))), 'grey': (s < .3) & (v < .72), 'white': (s < .3) & (v > .72), 'sand': sand | ((h > 20) & (h < 50) & (s < .6) & (v > .45))}[n]
arrays(me)
keep = []
for name, sh, fl, budget in KIT:
    arrays(BASE); me = BASE; xy = [(*s[:4], ) if s[0] == 'c' else s[:5] for s in sh]; near = inside(cen, xy, .02)
    flat = near & (nor[:, 2] > .85) & (green | sand | (sat < .35))
    zz = cen[flat]; wt = area[flat]; lo = np.percentile(cen[near][:, 2], 4)
    # ground = the strongest low, flat level around the prop
    if len(zz): h, e = np.histogram(zz[:, 2], bins=np.arange(lo - .02, lo + .2, .008), weights=wt); k = np.argmax(h * np.linspace(1.3, .6, len(h))); gz = e[k] + .004 if h[k] > 0 else lo
    else: gz = lo
    if name in ('dock', 'rock1', 'rock6', 'rock8', 'rock8b', 'balloon', 'coralball'): gz = lo
    rl = R.get(name, {}); gz += rl.get('dz', 0)
    # clean cut at ground level
    cut = name != 'balloon' and not name.startswith('rock')
    bc = bmesh.new(); bc.from_mesh(BASE); bc.faces.ensure_lookup_table(); away = ~inside(cen, sh, .05); bmesh.ops.delete(bc, geom=[f for f, a in zip(bc.faces, away) if a], context='FACES')
    if cut: bmesh.ops.bisect_plane(bc, geom=bc.verts[:] + bc.edges[:] + bc.faces[:], plane_co=(0, 0, gz + .004), plane_no=(0, 0, 1), clear_inner=True); bmesh.ops.triangulate(bc, faces=bc.faces)
    me = bpy.data.meshes.new('tmp'); bc.to_mesh(me); bc.free(); arrays(me)
    m = inside(cen, sh); m &= inside(V[F[:, 0]], sh, .004) & inside(V[F[:, 1]], sh, .004) & inside(V[F[:, 2]], sh, .004)
    groundish = ((nor[:, 2] > .7) & (cen[:, 2] < gz + .03) & (green | sand) & (name not in ('starfish', 'palette', 'conch', 'snail', 'hay')))
    if name not in ('dock',) and not name.startswith('rock'): m &= ~groundish
    if 'g' in fl and 'nog' not in rl: m &= ~(green & (g > .16))
    for d_ in rl.get('drop', '').split(): m &= ~shade(d_)
    if 'h' in rl: m &= cen[:, 2] < gz + rl['h']
    idx = np.nonzero(m)[0]
    if len(idx) < 30: print('EMPTY', name, len(idx)); continue
    # connected pieces, drop scraps
    par = {}
    def find(a):
        while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
        return a
    for f in F[idx]: a, b_, c = map(find, map(int, f)); par[b_] = a; par[find(c)] = a
    root = np.array([find(int(f[0])) for f in F[idx]]); ar = {k: area[idx][root == k].sum() for k in set(root)}; tot = sum(ar.values()); big = max(ar.values())
    plant = name.startswith(('palm', 'tree', 'bush', 'flow', 'pine', 'sunflow', 'coral', 'sea', 'hib', 'dais', 'anem'))
    lim = .99 if 'one' in rl else rl.get('min', .012 if plant else .03); ok = {k for k, v in ar.items() if v >= lim * big}; idx = idx[np.array([k in ok for k in root])]
    u, inv = np.unique(F[idx], return_inverse=True); inv = inv.reshape(-1, 3); nm = bpy.data.meshes.new(name); P = V[u].copy()
    cx, cy = (P[:, 0].min() + P[:, 0].max()) / 2, (P[:, 1].min() + P[:, 1].max()) / 2
    if name.startswith(('palm', 'tree')): q = P[P[:, 2] < gz + .05]; cx, cy = (np.median(q[:, 0]), np.median(q[:, 1])) if len(q) > 5 and not name.startswith('palm') else (cx, cy)
    P -= [cx, cy, P[:, 2].min()]; nm.from_pydata(P.tolist(), [], inv.tolist()); ul = nm.uv_layers.new(name='UVMap'); src_l = (ls[idx][:, None] + np.arange(3)).ravel(); ul.data.foreach_set('uv', uv[src_l].ravel()); nm.materials.append(BASE.materials[0]); nm.shade_smooth()
    o = bpy.data.objects.new(name, nm); bpy.context.scene.collection.objects.link(o)
    if len(idx) > budget: bpy.context.view_layer.objects.active = o; md = o.modifiers.new('d', 'DECIMATE'); md.ratio = budget / len(idx); bpy.ops.object.modifier_apply(modifier='d')
    nm = o.data; md = o.modifiers.new('n', 'WEIGHTED_NORMAL') if 0 else None
    print('PROP', name, 'g', round(float(gz), 3), 'tris', len(nm.polygons), 'size', [round(float(t), 3) for t in P.max(0) - P.min(0)]); keep.append(o)
bpy.data.objects.remove(ob); bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_yup=True)
