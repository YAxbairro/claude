// Builds artifact/index.html: the built game with CSS and JS inlined, for
// publishing as a claude.ai Artifact (assets are published next to it).
import fs from 'node:fs';
const html = fs.readFileSync('dist/index.html', 'utf8');
const js = html.match(/src="\.\/(assets\/index-[^"]+\.js)"/)[1];
const css = html.match(/href="\.\/(assets\/index-[^"]+\.css)"/)[1];
const code = fs.readFileSync('dist/' + js, 'utf8').replace(/<\/script/gi, '<\\/script');
// Fonts travel inside the page.
const style = fs.readFileSync('dist/' + css, 'utf8').replace(/<\/style/gi, '<\\/style')
  .replace(/url\(\.\/([^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync('dist/assets/' + f).toString('base64')})`).replace(/,\s*url\([^)]+\.woff\)\s*format\([^)]*\)/g, '');
const page = `<!DOCTYPE html>
<html lang="pt"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<title>Ilhas da Yuna</title>
<meta name="claude:search" content="Jogo educativo em português e inglês para crianças a partir dos 4 anos. Uma menina e a sua gata exploram 35 ilhas num mundo 3D de desenho animado: andam, encontram animais, navegam de barco, fazem mini-jogos de números, letras, sílabas, inglês e lógica e salvam amigos presos em bolhas.">
<meta name="theme-color" content="#1fb5d1">
<style>${style}</style></head><body>
<div id="app"></div>
<div id="boot"><div class="boot-spinner"></div></div>
<script>window.__MODEL_EXT = 'json'</script>
<script type="module">${code}</script>
</body></html>
`;
fs.mkdirSync('artifact', { recursive: true });
fs.writeFileSync('artifact/index.html', page);
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => e.isDirectory() ? walk(d + '/' + e.name) : files.push((d + '/' + e.name).slice(5)));
walk('dist/assets');
// That host doesn't serve .glb: each model travels as base64 text in a .json file.
fs.rmSync('artifact/assets/3d', { recursive: true, force: true }); fs.mkdirSync('artifact/assets/3d', { recursive: true });
for (const f of files.filter((f) => f.endsWith('.glb'))) fs.writeFileSync('artifact/' + f.replace(/glb$/, 'json'), JSON.stringify(fs.readFileSync('dist/' + f).toString('base64')));
if (files.filter((f) => /assets\/index-[^/]+\.js$/.test(f)).length > 1) throw new Error('the page needs all its code in one chunk');
const assets = files.filter((f) => !/assets\/(index-|baloo)/.test(f)).map((f) => f.replace(/\.glb$/, '.json'));
fs.writeFileSync('artifact/files.json', JSON.stringify(assets));
console.log('page KB', Math.round(page.length / 1024), 'assets', assets.length);
