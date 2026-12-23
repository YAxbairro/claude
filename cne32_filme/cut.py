import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,binary_opening,binary_closing,binary_dilation,label
A=np.asarray(Image.open('../cne32/w3/cut/mao.png').convert('RGBA'),np.float32);H,W=A.shape[:2]
def pol(p,b=0):
    m=Image.new('L',(W*2,H*2));ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in p],fill=255);return np.asarray(m.resize((W,H),Image.BOX),np.float32)/255
rgb,al=A[...,:3],A[...,3]/255;r,g,b=np.moveaxis(rgb,-1,0)
AP=[(-5,-5),(196,-5),(250,60),(330,148),(395,168),(560,228),(690,256),(785,206),(830,214),(900,280),(905,335),(860,365),(815,330),(700,348),(600,336),(420,326),(280,280),(170,222),(70,135),(-5,75)]
BQ=[(826,211),(935,238),(912,388),(818,352)]
skin=((r-b)>34)&(r>g*1.12)&(g>b*.98)&(r>50)
m=skin&(pol(AP)>.5)&(al>.5);m=binary_closing(m,iterations=4);m=binary_opening(m,iterations=2);l,n=label(m);m=l==np.argmax(np.bincount(l.ravel())[1:])+1
from scipy.ndimage import binary_fill_holes
# buracos (tatuagem, anel)
m=binary_fill_holes(m)
x=np.arange(W)
arm=np.clip(gaussian_filter(m.astype(np.float32),1.3)*1.6-.35,0,1)*al
Image.fromarray(np.dstack([rgb,arm*255]).astype(np.uint8)).save('arm.png')
# voto inteiro
q=pol(BQ);w=(q>.9)&~binary_dilation(m,iterations=5);Y,X=np.mgrid[0:H,0:W];f=np.stack([X[w],Y[w],np.ones(w.sum())],1);B=np.zeros_like(rgb)
for c in range(3):
    k=np.linalg.lstsq(f,rgb[w][:,c],rcond=None)[0];B[...,c]=np.clip(k[0]*X+k[1]*Y+k[2],195,250)
sh=gaussian_filter(m.astype(np.float32),7);t=np.where(w[...,None],rgb,B*(1-.22*sh[...,None]));t=np.where(w[...,None],rgb,gaussian_filter(t,(2,2,0)))
Image.fromarray(np.dstack([t,q*255]).astype(np.uint8)).save('voto.png')
# base sem braço nem voto
hole=binary_dilation(m|(q>.05),iterations=5);S=rgb.copy();a2=al.copy()
dress=pol([(0,60),(60,0),(300,0),(350,25),(384,90),(388,175),(402,240),(421,318),(440,420),(440,1030),(0,1030)])
sh=np.roll(rgb,-205,0);sh2=np.roll(rgb,-300,0);D=np.where((np.roll(hole,-205,0))[...,None],sh2,sh);hd=hole&(X<470)
S=np.where(hd[...,None],D,S);a2=np.where(hole&(X<470),dress,a2);a2=np.where((hole)&(X>=470),0,a2)
lid=pol([(560,412),(812,354),(925,334),(1010,342),(1010,470),(560,470)])
hl=hole&(X>=790)
for y in range(325,400):
    xs=np.where(hl[y])[0]
    if len(xs):
        i,j=xs[0]-3,xs[-1]+4;ii=max(i,0);cl=rgb[max(y,362),770:790].mean(0) if y<362 else rgb[y,i-8:i].mean(0);cr=rgb[max(y,342),j:j+12].mean(0) if y>=340 else rgb[343,950:965].mean(0);k=((xs-i)/(j-i))[:,None];S[y,xs]=cl*(1-k)+cr*k
big=binary_dilation(m|(q>.05),iterations=11)&(X>=770)&(X<965)&(Y>=320)&(Y<402)&~((Y>400-(X-925)*.25)&(X>880))
L_=(lid>.5);Rg=np.s_[300:430,740:1000];M=(L_&~big)[Rg].astype(np.float32)[...,None];lk=L_[Rg].astype(np.float32)[...,None];sr=rgb[Rg]
# junta o contorno real da tampa e difunde a cor para dentro do buraco
u=gaussian_filter(sr*M,(14,14,0))/np.maximum(gaussian_filter(M,(14,14,0)),1e-4);u=np.where(M>0,sr,u)
for _ in range(900):
    w_=gaussian_filter(lk,(1.2,1.2,0));v=gaussian_filter(u*lk,(1.2,1.2,0))/np.maximum(w_,1e-3);u=np.where(M>0,sr,v)
nz=np.random.RandomState(1).randn(*u.shape[:2],1)*1.8;f_=(big&L_)[Rg][...,None];S[Rg]=np.where(f_,u+nz,S[Rg]);hh2=(big|hole)&(X>=770);a2=np.where(hh2,lid,a2);hole=hole|big
Image.fromarray(np.dstack([np.clip(S,0,255),np.clip(a2,0,1)*255]).astype(np.uint8)).save('base.png')
# chapa da foto real sem braço
P=np.asarray(Image.open('../cne32/im/leg26_5X4A4828.jpg').convert('RGB'),np.float32).copy();hp=np.zeros(P.shape[:2],bool);hp[250:250+H,:W]=binary_dilation(m|(q>.05),iterations=14);bg=P.copy()
for xx in range(380,1000):
    ys=np.where(hp[:,xx])[0]
    if len(ys):i,j=ys[0]-1,ys[-1]+1;k=((ys-i)/(j-i))[:,None];bg[ys,xx]=P[i-4:i+1,xx].mean(0)*(1-k)+P[j:j+5,xx].mean(0)*k

for yy in range(440,640):
    xs=np.where(hp[yy,760:1000])[0]
    if len(xs):
        j=760+xs[-1]+2;xs=xs+760;v=P[yy,j:j+10].mean(0);k=np.clip((xs-770)/70,0,1)[:,None];bg[yy,xs]=bg[yy,xs]*(1-k)+v*k
G=gaussian_filter(bg,(5,9,0));bg=np.where(hp[...,None],G,P);c=np.dstack([S,a2*255])
bb=Image.fromarray(np.clip(bg,0,255).astype(np.uint8)).convert('RGBA');hh=np.zeros((H,W),np.float32);hh=binary_dilation(hole,iterations=3).astype(np.float32);bb.alpha_composite(Image.fromarray(np.dstack([np.clip(S,0,255),np.clip(a2,0,1)*hh*255]).astype(np.uint8)),(0,250));bb.convert('RGB').save('plate.png')
v=Image.new('RGBA',(W*2,H),(120,200,120,255))
for i,o in ((0,(0,-0)),(1,(0,0))):
    dx,dy=((-20,-60),(62,38))[i];v.alpha_composite(Image.open('base.png'),(i*W,0))
    for n in('voto','arm'):
        L=Image.open(n+'.png');z=Image.new('RGBA',(W,H));z.paste(L,(dx,dy));v.alpha_composite(z,(i*W,0))
v.convert('RGB').resize((1900,725)).save('v3.png');Image.open('plate.png').resize((1200,800)).save('v4.png')
