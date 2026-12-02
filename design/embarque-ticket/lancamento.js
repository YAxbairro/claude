const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);
const logo=fs.readFileSync(A('aviao/logo-aviao-horizontal-sobre-claro.svg'),'utf8').replace('<svg ','<svg class="logo" ');
const sym=fs.readFileSync(A('aviao/simbolo-aviao-claro-transparente.svg'),'utf8').replace('<svg ','<svg class="sym" ');
const qr='data:image/png;base64,'+fs.readFileSync(A('qr-inscricao.png')).toString('base64');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D';
const html=`<html><head><style>
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:${N};font-family:Inter;position:relative;overflow:hidden}
.card{position:absolute;left:64px;top:70px;width:952px;height:1210px;background:${CR};border-radius:30px;overflow:hidden}
.head{display:flex;justify-content:space-between;align-items:center;padding:44px 56px 0}
.logo{height:108px;width:auto}
.bp{text-align:right;color:${N}}
.bp b{display:block;font:800 22px Inter;letter-spacing:6px}
.bp i{font:400 21px Inter;color:${B3}}
.pill{margin:34px 56px 0;display:inline-block;background:${N};color:${L};font:800 21px Inter;letter-spacing:6px;padding:12px 22px;border-radius:8px}
.route{display:flex;align-items:center;padding:34px 56px 0;gap:20px}
.pt{flex:0 0 auto}
.pt small{display:block;font:700 17px Inter;letter-spacing:4px;color:${B3}}
.pt .code{font:400 150px/1 Anton;color:${N};letter-spacing:2px}
.pt span{display:block;font:500 20px Inter;color:${TX};margin-top:4px}
.r{text-align:right}
.mid{flex:1;position:relative;height:150px;display:flex;align-items:center;justify-content:center}
.mid:before{content:'';position:absolute;left:0;right:0;top:50%;border-top:4px dashed ${SKY}}
.sym{position:relative;width:118px;height:auto;background:${CR};padding:0 10px}
.date{padding:26px 56px 0;font:400 132px/1 Anton;color:${N}}
.date em{font-style:normal;color:${B3}}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:26px 20px;padding:36px 56px 0}
.f small{display:block;font:700 15px Inter;letter-spacing:3px;color:${B3};margin-bottom:6px}
.f b{font:800 27px/1.2 Inter;color:${N}}
.perf{position:absolute;left:0;right:0;top:930px;height:0;border-top:4px dashed rgba(1,39,118,.45);z-index:2}
.notch{position:absolute;z-index:3;top:902px;width:60px;height:60px;border-radius:50%;background:${N}}
.stub{position:absolute;left:0;right:0;top:932px;bottom:0;background:${L};display:flex;align-items:center;padding:0 56px;gap:40px}
.stub img{width:200px;height:200px;background:#fff;padding:12px;border-radius:14px}
.stub h2{font:400 70px/1 Anton;color:${N}}
.stub p{font:700 26px/1.35 Inter;color:${N};margin-top:12px}
.stub p i{font-weight:400;font-size:21px;color:${TX}}
</style></head><body><div class="card">
<div class="head">${logo}<div class="bp"><b>CARTÃO DE EMBARQUE</b><i>Boarding pass · Carte d’embarquement</i></div></div>
<div class="pill">INSCRIÇÕES ABERTAS</div>
<div class="route"><div class="pt"><small>DE · FROM</small><div class="code">DSP</div><span>Diáspora · onde estiveres</span></div>
<div class="mid">${sym}</div>
<div class="pt r"><small>PARA · TO</small><div class="code">RAI</div><span>Cidade da Praia · Cabo Verde</span></div></div>
<div class="date">4 JAN <em>2027</em></div>
<div class="grid">
<div class="f"><small>PASSAGEIRO</small><b>Tu</b></div>
<div class="f"><small>VOO</small><b>CD 2027</b></div>
<div class="f"><small>DESTINO</small><b>Cidade da Praia</b></div>
<div class="f"><small>CLASSE</small><b>Investimento<br>& networking</b></div>
<div class="f"><small>TARIFA</small><b>Entrada gratuita</b></div>
<div class="f"><small>LUGARES</small><b>Limitados</b></div>
</div>
<div class="notch" style="left:-30px"></div><div class="notch" style="right:-30px"></div><div class="perf"></div>
<div class="stub"><img src="${qr}"><div><h2>FAZ O TEU CHECK-IN</h2><p>Inscrição pelo link na bio<br><i>Registration open · Inscriptions ouvertes</i></p></div></div>
</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});await p.setContent(html);await p.waitForTimeout(300);
await p.screenshot({path:path.join(__dirname,'01-lancamento-embarque.png')});await b.close();})();
