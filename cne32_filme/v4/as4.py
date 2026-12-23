import cv2,numpy as np,glob,json
from concurrent.futures import ThreadPoolExecutor as T
P='../v3/arq/parl/';I='../cne32/im/';B='bo/';O='../n/p4/'
J={}  # nome: (fonte, recorte, largura, encaixar 3:2 em branco)
def j(n,p,c=None,w=1600,pad=0):J[n]=(p,c,w,pad)
# cartões das 24 eleições
j('e00',B+'k_95L.png',(.03,.335,.505,.60),1000);j('e01',B+'k_96A.png',(.49,.085,.985,.315),900,1);j('e02',B+'k_96P-1.png',(.20,.50,.80,.6462),1300,1);j('e03',B+'k_00c-01.png',(.03,.875,.50,.985),1000,1)
j('e04',P+'p24.jpg');j('e05',B+'k_01P1.png',(.0,.0,.598,.276),1200);j('e06',B+'k_01P2.png',(.0,.005,.757,.371),1400);j('e07',B+'k_04A.png',(.04,.10,.80,.72),1400)
j('e08',P+'p25.jpg');j('e09',B+'k_06P-01.png',(.0,.0,1,.46),1300);j('e10',B+'k_08A.png',(.13,.015,.87,.30),1300);j('e11',P+'p26.jpg')
j('e12',B+'k_11P1.png',(.02,.01,.558,.272),1300);j('e13',B+'k_11P2.png',(.03,.01,.742,.357),1500);j('e14',B+'k_12A.png',(.0,.0,1,.46),1300)
j('e15',B+'k_16L.png',(.02,.775,.545,.99),900,1);j('e16',B+'k_16A.png',(.21,.285,.79,.425),1300,1);j('e17',B+'k_16P.png',(.21,.03,.79,.205),1300,1)
j('e18','web/012.jpg',(0,0,.90,.93));j('e19','web/302.jpg');j('e20','web/024.jpg',(0,.13,1,1));j('e21','web/225.jpg');j('e22',I+'leg26_5X4A4990.jpg');j('e23',I+'apur2_5X4A9723.jpg')
# documentos da lei
j('lei',B+'k_leiA-01.png',None,1900);j('lei20',B+'k_lei20-20.png',None,2100)
# internet, sem marcas de água
j('w300','web/300.jpg');j('w010','web/010.jpg',(0,0,.88,.93));j('w222','web/222.jpg',(0,.10,1,1));j('w221','web/221.jpg',(0,.09,.96,1));j('w267','web/267.jpg')
j('w161','web/161.jpg',(0,0,1,.80));j('w164','web/164.jpg',(0,0,.86,.86));j('w022','web/022.jpg',(0,.11,1,1));j('w167','web/167.jpg',(0,0,1,.80))
j('p36',P+'p36.jpg');j('s4073',I+'s4073.jpg');j('s7749',I+'s7749.jpg');j('s2832',I+'s2832.jpg');j('s13197',I+'s13197.jpg');j('s12561',I+'s12561.jpg',(0,0,1,.86));j('s11687',I+'s11687.jpg');j('s14600',I+'s14600.jpg');j('s14868',I+'s14868.jpg');j('s12201',I+'s12201.jpg',(0,0,.88,1));j('s13851',I+'s13851.jpg',(0,0,1,.86));j('s14779',I+'s14779.jpg')
for f in glob.glob('im/*.jpg'):j(f[3:-4],f)
for n in 'assoc_5X4A6215 merc_5X4A7814 assoc_5X4A6065 cermi_5X4A5754 leg26_5X4A4946 leg26_5X4A4811 leg26_5X4A4940 leg26_5X4A4828 leg26_5X4A4839 leg26_5X4A4907 leg26_5X4A4949 leg26_5X4A4971 cermi_5X4A5730 cermi_5X4A5815 cermi_5X4A5837 merc_5X4A7763 merc_5X4A7788 merc_5X4A7793 univ_5X4A7909 univ_5X4A7931 univ_5X4A7939 apur1_5X4A5386 apur2_5X4A9731 igual fila mob'.split():j(n,I+n+'.jpg')
def f(a):
    n,(p,c,w,pad)=a;x=cv2.imread(p)
    if x is None:return n+' FALTA'
    H,W=x.shape[:2]
    if c:x=x[int(c[1]*H):int(c[3]*H),int(c[0]*W):int(c[2]*W)]
    if pad:
        h,W=x.shape[:2];q=max(int(W/1.5),h);y=np.full((q,max(W,int(q*1.5)),3),252,np.uint8);y0=(q-h)//2;x0=(y.shape[1]-W)//2;y[y0:y0+h,x0:x0+W]=x;x=y
    w=min(w,x.shape[1]*2);h=int(x.shape[0]*w/x.shape[1]);x=cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA if x.shape[1]>w else cv2.INTER_CUBIC);cv2.imwrite(O+n+'.jpg',x,[1,91])
for n,q in dict(p33=P+'p33.jpg',s15=P+'p15.jpg',p37=P+'p37.jpg').items():j(n,q)
with T(4) as e:print([r for r in e.map(f,J.items()) if r])
print(len(J))
