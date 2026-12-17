// builds logos as SVG in browser, screenshots each
const {chromium}=require('playwright');const fs=require('fs');
const specs=JSON.parse(fs.readFileSync(process.argv[2]));
const html=`<html><head><style>
@font-face{font-family:M;src:url(file:///root/.fonts/Montserrat.ttf)}
@font-face{font-family:P;src:url(file:///root/.fonts/PlayfairDisplay.ttf)}
@font-face{font-family:DI;src:url(file:///root/.fonts/DMSerifItalic.ttf)}
@font-face{font-family:BI;src:url(file:///root/.fonts/BodoniItalic.ttf)}
@font-face{font-family:PI;src:url(file:///root/.fonts/PlayfairItalic.ttf)}
body{margin:0}</style></head><body><div id=h></div>
<span style="font-family:M;font-weight:700">a</span><span style="font-family:P">a</span><span style="font-family:DI">a</span><span style="font-family:BI">a</span><span style="font-family:PI">a</span>
<script>${fs.readFileSync(__dirname+'/logo.js','utf8')}
${fs.readFileSync(__dirname+'/logo2.js','utf8')}
${fs.readFileSync(__dirname+'/logo3.js','utf8')}</script></body></html>`;
fs.writeFileSync(__dirname+'/page.html',html);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:800},deviceScaleFactor:2});
await p.goto('file://'+__dirname+'/page.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
for(const s of specs){await p.evaluate(s=>render(s),s);const el=await p.$('#h svg');await el.screenshot({path:s.out});}
await b.close();})();
