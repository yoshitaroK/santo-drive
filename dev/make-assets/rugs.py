# バルカのじゅうたんの絵（織り目つき）。 python3 -I rugs.py <出力フォルダー> → rugA0.png … rugA5.png（768×1152）、cushA0〜3.png（座ぶとん 384×384）
# すべて計算で描いた、架空のもよう
import sys,numpy as np
from PIL import Image
OUT=sys.argv[1];R=np.random.default_rng(7)
def lin(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],float)/255
PAL=[['#7f1d1a','#e4c78c','#1d3f5c','#c9762c','#2b1a16'],['#1c3a5a','#d9b063','#8a231f','#ead9b0','#101c2a'],['#5c1f33','#efd9a6','#c07a28','#2d5a55','#1f0d14'],['#9a4a1e','#f0dcae','#2b5a5a','#7a1f1a','#2a170c'],['#23504a','#e8cf94','#9a2f22','#d88c34','#0e2420'],['#c0a06a','#7a2420','#2a4a68','#f2e6c8','#3a2415']]
def dia(X,Y,cx,cy,a,b):return np.abs(X-cx)/a+np.abs(Y-cy)/b
def rug(i,W=96,H=144):
    c=[lin(h) for h in PAL[i]];Y,X=np.mgrid[0:H,0:W].astype(float);X+=.5;Y+=.5;I=np.zeros((H,W),int);cx,cy=W/2,H/2
    d=np.minimum(np.minimum(X,W-X),np.minimum(Y,H-Y))
    I[:]=0
    if i in(0,3):   # たてに3つの大きなひし形
        for k in(-1,0,1):
            q=dia(X,Y,cx,cy+k*38,27,22);I[q<1]=2;I[q<.86]=1;I[q<.74]=4;I[q<.68]=3;I[q<.46]=1;I[q<.36]=2;I[q<.18]=1
            for sx in(-1,1):
                q=dia(X,Y,cx+sx*26,cy+k*38+19,9,8);I[q<1]=1;I[q<.62]=3;I[q<.3]=4
    elif i in(1,4):   # まんなかのかざりと、すみの三角
        q=dia(X,Y,cx,cy,34,52);st=(np.floor((X+Y)/3)%2==0)
        I[q<1]=3;I[q<.94]=0;I[q<.80]=2;I[(q<.80)&(q>.72)&st]=1;I[q<.60]=1;I[q<.52]=0;I[q<.36]=3;I[q<.22]=2;I[q<.10]=1
        for sx in(0,1):
            for sy in(0,1):
                q=(np.abs(X-sx*W)+np.abs(Y-sy*H)*.9);I[(q<44)]=2;I[(q<40)]=3;I[(q<34)]=2;I[(q<26)&st]=1
        for k in range(-5,6):
            for sx in(-1,1):
                q=dia(X,Y,cx+sx*30,cy+k*11,3.6,3.6);I[(q<1)&(I==0)]=3
    else:   # 小さなひし形をならべた、しま
        ry=np.floor(Y/16).astype(int);u=(X+(ry%2)*8)%16-8;v=Y%16-8;q=np.abs(u)/8+np.abs(v)/8;t=(np.floor((X+(ry%2)*8)/16).astype(int)+ry)%3
        I[q<.95]=1;I[(q<.74)&(t==0)]=2;I[(q<.74)&(t==1)]=3;I[(q<.74)&(t==2)]=0;I[q<.36]=1;I[q<.20]=4;I[(Y%48<3)]=4
    # ふち
    for a,b,k in((0,2,4),(2,4,1),(4,13,2),(13,15,1),(15,16.5,4)):I[(d>=a)&(d<b)]=k
    al=np.where(np.minimum(X,W-X)<np.minimum(Y,H-Y),Y,X);m=(d>=4)&(d<13);u=(al%12)-6;q=np.abs(u)/6+np.abs(d-8.5)/4.5;I[m&(q<.95)]=0;I[m&(q<.62)]=1;I[m&(q<.32)]=3
    C=np.stack(c)[I];C*=(1+.10*(R.random((H,1))-.5)+.06*(R.random((H,W))-.5))[...,None];n=np.asarray(Image.fromarray((R.random((9,6))*255).astype(np.uint8)).resize((W,H),Image.BICUBIC),float)/255;C*=(.86+.24*n)[...,None]
    q=8;C=np.repeat(np.repeat(C,q,0),q,1);yy,xx=np.mgrid[0:H*q,0:W*q];wv=.80+.20*np.abs(np.sin((yy+.5)/q*np.pi*2))*(.8+.2*np.sin((xx+(yy//(q//2)%2)*q/2)/q*np.pi*2));C*=wv[...,None]
    fr=26;F=np.zeros((fr,W*q,3))+lin('#e9dcbb')*.8;xs=np.arange(W*q);g=(.55+.45*np.abs(np.sin(xs/q*np.pi)))[None,:,None];F=F*g*(.8+.2*R.random((fr,W*q,1)))
    return np.concatenate([F,C[fr:-fr],F])
for i in range(6):Image.fromarray((np.clip(rug(i),0,1)*255).astype(np.uint8)).save(f'{OUT}/rugA{i}.png')
for i in range(4):
    a=rug([2,5,2,5][i] if i<2 else [0,4][i-2]);h,w=a.shape[:2];k=min(h,w)//2;y=h//2-k//1+0;Image.fromarray((np.clip(a[h//2-k//2*2+0:h//2+k//2*2,w//2-k:w//2+k],0,1)*255).astype(np.uint8)).resize((384,384),Image.LANCZOS).save(f'{OUT}/cushA{i}.png')
