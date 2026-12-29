// Chibi animals: a big head, a round body and data-driven features. Body, head,
// legs, arms/wings and tail are separate meshes so they can be animated in code.
import * as THREE from 'three';
import { Build, toyMaterial, type Col, type V3 } from './kit.ts';

export type Spec = {
  c: Col; belly?: Col; dark?: Col;
  legs?: 0 | 2 | 4 | 8;
  ears?: 'cat' | 'dog' | 'bunny' | 'round' | 'pig' | 'horse' | 'big' | 'tuft';
  face?: 'muzzle' | 'beak' | 'duck' | 'hook' | 'pig' | 'trunk' | 'long' | 'none';
  tail?: 'thin' | 'fluff' | 'puff' | 'curl' | 'fan' | 'dino' | 'fish';
  horn?: 'uni' | 'cow' | 'giraffe' | 'antenna' | 'crest' | 'spikes' | 'comb';
  mark?: 'spots' | 'stripes' | 'mask' | 'panda' | 'shell' | 'mane' | 'hair' | 'bee' | 'hedgehog' | 'rainbow';
  wings?: Col; robot?: boolean; claws?: boolean; hat?: 'chef' | 'detective' | 'pirate' | 'crown' | 'bow' | 'glasses' | 'party';
  neck?: number; s?: number; iris?: Col; fly?: boolean;
};

export const SPECS: Record<string, Spec> = {
  avo: { c: '#7fbf6a', belly: '#e8efb0', legs: 4, face: 'none', mark: 'shell', hat: 'glasses', tail: 'thin', s: 1.15, iris: '#4a3a2a' },
  polly: { c: '#ff4d4d', belly: '#ffd23f', legs: 2, face: 'hook', wings: '#3f8fe0', tail: 'fan', horn: 'crest', s: 0.95, fly: true },
  camaleao: { c: '#6fd06a', belly: '#d6f59a', legs: 4, face: 'none', tail: 'curl', mark: 'rainbow', horn: 'crest' },
  ourico: { c: '#f3d2a8', belly: '#fff0dc', dark: '#8a5a3a', legs: 4, ears: 'round', face: 'muzzle', mark: 'hedgehog' },
  macaco: { c: '#a8693c', belly: '#f6d2a4', legs: 2, ears: 'big', face: 'muzzle', tail: 'curl' },
  coruja: { c: '#a57a52', belly: '#f6e2c2', legs: 2, ears: 'tuft', face: 'beak', wings: '#8a5f3a', iris: '#e89a1a', fly: true },
  vaca: { c: '#ffffff', belly: '#ffffff', dark: '#3a3540', legs: 4, ears: 'dog', face: 'pig', horn: 'cow', mark: 'spots', tail: 'thin' },
  porco: { c: '#ffb0c4', belly: '#ffd2de', legs: 4, ears: 'pig', face: 'pig', tail: 'curl' },
  coelho: { c: '#ffffff', belly: '#ffeef4', legs: 2, ears: 'bunny', face: 'muzzle', tail: 'puff' },
  cao: { c: '#d99a5a', belly: '#fff0da', dark: '#8a5230', legs: 4, ears: 'dog', face: 'muzzle', tail: 'thin' },
  caranguejo: { c: '#ff5a3c', belly: '#ffb59a', legs: 8, face: 'none', claws: true },
  polvo: { c: '#b06be8', belly: '#e0b8ff', legs: 8, face: 'none', hat: 'bow' },
  pinguim: { c: '#35415c', belly: '#ffffff', legs: 2, face: 'duck', wings: '#35415c' },
  rato: { c: '#b9bfcc', belly: '#f2f4f8', legs: 2, ears: 'big', face: 'muzzle', tail: 'thin', hat: 'chef', s: 0.9 },
  passaro: { c: '#4fb4f5', belly: '#eafaff', legs: 2, face: 'beak', wings: '#2f86e8', tail: 'fan', horn: 'crest', fly: true, s: 0.9 },
  abelha: { c: '#ffc928', belly: '#fff0b8', dark: '#3a3028', legs: 2, face: 'none', mark: 'bee', wings: '#e2f6ff', horn: 'antenna', fly: true, s: 0.9 },
  zebra: { c: '#ffffff', belly: '#ffffff', dark: '#33303c', legs: 4, ears: 'horse', face: 'long', mark: 'stripes', tail: 'thin' },
  unicornio: { c: '#ffffff', belly: '#fff4fb', legs: 4, ears: 'horse', face: 'long', horn: 'uni', mark: 'hair', tail: 'fluff', iris: '#9a5be0' },
  raposa: { c: '#ff8a3c', belly: '#fff3e4', dark: '#5a3424', legs: 4, ears: 'cat', face: 'muzzle', tail: 'fluff' },
  gatinho: { c: '#8f96a8', belly: '#f2f4f8', legs: 4, ears: 'cat', face: 'muzzle', tail: 'thin', mark: 'stripes', dark: '#6a7184', iris: '#4fae4a' },
  alien: { c: '#8fe05a', belly: '#d8ffb0', legs: 2, face: 'none', horn: 'antenna', iris: '#7a3fc0' },
  leao: { c: '#ffc04a', belly: '#fff0cc', dark: '#c9701f', legs: 4, ears: 'round', face: 'muzzle', mark: 'mane', tail: 'thin', hat: 'crown' },
  sapo: { c: '#5fc94a', belly: '#e6ffb8', legs: 4, face: 'none', s: 0.95, iris: '#e8a01a' },
  elefante: { c: '#9fb4d0', belly: '#d2deee', legs: 4, ears: 'big', face: 'trunk', tail: 'thin' },
  panda: { c: '#ffffff', belly: '#ffffff', dark: '#33303c', legs: 4, ears: 'round', face: 'muzzle', mark: 'panda', tail: 'puff' },
  urso: { c: '#b0733f', belly: '#ecc896', legs: 4, ears: 'round', face: 'muzzle', tail: 'puff' },
  flamingo: { c: '#ff86b4', belly: '#ffc4dc', legs: 2, face: 'duck', wings: '#ff5c9a', neck: 0.75, tail: 'puff' },
  koala: { c: '#a4adbd', belly: '#eef1f6', legs: 4, ears: 'big', face: 'muzzle', dark: '#3a3540' },
  esquilo: { c: '#c9702f', belly: '#ffe9cc', legs: 2, ears: 'cat', face: 'muzzle', tail: 'fluff' },
  girafa: { c: '#ffcb45', belly: '#fff0bf', dark: '#c47a28', legs: 4, ears: 'horse', face: 'long', horn: 'giraffe', mark: 'spots', neck: 0.85, tail: 'thin' },
  robo: { c: '#7fd0e8', belly: '#ffffff', legs: 2, face: 'none', robot: true, horn: 'antenna' },
  galo: { c: '#ffffff', belly: '#fff6e0', legs: 2, face: 'beak', wings: '#ff9a2e', tail: 'fan', horn: 'comb' },
  corgi: { c: '#e8953f', belly: '#ffffff', legs: 4, ears: 'cat', face: 'muzzle', tail: 'puff', hat: 'crown' },
  dino: { c: '#58c08a', belly: '#e2f7b4', legs: 2, face: 'long', tail: 'dino', horn: 'spikes', dark: '#ff8a3c' },
  guaxinim: { c: '#9aa0ae', belly: '#e6e9ef', dark: '#3f4350', legs: 4, ears: 'cat', face: 'muzzle', mark: 'mask', tail: 'fluff', hat: 'detective' },
  dragao: { c: '#e8503f', belly: '#ffd98a', legs: 2, face: 'long', tail: 'dino', horn: 'spikes', dark: '#ffb31a', wings: '#ffb31a' },
  foca: { c: '#8aa4c2', belly: '#dfe9f4', legs: 0, face: 'muzzle', tail: 'fish', hat: 'pirate' },
};

export class Critter {
  root = new THREE.Group();
  body = new THREE.Group();
  head = new THREE.Group();
  legs: THREE.Object3D[] = [];
  arms: THREE.Object3D[] = [];
  tail: THREE.Object3D | null = null;
  heading = 0; t = Math.random() * 9; happy = 0; walk = 0; talk = 0;
  height: number;
  constructor(public kind: string) {
    const S = SPECS[kind];
    const q = S.s ?? 1, neck = S.neck ?? 0, four = S.legs === 4, belly = S.belly ?? S.c, dark = S.dark ?? '#4a3a34';
    const legH = S.legs === 8 || S.legs === 0 ? 0.12 : 0.34;
    const mk = (f: (b: Build) => void, at: V3, parent: THREE.Object3D) => { const b = new Build(); b.hi = true; f(b); const m = b.mesh(); m.position.set(...at); parent.add(m); return m; };
    // ── body
    mk((b) => {
      const w = four ? 0.4 : 0.38;
      b.ball(w, S.c, { s: four ? [0.95, 0.88, 1.22] : [1, 1.12, 0.92] });
      b.ball(w * 0.86, belly, { p: four ? [0, -0.05, 0.2] : [0, -0.03, 0.12], s: four ? [0.86, 0.85, 0.95] : [0.86, 1, 0.86] });
      if (neck) b.tube([[0, 0.15, four ? 0.32 : 0.1], [0, 0.4 + neck * 0.5, four ? 0.42 : 0.16], [0, 0.42 + neck, four ? 0.46 : 0.12]], 0.17, 0.13, S.c);
      if (S.mark === 'shell') { b.ball(0.52, '#8a6a3c', { p: [0, 0.12, -0.08], s: [1.02, 0.78, 1.15], c2: '#b98f4f' }).torus(0.47, 0.07, '#e0c07a', { p: [0, -0.02, -0.08], r: [Math.PI / 2, 0, 0], s: [1, 1.12, 1] }); for (const [x, z] of [[0, 0], [0.26, 0.2], [-0.26, 0.2], [0.27, -0.25], [-0.27, -0.25], [0, 0.36], [0, -0.42]]) b.cyl(0.11, 0.13, 0.05, '#d3ab62', { p: [x, 0.52 - (x * x + z * z) * 1.05, z - 0.08], r: [z * 1.1, 0, -x * 1.3], seg: 6 }); }
      if (S.mark === 'spots') for (const p of [[0.33, 0.12, 0.1], [-0.35, 0.05, -0.12], [0.15, 0.3, -0.25], [-0.16, 0.31, 0.12], [0.34, -0.02, -0.28]] as V3[]) b.ball(0.12, dark, { p, s: [0.75, 0.8, 1], lo: true });
      if (S.mark === 'stripes') for (let i = 0; i < 4; i++) b.torus(0.385 - Math.abs(i - 1.5) * 0.03, 0.028, dark, { p: [0, 0, -0.3 + i * 0.17], s: [0.98, 0.92, 1] });
      if (S.mark === 'bee') for (let i = 0; i < 2; i++) b.torus(0.385 - i * 0.02, 0.055, dark, { p: [0, 0.06 - i * 0.22, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.93, 1] });
      if (S.mark === 'panda') b.ball(0.405, dark, { p: [0, 0.03, 0.2], s: [0.98, 0.86, 0.5] });
      if (S.mark === 'hedgehog') for (let i = 0; i < 46; i++) { const a = i * 2.4, y = (i / 46) * 1.5 - 0.35; const k = Math.sqrt(Math.max(0, 1 - y * y * 0.6)); const v = new THREE.Vector3(Math.cos(a) * k, y * 0.9, -Math.abs(Math.sin(a) * k) * 1.1 + 0.12).normalize(); b.cone(0.07, 0.24, dark, { p: [v.x * 0.43, v.y * 0.4, v.z * 0.52], r: [Math.acos(v.y) * Math.sign(1), Math.atan2(v.x, v.z), 0], c2: '#e0b080', seg: 5 }); }
      if (S.mark === 'rainbow') ['#ff5c7a', '#ffb31a', '#ffe35c', '#4fb8f5', '#b07bff'].forEach((c, i) => b.torus(0.395 - Math.abs(i - 2) * 0.022, 0.032, c, { p: [0, 0, -0.32 + i * 0.16], s: [0.98, 0.92, 1] }));
      if (S.robot) b.box(0.62, 0.62, 0.52, S.c, { round: 0.12 }).box(0.4, 0.32, 0.06, '#fff', { p: [0, 0.02, 0.27] }).ball(0.05, '#ff4d4d', { p: [-0.1, 0.06, 0.31], lo: true }).ball(0.05, '#4fc85a', { p: [0.1, 0.06, 0.31], lo: true });
      if (S.horn === 'spikes') for (let i = 0; i < 3; i++) b.cone(0.1, 0.22, dark, { p: [0, 0.32 - i * 0.2, -0.3 - i * 0.06], r: [-0.9 - i * 0.3, 0, 0], seg: 5 });
    }, [0, legH + 0.3, 0], this.body);

    // ── head
    const hy = legH + (four ? 0.82 : 0.98) + neck, hz = four ? 0.42 : 0.04;
    this.head.position.set(0, hy, hz);
    this.body.add(this.head);
    mk((b) => {
      const R = 0.46;
      if (S.robot) b.box(0.95, 0.75, 0.75, '#ffffff', { round: 0.2 }).box(0.78, 0.5, 0.06, '#26364f', { p: [0, 0, 0.37], round: 0.03 });
      else b.ball(R, S.c, { s: [1.06, 0.96, 0.98] });
      if (S.mark === 'mane') { for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; b.ball(0.19, i % 2 ? dark : '#e08a2c', { p: [Math.cos(a) * 0.46, Math.sin(a) * 0.44, -0.12], s: [1, 1, 0.8], lo: true }); } }
      if (S.mark === 'spots' && S.horn !== 'giraffe') b.ball(0.2, dark, { p: [0.24, 0.16, 0.24], s: [1, 1.1, 0.75] });
      if (S.mark === 'spots' && S.horn === 'giraffe') for (const p of [[0.36, 0.2, 0], [-0.36, 0.1, -0.1], [0, 0.42, -0.1]] as V3[]) b.ball(0.1, dark, { p, lo: true });
      if (S.mark === 'panda' || S.mark === 'mask') for (const k of [-1, 1]) b.ball(0.17, dark, { p: [k * 0.2, 0.05, 0.36], s: [1.05, 1.2, 0.45], r: [0, 0, k * -0.4] });
      if (S.mark === 'stripes') for (const a of [-0.35, 0, 0.35]) b.box(0.05, 0.2, 0.06, dark, { p: [a * 0.5, 0.4 - Math.abs(a) * 0.12, 0.2], r: [-0.7, 0, -a], round: 0.02 });
      // eyes: white, iris, pupil, two highlights
      const ey = S.face === 'long' || S.face === 'trunk' ? 0.13 : 0.06, ex = 0.2;
      if (S.robot) for (const k of [-1, 1]) b.ball(0.1, '#7ff5e0', { p: [k * ex, 0.04, 0.4], s: [1, 1.25, 0.4] });
      else for (const k of [-1, 1]) {
        const up = kind === 'sapo' || kind === 'caranguejo';
        const e: V3 = up ? [k * 0.22, 0.43, 0.27] : [k * ex, ey, 0.375];
        if (up) b.ball(0.19, S.c, { p: [e[0], e[1] - 0.02, e[2] - 0.12] });
        if (kind === 'coruja') b.ball(0.2, '#fff6e4', { p: [e[0], e[1], e[2] - 0.03], s: [1.05, 1.05, 0.4] });
        b.ball(0.135, '#ffffff', { p: e, s: [0.92, 1.12, 0.55] }).ball(0.1, S.iris ?? '#5a3a22', { p: [e[0] - k * 0.012, e[1], e[2] + 0.045], s: [0.92, 1.12, 0.45] }).ball(0.066, '#17131a', { p: [e[0] - k * 0.014, e[1], e[2] + 0.072], s: [0.92, 1.12, 0.4] })
          .ball(0.032, '#ffffff', { p: [e[0] + 0.035, e[1] + 0.05, e[2] + 0.095], lo: true }).ball(0.016, '#ffffff', { p: [e[0] - 0.03, e[1] - 0.045, e[2] + 0.092], lo: true });
      }
      if (!S.robot) for (const k of [-1, 1]) b.ball(0.075, '#ff8fa8', { p: [k * 0.32, -0.1, 0.32], s: [1, 0.65, 0.4], lo: true });
      const smile = (y: number, z: number, w = 0.09) => b.torus(w, 0.014, '#5a2a2a', { p: [0, y, z], r: [0.15, 0, Math.PI], arc: Math.PI });
      switch (S.face) {
        case 'muzzle': b.ball(0.18, belly, { p: [0, -0.12, 0.39], s: [1.2, 0.8, 0.65] }).ball(0.058, S.dark ?? '#3a2a2a', { p: [0, -0.05, 0.505], s: [1.25, 0.85, 0.7] }); smile(-0.12, 0.505, 0.055); break;
        case 'beak': b.cone(0.1, 0.22, '#ffab1a', { p: [0, -0.07, 0.52], r: [Math.PI / 2 + 0.15, 0, 0], s: [1.1, 1, 0.8] }); break;
        case 'duck': b.ball(0.15, '#ffab1a', { p: [0, -0.1, 0.5], s: [1.1, 0.42, 1] }); break;
        case 'hook': b.ball(0.15, '#ffc94a', { p: [0, -0.06, 0.47], s: [0.8, 1, 0.85] }).cone(0.09, 0.18, '#ffab1a', { p: [0, -0.2, 0.55], r: [Math.PI - 0.2, 0, 0] }); for (const k of [-1, 1]) b.ball(0.17, '#ffffff', { p: [k * 0.21, 0.04, 0.32], s: [1.1, 1.25, 0.5] }); break;
        case 'pig': b.ball(0.16, S.c === '#ffffff' ? '#ffc4d0' : '#ff93ae', { p: [0, -0.1, 0.44], s: [1.25, 0.88, 0.55] }).ball(0.032, '#a84a62', { p: [-0.065, -0.09, 0.53], lo: true }).ball(0.032, '#a84a62', { p: [0.065, -0.09, 0.53], lo: true }); smile(-0.24, 0.415, 0.06); break;
        case 'trunk': b.tube([[0, -0.05, 0.42], [0, -0.22, 0.62], [0, -0.42, 0.62], [0, -0.45, 0.8]], 0.12, 0.075, S.c); break;
        case 'long': b.ball(0.24, belly, { p: [0, -0.15, 0.36], s: [1.05, 0.85, 1.05] }).ball(0.028, '#6a4a4a', { p: [-0.08, -0.1, 0.6], lo: true }).ball(0.028, '#6a4a4a', { p: [0.08, -0.1, 0.6], lo: true }); smile(-0.2, 0.585, 0.08); break;
        default: S.robot ? b.torus(0.1, 0.018, '#7ff5e0', { p: [0, -0.06, 0.41], r: [0, 0, Math.PI], arc: Math.PI }) : smile(-0.11, 0.445, 0.1);
      }
      if (S.mark === 'shell') b.ball(0.2, belly, { p: [0, -0.16, 0.3], s: [1.4, 0.7, 0.7] });
      const ear = (f: (k: number) => void) => { f(-1); f(1); };
      switch (S.ears) {
        case 'cat': ear((k) => b.cone(0.17, 0.32, S.c, { p: [k * 0.29, 0.46, 0], r: [0, 0, k * -0.35], s: [1, 1, 0.6], seg: 10 }).cone(0.1, 0.21, '#ffb7c5', { p: [k * 0.285, 0.44, 0.07], r: [0, 0, k * -0.35], s: [1, 1, 0.5], seg: 8 })); break;
        case 'dog': ear((k) => b.ball(0.17, dark, { p: [k * 0.46, 0.08, 0], s: [0.5, 1.45, 0.85], r: [0, 0, k * 0.25] })); break;
        case 'bunny': ear((k) => b.cap(0.105, 0.42, S.c, { p: [k * 0.18, 0.68, -0.03], r: [0, 0, k * -0.16], s: [1, 1, 0.6] }).cap(0.06, 0.34, '#ffb7cc', { p: [k * 0.18, 0.67, 0.035], r: [0, 0, k * -0.16], s: [1, 1, 0.5] })); break;
        case 'round': ear((k) => b.ball(0.15, S.mark === 'panda' ? dark : S.c, { p: [k * 0.34, 0.36, 0], s: [1, 1, 0.55] }).ball(0.09, S.mark === 'panda' ? dark : belly, { p: [k * 0.34, 0.36, 0.06], s: [1, 1, 0.4] })); break;
        case 'pig': ear((k) => b.cone(0.14, 0.24, '#ff93ae', { p: [k * 0.28, 0.42, 0.1], r: [0.5, 0, k * -0.5], s: [1, 1, 0.5], seg: 10 })); break;
        case 'horse': ear((k) => b.cone(0.1, 0.26, S.c, { p: [k * 0.22, 0.48, -0.02], r: [0, 0, k * -0.25], s: [1, 1, 0.6], seg: 10 })); break;
        case 'big': ear((k) => b.ball(kind === 'elefante' ? 0.36 : 0.24, S.c, { p: [k * (kind === 'elefante' ? 0.6 : 0.47), 0.12, -0.05], s: [1, 1.05, 0.28] }).ball(kind === 'elefante' ? 0.26 : 0.16, '#ffb7c5', { p: [k * (kind === 'elefante' ? 0.61 : 0.48), 0.12, 0.01], s: [1, 1.05, 0.24] })); break;
        case 'tuft': ear((k) => b.cone(0.09, 0.26, S.c, { p: [k * 0.28, 0.44, 0], r: [0, 0, k * -0.5], seg: 8 })); break;
      }
      switch (S.horn) {
        case 'uni': b.cone(0.075, 0.42, '#ffd23f', { p: [0, 0.6, 0.18], r: [0.3, 0, 0], c2: '#fff3a0' }); break;
        case 'cow': ear((k) => b.cone(0.065, 0.22, '#f0dcae', { p: [k * 0.2, 0.5, 0.02], r: [0, 0, k * -0.35], seg: 8 })); break;
        case 'giraffe': ear((k) => b.cyl(0.03, 0.035, 0.2, S.c, { p: [k * 0.12, 0.52, 0] }).ball(0.06, dark, { p: [k * 0.12, 0.64, 0], lo: true })); break;
        case 'antenna': S.robot ? b.cyl(0.025, 0.025, 0.25, '#8f98a8', { p: [0, 0.48, 0] }).ball(0.075, '#ff4d4d', { p: [0, 0.65, 0] }) : ear((k) => b.tube([[k * 0.12, 0.38, 0.05], [k * 0.2, 0.62, 0.1], [k * 0.3, 0.72, 0.16]], 0.022, 0.018, dark, { rad: 5 }).ball(0.06, S.mark === 'bee' ? dark : '#ffd23f', { p: [k * 0.3, 0.73, 0.16], lo: true })); break;
        case 'crest': [-0.3, 0, 0.3].forEach((a, i) => b.cone(0.07, 0.24 + (i === 1 ? 0.08 : 0), ['#ffd23f', '#ff8a3c', '#4fc85a'][i], { p: [a * 0.35, 0.52, -0.04], r: [-0.35, 0, -a], seg: 6 })); break;
        case 'spikes': [0.1, -0.1, -0.28].forEach((z, i) => b.cone(0.09, 0.22, dark, { p: [0, 0.5 - i * i * 0.05, z], r: [-0.2 - i * 0.4, 0, 0], seg: 5 })); break;
        case 'comb': [-0.1, 0.02, 0.14].forEach((z, i) => b.ball(0.09, '#ff3b3b', { p: [0, 0.47 + (i === 1 ? 0.05 : 0), z], s: [0.5, 1.2, 1], lo: true })); b.ball(0.06, '#ff3b3b', { p: [0, -0.22, 0.44], s: [0.8, 1.3, 0.6], lo: true }); break;
      }
      if (S.mark === 'hair') ['#ff8ac0', '#b07bff', '#7fd3f2', '#ffd23f'].forEach((c, i) => b.ball(0.17, c, { p: [(i % 2 ? 0.07 : -0.05), 0.42 - i * 0.2, -0.22 - i * 0.07], s: [0.8, 1, 0.9] }));
      switch (S.hat) {
        case 'glasses': ear((k) => b.torus(0.15, 0.022, '#c9913a', { p: [k * 0.2, 0.06, 0.47] })); b.box(0.1, 0.025, 0.025, '#c9913a', { p: [0, 0.08, 0.5], round: 0 }).ball(0.19, '#ffffff', { p: [0, -0.25, 0.34], s: [1.15, 0.9, 0.6] }); break;
        case 'chef': b.cyl(0.24, 0.22, 0.2, '#fff', { p: [0, 0.5, 0] }).ball(0.2, '#fff', { p: [-0.12, 0.7, 0] }).ball(0.2, '#fff', { p: [0.12, 0.7, 0] }).ball(0.2, '#fff', { p: [0, 0.76, 0.05] }); break;
        case 'detective': b.ball(0.33, '#a5713f', { p: [0, 0.36, 0], s: [1.05, 0.7, 1.05] }).ball(0.25, '#8a5a30', { p: [0, 0.32, 0.32], s: [1, 0.2, 0.8] }).ball(0.25, '#8a5a30', { p: [0, 0.32, -0.32], s: [1, 0.2, 0.8] }); break;
        case 'pirate': b.ball(0.38, '#2a2733', { p: [0, 0.4, 0], s: [1.25, 0.5, 0.8] }).ball(0.2, '#2a2733', { p: [0, 0.55, 0.05], s: [1.3, 1, 0.6] }).ball(0.08, '#fff', { p: [0, 0.5, 0.31], s: [1, 1, 0.4] }); break;
        case 'crown': b.cyl(0.21, 0.19, 0.13, '#ffd23f', { p: [0, 0.48, 0], seg: 18 }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.cone(0.07, 0.15, '#ffd23f', { p: [Math.cos(a) * 0.17, 0.6, Math.sin(a) * 0.17], seg: 5 }).ball(0.032, '#ff4d6a', { p: [Math.cos(a + 0.6) * 0.2, 0.48, Math.sin(a + 0.6) * 0.2], lo: true }); } break;
        case 'bow': ear((k) => b.ball(0.12, '#ff6fa5', { p: [k * 0.14 + 0.18, 0.44, 0.12], s: [1.1, 0.75, 0.5], r: [0, 0, k * 0.3] })); b.ball(0.055, '#ff3f86', { p: [0.18, 0.44, 0.15], lo: true }); break;
      }
    }, [0, 0, 0], this.head);

    // ── limbs
    const foot = S.wings && S.legs === 2 && !['abelha', 'dragao'].includes(kind) ? '#ffab1a' : S.mark === 'panda' ? dark : S.robot ? '#8f98a8' : S.c;
    if (four) for (const [x, z] of [[-0.21, 0.27], [0.21, 0.27], [-0.21, -0.27], [0.21, -0.27]]) this.legs.push(mk((b) => b.cap(0.105, 0.16, foot, { p: [0, -0.14, 0] }).ball(0.12, S.mark === 'panda' ? dark : belly, { p: [0, -0.26, 0.03], s: [1, 0.55, 1.15] }), [x, legH + 0.04, z], this.body));
    if (S.legs === 2) for (const x of [-0.17, 0.17]) this.legs.push(mk((b) => b.cap(0.085, 0.14, foot, { p: [0, -0.12, 0] }).ball(0.14, foot, { p: [0, -0.25, 0.06], s: [0.95, 0.5, 1.35] }), [x, legH + 0.02, 0], this.body));
    if (S.legs === 8) for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39; if (S.claws && Math.abs(Math.cos(a)) < 0.5) continue; this.legs.push(mk((b) => b.tube([[0, 0, 0], [0.26, S.claws ? 0.12 : -0.08, 0], [0.46, -0.22, 0], [0.6, S.claws ? -0.3 : -0.2, 0]], 0.1, 0.045, S.c, { c2: belly }), [Math.cos(a) * 0.25, 0.32, Math.sin(a) * 0.25], this.body)); this.legs[this.legs.length - 1].rotation.y = -a; }
    if (S.claws) for (const k of [-1, 1]) this.arms.push(mk((b) => b.tube([[0, 0, 0], [k * 0.2, 0.1, 0.15], [k * 0.24, 0.3, 0.25]], 0.07, 0.07, S.c).ball(0.17, S.c, { p: [k * 0.26, 0.45, 0.28], s: [0.8, 1, 0.6] }).cone(0.08, 0.2, S.c, { p: [k * 0.18, 0.63, 0.28], r: [0, 0, 0.3] }).cone(0.08, 0.2, S.c, { p: [k * 0.34, 0.63, 0.28], r: [0, 0, -0.3] }), [k * 0.32, 0.45, 0.1], this.body));
    else if (S.wings) for (const k of [-1, 1]) this.arms.push(mk((b) => b.ball(0.26, S.wings!, { p: [k * 0.16, -0.12, -0.02], s: [0.42, 1.05, 0.75], r: [0, 0, k * 0.35] }), [k * 0.32, legH + 0.55, 0], this.body));
    else if (S.legs === 2 || S.legs === 0) for (const k of [-1, 1]) this.arms.push(mk((b) => b.cap(0.075, 0.22, S.robot ? '#8f98a8' : S.mark === 'panda' ? dark : S.c, { p: [k * 0.05, -0.14, 0.02] }).ball(0.095, S.robot ? '#ffb31a' : belly, { p: [k * 0.06, -0.3, 0.03] }), [k * 0.36, legH + 0.52, 0.04], this.body));
    // ── tail
    const ty = legH + (four ? 0.36 : 0.16), tz = four ? -0.45 : -0.32;
    const T: Record<string, (b: Build) => void> = {
      thin: (b) => b.tube([[0, 0, 0], [0, 0.16, -0.2], [0, 0.4, -0.22], [0, 0.56, -0.12]], 0.05, 0.04, S.mark === 'shell' ? S.c : S.c).ball(0.075, ['leao', 'vaca', 'zebra', 'elefante', 'girafa'].includes(kind) ? dark : belly, { p: [0, 0.58, -0.11] }),
      fluff: (b) => b.ball(0.18, S.c, { p: [0, 0.06, -0.14] }).ball(0.24, S.mark === 'hair' ? '#b07bff' : S.c, { p: [0, 0.26, -0.3], s: [0.9, 1.15, 0.9] }).ball(0.19, S.mark === 'hair' ? '#ff8ac0' : S.mark === 'mask' ? dark : belly, { p: [0, 0.53, -0.32], s: [0.85, 1.1, 0.85] }),
      puff: (b) => b.ball(0.13, S.mark === 'panda' ? S.c : belly, { p: [0, 0, -0.05] }),
      curl: (b) => { const pts: V3[] = []; for (let i = 0; i <= 14; i++) { const a = i * 0.55, r = 0.26 * (1 - i / 17); pts.push([0, 0.28 - Math.cos(a) * r, -0.24 - Math.sin(a) * r]); } b.tube([[0, 0, 0.05], ...pts], 0.06, 0.035, S.c, { seg: 22, rad: 7 }); },
      fan: (b) => { [-0.5, -0.25, 0, 0.25, 0.5].forEach((a, i) => b.ball(0.2, [S.wings ?? S.c, '#ffd23f', S.c, '#4fc85a', S.wings ?? S.c][i], { p: [Math.sin(a) * 0.3, 0.16 + Math.cos(a) * 0.08, -0.22], s: [0.4, 1.5, 0.28], r: [-0.7, 0, -a] })); },
      dino: (b) => b.tube([[0, 0.05, 0.1], [0, -0.05, -0.25], [0, 0.02, -0.55], [0, 0.22, -0.75]], 0.22, 0.06, S.c),
      fish: (b) => b.tube([[0, 0.05, 0.1], [0, -0.1, -0.2], [0, -0.05, -0.45]], 0.24, 0.1, S.c).ball(0.17, S.c, { p: [-0.16, -0.02, -0.55], s: [1.2, 0.3, 0.8], r: [0, 0.6, 0] }).ball(0.17, S.c, { p: [0.16, -0.02, -0.55], s: [1.2, 0.3, 0.8], r: [0, -0.6, 0] }),
    };
    if (S.tail) this.tail = mk((b) => T[S.tail!](b), [0, ty, tz], this.body);
    this.root.add(this.body);
    this.root.scale.setScalar(q);
    this.height = (hy + 0.75) * q;
  }
  cheer() { this.happy = 1.4; }
  update(dt: number, speed = 0) {
    this.t += dt; this.happy = Math.max(0, this.happy - dt); this.talk = Math.max(0, this.talk - dt);
    const S = SPECS[this.kind], t = this.t;
    this.walk += dt * (speed > 0.2 ? 9 + speed : 0);
    const w = speed > 0.2 ? 1 : 0, hop = this.happy > 0 ? Math.abs(Math.sin(t * 9)) * 0.35 : 0;
    this.body.position.y = hop + (S.fly ? 0.25 + Math.sin(t * 2.4) * 0.08 + w * 0.3 : Math.abs(Math.sin(this.walk)) * 0.07 * w);
    const sq = 1 + Math.sin(t * 2.6) * 0.015; this.body.scale.set(1 / sq, sq, 1 / sq);
    this.head.rotation.z = Math.sin(t * 1.3) * 0.05 + (this.happy > 0 ? Math.sin(t * 11) * 0.14 : 0);
    this.head.rotation.y = w ? 0 : Math.sin(t * 0.7) * 0.22 * (this.talk > 0 ? 0 : 1);
    this.head.rotation.x = this.talk > 0 ? Math.sin(t * 13) * 0.08 : 0;
    this.legs.forEach((l, i) => { if (S.legs === 8) { l.position.y = 0.32 + Math.max(0, Math.sin(this.walk * 1.4 + i * 1.9)) * 0.08 * w; l.rotation.z = Math.sin(t * 2 + i) * 0.06; } else l.rotation.x = Math.sin(this.walk + ((i === 0 || i === 3) ? 0 : Math.PI)) * 0.65 * w; });
    this.arms.forEach((a, i) => { const k = i ? 1 : -1; const flap = S.wings ? (S.fly && (w || S.mark === 'bee') ? Math.sin(t * 22) * 0.6 + 0.6 : 0.08 + Math.sin(t * 2) * 0.05) : 0; a.rotation.z = k * (flap + (this.happy > 0 ? 1.8 + Math.sin(t * 14) * 0.4 : 0)); a.rotation.x = S.wings ? 0 : Math.sin(this.walk + i * Math.PI) * 0.6 * w; });
    if (this.tail) { this.tail.rotation.y = Math.sin(t * (this.happy > 0 ? 16 : 3)) * 0.3; }
  }
}
/** Soft round shadow for moving things (cheap, always on). */
let blobTex: THREE.Texture | null = null;
export function blobShadow(r = 0.6) {
  if (!blobTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!; const q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(20,50,30,.42)'); q.addColorStop(1, 'rgba(20,50,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); blobTex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.renderOrder = 1;
  return m;
}
void toyMaterial;
