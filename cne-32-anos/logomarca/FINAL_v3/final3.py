src=open('ranh.py').read().split("V={}")[0]
exec(src)
import numpy as np
dv=np.array([333-521,499-302.]);dv/=np.linalg.norm(dv);nv=np.array([dv[1],-dv[0]])
if nv[0]<0:nv=-nv
Aw=np.array([521,302.]);nup=-nv;edgeP=Aw+nup*28
perp=[(np.array(p)-edgeP)@nup for p in bp];bwid=max(perp)-min(perp)
def half_keep(off):
  P=edgeP+nup*off;n=nup
  return ' '.join(f'{q[0]:.1f},{q[1]:.1f}' for q in [P+dv*3000,P-dv*3000,P-dv*3000+n*3000,P+dv*3000+n*3000])
def mark(fg=BL,ac=RD,bgc='#FFFFFF',depth=22,slit=7,frac=0.75,down=18,mono=False):
  m=finalmark(fg,ac).replace(f'<polygon points="{RED}" fill="{ac}"/>','')
  shift=nv*(min(perp)+frac*bwid)+dv*down;pts=moved(bp,*shift)
  proj=[(np.array(p)-edgeP)@dv for p in pts];a0,a1=min(proj)-4,max(proj)+4
  c=edgeP-nup*(depth+slit/2);s0=c+dv*a0;s1=c+dv*a1
  slot=f'<line x1="{s0[0]:.1f}" y1="{s0[1]:.1f}" x2="{s1[0]:.1f}" y2="{s1[1]:.1f}" stroke="{bgc}" stroke-width="{slit}"/>'
  clip=f'<defs><clipPath id="out"><polygon points="{half_keep(-depth)}"/></clipPath></defs>'
  col=fg if mono else ac
  red_=poly(pts,col)
  if mono:red_=halo(pts,5,bgc)+red_     # one-colour: white outline separates ballot from the urna
  i=m.index('<line')
  return m[:i]+clip+f'<g clip-path="url(#out)">{red_}</g>'+slot+m[i:]
def T2(col):return txt(xl(400)+26,410,col)
VB=(-10,0,1210,700);VS=(-10,0,820,700)
out={'H':svg(mark()+T2(DK),VB),'Hn':svg(mark('#FFFFFF',bgc=BL)+T2('#FFFFFF'),VB,BL),
     'S':svg(mark(),VS),'Sn':svg(mark('#FFFFFF',bgc=BL),VS,BL),'Smono':svg(mark(mono=True),VS)}
for k,s in out.items():open(f'F3{k}.svg','w').write(s)
