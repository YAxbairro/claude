const sharp = require('sharp'); const fs = require('fs'); const path = require('path');
const React = require('react'); const RDS = require('react-dom/server'); const fa = require('react-icons/fa6');
const [LOGO, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const N = '#012776', B2 = '#0A3A9E', B3 = '#1E56C8', MB = '#36659E', SKY = '#6E98E8', L = '#ECFA4D', CR = '#FCF5E2', W = '#FFFFFF', TX = '#0B1B4D';
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(path.join(LOGO, f)).toString('base64');
const logo = { escuro: b64('logo-horizontal-escuro.png'), claro: b64('logo-horizontal-claro.png'), azul: b64('logo-horizontal-azul.png') };
const logoAR = 1; // computed below
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// ---- art helpers ----
const band = (cx, cy, r, w, c, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const disc = (cx, cy, r, c, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${o}"/>`;
function waves(x0, x1, y0, n, gap, amp, period, c, o, sw = 2) { let s = ''; for (let i = 0; i < n; i++) { const p = []; for (let x = x0; x <= x1; x += 12) p.push(`${x},${(y0 + i * gap + amp * Math.sin(x / period * 2 * Math.PI + i * .35)).toFixed(1)}`); s += `<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="${sw}" opacity="${o}"/>`; } return s; }
function ridge(x0, x1, base, pk, c, o = 1) { let d = `M${x0},${base + 600} L${x0},${base}`; for (const p of [...pk, [x1, base]]) d += ` L${p[0]},${p[1]}`; return `<path d="${d} L${x1},${base + 600} Z" fill="${c}" opacity="${o}"/>`; }
const ISL = [[-25.17, 17.05, .22, .13, -20], [-24.97, 16.84, .1, .06, 0], [-24.75, 16.76, .045, .03, 0], [-24.27, 16.6, .2, .06, -12], [-22.93, 16.73, .06, .13, 0], [-22.82, 16.1, .16, .14, 10], [-23.18, 15.22, .08, .1, 0], [-23.62, 15.08, .14, .23, 15], [-24.38, 14.93, .1, .1, 0], [-24.7, 14.85, .05, .05, 0]];
function constellation(ox, oy, k, targets, o = {}) {
  const P = ISL.map(([lon, lat, rx, ry, rot]) => ({ x: ox + (lon + 25.4) * k, y: oy + (17.3 - lat) * k, rx: rx * k * 1.7, ry: ry * k * 1.7, rot }));
  let s = ''; const links = [[0, 3], [1, 4], [3, 5], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [3, 7]];
  for (const [a, b] of links) s += `<line x1="${P[a].x}" y1="${P[a].y}" x2="${P[b].x}" y2="${P[b].y}" stroke="${o.net || '#9DB9F2'}" stroke-width="3.5" opacity=".95"/>`;
  const pr = { x: P[7].x + .03 * k, y: P[7].y + .17 * k };
  for (const [tx, ty, bend = .2] of targets) { const mx = (pr.x + tx) / 2, my = (pr.y + ty) / 2, dx = tx - pr.x, dy = ty - pr.y; s += `<path d="M${pr.x},${pr.y} Q${mx - dy * bend},${my + dx * bend} ${tx},${ty}" fill="none" stroke="${L}" stroke-width="${o.arc || 5}"/>` + disc(tx, ty, o.dot || 11, L); }
  for (const p of P) s += `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" transform="rotate(${p.rot} ${p.x} ${p.y})" fill="${o.isl || CR}"/>`;
  for (const p of P) s += disc(p.x, p.y, 4, W);
  return s + disc(pr.x, pr.y, 10, L) + band(pr.x, pr.y, 18, 3, L, .8);
}
// ---- text helpers ----
function T(x, y, lines, o = {}) {
  const { size = 40, font = 'Inter', weight = 400, color = W, anchor = 'start', lh = 1.15, ls = 0, style = 'normal' } = o;
  const arr = Array.isArray(lines) ? lines : [lines];
  return `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-style="${style}" font-size="${size}" fill="${color}" text-anchor="${anchor}" letter-spacing="${ls}">` +
    arr.map((l, i) => { const t = typeof l === 'string' ? { t: l } : l; return `<tspan x="${x}" dy="${i ? size * lh : 0}"${t.c ? ` fill="${t.c}"` : ''}>${esc(t.t)}</tspan>`; }).join('') + '</text>';
}
const D = (x, y, lines, size, color, o = {}) => T(x, y, lines, { font: 'Anton', size, color, lh: o.lh || 1.02, anchor: o.anchor, ls: o.ls || 0 });
const lbl = (x, y, t, c, o = {}) => T(x, y, t, { size: o.size || 26, weight: 700, color: c, ls: o.ls || 7, anchor: o.anchor });
const img = (href, x, y, w, h) => `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
async function icon(Comp, color, size) { const s = RDS.renderToStaticMarkup(React.createElement(Comp, { color, size })); return 'data:image/png;base64,' + (await sharp(Buffer.from(s)).resize(size * 2, size * 2).png().toBuffer()).toString('base64'); }
const svg = (w, h, bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
async function save(name, s) { await sharp(Buffer.from(s)).png().toFile(path.join(OUT, name + '.png')); }
const LW = 380, LH = 380 * 0.392; // horizontal logo aspect (approx), refined below

(async () => {
  const meta = await sharp(path.join(LOGO, 'logo-horizontal-escuro.png')).metadata();
  const ar = meta.height / meta.width; const lg = (k, x, y, w) => img(logo[k], x, y, w, w * ar);
  const SRC = (t, c, H, y) => T(70, y || H - 50, t, { size: 20, style: 'italic', color: c });

  // ===== FEED 1: LANÇAMENTO (1080x1350) =====
  await save('01-lancamento', svg(1080, 1350, N,
    band(1130, 1400, 420, 70, B3) + band(1130, 1400, 340, 55, L) + band(1130, 1400, 270, 60, CR) + disc(1130, 1400, 210, B2) +
    constellation(640, 150, 150, [[1085, 120, -.2], [1085, 520, .15]]) +
    lg('escuro', 50, 50, 380) +
    lbl(70, 400, 'INSCRIÇÕES ABERTAS', L) +
    D(66, 620, ['4 JAN'], 200, CR) + D(66, 820, ['2027'], 200, L) +
    T(72, 895, 'CIDADE DA PRAIA · CABO VERDE', { size: 34, weight: 700, color: W, ls: 3 }) +
    T(72, 965, ['Investimento, empreendedorismo e networking', 'entre Cabo Verde e a sua diáspora.'], { size: 30, color: '#C9D3E8', lh: 1.3 }) +
    T(72, 1110, ['Registration open · Inscriptions ouvertes'], { size: 26, color: SKY, style: 'italic' }) +
    T(72, 1185, 'Entrada gratuita · Lugares limitados', { size: 30, weight: 700, color: W }) +
    T(72, 1235, 'Link na bio', { size: 30, weight: 700, color: L })));

  // ===== FEED 2: O QUE É =====
  await save('02-o-que-e', svg(1080, 1350, CR,
    band(1080, 0, 300, 50, L) + band(1080, 0, 235, 30, B3) + disc(1080, 0, 190, N) +
    waves(0, 1080, 1180, 5, 16, 9, 260, MB, .25) +
    lbl(70, 330, 'O QUE É', B3) +
    `<rect x="58" y="762" width="700" height="132" fill="${L}"/>` +
    D(70, 470, ['UM EVENTO PARA', 'TRANSFORMAR', 'LIGAÇÃO EM', 'INVESTIMENTO.'], 132, N) +
    T(72, 1000, ['Investidores e quadros da diáspora,', 'empreendedores locais e as instituições', 'que decidem, na mesma sala.'], { size: 34, color: TX, lh: 1.3 }) +
    T(72, 1230, '4 JAN 2027 · CIDADE DA PRAIA', { size: 30, weight: 700, color: N, ls: 3 }) +
    lg('claro', 640, 1170, 380)));

  // ===== CARROSSEL (6) =====
  await save('03-carrossel-1', svg(1080, 1350, N,
    constellation(380, 640, 230, [[1085, 560, -.15], [1085, 1100, .12], [200, 1355, -.2], [-5, 900, .2]], { arc: 4, dot: 10 }) +
    waves(0, 1080, 1250, 4, 16, 8, 240, SKY, .25) + lg('escuro', 50, 50, 300) +
    lbl(70, 300, 'CONTEXTO', L) +
    D(66, 430, ['CABO VERDE É', 'MAIOR DO QUE', 'AS SUAS ILHAS.'], 112, CR) +
    T(1010, 1290, 'Desliza  →', { size: 30, weight: 700, color: L, anchor: 'end' })));
  await save('03-carrossel-2', svg(1080, 1350, CR,
    band(1080, 1350, 300, 40, L) + disc(1080, 1350, 240, N) +
    lbl(70, 200, 'A DIÁSPORA', B3) +
    D(66, 420, '1,5 MILHÃO', 190, N) +
    T(72, 510, ['de cabo-verdianos e descendentes vivem', 'fora do país, em mais de 40 países.'], { size: 36, color: TX, lh: 1.3 }) +
    lbl(72, 700, 'DIÁSPORA', N, { size: 22 }) + `<rect x="72" y="720" width="880" height="64" rx="8" fill="${N}"/>` + T(930, 765, '≈ 1 500 000', { size: 28, weight: 700, color: L, anchor: 'end' }) +
    lbl(72, 850, 'RESIDENTES', N, { size: 22 }) + `<rect x="72" y="870" width="${880 * 511534 / 1500000}" height="64" rx="8" fill="${B3}"/>` + T(72 + 880 * 511534 / 1500000 + 20, 915, '511 534', { size: 28, weight: 700, color: N }) +
    D(70, 1080, 'O TRIPLO DA POPULAÇÃO RESIDENTE.', 56, B3) +
    SRC('Fontes: Ministério das Comunidades (2023), via Lusa; INE Cabo Verde (2024).', MB, 1350, 1160)));
  await save('03-carrossel-3', svg(1080, 1350, N,
    band(1080, 0, 300, 50, B3) + band(1080, 0, 235, 34, L) + disc(1080, 0, 190, B2) + waves(0, 1080, 1250, 4, 16, 8, 240, SKY, .25) +
    lbl(70, 200, 'REMESSAS', L) +
    D(66, 450, '11,6%', 260, L) +
    T(72, 540, 'do PIB vem das remessas dos emigrantes.', { size: 38, weight: 700, color: W }) +
    D(70, 740, '30,6 MIL MILHÕES CVE', 76, CR) + T(72, 800, '≈ 278 M€ em 2024 — recorde histórico', { size: 32, color: '#C9D3E8' }) +
    D(70, 960, '≈ 3× O INVESTIMENTO', 76, CR) + D(70, 1040, 'DIRETO ESTRANGEIRO', 76, CR) + T(72, 1100, '(IDE: 4,0% do PIB)', { size: 32, color: '#C9D3E8' }) +
    SRC('Fonte: Banco de Cabo Verde — Relatório do Estado da Economia 2024.', SKY, 1350)));
  await save('03-carrossel-4', svg(1080, 1350, CR,
    disc(800, 1120, 190, L) + ridge(380, 1080, 1350, [[460, 1260], [560, 1190], [640, 1220], [760, 1110], [850, 1170], [960, 1080], [1080, 1150]], B3) + ridge(300, 1080, 1350, [[420, 1300], [560, 1250], [700, 1290], [860, 1220], [1000, 1270], [1080, 1250]], N) +
    lbl(70, 200, 'TURISMO', B3) +
    D(66, 450, '25%', 260, N) + T(72, 540, 'do PIB vem do turismo.', { size: 38, weight: 700, color: TX }) +
    D(70, 720, '981 MIL HÓSPEDES', 86, B3) + T(72, 785, 'em 2024, o máximo de sempre.', { size: 32, color: TX }) +
    T(72, 900, ['E a diáspora também visita: nas férias,', 'milhares de emigrantes voltam a casa.'], { size: 34, weight: 700, color: N, lh: 1.3 }) +
    SRC('Fontes: Banco Mundial; INE Cabo Verde (2024).', MB, 1350, 990)));
  const ic = { a: await icon(fa.FaFileCircleExclamation, N, 40), b: await icon(fa.FaCircleQuestion, N, 40), c: await icon(fa.FaLinkSlash, N, 40), d: await icon(fa.FaHandshakeSlash, N, 40) };
  const blocks = [['BUROCRACIA', 'Processos lentos e difíceis de seguir à distância.', ic.a], ['INFORMAÇÃO DISPERSA', 'Onde começar? Que apoios existem?', ic.b], ['ELO DE COMUNICAÇÃO', 'Ligação fraca entre o país e as comunidades.', ic.c], ['FALTA DE CONFIANÇA', 'Sem parceiros no terreno, o investimento fica adiado.', ic.d]];
  await save('03-carrossel-5', svg(1080, 1350, N,
    band(1080, 0, 260, 44, L) + disc(1080, 0, 200, B3) +
    lbl(70, 200, 'O PROBLEMA', L) +
    D(66, 330, ['A VONTADE EXISTE.', 'O CAMINHO ESTÁ', 'BLOQUEADO.'], 100, CR) +
    blocks.map(([h, d, i], k) => { const y = 690 + k * 150; return `<rect x="70" y="${y}" width="940" height="128" rx="18" fill="${B2}"/>` + disc(140, y + 64, 40, L) + img(i, 120, y + 44, 40, 40) + D(210, y + 62, h, 40, CR) + T(210, y + 104, d, { size: 26, color: '#C9D3E8' }); }).join('')));
  await save('03-carrossel-6', svg(1080, 1350, L,
    band(1080, 1350, 420, 70, N) + band(1080, 1350, 330, 50, B3) + disc(1080, 1350, 270, CR) +
    lbl(70, 200, 'A RESPOSTA', N) + lg('azul', 50, 240, 520) +
    D(66, 640, ['UM EVENTO PARA', 'TRANSFORMAR', 'LIGAÇÃO EM', 'INVESTIMENTO.'], 104, N) +
    T(72, 1110, '4 JAN 2027 · CIDADE DA PRAIA', { size: 34, weight: 700, color: N, ls: 3 }) +
    T(72, 1170, 'Inscreve-te: link na bio', { size: 34, weight: 700, color: B3 })));

  // ===== FEED 4: CONVIDADO =====
  const PH = '/home/user/claude/materiais/fotos-convidados/antonio-depina-recorte.png';
  const phBuf = await sharp(PH).extract({ left: 150, top: 150, width: 1700, height: 1183 }).resize(1700).png().toBuffer();
  const ph = 'data:image/png;base64,' + phBuf.toString('base64'); const phAR = 1183 / 1700;
  const fade = (id, y0, y1) => `<defs><linearGradient id="${id}" x1="0" y1="${y0}" x2="0" y2="${y1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${N}" stop-opacity="0"/><stop offset="1" stop-color="${N}"/></linearGradient></defs><rect x="0" y="${y0}" width="1080" height="${y1 - y0 + 2}" fill="url(#${id})"/>`;
  const BIO = 'Fundador da Scoutz e da Cabo Verde Basketball League';
  await save('04-convidado-antonio-de-pina', svg(1080, 1350, N,
    band(540, 600, 360, 22, L) + band(540, 600, 410, 6, L, .5) + disc(540, 600, 330, B2) +
    img(ph, 40, 330, 1000, 1000 * phAR) + fade('f4', 860, 1030) + `<rect x="0" y="1030" width="1080" height="320" fill="${N}"/>` +
    lg('escuro', 50, 50, 300) + lbl(1030, 110, 'CONVIDADO CONFIRMADO', L, { anchor: 'end', size: 24 }) +
    D(540, 1090, 'ANTÓNIO DE PINA', 112, CR, { anchor: 'middle' }) +
    T(540, 1150, BIO, { size: 32, weight: 600, color: L, anchor: 'middle' }) +
    T(540, 1196, 'Empreendedor da diáspora · EUA ↔ Cabo Verde', { size: 26, color: '#C9D3E8', anchor: 'middle' }) +
    T(540, 1280, '4 JAN 2027 · CIDADE DA PRAIA', { size: 30, weight: 700, color: W, anchor: 'middle', ls: 3 })));

  // ===== STORIES (1080x1920) =====
  await save('05-story-lancamento', svg(1080, 1920, N,
    band(1080, 1920, 620, 90, B3) + band(1080, 1920, 510, 70, L) + band(1080, 1920, 410, 80, CR) + disc(1080, 1920, 330, B2) +
    constellation(560, 250, 170, [[1085, 230, -.2], [1085, 700, .15]]) +
    lg('escuro', 50, 90, 420) +
    lbl(70, 720, 'INSCRIÇÕES ABERTAS', L) + T(70, 770, 'Registration open · Inscriptions ouvertes', { size: 28, color: SKY, style: 'italic' }) +
    D(66, 1010, '4 JAN', 220, CR) + D(66, 1230, '2027', 220, L) +
    T(72, 1310, 'CIDADE DA PRAIA · CABO VERDE', { size: 36, weight: 700, color: W, ls: 3 }) +
    T(72, 1380, ['Um evento para transformar', 'ligação em investimento.'], { size: 34, color: '#C9D3E8', lh: 1.3 }) +
    `<rect x="70" y="1560" width="480" height="120" rx="60" fill="none" stroke="${L}" stroke-width="4" stroke-dasharray="14 12"/>` +
    T(310, 1633, 'colocar aqui o link', { size: 28, color: L, anchor: 'middle', style: 'italic' })));
  await save('06-story-convidado', svg(1080, 1920, N,
    band(540, 800, 430, 24, L) + band(540, 800, 490, 6, L, .5) + disc(540, 800, 400, B2) +
    img(ph, -40, 420, 1160, 1160 * phAR) + fade('f6', 1040, 1240) + `<rect x="0" y="1240" width="1080" height="680" fill="${N}"/>` +
    lg('escuro', 50, 90, 360) + lbl(540, 330, 'CONVIDADO CONFIRMADO', L, { anchor: 'middle' }) +
    D(540, 1390, 'ANTÓNIO', 150, CR, { anchor: 'middle' }) + D(540, 1540, 'DE PINA', 150, L, { anchor: 'middle' }) +
    T(540, 1615, ['Fundador da Scoutz e da', 'Cabo Verde Basketball League'], { size: 36, weight: 600, color: W, anchor: 'middle', lh: 1.3 }) +
    T(540, 1770, '4 JAN 2027 · PRAIA', { size: 32, weight: 700, color: SKY, anchor: 'middle', ls: 3 }) +
    waves(0, 1080, 1840, 4, 16, 8, 240, SKY, .25)));

  // ===== FEED 07: CITAÇÃO DO CONVIDADO =====
  const PR = '/home/user/claude/materiais/fotos-convidados/antonio-depina-retrato-recorte.png';
  const prBuf = await sharp(PR).extract({ left: 0, top: 280, width: 1200, height: 1620 }).png().toBuffer();
  const pr = 'data:image/png;base64,' + prBuf.toString('base64');
  await save('07-citacao-antonio-de-pina', svg(1080, 1350, N,
    band(860, 1180, 330, 20, L) + disc(860, 1180, 300, B2) + waves(0, 1080, 1290, 3, 16, 8, 240, SKY, .25) +
    img(pr, 440, 560, 640, 640 * 1620 / 1200) +
    lg('escuro', 50, 50, 300) + lbl(1030, 110, 'CONVIDADO', L, { anchor: 'end', size: 24 }) +
    T(56, 440, '“', { font: 'Anton', size: 200, color: L }) +
    T(70, 500, ['Não há razão para não', 'termos uma liga de', 'basquetebol em cada', 'país africano.”'], { size: 58, weight: 700, color: CR, lh: 1.22 }) +
    D(70, 1000, ['ANTÓNIO', 'DE PINA'], 74, CR, { lh: 1.0 }) +
    T(72, 1150, ['Fundador da Cabo Verde', 'Basketball League'], { size: 28, weight: 600, color: L, lh: 1.3 }) +
    T(72, 1260, '4 JAN 2027 · PRAIA', { size: 26, weight: 700, color: W, ls: 3 })));

  // ===== STORIES: CONTAGEM DECRESCENTE =====
  for (const n of [34, 30, 21, 14, 7, 3, 1, 0]) {
    const big = n === 0 ? 'HOJE' : String(n);
    const top = n === 0 ? 'É' : n === 1 ? 'FALTA' : 'FALTAM';
    const bot = n === 0 ? 'CONECTA DIÁSPORA' : n === 1 ? 'DIA' : 'DIAS';
    await save(`08-contagem-${n === 0 ? 'hoje' : String(n).padStart(2, '0') + '-dias'}`, svg(1080, 1920, N,
      band(1080, 1920, 620, 90, B3) + band(1080, 1920, 510, 70, L) + band(1080, 1920, 410, 80, CR) + disc(1080, 1920, 330, B2) +
      waves(0, 1080, 300, 4, 16, 8, 240, SKY, .2) +
      lg('escuro', 50, 90, 360) +
      D(70, 640, top, 120, CR) +
      D(52, n === 0 ? 1010 : 1130, big, n === 0 ? 330 : 520, L) +
      D(70, n === 0 ? 1150 : 1290, bot, n === 0 ? 96 : 120, CR) +
      T(72, 1400, '4 DE JANEIRO 2027 · CIDADE DA PRAIA', { size: 34, weight: 700, color: W, ls: 3 }) +
      T(72, 1460, n === 0 ? 'Até já. Vemo-nos lá.' : 'Inscrições abertas · link na bio', { size: 34, color: L, weight: 700 })));
  }

  // ===== STORY 09: INSCRIÇÃO COM QR =====
  const qr = b64('qr-inscricao.png');
  await save('09-story-inscricao-qr', svg(1080, 1920, N,
    constellation(560, 120, 150, [[1085, 120, -.2]]) +
    lg('escuro', 50, 90, 360) +
    lbl(70, 560, 'INSCRIÇÕES ABERTAS', L) +
    D(66, 760, 'INSCREVE-TE', 170, CR) +
    T(72, 840, 'Aponta a câmara ao código', { size: 36, color: '#C9D3E8' }) +
    `<rect x="240" y="920" width="600" height="600" rx="36" fill="${CR}"/>` + img(qr, 270, 950, 540, 540) +
    T(540, 1640, 'Gratuito · Lugares limitados', { size: 36, weight: 700, color: W, anchor: 'middle' }) +
    T(540, 1700, 'Registration · Inscription', { size: 28, style: 'italic', color: SKY, anchor: 'middle' }) +
    T(540, 1800, '4 JAN 2027 · CIDADE DA PRAIA', { size: 32, weight: 700, color: L, anchor: 'middle', ls: 3 })));

  // ===== STORY 10: PERGUNTA AO CONVIDADO =====
  await save('10-story-pergunta-antonio', svg(1080, 1920, N,
    band(540, 640, 400, 22, L) + disc(540, 640, 370, B2) +
    img(ph, -40, 330, 1160, 1160 * phAR) + fade('f10', 900, 1080) + `<rect x="0" y="1080" width="1080" height="840" fill="${N}"/>` +
    lg('escuro', 50, 90, 360) +
    lbl(540, 1170, 'PERGUNTA AO CONVIDADO', L, { anchor: 'middle' }) +
    D(540, 1320, ['O QUE QUERIAS', 'PERGUNTAR AO', 'ANTÓNIO DE PINA?'], 92, CR, { anchor: 'middle', lh: 1.05 }) +
    `<rect x="190" y="1560" width="700" height="190" rx="30" fill="none" stroke="${L}" stroke-width="4" stroke-dasharray="14 12"/>` +
    T(540, 1665, 'autocolante "Pergunta" aqui', { size: 28, color: L, anchor: 'middle', style: 'italic' }) +
    T(540, 1840, '4 JAN 2027 · PRAIA', { size: 30, weight: 700, color: SKY, anchor: 'middle', ls: 3 })));
})();
