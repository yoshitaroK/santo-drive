# ラクダの形を、丸みのある式（距離の式）から作る。立った形とすわった形 → camel.bin / camel.json
# python3 -I camel.py <出力フォルダ> [三角形の数]
import sys,json,numpy as np;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from skimage.measure import marching_cubes
import fast_simplification as fs
from packz import *
OUT=sys.argv[1];NT=int(sys.argv[2]) if len(sys.argv)>2 else 1700
A=lambda *a:np.array(a,float)
def ell(p,c,r):q=(p-A(*c))/A(*r);k=np.linalg.norm(q,axis=-1);g=np.linalg.norm(q/A(*r),axis=-1);return k*(k-1)/np.maximum(g,1e-6)
def cone(p,a,b,r0,r1):a=A(*a);b=A(*b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(r0+(r1-r0)*t)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def chain(p,P,R,k=.05):
    d=None
    for i in range(len(P)-1):q=cone(p,P[i],P[i+1],R[i],R[i+1]);d=q if d is None else smin(d,q,k)
    return d
def camel(p,sit=0):
    Y=-1.04 if sit else 0;o=lambda x,y,z:(x,y+Y,z);sx=p[...,0];m=p.copy();m[...,0]=np.abs(sx)
    # 胴
    d=ell(p,o(0,1.52,.40),(.35,.45,.66));d=smin(d,cone(p,o(0,1.48,.45),o(0,1.60,-.60),.37,.29),.18);d=smin(d,ell(p,o(0,1.60,-.80),(.255,.30,.36)),.16);d=smin(d,ell(p,o(0,1.97,-.06),(.175,.36,.40)),.20)
    d=smin(d,ell(p,o(0,1.72,.66),(.20,.26,.34)),.15)
    # 首と頭（下へたわんでから、上へのびる）
    N=[(0,1.62,.88),(0,1.44,1.22),(0,1.50,1.53),(0,1.80,1.76),(0,2.15,1.86),(0,2.42,1.91)] ;n=chain(p,[o(*q) for q in N],[.235,.168,.146,.128,.114,.104],.12);d=smin(d,n,.13)
    h=ell(p,o(0,2.495,1.985),(.098,.112,.165));h=smin(h,cone(p,o(0,2.47,2.08),o(0,2.385,2.36),.082,.060),.06);h=smin(h,cone(p,o(0,2.385,2.08),o(0,2.325,2.31),.048,.038),.035);h=smin(h,ell(p,o(0,2.372,2.405),(.054,.052,.050)),.03)
    h=smin(h,ell(m,o(.062,2.545,2.05),(.036,.030,.050)),.03);h=smin(h,ell(m,o(.052,2.44,2.03),(.045,.055,.085)),.04)
    d=smin(d,h,.09)
    d=np.minimum(d,ell(m,o(.030,2.392,2.452),(.012,.012,.012))+.02)if 0 else d
    # 脚
    L=sx>0
    def two(f):return np.where(L,f(1),f(0))
    if not sit:
        def fr(l):
            z=.075 if l else -.07;P=[(.20,1.42,.66),(.205,1.16,.70),(.185,.80,.755+z*.35),(.185,.74,.75+z*.4),(.185,.20,.725+z),(.185,.07,.745+z)];q=chain(m,P,[.17,.120,.072,.060,.049,.056],.05);q=smin(q,ell(m,(.185,.785,.770+z*.35),(.066,.095,.070)),.04);return smin(q,ell(m,(.185,.055,.775+z),(.098,.062,.130)),.06)
        def hd(l):
            z=-.09 if l else .08;P=[(.19,1.50,-.84),(.195,1.12,-.74),(.180,.70,-.965+z*.35),(.180,.62,-.965+z*.45),(.180,.18,-.875+z),(.180,.07,-.860+z)];q=chain(m,P,[.185,.128,.066,.056,.047,.054],.05);q=smin(q,ell(m,(.180,.685,-.985+z*.35),(.050,.085,.065)),.04);return smin(q,ell(m,(.180,.052,-.835+z),(.092,.058,.122)),.06)
        d=smin(d,two(fr),.09);d=smin(d,two(hd),.10)
        t=chain(p,[(0,1.70,-1.10),(.01,1.42,-1.20),(.03,1.10,-1.17)],[.050,.026,.020],.04);t=smin(t,ell(p,(.035,1.00,-1.165),(.032,.115,.032)),.03);d=smin(d,t,.04)
    else:
        q=chain(m,[(.22,.52,.62),(.26,.30,.80),(.27,.115,1.02)],[.17,.12,.082],.05);q=smin(q,chain(m,[(.27,.115,1.02),(.27,.085,.52)],[.072,.050],.03),.03);q=smin(q,ell(m,(.27,.058,.44),(.085,.060,.115)),.04);d=smin(d,q,.09)
        q=chain(m,[(.22,.56,-.72),(.36,.36,-.32),(.37,.30,-.24)],[.20,.15,.12],.06);q=smin(q,chain(m,[(.37,.28,-.24),(.36,.105,-.92)],[.095,.066],.04),.05);q=smin(q,chain(m,[(.36,.10,-.94),(.36,.075,-.45)],[.060,.046],.03),.03);q=smin(q,ell(m,(.36,.055,-.36),(.080,.055,.110)),.04);d=smin(d,q,.09)
        t=chain(p,[(0,.62,-1.08),(.03,.30,-1.20),(.08,.10,-1.16)],[.050,.026,.020],.04);d=smin(d,t,.04)
    return np.maximum(d,-p[...,1]+.0)   # 地面より下は切る
def grad(p,sit,e=.004):return np.stack([camel(p+np.eye(3)[i]*e,sit)-camel(p-np.eye(3)[i]*e,sit) for i in range(3)],-1)
def shade(p,n,sit):   # 毛の色のこさ（1=ふつう）
    y=p[:,1]+(1.04 if sit else 0);z=p[:,2];s=np.ones(len(p));st=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    s*=1-.34*st(1.98,2.28,y)*(z<.7)*(z>-.8);s*=1+.16*st(-.2,-.9,n[:,1])*(y>1)*(z<1.2);s*=1-.22*st(1.9,1.2,z)*st(1.0,1.5,z)*(n[:,2]<0)*(y>1.6)
    s*=1+.12*st(2.1,2.35,z);s*=1-.30*st(2.42,2.45,z);
    if not sit:s*=1-.42*np.exp(-((y-.785)/.06)**2)*(n[:,2]>.35)*(z>.4);s*=1-.30*st(.13,.03,y);s*=1-.45*st(1.12,1.0,y)*(z<-1.08)*(np.abs(p[:,0])<.09)
    else:s*=1-.30*st(.16,.05,p[:,1])
    return s
J={};b=b''
for k,sit in(('stand',0),('sit',1)):
    h=.0175;lo=A(-.62,-.03,-1.38);hi=A(.62,2.80 if not sit else 1.75,2.56);g=[np.arange(lo[i],hi[i],h) for i in range(3)];G=np.stack(np.meshgrid(*g,indexing='ij'),-1)
    D=np.concatenate([camel(q,sit) for q in np.array_split(G.reshape(-1,3),24)]).reshape(G.shape[:3]);v,f,_,_=marching_cubes(D,0,spacing=(h,)*3);v=v+lo;n0=len(f)
    # 頭は細かく残すために、頭を大きくしてからへらす
    c=A(0,2.45-(1.04 if sit else 0),2.15);w=lambda q:1+.85*np.clip(1-np.linalg.norm((q-c)/A(.55,.62,.75),axis=1),0,1)
    W=w(v)[:,None];q=c+(v-c)*W;q2,f2=fs.simplify(q.astype(np.float32),f.astype(np.int32),target_count=NT);q2=q2.astype(float)
    p2=q2.copy()
    for _ in range(80):p2=.5*p2+.5*(c+(q2-c)/w(p2)[:,None])
    # 面の上へ寄せる
    for _ in range(3):N=grad(p2,sit);L=np.linalg.norm(N,axis=1,keepdims=True);N/=np.maximum(L,1e-9);p2-=N*camel(p2,sit)[:,None]*(p2[:,1:2]>.004)
    N=grad(p2,sit);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);fn=np.cross(p2[f2[:,1]]-p2[f2[:,0]],p2[f2[:,2]]-p2[f2[:,0]]);flip=(fn*N[f2].mean(1)).sum(1).mean()<0
    if flip:f2=f2[:,::-1]
    S=shade(p2,N,sit);n=len(p2);I=np.concatenate([tipsify(f2.ravel(),n)]).astype(int);I,o=firstuse(I,n);n=len(o);P=np.round(p2[o]/2e-4).astype(np.int64);assert np.abs(P).max()<32768
    M=N[o]/np.abs(N[o]).sum(1,keepdims=True);x,y,z=M.T;X=np.where(z<0,(1-np.abs(y))*np.where(x<0,-1,1),x);Yy=np.where(z<0,(1-np.abs(x))*np.where(y<0,-1,1),y);O=np.round(np.stack([X,Yy],1)*2047).astype(np.int64)
    ofs=len(b);b+=b''.join(d16(P[:,j]) for j in range(3))+b''.join(d16(O[:,j]) for j in range(2))+ix(I)+np.clip(np.round(S[o]*128),0,255).astype(np.uint8).tobytes()
    # 背中の敷物：胴のまわりを、たて10×よこ14のますで包む
    rows=[]
    for iz in range(12):
        z=-.55+1.06*iz/11;r=[]
        for ia in range(15):
            a=(ia/14-.5)*2*1.90;dr=A(np.sin(a),np.cos(a),0);o0=A(0,1.52-(1.04 if sit else 0),z);t=0.05
            for _ in range(60):t+=max(-.05,min(.05,.9*(.030+.032*np.exp(-(a/.28)**2)-camel((o0+dr*t)[None],sit)[0])))*1.0
            r.append((o0+dr*t).tolist())
        rows.append(r)
    J[k]=dict(o=ofs,n=n,t=len(I),s=2e-4,rug=[[[round(c,3) for c in p] for p in r] for r in rows]);np.savez(OUT+f'/camel_{k}.npz',v=p2,f=f2,n=N,s=S,rug=np.array(rows));print(k,'三角',len(f2),'点',n,'もと',n0,'ずれ',round(float(np.abs(camel(p2,sit))[p2[:,1]>.01].max()),4),flush=True)
J['size']=len(b);z=squeeze(b);open(OUT+'/camel.bin','wb').write(z);json.dump(J,open(OUT+'/camel.json','w'),separators=(',',':'));print('大きさ',len(z),len(json.dumps(J)))
