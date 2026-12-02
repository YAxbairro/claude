const {chromium}=require('playwright');const path=require('path');
const N='#012776',L='#ECFA4D';const W=6480,H=1350;
const noise=`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='.16'/></svg>`)}")`;
const V={
 '1-direto':`linear-gradient(100deg,${N} 8%,${L} 92%)`,
 '2-suave-oklab':`linear-gradient(in oklab 100deg,${N} 8%,${L} 92%)`,
 '3-azul-mais-tempo':`linear-gradient(in oklab 100deg,${N} 10%,#0B3A8A 45%,${L} 94%)`,
 '4-lima-a-entrar':`radial-gradient(3200px 2200px at 6480px 1350px,${L} 0%,rgba(236,250,77,.85) 25%,rgba(236,250,77,0) 75%),${N}`,
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
for(const [k,bg] of Object.entries(V)){await p.setContent(`<html><body style="margin:0;width:${W}px;height:${H}px;background:${bg};position:relative"><div style="position:absolute;inset:0;background:${noise};mix-blend-mode:overlay"></div>${[1,2,3,4,5].map(i=>`<div style="position:absolute;top:0;bottom:0;left:${i*1080}px;border-left:2px dashed rgba(255,255,255,.35)"></div>`).join('')}</body></html>`);
await p.waitForTimeout(200);await p.screenshot({path:path.join(__dirname,`fundo-${k}.png`)});}
await b.close();})();
