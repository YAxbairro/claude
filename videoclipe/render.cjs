// node render.cjs --w 720 --n 12 --frames 0-479 --out frames
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const a = {}; process.argv.slice(2).forEach((v, i, l) => { if (v.startsWith('--')) a[v.slice(2)] = l[i + 1]; });
(async () => {
  const w = +(a.w || 720), n = +(a.n || 12), out = path.resolve(a.out || 'frames'); fs.mkdirSync(out, { recursive: true });
  const list = (a.frames || '0-479').split(',').flatMap(r => { const [x, y] = r.split('-').map(Number); return y === undefined ? [x] : Array.from({ length: y - x + 1 }, (_, i) => x + i); });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: Math.floor(w * 16 / 9) } });
  p.on('console', m => /error/i.test(m.type()) && console.log(m.text().split('\n').filter(l => /ERROR|^>/.test(l) || !/Shader/.test(m.text())).slice(0, 6).join('\n').slice(0, 700))); p.on('pageerror', e => console.log('PAGE', e.stack.slice(0, 900)));
  await p.goto(`file://${__dirname}/index.html?w=${w}`); await p.waitForFunction('window.ready', null, { timeout: 60000 }); await p.evaluate('ready');
  const t0 = Date.now(); let c = 0, ne = 0;
  for (const i of list) { const f = path.join(out, String(i).padStart(4, '0') + '.jpg'); if (a.resume && fs.existsSync(f)) continue; fs.writeFileSync(f, Buffer.from(await p.evaluate(`shoot(${i},${n})`), 'base64')); c++; if (c % 20 === 0 || c === 1) console.log(i, ((Date.now() - t0) / c / 1000).toFixed(2) + 's/frame', JSON.stringify(await p.evaluate('stats()'))); }
  console.log('done', c, ((Date.now() - t0) / 1000).toFixed(0) + 's'); await b.close();
})();
