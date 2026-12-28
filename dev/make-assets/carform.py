# 乗用車の形（計算式）。Car(p) に寸法を入れると、面の式 F と、場所ごとの部品（窓・灯火・溝）が決まる
import numpy as np
from carlib import *
def P2(L):L=np.array(L,float);return L
class Car:
    def __init__(s,p):
        s.p=p;s.l=p['L']/2;s.w=cs(*p['plan']);s.top=cs(*p['top'],k=1);s.sp=cs(*p['side']);s.zf=cs(*p['front']);s.zr=cs(*p['rear']);s.y0=p.get('y0',.17)
        s.R=p['R'];s.Ra=p['R']+p.get('arch',.045);s.ax=(p['wf'],p['wr'])+tuple(p.get('wx',()))
        if 'cab' not in p:s.c=None;return   # 箱型の車
        c=p['cab'];s.wb=cs(*c['wb']);s.rf=cs(*c['roof']);s.c=c;s.wsz=cs(*c['ws']);s.rwz=cs(*c['rw'])
        d=lambda P:np.hypot(1,(P[-1][1]-P[0][1])/(P[-1][0]-P[0][0]));s.kw,s.kr=d(c['ws']),d(c['rw'])
    def wheel(s,y,z):
        r=np.hypot(y-s.R,z-s.ax[0])
        for a in s.ax[1:]:r=np.minimum(r,np.hypot(y-s.R,z-a))
        return r
    def comp(s,x,y,z):   # 面ごとの距離
        p=s.p;a=np.abs(x);r=s.wheel(y,z);hw=p['W']/2
        fl=p.get('flare',.018)*(1-ss(s.Ra+.015,s.Ra+p.get('fw',.10),r))
        S=a-(s.w(z)+s.sp(y)+fl)
        T=y-(s.top(z)-p.get('crown',.05)*(a/.75)**2)
        u=a/hw;Fz=z-(s.zf(y)-p['fx']*np.power(u,p.get('fn',2.4)));B=(s.zr(y)+p['rx']*np.power(u,p.get('rn',2.4)))-z
        for m in p.get('dent',[]):   # くぼみ・ふくらみ（前後の面） ('f'|'r', x,y,半幅,半高,丸み,深さ,ぼけ)
            q=np.sqrt(np.maximum(np.abs(a-m[1])-(m[3]-m[5]),0)**2+np.maximum(np.abs(y-m[2])-(m[4]-m[5]),0)**2)-m[5];k=(1-ss(-m[7],m[7],q))*m[6]
            if m[0]=='f':Fz=Fz+k
            else:B=B+k
        return S,T,Fz,B
    def cab(s,x,y,z):
        c=s.c;a=np.abs(x);h=y-c['y']
        S=(a-(s.wb(z)-c['t']*h-c['tc']*h*np.abs(h)))/np.hypot(1,c['t'])
        W=(z-(s.wsz(y)-c['wx']*(a/.7)**2))/s.kw
        R=((s.rwz(y)+c['rx']*(a/.7)**2)-z)/s.kr
        T=y-(s.rf(z)-c['crown']*(a/.6)**2)
        return S,W,R,T
    def tub(s,x,y,z):
        S,T,A,B=s.comp(x,y,z);p=s.p;e=smax(S,A,p.get('rf',.17));e=smax(e,B,p.get('rr',.14));e=smax(e,T,p.get('rt',.07));return smax(e,s.y0-y,.05)
    def house(s,x,y,z):
        if s.c is None:return x*0+9.
        S,W,R,T=s.cab(x,y,z);c=s.c;e=smax(S,W,c.get('r_ws',.05));e=smax(e,R,c.get('r_rw',.07));e=smax(e,T,c.get('r_rf',.075));return smax(e,c['y']-c.get('dn',.045)-y,.012)
    def body(s,x,y,z):
        e=s.tub(x,y,z) if s.c is None else smin(s.tub(x,y,z),s.house(x,y,z),s.p.get('rj',.025))
        for f,k in s.p.get('pods',[]):e=smin(e,f(np.abs(x),y,z),k)
        return e
    def F(s,x,y,z):
        e=s.body(x,y,z);a=np.abs(x);r=s.wheel(y,z);return smax(e,-smax(r-s.Ra,s.p.get('well',.50)-a,.03),s.p.get('lip',.010))
    # --- 場所ごとの部品 ---
    def zc(s,p,k):   # 屋根側のどの面か（0横 1前窓 2後ろ窓 3屋根）。その面の中ならマイナス。下の車体の上ならプラス
        q=s.cab(*p.T);o=np.max([q[i] for i in range(4) if i!=k],0)-q[k];return np.maximum(o,s.house(*p.T)-s.tub(*p.T))
    def zt(s,p,k):   # 下の車体のどの面か（0横 1上 2前 3後ろ）
        q=s.comp(*p.T);o=np.max([q[i] for i in range(4) if i!=k],0)-q[k];return np.maximum(o,s.tub(*p.T)-s.house(*p.T))
    def dlo(s,p):    # 横の窓のわく
        q=s.cab(*p.T);d=s.p['dlo'];return smax(smax(smax(q[1]+d['a'],q[2]+d['c'],.035),q[3]+d['r'],.035),d['y']-p[:,1],.03)
    def wsg(s,p):q=s.cab(*p.T);d=s.p['wsg'];return smax(smax(q[0]+d['s'],q[3]+d['r'],.04),d['y']-p[:,1]+d.get('b',0)*(p[:,0]/.6)**2,.04)
    def rwg(s,p):q=s.cab(*p.T);d=s.p['rwg'];return smax(smax(q[0]+d['s'],q[3]+d['r'],.05),d['y']-p[:,1],.05)
    def regions(s):   # 上から順に決める： (名前, 中ならマイナスになる式, 色, 材質, 光)
        p=s.p;R=[];X=np.maximum;ab=np.abs;G=lambda n,g,c,m,e=0.,o={}:R.append((n,g,c,m,e,o));K=(.006,.006,.006);PL=(.018,.018,.02);GL=(.02,.024,.028)
        G('奥',lambda q:s.wheel(q[:,1],q[:,2])-s.Ra-.002,(.006,.006,.006),3,0.,dict(h=0));G('底',lambda q:q[:,1]-s.y0-.012,(.008,.008,.008),3,0.,dict(h=0))
        for r in p.get('first',lambda s:[])(s):G(*r)
        if s.c is None:
            for r in p['regs'](s):G(*r)
            G('下',lambda q:q[:,1]-p.get('clad',.25),PL,5,0.,dict(h=0));return R
        sd=lambda q:s.zc(q,0);zb=p['dlo'].get('b',[]);bw=p['dlo'].get('bw',.035)
        gl=lambda q:X(sd(q),s.dlo(q))
        if zb:G('柱',lambda q:X(gl(q)-.012,np.min([ab(q[:,2]-b[0]-b[1]*(q[:,1]-p['dlo']['y']))-bw for b in zb],0)),GL,2.1)
        G('横の窓',gl,GL,2);G('横のふち',lambda q:gl(q)-.013,GL,2.1)
        G('前の窓',lambda q:X(s.zc(q,1),s.wsg(q)),GL,2);G('前のふち',lambda q:X(s.zc(q,1),s.wsg(q)-.020),GL,2.1)
        G('後ろの窓',lambda q:X(s.zc(q,2),s.rwg(q)),GL,2);G('後ろのふち',lambda q:X(s.zc(q,2),s.rwg(q)-.022),GL,2.1)
        for r in p.get('regs',lambda s:[])(s):G(*r)
        if p.get('roofc'):G('屋根の色',lambda q:X(s.house(*q.T)-s.tub(*q.T),p.get('roofy',0)-q[:,1]),p['roofc'],1)
        G('下',lambda q:q[:,1]-p.get('clad',.25),PL,5,0.,dict(h=0))
        return R
    def paint(s,p):   # 下絵用：点の色と材質
        c=np.tile(np.array(s.p.get('col',(.44,.02,.014)),float),(len(p),1));m=np.ones(len(p));left=np.ones(len(p),bool)
        for n,g,k,mm,e,o in s.regions():
            i=left&(g(p)<0);c[i]=k;m[i]=mm;left&=~i
        return c,0,m
# --- 下絵：式の面に光線を当てて、写りこみの出方まで見る ---
def view(F,color,cam,tgt,fov=26,wh=(760,380),far=30,steps=90,bg=(.80,.82,.84)):
    W,H=wh;cam=np.array(cam,float);t=np.array(tgt,float)-cam;t/=np.linalg.norm(t);r=np.cross(t,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,t);k=np.tan(np.radians(fov/2))
    X,Y=np.meshgrid((np.arange(W)+.5)/W*2-1,1-(np.arange(H)+.5)/H*2);D=t+X[...,None]*k*r+Y[...,None]*k*H/W*u;D/=np.linalg.norm(D,axis=2,keepdims=True);D=D.reshape(-1,3)
    lo,hi=np.array([-1.5,-.02,-5.6]),np.array([1.5,4.6,5.6]);iv=1/np.where(np.abs(D)<1e-9,1e-9,D);a=(lo-cam)*iv;b=(hi-cam)*iv;t0=np.minimum(a,b).max(1);t1=np.maximum(a,b).min(1);hit=t1>np.maximum(t0,0)
    T=np.maximum(t0,0);alive=hit.copy();done=np.zeros(len(T),bool)
    for i in range(steps):
        j=np.where(alive)[0]
        if not len(j):break
        p=cam+D[j]*T[j,None];d=F(*p.T);h=d<6e-4;done[j[h]]=True;alive[j[h]]=False;T[j]+=np.maximum(d,4e-4)*.72*(~h);out=T[j]>t1[j];alive[j[out]]=False
    im=np.zeros((W*H,3));gy=cam[1]/np.where(D[:,1]<-1e-4,-D[:,1],1e9);g=D[:,1]<-1e-4;P=cam+D*gy[:,None];sh=np.exp(-(np.maximum(np.abs(P[:,0])-.75,0)/.18)**2-(np.maximum(np.abs(P[:,2])-1.8,0)/.18)**2);im[:]=bg;im[g]=(.34*(1-.8*sh[g]))[:,None]
    j=np.where(done)[0];p=cam+D[j]*T[j,None];n=nrm(grad(F,p));v=-D[j];R=2*(n*v).sum(1,keepdims=True)*n-v
    def env(R):
        e=R[:,1];s=np.where(e>0,.55+.5*np.clip(e,0,1)**.6,.16+.10*np.exp(e*6));s=np.where((e>.0)&(e<.10),.30,s);bx=(np.abs(np.arctan2(R[:,0],R[:,2]))%1.2<.5)&(e>.45)&(e<.8);return np.where(bx,2.2,s)
    c,gl,m=color(p,n);nv=np.clip((n*v).sum(1),0,1);f=.04+.96*(1-nv)**5;f=np.where(m==4,.8,np.where(m==5,f*.35,np.where(m==3,f*.1,f)));dif=c*((.35+.65*np.clip(n[:,1]*.5+.5,0,1))+.7*np.clip(n@np.array([.45,.7,.55]),0,1))[:,None]
    ao=np.ones(len(p))
    for h in(.05,.12,.28):q=p+n*h;ao-=.33*np.clip(1-np.minimum(F(*q.T),q[:,1])/h,0,1)
    im[j]=dif*ao[:,None]*(1-f[:,None])+(env(R)*f*np.clip(ao+.2,0,1))[:,None];im=np.clip(im,0,1.6);im=im/(1+im*.25)*1.2
    return (np.clip(im,0,1).reshape(H,W,3)**(1/2.2)*255).astype(np.uint8)
