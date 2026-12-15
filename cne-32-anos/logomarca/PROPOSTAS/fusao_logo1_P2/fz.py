import subprocess,numpy as np
W=63;G=7
T1=np.array([363.88,397.83]);T2=np.array([443.75,157.38]);T3=np.array([649.15,280.01]);D=np.array([464,476.5])
f=lambda p:f'{p[0]:.2f},{p[1]:.2f}'
u=(D-T3)/np.linalg.norm(D-T3)
blue3=f'M130,357 L130,360 A120,120 0 0,0 {f(T1)} L{f(T2)} A122.5,122.5 0 1,1 {f(T3)}'
diagS=f'M{f(T1)} L{f(T2)}'
pathB=f'M{f(T3-u*6)} L464,476.5 L710,476.5'
top='108,45 390,45 390,100 222,268 178,224 294,107 108,107'
def half(P,n,d):  # region n.(X-P) > d as big polygon
  t=np.array([-n[1],n[0]]);O=P+n*d
  return ' '.join(f(q) for q in [O-t*3000,O+t*3000,O+t*3000+n*3000,O-t*3000+n*3000])
startcut='-1000,-954 2000,2046 2000,-1000 -1000,-1000'
n2=np.array([-u[1],u[0]]);  # check sign: want left-up side of 2-diagonal
if n2@(np.array([400,300])-T3)<0:n2=-n2
v=(T2-T1)/np.linalg.norm(T2-T1);nS=np.array([-v[1],v[0]])
if nS@(np.array([600,300])-T1)<0:nS=-nS   # points right
def svg(red,rw,endcut,fg='#154C8F',ac='#E20613',bg='#FFFFFF'):
  return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 0 700 543" width="1400" height="1086">
<defs><clipPath id="cb"><polygon points="425,-100 2000,-100 2000,2000 425,2000 425,430 -100,430 -100,-100"/></clipPath>
<clipPath id="c1"><polygon points="{startcut}"/></clipPath><clipPath id="c2"><polygon points="{endcut}"/></clipPath>
<mask id="rm" maskUnits="userSpaceOnUse" x="-500" y="-500" width="2000" height="2000"><g clip-path="url(#c2)"><path d="{red}" fill="none" stroke="#fff" stroke-width="{rw+2*G+4}" clip-path="url(#c1)"/></g></mask></defs>
<rect x="-1000" y="-1000" width="3000" height="3000" fill="{bg}"/>
<g clip-path="url(#c2)"><path d="{red}" fill="none" stroke="{ac}" stroke-width="{rw}" clip-path="url(#c1)"/></g>
<polygon points="{top}" fill="{fg}"/>
<path d="{diagS}" fill="none" stroke="{bg}" stroke-width="{W+2*G}" mask="url(#rm)"/>
<path d="{blue3}" fill="none" stroke="{fg}" stroke-width="{W}"/>
<path d="{pathB}" fill="none" stroke="{fg}" stroke-width="{W}" stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#cb)"/>
</svg>'''
cutA=half(T3,n2,W/2+G)
cutB=half(T1,-nS,-(W/2+G+60))
V={
 'A_aberta':('M205,262 C330,252 440,330 600,480',W,cutA),
 'B_fechada':('M205,262 C300,256 400,300 520,420',W,cutB),
 'C_fina':('M205,262 C330,252 440,330 600,480',38,cutA),
}
for k,(d,rw,c) in V.items():
  open(f'fz_{k}.svg','w').write(svg(d,rw,c))
  subprocess.run(['node','ren.js',f'fz_{k}.svg',f'fz_{k}.png','700'])
