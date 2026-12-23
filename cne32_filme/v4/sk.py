import cv2,numpy as np
x=cv2.imread('../cne32/im/cermi_5X4A5815.jpg');x=cv2.resize(x,(1800,1200),interpolation=cv2.INTER_AREA)
# enquadramento 1200×920 à volta dos leitores
x=x[60:1140,390:1800];x=cv2.resize(x,(1500,int(x.shape[0]*1500/x.shape[1])));g=cv2.cvtColor(x,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;g=cv2.bilateralFilter(g,9,.12,7)
d=cv2.GaussianBlur(g,(0,0),1.1)-.985*cv2.GaussianBlur(g,(0,0),2.4);e=np.where(d>.004,1,1+np.tanh(26*(d-.004)*4));a=np.clip((np.clip(1-e,0,1)-.12)*1.35,0,1)
o=np.zeros((*g.shape,4),np.uint8);o[...,:3]=(92,44,18);o[...,3]=(a*235).astype(np.uint8);cv2.imwrite('../n/p4/sk_jov.png',o);cv2.imwrite('../n/p4/sk_jov.jpg',x,[1,91]);print(x.shape)
