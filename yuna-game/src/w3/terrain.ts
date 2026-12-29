// The ground of an island: coastline, height, painted colour map, grass and the sea around it.
import * as THREE from 'three';
import type { Ground } from './scenes.ts';
import { model } from './models.ts';

export type Rng = () => number;
export const rng = (seed: number): Rng => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };

type Pal = { top: [string, string, string]; sand: [string, string]; path: [string, string]; tuft: [string, string] | null; flowers: string[]; sea: [string, string, string]; sky: [string, string]; sun: string; amb: [string, string]; k?: number };
export const PAL: Record<Ground, Pal> = {
  grass: { top: ['#6fbf3c', '#8fd44e', '#4fa336'], sand: ['#f6dfa6', '#e6c583'], path: ['#f0d49a', '#d9b06e'], tuft: ['#4c9a30', '#a4e05a'], flowers: ['#ffffff', '#ff8fbd', '#ffd84a', '#b79bff'], sea: ['#8df3e6', '#35cbe0', '#1b9fd4'], sky: ['#4db8f0', '#d9f5ff'], sun: '#fff0d2', amb: ['#d8f0ff', '#a8c878'] },
  jungle: { top: ['#58ab3c', '#79c948', '#3b8a34'], sand: ['#f0d79c', '#d9b778'], path: ['#e2bd80', '#c39555'], tuft: ['#357f2c', '#8cd14c'], flowers: ['#ff7a5c', '#ffd84a', '#ff8fbd'], sea: ['#83eedb', '#2fc3cf', '#178fbd'], sky: ['#59bfe6', '#dcf6ee'], sun: '#fff2cf', amb: ['#d4efe8', '#94bf6a'] },
  sand: { top: ['#f4d793', '#fbe5ad', '#e8c277'], sand: ['#fbe8b8', '#ecd08c'], path: ['#fff1cc', '#e3bf7c'], tuft: ['#7fae3a', '#c6e06a'], flowers: ['#ff8fbd', '#ffffff'], sea: ['#9bf6ea', '#3ad3e4', '#1ba6da'], sky: ['#45b6f2', '#e2f8ff'], sun: '#fff0cc', amb: ['#d9f1ff', '#e6cf9a'] },
  autumn: { top: ['#c9ab43', '#e2c254', '#a88a34'], sand: ['#f3dba6', '#e0be80'], path: ['#ecca90', '#cf9f62'], tuft: ['#b07a24', '#f0c04a'], flowers: ['#ff8a3c', '#f0604a', '#ffd84a'], sea: ['#94eee4', '#3dc3d9', '#2593c6'], sky: ['#6cbbe6', '#ffeed4'], sun: '#ffe6b8', amb: ['#e6ecf5', '#d8b070'] },
  snow: { top: ['#f1f8ff', '#ffffff', '#d6e8f8'], sand: ['#e4f1fb', '#c9e0f2'], path: ['#cfe3f4', '#a9cbe6'], tuft: ['#b9d6ee', '#ffffff'], flowers: ['#9fd4ff', '#ffffff'], sea: ['#a4ecf4', '#4dbfe2', '#2a8fcd'], sky: ['#6cb9ee', '#eaf7ff'], sun: '#fff4e2', amb: ['#dcecff', '#c2d8ee'], k: .84 },
  candy: { top: ['#ffb9d8', '#ffd0e6', '#f59bc6'], sand: ['#fff0d6', '#ffdcb8'], path: ['#fff3e0', '#f7c9a8'], tuft: ['#f07ab4', '#ffe0f0'], flowers: ['#ffffff', '#8fd3ff', '#ffe27a', '#b79bff'], sea: ['#b8f4f0', '#6fd2ee', '#6aa4ee'], sky: ['#8fb4ff', '#ffe6f4'], sun: '#fff0e6', amb: ['#e6e6ff', '#ffc9e0'], k: .92 },
  savana: { top: ['#dcb85a', '#ecd077', '#c49a45'], sand: ['#f6dca2', '#e6c07c'], path: ['#f3d49a', '#d1a062'], tuft: ['#b98f34', '#f2dc7a'], flowers: ['#ff9a3c', '#ffffff'], sea: ['#90efe0', '#38c6da', '#1f98ca'], sky: ['#58b9ea', '#fff0d2'], sun: '#ffe9bd', amb: ['#e4eefa', '#dcb878'] },
  moon: { top: ['#b9b6d6', '#cfcde6', '#9c98c0'], sand: ['#d9d7ee', '#b8b4d8'], path: ['#e6e4f6', '#aaa6cf'], tuft: null, flowers: ['#8fd3ff', '#ffd84a'], sea: ['#7a86d8', '#4a53ae', '#2a2f7c'], sky: ['#1c1d56', '#6a62b8'], sun: '#f2ecff', amb: ['#b8b6f2', '#8a86c0'] },
  lava: { top: ['#8f7468', '#a5887a', '#745b52'], sand: ['#c9a78e', '#a98672'], path: ['#dbb79a', '#b38a70'], tuft: ['#8a5a34', '#e0803a'], flowers: ['#ff7a3c', '#ffc23c'], sea: ['#8aeadc', '#35b9cf', '#1f86b4'], sky: ['#f08a5c', '#ffe2b4'], sun: '#ffe0b0', amb: ['#ffe2cc', '#b08a78'] },
};
const lin = (h: string) => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };

export type Land = { rx: number; rz: number; dist(x: number, z: number): number; height(x: number, z: number): number; pathD(x: number, z: number): number; path: THREE.Vector3[] };
export const SEA_R = 14.5;

export function shape(seed: number, pts: THREE.Vector3[], flat: boolean): Land {
  const r = rng(seed * 77 + 5), a = r() * 6.28, b = r() * 6.28, c = r() * 6.28, rx = 11.4, rz = 8.6, hx = -4 + r() * 3, hx2 = 4.5 + r() * 2;
  const coast = (t: number) => 1 + .035 * Math.sin(2 * t + a) + .035 * Math.sin(3 * t + b) + .02 * Math.sin(5 * t + c);
  const dist = (x: number, z: number) => { const u = x / rx, v = z / rz; return (1 - Math.hypot(u, v) / coast(Math.atan2(v, u))) * 9.4; };
  const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal').getSpacedPoints(70);
  const pathD = (x: number, z: number) => { let m = 1e9; for (let i = 0; i < 70; i++) { const p = path[i], q = path[i + 1], dx = q.x - p.x, dz = q.z - p.z, t = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz + 1e-9))), e = (x - p.x - dx * t) ** 2 + (z - p.z - dz * t) ** 2; if (e < m) m = e; } return Math.sqrt(m); };
  const height = (x: number, z: number) => {
    const d = dist(x, z); if (d < 0) return Math.max(-1.6, d * .42);
    let h = ss(0, 2.1, d) * .42 + ss(1.55, 2.0, d) * .10;
    if (!flat) h += (1.5 * Math.exp(-((x - hx) ** 2 / 7 + (z + 7.4) ** 2 / 2.4)) + 1.2 * Math.exp(-((x - hx2) ** 2 / 6 + (z + 7.0) ** 2 / 2.2))) * ss(.2, 1.8, d);
    return h;
  };
  return { rx, rz, dist, height, pathD, path };
}

let detail: THREE.CanvasTexture | null = null;
/** Brush strokes: red channel for grass, green for sand. Tiles without seams. */
function detailMap() {
  if (detail) return detail;
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, r = rng(9); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
  g.globalCompositeOperation = 'source-over';
  const wrap = (x: number, y: number, f: (x: number, y: number) => void) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -60 && x + a < N + 60 && y + b > -60 && y + b < N + 60) f(x + a, y + b); };
  for (let i = 0; i < 2600; i++) { const v = 128 + (r() - .5) * 90, x = r() * N, y = r() * N, l = 8 + r() * 16, k = (r() - .5) * 9; g.strokeStyle = `rgba(${v | 0},128,128,.5)`; g.lineWidth = 1.5 + r() * 2.5; wrap(x, y, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + k * .3, Y - l * .6, X + k, Y - l); g.stroke(); }); }
  const im = g.getImageData(0, 0, N, N), d = im.data; for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0; const s = (hash(x, y) - .5) * 34 + (Math.sin((y + Math.sin(x / N * 6.283 * 2) * 10) / N * 6.283 * 9)) * 9; d[i * 4 + 1] = 128 + s; } g.putImageData(im, 0, 0);
  detail = new THREE.CanvasTexture(c); detail.wrapS = detail.wrapT = THREE.RepeatWrapping; detail.anisotropy = 4; return detail;
}

export function ground(L: Land, G: Ground, seed: number, spots: THREE.Vector3[]) {
  const P = PAL[G], N = 768, W = SEA_R * 2, px = new Uint8Array(N * N * 4), [t0, t1, t2] = P.top.map(lin), [s0, s1] = P.sand.map(lin), [p0, p1] = P.path.map(lin), o = seed * 13.7, soft = G === 'sand' || G === 'snow' || G === 'moon' ? .3 : 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) / N * W - SEA_R, z = (j + .5) / N * W - SEA_R, k = (j * N + i) * 4, d = L.dist(x, z), n1 = noise(x * .55 + o, z * .55), n2 = noise(x * 1.7 + o, z * 1.7), n3 = noise(x * 5 + o, z * 5);
    const gr = ss(1.55, 1.75, d + (n2 - .5) * .55 + (n3 - .5) * .16); let sand = 1 - gr;
    let r0: number, g0: number, b0: number; const sm = n2 * .55 + n3 * .25, wet = ss(.55, -.1, d) * .16;
    r0 = mix(s0[0], s1[0], sm) * (1 - wet); g0 = mix(s0[1], s1[1], sm) * (1 - wet * .8); b0 = mix(s0[2], s1[2], sm) * (1 - wet * .5);
    if (gr > 0) {
      const a = ss(.35, .75, n1 * .7 + n2 * .3), b = ss(.55, .85, noise(x * .9 + 40 + o, z * .9)) * .55 + ss(2.3, 1.6, d) * .35 * soft;
      let r1 = mix(t0[0], t1[0], a), g1 = mix(t0[1], t1[1], a), b1 = mix(t0[2], t1[2], a); r1 = mix(r1, t2[0], b); g1 = mix(g1, t2[1], b); b1 = mix(b1, t2[2], b);
      const pd = d > 0 ? L.pathD(x, z) + (n2 - .5) * .22 + (n3 - .5) * .1 : 9; let sp = 9; for (const q of spots) sp = Math.min(sp, Math.hypot(x - q.x, z - q.z) - .95 + (n2 - .5) * .2);
      const e = Math.min(pd - .62, sp), pt = ss(.06, -.06, e), rim = ss(.34, .02, e) * (1 - pt) * .20 * soft, m = n2 * .6 + n3 * .4 - ss(-.3, 0, e) * -.35;
      r1 = mix(r1 * (1 - rim), mix(p0[0], p1[0], m), pt); g1 = mix(g1 * (1 - rim), mix(p0[1], p1[1], m), pt); b1 = mix(b1 * (1 - rim), mix(p0[2], p1[2], m), pt); sand = Math.max(sand, pt);
      const lip = ss(.0, .1, gr) * ss(1, .5, gr) * .18 * soft; r0 = mix(r0, r1, gr) * (1 - lip); g0 = mix(g0, g1, gr) * (1 - lip); b0 = mix(b0, b1, gr) * (1 - lip);
    }
    px[k] = r0; px[k + 1] = g0; px[k + 2] = b0; px[k + 3] = sand * 255;
  }
  const map = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
  const A = 128, R = 46, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= R; i++) for (let j = 0; j < A; j++) { const t = j / A * 6.2832, q = (i / R) ** .9 * 1.38, x = Math.cos(t) * L.rx * q, z = Math.sin(t) * L.rz * q; pos.push(x, L.height(x, z), z); uv.push((x + SEA_R) / W, (z + SEA_R) / W); if (i < R) { const a = i * A + j, b = i * A + (j + 1) % A; idx.push(a, b, a + A, b, b + A, a + A); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map }); mat.onBeforeCompile = (s) => {
    s.uniforms.tDet = { value: detailMap() }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tDet;').replace('#include <map_fragment>', `vec4 mp = texture2D( map, vMapUv ); vec3 dt = texture2D( tDet, vMapUv * 11. ).rgb; float dk = mix( dt.r, dt.g, mp.a ); diffuseColor.rgb *= mp.rgb * ( .5 + dk );`);
  };
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; return m;
}

const wind = { value: 0 };
export const setWind = (t: number) => { wind.value = t; };
/** Grass blades and little flowers, all in two draw calls. */
export function meadow(L: Land, G: Ground, seed: number, low: boolean, clear: (x: number, z: number) => boolean) {
  const P = PAL[G], out = new THREE.Group(), r = rng(seed * 31 + 3), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), V = new THREE.Vector3(), C = new THREE.Color();
  const scatter = (name: string, n: number, cols: string[], sc: number, ok: (x: number, z: number, d: number) => boolean, sway: number) => {
    const md = model(name), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => { s.uniforms.uT = wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mix( normal, vec3(0.,1.,0.), .75 );').replace('#include <begin_vertex>', `vec3 transformed = position; float wp = instanceMatrix[3][0] * .7 + instanceMatrix[3][2] * .5; transformed.x += sin( uT * 1.8 + wp ) * position.y * ${sway.toFixed(2)};`)
      + ''; if (name === 'tuft') s.fragmentShader = s.fragmentShader; };
    const im = new THREE.InstancedMesh(md.geo, mat, n); let k = 0;
    for (let i = 0; i < n * 8 && k < n; i++) { const x = (r() * 2 - 1) * L.rx, z = (r() * 2 - 1) * L.rz, d = L.dist(x, z); if (!ok(x, z, d) || !clear(x, z)) continue; const s = sc * (.7 + r() * .7); M.compose(V.set(x, L.height(x, z) - .02, z), Q.setFromAxisAngle(U, r() * 6.3), S.set(s, s * (.8 + r() * .5), s)); im.setMatrixAt(k, M); im.setColorAt(k++, C.set(cols[(r() * cols.length) | 0]).multiplyScalar(.9 + r() * .2)); }
    im.count = k; im.receiveShadow = true; im.frustumCulled = false; out.add(im);
  };
  const meadowAt = (x: number, z: number, d: number) => d > 2.0 && L.pathD(x, z) > .8;
  if (P.tuft) { const [a, b] = P.tuft; const m1 = '#' + new THREE.Color(a).lerp(new THREE.Color(b), .4).getHexString(), m2 = '#' + new THREE.Color(P.top[0]).getHexString(); scatter('tuft', (low ? 260 : 700) * (G === 'sand' ? .15 : G === 'snow' ? .3 : 1) | 0, [a, m1, m2, m2, b], .85, (x, z, d) => meadowAt(x, z, d) && noise(x * .8 + seed, z * .8) > .38, .16); }
  scatter('flower', low ? 40 : G === 'sand' || G === 'moon' ? 14 : 90, P.flowers, .85, (x, z, d) => meadowAt(x, z, d) && noise(x * .6 + 9 + seed, z * .6) > .52, .22);
  return out;
}

/** Turquoise sea with foam rolling onto the beach. */
export function sea(L: Land, G: Ground) {
  const P = PAL[G], A = 144, rs = [.82, .9, .95, 1, 1.04, 1.08, 1.13, 1.2, 1.3, 1.45, 1.7, 2.1, 3, 5, 9, 16], pos: number[] = [], dd: number[] = [], idx: number[] = [];
  rs.forEach((q, i) => { for (let j = 0; j < A; j++) { const t = j / A * 6.2832, x = Math.cos(t) * L.rx * q, z = Math.sin(t) * (L.rz * q + (q > 2 ? (q - 2) * 3 : 0)); pos.push(x, 0, z); dd.push(-L.dist(x, z)); if (i < rs.length - 1) { const a = i * A + j, b = i * A + (j + 1) % A; idx.push(a, b, a + A, b, b + A, a + A); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('d', new THREE.Float32BufferAttribute(dd, 1)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: new THREE.Color(P.sea[0]) }, b: { value: new THREE.Color(P.sea[1]) }, c: { value: new THREE.Color(P.sea[2]) }, h: { value: new THREE.Color(P.sky[1]) } },
    vertexShader: 'attribute float d; varying float vd; varying vec3 vp; varying float vz; void main(){ vd=d; vp=position; vec4 q=modelViewMatrix*vec4(position,1.); vz=-q.z; gl_Position=projectionMatrix*q; }',
    fragmentShader: `uniform float t; uniform vec3 a,b,c,h; varying float vd; varying vec3 vp; varying float vz;
      float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }
      void main(){ vec2 p=vp.xz; float w=n(p*.9+vec2(t*.22,t*.12))+.5*n(p*2.1-vec2(t*.3,-t*.2)); float d=vd+(w-.75)*.35;
        vec3 col=mix(a,b,smoothstep(.0,2.2,d)); col=mix(col,c,smoothstep(2.,9.,d));
        float caus=smoothstep(.035,.0,abs(n(p*1.25+vec2(t*.18,t*.1))-n(p*1.25+vec2(5.-t*.12,3.+t*.16)))); col+=caus*.13*smoothstep(26.,6.,vz)*vec3(1.);
        float br=.5+.5*sin(t*.9), e=.05+.22*br; float edge=smoothstep(e+.16,e,d)*step(-.2,d); float l2=smoothstep(.09,.0,abs(d-(.55+.35*br)))*.7*smoothstep(.35,.7,n(p*2.3+t*.1)); float l3=smoothstep(.07,.0,abs(d-1.25-.25*sin(t*.7+1.)))*.4*smoothstep(.45,.8,n(p*1.8-t*.1));
        float foam=clamp(edge*.95+l2+l3,0.,1.); col=mix(col,vec3(1.),foam);
        float sp=smoothstep(.93,1.,n(p*vec2(1.2,3.6)+vec2(t*.5,t*.2)))*smoothstep(60.,14.,vz)*smoothstep(2.,5.,d); col+=sp*.35; col=mix(col,h,smoothstep(38.,130.,vz)*.75);
        float al=mix(.35,.93,smoothstep(.0,2.4,d)); al=max(al,foam); al*=smoothstep(-.28,.02,d); gl_FragColor=vec4(col,al);
#include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(g, m); o.renderOrder = 1; return { mesh: o, tick: (t: number) => { m.uniforms.t.value = t; } };
}

export function skyTexture(G: Ground) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d')!, f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, PAL[G].sky[0]); f.addColorStop(.34, PAL[G].sky[1]); f.addColorStop(1, PAL[G].sky[1]); g.fillStyle = f; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
