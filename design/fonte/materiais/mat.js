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

(async () => {
  browser = await chromium.launch();
  const TAG = 'DA DIÁSPORA A CABO VERDE. IDEIAS QUE NOS LIGAM.';
  const PIL = 'INVESTIMENTO · EMPREENDEDORISMO · NETWORKING';

  // ================= 02 IMPRESSÃO =================
  // Roll-up 850 x 2000 mm (+10 mm de sangria em cada lado). Os últimos ~150 mm ficam escondidos na base.
  {
    const W_ = 870, H_ = 2020, b = 10, x0 = b + 70;
    let s = band(870, 2020, 330, 46, B3) + band(870, 2020, 280, 36, L) + band(870, 2020, 232, 42, CR) + band(870, 2020, 180, 40, B2) + disc(870, 2020, 150, MB, .55);
    s += constellation(180, 700, 200, [[880, 740, -.2], [-10, 980, .2]], 1.5);
    s += waves(0, 870, 1880, 4, 14, 8, 260, SKY, .25, 2.2);
    s += L1('logo-vertical-sobre-escuro', 160, 80, 550);
    s += lbl(435, 1300, PIL, L, 21, { anchor: 'middle' });
    s += D(x0, 1490, '4 JAN', 170, CR) + D(x0, 1650, '2027', 170, L);
    s += T(x0, 1722, 'CIDADE DA PRAIA · CABO VERDE', { size: 28, weight: 700, color: W, ls: 4 });
    s += qr(600, 1360, 190);
    s += T(695, 1590, 'Inscreve-te', { size: 24, weight: 700, color: CR, anchor: 'middle' });
    await out('02-impressao', 'rollup-85x200cm', W_, H_, N, s, { pdf: true, png: 700 });
  }
  // Lona / banner horizontal 300 x 100 cm (+10 mm sangria)
  {
    const W_ = 3020, H_ = 1020;
    let s = band(2900, 1150, 900, 120, B3) + band(2900, 1150, 770, 90, L) + band(2900, 1150, 640, 110, CR) + band(2900, 1150, 500, 100, B2) + disc(2900, 1150, 420, MB, .55);
    s += constellation(1750, 40, 300, [[3030, 120, -.2], [3030, 500, .15]], 1.8);
    s += waves(0, 1300, 900, 4, 16, 9, 300, SKY, .25, 2.5);
    s += L1('logo-horizontal-sobre-escuro', 60, 120, 1150);
    s += lbl(140, 720, PIL, L, 30);
    s += T(140, 820, TAG, { size: 44, weight: 700, color: CR });
    s += T(140, 900, '4 DE JANEIRO DE 2027 · CIDADE DA PRAIA', { size: 34, weight: 700, color: SKY, ls: 4 });
    await out('02-impressao', 'banner-lona-300x100cm', W_, H_, N, s, { pdf: true, png: 1800 });
  }
  // Backdrop / photocall 300 x 200 cm, padrão "step and repeat"
  {
    const W_ = 3020, H_ = 2020; let s = '';
    const cw = 500, ch = 300;
    for (let r = 0; r * ch < H_ + ch; r++) for (let c = -1; c * cw < W_ + cw; c++) {
      const x = c * cw + (r % 2 ? cw / 2 : 0) + 20, y = r * ch + 40;
      s += (r + c) % 2 ? L1('simbolo-sobre-escuro-recortado', x + 130, y + 70, 200) : L1('logo-horizontal-sobre-escuro', x, y, 440);
    }
    await out('02-impressao', 'backdrop-photocall-300x200cm', W_, H_, N, s, { pdf: true, png: 1800 });
  }
  // Outdoor 8 x 3 m — ficheiro a 50 % (4000 x 1500 mm); a gráfica amplia 200 %
  {
    const W_ = 4000, H_ = 1500;
    let s = band(3900, 1700, 1300, 170, B3) + band(3900, 1700, 1110, 130, L) + band(3900, 1700, 930, 160, CR) + band(3900, 1700, 730, 150, B2) + disc(3900, 1700, 610, MB, .55);
    s += constellation(2500, 80, 420, [[4010, 150, -.2], [4010, 700, .15]], 2.6);
    s += L1('logo-horizontal-sobre-escuro', 120, 150, 1500);
    s += D(260, 1120, ['4 JAN 2027'], 330, L);
    s += T(270, 1260, TAG, { size: 70, weight: 700, color: CR });
    s += T(270, 1370, 'CIDADE DA PRAIA  ·  @conectadiaspora', { size: 56, weight: 700, color: SKY, ls: 6 });
    await out('02-impressao', 'outdoor-8x3m-escala-50pc', W_, H_, N, s, { pdf: true, png: 2000 });
  }
  // Flyer A5 frente e verso (148 x 210 + 3 mm sangria)
  {
    const W_ = 154, H_ = 216, x0 = 13;
    let f = band(154, 216, 50, 7, B3) + band(154, 216, 42, 5.5, L) + band(154, 216, 34.5, 6.5, CR) + band(154, 216, 26.5, 6, B2) + disc(154, 216, 22, MB, .55);
    f += constellation(82, 26, 26, [[156, 20, -.2], [156, 66, .15], [60, 40, .2]], .2);
    f += L1('logo-horizontal-sobre-escuro', 9, 9, 62);
    f += lbl(x0, 100, 'INSCRIÇÕES ABERTAS', L, 3.6);
    f += D(x0, 128, '4 JAN', 30, CR) + D(x0, 158, '2027', 30, L);
    f += T(x0, 169, 'CIDADE DA PRAIA · CABO VERDE', { size: 4.4, weight: 700, color: W, ls: .6 });
    f += T(x0, 179, ['Investimento, empreendedorismo e networking', 'entre Cabo Verde e a sua diáspora.'], { size: 4, color: MUTED, lh: 1.35 });
    f += T(x0, 200, 'Entrada gratuita · Lugares limitados', { size: 4.2, weight: 700, color: L });
    await out('02-impressao', 'flyer-A5-frente', W_, H_, N, f, { pdf: true, png: 900 });
    let v = band(0, 0, 60, 9, L) + band(0, 0, 47, 6, B3) + disc(0, 0, 38, N);
    v += D(x0, 62, ['UM EVENTO PARA', 'TRANSFORMAR LIGAÇÃO', 'EM INVESTIMENTO.'], 12, N, { lh: 1.05 });
    const items = [['Para quem', 'Investidores e quadros da diáspora, empreendedores locais e instituições.'], ['O que acontece', 'Painéis, apresentação de projetos e networking com quem decide.'], ['Porquê em janeiro', 'A diáspora está em casa de férias. É a altura de nos juntarmos.']];
    items.forEach(([h, d], i) => { const y = 100 + i * 24; v += rect(x0, y - 6, 2.2, 15, L) + T(x0 + 6, y, h.toUpperCase(), { size: 4, weight: 800, color: N, ls: .5 }) + T(x0 + 6, y + 6.5, d, { size: 3.5, color: '#0B1B4D' }); });
    v += rect(0, 172, W_, 44, N) + qr(x0, 178, 32) + T(x0 + 38, 188, 'INSCREVE-TE', { font: 'Anton', size: 9, color: CR }) + T(x0 + 38, 196, 'Aponta a câmara ao código', { size: 3.4, color: MUTED }) + T(x0 + 38, 204, '@conectadiaspora', { size: 3.8, weight: 700, color: L });
    await out('02-impressao', 'flyer-A5-verso', W_, H_, CR, v, { pdf: true, png: 900 });
  }

  // ================= 03 CRACHÁS =================
  // 100 x 140 mm + 3 mm sangria; zona do furo/clip em cima (até 18 mm)
  const CATS = [['PARTICIPANTE', SKY, N], ['ORADOR', L, N], ['ORGANIZAÇÃO', CR, N], ['PARCEIRO', B3, CR], ['IMPRENSA', 'outline', L], ['STAFF', MUTED, N]];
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
  fs.mkdirSync(path.join(__dirname, 'badge-bg'), { recursive: true });
  for (const [cat, bc, tc] of CATS) { const [w0, h0, s0] = badge(cat, bc, tc, false); await sharp(Buffer.from(svgDoc(w0, h0, N, s0)), { density: 600 }).resize({ width: 1252 }).png().toFile(path.join(__dirname, 'badge-bg', cat + '.png')); }
  for (const [cat, bc, tc] of CATS) { const [w, h, s] = badge(cat, bc, tc); await out('03-crachas', 'cracha-' + cat.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), w, h, N, s, { pdf: true, png: 600 }); }
  {
    const W_ = 106, H_ = 146;
    let s = rect(0, 0, W_, H_, N) + band(36, 160, 31, 6.5, B2) + band(70, 160, 31, 6.5, B2) + constellation(16.5, 18, 26, [[104, 14, -.2], [2, 40, .2]], .16);
    s += T(53, 96, '#ConectaDiaspora', { size: 5.2, weight: 700, color: L, anchor: 'middle' });
    s += T(53, 106, 'Wi-Fi: [rede] · [palavra-passe]', { size: 3.6, color: MUTED, anchor: 'middle' });
    s += T(53, 113, 'Programa: [link ou QR]', { size: 3.6, color: MUTED, anchor: 'middle' });
    await out('03-crachas', 'cracha-verso', W_, H_, N, s, { pdf: true, png: 600 });
  }
  // Fita (lanyard) 20 x 900 mm
  {
    const W_ = 900, H_ = 20; let s = '';
    for (let x = 8; x < W_; x += 150) s += L1('simbolo-sobre-escuro-recortado', x, 4.5, 17) + T(x + 24, 13.4, 'CONECTA DIÁSPORA · 2027', { size: 6.2, weight: 800, color: CR, ls: 1.2 });
    await out('03-crachas', 'fita-lanyard-20x900mm', W_, H_, N, s, { pdf: true, png: 2400 });
  }

  // ================= 04 MERCHANDISING =================
  // T-shirt frente (peito, 100 x 65 mm) e costas (280 x 360 mm), para t-shirt azul-escura
  await out('04-merchandising', 'tshirt-frente-peito-100x65mm', 100, 65, null, L1('simbolo-sobre-escuro-recortado', 0, 0, 100), { pdf: true, png: 800 });
  const back = (cA, cB, logoFile) => {
    let s = L1(logoFile, 40, 0, 200);
    s += D(140, 190, 'CONECTA', 62, cA, { anchor: 'middle' }) + D(140, 252, 'DIÁSPORA', 62, cB, { anchor: 'middle' });
    s += T(140, 290, 'DA DIÁSPORA A CABO VERDE.', { size: 13, weight: 800, color: cA, anchor: 'middle', ls: 1.5 });
    s += T(140, 308, 'IDEIAS QUE NOS LIGAM.', { size: 13, weight: 800, color: cB, anchor: 'middle', ls: 1.5 });
    s += T(140, 345, 'PRAIA · 04.01.2027', { size: 11, weight: 600, color: cA, anchor: 'middle', ls: 4 });
    return s;
  };
  await out('04-merchandising', 'tshirt-costas-280x360mm-tshirt-escura', 280, 360, null, back(CR, L, 'simbolo-sobre-escuro-recortado'), { pdf: true, png: 900 });
  await out('04-merchandising', 'tshirt-costas-280x360mm-tshirt-clara', 280, 360, null, back(N, MB, 'simbolo-sobre-claro-recortado'), { pdf: true, png: 900 });
  // Tote bag (área 280 x 300 mm, saco creme, impressão azul)
  await out('04-merchandising', 'tote-bag-280x300mm', 280, 300, null,
    L1('simbolo-azul-recortado', 40, 10, 200) + D(140, 215, ['IDEIAS QUE', 'NOS LIGAM.'], 40, N, { anchor: 'middle', lh: 1.05 }) + T(140, 290, 'CONECTA DIÁSPORA · 2027', { size: 10, weight: 800, color: N, anchor: 'middle', ls: 3 }), { pdf: true, png: 900 });
  // Caneca: envolvente 205 x 90 mm
  {
    let s = band(205, 90, 70, 9, L) + band(205, 90, 56, 6, B3) + disc(205, 90, 47, B2) + constellation(120, 4, 26, [[200, 8, -.2]], .2);
    s += L1('logo-horizontal-sobre-escuro', 6, 18, 78) + T(14, 70, 'IDEIAS QUE NOS LIGAM.', { size: 5.2, weight: 800, color: L, ls: .8 }) + T(14, 78, 'PRAIA · 04.01.2027', { size: 4, weight: 600, color: SKY, ls: 1 });
    await out('04-merchandising', 'caneca-envolvente-205x90mm', 205, 90, N, s, { pdf: true, png: 1400 });
  }
  // Boné: bordado frontal 70 x 45 mm (uma cor, lima sobre boné azul)
  {
    const [sv] = logo('simbolo-branco-recortado', 0, 0, 70);
    await out('04-merchandising', 'bone-bordado-70x45mm-1-cor', 70, 45, null, sv.replace(/#FFFFFF/gi, L), { pdf: true, png: 800 });
  }
  // Autocolantes: folha A4 com linha de corte (magenta = CutContour)
  {
    const cut = (d) => `<path d="${d}" fill="none" stroke="#FF00FF" stroke-width="0.25"/>`;
    let s = '';
    const circ = (cx, cy, r, inner, bg) => disc(cx, cy, r, bg) + inner + cut(`M${cx - r - 2},${cy} a${r + 2},${r + 2} 0 1,0 ${2 * (r + 2)},0 a${r + 2},${r + 2} 0 1,0 ${-2 * (r + 2)},0`);
    s += circ(55, 55, 35, L1('simbolo-sobre-escuro-recortado', 30, 40, 50), N);
    s += circ(150, 55, 35, L1('simbolo-sobre-claro-recortado', 125, 40, 50), CR);
    const pill = (x, y, w, h, bg, inner) => rect(x, y, w, h, bg, h / 2) + inner + cut(`M${x - 2 + h / 2 + 2},${y - 2} h${w - h} a${h / 2 + 2},${h / 2 + 2} 0 0 1 0,${h + 4} h${-(w - h)} a${h / 2 + 2},${h / 2 + 2} 0 0 1 0,${-(h + 4)} z`);
    s += pill(20, 110, 170, 34, N, T(105, 133, 'IDEIAS QUE NOS LIGAM.', { font: 'Anton', size: 14, color: L, anchor: 'middle' }));
    s += pill(20, 160, 80, 30, L, T(60, 180.5, 'SOU DA DIÁSPORA', { size: 6.4, weight: 800, color: N, anchor: 'middle', ls: .5 }));
    s += pill(110, 160, 80, 30, CR, T(150, 180.5, 'SOU DE CABO VERDE', { size: 6, weight: 800, color: N, anchor: 'middle', ls: .5 }));
    s += circ(55, 245, 32, D(55, 244, '04.01', 16, L, { anchor: 'middle' }) + T(55, 256, '2027 · PRAIA', { size: 4.6, weight: 700, color: CR, anchor: 'middle', ls: .6 }), N);
    s += circ(150, 245, 32, L1('logo-vertical-sobre-escuro', 126, 218, 48), N);
    s += T(105, 290, 'Linha magenta = corte (CutContour). Não imprimir.', { size: 3.2, color: '#999', anchor: 'middle' });
    await out('04-merchandising', 'autocolantes-folha-A4', 210, 297, W, s, { pdf: true, png: 1000 });
  }
  // Pins / botões 38 mm (+3 mm de dobra)
  for (const [nm, bg, inner] of [['simbolo', N, L1('simbolo-sobre-escuro-recortado', 9, 14.5, 26)], ['diaspora', L, D(22, 26, '04.01.27', 8.5, N, { anchor: 'middle' })]]) {
    await out('04-merchandising', 'pin-38mm-' + nm, 44, 44, null, disc(22, 22, 22, bg) + inner + `<circle cx="22" cy="22" r="19" fill="none" stroke="#999" stroke-width=".15" stroke-dasharray="1 1"/>`, { pdf: true, png: 500 });
  }
  // Bloco de notas: capa A5
  {
    let s = band(154, 216, 95, 13, B3) + band(154, 216, 80, 10, L) + band(154, 216, 66, 12, CR) + band(154, 216, 51, 11, B2) + disc(154, 216, 42, MB, .55);
    s += L1('logo-vertical-sobre-escuro', 37, 40, 80) + T(77, 150, 'IDEIAS QUE NOS LIGAM.', { size: 5, weight: 800, color: L, anchor: 'middle', ls: 1 });
    await out('04-merchandising', 'bloco-notas-capa-A5', 154, 216, N, s, { pdf: true, png: 700 });
  }
  // Folha de mockups (ilustração plana, sem IA)
  {
    const Wm = 2400, Hm = 1500; let s = '';
    const tee = (x, y, sc, col) => `<path transform="translate(${x},${y}) scale(${sc})" d="M-150,-200 L-60,-230 Q0,-190 60,-230 L150,-200 L230,-90 L160,-40 L130,-80 L130,230 L-130,230 L-130,-80 L-160,-40 L-230,-90 Z" fill="${col}"/>`;
    s += rect(0, 0, Wm, Hm, '#E9E4D6');
    // t-shirt frente
    s += tee(330, 420, 1.15, N) + L1('simbolo-sobre-escuro-recortado', 370, 300, 90);
    s += T(330, 760, 'T-shirt · frente', { size: 30, weight: 700, color: N, anchor: 'middle' });
    // t-shirt costas
    s += tee(860, 420, 1.15, N) + `<g transform="translate(762,240) scale(0.7)">${back(CR, L, 'simbolo-sobre-escuro-recortado')}</g>`;
    s += T(860, 760, 'T-shirt · costas', { size: 30, weight: 700, color: N, anchor: 'middle' });
    // tote
    s += `<path d="M1280,170 Q1280,80 1370,80 Q1460,80 1460,170" fill="none" stroke="#D8CBA8" stroke-width="22"/><path d="M1460,170 Q1460,80 1550,80 Q1640,80 1640,170" fill="none" stroke="#D8CBA8" stroke-width="22" opacity="0"/>`;
    s += rect(1220, 170, 420, 470, CR) + `<g transform="translate(1250,215) scale(1.28)">${L1('simbolo-azul-recortado', 40, 10, 200)}${D(140, 215, ['IDEIAS QUE', 'NOS LIGAM.'], 40, N, { anchor: 'middle', lh: 1.05 })}</g>`;
    s += T(1430, 760, 'Tote bag', { size: 30, weight: 700, color: N, anchor: 'middle' });
    // caneca
    s += `<path d="M2150,300 h70 a70,70 0 0 1 0,180 h-70" fill="none" stroke="${N}" stroke-width="34"/>` + rect(1830, 230, 340, 400, N, 20);
    s += `<svg x="1830" y="300" width="340" height="150" viewBox="0 0 120 90" preserveAspectRatio="xMinYMid slice">${band(205, 90, 70, 9, L)}${L1('logo-horizontal-sobre-escuro', 6, 18, 78)}</svg>`;
    s += T(2000, 760, 'Caneca', { size: 30, weight: 700, color: N, anchor: 'middle' });
    // boné
    s += `<path d="M180,1150 Q180,920 380,920 Q580,920 580,1150 Z" fill="${N}"/><path d="M160,1150 Q380,1110 680,1190 Q600,1230 160,1180 Z" fill="${B2}"/>` + L1('simbolo-sobre-escuro-recortado', 320, 1000, 120).replace(new RegExp(CR, 'gi'), L);
    s += T(400, 1330, 'Boné (bordado)', { size: 30, weight: 700, color: N, anchor: 'middle' });
    // crachá + fita
    s += `<path d="M980,860 L1060,1060 M1240,860 L1160,1060" stroke="${N}" stroke-width="26"/>` + `<svg x="1033" y="1040" width="154" height="212" viewBox="0 0 106 146">${badge('ORADOR', L, N)[2]}</svg>`;
    s += T(1300, 1180, 'Crachá + fita', { size: 30, weight: 700, color: N });
    // autocolantes
    s += disc(1800, 1040, 90, N) + L1('simbolo-sobre-escuro-recortado', 1735, 1000, 130) + rect(1920, 980, 380, 80, N, 40) + T(2110, 1033, 'IDEIAS QUE NOS LIGAM.', { font: 'Anton', size: 34, color: L, anchor: 'middle' }) + rect(1930, 1090, 200, 64, L, 32) + T(2030, 1130, 'SOU DA DIÁSPORA', { size: 18, weight: 800, color: N, anchor: 'middle' });
    s += T(2000, 1270, 'Autocolantes', { size: 30, weight: 700, color: N, anchor: 'middle' });
    s += T(1200, 1440, 'Conecta Diáspora 2027 · merchandising (ilustração; cores reais dependem do material)', { size: 24, color: MB, anchor: 'middle' });
    await out('04-merchandising', 'mockups-merchandising', Wm, Hm, null, s, { png: 2400 });
  }

  // ================= 05 DIGITAL =================
  const hero = (w, h, k) => band(w + 40, h + 80, h * 1.05, h * .14, B3) + band(w + 40, h + 80, h * .88, h * .1, L) + band(w + 40, h + 80, h * .72, h * .13, CR) + band(w + 40, h + 80, h * .55, h * .12, B2) + disc(w + 40, h + 80, h * .45, MB, .55);
  await out('05-digital', 'capa-linkedin-1584x396', 1584, 396, N, hero(1584, 396) + constellation(980, 10, 110, [[1590, 40, -.2]], .7) + L1('logo-horizontal-sobre-escuro', 400, 60, 470) + T(560, 300, '4 JAN 2027 · CIDADE DA PRAIA', { size: 24, weight: 700, color: L, ls: 3 }) + T(560, 340, 'Investimento, empreendedorismo e networking', { size: 22, color: MUTED }));
  await out('05-digital', 'capa-facebook-1640x624', 1640, 624, N, hero(1640, 624) + constellation(1000, 30, 170, [[1650, 60, -.2]], 1) + L1('logo-horizontal-sobre-escuro', 60, 90, 650) + T(100, 470, '4 JAN 2027 · CIDADE DA PRAIA', { size: 34, weight: 700, color: L, ls: 4 }) + T(100, 520, TAG, { size: 28, weight: 600, color: CR }));
  await out('05-digital', 'capa-evento-facebook-1920x1005', 1920, 1005, N, hero(1920, 1005) + constellation(1150, 40, 250, [[1930, 80, -.2], [1930, 480, .15]], 1.4) + L1('logo-horizontal-sobre-escuro', 60, 90, 760) + D(110, 690, '4 JAN 2027', 150, L) + T(115, 780, 'CIDADE DA PRAIA · CABO VERDE', { size: 40, weight: 700, color: W, ls: 4 }) + T(115, 850, TAG, { size: 32, weight: 600, color: MUTED }));
  await out('05-digital', 'fundo-videochamada-1920x1080', 1920, 1080, N, hero(1920, 1080) + waves(0, 900, 980, 4, 16, 9, 260, SKY, .22) + L1('logo-horizontal-sobre-escuro', 1440, 40, 440) + T(1840, 1030, '4 JAN 2027 · PRAIA', { size: 26, weight: 700, color: L, ls: 3, anchor: 'end' }));
  await out('05-digital', 'assinatura-email-600x160', 600, 160, CR, rect(0, 0, 6, 160, L) + L1('logo-horizontal-sobre-claro', 10, 8, 250) + rect(270, 30, 2, 100, MB) + T(290, 58, '[Nome Apelido]', { size: 20, weight: 700, color: N }) + T(290, 84, 'Organização · Conecta Diáspora 2027', { size: 14, color: MB }) + T(290, 108, '[telefone] · [e-mail]', { size: 14, color: N }) + T(290, 132, '4 JAN 2027 · Cidade da Praia', { size: 13, weight: 700, color: B3, ls: 1 }));
  // Capas dos destaques do Instagram
  for (const [nm, ic] of [['evento', fa.FaCalendarDays], ['inscricao', fa.FaPenToSquare], ['convidados', fa.FaMicrophone], ['parceiros', fa.FaHandshake], ['faq', fa.FaCircleQuestion]]) {
    const i = await icon(ic, N, 300);
    await out('05-digital/destaques-instagram', 'destaque-' + nm, 1080, 1920, N, disc(540, 960, 300, L) + placeIcon(i, 390, 810, 300), { png: 540 });
  }

  // ================= 01 REDES — posts para ir publicando =================
  const R = '01-redes-sociais';
  const SRC = (t, c = MUTED, y = 1300) => T(70, y, t, { size: 20, style: 'italic', color: c });
  const head = (bg = N) => L1(bg === N ? 'logo-horizontal-sobre-escuro' : 'logo-horizontal-sobre-claro', 40, 40, 300);
  await out(R, '11-guarda-a-data', 1080, 1350, N,
    band(540, 1560, 600, 90, B3) + band(540, 1560, 495, 70, L) + band(540, 1560, 400, 80, CR) + disc(540, 1560, 325, B2) + head() +
    lbl(540, 330, 'GUARDA A DATA · SAVE THE DATE', L, 26, { anchor: 'middle' }) + D(540, 640, '04.01', 300, CR, { anchor: 'middle' }) + D(540, 800, '2027', 160, L, { anchor: 'middle' }) +
    T(540, 870, 'CIDADE DA PRAIA · CABO VERDE', { size: 34, weight: 700, color: W, anchor: 'middle', ls: 4 }));
  const fact = async (name, kicker, big, bigSize, l1, l2, src, bgc = N) => out(R, name, 1080, 1350, bgc,
    band(1080, 0, 330, 50, L) + band(1080, 0, 265, 30, B3) + disc(1080, 0, 220, B2) + waves(0, 1080, 1180, 4, 16, 8, 240, SKY, .22) + head() +
    lbl(70, 400, 'SABIAS QUE?', L, 28) + T(70, 470, kicker, { size: 38, weight: 600, color: MUTED }) +
    D(60, 470 + bigSize, big, bigSize, L) + D(70, 560 + bigSize + 40, l1, 72, CR, { lh: 1.05 }) + T(70, 1120, l2, { size: 30, color: MUTED, lh: 1.3 }) + SRC(src));
  await fact('12-sabias-que-diaspora', 'A diáspora cabo-verdiana é de', '1,5M', 300, ['DE PESSOAS, EM', 'MAIS DE 40 PAÍSES.'], ['Cerca de três vezes a população residente.', 'Cabo Verde é maior do que as suas ilhas.'], 'Fontes: Ministério das Comunidades (2023); INE (2024).');
  await fact('13-sabias-que-remessas', 'Em 2024 as remessas da diáspora chegaram a', '278 M€', 250, ['RECORDE: 11,6 %', 'DO PIB.'], ['Quase três vezes o investimento direto', 'estrangeiro (4,0 % do PIB).'], 'Fonte: Banco de Cabo Verde, Relatório do Estado da Economia 2024.');
  await fact('14-sabias-que-turismo', 'Em 2024 Cabo Verde recebeu', '981 MIL', 250, ['HÓSPEDES. O TURISMO', 'VALE ~25 % DO PIB.'], ['E em dezembro e janeiro chega a diáspora.', 'O momento certo para nos juntarmos.'], 'Fontes: INE (2024); Banco Mundial.');
  await out(R, '15-quem-deve-ir', 1080, 1350, CR,
    band(1080, 0, 330, 50, L) + band(1080, 0, 265, 30, B3) + disc(1080, 0, 220, N) + head(CR) +
    lbl(70, 330, 'QUEM DEVE IR?', B3, 28) + D(66, 460, ['SE TE REVÊS', 'NUMA DESTAS,', 'É PARA TI.'], 110, N, { lh: 1.02 }) +
    [['Investidor ou empresário da diáspora', 'Queres investir em Cabo Verde com mais segurança.'], ['Quadro ou profissional lá fora', 'Tens conhecimento e rede para pôr ao serviço.'], ['Empreendedor em Cabo Verde', 'Procuras capital, parceiros e mercado.'], ['Instituição pública ou privada', 'Queres ouvir quem quer investir e agir.']].map(([h, d], k) => { const y = 860 + k * 105; return rect(70, y - 42, 10, 70, L) + T(100, y - 8, h, { size: 32, weight: 800, color: N }) + T(100, y + 30, d, { size: 26, color: MB }); }).join(''));
  await out(R, '16-marca-alguem', 1080, 1350, L,
    band(1080, 1350, 420, 70, N) + band(1080, 1350, 330, 50, B3) + disc(1080, 1350, 270, CR) + head(CR) +
    D(66, 470, ['MARCA ALGUÉM', 'QUE VEM PASSAR', 'O FIM DO ANO', 'A CABO VERDE.'], 112, N, { lh: 1.02 }) +
    T(72, 980, ['Está cá a 4 de janeiro?', 'Então tem de estar na sala.'], { size: 40, weight: 700, color: N, lh: 1.3 }) +
    T(72, 1150, '4 JAN 2027 · CIDADE DA PRAIA', { size: 32, weight: 700, color: N, ls: 3 }));
  await out(R, '17-o-que-vais-encontrar', 1080, 1350, N,
    constellation(560, 120, 150, [[1085, 120, -.2]]) + head() + lbl(70, 560, 'O QUE VAIS ENCONTRAR', L, 28) +
    D(66, 690, ['QUATRO RAZÕES', 'PARA ESTARES', 'NA SALA.'], 100, CR, { lh: 1.03 }) +
    [['Informação direta', 'As entidades explicam como investir e que apoios existem.'], ['Casos reais', 'Quem já investiu conta o que funcionou.'], ['Negócios e parcerias', 'Investidores da diáspora e projetos locais, frente a frente.'], ['Um elo permanente', 'Uma rede que continua depois de 4 de janeiro.']].map(([h, d], k) => { const y = 1000 + k * 82; return disc(92, y - 10, 11, L) + T(125, y, h, { size: 32, weight: 800, color: W }) + T(125, y + 34, d, { size: 23, color: MUTED }); }).join(''));
  await out(R, '18-procuramos-parceiros', 1080, 1350, N,
    band(540, 1720, 520, 80, B3) + band(540, 1720, 425, 60, L) + band(540, 1720, 340, 70, CR) + disc(540, 1720, 270, B2) + head() +
    lbl(70, 330, 'PARCEIROS · PARTNERS · PARTENAIRES', L, 24) + D(66, 470, ['A TUA MARCA', 'NA SALA ONDE', 'A DIÁSPORA', 'DECIDE INVESTIR.'], 100, CR, { lh: 1.03 }) +
    T(72, 960, ['Empresas, bancos e instituições:', 'há lugar para vocês na primeira edição.'], { size: 32, color: MUTED, lh: 1.3 }) +
    T(72, 1080, 'Fala connosco por mensagem privada.', { size: 34, weight: 700, color: L }));
  await out(R, '19-story-de-onde-nos-ves', 1080, 1920, N,
    constellation(560, 160, 170, [[1085, 160, -.2], [1085, 600, .15]]) + L1('logo-horizontal-sobre-escuro', 50, 90, 360) +
    D(540, 900, ['DE ONDE', 'NOS VÊS?'], 170, CR, { anchor: 'middle', lh: 1.0 }) + T(540, 1110, 'Where are you watching from? · D\'où nous regardes-tu ?', { size: 28, style: 'italic', color: SKY, anchor: 'middle' }) +
    `<rect x="140" y="1250" width="800" height="380" rx="30" fill="none" stroke="${L}" stroke-width="4" stroke-dasharray="14 12"/>` + T(540, 1420, ['autocolante "Sondagem" aqui', 'Cabo Verde · Portugal · EUA · França · Outro'], { size: 32, color: L, anchor: 'middle', style: 'italic', lh: 1.5 }) +
    T(540, 1800, '4 JAN 2027 · PRAIA', { size: 30, weight: 700, color: SKY, anchor: 'middle', ls: 3 }));
  await out(R, '20-story-estas-ca-em-janeiro', 1080, 1920, L,
    band(1080, 1920, 620, 90, N) + band(1080, 1920, 510, 70, B3) + disc(1080, 1920, 420, CR) + L1('logo-horizontal-sobre-claro', 50, 90, 360) +
    D(70, 760, ['VAIS ESTAR', 'EM CABO VERDE', 'A 4 DE JANEIRO?'], 130, N, { lh: 1.02 }) +
    `<rect x="70" y="1080" width="700" height="260" rx="30" fill="none" stroke="${N}" stroke-width="4" stroke-dasharray="14 12"/>` + T(420, 1200, ['autocolante "Sondagem"', 'Sim! · Ainda não sei'], { size: 32, color: N, anchor: 'middle', style: 'italic', lh: 1.5 }));

  await browser.close();
  fs.writeFileSync(path.join(__dirname, 'made.json'), JSON.stringify(made, null, 1));
  console.log(made.length, 'peças');
})();
