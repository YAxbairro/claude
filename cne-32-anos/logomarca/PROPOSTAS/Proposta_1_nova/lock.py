import re,math,subprocess,sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F='/tmp/claude-0/s/405783198065/scratchpad/fonts/'
fonts={w:TTFont(F+f'Montserrat-{w}.ttf') for w in (500,600,700,800)}
def tpath(text,w,size,x,y,track=0):
  f=fonts[w];gs=f.getGlyphSet();cmap=f.getBestCmap();upm=f['head'].unitsPerEm;s=size/upm
  hmtx=f['hmtx'];out='';cx=0
  kern={}
  for ch in text:
    g=cmap.get(ord(ch))
    if g is None: cx+=size*0.3;continue
    pen=SVGPathPen(gs);tp=TransformPen(pen,(s,0,0,-s,x+cx,y));gs[g].draw(tp);out+=pen.getCommands()
    cx+=hmtx[g][0]*s+track
  return out,cx-track
def twidth(text,w,size,track=0):return tpath(text,w,size,0,0,track)[1]
src=open('/tmp/claude-0/s/405783198065/scratchpad/geo/positivo_transparente.svg').read()
vb=[float(v) for v in re.search(r'viewBox="([^"]+)"',src).group(1).split()]
mark_d=re.search(r'<path d="([^"]+)"',src).group(1)
xl=re.findall(r'<line [^>]+/>',src)
X0,Y0,MW,MH=vb[0]+20,vb[1]+20,vb[2]-40,vb[3]-40      # mark bounds
H=MH
def star(cx,cy,R,r=None):
  r=r or R*0.40;pts=[]
  for i in range(10):
    a=math.radians(-90+i*36);rad=R if i%2==0 else r;pts.append(f'{cx+rad*math.cos(a):.1f},{cy+rad*math.sin(a):.1f}')
  return 'M'+' L'.join(pts)+'Z'
def build(lema_lines,C,fname):
  BL,RD,GO,TX,XC=C['blue'],C['red'],C['gold'],C['text'],C['x']
  parts=[f'<path d="{mark_d}" fill="{BL}" fill-rule="evenodd"/>']
  parts+= [re.sub(r'stroke="[^"]+"',f'stroke="{XC}"',l) for l in xl]
  # stars arc (10 stars, Cabo Verde)
  cxs=X0+MW*0.47;W_arc=MW*0.80;SP=34;Rr=W_arc/2/math.sin(math.radians(SP));top=Y0-0.20*H
  cyc=top+Rr;sd=''
  for i in range(10):
    a=math.radians(-90-SP+i*2*SP/9);sx=cxs+Rr*math.cos(a);sy=cyc+Rr*math.sin(a);sd+=star(sx,sy,0.034*H)
  parts.append(f'<path d="{sd}" fill="{GO}"/>')
  # slash
  bx=1846.0;by=Y0+MH*0.985;tx_=2125.0;ty=Y0+0.06*H
  parts.append(f'<line x1="{bx:.1f}" y1="{by:.1f}" x2="{tx_:.1f}" y2="{ty:.1f}" stroke="{BL}" stroke-width="{0.014*H:.1f}"/>')
  # text block
  x=tx_+0.03*H
  capA=0.235*H;sizeA=capA/0.70
  d,wA=tpath('ANOS',800,sizeA,x,Y0+0.10*H+capA,track=sizeA*0.02)
  parts.append(f'<path d="{d}" fill="{BL}"/>')
  # lema lines sized so the longest ~= 1.12 * ANOS width
  longest=max(lema_lines,key=lambda s:twidth(s,500,100))
  sz=100*wA*1.05/twidth(longest,500,100)
  y=Y0+0.10*H+capA+0.07*H+sz*0.8
  for ln in lema_lines:
    d,_=tpath(ln,500,sz,x+sz*0.04,y);parts.append(f'<path d="{d}" fill="{TX}"/>');y+=sz*1.22
  # gold rule
  ry=y-sz*0.6+0.035*H
  parts.append(f'<rect x="{x+sz*0.04:.1f}" y="{ry:.1f}" width="{0.33*wA:.1f}" height="{0.013*H:.1f}" fill="{GO}"/>')
  szC=sz*1.85;yC=ry+0.013*H+0.05*H+szC*0.72
  d,wC=tpath('CNE',800,szC,x+sz*0.02,yC,track=szC*0.01);parts.append(f'<path d="{d}" fill="{BL}"/>')
  d,_=tpath('1994 – 2026',500,szC*0.62,x+sz*0.02+wC+szC*0.35,yC);parts.append(f'<path d="{d}" fill="{TX}"/>')
  right=x+max(wA,twidth(longest,500,sz))+0.04*H;bottom=max(Y0+MH,yC)+0.04*H;topb=top-0.06*H
  left=X0-0.04*H
  vbx=f'{left:.0f} {topb:.0f} {right-left:.0f} {bottom-topb:.0f}'
  W=2400;Hh=int(W*(bottom-topb)/(right-left))
  for nm,bg in ((fname,None),(fname+'_fundo',C.get('bg'))):
    body=(f'<rect x="{left-500:.0f}" y="{topb-500:.0f}" width="{right-left+1000:.0f}" height="{bottom-topb+1000:.0f}" fill="{bg}"/>' if bg else '')+''.join(parts)
    open(nm+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbx}" width="{W}" height="{Hh}">{body}</svg>')
  subprocess.run(['node','/tmp/claude-0/s/405783198065/scratchpad/tr/ren.js',fname+'_fundo.svg',fname+'.png',str(W)],check=True)
POS=dict(blue='#154C8F',red='#E20613',gold='#D4A62A',text='#154C8F',x='#E20613',bg='#FFFFFF')
NEG=dict(blue='#FFFFFF',red='#FFFFFF',gold='#E8C04A',text='#FFFFFF',x='#FFFFFF',bg='#154C8F')
A=['Compromisso com a integridade','eleitoral e a democracia']
Bl=['de compromisso com a integridade','eleitoral e a democracia']
build(A,POS,'P1_lema1');build(A,NEG,'P1_lema1_negativo')
build(Bl,POS,'P1_lema2');build(Bl,NEG,'P1_lema2_negativo')
