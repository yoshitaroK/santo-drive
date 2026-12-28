# 空の写真（Poly Haven の「空だけ」の360°写真）を、ゲーム用の絵と光のデータにする
# 使い方： WORK=作業用フォルダ python3 -I sky2.py <出す場所> [m e n]
import cv2,json,numpy as np,os,sys
B=os.environ.get('WORK','.')+'/ph/';O=sys.argv[1];K=sys.argv[2:] or list('men')
W,H=5120,1024;KV=.6   # 絵の大きさ。縦は、地平線に近いほど細かい（v=e*(1+KV-KV*e)、e=高さ/90度）
# 名前、ゲームの太陽の方角、写真の太陽の高さ→ゲームの高さ、まぶしい所の上限（平均の何倍まで）
A={'m':('kloofendal_48d_partly_cloudy_puresky_8k',166.,42.,99.0,2.0),'e':('kloppenheim_06_puresky_8k',-104.,8.2,99.4,2.4),'n':('kloppenheim_07_puresky_8k',150.,41.5,99.7,1.6)}
FIX={'m':((.86,1.10,1.02),(.90,1.0,1.06),7.,1.),'e':((.94,1.03,1.03),(1.10,.98,.88),6.,1.),'n':((.92,1.0,1.06),(1.,1.,1.),6.,1.35)}
Y=np.array([.2126,.7152,.0722],np.float32)
def basis(x,y,z):return[0.282095+0*x,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)]
for k in K:
    n,Az,elT,pc,cap_=A[k];a=cv2.imread(B+n+'/a.hdr',cv2.IMREAD_UNCHANGED)[...,::-1].astype(np.float32);h0,w0=a.shape[:2]
    L=a@Y;b=cv2.GaussianBlur(np.minimum(L[:h0//2],1e5),(0,0),6);iy,ix=np.unravel_index(np.argmax(b),b.shape);el0=90-(iy+.5)/h0*180
    a=np.roll(a,w0//2-ix,1)[:h0//2+2]
    # 高さの並べかえ：ゲームの高さ el の所に、写真のどの高さを置くか
    v=(np.arange(H)+.5)/H;e=((1+KV)-np.sqrt((1+KV)**2-4*KV*v))/(2*KV)*90   # v=e(1+K-Ke) を解いた e（0=地平線）
    g=lambda t:np.where(t<elT,t*el0/elT,el0+(t-elT)*(90-el0)/(90-elT))
    src=np.maximum(g(e),.12);yy=((90-src)/180*h0-.5).astype(np.float32);xx=((np.arange(W)+.5)/W*w0-.5).astype(np.float32)
    # 縮めるので、先に少しぼかしてから拾う
    s=max(w0/W,1);a2=cv2.GaussianBlur(np.concatenate([a[:,-16:],a,a[:,:16]],1),(0,0),.42*s)
    up=cv2.remap(a2,np.tile(xx+16,(H,1)),np.tile(yy[:,None],(1,W)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);up=np.maximum(up,0)[::-1]   # 上が天頂
    e=e[::-1];de=np.gradient(e)*-1*np.pi/180;dw=(np.cos(np.radians(e))*de*(2*np.pi/W))[:,None]*np.ones(W,np.float32)
    # 色を整える：むらさきがかった青を直し、地平線のもやを青白くする
    f=FIX[k];bl=np.clip((up[...,2]-up[...,0])/np.maximum(up[...,2],1e-6),0,1);t=np.clip((bl-.08)/.42,0,1);t=(t*t*(3-2*t))[...,None];lo=np.exp(-e/f[2])[:,None,None]
    up=up*(1+(np.array(f[0],np.float32)-1)*t)*(1+(np.array(f[1],np.float32)-1)*lo);up=up.astype(np.float32)
    if f[3]!=1:l=up@Y;m0=np.exp((np.log(l+1e-9)*dw).sum()/dw.sum());up*=((l/m0)**(f[3]-1))[...,None].astype(np.float32)   # 明暗の差を広げる
    lum=up@Y;cap=np.percentile(lum,pc)*cap_;sm=cap*(1-np.exp(-lum/cap))/np.maximum(lum,1e-9)*np.where(lum>0,1,0)   # まぶしい所をなだらかに丸める
    soft=up*sm[...,None];mean=(soft@Y*dw).sum()/dw.sum();Es=((up-soft)*dw[...,None]).sum((0,1))/mean;soft/=mean
    # 光の向きと色（球面調和関数）
    q=8;hh,ww=H//q,W//q;t=cv2.resize(soft,(ww,hh),interpolation=cv2.INTER_AREA);w=cv2.resize(dw.astype(np.float32),(ww,hh),interpolation=cv2.INTER_AREA)*q*q;E=np.radians(cv2.resize(e[:,None].astype(np.float32),(1,hh),interpolation=cv2.INTER_AREA));az=((np.arange(ww)+.5)/ww-.5)*2*np.pi+np.radians(Az)
    y=np.sin(E)*np.ones(ww);c=np.cos(E);x=c*np.sin(az);z=-c*np.cos(az);Esky=(t*(w*y)[...,None]).sum((0,1));sh=np.array([[(t[...,j]*w*bb).sum() for j in range(3)] for bb in basis(x,y,z)])
    enc=np.clip(soft/4/(1+soft/4),0,1)**(1/2.2);im=np.clip(enc*255+np.random.default_rng(1).uniform(-.5,.5,enc.shape),0,255).astype(np.uint8)
    cv2.imwrite(f'{O}/sky_{k}.png',im[...,::-1])
    json.dump(dict(az=Az,el=float(elT),Es=[float(i) for i in Es],Esky=[float(i) for i in Esky],sh=sh.tolist()),open(f'{O}/sky_{k}.json','w'))
    hz=soft[(e>1)&(e<6)].mean((0,1));print(k,n,'写真の太陽',round(el0,1),'→',elT,'太陽の光',Es.round(2),'空の光',Esky.round(2),'地平線の色',hz.round(2),'天頂',soft[e>60].mean((0,1)).round(2),flush=True)
