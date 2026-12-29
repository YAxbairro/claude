import cv2,numpy as np
from scipy.ndimage import gaussian_filter1d as g
from concurrent.futures import ThreadPoolExecutor as E
def f(i):
    a=cv2.imread(f'../an/f17/{i:04d}.jpg',cv2.IMREAD_REDUCED_COLOR_4);return a[10:28,402:470].mean()
with E(4) as e:L=np.array(list(e.map(f,range(1060,1230))))
x=np.clip((170-L)/90,0,1);x=x*x*(3-2*x);w=np.zeros(4600);w[1060:1230]=g(x,1.5);np.save('wl.npy',w);print(np.round(w[1064:1084],2),np.round(w[1174:1200],2))
