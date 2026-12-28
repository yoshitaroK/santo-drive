#!/usr/bin/env python3
# マンホールのふた・側溝の格子・花びらなど、道に貼る絵をまとめて作る： python3 covers.py <assets>
#   cover.webp   色（RGB）と形（A）        cover_n.webp  面の向き（RG）とざらつき（B）
# すべて計算で描く（写真は使わない）。模様・文字は架空の物
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt,binary_dilation
OUT=sys.argv[1];SS=2;N=1024
GF='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'
C=np.zeros((N,N,3),np.float32);A=np.zeros((N,N),np.float32);NR=np.zeros((N,N,3),np.float32);NR[...,:2]=.5;NR[...,2]=.8
rng=np.random.default_rng(7)
def noise(h,w,s,seed=0):
    r=np.random.default_rng(seed+int(s*13));a=gf(r.standard_normal((h,w)),s,mode='wrap');return (a-a.min())/(a.max()-a.min())
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def srgb(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def text(s,w,h,size,cx,cy,rot=0):
    im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);f=ImageFont.truetype(GF,size);b=d.textbbox((0,0),s,font=f);d.text((cx-(b[0]+b[2])/2,cy-(b[1]+b[3])/2),s,fill=255,font=f,stroke_width=max(1,size//18),stroke_fill=255)
    return np.asarray(im.rotate(rot,center=(cx,cy)),np.float32)/255
def put(x,y,w,h,mm,H,alb,ro,al,k=1.):
    """H:高さ(mm) alb:色 ro:ざらつき al:形。どれも SS 倍の大きさ。mm=1画素(仕上がり)が何mmか"""
    m=mm/SS;gy,gx=np.gradient(gf(H,SS*.45),m);n=np.dstack([-gx*k,gy*k,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    ao=np.clip(1-(gf(H,SS*3)-H)*.13,.35,1.15);alb=alb*ao[...,None]
    dn=lambda a:a.reshape(h,SS,w,SS,-1).mean((1,3)).squeeze()
    a=dn(al);pm=dn(alb*al[...,None]);col=np.where(a[...,None]>.004,pm/np.maximum(a,.004)[...,None],0)
    # 形の外側にも色をのばして、ふちに黒い線が出ないようにする
    mk=a>.02;ix=edt(~mk,return_distances=False,return_indices=True);col=col[ix[0],ix[1]]
    C[y:y+h,x:x+w]=np.clip(col,0,1);A[y:y+h,x:x+w]=a;q=dn(n);NR[y:y+h,x:x+w,:2]=q[...,:2]*.5+.5;NR[y:y+h,x:x+w,2]=dn(ro)
def grid(w,h,mw):  # 中心を0にした、mm の座標
    W,Hh=w*SS,h*SS;y,x=np.mgrid[0:Hh,0:W].astype(np.float32);m=mw/W;return (x+.5-W/2)*m,(y+.5-Hh/2)*m
def iron(H,w,h,seed,hi=None):
    """鋳物の色：出っぱりはこすれて明るく、くぼみは土がたまって暗い。さびも少し"""
    W,Hh=w*SS,h*SS;t=np.clip((H-np.percentile(H,8))/(np.percentile(H,92)-np.percentile(H,8)+1e-6),0,1)[...,None]
    n1=noise(Hh,W,14*SS,seed)[...,None];n2=noise(Hh,W,1.1*SS,seed+1)[...,None];n3=noise(Hh,W,5*SS,seed+2)[...,None]
    c=srgb('#4a433c')*(1-t)+srgb('#8a8680')*t;c=c*(.80+.40*n2)*(.84+.32*n1);r=sm(.56,.76,n3*.6+n1*.4);c=c*(1-r*.45)+srgb('#6b4a34')*(r*.45)*(.8+.4*n2)
    ro=(.74-.34*t[...,0])*(.88+.24*n2[...,0]);return c,np.clip(ro,.22,.95)
ring=lambda r,a,b,s=2.:sm(a-s/2,a+s/2,r)*(1-sm(b-s/2,b+s/2,r))
def blossom(x,y,R,rot=0):  # さくらの花の形（内側が＋）
    a=np.arctan2(y,x)+rot;r=np.hypot(x,y);q=(a*5/(2*np.pi))%1;d=np.abs(q-.5)*2;e=.55+.45*np.sqrt(np.clip(1-(1-d)**2.2,0,1))   # d=1 が花びらのまん中
    e=np.where(d>.80,e-(d-.80)*.62,e);return e*R-r
def mortar(r,R0,R1,H,seed,w,h):  # ふたのまわりの、うめもどした舗装の輪（外へうすく消える）
    n=noise(h*SS,w*SS,3*SS,seed);return 1-sm(R0+(n-.5)*16,R1+(n-.5)*26,r)
def roundlid(x,y,w,h,mw,R,pat,seed,paint=None,tar='#3a3a3b',mR=1.17):
    X,Y=grid(w,h,mw);r=np.hypot(X,Y);H=pat(X,Y,r,R);H=np.where(r>R,6.,H);H-=9*ring(r,R-3,R+3.,2.5);fr=R*1.085;H=np.where(r>fr,3.5,H)
    c,ro=iron(H,w,h,seed)
    if paint is not None:c,ro=paint(X,Y,r,R,H,c,ro)
    c*=(1-.75*ring(r,R-3,R+3.,2.5))[...,None]
    out=sm(fr-1.5,fr+1.5,r);n=noise(h*SS,w*SS,1.*SS,seed+9);t=srgb(tar)*(.72+.56*n[...,None]);c=c*(1-out[...,None])+t*out[...,None];ro=ro*(1-out)+.86*out;H=H*(1-out)+(3.5+n*1.4)*out
    put(x,y,w,h,mw/w,H,c,ro,mortar(r,R*(mR-.04),R*(mR+.05),H,seed+5,w,h))
stud=lambda X,Y,p,s,soft=2.:(lambda u,v:(1-sm(s-soft/2,s+soft/2,u))*(1-sm(s-soft/2,s+soft/2,v)))(np.abs((X/p)%1-.5)*p,np.abs((Y/p)%1-.5)*p)

# --- 東京風：さくらの模様 ---
def pT(X,Y,r,R):
    H=np.zeros_like(X);bg=stud(X+Y*0,Y,21,6.6)*(r<R*.90);b=blossom(X,Y,R*.40,np.pi/2);f=sm(-2,2,b)*(1-sm(6,10,b))+sm(-2,2,blossom(X,Y,R*.15,np.pi/2))
    for i in range(5):
        a=i*2*np.pi/5+np.pi/2;q=blossom(X-np.cos(a)*R*.64,Y+np.sin(a)*R*.64,R*.20,a);f=np.maximum(f,sm(-1.6,1.6,q)*(1-.8*sm(9,12,q)));bg=bg*(1-sm(-14,-8,q))
    bg=bg*(1-sm(-15,-9,b));spoke=np.zeros_like(X)
    for i in range(5):a=i*2*np.pi/5+np.pi/2;u=X*np.cos(a)-Y*np.sin(a);v=X*np.sin(a)+Y*np.cos(a);spoke=np.maximum(spoke,(1-sm(2,4,np.abs(v)))*(u>R*.05)*(u<R*.34))
    return 5*np.maximum.reduce([bg,f,spoke,ring(r,R*.90,R*.975,3)])
roundlid(0,0,256,256,820,300,pT,11)
# --- 東京風：色つき（赤い塔・波・さくら） ---
def pC(X,Y,r,R):
    T=text('三都',512,512,46,256,470);H=ring(r,R*.905,R*.975,3)*1.;H=np.maximum(H,0);return 4*np.maximum(H,0)
def paintC(X,Y,r,R,H,c,ro):
    y=-Y;W=X.shape;sky=srgb('#a9cfdc')*np.ones(W+(3,));k=np.clip((y+R)/(2*R),0,1)[...,None];sky=sky*(1-k*.0)+0
    cell=[];inn=r<R*.895
    hw=(1-np.clip((y+R*.42)/(R*1.18),0,1))**1.9*R*.36+4;tower=(np.abs(X)<hw)&(y>-R*.42)&(y<R*.74);hole=(np.abs(X)<hw-15)&(((y+R*.42)/(R*.16)%1)>.24)&(y<R*.40);deck=(np.abs(X)<R*.17)&(np.abs(y-R*.10)<R*.045)
    tw=(tower&~hole)|deck;band=((y+R*.42)/(R*.30)%2)>1
    s=46.;col=np.zeros(W,bool);wv=np.zeros(W);wm=y<-R*.40+np.sin(X*.02)*5
    for j in range(9):
        cy=-R*1.02+j*s*.5;off=(j%2)*s*.5;xx=((X+off)/s%1-.5)*s;d=np.hypot(xx,y-cy);m=(d<s*.5)&(y>cy-s*.02);wv=np.where(m&wm,(d/(s*.5)*3)%1,wv)
    c2=sky.copy();c2[wm]=np.where((wv[wm]>.42)[:,None],srgb('#24619c'),srgb('#e8efe9'))
    c2[tw]=np.where((band[tw])[:,None],srgb('#efeade'),srgb('#c33c24'));line=np.zeros(W)
    for(ax,ay,R2,ro2)in[(-.55,.36,.20,.3),(.56,.30,.22,.9),(-.62,-.10,.15,1.4),(.60,-.14,.16,.1),(-.27,.70,.13,.6),(.30,.66,.14,1.9)]:
        q=blossom(X-ax*R,Y+ay*R,R*R2,ro2);p=q>0;c2[p]=srgb('#efa9bf');c2[(q>R*R2*.62)]=srgb('#d9607f');line=np.maximum(line,(np.abs(q)<3.2)*1.)
    e=np.abs(gf(tw.astype(np.float32),1.6)-.5)<.32;line=np.maximum(line,e*1.);line=np.maximum(line,(np.abs(y+R*.40-np.sin(X*.02)*5)<3)*1.)
    T=np.asarray(Image.fromarray((text('三都',W[1],W[0],int(W[0]*.085),W[1]/2,W[0]*.835)*255).astype(np.uint8)),np.float32)/255;pl=(np.abs(X)<R*.21)&(np.abs(y+R*.665)<R*.085);c2[pl]=srgb('#dfe3dc');line=np.maximum(line,T)
    H[:]=np.where(inn,np.maximum(H,line*4.),H);w=noise(W[0],W[1],2.2*SS,77);wear=sm(.60,.80,w)[...,None]*.65;nn=noise(W[0],W[1],1.*SS,78)[...,None]
    pa=c2*(.80+.30*nn);c3,r3=iron(H,W[1]//SS,W[0]//SS,31);out=np.where((inn&(line<.5))[...,None],pa*(1-wear)+c3*wear,c3);return out*.92,np.where(inn&(line<.5),.46+.2*w,r3)
roundlid(256,0,256,256,820,300,pC,12,paintC)
# --- DC風：四角い格子 ---
def pD(X,Y,r,R):
    H=stud(X,Y,36,12.5,3)*(r<R*.80);H=np.maximum(H,ring(r,R*.845,R*.965,3)*(1-.0));T=text('SEWER',X.shape[1],X.shape[0],int(X.shape[0]*.105),X.shape[1]/2,X.shape[0]/2);bx=(np.abs(X)<R*.46)&(np.abs(Y)<R*.13);H=np.where(bx,T,H)
    for s in(-1,1):H=np.where(np.hypot(X-s*R*.70,Y)<11,-2.2,H)
    return 5*H
roundlid(512,0,256,256,860,315,pD,13,tar='#33343a')
# --- 上海風：放射の模様と「雨水」 ---
def pS(X,Y,r,R):
    a=np.arctan2(Y,X);H=np.zeros_like(X)
    for k,(r0,r1,n)in enumerate([(.40,.60,18),(.645,.86,30)]):
        t=((a*n/(2*np.pi)+k*.5)%1-.5)*2*np.pi/n*r;w=(np.pi/n*r)*.62;H=np.maximum(H,ring(r,R*r0,R*r1,3)*(1-sm(w-1.5,w+1.5,np.abs(t))))
    H=np.maximum(H,ring(r,R*.905,R*.975,3));H=np.maximum(H,ring(r,R*.33,R*.365,2.5));W=X.shape;T=text('雨水',W[1],W[0],int(W[0]*.115),W[1]/2,W[0]/2);return 5*np.where(r<R*.32,T,H)
roundlid(768,0,256,256,860,325,pS,14,tar='#434346')
# --- ロンドン風：四角い2枚ぶた ---
def lidL(x,y,w,h):
    mw=760.;X,Y=grid(w,h,mw);R=300.;u,v=np.abs(X),np.abs(Y);q=np.maximum(u,v);a=(X+Y)/1.4142;b=(X-Y)/1.4142;p=46.
    i=np.floor(a/p);j=np.floor(b/p);fa=(a/p%1-.5)*p;fb=(b/p%1-.5)*p;od=((i+j)%2)==0;L=np.where(od,np.abs(fa),np.abs(fb));S=np.where(od,np.abs(fb),np.abs(fa))
    bar=(1-sm(16,18.5,L))*(1-sm(4.5,7,S));H=5*bar*(q<R*.90);H=np.maximum(H,5*((q>R*.915)&(q<R*.985)));d=np.abs(X-Y)/1.4142
    H=np.where((d>9)&(d<17)&(q<R*.985),5,np.where(d<9,0,H));H=np.where((d<2.4)&(q<R),-6,H);H=np.where((q>R-3)&(q<R+3),-6,H);H=np.where(q>R+3,5,H)
    for sx,sy in((-1,1),(1,-1)):H=np.where((np.abs(X-sx*R*.74)<15)&(np.abs(Y-sy*R*.74)<9),-4,H)
    c,ro=iron(H,w,h,15);g=((np.abs(q-R)<3)|((d<2.4)&(q<R)));c*=np.where(g,.25,1)[...,None];fr=R+42;out=sm(fr-1.5,fr+1.5,q);n=noise(h*SS,w*SS,1.*SS,19);c=c*(1-out[...,None])+srgb('#3b3a3a')*(.72+.56*n[...,None])*out[...,None];ro=ro*(1-out)+.86*out;H=H*(1-out)+(4+n*1.4)*out
    m=noise(h*SS,w*SS,3*SS,20);put(x,y,w,h,mw/w,H,c,ro,1-sm(fr+4+(m-.5)*8,fr+16+(m-.5)*22,q))
lidL(0,256,256,256)
# --- 東京風：消火栓（黄色い線でかこむ） ---
def hyd(x,y,w,h):
    mw=1000.;X,Y=grid(w,h,mw);bx=lambda a,b:np.maximum(np.abs(X)-a,np.abs(Y)-b);q=bx(290,215);W=X.shape;H=5*stud(X,Y,24,8)*(q<-30);H=np.maximum(H,5*((q>-24)&(q<-5)))
    T=text('消火栓',W[1],W[0],int(W[0]*.20),W[1]/2,W[0]/2);H=np.where((np.abs(X)<205)&(np.abs(Y)<62),5*T,H);H=np.where(np.abs(q)<3.5,-6,H);H=np.where((q>3.5),4,H);c,ro=iron(H,w,h,16)
    o=q>32;n=noise(W[0],W[1],1.*SS,24);n2=noise(W[0],W[1],3.*SS,25);c[o]=(srgb('#3f3f41')*(.72+.56*n[...,None]))[o];ro[o]=.86;ye=(q>46)&(q<128);wear=sm(.52,.74,n*.45+n2*.55);cy=srgb('#d9a017')*(.80+.35*n[...,None]);c=np.where(ye[...,None],cy*(1-wear[...,None]*.8)+c*wear[...,None]*.8,c)
    c*=np.where(np.abs(q)<3.5,.25,1)[...,None];put(x,y,w,h,mw/w,H,c,ro,(q<128)*np.where(ye,np.clip(1.25-wear,0,1),1.))
hyd(256,256,256,192)
# --- 小さなふた（止水栓など） ---
def pV(ch,col=None):
    def f(X,Y,r,R):
        W=X.shape;T=text(ch,W[1],W[0],int(W[0]*(.22 if len(ch)>1 else .34)),W[1]/2,W[0]/2);a=np.arctan2(Y,X);return 5*np.maximum(np.where(r<R*.60,T,0),ring(r,R*.68,R*.94,2)*(((a*16/(2*np.pi))%1)<.55))
    return f
def pc(col):
    def f(X,Y,r,R,H,c,ro):m=(r<R*.60)&(H<2.5);n=noise(X.shape[0],X.shape[1],2.*SS,41)[...,None];c=np.where(m[...,None],srgb(col)*(.7+.5*n)*(1-.4*sm(.6,.8,n)),c);return c,ro
    return f
roundlid(512,256,128,128,330,115,pV('制水'),17,pc('#2f6fa6'),mR=1.20)
roundlid(512,384,128,128,330,115,pV('水'),18,mR=1.20)
def small(x,y,w,h,mw,a,b,seed,ch,col='#7d7a73'):  # 歩道の小さな四角いふた
    X,Y=grid(w,h,mw);q=np.maximum(np.abs(X)-a,np.abs(Y)-b);W=X.shape;T=text(ch,W[1],W[0],int(W[0]*.30),W[1]/2,W[0]/2);H=np.where(q<-14,4*np.maximum(stud(X,Y,17,5)*(np.abs(Y)>b*.45),T),4.);H=np.where(np.abs(q)<2.2,-5,H);c,ro=iron(H,w,h,seed);c*=np.where(np.abs(q)<2.2,.3,1)[...,None];put(x,y,w,h,mw/w,H,c,ro,(q<16)*1.)
small(640,256,128,128,300,105,105,21,'W')
# 化粧ぶた：ふちのわくだけ（中は舗装が見える）
def frame(x,y,w,h,mw,a,b,cross):
    X,Y=grid(w,h,mw);q=np.maximum(np.abs(X)-a,np.abs(Y)-b);on=(np.abs(q)<9);gap=(np.abs(q)<1.6)
    if cross:on|=(np.abs(X)<9)&(q<0);gap|=(np.abs(X)<1.6)&(q<0)
    key=np.zeros_like(on)
    for sx in(-1,1):key|=(np.abs(X-sx*(a-34))<13)&(np.abs(Y)<7)
    n=noise(h*SS,w*SS,1.2*SS,23);c=srgb('#8f8d88')*(.78+.40*n[...,None]);c=np.where((gap|key)[...,None],srgb('#17140f'),c);put(x,y,w,h,mw/w,np.where(gap|key,-4.,2.),c,np.where(gap,.9,.42+.2*n),(on|key)*1.)
frame(640,384,128,128,560,240,240,0)
# --- 側溝の格子 ---
def grate(x,y,w,h,mw,a,b,kind,seed,con):
    X,Y=grid(w,h,mw);q=np.maximum(np.abs(X)-a,np.abs(Y)-b);W=X.shape
    if kind=='jp':slot=(np.abs((X/33)%1-.5)*33>5)&(np.abs(Y)<b-22)&(np.abs(Y)>6)                      # 細い鉄の板をならべた格子
    elif kind=='cn':slot=(np.abs((X/58)%1-.5)*58<13)&(np.abs(np.abs(Y)-b*.47)<b*.33)
    elif kind=='us':slot=(np.abs((Y/62)%1-.5)*62<18)&(np.abs((X/150)%1-.5)*150<62)
    else:t=X+Y*.55;slot=(np.abs((t/52)%1-.5)*52<13)&(np.abs(np.abs(Y)-b*.46)<b*.36)&(np.abs(X)<a-34)
    slot&=q<-14;H=np.where(slot,-30.,3.);H=np.where(np.abs(q)<3,-8,H);c,ro=iron(np.where(slot,0,3.)+noise(W[0],W[1],2*SS,seed)*2,w,h,seed)
    if kind=='jp':c=srgb('#8d9294')*(.72+.5*noise(W[0],W[1],1.4*SS,seed+3)[...,None]);ro=np.full(W,.40)
    if kind=='cn':c=c*.62
    c=np.where(slot[...,None],srgb('#0a0908'),c);ro=np.where(slot,.95,ro);out=q>26
    n=noise(W[0],W[1],1.*SS,seed+7);c=np.where(out[...,None],srgb(con)*(.80+.34*n[...,None]),c);ro=np.where(out,.86,ro);H=np.where(out,3+n,H);c*=np.where(np.abs(q)<3,.3,1)[...,None];put(x,y,w,h,mw/w,H,c,ro,(q<60)*1.,.5)
grate(768,256,256,128,640,250,130,'jp',31,'#9a978f')
grate(768,384,256,128,1100,455,190,'us',32,'#a19e95')
grate(0,512,192,192,560,205,205,'uk',33,'#4a4a4a')
grate(192,512,320,192,860,370,205,'cn',34,'#8f8c84')
# --- 油のしみ・細かいひび ---
def oil(x,y,w,h):
    X,Y=grid(w,h,2.);r=np.hypot(X,Y*1.1);n=noise(h*SS,w*SS,7*SS,51);n2=noise(h*SS,w*SS,2.2*SS,52);a=np.clip(1-r/.86-(n-.5)*1.1,0,1);d=np.zeros_like(X)
    for i in range(46):
        q,t=rng.random(2);R=.86*q**.7;d=np.maximum(d,1-sm(.005,.018+.02*rng.random(),np.hypot(X-R*np.cos(t*6.283),Y-R*np.sin(t*6.283))))
    al=np.clip(a*1.15*(.6+.6*n2)+d*.55*(r<.95),0,.74)*(1-sm(.80,.98,r));put(x,y,w,h,8,np.zeros_like(X),np.ones(X.shape+(3,))*srgb('#17150f'),np.full(X.shape,.42),al)
oil(0,704,256,256)
def cracks(x,y,w,h):  # 路面の細かいひび割れ（かめの甲らの形）
    X,Y=grid(w,h,2.);W=X.shape;P=np.stack([rng.uniform(-1.1,1.1,330),rng.uniform(-1.1,1.1,330)],1);D=np.stack([np.hypot(X-p[0],Y-p[1]) for p in P]);D.sort(0);e=D[1]-D[0];n=noise(W[0],W[1],3*SS,61);n2=noise(W[0],W[1],22*SS,62)
    gx,gy=np.gradient(e,2./W[1]);e=e/np.maximum(np.hypot(gx,gy),.9)*1.8;a=(1-sm(.003,.013,e+(n-.5)*.010))*(1-sm(.40,.95,np.hypot(X,Y)+(n2-.5)*.8))*sm(.30,.52,noise(W[0],W[1],9*SS,63));put(x,y,w,h,8,-a*3,np.ones(W+(3,))*srgb('#16161a'),np.full(W,.9),np.clip(a,0,1)*.86)
cracks(256,704,256,256)
# --- さくらの花びら（まん中ほど多い） ---
def petals(x,y,w,h):
    S=3;im=Image.new('RGBA',(w*S,h*S),(238,176,196,0));d=ImageDraw.Draw(im)
    for i in range(3600):
        r=rng.random()**.62*.97;t=rng.random()*6.2832;r*=1+.10*np.sin(t*3+1)+.08*np.sin(t*5);px=(.5+.5*r*np.cos(t)*.94)*w*S;py=(.5+.5*r*np.sin(t)*.94)*h*S
        if not(3<px<w*S-3 and 3<py<h*S-3) or rng.random()<r**2.6:continue
        a=rng.random()*6.28;l=(1.5+1.0*rng.random())*S;b=l*(.58+.25*rng.random());k=rng.random();c=(int(232+20*k),int(158+56*k),int(182+44*k),255);q=[]
        for j in range(10):
            z=j/10*6.2832;R=1-.35*(abs(z-3.14159)<.35);u,v=l*np.cos(z)*R,b*np.sin(z);q.append((px+u*np.cos(a)-v*np.sin(a),py+u*np.sin(a)+v*np.cos(a)))
        d.polygon(q,fill=c)
    im=im.resize((w,h),Image.LANCZOS);a=np.asarray(im,np.float32)/255;al=a[...,3];mk=al>.02;ix=edt(~mk,return_distances=False,return_indices=True);C[y:y+h,x:x+w]=a[...,:3][ix[0],ix[1]];A[y:y+h,x:x+w]=np.clip(al*1.12,0,1);NR[y:y+h,x:x+w]=(.5,.5,.7)
petals(512,512,512,512)
im=Image.fromarray((np.dstack([np.clip(C,0,1),np.clip(A,0,1)])*255+.5).astype(np.uint8),'RGBA');im.save(OUT+'/cover.webp',quality=86,alpha_quality=88,method=6)
Image.fromarray((np.clip(NR,0,1)*255+.5).astype(np.uint8),'RGB').save(OUT+'/cover_n.webp',quality=84,method=6)
import os;print('cover',os.path.getsize(OUT+'/cover.webp'),'cover_n',os.path.getsize(OUT+'/cover_n.webp'))
if len(sys.argv)>2:
    g=np.full((N,N,3),.36,np.float32)*(0.9+.2*noise(N,N,1.,99)[...,None]);l=np.array([.45,.45,.77]);nn=NR*2-1;z=np.sqrt(np.clip(1-nn[...,0]**2-nn[...,1]**2,0,1));sh=np.clip(nn[...,0]*l[0]+nn[...,1]*l[1]+z*l[2],0,1)/.77;v=C*sh[...,None];Image.fromarray((np.clip(g*(1-A[...,None])+v*A[...,None],0,1)*255).astype(np.uint8)).save(sys.argv[2],quality=93)
