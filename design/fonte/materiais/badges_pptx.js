const pptxgen = require('pptxgenjs'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2]; const BG = path.join(__dirname, 'badge-bg');
const pres = new pptxgen(); const mm = v => v / 25.4;
pres.defineLayout({ name: 'CRACHA', width: mm(106), height: mm(146) }); pres.layout = 'CRACHA';
pres.title = 'Conecta Diáspora 2027 · Crachás editáveis';
for (const cat of ['PARTICIPANTE', 'ORADOR', 'ORGANIZAÇÃO', 'PARCEIRO', 'IMPRENSA', 'STAFF']) {
  const s = pres.addSlide();
  s.background = { data: 'image/png;base64,' + fs.readFileSync(path.join(BG, cat + '.png')).toString('base64') };
  s.addText('NOME APELIDO', { x: mm(8), y: mm(56), w: mm(90), h: mm(15), fontFace: 'Anton', fontSize: 31, color: 'FCF5E2', margin: 0, fit: 'shrink', valign: 'bottom', align: 'center' });
  s.addText('Empresa · País', { x: mm(8), y: mm(73), w: mm(90), h: mm(8), fontFace: 'Inter', bold: true, fontSize: 13, color: '6E98E8', margin: 0, valign: 'top', align: 'center' });
  s.addNotes('Duplique este diapositivo para cada pessoa e escreva o nome e a empresa. Tamanho: 100 x 140 mm + 3 mm de sangria. Exportar em PDF para a gráfica.');
}
pres.writeFile({ fileName: OUT }).then(() => console.log('ok'));
