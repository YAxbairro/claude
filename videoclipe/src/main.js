// Realização: luz, planos, câmara, acumulação (desfoque real) e cor final.
import { THREE, U, REFL, SUN, BPM, FPS, BEATS, SPB, KICK, SNARE, NOISE, hit, lerp, ss, clamp, rng, textPlane } from './core.js';
import { sky, street, hiace, speakers, ball, gulls, particles } from './world.js';
import { crowd, posePerson, makeDog } from './people.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 720), H = W * 16 / 9 | 0;
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, .08, 1200), rcam = cam.clone();
const dome = sky(); scene.add(dome); scene.fog = new THREE.FogExp2(0, .012);

// Ambiente (reflexos e luz do céu) para o pôr do sol e para a noite
const pm = new THREE.PMREMGenerator(R), envs = [0, 1].map(n => { U.night.value = n; dome.material.uniforms.uEnv.value = 1; const s = new THREE.Scene(); s.add(dome); const e = pm.fromScene(s, .02, .1, 500).texture; scene.add(dome); return e; }); dome.material.uniforms.uEnv.value = 0; U.night.value = 0;

const world = street(scene), van = hiace(), spk = speakers(), P = crowd(), dog = makeDog(), fly = gulls(scene), fx = particles(scene), bola = ball(); scene.add(van, spk, dog.root, bola); P.all.forEach(p => scene.add(p.root));
const title = textPlane('NOS RUA', 7.2, 2, { bg: null, fg: '#c4141c', emi: .55, pad: .02 }); title.material.fog = false; title.position.set(0, 6.4, -17); scene.add(title);

const key = new THREE.DirectionalLight('#ffa663', 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.camera.near = 1; key.shadow.camera.far = 130; scene.add(key, key.target);
const fill = new THREE.DirectionalLight('#ffd9b8', .5); scene.add(fill, fill.target);
const pts = [[0, 4.3, 3], [0, 4.6, -11], [0, 4.3, -20]].map(p => { const l = new THREE.PointLight('#ffb35c', 0, 16, 1.6); l.position.set(...p); scene.add(l); return l; });
const st = ['#ff2f7d', '#22b8ff'].map((c, i) => { const l = new THREE.PointLight(c, 0, 18, 1.5); l.position.set(i ? 4.4 : -4.4, 4.4, -2.5); scene.add(l); return l; });

// ---------- Planos ----------
const place = (p, x, z, yaw = 0, s = 'groove', off = 0, y) => { p.root.visible = true; p.root.position.set(x, y ?? (Math.abs(x) > 3.54 ? .14 : 0), z); p.root.rotation.set(0, yaw, 0); p.s = s; p.off = off; return p; };
const sides = (from, z0, z1, stys, r = rng(3), xa = 2.75, xb = 4.7) => { const n = P.out.length - from; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; place(P.out[from + i], s * lerp(xa, xb, r()), lerp(z0, z1, (i + r() * .8) / n), -s * (.5 + r() * .7), stys[i % stys.length], 0); } };
const O = P.out, M = P.mc; let vz = 0;
const setVan = (x, z, ry = 0) => { van.visible = true; van.position.set(x, 0, z); van.rotation.y = ry; };
const hangers = () => { for (const [i, sx, z] of [[0, 1, -.55], [3, -1, -.55], [5, 1, .5], [8, -1, -1.6]]) { const p = place(O[i], 0, 0, 0, 'hang'); p.van = [sx * .56, .33, z, sx * 1.35]; p.vs = sx; } };
const rideVan = () => { for (const p of O) if (p.van && p.root.visible) { const [x, y, z, r] = p.van; p.root.position.set(van.position.x + x, van.position.y + y, van.position.z + z); p.root.rotation.set(0, r, 0); } };
const DANCE = ['groove', 'hands', 'clap', 'solo', 'wave', 'step2'];
const SHOTS = [
  { a: 0, b: 4, set() { sides(8, 2, -34, ['groove', 'clap', 'lean', 'solo', 'step2']); title.visible = true; place(P.peixe, -1.5, -3, .1, 'walk'); for (let i = 0; i < 8; i++) place(O[i], [-.4, .5, 1.6, 2.2, -2.3, -1.1, .9, -.2][i], [-7, -7.2, -4.4, -9, -8, -12, -13, -15][i], [1.3, -1.7, -.3, -.6, .6, .3, 2, .2][i], ['funana', 'funana', 'solo', 'groove', 'step2', 'wave', 'clap', 'groove'][i]); setVan(1.6, -26); fx.dust.visible = true; },
    up(b, u) { P.peixe.root.position.z = -3 + b * .62; const e = ss(0, 1, u); return { p: V(lerp(.9, .25, e), lerp(5.2, 1.75, e), lerp(12.6, 8, e)), l: V(0, lerp(3.9, 3.1, e), -14), f: 46, fd: 12, ap: .012, c: V(0, 0, -6) }; } },
  { a: 4, b: 6, set() { place(P.gaita, -.42, 0, .22, 'gaita'); place(P.ferro, .5, -.25, -.3, 'ferro'); for (let i = 0; i < 14; i++) place(O[i], (i % 2 ? 1 : -1) * (.75 + (i % 5) * .5), -2.4 - (i % 7) * .85, i % 2 ? -.4 : .4, DANCE[i % 6]); fx.dust.visible = true; },
    up(b, u) { return { p: V(lerp(-.7, .4, u), 1.15, lerp(3.75, 3.4, u)), l: V(.04, 1.16, 0), f: 38, fd: 3.6, ap: .022, c: V(0, 0, -2), sh: 1.4 }; } },
  { a: 6, b: 7, set() { place(O[1], 0, 0, .3, 'solo'); place(O[2], -.85, -.7, .5, 'solo', .02); place(O[3], .8, -.85, -.4, 'solo'); place(O[4], .2, -1.9, 0, 'step2'); place(O[7], -1.4, -2.2, 0, 'solo'); for (const p of [O[1], O[2], O[3], O[4], O[7]]) p.keep = 1; fx.dust.visible = true; },
    up(b, u) { return { p: V(.25 - u * .3, .2, 1.55), l: V(0, .42, 0), f: 40, fd: 1.6, ap: .02, c: V(0, 0, 0), sh: 1.5 }; } },
  { a: 7, b: 8, set() { spk.visible = true; spk.position.set(-.6, 0, 0); spk.rotation.y = .0; for (let i = 0; i < 6; i++) place(O[i + 10], -1.8 + i * .75, -2 - (i % 2) * .7, 0, 'hands'); fx.dust.visible = true; },
    up(b, u) { return { p: V(1.5 - u * .35, .8, 4.6 - u * .7), l: V(0, 1.35, 0), f: 40, fd: 4.2, ap: .016, c: V(0, 0, 0), sh: 2.4 }; } },
  { a: 8, b: 12, set() { sides(10, 3, -21, ['jump', 'hands', 'jump', 'clap', 'wave'], rng(3), 1.75, 3.9); hangers(); fx.dust.visible = true; setVan(-.25, -17); },
    up(b, u, t) { const z = -17 + 15.5 * (1 - Math.pow(1 - u, 1.7)); vz = z; setVan(-.25 + .25 * Math.sin(b * .8), z, .05 * Math.cos(b * .8)); van.position.y = .025 * Math.abs(Math.sin(b * PI)) + .02 * Math.sin(b * 9); van.rotation.z = .018 * Math.sin(b * PI); return { p: V(lerp(1.5, .95, u), lerp(.55, .85, u), lerp(3.6, 5.4, u)), l: V(lerp(-.1, -.2, u), lerp(1.75, 1.35, u), z + 1.5), f: lerp(34, 44, u), fd: Math.max(3, 5 - z - 2), ap: .014, c: V(0, 0, lerp(-10, -2, u)), sh: 1.6 }; } },
  { a: 12, b: 14, set() { hangers(); sides(10, 24, -30, ['hands', 'jump', 'clap', 'hands']); setVan(.7, -20); },
    up(b, u) { const z = -22 + u * 13; vz = z; setVan(.7, z); van.position.y = .03 * Math.sin(b * 8); van.rotation.z = .02 * Math.sin(b * PI); return { p: V(lerp(-2.3, -2, u), lerp(1.0, 1.35, u), z + lerp(5.6, 4.6, u)), l: V(.45, 1.25, z + .4), f: 47, fd: 5, ap: .012, c: V(0, 0, z), sh: 1.8 }; } },
  { a: 14, b: 16, set() { P.kids.forEach((p, i) => place(p, [-.5, .06, .56][i], 0, [.05, 0, -.05][i], 'run', i * .37)); dog.root.visible = bola.visible = true; sides(6, 6, -34, ['clap', 'lean', 'groove', 'hands'], rng(9), 3.7, 4.8); },
    up(b, u) { const z = -14 + u * 8; P.kids.forEach((p, i) => p.root.position.z = z - [0, .7, .2][i]); dog.root.position.set(-.95 + .08 * Math.sin(b * 3), 0, z + .5); dog.root.rotation.y = .06; dog.pose(b); const h = Math.abs(Math.sin(b * PI * 1.0)); bola.position.set(.25 + .3 * Math.sin(b * 1.6), .115 + h * .3, z + .75); bola.rotation.set(b * 7, 0, b * 2); return { p: V(lerp(.6, -.3, u), .55, z + 4.5), l: V(-.08, .78, z), f: 38, fd: 4.3, ap: .018, c: V(0, 0, z), sh: 2 }; } },
  { a: 16, b: 18.5, set() { place(M, 0, 0, .1, 'rap'); for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1; place(O[i], s * (.85 + (i % 6) * .42), -1.5 - (i % 8) * .55, -s * .15, ['hands', 'jump', 'hands', 'wave', 'clap'][i % 5]); } setVan(1.7, -8.5, -.25); fx.dust.visible = true; },
    up(b, u) { return { p: V(lerp(.95, -.25, ss(0, 1, u)), lerp(.72, .98, u), lerp(3.1, 2.35, u)), l: V(0, lerp(1.12, 1.25, u), 0), f: 42, fd: lerp(3.05, 2.35, u), ap: .02, c: V(0, 0, -2), sh: 1.5 }; } },
  { a: 18.5, b: 20, set() { place(M, 0, 0, -.05, 'rap'); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; place(O[i + 4], s * (.7 + (i % 5) * .4), -1.9 - (i % 6) * .6, 0, ['hands', 'jump', 'wave'][i % 3]); } fx.dust.visible = true; },
    up(b, u) { return { p: V(lerp(-.7, -.42, u), lerp(1.42, 1.5, u), lerp(1.95, 1.7, u)), l: V(.05, 1.47, .05), f: 34, fd: 1.75, ap: .016, c: V(0, 0, -1), sh: 1.3 }; } },
  { a: 20, b: 22, set() { const c = [[4, 1], [6, 3], [8, 5], [10, 7], [12, 9]], q = [[0, 0], [-1.7, -1.6], [1.75, -1.3], [-.4, -3.4], [1.7, -4]]; c.forEach(([m, f], i) => { const [x, z] = q[i], r = .5 + i * 1.1, d = .27; place(O[m], x - Math.sin(r) * d, z - Math.cos(r) * d, r, 'funana'); place(O[f], x + Math.sin(r) * d, z + Math.cos(r) * d, r + PI, 'funana', 0); O[f].ph = O[m].ph; }); sides(16, 2, -20, ['clap', 'clap', 'groove', 'hands'], rng(4), 3, 4.8); fx.dust.visible = true; },
    up(b, u) { const a = lerp(-.55, .5, u); return { p: V(Math.sin(a) * 3.3, lerp(1.0, 1.45, u), Math.cos(a) * 3.3), l: V(0, 1.02, -.3), f: 45, fd: 3.3, ap: .018, c: V(0, 0, -2), sh: 1.4 }; } },
  { a: 22, b: 24, set() { for (let i = 0; i < 9; i++) place(O[i * 3 % 26], -1.5 + (i % 3) * 1.5 + (i / 3 | 0) * .25 - .2, -(i / 3 | 0) * 1.35, 0, 'step2').ph = (i / 3 | 0) * .02; O.slice(0, 27).forEach(p => p.flip = 1); sides(28, 3, -24, ['hands', 'jump', 'clap'], rng(8), 3.2, 4.8); fx.dust.visible = true; },
    up(b, u) { return { p: V(lerp(-.7, .6, u), lerp(.42, .8, u), lerp(4.1, 3.5, u)), l: V(0, lerp(1.15, 1.0, u), -.6), f: 48, fd: 3.7, ap: .014, c: V(0, 0, -2), sh: 1.6 }; } },
  { a: 24, b: 26.5, n: 1, set() { setVan(0, -6); place(M, 0, -5.7, 0, 'roof', 0, 2.18); for (let i = 0; i < 40; i++) { const r = i / 40, x = ((i * 7.31) % 6.2) - 3.1, z = 1.4 - r * 6; const nx = Math.abs(x) < 1.25 && z < -2.6 ? Math.sign(x || 1) * (1.4 + Math.abs(x)) : x; place(O[i], nx, z, PI + (nx * .12), ['jump', 'hands', 'jump', 'wave', 'hands'][i % 5]); } spk.visible = false; },
    up(b, u) { const e = ss(0, 1, u); return { p: V(lerp(-1.1, .5, e), lerp(1.55, 3.0, e), lerp(5.2, 3.4, e)), l: V(0, lerp(2.7, 2.9, e), -6), f: 46, fd: lerp(10.5, 9, e), ap: .014, c: V(0, 0, -4), sh: 1.4 }; } },
  { a: 26.5, b: 28, n: 1, set() { setVan(0, -6); place(M, 0, -4.9, .1, 'roof', 0, 2.18); for (let i = 0; i < 18; i++) place(O[i], ((i * 7.31) % 5.6) - 2.8, -1.2 - (i % 4) * .45, PI, 'hands'); fx.conf.visible = true; },
    up(b, u) { return { p: V(lerp(1.35, .3, u), 2.1, lerp(-1.4, -1.75, u)), l: V(0, 3.35, -4.95), f: 43, fd: 3.6, ap: .014, c: V(0, 0, -5), sh: 1.7 }; } },
  { a: 28, b: 32, n: 1, set() { setVan(0, -6); place(M, 0, -5.4, 0, 'roof', 0, 2.18); let j = 0; const all = [...O, P.gaita, P.ferro, P.peixe]; all.forEach((p, i) => { const x = ((i * 4.93) % 6.6) - 3.3, z = 2.6 - i / all.length * 13; const nx = Math.abs(x) < 1.3 && z < -2.8 && z > -9 ? Math.sign(x || 1) * (1.5 + Math.abs(x) * .9) : x; place(p, nx, z, Math.atan2(-nx, -5.5 - z), i < 40 ? ['jump', 'hands', 'jump', 'solo', 'wave'][i % 5] : ['gaita', 'ferro', 'groove'][i - 40]); }); P.kids.forEach((p, i) => place(p, -1 + i, 3.4, PI, 'jump')); fx.conf.visible = fx.fw.visible = true; },
    up(b, u) { const e = 1 - Math.pow(1 - u, 1.6); return { p: V(lerp(.8, 0, e), lerp(2.4, 7.6, e), lerp(2.6, 12.5, e)), l: V(0, lerp(3.6, 5.2, e), -12), f: 50, fd: 14, ap: .006, c: V(0, 0, -3), sh: .8 }; } },
];

let cur = null;
function setup(s) {
  P.all.forEach(p => { p.root.visible = false; p.van = null; }); van.visible = spk.visible = dog.root.visible = bola.visible = title.visible = fx.conf.visible = fx.dust.visible = fx.fw.visible = false; s.set();
  const n = s.n ? 1 : 0; U.night.value = n; scene.environment = envs[n]; scene.environmentIntensity = n ? 1.5 : .62; scene.fog.color.set(n ? '#0b0c1e' : '#8a4a3a'); if (!n) scene.fog.color.setRGB(.5, .17, .09); scene.fog.density = n ? .009 : .0085;
  key.color.set(n ? '#8fa8ff' : '#ff9d58'); key.intensity = n ? .9 : 6.5; fill.color.set(n ? '#ffb070' : '#ffd2b0'); fill.intensity = n ? .5 : .75; van.userData.beam.value = n ? .5 : .1; van.userData.wheels[0].parent.children.forEach(() => { });
}
const nz = (t, s) => Math.sin(t * 1.9 + s) * .5 + Math.sin(t * 3.7 + s * 2.3) * .3 + Math.sin(t * 7.1 + s * 5.1) * .12;
const kd = V(), cc = new THREE.Color();
function pose(s, t) { // estado do mundo no instante t; devolve a câmara
  const b = t / SPB, u = clamp((b - s.a) / (s.b - s.a)); U.t.value = t; U.beat.value = b; const k = hit(b, KICK, 4.5), sn = hit(b, SNARE, 4);
  const c = s.up(b, u, t); if (van.visible) { van.userData.wheels.forEach(w => w.rotation.x = van.position.z / .33); rideVan(); }
  for (const p of P.all) if (p.root.visible) posePerson(p, b); if (s.n && van.visible) { van.position.y = -.02 * k; M.root.position.y = 2.18 - .02 * k; }
  if (spk.visible) spk.userData.cones.forEach((m, i) => { m.position.z = .53 + (i < 2 ? .075 : .035) * hit(b, i < 2 ? KICK : [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], 7) * Math.cos((b % .25) * 60) ** 2; });
  world.palms.forEach(f => f(t)); fly(t); fx.up(t, c.c.x, c.c.z, Math.max(0, t - 26.5 * SPB) + .7, b - 28, c.p);
  world.bulbs.forEach((q, i) => { const on = s.n ? .35 + 1.5 * Math.exp(-(((b * 2 + q[4] * .5 + q[3]) % 4 + 4) % 4) * 1.2) + k * .8 : .55; const h = (q[4] + q[3]) % 3; cc.setRGB(...(s.n ? [[7, 3.2, .9], [6, 1.1, 1.6], [1.4, 3.6, 6]][h] : [2.6, 1.7, .8])).multiplyScalar(on); world.bm.setColorAt(i, cc); }); world.bm.instanceColor.needsUpdate = true;
  pts.forEach((l, i) => l.intensity = s.n ? 34 + 14 * k : 0); st[0].intensity = s.n ? 12 + 85 * hit(b, [0, 2], 2.2) : 0; st[1].intensity = s.n ? 12 + 85 * hit(b, [1, 3], 2.2) : 0;
  fill.intensity = s.n ? .7 : 2.1; const a = .02 * (c.sh ?? .7); c.p.x += nz(t, 1) * a; c.p.y += nz(t, 4) * a; c.l.x += nz(t, 7) * a * .8; c.l.y += nz(t, 9) * a * .8; c.f *= 1 - .022 * k - .012 * sn; c.roll = nz(t, 12) * .008 * (c.sh ?? .7); return c;
}
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = i / b | 0; } return r; };
function aim(c, i, n) {
  cam.fov = c.f; cam.position.copy(c.p); cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); cam.lookAt(c.l); cam.updateProjectionMatrix();
  const r = Math.sqrt((i + .5) / n), th = i * 2.39996, dx = n > 1 ? Math.cos(th) * r * c.ap : 0, dy = n > 1 ? Math.sin(th) * r * c.ap : 0; cam.translateX(dx); cam.translateY(dy); cam.updateMatrixWorld();
  const m = cam.projectionMatrix.elements; m[8] += -m[0] * dx / c.fd + (hal(i + 1, 2) - .5) * 2 / W * 1.15; m[9] += -m[5] * dy / c.fd + (hal(i + 1, 3) - .5) * 2 / H * 1.15; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const sx = n > 1 ? (hal(i + 1, 5) - .5) * 1.6 : 0, sy = n > 1 ? (hal(i + 1, 7) - .5) * 1.6 : 0, S = 17; key.target.position.copy(c.c); kd.copy(U.night.value ? V(-.35, .9, .55) : SUN).normalize(); key.position.copy(c.c).addScaledVector(kd, 70).add(V(sx, sy, 0)); const q = key.shadow.camera; q.left = -S; q.right = S; q.top = S; q.bottom = -S; q.updateProjectionMatrix();
  fill.target.position.copy(c.l); fill.position.copy(c.p).add(V(-1.5, 2.5, 0));
}
// ---------- Pós ----------
const rt = (w, h, d = false) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: d, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const A = rt(W, H, true), ACC = rt(W, H), RF = rt(W >> 1, H >> 1, true), B = [1, 2, 3, 4, 5, 6].map(i => rt(W >> i, H >> i)), RY = [rt(W >> 2, H >> 2), rt(W >> 2, H >> 2)]; REFL.tex.value = RF.texture;
const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
const sm = (f, u, o = {}) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f, ...o });
const add = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true };
const mA = sm('uniform sampler2D s;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(s,v).rgb,vec3(30.))*k,1.);}', { s: { value: A.texture }, k: { value: 1 } }, add);
const mD = sm('uniform sampler2D s;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=w*texture2D(s,v+vec2(i,j)*p).rgb;}c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.+.001,l),1.);}', { s: { value: null }, p: { value: new THREE.Vector2() }, th: { value: 0 } });
const mU = sm('uniform sampler2D s;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=w*texture2D(s,v+vec2(i,j)*p).rgb;}gl_FragColor=vec4(c/16.*.85,1.);}', { s: { value: null }, p: { value: new THREE.Vector2() } }, add);
const mR = sm('uniform sampler2D s;uniform vec2 sun;uniform float len;void main(){vec3 c=vec3(0.);float w=1.,W=0.;vec2 d=(sun-v)*len/12.,q=v;for(int i=0;i<12;i++){vec3 x=min(texture2D(s,clamp(q,0.,1.)).rgb,vec3(6.));c+=x*w;W+=w;w*=.93;q+=d;}gl_FragColor=vec4(c/W,1.);}', { s: { value: null }, sun: { value: new THREE.Vector2() }, len: { value: .7 } });
const mF = sm(`uniform sampler2D s,b,r;uniform float ray,uNight,fr,flash,fade,ex;uniform vec2 px;${NOISE}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=v-.5;float d=dot(c,c);vec2 ca=c*d*.006;vec3 x=vec3(texture2D(s,v+ca).r,texture2D(s,v).g,texture2D(s,v-ca).b);
 vec3 n=texture2D(s,v+vec2(px.x,0.)).rgb+texture2D(s,v-vec2(px.x,0.)).rgb+texture2D(s,v+vec2(0.,px.y)).rgb+texture2D(s,v-vec2(0.,px.y)).rgb;x=max(x+(x-n*.25)*.22,0.);
 x+=texture2D(b,v).rgb*mix(.075,.13,uNight)+texture2D(r,v).rgb*ray;x*=ex*(1.-d*.75);
 x=aces(x);float l=dot(x,vec3(.2126,.7152,.0722));
 vec3 sh=mix(vec3(.93,1.0,1.1),vec3(.92,.97,1.16),uNight),hi=vec3(1.06,1.,.92);x*=mix(sh,hi,smoothstep(.05,.7,l));x=mix(vec3(l),x,1.12);x=x*.985+vec3(.008,.007,.012);
 x=pow(max(x,0.),vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),.22);x+=(h13(vec3(gl_FragCoord.xy,fr))-.5)*.035*(1.-l*.6);
 x=mix(x,vec3(1.,.95,.85),flash);gl_FragColor=vec4(x*fade,1.);}`, { s: { value: ACC.texture }, b: { value: B[0].texture }, r: { value: RY[1].texture }, ray: { value: 0 }, uNight: U.night, fr: { value: 0 }, flash: { value: 0 }, fade: { value: 1 }, ex: { value: 1 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } });
const pass = (m, t, clear = true) => { quad.material = m; R.setRenderTarget(t); R.autoClear = clear; R.render(qs, qc); R.autoClear = true; };

const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.append(cv); const X = cv.getContext('2d'); R.setClearColor(0, 1);
const road = scene.children.find(o => o.material === undefined ? 0 : o.geometry?.type === 'PlaneGeometry' && o.position.z === -14);
function frame(i, n = 1) {
  const t = i / FPS, b = t / SPB; let s = SHOTS.find(s => b >= s.a - 1e-6 && b < s.b - 1e-6) || SHOTS.at(-1); if (s !== cur) { setup(s); cur = s; }
  // Reflexo do chão
  let c = pose(s, t); aim(c, 0, 1); const bi = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  rcam.fov = c.f; rcam.position.copy(c.p).setY(-c.p.y); rcam.up.set(0, -1, 0); rcam.lookAt(c.l.x, -c.l.y, c.l.z); rcam.updateProjectionMatrix(); rcam.updateMatrixWorld(); REFL.mat.value.copy(bi).multiply(rcam.projectionMatrix).multiply(rcam.matrixWorldInverse);
  const tv = title.visible; title.visible = false; road.visible = false; REFL.on.value = 0; R.shadowMap.autoUpdate = true; R.setRenderTarget(RF); R.render(scene, rcam); road.visible = true; title.visible = tv; REFL.on.value = 1;
  R.setRenderTarget(ACC); R.clear(); mA.uniforms.k.value = 1 / n;
  for (let j = 0; j < n; j++) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = j % 2 === 0; c = pose(s, t + (n > 1 ? (j + .5) / n * .5 / FPS : 0)); aim(c, j, n); R.setRenderTarget(A); R.render(scene, cam); pass(mA, ACC, false); }
  let src = ACC; B.forEach((q, k) => { mD.uniforms.s.value = src.texture; mD.uniforms.p.value.set(1 / src.width, 1 / src.height); mD.uniforms.th.value = k ? 0 : (s.n ? .8 : 1.3); pass(mD, q); src = q; });
  for (let k = B.length - 2; k >= 0; k--) { mU.uniforms.s.value = B[k + 1].texture; mU.uniforms.p.value.set(1 / B[k + 1].width, 1 / B[k + 1].height); pass(mU, B[k], false); }
  const sp = cam.position.clone().addScaledVector(SUN, 500).project(cam), on = !s.n && sp.z < 1; mR.uniforms.sun.value.set(sp.x * .5 + .5, sp.y * .5 + .5); mR.uniforms.len.value = .75; mR.uniforms.s.value = B[1].texture; pass(mR, RY[0]); mR.uniforms.len.value = .12; mR.uniforms.s.value = RY[0].texture; pass(mR, RY[1]);
  const F = mF.uniforms; F.ray.value = on ? .05 * ss(2.4, .8, Math.max(Math.abs(sp.x), Math.abs(sp.y))) : 0; F.fr.value = i % 97; F.ex.value = s.n ? 1.15 : .8; F.flash.value = .55 * Math.exp(-(b - 24) * 7) * (b >= 24) + .28 * Math.exp(-(b - 8) * 7) * (b >= 8 && b < 12); F.fade.value = ss(0, .5, b + .06) * (1 - ss(31.4, 31.95, b)); pass(mF, null);
  X.drawImage(R.domElement, 0, 0); text(b); return b;
}
function text(b) {
  const z = W / 720; X.textAlign = 'center'; X.textBaseline = 'alphabetic';
  if (b >= 29) { const e = ss(29, 29.35, b), k = hit(b, KICK, 5), a = 1 - ss(31.4, 31.9, b); X.save(); X.globalAlpha = e * a; X.translate(W / 2, H * .2); const q = lerp(1.35, 1, e) * (1 + .025 * k); X.scale(q, q); X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 26 * z; X.fillStyle = '#fff3dc'; X.font = `900 italic ${132 * z}px Inter`; X.fillText('NOS RUA', 0, 0); if (b >= 30) { X.globalAlpha = ss(30, 30.3, b) * a; X.font = `600 ${27 * z}px Inter`; X.fillStyle = '#ffc52e'; X.fillText('videoclipe feito só com código', 0, 54 * z); } X.restore(); }
}
window.ready = document.fonts.load('900 italic 50px Inter').then(() => true);
window.shoot = (i, n) => { frame(i, n); return cv.toDataURL('image/jpeg', .96).slice(23); };
window.stats = () => { const r = { calls: R.info.render.calls, tris: R.info.render.triangles }; R.info.reset(); return r; };
