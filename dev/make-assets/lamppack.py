# 灯火・ホイールの絵を1枚（512×512）にまとめる： WORK=作業用フォルダ python3 lamppack.py <出す場所/lamps.webp>  透明度＝夜に光る所（127=光らない 255=いちばん光る）
import os,sys,json,numpy as np;from PIL import Image,ImageDraw,ImageFont
W=os.environ.get('WORK','.')+'/car/lamp/'
RECT=dict(headR=(0,0,160,160),headK=(164,0,160,160),tailH=(328,0,100,160),tailV=(432,0,60,160),headW=(0,164,200,120),headS=(204,164,200,120),rimA=(408,164,104,104),tailW=(0,288,200,120),tailS=(204,288,200,120),rimS=(408,272,104,104),grilH=(0,412,200,100),grilB=(204,412,100,100),lampT=(408,380,104,30),plateW=(308,412,96,48),plateL=(308,464,96,20),plateB=(308,488,96,24),plateY=(408,414,104,48),plateG=(408,466,104,46),destL=(0,516,164,28),destT=(168,516,164,28),destS=(336,516,164,28),logo=(0,546,300,30))
HH=576
NAMES=list(RECT)
def uv():return [[round(v,5) for v in ((x+.75)/512,1-(y+h-.75)/HH,(x+w-.75)/512,1-(y+.75)/HH)] for x,y,w,h in RECT.values()]   # 左下→右上
def hexm(w,h,s=9.):   # 六角の網（格子の奥は暗い）
    y,x=np.mgrid[0:h*4,0:w*4]/4.;a=2*np.pi/3;q=np.stack([x,y],-1)/s;r=np.array([1,1.7320508]);hh=r/2
    A=np.mod(q,r)-hh;B=np.mod(q-hh,r)-hh;g=np.where((A**2).sum(-1,keepdims=True)<(B**2).sum(-1,keepdims=True),A,B);g=np.abs(g);d=np.maximum(g[...,0],g@(r/2));e=.5-d;k=np.clip((.11-e)/.03,0,1);t=np.clip(1-y/h,0,1)[...,None];sh=np.clip((e-.02)/.09,0,1)
    im=(np.array([.10,.105,.11])*(.55+.45*t)*(1.35-.7*sh[...,None]))*k[...,None]+np.array([.010,.010,.011])*(1-k[...,None]);return im
def bars(w,h,n=5):
    y,x=np.mgrid[0:h*4,0:w*4]/4.;f=np.mod(y/h*n,1);k=np.clip((.42-np.abs(f-.5))/.05,0,1);s=np.where(f<.30,.95,np.where(f<.5,.62,.22));im=np.stack([s*.62,s*.63,s*.65],-1)*k[...,None]+np.array([.010,.010,.011])*(1-k[...,None])
    v=np.abs(np.mod(x/w*8+.5,1)-.5)<.012;im[v&(k<.5)]*=2.2;return im
def plate(w,h,bg,fg,a,b,k=8):   # 番号札（架空の番号）
    F='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';W_,H_=w*k,h*k;im=Image.new('RGB',(W_,H_),bg);d=ImageDraw.Draw(im);d.rectangle((k,k,W_-k-1,H_-k-1),outline=fg,width=max(2,k//2))
    def t(s,x,y,z,bold):f=ImageFont.truetype(F,int(z));d.text((x*W_,y*H_),s,font=f,fill=fg,anchor='mm',stroke_width=bold,stroke_fill=fg)
    if a:t(a,.5,.23,H_*.30,3);t(b,.5,.66,H_*.56,9)
    else:t(b,.5,.52,H_*.80,7)
    return np.asarray(im.resize((w,h),Image.LANCZOS))
DEST=dict(destL='24 RIVERSIDE',destT='7  中央駅前 CENTRAL',destS='26路  江南中心')
PLATE=dict(plateW=((236,238,232),(24,64,44),'SD 300','48-07'),plateY=((236,190,30),(16,16,16),'三都 580','72-15'),plateG=((20,92,52),(236,240,232),'三都 501','30-84'),plateB=((22,52,130),(240,242,245),'','S-T4826'),plateL=((240,196,40),(12,12,12),'','LV62 SDK'))
def small(im,w,h):a=(np.clip(im,0,1)**(1/2.2)*255).astype(np.uint8);return np.asarray(Image.fromarray(a).resize((w,h),Image.LANCZOS))
def main(out):
    A=np.zeros((HH,512,4),np.uint8);A[...,3]=127
    for n,(x,y,w,h) in RECT.items():
        m=np.zeros((h,w))
        if n=='grilH':c=small(hexm(w,h),w,h)
        elif n=='grilB':c=small(bars(w,h),w,h)
        elif n in DEST:
            F='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';im=Image.new('RGB',(w*8,h*8),(10,10,11));d=ImageDraw.Draw(im);z=int(h*6);z=int(min(z,z*w*8*.95/ImageFont.truetype(F,z).getlength(DEST[n])));d.text((w*4,h*4.2),DEST[n],font=ImageFont.truetype(F,z),fill=(255,168,40),anchor='mm',stroke_width=5,stroke_fill=(255,168,40));c=np.asarray(im.resize((w,h),Image.LANCZOS)).copy();m=np.clip((c[...,0]-20)/200.,0,1)
            if (h//2)%2==0:c[::2]=(c[::2]*.72).astype(np.uint8)
        elif n=='logo':
            F='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';im=Image.new('RGB',(w*4,h*4),(255,255,255));d=ImageDraw.Draw(im);d.text((w*2,h*2.1),'ミナト急送  MINATO EXPRESS',font=ImageFont.truetype(F,int(h*2.5)),fill=(20,60,130),anchor='mm',stroke_width=4,stroke_fill=(20,60,130));c=np.asarray(im.resize((w,h),Image.LANCZOS))
        elif n in PLATE:c=plate(w,h,*PLATE[n])
        elif n=='lampT':c=plate(w,h,(248,246,238),(28,28,30),'','TAXI')[...,:].copy();c[:2]=c[-2:]=(240,238,230);c[:,:2]=c[:,-2:]=(240,238,230);m[:]=np.clip(c.mean(-1)/245.,0,1)*.88
        else:
            c=np.asarray(Image.open(W+n+'_c.png').convert('RGB').resize((w,h),Image.LANCZOS))
            if n[:4]=='tail':   # 光っていないときの赤い樹脂は、もっと深い赤
                f=c.astype(float);r,g,b=f.transpose(2,0,1);k=np.clip((r-g)/40,0,1)*(np.abs(g-b)<40);f=np.stack([r*(1-.22*k),g*(1-.72*k),b*(1-.72*k)],-1);c=f.astype(np.uint8)
            if os.path.exists(W+n+'_m.png'):m=np.asarray(Image.open(W+n+'_m.png').convert('L').resize((w,h),Image.LANCZOS))/255.
        A[y:y+h,x:x+w,:3]=c;A[y:y+h,x:x+w,3]=np.round(127+128*m);# すきまは、ふちの色でうめる
        for a,b,s in((y+h,min(HH,y+h+4),(slice(None),)),):A[a:b,x:x+w]=A[y+h-1:y+h,x:x+w]
        if x+w<512:A[y:y+h,x+w:x+w+4]=A[y:y+h,x+w-1:x+w][:, :1]
    Image.fromarray(A,'RGBA').save(out,quality=84,alpha_quality=80,method=6,exact=True);print(os.path.getsize(out),'バイト');Image.fromarray(A[...,:3]).save(W+'../atlas.png')
if __name__=='__main__':main(sys.argv[1])
