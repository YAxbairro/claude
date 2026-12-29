// One island Yuna can walk around in. The screen around it lives in screens/island3d.ts.
import * as THREE from 'three';
import { islandSrc, itemSrc } from '../core/art.ts';
import { ISLANDS } from '../data/islands.ts';
import { PLACES } from '../data/world.ts';
import { Yuna, Tanha, loadActor, type Actor, type Mood } from './actor.ts';
import { model, need, toy, kept } from './models.ts';
import { PROP, SCENES } from './scenes.ts';
import { PAL, ground, meadow, rng, sea, setWind, shape, skyTexture } from './terrain.ts';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const COLORS = ['#f0504a', '#ff9a3c', '#ffcf3c', '#5cc45a', '#4aa3f0', '#8a63d8', '#ff7ab0'];
const YS = 1.32, CSC = .72;
let renderer: THREE.WebGLRenderer | null = null;
export function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch { return false; } }
function gl(low: boolean) {
  if (!renderer) { renderer = new THREE.WebGLRenderer({ antialias: !low, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.domElement.className = 'w3'; }
  return renderer;
}
const softDot = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, f = g.createRadialGradient(32, 32, 4, 32, 32, 32); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(.55, 'rgba(255,255,255,.7)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return (t = new THREE.CanvasTexture(c)); }; })();

export type Bubble = { id: string; g: THREE.Group; p: THREE.Vector3; ph: number; pop: number };
export type Thing = { name: string; item?: string; o: THREE.Object3D; p: THREE.Vector3; r: number; h: number; s: number; v: number; x: number };
type Guide = { o: THREE.Group; base: THREE.Vector3; t: number; hop: number; face: number };
export type Events = { bubble(b: Bubble): void; thing(t: Thing): void; stageTap(k: number): void; self(): void };

export async function createWorld(host: HTMLElement, i: number, words: string[], opt: { low: boolean; saved: boolean; tick(p: number): void }, ev: Events) {
  const S = SCENES[i], P = PAL[S.g], R = rng(i * 101 + 17), low = opt.low, kind = PLACES[i].friend.kind;
  const names = (s: string) => s.split(' ').map((n) => n[0] === '#' ? 'g_' + n.slice(1) : n), big = names(S.big), small = names(S.small), trees = names(S.trees);
  const all = [...big, ...small, ...trees], flat = all.filter((n) => n[0] !== '@'), toys = all.filter((n) => n[0] === '@').map((n) => n.slice(1));
  let done = 0; const tick = () => opt.tick(++done / total), packs = [...flat, 'disc', 'tuft', 'flower', 'dock', 'boat', 'cloud', 'chest', 'star', 'bush', 'rocka', 'g_1'], total = 12;
  const [yM, tM, polly, tito, friend] = await Promise.all([loadActor('yuna').then((x) => (tick(), x)), loadActor('tanha').then((x) => (tick(), x)), toy('polly').then((x) => (tick(), x)), toy('tito').then((x) => (tick(), x)), kind === 'vaca' ? need(['cow']).then(() => { const m = model('cow'), g = new THREE.Group(), k = new THREE.Mesh(m.geo, m.mat); k.scale.setScalar(1.05 / m.h); g.add(k); return g; }) : toy(kind), need(packs, tick), ...toys.map((t) => toy(t))]) as unknown as [THREE.Group, THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  const herd: Record<string, THREE.Group> = {}; for (const t of toys) herd[t] = await toy(t);

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .3, 260), r = gl(low); scene.background = skyTexture(S.g);
  host.append(r.domElement);
  const k = P.k ?? 1; scene.add(new THREE.HemisphereLight(P.amb[0], P.amb[1], 1.75 * k));
  const sun = new THREE.DirectionalLight(P.sun, 2.35 * k); sun.position.set(-7, 15, 8); sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 40 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .035; sun.shadow.radius = 4; scene.add(sun);

  // ---- layout: dock on the left, four stages along a winding path to the right
  const j = () => (R() - .5) * .7, side = i % 2 ? 1 : -1;
  const spots = [V(-5.2 + j(), 0, 1.5 * side + 1 + j() * .5), V(-1.2 + j(), 0, -1.3 * side + 1 + j() * .5), V(3.0 + j(), 0, 1.5 * side + 1 + j() * .5), V(7.0 + j() * .5, 0, -.6 * side + .4)];
  const dockIn = V(-8.6, 0, 1.6), pts = [V(-9.6, 0, 1.6), dockIn, ...spots.map((s) => s.clone())], L = shape(i, pts, S.g === 'sand' || S.g === 'moon');
  const shore = (() => { let x = -13; while (L.dist(x, 1.6) < .55) x += .05; return x; })(), dockX0 = shore - 3.9, dockX1 = shore + .55, DH = .40;
  spots.forEach((s) => { s.y = L.height(s.x, s.z); });
  const onDock = (x: number, z: number) => x > dockX0 && x < dockX1 && Math.abs(z - 1.6) < .5;
  const hAt = (x: number, z: number) => onDock(x, z) ? Math.max(DH + .06, L.height(x, z)) : Math.max(-.2, L.height(x, z));
  const land = ground(L, S.g, i, spots); scene.add(land);
  const water = sea(L, S.g); scene.add(water.mesh);

  // ---- props
  const things: Thing[] = [], solid: { x: number; z: number; r: number }[] = [];
  const free = (x: number, z: number, rad: number, pathGap = .95) => { if (L.dist(x, z) < 1.1 + rad * .6 || L.pathD(x, z) < rad + pathGap) return false; for (const q of spots) if (Math.hypot(q.x - x, q.z - z) < rad + 1.7) return false; for (const s of solid) if (Math.hypot(s.x - x, s.z - z) < rad + s.r + .25) return false; return true; };
  const make = (name: string, x: number, z: number, scale = 1, turn = 0) => {
    let o: THREE.Object3D, h: number, w: number, d: number, sink = 0, y = 0, item: string | undefined;
    if (name.startsWith('g_')) { const m = model(name), c = COLORS[(name.charCodeAt(2) * 3 + i) % 7]; h = 1.75 * scale; const mt = new THREE.MeshPhongMaterial({ color: c, vertexColors: true, shininess: 60, specular: '#555555' }); o = new THREE.Mesh(m.geo, mt); const q = h / m.h; o.scale.setScalar(q); w = m.w * q; d = m.d * q; const ch = name.slice(2); item = /\d/.test(ch) ? 'n' + ch : /^[A-Z]$/.test(ch) ? 'l' + ch : undefined; }
    else if (name[0] === '@') { const p = PROP[name]; h = p.h * scale; o = herd[name.slice(1)].clone(); o.scale.setScalar(p.h * scale); w = d = .62 * h; item = p.item; }
    else { const m = model(name), p = PROP[name]; h = p.h * scale; const q = h / m.h; o = new THREE.Mesh(m.geo, m.mat); o.scale.setScalar(q); w = m.w * q; d = m.d * q; sink = (p.sink ?? .015) * h; y = p.y ?? 0; item = p.item; }
    o.traverse((c) => { c.castShadow = true; c.receiveShadow = true; });
    const g = new THREE.Group(); g.add(o); o.position.y = y - sink; g.position.set(x, L.height(x, z), z); g.rotation.y = turn; scene.add(g);
    const rad = clamp(Math.max(w * .42, d * .42), .2, 2.1), tr = /^(palm|tree|pine)/.test(name), sr = tr ? .4 : rad; solid.push({ x, z, r: sr });
    const t: Thing = { name, item, o: g, p: g.position, r: Math.max(w, d) / 2, h: h + y, s: 1, v: 0, x: 0 }; if (!tr || /^tree(app|lem|ora)/.test(name)) things.push(t); return t;
  };
  const width = (n: string, sc = 1) => n[0] === '@' ? .7 * PROP[n].h * sc : n.startsWith('g_') ? 1.3 * sc : (() => { const m = model(n), q = PROP[n].h * sc / m.h; return Math.max(m.w, m.d) * q * (/^(palm|tree|pine)/.test(n) ? .45 : 1); })();
  // the four landmarks stand behind their stages, turned a little towards the path
  big.forEach((n, q) => { if (n === 'rainbow' || n === 'volcano') { make(n, clamp(spots[q].x, -4, 4), n === 'volcano' ? -5.9 : -6.4, 1, 0); solid[solid.length - 1].r = n === 'volcano' ? 2.1 : .1; return; } const w = width(n) / 2, s = spots[q]; let z = s.z - 2.3 - Math.min(w, 2.2) * .75, x = s.x + (q === 0 ? .5 : q === 3 ? -.5 : 0); for (let a = 0; a < 60 && !free(x, z, Math.min(w, 1.9) * .85, .7); a++) { z = s.z - 2.2 - Math.min(w, 1.7) * .6 - R() * 2; x = s.x + (R() - .5) * 3.4; } make(n, x, z, 1, clamp(-x * .035, -.3, .3)); });
  small.forEach((n, q) => { const sc = n.startsWith('g_') ? .72 : PROP[n].h > 1.8 ? .8 : 1, w = width(n, sc) / 2, tall = (n.startsWith('g_') ? 1.2 : PROP[n].h * sc) > .72; for (let a = 0; a < 90; a++) { const x = -8 + (q + R()) / small.length * 16, z = tall || a % 2 ? -5.4 + R() * 6 : 3 + R() * 3.2; if (z > 2 && tall) continue; if (!free(x, z, w, .55)) continue; make(n, x, z, sc, (R() - .5) * .7); break; } });
  let nt = 0; for (let a = 0; a < 420 && nt < (low ? 9 : 15); a++) { const n = trees[nt % trees.length], sc = .8 + R() * .45, x = -10 + R() * 20, z = nt < 10 ? -7.6 + R() * 2.2 : -7 + R() * 5; if (z > -4.6 && Math.abs(x) < 7.4) continue; if (!free(x, z, .55)) continue; make(n, x, z, sc, R() * 6.28); nt++; }
  const bushy = S.g === 'sand' || S.g === 'moon' || S.g === 'lava' ? 'rocka' : S.g === 'snow' ? 'rocka' : 'bush'; for (let a = 0, n = 0; a < 200 && n < (low ? 5 : 9); a++) { const x = -9.5 + R() * 19, z = R() < .4 ? 4 + R() * 2.6 : -7 + R() * 9; if (free(x, z, .45, .4)) { const t = make(bushy, x, z, .55 + R() * .5, R() * 6.28); const tint = BUSH[S.g]; if (tint) (t.o.children[0] as THREE.Mesh).material = bushMat(tint); things.pop(); n++; } }
  scene.add(meadow(L, S.g, i, low, (x, z) => { for (const s of solid) if (Math.hypot(s.x - x, s.z - z) < s.r * .8) return false; for (const q of spots) if (Math.hypot(q.x - x, q.z - z) < 1.35 || (Math.abs(q.x - 1.9 - x) < 1 && z > q.z - .4 && z < q.z + 1.3)) return false; return true; }));

  // ---- dock and boat
  const dm = model('dock'); for (const x of [dockX0 + 1.45, dockX0 + 3.6]) { const d = new THREE.Mesh(dm.geo, dm.mat); d.position.set(x, DH - .3, 1.6); d.castShadow = d.receiveShadow = true; const b = dm.geo.boundingBox!; d.position.y = DH - b.max.y + .27; scene.add(d); }
  const boat = new THREE.Group(), bm = model('boat'), bo = new THREE.Mesh(bm.geo, bm.mat); bo.scale.setScalar(1.25); boat.add(bo); const berth = V(dockX0 - .35, -.18, 1.6 + 1.75), BH = Math.PI * 1.5; boat.position.copy(berth); boat.rotation.y = BH; scene.add(boat);

  // ---- stages
  const discs: { d: THREE.Mesh; mat: THREE.MeshPhongMaterial; num: THREE.Mesh; star: THREE.Mesh; ring: THREE.Mesh }[] = [];
  const guides: Guide[] = [], add = (o: THREE.Object3D, q: number, h: number, dx = .1, dz = -1.35): Guide => { const g = new THREE.Group(), s = spots[q]; o.scale.multiplyScalar(h); g.add(o); const x = s.x + dx, z = s.z + dz; g.position.set(x, L.height(x, z), z); scene.add(g); shade(g, .42 * h); o.traverse((c) => { c.receiveShadow = false; }); solid.push({ x, z, r: .42 }); const G = { o: g, base: g.position.clone(), t: R() * 9, hop: 0, face: 0 }; guides.push(G); return G; };
  const blobMat = new THREE.MeshBasicMaterial({ map: softDot(), color: '#1c3040', transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  function shade(parent: THREE.Object3D, rad: number) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), blobMat); m.scale.set(rad, 1, rad * .8); m.position.y = .03; parent.add(m); return m; }
  const cm = model('chest'), ch = new THREE.Group(); ch.add(new THREE.Mesh(cm.geo, cm.mat)); add(ch, 0, .95); add(polly, 1, 1.02); add(tito, 2, 1.12); const fg = add(friend, 3, .98);
  const bubbleMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 n,v; uniform float t; void main(){ vec3 p=position*(1.+.03*sin(t*2.+position.y*5.)); vec4 q=modelViewMatrix*vec4(p,1.); n=normalize(normalMatrix*normal); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec3 n,v; uniform float t; void main(){ float f=1.-max(dot(n,v),0.); float s=smoothstep(.94,.985,dot(normalize(n),normalize(vec3(-.5,.62,.6)))); vec3 c=mix(vec3(.75,.93,1.),.6+.4*cos(6.28*(vec3(0.,.33,.67)+f*1.3+t*.08)),.45); gl_FragColor=vec4(mix(c,vec3(1.),s),.10+.62*pow(f,2.2)+s*.9); }' });
  const ball = new THREE.SphereGeometry(1, 28, 20), cage = new THREE.Mesh(ball, bubbleMat); cage.scale.setScalar(.86); cage.position.y = .72; cage.renderOrder = 3; fg.o.add(cage);
  spots.forEach((s, q) => {
    const dMo = model('disc'), mat = new THREE.MeshPhongMaterial({ color: '#ffcf3c', shininess: 30, specular: '#333333' }), d = new THREE.Mesh(dMo.geo, mat); d.position.set(s.x, s.y + .01, s.z); d.receiveShadow = true; scene.add(d);
    const gm = model('g_' + (q + 1)), num = new THREE.Mesh(gm.geo, new THREE.MeshPhongMaterial({ color: '#ffffff', shininess: 50, emissive: '#222222' })); num.scale.setScalar(.72 / gm.h); scene.add(num);
    const sm = model('star'), star = new THREE.Mesh(sm.geo, sm.mat); star.scale.setScalar(.7 / sm.h); star.visible = false; scene.add(star);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1.02, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6b0', transparent: true, depthWrite: false })); ring.position.set(s.x, s.y + .07, s.z); ring.renderOrder = 2; scene.add(ring); discs.push({ d, mat, num, star, ring });
  });

  // ---- word bubbles along the way
  const bubbles: Bubble[] = [], tl = new THREE.TextureLoader();
  // a bubble floats, so on screen it covers what stands behind it: keep it clear of guides, numbers and Yuna's places
  const covers = (x: number, z: number) => { let bad = 0; const c = z - 1.6;
    for (const g of guides) { const o = g.base; if (x > o.x - 1.75 && x < o.x + 1.05 && c - .9 < o.z && c + .9 > o.z - 2.5) bad += 4; }
    for (const s of spots) { const dx = Math.abs(s.x - 1.7 - x); if (dx < .95 && c - .9 < s.z + .1 && c + .9 > s.z - 2.6) bad += 3; if (Math.hypot(s.x - x, s.z - z) < 1.5) bad += 3; if (Math.abs(s.x - x) < 1.4 && Math.abs(c - s.z) < 1.2) bad += 2; }
    for (const o of bubbles) { const d = Math.hypot(o.p.x - x, (o.p.z - z) * .7); if (d < 1.5) bad += 5 * (1.5 - d); }
    for (const o of solid) if (Math.hypot(o.x - x, o.z - z) < o.r + .5) bad += 9;
    return bad; };
  words.forEach((id, q) => { let x = 0, z = 0, best = 1e9; for (let a = 0; a < 260; a++) { const tx = -7 + (q + .1 + R() * .8) / words.length * 15.4, p = L.path.reduce((m, o) => (Math.abs(o.x - tx) < Math.abs(m.x - tx) ? o : m)), tz = p.z + (R() - .35) * 4.6; if (L.dist(tx, tz) < 1.6) continue; const c = covers(tx, tz) + Math.abs(tz - p.z) * .12; if (c < best) { best = c; x = tx; z = tz; } }
    const g = new THREE.Group(), t = tl.load(itemSrc(id)); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false })); sp.scale.setScalar(.6); sp.renderOrder = 3; const b = new THREE.Mesh(ball, bubbleMat); b.scale.setScalar(.42); b.renderOrder = 4; g.add(sp, b); g.position.set(x, L.height(x, z) + .75, z); scene.add(g); shade(g, .3).position.y = -.72; bubbles.push({ id, g, p: g.position.clone(), ph: R() * 6, pop: 0 }); });

  // ---- horizon: neighbouring islands and clouds
  const far: THREE.Object3D[] = [];
  [[i - 1, -30, -46], [i + 1, 26, -50], [i + 2, 4, -72], [i - 2, -62, -70], [i + 3, 62, -74]].forEach(([n, x, z]) => { if (n < 0 || n >= ISLANDS.length) return; const t = tl.load(islandSrc(n)); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color('#ffffff').lerp(new THREE.Color(P.sky[1]), .12), transparent: true, depthWrite: false })); sp.center.set(.5, .07); const k = 9.2 * Math.sqrt(-z / 46); sp.scale.set(k * 1.05, k, 1); sp.renderOrder = 2; sp.position.set(x, .1, z); scene.add(sp); far.push(sp); });
  const cl = model('cloud'), cmat = new THREE.MeshLambertMaterial({ color: S.g === 'moon' ? '#8f8ad0' : '#ffffff', emissive: S.g === 'moon' ? '#3a3678' : '#b8cfe0', emissiveIntensity: .55 }), clouds = [[-24, 13, -60, 5], [8, 17, -80, 7], [34, 12, -66, 5], [-55, 16, -85, 7], [60, 18, -90, 8]].map(([x, y, z, s]) => { const m = new THREE.Mesh(cl.geo, cmat); m.position.set(x, y, z); m.scale.setScalar(s / cl.h * .5); scene.add(m); return m; });

  // ---- glowing footprints to the next stage
  const trailN = 26, trail = new THREE.InstancedMesh(new THREE.CircleGeometry(.13, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95, depthWrite: false }), trailN); trail.renderOrder = 2; trail.frustumCulled = false; trail.count = 0; for (let q = 0; q < trailN; q++) trail.setColorAt(q, new THREE.Color('#fff')); scene.add(trail);
  // ---- sparkles
  const PN = 90, pg = new THREE.BufferGeometry(), pp = new Float32Array(PN * 3).fill(-99), pc = new Float32Array(PN * 3), pv = Array.from({ length: PN }, () => V()), pl = new Float32Array(PN); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3)); let pi = 0;
  const pts3 = new THREE.Points(pg, new THREE.PointsMaterial({ size: .2, map: softDot(), vertexColors: true, transparent: true, depthWrite: false })); pts3.frustumCulled = false; pts3.renderOrder = 5; scene.add(pts3);
  const spark = (p: THREE.Vector3, n = 16, up = 2.4, cols = COLORS) => { for (let q = 0; q < n; q++) { const a = Math.random() * 6.28, e = Math.random(), c = new THREE.Color(cols[q % cols.length]); pp.set([p.x, p.y, p.z], pi * 3); pc.set([c.r, c.g, c.b], pi * 3); pv[pi].set(Math.cos(a) * (.6 + e), up * (.5 + Math.random() * .6), Math.sin(a) * (.6 + e)); pl[pi] = .7 + Math.random() * .5; pi = (pi + 1) % PN; } };

  // ---- the girl and the cat
  const yuna = new Yuna(yM), cat = new Tanha(tM); yuna.group.scale.setScalar(YS); cat.group.scale.setScalar(CSC); scene.add(yuna.group, cat.group);
  const ySh = shade(scene, .42), cSh = shade(scene, .32); yuna.group.traverse((o) => { o.castShadow = false; }); cat.group.traverse((o) => { o.castShadow = false; });

  // ---- finding the way
  const CS = .3, GX = 96, GZ = 72, OX = -14.4, OZ = -10.8, grid = new Uint8Array(GX * GZ);
  for (let b = 0; b < GZ; b++) for (let a = 0; a < GX; a++) { const x = OX + (a + .5) * CS, z = OZ + (b + .5) * CS; let ok = onDock(x, z) || (L.dist(x, z) > .75 && L.height(x, z) < .8); if (ok && !onDock(x, z)) for (const s of solid) if (Math.hypot(s.x - x, s.z - z) < s.r + .22) { ok = false; break; } grid[b * GX + a] = ok ? 1 : 0; }
  const cell = (x: number, z: number) => clamp(Math.floor((z - OZ) / CS), 0, GZ - 1) * GX + clamp(Math.floor((x - OX) / CS), 0, GX - 1), open = (x: number, z: number) => !!grid[cell(x, z)];
  const near = (x: number, z: number) => { if (open(x, z)) return V(x, 0, z); let best: THREE.Vector3 | null = null, bd = 1e9; for (let q = 0; q < GX * GZ; q++) if (grid[q]) { const X = OX + (q % GX + .5) * CS, Z = OZ + (((q / GX) | 0) + .5) * CS, d = (X - x) ** 2 + (Z - z) ** 2; if (d < bd) { bd = d; best = V(X, 0, Z); } } return best!; };
  const clear = (a: THREE.Vector3, b: THREE.Vector3) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .12); for (let q = 0; q <= n; q++) if (!open(lerp(a.x, b.x, q / n), lerp(a.z, b.z, q / n))) return false; return true; };
  const route = (from: THREE.Vector3, to: THREE.Vector3): THREE.Vector3[] => {
    const a = near(from.x, from.z), b = near(to.x, to.z), s = cell(a.x, a.z), e = cell(b.x, b.z); if (clear(a, b)) return [b];
    const g = new Float32Array(GX * GZ).fill(1e9), prev = new Int32Array(GX * GZ).fill(-1), q: number[][] = Array.from({ length: 400 }, () => []), ex = e % GX, ez = (e / GX) | 0, hh = (c: number) => Math.hypot(c % GX - ex, ((c / GX) | 0) - ez); g[s] = 0; let f = Math.floor(hh(s)); q[f].push(s);
    for (; f < 400; f++) { while (q[f].length) { const c = q[f].pop()!; if (c === e) { f = 999; break; } const cx = c % GX, cz = (c / GX) | 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= GX || z >= GZ) continue; const n = z * GX + x; if (!grid[n] || (dx && dz && (!grid[cz * GX + x] || !grid[z * GX + cx]))) continue; const v = g[c] + (dx && dz ? 1.414 : 1); if (v < g[n] - .001) { g[n] = v; prev[n] = c; q[Math.min(399, Math.max(f, Math.floor(v + hh(n))))].push(n); } } } }
    if (prev[e] < 0) return [a]; const cells: THREE.Vector3[] = [b]; for (let c = prev[e]; c >= 0 && c !== s; c = prev[c]) cells.push(V(OX + (c % GX + .5) * CS, 0, OZ + (((c / GX) | 0) + .5) * CS)); cells.reverse();
    const out: THREE.Vector3[] = []; let at = a, n = 0; while (n < cells.length) { let m = n; for (let t = cells.length - 1; t > n; t--) if (clear(at, cells[t])) { m = t; break; } out.push(cells[m]); at = cells[m]; n = m + 1; } return out;
  };

  // ---- state
  const pos = V(), cpos = V(), camAt = V(), camPos = V(), camTo = V(); let way: THREE.Vector3[] = [], onEnd: (() => void) | null = null, onStop: (() => void) | null = null, speed = 0, T = 0, next = 0, idle = 0, calm = 0, paused = false, dead = false, mode: 'walk' | 'boat' | 'scene' = 'walk', trailT = 0, intro = 0, mood: Mood = 'none', moodEnd = 0, face: number | null = 0, freed = opt.saved, wide = 0;
  const setMood = (m: Mood, sec = 0) => { mood = m; moodEnd = sec ? T + sec : 1e9; yuna.act(m); cat.act(m === 'cheer' || m === 'sit' ? m : 'none'); };
  const put = (x: number, z: number) => { pos.set(x, hAt(x, z), z); cpos.set(x - .8, 0, z + .25); if (!open(cpos.x, cpos.z)) cpos.set(x + .6, 0, z); };
  const walk = (x: number, z: number, end: (() => void) | null = null, stop: (() => void) | null = null) => { if (mode !== 'walk') { stop?.(); return; } const s = onStop; onStop = stop; s?.(); way = route(pos, V(x, 0, z)); onEnd = end; face = null; setMood('none'); idle = 0; };
  put(spots[0].x - 1.6, spots[0].z);
  const stageSpot = (q: number) => V(spots[q].x, 0, spots[q].z + .05);

  // ---- camera: always looks the same way, so left is always left
  let vw = 1, vh = 1, off = V(0, 3.9, 8.6);
  const size = () => { vw = host.clientWidth || innerWidth; vh = host.clientHeight || innerHeight; const a = vw / vh; r.setPixelRatio(ratio); r.setSize(vw, vh, false); cam.aspect = a; if (a < 1) { cam.fov = 52; off = V(0, 5.6, 11.2); } else { cam.fov = a > 1.9 ? 37 : 41; off = V(0, 3.9, 8.6); } cam.updateProjectionMatrix(); };
  let ratio = Math.min(devicePixelRatio || 1, low ? 1.25 : 2), slow = 0, frames = 0, sum = 0;
  const camera = (dt: number, snap = false) => {
    const px = mode === 'boat' ? boat.position.x + 1 : pos.x, pz = mode === 'boat' ? boat.position.z - .6 : pos.z;
    camTo.set(clamp(px, mode === 'boat' ? -99 : -9.5, 8.2), .95 + intro * .4, clamp(pz, -3.4, 4.2) - .9 - intro * 1.2);
    const f = snap ? 1 : 1 - Math.exp(-(mode === 'boat' ? 2.2 : 3.4) * dt); camAt.lerp(camTo, f); const w = 1 + intro * .85 + wide * .16; camPos.set(camAt.x, camAt.y + (off.y - .95) * w + intro * 1.4, camAt.z + off.z * w); cam.position.copy(camPos); cam.lookAt(camAt.x, camAt.y + .5, camAt.z);
  };

  const refresh = (n: number) => { next = n; discs.forEach((d, q) => { const st = q < n ? 2 : q === n ? 1 : 0; d.mat.color.set(['#c9cede', '#ffc52e', '#57c96a'][st]); d.star.visible = st === 2; d.num.visible = st !== 2; (d.num.material as THREE.MeshPhongMaterial).color.set(st === 1 ? '#ff5d3a' : '#ffffff'); d.ring.visible = st === 1; }); };
  const drawTrail = () => { if (next > 3 || mode !== 'walk' || way.length && onEnd) { trail.count = 0; return; } const rt = [pos.clone(), ...route(pos, stageSpot(next))], M = new THREE.Matrix4(); let n = 0, left = .75; for (let q = 0; q + 1 < rt.length && n < trailN; q++) { const a = rt[q], b = rt[q + 1], l = Math.hypot(b.x - a.x, b.z - a.z); while (left < l - (q === rt.length - 2 ? .9 : 0) && n < trailN) { const x = lerp(a.x, b.x, left / l), z = lerp(a.z, b.z, left / l); M.makeTranslation(x, hAt(x, z) + .05, z); trail.setMatrixAt(n++, M); left += .5; } left -= l; if (left < 0) left = 0; } trail.count = n; trail.instanceMatrix.needsUpdate = true; };

  const move = (dt: number) => {
    let sp = 0, hd = yuna.heading;
    if (way.length) {
      const t = way[0], dx = t.x - pos.x, dz = t.z - pos.z, d = Math.hypot(dx, dz); let rest = d; for (let q = 0; q + 1 < way.length; q++) rest += way[q].distanceTo(way[q + 1]);
      const want = rest > 7 ? 4.4 : rest > 2.2 ? 3.2 : clamp(rest * 1.6, .9, 2.4); speed = lerp(speed, want, 1 - Math.exp(-7 * dt)); hd = Math.atan2(dx, dz); const st = Math.min(d, speed * dt); if (d > 1e-4) { pos.x += dx / d * st; pos.z += dz / d * st; } sp = speed; if (d - st < .05) { way.shift(); if (!way.length) { speed = sp = 0; const e = onEnd; onEnd = onStop = null; e?.(); } }
    } else speed = 0;
    pos.y = lerp(pos.y, hAt(pos.x, pos.z), 1 - Math.exp(-18 * dt));
    if (!sp && face !== null) hd = face; if (sp) face = null;
    yuna.update(dt, sp / YS, hd); yuna.group.position.copy(pos);
    // the cat keeps her own company, a step behind
    const back = yuna.heading, tx = pos.x - Math.sin(back) * .8 + Math.cos(back) * -.75, tz = pos.z - Math.cos(back) * .8 + Math.sin(back) * .75, cd = Math.hypot(tx - cpos.x, tz - cpos.z); let cs = 0, ch = cat.heading;
    if (cd > (sp ? .15 : .55)) { cs = clamp(cd * 2.6, .7, 4.4); ch = Math.atan2(tx - cpos.x, tz - cpos.z); const st = Math.min(cd, cs * dt); const nx = cpos.x + Math.sin(ch) * st, nz = cpos.z + Math.cos(ch) * st; if (open(nx, nz) || cd > 2.4) { cpos.x = nx; cpos.z = nz; } else if (open(nx, cpos.z)) cpos.x = nx; else if (open(cpos.x, nz)) cpos.z = nz; else cs = 0; calm = 0; } else { calm += dt; if (!sp) ch = face ?? .3; }
    if (mood === 'none') cat.act(calm > 2.2 ? 'sit' : 'none');
    cpos.y = lerp(cpos.y, hAt(cpos.x, cpos.z), 1 - Math.exp(-18 * dt)); cat.update(dt, cs / CSC, ch); cat.group.position.copy(cpos);
    idle = sp ? 0 : idle + dt;
  };
  

  // ---- short scenes: hopping in and out of the boat
  const arcs: { a: Actor; from: THREE.Vector3; to: THREE.Vector3; t: number; d: number; h: number; ok(): void }[] = [];
  const hop = (a: Actor, from: THREE.Vector3, to: THREE.Vector3, h = .8, d = .55) => new Promise<void>((ok) => { arcs.push({ a, from: from.clone(), to: to.clone(), t: 0, d, h, ok }); });
  const sleep = (s: number) => new Promise<void>((ok) => { waits.push([T + s, ok]); }), waits: [number, () => void][] = [];
  const seat = (z: number) => V(0, .42, z); let aboard = false, sailV = 0;
  const boatWorld = (p: THREE.Vector3) => p.clone().applyAxisAngle(V(0, 1), boat.rotation.y).add(boat.position);
  const ride = () => { const y = boatWorld(seat(.42)), c = boatWorld(seat(-.62)); pos.copy(y); cpos.copy(c); yuna.group.position.copy(y); cat.group.position.copy(c); };
  const dockEnd = V(dockX0 + .5, 0, 1.75);

  async function arrive() {
    mode = 'boat'; aboard = true; boat.position.set(berth.x - 11, berth.y, berth.z + 2.2); boat.rotation.y = Math.PI * .5; setMood('sit'); cat.act('sit'); ride(); camera(1, true); const x0 = boat.position.x;
    await new Promise<void>((ok) => { sailIn = { t: 0, from: V(x0, 0, berth.z + 2.2), to: V(berth.x, 0, berth.z), d: 2.6, ok }; });
    aboard = false; setMood('none'); face = Math.PI / 2; const e = V(dockEnd.x, DH + .06, dockEnd.z), c = V(dockEnd.x - .3, DH + .06, 1.3); await hop(yuna, pos, e); if (dead) return; pos.copy(e); void hop(cat, cpos, c, .7).then(() => { cpos.copy(c); }); await sleep(.15); mode = 'walk'; await sleep(.45);
  }
  let sailIn: { t: number; from: THREE.Vector3; to: THREE.Vector3; d: number; ok(): void } | null = null;
  async function leave() {
    await new Promise<void>((ok) => walk(dockEnd.x, dockEnd.z, ok)); if (dead) return; mode = 'boat'; setMood('none'); face = Math.PI * 1.5; boat.rotation.y = BH;
    void hop(cat, cpos, boatWorld(seat(-.62)), .8).then(() => { cpos.copy(boatWorld(seat(-.62))); }); await sleep(.2); await hop(yuna, pos, boatWorld(seat(.42))); if (dead) return; aboard = true; setMood('wave'); cat.act('sit'); spark(boatWorld(V(0, .3, 1)), 14, 1.6, ['#ffffff', '#bdf4ff']); await sleep(.5); sailV = .01; await sleep(3.2);
  }
  // once free, the friend waits next to the last stage, where Yuna doesn't hide it
  const beside = (() => { const s = spots[3]; for (const [x, z] of [[1.35, .15], [1.2, -.3], [.95, -.8]]) if (L.dist(s.x + x, s.z + z) > .9) return V(s.x + x, L.height(s.x + x, s.z + z), s.z + z); return fg.base.clone(); })(); if (opt.saved) { fg.base.copy(beside); fg.o.position.copy(beside); }
  async function rescue() {
    mode = 'scene'; face = Math.atan2(fg.base.x - pos.x, fg.base.z - pos.z); await sleep(.35); cage.visible = false; freed = true; spark(fg.base.clone().add(V(0, .8, 0)), 46, 4); fg.hop = 1.6; setMood('cheer'); face = .1; const a = fg.base.clone(); for (let t = 0; t < 1; ) { await sleep(.03); t = Math.min(1, t + .045); fg.base.lerpVectors(a, beside, t); fg.o.position.copy(fg.base); } await sleep(1); mode = 'walk';
  }

  // ---- the loop
  const box = new THREE.Vector3(); let last = performance.now(), raf = 0;
  const update = (dt: number) => {
    T += dt; setWind(T); water.tick(T); bubbleMat.uniforms.t.value = T; if (T > moodEnd) setMood('none'); intro = Math.max(0, intro - dt / 2.4);
    for (let q = waits.length - 1; q >= 0; q--) if (T >= waits[q][0]) waits.splice(q, 1)[0][1]();
    if (sailIn) { const s = sailIn; s.t += dt / s.d; const e = 1 - (1 - Math.min(1, s.t)) ** 2; boat.position.x = lerp(s.from.x, s.to.x, e); boat.position.z = lerp(s.from.z, s.to.z, e * e * (3 - 2 * e)); if (s.t >= 1) { sailIn = null; s.ok(); } }
    if (sailV) { sailV = Math.min(4.2, sailV + dt * 2.2); boat.position.x -= sailV * dt; boat.position.z += sailV * dt * .10; }
    boat.position.y = berth.y + Math.sin(T * 1.5) * .05; boat.rotation.z = Math.sin(T * 1.2) * .045; boat.rotation.x = Math.sin(T * .9) * .025 - sailV * .012; if ((sailV > 1 || sailIn) && Math.random() < dt * 16) spark(boatWorld(V((Math.random() - .5) * .9, .22, sailIn ? 1.2 : 1.2)), 1, .9, ['#ffffff']);
    if (mode === 'walk') move(dt); else if (aboard) { ride(); const h = boat.rotation.y; yuna.update(dt, 0, sailV ? .4 : h); cat.update(dt, 0, h); yuna.group.position.copy(pos); cat.group.position.copy(cpos); if (sailV && Math.abs(yuna.heading) > 9) yuna.heading = 0; }
    else { yuna.update(dt, 0, face ?? yuna.heading); cat.update(dt, 0, face ?? cat.heading); if (mode === 'scene') { yuna.group.position.copy(pos); cat.group.position.copy(cpos); } }
    for (let q = arcs.length - 1; q >= 0; q--) { const a = arcs[q]; a.t += dt / a.d; const t = Math.min(1, a.t); a.a.group.position.lerpVectors(a.from, a.to, t); a.a.group.position.y += Math.sin(t * Math.PI) * a.h; (a.a === yuna ? pos : cpos).copy(a.a.group.position); if (t >= 1) { arcs.splice(q, 1); a.ok(); } }
    ySh.position.set(pos.x, (mode === 'boat' ? -9 : hAt(pos.x, pos.z)) + .04, pos.z); cSh.position.set(cpos.x, (mode === 'boat' ? -9 : hAt(cpos.x, cpos.z)) + .04, cpos.z); { const a = 1 - clamp(yuna.air, 0, .6); ySh.scale.set(.42 * a, 1, .34 * a); }
    // guides breathe, hop and look at Yuna
    guides.forEach((g, q) => { g.t += dt; const o = g.o, d = Math.hypot(pos.x - g.base.x, pos.z - g.base.z), want = clamp(Math.atan2(pos.x - g.base.x, pos.z - g.base.z), -1, 1) * (d < 5 ? 1 : 0); g.face = lerp(g.face, q ? want : 0, 1 - Math.exp(-4 * dt)); o.rotation.y = g.face; const near = q === next && d < 3.4 && q > 0 && (q < 3 || freed); if (near && g.hop <= 0) g.hop = .6; if (q === 3 && freed && g.hop <= 0) g.hop = 1.4 + Math.sin(g.t); g.hop -= dt; const c = o.children[0], ht = g.hop > 0 ? Math.abs(Math.sin(g.t * 6)) * .2 * Math.min(1, g.hop * 3) : 0, sq = Math.sin(g.t * 2.3) * .018 + (ht < .03 && g.hop > 0 ? -.06 : 0); c.position.y = ht + (q === 3 && !freed ? .2 + Math.sin(g.t * 1.7) * .06 : 0); if (q) { const b = c.userData.s ??= c.scale.x; c.scale.set(b * (1 - sq * .6), b * (1 + sq), b * (1 - sq * .6)); c.rotation.z = Math.sin(g.t * 1.3) * .03; } });
    discs.forEach((d, q) => { const s = spots[q], b = Math.sin(T * 2.2 + q); d.num.position.set(s.x - .72, s.y + .3 + (q === next ? .06 + b * .06 : 0), s.z - .55); d.num.rotation.y = q === next ? Math.sin(T * 1.6) * .35 : 0; d.star.position.set(s.x - .72, s.y + .32 + b * .04, s.z - .55); d.star.rotation.y = Math.sin(T + q) * .5; if (d.ring.visible) { const e = T * .8 % 1; d.ring.scale.setScalar(.8 + e * .7); (d.ring.material as THREE.MeshBasicMaterial).opacity = (1 - e) * .95; } });
    for (const b of bubbles) { if (b.pop) continue; b.ph += dt; b.g.position.y = b.p.y + Math.sin(b.ph * 1.6) * .09; if (mode === 'walk' && Math.hypot(pos.x - b.p.x, pos.z - b.p.z) < .62) burst(b); }
    for (const t of things) if (t.v || t.x) { t.v += (-t.x * 190 - t.v * 9) * dt; t.x += t.v * dt; if (Math.abs(t.x) < .002 && Math.abs(t.v) < .02) t.x = t.v = 0; t.o.scale.set(1 - t.x * .6, 1 + t.x, 1 - t.x * .6); }
    trailT -= dt; if (trailT <= 0) { trailT = .3; drawTrail(); } for (let q = 0; q < trail.count; q++) { const w = Math.max(0, Math.sin(T * 5 - q * .75)); trail.setColorAt(q, col.setRGB(1, .82 + w * .18, .16 + w * .8)); } if (trail.instanceColor) trail.instanceColor.needsUpdate = true;
    for (let q = 0; q < PN; q++) if (pl[q] > 0) { pl[q] -= dt; pv[q].y -= 6 * dt; pp[q * 3] += pv[q].x * dt; pp[q * 3 + 1] += pv[q].y * dt; pp[q * 3 + 2] += pv[q].z * dt; if (pl[q] <= 0) pp[q * 3 + 1] = -99; } pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
    clouds.forEach((c, q) => { c.position.x += dt * (.25 + q * .05); if (c.position.x > 95) c.position.x = -95; }); far.forEach((f, q) => { f.position.y = .1 + Math.sin(T * .5 + q) * .1; });
    // look at whatever is interesting nearby
    let bd = 3.2, b: THREE.Vector3 | null = null; for (const w of bubbles) if (!w.pop) { const d = w.p.distanceTo(pos); if (d < bd) { bd = d; b = w.p; } } yuna.look = idle > .6 && b ? b : null; cat.look = yuna.look;
    wide = lerp(wide, way.length ? 1 : 0, 1 - Math.exp(-2 * dt)); camera(dt);
  };
  const col = new THREE.Color();
  const burst = (b: Bubble) => { b.pop = 1; b.g.visible = false; spark(b.g.position, 18, 2.6); ev.bubble(b); };
  const frame = (now: number) => {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); const real = now - last; last = now; if (paused || document.hidden) return; update(dt); r.render(scene, cam);
    // slower tablets get fewer pixels instead of fewer frames
    if (++frames > 30 && real < 200) { sum += real; if (++slow >= 50) { const ms = sum / slow; if (ms > 25 && ratio > .8) { ratio = Math.max(.8, ratio * .82); size(); } slow = sum = 0; } }
  };

  // ---- touch: tap to go, hold to lead
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(V(0, 1), -.5); let down = 0, moved = false, lead = 0;
  const at = (e: PointerEvent) => { const b = r.domElement.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const floor = (x: number, y: number) => { ndc.set(x / vw * 2 - 1, -(y / vh) * 2 + 1); ray.setFromCamera(ndc, cam); return ray.ray.intersectPlane(plane, V()); };
  const onScreen = (p: THREE.Vector3) => { box.copy(p).project(cam); return { x: (box.x + 1) / 2 * vw, y: (1 - box.y) / 2 * vh, z: box.z }; };
  const pd = (e: PointerEvent) => { if (paused || mode !== 'walk') return; const p = at(e); down = performance.now(); moved = false; lead = 1; hold = p; try { r.domElement.setPointerCapture(e.pointerId); } catch { /* fine */ } }, pm = (e: PointerEvent) => { if (!lead) return; const p = at(e); if (Math.hypot(p.x - hold.x, p.y - hold.y) > 14) moved = true; if (moved || performance.now() - down > 260) { hold = p; moved = true; const f = floor(p.x, p.y); if (f && performance.now() - led > 120) { led = performance.now(); walk(f.x, f.z); } } };
  let hold = { x: 0, y: 0 }, led = 0;
  const pu = (e: PointerEvent) => { if (!lead) return; lead = 0; if (moved) return; const p = at(e), u = Math.min(vw, vh); let best = -1, bd = u * .15;
    spots.forEach((s, q) => { for (const y of [.1, .7]) { const o = onScreen(V(s.x, s.y + y, s.z - (y > .5 ? 1.1 : 0))), d = Math.hypot(o.x - p.x, o.y - p.y); if (o.z < 1 && d < bd) { bd = d; best = q; } } });
    for (const b of bubbles) if (!b.pop) { const o = onScreen(b.g.position), d = Math.hypot(o.x - p.x, o.y - p.y); if (o.z < 1 && d < u * .08 && d < bd) { walk(b.p.x, b.p.z, () => { if (!b.pop) burst(b); }); return; } }
    { const o = onScreen(V(pos.x, pos.y + .7, pos.z)); if (Math.hypot(o.x - p.x, o.y - p.y) < u * .075) { yuna.jump(); cat.jump(1.6); face = 0; ev.self(); return; } }
    if (best >= 0) { ev.stageTap(best); return; }
    ndc.set(p.x / vw * 2 - 1, -(p.y / vh) * 2 + 1); ray.setFromCamera(ndc, cam); let hit: Thing | null = null, hd = 1e9; for (const t of things) { const h = ray.intersectObject(t.o, true)[0]; if (h && h.distance < hd) { hd = h.distance; hit = t; } }
    if (hit) { touch(hit); return; } const f = floor(p.x, p.y); if (f) { walk(f.x, f.z); tapMark(f); } };
  const mark = new THREE.Mesh(new THREE.RingGeometry(.2, .3, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); mark.visible = false; mark.renderOrder = 2; scene.add(mark);
  const tapMark = (f: THREE.Vector3) => { const p = near(f.x, f.z); mark.position.set(p.x, hAt(p.x, p.z) + .06, p.z); mark.visible = true; const t0 = T; const go = () => { const e = (T - t0) / .5; if (e >= 1 || dead) { mark.visible = false; return; } mark.scale.setScalar(.6 + e); (mark.material as THREE.MeshBasicMaterial).opacity = 1 - e; requestAnimationFrame(go); }; go(); };
  function touch(t: Thing) { t.v = 3.2; spark(V(t.p.x, t.p.y + t.h * .8, t.p.z + .2), 8, 1.8); ev.thing(t); if (Math.hypot(pos.x - t.p.x, pos.z - t.p.z) > t.r + 1.5) { const a = Math.atan2(pos.x - t.p.x, pos.z - t.p.z + 1.5), d = Math.min(t.r, 1.8) + .8; walk(t.p.x + Math.sin(a) * d, t.p.z + Math.cos(a) * d, () => { face = Math.atan2(t.p.x - pos.x, t.p.z - pos.z); }); } }
  const el = r.domElement; el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); el.addEventListener('pointerup', pu); el.addEventListener('pointercancel', () => { lead = 0; });
  // Android may take the graphics away while the app is in the background
  const again = () => { r.shadowMap.needsUpdate = true; }; r.domElement.addEventListener('webglcontextrestored', again);
  addEventListener('resize', size); size(); refresh(0); cage.visible = !opt.saved; camera(1, true); r.shadowMap.needsUpdate = true; r.compile(scene, cam); r.render(scene, cam); raf = requestAnimationFrame(frame);

  return {
    refresh, things, bubbles, setMood, arrive, leave, rescue, spark, update, touch,
    walkTo: (x: number, z: number) => walk(x, z),
    /** Walks to a stage; true when she stands on it, false if the child chose another way. */
    goTo: (q: number) => new Promise<boolean>((ok) => { const s = stageSpot(q); if (Math.hypot(pos.x - s.x, pos.z - s.z) < .3) { face = 0; ok(true); return; } walk(s.x, s.z, () => { face = 0; ok(true); }, () => ok(false)); }),
    startAt: (q: number) => { put(spots[q].x - 1.7, spots[q].z + .1); face = 0; camera(1, true); }, intro: () => { intro = 1; camera(1, true); }, jump: () => { yuna.jump(); cat.jump(1.6); },
    screenOf: (p: THREE.Vector3, up = 0) => onScreen(V(p.x, p.y + up, p.z)), get pos() { return pos; }, get walking() { return way.length > 0; }, get ratio() { return ratio; }, spots, info: () => ({ ...r.info.render, ...r.info.memory }),
    draw: () => r.render(scene, cam), pause: (p: boolean) => { paused = p; last = performance.now(); },
    destroy: () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); el.removeEventListener('pointerup', pu); el.remove(); (land.geometry as THREE.BufferGeometry).dispose(); const lm = land.material as THREE.MeshLambertMaterial; lm.map?.dispose(); lm.dispose(); water.mesh.geometry.dispose(); sun.shadow.map?.dispose(); (scene.background as THREE.Texture).dispose(); scene.traverse((o) => { const m = o as THREE.Mesh, mt = m.material as THREE.MeshBasicMaterial | undefined; if (mt?.map && !kept.has(mt.map)) mt.map.dispose(); if (m.geometry && !kept.has(m.geometry) && !(o as THREE.Sprite).isSprite) m.geometry.dispose(); if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); if ((o as THREE.SkinnedMesh).isSkinnedMesh) (o as THREE.SkinnedMesh).skeleton.dispose(); }); r.domElement.removeEventListener('webglcontextrestored', again); },
  };
}
export type World = Awaited<ReturnType<typeof createWorld>>;
const BUSH: Partial<Record<string, string>> = { candy: '#ff9ccb', autumn: '#e0762c', savana: '#b9a03c' }, bm2: Record<string, THREE.Material> = {};
const bushMat = (c: string) => (bm2[c] ??= new THREE.MeshPhongMaterial({ color: c, shininess: 12, specular: '#1c1c1c' }));
