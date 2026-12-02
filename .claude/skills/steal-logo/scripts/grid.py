"""Grelha numerada (contact sheet) de imagens PNG/JPG ou SVG.
python3 grid.py saida.png ficheiros... [--cols 5] [--size 300] [--bg #012776] [--labels "a" "b" ...]
SVG sao renderizados com Playwright (chromium) se disponivel."""
import sys, os, argparse, subprocess, tempfile, json
from PIL import Image, ImageDraw, ImageFont
ap=argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('files',nargs='+')
ap.add_argument('--cols',type=int,default=5); ap.add_argument('--size',type=int,default=300)
ap.add_argument('--bg',default='#012776'); ap.add_argument('--fg',default='#6E98E8'); ap.add_argument('--labels',nargs='*')
a=ap.parse_args()
def svg2png(svgs,size):
    tmp=tempfile.mkdtemp(); js=os.path.join(tmp,'r.js')
    open(js,'w').write("""const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:%d,height:%d}});const L=JSON.parse(process.argv[2]);for(const [i,o] of L){await p.setContent('<body style="margin:0">'+fs.readFileSync(i,'utf8').replace('<svg ','<svg width="%d" height="%d" ')+'</body>');await p.screenshot({path:o,omitBackground:true});}await b.close();})();"""%(size,size,size,size))
    L=[[f,os.path.join(tmp,f'{k}.png')] for k,f in enumerate(svgs)]
    root=subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()
    subprocess.run(['node',js,json.dumps(L)],env={**os.environ,'NODE_PATH':root},check=True)
    return dict((f,o) for f,o in L)
svgs=[f for f in a.files if f.endswith('.svg')]; conv=svg2png(svgs,a.size) if svgs else {}
W=a.size; rows=(len(a.files)+a.cols-1)//a.cols
im=Image.new('RGB',(W*a.cols,W*rows),a.bg); d=ImageDraw.Draw(im)
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',max(14,W//14))
except Exception: font=None
for n,f in enumerate(a.files):
    t=Image.open(conv.get(f,f)).convert('RGBA'); t.thumbnail((W,W))
    x,y=(n%a.cols)*W,(n//a.cols)*W; im.paste(t,(x+(W-t.width)//2,y+(W-t.height)//2),t)
    lab=str(n+1)+(f'  {a.labels[n]}' if a.labels and n<len(a.labels) else '')
    d.text((x+10,y+8),lab,fill=a.fg,font=font)
im.save(a.out); print('ok',a.out)
