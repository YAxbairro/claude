import numpy as np,subprocess,re,json,math
from PIL import Image,ImageDraw
from scipy import ndimage as nd
BL='#05539A';RED='#CA1C24';K=4
SL=-0.95
bandL=lambda y:383+SL*(y-520);bandR=lambda y:475+SL*(y-520)
TOP=388
G=json.load(open('geo.json'));JX=np.array([G['xu'],G['yu']]);RC=np.array([bandR(TOP),TOP])
clean=np.load('clean.npy');H,W=clean.shape
f=lambda p:f'{p[0]:.2f},{p[1]:.2f}'
def trace(mask,name):
  dd=nd.distance_transform_edt(mask)-nd.distance_transform_edt(~mask);b=nd.gaussian_filter(dd,3.0)>0
  Image.fromarray(((~b)*255).astype('uint8')).convert('1').save(name+'.pbm')
  subprocess.run(['potrace',name+'.pbm','-s','-o',name+'_t.svg','-a','1.0','-O','0.4','-t','30'],check=True)
  return re.search(r'(<g transform=.*?</g>)',open(name+'_t.svg').read(),re.S).group(1).replace('#000000',BL)
def polymask(pts):
  im=Image.new('L',(W,H),0);ImageDraw.Draw(im).polygon([(x*K,y*K) for x,y in pts],fill=255);return np.asarray(im)>0
def svgwrap(g,extra,vb="40 140 740 600"):
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="1480" height="1200"><rect x="0" y="0" width="2000" height="2000" fill="#FFFFFF"/><g transform="scale(0.25)">{g}</g>{extra}</svg>'
def X(ctr,span,st):
  h=span/2;return f'<path d="M{f(ctr+[-h,-h])} L{f(ctr+[h,h])} M{f(ctr+[-h,h])} L{f(ctr+[h,-h])}" stroke="{RED}" stroke-width="{st:.2f}" fill="none"/>'
base_g=None
def upright(bw,bh,ot=6):
  global base_g
  if base_g is None: base_g=trace(clean,'b0')
  ys=TOP;xc=(bandL(ys)+bandR(ys))/2;x0,x1=xc-bw/2,xc+bw/2;yt=ys-bh
  e=f'<polygon points="{f((x0,ys+1))} {f((x0,yt))} {f((x1,yt))} {f((x1,ys+1))}" fill="#FFFFFF"/>'
  e+=f'<polyline points="{f((x0+ot/2,ys+1))} {f((x0+ot/2,yt+ot/2))} {f((x1-ot/2,yt+ot/2))} {f((x1-ot/2,ys+1))}" fill="none" stroke="{BL}" stroke-width="{ot}" stroke-linejoin="miter"/>'
  e+=X(np.array([xc,(yt+ys)/2]),0.57*bw,0.125*bw)
  return svgwrap(base_g,e),dict(tipo='direito',boletim=f'{bw}x{bh}',topo_urna=round(bandR(ys)-bandL(ys),1),margem_cada_lado=round((bandR(ys)-bandL(ys)-bw)/2,1))
def tilted(bw,bh,gap=7,ot=6,name='u'):
  s=(RC-JX)/np.linalg.norm(RC-JX);n=np.array([s[1],-s[0]]);n=-n if n[1]>0 else n
  Lt=np.linalg.norm(RC-JX);M=(JX+RC)/2
  # erase band above the line JX-RC (only y>=TOP-1, inside band)
  above=[JX-s*5,RC+s*400,RC+s*400+n*400,JX-s*5+n*400]
  bandpoly=[(bandL(TOP-1),TOP-1),(bandR(TOP-1),TOP-1),(bandR(760),760),(bandL(760),760)]
  m=clean&~(polymask(above)&polymask(bandpoly))
  g=trace(m,name)
  a=M-s*bw/2;b=M+s*bw/2;c=b+n*bh;d=a+n*bh;P=' '.join(f(p) for p in (a,b,c,d))
  up=' '.join(f(p) for p in [a-s*400-n*1,b+s*400-n*1,b+s*400+n*600,a-s*400+n*600])
  e=f'<defs><clipPath id="up"><polygon points="{up}"/></clipPath></defs>'
  e+=f'<polygon points="{P}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="{ot+2*gap}" stroke-linejoin="miter" clip-path="url(#up)"/>'
  e+=f'<polygon points="{P}" fill="#FFFFFF" stroke="{BL}" stroke-width="{ot}" stroke-linejoin="miter" clip-path="url(#up)"/>'
  e+=X((a+b+c+d)/4,0.6*bw,0.13*bw)
  ang=math.degrees(math.atan2(-(s[1]),s[0]))
  return svgwrap(g,e),dict(tipo='inclinado',angulo=round(ang,1),boletim=f'{bw}x{bh}',topo_urna=round(Lt,1),margem_cada_lado=round((Lt-bw)/2,1))
V={'1_direito':lambda:upright(74,86),'2_direito_maior':lambda:upright(80,98),
   '3_inclinado':lambda:tilted(100,96,name='u3'),'4_inclinado_menor':lambda:tilted(90,86,name='u4')}
J={}
for k,fn in V.items():
  s,i=fn();open(f'F{k}.svg','w').write(s);J[k]=i
  subprocess.run(['node','/tmp/claude-0/s/405783198065/scratchpad/tr/ren.js',f'F{k}.svg',f'F{k}.png','740'])
json.dump(J,open('final_info.json','w'),indent=1);print(json.dumps(J,indent=1))
