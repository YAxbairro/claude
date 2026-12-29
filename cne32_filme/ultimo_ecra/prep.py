import cv2,numpy as np
P=cv2.resize(cv2.imread('fim/orig.jpg'),(3840,2560),interpolation=cv2.INTER_LANCZOS4);q=lambda x,y:(2*(620+x/2.5),2*(520+y/2.5))
# homem recortado: alinhar com a foto
v=cv2.imread('cne32/w3/cut/verde.png',-1);h,w=v.shape[:2];best=None
H=np.zeros((2560,3840,4),np.uint8);v=cv2.resize(v,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)[:2360];H[200:200+v.shape[0],600:600+v.shape[1]]=v
H[...,:3]=P;H[:, :1440,3]=0                      # só o braço que passa por cima da urna
cv2.imwrite('fim/a2/mao.png',H)
# foto sem o boletim
B=np.array([q(874,74),q(984,72),q(986,352),q(886,380)],np.float32);M=np.zeros((2560,3840),np.uint8);cv2.fillPoly(M,[np.round(B).astype(int)],255);M[H[...,3]>120]=0;M=cv2.dilate(M,np.ones((5,5)))
sh=np.roll(P,(6,-86),(0,1));k=cv2.GaussianBlur(M,(0,0),2.4)[...,None]/255.;F=(P*(1-k)+sh*k).astype(np.uint8);cv2.imwrite('fim/a2/foto.jpg',F,[1,100])
# faces da urna, em frente
L,F_,R,Bk,Fb,Lb,Rb=q(290,378),q(1195,445),q(1597,327),q(640,267),q(1148,1703),q(407,1605),q(1468,1518)
S=1400;sq=np.float32([[0,0],[S,0],[S,S],[0,S]])
def face(Q,src):return cv2.warpPerspective(src,cv2.getPerspectiveTransform(np.float32(Q),sq),(S,S),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
hm=((H[...,3]>20)*255).astype(np.uint8);hm=cv2.dilate(hm,np.ones((25,25)))
top=face([L,Bk,R,F_],F);tm=face([L,Bk,R,F_],np.dstack([cv2.max(hm,cv2.dilate(M,np.ones((17,17))))]*3))[...,0]>60
yy,xx=np.mgrid[0:S,0:S]/S;V=np.stack([np.ones_like(xx),xx,yy,xx*yy,xx**2,yy**2],-1).reshape(-1,6);ok=~cv2.dilate(tm.astype(np.uint8),np.ones((49,49))).astype(bool).ravel()&(yy.ravel()<.95)&(xx.ravel()<.97)&(xx.ravel()>.03)
co=np.linalg.lstsq(V[ok],top.reshape(-1,3)[ok].astype(float),rcond=None)[0];fit=(V@co).reshape(S,S,3);kk=cv2.GaussianBlur((cv2.dilate(tm.astype(np.uint8)*255,np.ones((41,41)))),(0,0),16)[...,None]/255.;top=np.clip(top*(1-kk)+fit*kk,0,255).astype(np.uint8);top[:,:40]=top[:,40:41];top[:28]=top[28:29]
fr=face([L,F_,Fb,Lb],F);sd=face([F_,R,Rb,Fb],F)
for i in range(36):fr[:,i]=fr[:,36]
for i in range(56):sd[:,S-1-i]=sd[:,S-57]
for n_,z in(('t',top),('f',fr),('s',sd)):cv2.imwrite(f'fim/a2/{n_}.jpg',z,[1,100])
import json;json.dump({k:([p[0]/2,p[1]/2] if k!='bl' else [[a/2,b/2] for a,b in p]) for k,p in dict(L=L,B=Bk,R=R,F=F_,Lb=Lb,Fb=Fb,Rb=Rb,bl=[q(880,88),q(976,82),q(977,350),q(887,372)]).items()},open('fim/a2/g.json','w'))
# papel do ecrã final sem nada em cima
f=cv2.imread('fim/f4568.png').astype(np.float32);p=cv2.imread('fim/plate.png').astype(np.float32);d=f-p;C=np.zeros((1080,1920),np.float32);C[50:932,80:1690]=1
C=cv2.dilate((C),np.ones((3,3)));w_=1-C;w_[950:]=0;num=cv2.GaussianBlur(d*w_[...,None],(0,0),90);den=cv2.GaussianBlur(w_,(0,0),90)[...,None]+1e-4;low=num/den
C=cv2.GaussianBlur(C,(0,0),12)[...,None];c=f*(1-C)+(p+low)*C;cv2.imwrite('fim/a2/limpo.png',np.clip(c,0,255).astype(np.uint8));cv2.imwrite('fim/a2/fim.png',f.astype(np.uint8))
cv2.imwrite('fim/a2/v.jpg',np.vstack([np.hstack([cv2.resize(x,(480,480)) for x in(top,fr,sd,cv2.resize(F[960:2480,1200:2600],(480,480)))]),cv2.resize(np.hstack([np.clip(c,0,255).astype(np.uint8),(H[...,:3]*(H[...,3:]/255.)+255*(1-H[...,3:]/255.)).astype(np.uint8)[:1080,:1920]]),(1920,540))]))
