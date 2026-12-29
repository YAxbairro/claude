// Sky, sun, clouds and the turquoise sea with foam that hugs every coast.
import * as THREE from 'three';
import { Build, rng, toyMaterial } from './kit.ts';
import { coastPhases } from './terrain.ts';

export const HORIZON = '#bfeaf7';
export type Coast = { x: number; z: number; R: number; seed: number };

export function makeSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#2f9fe8') }, mid: { value: new THREE.Color('#8fdcf7') }, low: { value: new THREE.Color(HORIZON) }, sun: { value: SUN.clone().normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 d; uniform vec3 top, mid, low, sun;
      void main(){ vec3 n = normalize(d); float h = max(n.y, 0.);
        vec3 c = mix(low, mid, smoothstep(0., .22, h)); c = mix(c, top, smoothstep(.15, .75, h));
        float s = max(dot(n, sun), 0.); c += vec3(1., .95, .75) * (pow(s, 380.) * 1.4 + pow(s, 14.) * .22);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), m);
  s.frustumCulled = false; s.renderOrder = -10;
  return s;
}
export const SUN = new THREE.Vector3(-38, 62, 34);

export function makeClouds(n = 14, spread = 330) {
  const g = new THREE.Group();
  const r = rng(77);
  const shapes = [0, 1, 2].map((k) => {
    const b = new Build();
    const q = rng(k + 30);
    for (let i = 0; i < 6; i++) { const s = 2.6 + q() * 2.6; b.blob(s, '#d8ecf8', { c2: '#ffffff', p: [(i - 2.5) * 2.9, s * 0.35 + q() * 1.3, (q() - 0.5) * 3.4], s: [1, 0.72, 0.9], seed: i, rough: 0.06 }); }
    const geo = b.bake();
    return geo;
  });
  const mat = new THREE.MeshBasicMaterial({ color: '#fff', fog: false });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 toy; varying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = normal.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <color_fragment>', 'diffuseColor.rgb = mix(vec3(.72,.86,.96), vec3(1.), smoothstep(-.5,.55,vY));');
  };
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(shapes[i % 3], mat);
    const a = r() * 6.28, d = 120 + r() * (spread - 120);
    m.position.set(Math.cos(a) * d, 46 + r() * 38, Math.sin(a) * d);
    m.scale.setScalar(1.1 + r() * 1.5); m.rotation.y = r() * 6;
    g.add(m);
  }
  return { group: g, update: (dt: number, c: THREE.Vector3) => {
    g.position.x = c.x; g.position.z = c.z;
    for (const m of g.children) { m.position.x += dt * 1.1; if (m.position.x > spread) m.position.x = -spread; }
  } };
}

const NI = 6;
export function makeSea(all: Coast[]) {
  const isl = Array.from({ length: NI }, () => new THREE.Vector4(0, 0, -1, 0));
  const pha = Array.from({ length: NI }, () => new THREE.Vector3());
  const U = {
    t: { value: 0 }, isl: { value: isl }, pha: { value: pha }, sun: { value: SUN.clone().normalize() }, cam: { value: new THREE.Vector3() },
    fogC: { value: new THREE.Color(HORIZON) }, near: { value: 90 }, far: { value: 330 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `precision highp float; varying vec3 w; uniform float t; uniform vec4 isl[${NI}]; uniform vec3 pha[${NI}]; uniform vec3 sun, cam, fogC; uniform float near, far;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      // two-point voronoi edge: the cartoon net of light on shallow water
      float net(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.;
        for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = vec2(x,y); vec2 o = vec2(h21(i+g), h21(i+g+7.7)); o = .5 + .42*sin(t*.7 + 6.28*o); float d = length(g+o-f); if (d<a){ b=a; a=d; } else if (d<b) b=d; }
        return smoothstep(.09, .01, b-a); }
      void main(){
        float m = -60.;
        for (int k=0;k<${NI};k++){ vec4 q = isl[k]; if (q.z < 0.) continue; vec2 d = w.xz - q.xy; float a = atan(d.y, d.x); vec3 p = pha[k];
          float c = q.z * (1. + .06*sin(2.*a+p.x) + .045*sin(3.*a+p.y) + .022*sin(5.*a+p.z)); m = max(m, c - length(d)); }
        float dist = length(cam - w);
        float lod = smoothstep(160., 30., dist);
        float n = vn(w.xz*.09 + t*.05), n2 = vn(w.xz*.35 - t*.12);
        float inl = smoothstep(3., 7., m);
        float dep = mix(-m + (n-.5)*3., 2.5, inl);
        vec3 shallow = vec3(.36,.93,.88), midc = vec3(.07,.72,.86), deep = vec3(.03,.42,.76);
        vec3 c = mix(shallow, midc, smoothstep(0., 8., dep)); c = mix(c, deep, smoothstep(6., 26., dep));
        c += (n2-.5)*.05;
        c += net(w.xz*.36) * vec3(.13,.15,.13) * lod * (1. - .75*smoothstep(4.,20.,dep));
        // foam: a soft lip on the sand plus two rings that travel to the shore
        float wob = (vn(w.xz*.8 + t*.25)-.5)*1.1;
        float s = -m + wob;
        float lip = smoothstep(1.1, .35, s) * smoothstep(-7., -3., s);
        float ph = fract(s*.2 + t*.13);
        float ring = smoothstep(.88,.94,ph)*smoothstep(1.,.97,ph)*smoothstep(8.5,2.,s)*smoothstep(.4,1.6,s)*smoothstep(.25,.6,vn(w.xz*.5+3.));
        float foam = clamp(max(lip*.9, ring*.85), 0., 1.);
        c = mix(c, vec3(1.), foam);
        // glitter
        vec3 V = normalize(cam - w); vec3 N = normalize(vec3((vn(w.xz*1.1+t*.6)-.5)*.5, 1., (vn(w.xz*1.1-t*.5+9.)-.5)*.5)); vec3 H = normalize(V+sun);
        float g = pow(max(dot(N,H),0.), 220.); c += g * vec3(1.,.97,.85) * .9;
        float fr = pow(1.-max(V.y,0.), 4.); c = mix(c, vec3(.62,.88,.97), fr*.45);
        float a = mix(.5, .97, smoothstep(.0, 5., dep)); a = max(a, foam);
        a = mix(a, 1., smoothstep(60., 120., dist));
        c = mix(c, fogC, smoothstep(near, far, dist));
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2), m);
  mesh.renderOrder = 5; mesh.frustumCulled = false;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0d86bf' }));
  floor.position.y = -3.6; floor.frustumCulled = false;
  const group = new THREE.Group(); group.add(floor, mesh);
  return { group, update: (t: number, focus: THREE.Vector3, cam: THREE.Vector3) => {
    U.t.value = t; U.cam.value.copy(cam);
    mesh.position.set(focus.x, 0, focus.z); floor.position.set(focus.x, -3.6, focus.z);
    const near = [...all].sort((a, b) => Math.hypot(a.x - focus.x, a.z - focus.z) - Math.hypot(b.x - focus.x, b.z - focus.z)).slice(0, NI);
    near.forEach((q, i) => { isl[i].set(q.x, q.z, q.R, 0); pha[i].set(...coastPhases(q.seed)); });
    for (let i = near.length; i < NI; i++) isl[i].z = -1;
  } };
}

export function makeLights(scene: THREE.Scene, shadows = true) {
  const hemi = new THREE.HemisphereLight('#f0f8ff', '#d9cf9c', 2.15);
  const sun = new THREE.DirectionalLight('#fff1d2', 2.3);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(1536, 1536);
  const c = sun.shadow.camera; c.left = -34; c.right = 34; c.top = 34; c.bottom = -34; c.near = 1; c.far = 160;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);
  return { sun, hemi, follow: (p: THREE.Vector3) => { const k = 68 / 1536 * 4; const x = Math.round(p.x / k) * k, z = Math.round(p.z / k) * k; sun.target.position.set(x, 0, z); sun.position.set(x + SUN.x, SUN.y, z + SUN.z); } };
}
export { toyMaterial };
