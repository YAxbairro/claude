// Island terrain: a height function (coast, beach, plateau, hills, ramps along
// the paths) baked in a grid. Walking samples the same grid, so what Yuna
// stands on is exactly what you see and she can never get stuck in a mesh.
import * as THREE from 'three';
import { rng } from './kit.ts';

export type Biome = 'tropical' | 'jungle' | 'flower' | 'savana' | 'moon' | 'snow' | 'lava' | 'candy' | 'town' | 'autumn';
export type Hill = { x: number; z: number; r: number; h: number; cliff?: boolean };
export type Flat = { x: number; z: number; r: number; h?: number };
export type Pond = { x: number; z: number; r: number };
export type Plan = {
  id: number; R: number; seed: number; biome: Biome;
  hills: Hill[]; flats: Flat[]; ponds: Pond[]; paths: [number, number][][];
};

export const PALETTE: Record<Biome, { g1: string; g2: string; sand: string; rock: string; path: string; deep: string }> = {
  tropical: { g1: '#7ccb3c', g2: '#5fb52f', sand: '#ffe6ad', rock: '#a79a8c', path: '#f0cf92', deep: '#1a8fd0' },
  jungle:   { g1: '#56b53a', g2: '#3f9c33', sand: '#fbe0a5', rock: '#948b82', path: '#d9b67d', deep: '#1a8fd0' },
  flower:   { g1: '#93d650', g2: '#74c244', sand: '#ffe9bd', rock: '#b5a79c', path: '#f8d9b0', deep: '#1a8fd0' },
  savana:   { g1: '#dcc152', g2: '#c3a53d', sand: '#fbe1a2', rock: '#b98962', path: '#efd091', deep: '#1a8fd0' },
  moon:     { g1: '#c3c7dc', g2: '#a9aecb', sand: '#e6e5f2', rock: '#8a8dab', path: '#dedff0', deep: '#3c56c9' },
  snow:     { g1: '#f4fbff', g2: '#dcedf8', sand: '#f7ecd2', rock: '#9db0c4', path: '#dcc9a6', deep: '#2a86c9' },
  lava:     { g1: '#6fa644', g2: '#557f3a', sand: '#5d5358', rock: '#5b4a4d', path: '#a08a82', deep: '#1a7fc0' },
  candy:    { g1: '#ffb7da', g2: '#ff9ccb', sand: '#fff3d6', rock: '#c79be8', path: '#fff0f7', deep: '#4c8fe8' },
  town:     { g1: '#7fc94a', g2: '#66b53c', sand: '#ffe6ad', rock: '#a79a8c', path: '#d8cfc4', deep: '#1a8fd0' },
  autumn:   { g1: '#d9a441', g2: '#c98932', sand: '#fbe0ad', rock: '#a08a7a', path: '#edcf98', deep: '#1a8fd0' },
};

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Coast radius for an angle; mirrored in the water shader. */
export const coastPhases = (seed: number): [number, number, number] => { const r = rng(seed + 100); return [r() * 6.28, r() * 6.28, r() * 6.28]; };
export function coast(R: number, ph: [number, number, number], a: number) {
  return R * (1 + 0.06 * Math.sin(2 * a + ph[0]) + 0.045 * Math.sin(3 * a + ph[1]) + 0.022 * Math.sin(5 * a + ph[2]));
}

export class Terrain {
  n: number; size: number; cell = 0.8;
  h: Float32Array; path: Float32Array;
  ph: [number, number, number];
  constructor(public plan: Plan) {
    this.ph = coastPhases(plan.seed);
    this.size = plan.R * 2.5;
    this.n = Math.ceil(this.size / this.cell) + 1;
    this.h = new Float32Array(this.n * this.n);
    this.path = new Float32Array(this.n * this.n);
    this.bake();
  }
  inland(x: number, z: number) { return coast(this.plan.R, this.ph, Math.atan2(z, x)) - Math.hypot(x, z); }

  private base(x: number, z: number) {
    const m = this.inland(x, z);
    let y = m < 0 ? Math.max(-4, m * 0.24) : Math.min(m, 5.5) * 0.15;
    y += smooth(5.2, 7.4, m) * 0.75;               // little grassy bank above the beach
    y += smooth(7, 16, m) * 0.5 * (0.5 + 0.5 * Math.sin(x * 0.17 + this.ph[0]) * Math.cos(z * 0.15 + this.ph[1]));
    for (const q of this.plan.hills) {
      const d = Math.hypot(x - q.x, z - q.z) / q.r;
      if (d >= 1) continue;
      y += q.cliff ? q.h * (1 - smooth(0.7, 0.9, d + 0.05 * Math.sin(Math.atan2(z - q.z, x - q.x) * 5 + this.ph[2]))) : q.h * (1 - smooth(0, 1, d));
    }
    return y;
  }
  private bake() {
    const { flats, paths, ponds } = this.plan;
    const fl = flats.map((f) => ({ ...f, h: f.h ?? this.base(f.x, f.z) }));
    const withFlats = (x: number, z: number) => {
      let y = this.base(x, z);
      for (const f of fl) { const d = Math.hypot(x - f.x, z - f.z); if (d < f.r + 3.5) y = mix(f.h, y, smooth(f.r, f.r + 3.5, d)); }
      return y;
    };
    // Each path is resampled; its height profile is smoothed so it makes walkable ramps.
    const pts: { x: number; z: number; y: number }[] = [];
    for (const p of paths) {
      const curve = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(q[0], 0, q[1])), false, 'centripetal');
      const len = curve.getLength(), k = Math.max(2, Math.ceil(len / 0.7));
      const seg = curve.getSpacedPoints(k).map((v) => ({ x: v.x, z: v.z, y: withFlats(v.x, v.z) }));
      for (let it = 0; it < 60; it++) for (let i = 1; i < seg.length - 1; i++) seg[i].y = (seg[i - 1].y + seg[i].y * 2 + seg[i + 1].y) / 4;
      pts.push(...seg);
    }
    const cellMap = new Map<number, typeof pts>();
    const key = (i: number, j: number) => (i + 500) * 1000 + j + 500;
    for (const p of pts) { const k = key(Math.floor(p.x / 4), Math.floor(p.z / 4)); (cellMap.get(k) ?? cellMap.set(k, []).get(k)!).push(p); }
    for (let j = 0; j < this.n; j++) for (let i = 0; i < this.n; i++) {
      const x = i * this.cell - this.size / 2, z = j * this.cell - this.size / 2;
      let y = withFlats(x, z);
      let best = 99, by = 0, w = 0, wy = 0;
      const ci = Math.floor(x / 4), cj = Math.floor(z / 4);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of cellMap.get(key(ci + a, cj + b)) ?? []) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < best) { best = d; by = p.y; }
        if (d < 3.6) { const q = 1 / (0.05 + d * d); w += q; wy += q * p.y; }
      }
      if (best < 3.6) { by = wy / w; y = mix(by, y, smooth(1.5, 3.5, best)); }
      for (const q of ponds) { const d = Math.hypot(x - q.x, z - q.z); if (d < q.r + 1.5) y = Math.min(y, mix(-0.55, y, smooth(q.r - 1.6, q.r + 1.2, d))); }
      let f = best - 1.25;
      for (const q of flats) f = Math.min(f, Math.hypot(x - q.x, z - q.z) - q.r * 0.78);
      this.h[j * this.n + i] = y;
      this.path[j * this.n + i] = Math.min(4, f);
    }
  }
  private sample(a: Float32Array, x: number, z: number) {
    const fx = (x + this.size / 2) / this.cell, fz = (z + this.size / 2) / this.cell;
    if (fx < 0 || fz < 0 || fx >= this.n - 1 || fz >= this.n - 1) return null;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * this.n + i;
    return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + this.n] * (1 - u) + a[k + this.n + 1] * u) * v;
  }
  height(x: number, z: number) { return this.sample(this.h, x, z) ?? -4; }
  /** Negative on a path or clearing, positive (metres) away from it. */
  pathDist(x: number, z: number) { return this.sample(this.path, x, z) ?? 4; }
  slope(x: number, z: number) { const e = 0.6; return Math.hypot(this.height(x + e, z) - this.height(x - e, z), this.height(x, z + e) - this.height(x, z - e)) / (2 * e); }

  mesh(step = 1): THREE.Mesh {
    const n = Math.floor((this.n - 1) / step) + 1;
    const pos = new Float32Array(n * n * 3), pth = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i, s = j * step * this.n + i * step;
      pos[k * 3] = i * step * this.cell - this.size / 2; pos[k * 3 + 1] = this.h[s]; pos[k * 3 + 2] = j * step * this.cell - this.size / 2;
      pth[k] = this.path[s];
    }
    const idx: number[] = [];
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
      if (Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1], pos[d * 3 + 1]) < -3.2) continue;
      if ((i + j) % 2) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aPath', new THREE.BufferAttribute(pth, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, groundMaterial(this.plan.biome));
    m.receiveShadow = true;
    return m;
  }
}

const mats = new Map<Biome, THREE.Material>();
function groundMaterial(b: Biome) {
  const hit = mats.get(b);
  if (hit) return hit;
  const P = PALETTE[b];
  const m = new THREE.MeshPhongMaterial({ color: '#fff', shininess: 4, specular: '#080808' });
  m.onBeforeCompile = (sh) => {
    const u = (k: string, c: string) => { sh.uniforms[k] = { value: new THREE.Color(c) }; };
    u('uG1', P.g1); u('uG2', P.g2); u('uSand', P.sand); u('uRock', P.rock); u('uPathC', P.path);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPath; varying float vPath; varying vec3 vL; varying vec3 vNL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPath = aPath; vL = position; vNL = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying float vPath; varying vec3 vL; varying vec3 vNL;
      uniform vec3 uG1, uG2, uSand, uRock, uPathC;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `
        float n1 = vn(vL.xz * 0.55), n2 = vn(vL.xz * 2.7), n3 = vn(vL.xz * 9.0);
        vec3 grass = mix(uG2, uG1, smoothstep(0.35, 0.62, n1 + (n2 - 0.5) * 0.25));
        // soft mown pattern + sparkles of lighter blades
        grass *= 0.96 + 0.08 * step(0.5, fract((vL.x + vL.z) * 0.18 + n1 * 0.4));
        grass += vec3(0.05, 0.06, 0.01) * smoothstep(0.78, 0.9, n3);
        vec3 sand = uSand * (0.97 + 0.06 * n3);
        sand = mix(sand, uSand * vec3(0.78, 0.72, 0.62), smoothstep(0.16, -0.05, vL.y + (n2 - 0.5) * 0.12));
        vec3 pathC = uPathC * (0.93 + 0.1 * n2 + 0.05 * step(0.8, n3));
        float gl = smoothstep(0.93, 0.99, vL.y + (n2 - 0.5) * 0.35);
        vec3 c = mix(sand, grass, gl);
        // darker rim where grass meets sand and path: reads as a soft turf edge
        c *= 1.0 - 0.16 * gl * (1.0 - smoothstep(0.99, 1.16, vL.y + (n2 - 0.5) * 0.35));
        float pe = vPath + (n2 - 0.5) * 0.45;
        c = mix(c, c * 0.84, smoothstep(0.35, 0.12, pe) * step(0.06, pe) * gl);
        c = mix(c, pathC, smoothstep(0.1, 0.0, pe));
        float st = smoothstep(0.80, 0.70, normalize(vNL).y + (n2 - 0.5) * 0.06) * smoothstep(0.2, 0.7, vL.y);
        vec3 rock = uRock * (0.86 + 0.22 * vn(vec2(vL.x + vL.z, vL.y * 3.0) * 0.8) + 0.1 * step(0.5, fract(vL.y * 0.8 + n1 * 0.7)));
        c = mix(c, rock, st);
        diffuseColor.rgb *= c;`);
  };
  mats.set(b, m);
  return m;
}
