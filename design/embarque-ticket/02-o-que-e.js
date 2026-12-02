const path=require('path');const {shoot,C,sym}=require('./base');const {N,L,B3,TX,SKY}=C;
const body=`<div class="pill z">O QUE É · ABOUT</div>
<h1 class="z">UM EVENTO PARA<br>TRANSFORMAR<br>LIGAÇÃO EM<br><mark>INVESTIMENTO.</mark></h1>
<p class="lead z">Investidores e quadros da diáspora, empreendedores locais e as instituições que decidem, na mesma sala.</p>
<div class="grid z"><div class="f"><small>DE · FROM</small><b>Diáspora</b></div><div class="f"><small>PARA · TO</small><b>Cabo Verde</b></div><div class="f"><small>MOTIVO</small><b>Investir & ligar</b></div></div>`;
const stub=`<div><h2>4 JAN 2027 · CIDADE DA PRAIA</h2><p>Entrada gratuita · lugares limitados<br><i>Free entry · Entrée gratuite</i></p></div>`;
const css=`h1{padding:30px 56px 0;font:400 108px/1.06 Anton;color:${N};letter-spacing:1px}
h1 mark{background:linear-gradient(transparent 12%,${L} 12%,${L} 92%,transparent 92%);color:${N};padding:0 8px;margin-left:-8px}
.lead{padding:30px 56px 0;font:500 28px/1.4 Inter;color:${TX};max-width:780px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:34px 56px 0}
.stub h2{font-size:52px}.bars{height:150px;width:110px}`;
shoot([[path.join(__dirname,'02-o-que-e.png'),{perfTop:1010,body,stub,css,stampTxt:false,guilTop:640,wmTop:260}]]);
