import cv2,numpy as np,glob,sys
from multiprocessing import Pool
def f(i):
    L=sorted(glob.glob(f'fr2/{i:04d}_*.jpg'))
    if len(L)==10:cv2.imwrite(f'fm/{i:04d}.jpg',np.round(np.mean([cv2.imread(p).astype(np.float32) for p in L],0)).astype(np.uint8),[1,97]);return 1
    return 0
if __name__=='__main__':print(sum(Pool(4).map(f,range(215))))
