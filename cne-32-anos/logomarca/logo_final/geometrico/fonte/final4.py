exec(open('g4.py').read())
XL=float(os.environ.get('XL','215'));XW=float(os.environ.get('XW','34'));XC=float(os.environ.get('XC','18'))
import subprocess
nr=np.array([d[1],-d[0]])
cw=(wallL_p-Ptan)@nr
c0=Ptan+nr*cw/2
t=(sSL-c0@nb)/(d@nb)
from shapely.geometry import LineString
def xpoly(C,L,w):
  ps=[]
  for a_ in (45,-45):
    r=math.radians(a_);e=np.array([d[0]*math.cos(r)-d[1]*math.sin(r),d[0]*math.sin(r)+d[1]*math.cos(r)])
    ps.append(LineString([tuple(C-e*L/2),tuple(C+e*L/2)]).buffer(w/2,cap_style=2))
  return unary_union(ps)
FIT={}
def fit(L,w,clear):
  if (L,w,clear) in FIT: return FIT[(L,w,clear)]
  best=None
  nr_=np.array([d[1],-d[0]])
  for tt in np.arange(t-30,t-400,-4):
    for off in sorted(np.arange(-40,41,4),key=abs):
      C=c0+d*tt+nr_*off
      if xpoly(C,L,w).distance(G)>=clear: best=C;break
    if best is not None:break
  FIT[(L,w,clear)]=best;return best
def X(col,L=XL,w=XW,clear=XC):
  C=fit(L,w,clear)
  out=''
  for a_ in (45,-45):
    r=math.radians(a_);e=np.array([d[0]*math.cos(r)-d[1]*math.sin(r),d[0]*math.sin(r)+d[1]*math.cos(r)])
    p,q=C-e*L/2,C+e*L/2
    out+=f'<line x1="{p[0]:.2f}" y1="{p[1]:.2f}" x2="{q[0]:.2f}" y2="{q[1]:.2f}" stroke="{col}" stroke-width="{w}"/>'
  return out,C
path=topath(G)
xmin,ymin,xmax,ymax=G.bounds;pad=20
vb=f'{xmin-pad:.0f} {ymin-pad:.0f} {xmax-xmin+2*pad:.0f} {ymax-ymin+2*pad:.0f}'
W_=1000;H_=int(W_*(ymax-ymin+2*pad)/(xmax-xmin+2*pad))
def out(n,bg,fg,xc,**k):
  xs,C=X(xc,**k)
  body=(f'<rect x="-100" y="-100" width="3000" height="3000" fill="{bg}"/>' if bg else '')+f'<path d="{path}" fill="{fg}" fill-rule="evenodd"/>'+xs
  open(n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{W_}" height="{H_}">{body}</svg>')
  if bg: subprocess.run(['node','/tmp/claude-0/s/405783198065/scratchpad/tr/ren.js',n+'.svg',n+'.png',str(W_)],check=True)
  return C
BL='#004E96';RD='#CD293A';Wh='#FFFFFF';K='#111111'
C=out('positivo',Wh,BL,RD);out('negativo',BL,Wh,Wh);out('uma_cor',Wh,K,K)
out('pequeno',Wh,BL,RD,L=XL,w=XW*1.35,clear=XC-4);out('pequeno_negativo',BL,Wh,Wh,L=XL,w=XW*1.35,clear=XC-4)
out('positivo_transparente',None,BL,RD);out('negativo_transparente',None,Wh,Wh)
print('X center',C,'channel',cw,'size',W_,H_)
