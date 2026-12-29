// Builds one island: terrain plan, scenery by biome, solid things, mission
// spots and a navigation grid. Heavy work is split in steps so the game
// never freezes while Yuna sails towards the next island.
import * as THREE from 'three';
import { Build, rng, type Col, type V3 } from './kit.ts';
import { Terrain, coast, type Plan, type Biome } from './terrain.ts';
import { P } from './props.ts';
import { LANDMARKS, type Solid } from './landmarks.ts';
import { HOME, PLACES } from '../data/world.ts';

export const COUNT = PLACES.length;
export const R_ISLE = 31;
/** Island positions: home at the centre, then a winding route of five per row. */
export function isleAt(i: number): { x: number; z: number } {
  if (i < 0) return { x: 0, z: 0 };
  const row = Math.floor(i / 5), k = i % 5, c = row % 2 ? 4 - k : k, r = rng(i + 41);
  return { x: (c - 2) * 108 + (r() - 0.5) * 16, z: -112 - row * 108 + (r() - 0.5) * 16 };
}
export type Spot = { m: number; x: number; z: number; y: number };

const TREES: Record<Biome, (b: Build, p: V3, r: () => number) => void> = {
  tropical: (b, p, r) => P.tree(b, p, r), jungle: (b, p, r) => P.tree(b, p, r, { s: 1.25, c: ['#23803a', '#6cc040'] }), flower: (b, p, r) => P.tree(b, p, r, r() < 0.45 ? { c: ['#e8709c', '#ffc0d8'] } : {}),
  savana: (b, p, r) => P.acacia(b, p, r), moon: (b, p, r) => P.crystal(b, p, r), snow: (b, p, r) => P.pine(b, p, r, true), lava: (b, p, r) => (r() < 0.5 ? P.tree(b, p, r, { c: ['#4f7a34', '#8fb050'], s: 0.9 }) : P.rock(b, p, r, 1.4, '#5b4a4d')),
  candy: (b, p, r) => (r() < 0.6 ? P.lolly(b, p, r) : P.cane(b, p, r)), town: (b, p, r) => P.tree(b, p, r, { s: 0.95 }), autumn: (b, p, r) => P.tree(b, p, r, { c: r() < 0.5 ? ['#d8622c', '#ffb347'] : ['#c98a1e', '#ffe066'] }),
};
const BUSH: Partial<Record<Biome, Col[]>> = { flower: ['#ff6fa5', '#ffd23f', '#b07bff', '#ffffff'], tropical: ['#ff6fa5', '#ffd23f'], jungle: ['#ff5757'], candy: ['#ff6fa5', '#7fd3f2'], town: ['#ffffff', '#ff6fa5'] };

export class Isle {
  group = new THREE.Group();
  far: THREE.Object3D | null = null;
  near: THREE.Group | null = null;
  T: Terrain;
  solids: Solid[] = [];
  spots: Spot[] = [];
  bouncy: { x: number; z: number; y: number }[] = [];
  coins: V3[] = [];
  pier: { x: number; z0: number; z1: number };
  center: THREE.Vector3;
  side: number;
  state: 'far' | 'building' | 'near' = 'far';
  private grid: Uint8Array | null = null;
  private job: Generator<void> | null = null;
  constructor(public id: number, public low = false) {
    const at = isleAt(id), r = rng(id + 11), place = id < 0 ? HOME : PLACES[id];
    this.center = new THREE.Vector3(at.x, 0, at.z);
    this.group.position.copy(this.center);
    const s = (this.side = r() < 0.5 ? -1 : 1), R = id < 0 ? 29 : R_ISLE, j = (k: number) => (r() - 0.5) * k;
    const S: [number, number][] = [[s * 9.5 + j(1.5), 12 + j(1.5)], [-s * 12 + j(1.5), 9.5 + j(1.5)], [-s * 18.5 + j(1.5), -5 + j(2)], [0, 5.6], [s * 14.5, -15]];
    const hill = 3.6 + r() * 1.6;
    const plan: Plan = {
      id, R, seed: id + 3, biome: place.biome,
      hills: id < 0 ? [{ x: -s * 15, z: -14, r: 10, h: 2.2 }] : [{ x: S[4][0], z: S[4][1], r: 11.5, h: hill, cliff: true }, { x: -s * 9, z: -20, r: 9, h: 2 + r() * 1.5 }],
      flats: [{ x: 0, z: -5, r: 8.6, h: 1.55 }, ...(id < 0 ? [{ x: S[0][0], z: S[0][1], r: 2.4 }] : S.map(([x, z], i) => ({ x, z, r: i === 4 ? 3.8 : i === 3 ? 2.2 : 2.7, ...(i === 4 ? { h: 1.7 + hill } : i === 3 ? { h: 1.55 } : {}) })))],
      ponds: place.pond ? [{ x: s * 20, z: 4.5, r: 4.2 }] : [],
      paths: id < 0 ? [[[0, 28], [0, 18], [0, 4]], [[0, 14], [S[0][0] * 0.5, 14], S[0]]] : [
        [[0, 30], [0, 21], [0, 13], [0, 5.6]], [[0, 16], [S[0][0] * 0.55, 15], S[0]], [[0, 15], [S[1][0] * 0.5, 14], S[1]], [S[1], [-s * 18, 4], S[2]],
        [S[3], [s * 10.6, 3.2], [s * 13.8, -4.5], S[4]],
      ],
    };
    this.T = new Terrain(plan);
    const edge = coast(R, this.T.ph, Math.PI / 2);
    this.pier = { x: 0, z0: edge - 3.4, z1: edge + 7 };
    if (id >= 0) this.spots = S.map(([x, z], m) => ({ m, x, z, y: this.T.height(x, z) }));
    else this.spots = [{ m: 0, x: S[0][0], z: S[0][1], y: this.T.height(S[0][0], S[0][1]) }];
  }

  /** Ground under a local point (pier planks included). */
  height(x: number, z: number) {
    const h = this.T.height(x, z), p = this.pier;
    if (Math.abs(x - p.x) < 1.25 && z > p.z0 && z < p.z1) return Math.max(h, 0.8);
    return h;
  }
  /** Pushes a point out of trees, houses... Returns the corrected point. */
  collide(x: number, z: number, r = 0.42): [number, number] {
    for (let it = 0; it < 2; it++) for (const [sx, sz, sr] of this.solids) {
      const dx = x - sx, dz = z - sz, d = Math.hypot(dx, dz), m = sr + r;
      if (d < m && d > 1e-4) { x = sx + (dx / d) * m; z = sz + (dz / d) * m; }
    }
    return [x, z];
  }

  // ── Far version: just enough to look inviting on the horizon
  makeFar() {
    if (this.far) return;
    const g = new THREE.Group(), r = rng(this.id + 900), b = new Build();
    g.add(this.T.mesh(3));
    for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 60, z = (r() - 0.5) * 60; if (this.T.pathDist(x, z) < 1.5 || Math.hypot(x, z + 5) < 9) continue; const y = this.T.height(x, z); if (y < 1.2 || this.T.slope(x, z) > 0.8) continue; b.blob(1.7, '#2f9440', { c2: '#86d445', p: [x, y + 2, z], detail: 1, seed: i }); }
    const lm = new Build();
    LANDMARKS[(this.id < 0 ? HOME : PLACES[this.id]).land](lm.at([0, 0, 0], 0, 1, () => {}), rng(this.id + 5));
    // keep only the big pieces of the landmark
    const big = new Build(); const box = new THREE.Vector3();
    for (const p of lm.pieces) { box.setFromMatrixScale(p.m); const bb = p.g.boundingBox!; const size = Math.max((bb.max.x - bb.min.x) * box.x, (bb.max.y - bb.min.y) * box.y); if (size > 1.5) big.pieces.push({ ...p, m: new THREE.Matrix4().makeTranslation(0, 1.55, -5).multiply(p.m) }); }
    b.pieces.push(...big.pieces);
    const m = b.mesh(false); g.add(m);
    this.far = g; this.group.add(g);
  }

  /** Call every frame while state === 'building'; does a slice of work. */
  work(ms = 6) {
    if (this.state !== 'building') return;
    this.job ??= this.build();
    const t = performance.now();
    while (performance.now() - t < ms) if (this.job.next().done) { this.job = null; this.state = 'near'; if (this.far) this.far.visible = false; this.near!.visible = true; return; }
  }
  load() { if (this.state === 'far') { this.state = 'building'; if (this.near) { this.near.visible = true; if (this.far) this.far.visible = false; this.state = 'near'; } } }
  loadNow() { this.load(); while (this.state === 'building') this.work(1000); }
  unload() {
    if (this.state !== 'near') return;
    this.near!.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); });
    this.group.remove(this.near!); this.near = null; this.state = 'far'; this.makeFar(); this.far!.visible = true;
  }

  private *build(): Generator<void> {
    const { T, id } = this, place = id < 0 ? HOME : PLACES[id], r = rng(id + 77), s = this.side;
    const g = (this.near = new THREE.Group()); g.visible = false; this.group.add(g);
    this.solids = []; this.bouncy = []; this.coins = []; this.grid = null;
    g.add(T.mesh(1)); yield;
    // Landmark
    const lb = new Build();
    lb.at([0, 1.55, -5], 0, 1, (b) => { for (const [x, z, q] of LANDMARKS[place.land](b, rng(id + 5))) this.solids.push([x, z - 5, q]); });
    P.pier(lb, [0, 0, this.pier.z0], 0, this.pier.z1 - this.pier.z0);
    yield; g.add(lb.mesh()); yield;

    // Scenery in four quadrants (each its own mesh, so the camera can cull).
    const Q = [new Build(), new Build(), new Build(), new Build()];
    const q = (x: number, z: number) => Q[(x < 0 ? 0 : 1) + (z < 0 ? 0 : 2)];
    const used: [number, number, number][] = [];
    const free = (x: number, z: number, rad: number, path = 1) => {
      if (T.pathDist(x, z) < path + rad * 0.6) return false;
      if (Math.hypot(x, z + 5) < 9.4 + rad) return false;
      for (const sp of this.spots) if (Math.hypot(x - sp.x, z - sp.z) < (sp.m === 4 ? 4.3 : 3.6) + rad) return false;
      for (const [a, b, c] of used) if (Math.hypot(x - a, z - b) < c + rad) return false;
      return true;
    };
    const put = (n: number, rad: number, ok: (y: number, x: number, z: number) => boolean, f: (b: Build, p: V3) => void, solid = 0, path = 1) => {
      let k = 0;
      for (let t = 0; t < n * 14 && k < n; t++) {
        const a = r() * 6.283, d = Math.sqrt(r()) * 33, x = Math.cos(a) * d, z = Math.sin(a) * d, y = T.height(x, z);
        if (!ok(y, x, z) || !free(x, z, rad, path)) continue;
        used.push([x, z, rad]); f(q(x, z), [x, y, z]); if (solid) this.solids.push([x, z, solid]); k++;
      }
    };
    const land = (y: number, x: number, z: number) => y > 1.05 && T.slope(x, z) < 0.55, beach = (y: number) => y > 0.18 && y < 0.95, lite = this.low ? 0.55 : 1;
    const big = place.extra === 'houses' ? 3 : 0;
    if (big) put(big, 3.2, (y, x, z) => land(y, x, z) && T.slope(x, z) < 0.25, (b, p) => P.house(b, [p[0], p[1] - 0.05, p[2]], Math.atan2(-p[0], -p[2] + 6), r, { s: 1.05 }), 2.2, 2);
    yield;
    const trees: Record<string, number> = { tropical: 17, jungle: 30, flower: 15, savana: 11, moon: 13, snow: 22, lava: 11, candy: 17, town: 13, autumn: 22 };
    put(trees[place.biome], 1.5, land, (b, p) => { TREES[place.biome](b, p, r); }, 0.5, 1.3); yield;
    if (!['snow', 'moon', 'candy'].includes(place.biome)) put(place.biome === 'lava' ? 7 : 12, 1.2, beach, (b, p) => P.palm(b, p, r), 0.32, 1.5);
    yield;
    // Two bouncy mushrooms with coins high above them.
    put(2, 1.4, land, (b, p) => { P.mushroom(b, p, 1.55, r() < 0.5 ? '#ff5c7a' : '#ffa62e'); this.bouncy.push({ x: p[0], y: p[1] + 1.3, z: p[2] }); for (let i = 0; i < 3; i++) this.coins.push([p[0], p[1] + 3.6 + i * 0.9, p[2]]); }, 0, 1.6);
    if (place.extra === 'pines') put(9, 1.2, land, (b, p) => P.pine(b, p, r, place.biome === 'snow'), 0.35, 1.2);
    if (place.extra === 'mushrooms') put(9, 0.6, land, (b, p) => P.mushroom(b, p, 0.4 + r() * 0.5, ['#ff5757', '#ffb31a', '#b07bff'][Math.floor(r() * 3)]), 0.2);
    if (place.extra === 'rocks') put(10, 0.9, land, (b, p) => P.rock(b, p, r, 0.7 + r() * 0.7, undefined, r() < 0.5), 0.7);
    if (place.extra === 'lamps') put(6, 0.5, (y, x, z) => land(y, x, z) && T.pathDist(x, z) < 2.4, (b, p) => P.lamp(b, p), 0.15, 0.7);
    if (place.biome === 'town') put(3, 1.1, land, (b, p) => P.bench(b, p, Math.atan2(-p[0], -p[2])), 0.6);
    yield;
    const bc = BUSH[place.biome];
    if (!['moon', 'snow'].includes(place.biome)) put(Math.round(20 * lite), 0.95, land, (b, p) => P.bush(b, p, r, bc && r() < 0.6 ? bc[Math.floor(r() * bc.length)] : undefined), 0);
    put(8, 0.8, (y) => y > -0.5 && y < 0.5, (b, p) => P.rock(b, p, r, 0.45 + r() * 0.6, undefined, r() < 0.3), 0.6, 1.8);
    yield;
    const fl = place.extra === 'flowers' ? 90 : place.biome === 'flower' ? 60 : ['moon', 'snow', 'savana', 'lava'].includes(place.biome) ? 0 : 36;
    for (let k = 0; k < (fl * lite) / 6; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * 25, cx = Math.cos(a) * d, cz = Math.sin(a) * d, c = ['#ff6fa5', '#ffd23f', '#ffffff', '#ff8a3c', '#b07bff', '#ff5757'][Math.floor(r() * 6)]; for (let i = 0; i < 6; i++) { const x = cx + (r() - 0.5) * 2.6, z = cz + (r() - 0.5) * 2.6, y = T.height(x, z); if (y > 1.05 && T.pathDist(x, z) > 0.5 && Math.hypot(x, z + 5) > 8.5 && T.slope(x, z) < 0.6) P.flower(q(x, z), [x, y, z], r, c); } }
    yield;
    const gc: Partial<Record<Biome, [string, string]>> = { savana: ['#b8962e', '#f0d870'], autumn: ['#b8782a', '#f0c060'], moon: ['#8f94b8', '#dfe3ff'], snow: ['#a9c4d8', '#ffffff'], candy: ['#e87fb4', '#ffe0ef'], lava: ['#4f7a34', '#8fb050'] };
    for (let i = 0; i < 150 * lite; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 27, x = Math.cos(a) * d, z = Math.sin(a) * d, y = T.height(x, z); if (y > 1.05 && T.pathDist(x, z) > 0.45 && Math.hypot(x, z + 5) > 8.5 && T.slope(x, z) < 0.6) P.grass(q(x, z), [x, y - 0.03, z], r, gc[place.biome]?.[0], gc[place.biome]?.[1]); }
    // Reeds by the pond, sea stacks around, shells on the beach
    if (place.pond) for (let i = 0; i < 9; i++) { const a = r() * 6.28; const x = s * 20 + Math.cos(a) * 4.5, z = 4.5 + Math.sin(a) * 4.5; if (T.pathDist(x, z) > 1) q(x, z).at([x, T.height(x, z) - 0.1, z], a, 1, (b) => { for (let k = 0; k < 4; k++) b.cone(0.05, 1.2, '#3f9c33', { c2: '#9adc4c', p: [k * 0.13 - 0.2, 0.55, (k % 2) * 0.12], seg: 4, sway: 0.2 }); b.cap(0.06, 0.22, '#8a5230', { p: [0.1, 1.25, 0], sway: 0.2 }); }); }
    if (place.pond) for (let i = 0; i < 5; i++) { const a = r() * 6.28, d = r() * 2.6, x = s * 20 + Math.cos(a) * d, z = 4.5 + Math.sin(a) * d; q(x, z).cyl(0.42, 0.42, 0.05, '#4fae3a', { p: [x, 0.06, z], seg: 14 }); if (i % 2) for (let k = 0; k < 6; k++) q(x, z).ball(0.13, '#ffb7d2', { p: [x + Math.cos(k) * 0.12, 0.17, z + Math.sin(k) * 0.12], s: [0.8, 1.2, 0.8], lo: 2 }); }
    yield;
    for (let i = 0; i < 5; i++) { const a = 0.5 + ((i + r() * 0.6) / 5) * 5.3 + Math.PI / 2, d = coast(T.plan.R, T.ph, a) + 4 + r() * 5; P.stack(q(Math.cos(a), Math.sin(a)), [Math.cos(a) * d, -0.6, Math.sin(a) * d], r); this.solids.push([Math.cos(a) * d, Math.sin(a) * d, 1.7]); }
    yield;
    for (const b of Q) { if (b.pieces.length) g.add(b.mesh()); yield; }
    // Coins along the paths and a crown of them on top of the hill.
    for (const p of T.plan.paths) { const c = new THREE.CatmullRomCurve3(p.map((v) => new THREE.Vector3(v[0], 0, v[1]))); const n = Math.floor(c.getLength() / 5); for (let i = 1; i < n; i++) { const v = c.getPointAt(i / n); this.coins.push([v.x, this.height(v.x, v.z) + 0.75, v.z]); } }
    if (id >= 0) { const h = this.spots[4]; for (let i = 0; i < 6; i++) { const a = i * 1.047; this.coins.push([h.x + Math.cos(a) * 3.2, h.y + 0.75, h.z + Math.sin(a) * 3.2]); } }
    this.makeGrid();
  }

  // ── Navigation (1 m cells, A*)
  private n = 76;
  private cell(x: number, z: number) { const i = Math.floor(x + this.n / 2), j = Math.floor(z + this.n / 2); return i < 0 || j < 0 || i >= this.n || j >= this.n ? -1 : j * this.n + i; }
  private makeGrid() {
    const n = this.n, g = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i + 0.5 - n / 2, z = j + 0.5 - n / 2, h = this.height(x, z);
      const onPier = Math.abs(x) < 1.2 && z > this.pier.z0 && z < this.pier.z1;
      if (!onPier && (h < 0.02 || this.T.slope(x, z) > 1)) continue;
      if (this.solids.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.45)) continue;
      g[j * n + i] = 1;
    }
    this.grid = g;
  }
  /** Walking route in local coordinates, or null when already in the open. */
  route(ax: number, az: number, bx: number, bz: number): { x: number; z: number }[] | null {
    const g = this.grid, n = this.n;
    if (!g) return null;
    const near = (c: number, x: number, z: number) => { if (c >= 0 && g[c]) return c; let b = -1, bd = 1e9; for (let k = 0; k < n * n; k++) if (g[k]) { const d = Math.hypot((k % n) + 0.5 - n / 2 - x, Math.floor(k / n) + 0.5 - n / 2 - z); if (d < bd) { bd = d; b = k; } } return b; };
    const s = near(this.cell(ax, az), ax, az), e = near(this.cell(bx, bz), bx, bz);
    if (s < 0 || e < 0) return null;
    const G = new Float32Array(n * n).fill(1e9), prev = new Int32Array(n * n).fill(-1), done = new Uint8Array(n * n);
    const ex = e % n, ey = Math.floor(e / n), H = (k: number) => Math.hypot((k % n) - ex, Math.floor(k / n) - ey);
    const heap: [number, number][] = [[H(s), s]]; G[s] = 0;
    const push = (v: [number, number]) => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const popMin = () => { const t = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    while (heap.length) {
      const [, k] = popMin(); if (done[k]) continue; done[k] = 1; if (k === e) break;
      const x = k % n, y = Math.floor(k / n);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const q = (y + dy) * n + x + dx; if (x + dx < 0 || y + dy < 0 || x + dx >= n || y + dy >= n || !g[q] || done[q]) continue;
        if (dx && dy && (!g[y * n + x + dx] || !g[(y + dy) * n + x])) continue;
        const wx = x + dx + 0.5 - n / 2, wz = y + dy + 0.5 - n / 2, c = G[k] + Math.hypot(dx, dy) * (this.T.pathDist(wx, wz) < 0.3 ? 1 : 1.35);
        if (c < G[q]) { G[q] = c; prev[q] = k; push([c + H(q), q]); }
      }
    }
    if (!done[e]) return null;
    const cells: number[] = []; for (let k = e; k !== s && k >= 0; k = prev[k]) cells.push(k); cells.reverse();
    const pt = (k: number) => ({ x: (k % n) + 0.5 - n / 2, z: Math.floor(k / n) + 0.5 - n / 2 });
    const clear = (a: { x: number; z: number }, b: { x: number; z: number }) => { const L = Math.hypot(b.x - a.x, b.z - a.z), m = Math.ceil(L * 2.5); for (let i = 1; i < m; i++) { const c = this.cell(a.x + ((b.x - a.x) * i) / m, a.z + ((b.z - a.z) * i) / m); if (c < 0 || !g[c]) return false; } return true; };
    const out: { x: number; z: number }[] = []; let cur = { x: ax, z: az }, i = 0;
    while (i < cells.length) { let far = i; for (let k = Math.min(cells.length - 1, i + 26); k > i; k--) if (clear(cur, pt(cells[k]))) { far = k; break; } cur = pt(cells[far]); out.push(cur); i = far + 1; }
    const last = this.cell(bx, bz); if (last >= 0 && g[last]) out.push({ x: bx, z: bz });
    return out;
  }
}
