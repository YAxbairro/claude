import numpy as np,math,sys
from PIL import Image
k=3432/800
C1=np.array([250.,360.]);r1=120.
C2=np.array([560.,196.]);r2=122.5
D=np.array([464.,476.5]);E=np.array([710.,476.5])
def internal_tangent(Ca,ra,Cb,rb):
  # line with circle a on left side, circle b on right side, direction from a to b; find points
  best=None
  for th in np.linspace(0,2*math.pi,20000,endpoint=False):
    n=np.array([math.cos(th),math.sin(th)])
    # line: n.x = c ; distance from Ca = ra with sign +, from Cb = rb with sign -
    c=n@Ca-ra
    if abs((n@Cb-c)+rb)<0.05:
      Ta=Ca-n*ra;Tb=Cb+n*rb
      d=Tb-Ta
      if d[1]<0: best=(Ta,Tb)
  return best
T1,T2=internal_tangent(C1,r1,C2,r2)
# tangent from D to circle2 on the right side
v=D-C2;dd=np.linalg.norm(v);a=math.acos(r2/dd);base=math.atan2(v[1],v[0])
cands=[C2+r2*np.array([math.cos(base+s*a),math.sin(base+s*a)]) for s in (1,-1)]
T3=max(cands,key=lambda p:p[0])
ang=lambda C,p:math.degrees(math.atan2(p[1]-C[1],p[0]-C[0]))
print('T1',T1,'T2',T2,'T3',T3)
W=63
def f(p):return f'{p[0]:.2f},{p[1]:.2f}'
path=f'M130,357 L130,360 A{r1},{r1} 0 0,0 {f(T1)} L{f(T2)} A{r2},{r2} 0 1,1 {f(T3)}'
u=(D-T3)/np.linalg.norm(D-T3);T3b=T3-u*1.5
pathB=f'M{f(T3b)} L{f(D)} L{f(E)}'
top='108,45 390,45 390,100 222,268 178,224 294,107 108,107'
red='340.6,185.4 508.8,328.0 467.8,376.3 299.6,233.7'
def svg(bg,fg,ac):
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 0 700 543" width="1400" height="1086"><rect x="-1000" y="-1000" width="3000" height="3000" fill="{bg}"/><polygon points="{top}" fill="{fg}"/><defs><clipPath id="cb"><polygon points="425,-100 2000,-100 2000,2000 425,2000 425,430 -100,430 -100,-100"/></clipPath></defs><path d="{path}" fill="none" stroke="{fg}" stroke-width="{W}"/><path d="{pathB}" fill="none" stroke="{fg}" stroke-width="{W}" stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#cb)"/><polygon points="{red}" fill="{ac}"/></svg>'
open('g1.svg','w').write(svg('#FFFFFF','#154C8F','#E20613'))
open('g1o.svg','w').write(svg('url(#bgo)','url(#ogo)','url(#ogo)').replace('<rect','<defs><linearGradient id="ogo" gradientUnits="userSpaceOnUse" x1="100" y1="520" x2="720" y2="40"><stop offset="0" stop-color="#FF8000"/><stop offset="0.45" stop-color="#FFA41A"/><stop offset="1" stop-color="#FFE44F"/></linearGradient><linearGradient id="bgo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#003277"/><stop offset="1" stop-color="#002563"/></linearGradient></defs><rect',1))
open('g1n.svg','w').write(svg('#154C8F','#FFFFFF','#E20613'))
open('g1ov.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 543" width="800" height="543"><image href="grid0.png" x="0" y="0" width="800" height="543" opacity="0.45"/><polygon points="{top}" fill="none" stroke="red" stroke-width="2"/><path d="{path}" fill="none" stroke="red" stroke-width="{W}" stroke-opacity="0.35"/><path d="{pathB}" fill="none" stroke="red" stroke-width="{W}" stroke-opacity="0.35" clip-path="url(#cb)"/><defs><clipPath id="cb"><polygon points="425,-100 2000,-100 2000,2000 425,2000 425,430 -100,430 -100,-100"/></clipPath></defs><polygon points="{red}" fill="none" stroke="lime" stroke-width="2"/></svg>')
