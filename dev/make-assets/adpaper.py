# 店の窓の広告（posters.py で撮った写真に、文字をのせる）： WORK=作業用フォルダ python3 -I adpaper.py
import os,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
B=os.environ['WORK'].rstrip('/')+'/rooms/';F='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'
def food(n,w):
    a=Image.open(B+'ad/'+n).convert('RGBA');a=a.crop(a.getbbox());k=w/a.width;a=a.resize((int(w),int(a.height*k)),Image.LANCZOS);r,g,b,al=a.split();c=Image.merge('RGB',(r,g,b));c=ImageEnhance.Brightness(c).enhance(1.75);c=ImageEnhance.Color(c).enhance(1.25);c.putalpha(al);return c
def T(d,x,y,s,z,c,st=0,sc=None,an='mm'):d.text((x,y),s,font=ImageFont.truetype(F,z),fill=c,anchor=an,stroke_width=st,stroke_fill=sc or c)
def grad(w,h,a,b):
    im=Image.new('RGB',(w,h));p=lambda q:[int(q[i:i+2],16) for i in(1,3,5)];A,Bb=p(a),p(b);d=ImageDraw.Draw(im)
    for y in range(h):t=y/h;d.line((0,y,w,y),fill=tuple(int(u*(1-t)+v*t) for u,v in zip(A,Bb)))
    return im
def star(d,x,y,r,n,c,k=.82):d.polygon([(x+math.cos(i*math.pi/n)*r*(k if i%2 else 1),y+math.sin(i*math.pi/n)*r*(k if i%2 else 1)) for i in range(2*n)],fill=c)
def put(im,f,x,y):
    s=Image.new('RGBA',im.size,(0,0,0,0));sh=Image.new('RGBA',f.size,(0,0,0,150));sh.putalpha(f.getchannel('A').point(lambda v:v*.45));s.paste(sh,(int(x-f.width/2),int(y-f.height/2+10)));s=s.filter(ImageFilter.GaussianBlur(8));im.paste(s,(0,0),s);im.paste(f,(int(x-f.width/2),int(y-f.height/2)),f)
W,H=360,500
im=grad(W,H,'#ffe27a','#f6b22c');d=ImageDraw.Draw(im);d.ellipse((40,120,320,400),fill='#fff3c4');put(im,food('cro.png',210),180,262);T(d,180,56,'焼きたて',66,'#8c2c10',3);T(d,180,424,'クロワッサン',46,'#5a2410',2);star(d,292,132,56,14,'#d8281c');T(d,292,132,'160円',34,'#ffffff',1);im.save(B+'ad0.png')
im=grad(W,H,'#ffe6ee','#f79ab4');d=ImageDraw.Draw(im);d.ellipse((24,150,336,420),fill='#ffffff');put(im,food('cake.png',270),180,290);T(d,180,58,'いちごの',58,'#b8143c',3);T(d,180,118,'ケーキフェア',48,'#b8143c',2);d.rectangle((0,440,W,H),fill='#b8143c');T(d,180,470,'期間限定',38,'#ffffff',2);im.save(B+'ad1.png')
im=grad(W,H,'#e8321e','#b81410');d=ImageDraw.Draw(im);star(d,180,250,168,20,'#ffe23a',.88);T(d,180,64,'ポイント',70,'#ffffff',3);T(d,160,248,'5',210,'#d01c14',10);T(d,250,292,'倍',84,'#d01c14',4);T(d,180,456,'毎週 金曜日',46,'#ffffff',2);im.save(B+'ad2.png')
im=grad(W,H,'#f4ecd8','#d9c9a2');d=ImageDraw.Draw(im);d.rectangle((14,14,W-14,H-14),outline='#7a4a24',width=4);put(im,food('car.png',270),180,300);star(d,78,96,54,12,'#d8401c');T(d,78,96,'新発売',32,'#ffffff',1);T(d,220,84,'手づくり',50,'#5c3418',2);T(d,220,146,'ケーキ',56,'#5c3418',3);T(d,180,448,'ひと切れ 280円',38,'#8c2c10',2);im.save(B+'ad3.png')
im=Image.new('RGB',(W,H),'#ffffff');d=ImageDraw.Draw(im);d.rectangle((0,0,W,150),fill='#1f7a4d');T(d,180,78,'スタッフ',68,'#ffffff',3);T(d,180,230,'募集中',92,'#1f7a4d',5);d.line((40,300,320,300),fill='#1f7a4d',width=4)
for i,s in enumerate(('時間 そうだんOK','週2日から','くわしくは 店内で')):T(d,180,340+i*46,s,32,'#333333',1)
im.save(B+'ad4.png')
im=grad(560,410,'#2c8fd0','#bfe6fa');d=ImageDraw.Draw(im);d.ellipse((330,120,540,330),fill='#ffffff');put(im,food('tea.png',240) if 0 else food('cake.png',180),436,232);T(d,170,96,'全品',92,'#ffffff',5,'#1a5a94');T(d,168,232,'20%',150,'#ffe23a',6,'#c8281c');T(d,170,350,'オフ',74,'#ffffff',4,'#1a5a94');im.save(B+'ad5.png')
