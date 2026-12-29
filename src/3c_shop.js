/* ---------- お店（正面の窓とドア、看板、日よけ、のぞいて見える店内） ----------
   店内は、本物の立体の家具で作った部屋を撮った絵 shop_r（18部屋）と、手前のいす・人の絵 shop_f を、奥行きをつけて映す（gfx.js の shop）。
   窓わくとドアは shop_w（6種類×4枚）。看板の文字だけ、ここで描く。店名はすべて架空 */
const SERIF='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP","IPAPMincho",serif',LATIN='"Didot","Bodoni 72","Georgia","Times New Roman",serif',GROT='"Avenir Next Condensed","Helvetica Neue","Arial Narrow",Arial,sans-serif',KAI='"STKaiti","Kaiti SC","KaiTi","STSong","Songti SC","Noto Serif CJK SC","WenQuanYi Zen Hei",serif';
/* 店名, 小さい文字, 看板の色, 文字の色, 文字の形, 照明（0=箱が光る 1=上からの電球 2=文字が光る）, 正面（0日本のアルミ 1日本の木 2英国の木 3米国の金属 4黒い金属 5中国の木）, わくの色, 部屋, 日よけの色（/ がつくと、しま） */
const SHOPS=[
 ['麺屋こまどり','手もみ中華そば','#a8281c','#fff3d0',SERIF,1,1,'#ffffff',0],['喫茶 月しずく','COFFEE & TOAST','#4a2f1c','#f3dcaa',SERIF,1,2,'#5a3a26',1,'/#6a3d24'],['ほしぞらマート','24 HOURS OPEN','#1f7a4d','#ffffff',JP,0,0,'#f4f6f6',2],['くすり みつば堂','DRUG STORE','#f0bd18','#3b1b00',JP,0,0,'#f4f6f6',3],
 ['居酒屋 よいどれ舟','炭火焼・地酒','#5e1a14','#ffd67a',SERIF,1,1,'#ffffff',4],['灯台書房','BOOKS & STATIONERY','#1d3a5c','#ffffff',SERIF,2,0,'#8d8578',5],['花 つゆくさ','FLOWER SHOP','#e9e6da','#4c6b26',SERIF,1,2,'#dfe5d6',6,'/#5f8a3a'],['カラオケ うた丸','KARAOKE','#7a1f86','#ffffff',JP,0,4,'#ffffff',7],
 ['TUPPENNY & MOSS','GIFTS & CURIOS','#16382a','#e9cf93',LATIN,1,2,'#2a5542',9],['The Gilded Otter','ALES · WINES · KITCHEN','#14233f','#f1cf73',LATIN,1,2,'#27426e',8],['PEMBLE TEA ROOMS','EST. 1894','#6d1f28','#f7e8cf',LATIN,1,2,'#8a3440',10,'/#7a2630'],['Marlow Books','NEW · USED · RARE','#23262a','#efe3c4',LATIN,1,2,'#3a4048',5],
 ['CAPSTONE DELI','SANDWICHES · SOUPS','#6a2c1c','#fff4e0',GROT,1,3,'#ffffff',11,'/#7a3422'],['Potomoor Coffee','ROASTED DAILY','#22352f','#ffffff',GROT,2,3,'#ffffff',12,'#2f4b44'],['LARKSPUR GALLERY','MODERN PRINTS','#26282c','#f0eadb',LATIN,2,3,'#ffffff',13],['Fifth & Elm Grill','STEAKS · RED ALE','#3a1c26','#f3dfb8',LATIN,1,3,'#ffffff',8,'#4a2430']];
const SHOPS2=[
 ['小满面馆','现擀现煮','#8f1f16','#ffe2a0',KAI,1,5,'#ffffff',14],['云雀茶馆','茗茶 · 点心','#2a4234','#f3e3b5',KAI,1,5,'#ffffff',15],['便利 小橘灯','24H','#f08a24','#ffffff',SC,0,0,'#f4f6f6',2],['白露药房','PHARMACY','#12805a','#ffffff',SC,0,0,'#f4f6f6',3],
 ['老槐馄饨','老汤手包','#4a2416','#ffdc94',KAI,1,5,'#ffffff',14],['夜航书店','NIGHT FLIGHT BOOKS','#122a42','#ffffff',SC,2,4,'#ffffff',5],['半夏花店','FLOWERS','#e9eadf','#44643a',KAI,1,4,'#ffffff',6,'/#5f8a4a'],['锦溪生煎','皮薄汁多','#c4841a','#3b1600',SC,0,5,'#ffffff',16],
 ['青柚果饮','FRESH JUICE','#23936e','#ffffff',SC,0,4,'#ffffff',12],['星屑咖啡','STARDUST COFFEE','#1c1e24','#ffd98c',SC,2,4,'#ffffff',12,'#23262d'],['棠梨点心','手工糕点','#e0a43a','#4a1a00',KAI,0,5,'#ffffff',16],['石榴钟表','WATCHES','#5c101c','#ffe4bd',SC,2,5,'#ffffff',9],
 ['竹影旅社','BOUTIQUE INN','#2c4422','#f4ecc8',KAI,1,5,'#ffffff',15],['银杏眼镜','OPTICAL','#1b1f25','#ffffff',SC,2,4,'#ffffff',17],['海棠照相','PHOTO STUDIO','#a83c60','#ffffff',SC,0,4,'#ffffff',13],['南风裁缝','TAILOR','#333c58','#f7e6c0',KAI,1,5,'#ffffff',17]];
/* 看板の文字と窓わくを1枚の画像（2048×2048）に。看板1つは 512×96＝実物の 5.3m×1m */
function shopTex(im){const S=2048,c=canvas(S,S),g=c.getContext('2d');g.drawImage(im.shop_w,0,S-1212);g.textAlign='center';g.textBaseline='middle';
  [...SHOPS,...SHOPS2].forEach((s,i)=>{const[nm,sub,bg,fg,ff,ty]=s,w=512,h=96,la=ff===LATIN||ff===GROT;g.save();g.translate(i%4*w,(i>>2)*h);g.beginPath();g.rect(0,0,w,h);g.clip();g.fillStyle=bg;g.fillRect(0,0,w,h);
    const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,255,255,.10)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(0,0,0,.20)');g.fillStyle=q;g.fillRect(0,0,w,h);
    if(i===2||i===18){g.fillStyle=i===2?'#f08a2c':'#ffffff';g.fillRect(0,4,w,9);g.fillStyle=i===2?'#ffffff':'#2f8a4a';g.fillRect(0,13,w,5);g.fillStyle=i===2?'#ffffff':'#ffffff';g.fillRect(0,80,w,4)}
    if(ty===1){g.strokeStyle=fg;g.globalAlpha=.55;g.lineWidth=1.6;g.beginPath();g.moveTo(0,9);g.lineTo(w,9);g.moveTo(0,h-9);g.lineTo(w,h-9);g.stroke();g.globalAlpha=1}
    const wt=ff===JP||ff===SC?'900':ff===GROT?'700':ff===LATIN?'700':'700',ft=z=>g.font=`${wt} ${z}px ${ff}`,sp=ff===SERIF||ff===KAI||ff===SC?1.16:ff===LATIN?1.05:1.03;let z=la?47:54;const cs=[...nm],W=()=>cs.reduce((a,k)=>a+g.measureText(k).width*sp,0);ft(z);while(W()>w-(sub?70:50)){z-=1;ft(z)}
    const T0=(dx,dy,col,a)=>{g.globalAlpha=a;g.fillStyle=col;let x=w/2-W()/2;for(const k of cs){const u=g.measureText(k).width*sp;g.fillText(k,x+u/2+dx,40+dy);x+=u}g.globalAlpha=1};
    const dk=lin(fg).reduce((a,b)=>a+b)>lin(bg).reduce((a,b)=>a+b);T0(2.4,2.8,'#000',dk?.55:.16);T0(1.2,1.4,'#000',dk?.45:.12);T0(0,0,fg,1);T0(0,-.9,'#fff',dk?.22:.10);T0(0,.0,fg,.75);
    if(sub){g.font=`600 ${la?13:14}px ${la?GROT:ff===JP||ff===SC?GROT+','+ff:ff}`;const cs2=[...sub],k=4,L=cs2.reduce((a,b)=>a+g.measureText(b).width+k,0);let x=w/2-L/2;g.fillStyle=fg;g.globalAlpha=.88;for(const b of cs2){const u=g.measureText(b).width+k;g.fillText(b,x+u/2,75);x+=u}g.fillRect(w/2-L/2-34,74,24,1.5);g.fillRect(w/2+L/2+10,74,24,1.5);g.globalAlpha=1}
    g.restore()});
  const o=(t,a)=>{t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.premultiplyAlpha=true;t.anisotropy=min(maxAniso,a);return t};return mat('shop',[o(tex(c,false),8),o(imgTex(im.shop_r),1),o(imgTex(im.shop_f),1)])}
/* バルカの市場の店の中：つぼとランプ・じゅうたん・香辛料・茶店の4部屋（作り方は dev/make-assets/rooms3.py）。ガラスも窓わくもない */
function shopTexB(im){const o=(t,a)=>{t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.premultiplyAlpha=true;t.anisotropy=min(maxAniso,a);return t};return mat('shop',[o(tex(canvas(4,4),false),1),o(imgTex(im.shop_br),1),o(imgTex(im.shop_bf),1)])}
/* 店1軒の正面を立てる。A,C＝外から見て左と右の下の角 [x,z]、y0＝地面、H＝上の階までの高さ、id＝店の番号（16から上は上海風）。乱数の順番を変えないように、ちがいは場所から決める */
function shopF(A,C,y0,H,id){const W=hypot(C[0]-A[0],C[1]-A[1]),ex=(C[0]-A[0])/W,ez=(C[1]-A[1])/W,Q=(u,o,y)=>[A[0]+ex*u-ez*o,y0+y,A[1]+ez*u+ex*o],m=Q(W/2,0,0),s=(id<16?SHOPS:SHOPS2)[id&15],[,,bg,,,ty,st,fr,rm,aw]=s,G=B('shop',m[0],m[2]),S=B('solid',m[0],m[2]),p=B('prop',m[0],m[2]),r=atan2(-ez,ex),sd=floor(hash2(m[0],m[2])*63.99),Z=3,F=.17,k0=lin(bg);
  G.quad(Q(0,0,0),Q(W,0,0),Q(W,0,Z),Q(0,0,Z),lin(fr),[0,0,W,Z],1+rm+st*32+(sd+.25)/64,W);
  // 看板の箱
  const a=.03,b=W-.03,k=k0.map(v=>v*.55+.004);G.quad(Q(a,F,Z),Q(b,F,Z),Q(b,F,H),Q(a,F,H),k0,[a,0,b,1],-(1+id+ty*64)-.25,W);
  S.quad(Q(a,F,H),Q(b,F,H),Q(b,0,H),Q(a,0,H),k);S.quad(Q(a,0,Z),Q(b,0,Z),Q(b,F,Z),Q(a,F,Z),k);S.quad(Q(a,0,Z),Q(a,F,Z),Q(a,F,H),Q(a,0,H),k);S.quad(Q(b,F,Z),Q(b,0,Z),Q(b,0,H),Q(b,F,H),k);
  // 両はしの柱
  const box=(u,o,y,w,h,d,c)=>{const q=Q(u,o,y);S.box(q[0],q[1],q[2],w,h,d,r,c)},pk=st===2?lin(fr).map(v=>v*.92):lin(['#b9b6ae','#3a2a20','','#a89c88','#2e3033','#4a2620'][st]);for(const u of[.11,W-.11]){box(u,.05,0,.22,Z,.12,pk);if(st===2||st===3)box(u,.07,0,.27,.42,.17,pk)}
  if(st===2){box(W/2,F+.02,H-.07,W-.02,.11,.36,pk);box(W/2,.12,Z-.05,W-.02,.07,.26,pk)}else if(st===3)box(W/2,F-.02,H-.05,W-.02,.09,.30,pk);
  // 看板を照らす電球の腕
  if(ty===1){const n=max(1,round(W/1.9)),d=lin(st===1||st===5?'#1a1613':'#23211e');for(let i=0;i<n;i++){const u=(i+.5)*W/n,c=Q(u,.60,H+.06);p.beam(Q(u,F-.02,H-.04),Q(u,F+.10,H+.20),.035,d);p.beam(Q(u,F+.10,H+.20),Q(u,.60,H+.20),.035,d);p.cyl(c[0],c[1],c[2],.12,.035,.15,d,7);p.cyl(c[0],c[1]-.02,c[2],.07,.09,.03,lin('#ffd9a0'),6,{e:3})}}
  // 日よけ
  if(aw){const ac=lin(aw.replace('/','')),o0=F+.01,o1=1.20,y1=Z-.02,y2=2.50,l=.16,h=W-.16,v=aw[0]==='/'?1:-1;G.quad(Q(l,o1,y2),Q(h,o1,y2),Q(h,o0,y1),Q(l,o0,y1),ac,[0,0,h-l,1],-2000,v);G.quad(Q(l,o1,y2-.20),Q(h,o1,y2-.20),Q(h,o1,y2),Q(l,o1,y2),ac,[0,0,h-l,1],-2001,v);G.quad(Q(l,o0,y1-.02),Q(h,o0,y1-.02),Q(h,o1-.01,y2-.01),Q(l,o1-.01,y2-.01),ac,[0,0,h-l,1],-2002,v);
    for(const[u,f]of[[l,0],[h,1]]){const T=[Q(u,o0,y2-.04),Q(u,o1,y2-.04),Q(u,o1,y2),Q(u,o0,y1)];f?T.reverse():0;G.quad(f?T[3]:T[0],f?T[2]:T[1],f?T[1]:T[2],f?T[0]:T[3],ac,[0,0,.1,1],-2001,-1);G.quad(f?T[2]:T[1],f?T[3]:T[0],f?T[0]:T[3],f?T[1]:T[2],ac,[0,0,.1,1],-2002,-1)}}}
