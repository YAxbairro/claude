const pptxgen = require('pptxgenjs');
const React = require('react');
const RDS = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa6');
const { applyTheme } = require('/root/.claude/skills/synced/697f35d2-71f8-488a-bf0b-d050bb861829_51ef8d69-e975-4c85-b071-ead1057c1bf2/pptx/scripts/apply_theme.js');
const OUT = process.argv[2];
const LOGO = '/home/user/claude/materiais/00-logo/';
const lp = f => 'image/png;base64,' + require('fs').readFileSync(LOGO + f).toString('base64');
const SYM_E = lp('simbolo-sobre-escuro-recortado.png'), SYM_C = lp('simbolo-sobre-claro-recortado.png'), LOGO_E = lp('logo-horizontal-sobre-escuro.png');

const N = '#012776', B2 = '#0A3A9E', B3 = '#1E56C8', MB = '#36659E', SKY = '#6E98E8', L = '#ECFA4D', CR = '#FCF5E2';
const THEME = { name: 'Conecta Diaspora', headFontFace: 'Impact', bodyFontFace: 'Calibri',
  colors: { dk1: '0B1B4D', lt1: 'FFFFFF', dk2: '012776', lt2: 'FCF5E2', accent1: 'ECFA4D', accent2: '0A3A9E',
    accent3: '1E56C8', accent4: '36659E', accent5: '6E98E8', accent6: 'C9D3E8', hlink: '1E56C8', folHlink: '36659E' } };

// ---------- SVG art helpers (canvas 1920x1080, 144 px per inch) ----------
const band = (cx, cy, r, w, c, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const disc = (cx, cy, r, c, o = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${o}"/>`;
function waves(x0, x1, y0, n, gap, amp, period, c, o, sw = 2) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const pts = [];
    for (let x = x0; x <= x1; x += 16) pts.push(`${x},${(y0 + i * gap + amp * Math.sin((x / period) * 2 * Math.PI + i * 0.35)).toFixed(1)}`);
    s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="${sw}" opacity="${o}"/>`;
  }
  return s;
}
function ridge(x0, x1, base, peaks, c, o = 1) {
  // peaks: [[x, y], ...] smooth mountain silhouette closed to the bottom
  let d = `M${x0},1080 L${x0},${base}`;
  for (const p of [...peaks, [x1, base]]) d += ` L${p[0]},${p[1]}`;
  d += ` L${x1},1080 Z`;
  return `<path d="${d}" fill="${c}" opacity="${o}"/>`;
}
const ISL = [ // name, lon, lat, rx, ry, rot
  ['Santo Antão', -25.17, 17.05, .22, .13, -20], ['São Vicente', -24.97, 16.84, .1, .06, 0], ['Santa Luzia', -24.75, 16.76, .045, .03, 0],
  ['São Nicolau', -24.27, 16.6, .2, .06, -12], ['Sal', -22.93, 16.73, .06, .13, 0], ['Boa Vista', -22.82, 16.1, .16, .14, 10],
  ['Maio', -23.18, 15.22, .08, .1, 0], ['Santiago', -23.62, 15.08, .14, .23, 15], ['Fogo', -24.38, 14.93, .1, .1, 0], ['Brava', -24.7, 14.85, .05, .05, 0]];
function constellation(ox, oy, k, targets, opt = {}) {
  const P = ISL.map(([n, lon, lat, rx, ry, rot]) => ({ n, x: ox + (lon + 25.4) * k, y: oy + (17.3 - lat) * k, rx: rx * k, ry: ry * k, rot }));
  const by = Object.fromEntries(P.map(p => [p.n, p]));
  let s = '';
  // inter-island network
  const links = [['Santo Antão', 'São Nicolau'], ['São Vicente', 'Sal'], ['São Nicolau', 'Boa Vista'], ['Sal', 'Boa Vista'], ['Boa Vista', 'Maio'], ['Maio', 'Santiago'], ['Santiago', 'Fogo'], ['Fogo', 'Brava'], ['São Nicolau', 'Santiago']];
  for (const [a, b] of links) s += `<line x1="${by[a].x}" y1="${by[a].y}" x2="${by[b].x}" y2="${by[b].y}" stroke="${opt.net || SKY}" stroke-width="2" opacity=".7"/>`;
  // diaspora arcs from Praia
  const pr = { x: by['Santiago'].x + .03 * k, y: by['Santiago'].y + .17 * k };
  for (const [tx, ty, bend = 0.22] of targets) {
    const mx = (pr.x + tx) / 2, my = (pr.y + ty) / 2, dx = tx - pr.x, dy = ty - pr.y;
    const cx = mx - dy * bend, cy = my + dx * bend;
    s += `<path d="M${pr.x},${pr.y} Q${cx},${cy} ${tx},${ty}" fill="none" stroke="${L}" stroke-width="${opt.arc || 3}"/>`;
    s += disc(tx, ty, opt.dot || 8, L);
  }
  for (const p of P) s += `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" transform="rotate(${p.rot} ${p.x} ${p.y})" fill="${opt.isl || CR}"/>`;
  for (const p of P) s += disc(p.x, p.y, 5, opt.node || '#FFFFFF');
  s += disc(pr.x, pr.y, 11, L) + band(pr.x, pr.y, 20, 3, L, .8);
  return s;
}
const svg = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="${bg}"/>${body}</svg>`;
async function png(svgStr) { return 'image/png;base64,' + (await sharp(Buffer.from(svgStr)).png().toBuffer()).toString('base64'); }
async function icon(Comp, color) {
  const s = RDS.renderToStaticMarkup(React.createElement(Comp, { color, size: 256 }));
  return 'image/png;base64,' + (await sharp(Buffer.from(s)).resize(256, 256).png().toBuffer()).toString('base64');
}


(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = 'Conecta Diáspora 2027 · Proposta de parceria · Banco BAI Cabo Verde';
  pres.author = 'Equipa organizadora Conecta Diáspora';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  const SAR = 0.642, LAR = 0.411; // height / width of the symbol and horizontal logo PNGs
  const footSym = (d) => ({ image: { data: d, x: 0.8, y: 6.98, w: 0.46, h: 0.46 * SAR } });
  const foot = (c) => ({ text: { text: 'CONECTA DIÁSPORA  ·  2027', options: { x: 1.38, y: 7.0, w: 4, h: 0.25, fontSize: 9, bold: true, charSpacing: 4, color: c, margin: 0, fontFace: 'Calibri' } } });
  const titlePh = (c) => ({ placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 0.85, w: 11.5, h: 0.9, fontSize: 44, color: c, fontFace: 'Impact', align: 'left', valign: 'top', margin: 0 }, text: '' } });
  pres.defineSlideMaster({ title: 'ESCURO', background: { color: C.text2 }, objects: [footSym(SYM_E), foot(C.accent5), titlePh(C.background2)] });
  pres.defineSlideMaster({ title: 'CREME', background: { color: C.background2 }, objects: [footSym(SYM_C), foot(C.accent4), titlePh(C.text2)] });
  pres.defineSlideMaster({ title: 'IMPACTO', background: { color: C.text2 }, objects: [] });

  const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: 'Calibri', ...o });
  const H = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: 'Impact', ...o });
  const label = (s, text, x, y, color, w = 6) => T(s, text, { x, y, w, h: 0.3, fontSize: 13, bold: true, charSpacing: 5, color });
  const src = (s, text, color) => T(s, text, { x: 4.6, y: 6.97, w: 8.0, h: 0.3, fontSize: 9, italic: true, color, align: 'right' });
  const rect = (s, x, y, w, h, color, name, r = 0.12) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: r, fill: { color }, line: { color }, objectName: name });


  const MK = '/tmp/claude-0/-home-user-claude/5f6aa55f-5b1b-504d-8587-f7d83a726615/scratchpad/bai/';
  const img = f => 'image/png;base64,' + require('fs').readFileSync(MK + f).toString('base64');
  const BAIW = img('logo-white.png'), BAIC = img('logo.png'), BAR = 470 / 1127;
  const LOGO_C = lp('logo-horizontal-sobre-claro.png');

  // ---------- 1. CAPA ----------
  pres.addSection({ title: 'Abertura' });
  let s = pres.addSlide({ masterName: 'IMPACTO', sectionTitle: 'Abertura' });
  s.background = { data: await png(svg(N,
    band(1850, 1250, 760, 110, B3) + band(1850, 1250, 640, 80, L) + band(1850, 1250, 525, 100, CR) + band(1850, 1250, 400, 90, B2) + disc(1850, 1250, 330, MB, .55) +
    waves(0, 640, 1000, 4, 16, 9, 260, SKY, .28) +
    constellation(1180, 70, 185, [[1925, 60, -0.18], [1925, 420, 0.15], [1080, 20, 0.2]]))) };
  s.addImage({ data: SYM_E, x: 0.8, y: 0.38, w: 1.15, h: 1.15 * SAR, altText: 'Símbolo Conecta Diáspora' });
  label(s, 'PROPOSTA DE PARCERIA', 2.2, 0.62, C.accent1, 5);
  H(s, [{ text: 'QUANDO A DIÁSPORA', options: { color: C.background2, breakLine: true } }, { text: 'VEM A CASA,', options: { color: C.background2, breakLine: true } },
    { text: 'O BAI ESTÁ', options: { color: C.accent1, breakLine: true } }, { text: 'NA SALA.', options: { color: C.accent1 } }],
    { x: 0.8, y: 1.45, w: 7.2, h: 3.9, fontSize: 64, lineSpacingMultiple: 0.95, valign: 'top' });
  T(s, 'Conecta Diáspora 2027  ·  4 de janeiro de 2027  ·  Cidade da Praia', { x: 0.8, y: 5.55, w: 7, h: 0.4, fontSize: 18, bold: true, color: C.background1 });
  s.addImage({ data: LOGO_E, x: 0.66, y: 6.15, w: 2.2, h: 2.2 * LAR, altText: 'Conecta Diáspora' });
  T(s, '×', { x: 2.95, y: 6.38, w: 0.4, h: 0.45, fontSize: 24, color: C.accent5, align: 'center' });
  s.addImage({ data: BAIW, x: 3.45, y: 6.33, w: 1.3, h: 1.3 * BAR, altText: 'Banco BAI Cabo Verde' });

  // ---------- 2. A OPORTUNIDADE ----------
  pres.addSection({ title: 'Oportunidade' });
  s = pres.addSlide({ masterName: 'CREME', sectionTitle: 'Oportunidade' });
  s.background = { data: await png(svg(CR, waves(0, 1920, 1000, 3, 16, 8, 320, MB, .2) + band(1920, 0, 230, 36, L) + disc(1920, 0, 170, N))) };
  s.addText('A DIÁSPORA JÁ SUSTENTA A ECONOMIA', { placeholder: 'title' });
  const nums = [['1,5 M', 'cabo-verdianos na diáspora, em mais de 40 países: três vezes a população residente'], ['278 M€', 'em remessas em 2024, o valor mais alto de sempre'], ['11,6 %', 'do PIB vem das remessas, quase três vezes o investimento direto estrangeiro (4,0 %)']];
  nums.forEach(([n, d], i) => { const x = 0.8 + i * 3.95; H(s, n, { x, y: 2.0, w: 3.7, h: 1.1, fontSize: 64, color: i === 1 ? C.accent3 : C.text2 }); T(s, d, { x, y: 3.15, w: 3.5, h: 1.0, fontSize: 15, color: C.text1, valign: 'top' }); });
  label(s, 'DE ONDE VÊM AS REMESSAS', 0.8, 4.55, C.accent4);
  const sh = [['32 %  Portugal', 3.68, C.text2], ['29 %  EUA', 3.34, C.accent3], ['19 %  França', 2.19, C.accent5], ['20 %  Outros', 2.29, C.accent6]];
  let bx = 0.8; for (const [t, w, c] of sh) { s.addShape(pres.shapes.RECTANGLE, { x: bx, y: 4.95, w, h: 0.62, fill: { color: c }, line: { color: c } }); T(s, t, { x: bx + 0.15, y: 4.95, w: w - 0.2, h: 0.62, fontSize: 14, bold: true, color: c === C.accent6 || c === C.accent5 ? C.text2 : C.background1, valign: 'middle' }); bx += w; }
  T(s, 'Quem envia dinheiro todos os meses é quem, um dia, quer comprar casa, abrir empresa ou investir. E precisa de um banco em Cabo Verde em quem confie.', { x: 0.8, y: 5.8, w: 11.5, h: 0.7, fontSize: 16, bold: true, color: C.text2 });
  src(s, 'Fontes: Ministério das Comunidades (2023); INE (2024); Banco de Cabo Verde, Relatório do Estado da Economia 2024.', C.accent4);

  // ---------- 3. PORQUÊ O BAI ----------
  s = pres.addSlide({ masterName: 'ESCURO', sectionTitle: 'Oportunidade' });
  s.background = { data: await png(svg(N, waves(0, 1920, 1000, 3, 16, 8, 320, SKY, .18) + band(1920, 1080, 300, 60, L) + disc(1920, 1080, 230, B3))) };
  s.addText('O BAI JÁ FALA COM A DIÁSPORA', { placeholder: 'title' });
  const why = [[fa.FaHouseChimney, 'CONTA BAI NHA TERRA', 'A solução do BAI para quem vive fora. No evento, pode ser aberta e explicada cara a cara.'],
    [fa.FaChartLine, 'INVESTIR EM CABO VERDE', 'O BAI apresenta-se como parceiro financeiro do projeto de quem investe. É exatamente o público do evento.'],
    [fa.FaBuilding, 'BAI IMÓVEIS', 'Imóveis, lotes e oportunidades de investimento: o que a diáspora mais procura quando vem de férias.']];
  for (let i = 0; i < 3; i++) {
    const [ic, h, d] = why[i], x = 0.8 + i * 3.95;
    rect(s, x, 2.05, 3.7, 3.3, i === 1 ? C.accent3 : C.accent2, 'porque');
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 2.35, w: 0.7, h: 0.7, fill: { color: C.accent1 }, line: { color: C.accent1 } });
    s.addImage({ data: await icon(ic, N), x: x + 0.48, y: 2.53, w: 0.34, h: 0.34, altText: h });
    H(s, h, { x: x + 0.3, y: 3.3, w: 3.2, h: 0.55, fontSize: 22, color: C.background2 });
    T(s, d, { x: x + 0.3, y: 3.9, w: 3.15, h: 1.3, fontSize: 14, color: C.accent6, valign: 'top' });
  }
  T(s, [{ text: 'A concorrência também já está a olhar para a diáspora ', options: { bold: true, color: C.background1 } }, { text: '(por exemplo, contas exclusivas lançadas em 2025). Ser o banco anfitrião do primeiro grande encontro com a diáspora marca posição.', options: { color: C.accent6 } }],
    { x: 0.8, y: 5.6, w: 9.8, h: 0.9, fontSize: 15, valign: 'top' });

  // ---------- 4. O EVENTO ----------
  pres.addSection({ title: 'Evento' });
  s = pres.addSlide({ masterName: 'IMPACTO', sectionTitle: 'Evento' });
  s.background = { data: await png(svg(N, waves(0, 900, 1010, 3, 16, 8, 240, SKY, .22) + constellation(1110, 140, 215, [[1925, 200, -0.18], [1925, 700, 0.12], [1150, 30, 0.22]], { arc: 4, dot: 10 }))) };
  label(s, 'O EVENTO', 0.8, 0.75, C.accent1);
  H(s, [{ text: 'UM EVENTO PARA', options: { color: C.background2, breakLine: true } }, { text: 'TRANSFORMAR LIGAÇÃO', options: { color: C.background2, breakLine: true } }, { text: 'EM INVESTIMENTO.', options: { color: C.accent1 } }],
    { x: 0.8, y: 1.15, w: 7.5, h: 2.6, fontSize: 52, lineSpacingMultiple: 0.95, valign: 'top' });
  const ev = [['QUANDO', '4 de janeiro de 2027, quando a diáspora está em casa de férias'], ['QUEM', 'Investidores e quadros da diáspora, empreendedores locais e as instituições que decidem'], ['O QUÊ', 'Informação direta, casos reais, encontros de negócio e uma rede que continua'], ['JÁ CONFIRMADO', 'António de Pina, empreendedor da diáspora nos EUA, fundador da Cabo Verde Basketball League']];
  ev.forEach(([h, d], i) => { const y = 3.95 + i * 0.68; T(s, h, { x: 0.8, y, w: 2.0, h: 0.5, fontSize: 13, bold: true, charSpacing: 3, color: C.accent1 }); T(s, d, { x: 2.8, y, w: 5.2, h: 0.6, fontSize: 15, color: C.background1, valign: 'top' }); });

  // ---------- 5. A PROPOSTA ----------
  pres.addSection({ title: 'Proposta' });
  s = pres.addSlide({ masterName: 'CREME', sectionTitle: 'Proposta' });
  s.background = { data: await png(svg(CR, waves(0, 1920, 1000, 3, 16, 8, 320, MB, .2))) };
  s.addText('A PROPOSTA: BAI, PARCEIRO PRINCIPAL E ANFITRIÃO', { placeholder: 'title' });
  const pr = [['01', 'ANFITRIÃO', 'O Conecta Diáspora 2027 acontece no Auditório BAI. O evento passa a ser comunicado como "Auditório BAI · Praia".'],
    ['02', 'PARCEIRO PRINCIPAL', 'O BAI é o único banco parceiro da primeira edição (exclusividade no setor bancário) e assina o evento ao lado da organização.'],
    ['03', 'APOIO', 'Contribuição financeira e/ou em espécie (técnica do auditório, catering, impressos), a acordar em reunião.']];
  pr.forEach(([n, h, d], i) => { const x = 0.8 + i * 3.95, dark = i !== 1;
    rect(s, x, 2.0, 3.7, 3.6, dark ? C.text2 : C.accent1, 'proposta');
    H(s, n, { x: x + 0.3, y: 2.25, w: 1.2, h: 0.7, fontSize: 40, color: dark ? C.accent1 : C.text2 });
    H(s, h, { x: x + 0.3, y: 3.05, w: 3.2, h: 0.55, fontSize: 24, color: dark ? C.background2 : C.text2 });
    T(s, d, { x: x + 0.3, y: 3.7, w: 3.15, h: 1.8, fontSize: 15, color: dark ? C.accent6 : C.text2, valign: 'top' }); });
  T(s, 'Também estamos abertos a outros formatos. O importante é o BAI estar na sala.', { x: 0.8, y: 5.9, w: 11.5, h: 0.4, fontSize: 15, italic: true, color: C.accent4 });

  // ---------- 6. CONTRAPARTIDAS ----------
  s = pres.addSlide({ masterName: 'ESCURO', sectionTitle: 'Proposta' });
  s.addText('O QUE O BAI RECEBE', { placeholder: 'title' });
  const cp = [[fa.FaEye, 'VISIBILIDADE EM TUDO', 'Logo no backdrop, palco, roll-ups, lona, crachás, fitas, t-shirts e ecrã. "Auditório BAI" em toda a comunicação.'],
    [fa.FaMicrophone, 'VOZ NO PALCO', 'Intervenção na abertura e lugar no painel sobre como financiar o investimento em Cabo Verde.'],
    [fa.FaStore, 'BALCÃO BAI DIÁSPORA', 'Espaço próprio no evento: Conta Nha Terra, simulações de crédito, BAI Imóveis, com clientes potenciais à frente.'],
    [fa.FaInstagram, 'CAMPANHA DIGITAL', 'Anúncio de parceiro, presença em todas as publicações até 4 de janeiro e conteúdo conjunto sobre investir em Cabo Verde.'],
    [fa.FaUserTie, 'RELAÇÃO', 'Convites para a administração e acesso aos participantes que aceitem ser contactados pelo banco (com consentimento).'],
    [fa.FaFileLines, 'RELATÓRIO', 'Depois do evento: participantes, países de origem, alcance digital, fotografias e vídeo.']];
  for (let i = 0; i < 6; i++) {
    const [ic, h, d] = cp[i], col = i % 3, row = Math.floor(i / 3), x = 0.8 + col * 3.95, y = 2.0 + row * 2.3;
    s.addShape(pres.shapes.OVAL, { x, y, w: 0.62, h: 0.62, fill: { color: C.accent1 }, line: { color: C.accent1 } });
    s.addImage({ data: await icon(ic, N), x: x + 0.16, y: y + 0.16, w: 0.3, h: 0.3, altText: h });
    H(s, h, { x: x + 0.8, y: y + 0.05, w: 2.9, h: 0.55, fontSize: 19, color: C.background2, valign: 'middle' });
    T(s, d, { x, y: y + 0.8, w: 3.6, h: 1.3, fontSize: 14, color: C.accent6, valign: 'top' });
  }

  // ---------- 7. ASSIM FICARIA ----------
  s = pres.addSlide({ masterName: 'CREME', sectionTitle: 'Proposta' });
  s.addText('ASSIM FICARIA', { placeholder: 'title' });
  s.addImage({ data: img('mk/bai-lona-palco.png'), x: 0.8, y: 1.95, w: 7.2, h: 7.2 / 3020 * 1020, altText: 'Lona de palco com o BAI' });
  s.addImage({ data: img('mk/bai-backdrop.png'), x: 0.8, y: 4.55, w: 3.5, h: 3.5 / 3020 * 2020, altText: 'Backdrop com o BAI' });
  s.addImage({ data: img('mk/bai-cracha.png'), x: 4.5, y: 4.55, w: 1.7, h: 1.7 / 106 * 146, altText: 'Crachá com o BAI' });
  s.addImage({ data: img('mk/bai-post-parceiro.png'), x: 8.35, y: 1.95, w: 3.6, h: 4.5, altText: 'Post de anúncio do parceiro' });
  T(s, 'Palco  ·  backdrop para fotos  ·  crachá  ·  anúncio no Instagram', { x: 6.4, y: 6.55, w: 6.0, h: 0.35, fontSize: 12, italic: true, color: C.accent4, align: 'right' });

  // ---------- 8. PRÓXIMOS PASSOS ----------
  pres.addSection({ title: 'Próximos passos' });
  s = pres.addSlide({ masterName: 'CREME', sectionTitle: 'Próximos passos' });
  s.addText('PRÓXIMOS PASSOS', { placeholder: 'title' });
  const tl = [['ESTA SEMANA', 'Reunião de 30 minutos e visita ao auditório'], ['ATÉ 12 DEZ', 'Acordo sobre o formato da parceria'], ['ATÉ 19 DEZ', 'Logo e termo de parceria assinados. Começam os impressos.'], ['20 DEZ – 3 JAN', 'Campanha digital com o BAI'], ['4 JAN 2027', 'Conecta Diáspora no Auditório BAI'], ['JANEIRO', 'Relatório final para o BAI']];
  s.addShape(pres.shapes.LINE, { x: 0.9, y: 3.05, w: 11.5, h: 0, line: { color: C.accent4, width: 2 } });
  tl.forEach(([h, d], i) => { const x = 0.8 + i * 1.98;
    s.addShape(pres.shapes.OVAL, { x: x + 0.02, y: 2.87, w: 0.36, h: 0.36, fill: { color: i === 4 ? C.accent1 : C.text2 }, line: { color: C.text2, width: 2 } });
    H(s, h, { x, y: 3.45, w: 1.85, h: 0.45, fontSize: 17, color: i === 4 ? C.accent3 : C.text2 });
    T(s, d, { x, y: 3.95, w: 1.8, h: 1.3, fontSize: 13, color: C.text1, valign: 'top' }); });
  T(s, 'O calendário é curto porque o evento aproveita as férias da diáspora. Uma decisão até 12 de dezembro dá tempo para tudo.', { x: 0.8, y: 5.6, w: 11.5, h: 0.6, fontSize: 15, bold: true, color: C.text2 });

  // ---------- 9. FECHO ----------
  s = pres.addSlide({ masterName: 'IMPACTO', sectionTitle: 'Próximos passos' });
  s.background = { data: await png(svg(N,
    band(1700, 1180, 640, 95, CR) + band(1700, 1180, 525, 75, L) + band(1700, 1180, 420, 85, B3) + disc(1700, 1180, 340, B2) +
    constellation(1230, 60, 165, [[1925, 80, -0.18], [1080, 30, 0.2]]) + waves(0, 700, 1000, 4, 16, 9, 260, SKY, .25))) };
  label(s, 'VAMOS CONVERSAR?', 0.8, 0.75, C.accent1, 7);
  H(s, [{ text: 'DA DIÁSPORA', options: { color: C.background2, breakLine: true } }, { text: 'A CABO VERDE.', options: { color: C.background2, breakLine: true } },
    { text: 'IDEIAS QUE', options: { color: C.accent1, breakLine: true } }, { text: 'NOS LIGAM.', options: { color: C.accent1 } }],
    { x: 0.8, y: 1.15, w: 6.6, h: 4.0, fontSize: 66, lineSpacingMultiple: 0.95, valign: 'top' });
  label(s, 'ORGANIZAÇÃO', 0.8, 5.4, C.accent1);
  T(s, 'Yanick Silva  ·  Álvaro  ·  Denílson Monteiro', { x: 0.8, y: 5.75, w: 6.5, h: 0.4, fontSize: 18, bold: true, color: C.background1 });
  T(s, '[Telefone]  ·  [E-mail]', { x: 0.8, y: 6.2, w: 6.5, h: 0.4, fontSize: 16, color: C.accent6 });
  s.addImage({ data: LOGO_E, x: 0.66, y: 6.58, w: 2.0, h: 2.0 * LAR, altText: 'Logótipo Conecta Diáspora' });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
})();
