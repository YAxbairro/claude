import sys,subprocess,numpy as np,cv2
a,n=int(sys.argv[1]),int(sys.argv[2]);W=270
p=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{a/25:.3f}','-i','ig/master.mp4','-vf',f'scale={W}:{W}:flags=area,format=gray','-frames:v',str(n+2),'-f','rawvideo','-'],stdout=subprocess.PIPE).stdout
A=np.frombuffer(p,np.uint8).reshape(-1,W,W).astype(np.float32).copy();A[:,172:,155:]=0
# quadro isolado: difere dos dois vizinhos, que são iguais entre si
r=[]
for i in range(1,len(A)-1):
    d1=np.abs(A[i]-A[i-1]);d2=np.abs(A[i]-A[i+1]);d3=np.abs(A[i+1]-A[i-1]);b=cv2.blur(((np.minimum(d1,d2)>22)&(d3<9)).astype(np.float32),(7,7)).max()
    if b>.55:r.append((a+i,round(float(b),2)))
print(a,len(A),'isolados:',r,len(r))
