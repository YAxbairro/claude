"""Props sculpted from scratch for the islands. usage: python extras.py <out.glb> name..."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from sculpt import *
import math
def lump(seed, r, col, n=5, flat=.75):
    g = np.random.default_rng(seed); return [E((0, 0, r * .35), (r, r * .9, r * flat), col)] + [E((g.uniform(-.6, .6) * r, g.uniform(-.5, .5) * r, g.uniform(.1, .6) * r), g.uniform(.35, .6) * r, col, k=.12 * r) for _ in range(n)]
def rockp(v, c): g = np.random.default_rng(5); K = g.normal(size=(8, 3)) * 7; n = np.sin(v @ K.T).mean(1); return c * (1 + .16 * n)[:, None] * (.75 + .35 * ss(0, .5, v[:, 2]))[:, None]
WOOD, WD, W = '#b9814d', '#8f5f35', '#ffffff'
def grain(v, c): return c * (1 + .07 * np.sin(v[:, 2] * 60 + np.sin(v[:, 0] * 14) * 2))[:, None]
RB = ['#f0504a', '#ff9a3c', '#ffd54a', '#5cc45a', '#4aa3f0', '#8a63d8']
def P(n):
    if n == 'rocka': return [lump(1, .5, '#8f949c')], dict(paint=rockp, tris=900)
    if n == 'rockb': return [lump(2, .42, '#9a9da3', 4, 1.0)], dict(paint=rockp, tris=900)
    if n == 'rockc': return [lump(3, .4, '#878d97', 6, .6), [E((.5, .1, .1), (.2, .18, .16), '#9a9da3')]], dict(paint=rockp, tris=1100)
    if n == 'hay': return [[CY((0, 0, .36), .36, .36, .8, '#ecc04a', .06, rot=(0, 1.5708, 0))], [CY((x, 0, .36), .372, .372, .05, '#c4553a', .02, rot=(0, 1.5708, 0)) for x in (-.2, .2)]], dict(paint=lambda v, c: c * (1 + .13 * np.sin(np.hypot(v[:, 1], v[:, 2] - .36) * 90) * (np.abs(v[:, 0]) > .36) + .08 * np.sin(np.arctan2(v[:, 1], v[:, 2] - .36) * 40) * (np.abs(v[:, 0]) < .36))[:, None], tris=1800)
    if n == 'fence': return [[BX((x, 0, .3), (.055, .05, .3), .03, '#fbf3e4')] for x in (-.62, -.2, .2, .62)] + [[BX((0, .045, z), (.8, .025, .045), .02, '#efe3cd')] for z in (.2, .43)], dict(tris=900)
    if n == 'boat':
        return [[E((0, 0, .5), (.62, 1.2, .5), WOOD), cut(E((0, 0, .56), (.5, 1.06, .42), '#8a5a36')), cut(BX((0, 0, 1.1), (2, 3, .52), .01, '#d9a066'))], [BX((0, y, .47), (.47, .10, .035), .02, '#d9a066') for y in (-.45, .45)], [L((0, .05, .2), (0, .05, 2.6), .045, .035, WD)], [L((-.0, .05, .84), (-.0, 1.1, .84), .028, .024, WD)]], dict(boat=1, tris=4200, cells=74)
    if n == 'beachball': return [[E((0, 0, .5), .5, W)]], dict(paint=lambda v, c: np.where((v[:, 2] > .955)[:, None], rgb('#fff'if 0 else '#ffffff'), np.stack([rgb(x) for x in ('#f0504a', '#ffffff', '#4aa3f0', '#ffd54a', '#ffffff', '#5cc45a')])[((np.arctan2(v[:, 1], v[:, 0]) + np.pi) / (2 * np.pi) * 6).astype(int).clip(0, 5)]), tris=5000, cells=70, ao=False, gloss=.4)
    if n == 'rainbow': return [[T((0, 0, 0), 2.6 - i * .21, .115, c, arc=True)] for i, c in enumerate(RB)] + [[E((s * 2.1 + d, 0, .1 + e), r, W, k=.1) for d, e, r in ((-.45, 0, .34), (0, .14, .45), (.45, 0, .33))] for s in (-1, 1)], dict(tris=7000, cells=80)
    if n == 'volcano':
        def p(v, c):
            a = np.arctan2(v[:, 1], v[:, 0]); r = np.hypot(v[:, 0], v[:, 1]); top = ss(2.15, 2.4, v[:, 2] + .12 * np.sin(a * 6)); st = ss(.35, .75, np.sin(a * 4 + v[:, 2] * 1.3) + .15) * ss(.7, 1.6, v[:, 2]); n = np.sin(a * 9 + v[:, 2] * 5) * .1; c = c * (1 + n)[:, None]; m = np.maximum(top, st * .95); c = c + (rgb('#ff7a2a') - c) * m[:, None]; return c + (rgb('#ffd24a') - c) * (ss(.6, .3, r) * ss(1.9, 2.0, v[:, 2]))[:, None]
        return [[CY((0, 0, 1.25), 2.1, .72, 2.5, '#7a5548', .25)] + [E((np.cos(a) * 1.7, np.sin(a) * 1.7, .2), (.6, .6, .6), '#6b4a40', k=.4) for a in np.linspace(0, 6.28, 9)[:-1]]], dict(paint=p, tris=6000, cells=84, crater=1)
    if n == 'clock':
        y = -.52; z = 2.55
        return [[BX((0, 0, 1.6), (.48, .48, 1.6), .06, '#e8c48a')], [BX((0, 0, 3.12), (.58, .58, .09), .04, '#b9814d')], [BX((0, 0, .15), (.6, .6, .16), .05, '#b9814d')], [CY((0, 0, 3.6), .62, .05, .9, '#c4553a', .04)], [CY((0, -.48, z), .44, .44, .08, '#fff8e6', .01, rot=(1.5708, 0, 0))], [T((0, -.51, z), .45, .05, '#c98a2a')], [E((0, 0, 4.08), .08, '#ffd54a')], [BX((0, -.47, .6), (.2, .05, .32), .1, '#8a5f36')],
            [L((np.sin(a) * .34, y, z + np.cos(a) * .34), (np.sin(a) * .375, y, z + np.cos(a) * .375), .02, .02, '#5a3a6a') for a in np.arange(12) * np.pi / 6], [L((0, y - .01, z), (0, y - .01, z + .29), .026, .018, '#3a2a4a'), L((0, y - .01, z), (.2, y - .01, z), .03, .022, '#c4413a'), E((0, y - .01, z), .045, '#3a2a4a')]], dict(tris=6000, cells=70)
    if n == 'chest': return [[BX((0, 0, .26), (.52, .34, .26), .05, '#9a6234')], [CY((0, .02, .52), .35, .35, 1.04, '#a86d3c', .05, rot=(0, 1.5708, 0))], [BX((x, -.0, .4), (.05, .37, .42), .04, '#e8b13c') for x in (-.36, .36)], [BX((0, -.35, .5), (.1, .05, .12), .03, '#ffd54a')]], dict(tris=3500, paint=grain)
    if n == 'castle': 
        c, r = '#f3e3c8', '#8a63d8'; t = lambda x, y, h, R: [[CY((x, y, h / 2), R * 1.06, R, h, c, .04)], [CY((x, y, h + R * .85), R * 1.25, .03, R * 1.8, r, .03)], [L((x, y, h + R * 1.6), (x, y, h + R * 2.3), .02, .02, WD)], [E((x + .1, y, h + R * 2.15), (.12, .02, .075), '#ff6f9f')]]
        return [[BX((0, 0, .75), (1.25, .8, .75), .06, c)], [BX((x, -.78, 1.55), (.13, .08, .13), .03, c) for x in (-.9, -.45, 0, .45, .9)], [BX((0, -.8, .45), (.3, .05, .45), .2, '#8a5f36')]] + t(-1.3, -.6, 1.9, .42) + t(1.3, -.6, 1.9, .42) + t(0, .35, 2.7, .55), dict(tris=9000, cells=60)
    if n == 'cloud': return [[E((0, 0, .5), (.8, .5, .5), W), E((-.75, 0, .35), (.5, .4, .36), W, k=.2), E((.75, 0, .38), (.55, .42, .4), W, k=.2), E((.3, .05, .8), (.5, .4, .42), W, k=.2)]], dict(tris=1500, ao=False)
    if n == 'star': return [[L((0, 0, .5), (np.sin(a) * .42, 0, .5 + np.cos(a) * .42), .19, .05, '#ffd23c', k=.05) for a in np.linspace(0, 2 * np.pi, 6)[:-1]]], dict(tris=1200, ao=False, gloss=.4)
    if n == 'heart': return [mir(L((0, 0, .1), (.22, 0, .62), .1, .25, '#ff5f86', k=.05))], dict(tris=1500, ao=False, gloss=.4)
    if n == 'rocket':
        w = lambda v, c: np.where(((np.hypot(v[:, 0], v[:, 2] - 1.6) < .2) & (v[:, 1] < -.2))[:, None], rgb('#4aa3f0'), c)
        return [[E((0, 0, 1.45), (.5, .5, 1.2), '#fbf6f0')], [E((0, 0, 2.2), (.36, .36, .5), '#f0504a')], [T((0, -.44, 1.6), .22, .05, '#ffd54a')], [CY((0, 0, .32), .3, .22, .25, '#6d7588', .04)]] + [[L((np.cos(a) * .35, np.sin(a) * .35, .85), (np.cos(a) * .72, np.sin(a) * .72, .12), .1, .09, '#f0504a')] for a in (-1.57 + .0, -1.57 + 2.09, -1.57 + 4.19)], dict(paint=w, tris=5000, cells=76)
    if n == 'booth':
        r = '#e0342f'; pane = [BX((x, y, z), (.12 if y else .02, .02 if y else .12, .15), .015, '#bfe6f7') for z in (.62, 1.0, 1.38, 1.76) for x, y in ((-.15, -.455), (.15, -.455), (-.15, .455), (.15, .455))] + [BX((s_ * .455, y, z), (.02, .12, .15), .015, '#bfe6f7') for z in (.62, 1.0, 1.38, 1.76) for y in (-.15, .15) for s_ in (-1, 1)]
        return [[BX((0, 0, 1.05), (.46, .46, 1.05), .05, r)], [BX((0, 0, 2.15), (.52, .52, .1), .05, '#c42a26')], [E((0, 0, 2.2), (.46, .46, .2), r)], pane, [BX((0, -.53, 2.15), (.36, .02, .055), .02, '#fff6e6')], [E((.34, -.47, 1.1), .035, '#ffd54a')]], dict(tris=6000, cells=70)
    if n == 'magnifier': return [[T((0, 0, 1.35), .5, .085, '#c98a2a')], [E((0, 0, 1.35), (.48, .03, .48), '#cfeeff')], [L((0, 0, .85), (0, 0, .02), .09, .11, '#7a4a2a')]], dict(tris=2600)
    if n == 'mushroom': return [[CY((0, 0, .3), .17, .13, .6, '#fff3e0', .06)], [E((0, 0, .62), (.46, .46, .3), '#f0504a')]], dict(tris=1500, paint=lambda v, c: np.where(((v[:, 2] > .55) & (np.sin(np.arctan2(v[:, 1], v[:, 0]) * 5) * np.sin(v[:, 2] * 22) > .55))[:, None], rgb(W), c))
    if n == 'egg': return [[E((0, 0, .42), (.34, .34, .45), '#fff3dc')], [L((np.cos(a) * .42, np.sin(a) * .42, .08), (np.cos(a + 1) * .42, np.sin(a + 1) * .42, .1), .1, .08, '#b98a4a') for a in np.linspace(0, 6.28, 9)[:-1]]], dict(tris=2200, paint=patchy('#7cc6a0'))
    if n == 'pencil': return [[CY((0, 0, 1.2), .2, .2, 1.7, '#ffcf3c', .02)], [CY((0, 0, 2.25), .2, .05, .45, '#f7dcb0', .01)], [CY((0, 0, 2.5), .06, .015, .16, '#3a3442', .005)], [CY((0, 0, .3), .21, .21, .16, '#c0c6d0', .02)], [CY((0, 0, .14), .2, .2, .24, '#ff8fb0', .06)]], dict(tris=2200)
    if n == 'umbrella': return [[L((0, 0, 0), (0, 0, 2.1), .035, .03, W)], [E((0, 0, 1.75), (1.05, 1.05, .5), '#f0504a')]], dict(tris=2600, cutz=1.75, paint=lambda v, c: np.where(((v[:, 2] > 1.5) & (np.hypot(v[:, 0], v[:, 1]) > .06) & (np.sin(np.arctan2(v[:, 1], v[:, 0]) * 4) > 0))[:, None], rgb(W), c))
    if n == 'crystal': return [[L((0, 0, 0), (.02, 0, 1.1), .2, .05, '#8fd3ff')], [L((.15, 0, 0), (.42, .05, .7), .14, .04, '#b79bff')], [L((-.15, 0, 0), (-.4, -.05, .6), .13, .04, '#ff9ac8')]], dict(tris=900, gloss=.4)
    if n.startswith('face_'):
        base = dict(face_happy='#ffd23c', face_sad='#7fb8f5', face_wow='#ff9d5c')[n]; K = '#3a2a3a'; on = lambda x, z: (x, -math.sqrt(max(0, .25 - x * x - z * z)) - .0, .5 + z)
        f = {'face_happy': lambda x: -.21 + (x / .22) ** 2 * .13, 'face_sad': lambda x: -.10 - (x / .2) ** 2 * .11}.get(n); xs = np.linspace(-.22, .22, 9)
        mouth = [L(on(p, f(p)), on(q, f(q)), .024, .024, K) for p, q in zip(xs, xs[1:])] if f else [E(on(0, -.17), (.08, .035, .1), K)]
        return [[E((0, 0, .5), .5, base)], mir(E(on(.17, .1), (.05, .03, .075), K)), mouth, mir(E(on(.155, .13), (.016, .036, .018), W))], dict(tris=3600, cells=56, ao=False)
    if n == 'arrowtile': return [[BX((0, 0, .1), (.5, .5, .1), .06, '#4aa3f0')], [BX((0, .1, .2), (.09, .22, .04), .02, W)], [L((0, -.3, .2), (-.24, -.02, .2), .06, .06, W, k=.01), L((0, -.3, .2), (.24, -.02, .2), .06, .06, W, k=.01)]], dict(tris=1400)
    if n == 'pine': return [[CY((0, 0, .3), .14, .11, .6, WD, .02)]] + [[CY((0, 0, z), r, .05, h, '#3f9a5a', .06)] for z, r, h in ((.85, .72, .95), (1.4, .56, .85), (1.9, .38, .8))], dict(tris=2000)
    if n == 'pinesnow': return [[CY((0, 0, .3), .14, .11, .6, WD, .02)]] + [[CY((0, 0, z), r, .05, h, '#3f9a7a', .06)] for z, r, h in ((.85, .72, .95), (1.4, .56, .85), (1.9, .38, .8))], dict(tris=2400, paint=lambda v, c: c + (rgb('#ffffff') - c) * (ss(.0, .22, np.sin(np.arctan2(v[:, 1], v[:, 0]) * 5) * .06 + np.where(v[:, 2] > 1.62, v[:, 2] - 1.72, np.where(v[:, 2] > 1.12, v[:, 2] - 1.22, v[:, 2] - .72))) * (v[:, 2] > .6))[:, None])
    if n in ('treefall', 'treefall2', 'treepink', 'treered', 'treesoft'):
        a, b = dict(treefall=('#e8862e', '#ffb648'), treefall2=('#d9a52a', '#ffd95c'), treepink=('#f58cb8', '#ffc4dc'), treered=('#c94a3a', '#f0805a'), treesoft=('#3f9a3a', '#86cf4c'))[n]
        g = np.random.default_rng(7); q = [E((0, 0, 1.95), (.72, .68, .62), a)] + [E((np.cos(t) * r, np.sin(t) * r, z), k, a, k=.07) for t, r, z, k in [(i * 1.05 + .3, .6, 1.72 + .1 * (i % 2), .42) for i in range(6)] + [(i * 1.57, .42, 2.3, .36) for i in range(4)] + [(0, 0, 2.55, .32)]]
        return [[CY((0, 0, .6), .2, .13, 1.3, WD, .04), L((0, 0, .1), (.28, -.1, .02), .12, .05, WD), L((0, 0, .1), (-.26, -.12, .02), .12, .05, WD), L((0, 0, .1), (.02, .28, .02), .12, .05, WD), L((0, 0, 1.0), (.4, 0, 1.6), .1, .06, WD)], q], dict(tris=2200, cells=66, paint=lambda v, c: np.where((v[:, 2] > 1.34)[:, None] | (np.hypot(v[:, 0], v[:, 1]) > .5)[:, None], rgb(a) * .8 + (rgb(b) - rgb(a) * .8) * (ss(1.5, 2.7, v[:, 2] - .25 * v[:, 1]) + .10 * np.sin(v[:, 0] * 26) * np.sin(v[:, 1] * 24) * np.sin(v[:, 2] * 25)).clip(0, 1)[:, None], c))
    if n == 'sandpit': return [[BX((0, 0, .1), (1.2, .95, .1), .04, '#f3d48c')] + [E((x, y, .16), (r, r, .16), '#f3d48c', k=.1) for x, y, r in ((-.4, .2, .4), (.5, -.2, .35))]] + [[BX((x, y, .17), h, .06, c)] for x, y, h, c in ((0, -.98, (1.32, .11, .17), '#f0504a'), (0, .98, (1.32, .11, .17), '#4aa3f0'), (-1.22, 0, (.11, .95, .17), '#ffcf3c'), (1.22, 0, (.11, .95, .17), '#5cc45a'))] + [[CY((.55, .3, .42), .16, .22, .36, '#ff7ab0', .03)], [T((.55, .3, .58), .2, .022, '#ffffff', arc=True)]], dict(tris=2600)
    if n == 'disc': return [[CY((0, 0, .06), .78, .72, .16, '#ffffff', .06)]], dict(tris=1400, ao=False)
    if n == 'tuft': return [[L((0, 0, 0), (x, y, h), .035, .006, W)] for x, y, h in ((0, 0, .3), (.12, .02, .24), (-.12, .03, .22), (.04, -.1, .2), (-.06, .11, .25))], dict(tris=56, cells=26, smooth=0, ao=False)
    if n == 'flower': return [[L((0, 0, 0), (0, 0, .26), .014, .012, '#5fae3f')], [E((np.cos(a) * .075, np.sin(a) * .075, .28), (.052, .052, .022), W, k=.005) for a in np.linspace(0, 6.283, 6)[:-1]], [E((0, 0, .295), (.04, .04, .025), '#ffc933')]], dict(tris=150, cells=26, smooth=0, ao=False)
    if n == 'cactus': return [[L((0, 0, 0), (0, 0, 1.3), .19, .17, '#5fae5a'), L((.15, 0, .55), (.45, 0, .6), .1, .1, '#5fae5a'), L((.45, 0, .6), (.45, 0, 1.0), .1, .09, '#5fae5a'), L((-.15, 0, .75), (-.4, 0, .78), .09, .09, '#5fae5a'), L((-.4, 0, .78), (-.4, 0, 1.1), .09, .08, '#5fae5a')], [E((0, 0, 1.46), (.12, .12, .08), '#ff8fb4')]], dict(tris=1500)
    if n == 'bush': return [[E((0, 0, .28), (.42, .36, .32), '#5fae3f')] + [E((x, y, z), r, '#6fc04a', k=.05) for x, y, z, r in ((.33, 0, .22, .24), (-.33, .02, .2, .25), (.1, -.24, .2, .22), (-.1, .1, .48, .24), (.2, .05, .44, .2))]], dict(tris=1500, paint=lambda v, c: c * (.72 + .5 * ss(.05, .6, v[:, 2]) + .07 * np.sin(v[:, 0] * 45) * np.sin(v[:, 2] * 45) * 1)[:, None])
    if n == 'bridge': return [[BX((x, 0, .0), (.17, .75, .05), .03, '#c89058' if i % 2 else '#b9814d')] for i, x in enumerate(np.arange(-1.6, 1.61, .37))] + [[CY((x, y, -.05), .085, .08, 1.0, WD, .03)] for x in (-1.6, .0, 1.6) for y in (-.72, .72)] + [[L((-1.6, y, .34), (1.6, y, .34), .035, .035, '#e8d3a8')] for y in (-.72, .72)], dict(tris=3600, paint=grain, ao=False)
    if n == 'dock':
        return [[BX((x, 0, .0), (.155, .62, .05), .03, '#c89058' if i % 2 else '#b9814d')] for i, x in enumerate(np.arange(-1.3, 1.31, .325))] + [[CY((x, y, -.12), .1, .09, .9, WD, .03)] for x in (-1.3, 1.3) for y in (-.62, .62)] + [[CY((x, y, .24), .115, .115, .07, '#fff3dc', .02)] for x in (-1.3, 1.3) for y in (-.62, .62)], dict(tris=3000, paint=grain, ao=False)
    if n == 'openbook':
        pg = lambda s_: E((s_ * .62, 0, .16), (.66, .52, .13), '#fff8ea', rot=(0, s_ * -.12, 0))
        return [[BX((s_ * .66, 0, .07), (.68, .56, .05), .03, '#4aa3f0', rot=(0, s_ * -.10, 0)) for s_ in (-1, 1)], [BX((s_ * .63, 0, .15), (.61, .5, .06), .04, '#fff8ea', rot=(0, s_ * -.12, 0)) for s_ in (-1, 1)], [BX((s_ * .63, y, .222), (.42, .022, .012), .01, '#c9b8a0', rot=(0, s_ * -.12, 0)) for s_ in (-1, 1) for y in (-.25, -.05, .15)]], dict(tris=2600, ao=False)
    if n == 'trafficlight':
        return [[CY((0, 0, 1.0), .07, .06, 2.0, '#4d5666', .02)], [CY((0, 0, .06), .24, .2, .12, '#4d5666', .03)], [BX((0, 0, 2.35), (.24, .16, .58), .08, '#39414f')], [E((0, -.16, 2.72), (.14, .06, .14), '#ff4a4a')], [E((0, -.16, 2.35), (.14, .06, .14), '#ffcf3c')], [E((0, -.16, 1.98), (.14, .06, .14), '#4fd35a')]], dict(tris=2600)
    if n == 'bench': return [[BX((0, 0, .34), (.62, .2, .04), .03, '#d9a066')], [BX((0, .2, .66), (.62, .035, .14), .03, '#d9a066')]] + [[L((x, -.12, .0), (x, -.12, .32), .045, .045, WD), L((x, .2, 0), (x, .21, .75), .045, .04, WD)] for x in (-.5, .5)], dict(tris=1500, paint=grain)
    if n == 'stall':
        return [[BX((0, 0, .4), (.95, .42, .4), .05, '#d9a066')], [BX((0, -.05, .82), (1.02, .5, .05), .03, '#fff3dc')]] + [[CY((x, y, 1.2), .05, .05, 2.4, WD, .02)] for x in (-.92, .92) for y in (-.38, .38)] + [[BX((x, 0, 2.38 ), (.115, .72, .05), .03, '#f0504a' if i % 2 else W, rot=(.18, 0, 0))] for i, x in enumerate(np.arange(-.92, .93, .23))] + [[E((x + np.cos(k * 2.1) * .11, -.12 + np.sin(k * 2.1) * .11, .95), .105, c) for k in range(3)] for x, c in ((-.62, '#f0504a'), (0, '#ff9a3c'), (.62, '#7cc64a'))], dict(tris=5200)
    if n == 'magnet' or n == 'compass': return [[CY((0, 0, .1), .5, .5, .2, '#c98a2a', .05)], [CY((0, 0, .2), .42, .42, .06, '#fff8e6', .01)], [L((0, 0, .25), (0, -.33, .25), .06, .01, '#f0504a'), L((0, 0, .25), (0, .33, .25), .06, .01, '#4aa3f0')]], dict(tris=1500)
    if n == 'planet': return [[E((0, 0, .9), .6, '#ff9d5c')], [T((0, 0, .9), .95, .07, '#ffe08a', rot=(1.25, .25, 0))]], dict(tris=2600, paint=lambda v, c: c * (1 + .1 * np.sin(v[:, 2] * 16))[:, None], ao=False)
    if n == 'tent': return [[CY((0, 0, .75), 1.0, .06, 1.5, '#ff9a3c', .05)], [CY((0, -.62, .45), .3, .03, .9, '#7a3f2a', .02)], [E((0, 0, 1.55), .08, '#ffd54a')]], dict(tris=2200, paint=lambda v, c: np.where(((np.sin(np.arctan2(v[:, 1], v[:, 0]) * 6 + 1.57) > 0) & (v[:, 1] > -.62) & (v[:, 2] < 1.45))[:, None], rgb('#fff3dc'), c), cells=80)
    if n == 'bell': return [[CY((0, 0, .45), .42, .2, .7, '#ffcf3c', .08)], [E((0, 0, .06), .1, '#c98a2a')], [T((0, 0, .85), .1, .035, '#c98a2a')]], dict(tris=1600, gloss=.4)
    raise KeyError(n)
def patchy(col): return lambda v, c: c + (rgb(col) - c) * (ss(.3, .5, np.sin(v[:, 0] * 13 + 1) * np.sin(v[:, 2] * 12) * np.sin(v[:, 1] * 12 + 2)) * (v[:, 2] > .2) * (np.hypot(v[:, 0], v[:, 1]) < .345))[:, None]
reset(); out = sys.argv[1]; obs = []
for n in sys.argv[2:]:
    g, o = P(n); boat, crater, cutz = o.pop('boat', 0), o.pop('crater', 0), o.pop('cutz', 0)
    if boat:  # hull and mast, then a purple-star sail
        import math; b = sculpt(n, g, grain, **o)
        N = 14; vs, fs, cs = [], [], []
        for i in range(N + 1):
            for j in range(N + 1):
                a, z = i / N, j / N; w = (1 - z) ** .9; x = 0.0 + .05; y = .12 + a * w * 1.15; bul = math.sin(a * math.pi) * math.sin(min(1, z * 1.25) * math.pi) * .22 * w; vs.append((x + bul, y - 0.0, .85 + z * 1.6)); d = math.hypot(y - .42, .85 + z * 1.6 - 1.35); an = math.atan2(y - .42, .85 + z * 1.6 - 1.35); cs.append(rgb('#fff6e6'))
        for i in range(N):
            for j in range(N): q = i * (N + 1) + j; fs.append((q, q + N + 1, q + N + 2, q + 1))
        sm = bpy.data.meshes.new('sail'); sm.from_pydata(vs, [], fs); a = sm.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.array(cs), np.ones(len(cs))].astype('f').ravel()); sm.materials.append(mat(.85)); sm.shade_smooth(); so = bpy.data.objects.new('sail', sm); bpy.context.scene.collection.objects.link(so)
        md = so.modifiers.new('t', 'SOLIDIFY'); md.thickness = .03; bpy.context.view_layer.objects.active = so; bpy.ops.object.modifier_apply(modifier='t')
        st = sculpt('st', [[L((.0, 0, 0), (0, np.sin(t) * .17, np.cos(t) * .17), .07, .025, '#8a55c9', k=.03) for t in np.linspace(0, 2 * np.pi, 6)[:-1]]], None, tris=500, cells=30, ao=False); st.location = (.21, .46, 1.35); st.scale = (1.4, 1.35, 1.35); bpy.context.view_layer.update()
        st2 = st.copy(); st2.data = st.data.copy(); st2.location.x = .17; bpy.context.scene.collection.objects.link(st2)
        bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in (st, st2)]; bpy.context.view_layer.objects.active = st; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); ob = join(n, b, so, st, st2)
    else: ob = sculpt(n, g, **o)
    if crater:
        for v in ob.data.vertices:
            r = np.hypot(v.co.x, v.co.y)
            if v.co.z > 2.3 and r < .52: v.co.z -= .45 * float(ss(.52, .2, r))
    if cutz:
        for v in ob.data.vertices:
            r = np.hypot(v.co.x, v.co.y)
            if r > .08 and v.co.z < cutz: v.co.z = cutz - .02 + (cutz - v.co.z) * .55
    obs.append(ob); print('OK', n, len(ob.data.polygons))
save(out)
