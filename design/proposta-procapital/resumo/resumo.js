// Imagem-resumo (1080x1350) para WhatsApp: o que pedimos à Pró-Capital e para quê.
// Uso: ANTON=/caminho/anton-latin-400-normal.woff2 NODE_PATH=$(npm root -g) node resumo.js
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R=p=>path.resolve(__dirname,p);
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',MUT='#B9C7E6',DK='#011B57';
const svg=p=>fs.readFileSync(p,'utf8');
const LOGO=svg(R('../../../materiais/00-logo/aviao/logo-aviao-horizontal-sobre-escuro.svg')).replace('<svg ','<svg class="lg" ');
const PC='data:image/svg+xml;base64,'+fs.readFileSync(R('../img/pc-branco.svg')).toString('base64');
const ANTON=process.env.ANTON?`@font-face{font-family:Anton;src:url(data:font/woff2;base64,${fs.readFileSync(process.env.ANTON).toString('base64')}) format('woff2')}`:'';
const pede=[['01','PRESENÇA INSTITUCIONAL','O nome e o logo da Pró-Capital ao lado do evento.'],['02','UM ORADOR NO PAINEL','Como funciona o capital de risco e como se candidatar.'],['03','UM BALCÃO NO DIA','Falar com empreendedores e explicar a candidatura online.']];
const praque=[['RESPOSTA AO “E O DINHEIRO?”','Quem tem um projeto sai do evento a saber onde e como pedir capital.'],['CREDIBILIDADE','Uma instituição pública, supervisionada pelo BCV, ao lado do evento.'],['GANHA TAMBÉM A PRÓ-CAPITAL','Contacto direto com empreendedores com projetos para avaliar.']];
const html=`<html><head><meta charset="utf-8"><style>${ANTON}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;font-family:Inter;background:radial-gradient(1100px 900px at 85% 0%,#0A3A9E,${N} 55%,${DK});color:${CR};position:relative}
.hd{display:flex;align-items:center;justify-content:space-between;padding:64px 72px 0}.lg{height:84px;width:auto}.hd img{height:62px}.hd i{font:300 40px Inter;color:${SKY};font-style:normal}
.lbl{padding:52px 72px 0;font:800 22px Inter;letter-spacing:7px;color:${L}}
h1{padding:30px 72px 0;font:400 96px/1.02 Anton;color:${CR}}h1 em{font-style:normal;color:${L}}
.sec{margin:38px 72px 0;font:800 18px Inter;letter-spacing:6px;color:${SKY};border-bottom:2px solid #1D3C86;padding-bottom:12px}
.r{display:grid;grid-template-columns:72px 1fr;gap:18px;padding:16px 0 0;margin:0 72px}
.r b{font:400 44px/1 Anton;color:${L}}.r h3{font:400 34px/1.05 Anton;color:${CR};letter-spacing:.3px}.r p{margin-top:6px;font:500 23px/1.35 Inter;color:${MUT}}
.r.w b{font:800 30px/1.1 Inter;color:${L}}
.stub{position:absolute;left:0;right:0;bottom:0;height:140px;background:${L};border-top:5px dashed rgba(1,39,118,.45);display:flex;align-items:center;justify-content:space-between;padding:0 72px}
.stub h2{font:400 46px/1 Anton;color:${N}}.stub span{font:800 20px Inter;letter-spacing:4px;color:${N};text-align:right;line-height:1.5}
</style></head><body>
<div class="hd">${LOGO}<i>×</i><img src="${PC}"></div>
<div class="lbl">REUNIÃO · 21 DEZ · 15H00</div>
<h1>PORQUÊ A<br><em>PRÓ-CAPITAL?</em></h1>
<div class="sec">O QUE PEDIMOS</div>
${pede.map(([n,h,p])=>`<div class="r"><b>${n}</b><div><h3>${h}</h3><p>${p}</p></div></div>`).join('')}
<div class="sec">PARA QUÊ</div>
${praque.map(([h,p])=>`<div class="r w"><b>→</b><div><h3>${h}</h3><p>${p}</p></div></div>`).join('')}
<div class="stub"><h2>SEM ENCARGO<br>FINANCEIRO OBRIGATÓRIO</h2><span>CONECTA DIÁSPORA 2027<br>4 JAN · PRAIA</span></div>
</body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.setContent(html);await p.waitForTimeout(400);
await p.screenshot({path:R('porque-pro-capital.png')});await b.close();})();
