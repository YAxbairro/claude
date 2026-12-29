import cv2,numpy as np
from PIL import Image
W,X,Y=270,1610,40
def L(f):
    i=Image.open(f).convert('RGBA').crop((31,4,969,249));h=round(W*245/938)
    a=np.asarray(i).astype(np.float32)/255;a[...,:3]*=a[...,3:];a=cv2.resize(a,(W,h),interpolation=cv2.INTER_AREA);return a[...,2::-1],a[...,3:]
C=L('../v3/v4/img/logo.png');B=L('../v3/v4/img/logo_w.png')
def put(f,k,w=0.):
    """f float BGR 0-255; k opacidade; w 0=cores 1=versão para fundo escuro"""
    h=C[0].shape[0];r=f[Y:Y+h,X:X+W]
    c=(C[0]*(1-w)+B[0]*w);a=(C[1]*(1-w)+B[1]*w);r[:]=r*(1-a*k)+c*255*k;return f
