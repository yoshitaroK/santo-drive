# 商品の箱・びん・本の背・品書き・ポスターの絵を作る（店名・商品名は架空、実在のロゴは使わない）
import os,random,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
B=os.environ['WORK'].rstrip('/')+'/rooms/';R=random.Random(7);F='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';fn=lambda s:ImageFont.truetype(F,s)
S=2048;C=128;im=Image.new('RGB',(S,S),'#888');d=ImageDraw.Draw(im)
P=['#c8352a','#e8a21c','#1f7a4d','#24476b','#f0ece0','#8c2a56','#e86a24','#3f8fb8','#f4d24a','#7a4a2a','#2c2c30','#9cc04a','#d8506a','#6a4a9a','#e9e2cf','#b0202a']
def hexm(a,b,t):
    p=lambda h:[int(h[i:i+2],16) for i in(1,3,5)];return tuple(int(x*(1-t)+y*t) for x,y in zip(p(a),p(b)))
def cell(i):return(i%16*C,i//16*C)
def bars(x,y,w,n,c,h=5):
    for k in range(n):d.rectangle((x,y+k*(h+4),x+w*R.uniform(.45,1),y+k*(h+4)+h),fill=c)
W_=['しお','茶','みそ','うめ','ゆず','抹茶','こめ','豆','あめ','のり','だし','黒糖','柚子','麦','くり','もち']
for i in range(256):
    x,y=cell(i);r=i//16
    if r<4:   # お菓子・食品
        a,b=R.sample(P,2);d.rectangle((x,y,x+C,y+C),fill=a);k=R.randint(0,4)
        if k==0:d.ellipse((x+18,y+42,x+110,y+118),fill=b);d.ellipse((x+40,y+60,x+92,y+104),fill=hexm(b,'#ffffff',.45))
        elif k==1:d.rectangle((x,y+70,x+C,y+C),fill=b);d.ellipse((x+30,y+54,x+98,y+110),fill=hexm('#d9a040','#ffffff',.2))
        elif k==2:d.polygon([(x,y+C),(x+C,y+40),(x+C,y+C)],fill=b);d.ellipse((x+50,y+60,x+116,y+116),fill=hexm(a,'#ffffff',.6))
        elif k==3:
            for q in range(5):d.rectangle((x+q*26,y+60,x+q*26+13,y+C),fill=b)
        else:d.rectangle((x+14,y+46,x+C-14,y+C-12),fill=b);d.ellipse((x+34,y+56,x+94,y+108),fill=hexm('#8a4a20','#ffffff',.15))
        d.text((x+12,y+6),R.choice(W_),font=fn(38),fill='white' if a not in('#f0ece0','#e9e2cf','#f4d24a') else '#222')
    elif r<6: # 薬の箱
        a=R.choice(P[:4]+P[5:8]+P[12:14]);d.rectangle((x,y,x+C,y+C),fill='#fbfbf9');k=R.randint(0,2)
        if k==0:d.rectangle((x,y,x+C,y+38),fill=a)
        elif k==1:d.rectangle((x,y+84,x+C,y+C),fill=a);d.ellipse((x+80,y+20,x+116,y+56),fill=a)
        else:d.polygon([(x,y),(x+58,y),(x+20,y+C),(x,y+C)],fill=a)
        bars(x+30,y+48,80,3,'#6a7680')
    elif r<8: # 缶・びんのラベル
        a,b=R.sample(P,2);d.rectangle((x,y,x+C,y+C),fill=a);d.rectangle((x,y+30,x+C,y+92),fill=b);d.ellipse((x+38,y+34,x+90,y+88),fill=hexm(a,'#ffffff',.3))
    elif r<10:# 雑誌・本の表紙
        a,b=R.sample(P,2)
        for q in range(C):d.line((x,y+q,x+C,y+q),fill=hexm(a,b,q/C))
        d.ellipse((x+36,y+40,x+92,y+104),fill=hexm('#caa080',a,.2));d.rectangle((x+24,y+92,x+104,y+C),fill=hexm(b,'#111111',.4));bars(x+8,y+8,104,1,'#ffffff',16);bars(x+8,y+40,34,4,'#ffffff')
    elif r<12:# 本の背（細長い箱にはる）
        a=R.choice(P+['#e8e4d8','#ddd6c4','#cfd6da','#3a4a3a','#5a2a2a','#f2f0ea','#22324a']);d.rectangle((x,y,x+C,y+C),fill=a);lt=sum(hexm(a,a,0))<330;c='#f2e6c0' if lt else '#2a2a2a';d.rectangle((x,y+8,x+C,y+13),fill=c);d.rectangle((x,y+108,x+C,y+113),fill=c)
        for q in range(4):d.rectangle((x+36,y+24+q*17,x+92,y+35+q*17),fill=c)
    elif r<14:# お茶の缶・化粧品
        a,b=R.sample(['#2f5a3a','#8a2a24','#e9dfc4','#c9a24a','#20242a','#d9b9a4','#5a7a8a','#f2ece0','#7a3a5a'],2);d.rectangle((x,y,x+C,y+C),fill=a);d.rectangle((x+26,y+34,x+C-26,y+100),fill=b);bars(x+40,y+48,48,3,a);d.rectangle((x,y+4,x+C,y+10),fill=b)
    else:
        a=R.choice(P);d.rectangle((x,y,x+C,y+C),fill=a)
im.save(B+'labels.png')
# 品書きの札（たて書き）
def menu(name,items,bg='#f6edd2',ft=None,fg='#1a1410',red='#b8281e',w=1024,h=420,cw=78,rot=0):
    n=len(items);q=Image.new('RGBA',(w,h),(0,0,0,0));e=ImageDraw.Draw(q);g=(w-n*cw)/(n+1)
    for i,t in enumerate(items):
        x=g+i*(cw+g);y=R.uniform(0,10);e.rectangle((x,y,x+cw,h-14+y*.5),fill=bg);e.rectangle((x+4,y+4,x+cw-4,h-18+y*.5),outline=red,width=2);t,p=t
        z=min(52,(h-110)/len(t))
        for k,ch in enumerate(t):e.text((x+cw/2,y+20+k*z*1.02+z/2),ch,font=ImageFont.truetype(ft or F,int(z)),fill=fg,anchor='mm')
        e.text((x+cw/2,h-48),p,font=fn(26),fill=red,anchor='mm')
    q.save(B+name)
menu('menu_ramen.png',[('しょうゆ','780'),('味噌','850'),('塩ねぎ','820'),('ちゃあしゅう','980'),('つけめん','900'),('ぎょうざ','400'),('半ちゃあはん','380'),('煮たまご','120'),('ビール','500')])
menu('menu_izakaya.png',[('焼き鳥','180'),('枝豆','320'),('さしみ盛り','980'),('だし巻き','450'),('もつ煮','480'),('冷やっこ','280'),('ほっけ','720'),('地酒','600'),('梅酒','450'),('お茶漬け','420')],bg='#e9d6a4')
menu('menu_cn.png',[('牛肉面','22'),('葱油面','15'),('小馄饨','12'),('生煎','10'),('辣肉面','20'),('排骨面','24'),('凉拌黄瓜','8'),('酸梅汤','6')],bg='#a8251c',ft='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',fg='#ffe9b0',red='#ffd070')
# 黒板のメニュー
def board(name,title,L,bg='#1d2422',w=640,h=420):
    q=Image.new('RGB',(w,h),bg);e=ImageDraw.Draw(q)
    e.text((w/2,46),title,font=fn(50),fill='#f4efe0',anchor='mm');e.line((60,82,w-60,82),fill='#d9c48a',width=3)
    for i,(a,b) in enumerate(L):
        x=40+(i%2)*(w/2);y=104+(i//2)*50;e.text((x,y),a,font=fn(30),fill='#efe9da');e.text((x+w/2-70,y),b,font=fn(30),fill='#e8b84a',anchor='ra')
    q.filter(ImageFilter.GaussianBlur(.5)).save(B+name)
board('board_cafe.png','COFFEE & BAKES',[('House blend','4'),('Latte','5'),('Flat white','5'),('Cold brew','5'),('Oat mocha','6'),('Tea','3'),('Scone','4'),('Muffin','4'),('Bagel','5'),('Cookie','3')])
board('board_deli.png','TODAY',[('Turkey club','9'),('Hot pastrami','11'),('Veggie melt','8'),('Meatball','10'),('Soup','6'),('Slaw','4'),('Pickle','2'),('Lemonade','3'),('Fries','4'),('Pie','5')],bg='#202020')
board('board_grill.png','GRILL',[('Ribeye','28'),('Half chicken','19'),('Salmon','22'),('Burger','15'),('Mac & cheese','9'),('Greens','7'),('Cornbread','5'),('Red ale','7')],bg='#241a16')
# 抽象画
def paint(name,w,h,sd,pal):
    r=random.Random(sd);q=Image.new('RGB',(w,h),pal[0]);e=ImageDraw.Draw(q)
    for k in range(46):
        c=r.choice(pal);x,y=r.uniform(-.1,1)*w,r.uniform(-.1,1)*h;a,b=r.uniform(.08,.6)*w,r.uniform(.03,.35)*h;t=r.randint(0,2)
        if t==0:e.rectangle((x,y,x+a,y+b),fill=c)
        elif t==1:e.ellipse((x,y,x+b*1.4,y+b*1.4),fill=c)
        else:e.line((x,y,x+a,y+b),fill=c,width=int(r.uniform(4,26)))
        if k in(16,32):q=q.filter(ImageFilter.GaussianBlur(5));e=ImageDraw.Draw(q)
    q.filter(ImageFilter.GaussianBlur(1)).save(B+name)
for i,(w,h,p) in enumerate([(700,520,['#e9e2d2','#1f3a5a','#c8502a','#e0b04a','#2a2a2a']),(520,640,['#16202a','#e8d8b8','#b8302a','#4a7a8a','#d89a3a']),(760,460,['#d8c9b0','#3a5a3a','#8aa06a','#20302a','#e8dcc0']),(520,520,['#f2efe8','#202020','#c83a3a','#f0c040','#3a6aa8']),(900,480,['#23324a','#4a6a8a','#d8c8a8','#e8a05a','#101a28']),(460,620,['#7a2a2a','#e8c8a0','#2a1a1a','#c86a3a','#f2e2c8'])]):paint(f'art{i}.png',w,h,i+3,p)
# 風景画（額用）
def land(name,sd):
    r=random.Random(sd);w,h=600,420;q=Image.new('RGB',(w,h));e=ImageDraw.Draw(q);sk=r.choice([('#8fb0c8','#e8dcc0'),('#6a86a8','#f0c890'),('#a8bcc0','#f2ead8')])
    for y in range(h):e.line((0,y,w,y),fill=hexm(*sk,min(1,y/h/.6)))
    for k,c in enumerate(['#7a92a0','#5a7a6a','#4a6a3a','#6a7a3a']):
        yb=h*(.45+k*.12);pts=[(0,h)];a=r.uniform(0,6)
        for x in range(0,w+1,20):pts.append((x,yb-28*math.sin(x/w*(3+k)+a)-r.uniform(0,8)))
        e.polygon(pts+[(w,h)],fill=c)
    for k in range(14):x,y=r.uniform(0,w),r.uniform(h*.6,h*.95);z=r.uniform(12,34);e.ellipse((x-z,y-z*1.5,x+z,y),fill=r.choice(['#2f4a2a','#3f5a2f','#54662f']))
    q.filter(ImageFilter.GaussianBlur(2)).save(B+name)
for i in range(4):land(f'land{i}.png',i+20)
# 掛け軸（水墨画ふう）
def scroll(name,t):
    q=Image.new('RGB',(260,760),'#7a5a34');e=ImageDraw.Draw(q);e.rectangle((22,60,238,700),fill='#efe6cf');r=random.Random(len(t))
    for k in range(3):
        y=360+k*70;pts=[(22,700)]+[(x,y-60*abs(math.sin(x/60+k*1.7))-r.uniform(0,10)) for x in range(22,240,8)]+[(238,700)];e.polygon(pts,fill=('#b9b4a4','#94907f','#6e6b5e')[k])
    for i,c in enumerate(t):e.text((196,110+i*52),c,font=fn(44),fill='#1a1714',anchor='mm')
    e.rectangle((180,110+len(t)*52,212,142+len(t)*52),fill='#b02a20');q.filter(ImageFilter.GaussianBlur(.8)).save(B+name)
scroll('scroll.png','清風明月')
# カラオケのポスター・ネオン
q=Image.new('RGB',(1024,420),'#120a1c');e=ImageDraw.Draw(q)
for i,(t,c) in enumerate([('うたって',"#ff4fb0"),('わらって',"#4fd8ff"),('おどって',"#ffe04f")]):e.text((180+i*330,130+i%2*90),t,font=fn(76),fill=c,anchor='mm')
g=q.filter(ImageFilter.GaussianBlur(12));Image.blend(q,g,.45).save(B+'neon.png')
print('ok')
