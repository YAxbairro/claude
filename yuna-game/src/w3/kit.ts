// Toy-like geometry kit. Everything static on an island is baked into ONE
// vertex-coloured mesh, so a whole village costs a single draw call.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type V3 = [number, number, number];
export type Col = string | number;
type Opt = {
  p?: V3; r?: V3; s?: V3 | number;
  /** second colour: gradient from `c` (bottom) to `c2` (top) of the piece */
  c2?: Col;
  /** how much the wind moves it (0 = rigid) */
  sway?: number;
  /** darkens the bottom of the piece a little (fake contact shadow) */
  ao?: number;
};
type Piece = { g: THREE.BufferGeometry; m: THREE.Matrix4; c: THREE.Color; c2: THREE.Color; sway: number };

const geoCache = new Map<string, THREE.BufferGeometry>();
const cached = (k: string, f: () => THREE.BufferGeometry) => {
  let g = geoCache.get(k);
  if (!g) {
    g = f();
    if (!g.index) { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); }
    g.computeBoundingBox();
    geoCache.set(k, g);
  }
  return g;
};
const colCache = new Map<Col, THREE.Color>();
const col = (c: Col) => { let k = colCache.get(c); if (!k) colCache.set(c, (k = new THREE.Color(c))); return k; };
const n2 = (x: number) => Math.round(x * 100) / 100;

export class Build {
  /** Smoother spheres (characters seen from close by). */
  hi = false;
  pieces: Piece[] = [];
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  get top() { return this.stack[this.stack.length - 1]; }

  /** Draw a group of pieces in a local space. */
  at(p: V3, ry: number, s: number, f: (b: Build) => void) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
    this.stack.push(this.top.clone().multiply(m));
    f(this);
    this.stack.pop();
    return this;
  }
  tilt(p: V3, r: V3, s: number, f: (b: Build) => void) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(s, s, s));
    this.stack.push(this.top.clone().multiply(m));
    f(this);
    this.stack.pop();
    return this;
  }
  geo(g: THREE.BufferGeometry, c: Col, o: Opt = {}) {
    if (!g.index) { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); }
    if (!g.boundingBox) g.computeBoundingBox();
    const s = o.s ?? 1;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...(o.p ?? [0, 0, 0])),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r ?? [0, 0, 0]))),
      typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
    const c1 = col(c);
    const c2 = o.c2 !== undefined ? col(o.c2) : c1;
    this.pieces.push({ g, m: this.top.clone().multiply(m), c: o.ao ? c1.clone().multiplyScalar(1 - o.ao) : c1, c2, sway: o.sway ?? 0 });
    return this;
  }
  box(w: number, h: number, d: number, c: Col, o: Opt & { round?: number } = {}) {
    const r = Math.min(o.round ?? 0.06, w / 2.01, h / 2.01, d / 2.01);
    if (r < 0.012) return this.geo(cached(`b1`, () => new THREE.BoxGeometry(1, 1, 1)), c, { ...o, s: mul(o.s, [w, h, d]) });
    return this.geo(cached(`b${n2(w)},${n2(h)},${n2(d)},${n2(r)}`, () => new RoundedBoxGeometry(w, h, d, 2, r)), c, o);
  }
  ball(r: number, c: Col, o: Opt & { lo?: boolean | 2; hi?: boolean } = {}) {
    return this.geo(cached(o.lo === 2 ? 'sll' : o.lo ? 'sl' : o.hi || this.hi ? 'sh' : 's', () => (o.lo === 2 ? new THREE.SphereGeometry(1, 6, 4) : o.lo ? new THREE.SphereGeometry(1, 9, 6) : o.hi || this.hi ? new THREE.SphereGeometry(1, 30, 20) : new THREE.SphereGeometry(1, 16, 11))), c, { ...o, s: mul(o.s, [r, r, r]) });
  }
  /** Knobbly blob for foliage and rocks. */
  blob(r: number, c: Col, o: Opt & { seed?: number; rough?: number; flat?: boolean; detail?: number } = {}) {
    const seed = Math.floor(o.seed ?? 0) % 6, rough = o.rough ?? 0.14, det = o.detail ?? 2;
    return this.geo(cached(`bl${seed},${rough},${o.flat ? 1 : 0},${det}`, () => blobGeo(seed, rough, !!o.flat, det)), c, { ...o, s: mul(o.s, [r, r, r]) });
  }
  cyl(rt: number, rb: number, h: number, c: Col, o: Opt & { seg?: number; open?: boolean } = {}) {
    const k = rt / (rb || 0.001);
    if (rb === 0) return this.geo(cached(`ci${o.seg ?? 16}`, () => new THREE.CylinderGeometry(1, 0, 1, o.seg ?? 16)), c, { ...o, s: mul(o.s, [rt, h, rt]) });
    return this.geo(cached(`c${n2(k)},${o.seg ?? 16},${o.open ? 1 : 0}`, () => new THREE.CylinderGeometry(k, 1, 1, o.seg ?? 16, 1, o.open)), c, { ...o, s: mul(o.s, [rb, h, rb]) });
  }
  cone(r: number, h: number, c: Col, o: Opt & { seg?: number } = {}) {
    return this.geo(cached(`k${o.seg ?? 16}`, () => new THREE.ConeGeometry(1, 1, o.seg ?? 16)), c, { ...o, s: mul(o.s, [r, h, r]) });
  }
  torus(R: number, r: number, c: Col, o: Opt & { arc?: number } = {}) {
    return this.geo(cached(`t${n2(r / R)},${n2(o.arc ?? 6.283)}`, () => new THREE.TorusGeometry(1, r / R, 10, 28, o.arc ?? Math.PI * 2)), c, { ...o, s: mul(o.s, [R, R, R]) });
  }
  cap(r: number, len: number, c: Col, o: Opt = {}) {
    return this.geo(cached(`p${n2(r)},${n2(len)}`, () => new THREE.CapsuleGeometry(r, len, 5, 14)), c, o);
  }
  lathe(key: string, pts: [number, number][], c: Col, o: Opt & { seg?: number } = {}) {
    return this.geo(cached('l' + key, () => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), o.seg ?? 24)), c, o);
  }
  ext(key: string, shape: () => THREE.Shape, depth: number, c: Col, o: Opt & { bevel?: number } = {}) {
    const bv = o.bevel ?? 0.05;
    return this.geo(cached(`e${key},${n2(depth)},${n2(bv)}`, () => {
      const g = new THREE.ExtrudeGeometry(shape(), { depth, bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelSegments: 2, curveSegments: 14 });
      g.translate(0, 0, -depth / 2);
      return g;
    }), c, o);
  }
  tube(pts: V3[], r0: number, r1: number, c: Col, o: Opt & { seg?: number; rad?: number } = {}) {
    return this.geo(tubeGeo(pts, r0, r1, o.seg ?? 8, o.rad ?? 8), c, o);
  }

  get tris() { return this.pieces.reduce((s, p) => s + p.g.index!.count / 3, 0); }

  /** Bake everything into one geometry. */
  bake(): THREE.BufferGeometry {
    let nv = 0, ni = 0;
    for (const p of this.pieces) { nv += p.g.attributes.position.count; ni += p.g.index!.count; }
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), colr = new Uint8Array(nv * 4), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    let o = 0, io = 0;
    for (const p of this.pieces) {
      const P = p.g.attributes.position, N = p.g.attributes.normal, I = p.g.index!;
      nm.getNormalMatrix(p.m);
      const flip = p.m.determinant() < 0;
      const bb = p.g.boundingBox!, y0 = bb.min.y, dy = Math.max(1e-4, bb.max.y - y0);
      for (let i = 0; i < P.count; i++) {
        const ly = P.getY(i);
        v.fromBufferAttribute(P, i).applyMatrix4(p.m);
        pos[(o + i) * 3] = v.x; pos[(o + i) * 3 + 1] = v.y; pos[(o + i) * 3 + 2] = v.z;
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        nor[(o + i) * 4] = v.x * 127; nor[(o + i) * 4 + 1] = v.y * 127; nor[(o + i) * 4 + 2] = v.z * 127;
        const t = (ly - y0) / dy;
        // sRGB-ish storage would band in linear space; square-root encoding keeps darks smooth.
        colr[(o + i) * 4] = Math.sqrt(p.c.r + (p.c2.r - p.c.r) * t) * 255;
        colr[(o + i) * 4 + 1] = Math.sqrt(p.c.g + (p.c2.g - p.c.g) * t) * 255;
        colr[(o + i) * 4 + 2] = Math.sqrt(p.c.b + (p.c2.b - p.c.b) * t) * 255;
        colr[(o + i) * 4 + 3] = Math.min(255, p.sway * 255);
      }
      for (let i = 0; i < I.count; i += 3) {
        const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2);
        idx[io++] = o + a; idx[io++] = o + (flip ? c : b); idx[io++] = o + (flip ? b : c);
      }
      o += P.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
    g.setAttribute('toy', new THREE.BufferAttribute(colr, 4, true));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    return g;
  }
  mesh(shadow = true) {
    const m = new THREE.Mesh(this.bake(), toyMaterial(this.hi));
    m.castShadow = shadow; m.receiveShadow = true;
    return m;
  }
}

function mul(s: V3 | number | undefined, k: V3): V3 {
  if (s === undefined) return k;
  if (typeof s === 'number') return [k[0] * s, k[1] * s, k[2] * s];
  return [k[0] * s[0], k[1] * s[1], k[2] * s[2]];
}

export function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function blobGeo(seed: number, rough: number, flat: boolean, detail: number) {
  const base = new THREE.IcosahedronGeometry(1, detail);
  const P = base.attributes.position;
  const r = rng(seed + 7);
  const w = Array.from({ length: 5 }, () => [r() * 4 - 2, r() * 4 - 2, r() * 4 - 2, r() * 6]);
  const v = new THREE.Vector3();
  const disp = (x: number, y: number, z: number) => w.reduce((s, k) => s + Math.sin(x * k[0] * 1.6 + y * k[1] * 1.6 + z * k[2] * 1.6 + k[3]), 0) / 5;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).normalize();
    v.multiplyScalar(1 + disp(v.x, v.y, v.z) * rough * 1.8);
    P.setXYZ(i, v.x, v.y, v.z);
  }
  if (flat) { base.computeVertexNormals(); return base; }
  // Weld for smooth shading.
  const map = new Map<string, number>(), pos: number[] = [], idx: number[] = [];
  for (let i = 0; i < P.count; i++) {
    const k = `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`;
    let j = map.get(k);
    if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(P.getX(i), P.getY(i), P.getZ(i)); }
    idx.push(j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  // Normals come from the real (smooth) shape, not from the few triangles.
  const N = new Float32Array(pos.length), e = 0.02, q = (a: THREE.Vector3) => a.clone().normalize().multiplyScalar(1 + disp(...(a.clone().normalize().toArray() as V3)) * rough * 1.8);
  for (let i = 0; i < pos.length; i += 3) {
    const d = new THREE.Vector3(pos[i], pos[i + 1], pos[i + 2]).normalize(), t = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), u = d.clone().cross(t);
    const p0 = q(d), n = q(d.clone().addScaledVector(t, e)).sub(p0).cross(q(d.clone().addScaledVector(u, e)).sub(p0)).normalize();
    N[i] = n.x; N[i + 1] = n.y; N[i + 2] = n.z;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  return g;
}

function tubeGeo(pts: V3[], r0: number, r1: number, seg: number, rad: number) {
  const curve = pts.length === 2 ? new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])) : new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const fr = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curve.getPointAt(t), r = r0 + (r1 - r0) * t;
    for (let j = 0; j < rad; j++) {
      const a = (j / rad) * Math.PI * 2;
      const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a)));
      pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
      nor.push(n.x, n.y, n.z);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
    const a = i * rad + j, b = i * rad + ((j + 1) % rad), c = a + rad, d = b + rad;
    idx.push(a, b, c, b, d, c);
  }
  // Round-ish caps.
  for (const [ring, tip, dir] of [[0, curve.getPointAt(0), -1], [seg, curve.getPointAt(1), 1]] as [number, THREE.Vector3, number][]) {
    const k = pos.length / 3, tan = curve.getTangentAt(ring / seg).multiplyScalar(dir), rr = ring ? r1 : r0;
    pos.push(tip.x + tan.x * rr * 0.6, tip.y + tan.y * rr * 0.6, tip.z + tan.z * rr * 0.6); nor.push(tan.x, tan.y, tan.z);
    for (let j = 0; j < rad; j++) { const a = ring * rad + j, b = ring * rad + ((j + 1) % rad); if (dir > 0) idx.push(a, b, k); else idx.push(b, a, k); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

// ── The one material of the toy world
export const wind = { value: 0 };
/** Things between the camera and Yuna dissolve so she is never hidden. */
export const peek = { pos: { value: new THREE.Vector3(0, 0, -10) }, on: { value: 1 } };
let toy: THREE.MeshPhongMaterial | null = null;
let toySolid: THREE.MeshPhongMaterial | null = null;
export const RIM = /* glsl */`
  { float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0), 3.0);
    outgoingLight += diffuseColor.rgb * rim * 0.35; }`;
/** `solid`: characters, which never get the see-through hole made for trees and houses. */
export function toyMaterial(solid = false) {
  const had = solid ? toySolid : toy; if (had) return had;
  const off = { value: 0 };
  const toyM = new THREE.MeshPhongMaterial({ color: '#ffffff', shininess: 26, specular: '#1c1c1c' });
  if (solid) toySolid = toyM; else toy = toyM;
  toyM.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = wind; sh.uniforms.uPeek = peek.pos; sh.uniforms.uPeekOn = solid ? off : peek.on;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 toy; varying vec3 vToy; uniform float uWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vToy = toy.rgb * toy.rgb;
        if (toy.a > 0.0) { vec4 wp = modelMatrix * vec4(transformed, 1.0); float k = toy.a;
          transformed.x += sin(uWind * 1.3 + wp.x * 0.25 + wp.z * 0.2) * 0.22 * k;
          transformed.z += cos(uWind * 1.1 + wp.z * 0.3) * 0.14 * k;
          transformed.y += sin(uWind * 2.1 + wp.x * 0.6) * 0.06 * k; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vToy; uniform vec3 uPeek; uniform float uPeekOn;')
      .replace('#include <color_fragment>', `diffuseColor.rgb *= vToy;
        if (uPeekOn > 0.5 && vViewPosition.z < -uPeek.z - 1.6) {
          vec2 a = vViewPosition.xy / vViewPosition.z, b = vec2(-uPeek.x, -uPeek.y) / -uPeek.z;
          float d = length(a - b);
          float edge = 0.17;
          if (d < edge) { float n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (n > smoothstep(edge * 0.55, edge, d) * 0.95 + 0.05) discard; }
        }`)
      .replace('#include <opaque_fragment>', `${RIM}\n#include <opaque_fragment>`);
  };
  return toyM;
}
