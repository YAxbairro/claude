exec(open('final3.py').read().split("def T2")[0])
import re
Pc=[np.array(p,float) for p in [(222,286),(305,286),(357,332),(357,451)]]
def bez(t):return (1-t)**3*Pc[0]+3*(1-t)**2*t*Pc[1]+3*(1-t)*t**2*Pc[2]+t**3*Pc[3]
def dbez(t):d=3*(1-t)**2*(Pc[1]-Pc[0])+6*(1-t)*t*(Pc[2]-Pc[1])+3*t**2*(Pc[3]-Pc[2]);return d/np.linalg.norm(d)
def mark2(down,tcut,fg=BL,ac=RD,bgc='#FFFFFF',depth=22,slit=7,frac=0.75):
  m=mark(fg,ac,bgc,depth,slit,frac,down)
  # shorten the 3's middle curve with a cut perpendicular to its direction at t=tcut
  p=bez(tcut);t=dbez(tcut);q=np.array([-t[1],t[0]])
  poly_=' '.join(f'{x:.1f},{y:.1f}' for x,y in [p+q*3000,p-q*3000,p-q*3000-t*3000,p+q*3000-t*3000])
  mid=re.search(r'<path d="M128,106[^"]*"[^>]*clip-path="url\(#mc\)"/>',m).group(0)
  new=f'<g clip-path="url(#cut3)">{mid}</g>'
  m=m.replace(mid,new).replace('<defs>',f'<defs><clipPath id="cut3"><polygon points="{poly_}"/></clipPath>',1)
  return m
VS=(-10,0,820,700)
V={'D1':(90,0.80),'D2':(120,0.74),'D3':(150,0.68)}
for k,(dn,tc) in V.items():open(k+'.svg','w').write(svg(mark2(dn,tc),VS))
