// Model packs: fetched once, kept for the whole session.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ASSET } from '../core/art.ts';
import PACKS from './packs.json';

// The claude.ai page can't serve .glb, so there each model is base64 text inside a .json file.
const EXT = (globalThis as { __MODEL_EXT?: string }).__MODEL_EXT || 'glb';
// Without ImageBitmap the loader uses plain <img>, which that sandbox allows.
if (EXT !== 'glb') (globalThis as { createImageBitmap?: unknown }).createImageBitmap = undefined;
const loader = new GLTFLoader();

/** Shared between islands: never thrown away when an island closes. */
export const kept = new WeakSet<object>();
const keep = (g: THREE.BufferGeometry, m: THREE.Material) => { kept.add(g).add(m); const t = (m as THREE.MeshStandardMaterial).map; if (t) kept.add(t); };
const files = new Map<string, Promise<THREE.Group>>();
export function loadScene(name: string): Promise<THREE.Group> {
  let p = files.get(name);
  if (!p) {
    p = (async () => {
      const r = await fetch(`${ASSET}3d/${name}.${EXT}`); if (!r.ok) throw new Error(`${name}: ${r.status}`);
      let buf: ArrayBuffer;
      if (EXT === 'glb') buf = await r.arrayBuffer(); else { const s = atob(await r.json() as string), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); buf = u.buffer; }
      const scene = (await loader.parseAsync(buf, '')).scene; scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) keep(m.geometry, m.material as THREE.Material); }); return scene;
    })();
    p.catch(() => files.delete(name)); files.set(name, p);
  }
  return p;
}

export type Model = { geo: THREE.BufferGeometry; mat: THREE.Material; w: number; h: number; d: number };
const models = new Map<string, Model>(), mats = new Map<THREE.Material, THREE.Material>();
/** Light, matte version of a Blender material. */
function soft(m: THREE.MeshStandardMaterial, colors: boolean) {
  let n = mats.get(m);
  if (!n) { n = colors ? new THREE.MeshPhongMaterial({ vertexColors: true, shininess: m.roughness < .5 ? 90 : 12, specular: m.roughness < .5 ? '#888888' : '#1c1c1c' }) : new THREE.MeshLambertMaterial({ map: m.map, side: THREE.DoubleSide }); if (m.map) m.map.anisotropy = 4; mats.set(m, n); }
  return n;
}
function take(o: THREE.Mesh): Model {
  o.updateWorldMatrix(true, false);
  const g = o.geometry, p = g.attributes.position, f = new Float32Array(p.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(f, i * 3);
  const n = new THREE.BufferGeometry(); for (const k of ['normal', 'uv', 'color']) if (g.attributes[k]) n.setAttribute(k, g.attributes[k]);
  n.setAttribute('position', new THREE.BufferAttribute(f, 3)); n.setIndex(g.index); n.computeBoundingBox(); n.computeBoundingSphere();
  const b = n.boundingBox!.getSize(v);
  return { geo: n, mat: soft(o.material as THREE.MeshStandardMaterial, !!g.attributes.color), w: b.x, h: b.y, d: b.z };
}
export const packOf = (name: string) => (PACKS as Record<string, string>)[name] ?? `f-${name}`;
/** Loads every pack the names need. Friends come as `f-kind` files and may hold two parts (body and shiny eyes). */
export async function need(names: string[], tick?: () => void) {
  await Promise.all([...new Set(names.map(packOf))].map(async (p) => {
    const s = await loadScene(p); s.updateMatrixWorld(true);
    if (!p.startsWith('f-')) s.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !models.has(m.name)) { const t = take(m); kept.add(t.geo); models.set(m.name, t); } });
    tick?.();
  }));
}
export const model = (name: string) => { const m = models.get(name); if (!m) throw new Error('no model ' + name); return m; };
/** A character toy, one unit tall as sculpted. */
export async function toy(kind: string) {
  const s = await loadScene('f-' + kind), g = new THREE.Group();
  s.updateMatrixWorld(true); s.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const t = take(m); const n = new THREE.Mesh(t.geo, t.mat); g.add(n); } });
  return g;
}
