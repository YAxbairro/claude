import cv2,numpy as np
P=cv2.imread('cne32/im/leg26_5X4A4990.jpg');q=lambda x,y:(620+x/2.5,520+y/2.5)
# homem recortado: alinhar com a foto
v=cv2.imread('cne32/w3/cut/verde.png',-1);h,w=v.shape[:2];best=None
for s in np.linspace(.94,1.06,25):
    t=cv2.resize(v,None,fx=s/4,fy=s/4,interpolation=cv2.INTER_AREA);m=(t[...,3]>200).astype(np.uint8)*255;I=cv2.resize(P,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA)
    if t.shape[0]>I.shape[0]:continue
    r=cv2.matchTemplate(I,t[...,:3],cv2.TM_SQDIFF,mask=m);a=r.min()/m.sum();loc=np.unravel_index(r.argmin(),r.shape)
    if best is None or a<best[0]:best=(a,s,loc[1]*4,loc[0]*4)
print('homem',best)
a,s,x0,y0=best;bb=(1e18,)
for s in np.linspace(best[1]-.004,best[1]+.004,5):
    t=cv2.resize(v,None,fx=s,fy=s);m=(t[...,3]>200).astype(np.uint8)*255;X=max(0,x0-10);Y=max(0,y0-10);R=P[Y:Y+t.shape[0]+20,X:X+t.shape[1]+20]
    if R.shape[0]<t.shape[0]:t=t[:R.shape[0]];m=m[:R.shape[0]]
    r=cv2.matchTemplate(R,t[...,:3],cv2.TM_SQDIFF,mask=m)
    if r.min()<bb[0]:l=np.unravel_index(r.argmin(),r.shape);bb=(r.min(),s,X+l[1],Y+l[0],t)
print('fino',bb[1:4]);H=np.zeros((1280,1920,4),np.uint8);t=bb[4];H[bb[3]:bb[3]+t.shape[0],bb[2]:bb[2]+t.shape[1]]=t
H[...,:3]=P;H[:, :720,3]=0                      # só o braço que passa por cima da urna
cv2.imwrite('fim/a/mao.png',H)
# foto sem o boletim
B=np.array([q(874,74),q(984,72),q(986,352),q(886,380)],np.float32);M=np.zeros((1280,1920),np.uint8);cv2.fillPoly(M,[np.round(B).astype(int)],255);M[H[...,3]>120]=0;M=cv2.dilate(M,np.ones((3,3)))
sh=np.roll(P,(3,-43),(0,1));k=cv2.GaussianBlur(M,(0,0),1.2)[...,None]/255.;F=(P*(1-k)+sh*k).astype(np.uint8);cv2.imwrite('fim/a/foto.jpg',F,[1,96])
# faces da urna, em frente
L,F_,R,Bk,Fb,Lb,Rb=q(290,378),q(1195,445),q(1597,327),q(640,267),q(1148,1703),q(407,1605),q(1468,1518)
S=700;sq=np.float32([[0,0],[S,0],[S,S],[0,S]])
def face(Q,src):return cv2.warpPerspective(src,cv2.getPerspectiveTransform(np.float32(Q),sq),(S,S),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
hm=((H[...,3]>20)*255).astype(np.uint8);hm=cv2.dilate(hm,np.ones((13,13)))
top=face([L,Bk,R,F_],F);tm=face([L,Bk,R,F_],np.dstack([cv2.max(hm,cv2.dilate(M,np.ones((9,9))))]*3))[...,0]>60
yy,xx=np.mgrid[0:S,0:S]/S;V=np.stack([np.ones_like(xx),xx,yy,xx*yy,xx**2,yy**2],-1).reshape(-1,6);ok=~cv2.dilate(tm.astype(np.uint8),np.ones((25,25))).astype(bool).ravel()&(yy.ravel()<.95)&(xx.ravel()<.97)&(xx.ravel()>.03)
co=np.linalg.lstsq(V[ok],top.reshape(-1,3)[ok].astype(float),rcond=None)[0];fit=(V@co).reshape(S,S,3);kk=cv2.GaussianBlur((cv2.dilate(tm.astype(np.uint8)*255,np.ones((21,21)))),(0,0),8)[...,None]/255.;top=np.clip(top*(1-kk)+fit*kk,0,255).astype(np.uint8);top[:,:20]=top[:,20:21];top[:14]=top[14:15]
fr=face([L,F_,Fb,Lb],F);sd=face([F_,R,Rb,Fb],F)
for i in range(18):fr[:,i]=fr[:,18]
for i in range(28):sd[:,S-1-i]=sd[:,S-29]
for n_,z in(('t',top),('f',fr),('s',sd)):cv2.imwrite(f'fim/a/{n_}.jpg',z,[1,95])
import json;json.dump(dict(L=L,B=Bk,R=R,F=F_,Lb=Lb,Fb=Fb,Rb=Rb,bl=[q(880,88),q(976,82),q(977,350),q(887,372)]),open('fim/a/g.json','w'))
# papel do ecrã final sem nada em cima
f=cv2.imread('an/f16/4568.jpg').astype(np.float32);p=cv2.imread('fim/plate.png').astype(np.float32);d=f-p;C=np.zeros((1080,1920),np.float32);C[50:932,80:1690]=1
C=cv2.dilate((C),np.ones((3,3)));w_=1-C;w_[950:]=0;num=cv2.GaussianBlur(d*w_[...,None],(0,0),90);den=cv2.GaussianBlur(w_,(0,0),90)[...,None]+1e-4;low=num/den
C=cv2.GaussianBlur(C,(0,0),12)[...,None];c=f*(1-C)+(p+low)*C;cv2.imwrite('fim/a/limpo.png',np.clip(c,0,255).astype(np.uint8));cv2.imwrite('fim/a/fim.png',f.astype(np.uint8))
cv2.imwrite('fim/a/v.jpg',np.vstack([np.hstack([cv2.resize(x,(480,480)) for x in(top,fr,sd,cv2.resize(F[480:1240,600:1300],(480,480)))]),cv2.resize(np.hstack([np.clip(c,0,255).astype(np.uint8),(H[...,:3]*(H[...,3:]/255.)+255*(1-H[...,3:]/255.)).astype(np.uint8)[:1080]]),(1920,540))]))
