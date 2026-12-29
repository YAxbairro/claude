import cv2,glob,json,numpy as np,sys
C=json.load(open('../an/cenas.json'));bad={}
for f in sorted(glob.glob(sys.argv[1]+'/*.jpg')):
    i=int(f[-8:-4]);a=cv2.imread(f)[:128,1592:1900].astype(int);o=((a.min(2)<212)|((a.max(2)-a.min(2))>24)).mean()
    n=[c[1] for c in C if c[0]<=i][-1]
    if o>.002 and n!='F5':bad.setdefault(n,[]).append((i,round(100*o,1)))
for k,v in bad.items():print(k,v[:14],len(v))
