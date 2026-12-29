"""A mesma mulher, em movimento: cabeça, olhar, piscar, sorriso e vento. Uso: python anima.py 0 45, ou 0,9,20 para quadros soltos"""
import retrato as rt
from retrato import *
import copy
FPS = 12; DUR = 3.75; NF = int(FPS * DUR)
su = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, x)))
def estado(t):
    """tudo o que muda no tempo, em segundos"""
    v = su((t - .55) / 1.05); s = su((t - 1.15) / 1.1); pis = max(math.exp(-((t - .72) / .075) ** 2), math.exp(-((t - 2.75) / .07) ** 2)); r = .5 * math.sin(t * 1.7)
    R = copy.deepcopy(ROSTO); X = ROSTO['exp']; R['exp'] = {k: w * (.12 + .88 * s if 'brow' not in k else .3 + .7 * s) for k, w in X.items()}; R['exp']['mouth-parling'] = .2 * s
    R['cara'] = dict(cheekSquint=.4 * s, eyeSquint=.12 * s, eyeBlink=.97 * pis)
    P = {'upperarm01.L': (0, 0, -32), 'upperarm01.R': (0, 0, 32), 'spine03': (0, -10, 0), 'spine02': (0, -10, 0), 'neck01': (0, 12 - 14 * (1 - v), 0), 'neck02': (0, 12 - 10 * (1 - v), -2 * v), 'head': (-1 + 5 * (1 - v) - 1.5 * math.sin(pi * v) + r, 13 - 16 * (1 - v) + r, -5 * v + r * .8)}
    return R, P, v, s
def corpo(t): R, P, v, s = estado(t); c = Corpo(**R); M = c.pose(P); return c.pronto(), v
def main(quadros):
    c, sk, top = cena(R=estado(DUR)[0], pose=estado(DUR)[1]); ch = c.P[:13380, 2].min(); antes = set(bpy.data.objects); casario(ch); bandeiras(top - .02); col = bpy.data.collections.new('fundo'); [col.objects.link(o) for o in set(bpy.data.objects) - antes]
    buganvilia(loc(-.40, .42, top - .16)); buganvilia(loc(.47, .62, top + .02), 1100, (.15, .2, .34), 5); dia()
    d = loc(.95, .42); sol((-d[0], -d[1], -1.12), 6.5); d = loc(-.7, -1); s2 = sol((-d[0], -d[1], -.9), 2.7); s2.light_linking.receiver_collection = col
    area(loc(-1.2, -1.7, top + .3), (0, 0, top - .15), 30, 1.2, 1.2, (1, .95, .88)); area(loc(.9, -1.3, top - .7), (0, 0, top - .15), 8, .9, .6, (1, .8, .6)); C0 = Vector((.58, -1.5, top - .20)); cm = cam(C0, (.01, 0, top - .125), 92, (.03, -.115, top - .105), 3.2)
    O = bpy.data.objects; pecas = {n: (o, p) for n, p in (('teeth_base', 'teeth/teeth_base/teeth_base'), ('tongue01', 'tongue/tongue01/tongue01'), ('eyelashes01', 'eyelashes/eyelashes01/eyelashes01')) for o in [O[n]]}; fio = [O['fios'], O['sobr']]; H0 = [np.array([p.position for p in o.data.points]) for o in fio]; ne = [len(k.points) for k in fio[0].data.curves]; Tw = np.concatenate([np.linspace(0, 1, n) for n in ne]) ** 1.7; br = [o for o in O if o.name.startswith('BR')]; olhos = {l: rt.OLHOS[l] for l in 'lr'}
    # referencial da cabeça: rígido, a partir de vértices do crânio
    cr = [i for i in range(13380) if c.N[i, 1] > c.N[:13380, 1].max() - .62]; cr = np.array(cr); cr = cr[np.linalg.norm(c.N[cr] - c.N[cr].mean(0), axis=1) > .5]
    def rigido(A, B): ca, cb = A.mean(0), B.mean(0); U, _, Vt = np.linalg.svd((A - ca).T @ (B - cb)); D = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]); R = Vt.T @ D @ U.T; return R, cb - R @ ca
    B0 = {o.name: o.matrix_world.copy() for o in br}; bpy.context.view_layer.update(); B0 = {o.name: o.matrix_world.copy() for o in br}; W0 = rt.CARTAO[0]; s = bpy.context.scene; s.render.use_persistent_data = True; fl = [o for o in O if o.name.startswith('band')]; FL = {o.name: o.data for o in fl}
    for f in quadros:
        t = f / FPS; k, v = corpo(t); bo = O['corpo']; ids = np.array(bo['ids']); bo.data.vertices.foreach_set('co', k.P[ids].astype(np.float32).ravel()); bo.data.update()
        for n, (o, p) in pecas.items(): W = cv(veste(f'{A}/sys/{p}.mhclo', k.V)); o.data.vertices.foreach_set('co', W[np.array(o['ids'])].astype(np.float32).ravel()); o.data.update()
        R, T = rigido(c.P[cr], k.P[cr]); h = H0[0] @ R.T + T; an = h[:, 0] * 9 + h[:, 2] * 7; h += (Tw[:, None] * np.stack([.010 * np.sin(t * 2.6 + an) + .008 * math.sin(t * 1.5), .005 * np.sin(t * 3.1 + an * 1.3), .004 * np.sin(t * 2.2 + an * .8)], 1)); fio[0].data.points.foreach_set('position', h.astype(np.float32).ravel()); fio[0].data.update_tag()
        W1 = cv(veste(rt.CARTAO[1], k.V)); from mathutils.kdtree import KDTree; kd = KDTree(len(W0)); [kd.insert(tuple(p), i) for i, p in enumerate(W0)]; kd.balance(); rz = H0[1][::3]; nx = np.array([[q[1] for q in kd.find_n(tuple(p), 4)] for p in rz]) if not hasattr(main, 'nx') else main.nx; main.nx = nx; dl = (W1 - W0)[nx].mean(1); fio[1].data.points.foreach_set('position', (H0[1] + np.repeat(dl, 3, 0)).astype(np.float32).ravel()); fio[1].data.update_tag()
        Mx = Matrix.Translation(Vector(T)) @ Matrix([list(x) for x in R]).to_4x4()
        for o in br: o.matrix_world = Mx @ B0[o.name]
        for l in 'lr':
            ce = k.P[sorted({x for q in k.G[f'helper-{l}-eye'] for x in k.F[q]})].mean(0); lado = Vector(loc(-1.6, -1.6, top - .1)); mira = lado.lerp(C0, su((t - .42) / .3)); q = (mira - Vector(ce)).to_track_quat('Z', 'Y').to_euler()
            for o in olhos[l]: o.location = ce; o.rotation_euler = q
        for o in fl: i = int(o['i']); o.rotation_euler = (.16 * math.sin(t * 3.1 + i * .7), 0, 0)
        cm.location = C0 + Vector(loc(-.05 + .05 * t / DUR, .03 - .07 * t / DUR, 0)); render(f'f{f:03d}', int(os.environ.get('LARG', 640)), int(os.environ.get('LARG', 640)) * 5 // 4, spp=int(os.environ.get('N', 30)), exp=.92, glowk=.09, sat=1.12, vin=.22, frio=0, grao=.004); os.remove(f'{OUT}/f{f:03d}.npy')
if __name__ == '__main__': main([int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] else range(int(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else NF))
