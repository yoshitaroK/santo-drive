# 乗用車に共通の部品（灯火・格子・ドアの線など）を、寸法の表から作る
import numpy as np
from carlib import *
CR=(.60,.61,.63);BK=(.004,.004,.004);PL=(.018,.018,.02);GL=(.02,.024,.028)
def bx(x0,y0,x1,y1,r=.01):return rpoly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],r)
def std(o):
    kf,kr=o.get('kf',.6),o.get('kr',.6)
    def regs(s):
        l=s.l;X=np.maximum;ab=np.abs;ax=lambda q:ab(q[:,0]);zs=lambda q:s.zt(q,0);zt=lambda q:s.zt(q,1);front=lambda q:l-.62-q[:,2];rear=lambda q:q[:,2]+l-.60;w=o.get('lw',.0036)
        sf=lambda q:ax(q)+kf*(l-q[:,2]);sr=lambda q:ax(q)+kr*(q[:,2]+l);L=[]
        ln=lambda n,zone,d,w=w:L.append((n,lambda q:X(zone(q),ab(d(q))-w),BK,3,0,dict(pre=[d],h=.004)))
        def lamp(n,zone,u,P,r,pic,ty,rim,uvb,h=.0016):   # P=(s,y) の形、uvb=絵の範囲 (s0,y0,s1,y1)
            f=rpoly(P,r);g=lambda q:X(zone(q),f(u(q),q[:,1]));L.append((n,g,(1,1,1),8,float(ty),dict(h=h,pic=pic,uv=lambda q:np.stack([(u(q)-uvb[0])/(uvb[2]-uvb[0]),(q[:,1]-uvb[1])/(uvb[3]-uvb[1])],1))))
            if rim:L.append((n+'のふち',lambda q:g(q)-rim[0],rim[1],rim[2],rim[3] if len(rim)>3 else 0,dict(h=.0025)))
        for i,h in enumerate(o.get('head',[])):lamp('前の灯火%d'%i,front,sf,*h[:3],1,h[3],h[4])
        for i,h in enumerate(o.get('tail',[])):lamp('後ろの灯火%d'%i,rear,sr,*h[:3],2,h[3],h[4])
        for i,(P,r,pic,rim,uvb) in enumerate(o.get('gr',[])):
            f=rpoly(P,r);g=lambda q,f=f:X(front(q),f(q[:,0],q[:,1]))
            if pic:L.append(('格子%d'%i,g,(1,1,1),8,0.,dict(h=.0025,pic=pic,uv=lambda q,b=uvb:np.stack([(q[:,0]-b[0])/(b[2]-b[0]),(q[:,1]-b[1])/(b[3]-b[1])],1))))
            else:L.append(('格子%d'%i,g,BK,5,0,dict(h=.0025)))
            if rim:L.append(('格子のふち%d'%i,lambda q,g=g,k=rim[0]:g(q)-k,rim[1],rim[2],0,dict(h=.0025)))
        for n,zn,P,r,c,m,e in o.get('flat',[]):   # 平たい色の部品  zn: f前 r後ろ s横（s は (z,y) の形）
            f=rpoly(P,r);z={'f':front,'r':rear,'s':zs}[zn];c0=np.mean(np.array(P),0)
            if zn=='s':L.append((n,lambda q,f=f,z=z:X(z(q),f(q[:,2],q[:,1])),c,m,e,dict(h=.003,pre=[lambda q,c0=c0:q[:,1]-c0[1],lambda q,c0=c0:q[:,2]-c0[0]] if max(np.ptp(np.array(P),0))<.2 else [])))
            else:L.append((n,lambda q,f=f,z=z:X(z(q),f(ax(q),q[:,1])),c,m,e,dict(h=.003,pre=[lambda q,c0=c0:q[:,1]-c0[1]] if np.ptp(np.array(P)[:,1])<.06 else [])))
        if 'belt' in o:b=o['belt'];L.append(('帯',lambda q:X(ab(s.house(*q.T)-s.tub(*q.T))-b[0],X(q[:,2]-b[1],b[2]-q[:,2])),b[3],b[4],0,dict(h=.004,pre=[lambda q:s.house(*q.T)-s.tub(*q.T)])))
        if 'win' in o:   # 窓のまわりのメッキ
            b=o['win'];L.append(('窓のメッキ',lambda q:X(s.zc(q,0),s.dlo(q))-.013-b[0],b[1],b[2],0,dict(h=.0035)))
        for i,(P,r) in enumerate(o.get('door',[])):f=rpoly(P,r);ln('ドアの線%d'%i,zs,lambda q,f=f:f(q[:,2],q[:,1]))
        for i,(z,f) in enumerate(o.get('line',[])):ln('線%d'%i,{'f':front,'r':rear,'s':zs,'t':zt,'c':lambda q:q[:,2]*0-1}[z[0]] if len(z)==1 else (lambda q,z=z:X({'f':front,'r':rear,'s':zs,'t':zt,'c':lambda q:q[:,2]*0-1}[z[0]](q),z[1](q))),f)
        return L
    return regs
def disc_wheel():pass
