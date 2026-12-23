import cv2,numpy as np,glob,os,sys
from concurrent.futures import ThreadPoolExecutor as T
I='../cne32/im/';P='../v3/arq/parl/'
def sv(n,x,w=1600):
    h=int(x.shape[0]*w/x.shape[1]);x=cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA if x.shape[1]>w else cv2.INTER_CUBIC);cv2.imwrite(f'ph/{n}.jpg',x,[1,90]);return x
def f(a):
    n,p,c,w=a;x=cv2.imread(p);H,W=x.shape[:2]
    if c:x=x[int(c[1]*H):int(c[3]*H),int(c[0]*W):int(c[2]*W)]
    sv(n,x,w)
def sk(a):
    # desenho a lápis: diferença de gaussianas, linhas azul-escuras em transparente
    n,p,c,w=a;x=cv2.imread(p);H,W=x.shape[:2]
    if c:x=x[int(c[1]*H):int(c[3]*H),int(c[0]*W):int(c[2]*W)]
    x=cv2.resize(x,(w,int(x.shape[0]*w/x.shape[1])),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(x,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;g=cv2.bilateralFilter(g,9,.12,7)
    d=cv2.GaussianBlur(g,(0,0),1.1)-.985*cv2.GaussianBlur(g,(0,0),2.4);e=np.where(d>.004,1,1+np.tanh(26*(d-.004)*4));a_=np.clip(1-e,0,1);a_=np.clip((a_-.12)*1.35,0,1)
    o=np.zeros((*g.shape,4),np.uint8);o[...,:3]=(92,44,18);o[...,3]=(a_*235).astype(np.uint8);cv2.imwrite(f'sk/{n}.png',o);cv2.imwrite(f'sk/{n}.jpg',x,[1,91])
J=[('s15',P+'p15.jpg',None,1700),('s18',P+'p18.jpg',(0,.12,1,1),1600),('p33',P+'p33.jpg',None,1700),('c92',P+'p12.jpg',(.04,.0,.97,1),900),('p37',P+'p37.jpg',(.01,.03,.99,.97),1500),
('mao',I+'arq_mao.png',None,900),('mesa',I+'arq_mesa.png',(0,.22,1,1),900),('povo',I+'arq_povo.png',None,1400),('viva',I+'arq1990w.jpg',None,1600),('praca',I+'praca.jpg',None,1500)]
for n in 'apur2_5X4A9723 apur2_5X4A9731 apur2_5X4A9733 assoc_5X4A6119 cermi_5X4A5744 cermi_5X4A5815 leg26_5X4A4811 leg26_5X4A4826 leg26_5X4A4828 leg26_5X4A4839 leg26_5X4A4874 leg26_5X4A4885 leg26_5X4A4907 leg26_5X4A4940 leg26_5X4A4946 leg26_5X4A4947 leg26_5X4A4949 leg26_5X4A4971 leg26_5X4A4990 merc_5X4A7708 merc_5X4A7763 merc_5X4A7788 merc_5X4A7793 fila igual mob s11228 s12223 s12757 s13197 s14069 s14600 s14779 s14868 s13674 s13851 s2832 s12561 s3707 univ_5X4A7909 univ_5X4A7931 univ_5X4A7939 d_AS2075675702 d_AS653876307 d_AS654109192 d_DJI246 d_DJI41 apur1_5X4A5386 cermi_5X4A5824 cermi_5X4A5730'.split():
    if glob.glob(I+n+'.*'):J.append((n,glob.glob(I+n+'.*')[0],(0,0,1,.86) if n in('s11228','s13851','s12757') else None,1600))
    else:print('falta',n)
S=[('an',P+'p13.jpg',(0,.05,1,.98),1700),('urna',I+'leg26_5X4A4947.jpg',None,1500),('vale',I+'d_AS654109192.jpg',None,1700)]
with T(4) as e:list(e.map(f,J));list(e.map(sk,S))
# rostos: detector
try:
    cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml');print('haar',not cc.empty())
except Exception as x:print('sem haar',x)
