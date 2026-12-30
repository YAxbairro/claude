import cv2,numpy as np,glob,sys,os
for i in range(int(sys.argv[1]),int(sys.argv[2])):
    m=np.mean([cv2.imread(p).astype(np.float32) for p in sorted(glob.glob(f'fim/q9/{i:04d}_*.jpg'))],0);cv2.imwrite(f'fim/hq/{i:04d}.png',cv2.resize(m,(1080,1080),interpolation=cv2.INTER_AREA) if m.shape[0]!=1080 else m,[cv2.IMWRITE_PNG_COMPRESSION,1])
