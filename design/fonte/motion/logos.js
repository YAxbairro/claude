// 6 direções de logo "embarque" — folha de comparação
const { chromium } = require('playwright');
const Lb = require('./lib.js');
const { N, B2, MB, SKY, L, CR, W, FL, FLT, SPLIT, rect, disc, band, T, A, flap, symbol } = Lb;
const PW = 900, PH = 560;
const plane = (x, y, s, rot, c) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${c}" d="M0,-50 C6,-50 8,-40 8,-30 L8,-8 L48,14 L48,24 L8,14 L8,34 L20,44 L20,52 L0,46 L-20,52 L-20,44 L-8,34 L-8,14 L-48,24 L-48,14 L-8,-8 L-8,-30 C-8,-40 -6,-50 0,-50 Z"/>`;
// "O" de placa: anel + ponto lima (o O que vira logo no vídeo)
const ringO = (cx, cy, r, sw) => band(cx, cy, r, sw, CR) + disc(cx, cy - r, sw * .62, N) + disc(cx, cy - r, sw * .5, L);
const tiles = (x, y, w, h, gap, word, oFn) => { let s = ''; [...word].forEach((c, i) => { const xx = x + i * (w + gap); if (c === 'O' && oFn) { s += flap(xx, y, w, h, ' '); s += oFn(xx + w / 2, y + h / 2); } else s += flap(xx, y, w, h, c); }); return s; };
const P = [];

// 1 · PAINEL — o nome em placas; o "O" é o anel com o ponto
P.push(['Painel', 'O nome em placas de aeroporto. O "O" é o anel com o ponto lima, o mesmo que vira logo no vídeo.', (() => {
  let s = '';
  s += tiles(450 - (7 * 94 - 8) / 2, 150, 86, 118, 8, 'CONECTA', (cx, cy) => ringO(cx, cy, 27, 9));
  s += tiles(450 - (8 * 94 - 8) / 2, 280, 86, 118, 8, 'DIÁSPORA', (cx, cy) => ringO(cx, cy, 27, 9));
  s += T(450, 455, 'CD 0401  ·  DESTINO PRAIA  ·  2027', { size: 22, weight: 800, color: L, ls: 6, anchor: 'middle' });
  return s;
})()]);

// 2 · ROTA — o símbolo vira uma rota de voo
P.push(['Rota', 'Os dois anéis passam a ser uma rota: parte de qualquer ponto do mundo e aterra no ponto lima.', (() => {
  let s = '';
  s += `<path d="M110,330 C150,150 330,150 370,330" fill="none" stroke="${CR}" stroke-width="12" stroke-dasharray="2 22" stroke-linecap="round"/>`;
  s += disc(110, 330, 16, CR) + disc(370, 330, 26, L) + band(370, 330, 44, 6, L, .45) + band(370, 330, 64, 3, L, .2);
  s += plane(240, 186, .55, 90, CR);
  s += A(430, 280, 'CONECTA', 92, CR) + A(430, 370, 'DIÁSPORA', 92, L);
  s += T(432, 412, 'DE ONDE ESTIVERES  →  PRAIA', { size: 18, weight: 800, color: SKY, ls: 4 });
  return s;
})()]);

// 3 · CARTÃO DE EMBARQUE — o logo é um bilhete
P.push(['Cartão de embarque', 'O logo é um bilhete com talão picotado. Vira crachá, convite e bilhete sem mudar nada.', (() => {
  let s = rect(90, 130, 720, 300, CR, 26) + disc(590, 130, 22, N) + disc(590, 430, 22, N);
  s += `<line x1="590" y1="162" x2="590" y2="398" stroke="${MB}" stroke-width="4" stroke-dasharray="10 9"/>`;
  s += T(130, 182, 'CARTÃO DE EMBARQUE', { size: 16, weight: 800, color: MB, ls: 5 });
  s += A(130, 290, 'CONECTA', 96, N) + A(130, 385, 'DIÁSPORA', 96, B2);
  s += T(700, 182, 'PARA', { size: 16, weight: 800, color: MB, ls: 5, anchor: 'middle' }) + A(700, 300, 'RAI', 104, N, { anchor: 'middle' });
  s += rect(632, 330, 136, 40, L, 20) + T(700, 357, '04 · 01', { size: 22, weight: 800, color: N, anchor: 'middle', ls: 3 });
  s += T(700, 405, 'PRAIA · CV', { size: 15, weight: 700, color: MB, anchor: 'middle', ls: 3 });
  return s;
})()]);

// 4 · ETIQUETA DE BAGAGEM — quem volta a casa traz a mala
P.push(['Etiqueta de bagagem', 'A etiqueta que vai na mala de quem volta a casa. Código de destino RAI, com o elo pendurado.', (() => {
  let s = '';
  s += `<path d="M250,96 Q170,70 120,120" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`;
  s += `<path d="M300,110 L330,80 L600,80 L600,480 L300,480 Z" fill="${CR}" stroke="none" transform="rotate(-8 450 280)"/>`;
  s += `<g transform="rotate(-8 450 280)">` + `<path d="M300,110 L330,80 L600,80 L600,480 L300,480 Z" fill="${CR}"/>` + rect(300, 110, 300, 56, N) + disc(450, 138, 14, CR) + band(450, 138, 14, 5, L) +
    T(450, 205, 'CONECTA DIÁSPORA', { size: 18, weight: 800, color: MB, ls: 4, anchor: 'middle' }) + A(450, 330, 'RAI', 140, N, { anchor: 'middle' }) +
    rect(330, 352, 240, 4, N) + T(450, 395, 'PRAIA · CABO VERDE', { size: 17, weight: 800, color: N, ls: 3, anchor: 'middle' }) +
    [...Array(22)].map((_, i) => rect(340 + i * 10.5, 418, (i * 7) % 3 + 2, 44, N)).join('') + '</g>';
  s += `<path d="M312,98 Q260,70 250,96" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`;
  s += A(640, 300, 'CONECTA', 58, CR) + A(640, 360, 'DIÁSPORA', 58, L);
  return s;
})()]);

// 5 · CARIMBO — carimbo de passaporte
P.push(['Carimbo', 'Carimbo de passaporte: "entraste em casa". Forte em merchandising, crachás e redes.', (() => {
  const cx = 450, cy = 285, R = 200;
  let s = `<defs><path id="cp" d="M${cx - R + 34},${cy} a${R - 34},${R - 34} 0 1,1 ${2 * (R - 34)},0 a${R - 34},${R - 34} 0 1,1 ${-2 * (R - 34)},0"/></defs><g transform="rotate(-9 ${cx} ${cy})">`;
  s += band(cx, cy, R, 10, L) + band(cx, cy, R - 66, 4, L);
  s += `<text font-family="Anton" font-size="34" fill="${L}"><textPath href="#cp" textLength="${(2 * Math.PI * (R - 34) - 14).toFixed(0)}" lengthAdjust="spacing">CONECTA DIÁSPORA ★ CABO VERDE ★ PRAIA 2027 ★</textPath></text>`;
  s += T(cx, cy - 60, 'CHEGADA · ARRIVAL', { size: 16, weight: 800, color: L, ls: 4, anchor: 'middle' });
  s += A(cx, cy + 34, 'RAI', 104, L, { anchor: 'middle' });
  s += rect(cx - 92, cy + 52, 184, 4, L) + T(cx, cy + 88, '04 JAN 2027', { size: 24, weight: 800, color: L, ls: 4, anchor: 'middle' });
  s += plane(cx, cy - 98, .32, 0, L);
  return s + '</g>';
})()]);

// 6 · ELO EM VOO — o logo atual, com o ponto a descolar
P.push(['Elo em voo', 'Mantém o símbolo atual. O ponto passa a ser um avião a descolar, com o rasto a fechar o anel.', (() => {
  const sy = symbol(250, 300, 105, 34, CR, L, { dot: false });
  let s = sy.s;
  s += `<path d="M${sy.dotX},${sy.dotY + 8} C${sy.dotX + 30},${sy.dotY - 60} ${sy.dotX + 90},${sy.dotY - 100} ${sy.dotX + 160},${sy.dotY - 110}" fill="none" stroke="${L}" stroke-width="6" stroke-dasharray="3 14" stroke-linecap="round"/>`;
  s += plane(sy.dotX + 175, sy.dotY - 112, .62, 78, L);
  s += A(480, 300, 'CONECTA', 92, CR) + A(480, 390, 'DIÁSPORA', 92, L);
  return s;
})()]);

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:2860px;background:#000a24;padding:50px;font-family:Inter;color:${CR}}
h1{font-family:Anton;font-weight:400;font-size:64px;margin-bottom:6px}.sub{color:${SKY};font-size:24px;margin-bottom:36px}
.g{display:grid;grid-template-columns:repeat(3,900px);gap:40px 30px}.c .n{font-family:Anton;font-size:34px;margin:16px 0 6px}.c .n b{color:${L};font-weight:400;margin-right:12px}
.c p{font-size:21px;color:#C9D3E8;line-height:1.35;max-width:860px}svg{display:block;border-radius:18px}
</style></head><body><h1>LOGO · DIREÇÕES "EMBARQUE"</h1><div class="sub">6 conceitos diferentes, todos nas cores do projeto. Escolhe um (ou mistura) e eu afino.</div><div class="g">
${P.map(([n, d, s], i) => `<div class="c"><svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 ${PW} ${PH}">${rect(0, 0, PW, PH, N)}${s}</svg><div class="n"><b>0${i + 1}</b>${n}</div><p>${d}</p></div>`).join('')}
</div></body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2860, height: 1000 }, deviceScaleFactor: 1 }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2], fullPage: true, type: 'jpeg', quality: 90 }); await b.close(); })();
