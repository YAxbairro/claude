# compara, quadro a quadro, a intérprete do vídeo quadrado com a do filme aprovado
import sys,subprocess,numpy as np,cv2
from scipy import ndimage as nd
cv2.setNumThreads(1);a,n=int(sys.argv[1]),int(sys.argv[2]);OFF=np.array([-1.63,-.88,-1.75],np.float32)
def rd(f,x):return subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss',f'{a/25:.3f}','-i',f,'-vf',f'crop=440:420:{x}:660,scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=bgr24','-frames:v',str(n),'-f','rawvideo','-'],stdout=subprocess.PIPE)
f=sys.argv[3];p,q=rd('vf/final.mp4',1480),rd(f,640);g=lambda h:np.frombuffer(h.stdout.read(554400),np.uint8).reshape(420,440,3).astype(np.float32)
bl=lambda x:cv2.GaussianBlur(x,(0,0),1.2)
def big(m):
    l,k=nd.label(m);return int(nd.sum(m,l,range(1,k+1)).max()) if k else 0
o=[]
for i in range(a,min(a+n,4375)):
    z,c=g(p),g(q);B=cv2.imread(f'an/f16/{i:04d}.jpg')[660:,1480:].astype(np.float32)+OFF;V=cv2.imread(f'an/fq/{i:04d}.jpg')[660:,640:].astype(np.float32)+OFF
    d=np.abs(bl(z-B)).max(2);fig=nd.binary_opening(d>30,iterations=2);di=nd.distance_transform_edt(~fig);igual=np.abs(bl(V-B)).max(2)<5
    e=np.abs(bl(c-z)).max(2);falta=big((e>40)&nd.binary_erosion(fig,iterations=2))          # partes da figura que faltam
    halo=big((np.abs(bl(c-z)).max(2)>22)&igual&(di<14))                                    # margem diferente da original
    resto=big((np.abs(bl(c-V)).max(2)>22)&(di>9))                                          # restos do fundo antigo
    lado=bool(fig[:,:3].any())
    o.append((i,falta,halo,resto,lado))
o=np.array(o);np.save(f'ig/val_{a}.npy',o)
