# 箱型の車（軽トラック・トラック・バス）に共通の部品
import numpy as np
from carlib import *
from carform import Car
from carkit import CR,BK,PL,GL
W1=(1,1,1)
def box(M,c,h,col,m,e=0.,faces='xXyYzZ'):   # 平たい箱（中心, 半分の大きさ）。左右は half_only が切る
    c,h=np.array(c,float),np.array(h,float)
    for a in range(3):
        for s in(-1,1):
            if 'xyz'[a] not in faces and s<0 or 'XYZ'[a] not in faces and s>0:continue
            b,d=(a+1)%3,(a+2)%3;P=np.tile(c,(4,1));P[:,a]+=s*h[a];P[:,b]+=np.array([-1,1,1,-1])*h[b]*s;P[:,d]+=np.array([-1,-1,1,1])*h[d];n=np.zeros(3);n[a]=s;t=[[0,1,2],[0,2,3]];M.add(P[t],np.tile(n,(2,3,1)),col,m,e)
class Zones:
    def __init__(z,s):
        X=np.maximum;ab=np.abs;z.s=s;z.ax=lambda q:ab(q[:,0]);z.side=lambda q:s.zt(q,0);z.top=lambda q:s.zt(q,1);z.front=lambda q:s.zt(q,2);z.rear=lambda q:s.zt(q,3);z.L=[]
        z.fr=lambda q:s.p.get('zm',s.l-.9)-q[:,2];z.re=lambda q:q[:,2]-s.p.get('zn',-s.l+.6)
    def add(z,n,g,c,m,e=0,**o):o.setdefault('h',.004);z.L.append((n,g,c,m,e,o))
    def pic(z,n,zone,P,r,pic,ty,k=None,rim=None,b=None,sx=1):   # 前後の面に貼る絵。P は (|x| か x, y)
        f=rpoly(P,r);u=z.ax if sx else(lambda q:q[:,0]);A=np.array(P,float);b=b or (A[:,0].min(),A[:,1].min(),A[:,0].max(),A[:,1].max());g=lambda q:np.maximum(zone(q),f(u(q),q[:,1]));z.add(n,g,k or W1,8,float(ty),pic=pic,h=.003,uv=lambda q:np.stack([(u(q)-b[0])/(b[2]-b[0]),(q[:,1]-b[1])/(b[3]-b[1])],1))
        if rim:z.add(n+'のふち',lambda q:g(q)-rim[0],rim[1],rim[2])
    def glassS(z,n,P,r,i,bars=[],bw=.03,edge=.018):   # 横の窓。P は (z,y)。bars は柱の位置
        f=rpoly(P,r);g=lambda q:np.maximum(z.side(q),f(q[:,2],q[:,1]))
        if bars:B=np.array(bars,float);z.add('柱'+n,lambda q:np.maximum(g(q),np.min(np.abs(q[:,2][:,None]-B),1)-bw),GL,2.1)
        z.add(n,g,GL,2,i);z.add('横のふち'+n,lambda q:g(q)-edge,GL,2.1) if edge else 0
    def glassF(z,n,zone,P,r,i,edge=.02,bars=[]):   # 前か後ろの窓。P は (|x|,y)
        f=rpoly(P,r);g=lambda q:np.maximum(zone(q),f(z.ax(q),q[:,1]))
        if bars:z.add('柱'+n,lambda q:np.maximum(g(q),np.min([np.abs(z.ax(q)-b) for b in bars],0)-.018),GL,2.1)
        z.add(n,g,GL,2,i);z.add('前のふち'+n,lambda q:g(q)-edge,GL,2.1) if edge else 0
    def line(z,n,zone,d,w=.005):z.add('線'+n,lambda q:np.maximum(zone(q),np.abs(d(q))-w),BK,3,0,pre=[d],h=.006)
    def flat(z,n,zone,P,r,c,m,e=0,ax='x'):f=rpoly(P,r);z.add(n,lambda q:np.maximum(zone(q),f(q[:,2] if ax=='z' else z.ax(q),q[:,1])),c,m,e)
