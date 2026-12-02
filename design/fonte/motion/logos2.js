// Logo "embarque" — ronda 2: cada direção testada como logo (principal, avatar, 32 px, versão clara)
const { chromium } = require('playwright');
const Lb = require('./lib.js');
const { N, B2, MB, SKY, L, CR, rect, disc, band, T, A, symbol } = Lb;
const B3 = '#1E56C8', DEEP = '#000A24';
const DARK = { bg: N, fg: CR, ac: L, tile: '#0B2B78', sp: '#000B26', fin: B3 };
const LIGHT = { bg: CR, fg: N, ac: B3, tile: N, sp: '#000B26', fin: N };
let id = 0;
const plane = (x, y, s, rot, c) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${c}" d="M0,-50 C6,-50 8,-40 8,-30 L8,-8 L48,14 L48,24 L8,14 L8,34 L20,44 L20,52 L0,46 L-20,52 L-20,44 L-8,34 L-8,14 L-48,24 L-48,14 L-8,-8 L-8,-30 C-8,-40 -6,-50 0,-50 Z"/>`;
const ringDot = (cx, cy, r, sw, ring, dot, gap) => band(cx, cy, r, sw, ring) + disc(cx, cy - r, sw * .68, gap) + disc(cx, cy - r, sw * .52, dot);

// cada símbolo desenha-se numa caixa s x s centrada em (cx, cy)
const SYM = {
  painel: (cx, cy, s, c) => {
    const w = s * .74, h = s, x = cx - w / 2, y = cy - h / 2, r = s * .08;
    return rect(x, y, w, h, c === LIGHT ? N : c.tile, r) + rect(x, y, w, h / 2, c === LIGHT ? '#0A3A9E' : '#0E3388', r) + rect(x, cy - s * .012, w, s * .024, c.sp) +
      rect(x - s * .015, cy - s * .05, s * .03, s * .1, '#4A6BB8', 2) + rect(x + w - s * .015, cy - s * .05, s * .03, s * .1, '#4A6BB8', 2) +
      ringDot(cx, cy + s * .03, s * .2, s * .075, CR, L, c === LIGHT ? N : c.tile);
  },
  bilhete: (cx, cy, s, c) => {
    const w = s, h = s * .62, x = cx - w / 2, y = cy - h / 2, k = 'm' + id++;
    return `<defs><mask id="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${s * .07}" fill="white"/><circle cx="${x + w * .7}" cy="${y}" r="${s * .065}" fill="black"/><circle cx="${x + w * .7}" cy="${y + h}" r="${s * .065}" fill="black"/>` +
      `<line x1="${x + w * .7}" y1="${y + s * .1}" x2="${x + w * .7}" y2="${y + h - s * .1}" stroke="black" stroke-width="${s * .022}" stroke-dasharray="${s * .045} ${s * .04}"/></mask></defs>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.fg}" mask="url(#${k})"/>` +
      ringDot(x + w * .35, cy + s * .03, s * .13, s * .055, c.bg, c === LIGHT ? B3 : L, c.fg) + rect(x + w * .78, cy - s * .1, w * .14, s * .2, c === LIGHT ? B3 : L, s * .03);
  },
  rota: (cx, cy, s, c) => {
    const x0 = cx - s * .4, x1 = cx + s * .4, yb = cy + s * .22;
    return `<path d="M${x0},${yb} C${x0 + s * .05},${cy - s * .42} ${x1 - s * .05},${cy - s * .42} ${x1},${yb}" fill="none" stroke="${c.fg}" stroke-width="${s * .05}" stroke-dasharray="${s * .001} ${s * .09}" stroke-linecap="round"/>` +
      disc(x0, yb, s * .07, c.fg) + band(x1, yb, s * .17, s * .035, c.ac, .5) + disc(x1, yb, s * .11, c.ac) + plane(cx, cy - s * .2, s * .0042, 90, c.fg);
  },
  carimbo: (cx, cy, s, c) => {
    const R = s * .48, k = 'p' + id++, rr = R - s * .1;
    return `<defs><path id="${k}" d="M${cx - rr},${cy} a${rr},${rr} 0 1,1 ${2 * rr},0 a${rr},${rr} 0 1,1 ${-2 * rr},0"/></defs><g transform="rotate(-9 ${cx} ${cy})">` + band(cx, cy, R, s * .04, c.ac) + band(cx, cy, R - s * .2, s * .015, c.ac) +
      `<text font-family="Anton" font-size="${s * .1}" fill="${c.ac}"><textPath href="#${k}" textLength="${(2 * Math.PI * rr - s * .05).toFixed(1)}" lengthAdjust="spacing">CONECTA DIÁSPORA ★ CABO VERDE ★ 2027 ★</textPath></text>` +
      A(cx, cy + s * .1, 'CD', s * .3, c.ac, { anchor: 'middle' }) + plane(cx, cy - s * .13, s * .0011, 0, c.ac) + '</g>';
  },
  etiqueta: (cx, cy, s, c) => {
    const w = s * .56, h = s * .86, x = cx - w / 2, y = cy - h / 2 + s * .04, cut = w * .22;
    return `<path d="M${cx - s * .02},${y + s * .07} C${cx - s * .2},${y - s * .1} ${cx - s * .38},${y + s * .02} ${cx - s * .44},${y - s * .02}" fill="none" stroke="${c.ac}" stroke-width="${s * .035}" stroke-linecap="round" transform="rotate(-10 ${cx} ${cy})"/>` +
      `<g transform="rotate(-10 ${cx} ${cy})"><path d="M${x + cut},${y} H${x + w - cut} L${x + w},${y + cut} V${y + h} H${x} V${y + cut} Z" fill="${c.fg}"/>` + disc(cx, y + s * .1, s * .04, c.bg) +
      A(cx, y + h * .66, 'CD', s * .3, c.bg, { anchor: 'middle' }) + rect(x + w * .15, y + h * .76, w * .7, s * .018, c.bg) + rect(x + w * .15, y + h * .83, w * .7, s * .07, c === LIGHT ? B3 : L, s * .01) + '</g>';
  },
  cauda: (cx, cy, s, c) => {
    const x = cx - s * .42, y = cy - s * .46;
    const fin = `M${x},${y + s * .92} L${x + s * .28},${y + s * .92} L${x + s * .84},${y + s * .05} Q${x + s * .86},${y} ${x + s * .8},${y} L${x + s * .55},${y} Q${x + s * .5},${y} ${x + s * .47},${y + s * .05} Z`;
    return `<path d="${fin}" fill="${c.fin}"/>` + ringDot(x + s * .47, y + s * .56, s * .13, s * .055, CR, L, c.fin);
  },
};
const ORDER = [['painel', 'Painel', 'Uma placa de aeroporto com o anel e o ponto. Simples, única e reconhecível.'],
['bilhete', 'Bilhete', 'Um bilhete com o picotado. O anel e o ponto ficam no lugar do nome.'],
['rota', 'Rota', 'O voo de qualquer ponto do mundo até ao ponto lima: chegar a casa.'],
['carimbo', 'Carimbo', 'Carimbo de chegada no passaporte, com "CD" ao centro.'],
['etiqueta', 'Etiqueta', 'A etiqueta da mala de quem volta, com "CD" de Conecta Diáspora.'],
['cauda', 'Cauda de avião', 'Como uma companhia aérea: a cauda leva o anel e o ponto.']];

const word = (x, cy, size, c) => A(x, cy - size * .05, 'CONECTA', size, c.fg) + A(x, cy + size * .95, 'DIÁSPORA', size, c === LIGHT ? B3 : L);
function lockup(key, x, cy, s, c) { return SYM[key](x + s / 2, cy, s, c) + word(x + s + s * .18, cy, s * .4, c); }

function panel(key, name, desc, i) {
  let s = rect(0, 0, 900, 380, N) + lockup(key, 150, 170, 210, DARK);
  s += rect(0, 380, 900, 200, DEEP);
  // avatar
  s += `<defs><clipPath id="av${i}"><circle cx="100" cy="470" r="66"/></clipPath></defs><circle cx="100" cy="470" r="66" fill="${N}"/><g clip-path="url(#av${i})">${SYM[key](100, 470, 96, DARK)}</g>`;
  s += T(100, 560, 'FOTO DE PERFIL', { size: 12, weight: 800, color: SKY, ls: 3, anchor: 'middle' });
  // 32 px e 20 px
  s += rect(208, 446, 48, 48, N, 8) + SYM[key](232, 470, 34, DARK) + rect(276, 456, 28, 28, N, 6) + SYM[key](290, 470, 20, DARK);
  s += T(256, 560, '32 PX · 20 PX', { size: 12, weight: 800, color: SKY, ls: 3, anchor: 'middle' });
  // versão clara
  s += rect(340, 400, 530, 140, CR, 14) + lockup(key, 380, 456, 92, LIGHT);
  s += rect(700, 430, 140, 80, CR) + SYM[key](770, 470, 70, { ...LIGHT, fg: N, ac: N, fin: N, bg: CR });
  s += T(605, 560, 'VERSÃO CLARA · UMA COR', { size: 12, weight: 800, color: SKY, ls: 3, anchor: 'middle' });
  return `<div class="c"><svg xmlns="http://www.w3.org/2000/svg" width="900" height="580" viewBox="0 0 900 580">${s}</svg><div class="n"><b>${String.fromCharCode(65 + i)}</b>${name}</div><p>${desc}</p></div>`;
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:2860px;background:${DEEP};padding:50px;font-family:Inter;color:${CR}}
h1{font-family:Anton;font-weight:400;font-size:64px;margin-bottom:6px}.sub{color:${SKY};font-size:24px;margin-bottom:36px}
.g{display:grid;grid-template-columns:repeat(3,900px);gap:44px 30px}.c .n{font-family:Anton;font-size:34px;margin:16px 0 6px}.c .n b{color:${L};font-weight:400;margin-right:12px}
.c p{font-size:21px;color:#C9D3E8;line-height:1.35;max-width:860px}svg{display:block;border-radius:18px;overflow:hidden}
</style></head><body><h1>LOGO · RONDA 2 · TESTE A SÉRIO</h1><div class="sub">Cada direção como logo: versão principal, foto de perfil, tamanho mínimo (32 e 20 px) e versão clara.</div><div class="g">
${ORDER.map(([k, n, d], i) => panel(k, n, d, i)).join('')}</div></body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2860, height: 1000 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2], fullPage: true, type: 'jpeg', quality: 90 }); await b.close(); })();
