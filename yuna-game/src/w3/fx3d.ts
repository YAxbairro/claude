// Small living things of the world: coins, glowing paw prints that show the
// way, mission markers, the bubble that traps a friend, picture bubbles.
import * as THREE from 'three';
import { Build, toyMaterial, type V3 } from './kit.ts';
import { ITEMS } from '../data/items.ts';
import { itemSrc } from '../core/art.ts';

const canvas = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

let coinGeo: THREE.BufferGeometry | null = null;
export class Coins {
  mesh: THREE.InstancedMesh; alive: boolean[]; left: number;
  private pop: { i: number; t: number }[] = []; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private up = new THREE.Vector3(0, 1, 0);
  constructor(public at: V3[]) {
    if (!coinGeo) { const b = new Build(); b.cyl(0.3, 0.3, 0.09, '#ffcf2e', { r: [Math.PI / 2, 0, 0], seg: 20 }).torus(0.29, 0.05, '#ffb400').cyl(0.16, 0.16, 0.12, '#fff0a0', { r: [Math.PI / 2, 0, 0], seg: 5 }); coinGeo = b.bake(); }
    this.mesh = new THREE.InstancedMesh(coinGeo, toyMaterial(), Math.max(1, at.length)); this.mesh.frustumCulled = false; this.mesh.castShadow = false;
    this.mesh.count = at.length; this.alive = at.map(() => true); this.left = at.length;
  }
  update(t: number, dt: number, p: THREE.Vector3, r: number, got: (at: V3) => void) {
    for (let i = 0; i < this.at.length; i++) {
      const [x, y, z] = this.at[i]; let s = this.alive[i] ? 1 : 0;
      if (this.alive[i] && Math.abs(x - p.x) < r && Math.abs(z - p.z) < r && Math.hypot(x - p.x, (y - p.y - 0.7) * 0.6, z - p.z) < r) { this.alive[i] = false; this.left--; this.pop.push({ i, t: 0 }); got(this.at[i]); }
      let dy = Math.sin(t * 2 + i) * 0.08; const pp = this.pop.find((q) => q.i === i);
      if (pp) { pp.t += dt * 2.6; s = Math.max(0, 1 - pp.t); dy += pp.t * 1.6; if (pp.t >= 1) this.pop.splice(this.pop.indexOf(pp), 1); }
      this.q.setFromAxisAngle(this.up, t * 2.4 + i * 0.6 + (pp ? pp.t * 9 : 0));
      this.m.compose(new THREE.Vector3(x, y + dy, z), this.q, new THREE.Vector3(s, s, s)); this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** Glowing paw prints along a route. */
export class Paws {
  mesh: THREE.InstancedMesh; private n = 22; private u = { value: 0 }; private len = 0;
  constructor() {
    const tex = canvas(64, 64, (g) => { g.fillStyle = '#ffb300'; g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.ellipse(32, 42, 15, 12, 0, 0, 7); g.stroke(); g.fill(); for (const [x, y] of [[13, 27], [25, 15], [39, 15], [51, 27]]) { g.beginPath(); g.ellipse(x, y, 6.5, 8.5, 0, 0, 7); g.stroke(); g.fill(); } });
    const g = new THREE.PlaneGeometry(0.7, 0.7).rotateX(-Math.PI / 2); const k = new Float32Array(this.n); for (let i = 0; i < this.n; i++) k[i] = i; g.setAttribute('k', new THREE.InstancedBufferAttribute(k, 1));
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    mat.onBeforeCompile = (sh) => { sh.uniforms.uT = this.u; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float k; varying float vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = k;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; uniform float uT;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat w = fract(vK * 0.09 - uT * 0.55); diffuseColor.a *= (0.6 + 0.4 * smoothstep(0.55, 1.0, w)) * smoothstep(22.0, 15.0, vK);'); };
    this.mesh = new THREE.InstancedMesh(g, mat, this.n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; this.mesh.count = 0;
  }
  set(pts: { x: number; z: number }[] | null, height: (x: number, z: number) => number, slope: (x: number, z: number) => THREE.Vector3) {
    if (!pts || pts.length < 2) { this.mesh.count = 0; return; }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(); let i = 0, d = 1.6, acc = 0;
    for (let s = 0; s < pts.length - 1 && i < this.n; s++) {
      const a = pts[s], b = pts[s + 1], L = Math.hypot(b.x - a.x, b.z - a.z), ang = Math.atan2(b.x - a.x, b.z - a.z);
      while (d <= acc + L && i < this.n) { const t = (d - acc) / L, side = i % 2 ? 0.17 : -0.17, x = a.x + (b.x - a.x) * t + Math.cos(ang) * side, z = a.z + (b.z - a.z) * t - Math.sin(ang) * side; qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang + Math.PI); q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), slope(x, z)).multiply(qy); m.compose(new THREE.Vector3(x, height(x, z) + 0.05, z), q, new THREE.Vector3(1, 1, 1)); this.mesh.setMatrixAt(i, m); i++; d += 0.85; }
      acc += L;
    }
    this.len = i; this.mesh.count = this.len; this.mesh.instanceMatrix.needsUpdate = true;
  }
  update(t: number) { this.u.value = t; }
}

/** Floating badge over a mission spot. */
export function badge(icon: string, state: 'todo' | 'done' | 'locked', stars = 0) {
  const t = canvas(256, 256, (g) => {
    const c = { todo: ['#ffd94f', '#ffb31a'], done: ['#8ee27a', '#3dbb5b'], locked: ['#d9d3ea', '#a79fc4'] }[state];
    g.shadowColor = '#0004'; g.shadowBlur = 14; g.shadowOffsetY = 6;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 108, 86, 0, 7); g.fill(); g.beginPath(); g.moveTo(98, 178); g.lineTo(158, 178); g.lineTo(128, 224); g.fill(); g.shadowColor = 'transparent';
    const q = g.createLinearGradient(0, 30, 0, 190); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.beginPath(); g.arc(128, 108, 74, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '84px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.fillStyle = '#fff'; g.fillText(state === 'locked' ? '🔒' : icon, 128, state === 'done' ? 96 : 114);
    if (state === 'done') { g.font = '800 44px sans-serif'; g.lineWidth = 8; g.strokeStyle = '#1f7a38'; for (let i = 0; i < 3; i++) { g.fillStyle = i < stars ? '#ffe25a' : '#ffffff66'; g.strokeText('★', 84 + i * 44, 160); g.fillText('★', 84 + i * 44, 160); } }
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.setScalar(1.9); s.renderOrder = 8; return s;
}

/** Shiny soap bubble around something. */
export function soap(r: number) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 n, v; uniform float t; void main(){ vec3 p = position * (1. + .03*sin(t*2.+position.y*4.) ); n = normalize(normalMatrix*normal); vec4 q = modelViewMatrix*vec4(p,1.); v = normalize(-q.xyz); gl_Position = projectionMatrix*q; }',
    fragmentShader: 'varying vec3 n, v; uniform float t; void main(){ float f = pow(1.-abs(dot(n,v)), 1.7); vec3 c = .6+.4*cos(6.28*(f*1.4+t*.12+vec3(0.,.33,.67))); float h = smoothstep(.93,.97,dot(n,normalize(vec3(-.45,.6,.6)))); gl_FragColor = vec4(mix(c,vec3(1.),.35+h), clamp(.1+f*.75+h,0.,1.)); }' });
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), m); s.renderOrder = 6;
  return { mesh: s, update: (t: number) => { m.uniforms.t.value = t; } };
}

/** Bubble with a picture, number or letter inside, for the treasure hunts. */
export function pictureBubble(what: { item?: string; text?: string }, color = '#ffffff') {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  const base = () => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = color; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke(); };
  base();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (what.text) { g.fillStyle = color; g.font = `800 ${what.text.length > 1 ? 130 : 170}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(what.text, 128, 140); }
  else if (what.item && ITEMS[what.item]?.art === 'img') { const im = new Image(); im.onload = () => { base(); g.drawImage(im, 44, 44, 168, 168); t.needsUpdate = true; }; im.src = itemSrc(what.item); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.setScalar(1.75); s.renderOrder = 7;
  return s;
}

/** A burst of little stars. */
export class Sparks {
  group = new THREE.Group(); private list: { m: THREE.Sprite; v: THREE.Vector3; t: number }[] = []; private tex = canvas(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 29, a = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  burst(p: THREE.Vector3, n = 10, cols = ['#ffd93b', '#ff8ac0', '#7fd3f2', '#ffffff'], power = 3) { for (let i = 0; i < n && this.list.length < 90; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, color: cols[i % cols.length], transparent: true, depthWrite: false })); m.position.copy(p); m.scale.setScalar(0.3); this.group.add(m); const a = Math.random() * 6.28; this.list.push({ m, v: new THREE.Vector3(Math.cos(a) * power * Math.random(), power * (0.8 + Math.random()), Math.sin(a) * power * Math.random()), t: 0 }); } }
  update(dt: number) { for (let i = this.list.length - 1; i >= 0; i--) { const s = this.list[i]; s.t += dt * 1.3; s.v.y -= 9 * dt; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(0.36 * (1 - s.t)); s.m.material.rotation += dt * 4; if (s.t >= 1) { this.group.remove(s.m); s.m.material.dispose(); this.list.splice(i, 1); } } }
}

/** Playful dolphins that jump beside the boat. */
export class Dolphins {
  group = new THREE.Group(); private d: { m: THREE.Mesh; t: number; x: number }[] = [];
  constructor() { const b = new Build(); b.hi = true; b.tube([[0, 0, -1.1], [0, 0.12, -0.4], [0, 0.12, 0.35], [0, 0.02, 0.95]], 0.1, 0.24, '#4f9fe0', { c2: '#7fc4f5', seg: 14, rad: 12 }).ball(0.36, '#4f9fe0', { p: [0, 0.1, 0.15], s: [0.88, 0.92, 1.9], c2: '#7fc4f5' }).ball(0.3, '#eaf7ff', { p: [0, -0.02, 0.22], s: [0.8, 0.8, 1.8] }).ball(0.13, '#4f9fe0', { p: [0, 0.0, 1.02], s: [0.8, 0.6, 1.6] }).cone(0.16, 0.36, '#3f86c9', { p: [0, 0.5, -0.05], r: [-0.5, 0, 0], s: [0.35, 1, 1] }); for (const k of [-1, 1]) b.ball(0.06, '#17131a', { p: [k * 0.26, 0.14, 0.72], lo: true }).ball(0.2, '#3f86c9', { p: [k * 0.34, -0.06, 0.2], s: [1.2, 0.2, 0.6], r: [0, k * 0.5, k * -0.4] }).ball(0.2, '#3f86c9', { p: [k * 0.18, 0.02, -1.15], s: [1.1, 0.2, 0.7], r: [0, k * 0.6, 0] }); const geo = b.bake(); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(geo, toyMaterial()); m.visible = false; this.group.add(m); this.d.push({ m, t: -i * 1.7, x: i === 1 ? -3.6 : 3.4 + i * 0.6 }); } }
  update(dt: number, boat: THREE.Vector3, h: number, active: boolean, splash: () => void) {
    for (const q of this.d) { const was = q.t; q.t += dt * 0.62; const u = q.t % 2.4; q.m.visible = active && q.t > 0 && u < 1; if (!q.m.visible) continue; if (was % 2.4 > u || (was < 0 && q.t >= 0)) splash(); const f = 5 + (u - 0.5) * 7; q.m.position.set(boat.x + Math.sin(h) * f + Math.cos(h) * q.x, Math.sin(u * Math.PI) * 1.9 - 0.75, boat.z + Math.cos(h) * f - Math.sin(h) * q.x); q.m.rotation.set((u - 0.5) * 1.9, h, 0, 'YXZ'); }
  }
}
