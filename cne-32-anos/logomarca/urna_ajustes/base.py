import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
bl=np.load('icon_blue.npy')
H,W=bl.shape
# band edges: x = x0 - 0.95*(y-520)
SL=-0.95
def bandL(y):return 383+SL*(y-520)
def bandR(y):return 475+SL*(y-520)
TOP=388
# fit curve edges (quadratic y(x)) on x 255..355
def col_runs(x):
  col=bl[300:540,x];r=[];y=0
  while y<len(col):
    if col[y]:
      s=y
      while y<len(col) and col[y]:y+=1
      r.append((s+300,y-1+300))
    y+=1
  return r
U=[];L=[]
for x in range(262,356,2):
  r=col_runs(x)
  if len(r)>=2: U.append((x,r[0][1]+0.5));L.append((x,r[1][1]+0.5))
  elif len(r)==1 and x>300: U.append((x,r[0][0]-0.5));L.append((x,r[0][1]+0.5))
U=np.array(U);L=np.array(L)
# upper edge of curve = top boundary of the lower run (the curve), recompute properly
U=[];L=[]
for x in range(262,356,2):
  r=[q for q in col_runs(x) if q[0]>360]
  if r: U.append((x,r[0][0]-0.5));L.append((x,r[0][1]+0.5))
U=np.array(U);L=np.array(L)
pu=np.polyfit(U[:,0],U[:,1],2);pl=np.polyfit(L[:,0],L[:,1],2)
print('upper',pu,'lower',pl)
np.save('fit.npy',np.array([pu,pl]))
