// Makes the two character models lighter for cheap tablets (fewer triangles,
// only the animations the game uses). usage: node scripts/simplify-chars.mjs
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { simplify, weld, prune, dedup, quantize, meshopt, dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const KEEP = ['idle', 'walk', 'skip', 'jump', 'wave', 'happy', 'cheer', 'dance', 'swim'];
for (const [f, ratio] of [['yuna', 0.42], ['tanha', 0.3]]) {
  const p = `public/assets/3d/${f}.glb`, doc = await io.read(p);
  for (const a of doc.getRoot().listAnimations()) if (!KEEP.includes(a.getName())) a.dispose();
  await doc.transform(dequantize(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.004 }), prune(), dedup(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(p, doc);
  let t = 0; for (const m of doc.getRoot().listMeshes()) for (const q of m.listPrimitives()) t += q.getIndices().getCount() / 3;
  console.log(f, t, 'triangles', doc.getRoot().listAnimations().map((a) => a.getName()).join(), doc.getRoot().listNodes().map((n) => n.getName()).join().slice(0, 900));
}
