# vetoriza as letras da imagem de referência e recupera os cantos vivos
from scipy.ndimage import gaussian_filter1d
import potrace,cv2,numpy as np,json
from multiprocessing import Pool
R=cv2.imread('ref.jpg').astype(np.float32)[...,2]
Z={'n32':(28,140,520,390,0),'data':(584,122,320,60,0),'anos':(584,200,550,86,0),'dos':(584,276,700,76,0),'par':(1056,522,322,64,1)}
def flat(cv):
    P=[];a=np.array([cv.start_point.x,cv.start_point.y])
    for g in cv.segments:
        e=np.array([g.end_point.x,g.end_point.y])
        if g.is_corner:m=np.array([g.c.x,g.c.y]);L=[a+(m-a)*t for t in np.linspace(0,1,12)[1:]]+[m+(e-m)*t for t in np.linspace(0,1,12)[1:]]
        else:b=np.array([g.c1.x,g.c1.y]);c=np.array([g.c2.x,g.c2.y]);L=[(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*e for t in np.linspace(0,1,24)[1:]]
        P+=L;a=e
    return np.array(P)
def resamp(P,st):
    Q=np.vstack([P,P[:1]]);s=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];n=max(24,int(s[-1]/st));u=np.linspace(0,s[-1],n,endpoint=False);return np.c_[np.interp(u,s,Q[:,0]),np.interp(u,s,Q[:,1])],s[-1]/n
def sharp(P,w,lim,sg):
    P,st=resamp(P,.1);n=len(P);d=np.roll(P,-3,0)-np.roll(P,3,0);th=np.arctan2(d[:,1],d[:,0]);h=max(2,int(w/2/st))
    if n<8*h:return P
    tu=(np.roll(th,-h)-np.roll(th,h)+np.pi)%(2*np.pi)-np.pi;A=abs(tu);used=np.zeros(n,bool);rep={}
    for i in np.argsort(-A):
        if A[i]<lim:break
        ix=[(i+k)%n for k in range(-h,h+1)]
        if used[ix].any():continue
        f=max(3,int((3.5 if w>3 else 1.8)/st));p0=P[(i-h)%n];p1=P[(i+h)%n];q0=P[(i-h-f)%n];q1=P[(i+h+f)%n];a=p0-q0;b=p1-q1;D=a[0]*b[1]-a[1]*b[0]
        if abs(D)<1e-6:continue
        t=((p1-p0)[0]*b[1]-(p1-p0)[1]*b[0])/D;X=p0+a*t
        if t<0 or np.hypot(*(X-P[i]))>w*.75:continue
        used[ix]=True;rep[(i-h)%n]=(X,2*h)
    o=[];skip=set();cor=[]
    for q,(X,m) in rep.items():skip|={(q+k)%n for k in range(1,m)}
    st0=(max(rep)+rep[max(rep)][1])%n if rep else 0   # começa logo a seguir a um canto
    for k in range(n):
        i=(st0+k)%n
        if i not in skip:o.append(P[i])
        if i in rep:cor.append(len(o));o.append(rep[i][0])
    o=np.array(o);G=lambda a,mode:gaussian_filter1d(a,sg/st,axis=0,mode=mode)
    if not cor:return G(o,'wrap')
    o=np.roll(o,-cor[-1],0);cor=[(c-cor[-1])%len(o) for c in cor];cor=sorted(cor)+[len(o)];o=np.vstack([o,o[:1]]);out=[]
    for a,b in zip(cor,cor[1:]):   # alisa entre cantos, com as pontas presas
        q=o[a:b+1]
        if len(q)<4:out.append(q[:-1]);continue
        L=np.linspace(0,1,len(q))[:,None];base=q[0]+(q[-1]-q[0])*L;r=q-base;m=len(r);e=np.vstack([-r[::-1][:-1],r,-r[::-1][1:]]);r=gaussian_filter1d(e,sg/st,axis=0,mode='nearest')[m-1:2*m-1];r[0]=0;r[-1]=0;out.append((base+r)[:-1])
    return np.vstack(out)
def job(k):
    x,y,w,h,inv=Z[k];K=5 if k=='n32' else 8
    u=cv2.resize(R[y:y+h,x:x+w],(w*K,h*K),interpolation=cv2.INTER_CUBIC);u=cv2.GaussianBlur(u,(0,0),2 if k!='n32' else 3)
    b=(u>128) if inv else (u<128);n,l,s,_=cv2.connectedComponentsWithStats(b.astype(np.uint8))
    ok=[i for i in range(1,n) if s[i,4]>K*K*(300 if k=='n32' else 3) and s[i,1]>0 and s[i,1]+s[i,3]<h*K];b=np.isin(l,ok)
    d=''
    for cv in potrace.Bitmap(~b if B0 else b).trace(turdsize=40,alphamax=1.2,opttolerance=1.5 if k=='n32' else .6):
        P=(sharp(flat(cv)/K,4.4 if k=='n32' else 1.9,.62,2.6 if k=='n32' else .75))
        P=cv2.approxPolyDP((P*1000).astype(np.int32)[:,None],12,True)[:,0]/1000 if False else P
        d+='M'+'L'.join(f'{x+p[0]:.2f} {y+p[1]:.2f}' for p in P)+'Z'
    return k,d
t=np.zeros((20,20),bool);t[5:15,5:15]=1;B0=len(potrace.Bitmap(t).trace(turdsize=0))!=1
if __name__=='__main__':
    with Pool(4) as p:out=dict(p.map(job,Z))
    json.dump(out,open('tr.json','w'));print(B0,{k:v.count('M') for k,v in out.items()})
