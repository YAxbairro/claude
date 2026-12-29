// Yuna and Tanha: hand-made motion on clean rigs. Feet are placed with IK, so they never slide.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadScene } from './models.ts';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, TAU = Math.PI * 2;
const ease = (t: number) => t * t * (3 - 2 * t);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Damped spring for things that trail behind: hair, backpack, tail. */
class Spring {
  v = 0; x = 0;
  constructor(private k: number, private d: number) {}
  step(target: number, dt: number) { this.v += ((target - this.x) * this.k - this.v * this.d) * dt; this.x += this.v * dt; return this.x; }
}

class Rig {
  bones: Record<string, THREE.Bone> = {};
  private rest: Record<string, THREE.Quaternion> = {};
  /** rest offset of each bone from its parent, in model axes */
  off: Record<string, THREE.Vector3> = {};
  private base: Record<string, THREE.Vector3> = {};
  constructor(root: THREE.Object3D) {
    root.updateMatrixWorld(true);
    root.traverse((o) => { if ((o as THREE.Bone).isBone) { this.bones[o.name] = o as THREE.Bone; this.rest[o.name] = o.quaternion.clone(); this.base[o.name] = o.position.clone(); } });
    const a = V(), b = V();
    for (const [n, o] of Object.entries(this.bones)) { o.getWorldPosition(a); (o.parent as THREE.Object3D).getWorldPosition(b); this.off[n] = a.clone().sub(b); }
  }
  /** Rotation in model axes: bones all point up at rest, so only the root carries an axis change. */
  set(n: string, q: THREE.Quaternion) { this.bones[n].quaternion.copy(this.rest[n]).multiply(q); }
  move(n: string, x: number, y: number, z: number) { this.bones[n].position.copy(this.base[n]).add(tv.set(x, y, z)); }
}
const tv = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), e1 = new THREE.Euler();
const rot = (x: number, y = 0, z = 0) => q1.setFromEuler(e1.set(x, y, z, 'YXZ'));

/** Two-bone IK. `t` is the end point relative to the upper joint, `bend` the way the middle joint points. */
function ik(r: Rig, up: string, lo: string, end: string, t: THREE.Vector3, bend: THREE.Vector3, inv: THREE.Quaternion, endRot: THREE.Quaternion | null) {
  const u = r.off[lo], l = r.off[end], a = u.length(), b = l.length();
  const d = clamp(t.length(), Math.abs(a - b) + .01, (a + b) * .999), dir = t.clone().normalize();
  const k = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), s = Math.sqrt(1 - k * k);
  const side = bend.clone().addScaledVector(dir, -bend.dot(dir)).normalize();
  const kn = dir.clone().multiplyScalar(k * a).addScaledVector(side, s * a), sh = dir.multiplyScalar(d).sub(kn);
  q2.setFromUnitVectors(u.clone().normalize(), kn.normalize());
  r.set(up, q1.copy(inv).multiply(q2));
  q3.setFromUnitVectors(l.clone().normalize(), sh.normalize());
  r.set(lo, q1.copy(q2).invert().multiply(q3));
  if (endRot) r.set(end, q1.copy(q3).invert().multiply(endRot));
}

export type Mood = 'none' | 'wave' | 'cheer' | 'think' | 'point' | 'sit' | 'talk';

export abstract class Actor {
  group = new THREE.Group();
  /** squash and stretch, and turning, happen on this inner node */
  body = new THREE.Group();
  mood: Mood = 'none';
  protected moodT = 0; protected moodW = 0; protected cur: Mood = 'none';
  protected t = Math.random() * 9; protected phase = 0; protected sp = 0;
  heading = 0; protected turn = 0;
  /** height above ground while hopping */
  air = 0; private vy = 0; protected squash = new Spring(260, 17); private crouch = 0; private pending = 0;
  look: THREE.Vector3 | null = null;
  protected lookY = 0; protected lookX = 0;
  constructor() { this.group.add(this.body); }
  act(m: Mood) { if (m !== this.mood) { this.mood = m; } }
  jump(power = 2.0) { if (this.air <= 0 && !this.pending) { this.pending = power; this.crouch = .11; } }
  get grounded() { return this.air <= 0 && !this.pending; }
  /** speed in world units a second, heading in radians */
  update(dt: number, speed: number, heading: number) {
    dt = Math.min(dt, .05); this.t += dt;
    this.sp = lerp(this.sp, speed, 1 - Math.exp(-9 * dt));
    const dh = wrap(heading - this.heading), st = dh * (1 - Math.exp(-10 * dt));
    this.heading += st; this.turn = lerp(this.turn, clamp(st / Math.max(dt, .001), -5, 5), 1 - Math.exp(-8 * dt));
    this.group.rotation.y = this.heading;
    if (this.pending) { this.crouch -= dt; this.squash.step(-.16, dt); if (this.crouch <= 0) { this.vy = this.pending; this.pending = 0; this.air = .001; this.squash.v = 3; } }
    else if (this.air > 0) { this.vy -= 9.5 * dt; this.air += this.vy * dt; this.squash.step(clamp(this.vy * .03, -.05, .08), dt); if (this.air <= 0) { this.air = 0; this.squash.v = -2.4; } }
    else this.squash.step(0, dt);
    const s = clamp(this.squash.x, -.2, .2); this.body.scale.set(1 - s * .55, 1 + s, 1 - s * .55); this.body.position.y = this.air;
    if (this.cur !== this.mood) { this.moodW -= dt * 6; if (this.moodW <= 0) { this.cur = this.mood; this.moodT = 0; this.moodW = 0; } }
    else this.moodW = Math.min(1, this.moodW + dt * 5);
    this.moodT += dt;
    let ly = 0, lx = 0;
    if (this.look) { tv.copy(this.look).sub(this.group.position); ly = clamp(wrap(Math.atan2(tv.x, tv.z) - this.heading), -.9, .9); lx = clamp(-Math.atan2(tv.y - .75, Math.hypot(tv.x, tv.z)), -.4, .35); if (Math.abs(wrap(Math.atan2(tv.x, tv.z) - this.heading)) > 2) ly = 0; }
    this.lookY = lerp(this.lookY, ly, 1 - Math.exp(-6 * dt)); this.lookX = lerp(this.lookX, lx, 1 - Math.exp(-6 * dt));
    this.pose(dt);
  }
  protected abstract pose(dt: number): void;
}

function prep(root: THREE.Object3D, tint: number) {
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh; if (!m.isMesh) return;
    m.frustumCulled = false; const s = m.material as THREE.MeshStandardMaterial;
    const n = new THREE.MeshStandardMaterial({ map: s.map, vertexColors: !!m.geometry.attributes.color, roughness: .82, metalness: 0 });
    if (n.map) { n.map.anisotropy = 4; } n.color.setScalar(tint); m.material = n; m.castShadow = true;
  });
}

export class Yuna extends Actor {
  private r!: Rig; private hairX = new Spring(120, 9); private hairZ = new Spring(120, 9); private pack = new Spring(170, 11); private lastBob = 0;
  constructor(root: THREE.Object3D) { super(); prep(root, 1.0); this.body.add(root); this.r = new Rig(root); }
  protected pose(dt: number) {
    const r = this.r, run = clamp((this.sp - 1.0) / 1.3, 0, 1), go = clamp(this.sp / .5, 0, 1), air = clamp(this.air / .22, 0, 1);
    const stance = lerp(.6, .36, run), stride = lerp(lerp(.12, .25, clamp(this.sp / 1.0, 0, 1)), .30, run);
    // cadence follows real speed: the planted foot travels backwards exactly as fast as the body goes forward
    this.phase = (this.phase + (this.sp * stance / Math.max(stride, .05)) * dt) % 1;
    const p = this.phase * TAU, w = this.cur === 'none' ? 0 : this.moodW, m = this.cur, mt = this.moodT, sit = m === 'sit' ? w : 0;
    const breathe = Math.sin(this.t * 1.9);
    // hips
    const bob = go * lerp(Math.cos(p * 2 + .4) * .012, -Math.cos(p * 2 + 1.2) * .03 + .01, run), sway = -Math.sin(p + .5) * lerp(.014, .005, run) * go + Math.sin(this.t * .8) * .006 * (1 - go);
    const cheer = m === 'cheer' ? w : 0, bounce = cheer * Math.abs(Math.sin(mt * 6.2)) * .05;
    const hy = bob - .012 * go - .02 * run + breathe * .0015 + bounce - sit * .2, hz = lerp(0, .012, run);
    const yaw = Math.sin(p) * lerp(.10, .16, run) * go, roll = Math.sin(p + .5) * .045 * go * (1 - run * .5), lean = lerp(.035 * go, .19, run) + air * .05;
    const bank = clamp(-this.turn * .045, -.14, .14) * go;
    r.move('hips', sway, hy, hz);
    const hip = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean * .35, yaw, roll + bank, 'YXZ')); r.set('hips', hip);
    r.set('spine', rot(lean * .35 + breathe * .008 - sit * .05, -yaw * .8, -roll * .7)); r.set('chest', rot(lean * .3 + breathe * .012, -yaw * 1.1, -roll * .5));
    const talk = m === 'talk' ? w : 0, think = m === 'think' ? w : 0, nod = talk * Math.sin(mt * 7) * .06;
    r.set('head', rot(-lean * .75 + this.lookX + nod - breathe * .008 + Math.cos(p * 2) * .02 * go + cheer * -.12, yaw * .8 + this.lookY + Math.sin(this.t * .55) * .07 * (1 - go), -bank * .6 + Math.sin(this.t * .9) * .025 * (1 - go) + think * .13 + talk * Math.sin(mt * 3.1) * .05));
    // hair and backpack trail behind the body
    const up = (hy + this.air - this.lastBob) / Math.max(dt, .004); this.lastBob = hy + this.air;
    this.hairX.step(clamp(-this.sp * .035 + up * .10, -.2, .2), dt); this.hairZ.step(clamp(this.turn * .03 - sway * 2.4, -.14, .14), dt); this.pack.step(clamp(up * .16, -.16, .16), dt);
    r.set('hair', rot(this.hairX.x, 0, this.hairZ.x)); r.set('pack', rot(-this.pack.x * .6, 0, Math.sin(p) * .03 * go)); r.move('pack', 0, -this.pack.x * .05, 0);
    // legs
    const inv = hip.clone().invert();
    for (const [k, s, o] of [['L', 1, 0], ['R', -1, .5]] as const) {
      const f = (this.phase + o) % 1; let fz: number, fy = 0, pitch = 0;
      if (f < stance) { const a = f / stance; fz = lerp(stride / 2, -stride / 2, a); pitch = a < .18 ? -lerp(lerp(.32, .05, run), 0, a / .18) : a > .66 ? lerp(0, lerp(.55, .8, run), (a - .66) / .34) : 0; fy = a > .66 ? ((a - .66) / .34) ** 2 * lerp(.035, .055, run) : 0; }
      else { const a = (f - stance) / (1 - stance), b = ease(a); fz = lerp(-stride / 2, stride / 2, b) - run * Math.sin(a * Math.PI) * .03; fy = Math.sin(a * Math.PI) * lerp(.05, .13, run) + (1 - a) ** 3 * lerp(.035, .055, run); pitch = lerp(lerp(.55, .8, run), -lerp(.32, .05, run), b) + Math.sin(a * Math.PI) * run * .5; }
      fz *= go; fy *= go; pitch *= go;
      // rest stance, ankle height .085 above the sole
      const an = V(s * lerp(.066, .05, go), .085 + fy, -.012 + fz + (s > 0 ? .012 : -.012) * (1 - go));
      if (cheer) an.y += Math.max(0, Math.sin(mt * 6.2 + (s > 0 ? 0 : Math.PI))) * .05 * cheer;
      if (air) { an.lerp(V(s * .06, .17 + (s > 0 ? .05 : 0), s > 0 ? .09 : -.09), air); pitch = lerp(pitch, s > 0 ? .1 : .7, air); }
      if (sit) { an.lerp(V(s * .075, .205, .25), sit); pitch *= 1 - sit; }
      const jt = r.off['leg' + k].clone().applyQuaternion(hip).add(V(sway, .39 + hy, hz)); an.sub(jt);
      ik(r, 'leg' + k, 'shin' + k, 'foot' + k, an, V(s * .10, sit * 1.2, 1), inv, new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, s * .10 * (1 - run), 0)));
    }
    // arms: relaxed at the sides, elbows fold more the faster she goes
    for (const [k, s] of [['L', 1], ['R', -1]] as const) {
      const sw = Math.sin(p + (s > 0 ? .15 : Math.PI + .15)) * lerp(.52, .95, run) * go;
      // angles: down = 1 is hanging, swing forward/back, elbow bend
      let out = lerp(.24, .30, run) + breathe * .012 * (1 - go) + air * .95, sq = sw - run * .12, el = lerp(.22 + Math.max(0, sw) * .35, 1.45, run) * go + .22 * (1 - go), tw = 0, wr = 0;
      if (w && m === 'wave' && s < 0) { out = lerp(out, 1.75, w); el = lerp(el, 1.15, w); tw = w * (.35 + Math.sin(mt * 9) * .42); sq *= 1 - w; }
      if (cheer) { out = lerp(out, 1.95 + Math.sin(mt * 6.2) * .2, w); el = lerp(el, .55, w); sq *= 1 - w; tw = .1 * w; }
      if (think && s > 0) { out = lerp(out, .28, w); sq = lerp(sq, .75, w); el = lerp(el, 2.1, w); }
      if (m === 'point' && w && s < 0) { out = lerp(out, .35, w); sq = lerp(sq, 1.35, w); el = lerp(el, .05, w); }
      if (talk) { sq += (.4 + Math.sin(mt * 4 + s) * .22) * w; el = lerp(el, 1.1, w); wr = Math.sin(mt * 5 + s) * .25 * w; }
      if (sit) { sq = lerp(sq, .55, sit); el = lerp(el, .6, sit); out = lerp(out, .2, sit); }
      const d = V(s * Math.sin(out), -Math.cos(out) * Math.cos(sq), Math.cos(out) * Math.sin(sq) + (out > 1.3 ? .38 : 0) * clamp((out - 1.3) * 3, 0, 1)).normalize();
      const u = r.off['fore' + k], l = r.off['hand' + k];
      const qa = new THREE.Quaternion().setFromUnitVectors(u.clone().normalize(), d);
      // forearm folds forward for a relaxed arm, and up/inward for a raised one
      const fwd = out > 1.3 ? V(-s * .55 + tw * s * -1.6, 1, .15) : V(-s * .28, .12, 1); fwd.addScaledVector(d, -fwd.dot(d)).normalize();
      const fd = d.clone().multiplyScalar(Math.cos(el)).addScaledVector(fwd, Math.sin(el)); if (out > 1.3 && tw) fd.x += s * -tw * .5; fd.normalize();
      const qb = new THREE.Quaternion().setFromUnitVectors(l.clone().normalize(), fd);
      r.set('arm' + k, qa); r.set('fore' + k, qa.clone().invert().multiply(qb)); r.set('hand' + k, rot(wr, 0, -s * .1));
    }
  }
}

export class Tanha extends Actor {
  private r!: Rig; private tail = [0, 0, 0, 0].map((_, i) => new Spring(90 - i * 12, 9)); private up = new Spring(140, 9);
  constructor(root: THREE.Object3D) { super(); prep(root, 1.0); this.body.add(root); this.r = new Rig(root); }
  protected pose(dt: number) {
    const r = this.r, run = clamp((this.sp - 1.6) / 2.2, 0, 1), go = clamp(this.sp / .5, 0, 1), air = clamp(this.air / .2, 0, 1), sit = this.cur === 'sit' ? this.moodW : 0, cheer = this.cur === 'cheer' ? this.moodW : 0;
    const stance = lerp(.62, .42, run), stride = lerp(.16, .30, clamp(this.sp / 2.4, 0, 1)); this.phase = (this.phase + this.sp * stance / stride * dt) % 1;
    const p = this.phase * TAU, br = Math.sin(this.t * 2.2);
    const bob = go * (Math.cos(p * 2) * .008 + run * Math.sin(p) * .02), hopY = cheer * Math.abs(Math.sin(this.moodT * 6)) * .05;
    const pitch = run * Math.sin(p + .6) * .10 * go - sit * .55 - air * .12;
    const hipP = V(0, .30 + bob + hopY - sit * .13, -.14), hip = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, 0, Math.sin(p) * .03 * go)); r.move('hips', 0, bob + hopY - sit * .13, 0); r.set('hips', hip);
    const chQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(sit * .08 - run * Math.sin(p + .6) * .08 * go + br * .006, clamp(this.turn * .06, -.2, .2), -Math.sin(p) * .04 * go)); r.set('chest', chQ);
    const chW = hip.clone().multiply(chQ), chP = r.off['chest'].clone().applyQuaternion(hip).add(hipP);
    r.set('head', rot(-pitch - sit * .08 + this.lookX * .7 + Math.cos(p * 2 + .6) * .025 * go + br * .012, this.lookY + Math.sin(this.t * .7) * .12 * (1 - go), Math.sin(this.t * .5) * .07 * (1 - go) + cheer * Math.sin(this.moodT * 6) * .1));
    this.up.step(clamp(this.sp * .05, 0, .22), dt);
    for (let i = 0; i < 4; i++) { const wv = Math.sin(this.t * (2.1 + go * 1.6) - i * .75) * (.12 + i * .05); this.tail[i].step(wv - this.turn * .035, dt); r.set('tail' + i, rot(-this.up.x * (i ? .5 : 1) + (i ? 0 : -pitch * .8), 0, this.tail[i].x)); }
    for (const [k, s, o] of [['fL', 1, .25], ['fR', -1, .75], ['bL', 1, 0], ['bR', -1, .5]] as const) {
      const fr = k[0] === 'f', off = lerp(o, fr ? (s > 0 ? .55 : .65) : (s > 0 ? .02 : .12), run), f = (this.phase + off) % 1; let fz: number, fy = 0, pt = 0;
      if (f < stance) fz = lerp(stride / 2, -stride / 2, f / stance); else { const a = (f - stance) / (1 - stance); fz = lerp(-stride / 2, stride / 2, ease(a)); fy = Math.sin(a * Math.PI) * lerp(.045, .085, run); pt = Math.sin(a * Math.PI) * .6; }
      const rest = r.off['up' + k].clone().add(r.off['lo' + k]).add(r.off['ft' + k]).add(fr ? r.off['chest'] : V()).add(V(0, .30, -.14));
      const t = V(rest.x, rest.y + fy * go, rest.z + fz * go + (fr ? sit * -.075 : sit * .13));
      if (air) t.add(V(0, .12, fr ? .07 : -.08).multiplyScalar(air));
      if (hopY) t.y += hopY * .7;
      const jt = fr ? r.off['up' + k].clone().applyQuaternion(chW).add(chP) : r.off['up' + k].clone().applyQuaternion(hip).add(hipP);
      ik(r, 'up' + k, 'lo' + k, 'ft' + k, t.sub(jt), V(0, 0, fr ? .4 : 1), (fr ? chW : hip).clone().invert(), new THREE.Quaternion().setFromAxisAngle(X, pt * go));
    }
  }
}
void Y; void Z;

export async function loadActor(name: string) { return SkeletonUtils.clone(await loadScene(name)); }
