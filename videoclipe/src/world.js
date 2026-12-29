// Rua inspirada na Praia: casas, mar, coqueiros, fitas, roupa ao vento, Hiace, colunas.
import { THREE, U, SUN, Part, material, sph, cyl, box, lathe, rbox, textPlane, smooth, rng, lerp, ss, clamp, NOISE } from './core.js';
const PI = Math.PI, W = [.85, 0, 0];

export function sky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: U.t, uNight: U.night, uEnv: { value: 0 } }, vertexShader: `varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}`,
    fragmentShader: `varying vec3 d;uniform float uT,uNight,uEnv;${NOISE}
    void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 S=vec3(${SUN.toArray().map(v => v.toFixed(4)).join(',')});float s=max(dot(r,S),0.);
    vec3 c=mix(vec3(1.05,.36,.1),vec3(.85,.25,.16),smoothstep(0.,.16,y));c=mix(c,vec3(.4,.17,.3),smoothstep(.12,.42,y));c=mix(c,vec3(.08,.12,.36),smoothstep(.35,.95,y));
    vec2 q=r.xz/(r.y+.12);float cl=fbm(vec3(q*vec2(.7,1.7)+uT*.012,uT*.01));cl=smoothstep(.47,.8,cl)*smoothstep(.02,.16,y);
    c=mix(c,mix(vec3(.5,.2,.3),vec3(2.2,.95,.42),pow(s,3.)),cl*.75);
    c+=vec3(1.6,.75,.25)*pow(s,12.)*.32+vec3(2.2,1.2,.45)*pow(s,90.);c+=vec3(26.,18.,9.)*smoothstep(.99885,.9991,s)*(1.-uEnv*.7);
    vec3 n=mix(vec3(.075,.06,.16),vec3(.012,.02,.07),smoothstep(0.,.5,y));n+=vec3(.2,.08,.1)*exp(-y*9.)*.6;n+=vec3(.05,.045,.1)*cl;
    vec3 g=floor(r*190.);float st=step(.9972,h13(g))*smoothstep(.06,.3,y);n+=st*vec3(.9,.95,1.2)*(.5+.5*sin(uT*4.+h13(g+3.)*30.))*(1.-cl)*(1.-uEnv);
    vec3 M=normalize(vec3(-.3,.5,-1.));float mm=max(dot(r,M),0.);n+=vec3(2.6,2.7,3.)*smoothstep(.9992,.99935,mm)*(1.-uEnv)+vec3(.12,.14,.22)*pow(mm,60.);
    c=mix(c,n,uNight);if(r.y<0.)c=mix(c,mix(vec3(.24,.12,.08),vec3(.015,.015,.03),uNight),smoothstep(0.,-.12,r.y));gl_FragColor=vec4(c,1.);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(100, 40, 24), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}

const PAL = ['#e2725b', '#e9b44c', '#3fa7a0', '#6fb7d6', '#f1e3cb', '#d96a86', '#9cc069', '#f0935a', '#4f7fb8', '#f4d58d'];
export function street(scene) {
  const R = rng(12), S = new Part(), cloth = new Part(), cables = new Part();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 110), material('cobble')); road.rotation.x = -PI / 2; road.position.z = -14; road.receiveShadow = true; scene.add(road);
  const cloths = ['#f3efe6', '#e85a8a', '#2a5db0', '#e8b321', '#d8402f', '#8fd0d8', '#f3efe6', '#2f8f4e', '#7a3fa0'];
  const hang = (x, y, z, w, h, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, h, 8, 10); cloth.add(g, col, [x, y - h / 2, z], [0, ry, 0], 1, [.9, 0, 0], (p, i, rm) => [rm[0], 0, clamp((y - p.getY(i)) / h) * Math.min(1, h)]); };
  const wire = (a, b, sag, r = .012, col = '#15110f', n = 14) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t))); } cables.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 5), col); return pts; };
  const signs = ['MERCEARIA', 'BAR', 'CABELEIREIRO', 'PADARIA', 'SNACK-BAR', 'OFICINA'];
  let si = 0, last = '';
  for (const s of [-1, 1]) {
    S.add(box, '#8d7f70', [s * 4.45, .07, -14], [0, 0, 0], [1.7, .14, 110], W); S.add(box, '#b3a797', [s * 3.62, .075, -14], [0, 0, 0], [.16, .17, 110], W);
    for (let z = 34; z > -56;) {
      const w = 4.6 + R() * 2.6, fl = 1 + Math.floor(R() * 2.7), fh = 2.95, dp = 7, x0 = s * 5.3, xc = s * (5.3 + dp / 2), zc = z - w / 2; let col; do col = PAL[Math.floor(R() * PAL.length)]; while (col === last); last = col;
      const H = fl * fh + .25, raw = fl > 1 && R() < .3; // último piso por rebocar
      const n = s * -1, face = x0 + n * .01, trim = R() < .6 ? '#f6efe0' : new THREE.Color(col).multiplyScalar(.55).getStyle();
      const hOk = raw ? H - fh : H;
      S.add(box, col, [xc, hOk / 2, zc], [0, 0, 0], [dp, hOk, w - .02], W);
      if (raw) { S.add(box, '#8b8379', [xc, hOk + fh / 2, zc], [0, 0, 0], [dp, fh, w - .06], W); for (let i = 0; i < 9; i++) S.add(box, '#6d665d', [x0 + n * .008, hOk + .2 + i * .31, zc], [0, 0, 0], [.02, .025, w - .06], W); }
      S.add(box, new THREE.Color(col).multiplyScalar(.5).getStyle(), [x0 + n * .02, .5, zc], [0, 0, 0], [.05, .85, w - .02], W);
      for (let f = 1; f <= fl; f++) S.add(box, trim, [x0 + n * .05, f * fh + (f === fl ? .16 : 0), zc], [0, 0, 0], [.16, f === fl ? .3 : .14, w], W);
      const nb = w > 5.6 ? 3 : 2, doorAt = Math.floor(R() * nb), shop = R() < .5, colD = PAL[Math.floor(R() * PAL.length)], dc = new THREE.Color(colD).multiplyScalar(.55).getStyle();
      for (let f = 0; f < fl; f++) for (let i = 0; i < nb; i++) {
        const zz = z - w * (i + .5) / nb, y = f * fh, id = -(R() * .97 + .02);
        if (f === 0 && i === doorAt) { S.add(box, trim, [face, 1.2, zz], [0, 0, 0], [.14, 2.3, 1.12], W); S.add(box, dc, [face + n * .04, 1.15, zz], [0, 0, 0], [.12, 2.14, .92], [.55, 0, 0]); for (const a of [.55, 1.2, 1.85]) S.add(box, new THREE.Color(dc).multiplyScalar(.75).getStyle(), [face + n * .1, a, zz], [0, 0, 0], [.02, .46, .62], W); S.add(box, '#a59a8b', [x0 + n * .22, .2, zz], [0, 0, 0], [.42, .15, 1.2], W); S.add(sph, '#ffc23d', [face + n * .13, 1.15, zz + .36], [0, 0, 0], .035, [.3, 1, 0]); continue; }
        const ww = 1.02, wh = 1.2, wy = y + 1.62;
        S.add(box, trim, [face, wy, zz], [0, 0, 0], [.12, wh + .2, ww + .2], W); S.add(box, '#20242c', [face + n * .035, wy, zz], [0, 0, 0], [.08, wh, ww], [.12, .1, id]);
        S.add(box, trim, [face + n * .08, wy, zz], [0, 0, 0], [.03, wh, .05], W); S.add(box, trim, [face + n * .08, wy + .1, zz], [0, 0, 0], [.03, .05, ww], W); S.add(box, trim, [face + n * .1, wy - wh / 2 - .1, zz], [0, 0, 0], [.24, .07, ww + .3], W);
        if (R() < .55) for (const q of [-1, 1]) { S.add(box, dc, [face + n * .16, wy, zz + q * (ww / 2 + .2)], [0, q * n * .5, 0], [.05, wh, .5], [.6, 0, 0]); for (let j = 0; j < 7; j++) S.add(box, new THREE.Color(dc).multiplyScalar(.7).getStyle(), [face + n * .195, wy - .48 + j * .16, zz + q * (ww / 2 + .2)], [0, q * n * .5, 0], [.03, .03, .42], W); }
        if (f > 0 && !raw && R() < .5) { S.add(box, trim, [x0 + n * .45, y + .06, zz], [0, 0, 0], [.95, .13, 1.75], W); for (let j = 0; j < 9; j++) S.add(cyl, '#1c1a1a', [x0 + n * .88, y + .5, zz - .82 + j * .205], [0, 0, 0], [.013, .82, .013], [.4, .7, 0]); for (const q of [-1, 1]) for (let j = 0; j < 4; j++) S.add(cyl, '#1c1a1a', [x0 + n * (.2 + j * .2), y + .5, zz + q * .84], [0, 0, 0], [.013, .82, .013], [.4, .7, 0]); S.add(box, '#1c1a1a', [x0 + n * .88, y + .92, zz], [0, 0, 0], [.05, .04, 1.72], [.4, .7, 0]); if (R() < .6) { S.add(cyl, '#b5563a', [x0 + n * .7, y + .27, zz + .6], [0, 0, 0], [.13, .26, .13], W); for (let j = 0; j < 9; j++) S.add(sph, j % 4 ? '#3f7a3a' : '#e85a8a', [x0 + n * (.7 + Math.cos(j * 2.4) * .12), y + .5 + (j % 3) * .08, zz + .6 + Math.sin(j * 2.4) * .12], [0, 0, 0], .1, W); } else for (let j = 0; j < 3; j++) hang(x0 + n * .95, y + .9, zz - .5 + j * .5, .42, .55 + R() * .2, cloths[Math.floor(R() * 9)], PI / 2); }
      }
      if (shop) { const az = z - w * (((doorAt + 1) % nb) + .5) / nb, ac = PAL[Math.floor(R() * PAL.length)]; for (let j = 0; j < 8; j++) S.add(box, j % 2 ? ac : '#f6efe0', [x0 + n * .55, 2.5, az - .87 + j * .25], [0, 0, n * -.38], [1.15, .035, .25], W); const t = textPlane(signs[si++ % 6], 1.9, .38, { bg: ac, fg: '#15110f', emi: .12, font: '900' }); t.position.set(x0 + n * .1, 2.95, az); t.rotation.y = n * PI / 2; scene.add(t); }
      // Telhado: depósito, ferros à espera do próximo piso, roupa
      S.add(box, trim, [xc, H + .02, zc], [0, 0, 0], [dp, .04, w], W);
      if (R() < .6) { const bx = x0 - n * 1.4; S.add(cyl, R() < .5 ? '#2a5db0' : '#17171a', [bx, H + .75, zc + 1], [0, 0, 0], [.52, 1.1, .52], [.45, 0, 0]); S.add(cyl, '#17171a', [bx, H + 1.35, zc + 1], [0, 0, 0], [.3, .14, .3], W); S.add(box, '#8b8379', [bx, H + .1, zc + 1], [0, 0, 0], [1.2, .2, 1.2], W); }
      if (R() < .6) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) S.add(cyl, '#6b3d28', [x0 - n * .2 + (j - 1) * .05, H + .4 + R() * .1, z - .3 - i * (w - .6) / 3 + (j % 2) * .06], [R() * .1, 0, R() * .1], [.009, .8, .009], W);
      if (R() < .55) { const y = H + 1.55, x = x0 - n * .6; for (const q of [-1, 1]) S.add(cyl, '#5a4632', [x, H + .8, zc + q * (w / 2 - .5)], [0, 0, 0], [.03, 1.6, .03], W); wire([x, y, zc - w / 2 + .5], [x, y, zc + w / 2 - .5], .06, .008); for (let j = 0; j < 5; j++) hang(x, y - .05, zc - w / 2 + 1 + j * (w - 2) / 4, .5 + R() * .3, .6 + R() * .5, cloths[Math.floor(R() * 9)], PI / 2); }
      z -= w;
    }
    // Postes
    for (let i = 0; i < 5; i++) { const z = 14 - i * 16 - (s > 0 ? 6 : 0); S.add(cyl, '#5d4a3a', [s * 3.95, 3.3, z], [0, 0, 0], [.085, 6.6, .085], W); S.add(box, '#4a3a2e', [s * 3.95, 6.2, z], [0, 0, 0], [1.1, .09, .09], W); S.add(box, '#4b4f55', [s * 3.35, 5.6, z], [0, 0, s * .12], [1.2, .05, .05], W); S.add(box, '#fff1d0', [s * 2.8, 5.63, z], [0, 0, s * .12], [.42, .07, .2], [.4, 0, 1.6]); if (i) for (const q of [-.45, .45]) wire([s * 3.95 + q, 6.27, z], [s * 3.95 + q, 6.27, z + 16], .35, .011); }
  }
  // Fitas de festa e lâmpadas
  const flags = ['#e8402f', '#ffc52e', '#2a72d0', '#f6efe0', '#27a35a', '#e85a9a']; const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.13, 0, 0, 0, -.34, 0, .13, 0, 0]), 3)); tri.computeVertexNormals();
  const bulbs = [];
  for (let i = 0; i < 13; i++) {
    const z = 9 - i * 4.6, y = 4.7 + (i % 3) * .25, y2 = 4.7 + ((i + 1) % 3) * .25, p = wire([-5.25, y, z], [5.25, y2, z - 1.6], .55, .008, '#2a2420', 26);
    if (i % 2 === 0) p.forEach((v, j) => { if (j && j < 26) cloth.add(tri, flags[j % 6], [v.x, v.y, v.z], [0, 0, 0], 1, [.85, 0, 0], (q, k, rm) => [rm[0], 0, k === 1 ? .5 : 0]); });
    else p.forEach((v, j) => { if (j % 2) bulbs.push([v.x, v.y - .07, v.z, i, j]); });
  }
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(.058, 10, 8), new THREE.MeshBasicMaterial({ fog: false }), bulbs.length); const o = new THREE.Object3D(); bulbs.forEach((b, i) => { o.position.set(b[0], b[1], b[2]); o.updateMatrix(); bm.setMatrixAt(i, o.matrix); bm.setColorAt(i, new THREE.Color(1, 1, 1)); }); scene.add(bm);
  // Fim da rua: muro, areia, mar, ilhas
  S.add(box, '#e9dcc4', [0, .42, -57.5], [0, 0, 0], [80, .84, .4], W); S.add(box, '#c9b28a', [0, -.5, -64], [.05, 0, 0], [300, .5, 16], W); S.add(box, '#8d7f70', [0, -.04, -54], [0, 0, 0], [80, .1, 8], W);
  scene.add(S.mesh('wall'), cables.mesh('clean'), cloth.mesh('cloth'));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 520), material('sea')); sea.rotation.x = -PI / 2; sea.position.set(0, -.85, -330); scene.add(sea);
  for (const [x, z, w, h, sd] of [[-85, -230, 70, 26, 1], [70, -260, 90, 20, 2], [-10, -300, 60, 9, 3], [-150, -250, 80, 36, 4], [160, -270, 90, 34, 5]]) { const g = new THREE.ConeGeometry(1, 1, 26, 9), a = g.attributes.position, r = rng(sd), n = Array.from({ length: 27 }, () => r()); for (let i = 0; i < a.count; i++) { const t = Math.round((Math.atan2(a.getX(i), a.getZ(i)) + PI) / (2 * PI) * 26) % 26, q = .7 + n[t] * .55; a.setX(i, a.getX(i) * q); a.setZ(i, a.getZ(i) * q); a.setY(i, a.getY(i) * (.8 + .3 * n[(t + 3) % 26])); } g.computeVertexNormals(); const m = new Part().add(g, '#5a3a35', [x, h / 2 - 2, z], [0, 0, 0], [w, h, 24], W).mesh('clean', false); scene.add(m); }
  // Coqueiros
  const palms = []; for (const [x, z, h, l] of [[-7.5, -59, 7.4, .5], [6.5, -60, 8.4, -.6], [11, -59.5, 6.6, .4], [-13, -60, 8, -.3], [-3.9, -59.6, 6.2, .7], [17, -60, 7.6, .3]]) palms.push(palm(scene, x, z, h, l));
  return { bulbs, bm, palms };
}
function palm(scene, x, z, h, lean) {
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(lean * 2 * t * t, h * t, 0)); }
  const c = new THREE.CatmullRomCurve3(pts), p = new Part(); p.add(new THREE.TubeGeometry(c, 20, .16, 8), '#6b543f', [0, 0, 0], [0, 0, 0], 1, W); for (let i = 0; i < 16; i++) { const q = c.getPoint(i / 16); p.add(new THREE.TorusGeometry(.165, .02, 5, 12), '#4f3d2d', q.toArray(), [PI / 2, 0, 0], 1, W); }
  const g = new THREE.Group(); g.add(p.mesh()); const crown = new THREE.Group(); crown.position.copy(pts[8]); const fr = []; const leaf = new THREE.PlaneGeometry(.1, .8, 1, 3); leaf.translate(0, -.4, 0);
  for (let i = 0; i < 13; i++) { const f = new Part(), L = 2.5 + (i % 3) * .35, up = .55 - (i % 4) * .35; const cur = t => [0, up * L * t - 1.55 * t * t, L * t * .92]; for (let j = 1; j < 17; j++) { const t = j / 16, q = cur(t); for (const s of [-1, 1]) f.add(leaf, j % 2 ? '#4d7a34' : '#5f8c3c', q, [.5 + t * .5, 0, s * (1.15 - t * .35)], [1, .95 - Math.abs(t - .35) * .7, 1], [.55, 0, 0]); f.add(box, '#7c8a45', q, [.3 + t * .8, 0, 0], [.035, .035, .2], W); } const m = f.mesh('palm'); m.material.side = THREE.DoubleSide; const w = new THREE.Group(); w.rotation.y = i / 13 * PI * 2 + (i % 2) * .2; w.add(m); crown.add(w); fr.push(m); }
  const nuts = new Part(); for (let i = 0; i < 5; i++) nuts.add(sph, '#8a6a2f', [Math.cos(i * 1.26) * .17, -.14, Math.sin(i * 1.26) * .17], [0, 0, 0], [.12, .14, .12], W); crown.add(nuts.mesh()); g.add(crown); g.position.set(x, -.3, z); scene.add(g);
  return t => { crown.rotation.z = -.05 + .05 * Math.sin(t * 1.3 + x); fr.forEach((m, i) => { m.rotation.x = .07 * Math.sin(t * 2.1 + i * 1.3 + x); m.rotation.z = .1 * Math.sin(t * 1.7 + i * 2.1); }); };
}

export function hiace() {
  const g = new THREE.Group(), tp = (y) => 1 - .1 * ss(1.05, 2.05, y), hw = .86;
  const taper = geo => { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * tp(a.getY(i))); return smooth(geo, .6); };
  // perfil em (z,y): frente = +z
  const prof = new THREE.Shape(); prof.moveTo(-2.28, .36); prof.lineTo(2.28, .36); prof.quadraticCurveTo(2.4, .36, 2.4, .5); prof.lineTo(2.37, .98); prof.quadraticCurveTo(2.35, 1.1, 2.24, 1.16); prof.lineTo(1.66, 1.93); prof.quadraticCurveTo(1.56, 2.05, 1.38, 2.07); prof.lineTo(-2.05, 2.07); prof.quadraticCurveTo(-2.3, 2.05, -2.33, 1.82); prof.lineTo(-2.4, .5); prof.quadraticCurveTo(-2.4, .36, -2.28, .36);
  const cut = (zc) => { const h = new THREE.Path(); h.absarc(zc, .36, .4, 0, PI * 2); return h; };
  const ext = (sh, w, bev, seg = 4) => { const e = new THREE.ExtrudeGeometry(sh, { depth: w - bev * 2, bevelSize: bev, bevelOffset: -bev, bevelThickness: bev, bevelSegments: seg, curveSegments: 10 }); e.translate(0, 0, -(w - bev * 2) / 2); e.rotateY(-PI / 2); e.scale(-1, 1, 1); const ix = []; const a = e.attributes.position; for (let i = 0; i < a.count; i += 3) for (const k of ['position', 'normal', 'uv']) { const q = e.attributes[k]; for (let c = 0; c < q.itemSize; c++) { const o = i * q.itemSize, n = q.itemSize, t = q.array[o + n + c]; q.array[o + n + c] = q.array[o + 2 * n + c]; q.array[o + 2 * n + c] = t; } } return e; };
  const paint = [.22, .15, 0], blue = '#128fa3', p = new Part();
  const body = taper(ext(prof, hw * 2, .11));
  p.add(body, blue, [0, 0, 0], [0, 0, 0], 1, paint);
  { const n = p.g[0], a = n.attributes.position, c = n.attributes.color, w = new THREE.Color('#f4efe2'), y = new THREE.Color('#ffb81f'); for (let i = 0; i < a.count; i++) if (a.getY(i) > 1.9) c.setXYZ(i, w.r, w.g, w.b); }
  const GL = [.06, .35, 0];
  for (const s of [-1, 1]) {
    // faixas
    for (const [y, h, c] of [[1.0, .1, '#f4efe2'], [.89, .06, '#ffb81f'], [.81, .04, '#d8402f']]) p.add(box, c, [s * (hw + .001), y, -.05], [0, 0, 0], [.012, h, 4.4], paint);
    const win = (a, b, y0 = 1.17, y1 = 1.82, sl = 0) => { const sh = new THREE.Shape(), r = .07; sh.moveTo(a + r, y0); sh.lineTo(b - r, y0); sh.quadraticCurveTo(b, y0, b - sl * .1, y0 + r); sh.lineTo(b - sl, y1 - r); sh.quadraticCurveTo(b - sl - .02, y1, b - sl - r, y1); sh.lineTo(a + r, y1); sh.quadraticCurveTo(a, y1, a, y1 - r); sh.lineTo(a, y0 + r); sh.quadraticCurveTo(a, y0, a + r, y0); const e = new THREE.ExtrudeGeometry(sh, { depth: .02, bevelEnabled: false }); e.rotateY(-PI / 2); e.translate(.01, 0, 0); const t = e.attributes.position; for (let i = 0; i < t.count; i++) { t.setX(i, t.getX(i) + s * hw * tp(t.getY(i)) + s * .003); } e.computeVertexNormals(); return e; };
    p.add(win(1.02, 2.02, 1.17, 1.82, .5), '#0b1015', [0, 0, 0], [0, 0, 0], 1, GL); p.add(win(.02, .93), '#0b1015', [0, 0, 0], [0, 0, 0], 1, GL); p.add(win(-1.02, -.07), '#0b1015', [0, 0, 0], [0, 0, 0], 1, GL); p.add(win(-2.1, -1.11), '#0b1015', [0, 0, 0], [0, 0, 0], 1, GL);
    for (const z of [.975, -.03, -1.07]) p.add(box, '#0a4a55', [s * (hw + .003), .85, z], [0, 0, 0], [.008, .9, .014], W); for (const z of [.86, .1]) p.add(rbox(.03, .035, .16, .012), '#d9dde0', [s * (hw + .015), 1.07, z], [0, 0, 0], 1, [.2, .9, 0]);
    p.add(box, '#17171a', [s * (hw + .1), 1.3, 1.82], [0, 0, 0], [.2, .03, .03], W); p.add(rbox(.05, .26, .16, .02), '#17171a', [s * (hw + .2), 1.36, 1.82], [0, s * .2, 0], 1, [.4, 0, 0]);
    for (const z of [1.5, -1.45]) { p.add(new THREE.TorusGeometry(.375, .045, 8, 24, PI), '#0d6f80', [s * (hw - .005), .37, z], [0, PI / 2, 0], 1, paint); p.add(cyl, '#0a0a0b', [s * (hw - .1), .37, z], [0, 0, PI / 2], [.37, .22, .37], [1, 0, 0]); }
    p.add(rbox(.34, .2, .05, .04), '#f7fbff', [s * .6, .84, 2.39], [-.05, 0, 0], 1, [.08, .2, .9]); p.add(rbox(.09, .18, .05, .02), '#ff9a2b', [s * .81, .84, 2.375], [-.05, s * .3, 0], 1, [.15, 0, .5]); p.add(rbox(.13, .36, .04, .02), '#e01b12', [s * .74, .98, -2.385], [0, 0, 0], 1, [.2, 0, 1.2]);
    p.add(cyl, '#c8ccd0', [s * .68, 2.16, -.3], [PI / 2, 0, 0], [.022, 3, .022], [.3, .9, 0]); for (const z of [1.1, -.3, -1.7]) p.add(cyl, '#c8ccd0', [s * .68, 2.11, z], [0, 0, 0], [.018, .1, .018], [.3, .9, 0]);
  }
  for (let i = 0; i < 7; i++) p.add(cyl, '#c8ccd0', [0, 2.16, 1.1 - i * .47], [0, 0, PI / 2], [.016, 1.36, .016], [.3, .9, 0]);
  // para-brisas
  const ws = rbox(1.4, .8, .02, .1); p.add(ws, '#0b1015', [0, 1.555, 1.962], [-.646, 0, 0], [1, 1, 1], GL); p.add(rbox(1.24, .6, .02, .08), '#0b1015', [0, 1.5, -2.383], [-.03, 0, 0], 1, GL);
  for (const s of [-.3, .3]) p.add(box, '#111', [s, 1.35, 2.13], [-.646, 0, .9], [.02, .5, .02], W);
  p.add(rbox(.86, .15, .04, .03), '#15171a', [0, .84, 2.39], [-.05, 0, 0], 1, [.4, .2, 0]); for (let i = 0; i < 4; i++) p.add(box, '#c8ccd0', [0, .79 + i * .034, 2.413], [0, 0, 0], [.8, .009, .01], [.25, .9, 0]);
  p.add(rbox(1.74, .24, .2, .07), '#1b1d20', [0, .47, 2.36], [0, 0, 0], 1, [.5, 0, 0]); p.add(rbox(1.74, .2, .16, .06), '#1b1d20', [0, .47, -2.38], [0, 0, 0], 1, [.5, 0, 0]);
  g.add(p.mesh());
  const lab = (t, w, h, pos, rot, o) => { const m = textPlane(t, w, h, o); m.position.set(...pos); m.rotation.set(...rot); g.add(m); return m; };
  lab('100% KÓDIGU', 1.3, .17, [0, 1.8, 1.806], [-.646, 0, 0], { bg: '#ffb81f', fg: '#15110f', emi: .15 }); lab('ST·96·BPM', .46, .12, [0, .5, 2.465], [0, 0, 0], { bg: '#f5f3ee', font: '800' }); lab('ST·96·BPM', .46, .12, [0, .5, -2.466], [0, PI, 0], { bg: '#f5f3ee', font: '800' });
  for (const s of [-1, 1]) lab('PRAIA', .86, .2, [s * (hw + .012), .62, -.5], [0, s * PI / 2, 0], { bg: null, fg: '#f4efe2' });
  const wheels = []; for (const s of [-1, 1]) for (const z of [1.5, -1.45]) { const w = new Part(); w.add(new THREE.TorusGeometry(.235, .095, 12, 28), '#141414', [0, 0, 0], [0, PI / 2, 0], [1, 1, 1.05], W); w.add(cyl, '#c9cdd2', [0, 0, 0], [0, 0, PI / 2], [.17, .1, .17], [.3, .85, 0]); for (let i = 0; i < 6; i++) w.add(box, '#2a2c30', [s * .052, Math.cos(i * PI / 3) * .11, Math.sin(i * PI / 3) * .11], [i * PI / 3, 0, 0], [.012, .05, .045], W); const m = w.mesh(); m.position.set(s * (hw - .02), .33, z); g.add(m); wheels.push(m); }
  const beams = new THREE.Group(); const bmM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: .2 } }, vertexShader: `varying float a;varying vec3 n,v;void main(){a=uv.y;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}`, fragmentShader: `varying float a;varying vec3 n,v;uniform float k;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(vec3(1.,.85,.6)*k*a*a*f,1.);}` });
  const cg = new THREE.CylinderGeometry(.1, 1.3, 7, 24, 1, true); cg.translate(0, -3.5, 0); cg.rotateX(-PI / 2); for (const s of [-1, 1]) { const c = new THREE.Mesh(cg, bmM); c.position.set(s * .6, .84, 2.42); c.rotation.x = .07; beams.add(c); } g.add(beams);
  g.userData = { wheels, beam: bmM.uniforms.k }; return g;
}

export function speakers() {
  const g = new THREE.Group(), cones = [], p = new Part();
  for (const [x, y, w, h] of [[0, .62, 1.15, 1.2], [1.2, .62, 1.15, 1.2], [.1, 1.72, 1, .95], [1.15, 1.72, 1, .95]]) {
    p.add(rbox(w, h, .8, .04), '#1a1a1d', [x, y, 0], [0, 0, 0], 1, [.7, 0, 0]); for (const s of [-1, 1]) for (const q of [-1, 1]) p.add(box, '#a7abb0', [x + s * (w / 2 - .05), y + q * (h / 2 - .05), .37], [0, 0, 0], [.12, .12, .09], [.35, .9, 0]);
    const r = Math.min(w, h) * .4; p.add(new THREE.TorusGeometry(r, .035, 10, 36), '#ffb81f', [x, y, .47], [0, 0, 0], [1, 1, 2], [.3, .3, 0]);
    const c = new Part(); c.add(lathe([[r * .28, -.1], [r * .55, -.05], [r * .82, 0]], 36), '#5b5d66', [0, 0, 0], [PI / 2, 0, 0], 1, [.6, 0, 0]); c.add(new THREE.TorusGeometry(r * .88, .035, 8, 36), '#101012', [0, 0, 0], [0, 0, 0], 1, [.8, 0, 0]); c.add(sph, '#e8b321', [0, 0, -.09], [0, 0, 0], [r * .32, r * .32, .06], [.25, .6, 0]); const m = c.mesh('cone'); m.material.side = THREE.DoubleSide; m.position.set(x, y, .53); g.add(m); cones.push(m);
  }
  g.add(p.mesh()); g.userData.cones = cones; return g;
}
export const ball = () => { const p = new Part().add(sph, '#f5f3ee', [0, 0, 0], [0, 0, 0], .115, [.5, 0, 0]), a = new THREE.IcosahedronGeometry(1).attributes.position, v = new Set(); for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(q => q.toFixed(2)).join(); if (!v.has(k)) { v.add(k); p.add(sph, '#15151a', k.split(',').map(q => q * .083), [0, 0, 0], .0375, [.5, 0, 0]); } } return p.mesh(); };

export function gulls(scene) {
  const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, .1, 0, 0, -.1, .4, 0, -.04, .4, 0, -.04, .4, 0, .08, 0, 0, .1]), 3)); w.computeVertexNormals(); const tip = w.clone().scale(1, 1, .7); const mat = new THREE.MeshStandardMaterial({ color: '#efe9e0', side: THREE.DoubleSide }); const L = [];
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(), a = []; g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6).scale(.07, .06, .22), mat)); for (const s of [1, -1]) { const x = new THREE.Group(); x.scale.x = s; x.add(new THREE.Mesh(w, mat)); const t = new THREE.Mesh(tip, mat); t.position.x = .4; x.add(t); g.add(x); a.push([x, t, s]); } g.scale.setScalar(1.5); scene.add(g); L.push([g, a]); }
  return t => L.forEach(([g, a], i) => { const th = t * (.22 + i % 3 * .05) + i * 1.7, r = 7 + (i % 5) * 3.5; g.position.set(Math.cos(th) * r + (i % 2 ? 4 : -4), 9 + (i % 4) * 1.6 + Math.sin(t + i), -34 + Math.sin(th) * r * 1.4); g.rotation.set(0, -th, -.3, 'YXZ'); const f = Math.sin(t * 7 + i * 2) * ss(-.3, .4, Math.sin(t * .9 + i)); for (const [x, m, s] of a) { x.rotation.z = s * (.18 + .5 * f); m.rotation.z = -.25 + .4 * Math.sin(t * 7 + i * 2 - .9); } });
}
export function particles(scene) {
  const R = rng(5), N = 420, q = Array.from({ length: N }, () => [R(), R(), R(), R(), R()]); const o = new THREE.Object3D(), c = new THREE.Color();
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.075, .045), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .4, emissive: 0x222222 }), N); conf.frustumCulled = false; const pal = ['#ff3d2e', '#ffc52e', '#2a8cff', '#fff', '#2fc56b', '#ff5fa8']; q.forEach((_, i) => conf.setColorAt(i, c.set(pal[i % 6])));
  const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 5, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.15, .55), transparent: true, opacity: .75 }), 260); dust.frustumCulled = false;
  const FN = 9, FP = 130, fp = new Float32Array(FN * FP * 3), fc = new Float32Array(FN * FP * 3), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('color', new THREE.BufferAttribute(fc, 3)); const fw = new THREE.Points(fg, new THREE.PointsMaterial({ size: .5, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); fw.frustumCulled = false; scene.add(conf, dust, fw);
  const fcs = [[9, 3, 1.2], [1.5, 4, 10], [9, 6, 1.5], [2, 9, 4], [10, 1.8, 5]];
  return { conf, dust, fw, up(t, cx, cz, ct, fb, cp) {
    if (conf.visible) q.forEach((a, i) => { const y = 6.8 - ((ct * (.55 + a[3] * .5) + a[1] * 7) % 7); const born = ct * 9 > a[4] * 7; o.position.set(cx + (a[0] - .5) * 9 + Math.sin(t * 1.7 + i) * .3, born ? y : -9, cz + (a[2] - .5) * 12); o.rotation.set(t * (3 + a[3] * 6) + i, t * 2 + i, i); o.updateMatrix(); conf.setMatrixAt(i, o.matrix); }), conf.instanceMatrix.needsUpdate = true;
    if (dust.visible) { for (let i = 0; i < 260; i++) { const a = q[i]; o.rotation.set(0, 0, 0); o.position.set(cx + ((a[0] + t * .03) % 1 - .5) * 8, .2 + ((a[1] + t * .02 * (1 + a[3])) % 1) * 3.6 + Math.sin(t + i) * .08, cz + (a[2] - .5) * 12); o.scale.setScalar(cp && cp.distanceTo(o.position) < 1.6 ? .0001 : 1); o.updateMatrix(); dust.setMatrixAt(i, o.matrix); } dust.instanceMatrix.needsUpdate = true; o.scale.setScalar(1); }
    if (fw.visible) { for (let f = 0; f < FN; f++) { const age = fb - f * .75 + 1, r = rng(f * 31 + 7), ox = (r() - .5) * 34, oy = 19 + r() * 13, oz = -88, col = fcs[f % 5], al = age > 0 ? Math.max(0, 1 - age / 3.4) : 0; for (let i = 0; i < FP; i++) { const u = r() * 2 - 1, th = r() * PI * 2, s = Math.sqrt(1 - u * u), rr = (7.5 + r() * 1.5) * (1 - Math.exp(-Math.max(age, 0) * 1.7)), k = (f * FP + i) * 3; fp[k] = ox + Math.cos(th) * s * rr; fp[k + 1] = oy + u * rr - .6 * age * age; fp[k + 2] = oz + Math.sin(th) * s * rr; const tw = al * al * (.6 + .4 * Math.sin(t * 40 + i * 9)); fc[k] = col[0] * tw; fc[k + 1] = col[1] * tw; fc[k + 2] = col[2] * tw; } } fg.attributes.position.needsUpdate = fg.attributes.color.needsUpdate = true; }
  } };
}
