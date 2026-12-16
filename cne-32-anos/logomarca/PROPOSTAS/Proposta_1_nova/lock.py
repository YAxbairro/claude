import re,math,subprocess
exec(open('lock.py').read().split("src=open(")[0])   # fonts + tpath/twidth
def star(cx,cy,R):
  r=R*0.40;pts=[]
  for i in range(10):
    a=math.radians(-90+i*36);rad=R if i%2==0 else r;pts.append(f'{cx+rad*math.cos(a):.1f},{cy+rad*math.sin(a):.1f}')
  return 'M'+' L'.join(pts)+'Z'
def lockup(markfn,X0,Y0,MW,MH,slash,lema_lines,C,fname):
  H=MH;BL,GO,TX=C['blue'],C['gold'],C['text']
  parts=[markfn(C)]
  cxs=X0+MW*0.47;W_arc=MW*0.80;SP=34;Rr=W_arc/2/math.sin(math.radians(SP));top=Y0-0.20*H;cyc=top+Rr;sd=''
  for i in range(10):
    a=math.radians(-90-SP+i*2*SP/9);sd+=star(cxs+Rr*math.cos(a),cyc+Rr*math.sin(a),0.034*H)
  parts.append(f'<path d="{sd}" fill="{GO}"/>')
  bx,tx_=slash;by=Y0+MH*0.985;ty=Y0+0.06*H
  parts.append(f'<line x1="{bx:.1f}" y1="{by:.1f}" x2="{tx_:.1f}" y2="{ty:.1f}" stroke="{BL}" stroke-width="{0.014*H:.1f}"/>')
  x=tx_+0.03*H;capA=0.235*H;sizeA=capA/0.70
  _,wA=tpath('ANOS',800,sizeA,0,0,track=sizeA*0.02)
  longest=max(lema_lines,key=lambda s:twidth(s,500,100));sz=100*wA*1.05/twidth(longest,500,100)
  blockh=capA+0.07*H+sz*0.8+sz*1.22*(len(lema_lines)-1)+sz*0.25
  yA=Y0+MH*0.47-blockh/2+capA
  d,_=tpath('ANOS',800,sizeA,x,yA,track=sizeA*0.02);parts.append(f'<path d="{d}" fill="{BL}"/>')
  y=yA+0.07*H+sz*0.8
  for ln in lema_lines:
    d,_=tpath(ln,500,sz,x+sz*0.04,y);parts.append(f'<path d="{d}" fill="{TX}"/>');y+=sz*1.22
  right=x+max(wA,twidth(longest,500,sz))+0.04*H;bottom=Y0+MH+0.04*H;topb=top-0.06*H;left=X0-0.04*H
  vbx=f'{left:.0f} {topb:.0f} {right-left:.0f} {bottom-topb:.0f}';W=2400;Hh=int(W*(bottom-topb)/(right-left))
  for nm,bg in ((fname+'_transparente',None),(fname,C.get('bg'))):
    body=(f'<rect x="{left-500:.0f}" y="{topb-500:.0f}" width="{right-left+1000:.0f}" height="{bottom-topb+1000:.0f}" fill="{bg}"/>' if bg else '')+''.join(parts)
    open(nm+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbx}" width="{W}" height="{Hh}">{body}</svg>')
  subprocess.run(['node','/tmp/claude-0/s/405783198065/scratchpad/tr/ren.js',fname+'.svg',fname+'.png',str(W)],check=True)
  return vbx
POS=dict(blue='#154C8F',red='#E20613',gold='#D4A62A',text='#154C8F',x='#E20613',bg='#FFFFFF')
NEG=dict(blue='#FFFFFF',red='#FFFFFF',gold='#E8C04A',text='#FFFFFF',x='#FFFFFF',bg='#154C8F')
L1=['Compromisso com a integridade','eleitoral e a democracia'];L2=['de compromisso com a integridade','eleitoral e a democracia']
# ---- P1 mark (geometric)
g=open('/tmp/claude-0/s/405783198065/scratchpad/geo/positivo_transparente.svg').read()
vb=[float(v) for v in re.search(r'viewBox="([^"]+)"',g).group(1).split()]
md=re.search(r'<path d="([^"]+)"',g).group(1);ml=re.findall(r'<line [^>]+/>',g)
def m1(C):return f'<path d="{md}" fill="{C["blue"]}" fill-rule="evenodd"/>'+''.join(re.sub(r'stroke="[^"]+"',f'stroke="{C["x"]}"',l) for l in ml)
P1=(m1,vb[0]+20,vb[1]+20,vb[2]-40,vb[3]-40,(1846.0,2125.0))
# ---- P4 mark (traced 43, X as in Gemini)
s43=open('/tmp/claude-0/s/405783198065/scratchpad/neg43/g43.svg').read()
gt=re.search(r'<g (transform="[^"]*")',s43).group(1);p43=''.join(re.findall(r'<path d="[^"]*"/>',s43,re.S))
def X43(col):
  C_=(1056.3,832.1);o=''
  for a in (15,-68):
    t=math.radians(a);e=(math.cos(t),math.sin(t));p=(C_[0]-e[0]*114,C_[1]-e[1]*114);q=(C_[0]+e[0]*114,C_[1]+e[1]*114)
    o+=f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="{col}" stroke-width="38"/>'
  return o
def m4(C):return f'<g {gt} fill="{C["blue"]}">{p43}</g>'+X43(C['x'])
P4=(m4,23,33,1946,1548,(1800.0,2090.0))
out={}
for name,P in (('P1',P1),('P4',P4)):
  for lk,L in (('lema1',L1),('lema2',L2)):
    out[(name,lk)]=lockup(*P,L,POS,f'CNE32_{name}_{lk}')
    lockup(*P,L,NEG,f'CNE32_{name}_{lk}_negativo')
  # symbol
  f,X0,Y0,MW,MH,_=P;vbs=f'{X0-20:.0f} {Y0-20:.0f} {MW+40:.0f} {MH+40:.0f}'
  open(f'CNE32_{name}_simbolo_transparente.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbs}" width="1200" height="{int(1200*(MH+40)/(MW+40))}">{f(POS)}</svg>')
  out[(name,'sym')]=vbs
import json;json.dump({f'{a}_{b}':v for (a,b),v in out.items()},open('vbs.json','w'),indent=1);print(out)
