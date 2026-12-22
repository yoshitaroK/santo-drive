# mountains.c の結果を、ゲームで使う2枚の絵（mtA=色と形、mtB=朝夕夜の光と距離）にする。  python3 -I mountains.py out.raw assetsフォルダ 見本.jpg
import cv2,numpy as np,sys
W,H=8192,400;E0,E1=-.35,11.65
o=np.fromfile(sys.argv[1],np.float32).reshape(H,W,9);c=o[...,8:9]
def dn(a): return a.reshape(H//2,2,W//2,2,-1).mean((1,3))
k=dn(c);kk=np.maximum(k,1e-4);C=dn(o[...,:3]*c)/kk;S=dn(o[...,3:6]*c)/kk;ao=dn(o[...,6:7]*c)/kk;D=dn(o[...,7:8]*c)/kk
# 形の外側へ色を広げて、ふちに黒が出ないようにする
def fill(a):
    a=a.copy();m=k[...,0]>.02
    for y in range(H//2-1,-1,-1):
        z=~m[y]
        if y<H//2-1:a[y][z]=a[y+1][z]
    return a
C,S,ao,D=map(fill,(C,S,ao,D))
C=C*np.sqrt(np.clip(ao,.05,1));S=S*1.0
enc=lambda a:(np.clip(a,0,1)*255+.5).astype(np.uint8)
A=np.dstack([enc(C**(1/2.2))[...,::-1],enc(k)]);B=np.dstack([enc(np.sqrt(np.clip(S,0,1)))[...,::-1],enc(.35+.65*(D-3000)/21000)])
# 下の1/3はほとんど山すそ。上下は 200 行のまま使う
cv2.imwrite(sys.argv[2]+'/mtA.webp',A,[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite(sys.argv[2]+'/mtB.webp',B,[cv2.IMWRITE_WEBP_QUALITY,86])
if len(sys.argv)>3:
    r=[]
    for t,(sun,amb,hz,kz) in enumerate([((13.4,11.9,8.6),(1.5,2.1,3.1),(.95,1.25,1.65),1/16000),((11.5,5.2,1.7),(.9,.95,1.35),(1.15,.85,.95),1/14000)]):
        L=C*(S[...,t:t+1]*np.array(sun)+np.sqrt(ao)*np.array(amb))/np.pi;f=1-np.exp(-D*kz*1.0);L=L*(1-f)+np.array(hz)*f*.55;sky=np.array([.55,.8,1.2] if t==0 else [.75,.62,.8]);L=L*k+sky*(1-k);im=(np.clip(L/(1+L)*1.25,0,1)**(1/2.2)*255).astype(np.uint8)[...,::-1]
        im=np.hstack([im[:,2048:],im[:,:2048]]);r+=[im[:,1100-1024+300:1100-1024+300+1700],im[:,1700-1024+300:1700-1024+300+1700]]
    cv2.imwrite(sys.argv[3],np.vstack(r))
