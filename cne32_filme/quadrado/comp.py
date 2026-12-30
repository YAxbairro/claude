# junta cenas quadradas + intérprete recortada do filme final + logótipo + último ecrã
import sys,cv2,numpy as np,subprocess
from scipy import ndimage as nd
from PIL import Image
a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];cv2.setNumThreads(1)
N=1080;OFF=np.array([-1.63,-.88,-1.75],np.float32);ZX,ZY=1480,660;io=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
CC='in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int'
def rd(f,s,n,w=1920):return subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss',f'{s/25:.3f}','-i',f,'-vf',f'crop=440:420:{ZX}:{ZY},scale={CC},format=bgr24','-frames:v',str(n),'-f','rawvideo','-'],stdout=subprocess.PIPE)
p=rd('vf/final.mp4',a,b-a)
UL=rd('cne32/CNE_ultimo_ecra_v3_1080p.mp4',max(0,a-4375),b-max(a,4375)) if b>4375 else None
e=subprocess.Popen(['ffmpeg','-v','error','-y','-threads','1','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1080','-r','25','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','10','-g','25','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
LW,LX,LY=226,820,32
def L(f):
    i=Image.open(f).convert('RGBA').crop((31,4,969,249));h=round(LW*245/938);q=np.asarray(i).astype(np.float32)/255;q[...,:3]*=q[...,3:];q=cv2.resize(q,(LW,h),interpolation=cv2.INTER_AREA);return q[...,2::-1],q[...,3:]
C,Bw=L('v3/v4/img/logo.png'),L('v3/v4/img/logo_w.png')
def logo(f,k,w):
    h=C[0].shape[0];r=f[LY:LY+h,LX:LX+LW];c=C[0]*(1-w)+Bw[0]*w;q=C[1]*(1-w)+Bw[1]*w;r[:]=r*(1-q*k)+c*255*k
WL=np.load('ig/wl.npy');FI=dict(np.load('ig/fi.npy',allow_pickle=True).item());FK={int(i):k for i,k in np.load('ig/fk.npy')}
def matte(z,B,esc):
    E=cv2.GaussianBlur(B,(0,0),2)[...,2]<90;esc=E.any() # zonas azul-escuras: a camisa contrasta menos
    # recorte por diferença com fundo conhecido: z = a*F+(1-a)*B. Só a transparência é calculada; a cor da margem é a original
    D=z-B;d=np.abs(cv2.GaussianBlur(D,(0,0),1.0)).max(2);m=nd.binary_opening(d>np.where(E,13,22),iterations=2);l,k=nd.label(m)
    if not k:return None
    s=nd.sum(m,l,range(1,k+1));m=np.isin(l,1+np.flatnonzero(s>1500))
    if not m.any():return None
    m=nd.binary_closing(np.pad(m,12,mode='edge'),iterations=3 if esc else 2)[12:-12,12:-12]
    h,k=nd.label(~m)
    if k:
        s=nd.sum(~m,h,range(1,k+1));m|=np.isin(h,1+np.flatnonzero((s<250)|((s<1e4)&(nd.mean(E,h,range(1,k+1))>.5))))
    P=np.pad(m,16,mode='edge');di=nd.distance_transform_edt(P)[16:-16,16:-16];do=nd.distance_transform_edt(~P)[16:-16,16:-16]
    core=di>5;w=cv2.GaussianBlur(core.astype(np.float32),(0,0),2)
    ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);F=cv2.GaussianBlur(z[ix[0],ix[1]],(0,0),2)
    v=F-B;q=np.clip((cv2.GaussianBlur(D,(0,0),.5)*v).sum(2)/np.maximum((v*v).sum(2),900),0,1);q=np.where(E,np.clip((q-.06)/.8,0,1),q)
    q=np.clip((q-.05)/.88,0,1)
    t=np.clip((di-7)/5,0,1);q=q*(1-t)+t            # interior sempre opaco
    q=q*np.clip((5-do)/3,0,1)                       # fora da figura, nada
    return q[...,None].astype(np.float32),F,(1-t)[...,None]
GA=2.2;li=lambda x:(np.clip(x,0,255)/255)**GA;ga=lambda x:255*np.clip(x,0,1)**(1/GA) # o Premiere mistura em luz linear
def pin(z,B,V,M):
    q,F,t=M
    # q=1 pixel original; entre 0 e 1 troca só a parte de fundo; margem sem halo
    o=z+(1-q)*(V-B)
    # onde o fundo muda muito de cor, a margem tem de ficar entre a cor da figura e a do fundo novo
    w=np.clip((np.abs(cv2.GaussianBlur(V-B,(0,0),1.5)).max(2,keepdims=True)-20)/30,0,1)*t;e=F*q+V*(1-q);o=o*(1-w)+np.clip(o,e-14,e+14)*w;g=np.clip(q/.12,0,1);return V*(1-g)+o*g
M0=None
for i in range(a,b):
    r=p.stdout.read(440*420*3);z=np.frombuffer(r,np.uint8).reshape(420,440,3).astype(np.float32)
    V=cv2.imread(f'an/fq/{i:04d}.jpg').astype(np.float32) if i<4380 else None
    if i<4375:f=V+OFF;B=cv2.imread(f'an/f16/{i:04d}.jpg')[ZY:,ZX:].astype(np.float32)+OFF;Z=z;M=matte(Z,B,B[...,2].mean()<90);k=1.
    else:
        u=cv2.imread(f'fim/hq/{i-4375:04d}.png').astype(np.float32);x={4375:.5,4376:.92}.get(i,1.);f=u if x==1 else u*x+(V+OFF)*(1-x)
        l=np.frombuffer(UL.stdout.read(440*420*3),np.uint8).reshape(420,440,3).astype(np.float32);k=FI.get(i,0);M=None
        if k>.02:
            B=l if x==1 else l*x+(cv2.imread(f'an/f16/{i:04d}.jpg')[ZY:,ZX:].astype(np.float32)+OFF)*(1-x);Z=z if k>=1 else ga((li(z)-li(B)*(1-k))/k);M=matte(Z,B,False) if k>.3 or M0 is None else M0
    if M is not None:
        M0=M;R=f[ZY:,N-440:];P_=pin(Z,B,R,M);R[:]=P_ if k>=1 else ga(li(R)*(1-k)+li(P_)*k)
    g=io(i/12)*(1-io((i-4150)/14))
    if g>0:logo(f,g,WL[i])
    f*=FK.get(i,1.)
    f=np.clip(f+np.random.default_rng(i).uniform(-.4,.4,(N,N,1)).astype(np.float32)*(FK.get(i,1.)>.02),0,255);e.stdin.write(np.round(f).astype(np.uint8).tobytes())
e.stdin.close();e.wait();print(a,b,'ok')
