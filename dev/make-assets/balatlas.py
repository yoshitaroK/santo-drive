# バルカの布と板の絵を1枚（1024×1024）にまとめる： python3 -I balatlas.py <rugs.py の出力フォルダー> <出力.webp> [確認用.jpg]
#  じゅうたん6枚・クッション4枚・木の格子窓2枚・タイル・店の看板6枚・帯もよう2本。場所の表は 3h_desert.js の BA と合わせる
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D,O=sys.argv[1:3];W=1024;out=Image.new('RGB',(W,W),(90,60,40));rng=np.random.default_rng(5)
def fit(im,w,h):return im.convert('RGB').resize((w,h),Image.LANCZOS)
for i in range(6):out.paste(fit(Image.open(f'{D}/rugA{i}.png'),256,384),((i%4)*256,(i//4)*384))
for i in range(4):out.paste(fit(Image.open(f'{D}/cushA{i}.png'),128,128),(512+i*128,384))
def noise(w,h,s,a):
    n=rng.random((max(2,h//s[1]+2),max(2,w//s[0]+2)));im=Image.fromarray((n*255).astype(np.uint8)).resize((w,h),Image.BICUBIC);return (np.asarray(im).astype(np.float32)/255-.5)*a
def wood(w,h,c,k=1.,plank=0):
    n=noise(w,h,(60,3),.34)+noise(w,h,(20,1),.22)+noise(w,h,(90,30),.22);a=np.clip(np.array(c,np.float32)[None,None]*(1+n[...,None]*k),0,255)
    if plank:
        for y in range(plank,h-4,plank):a[y-1:y+1]*=.45
    return a
# 木の格子窓（むこうは暗い）：0=細かい斜め格子 1=丸い棒をつないだ形
for j in range(2):
    S=4;w,h=192*S,256*S;im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);
    if j==0:
        p=32*S//2;t=int(3.2*S)
        for k in range(-h//p-2,(w+h)//p+2):
            d.line([(k*p,0),(k*p+h,h)],fill=255,width=t);d.line([(k*p,0),(k*p-h,h)],fill=255,width=t)
    else:
        p=24*S;t=int(3*S);r=int(6.2*S)
        for x in range(p//2,w,p):d.line([(x,0),(x,h)],fill=255,width=t)
        for y in range(p//2,h,p):d.line([(0,y),(w,y)],fill=255,width=t)
        for x in range(p//2,w,p):
            for y in range(p//2,h,p):d.ellipse([x-r,y-r,x+r,y+r],fill=255)
    f=11*S
    for a in((0,0,w,f),(0,h-f,w,h),(0,0,f,h),(w-f,0,w,h),(0,h//2-f//2,w,h//2+f//2)):d.rectangle(a,fill=255)
    m=np.asarray(im.resize((192,256),Image.LANCZOS)).astype(np.float32)/255;bl=np.asarray(im.filter(ImageFilter.GaussianBlur(3*S)).resize((192,256),Image.LANCZOS)).astype(np.float32)/255
    gx=np.roll(m,1,0)-np.roll(m,-1,0);wd=wood(192,256,[(118,76,44),(96,60,36)][j],.8)*(1+.42*gx[...,None]);bg=np.array([13,9,7],np.float32)[None,None]*(1.6-1.1*bl[...,None])
    out.paste(Image.fromarray(np.clip(wd*m[...,None]+bg*(1-m[...,None]),0,255).astype(np.uint8)),(512+j*192,512))
# タイル（青と白の星もよう）128×256
S=4;w,h=128*S,256*S;im=Image.new('RGB',(w,h),(222,214,196));d=ImageDraw.Draw(im);p=64*S;C=[(28,82,110),(34,120,122),(196,140,52),(150,62,40)]
def star(x,y,r,q,c):
    pts=[]
    for i in range(16):
        a=i*np.pi/8;R=r if i%2==0 else r*q;pts.append((x+np.cos(a)*R,y+np.sin(a)*R))
    d.polygon(pts,fill=c)
for y in range(0,h+p,p):
    for x in range(0,w+p,p):
        star(x,y,p*.50,.62,C[0]);star(x,y,p*.34,.66,(226,220,206));star(x,y,p*.20,.70,C[2])
        star(x+p/2,y+p/2,p*.40,.60,C[1]);star(x+p/2,y+p/2,p*.24,.64,(226,220,206));d.ellipse([x+p/2-p*.08,y+p/2-p*.08,x+p/2+p*.08,y+p/2+p*.08],fill=C[3])
for k in range(0,w+1,p//2):d.line([(k,0),(k,h)],fill=(150,140,122),width=S)
for k in range(0,h+1,p//2):d.line([(0,k),(w,k)],fill=(150,140,122),width=S)
a=np.asarray(im.resize((128,256),Image.LANCZOS)).astype(np.float32);a*=1+noise(128,256,(16,16),.22)[...,None]+noise(128,256,(3,3),.10)[...,None];out.paste(Image.fromarray(np.clip(a,0,255).astype(np.uint8)),(896,512))
# 店の看板 340×84：色を塗った板に、筆で書いたような字
B=[('TAVIR LAMPS',(38,74,84),(238,222,186)),('OREMI CARPETS',(122,42,30),(240,214,160)),('ZAHUL SPICES',(178,112,36),(52,26,14)),('SAFENN TEA',(44,86,62),(236,224,190)),('DUNAR DATES',(92,56,34),(240,206,140)),('QELMA SILKS',(62,48,92),(236,214,196))]
F='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
for i,(t,bg,fg) in enumerate(B):
    S=4;w,h=340*S,84*S;m=Image.new('L',(w,h),0);d=ImageDraw.Draw(m);z=42*S
    while True:
        f=ImageFont.truetype(F,z);b=d.textbbox((0,0),t,font=f)
        if b[2]-b[0]<w-120*S:break
        z-=2*S
    d.text((w/2-(b[0]+b[2])/2,h/2-(b[1]+b[3])/2),t,font=f,fill=255);d.rectangle([7*S,7*S,w-7*S,h-7*S],outline=255,width=2*S)
    for x in(33*S,w-33*S):
        for r,c in((17,255),(11,0),(7,255)):
            d.polygon([(x+np.cos(k*np.pi/8)*r*S*(1 if k%2==0 else .62),h/2+np.sin(k*np.pi/8)*r*S*(1 if k%2==0 else .62)) for k in range(16)],fill=c)
    k=np.asarray(m.resize((340,84),Image.LANCZOS)).astype(np.float32)/255;wr=np.clip(.94+noise(340,84,(5,2),.9)+noise(340,84,(40,20),.7),0,1);a=wood(340,84,bg,.9,28);bare=wood(340,84,(120,84,54),1.);e=np.clip((noise(340,84,(9,3),1.)+noise(340,84,(60,24),.8)-.52)*6,0,1)[...,None]
    a=a*(1-e)+bare*e;q=(k*wr)[...,None]*(1-.75*e);a=a*(1-q)+np.array(fg,np.float32)*q;out.paste(Image.fromarray(np.clip(a,0,255).astype(np.uint8)),(i%3*342,768+i//3*85))
# 帯もよう 512×40（横にくり返せる）
for j,(c0,c1,c2) in enumerate([((132,36,26),(232,204,150),(28,62,88)),((30,74,86),(236,214,170),(188,96,34))]):
    S=4;w,h=512*S,40*S;im=Image.new('RGB',(w,h),c0);d=ImageDraw.Draw(im);d.rectangle([0,0,w,4*S],fill=c1);d.rectangle([0,h-4*S,w,h],fill=c1);p=32*S
    for x in range(0,w,p):
        for r,c in((15,c1),(10,c2),(5,c1)):d.polygon([(x+p/2,h/2-r*S),(x+p/2+r*S,h/2),(x+p/2,h/2+r*S),(x+p/2-r*S,h/2)],fill=c)
        for sy in(-1,1):d.polygon([(x-6*S,h/2+sy*13*S),(x+6*S,h/2+sy*13*S),(x,h/2+sy*4*S)],fill=c2)
    a=np.asarray(im.resize((512,40),Image.LANCZOS)).astype(np.float32);a*=1+noise(512,40,(2,2),.26)[...,None];out.paste(Image.fromarray(np.clip(a,0,255).astype(np.uint8)),(j*512,940))
# 布の織り目 1024×44（色は、置くときに掛ける）
y,x=np.mgrid[0:44,0:W];a=214+16*np.sin(x*2.1+.4*np.sin(y*.7))*np.sign(np.sin(y*1.57+.3))+noise(W,44,(2,2),30)-15+noise(W,44,(70,9),26)-13+noise(W,44,(2,40),20)-10
out.paste(Image.fromarray(np.repeat(np.clip(a,0,255)[...,None],3,2).astype(np.uint8)),(0,980))
out.save(O,quality=80,method=6)
if len(sys.argv)>3:out.save(sys.argv[3],quality=92)
import os;print(O,round(os.path.getsize(O)/1024),'KB')
