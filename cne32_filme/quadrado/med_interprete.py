import subprocess,numpy as np,cv2
from scipy.ndimage import gaussian_filter1d as g
def rd(f,s,n):
    p=subprocess.run(['ffmpeg','-v','error','-ss',f'{s/25:.3f}','-i',f,'-vf','crop=440:420:1480:660,scale=in_color_matrix=bt709,format=bgr24','-frames:v',str(n),'-f','rawvideo','-'],stdout=subprocess.PIPE).stdout
    return np.frombuffer(p,np.uint8).reshape(-1,420,440,3).astype(np.float32)
U=rd('vf/final.mp4',4370,40);Lq=rd('cne32/CNE_ultimo_ecra_v3_1080p.mp4',0,35);OFF=np.array([-1.63,-.88,-1.75])
ys=slice(240,330);xs=slice(190,320) # tronco, camisa preta
ref=[];o={}
for i in range(4370,4406):
    B=cv2.imread(f'an/f16/{i}.jpg')[660:,1480:].astype(np.float32)+OFF if i<4377 else None
    if i>=4375:
        l=Lq[i-4375];x={4375:.5,4376:.92}.get(i,1.);B=l if x==1 else l*x+B*(1-x)
    li=lambda x:(np.clip(x,0,255)/255)**2.2;d=np.median((li(B)-li(U[i-4370]))[ys,xs].mean(-1))
    if i<4375:ref.append(d)
    else:o[i]=float(np.clip(d/np.mean(ref),0,1))
print(np.round(ref),{k:round(v,2) for k,v in o.items()})
np.save('ig/fi.npy',{k:v for k,v in o.items() if v>.02})
