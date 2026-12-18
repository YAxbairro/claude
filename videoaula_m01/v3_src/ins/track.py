import sys, json, subprocess, numpy as np, cv2
V='/tmp/claude-0/s/644607179527/scratchpad/v3/dl/v2.mp4'
FPS=25; S=0.5; W,H=960,540
def frames(f0,f1):
    p=subprocess.Popen(['ffmpeg','-loglevel','error','-ss',f'{f0/FPS:.4f}','-i',V,'-frames:v',str(f1-f0),
        '-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE)
    out=[]
    while True:
        b=p.stdout.read(W*H)
        if len(b)<W*H: break
        out.append(np.frombuffer(b,np.uint8).reshape(H,W))
    return out
def step(a,b):
    pts=cv2.goodFeaturesToTrack(a,400,0.02,8,blockSize=7)
    if pts is None or len(pts)<8: return np.eye(3)
    nb,st,_=cv2.calcOpticalFlowPyrLK(a,b,pts,None,winSize=(31,31),maxLevel=4)
    ok=st[:,0]==1
    if ok.sum()<8: return np.eye(3)
    M,inl=cv2.estimateAffinePartial2D(pts[ok],nb[ok],method=cv2.RANSAC,ransacReprojThreshold=1.5)
    if M is None: return np.eye(3)
    return np.vstack([M,[0,0,1]])
def track(t0,t1,ta):
    f0,f1,fa=round(t0*FPS),round(t1*FPS),round(ta*FPS)
    fr=frames(f0,f1); n=len(fr); a=fa-f0
    Ms=[None]*n; Ms[a]=np.eye(3)
    for i in range(a+1,n): Ms[i]=step(fr[i-1],fr[i])@Ms[i-1]
    for i in range(a-1,-1,-1): Ms[i]=np.linalg.inv(step(fr[i],fr[i+1]))@Ms[i+1]
    # convert to full-res coords: Mfull = D^-1 M D, D=scale S
    D=np.diag([S,S,1]); Di=np.diag([1/S,1/S,1])
    return {str(f0+i):(Di@Ms[i]@D)[:2].tolist() for i in range(n)}
if __name__=='__main__':
    t0,t1,ta,name=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
    json.dump(track(t0,t1,ta),open(f'/tmp/claude-0/s/644607179527/scratchpad/v3/ins/tr_{name}.json','w'))
    print(name,'ok')
