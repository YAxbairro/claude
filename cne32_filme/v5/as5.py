# imagens novas da versão 5: 11 pontos de correção
import cv2,numpy as np,sys
from concurrent.futures import ThreadPoolExecutor as T
P='../v3/arq/parl/';I='../cne32/im/';O='../n/p5/';W='web/';V='../v3/cne/';E='../v3/arq/esp/';N='../v5/im/';Q='../n/p4/'
def G(n):return '../cne32/'+{'merc':'gf','mobi':'gf','univ':'gf','apur':'gf2','asso':'gf2','cerm':'gf2','resu':'gf2','leg2':'gf3'}[n[:4]]+'/'+n+'.jpg'
B={ # fotografias grandes: caminho, recorte, largura
'punhos':(I+'punhos.jpg',(0,0,.80,.80),1400),'sess91':(P+'p18.jpg',(.02,.10,.98,.98),1700),'pr96':(P+'p31.jpg',(0,.0,1,1),1100),'pr01':(P+'p20.jpg',(0,0,1,1),1500),'pr11':(P+'p14.jpg',(0,.16,1,1),1300),
'form17':(W+'005.jpg',(.0,.0,1,1),1400),'staff21':(W+'021.jpg',(.25,.42,1,1),1500),'c24':(I+'s11228.jpg',(0,0,.86,1),1600),'urna26':(V+'vot2_5X4A9365.jpg',(0,0,1,1),1600),
'w029':(W+'029.jpg',(.50,.0,1,.93),900),'m8998':(V+'mesa_5X4A8998.jpg',None,1700),'m8987':(V+'mesa_5X4A8987.jpg',None,1900),'c5772':(N+'cermi_5X4A5772.jpg',None,2000),'s12223':(I+'s12223.jpg',(0,0,.84,1),1700),'c5824':(I+'cermi_5X4A5824.jpg',None,1920),
'bo75':(P+'p01.jpg',None,900),'const92':(P+'p12.jpg',(.02,.01,.98,.99),900),'proc':(P+'p41.jpg',None,1000),'rua':(I+'arq_rua.png',(0,0,1,1),1500)}
def f(a):
    n,(p,c,w)=a;x=cv2.imread(p)
    if x is None:return n
    H,L=x.shape[:2]
    if c:x=x[int(c[1]*H):int(c[3]*H),int(c[0]*L):int(c[2]*L)]
    w=min(w,x.shape[1]*2);h=int(x.shape[0]*w/x.shape[1]);x=cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA if x.shape[1]>w else cv2.INTER_CUBIC);cv2.imwrite(O+n+'.jpg',x,[1,92])
# a urna antiga: menos ruído, mais contraste, nitidez moderada — para uma impressão pequena
m=cv2.imread(I+'arq_mao.png',0);m=cv2.fastNlMeansDenoising(m,None,5,5,15);m=cv2.resize(m,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4);g=m.astype(np.float32)/255;g=np.clip((g-.03)/.72,0,1)**.62;b=cv2.GaussianBlur(g,(0,0),2.2);g=np.clip(g+.9*(g-b),0,1);r=np.random.RandomState(3).normal(0,.022,g.shape).astype(np.float32);g=np.clip(g+cv2.GaussianBlur(r,(0,0),.8)*1.6,0,1);g=.045+.93*g
cv2.imwrite(O+'mao5.jpg',np.clip(np.dstack([g*.90,g*.965,g])*255,0,255).astype(np.uint8),[1,94])
# quadradinhos: caminho, centro x, centro y, lado (fração da altura)
C=[(I+'arq_rua.png',.5,.5,1),(G('leg26_5X4A4826'),.45,.5,1),(P+'p34.jpg',.46,.5,.85),(W+'234.jpg',.40,.55,.85),(P+'p06.jpg',.38,.45,.9),(V+'vot2_5X4A9326.jpg',.42,.5,1),(P+'p17.jpg',.55,.62,.75),(I+'v11.jpg',.5,.5,1),(P+'p04.jpg',.45,.45,.9),
(W+'013.jpg',.5,.45,.85),(I+'arq_rua.png',.90,.5,1),(I+'v06.jpg',.62,.5,1),(P+'p32.jpg',.5,.42,.85),(I+'merc_5X4A7814.jpg',.6,.42,.85),(P+'p16.jpg',.72,.42,.6),(G('leg26_5X4A4874'),.45,.5,1),(P+'p07.jpg',.52,.45,.9),(I+'assoc_5X4A6065.jpg',.52,.55,.8),
(P+'p21.jpg',.5,.55,.9),(I+'s10320.jpg',.5,.45,.9),(I+'arq_rua.png',.27,.5,1),(I+'s12757.jpg',.42,.55,.9),(P+'p23.jpg',.45,.5,.95),(W+'223.jpg',.33,.62,.75),(P+'p05.jpg',.5,.55,.62),(G('mobil_DSC05125'),.55,.55,.9),(I+'leg26_5X4A4947.jpg',.5,.5,1)]
OLD=['../n/ph/mesa.jpg|.62|.5|.9','../n/ph/viva.jpg|.42|.42|.8',P+'p33.jpg|.5|.5|.9',P+'p36.jpg|.3|.55|.85',P+'p36.jpg|.8|.6|.75',P+'p15.jpg|.55|.35|.65',P+'p15.jpg|.5|.8|.40',P+'p34.jpg|.88|.52|.62',P+'p32.jpg|.2|.4|.7',P+'p32.jpg|.82|.4|.7',I+'pres1.jpg|.5|.45|1',I+'pres2.jpg|.5|.45|1',I+'pres3.jpg|.5|.45|1',I+'pres4.jpg|.5|.45|1',I+'punhos.jpg|.2|.35|.62',I+'punhos.jpg|.55|.30|.55',P+'p18.jpg|.22|.45|.55',P+'p18.jpg|.5|.75|.45',P+'p31.jpg|.45|.32|.42',P+'p20.jpg|.55|.45|.75',P+'p23.jpg|.2|.4|.6',P+'p24.jpg|.5|.5|.9',P+'p25.jpg|.4|.4|.8',P+'p26.jpg|.55|.45|.8',P+'p14.jpg|.62|.5|.9',P+'p01.jpg|.5|.18|.32',P+'p12.jpg|.5|.4|.55',P+'p17.jpg|.18|.55|.6']
MID=[W+'004.jpg|.3|.5|1',W+'005.jpg|.5|.4|.7',W+'005.jpg|.12|.6|.75',W+'006.jpg|.55|.4|.8',W+'011.jpg|.2|.5|.95',W+'011.jpg|.62|.5|.9',W+'012.jpg|.25|.5|.9',W+'012.jpg|.7|.5|.85',W+'014.jpg|.27|.5|.95',W+'014.jpg|.72|.45|.9',W+'020.jpg|.5|.45|.9',W+'021.jpg|.58|.75|.5',W+'225.jpg|.27|.5|.95',W+'223.jpg|.72|.35|.6',W+'024.jpg|.6|.6|.75',W+'026.jpg|.18|.5|.9',W+'026.jpg|.65|.5|.85',W+'027.jpg|.2|.5|.8',W+'027.jpg|.7|.5|.85',W+'029.jpg|.8|.4|.75',W+'046.jpg|.85|.5|.9',W+'302.jpg|.3|.5|.9',W+'302.jpg|.72|.5|.9',W+'300.jpg|.3|.5|1',W+'300.jpg|.72|.5|1',W+'010.jpg|.4|.5|.85',I+'s4073.jpg|.4|.55|.9',I+'s4073.jpg|.72|.55|.9']
g_=lambda n,x=.5,y=.5,s=1:f'{G(n)}|{x}|{y}|{s}'
v_=lambda n,x=.5,y=.5,s=1:f'{V}{n}.jpg|{x}|{y}|{s}'
i_=lambda n,x=.5,y=.5,s=1:f'{I}{n}.jpg|{x}|{y}|{s}'
NEW=[g_('leg26_5X4A4829',.35),g_('merc_5X4A7718',.5),v_('vot2_5X4A9289',.55),g_('assoc_5X4A6035',.45),g_('leg26_5X4A4939',.5),i_('s10323',.5,.45,.9),g_('leg26_5X4A4858',.45),g_('merc_5X4A7745',.55),v_('mesa_5X4A8944',.62,.6,.75),g_('cermi_5X4A5793',.45),g_('leg26_5X4A4967',.55),i_('s10311',.55,.45,.9),g_('leg26_5X4A4716',.65),g_('univ_5X4A7941',.5),v_('vot2_5X4A9306',.6),g_('assoc_5X4A6147',.5),g_('leg26_5X4A4976',.5),g_('merc_5X4A7781',.55),v_('mesa_5X4A9006',.5),i_('s10537',.62,.45,.9),g_('leg26_5X4A4927',.4),g_('cermi_5X4A5772',.65),v_('vot2_5X4A9365',.62),g_('mobil_DSC05126',.5),g_('leg26_5X4A4907',.55),g_('merc_5X4A7813',.45),i_('s10314',.55,.45,.9),g_('leg26_5X4A4991',.45),
# só no fecho
v_('vot2_5X4A9351',.5),g_('assoc_5X4A6051',.4),v_('mesa_5X4A8998',.5),g_('merc_5X4A7827',.45),g_('leg26_5X4A4883',.4),v_('vot2_5X4A9359',.3),g_('univ_5X4A7926',.5),g_('leg26_5X4A4978',.65),i_('s10313',.45,.45,.9),g_('assoc_5X4A6128',.7),g_('merc_5X4A7826',.5),g_('leg26_5X4A4853'.replace('4853','4851'),.4),i_('s10360',.6,.45,.9),v_('mesa_5X4A8967',.5),g_('cermi_5X4A5817',.7),g_('leg26_5X4A4962',.55),v_('vot2_5X4A9340',.7),g_('merc_5X4A7702',.3),g_('assoc_5X4A6137',.5),g_('leg26_5X4A4992',.3),i_('s10319',.65,.45,.9),v_('mesa_5X4A8987',.55),g_('leg26_5X4A4854',.65),g_('merc_5X4A7790',.55),v_('vot2_5X4A9320',.5),g_('assoc_5X4A6142',.6),i_('s12223',.42),g_('leg26_5X4A4945',.6)]
def q(a):
    d,(p,x,y,s)=a;im=cv2.imread(p)
    if im is None:return p
    H,L=im.shape[:2];S=int(min(s*H,L,H));x0=int(np.clip(x*L-S/2,0,L-S));y0=int(np.clip(y*H-S/2,0,H-S));z=im[y0:y0+S,x0:x0+S];cv2.imwrite(d,cv2.resize(z,(300,300),interpolation=cv2.INTER_AREA if S>300 else cv2.INTER_CUBIC),[1,91])
sp=lambda s:(lambda k:(k[0],float(k[1]),float(k[2]),float(k[3])))(s.split('|'))
J=[(f'{O}c/{i:02d}.jpg',t) for i,t in enumerate(C)]+[(f'{O}l/{i:03d}.jpg',sp(s)) for i,s in enumerate(OLD+MID+NEW)]
with T(4) as e:print('falta:',[r for r in list(e.map(f,B.items()))+list(e.map(q,J)) if r])
print(len(C),len(OLD),len(MID),len(NEW))
