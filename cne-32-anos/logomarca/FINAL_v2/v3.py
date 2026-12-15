import numpy as np,math
BL,RD='#154C8F','#E20613'
W=56;G=17
f=lambda p:f'{p[0]:.2f},{p[1]:.2f}'
C2=np.array([562.,222.]);r2=125.;D=np.array([428.,535.]);E=np.array([690.,535.])
v=D-C2;dd=np.linalg.norm(v);a=math.acos(r2/dd);b=math.atan2(v[1],v[0])
T=max([C2+r2*np.array([math.cos(b+s*a),math.sin(b+s*a)]) for s in (1,-1)],key=lambda p:p[0])
p2=f'M437,222 A{r2},{r2} 0 1,1 {f(T)} L{f(D)} L{f(E)}'
top3='M128,106 L366,106 L194,286 L222,286 C305,286 357,332 357,{end}'
A=np.array([521,302.]);B=np.array([333,499.]);dv=(B-A)/np.linalg.norm(B-A);up=-dv
nv=np.array([-dv[1],dv[0]]);nv=-nv if nv[0]>0 else nv      # points up-left
lower='M405,302 L521,302 L334.01,497.94 A129.40,129.40 0 0,1 111,408.60'
def half(p,d,keep):  # polygon covering the side of the line (p,d) that contains point keep
  n=np.array([-d[1],d[0]]);n=n if (np.array(keep)-p)@n>0 else -n
  return ' '.join(f(q) for q in [p+d*3000,p-d*3000,p-d*3000+n*3000,p+d*3000+n*3000])
# middle-curve clip: parallel to the diagonal at gap G
Qm=A+nv*(W/2+G)
# lid left end: cut parallel to the diagonal through bottom-left corner (450,330)
Lb=np.array([420.,302+W/2])
# ballot: strip parallel to that cut, gap G, horizontal top/bottom
hx=G/abs(nv[0]) if False else G*math.sqrt(2)          # horizontal offset for a perpendicular gap G at 45deg
bt=38
def xc(y,off):  # x on the lid cut line shifted horizontally by off
  return Lb[0]+(y-Lb[1])*(up[0]/up[1])+off
yb,yt=315,245
ballot=[(xc(yb,-hx-bt),yb),(xc(yb,-hx),yb),(xc(yt,-hx),yt),(xc(yt,-hx-bt),yt)]
# cut line of the 2
P0=np.array([745,250.]);P1=np.array([575,650.]);cd=(P1-P0)/np.linalg.norm(P1-P0)
xl=lambda y:P0[0]+(P1[0]-P0[0])*(y-P0[1])/(P1[1]-P0[1])
def mark(fg=BL,ac=RD,line=True,end=451):
  st=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="10"'
  o='<defs>'
  o+=f'<clipPath id="mc"><polygon points="{half(Qm,dv,(100,100))}"/></clipPath>'
  xc0=lambda y:Lb[0]+(y-Lb[1])*(up[0]/up[1])
  o+=f'<mask id="lid" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/><polygon points="300,268 {xc0(268):.1f},268 {xc0(336):.1f},336 300,336" fill="#000"/></mask>'
  gx=G*0.5   # small gap between the 2's base end and the cut line
  o+=f'<clipPath id="c2"><polygon points="{half(np.array([xl(0)-gx,0.]),cd,(300,500))}"/></clipPath>'
  o+='</defs>'
  o+=f'<path d="{top3.format(end=end)}" {st} clip-path="url(#mc)"/>'
  o+=f'<path d="{lower}" {st} mask="url(#lid)"/>'
  o+=f'<path d="{p2}" {st} clip-path="url(#c2)"/>'
  o+='<polygon points="'+' '.join(f(p) for p in ballot)+f'" fill="{ac}"/>'
  if line:o+=f'<line x1="{xl(222):.1f}" y1="222" x2="{xl(640):.1f}" y2="640" stroke="{fg}" stroke-width="{W*0.085:.1f}"/>'
  return o
def text(col):
  y2=507;y1=y2-50;x=xl(y1)+34
  return f'<text x="{x:.1f}" y="{y1}" font-family="M" font-weight="700" font-size="44" letter-spacing="13" fill="{col}">ANOS</text><text x="{x:.1f}" y="{y2}" font-family="M" font-weight="600" font-size="26" letter-spacing="7.5" fill="{col}">CNE · CABO VERDE</text>'
def svg(body,vb,bg):
  x,y,w,h=vb;return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="1600" height="{int(1600*h/w)}"><rect x="-3000" y="-3000" width="8000" height="8000" fill="{bg}"/>{body}</svg>'
VB=(0,0,1180,700);VS=(0,0,820,700)
open('V3.svg','w').write(svg(mark()+text(BL),VB,'#FFFFFF'))
open('V3n.svg','w').write(svg(mark('#FFFFFF')+text('#FFFFFF'),VB,BL))
open('V3s.svg','w').write(svg(mark(),VS,'#FFFFFF'))
open('V3sn.svg','w').write(svg(mark('#FFFFFF'),VS,BL))
open('V3mini.svg','w').write(svg(mark(line=False),VS,'#FFFFFF'))
open('V3mono.svg','w').write(svg(mark(ac=BL),VS,'#FFFFFF'))
