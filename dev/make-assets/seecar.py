# 車の形を白い背景で見る： WORK=作業用フォルダ python3 seecar.py <名前> <出す絵>
import sys,os,time,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from carform import *;import importlib
from PIL import Image
n=sys.argv[1];o=sys.argv[2];MD=importlib.import_module('car_'+dict(coach='bus',busc='bus').get(n,n));C=getattr(MD,n)()
from concurrent.futures import ProcessPoolExecutor
def wheels(x,y,z):   # 下絵用の車輪
    a=np.abs(x);r=C.wheel(y,z);return smax(r-C.R,np.abs(a-(C.p['W']/2-.115))-.105,.02)
def FF(x,y,z):return np.minimum(C.F(x,y,z),wheels(x,y,z))
def col(p,nn):
    c,g,m=C.paint(p);w=wheels(*p.T)<C.F(*p.T);r=C.wheel(p[:,1],p[:,2]);c[w]=.012;m[w]=3;k=w&(r<C.R*.66);c[k]=.45;m[k]=5;return c,g,m
V=[((-3.0,1.7,-5.6),(0,.70,-.2)),((0,1.9,-6.6),(0,.72,0)),((7.6,.95,0),(0,.72,0)),((3.2,1.5,5.6),(0,.68,.2)),((0,1.2,6.6),(0,.7,0)),((2.2,5.2,-4.2),(0,.7,0))]
SC=max(1.,C.p['L']/4.6)
def one(i):
    a,b=V[i];a=(a[0]*SC,a[1]*(1+(SC-1)*.8),a[2]*SC);b=(b[0],C.p['H']*.45,b[2])
    return view(FF,col,a,b,fov=34,wh=(700,390))
if __name__=='__main__':
    t=time.time()
    with ProcessPoolExecutor(4) as ex:ims=list(ex.map(one,range(6)))
    Image.fromarray(np.concatenate([np.concatenate(ims[:2],1),np.concatenate(ims[2:4],1),np.concatenate(ims[4:6],1)],0)).save(o,quality=93);print('秒',round(time.time()-t,1))
