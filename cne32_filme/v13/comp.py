import sys,cv2,numpy as np,subprocess,json,lg
from scipy import ndimage as nd
a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
W,H=1920,1080;SW=4152;OFF=np.array([-1.63,-.88,-1.75],np.float32);cv2.setNumThreads(1)
CC='in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int'
p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss',f'{a/25:.3f}','-i','final.mp4','-vf',f'scale={CC},format=bgr24','-frames:v',str(b-a),'-f','rawvideo','-'],stdout=subprocess.PIPE)
e=subprocess.Popen(['ffmpeg','-v','error','-y','-threads','1','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','25','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','12','-g','25','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
ZX,ZY=1480,660
io=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
WL=np.load('wl.npy') if a>=0 and __import__('os').path.exists('wl.npy') else None
for i in range(a,b):
    r=p.stdout.read(W*H*3)
    if len(r)<W*H*3:break
    u=np.frombuffer(r,np.uint8).reshape(H,W,3).astype(np.float32)
    if i<SW:
        n=cv2.imread(f'../an/f17/{i:04d}.jpg').astype(np.float32)+OFF
        B=cv2.imread(f'../an/f16/{i:04d}.jpg')[ZY:,ZX:].astype(np.float32)+OFF
        z=u[ZY:,ZX:];d=np.abs(cv2.GaussianBlur(z-B,(0,0),1.0)).max(2)
        m=d>13;m=nd.binary_opening(m,iterations=2)
        l,k=nd.label(m)
        if k:
            s=nd.sum(m,l,range(1,k+1));m=np.isin(l,1+np.flatnonzero(s>1500))
            m=nd.binary_closing(np.pad(m,12,mode='edge'),iterations=9)[12:-12,12:-12];m=nd.binary_fill_holes(m);m=nd.binary_dilation(m,iterations=2)
            q=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)[...,None];n[ZY:,ZX:]=n[ZY:,ZX:]*(1-q)+z*q
        f=n
    else:f=u.copy()
    k=io(i/12)*(1-io((i-4150)/14))
    if k>0:
        lum=cv2.imread(f'../an/f17/{min(i,4159):04d}.jpg')[40:111,1610:1880].mean() if WL is None else WL[i]
        f=lg.put(f,k,io((170-lum)/90) if WL is None else WL[i])
    f=np.clip(f+np.random.default_rng(i).uniform(-.4,.4,(H,W,1)).astype(np.float32),0,255)
    e.stdin.write(np.round(f).astype(np.uint8).tobytes())
e.stdin.close();e.wait();print(a,b,'ok')
