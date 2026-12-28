import numpy as np,cv2,json,sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from packz import *
def ped_pack(D):   # D=[(三角形の番号, 絵の場所0..1, 点→体の点の番号, コマごとの位置m*16000)]。前の2コマから先を読み、ずれだけをしまう
    z=b'';K=[]
    for I,uv,W,R in D:
        n=len(uv);I,od=firstuse(tipsify(I,n),n);uv,W=uv[od],W[od];W,wo=firstuse(W,R.shape[1]);R=np.asarray(R)[:,wo].astype(int);K.append(dict(v=len(uv),t=len(I)//3,f=len(R),w=R.shape[1]));U=np.round(np.clip(uv,0,1)*16383);z+=ix(I)+ix(W)+d16(U[:,0])+d16(U[:,1])
        for f in range(len(R)):
            q=R[f]-(0 if f==0 else R[0] if f==1 else 2*R[f-1]-R[f-2])
            for j in range(3):z+=d16(q[:,j])
    return K,len(z),squeeze(z)
S='/work/res/ped/';O=sys.argv[1];CW,CH=768,512;C,R=4,2
AT=np.zeros((CH*R,CW*C,4),np.uint8);D=[]
for k in range(8):
    z=np.load(S+f'k{k}.npz');a=np.load(S+f'a{k}.npy');cx,cy=k%C,k//C;AT[cy*CH:(cy+1)*CH,cx*CW:(cx+1)*CW]=a
    I,uv,W,fr=z['I'],z['uv'].copy(),z['W'],z['fr']
    uv[:,0]=(cx+uv[:,0])/C;uv[:,1]=1-(cy+1-uv[:,1])/R
    D.append((I,uv,W,np.round(np.clip(fr*16000,-32767,32767))))
K,n,b=ped_pack(D)
from PIL import Image
AT[...,:3]=cv2.cvtColor(AT[...,:3],cv2.COLOR_BGR2RGB)
Image.fromarray(AT).save(O+'/ped.webp',quality=82,method=6,alpha_quality=60)
json.dump({'k':K,'size':n},open(O+'/peds.json','w'));open(O+'/peds.bin','wb').write(b);print(K,len(b));cv2.imwrite(S+'../../at.jpg',cv2.resize(AT[...,2::-1],(1536,512)))
