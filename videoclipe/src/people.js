// Personagens com esqueleto e IK: os pés ficam no chão e o corpo dança por cima.
import { THREE, Part, sph, cyl, box, lathe, rbox, rng, clamp, lerp, ss, hit, KICK, SNARE } from './core.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, L1 = .43, L2 = .43, A1 = .29, A2 = .27;
const limb = (r0, r1, l, bul = 0) => { const p = []; for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i / 5 * PI / 2; p.push([Math.max(.0001, Math.cos(a) * r1), -l + Math.sin(a) * r1]); } p.push([lerp(r1, r0, .4), -l * .62], [lerp(r1, r0, .75) + bul, -l * .3]); for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; p.push([Math.max(.0001, Math.cos(a) * r0), Math.sin(a) * r0]); } return lathe(p, 14); };
export const SKIN = ['#55311f', '#6a3f29', '#875338', '#a06a4a', '#452717', '#b37d5a'];

export function makePerson(o) {
  const root = new THREE.Group(), R = rng(o.seed || 1), sk = o.skin, f = !!o.f, k = {};
  const S = [.5, 0, 0], C = [.88, 0, 0];
  const add = (n, p) => { k[n] = p.mesh('clean'); root.add(k[n]); };
  // Bacia
  let p = new Part(); p.add(sph, o.pants, [0, -.02, 0], [0, 0, 0], [f ? .165 : .158, .12, .106], C);
  const pp = p; if (o.skirt) { p = new Part(); const n = [[.3, -.5], [.27, -.38], [.215, -.18], [.165, 0], [.14, .08]]; const g = lathe(n, 56), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const t = Math.atan2(a.getZ(i), a.getX(i)), q = 1 + .09 * Math.sin(t * 7) * clamp(-a.getY(i) * 2.2); a.setX(i, a.getX(i) * q); a.setZ(i, a.getZ(i) * q); } g.computeVertexNormals(); p.add(g, o.skirt, [0, 0, 0], [0, 0, 0], [1, 1, .85], C); const y0 = -.462, y1 = -.415, g2 = lathe([[.292, y0], [.281, y1]], 56), h = g2.attributes.position; for (let i = 0; i < h.count; i++) { const t = Math.atan2(h.getZ(i), h.getX(i)), q = 1.012 + .09 * Math.sin(t * 7) * clamp(-h.getY(i) * 2.2); h.setX(i, h.getX(i) * q); h.setZ(i, h.getZ(i) * q); } g2.computeVertexNormals(); p.add(g2, o.trim || '#ffd25a', [0, 0, 0], [0, 0, 0], [1, 1, .85], C); add('skirt', p); }
  add('pelvis', pp);
  // Tronco
  p = new Part(); const w = f ? .9 : 1.05;
  p.add(lathe(f ? [[.0001, -.06], [.15, -.05], [.135, .06], [.128, .13], [.155, .25], [.165, .33], [.145, .4], [.07, .455], [.0001, .46]] : [[.0001, -.09], [.165, -.08], [.16, .05], [.165, .18], [.185, .3], [.18, .38], [.12, .445], [.065, .465], [.0001, .47]], 22), o.shirt, [0, 0, 0], [0, 0, 0], [w * 1.06, 1, .72], C);
  p.add(cyl, sk, [0, .49, .005], [0, 0, 0], [.052, .13, .052], S);
  for (const s of [-1, 1]) p.add(sph, o.shirt, [s * .165 * w, .385, 0], [0, 0, 0], [.075, .07, .075], C);
  if (f) p.add(sph, o.shirt, [0, .285, .075], [0, 0, 0], [.125, .07, .07], C);
  if (o.hood) { p.add(new THREE.TorusGeometry(.1, .042, 10, 20), o.shirt, [0, .45, -.02], [PI / 2 - .35, 0, 0], [1, 1, 1.1], C); for (const s of [-1, 1]) p.add(cyl, '#f5f3ee', [s * .045, .345, .137], [-.12, 0, s * .06], [.0055, .13, .0055], C); }
  if (o.chain) { for (let i = 0; i <= 34; i++) { const t = i / 34 * 2 - 1, x = t * .1, y = .2 + .23 * Math.pow(Math.abs(t), 1.7), r = .188, z = r * .76 * Math.sqrt(Math.max(.05, 1 - (x / (r * 1.1)) ** 2)) * (1 - .55 * ss(.3, .46, y)) + .016; p.add(sph, '#ffc23d', [x, y, z], [0, 0, 0], .0088, [.22, 1, 0]); } p.add(cyl, '#ffc23d', [0, .165, .156], [PI / 2, 0, 0], [.034, .012, .034], [.2, 1, 0]); }
  if (o.stripe) { const r = (f ? .149 : .171); p.add(cyl, o.stripe, [0, .2, 0], [0, 0, 0], [r * w * 1.06 + .005, .05, r * .72 + .005], C); }
  if (o.gaita) { }
  add('torso', p);
  // Cabeça
  p = new Part(); const hs = 1.13;
  p.add(sph, sk, [0, 0, 0], [0, 0, 0], [.118, .148, .128], S); p.add(sph, sk, [0, -.06, .028], [0, 0, 0], [.09, .082, .092], S);
  p.add(sph, sk, [0, -.012, .126], [0, 0, 0], [.021, .017, .021], S); p.add(sph, sk, [0, .018, .121], [0, 0, 0], [.013, .035, .014], S);
  for (const s of [-1, 1]) {
    p.add(sph, sk, [s * .118, -.005, -.005], [0, 0, 0], [.018, .034, .025], S);
    if (!o.shades) { p.add(sph, '#f4efe6', [s * .045, .028, .098], [0, 0, 0], [.025, .021, .02], [.2, 0, 0]); p.add(sph, '#160c08', [s * .045, .027, .112], [0, 0, 0], [.0145, .0155, .009], [.12, 0, 0]); p.add(sph, sk, [s * .045, .0485, .0965], [0, 0, 0], [.0275, .0155, .0215], S); }
    p.add(box, '#120a07', [s * .046, .078, .1065], [.2, s * .3, -s * .16], [.043, .0085, .012], C);
    if (o.earring) p.add(new THREE.TorusGeometry(.022, .004, 6, 16), '#ffc23d', [s * .127, -.055, 0], [0, PI / 2, 0], 1, [.2, 1, 0]);
  }
  if (o.shades) { for (const s of [-1, 1]) p.add(rbox(.072, .048, .014, .018), '#07070a', [s * .045, .027, .122], [0, s * .22, 0], 1, [.05, .6, 0]); p.add(box, '#ffc23d', [0, .036, .131], [0, 0, 0], [.03, .006, .006], [.2, 1, 0]); for (const s of [-1, 1]) p.add(box, '#07070a', [s * .11, .035, .06], [0, s * .1, 0], [.006, .01, .12], S); }
  if (!o.rapper) { { const el = (x, y, cy, cz, a, b, c) => { const q = 1 - (x / a) ** 2 - ((y - cy) / b) ** 2; return q > 0 ? cz + c * Math.sqrt(q) : 0; }, arc = (r, t, a, k, d) => { const g = new THREE.TorusGeometry(r, t, 8, 18, a).rotateZ(-PI / 2 - a / 2), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i) * k - .026; v.setXYZ(i, x, y, Math.max(el(x, y, 0, 0, .118, .148, .128), el(x, y, -.06, .028, .09, .082, .092)) + v.getZ(i) * .45 + d); } g.computeVertexNormals(); return g; }; p.add(arc(.046, .0125, 2.0, .92, .0005), '#6b2a24', [0, 0, 0], [0, 0, 0], 1, S); p.add(arc(.0455, .0075, 1.8, .92, .0035), '#f7f1e6', [0, 0, 0], [0, 0, 0], 1, S); } }
  const H = '#0d0807', hc = o.hatc || '#d8342b';
  if (o.hair === 'afro') { for (let i = 0; i < 46; i++) { const a = i * 2.4, y = 1 - i / 46 * 1.25, r = Math.sqrt(Math.max(0, 1 - y * y)); p.add(sph, H, [Math.cos(a) * r * .125, .065 + y * .125, -.035 + Math.sin(a) * r * .12 * (Math.sin(a) > 0 ? .72 : 1)], [0, 0, 0], .062, [1, 0, 0]); } }
  else if (o.hair === 'braids') { p.add(sph, H, [0, .035, -.022], [0, 0, 0], [.127, .135, .126], [1, 0, 0]); for (let i = 0; i < 11; i++) { const a = PI + (i - 5) * .27; for (let j = 0; j < 7; j++) p.add(sph, j == 6 ? (o.trim || '#ffd25a') : H, [Math.sin(a - PI) * .12, .03 - j * .042, -Math.cos(a - PI) * .105 - .02 - j * .003], [0, 0, 0], [.019, .026, .019], [.8, 0, 0]); } }
  else if (o.hair === 'bun') { p.add(sph, H, [0, .035, -.022], [0, 0, 0], [.125, .133, .124], [1, 0, 0]); p.add(sph, H, [0, .18, -.04], [0, 0, 0], .068, [1, 0, 0]); p.add(new THREE.TorusGeometry(.042, .014, 8, 18), o.trim || '#ffd25a', [0, .135, -.035], [PI / 2, 0, 0], 1, C); }
  else if (o.hair === 'scarf') { p.add(sph, hc, [0, .045, -.018], [0, 0, 0], [.13, .132, .128], C); p.add(new THREE.TorusGeometry(.117, .02, 8, 24), o.trim || '#ffd25a', [0, .06, -.008], [PI / 2 + .12, 0, 0], [1, 1.05, 1], C); p.add(sph, hc, [0, .02, -.15], [0, 0, 0], .042, C); }
  else if (o.hair === 'cap' || o.hair === 'capback') { const b = o.hair === 'cap' ? 1 : -1; p.add(sph, H, [0, .01, -.022], [0, 0, 0], [.123, .12, .12], [1, 0, 0]); p.add(new THREE.SphereGeometry(1, 22, 12, 0, PI * 2, 0, PI * .5), hc, [0, .05, -.006], [0, 0, 0], [.13, .118, .135], C); p.add(cyl, hc, [0, .055, .11 * b], [b * .12, 0, 0], [.092, .012, .115], C); p.add(sph, '#fff', [0, .168, -.006], [0, 0, 0], .012, C); }
  else if (o.hair === 'beanie') { p.add(sph, hc, [0, .062, -.014], [0, 0, 0], [.13, .128, .132], [1, 0, 0]); p.add(new THREE.TorusGeometry(.118, .024, 8, 24), hc, [0, .055, -.008], [PI / 2 + .08, 0, 0], [1, 1.07, 1], [1, 0, 0]); }
  else p.add(sph, H, [0, .036, -.018], [0, 0, 0], [.121, .126, .122], [1, 0, 0]);
  if (o.beard) p.add(sph, H, [0, -.093, .026], [0, 0, 0], [.09, .062, .092], [1, 0, 0]);
  if (o.bowl) { p.add(new THREE.TorusGeometry(.085, .03, 8, 20), '#e8e2d0', [0, .19, 0], [PI / 2, 0, 0], 1, C); p.add(lathe([[.0001, 0], [.17, .01], [.27, .13], [.285, .135], [.26, .12], [.0001, .1]], 26), '#c9d3da', [0, .2, 0], [0, 0, 0], 1, [.3, .8, 0]); for (let i = 0; i < 16; i++) p.add(sph, i % 3 ? '#8fb0c4' : '#e07a4a', [Math.cos(i * 2.4) * .16 * Math.sqrt(i / 16), .33 + (i % 3) * .012, Math.sin(i * 2.4) * .16 * Math.sqrt(i / 16)], [0, i * 1.7, .1], [.095, .024, .034], [.25, .4, 0]); }
  add('head', p); k.head.scale.setScalar(hs);
  if (o.rapper) { k.mouth = new Part().add(sph, '#7a3a30', [0, 0, -.003], [0, 0, 0], [.038, .03, .01], S).add(sph, '#240a0a', [0, 0, 0], [0, 0, 0], [.03, .02, .012], S).add(box, '#efe6da', [0, .011, .006], [0, 0, 0], [.034, .008, .008], S).mesh('clean'); k.mouth.position.set(0, -.058, .1185); k.head.add(k.mouth); }
  // Braços e pernas
  const sl = o.long;
  for (const s of ['L', 'R']) {
    p = new Part(); p.add(limb(.05, .037, A1), sl ? o.shirt : sk, [0, 0, 0], [0, 0, 0], sl ? 1.25 : 1, sl ? C : S); if (!sl && !o.tank) p.add(limb(.068, .066, A1 * .48), o.shirt, [0, 0, 0], [0, 0, 0], 1, C); add('ua' + s, p);
    p = new Part(); p.add(limb(.038, .026, A2), sl ? o.shirt : sk, [0, 0, 0], [0, 0, 0], sl ? [1.3, .97, 1.3] : 1, sl ? C : S);
    p.add(sph, sk, [0, -A2 - .045, 0], [0, 0, 0], [.024, .046, .038], S); for (let i = 0; i < 4; i++) p.add(sph, sk, [0, -A2 - .098 + Math.abs(i - 1.4) * .006, -.027 + i * .018], [0, 0, 0], [.0095, .034, .0095], S); p.add(sph, sk, [0, -A2 - .045, .042], [.6, 0, 0], [.011, .032, .012], S);
    if (o.watch && s === 'L') p.add(cyl, '#ffc23d', [0, -A2 + .015, 0], [0, 0, 0], [.037, .02, .037], [.2, 1, 0]); add('fa' + s, p);
    const bare = o.skirt || o.shorts;
    p = new Part(); p.add(limb(.083, .056, L1), bare ? sk : o.pants, [0, 0, 0], [0, 0, 0], bare ? .95 : [1.12, 1, 1.12], bare ? S : C); if (o.shorts) p.add(limb(.1, .098, L1 * .72), o.pants, [0, 0, 0], [0, 0, 0], 1, C); add('th' + s, p);
    p = new Part(); p.add(limb(.056, .036, L2, .008), bare ? sk : o.pants, [0, 0, 0], [0, 0, 0], bare ? 1 : [1.2, .95, 1.2], bare ? S : C); add('sh' + s, p);
    p = new Part(); if (o.barefoot) { p.add(sph, sk, [0, -.05, .05], [0, 0, 0], [.042, .032, .11], S); } else { p.add(rbox(.098, .245, .035, .045), '#f5f3ee', [0, -.078, .052], [PI / 2, 0, 0], 1, C); p.add(sph, o.shoes, [0, -.04, .075], [0, 0, 0], [.047, .042, .095], C); p.add(sph, o.shoes, [0, -.02, -.01], [0, 0, 0], [.046, .062, .062], C); p.add(box, '#fff', [0, .0, .06], [.5, 0, 0], [.04, .008, .06], C); } add('ft' + s, p);
  }
  if (o.mic) { k.mic = new Part().add(cyl, '#17171a', [0, -.05, 0], [0, 0, 0], [.016, .16, .016], [.35, .6, 0]).add(sph, '#c9ccd2', [0, .05, 0], [0, 0, 0], .032, [.35, .9, 0]).mesh(); root.add(k.mic); }
  if (o.gaita) { const e = new Part().add(rbox(.2, .3, .07, .03), '#b3161b', [0, 0, 0], [0, PI / 2, 0], 1, [.25, .1, 0]).add(rbox(.12, .22, .02, .02), '#f2ead8', [0, 0, .1], [0, 0, 0], [.4, 1, 1], S); k.g1 = e.mesh(); k.g2 = k.g1.clone(); const bl = new Part(); for (let i = 0; i < 9; i++) bl.add(rbox(.17, .27, .06, .02), i % 2 ? '#1a1414' : '#e4b83c', [(i - 4) / 9, 0, 0], [0, PI / 2, 0], [i % 2 ? .9 : 1, i % 2 ? .9 : 1, 1.6], C); k.gb = bl.mesh(); root.add(k.g1, k.g2, k.gb); }
  if (o.ferro) { k.fe = new Part().add(box, '#b9bec4', [0, 0, 0], [0, 0, 0], [.035, .8, .008], [.3, .95, 0]).add(box, '#8f959c', [-.017, 0, .012], [0, 0, 0], [.006, .8, .03], [.35, .95, 0]).mesh(); root.add(k.fe); }
  root.scale.setScalar(o.h || 1);
  const amp = .85 + R() * .35, ph = (R() - .5) * .09, flip = R() < .5 ? 1 : -1;
  return { root, k, o, amp, ph, flip, s: 'groove' };
}

const _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), _d = V(), _kn = V(), _q = new THREE.Quaternion();
function orient(mesh, a, b, pole) { mesh.position.copy(a); _y.copy(a).sub(b).normalize(); _x.crossVectors(_y, pole).normalize(); _z.crossVectors(_x, _y); mesh.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
function ik(m1, m2, a, t, pole, l1, l2) {
  _d.copy(t).sub(a); let L = _d.length(); const mx = l1 + l2 - .003; if (L > mx) { t.copy(a).addScaledVector(_d, mx / L); _d.copy(t).sub(a); L = mx; }
  _d.divideScalar(L); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  _kn.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize().multiplyScalar(h).addScaledVector(_d, x).add(a);
  orient(m1, a, _kn, pole); orient(m2, _kn, t, pole);
}
const dn = b => Math.pow(.5 + .5 * Math.cos(2 * PI * b), 1.4), sn = x => Math.sin(PI * x), mod = (a, n) => ((a % n) + n) % n;
// passa de pose em pose com travagem na batida
const snap = (b, arr) => { const i = Math.floor(b), f = ss(0, .55, b - i), A = arr[mod(i - 1, arr.length)], B = arr[mod(i, arr.length)]; return A.map((v, j) => lerp(v, B[j], f)); };

const STY = {
  groove(P, b, a) { const s = sn(b); P.y -= .075 * dn(b) * a; P.x = s * .055 * a; P.side = -s * .1 * a; P.roll = s * .1; P.twist = s * .16 * a; P.nod = .16 * dn(b); P.hl.set(.24 + .05 * s, -.23 + .07 * dn(b), .2 + .13 * s); P.hr.set(-.24 + .05 * s, -.23 + .07 * dn(b), .2 - .13 * s); step(P, b, .05); },
  hands(P, b, a) { const s = sn(b); P.y -= .08 * dn(b) * a; P.x = s * .05; P.side = -s * .09; P.lean = -.08; P.nod = -.18 + .12 * dn(b); P.hl.set(.24 + s * .13, .43 - .1 * dn(b), .06); P.hr.set(-.24 + s * .13, .43 - .1 * dn(b), .06); step(P, b, .03); },
  clap(P, b, a) { const c = Math.pow(Math.abs(Math.sin(PI * b)), .7), s = sn(b); P.y -= .06 * dn(b) * a; P.x = s * .04; P.side = -s * .07; P.twist = s * .08; P.nod = .1 * dn(b); P.hl.set(.02 + .2 * c, .02 + .05 * c, .33); P.hr.set(-.02 - .2 * c, .02 + .05 * c, .33); step(P, b, .04); },
  funana(P, b, a) { const s = Math.sin(2 * PI * b), q = sn(b); P.y -= .06 + .035 * Math.abs(s); P.x = s * .075 * a; P.roll = s * .24; P.side = -s * .13; P.twist = q * .15; P.nod = 0; P.hroll = s * .07; P.hl.set(.34, .02 + .04 * s, .3); P.hr.set(-.22, .0, .37); const l = b * 2; P.fl.y += .05 * Math.max(0, Math.sin(PI * l)); P.fr.y += .05 * Math.max(0, -Math.sin(PI * l)); },
  solo(P, b, a) { const s = Math.sin(2 * PI * b); P.y -= .08 + .04 * Math.abs(s); P.x = s * .08 * a; P.roll = s * .28; P.side = -s * .15; P.nod = -.05; P.yaw = Math.sin(PI * b / 4) * .8; P.hl.set(.42, .1 + .09 * s, .12); P.hr.set(-.42, .1 - .09 * s, .12); const l = b * 2; P.fl.y += .07 * Math.max(0, Math.sin(PI * l)); P.fr.y += .07 * Math.max(0, -Math.sin(PI * l)); },
  step2(P, b, a) { const s = sn(b), c = Math.cos(PI * b); P.x = c * .17 * a; P.y -= .05 + .05 * dn(b); P.side = c * .1; P.twist = -c * .3; P.nod = .1 * dn(b); P.fl.x += c > 0 ? .13 * c : .28 * c; P.fr.x += c < 0 ? .13 * c : .28 * c; P.fl.y += .07 * Math.max(0, -s); P.fr.y += .07 * Math.max(0, s); P.hl.set(.24 - c * .16, -.12 + .16 * c, .26); P.hr.set(-.24 - c * .16, -.12 - .16 * c, .26); },
  jump(P, b, a) { const j = Math.abs(Math.sin(PI * b)); P.lift = Math.pow(j, .8) * .24 * a; P.y -= .13 * Math.pow(1 - j, 2); P.lean = .06; P.nod = -.2 + .25 * dn(b); P.hl.set(.26, .1 + .22 * j, .16); P.hr.set(-.17, .5 - .12 * dn(b), .1); P.fpl = P.fpr = .55 * j; },
  wave(P, b, a) { const s = sn(b), s2 = Math.sin(PI * b - 1); P.y -= .07 * dn(b); P.x = s * .06; P.lean = .12 * Math.sin(2 * PI * b); P.nod = -.12 * Math.sin(2 * PI * b - 1); P.hl.set(.36, .28 + .16 * s, .14); P.hr.set(-.36, .28 - .16 * s2, .14); step(P, b, .04); },
  rap(P, b, a, p) {
    P.y -= .07 * dn(b); P.x = sn(b / 2) * .08; P.side = -sn(b / 2) * .07; P.lean = .1 + .07 * dn(b); P.twist = .16 * sn(b / 2); P.nod = -.02 + .17 * dn(b); P.hyaw = .22 * sn(b / 4 + .3);
    P.hr.set(-.05, .02 - .02 * dn(b), .235); P.elbR = [-.6, -1, -.1];
    const g = snap(b * 1, [[.36, -.02, .34], [.12, .16, .4], [.42, .3, .2], [.2, -.16, .4], [.44, .1, .3], [.1, .3, .36], [.4, -.1, .36], [.3, .42, .16]]); P.hl.set(...g); P.fl.z += .13; P.fr.z -= .1; P.fl.x += .05; P.fr.x -= .05; P.mouth = Math.pow(Math.abs(Math.sin(PI * b * 2 + Math.sin(b * 1.7))), .8) * (Math.sin(b * PI / 2 * .98) > -.93 ? 1 : 0);
  },
  roof(P, b, a, p) { STY.rap(P, b, a, p); P.hl.set(.2 + .1 * sn(b), .5 - .1 * dn(b), .1); P.hyaw = .3 * sn(b / 4); },
  walk(P, b, a, p) { const S = .62, u = mod(b, 2), v = mod(b + 1, 2); const z = q => q < 1 ? S / 2 - S * q : -S / 2 + S * ss(0, 1, q - 1), h = q => q > 1 ? Math.sin(PI * (q - 1)) * .09 : 0; P.fl.z += z(u); P.fr.z += z(v); P.fl.y += h(u); P.fr.y += h(v); P.fpl = u > 1 ? .4 * Math.cos(PI * (u - 1)) : 0; P.fpr = v > 1 ? .4 * Math.cos(PI * (v - 1)) : 0; P.y -= .03 + .02 * Math.cos(2 * PI * b); P.roll = sn(b) * .1; P.twist = -Math.cos(PI * b) * .12; P.hl.set(.25, -.46, -Math.cos(PI * b) * .16); if (p.o.bowl) { P.hr.set(-.25, .42, .06); P.side = 0; P.lean = 0; } else P.hr.set(-.25, -.46, Math.cos(PI * b) * .16); },
  run(P, b) { b *= 2.2; const S = .8, u = mod(b, 2), v = mod(b + 1, 2); const z = q => q < 1 ? S / 2 - S * q : -S / 2 + S * ss(0, 1, q - 1), h = q => q > 1 ? Math.sin(PI * (q - 1)) * .26 : 0; P.fl.z += z(u) - .08; P.fr.z += z(v) - .08; P.fl.y += h(u); P.fr.y += h(v); P.fpl = u > 1 ? .9 * Math.cos(PI * (u - 1)) : -.1; P.fpr = v > 1 ? .9 * Math.cos(PI * (v - 1)) : -.1; P.lift = .06 * Math.abs(Math.sin(PI * b)); P.y -= .06; P.lean = .25; const c = Math.cos(PI * b); P.twist = -c * .22; P.hl.set(.2, -.2 - c * .1, .16 - c * .26); P.hr.set(-.2, -.2 + c * .1, .16 + c * .26); P.nod = -.2; },
  gaita(P, b, a, p) { const w = .17 + .11 * sn(b); P.y -= .045 * dn(b); P.side = -sn(b) * .08; P.lean = .05; P.nod = .14 * dn(b); P.hroll = .1 * sn(b); P.hl.set(w + .06, -.24, .27); P.hr.set(-w - .06, -.24, .27); P.gw = w; step(P, b, .05); },
  ferro(P, b, a, p) { P.y -= .05 * dn(b); P.x = sn(b) * .04; P.side = -sn(b) * .06; P.nod = .12 * dn(b); P.hyaw = .15 * sn(b / 2); P.hl.set(.13, -.36, .25); P.hr.set(-.02, -.12 + .13 * Math.sin(2 * PI * b * 2), .27); step(P, b, .05); },
  lean(P, b, a) { P.y -= .02; P.lean = -.05; P.nod = .16 * dn(b); P.twist = .12; P.hl.set(.05, -.17, .2); P.hr.set(-.05, -.14, .22); P.fr.z += .16; },
  hang(P, b, a, p) { const s = sn(b) * p.flip; P.lean = .8 + .1 * s; P.nod = -.5 + .2 * dn(b); P.hyaw = -.7 * p.vs; P.hl.set(.26 + s * .15, .42, .12); P.hr.set(-.26 + s * .15, .36, .16); }
};
function step(P, b, h) { P.fl.y += h * Math.max(0, sn(b)); P.fr.y += h * Math.max(0, -sn(b)); }

const T = new THREE.Matrix4(), PM = new THREE.Matrix4(), e = new THREE.Euler(), one = V(1, 1, 1), a1 = V(), a2 = V(), pol = V();
export function posePerson(p, beat) {
  const k = p.k, b = beat + p.ph + (p.off || 0), wd = .115;
  const P = p.P ??= { hl: V(), hr: V(), fl: V(), fr: V() };
  Object.assign(P, { x: 0, y: .93, z: 0, yaw: 0, roll: 0, lean: 0, side: 0, twist: 0, nod: 0, hyaw: 0, hroll: 0, lift: 0, fpl: 0, fpr: 0, mouth: 0, gw: .2, elbR: null });
  P.fl.set(wd, .092, .02); P.fr.set(-wd, .092, .02); P.hl.set(.25, -.48, .04); P.hr.set(-.25, -.48, .04);
  STY[p.s](P, b, p.amp, p); if (k.skirt) P.y = Math.min(.93, P.y + .035); const dy = P.lift;
  e.set(0, P.yaw, P.roll); PM.compose(a1.set(P.x, P.y + dy, P.z), _q.setFromEuler(e), one); k.pelvis.position.copy(a1); k.pelvis.quaternion.copy(_q); if (k.skirt) { k.skirt.position.copy(a1); k.skirt.quaternion.copy(_q); }
  e.set(P.lean, P.yaw + P.twist, P.side, 'YXZ'); T.compose(a1.set(P.x, P.y + dy + .04, P.z), _q.setFromEuler(e), one); k.torso.position.copy(a1); k.torso.quaternion.copy(_q);
  k.head.position.set(0, .665, .025).applyMatrix4(T); const q0 = _q.clone(); e.set(P.nod - P.lean * .7, P.hyaw - P.twist * .5, P.hroll - P.side * .7, 'YXZ'); k.head.quaternion.copy(q0).multiply(_q.setFromEuler(e));
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', H = s > 0 ? P.hl : P.hr, F = s > 0 ? P.fl : P.fr;
    a1.set(s * .185 * (p.o.f ? .92 : 1.04), .385, 0).applyMatrix4(T); a2.set(H.x, H.y + .385, H.z).applyMatrix4(T);
    if (s < 0 && P.elbR) pol.set(...P.elbR); else pol.set(s * .75, -.65, -.45); pol.transformDirection(T); ik(k['ua' + n], k['fa' + n], a1, a2, pol, A1, A2);
    a1.set(s * .092, -.03, 0).applyMatrix4(PM); a2.copy(F); a2.y += dy; pol.set(s * .22, 0, 1).normalize(); ik(k['th' + n], k['sh' + n], a1, a2, pol, L1, L2);
    k['ft' + n].position.copy(a2); k['ft' + n].rotation.set(s > 0 ? P.fpl : P.fpr, s * .22, 0);
  }
  if (k.skirt) { const a = k.shL.position, c = k.shR.position, z = Math.max(a.z, c.z) - P.z, x = Math.max(Math.abs(a.x - P.x), Math.abs(c.x - P.x)); k.skirt.scale.set(Math.max(1, (x + .085) / .245), 1, Math.max(1, (z + .1) / .215)); }
  if (k.mouth) k.mouth.scale.set(1 - .2 * P.mouth, .25 + P.mouth * 1.1, 1);
  if (k.mic) { a1.set(-.018, .475, .262).applyMatrix4(T); k.mic.position.copy(a1); e.set(-1.05, 0, -.1); k.mic.quaternion.copy(q0).multiply(_q.setFromEuler(e)); }
  if (k.gb) { for (const [m, s] of [[k.g1, 1], [k.g2, -1]]) { m.position.set(s * P.gw, .16, .27).applyMatrix4(T); m.quaternion.copy(q0); } k.gb.position.set(0, .16, .27).applyMatrix4(T); k.gb.quaternion.copy(q0); k.gb.scale.set(P.gw * 2, 1, 1); }
  if (k.fe) { k.fe.position.set(.08, .2, .3).applyMatrix4(T); e.set(-.1, .3, -.12); k.fe.quaternion.copy(q0).multiply(_q.setFromEuler(e)); }
}

export function crowd() {
  const R = rng(77), pick = a => a[Math.floor(R() * a.length)], out = [];
  const tops = ['#e8b321', '#d8402f', '#1f8f8a', '#f0ece2', '#2a5db0', '#e8743b', '#7a3fa0', '#2f8f4e', '#e85a8a', '#1b1b20', '#8fd0d8'], bot = ['#26324a', '#1b1b20', '#5a4632', '#3d5a80', '#6b6f5a', '#8a2f2a'], sh = ['#d8402f', '#1b1b20', '#f5f3ee', '#2a5db0', '#e8b321'];
  for (let i = 0; i < 40; i++) {
    const f = i % 2 === 1, sk = f && R() < .55;
    out.push(makePerson({ seed: i + 5, f, skin: pick(SKIN), shirt: pick(tops), pants: pick(bot), skirt: sk ? pick(tops) : null, shorts: !sk && R() < .5, tank: R() < .3, trim: pick(tops), stripe: R() < .3 ? pick(tops) : null, hatc: pick(tops), hair: f ? pick(['afro', 'braids', 'bun', 'scarf', 'braids']) : pick(['short', 'cap', 'capback', 'beanie', 'short', 'afro']), beard: !f && R() < .35, earring: f, chain: !f && R() < .3, shades: R() < .15, shoes: pick(sh), h: .94 + R() * .12 }));
  }
  const kids = [0, 1, 2].map(i => makePerson({ seed: 90 + i, f: i === 1, skin: SKIN[i + 1], shirt: ['#2a5db0', '#e8b321', '#d8402f'][i], stripe: '#fff', pants: ['#f0ece2', '#1f8f8a', '#26324a'][i], shorts: true, hair: ['short', 'bun', 'afro'][i], trim: '#e85a8a', barefoot: i !== 1, shoes: '#e85a8a', h: .68 }));
  const mc = makePerson({ seed: 200, skin: SKIN[2], shirt: '#8c1420', shirt2: '#74101a', long: true, hood: true, pants: '#17181d', hair: 'capback', hatc: '#101014', shades: true, beard: true, chain: true, watch: true, rapper: true, mic: true, shoes: '#f5f3ee' });
  const gaita = makePerson({ seed: 201, skin: SKIN[1], shirt: '#f0ece2', pants: '#26324a', hair: 'cap', hatc: '#5a4632', beard: true, gaita: true, shoes: '#1b1b20' });
  const ferro = makePerson({ seed: 202, f: true, skin: SKIN[3], shirt: '#1f8f8a', pants: '#26324a', skirt: '#e8743b', hair: 'scarf', hatc: '#e8b321', trim: '#d8402f', ferro: true, earring: true, shoes: '#f5f3ee' });
  const peixe = makePerson({ seed: 203, f: true, skin: SKIN[0], shirt: '#e85a8a', pants: '#2a5db0', skirt: '#2a5db0', trim: '#e8b321', hair: 'scarf', hatc: '#e8743b', bowl: true, earring: true, shoes: '#1b1b20' });
  return { all: [...out, ...kids, mc, gaita, ferro, peixe], out, kids, mc, gaita, ferro, peixe };
}
export function makeDog() {
  const r = new THREE.Group(), c = '#b57a3c', C = [.9, 0, 0];
  const body = new Part().add(sph, c, [0, .42, 0], [0, 0, 0], [.1, .115, .26], C).add(sph, c, [0, .46, .18], [0, 0, 0], [.105, .125, .13], C).add(sph, c, [0, .6, .3], [-.6, 0, 0], [.06, .13, .065], C).add(sph, c, [0, .7, .37], [0, 0, 0], [.078, .075, .09], C).add(sph, '#e9d3b0', [0, .675, .47], [0, 0, 0], [.042, .038, .075], C).add(sph, '#111', [0, .69, .54], [0, 0, 0], .016, [.2, 0, 0]).add(sph, '#8a5526', [.062, .755, .34], [0, 0, .4], [.018, .065, .035], C).add(sph, '#8a5526', [-.062, .755, .34], [0, 0, -.4], [.018, .065, .035], C).add(sph, '#111', [.036, .715, .445], [0, 0, 0], .012, [.1, 0, 0]).add(sph, '#111', [-.036, .715, .445], [0, 0, 0], .012, [.1, 0, 0]).add(sph, '#e9d3b0', [0, .4, .2], [0, 0, 0], [.08, .09, .1], C).mesh();
  const leg = [[.06, .17], [-.06, .17], [.06, -.19], [-.06, -.19]].map(([x, z]) => { const g = new Part().add(limb(.034, .018, .36), c, [0, 0, 0], [0, 0, 0], 1, C).add(sph, '#e9d3b0', [0, -.37, .015], [0, 0, 0], [.024, .018, .035], C).mesh(); g.position.set(x, .4, z); r.add(g); return g; });
  const tail = new Part().add(limb(.022, .01, .28), c, [0, 0, 0], [PI - .5, 0, 0], 1, C).mesh(); tail.position.set(0, .48, -.25); r.add(body, tail);
  return { root: r, pose(b) { const u = b * 2.6; leg.forEach((l, i) => l.rotation.x = .7 * Math.sin(PI * u + (i === 0 || i === 3 ? 0 : PI))); r.position.y = .04 * Math.abs(Math.sin(PI * u)); tail.rotation.z = .6 * Math.sin(b * PI * 5); body.rotation.x = .04 * Math.sin(2 * PI * u); } };
}
