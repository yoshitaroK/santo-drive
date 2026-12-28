# 歩く人の肩を、角ばって上がった形から、首から下がる自然な形に直す： python3 -I pedfix.py <元のassets> <出力のassets>
# 点の数・三角形・絵の場所はそのまま。立っているコマ（16番）で上下のずれを決めて、全部のコマに同じだけ足す
import numpy as np,json,zlib,sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from packz import *
class Rd:
    def __init__(s,b):s.b=np.frombuffer(b,np.uint8);s.o=0
    def pl(s,n):a=s.b[s.o:s.o+n].astype(np.int64);h=s.b[s.o+n:s.o+2*n].astype(np.int64);s.o+=2*n;return a|(h<<8)
    def ix(s,n):
        h=0;r=np.zeros(n,int)
        for i,v in enumerate(s.pl(n)):
            r[i]=h-v
            if v==0:h+=1
        return r
    def d16(s,n):z=s.pl(n);c=np.cumsum(np.where(z&1,-(z>>1)-1,z>>1));return ((c+32768)&65535)-32768
def load(A):
    J=json.load(open(A+'/peds.json'));r=Rd(zlib.decompress(open(A+'/peds.bin','rb').read()));D=[]
    for K in J['k']:
        v,t,f,w=K['v'],K['t'],K['f'],K['w'];I=r.ix(t*3);W=r.ix(v);uv=np.stack([r.d16(v),r.d16(v)],1);raw=np.zeros((f,w,3),int)
        for k in range(f):
            for j in range(3):a=r.d16(w);raw[k,:,j]=a+(0 if k==0 else raw[0,:,j] if k==1 else 2*raw[k-1,:,j]-raw[k-2,:,j])
        D.append((I,uv,W,raw))
    return J,D
def save(A,J,D):   # 並びはもう整っているので、そのままとじこむ
    z=b''
    for I,uv,W,R in D:
        z+=ix(I)+ix(W)+d16(uv[:,0])+d16(uv[:,1])
        for f in range(len(R)):
            q=R[f]-(0 if f==0 else R[0] if f==1 else 2*R[f-1]-R[f-2])
            for j in range(3):z+=d16(q[:,j])
    assert len(z)==J['size'];b=squeeze(z);open(A+'/peds.bin','wb').write(b);json.dump(J,open(A+'/peds.json','w'));return len(b)
ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
def shoulder(R,H):
    P=R[16]/16000.;x=np.abs(P[:,0]);y=P[:,1];k=H/1.70
    x0,x1=.070*k,.146*k                                  # 首のつけ根、肩の先
    up=(y>.70*H)&(y<.89*H);m=up&(x>x0-.012*k)&(x<x0+.022*k);yN=np.percentile(y[m],92) if m.sum()>3 else .85*H
    yN=min(yN,.862*H)
    s=np.clip(x-x0,0,None);Q=yN+.002*k-s*.44-.6*s*s      # 首から肩の先へ下がる坂
    e=np.clip((x-x1)/(.084*k),0,1.35);Q=Q-.078*k*(1-np.sqrt(np.clip(1-np.minimum(e,.999)**2,0,1)))-np.clip(e-1,0,1)*.16*k   # 肩の先は丸く
    b=.042*k;T=Q+.36*b;y2=np.where(y>T-b,T-b+b*(1-np.exp(-(y-T+b)/b)),y)
    w=ss(x0-.004*k,x0+.034*k,x)*(y<.90*H);d=(y2-y)*w
    # 腕の外側も、すこしだけ内がわへ（ふくらんだ袖をおさえる）
    o=np.sign(P[:,0])*np.clip(x-.205*k,0,None)*.45*ss(.70*H,.80*H,y)*(y<.90*H)
    return np.stack([-o,d,0*d],1)
def main(a,b):
    J,D=load(a);out=[]
    for I,uv,W,R in D:
        H=R[16][:,1].max()/16000.;T=W[I].reshape(-1,3);d=shoulder(R,H)
        # ずれを、となりの点となじませる
        n=len(d);E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);c=np.bincount(E[:,0],minlength=n)
        for _ in range(1):
            s=np.stack([np.bincount(E[:,0],d[E[:,1],j],n) for j in range(3)],1)/np.maximum(c,1)[:,None];d=np.where((np.abs(d).sum(1)>1e-5)[:,None],d*.72+s*.28,d)
        out.append((I,uv,W,np.clip(np.round(R+d[None]*16000),-32767,32767).astype(int)));print('背の高さ %.2f 最大のずれ %.3f m'%(H,np.abs(d).max()))
    print('大きさ',save(b,J,out))
if __name__=='__main__':main(sys.argv[1],sys.argv[2])
