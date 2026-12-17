exec(open('final.py').read().split('\nVB=(')[0])
import numpy as np,re
from PIL import Image
RED='441.5,267.0 456.6,321.5 397.2,383.1 382.1,328.6'
redpoly=f'<polygon points="{RED}" fill="{RD}"/>'
W=56
Pc=[np.array(p,float) for p in [(222,286),(305,286),(357,332),(357,451)]]
def bez(t):return (1-t)**3*Pc[0]+3*(1-t)**2*t*Pc[1]+3*(1-t)*t**2*Pc[2]+t**3*Pc[3]
def dbez(t):d=3*(1-t)**2*(Pc[1]-Pc[0])+6*(1-t)*t*(Pc[2]-Pc[1])+3*t**2*(Pc[3]-Pc[2]);return d/np.linalg.norm(d)
ts=np.linspace(0,1,4001);pts=np.array([bez(t) for t in ts])
seg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
A=np.array([521,302.]);dv=np.array([333-521,499-302.]);dv/=np.linalg.norm(dv)
nup=np.array([-dv[1],dv[0]]);nup=nup if nup[0]<0 else -nup          # up-left
edgeP=A+nup*W/2
sd=(pts-edgeP)@nup                                              # >0 outside the diagonal
ie=np.argmax(sd<=0);s_edge=seg[ie]                               # arc length where centreline meets the edge
def at(s):i=np.searchsorted(seg,s);i=min(i,len(ts)-1);return pts[i],dbez(ts[i])
def build(Lout=1.05*W,gap=11,depth=16,slit=6,fg=BL,ac=RD):
  s_red0=s_edge-Lout;s_blue=s_red0-gap
  pb,tb=at(s_blue);pr,tr=at(s_red0)
  def half(p,t,keep_before):  # half-plane perpendicular to tangent t at p
    n=-t if keep_before else t;q=np.array([-t[1],t[0]])
    return ' '.join(f'{x:.2f},{y:.2f}' for x,y in [p+q*3000,p-q*3000,p-q*3000+n*3000,p+q*3000+n*3000])
  slotc=edgeP-nup*(depth+slit/2)
  def halfline(P,keep_up):
    n=nup if keep_up else -nup
    return ' '.join(f'{x:.2f},{y:.2f}' for x,y in [P+dv*3000,P-dv*3000,P-dv*3000+n*3000,P+dv*3000+n*3000])
  m=finalmark(fg,ac).replace(redpoly,'')
  # remove the original middle curve path (the one clipped by #mc)
  mid=re.search(r'<path d="M128,106[^"]*"[^>]*clip-path="url\(#mc\)"/>',m).group(0)
  st=f'fill="none" stroke-width="{W}" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="10"'
  top='M128,106 L366,106 L194,286 L222,286'
  curve='M222,286 C305,286 357,332 357,451 L357,560'
  defs=(f'<defs><clipPath id="bB"><polygon points="{half(pb,tb,True)}"/></clipPath>'
        f'<clipPath id="rA"><polygon points="{half(pr,tr,False)}"/></clipPath>'
        f'<clipPath id="rS"><polygon points="{halfline(slotc+nup*slit/2,True)}"/></clipPath></defs>')
  blue=f'<g clip-path="url(#bB)"><path d="{top} C305,286 357,332 357,451 L357,560" stroke="{fg}" {st}/></g>'
  ex=np.r_[pts,[np.array([357,451+k]) for k in range(1,120)]]
  sdl=(ex-slotc)@nup;j=np.argmax(sdl<=0);pc=ex[j];t=ex[j]-ex[j-1];t/=np.linalg.norm(t);q=np.array([-t[1],t[0]])
  def inter(p0,d0,p1,d1):
    M=np.array([d0,-d1]).T;u=np.linalg.solve(M,p1-p0);return p0+d0*u[0]
  e1=inter(pc+q*W/2,t,slotc,dv);e2=inter(pc-q*W/2,t,slotc,dv)
  dd_=(e2-e1)/np.linalg.norm(e2-e1);s0=e1-dd_*7;s1=e2+dd_*7
  red=f'<g clip-path="url(#rA)"><g clip-path="url(#rS)"><path d="{curve}" stroke="{ac}" {st}/></g></g>'
  slot=f'<line x1="{s0[0]:.1f}" y1="{s0[1]:.1f}" x2="{s1[0]:.1f}" y2="{s1[1]:.1f}" stroke="{ "#FFFFFF" if fg==BL else BL}" stroke-width="{slit}"/>'
  i=m.index('<line')
  return m.replace(mid,'')[:i-len(mid)]+defs+blue+red+slot+m.replace(mid,'')[i-len(mid):]
VS=(-10,0,820,700)
for k,kw in {'U1':{},'U2':dict(Lout=0.8*W),'U3':dict(Lout=1.3*W),'U4':dict(depth=24,slit=7)}.items():
  open(k+'.svg','w').write(svg(build(**kw),VS))
