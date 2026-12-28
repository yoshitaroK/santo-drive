# 建物の壁の「遠くから見る用」の絵（1枚 = 12.8m 四方、4列×4階、512²）を、mats.py の写真の材質から作る。
# 使い方: python3 -I fac2.py <フォルダ/（mats.npz がある所）> [名前…]   →  f_名前.webp（色） d_名前.webp（白黒 1024²：左上=出っぱり 右上=よごれと陰り 左下=ガラスの所 右下=壁の地の所）
# 窓の位置と大きさは gfx_fac.js の FT と同じ数字にする（近くでは、窓はプログラムが描くので）
import sys,os,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
D=sys.argv[1];S=1024;PM=S/12.8;Q=S//4;O=512
lin=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)**2.2
MT=dict(np.load(D+'mats.npz'))
def noise(r,S,cells,oct=4,ay=1.):
    z=np.zeros((S,S),np.float32);a=1.
    for o in range(oct):
        c=max(2,int(cells*2**o));cy=max(2,int(c*ay));g=r.random((cy,c)).astype(np.float32);g=np.pad(g,((2,2),(2,2)),'wrap');u=cv2.resize(g,(int(S*(c+4)/c),int(S*(cy+4)/cy)),interpolation=cv2.INTER_CUBIC);oy=int(S*2/cy);ox=int(S*2/c);z+=a*(u[oy:oy+S,ox:ox+S]-.5);a*=.5
    return z/1.9
def blur(a,s):p=int(min(S//2,s*3+2));b=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_WRAP);return cv2.GaussianBlur(b,(0,0),s)[p:-p,p:-p]
class F:
    def __init__(s,seed,mat,n,dep=.01,col=None,rough=.85):
        s.r=np.random.default_rng(seed);c=MT[mat+'_c'];h=MT[mat+'_h'];k=c.shape[0]*n   # 写真を n 回くり返して 12.8m にする
        t=lambda a:cv2.resize(np.tile(a,(n,n)+(1,)*(a.ndim-2)),(S,S),interpolation=cv2.INTER_AREA);s.C=t(c).astype(np.float32);s.H=((t(h)-.6)*dep).astype(np.float32)
        if col:s.C*=lin(col)
        s.R=np.full((S,S),rough,np.float32);s.G=np.zeros((S,S),np.float32);s.D=np.zeros((S,S),np.float32);s.W=np.ones((S,S),np.float32)
        gr=cv2.resize(MT['stone_c'][...,1],(S//4,S//4),interpolation=cv2.INTER_AREA);s.gr=np.tile(gr/gr.mean(),(4,4))
    def sl(s,x,y,w,h):x0,y0,x1,y1=[int(round(v)) for v in(x,y,x+w,y+h)];return slice(max(0,y0),min(S,y1)),slice(max(0,x0),min(S,x1))
    def rect(s,x,y,w,h,z=None,col=None,rough=None,glass=0,var=0,bevel=0,wall=0):
        q=s.sl(x,y,w,h)
        if s.H[q].size==0:return
        if z is not None:
            if bevel:yy,xx=np.mgrid[q];d=np.minimum.reduce([xx-x+.5,x+w-xx-.5,yy-y+.5,y+h-yy-.5]);t=np.clip(d/bevel,0,1);s.H[q]=s.H[q]*(1-t)+z*t
            else:s.H[q]=z
        if col is not None:s.C[q]=lin(col)*(1+(s.r.random()-.5)*var)*(1+(s.gr[q]-1)*.35)[...,None];s.W[q]=wall
        if rough is not None:s.R[q]=rough
        s.G[q]=glass
    def mat(s,x,y,w,h,m,n,z=None,k=1.,rough=None):       # ほかの材質を、四角くはる
        q=s.sl(x,y,w,h);c=MT[m+'_c'];t=cv2.resize(np.tile(c,(n,n,1)),(S,S),interpolation=cv2.INTER_AREA);s.C[q]=t[q]*k;s.W[q]=0
        if z is not None:s.H[q]=z
        if rough is not None:s.R[q]=rough
    def glass(s,x,y,w,h,z,fr,ft=4,mv=(),mh=(),mt=None,frough=.45):
        mt=mt or ft;s.rect(x,y,w,h,z+.03,fr,frough);xs=[0]+[v*w for v in mv]+[w];ys=[0]+[v*h for v in mh]+[h]
        for i in range(len(xs)-1):
            for j in range(len(ys)-1):
                a=xs[i]+(ft if i==0 else mt/2);b=xs[i+1]-(ft if i==len(xs)-2 else mt/2);c=ys[j]+(ft if j==0 else mt/2);d=ys[j+1]-(ft if j==len(ys)-2 else mt/2);s.rect(x+a,y+c,b-a,d-c,z,'#10161b',.06,glass=1)
    def drip(s,x,y,w,a=1.):q=s.sl(x,y,w,3);s.D[q]=np.maximum(s.D[q],a)
    def finish(s,name,wear=1.,streak=1.,soot=0.):
        r=s.r;H=s.H;hard=1-s.G;D0=np.zeros((S,S),np.float32);cur=np.zeros(S,np.float32);nx=np.clip(noise(r,S,90,3)[3]*1.6+.55,0,1);nx2=np.clip(noise(r,S,300,2)[5]*2+.6,0,1)
        for p in range(2):
            for y in range(S):cur=np.maximum(cur*.984,s.D[y]*nx*nx2);D0[y]=cur
        low=noise(r,S,3,4);fine=noise(r,S,60,3);vert=noise(r,S,24,3,.15);ao=np.ones((S,S),np.float32)
        for sg,k in((1.5,6.),(4,5.),(10,2.6),(26,1.5)):ao*=1-np.clip((blur(H,sg)-H)*k,0,.6)
        ao=np.clip(ao,.15,1);dirt=np.clip(D0*.50*streak+np.clip(.75-ao,0,1)*.6*wear,0,.75)*hard
        m=(1+.16*low*wear+.08*fine*wear+.12*vert*streak)*(1-dirt)*(ao*.75+.25)            # よごれと陰り（近くの絵にもかける）
        if soot:m*=1-soot*np.clip(low+.2,0,1)
        C=s.C*np.where(s.G>.5,1.,m)[...,None]+(np.array([.050,.046,.040],np.float32)*(dirt*(ao*.75+.25))[...,None]);C=np.clip(C,.003,.92)
        dn=lambda a:cv2.resize(a,(O,O),interpolation=cv2.INTER_AREA)
        w=(s.W>.5)&(s.G<.5);print(name,'よごれの平均',round(float(m[w].mean()),3),'壁の色の平均',np.round(C[w].mean(0),3))  # DBG
        cv2.imwrite(D+f'f_{name}.webp',(dn(C)**(1/2.2)*255+.5).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,80])
        hb=np.clip((np.maximum(H,-.02)+.04)/.24,0,1);d=np.vstack([np.hstack([dn(hb),dn(np.clip(m/1.25,0,1))]),np.hstack([dn(s.G),dn(s.W)])]);cv2.imwrite(D+f'd_{name}.webp',(d*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
        gy,gx=np.gradient(H*PM);n=np.dstack([-gx,-gy,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True);L=np.array([-.5,-.62,.6]);L=L/np.linalg.norm(L);v=C*(np.clip(n@L,0,1)*2.2+.8)[...,None];v=np.where(s.G[...,None]>.5,np.array([.09,.13,.18]),v)
        return(np.clip(v,0,1)**(1/2.2)*255).astype(np.uint8)
def win(f,x,y,w,h,z,fr,ft,mv,mh,mt,rail=0):
    f.glass(x,y,w,h,z,fr,ft,mv,mh,mt)
    if rail:f.rect(x,y+h/2-3,w,6,z+.04,fr,.45)
    f.W[f.sl(x,y,w,h)]=1
ST='#d3cab6'
def brick(n,mat,rep,seed,lint):
    f=F(seed,mat,rep,.010)
    for k in range(4):
        for b in range(4):
            w,h=105,169;x,y=b*Q+Q/2-w/2,k*Q+42;win(f,x,y,w,h,-.18,'#e9e6de',4.5,(1/3,2/3),(.25,.5,.75),1.8,1)
            if lint=='stone':f.rect(x-20,y-30,w+40,27,.022,ST,.85,bevel=2);f.rect(x+w/2-10,y-36,20,34,.05,ST,.85,bevel=2)
            else:
                for i in range(18):
                    a=(i-8.5)/18;q=f.sl(x-14+i*(w+28)/18+.8,y-31,(w+28)/18-1.6,29);f.C[q]=lin(['#a1543f','#94503d','#ab6350'][i%3])*(1+f.r.uniform(-.12,.12));f.H[q]=.014;f.W[q]=0
            f.rect(x-14,y+h,w+28,11,.09,ST,.8,bevel=3);f.drip(x-14,y+h+11,w+28,1.)
        if k==3:f.rect(0,k*Q+226,S,16,.06,ST,.85,bevel=4);f.drip(0,k*Q+242,S,.7)
    f.rect(Q*2-6,0,10,S,.10,'#1f2124',.5,bevel=4);return f.finish(n,1.2,1.2,.18)
def stucco(n):
    f=F(8,'plaster',5,.003,'#fffaf0',.75)
    if 1:                                            # 目地
        for k in range(12):f.H[int(k*S/12):int(k*S/12)+2]-=.008;f.C[int(k*S/12):int(k*S/12)+2]*=.80
    for k in range(4):
        for b in range(4):
            w,h=100,164;x,y=b*Q+Q/2-w/2,k*Q+50;f.rect(x-16,y-14,w+32,h+18,.035,'#e9e3d5',.75,bevel=3);win(f,x,y,w,h,-.16,'#f1efe9',4.5,(1/3,2/3),(.25,.5,.75),1.8,1)
            f.rect(x-26,y-30,w+52,14,.13,'#ebe5d8',.75,bevel=4);f.rect(x-20,y-18,w+40,6,.07,'#e2dbcc',.75,bevel=2);f.drip(x-22,y-12,w+44,.5)
            if k%2:
                f.rect(x-24,y+112,w+48,3,.16,'#17191b',.4);f.rect(x-24,y+h-2,w+48,4,.16,'#17191b',.4)
                for i in range(15):f.rect(x-22+i*(w+44)/14-1,y+114,2,h-114,.15,'#17191b',.4)
            f.rect(x-14,y+h,w+28,10,.09,'#e1dacb',.75,bevel=3);f.drip(x-14,y+h+10,w+28,1.)
        f.rect(0,k*Q+232,S,12,.10,'#e9e3d5',.75,bevel=4);f.rect(0,k*Q+243,S,7,.05,'#dfd8c8',.75,bevel=2);f.drip(0,k*Q+250,S,.8)
    return f.finish(n,1.,1.2)
def stone(n,arch):
    f=F(9+arch,'ashlar',5,.008,None,.82);T='#d8d0be'
    for k in range(4):
        for b in range(4):
            w,h=(104,150) if arch else (104,168);x,y=b*Q+Q/2-w/2,k*Q+(66 if arch else 48)
            if arch:
                yy,xx=np.mgrid[0:S,0:S];R0=w/2;dd=np.hypot(xx+.5-(x+R0),yy+.5-y);top=yy<y;ring=(dd<R0+18)&top;f.H[ring]=.05;f.C[ring]=lin(T);f.W[ring]=0;f.rect(x-18,y,18,h,.05,T,.8);f.rect(x+w,y,18,h,.05,T,.8)
                hole=(dd<R0)&top;f.H[hole]=-.2;f.C[hole]=lin('#10161b');f.R[hole]=.06;f.G[hole]=1;fr=((dd>R0-5)&(dd<R0)&top)|((np.abs(xx+.5-(x+R0))<2.)&hole);f.H[fr]=-.16;f.C[fr]=lin('#5a544a');f.G[fr]=0;f.R[fr]=.5;f.W[hole]=1
                win(f,x,y,w,h,-.2,'#5a544a',4.5,(.5,),(.5,),3);f.rect(x+R0-11,y-R0-14,22,20,.09,T,.8,bevel=3)
            else:f.rect(x-16,y-12,w+32,h+14,.04,T,.8,bevel=3);win(f,x,y,w,h,-.21,'#4f493f',4.5,(.5,),(1/3,2/3),3);f.rect(x-20,y-22,w+40,11,.10,T,.8,bevel=3)
            f.rect(x-20,y+h,w+40,12,.10,T,.8,bevel=3);f.drip(x-18,y+h+12,w+36,1.)
            if not arch:
                yy,xx=np.mgrid[0:S,0:S];dx=((xx+.5-b*Q+S/2)%S)-S/2;p=np.abs(dx)<26;prof=np.sqrt(np.clip(1-(dx/27)**2,0,1))*.16;f.H[p]=prof[p];f.C[p]=lin(T)*(1+(f.gr[p]-1)*.35)[...,None];f.G[p]=0;f.R[p]=.8;f.W[p]=0
        if arch:f.rect(0,k*Q+238,S,12,.08,T,.8,bevel=4);f.drip(0,k*Q+250,S,.8)
    if not arch:f.rect(0,S-26,S,18,.2,T,.8,bevel=5);f.rect(0,S-8,S,8,.1,'#cfc6b3',.8);f.drip(0,2,S,.7)
    return f.finish(n,1.,1.1)
def punch(n):
    f=F(4,'conc',4,.004,None,.85)
    for k in range(4):
        for b in range(4):
            for o in(0,1):
                w,h=90,132;x,y=b*Q+o*128+64-w/2,k*Q+62;win(f,x,y,w,h,-.2,'#6d7073',4,(.5,),(),4);f.rect(x-5,y+h,w+10,7,.05,'#a9a69d',.8,bevel=2);f.drip(x-5,y+h+7,w+10,1.)
            if f.r.random()<.4:f.rect(b*Q+120,k*Q+176,16,6,.05,'#8f9294',.4)
    return f.finish(n,1.3,1.4)
def tile(n):
    f=F(5,'tile2',6,.005,None,.42)
    for k in range(4):
        for b in range(4):
            w,h=188,140;x,y=b*Q+34,k*Q+54;win(f,x,y,w,h,-.18,'#3a3633',4.5,(.5,),(),5);f.rect(x-8,y+h,w+16,9,.06,'#96806f',.7,bevel=2);f.drip(x-8,y+h+9,w+16,.9)
        f.rect(0,k*Q,S,9,.03,'#80604f',.7,bevel=2)
    return f.finish(n,1.,1.1)
def ribbon(n):
    f=F(1,'tile1',6,.004,'#f2f2ee',.5)
    for k in range(4):
        y=k*Q;f.rect(0,y+58,S,150,-.10,'#4a4d50',.5)
        for b in range(8):f.glass(b*128+3,y+60,122,146,-.16,'#8d9194',3.5,(),(.26,))
        f.rect(0,y+206,S,8,.05,'#b9bab6',.5,bevel=2);f.drip(0,y+214,S,.8);f.rect(0,y+50,S,8,.04,'#b3b4b0',.5,bevel=2)
    return f.finish(n,.9,1.1)
def glass(n):
    f=F(3,'stone',5,.0,'#3a444c',.3);f.W[:]=0
    for k in range(4):
        for b in range(8):x,y=b*128,k*Q;f.rect(x,y,128,66,-.02,'#1e2a33',.12);f.glass(x+2,y+66,124,188,-.03,'#7b858c',2.5,(),(),frough=.3);f.rect(x-3,y,6,Q,.10,'#98a1a7',.3)
        f.rect(0,k*Q+62,S,6,.06,'#98a1a7',.3);f.rect(0,k*Q-2,S,5,.06,'#98a1a7',.3)
    return f.finish(n,.4,.5)
def balcony(n):
    f=F(2,'tile1',6,.004,'#dccdb4',.8)
    for k in range(4):
        for b in range(4):
            x,y=b*Q,k*Q;r=f.r;f.rect(x+12,y+10,Q-24,Q-26,-.34,'#a89c8a',.9);f.rect(x+12,y+10,Q-24,12,-.30,'#cfc8bb',.9);f.glass(x+32,y+52,192,184,-.32,'#5a544c',4,(.25,.5,.75))
            t=(b+k)%3;f.W[f.sl(x+12,y+10,Q-24,Q-26)]=1
            if t==0:f.rect(x+6,y+142,Q-12,92,.02,'#ddd3c1',.85,bevel=2)
            elif t==1:f.rect(x+6,y+142,Q-12,92,.02,'#b9c4c2',.3,bevel=2);f.rect(x+6,y+142,Q-12,5,.05,'#8b8f92',.35);f.rect(x+6,y+229,Q-12,5,.05,'#8b8f92',.35)
            else:
                f.rect(x+6,y+142,Q-12,5,.05,'#8b8f92',.35)
                for i in range(20):f.rect(x+10+i*12,y+148,3,82,0.,'#8b8f92',.35)
            f.rect(x+4,y+230,Q-8,12,.05,'#cbc1ae',.9,bevel=2);f.drip(x+4,y+242,Q-8,.9)
    return f.finish(n,1.,1.)
def siding(n):                                       # 日本の家の外壁
    f=F(12,'siding',6,.006,None,.7)
    for k in range(4):
        for b in range(4):
            w,h=134,92;x,y=b*Q+Q/2-w/2,k*Q+70;f.rect(x-5,y-5,w+10,h+10,.02,'#c9c9c4',.5,bevel=2);win(f,x,y,w,h,-.09,'#d6d7d5',4.5,(.5,),(),5);f.drip(x-5,y+h+5,w+10,.9)
        f.rect(0,k*Q+246,S,8,.02,'#b7b2a6',.7,bevel=2)
    return f.finish(n,1.,1.2)
def lane(n):                                         # 上海風の路地：上から2段は灰色れんがの長屋（2階・1階）、下の2段は低いアパート
    f=F(21,'grey',5,.010,None,.88);RD='#96503c';ST2='#c9beaa'
    h=S//2;p=F(22,'plaster',5,.003,'#dccba8',.85);f.C[h:]=p.C[h:];f.H[h:]=p.H[h:]
    def red(y0,y1,x0=0,x1=S):                          # 同じ積み方のまま、赤いれんがの段
        q=f.sl(x0,y0,x1-x0,y1-y0);l=f.C[q].mean(2,keepdims=True)/f.C[:h].mean();f.C[q]=lin(RD)*np.clip(l,.5,1.6)
    Y=lambda k,v:k*Q+(1-v)*Q
    red(Y(0,.93),Y(0,.865));red(Y(0,.225),Y(0,.19));red(Y(1,.97),Y(1,.905));red(Y(1,.80),Y(1,.765))
    for b in range(4):
        X=lambda v:b*Q+v*Q
        for(x0,x1,mv)in(((.08,.47,(.5,)),(.53,.92,(.5,)))if b%2==0 else((.10,.87,(.25,.5,.75)),)):
            red(Y(0,.87),Y(0,.82),X(x0-.03),X(x1+.03));win(f,X(x0),Y(0,.82),(x1-x0)*Q,.57*Q,-.12,'#6f3626',5,mv,(1/3,2/3),3);f.rect(X(x0-.03),Y(0,.25),(x1-x0+.06)*Q,.025*Q,.05,ST2,.85,bevel=2);f.drip(X(x0-.03),Y(0,.22),(x1-x0+.06)*Q,.9)
        if b%2==0:
            f.rect(X(.18),Y(1,.93),.64*Q,.855*Q,.08,ST2,.85,bevel=3);f.rect(X(.14),Y(1,.96),.72*Q,.045*Q,.14,ST2,.85,bevel=3);f.rect(X(.275),Y(1,.735),.45*Q,.66*Q,-.1,'#4a1512' if b==0 else '#171412',.4)
            for a in(.47,.53):f.rect(X(a)-3,Y(1,.38),6,6,-.05,'#b08a3c',.35)
            f.rect(X(.5)-1,Y(1,.735),2,.66*Q,-.12,'#0c0908',.5);f.W[f.sl(X(.275),Y(1,.735),.45*Q,.66*Q)]=1
        else:
            win(f,X(.21),Y(1,.765),.58*Q,.455*Q,-.12,'#6f3626',5,(1/3,2/3),(),3);f.rect(X(.17),Y(1,.31),.66*Q,.03*Q,.07,ST2,.85,bevel=2);f.drip(X(.17),Y(1,.28),.66*Q,1.);f.rect(X(.84),Y(1,.52),.09*Q,.16*Q,.1,'#a5aaad',.4,bevel=2)
    f.rect(0,Y(1,.075),S,.075*Q,.04,'#8d877d',.9,bevel=2)
    for k in(2,3):
        for b in range(4):
            X=lambda v:b*Q+v*Q
            win(f,X(.08),Y(k,.78),.43*Q,.545*Q,-.12,'#c3c8ca',5,(.5,),(.25,),4);win(f,X(.66),Y(k,.70),.225*Q,.36*Q,-.12,'#c3c8ca',5,(),(.5,),4)
            f.rect(X(.06),Y(k,.235),.47*Q,.025*Q,.07,'#c9bfa8',.85,bevel=2);f.drip(X(.06),Y(k,.21),.47*Q,1.);f.drip(X(.65),Y(k,.33),.24*Q,.6)
            if(b*5+k*3)%4<2:f.rect(X(.61),Y(k,.29),.25*Q,.17*Q,.2,'#d2d2cc',.5,bevel=3)
        f.rect(0,Y(k,.985),S,.03*Q,.03,'#bfb193',.85,bevel=2)
    return f.finish(n,1.2,1.3)
J={'lane':(lane,'lane'),'brick':(brick,'brick','red',5,6,'stone'),'stock':(brick,'stock','stock',6,7,'arch'),'stucco':(stucco,'stucco'),'stone':(stone,'stone',0),'arch':(stone,'arch',1),'punch':(punch,'punch'),'tile':(tile,'tile'),'ribbon':(ribbon,'ribbon'),'glass':(glass,'glass'),'balcony':(balcony,'balcony'),'siding':(siding,'siding')}
def run(k):j=J[k];return j[0](*j[1:])
if __name__=='__main__':
    L=sys.argv[2:] or list(J)
    with ProcessPoolExecutor(3) as p:R=list(p.map(run,L))
    c=min(4,len(R));R=[cv2.resize(i,(480,480),interpolation=cv2.INTER_AREA) for i in R]+[np.zeros((480,480,3),np.uint8)]*((-len(R))%c);cv2.imwrite(D+'prev_fac.jpg',np.vstack([np.hstack(R[i:i+c]) for i in range(0,len(R),c)])[...,::-1],[1,92]);print(sum(os.path.getsize(D+f'{a}_{k}.webp') for k in L for a in 'fd'))
