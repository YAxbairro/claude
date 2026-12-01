// Conecta Diáspora 2027 — materiais (impressão, crachás, merch, digital, redes)
// Uso: node mat.js <pasta materiais>
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const { chromium } = require('playwright');
const React = require('react'), RDS = require('react-dom/server'), fa = require('react-icons/fa6');
const ROOT = process.argv[2], LOGO = path.join(ROOT, '00-logo');
const N = '#012776', B2 = '#0A3A9E', B3 = '#1E56C8', MB = '#36659E', SKY = '#6E98E8', L = '#ECFA4D', CR = '#FCF5E2', W = '#FFFFFF', MUTED = '#C9D3E8';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- helpers (unidades livres: px para digital, mm para impressão) ----------
const band = (cx, cy, r, w, c, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const disc = (cx, cy, r, c, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${o}"/>`;
const rect = (x, y, w, h, c, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${extra}/>`;
function waves(x0, x1, y0, n, gap, amp, period, c, o, sw = 2) {
  let s = ''; const step = (x1 - x0) / 120;
  for (let i = 0; i < n; i++) { const p = []; for (let x = x0; x <= x1 + 0.01; x += step) p.push(`${x.toFixed(2)},${(y0 + i * gap + amp * Math.sin(x / period * 2 * Math.PI + i * .35)).toFixed(2)}`); s += `<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="${sw}" opacity="${o}"/>`; }
  return s;
}
const ISL = [[-25.17, 17.05, .22, .13, -20], [-24.97, 16.84, .1, .06, 0], [-24.75, 16.76, .045, .03, 0], [-24.27, 16.6, .2, .06, -12], [-22.93, 16.73, .06, .13, 0], [-22.82, 16.1, .16, .14, 10], [-23.18, 15.22, .08, .1, 0], [-23.62, 15.08, .14, .23, 15], [-24.38, 14.93, .1, .1, 0], [-24.7, 14.85, .05, .05, 0]];
function constellation(ox, oy, k, targets, u = 1, o = {}) {
  const P = ISL.map(([lon, lat, rx, ry, rot]) => ({ x: ox + (lon + 25.4) * k, y: oy + (17.3 - lat) * k, rx: rx * k * 1.7, ry: ry * k * 1.7, rot }));
  let s = ''; const links = [[0, 3], [1, 4], [3, 5], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [3, 7]];
  for (const [a, b] of links) s += `<line x1="${P[a].x}" y1="${P[a].y}" x2="${P[b].x}" y2="${P[b].y}" stroke="${o.net || '#9DB9F2'}" stroke-width="${3.5 * u}" opacity=".95"/>`;
  const pr = { x: P[7].x + .03 * k, y: P[7].y + .17 * k };
  for (const [tx, ty, bend = .2] of targets) { const mx = (pr.x + tx) / 2, my = (pr.y + ty) / 2, dx = tx - pr.x, dy = ty - pr.y; s += `<path d="M${pr.x},${pr.y} Q${mx - dy * bend},${my + dx * bend} ${tx},${ty}" fill="none" stroke="${o.arc || L}" stroke-width="${5 * u}"/>` + disc(tx, ty, 11 * u, o.arc || L); }
  for (const p of P) s += `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" transform="rotate(${p.rot} ${p.x} ${p.y})" fill="${o.isl || CR}"/>`;
  for (const p of P) s += disc(p.x, p.y, 4 * u, o.pt || W);
  return s + disc(pr.x, pr.y, 10 * u, o.arc || L) + band(pr.x, pr.y, 18 * u, 3 * u, o.arc || L, .8);
}
function T(x, y, lines, o = {}) {
  const { size = 40, font = 'Inter', weight = 400, color = W, anchor = 'start', lh = 1.15, ls = 0, style = 'normal' } = o;
  const arr = Array.isArray(lines) ? lines : [lines];
  return `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-style="${style}" font-size="${size}" fill="${color}" text-anchor="${anchor}" letter-spacing="${ls}">` +
    arr.map((l, i) => { const t = typeof l === 'string' ? { t: l } : l; return `<tspan x="${x}" dy="${i ? size * lh : 0}"${t.c ? ` fill="${t.c}"` : ''}>${esc(t.t)}</tspan>`; }).join('') + '</text>';
}
const D = (x, y, lines, size, color, o = {}) => T(x, y, lines, { font: 'Anton', size, color, lh: o.lh || 1.02, anchor: o.anchor, ls: o.ls || 0 });
const lbl = (x, y, t, c, size, o = {}) => T(x, y, t, { size, weight: 700, color: c, ls: size * 0.28, anchor: o.anchor });
// logo vetorial (SVG embutido); w = largura; devolve [svg, altura]
const logoCache = {};
let uid = 0;
function logo(file, x, y, w) {
  if (!logoCache[file]) logoCache[file] = fs.readFileSync(path.join(LOGO, file + '.svg'), 'utf8');
  const src = logoCache[file]; const vw = +src.match(/width="([\d.]+)"/)[1], vh = +src.match(/height="([\d.]+)"/)[1];
  const tag = 'u' + (uid++);
  const inner = src.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/id="([^"]+)"/g, `id="$1${tag}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${tag})`);
  const h = w * vh / vw;
  return [`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}">${inner}</svg>`, h];
}
const L1 = (...a) => logo(...a)[0];
// QR vetorial com o símbolo ao centro
const QRM = JSON.parse(fs.readFileSync(path.join(__dirname, 'qr.json')));
function qr(x, y, size, fg = N, bg = CR) {
  const n = QRM.length, q = 2, m = size / (n + 2 * q); let d = '';
  QRM.forEach((row, r) => row.forEach((v, c) => { if (v) d += `M${(x + (c + q) * m).toFixed(3)},${(y + (r + q) * m).toFixed(3)}h${m.toFixed(3)}v${m.toFixed(3)}h${(-m).toFixed(3)}z`; }));
  const cs = size * 0.26, cx = x + size / 2, cy = y + size / 2;
  return rect(x, y, size, size, bg, size * 0.04) + `<path d="${d}" fill="${fg}"/>` + rect(cx - cs / 2, cy - cs / 2, cs, cs, N, cs * 0.18) + L1('simbolo-sobre-escuro-recortado', cx - cs * 0.4, cy - cs * 0.26, cs * 0.8);
}
async function icon(Comp, color) { const s = RDS.renderToStaticMarkup(React.createElement(Comp, { color: color, fill: color })); return { vb: s.match(/viewBox="([^"]+)"/)[1], inner: s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/currentColor/g, color), color }; }
function placeIcon(i, x, y, size) { return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${i.vb}" fill="${i.color}">${i.inner}</svg>`; }
const svgDoc = (w, h, bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg ? rect(0, 0, w, h, bg) : ''}${body}</svg>`;

// ---------- saída ----------
let browser;
const made = [];
async function out(dir, name, w, h, bg, body, o = {}) {
  const d = path.join(ROOT, dir); fs.mkdirSync(d, { recursive: true });
  const s = svgDoc(w, h, bg, body);
  if (o.svg !== false) fs.writeFileSync(path.join(d, name + '.svg'), s);
  if (o.pdf) { // w,h em mm (já com escala aplicada)
    const page = await browser.newPage();
    await page.setContent(`<html><head><style>@page{margin:0}html,body{margin:0;padding:0}</style></head><body>${s.replace('<svg ', `<svg style="display:block;width:${w}mm;height:${h}mm" `)}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: path.join(d, name + '.pdf'), width: `${w}mm`, height: `${h}mm`, printBackground: true });
    await page.close();
  }
  const pw = o.png || (o.pdf ? 1600 : w);
  await sharp(Buffer.from(s), { density: 300 }).resize({ width: Math.round(pw) }).png().toFile(path.join(d, name + (o.pdf ? '-preview' : '') + '.png'));
  made.push(path.join(dir, name)); return s;
}


const BAIW = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../bai/logo-white.png')).toString('base64');
const BAIC = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../bai/logo.png')).toString('base64');
const BAR = 470 / 1127;
const bai = (x, y, w, white = true) => `<image href="${white ? BAIW : BAIC}" x="${x}" y="${y}" width="${w}" height="${w * BAR}"/>`;
(async () => {
  browser = await chromium.launch();
  const O = process.argv[3];
  // 1. Backdrop co-branded (300x200)
  { const W_ = 3020, H_ = 2020; let s = ''; const cw = 520, ch = 300;
    for (let r = 0; r * ch < H_ + ch; r++) for (let c = -1; c * cw < W_ + cw; c++) {
      const x = c * cw + (r % 2 ? cw / 2 : 0) + 20, y = r * ch + 50;
      s += (r + c) % 2 ? bai(x + 70, y + 10, 330) : L1('logo-horizontal-sobre-escuro', x, y, 440);
    }
    await out(O, 'bai-backdrop', W_, H_, N, s, { pdf: false, png: 1600 }); }
  // 2. Lona de palco
  { const W_ = 3020, H_ = 1020;
    let s = band(2900, 1150, 900, 120, B3) + band(2900, 1150, 770, 90, L) + band(2900, 1150, 640, 110, CR) + band(2900, 1150, 500, 100, B2) + disc(2900, 1150, 420, MB, .55);
    s += constellation(1750, 40, 300, [[3030, 120, -.2], [3030, 500, .15]], 1.8);
    s += L1('logo-horizontal-sobre-escuro', 60, 90, 1000);
    s += T(140, 680, '4 DE JANEIRO DE 2027 · AUDITÓRIO BAI · PRAIA', { size: 40, weight: 700, color: L, ls: 4 });
    s += lbl(140, 820, 'PARCEIRO PRINCIPAL', SKY, 26) + bai(140, 840, 330);
    await out(O, 'bai-lona-palco', W_, H_, N, s, { pdf: false, png: 1600 }); }
  const badge = (cat, bc, tc, name = true, partner = null) => {
    const W_ = 106, H_ = 146, cx = 53, outline = bc === 'outline';
    const col = outline ? L : bc;
    let s = rect(0, 0, W_, H_, N);
    // anéis do símbolo em tom sobre tom, com um arco na cor da categoria
    s += band(36, 160, 31, 6.5, B2) + band(70, 160, 31, 6.5, B2) + band(70, 160, 31, 1.3, col);
    s += rect(41, 8, 24, 5, CR, 2.5, 'opacity=".18"'); // marca do furo
    s += L1('logo-horizontal-sobre-escuro', cx - 27, 20, 54);
    s += rect(cx - 5, 50, 10, .7, L, .35);
    if (name) s += D(cx, 69, 'NOME APELIDO', 11.5, CR, { anchor: 'middle' }) + T(cx, 77.5, 'Empresa · País', { size: 4.8, weight: 600, color: SKY, anchor: 'middle' });
    s += outline ? rect(cx - 23, 86, 46, 9, 'none', 4.5, `stroke="${L}" stroke-width=".5"`) : rect(cx - 23, 86, 46, 9, bc, 4.5);
    s += T(cx, 92.4, cat, { font: 'Anton', size: 5.6, color: tc, anchor: 'middle', ls: .9 });
    let yd = 110;
    if (partner) { s += T(cx, 105, 'PARCEIRO PRINCIPAL', { size: 2.5, weight: 800, color: MUTED, anchor: 'middle', ls: .5 }) + partner(cx - 11, 107, 22); yd = 123; }
    s += T(cx, yd, '4 JAN 2027 · CIDADE DA PRAIA', { size: 3.2, weight: 700, color: SKY, anchor: 'middle', ls: .5 });
    return [W_, H_, s];
  };
  { const [w, h, s] = badge('PARTICIPANTE', SKY, N, true, (x, y, w) => bai(x, y, w)); await out(O, 'bai-cracha', w, h, N, s, { pdf: false, png: 600 }); }
  // 4. Post de anúncio do parceiro
  await out(O, 'bai-post-parceiro', 1080, 1350, N,
    band(540, 1560, 600, 90, B3) + band(540, 1560, 495, 70, L) + band(540, 1560, 400, 80, CR) + disc(540, 1560, 325, B2) +
    L1('logo-horizontal-sobre-escuro', 40, 40, 300) + lbl(540, 300, 'PARCEIRO PRINCIPAL', L, 28, { anchor: 'middle' }) +
    bai(240, 360, 600) + D(540, 790, ['O BAI JUNTA-SE AO', 'CONECTA DIÁSPORA 2027.'], 76, CR, { anchor: 'middle', lh: 1.08 }) +
    T(540, 960, 'Encontramo-nos no Auditório BAI, a 4 de janeiro.', { size: 32, color: MUTED, anchor: 'middle' }), { png: 1080 });
  await browser.close();
})();
