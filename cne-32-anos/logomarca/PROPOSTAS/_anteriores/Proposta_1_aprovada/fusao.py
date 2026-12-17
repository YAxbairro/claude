import numpy as np,re
G={};exec(open('geo3.py').read(),G)
p3a,p3h,p3b,p2,red=G['p3a'],G['p3h'],G['p3b'],G['p2'],G['red']
BL,RD,DK='#154C8F','#E20613','#2B2F36'
def cp_for(W):
  d=np.array([333-521,499-302.]);d/=np.linalg.norm(d);n=np.array([-d[1],d[0]])
  if n[0]>0:n=-n
  Q=np.array([521,302.])+n*(W/2+9)
  return ' '.join(f'{p[0]:.1f},{p[1]:.1f}' for p in [Q+d*3000,Q-d*3000,Q-d*3000+n*3000,Q+d*3000+n*3000])
def mark(W,fg=BL,boletim=True,cut=None,ac=RD):
  st=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"'
  stb=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="butt"'
  o=f'<defs><clipPath id="mc{W}"><polygon points="{cp_for(W)}"/></clipPath>'
  if cut:
    (x0,y0),(x1,y1)=cut;dx,dy=x1-x0,y1-y0
    A=(x0-dx*5,y0-dy*5);B=(x1+dx*5,y1+dy*5)
    o+=f'<mask id="ct" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/><polygon points="{A[0]},{A[1]} {B[0]},{B[1]} 3000,3000 3000,-3000" fill="#000"/></mask>'
  o+='</defs>'
  two=f'<path d="{p3b}" {st}/><path d="{p2}" {st}/>'
  o+=f'<path d="{p3a}" {st} clip-path="url(#mc{W})"/><path d="{p3h}" {stb}/>'
  o+=(f'<g mask="url(#ct)">{two}</g>' if cut else two)
  if cut:
    (x0,y0),(x1,y1)=cut;dx,dy=x1-x0,y1-y0
    o+=f'<line x1="{x0-dx*0.25}" y1="{y0-dy*0.25}" x2="{x1+dx*0.18}" y2="{y1+dy*0.18}" stroke="{fg}" stroke-width="3"/>'
  if boletim:o+=f'<polygon points="{red}" fill="{ac}"/>'
  return o
def txt(x,y,col=DK,size=30,ls=9):
  return f'<text x="{x}" y="{y}" font-family="M" font-weight="600" font-size="{size}" letter-spacing="{ls}" fill="{col}">ANOS</text><text x="{x}" y="{y+size*1.45}" font-family="M" font-weight="600" font-size="{size}" letter-spacing="{ls}" fill="{col}">CNE · CABO VERDE</text>'
def svg(body,vb,bg='#FFFFFF'):
  w=1600;x,y,W,H=vb;return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {W} {H}" width="{w}" height="{int(w*H/W)}"><rect x="-3000" y="-3000" width="8000" height="8000" fill="{bg}"/>{body}</svg>'
cut=((700,330),(585,575))
lx=lambda y:cut[0][0]+(cut[1][0]-cut[0][0])*(y-cut[0][1])/(cut[1][1]-cut[0][1])
VB=(-30,-20,1280,700)
# F1: monoline mark + cut + hairline + text in the cut
F1=mark(34,cut=cut)+txt(lx(440)+22,440)
# F3: heavy mark (logo-2 weight) + boletim + text right
F3=mark(56)+f'<line x1="760" y1="300" x2="760" y2="545" stroke="{BL}" stroke-width="3"/>'+txt(790,420)
# F4: heavy mark + cut + hairline + boletim + text
F4=mark(56,cut=cut)+txt(lx(440)+26,440)
open('F1.svg','w').write(svg(F1,VB));open('F3.svg','w').write(svg(F3,(-30,-20,1320,700)));open('F4.svg','w').write(svg(F4,VB))
open('F1n.svg','w').write(svg(mark(34,'#FFFFFF',cut=cut)+txt(lx(440)+22,440,'#FFFFFF'),VB,BL))
open('F3n.svg','w').write(svg(mark(56,'#FFFFFF')+f'<line x1="760" y1="300" x2="760" y2="545" stroke="#FFFFFF" stroke-width="3"/>'+txt(790,420,'#FFFFFF'),(-30,-20,1320,700),BL))
open('F4n.svg','w').write(svg(mark(56,'#FFFFFF',cut=cut)+txt(lx(440)+26,440,'#FFFFFF'),VB,BL))
# F7: heavy mark, text centred below
cx=400
def txtc(y,col=DK,acol=BL):
  return f'<text x="{cx}" y="{y}" text-anchor="middle" font-family="M" font-weight="700" font-size="40" letter-spacing="20" fill="{acol}">ANOS</text><text x="{cx}" y="{y+48}" text-anchor="middle" font-family="M" font-weight="600" font-size="26" letter-spacing="8" fill="{col}">CNE · CABO VERDE</text>'
VBV=(40,40,720,700)
open('F7.svg','w').write(svg(mark(56)+txtc(650),VBV));open('F7n.svg','w').write(svg(mark(56,'#FFFFFF')+txtc(650,'#FFFFFF','#FFFFFF'),VBV,BL))
# F8: medium weight, red divider, larger boletim
def big_red(m,k=1.12):
  P=np.array([[float(v) for v in q.split(',')] for q in red.split()]);c=P.mean(0);Q=c+(P-c)*k
  return m.replace(f'<polygon points="{red}"',f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in Q)}"')
F8=big_red(mark(46))+f'<line x1="760" y1="300" x2="760" y2="545" stroke="{RD}" stroke-width="5"/>'+txt(790,420)
open('F8.svg','w').write(svg(F8,(-30,-20,1320,700)))
open('F8n.svg','w').write(svg(big_red(mark(46,'#FFFFFF'))+f'<line x1="760" y1="300" x2="760" y2="545" stroke="{RD}" stroke-width="5"/>'+txt(790,420,'#FFFFFF'),(-30,-20,1320,700),BL))
