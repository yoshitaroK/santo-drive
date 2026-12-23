# 絵をまとめて1枚にする: sheet.py 出力 列数 1枚の幅  絵 名前  絵 名前 ...
import sys,cv2,numpy as np
out,cols,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);A=sys.argv[4:];T=[]
for f,n in zip(A[::2],A[1::2]):
    i=cv2.imread(f);H=round(W*i.shape[0]/i.shape[1]);i=cv2.resize(i,(W,H),interpolation=cv2.INTER_AREA)
    if n:
        cv2.rectangle(i,(0,0),(9*len(n)+10,18),(0,0,0),-1);cv2.putText(i,n,(4,13),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1,cv2.LINE_AA)
    T.append(i)
R=[]
for k in range(0,len(T),cols):
    r=T[k:k+cols];h=max(x.shape[0] for x in r);r=[np.vstack([x,np.zeros((h-x.shape[0],W,3),np.uint8)]) for x in r]
    while len(r)<cols:r.append(np.zeros((h,W,3),np.uint8))
    R.append(np.hstack(r))
cv2.imwrite(out,np.vstack(R),[1,90])
