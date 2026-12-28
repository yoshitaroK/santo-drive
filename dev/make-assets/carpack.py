# 三角形にした車を1つのファイルにまとめる
import numpy as np,json;from lamppack import uv;from packz import *
def octn(N):
    N=N/np.abs(N).sum(1,keepdims=True);x,y,z=N.T;sx=np.where(x<0,-1,1);sy=np.where(y<0,-1,1);X=np.where(z<0,(1-np.abs(y))*sx,x);Y=np.where(z<0,(1-np.abs(x))*sy,y);return np.round(np.stack([X,Y],1)*32767).astype(np.int16)
def pack(D,out):   # D={名前:(weldの結果, 窓の中の寸法)}。並びは src/5a_carmesh.js の carShape と同じ
    b=b'';J=dict(pics=uv())
    for k,(W,cab) in D.items():
        n=len(W['P']);t1=len(W['I'])-W['one'];I=np.concatenate([tipsify(W['I'][:t1],n),W['I'][t1:]]).astype(int);I,o=firstuse(I,n);n=len(o);S=1e-4 if k[:4]=='hero' else 2e-4
        P=np.round(W['P'][o]/S).astype(np.int64);assert np.abs(P).max()<32768 and n<65536;N=np.round(octn(W['N'][o])/32767*2047).astype(np.int64);ofs=len(b);U=np.round(np.clip(W['U'][o],0,1)*255).astype(np.uint8)
        b+=b''.join(d16(P[:,j]) for j in range(3))+b''.join(d16(N[:,j]) for j in range(2))+ix(I)+W['c'][o].astype(np.uint8).tobytes()+(np.round(np.clip(W['a'][o],0,1)*63)*4).astype(np.uint8).tobytes()+U[:,0].tobytes()+U[:,1].tobytes()
        J[k]=dict(o=ofs,n=n,s=S,t=len(I),one=W['one'],cab=cab,pal=[[round(float(v),4) for v in p] for p in W['pal']])
    J['size']=len(b);z=squeeze(b);open(out+'.bin','wb').write(z);json.dump(J,open(out+'.json','w'),separators=(',',':'));print('ならべたまま',len(b),'縮めて',len(z));return len(z)
