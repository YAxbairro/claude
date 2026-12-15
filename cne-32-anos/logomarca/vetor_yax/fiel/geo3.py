import numpy as np,math
C=np.array([562.,222.]);r=125.;D=np.array([428.,535.]);E=np.array([690.,535.])
v=D-C;dd=np.linalg.norm(v);a=math.acos(r/dd);b=math.atan2(v[1],v[0])
T=max([C+r*np.array([math.cos(b+s*a),math.sin(b+s*a)]) for s in (1,-1)],key=lambda p:p[0])
f=lambda p:f'{p[0]:.1f},{p[1]:.1f}'
W=34
p3a='M128,106 L366,106 L194,282 C192,285 200,286 222,286 C305,286 356,332 356,430'
p3h='M474,302 L521,302'
p3b='M521,302 L333,499 C306,519 275,538 234,538 C162,538 111,498 111,442'
p2=f'M437,222 A{r},{r} 0 1,1 {f(T)} L{f(D)} L{f(E)}'
red='441.5,267.0 456.6,321.5 397.2,383.1 382.1,328.6'
import numpy as _np
_d=_np.array([333-521,499-302.]);_d/=_np.linalg.norm(_d);_n=_np.array([-_d[1],_d[0]])
if _n[0]>0:_n=-_n
_Q=_np.array([521,302.])+_n*(W/2+9)
_cp=' '.join(f'{p[0]:.1f},{p[1]:.1f}' for p in [_Q+_d*3000,_Q-_d*3000,_Q-_d*3000+_n*3000,_Q+_d*3000+_n*3000])
def body(fg,ac):
  stb=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="butt"'
  st=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"'
  return f'<defs><clipPath id="mc"><polygon points="{_cp}"/></clipPath></defs><path d="{p3a}" {st} clip-path="url(#mc)"/><path d="{p3h}" {stb}/><path d="M519,302 L521,302" {st}/><path d="{p3b}" {st}/><path d="{p2}" {st}/><polygon points="{red}" fill="{ac}" />'
def svg(bg,fg,ac):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 40 700 550" width="1400" height="1100"><rect x="-1000" y="-1000" width="3000" height="3000" fill="{bg}"/>{body(fg,ac)}</svg>'
open('g3.svg','w').write(svg('#FFFFFF','#154C8F','#E20613'));open('g3n.svg','w').write(svg('#154C8F','#FFFFFF','#E20613'));open('g3o.svg','w').write(svg('#FFFFFF','#03468D','#ED2136'))
st=f'fill="none" stroke="red" stroke-opacity="0.4" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"'
open('g3ov.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 595" width="800" height="595"><image href="base3.png" width="800" height="595" opacity="0.5"/><path d="{p3a}" {st}/><path d="{p3b}" {st}/><path d="{p2}" {st}/><polygon points="{red}" fill="none" stroke="lime" stroke-width="2"/></svg>')
