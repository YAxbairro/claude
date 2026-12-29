// Writes src/w3/packs.json: which model file holds each prop. Sculpted packs (x*) win over cut-outs (k*).
import fs from 'node:fs';
const dir = 'public/assets/3d/', out = {};
for (const f of fs.readdirSync(dir).filter((f) => /^(k\d\d|x\d|g)\.glb$/.test(f)).sort((a, b) => (a[0] === 'k' ? 0 : 1) - (b[0] === 'k' ? 0 : 1))) {
  const b = fs.readFileSync(dir + f), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  for (const n of j.nodes) if (n.mesh !== undefined) out[n.name] = f.slice(0, -4);
}
fs.writeFileSync('src/w3/packs.json', JSON.stringify(out)); console.log(Object.keys(out).length, 'props');
