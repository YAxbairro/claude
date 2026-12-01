// Conecta Diáspora 2027 — blueprint visual do motion "Destino: Praia"
// Uso: node sb.js <pasta 00-logo> <foto recorte> <saida.jpg>
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const LOGO = "/home/user/claude/materiais/00-logo";
const N = '#012776', B2 = '#0A3A9E', B3 = '#1E56C8', MB = '#36659E', SKY = '#6E98E8', L = '#ECFA4D', CR = '#FCF5E2', W = '#FFFFFF', MUTED = '#C9D3E8';
const BOARD = '#00153F', FL = '#0B2B78', FLT = '#0E3388', SPLIT = '#000B26', DARK = '#000C2B';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let uid = 0;
const rect = (x, y, w, h, c, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${extra}/>`;
const disc = (cx, cy, r, c, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${o}"/>`;
const band = (cx, cy, r, w, c, o = 1, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${extra}/>`;
function T(x, y, t, o = {}) {
  const { size = 40, font = 'Inter', weight = 400, color = W, anchor = 'start', ls = 0, op = 1 } = o;
  return `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" fill="${color}" text-anchor="${anchor}" letter-spacing="${ls}" opacity="${op}">${esc(t)}</text>`;
}
const A = (x, y, t, size, color, o = {}) => T(x, y, t, { ...o, font: 'Anton', size, color });
// rich line: [[text,color],...]
function TR(x, y, parts, o = {}) {
  const { size = 76, font = 'Anton', anchor = 'middle', weight = 400 } = o;
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${parts.map(([t, c]) => `<tspan fill="${c}">${esc(t)}</tspan>`).join('')}</text>`;
}
// ---------- logo embutido ----------
const logoCache = {};
function logo(file, x, y, w) {
  if (!logoCache[file]) logoCache[file] = fs.readFileSync(path.join(LOGO, file + '.svg'), 'utf8');
  const src = logoCache[file]; const vw = +src.match(/width="([\d.]+)"/)[1], vh = +src.match(/height="([\d.]+)"/)[1];
  const tag = 'u' + (uid++);
  const inner = src.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/id="([^"]+)"/g, `id="$1${tag}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${tag})`);
  return `<svg x="${x}" y="${y}" width="${w}" height="${w * vh / vw}" viewBox="0 0 ${vw} ${vh}">${inner}</svg>`;
}
// ---------- QR real ----------
const QRM = JSON.parse(fs.readFileSync(path.join(__dirname, 'qr.json')));
function qr(x, y, size, fg = N, bg = CR, prog = 1) {
  const n = QRM.length, q = 2, m = size / (n + 2 * q); let d = '';
  QRM.forEach((row, r) => { if (r / n > prog) return; row.forEach((v, c) => { if (v) d += `M${(x + (c + q) * m).toFixed(2)},${(y + (r + q) * m).toFixed(2)}h${m.toFixed(2)}v${m.toFixed(2)}h${(-m).toFixed(2)}z`; }); });
  const cs = size * 0.26, cx = x + size / 2, cy = y + size / 2;
  let s = rect(x, y, size, size, bg, size * 0.04) + `<path d="${d}" fill="${fg}"/>`;
  if (prog >= 1) s += rect(cx - cs / 2, cy - cs / 2, cs, cs, N, cs * 0.18) + logo('simbolo-sobre-escuro-recortado', cx - cs * 0.4, cy - cs * 0.26, cs * 0.8);
  else s += rect(x, y + size * prog, size, 4, L) + rect(x, y + size * prog + 4, size, size * (1 - prog) - 4, bg, 0, 'opacity=".0"');
  return s;
}
// ---------- símbolo (mesma geometria do logo) ----------
function symbol(cx, cy, r, sw, ca, cb, o = {}) {
  const tag = 's' + (uid++); const d = r * 1.18, ax = cx - d / 2, bx = cx + d / 2, h = Math.sqrt(r * r - (d / 2) ** 2), th = Math.atan2(h, d / 2) * 180 / Math.PI, g = sw * 10 / 34;
  const arc = (x, s0, e0) => { const span = ((e0 - s0) % 360 + 360) % 360, a0 = s0 * Math.PI / 180, a1 = (s0 + span) * Math.PI / 180; return `M${(x + r * Math.cos(a0)).toFixed(2)},${(cy + r * Math.sin(a0)).toFixed(2)} A${r},${r} 0 ${span > 180 ? 1 : 0} 1 ${(x + r * Math.cos(a1)).toFixed(2)},${(cy + r * Math.sin(a1)).toFixed(2)}`; };
  const X = cx - 4 * r, Y = cy - 4 * r, S_ = 8 * r, big = rect(X, Y, S_, S_, 'white');
  const knock = `<circle cx="${cx}" cy="${cy - h}" r="${sw * 0.82}" fill="black"/>`;
  const cut = `<path d="${arc(ax, th - 24, th + 24)}" fill="none" stroke="black" stroke-width="${sw + 2 * g}"/>`;
  const m = (i, inner) => `<mask id="${i}" maskUnits="userSpaceOnUse" x="${X}" y="${Y}" width="${S_}" height="${S_}">${big}${inner}</mask>`;
  const pB = o.pB ?? 1, dotY = o.dotY ?? 0;
  let s = '<defs>' + m('ma' + tag, o.noKnock ? '' : knock) + m('mb' + tag, (o.noKnock ? '' : knock) + cut) + '</defs>';
  if (o.ghost) s += `<path d="${arc(bx, 0, 180 + th)}" fill="none" stroke="${W}" stroke-width="3" stroke-dasharray="10 12" opacity=".55"/>` + band(cx, cy - h, sw * 0.5, 3, W, .55, 'stroke-dasharray="8 8"');
  s += `<path d="${arc(ax, -th, 180)}" fill="none" stroke="${ca}" stroke-width="${sw}" mask="url(#ma${tag})"/>`;
  s += `<path d="${arc(bx, 0, 180 + th)}" pathLength="1" stroke-dasharray="${pB} 2" fill="none" stroke="${cb}" stroke-width="${sw}" mask="url(#mb${tag})"/>`;
  if (o.dot !== false) s += `<circle cx="${cx}" cy="${cy - h + dotY}" r="${sw * 0.5}" fill="${cb}"/>`;
  return { s, dotX: cx, dotY: cy - h, ax, bx, h };
}
// ---------- constelação das ilhas ----------
const ISL = [[-25.17, 17.05, .22, .13, -20], [-24.97, 16.84, .1, .06, 0], [-24.75, 16.76, .045, .03, 0], [-24.27, 16.6, .2, .06, -12], [-22.93, 16.73, .06, .13, 0], [-22.82, 16.1, .16, .14, 10], [-23.18, 15.22, .08, .1, 0], [-23.62, 15.08, .14, .23, 15], [-24.38, 14.93, .1, .1, 0], [-24.7, 14.85, .05, .05, 0]];
function constellation(ox, oy, k, u = 1, o = {}) {
  const lit = o.lit ?? 10;
  const P = ISL.map(([lon, lat, rx, ry, rot]) => ({ x: ox + (lon + 25.4) * k, y: oy + (17.3 - lat) * k, rx: rx * k * 1.7, ry: ry * k * 1.7, rot }));
  let s = ''; const links = [[0, 3], [1, 4], [3, 5], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [3, 7]];
  for (const [a, b] of links) s += `<line x1="${P[a].x}" y1="${P[a].y}" x2="${P[b].x}" y2="${P[b].y}" stroke="#9DB9F2" stroke-width="${3.5 * u}" opacity="${o.op ?? .95}"/>`;
  P.forEach((p, i) => { const on = i < lit; s += `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" transform="rotate(${p.rot} ${p.x} ${p.y})" fill="${on ? CR : MB}" opacity="${on ? 1 : .5}"/>`; if (on && o.glow) s += disc(p.x, p.y, p.rx * 1.6, L, .18); });
  for (const p of P) s += disc(p.x, p.y, 4 * u, W);
  const pr = { x: P[7].x + .03 * k, y: P[7].y + .17 * k };
  return s + disc(pr.x, pr.y, 10 * u, L) + band(pr.x, pr.y, 18 * u, 3 * u, L, .8);
}
// ---------- notas de realização (tracejado branco: não aparece no vídeo) ----------
function note(x, y, lines, o = {}) {
  const size = o.size || 30, lh = size * 1.3, w = o.w || Math.max(...lines.map(l => l.length)) * size * 0.62 + 40, h = lines.length * lh + 24;
  let s = rect(x, y, w, h, '#000000', 10, `opacity=".55"`) + rect(x, y, w, h, 'none', 10, `stroke="${W}" stroke-width="2" stroke-dasharray="8 6" opacity=".8"`);
  lines.forEach((l, i) => s += T(x + 20, y + 12 + size + i * lh, l, { font: 'DejaVu Sans Mono', size, color: W }));
  return s;
}
function arrow(x1, y1, x2, y2, o = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = 22;
  const c = o.curve ? `Q${o.curve[0]},${o.curve[1]} ` : 'L';
  const a2 = o.curve ? Math.atan2(y2 - o.curve[1], x2 - o.curve[0]) : a;
  return `<path d="M${x1},${y1} ${c}${x2},${y2}" fill="none" stroke="${W}" stroke-width="4" stroke-dasharray="12 9" opacity=".85"/>` +
    `<path d="M${x2 - hl * Math.cos(a2 - .45)},${y2 - hl * Math.sin(a2 - .45)} L${x2},${y2} L${x2 - hl * Math.cos(a2 + .45)},${y2 - hl * Math.sin(a2 + .45)}" fill="none" stroke="${W}" stroke-width="4" opacity=".85"/>`;
}
// ---------- placa do painel (split-flap) ----------
function flap(x, y, w, h, ch, o = {}) {
  const fs = o.fs || h * 0.72, col = o.col || CR, mid = y + h / 2, r = Math.min(w, h) * 0.08, id = 'f' + (uid++);
  const letter = (c, extra = '') => c && c !== ' ' ? `<text x="${x + w / 2}" y="${mid + fs * 0.43}" font-family="Anton" font-size="${fs}" fill="${col}" text-anchor="middle" ${extra}>${esc(c)}</text>` : '';
  let s = `<defs><clipPath id="t${id}"><rect x="${x}" y="${y}" width="${w}" height="${h / 2}"/></clipPath><clipPath id="b${id}"><rect x="${x}" y="${mid}" width="${w}" height="${h / 2}"/></clipPath></defs>`;
  s += rect(x, y, w, h, o.bg || FL, r) + rect(x, y, w, h / 2, o.bgt || FLT, r);
  if (o.from === undefined) s += letter(ch);
  else { // a meio da viragem: em cima a letra nova, em baixo a antiga, e a aba a cair
    const k = o.k ?? .4;
    s += `<g clip-path="url(#t${id})">${letter(ch)}</g><g clip-path="url(#b${id})">${letter(o.from)}</g>`;
    s += `<g transform="translate(0 ${mid}) scale(1 ${k}) translate(0 ${-mid})">${rect(x, y, w, h / 2, '#1A45A8', r)}<g clip-path="url(#t${id})">${letter(o.from)}</g></g>`;
    s += rect(x, mid - h / 2 * k, w, h / 2 * k, '#000', 0, 'opacity=".22"');
  }
  s += rect(x, mid - Math.max(1.5, h * .012), w, Math.max(3, h * .024), SPLIT) + rect(x - 3, mid - h * .05, 6, h * .1, '#4A6BB8', 2) + rect(x + w - 3, mid - h * .05, 6, h * .1, '#4A6BB8', 2);
  return s;
}
// word as flaps; flips = {idx:{from,k}}
function flaps(x, y, w, h, gap, word, o = {}) {
  let s = ''; [...word].forEach((c, i) => { const f = (o.flips || {})[i]; s += flap(x + i * (w + gap), y, w, h, c, { ...o, ...(f || {}), from: f ? f.from : undefined }); }); return s;
}
// ---------- cena: painel de partidas ----------
const ROWS = [['10:40', 'CD 0401', 'LISBOA'], ['05:40', 'CD 0402', 'BOSTON'], ['11:40', 'CD 0403', 'PARIS'], ['11:40', 'CD 0404', 'ROTERDÃO'], ['11:40', 'CD 0405', 'LUXEMBURGO'], ['07:40', 'CD 0406', 'SÃO PAULO']];
function board(dests, opts = {}) {
  let s = rect(0, 0, 1080, 1920, BOARD);
  s += A(70, 235, 'PARTIDAS', 110, CR) + T(72, 285, 'DEPARTURES · DÉPARTS', { size: 28, weight: 700, color: SKY, ls: 6 });
  s += flaps(760, 150, 56, 82, 6, '0940', {}).replace(/x="(\d+)"/g, m => m); // relógio (posição ajustada abaixo)
  s += T(1010, 285, 'HORA DE PRAIA', { size: 22, weight: 700, color: SKY, ls: 4, anchor: 'end' });
  s += T(70, 372, 'HORA · VOO · ORIGEM', { size: 22, weight: 700, color: MB, ls: 5 }) + T(1010, 372, 'DESTINO', { size: 22, weight: 700, color: MB, ls: 5, anchor: 'end' });
  ROWS.forEach(([hr, v, city], i) => {
    const y = 395 + i * 175, d = dests[i];
    s += rect(40, y + 172, 1000, 2, B2);
    s += T(70, y + 50, `${hr} · ${v}`, { size: 30, weight: 600, color: SKY });
    s += A(70, y + 124, city, 64, CR);
    if (d.status === 'on') s += rect(70, y + 136, 162, 32, L, 16) + T(151, y + 160, 'EMBARQUE', { size: 20, weight: 800, color: N, anchor: 'middle', ls: 2 });
    else s += T(70, y + 160, 'A AGUARDAR', { size: 20, weight: 700, color: MUTED, ls: 3, op: .45 });
    s += flaps(548, y + 25, 86, 122, 8, d.w, { flips: d.flips });
  });
  return s;
}
// clock fix: put clock at right top
function boardFixed(d, o) { return board(d, o).replace(/<defs><clipPath id="tf(\d+)"><rect x="(760|822|884|946)"/g, (m) => m); }
// ---------- cartão de embarque (860 x 1480 em coordenadas próprias) ----------
const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 4, 1, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 1, 1, 3, 2, 2, 1, 4, 1, 2, 1];
function pass(o = {}) {
  const f = { PASSAGEIRO: 'TU', VOO: 'CD 0401', DATA: '04 JAN 2027', LUGAR: '1A', PORTA: 'INVESTIMENTO', ...(o.f || {}) }, bg = o.bg || N;
  const id = 'p' + (uid++);
  let s = `<defs><clipPath id="c${id}"><rect x="0" y="0" width="860" height="${o.main ? 1250 : 1480}" rx="36"/></clipPath></defs><g clip-path="url(#c${id})">`;
  s += rect(0, 0, 860, 1480, CR) + rect(0, 0, 860, 170, N);
  s += logo('logo-horizontal-sobre-escuro', 46, 38, 250);
  s += T(814, 78, 'CARTÃO DE EMBARQUE', { size: 20, weight: 700, color: SKY, ls: 4, anchor: 'end' }) + T(814, 110, 'BOARDING PASS · CARTE D\'EMBARQUEMENT', { size: 15, weight: 600, color: MUTED, ls: 2, anchor: 'end', op: .7 });
  s += T(60, 236, 'DE', { size: 22, weight: 700, color: MB, ls: 5 }) + A(60, 318, 'ONDE', 70, N) + A(60, 394, 'ESTIVERES', 70, N);
  s += T(800, 236, 'PARA', { size: 22, weight: 700, color: MB, ls: 5, anchor: 'end' }) + A(800, 396, 'RAI', 176, N, { anchor: 'end' }) + T(800, 438, 'PRAIA · CABO VERDE', { size: 22, weight: 600, color: MB, anchor: 'end', ls: 2 });
  s += `<path d="M380,350 Q470,262 560,350" fill="none" stroke="${MB}" stroke-width="5" stroke-dasharray="10 10"/>` + disc(380, 350, 9, MB) + disc(560, 350, 13, N) + band(560, 350, 22, 4, N, .5);
  s += rect(40, 478, 780, 2, MUTED);
  const fld = (x, y, k, full) => { const v = f[k]; let r = T(x, y + 40, k, { size: 20, weight: 700, color: MB, ls: 4 }); if (v) r += A(x, y + 112, v + (o.cursor === k ? '▌' : ''), 60, N); return r; };
  s += fld(60, 500, 'PASSAGEIRO') + fld(480, 500, 'VOO') + fld(60, 650, 'DATA') + fld(480, 650, 'LUGAR') + rect(40, 812, 8, 120, L, 4) + fld(60, 800, 'PORTA');
  s += rect(40, 950, 780, 2, MUTED);
  if (o.qr !== 0) s += qr(60, 978, 240, N, '#FFFFFF', o.qr ?? 1);
  else s += rect(60, 978, 240, 240, 'none', 10, `stroke="${MUTED}" stroke-width="3" stroke-dasharray="8 8"`);
  s += A(340, 1060, 'ESCANEIA E EMBARCA', 44, N) + T(340, 1104, 'Inscrições abertas', { size: 28, weight: 600, color: MB });
  s += T(340, 1160, '4 JAN 2027 · CIDADE DA PRAIA', { size: 20, weight: 700, color: MB, ls: 3 });
  // talão
  s += `<line x1="40" y1="1250" x2="820" y2="1250" stroke="${MUTED}" stroke-width="4" stroke-dasharray="12 10"/>`;
  s += T(60, 1310, 'TALÃO · STUB', { size: 18, weight: 700, color: MB, ls: 4 }) + A(60, 1390, 'CD 0401 · 1A · RAI', 50, N) + T(60, 1432, 'CONECTA DIÁSPORA 2027', { size: 18, weight: 700, color: MB, ls: 3 });
  let bx = 540; BARS.forEach((b, i) => { if (i % 2 === 0) s += rect(bx, 1300, b * 3.2, 130, N); bx += b * 3.2 + 1; });
  s += '</g>';
  s += disc(0, 1250, 28, bg) + disc(860, 1250, 28, bg);
  if (o.slot) s += rect(330, 22, 200, 16, bg, 8) + rect(330, 22, 200, 16, 'none', 8, `stroke="${SKY}" stroke-width="2"`);
  return s;
}
const svg = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" style="display:block">${body}</svg>`;
const g = (tr, s) => `<g transform="${tr}">${s}</g>`;

module.exports = { N, B2, B3, MB, SKY, L, CR, W, MUTED, BOARD, FL, FLT, SPLIT, DARK, esc, rect, disc, band, T, A, TR, logo, qr, symbol, constellation, flap, flaps, pass, svg, g, ROWS, ISL, uid: () => uid++ };
