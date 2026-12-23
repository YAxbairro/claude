# imagens novas da versão 6: processo eleitoral de 1975, equipas da CNE e a urna do encadeamento
import cv2,numpy as np
O='../n/p5/';I='../cne32/im/';W='web/';H='../v6/h/'
def R(p,c=None,w=None,o=None,tint=None,m=None):
    x=cv2.imread(p);assert x is not None,p
    h,l=x.shape[:2]
    if c:x=x[int(c[1]*h):int(c[3]*h),int(c[0]*l):int(c[2]*l)]
    if m:x=cv2.copyMakeBorder(x,*m,cv2.BORDER_CONSTANT,value=(255,)*3) if o=='lei75' else cv2.copyMakeBorder(x,*m,cv2.BORDER_REFLECT_101)
    if tint:x=(x.astype(np.float32)*np.array(tint)/255).astype(np.uint8)
    w=min(w,x.shape[1]*2);x=cv2.resize(x,(w,int(x.shape[0]*w/x.shape[1])),interpolation=cv2.INTER_AREA if x.shape[1]>w else cv2.INTER_CUBIC);cv2.imwrite(O+o+'.jpg',x,[1,93])
R(H+'dl-01.png',(.045,.036,.91,.435),1500,'lei75',(205,232,246),(45,60,40,40))
R(H+'carta.png',(.06,.065,.985,.62),1300,'carta75',None,(20,0,0,28))
R(H+'acta.png',(.0,.058,.995,.53),1300,'acta75',None,(30,30,0,30))
R(W+'012.jpg',(0,.04,.885,.93),1400,'w012g')
R(W+'225.jpg',(0,.10,1,1),1400,'w225')
R('../v3/cne/vot2_5X4A9359.jpg',None,1920,'v9359')
R(I+'cermi_5X4A5837.jpg',None,1920,'c5837')
R(I+'leg26_5X4A4947.jpg',None,1920,'u4947')
x=cv2.imread('../v3/cne/mesa_5X4A8987.jpg');h,l=x.shape[:2];S=h;a=int(np.clip(.55*l-S/2,0,l-S));cv2.imwrite(O+'c/26.jpg',cv2.resize(x[:,a:a+S],(300,300),interpolation=cv2.INTER_AREA),[1,91])
