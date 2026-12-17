import numpy as np,math
C=np.array([562.,222.]);r=125.;D=np.array([428.,535.]);E=np.array([690.,535.])
v=D-C;dd=np.linalg.norm(v);a=math.acos(r/dd);b=math.atan2(v[1],v[0])
T=max([C+r*np.array([math.cos(b+s*a),math.sin(b+s*a)]) for s in (1,-1)],key=lambda p:p[0])
f=lambda p:f'{p[0]:.1f},{p[1]:.1f}'
W=36
p3a='M128,106 L366,106 L194,282 C192,285 200,286 222,286 C305,286 354,332 352,392'
p3b='M472,301 L519,301 L330,497 C306,519 275,538 234,538 C162,538 111,498 111,442'
p2=f'M437,222 A{r},{r} 0 1,1 {f(T)} L{f(D)} L{f(E)}'
red='440,272 456,322 398,378 383,326'
def body(fg,ac):
  st=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"'
  return f'<path d="{p3a}" {st}/><path d="{p3b}" {st}/><path d="{p2}" {st}/><polygon points="{red}" fill="{ac}" stroke="{ac}" stroke-width="3" stroke-linejoin="round"/>'
def svg(bg,fg,ac):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 40 700 550" width="1400" height="1100"><rect x="-1000" y="-1000" width="3000" height="3000" fill="{bg}"/>{body(fg,ac)}</svg>'
open('g3.svg','w').write(svg('#FFFFFF','#154C8F','#E20613'));open('g3n.svg','w').write(svg('#154C8F','#FFFFFF','#E20613'))
st=f'fill="none" stroke="red" stroke-opacity="0.4" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"'
open('g3ov.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 595" width="800" height="595"><image href="base3.png" width="800" height="595" opacity="0.5"/><path d="{p3a}" {st}/><path d="{p3b}" {st}/><path d="{p2}" {st}/><polygon points="{red}" fill="none" stroke="lime" stroke-width="2"/></svg>')
