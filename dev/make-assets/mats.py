# 建物の材質の写真を、1枚（4×4ます）にまとめる。使い方: python3 -I mats.py <出力フォルダ/>
#   出すもの: mt.webp（色 2048²） mth.webp（高さ 2048² 白黒） mats.npz（fac2.py が遠くの絵に使う） prev_mats.jpg
#   1ます = 480px の絵 + まわりに16pxの続き（縮小した時に、となりの絵がにじまないように）
import sys,os,glob,json,cv2,numpy as np
OUT=sys.argv[1];PH=os.environ.get('PH','./ph/')
N=480;B=16;Q=N+2*B
lin=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)**2.2
def wblur(a,s):p=int(min(a.shape[0]//2,s*3+2));b=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_WRAP);return cv2.GaussianBlur(b,(0,0),s)[p:-p,p:-p]
def wrs(a,n):                      # つなぎ目がずれないように、まわりを足してから縮める
    s=a.shape[0];p=s//8;b=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_WRAP);m=n+2*round(n*p/s);r=cv2.resize(b,(m,m),interpolation=cv2.INTER_AREA);o=(m-n)//2;return r[o:o+n,o:o+n]
def photo(i,crop=None):
    c=cv2.resize(cv2.imread(glob.glob(PH+i+'_2k/Diffuse.*')[0]),(1024,1024),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255;c=c**2.2
    h=cv2.imread(glob.glob(PH+i+'_2k/Displacement.*')[0],-1);h=cv2.resize(h,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32);h=h if h.ndim==2 else h[...,0];lo,hi=np.percentile(h,[.5,99.5]);h=np.clip((h-lo)/(hi-lo),0,1)
    if crop:y0,y1=crop;c,h=c[y0:y1,:],h[y0:y1,:];c=cv2.resize(c,(1024,1024));h=cv2.resize(h,(1024,1024))
    return c,h
def flat(c,s,k=1.):                # 大きなむらをならす（くり返しが目立たないように）
    n=c.shape[0];m=c.mean((0,1));q=wrs(c,128);q=np.dstack([wblur(q[...,i],s*128/n) for i in range(3)]);q=cv2.copyMakeBorder(q,8,8,8,8,cv2.BORDER_WRAP);o=8*n//128;b=cv2.resize(q,(n+2*o,n+2*o),interpolation=cv2.INTER_CUBIC)[o:o+n,o:o+n];return c*(1-k)+c*m/np.maximum(b,1e-4)*k
def grade(c,col=None,sat=1.,con=1.):
    m=c.mean((0,1));l=(c@np.array([.3,.6,.1],np.float32))[...,None];c=l+(c-l)*sat;m=c.mean((0,1));c=m*(np.maximum(c,1e-4)/m)**con
    if col is not None:c=c*lin(col)/c.mean((0,1))
    return np.clip(c,.002,.95)
rng=np.random.default_rng(7)
def noise(n,cells,oct=4,ay=1.):
    z=np.zeros((n,n),np.float32);a=1.
    for o in range(oct):
        c=max(2,int(cells*2**o));cy=max(2,int(c*ay));g=rng.random((cy,c)).astype(np.float32);g=np.pad(g,((2,2),(2,2)),'wrap');u=cv2.resize(g,(int(n*(c+4)/c),int(n*(cy+4)/cy)),interpolation=cv2.INTER_CUBIC);oy=int(n*2/cy);ox=int(n*2/c);z+=a*(u[oy:oy+n,ox:ox+n]-.5);a*=.5
    return z/1.9
def tiles(nx,ny,j,cols,pr,mort,off=.5,var=.10,n=1920,bev=5,glaze=.10):   # 焼きもののタイル
    yy,xx=np.mgrid[0:n,0:n].astype(np.float32);r=(yy/n*ny).astype(int);u=xx/n*nx+(r%2)*off;c=np.floor(u).astype(int)%nx;fx=(u-np.floor(u))*n/nx;fy=(yy/n*ny-r)*n/ny
    d=np.minimum(np.minimum(fx,n/nx-fx),np.minimum(fy,n/ny-fy));t=np.clip((d-j/2)/1.5,0,1);b=np.clip((d-j/2)/bev,0,1);R=rng.random((4,ny,nx)).astype(np.float32);pal=np.array([lin(k) for k in cols]);idx=rng.choice(len(cols),(ny,nx),p=pr)
    col=pal[idx][r,c]*(1+(R[0][r,c]-.5)*2*var)[...,None];g=noise(n,60,4)*glaze*2+noise(n,300,2)*glaze;col=col*(1+g+.10*(1-b)*0+.05*(fy/(n/ny)-.5))[...,None]
    m=lin(mort)*(1+.35*noise(n,200,3))[...,None];C=m*(1-t[...,None])+col*t[...,None];H=.15+.65*(1-(1-b)**2)+.06*(R[1][r,c]-.5)*b+.10*((fx/(n/nx)-.5)*(R[2][r,c]-.5)+(fy/(n/ny)-.5)*(R[3][r,c]-.5))*b+.03*noise(n,120,3)*b
    return np.clip(C,.002,.95),H
def ashlar(c,h,rows=6):            # 切り石積み：段の高さは同じ、石の長さはまちまち
    n=1024;C=c.copy();H=.55+.18*(h-.5);J=np.full((n,n),99.,np.float32);T=np.ones((n,n),np.float32);S=np.zeros((n,n),np.float32);rh=n/rows
    for r in range(rows):
        y0,y1=int(round(r*rh)),int(round((r+1)*rh));L=[.36,.30,.34] if r%2 else [.30,.38,.32];x=(.17 if r%2 else 0)+rng.uniform(-.02,.02)
        for w in L:
            a,b=x*n,(x+w)*n;xs=np.arange(int(round(a)),int(round(b)));X=xs%n;dy=np.minimum(np.arange(y0,y1)-y0+.5,y1-np.arange(y0,y1)-.5);dx=np.minimum(xs-a+.5,b-xs-.5);J[np.ix_(range(y0,y1),X)]=np.minimum(dy[:,None],dx[None,:]);T[np.ix_(range(y0,y1),X)]=1+rng.uniform(-.075,.075);S[np.ix_(range(y0,y1),X)]=rng.uniform(-.05,.05);x+=w
    t=np.clip((J-2)/1.5,0,1);b=np.clip((J-2)/4.5,0,1);C=C*T[...,None]*(.60+.40*t)[...,None]*(.94+.06*b)[...,None];H=(H+S*.4)*b+.12*(1-b);return C,H
def make():
    L=[]
    def add(name,c,h,metres,depth):  # metres=1ますの実物の大きさ（めやす） depth=高さの差(m)
        c,h=wrs(c,N),wrs(h,N);L.append((name,np.clip(c,.002,.95),np.clip(h,0,1),metres,depth))
    c,h=photo('red_bricks_04');c=flat(c,150,.55);add('red',grade(c,'#946a59',.62,1.05),h,2.56,.006)
    c,h=photo('yellow_brick');add('stock',grade(flat(c,150,.5),'#9a8364',.80,1.08),h,2.13,.010)
    c,h=photo('red_bricks_04');c=flat(c,150,.5);add('grey',grade(c,'#807c76',.16,.95),h,2.56,.007)
    c,h=photo('white_stucco_02');c=flat(c,100,.5);l=.6*noise(1024,5,4)+.5*noise(1024,22,3,.35);cs=grade(c*(1+.10*l)[...,None],'#d3cbbb',.5,.9);C,H=ashlar(cs,h);add('ashlar',grade(C,'#d0c8b7'),H,2.56,.008)
    c,h=photo('painted_plaster_wall');add('plaster',grade(flat(c,130,.5),'#e6e1d6',.25,1.1),h,2.56,.0013)
    c,h=photo('concrete_wall_008');add('conc',grade(flat(c,150,.4),'#a29f97',.35,1.15),h,3.2,.004)
    C,H=tiles(10,36,7,['#7c5846','#6c4b3c','#8d6a55','#60422f','#9a7d69'],[.36,.26,.2,.1,.08],'#8b8076');add('tile2',C,H,2.4,.005)
    c,h=photo('grey_roof_tiles_02');add('slate',grade(flat(c,130,.7),'#5b5f64',.45,1.15),h,2.2,.012)
    c,h=photo('clay_roof_tiles_03');add('clay',grade(flat(c,150,.6),'#88503a',.82,1.05),h,2.6,.03)
    c,h=photo('exterior_wall_cladding_03');add('siding',grade(flat(c,130,.7),'#cfc9ba',.6,1.3),h,2.0,.006)
    c,h=photo('brown_planks_03');add('wood',grade(flat(c,150,.4),'#7d6a55',1.1,1.05),h,1.2,.008)
    C,H=tiles(20,40,7,['#d6d0c2','#cbc4b4','#dfdacd','#c0b8a8'],[.4,.3,.2,.1],'#a9a294',0.,.045,glaze=.05);add('tile1',C,H,2.0,.004)
    c,h=photo('rough_plaster_broken');add('mud',grade(flat(c,130,.6),'#b48f62',.85,.9),h,2.2,.012)
    c,h=photo('sandstone_blocks_05');add('rock',grade(flat(c,150,.6),'#b3a78f',.6,.95),h,3.2,.05)
    c,h=photo('white_stucco_02');add('stone',cs,h,2.2,.002)
    c,h=photo('concrete_layers_02');add('board',grade(flat(c,130,.6),'#9b9a96',.5,1.1),h,2.4,.005)
    return L
if __name__=='__main__':
    L=make();A=np.zeros((4*Q,4*Q,3),np.uint8);H=np.zeros((4*Q,4*Q),np.uint8);J={}
    for i,(n,c,h,m,d) in enumerate(L):
        y,x=i//4*Q,i%4*Q;e=lambda a:cv2.copyMakeBorder(a,B,B,B,B,cv2.BORDER_WRAP);A[y:y+Q,x:x+Q]=(e(c)**(1/2.2)*255+.5).astype(np.uint8);H[y:y+Q,x:x+Q]=(e(h)*255+.5).astype(np.uint8);J[n]={'i':i,'m':m,'d':d,'mean':[round(float(v),4) for v in c.mean((0,1))]}
    cv2.imwrite(OUT+'mt.webp',A[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,int(os.environ.get('QC','72'))]);cv2.imwrite(OUT+'mth.webp',H,[cv2.IMWRITE_WEBP_QUALITY,int(os.environ.get('QH','55'))])
    np.savez(OUT+'mats.npz',**{n+'_c':c for n,c,h,m,d in L},**{n+'_h':h for n,c,h,m,d in L});json.dump(J,open(OUT+'mats.json','w'),ensure_ascii=False)
    print(json.dumps(J));print(os.path.getsize(OUT+'mt.webp'),os.path.getsize(OUT+'mth.webp'))
    # 見本：ななめの光を当てて、2×2にくり返す
    P=[]
    for n,c,h,m,d in L:
        gy,gx=np.gradient(np.tile(h*d*N/m,(2,2)));nn=np.dstack([-gx,-gy,np.ones_like(gx)]);nn/=np.linalg.norm(nn,axis=2,keepdims=True);l=np.array([-.55,-.55,.63]);s=np.clip(nn@l,0,1)*1.35+.25;v=np.clip(np.tile(c,(2,2,1))*s[...,None],0,1)**(1/2.2)*255;v=cv2.resize(v[...,::-1],(480,480),interpolation=cv2.INTER_AREA).astype(np.uint8).copy();cv2.putText(v,n+f' {m}m',(8,470),0,.7,(0,0,0),4);cv2.putText(v,n+f' {m}m',(8,470),0,.7,(255,255,255),2);P.append(v)
    cv2.imwrite(OUT+'prev_mats.jpg',np.vstack([np.hstack(P[i:i+4]) for i in range(0,16,4)]),[1,92])
