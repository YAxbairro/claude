exec(open('l3w.py').read().split("for W in (56,):")[0])
import numpy as np
W=56;k=-0.714
P0=np.array([662.,330.]);xl=lambda y:P0[0]+k*(y-P0[1])
y0,y1=535-W/2,535+W/2
def cutmark(fg=BL,ac=RD,bg='#FFFFFF',mid=False,bw=80):
  m=mark1(W,fg,ac)
  if not mid:m=m.replace(f'<polygon points="{red}" fill="{ac}"/>','')
  i=m.index(f'<path d="{p2}"');j=m.index('/>',i)+2;p2s=m[i:j];rest=m[:i]+m[j:]
  A=(xl(-3000),-3000);B=(xl(3000),3000)
  mk=f'<defs><mask id="c2" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><polygon points="{A[0]},{A[1]} {B[0]},{B[1]} 4000,3000 4000,-3000" fill="#000"/></mask></defs>'
  g=15;d=np.array([k,1.]);d/=np.linalg.norm(d);sh=d*(W*0.55/d[1])
  pts=[(xl(y0)+g,y0),(xl(y0)+g+bw,y0),(xl(y1)+g+bw,y1),(xl(y1)+g,y1)]
  piece='<polygon points="'+' '.join(f'{x+sh[0]:.1f},{y+sh[1]:.1f}' for x,y in pts)+f'" fill="{ac}"/>'
  line=f'<line x1="{xl(170):.1f}" y1="170" x2="{xl(660):.1f}" y2="660" stroke="{fg}" stroke-width="3"/>'
  return mk+rest+f'<g mask="url(#c2)">{p2s}</g>'+piece+line
def T2(col):return txt(xl(330)+30,345,col)
VB=(30,30,1120,670)
for nm,mid in (('A',False),('B',True)):
  open(f'D{nm}.svg','w').write(svg(cutmark(mid=mid)+T2(DK),VB))
  open(f'D{nm}n.svg','w').write(svg(cutmark('#FFFFFF',mid=mid)+T2('#FFFFFF'),VB,BL))
