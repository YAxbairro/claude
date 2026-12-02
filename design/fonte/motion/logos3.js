// O símbolo atual (dois arcos entrelaçados + ponto) adaptado ao avião — 6 variações
const { chromium } = require('playwright');
const Lb = require('./lib.js');
const { N, SKY, L, CR, rect, disc, band, A, T } = Lb;
const DEEP = '#000A24';
let uid = 0;
const PL = 'M0,-50 C6,-50 8,-40 8,-30 L8,-8 L48,14 L48,24 L8,14 L8,34 L20,44 L20,52 L0,46 L-20,52 L-20,44 L-8,34 L-8,14 L-48,24 L-48,14 L-8,-8 L-8,-30 C-8,-40 -6,-50 0,-50 Z';
const plane = (x, y, span, rot, c) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${span / 96})" fill="${c}" d="${PL}"/>`;

// geometria igual ao logo
function geo(cx, cy, r, sw) { const d = r * 1.18, h = Math.sqrt(r * r - (d / 2) ** 2), th = Math.atan2(h, d / 2) * 180 / Math.PI; return { cx, cy, r, sw, d, ax: cx - d / 2, bx: cx + d / 2, h, th, g: sw * 10 / 34, top: { x: cx, y: cy - h } }; }
const arc = (G, x, s0, span) => { const a0 = s0 * Math.PI / 180, a1 = (s0 + span) * Math.PI / 180; return `M${(x + G.r * Math.cos(a0)).toFixed(2)},${(G.cy + G.r * Math.sin(a0)).toFixed(2)} A${G.r},${G.r} 0 ${span > 180 ? 1 : 0} 1 ${(x + G.r * Math.cos(a1)).toFixed(2)},${(G.cy + G.r * Math.sin(a1)).toFixed(2)}`; };
// desenha os arcos; o = { knock, bSpan (fração do arco B sólida), bDash (resto tracejado), aSpan }
function rings(G, o = {}) {
  const t = 'k' + uid++, X = G.cx - 4 * G.r, Y = G.cy - 4 * G.r, S = 8 * G.r, big = rect(X, Y, S, S, 'white');
  const knock = o.knock === false ? '' : `<circle cx="${G.top.x}" cy="${G.top.y}" r="${G.sw * (o.knockR || .82)}" fill="black"/>`;
  const cut = `<path d="${arc(G, G.ax, G.th - 24, 48)}" fill="none" stroke="black" stroke-width="${G.sw + 2 * G.g}"/>`;
  const m = (i, inner) => `<mask id="${i}" maskUnits="userSpaceOnUse" x="${X}" y="${Y}" width="${S}" height="${S}">${big}${inner}</mask>`;
  const spanA = 180 + G.th, spanB = 180 + G.th, fb = o.bSpan ?? 1;
  let s = '<defs>' + m('a' + t, knock) + m('b' + t, knock + cut) + '</defs>';
  s += `<path d="${arc(G, G.ax, -G.th, spanA)}" fill="none" stroke="${o.ca || CR}" stroke-width="${G.sw}" mask="url(#a${t})"/>`;
  s += `<path d="${arc(G, G.bx, 0, spanB * fb)}" fill="none" stroke="${o.cb || L}" stroke-width="${G.sw}" mask="url(#b${t})"/>`;
  if (fb < 1) s += `<path d="${arc(G, G.bx, spanB * fb + 4, spanB * (1 - fb) - 4)}" fill="none" stroke="${o.cb || L}" stroke-width="${G.sw * .34}" stroke-dasharray="${G.sw * .05} ${G.sw * .55}" stroke-linecap="round" mask="url(#b${t})"/>`;
  return s;
}
const word = (x, cy, size) => A(x, cy - size * .05, 'CONECTA', size, CR) + A(x, cy + size * .95, 'DIÁSPORA', size, L);

const V = [];
// 1 · o ponto passa a ser um avião
V.push(['O ponto é um avião', 'Tudo igual ao logo atual, mas o ponto onde os arcos se encontram passa a ser um avião a subir.', G =>
  rings(G, { knockR: 1.05 }) + plane(G.top.x, G.top.y - G.sw * .1, G.sw * 1.7, 0, L)]);
// 2 · o arco lima descola: o fim do arco é o avião
V.push(['O arco descola', 'O arco lima termina num avião que segue a curva: a ligação ganha direção e movimento.', G =>
  rings(G, { knockR: 1.05 }) + plane(G.top.x + G.sw * .25, G.top.y - G.sw * .25, G.sw * 1.75, G.th, L)]);
// 3 · rasto
V.push(['Rasto de voo', 'A última parte do arco lima vira o rasto tracejado do avião. Lê-se como uma rota a fechar o círculo.', G =>
  rings(G, { bSpan: .62, knockR: 1.05 }) + plane(G.top.x + G.sw * .25, G.top.y - G.sw * .25, G.sw * 1.6, G.th, L)]);
// 4 · dois voos
V.push(['Dois voos', 'Cada arco é um voo, com um avião em cada ponta. Partem de lados diferentes e encontram-se no ponto.', G =>
  rings(G) + disc(G.top.x, G.top.y, G.sw * .5, L) + plane(G.ax - G.r, G.cy - G.sw * .6, G.sw * 1.35, 0, CR) + plane(G.bx + G.r, G.cy - G.sw * .6, G.sw * 1.35, 0, L)]);
// 5 · vista de cima: fuselagem no centro, arcos como asas
V.push(['Avião visto de cima', 'Uma fuselagem atravessa o encontro dos arcos. Os arcos passam a ser as asas, e o avião aponta para cima.', G => {
  const fw = G.sw * .72, y0 = G.top.y - G.sw * 1.2, y1 = G.cy + G.r * .55;
  return rings(G, { knock: false }) + `<path d="M${G.cx - fw / 2},${y1} V${y0 + fw} Q${G.cx - fw / 2},${y0} ${G.cx},${y0 - fw * .2} Q${G.cx + fw / 2},${y0} ${G.cx + fw / 2},${y0 + fw} V${y1} Z" fill="${L}" stroke="${N}" stroke-width="${G.sw * .22}"/>` +
    `<path d="M${G.cx - fw * 1.9},${y1 + fw * .2} L${G.cx},${y1 - fw * .9} L${G.cx + fw * 1.9},${y1 + fw * .2} L${G.cx + fw * 1.9},${y1 + fw * .75} L${G.cx},${y1 + fw * .1} L${G.cx - fw * 1.9},${y1 + fw * .75} Z" fill="${L}" stroke="${N}" stroke-width="${G.sw * .22}"/>`;
}]);
// 6 · janela de avião
V.push(['Pela janela', 'O símbolo visto pela janela do avião: é a primeira coisa que se vê quando se chega a casa.', G => {
  const w = 3.18 * G.r + G.sw * 1.9, h = w * .92, x = G.cx - w / 2, y = G.cy + .1 * G.r - .15 * G.sw - h / 2, f = G.sw * .7;
  return rect(x - f, y - f, w + 2 * f, h + 2 * f, '#0B2B78', (w + 2 * f) * .46) + rect(x, y, w, h, '#0A3A9E', w * .46) + `<path d="M${x + w * .2},${y + h * .16} Q${x + w * .5},${y + h * .02} ${x + w * .8},${y + h * .16}" fill="none" stroke="${CR}" stroke-width="${G.sw * .35}" stroke-linecap="round" opacity=".25"/>` +
    rings(G) + disc(G.top.x, G.top.y, G.sw * .5, L);
}]);

function panel([name, desc, fn], i) {
  let s = rect(0, 0, 900, 520, N);
  const G = geo(250, 280, 92, 31); s += fn(G) + word(470, 262, 82);
  // avatar e tamanho pequeno
  const G2 = geo(820, 452, 22, 7.4); s += `<circle cx="820" cy="440" r="56" fill="${DEEP}"/>` + fn(G2);
  return `<div class="c"><svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520">${s}</svg><div class="n"><b>${i + 1}</b>${name}</div><p>${desc}</p></div>`;
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:2860px;background:${DEEP};padding:50px;font-family:Inter;color:${CR}}
h1{font-family:Anton;font-weight:400;font-size:64px;margin-bottom:6px}.sub{color:${SKY};font-size:24px;margin-bottom:36px}
.g{display:grid;grid-template-columns:repeat(3,900px);gap:44px 30px}.c .n{font-family:Anton;font-size:34px;margin:16px 0 6px}.c .n b{color:${L};font-weight:400;margin-right:12px}
.c p{font-size:21px;color:#C9D3E8;line-height:1.35;max-width:860px}svg{display:block;border-radius:18px;overflow:hidden}
</style></head><body><h1>O NOSSO LOGO, ADAPTADO AO AVIÃO</h1><div class="sub">O mesmo símbolo (dois arcos entrelaçados e o ponto), com 6 maneiras de lhe juntar o voo. No canto, como fica em pequeno.</div><div class="g">
${V.map(panel).join('')}</div></body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2860, height: 1000 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2], fullPage: true, type: 'jpeg', quality: 90 }); await b.close(); })();
