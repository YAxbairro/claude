import json,numpy as np,sys
sys.path.insert(0,'.')
from scipy.io import wavfile
from warp import *
sr,x=wavfile.read('../voz/n7/n.wav');x=x/32768;k=int(.02*sr)|1;c=np.cumsum(np.pad(x**2,(k//2+1,k//2)));e=np.sqrt(np.maximum(1e-12,(c[k:]-c[:-k])/k))[:len(x)]
u=u_of(np.arange(0,202,.02))-OFF;v=np.interp(u,np.arange(len(e))/sr,e,left=0,right=0);json.dump([round(float(q/e.max()),3) for q in v],open('../n/voz8.json','w'))
