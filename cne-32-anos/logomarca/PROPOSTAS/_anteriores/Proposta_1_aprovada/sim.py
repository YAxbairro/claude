exec(open('final.py').read().split('\nVB=(')[0])
import numpy as np,re
W=56
RED='441.5,267.0 456.6,321.5 397.2,383.1 382.1,328.6'
A=np.array([521,302.]);dv=np.array([333-521,499-302.]);dv/=np.linalg.norm(dv)
nv=np.array([dv[1],-dv[0]]);nv=nv if nv[0]>0 else -nv            # perpendicular to the diagonal, pointing into it (down-right)
edgeP=A-nv*W/2                                                     # point on the diagonal's upper-left edge
def edge_at_y(y):
  # point on the edge line with given y
  t=(y-edgeP[1])/dv[1];return edgeP+dv*t
def F(p):return f'{p[0]:.2f},{p[1]:.2f}'
def build(ey=400,Lp=0.62*W,gap=11,depth=20,slit=7,k=80,P1x=305,fg=BL,ac=RD,bgc='#FFFFFF',mono=False):
  E=edge_at_y(ey)
  P0=np.array([222,286.]);P1=np.array([P1x,286.]);P2=E-nv*k
  curve=f'M128,106 L366,106 L194,286 L222,286 C{F(P1)} {F(P2)} {F(E)} L{F(E+nv*200)}'
  cut=E-nv*(Lp+gap)                                                # 3 ends here (cut parallel to the diagonal)
  def halfpoly(P,keep_dir):
    return ' '.join(F(q) for q in [P+dv*3000,P-dv*3000,P-dv*3000+keep_dir*3000,P+dv*3000+keep_dir*3000])
  m=finalmark(fg,ac).replace(f'<polygon points="{RED}" fill="{ac}"/>','')
  mid=re.search(r'<path d="M128,106[^"]*"[^>]*clip-path="url\(#mc\)"/>',m).group(0)
  st=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="10"'
  blue=f'<defs><clipPath id="c3"><polygon points="{halfpoly(cut,-nv)}"/></clipPath></defs><g clip-path="url(#c3)"><path d="{curve}" {st}/></g>'
  # ballot = the piece of the 3: width W, from E-nv*Lp to the slot (inside the diagonal)
  q=dv;b0=E-nv*Lp;b1=E+nv*depth
  rect=[b0-q*W/2,b0+q*W/2,b1+q*W/2,b1-q*W/2]
  col=fg if mono else ac
  red='<polygon points="'+' '.join(F(p) for p in rect)+f'" fill="{col}"/>'
  if mono:
    from shapely.geometry import Polygon
    h=Polygon(rect).buffer(5,join_style=2);red='<polygon points="'+' '.join(F(p) for p in h.exterior.coords)+f'" fill="{bgc}"/>'+red
  s=b1+nv*slit/2;s0=s-q*(W/2+7);s1=s+q*(W/2+7)
  slot=f'<line x1="{s0[0]:.2f}" y1="{s0[1]:.2f}" x2="{s1[0]:.2f}" y2="{s1[1]:.2f}" stroke="{bgc}" stroke-width="{slit}"/>'
  m=m.replace(mid,blue)
  i=m.index('<line')
  return m[:i]+red+slot+m[i:]
VS=(-10,0,820,700)
V={'S4':dict(ey=372,k=55,P1x=318,Lp=0.25*W,depth=20),'S5':dict(ey=372,k=55,P1x=318,Lp=0.3*W,depth=16,gap=9)}
for kk,kw in V.items():open(kk+'.svg','w').write(svg(build(**kw),VS))
