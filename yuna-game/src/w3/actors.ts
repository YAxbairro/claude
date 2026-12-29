// Yuna (skinned model + wardrobe), Gata Tanha (her model's head on a body that
// can really walk) and the sailboat.
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadModel } from './models.ts';
import { Build, RIM, type Col, type V3 } from './kit.ts';
import { sailGeo, starShape } from './landmarks.ts';
import { blobShadow } from './critters.ts';
import { SHOP } from '../data/world.ts';
import type { Outfit } from '../core/store.ts';

const dressU = { value: new THREE.Color('#ffffff') }, dressOn = { value: 0 };
function toon(root: THREE.Object3D, dress = false) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const old = m.material as THREE.MeshStandardMaterial;
    const n = new THREE.MeshPhongMaterial({ map: old.map, color: old.color, shininess: 12, specular: '#141414' });
    n.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `${RIM}\n#include <opaque_fragment>`);
      if (!dress) return;
      sh.uniforms.uDress = dressU; sh.uniforms.uDressOn = dressOn;
      // The dungarees and shoes are the only purple things on her: swap that hue.
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDress; uniform float uDressOn;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          { vec3 k = diffuseColor.rgb; float mx = max(k.r, k.b), sat = (mx - k.g) / max(mx, 1e-3);
            float isP = smoothstep(0.28, 0.5, sat) * smoothstep(0.85, 1.05, k.b / max(k.r, 1e-3));
            float lum = dot(k, vec3(0.35, 0.3, 0.35)) * 4.6;
            diffuseColor.rgb = mix(k, uDress * clamp(lum, 0.12, 1.7), isP * uDressOn); }`);
    };
    m.material = n; m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false;
  });
}

export type Anim = 'idle' | 'walk' | 'skip' | 'jump' | 'wave' | 'happy' | 'cheer' | 'dance' | 'swim';
const LOOPS: Anim[] = ['idle', 'walk', 'skip', 'swim', 'dance'];
const H = 1.62; // Yuna's height in metres

export class Yuna {
  root = new THREE.Group();
  body = new THREE.Group();
  shadow = blobShadow(0.62);
  mixer!: THREE.AnimationMixer;
  acts = new Map<Anim, THREE.AnimationAction>();
  cur: Anim | null = null;
  shot: Anim | null = null;
  vel = new THREE.Vector3(); vy = 0; ground = true; heading = 0; swim = false; speed = 0;
  private head: THREE.Object3D | null = null; private spine: THREE.Object3D | null = null;
  private worn: THREE.Object3D[] = [];
  async load() {
    const g = await loadModel('yuna');
    const m = cloneSkinned(g.scene);
    toon(m, true);
    m.rotation.y = -Math.PI / 2;
    m.updateMatrixWorld(true); // the bones must be in place before measuring
    const b = new THREE.Box3().setFromObject(m, true), k = H / (b.max.y - b.min.y);
    m.scale.setScalar(k); m.position.y = -b.min.y * k;
    this.body.add(m); this.root.add(this.body);
    this.head = m.getObjectByName('Head') ?? null; this.spine = m.getObjectByName('Spine02') ?? m.getObjectByName('Spine01') ?? null;
    this.mixer = new THREE.AnimationMixer(m);
    for (const c of g.animations) {
      for (const t of c.tracks) if (t.name.endsWith('.position') && /hips|root/i.test(t.name)) { const v = t.values; const x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } }
      const a = this.mixer.clipAction(c); if (!LOOPS.includes(c.name as Anim)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      this.acts.set(c.name as Anim, a);
    }
    this.mixer.addEventListener('finished', (e) => { if (this.shot && e.action === this.acts.get(this.shot)) this.shot = null; });
    this.play('idle', 0);
    this.mixer.update(0.01);
  }
  play(n: Anim, fade = 0.2, ts = 1) {
    const a = this.acts.get(n); if (!a) return;
    a.timeScale = ts; if (this.cur === n) return;
    const p = this.cur && this.acts.get(this.cur);
    a.reset().setEffectiveWeight(1).fadeIn(fade).play(); if (p) p.fadeOut(fade); this.cur = n;
  }
  emote(n: Anim) { this.shot = n; this.play(n, 0.15); if (LOOPS.includes(n)) setTimeout(() => { if (this.shot === n) this.shot = null; }, 2600); }
  animate(dt: number) {
    if (this.swim) this.play('swim', 0.25, this.speed > 0.6 ? 1.15 : 0.6);
    else if (!this.ground) this.play('jump', 0.08, 1.35);
    else if (this.speed > 0.35) { this.shot = null; if (this.speed > 4.4) this.play('skip', 0.18, 1.12); else this.play('walk', 0.18, Math.max(0.8, this.speed / 2.4)); }
    else if (!this.shot) this.play('idle', 0.25);
    this.mixer.update(dt);
  }
  /** Bone transforms are awkward to read, so accessories are placed in world units and attached. */
  private attach(o: THREE.Object3D, bone: THREE.Object3D | null, at: V3) {
    if (!bone) return;
    this.root.updateMatrixWorld(true);
    const keep = this.root.matrixWorld.clone(), bw = bone.matrixWorld;
    const want = keep.multiply(new THREE.Matrix4().makeTranslation(...at));
    const local = bw.clone().invert().multiply(want);
    local.decompose(o.position, o.quaternion, o.scale);
    bone.add(o); this.worn.push(o);
  }
  dress(o: Outfit) {
    for (const w of this.worn) { w.removeFromParent(); w.traverse((x) => (x as THREE.Mesh).geometry?.dispose()); }
    this.worn = [];
    const c = SHOP.find((x) => x.id === o.dress && x.slot === 'dress')?.color;
    dressOn.value = c ? 1 : 0; if (c) dressU.value.set(c);
    // Attach in the rest pose so hats sit straight.
    const cur = this.cur, t = this.mixer?.time ?? 0; void t;
    this.mixer.stopAllAction(); this.cur = null; this.play('idle', 0); this.mixer.update(0.001);
    const mk = (f: (b: Build) => void) => { const b = new Build(); b.hi = true; f(b); return b.mesh(); };
    const top = H * 0.985, face = 0.16;
    const HATS: Record<string, (b: Build) => void> = {
      flor: (b) => b.at([0.27, -0.14, face + 0.1], 0.5, 1, (b) => { for (let i = 0; i < 6; i++) { const a = i * 1.047; b.ball(0.075, '#ff6fa5', { p: [Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0], s: [1, 1, 0.45] }); } b.ball(0.055, '#ffd23f', { p: [0, 0, 0.03], s: [1, 1, 0.6] }); }),
      laco: (b) => b.at([0.16, 0.0, face], 0.25, 1, (b) => { for (const k of [-1, 1]) b.cone(0.13, 0.22, '#ff3f86', { p: [k * 0.12, 0, 0], r: [0, 0, k * 1.57], s: [1, 1, 0.45], c2: '#ff8ab8' }); b.ball(0.06, '#ff2f7a', { s: [1, 1, 0.7] }); }),
      festa: (b) => { b.cone(0.19, 0.42, '#8d4fe0', { p: [0, 0.18, 0], c2: '#ff6fa5' }).ball(0.065, '#ffd23f', { p: [0, 0.41, 0] }); for (let i = 0; i < 7; i++) b.ball(0.028, '#ffd23f', { p: [Math.cos(i * 0.9) * 0.14, 0.05 + (i % 3) * 0.08, Math.sin(i * 0.9) * 0.14], lo: true }); },
      gatinho: (b) => { for (const k of [-1, 1]) b.cone(0.11, 0.24, '#ff9a3c', { p: [k * 0.2, 0.05, 0.03], r: [0, 0, k * -0.3], s: [1, 1, 0.6] }).cone(0.065, 0.16, '#ffc4d4', { p: [k * 0.197, 0.04, 0.075], r: [0, 0, k * -0.3], s: [1, 1, 0.5] }); b.torus(0.3, 0.022, '#5a3a22', { p: [0, -0.16, 0.02], arc: Math.PI }); },
      pirata: (b) => b.ball(0.33, '#2a2733', { p: [0, 0.0, 0], s: [1.25, 0.45, 0.95] }).ball(0.2, '#2a2733', { p: [0, 0.13, 0.02], s: [1.5, 0.85, 0.7] }).torus(0.34, 0.025, '#ffd23f', { p: [0, 0.02, 0], r: [1.57, 0, 0], s: [1.2, 0.92, 1] }).ball(0.07, '#fff', { p: [0, 0.12, 0.16], s: [1, 1, 0.5] }),
      coroa: (b) => { b.cyl(0.2, 0.18, 0.13, '#ffd23f', { p: [0, 0.05, 0], seg: 24 }); for (let i = 0; i < 7; i++) { const a = i * 0.8976; b.cone(0.055, 0.15, '#ffd23f', { p: [Math.cos(a) * 0.17, 0.17, Math.sin(a) * 0.17], seg: 6 }).ball(0.028, ['#ff4d6a', '#3fb0ff', '#4fe08a'][i % 3], { p: [Math.cos(a) * 0.195, 0.06, Math.sin(a) * 0.195], lo: true }); } },
      unicornio: (b) => { b.cone(0.06, 0.34, '#ffd23f', { p: [0, 0.14, 0.12], r: [0.25, 0, 0], c2: '#fff3a0' }); for (const k of [-1, 1]) b.cone(0.07, 0.17, '#ffffff', { p: [k * 0.18, 0.05, 0.05], r: [0, 0, k * -0.3], s: [1, 1, 0.6] }); ['#ff8ac0', '#b07bff', '#7fd3f2', '#ffe35c'].forEach((c, i) => b.ball(0.07, c, { p: [-0.12 + i * 0.08, 0.03, 0.14], lo: true })); },
    };
    if (HATS[o.hat]) this.attach(mk(HATS[o.hat]), this.head, [0, top, 0.02]);
    const BACKS: Record<string, (b: Build) => void> = {
      mochila: (b) => b.geo(capeGeo(), '#ff3f5c', { c2: '#ff6f8a', p: [0, 0.25, -0.02] }).ball(0.045, '#ffd23f', { p: [0.11, 0.24, 0.32], lo: true }),
      asas: (b) => { for (const k of [-1, 1]) b.ball(0.3, '#bfeaff', { p: [k * 0.3, 0.16, -0.1], s: [1, 1.25, 0.08], r: [0, k * 0.35, k * -0.5], c2: '#ffffff' }).ball(0.2, '#ffc9ec', { p: [k * 0.24, -0.16, -0.1], s: [1, 1.2, 0.08], r: [0, k * 0.35, k * 0.5], c2: '#ffffff' }).ball(0.07, '#fff3a0', { p: [k * 0.33, 0.2, -0.13], s: [1, 1, 0.5], lo: true }); },
      balao: (b) => b.cyl(0.008, 0.008, 1.2, '#ffffff', { p: [0.05, 0.6, 0], seg: 5 }).ball(0.24, '#ff4d6a', { p: [0.05, 1.4, 0], s: [1, 1.18, 1] }).cone(0.05, 0.07, '#ff4d6a', { p: [0.05, 1.11, 0] }),
    };
    if (BACKS[o.back]) this.attach(mk(BACKS[o.back]), this.spine, [0, H * 0.52, -0.3]);
    this.mixer.stopAllAction(); this.cur = null; this.play(cur ?? 'idle', 0);
  }
}
function capeGeo() {
  const g = new THREE.PlaneGeometry(0.62, 0.8, 8, 8), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), t = (0.4 - y) / 0.8; P.setXYZ(i, x * (0.62 + t * 0.75), y - 0.18, -0.02 - t * 0.2 - Math.cos(x * 5) * 0.05 + Math.sin(x * 18) * 0.02 * t); }
  const n = P.count, pos = [...(P.array as Float32Array)], idx = [...g.index!.array], back: number[] = [];
  for (let i = 0; i < idx.length; i += 3) back.push(idx[i] + n, idx[i + 2] + n, idx[i + 1] + n);
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute([...pos, ...pos], 3)); o.setIndex([...idx, ...back]); o.computeVertexNormals(); return o;
}

/** Gata Tanha: the lovely face of her model + a simple body with four legs. */
export class Tanha {
  root = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); shadow = blobShadow(0.42);
  legs: THREE.Object3D[] = []; tail!: THREE.Object3D; sit!: THREE.Object3D; walkG = new THREE.Group();
  heading = 0; t = 0; ph = 0; joy = 0; still = 0; speed = 0; y = 0; vy = 0;
  async load() {
    const g = await loadModel('tanha');
    // Sitting: the full original model.
    const full = g.scene.clone(true); toon(full); full.rotation.y = -Math.PI / 2;
    const bb = new THREE.Box3().setFromObject(full), k = 0.82 / (bb.max.y - bb.min.y);
    full.scale.setScalar(k); full.position.y = -bb.min.y * k; this.sit = full;
    // Walking: cut the head out of the same mesh (everything above the collar).
    const headGeo = new THREE.Group(); full.updateMatrixWorld(true);
    full.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const geo = m.geometry, P = geo.attributes.position, I = geo.index!, v = new THREE.Vector3(), keep: number[] = [];
      const cut = 0.82 * 0.53;
      const yz = Array.from({ length: P.count }, (_, i) => { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); return [v.y, v.z]; });
      for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if ([a, b, c].every((q) => yz[q][0] > cut + (yz[q][1] < -0.02 ? 0.02 : 0))) keep.push(a, b, c); }
      const ng = new THREE.BufferGeometry(); for (const n in geo.attributes) ng.setAttribute(n, geo.attributes[n]); ng.setIndex(keep);
      const q = new THREE.Mesh(ng, m.material); q.castShadow = true; q.applyMatrix4(m.matrixWorld); headGeo.add(q);
    });
    headGeo.position.y = -0.82 * 0.56;
    this.head.add(headGeo);
    const or: Col = '#e59a4f', wh: Col = '#fff6ea';
    const mk = (f: (b: Build) => void, at: V3, p: THREE.Object3D) => { const b = new Build(); b.hi = true; f(b); const m = b.mesh(); m.position.set(...at); p.add(m); return m; };
    mk((b) => b.ball(0.19, or, { s: [0.88, 0.86, 1.35] }).ball(0.165, wh, { p: [0, -0.05, 0.1], s: [0.86, 0.82, 1.05] }).torus(0.115, 0.024, '#7a3fc0', { p: [0, 0.13, 0.2], r: [1.05, 0, 0] }).ball(0.035, '#ffd23f', { p: [0, 0.07, 0.31] }), [0, 0.32, 0], this.walkG);
    for (const [x, z] of [[-0.095, 0.15], [0.095, 0.15], [-0.095, -0.16], [0.095, -0.16]]) this.legs.push(mk((b) => b.cap(0.05, 0.13, z > 0 ? wh : or, { p: [0, -0.1, 0] }).ball(0.06, wh, { p: [0, -0.19, 0.02], s: [1, 0.65, 1.2] }), [x, 0.24, z], this.walkG));
    this.tail = mk((b) => b.tube([[0, 0, 0], [0, 0.13, -0.13], [0, 0.3, -0.13], [0, 0.42, -0.04]], 0.045, 0.04, or).ball(0.055, wh, { p: [0, 0.44, -0.02], s: [1, 1.3, 1] }), [0, 0.36, -0.23], this.walkG);
    this.head.position.set(0, 0.5, 0.2); this.walkG.add(this.head);
    this.body.add(this.walkG, this.sit); this.root.add(this.body); this.sit.visible = false;
  }
  cheer() { this.joy = 1.3; }
  update(dt: number) {
    this.t += dt; this.joy = Math.max(0, this.joy - dt);
    this.still = this.speed > 0.3 ? 0 : this.still + dt;
    const sitting = this.still > 1.1; this.sit.visible = sitting; this.walkG.visible = !sitting;
    this.ph += dt * (this.speed > 0.3 ? 8 + this.speed * 1.6 : 0);
    const w = this.speed > 0.3 ? 1 : 0;
    this.legs.forEach((l, i) => { l.rotation.x = Math.sin(this.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.75 * w; });
    this.tail.rotation.x = Math.sin(this.t * 3) * 0.12; this.tail.rotation.z = Math.sin(this.t * 2.2) * 0.25;
    this.head.rotation.z = Math.sin(this.ph * 0.5) * 0.05 * w;
    const hop = this.joy > 0 ? Math.abs(Math.sin(this.joy * 11)) * 0.4 : 0, br = 1 + Math.sin(this.t * 3) * 0.012;
    this.body.position.y = hop + Math.abs(Math.sin(this.ph)) * 0.04 * w; this.body.scale.set(1 / br, br, 1 / br);
  }
}

export class Boat {
  root = new THREE.Group(); sway = new THREE.Group(); seat = new THREE.Object3D(); seatCat = new THREE.Object3D(); seatPal = new THREE.Object3D();
  heading = 0; speed = 0; private sail: THREE.Mesh | null = null;
  constructor() {
    const b = new Build(); b.hi = true;
    const hull = () => { const s = new THREE.Shape(); s.moveTo(0, 2.2); s.bezierCurveTo(1.15, 1.3, 1.15, -0.9, 0.78, -1.75); s.lineTo(-0.78, -1.75); s.bezierCurveTo(-1.15, -0.9, -1.15, 1.3, 0, 2.2); return s; };
    b.ext('bh', hull, 0.7, '#b9773f', { p: [0, 0.18, 0], r: [Math.PI / 2, 0, 0], bevel: 0.14, c2: '#d79a55' });
    b.ext('bh2', hull, 0.12, '#8d4fe0', { p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0], s: [1.07, 1.05, 1], bevel: 0.05 });
    b.ext('bh3', hull, 0.1, '#7a4a28', { p: [0, 0.6, 0], r: [Math.PI / 2, 0, 0], s: [1.05, 1.04, 1], bevel: 0.05 });
    b.ext('bh4', hull, 0.06, '#e6b577', { p: [0, 0.64, 0], r: [Math.PI / 2, 0, 0], s: [0.86, 0.88, 1], bevel: 0 });
    for (const z of [-1, 0.1]) b.box(1.7, 0.1, 0.42, '#c98f55', { p: [0, 0.86, z] });
    b.cyl(0.07, 0.09, 4.1, '#8f5f35', { p: [0, 2.6, 0.85] }).cyl(0.045, 0.045, 2.4, '#8f5f35', { p: [0, 1.35, -0.25], r: [Math.PI / 2, 0, 0] }).ball(0.12, '#ffd23f', { p: [0, 4.7, 0.85] });
    b.torus(0.26, 0.085, '#ff5757', { p: [1.02, 0.6, -0.6], r: [0, Math.PI / 2 - 0.12, 0] }).torus(0.262, 0.08, '#ffffff', { p: [1.03, 0.6, -0.6], r: [0.4, Math.PI / 2 - 0.12, 0], arc: 0.7 });
    b.box(0.6, 0.36, 0.03, '#ff5d8f', { p: [0, 4.52, 0.52], r: [0, Math.PI / 2, 0], sway: 0.25 });
    this.sway.add(b.mesh()); this.root.add(this.sway);
    this.seat.position.set(0, 0.7, -0.85); this.seatCat.position.set(0.1, 0.68, 1.35); this.seatPal.position.set(-0.45, 0.68, 0.25);
    this.sway.add(this.seat, this.seatCat, this.seatPal);
    this.setSail('');
  }
  setSail(id: string) {
    this.sail?.geometry.dispose(); this.sail?.removeFromParent();
    const c = SHOP.find((x) => x.id === id && x.slot === 'sail')?.color, b = new Build();
    const tri = (y0: number, y1: number, col: Col) => { // slice of the triangular sail
      const w = (y: number) => 2.15 * (1 - (y - 1.4) / 3), n = 6, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= n; i++) for (const y of [y0, y1]) { const t = i / n; pos.push(Math.sin(t * Math.PI) * 0.3 * (w(y) / 2.15), y, 0.78 - t * w(y)); }
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx.slice(0)); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0.55, 0.55, 0.35); b.geo(g, col, { sway: 0.05 });
    };
    if (c === 'rainbow') ['#ff4d4d', '#ff9a2e', '#ffd93b', '#4fc85a', '#3f8fe0', '#9a5be0'].forEach((k, i) => tri(1.42 + i * 0.49, 1.42 + (i + 1) * 0.49, k)); else tri(1.42, 4.36, c ?? '#fffaf0');
    for (const s of [0.32, -0.02]) b.ext('star5', starShape, 0.02, c ? '#ffffff' : '#ffc928', { p: [s, 2.35, 0.02], r: [0, Math.PI / 2, 0], s: 0.42, bevel: 0.01 });
    this.sail = b.mesh(); this.sway.add(this.sail);
  }
  bob(t: number, dt: number, turn = 0) {
    this.sway.position.y = Math.sin(t * 1.7) * 0.07 - 0.12; this.sway.rotation.z = Math.sin(t * 1.3) * 0.045 - turn * 0.22; this.sway.rotation.x = Math.sin(t * 1.6) * 0.035 - this.speed * 0.004; void dt;
  }
}
void sailGeo;
