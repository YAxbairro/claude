import numpy as np,math,pickle
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
S=186.0
def unit(a):a=np.array(a,float);return a/np.linalg.norm(a)
def keep(p0,dirv,ref,big=8000):
  p0=np.array(p0,float);d=unit(dirv);n=np.array([-d[1],d[0]])
  if (np.array(ref,float)-p0)@n<0:n=-n
  return Polygon([p0-d*big,p0+d*big,p0+d*big+n*big,p0-d*big+n*big])
def disk(c,r):return Point(c).buffer(r,resolution=512)
def wedge(c,a0,a1,R=4000):
  return Polygon([tuple(c)]+[tuple(c+R*np.array([math.cos(math.radians(a)),math.sin(math.radians(a))])) for a in np.linspace(a0,a1,400)])
# ---------- 3 ----------
th3=unit([-0.6615,0.75]);pR=np.array([889.4,279.2])
nl=np.array([-th3[1],th3[0]]);nl=nl if (np.array([431.7,537.2])-pR)@nl>0 else -nl
pL=pR+nl*S
diag3=keep(pR,th3,(300,500)).intersection(keep(pL,th3,(900,300))).intersection(box(0,69,3000,804))
bar=box(160,69,3000,69+S).intersection(keep(pR,th3,(500,150)))
c3=np.array([514.0,1090.5]);Ro3=492.0;Ri3=Ro3-S
ann3=disk(c3,Ro3).difference(disk(c3,Ri3))
cap=ann3.intersection(box(-100,-100,3000,804)).intersection(keep(pL,th3,(900,700)))
bowl=ann3.intersection(unary_union([box(c3[0],-100,3000,3000),box(-100,1088,3000,3000)]))
d=unit([0.513,0.858]);T0=np.array([888.0,749.4])
diag3=diag3.difference(disk(c3,Ri3))
phiT=math.degrees(math.atan2(-d[0],d[1]))          # clockwise tangent == d
Ptan=c3+Ro3*np.array([math.cos(math.radians(phiT)),math.sin(math.radians(phiT))])
import os
BANDT=float(os.environ.get('BANDT','80'));SLW=float(os.environ.get('SLW','10'));LS=float(os.environ.get('LS','500'))
nb_=np.array([0.7193,0.6947]);sSL_=(c3@nb_+Ro3)-BANDT-SLW
tend=(sSL_-Ptan@nb_)/(d@nb_)+40
Pend=Ptan+d*tend
hull=unary_union([disk(c3,Ro3),Point(Pend).buffer(0.5)]).convex_hull
wall3=hull.difference(disk(c3,Ri3)).intersection(keep(c3,(0,1),(3000,0)))   # right half only
three=unary_union([bar,diag3,cap,bowl,wall3])
# ---------- 2 ----------
c2=np.array([1495.0,505.5])+np.array([float(os.environ.get('SX','35.8')),float(os.environ.get('SY','-21.6'))]);Ro2=474.0;Ri2=Ro2-S;Rm=(Ro2+Ri2)/2
ann2=disk(c2,Ro2).difference(disk(c2,Ri2))
ub=unit([-0.6947,0.7193]);nb=np.array([0.7193,0.6947])
phiW=math.degrees(math.atan2(d[0],-d[1]));phiD=math.degrees(math.atan2(-ub[0],ub[1]))
arc2=ann2.difference(wedge(c2,phiD,phiW))
ang=lambda a:np.array([math.cos(math.radians(a)),math.sin(math.radians(a))])
pm=c2+Rm*ang(phiW);nd_=np.array([-d[1],d[0]])
wall2=Polygon([pm+nd_*S/2,pm+nd_*S/2+d*900,pm-nd_*S/2+d*900,pm-nd_*S/2])
pD=c2+Rm*ang(phiD);nu=np.array([-ub[1],ub[0]])
diag2=Polygon([pD+nu*S/2,pD+nu*S/2+ub*1600,pD-nu*S/2+ub*1600,pD-nu*S/2]).intersection(box(0,0,3000,1556))
diag2L=pD+nu*S/2 if (pD+nu*S/2)@nb<(pD-nu*S/2)@nb else pD-nu*S/2
base=Polygon([(600,1556),(1712,1556),(1760,1370),(600,1370)]).intersection(keep(diag2L,ub,(1500,1450)))
two_core=unary_union([arc2,diag2,base])
# ---------- band / slot ----------
s=lambda p:np.array(p,float)@nb; a=lambda p:np.array(p,float)@ub
sR=s(c3)+Ro3; Tb=BANDT; sBL=sR-Tb; sW=SLW; sSL=sBL-sW
def sband(s0,s1,a0=-5000,a1=5000):return Polygon([nb*s0+ub*a0,nb*s0+ub*a1,nb*s1+ub*a1,nb*s1+ub*a0])
aTop=a((1335,800));aBot=a((968,1176))
tp=c3+Ro3*nb
import os
BT=float(os.environ.get('BT','770'));KS=float(os.environ.get('KS','70'))
band=sband(sBL,sR,-5000,a(tp)).intersection(box(0,BT,3000,3000))
wallL_p=pm+ (nd_*S/2 if (pm+nd_*S/2)@np.array([1,0])<(pm-nd_*S/2)@np.array([1,0]) else -nd_*S/2)   # left edge point of wall2
top_block=box(0,BT,3000,3000).intersection(sband(-5000,sR)).intersection(keep(wallL_p,d,(1500,800)))
wall2c=wall2.intersection(sband(-5000,sSL))
hit=lambda p0:np.array(p0)+d*((sSL-np.array(p0)@nb)/(d@nb))
P3s=hit(Ptan);P2s=hit(wallL_p)
amid=(a(P2s)+a(P3s))/2
slot=sband(sSL,sBL,amid-LS/2,amid+LS/2)
G=unary_union([three,band,top_block,wall2c,two_core]).difference(slot)
pickle.dump(dict(G=G,d=d,ub=ub,nb=nb,sSL=sSL,c3=c3,Ro3=Ro3,T0=T0,pm=pm,wallL_p=wallL_p,aTop=aTop),open('geo.pkl','wb'))
def topath(g):
  out=''
  for p in getattr(g,'geoms',[g]):
    for ring in [p.exterior]+list(p.interiors):
      c=list(ring.coords);out+='M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in c[:-1])+'Z '
  return out
open('raw.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1617" width="1000" height="808"><rect width="2000" height="1617" fill="#fff"/><path d="{topath(G)}" fill="#004E96" fill-rule="evenodd"/></svg>')
print(phiW,phiD,sR,sBL,sSL)
