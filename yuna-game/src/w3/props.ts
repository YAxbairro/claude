// The prop box: trees, flowers, houses, piers, fences... all in the same
// rounded toy style as the reference illustrations.
import * as THREE from 'three';
import { Build, type Col, type V3 } from './kit.ts';

type R = () => number;
const pickC = (r: R, a: Col[]) => a[Math.floor(r() * a.length)];

let leafG: THREE.BufferGeometry | null = null;
/** One drooping palm leaf along +X, folded in the middle. */
function palmLeaf() {
  if (leafG) return leafG;
  const n = 9, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = t * 2.5, y = 0.5 * Math.sin(t * 2.2) - t * t * 1.25;
    const w = 0.4 * Math.sin(Math.min(1, t * 1.15 + 0.1) * Math.PI) ** 0.7 * (i % 2 ? 1 : 0.72) + 0.02;
    pos.push(x, y - w * 0.45, -w, x, y, 0, x, y - w * 0.45, w);
  }
  for (let i = 0; i < n; i++) { const a = i * 3, b = a + 3; idx.push(a, a + 1, b, b, a + 1, b + 1, a + 1, a + 2, b + 1, b + 1, a + 2, b + 2); }
  const front = idx.slice(), back: number[] = [];
  const nV = pos.length / 3;
  for (let i = 0; i < front.length; i += 3) back.push(front[i] + nV, front[i + 2] + nV, front[i + 1] + nV);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...pos, ...pos], 3));
  g.setIndex([...front, ...back]);
  g.computeVertexNormals();
  // Lift normals a bit so the underside doesn't go black.
  const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setY(i, Math.abs(N.getY(i)) * 0.8 + 0.35);
  return (leafG = g);
}

export const P = {
  palm(b: Build, p: V3, r: R, h = 4.2 + r() * 1.6) {
    const lean = 0.7 + r() * 0.8, a = r() * 6.28;
    b.at(p, a, 1, (b) => {
      const tip: V3 = [lean, h, 0];
      b.tube([[0, -0.3, 0], [lean * 0.15, h * 0.35, 0], [lean * 0.5, h * 0.7, 0], tip], 0.24, 0.15, '#a8743f', { c2: '#c99a5e', seg: 7, rad: 8 });
      for (let i = 1; i < 6; i++) { const t = i / 6; b.torus(0.25 - t * 0.07, 0.035, '#8c5f33', { p: [lean * t * t * 0.95 + 0.02, h * t - 0.05, 0], r: [Math.PI / 2, 0, 0] }); }
      const g = palmLeaf();
      const n = 8;
      for (let i = 0; i < n; i++) b.geo(g, '#2f9e3a', { c2: '#7fd63f', p: [tip[0], tip[1], 0], r: [0, (i / n) * 6.283 + r() * 0.3, (i % 2 ? 0.28 : -0.05) + r() * 0.15], s: 0.95 + r() * 0.2, sway: 0.55 });
      b.ball(0.22, '#8a5a2c', { p: [tip[0] + 0.2, tip[1] - 0.18, 0.16] }).ball(0.2, '#9c6a36', { p: [tip[0] - 0.16, tip[1] - 0.2, 0.14] }).ball(0.2, '#8a5a2c', { p: [tip[0], tip[1] - 0.2, -0.2] });
    });
  },
  tree(b: Build, p: V3, r: R, o: { c?: [Col, Col]; h?: number; fruit?: Col; s?: number } = {}) {
    const [c1, c2] = o.c ?? (r() < 0.5 ? ['#2f9440', '#86d445'] : ['#3da33a', '#9adc4c']);
    const s = (o.s ?? 1) * (0.9 + r() * 0.3), h = o.h ?? 1.7;
    b.at(p, r() * 6.28, s, (b) => {
      b.cyl(0.2, 0.34, h + 0.6, '#8a5b34', { c2: '#a97544', p: [0, h / 2, 0], seg: 10 });
      b.tube([[0, h * 0.7, 0], [0.5, h * 1.1, 0.1]], 0.11, 0.07, '#97663a').tube([[0, h * 0.75, 0], [-0.45, h * 1.15, -0.1]], 0.1, 0.06, '#97663a');
      const blobs: [number, number, number, number][] = [[0, h + 1.15, 0, 1.25], [0.85, h + 0.7, 0.25, 0.85], [-0.8, h + 0.75, -0.2, 0.88], [0.15, h + 0.65, -0.85, 0.8], [-0.1, h + 0.62, 0.85, 0.78], [0.35, h + 1.8, 0.1, 0.8]];
      blobs.forEach(([x, y, z, q], i) => b.blob(q, c1, { c2, p: [x, y, z], s: [1, 0.9, 1], seed: i + Math.floor(r() * 3), rough: 0.12, sway: 0.16, detail: i ? 1 : 2 }));
      if (o.fruit) for (let i = 0; i < 12; i++) { const a = r() * 6.28, e = r() * 1.5 - 0.35; b.ball(0.17, o.fruit, { p: [Math.cos(a) * Math.cos(e) * 1.35, h + 1.05 + Math.sin(e) * 1.2, Math.sin(a) * Math.cos(e) * 1.35], lo: true, sway: 0.16 }); }
    });
  },
  pine(b: Build, p: V3, r: R, snow = false) {
    const s = 0.9 + r() * 0.5;
    b.at(p, r() * 6, s, (b) => {
      b.cyl(0.16, 0.24, 1.2, '#8a5b34', { p: [0, 0.4, 0], seg: 8 });
      [[1.25, 1.5, 1.5], [1, 1.35, 2.35], [0.72, 1.2, 3.15]].forEach(([q, h, y]) => { b.cone(q, h, '#23794a', { c2: snow ? '#ffffff' : '#4fb866', p: [0, y, 0], seg: 12, sway: 0.08 }); });
    });
  },
  acacia(b: Build, p: V3, r: R) {
    b.at(p, r() * 6, 1 + r() * 0.3, (b) => {
      b.tube([[0, -0.2, 0], [0.2, 1.4, 0], [-0.1, 2.8, 0]], 0.24, 0.15, '#8a6238', { c2: '#a9814f' }).tube([[0.15, 1.6, 0], [1.1, 2.9, 0.3]], 0.14, 0.08, '#97703f').tube([[0.1, 1.9, 0], [-1.1, 3, -0.2]], 0.13, 0.08, '#97703f');
      b.blob(1.5, '#6a9a2c', { c2: '#a9cf4a', p: [0, 3.2, 0], s: [1.2, 0.34, 1.1], sway: 0.1 }).blob(1, '#6a9a2c', { c2: '#b7d957', p: [1.3, 3.05, 0.3], s: [1.1, 0.35, 1], seed: 2, sway: 0.1 }).blob(1, '#6a9a2c', { c2: '#b7d957', p: [-1.3, 3.15, -0.2], s: [1.1, 0.35, 1], seed: 3, sway: 0.1 });
    });
  },
  lolly(b: Build, p: V3, r: R) {
    const c = pickC(r, ['#ff6fa5', '#7fd3f2', '#b07bff', '#ffd23f', '#7be0a8']), h = 2 + r() * 1.2;
    b.at(p, r() * 6, 1, (b) => { b.cyl(0.1, 0.12, h, '#fff', { p: [0, h / 2, 0], seg: 8 }).cyl(0.95, 0.95, 0.3, c, { p: [0, h + 0.7, 0], r: [Math.PI / 2, 0, 0], seg: 22 }); for (const q of [0.3, 0.6, 0.86]) b.torus(q, 0.06, '#ffffff', { p: [0, h + 0.7, 0.14] }).torus(q, 0.06, '#ffffff', { p: [0, h + 0.7, -0.14] }); });
  },
  cane(b: Build, p: V3, r: R) {
    b.at(p, r() * 6, 1 + r() * 0.4, (b) => { for (let i = 0; i < 6; i++) b.cyl(0.15, 0.15, 0.34, i % 2 ? '#ff4d6a' : '#fff', { p: [0, 0.17 + i * 0.33, 0], seg: 10 }); for (let i = 0; i < 6; i++) { const a = (i / 5) * Math.PI; b.ball(0.16, i % 2 ? '#ff4d6a' : '#fff', { p: [0.4 - Math.cos(a) * 0.4, 2.05 + Math.sin(a) * 0.4, 0], lo: true }); } });
  },
  crystal(b: Build, p: V3, r: R) {
    const c = pickC(r, ['#7fe0ff', '#c79bff', '#ff9bd6', '#9bffd6']);
    b.at(p, r() * 6, 0.8 + r() * 0.8, (b) => { for (const [x, z, h, a] of [[0, 0, 1.5, 0], [0.32, 0.1, 0.95, -0.35], [-0.3, 0.14, 1.05, 0.32], [0.05, -0.3, 0.8, 0]]) b.tilt([x, 0, z], [0, 0, a], 1, (b) => b.cyl(0.18, 0.2, h, c, { p: [0, h / 2, 0], seg: 6, c2: '#ffffff' }).cone(0.18, 0.32, '#ffffff', { p: [0, h + 0.15, 0], seg: 6 })); });
  },
  bush(b: Build, p: V3, r: R, flowers?: Col) {
    const s = 0.55 + r() * 0.4;
    b.at(p, r() * 6, s, (b) => {
      const c: Col = pickC(r, ['#2f9440', '#3b9f38', '#44a83f']), c2: Col = pickC(r, ['#86d445', '#9adc4c', '#78cc50']);
      b.blob(0.85, c, { c2, p: [0, 0.45, 0], s: [1, 0.8, 1], sway: 0.05, detail: 2 }).blob(0.6, c, { c2, p: [0.7, 0.32, 0.2], seed: 1, s: [1, 0.8, 1], sway: 0.05, detail: 1 }).blob(0.62, c, { c2, p: [-0.62, 0.34, -0.15], seed: 2, s: [1, 0.8, 1], sway: 0.05, detail: 1 });
      if (flowers) for (let i = 0; i < 7; i++) { const a = r() * 6.28; b.ball(0.13, flowers, { p: [Math.cos(a) * 0.72, 0.55 + r() * 0.45, Math.sin(a) * 0.72], lo: 2, sway: 0.05 }); }
    });
  },
  flower(b: Build, p: V3, r: R, c: Col = pickC(r, ['#ff6fa5', '#ffd23f', '#ffffff', '#ff8a3c', '#b07bff', '#ff5757'])) {
    const h = 0.3 + r() * 0.22;
    b.at(p, r() * 6, 1, (b) => {
      b.cyl(0.025, 0.03, h, '#3f9c33', { p: [0, h / 2, 0], seg: 5, sway: 0.1 });
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; b.ball(0.1, c, { p: [Math.cos(a) * 0.11, h, Math.sin(a) * 0.11], s: [1, 0.45, 1], lo: 2, sway: 0.14 }); }
      b.ball(0.065, c === '#ffd23f' ? '#ff8a3c' : '#ffd23f', { p: [0, h + 0.03, 0], lo: 2, sway: 0.14 });
    });
  },
  grass(b: Build, p: V3, r: R, c: Col = '#5fb52f', c2: Col = '#a5e05a') {
    b.at(p, r() * 6, 0.8 + r() * 0.5, (b) => { for (let i = 0; i < 4; i++) b.cone(0.05, 0.42, c, { c2, p: [(i - 1.5) * 0.09, 0.18, (i % 2) * 0.09], r: [(i % 2 ? 0.3 : -0.25), 0, (i - 1.5) * -0.25], seg: 4, sway: 0.18 }); });
  },
  rock(b: Build, p: V3, r: R, s = 0.6 + r() * 0.8, c: Col = '#8f8a86', moss = false) {
    b.at(p, r() * 6, s, (b) => {
      b.blob(1, c, { c2: '#c3bdb5', s: [1.1, 0.85, 1], p: [0, 0.3, 0], seed: Math.floor(r() * 6), rough: 0.2, flat: true, detail: 1, ao: 0.15 });
      if (moss) b.blob(0.72, '#5fb52f', { c2: '#9adc4c', p: [0, 0.86, 0], s: [1.1, 0.35, 1], seed: 1, rough: 0.1 });
    });
  },
  /** Sea stack with grass on top, like the ones around the reference islands. */
  stack(b: Build, p: V3, r: R, h = 2 + r() * 2.4) {
    b.at(p, r() * 6, 1, (b) => {
      b.blob(1.5, '#8b8480', { c2: '#bdb4aa', p: [0, h * 0.3 - 0.8, 0], s: [1, h * 0.62, 0.95], flat: true, detail: 1, rough: 0.16, seed: Math.floor(r() * 6), ao: 0.2 });
      b.blob(1.25, '#56a934', { c2: '#9adc4c', p: [0, h * 0.95 - 0.7, 0], s: [1.05, 0.35, 1], seed: 2, rough: 0.12 });
      b.blob(0.8, '#8b8480', { c2: '#bdb4aa', p: [1.5, -0.2, 0.5], flat: true, detail: 1, seed: 4 });
    });
  },
  house(b: Build, p: V3, ry: number, r: R, o: { wall?: Col; roof?: Col; s?: number; chimney?: boolean; door?: Col } = {}) {
    const wall = o.wall ?? pickC(r, ['#fff3dc', '#ffe3c4', '#ffeef2', '#e9f6ff']), roof = o.roof ?? pickC(r, ['#f0703c', '#3f8fe0', '#e84f6b', '#f59b2e', '#8a62d8']);
    const dark = new THREE.Color(roof).multiplyScalar(0.72).getStyle();
    b.at(p, ry, o.s ?? 1, (b) => {
      b.box(3.3, 0.35, 2.8, '#a9998a', { p: [0, 0.05, 0], round: 0.1 });
      b.box(3, 2.1, 2.5, wall, { p: [0, 1.2, 0], round: 0.12, ao: 0.12, c2: wall });
      for (const x of [-1.45, 1.45]) for (const z of [-1.2, 1.2]) b.box(0.2, 2.1, 0.2, '#a5713f', { p: [x, 1.2, z], round: 0.05 });
      // gable + roof
      b.ext('gable', () => { const s = new THREE.Shape(); s.moveTo(-1.42, 0); s.lineTo(1.42, 0); s.lineTo(0, 1.45); s.closePath(); return s; }, 2.3, wall, { p: [0, 2.2, 0], bevel: 0.03 });
      for (const k of [-1, 1]) {
        b.tilt([k * 0.92, 2.92, 0], [0, 0, k * -0.8], 1, (b) => {
          b.box(2.5, 0.2, 3.2, roof, { round: 0.08 });
          for (let i = 0; i < 4; i++) b.box(0.1, 0.1, 3.24, dark, { p: [-0.95 + i * 0.62, 0.1, 0], round: 0.04 });
        });
      }
      b.cap(0.14, 3.1, dark, { p: [0, 3.78, 0], r: [Math.PI / 2, 0, 0] });
      if (o.chimney ?? r() < 0.6) b.box(0.5, 1.1, 0.5, '#c98d6b', { p: [0.85, 3.6, -0.6] }).box(0.62, 0.18, 0.62, '#a9705a', { p: [0.85, 4.18, -0.6] });
      // door, windows, flower boxes
      b.box(0.86, 1.4, 0.14, '#8f5a30', { p: [0, 0.95, 1.26], round: 0.05 }).box(0.7, 1.24, 0.14, o.door ?? '#4aa6c9', { p: [0, 0.92, 1.31], round: 0.05 }).ball(0.06, '#ffd23f', { p: [0.23, 0.9, 1.42] });
      b.cyl(0.43, 0.43, 0.14, '#8f5a30', { p: [0, 1.65, 1.26], r: [Math.PI / 2, 0, 0] });
      for (const x of [-0.98, 0.98]) {
        b.box(0.62, 0.72, 0.1, '#ffffff', { p: [x, 1.35, 1.27], round: 0.04 }).box(0.46, 0.56, 0.1, '#7fd3f2', { c2: '#c9f0ff', p: [x, 1.35, 1.3], round: 0.03 }).box(0.05, 0.56, 0.1, '#fff', { p: [x, 1.35, 1.32], round: 0 }).box(0.46, 0.05, 0.1, '#fff', { p: [x, 1.35, 1.32], round: 0 });
        b.box(0.7, 0.18, 0.24, '#a5713f', { p: [x, 0.9, 1.38], round: 0.04 });
        for (let i = 0; i < 3; i++) b.ball(0.11, ['#ff6fa5', '#ffd23f', '#ff5757'][i], { p: [x - 0.2 + i * 0.2, 1.05, 1.4], lo: true });
      }
      for (const z of [-0.5, 0.6]) b.box(0.1, 0.6, 0.5, '#7fd3f2', { p: [1.5, 1.35, z], round: 0.03 }).box(0.1, 0.6, 0.5, '#7fd3f2', { p: [-1.5, 1.35, z], round: 0.03 });
      b.ball(0.26, '#7fd3f2', { p: [0, 2.72, 1.12], s: [1, 1, 0.3] }).torus(0.27, 0.06, '#fff', { p: [0, 2.72, 1.19] });
    });
  },
  fence(b: Build, pts: [number, number, number][], c: Col = '#ffffff') {
    for (let i = 0; i < pts.length; i++) {
      const [x, y, z] = pts[i];
      b.box(0.16, 0.95, 0.16, c, { p: [x, y + 0.4, z], round: 0.05 }).cone(0.12, 0.14, c, { p: [x, y + 0.93, z], seg: 4 });
      if (i < pts.length - 1) {
        const q = pts[i + 1], dx = q[0] - x, dz = q[2] - z, dy = q[1] - y, L = Math.hypot(dx, dz), a = Math.atan2(-dz, dx);
        for (const h of [0.32, 0.64]) b.tilt([(x + q[0]) / 2, (y + q[1]) / 2 + h, (z + q[2]) / 2], [0, a, Math.atan2(dy, L)], 1, (b) => b.box(L, 0.12, 0.07, c, { round: 0.03 }));
      }
    }
  },
  pier(b: Build, p: V3, ry: number, len = 9) {
    b.at(p, ry, 1, (b) => {
      const n = Math.round(len / 0.5);
      for (let i = 0; i < n; i++) b.box(2.3, 0.14, 0.44, i % 3 ? '#c98f55' : '#b97f48', { p: [0, 0.72, i * 0.5], round: 0.04, r: [0, (i % 2 ? 0.02 : -0.015), 0] });
      for (const x of [-1.05, 1.05]) b.box(0.16, 0.18, len, '#8f5f35', { p: [x, 0.58, len / 2 - 0.25], round: 0.04 });
      for (let i = 0; i <= 3; i++) for (const x of [-1.12, 1.12]) { const z = 0.4 + (i * (len - 1)) / 3; b.cyl(0.16, 0.18, 3.4, '#8a5a32', { p: [x, -0.4, z], seg: 9 }).cyl(0.18, 0.18, 0.12, '#f4e7d0', { p: [x, 1.24, z], seg: 9 }); }
      b.torus(0.32, 0.1, '#ff5757', { p: [1.32, 0.8, len - 0.9], r: [0, Math.PI / 2, 0] });
    });
  },
  lamp(b: Build, p: V3, ry = 0) {
    b.at(p, ry, 1, (b) => b.cyl(0.07, 0.1, 2.3, '#3d4a5c', { p: [0, 1.15, 0], seg: 8 }).cyl(0.2, 0.24, 0.2, '#3d4a5c', { p: [0, 0.1, 0], seg: 10 }).ball(0.24, '#fff3b0', { p: [0, 2.5, 0] }).cone(0.3, 0.22, '#3d4a5c', { p: [0, 2.76, 0], seg: 10 }));
  },
  sign(b: Build, p: V3, ry = 0, c: Col = '#d9a463') {
    b.at(p, ry, 1, (b) => b.cyl(0.08, 0.1, 1.5, '#8f5f35', { p: [0, 0.7, 0], seg: 8 }).box(1.5, 0.72, 0.14, c, { p: [0, 1.45, 0.06], round: 0.1 }).box(1.3, 0.54, 0.14, '#f3d3a0', { p: [0, 1.45, 0.09], round: 0.08 }));
  },
  crate(b: Build, p: V3, ry: number, fill?: Col, r?: R) {
    b.at(p, ry, 1, (b) => {
      b.box(1.1, 0.62, 0.85, '#b97f48', { p: [0, 0.31, 0], round: 0.04 });
      for (const y of [0.14, 0.46]) b.box(1.16, 0.16, 0.92, '#d9a463', { p: [0, y, 0], round: 0.03 });
      if (fill && r) for (let i = 0; i < 9; i++) b.ball(0.18, fill, { p: [-0.34 + (i % 3) * 0.34, 0.68 + r() * 0.08, -0.24 + Math.floor(i / 3) * 0.24], lo: true });
    });
  },
  barrel(b: Build, p: V3) { b.at(p, 0, 1, (b) => b.lathe('barrel', [[0, 0], [0.32, 0], [0.42, 0.45], [0.32, 0.95], [0, 0.95]], '#b0733c', { c2: '#c98f55' }).torus(0.4, 0.035, '#5d6673', { p: [0, 0.28, 0], r: [Math.PI / 2, 0, 0] }).torus(0.4, 0.035, '#5d6673', { p: [0, 0.68, 0], r: [Math.PI / 2, 0, 0] })); },
  bench(b: Build, p: V3, ry: number) { b.at(p, ry, 1, (b) => b.box(1.7, 0.1, 0.5, '#c98f55', { p: [0, 0.48, 0] }).box(1.7, 0.42, 0.09, '#c98f55', { p: [0, 0.86, -0.24], r: [-0.15, 0, 0] }).box(0.1, 0.5, 0.45, '#8f5f35', { p: [-0.7, 0.24, 0] }).box(0.1, 0.5, 0.45, '#8f5f35', { p: [0.7, 0.24, 0] })); },
  mushroom(b: Build, p: V3, s = 1, c: Col = '#f0463f') { b.at(p, 0, s, (b) => { b.cyl(0.16, 0.22, 0.6, '#fff3dc', { p: [0, 0.28, 0], seg: 10 }).lathe('shroom', [[0.02, 0.5], [0.42, 0.36], [0.62, 0.42], [0.55, 0.66], [0.32, 0.86], [0, 0.94]].map((q) => [q[0], q[1]] as [number, number]), c); for (const [x, y, z] of [[0.3, 0.8, 0.2], [-0.28, 0.82, 0.18], [0, 0.9, -0.25], [0.44, 0.62, -0.2], [-0.46, 0.62, -0.18], [0.02, 0.7, 0.48]]) b.ball(0.09, '#fff', { p: [x, y, z], lo: true }); }); },
  umbrella(b: Build, p: V3, c1: Col = '#ff5757', c2: Col = '#ffffff') {
    b.at(p, 0, 1, (b) => b.tilt([0, 0, 0], [0.1, 0, -0.12], 1, (b) => {
      b.cyl(0.05, 0.05, 2.7, '#f1e4cf', { p: [0, 1.3, 0], seg: 8 });
      for (let i = 0; i < 8; i++) b.geo(new THREE.ConeGeometry(1.75, 0.75, 4, 1, true, (i / 8) * 6.2832, 0.7855), i % 2 ? c1 : c2, { p: [0, 2.55, 0] });
      b.ball(0.09, c1, { p: [0, 2.95, 0] });
    }));
  },
  bunting(b: Build, a: V3, c: V3) {
    const cols = ['#ff5757', '#ffd23f', '#3f8fe0', '#4fc46a', '#b07bff', '#ff8a3c'];
    const mid: V3 = [(a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 0.7, (a[2] + c[2]) / 2];
    b.tube([a, mid, c], 0.025, 0.025, '#fff', { seg: 10, rad: 4 });
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3(...mid), new THREE.Vector3(...c)]);
    const ry = Math.atan2(-(c[2] - a[2]), c[0] - a[0]);
    for (let i = 1; i < 9; i++) { const q = curve.getPoint(i / 9); b.cone(0.2, 0.4, cols[i % 6], { p: [q.x, q.y - 0.22, q.z], r: [Math.PI, ry, 0], s: [1, 1, 0.25], seg: 4, sway: 0.15 }); }
  },
  balloon(b: Build, p: V3, c: Col) { b.ball(0.42, c, { p, s: [1, 1.18, 1], sway: 0.6 }).cone(0.09, 0.12, c, { p: [p[0], p[1] - 0.5, p[2]], sway: 0.6, seg: 6 }).cyl(0.012, 0.012, 1.4, '#ffffff', { p: [p[0], p[1] - 1.2, p[2]], seg: 4, sway: 0.3 }); },
  waterfall(b: Build, p: V3, ry: number, h: number, w = 1.6) {
    b.at(p, ry, 1, (b) => {
      b.box(w, h, 0.35, '#5fd0f2', { c2: '#d6f6ff', p: [0, h / 2, 0], round: 0.15, sway: 0.05 });
      for (let i = 0; i < 4; i++) b.box(0.13, h * 0.96, 0.1, '#ffffff', { p: [-w * 0.36 + i * w * 0.24, h / 2, 0.17], round: 0.05, sway: 0.1 });
      for (let i = 0; i < 7; i++) b.ball(0.34, '#ffffff', { p: [-w * 0.6 + i * w * 0.2, 0.05, 0.3 + (i % 2) * 0.2], lo: true });
    });
  },
};
