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
    d=np.median((B-U[i-4370])[ys,xs].mean(-1))
    if i<4375:ref.append(d)
    else:o[i]=float(np.clip(d/np.mean(ref),0,1))
print(np.round(ref),{k:round(v,2) for k,v in o.items()})
np.save('ig/fi.npy',{k:v for k,v in o.items() if v>.02})
FK=[(4541,.995),(4542,.98),(4543,.96),(4544,.935),(4545,.903),(4546,.867),(4547,.829),(4548,.788),(4549,.742),(4550,.696),(4551,.65),(4552,.6),(4553,.552),(4554,.501),(4555,.45),(4556,.403),(4557,.354),(4558,.305),(4559,.259),(4560,.214),(4561,.172),(4562,.136),(4563,.098),(4564,.069),(4565,.042),(4566,.021),(4567,.01),(4568,.004),(4569,0)]
np.save('ig/fk.npy',np.array(FK))
w=np.zeros(4600);L=np.array([cv2.imread(f'an/fq/{i:04d}.jpg',cv2.IMREAD_REDUCED_COLOR_4)[8:24,205:262].mean() for i in range(1060,1230)]);x=np.clip((170-L)/90,0,1);w[1060:1230]=g(x*x*(3-2*x),1.5);np.save('ig/wl.npy',w);print(np.round(w[1064:1084],2),np.round(w[1174:1206],2))
