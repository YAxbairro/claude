import cv2,numpy as np,glob,os,sys
a,b=int(sys.argv[1]),int(sys.argv[2])
for i in range(a,b):
    L=sorted(glob.glob(f'q2/{i:04d}_*.jpg'));m=np.zeros((2160,3840,3),np.float32)
    for p in L:m+=cv2.imread(p)
    m/=len(L);cv2.imwrite(f'k4/{i:04d}.jpg',np.clip(np.round(m+np.random.RandomState(i).uniform(-.5,.5,(2160,3840,1)).astype(np.float32)),0,255).astype(np.uint8),[1,99,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,0x111111])
    cv2.imwrite(f'hd/{i:04d}.png',np.clip(np.round(cv2.resize(m,(1920,1080),interpolation=cv2.INTER_AREA)*257),0,65535).astype(np.uint16),[cv2.IMWRITE_PNG_COMPRESSION,1])
    for p in L:os.remove(p)
