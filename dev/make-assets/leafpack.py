# 枝先の絵を1枚にまとめる → assets/leaf_c.webp（色） leaf_d.webp（すけ具合＋向き） bark.webp hedge.webp
import sys,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter
B=__import__('os').environ['WORK'].rstrip('/')+'/';F=B+'fi/';OUT=sys.argv[1]
T=['ts_01','ts_03','ts_10','ts_17','ts_14','ts_05','is_03','is_05','is_12','is_15','fi_00','fi_02','pi_02','pi_03','sk_03','sk_10']
# 色の直し（線形の色にかける）
G={'ts':(.90,.80,.75),'is':(.78,.89,1.07),'fi':(.81,.86,.96),'pi':(.99,1.35,1.17),'sk':(.96,1.04,.97)}
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
S=1024;C=256;I=252
col=np.zeros((S,S,3));al=np.zeros((S,S));nx=np.zeros((S,S));ny=np.zeros((S,S))
def small(a,n):   # 平均で縮める
    im=[np.asarray(Image.fromarray(a[...,i].astype(np.float32),'F').resize((n,n),Image.BOX if a.shape[0]%n==0 else Image.LANCZOS)) for i in range(a.shape[2])];return np.stack(im,-1)
for k,t in enumerate(T):
    a=np.asarray(Image.open(F+t+'.png').convert('RGBA')).astype(np.float64)/255;n=np.asarray(Image.open(F+t+'n.png').convert('RGBA')).astype(np.float64)/255
    A=a[...,3:4];c=lin(a[...,:3])*A;N=(n[...,:3]*2-1)*n[...,3:4]
    q=small(np.concatenate([c,A,N],-1),I);A2=np.clip(q[...,3:4],0,1);cc=np.clip(q[...,:3]/np.maximum(A2,1e-3),0,1)*np.array(G[t[:2]]);nn=q[...,4:]/np.maximum(np.linalg.norm(q[...,4:],axis=-1,keepdims=True),1e-3)
    m=A2[...,0]<.25;ix=distance_transform_edt(m,return_distances=False,return_indices=True);cc=cc[ix[0],ix[1]];nn=nn[ix[0],ix[1]]
    # すきまの色は、少しぼかして なめらかにする
    bl=np.stack([gaussian_filter(cc[...,i],5) for i in range(3)],-1);cc=np.where(m[...,None],bl,cc)
    y0=k//4*C+2;x0=k%4*C+2;sl=(slice(y0,y0+I),slice(x0,x0+I));col[sl]=cc;al[sl]=A2[...,0];nx[sl]=nn[...,0]*(~m);ny[sl]=nn[...,2]*(~m)
    v=~m;print(t,'色',(srgb(cc[v].mean(0))*255).round().astype(int),'おおい',round(float((A2>.5).mean()),2))
# マスのふち
m=np.zeros((S,S),bool)
for k in range(16):m[k//4*C+2:k//4*C+254,k%4*C+2:k%4*C+254]=1
ix=distance_transform_edt(~m,return_distances=False,return_indices=True);col=col[ix[0],ix[1]]
Image.fromarray((np.clip(srgb(col),0,1)*255+.5).astype(np.uint8)).save(OUT+'/leaf_c.webp',quality=80,method=6)
h=lambda a:np.asarray(Image.fromarray(a.astype(np.float32),'F').resize((512,512),Image.BOX))
d=np.zeros((1024,1536));d[:,:1024]=al;d[:512,1024:]=h(nx)*.5+.5;d[512:,1024:]=h(ny)*.5+.5
Image.fromarray((np.clip(d,0,1)*255+.5).astype(np.uint8)).save(OUT+'/leaf_d.webp',quality=72,method=6)
# 幹の皮：4種類を横にならべる（よこ1枚=幹のまわり約1m）
bk=[];W=256
for n,g,ct in(('japanese_zelkova_bark',(110,102,92),1.),('bark_platanus',(112,104,90),1.),('sakura_bark',(92,80,73),1.),('japanese_cedar_bark',(98,78,64),1.)):
    import glob
    D=B+f'ph/{n}_2k/';c=np.asarray(Image.open(glob.glob(D+'Diffuse.*')[0]).convert('RGB')).astype(np.float64)/255;o=np.asarray(Image.open(glob.glob(D+'AO.*')[0]).convert('L')).astype(np.float64)/255;c=lin(c)*(o[...,None]**1.4);c=small(c,W);mm=c.mean((0,1));c=np.clip(mm+(c-mm)*1.15,.002,None)*(lin(np.array(g)/255.)/mm);print(n,(srgb(c.mean((0,1)))*255).round());bk.append(c)
Image.fromarray((np.clip(srgb(np.concatenate(bk,1)),0,1)*255+.5).astype(np.uint8)).save(OUT+'/bark.webp',quality=80,method=6)
