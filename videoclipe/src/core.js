// Base: tempo, aleatório determinista, geometria com cor por vértice, materiais.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };

export const BPM = 96, FPS = 24, BEATS = 32, SPB = 60 / BPM, DUR = BEATS * SPB;
export const KICK = [0, 0.75, 2, 2.75], SNARE = [1, 3];
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const hit = (b, list, k = 5) => { const m = ((b % 4) + 4) % 4; let v = 0; for (const h of list) { let d = m - h; if (d < 0) d += 4; v = Math.max(v, Math.exp(-d * k)); } return v; };

export const SUN = new THREE.Vector3(0.16, 0.17, -1).normalize();
export const U = { t: { value: 0 }, beat: { value: 0 }, night: { value: 0 }, kick: { value: 0 } };

// Neblina que brilha na direção do sol
const sd = `vec3(${SUN.toArray().map(v => v.toFixed(4)).join(',')})`;
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG\nvarying float vFogDepth; varying vec3 vFogW;\n#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW; uniform float fogDensity;\n#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG\nvFogDepth=-mvPosition.z; vec4 fw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFogW=(modelMatrix*fw).xyz;\n#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG\n float ff=1.-exp(-fogDensity*vFogDepth*exp(-max(vFogW.y,0.)*.05));
 float gl=pow(max(dot(normalize(vFogW-cameraPosition),${sd}),0.),6.);
 vec3 fc=mix(fogColor,fogColor*vec3(2.6,1.75,1.05)+vec3(.12,.05,0.)*step(.2,fogColor.r),gl);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,clamp(ff,0.,1.));\n#endif`;

export const NOISE = `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.1)*.28+vn(p*4.3)*.17;}`;
const BUMP = `vec3 bumpN(vec3 n,float h,float k){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
 vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);
 vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-k*g);}`;

// kind: clean | wall | cobble | cloth | sea
const cache = {};
export function material(kind = 'clean', extra = {}) {
  if (cache[kind]) return cache[kind];
  const m = new THREE.MeshStandardMaterial({ vertexColors: kind !== 'sea' && kind !== 'cobble', side: kind === 'cloth' ? THREE.DoubleSide : THREE.FrontSide, ...extra });
  const attr = m.vertexColors;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: U.t, uBeat: U.beat, uNight: U.night, uRefl: REFL.tex, uReflM: REFL.mat, uReflOn: REFL.on });
    s.vertexShader = `uniform float uT; varying vec3 vWP; varying vec3 vRM; ${attr ? 'attribute vec3 aRM;' : ''} uniform mat4 uReflM; varying vec4 vRef;\n` + s.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${attr ? 'vRM=aRM;' : 'vRM=vec3(.8,0.,0.);'}
      ${kind === 'cloth' ? `vec3 w0=(modelMatrix*vec4(position,1.)).xyz; float a=aRM.z; vRM.z=0.;
        float g=sin(uT*2.3+w0.x*1.3+w0.z*.9)+.5*sin(uT*5.1+w0.x*4.+w0.y*3.+w0.z*3.);
        transformed.z+=a*(.22*g+.12); transformed.x+=a*.1*sin(uT*3.1+w0.z*2.+w0.y*4.);` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz; vRef=uReflM*vec4(vWP,1.);`);
    let col = '', nor = '', rough = 'roughnessFactor=vRM.x;', emi = '';
    if (kind === 'wall') {
      col = `float n1=fbm(vWP*1.1),n2=vn(vec3(vWP.x*5.,vWP.y*.55,vWP.z*5.));
        diffuseColor.rgb*=mix(.74,1.1,n1)*mix(.86,1.04,n2);
        float gr=smoothstep(1.1,0.,vWP.y+n1*.7-.35); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.13,.09),gr*.5);
        float hh=fbm(vWP*9.);`;
      nor = `normal=bumpN(normal,hh,.02*smoothstep(26.,4.,vViewPosition.z));`;
    }
    if (kind === 'cobble') {
      col = `vec2 q=vWP.xz*vec2(5.2,6.6);q.x+=sin(q.y*.35)*.25;q.y+=(vn(vec3(vWP.xz*2.3,7.))-.5)*.75;float row=floor(q.y);q.x+=mod(row,2.)*.5+h13(vec3(row,1.,2.))*.3;
        vec2 id=floor(q),f=fract(q)-.5;float r=h13(vec3(id,3.));
        float e=max(abs(f.x)*1.02,abs(f.y)*1.06);float hh=smoothstep(.5,.3,e)*(.75+.25*r)+.12*vn(vWP*30.);
        float far=smoothstep(34.,7.,vViewPosition.z);
        vec3 cb=mix(vec3(.12,.105,.1),vec3(.27,.225,.19),r)*mix(.8,1.15,fbm(vWP*.7));
        diffuseColor.rgb=mix(vec3(.17,.14,.115),mix(vec3(.1,.075,.055),cb,smoothstep(.0,.55,hh)),far);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.23,.15),smoothstep(.5,.75,fbm(vWP*.45+9.))*.42);
        float wet=smoothstep(.5,.6,fbm(vec3(vWP.xz*.33,4.)))*uNight;`;
      nor = `normal=bumpN(normal,hh*(1.-wet*.85),.035*far);`;
      rough = `roughnessFactor=mix(.62-.18*r,.08,wet);`;
      emi = `if(uReflOn>.5){vec2 ru=vRef.xy/vRef.w+normal.xy*.012;vec3 rc=texture2D(uRefl,ru).rgb;
        float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.);
        totalEmissiveRadiance+=rc*mix(mix(.03+.05*fr,.05+.13*fr,uNight),.25+.6*fr,wet);}`;
    }
    if (kind === 'sea') {
      col = `diffuseColor.rgb=mix(vec3(.02,.09,.12),vec3(.01,.02,.05),uNight);
        float hh=vn(vec3(vWP.xz*vec2(.5,1.1)+vec2(uT*.4,uT*.9),uT*.5))+.5*vn(vec3(vWP.xz*vec2(1.6,3.2)-uT*.6,uT*.8));
        float foam=smoothstep(.62,.9,sin((vWP.z+74.)*.9-uT*1.6+vn(vec3(vWP.x*.4,0.,uT*.3))*3.))*smoothstep(-90.,-70.,vWP.z);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7),foam*.7);`;
      nor = `normal=normalize(normal+(viewMatrix*vec4((vn(vec3(vWP.xz*1.4+uT,uT))-.5)*.35,0.,(hh-.75)*.5,0.)).xyz);`;
      rough = `roughnessFactor=.16+foam*.6;`;
    }
    if (attr) emi = `if(vRM.z>0.)totalEmissiveRadiance+=vColor.rgb*vRM.z;
      if(vRM.z<0.){float id=fract(-vRM.z*7.137);float on=step(.3,id);float sq=step(.42,fract(id*5.3+floor(uBeat)*.381));
      totalEmissiveRadiance+=mix(vec3(1.,.62,.28),vec3(1.,.82,.5),fract(id*9.))*on*mix(.55,1.9*(.35+.65*sq),uNight);}`;
    s.fragmentShader = `uniform float uT,uBeat,uNight,uReflOn; uniform sampler2D uRefl; varying vec3 vWP; varying vec3 vRM; varying vec4 vRef;\n${NOISE}\n` + s.fragmentShader
      .replace('void main() {', `${BUMP}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${col}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${attr ? 'metalnessFactor=vRM.y;' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${nor}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${emi}`);
  };
  m.customProgramCacheKey = () => kind;
  return cache[kind] = m;
}
export const REFL = { tex: { value: null }, mat: { value: new THREE.Matrix4() }, on: { value: 0 } };

// Junta muitas peças numa só malha. rm = [rugosidade, metal, emissão]
const _o = new THREE.Object3D(), _c = new THREE.Color();
export class Part {
  constructor() { this.g = []; }
  add(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], rm = [.75, 0, 0], fn) {
    if (geo === sph && Math.max(...[].concat(scl)) < .055) geo = sphLow;
    const g = geo.clone(); g.deleteAttribute('uv');
    _o.position.set(...pos); _o.rotation.set(...rot); _o.scale.set(...(typeof scl === 'number' ? [scl, scl, scl] : scl)); _o.updateMatrix();
    g.applyMatrix4(_o.matrix);
    const n = g.attributes.position.count, c = new Float32Array(n * 3), r = new Float32Array(n * 3); _c.set(color);
    for (let i = 0; i < n; i++) { c.set([_c.r, _c.g, _c.b], i * 3); r.set(typeof fn === 'function' ? fn(g.attributes.position, i, rm) : rm, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aRM', new THREE.BufferAttribute(r, 3));
    if (!g.index) g.setIndex([...Array(n).keys()]);
    this.g.push(g); return this;
  }
  mesh(kind = 'clean', cast = true) {
    const m = new THREE.Mesh(mergeGeometries(this.g), material(kind)); m.castShadow = cast; m.receiveShadow = true; this.g = []; return m;
  }
}
const gc = {}; const memo = (k, f) => gc[k] ??= f();
export const box = memo('b', () => new THREE.BoxGeometry(1, 1, 1));
export const sph = memo('s', () => new THREE.SphereGeometry(1, 20, 14));
const sphLow = memo('sl', () => new THREE.SphereGeometry(1, 10, 7));
export const cyl = memo('c', () => new THREE.CylinderGeometry(1, 1, 1, 18));
export const lathe = (pts, seg = 18) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg);
export const rbox = (w, h, d, r) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const e = Math.min(r, d / 2 - .001) * .6; const g = new THREE.ExtrudeGeometry(s, { depth: d - e * 2, bevelSize: e, bevelOffset: -e, bevelThickness: e, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - e * 2) / 2); return smooth(g); };
export const smooth = (g, a = .75) => toCreasedNormals(g, a);
export function textPlane(txt, w, h, { bg = '#fff', fg = '#111', font = '900 italic', emi = 0, pad = .12 } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
  let fs = c.height * (1 - pad * 2); x.font = `${font} ${fs}px Inter`; const tw = x.measureText(txt).width; if (tw > 512 * (1 - pad)) { fs *= 512 * (1 - pad) / tw; x.font = `${font} ${fs}px Inter`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg; x.fillText(txt, 256, c.height * .53);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .6, transparent: !bg, emissive: emi ? 0xffffff : 0, emissiveMap: emi ? t : null, emissiveIntensity: emi })); m.receiveShadow = true; return m;
}
