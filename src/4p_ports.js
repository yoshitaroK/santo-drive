/* ---------- 4p. 港 ----------
   港の表。1行足すと、その街に港ができる（TOWN にその街があるときだけ）。
   x,z=岸の線の上の点で、のりばの正面　h=海の向き（前=(sin h,cos h)）　名前は name
   港の中の場所は (a,b)：b=岸の線から海の方へ何m（陸はマイナス）、a=海を向いて左へ何m
   a0,a1=岸壁の左右の端　D=岸壁のおくゆき　PL=桟橋の長さ　way=道から港までの舗装 [a0,b0,a1,b1]　clr=建物・木・柵を置かない所　st=見た目（T倉庫 L石の岸壁 D白いボートハウス N漁港 S荷役クレーン B砂漠） */
const PORTS={
  T:{name:'東京港',en:'TOKYO PORT',x:-150,z:468,h:-PI/2,a0:-46,a1:10.4,D:28,PL:30,way:[[-6.5,-41.5,6.5,0]],clr:[[-9.4,-38.6,10.4,2],[-46,-2,10.4,2]],st:'T'},
  L:{name:'ロンドン港',en:'LONDON PORT',x:-530,z:-239.5,h:-PI/2,a0:-30,a1:30,D:26,PL:30,way:[[-5,-22,5,0]],clr:[[-5.6,-23,5.6,2],[-30,-2,30,2]],st:'L'},
  D:{name:'DC港',en:'DC PORT',x:610,z:-205,h:PI/2,a0:-30,a1:30,D:26,PL:30,way:[[-6.5,-14.5,6.5,0]],clr:[[-8,-13.6,8,2],[-30,-2,30,2]],st:'D'},
  N:{name:'新潟港',en:'NIIGATA PORT',x:-62,z:590,h:PI,a0:-27,a1:30,D:26,PL:24,way:[[-38.6,-7,6.5,0]],clr:[[-26.6,-7.4,30,2],[-37.6,-7.4,-26.6,-1.2]],st:'N'},
  S:{name:'上海港',en:'SHANGHAI PORT',x:752,z:540,h:0,a0:-30,a1:32,D:28,PL:30,way:[[-6.5,-16,6.5,0]],clr:[[-8,-15.6,8,2],[-30,-2,32,2]],st:'S'},
  B:{name:'バルカ港',en:'BALKA PORT',x:-141,z:-610,h:-PI/2,a0:-30,a1:30,D:26,PL:30,way:[[-6.5,-18,6.5,0]],clr:[[-8,-15.6,8,2],[-30,-2,30,2]],st:'B'}
};
const portList=Object.keys(PORTS).filter(k=>TOWN[k]&&!PORTS[k].off);
for(const k of portList){const p=PORTS[k],c=cos(p.h),s=sin(p.h);p.k=k;p.P=(a,b,y=0)=>[p.x+a*c+b*s,y,p.z-a*s+b*c];p.loc=(x,z)=>[(x-p.x)*c-(z-p.z)*s,(x-p.x)*s+(z-p.z)*c];p.pa=7.4}
/* 港の場所には、街の建物・木・柵を置かない（乱数は使ったままなので、ほかの所の並びは変わらない） */
let portOn=0;
function inPort(x,z){if(portOn)return false;for(const k of portList){const p=PORTS[k];if(abs(x-p.x)>62||abs(z-p.z)>62)continue;const[a,b]=p.loc(x,z);for(const r of p.clr)if(a>r[0]&&a<r[2]&&b>r[1]&&b<r[3])return true}return false}
/* 港の看板の絵 */
function portTex(){const S=1024,c=canvas(S,S),g=c.getContext('2d');g.fillStyle='#20262c';g.fillRect(0,0,S,S);g.textAlign='center';g.textBaseline='middle';
  const put=(id,x,y,w,h,fn)=>{SG[id]=[x/S+.001,1-(y+h)/S+.001,(x+w)/S-.001,1-y/S-.001,'port'];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(w,h);g.restore()},fit=(t,z,w,F=JP)=>{g.font=`900 ${z}px ${F}`;while(g.measureText(t).width>w&&z>8){z-=2;g.font=`900 ${z}px ${F}`}},fr=(c,l,o,w,h)=>{g.strokeStyle=c;g.lineWidth=l;g.strokeRect(o,o,w-o*2,h-o*2)};
  const anchor=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=c;g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(0,-20,6,0,TAU);g.moveTo(0,-14);g.lineTo(0,24);g.moveTo(-13,-6);g.lineTo(13,-6);g.moveTo(-24,6);g.quadraticCurveTo(-20,26,0,26);g.quadraticCurveTo(20,26,24,6);g.stroke();g.restore()};
  portList.forEach((k,i)=>put('port'+k,i%2*512,(i>>1)*128,512,128,(w,h)=>{g.fillStyle=TOWN[k].sign;g.fillRect(0,0,w,h);fr('#fff',5,8,w,h);anchor(62,64,1.5,'#ffd23e');g.fillStyle='#fff';fit(PORTS[k].name,70,w-140);g.fillText(PORTS[k].name,w/2+48,52);fit(PORTS[k].en,24,w-150,'Arial,sans-serif');g.fillText(PORTS[k].en,w/2+48,103)}));
  put('ferry',0,512,512,128,(w,h)=>{g.fillStyle='#0f5fa8';g.fillRect(0,0,w,h);fr('#fff',5,8,w,h);g.fillStyle='#fff';fit('フェリーのりば',60,w-120);g.fillText('フェリーのりば',w/2-22,66);g.beginPath();g.moveTo(w-58,34);g.lineTo(w-30,66);g.lineTo(w-48,66);g.lineTo(w-48,96);g.lineTo(w-68,96);g.lineTo(w-68,66);g.lineTo(w-86,66);g.fill()});
  put('nori',512,512,256,256,(w,h)=>{g.fillStyle='#4a4d50';g.fillRect(0,0,w,h);g.fillStyle='#ffd23e';fit('のりば',86,w-10);g.fillText('のりば',w/2,150);anchor(w/2,62,1.4,'#ffd23e')});
  put('maru',0,640,512,96,(w,h)=>{g.fillStyle='#f3f4f2';g.fillRect(0,0,w,h);g.fillStyle='#17407a';fit('三 都 丸',70,w-60);g.fillText('三 都 丸',w/2,h/2+4)});
  [['1号倉庫','#e8ebe6','#1f3d5c'],['2号倉庫','#e8ebe6','#1f3d5c']].forEach((s,i)=>put('soko'+i,i*256,736,256,96,(w,h)=>{g.fillStyle=s[1];g.fillRect(0,0,w,h);g.fillStyle=s[2];fit(s[0],62,w-20);g.fillText(s[0],w/2,h/2+3)}));
  put('gyo',512,768,512,96,(w,h)=>{g.fillStyle='#f3efe2';g.fillRect(0,0,w,h);g.fillStyle='#1d4f7a';fit('穂波 漁業組合',60,w-40);g.fillText('穂波 漁業組合',w/2,h/2+3)});
  put('boat',0,832,512,96,(w,h)=>{g.fillStyle='#f7f7f3';g.fillRect(0,0,w,h);g.fillStyle='#24476b';fit('RIVERSIDE BOAT HOUSE',44,w-40,'Georgia,serif');g.fillText('RIVERSIDE BOAT HOUSE',w/2,h/2+3)});
  put('cust',512,864,512,96,(w,h)=>{g.fillStyle='#14233f';g.fillRect(0,0,w,h);fr('#d8b25a',3,7,w,h);g.fillStyle='#e6c98a';fit('OLD HARBOUR HOUSE',44,w-50,'Georgia,serif');g.fillText('OLD HARBOUR HOUSE',w/2,h/2+3)});
  const t=tex(c,false);t.anisotropy=min(maxAniso,8);return mat('sign',[t])}

/* 小さな船の形。g=形をためる物、P(x,y,z)=置き場所、kind：0漁船 1ヨット 2荷物の船 */
function boatGeo(g,P,L,col,kind=0){const l=L/2,W=L*(kind===2?.075:.15),H=kind===2?L*.075:L*.11,S=[[-l,.86,.72],[-l*.7,1,.84],[l*.2,1,.8],[l*.62,.74,.42],[l,.06,.02]],k=lin(col),wt=lin('#f0f1ee'),dk=lin(kind===2?'#7a4136':'#8f7a5c'),q=(a,b,c,d,k,e)=>g.quad(P(...a),P(...b),P(...c),P(...d),k,0,e);
  const y0=-.5,y1=H*.62,y2=H,sh=z=>z>0?pow(z/l,2)*H*.55:0;
  for(let i=0;i<4;i++){const[a,u,t]=S[i],[b,v,w]=S[i+1],ha=sh(a),hb=sh(b);for(const s of[1,-1]){const f=(A,B2,C,D2,k)=>s>0?q(B2,A,D2,C,k):q(A,B2,C,D2,k);f([s*W*t,y0,a],[s*W*w,y0,b],[s*W*v,y1+hb,b],[s*W*u,y1+ha,a],k);f([s*W*u,y1+ha,a],[s*W*v,y1+hb,b],[s*W*v*1.03,y2+hb,b],[s*W*u*1.03,y2+ha,a],wt)}q([-W*v,y1+hb,b],[W*v,y1+hb,b],[W*u,y1+ha,a],[-W*u,y1+ha,a],dk)}
  q([W*.86,y0,-l],[-W*.86,y0,-l],[-W*.86,y2,-l],[W*.86,y2,-l],k);
  const bx=(x,y,z,w,h,d,k,e)=>{const A=w/2,D=d/2;q([x-A,y,z+D],[x+A,y,z+D],[x+A,y+h,z+D],[x-A,y+h,z+D],k,e);q([x+A,y,z+D],[x+A,y,z-D],[x+A,y+h,z-D],[x+A,y+h,z+D],k,e);q([x+A,y,z-D],[x-A,y,z-D],[x-A,y+h,z-D],[x+A,y+h,z-D],k,e);q([x-A,y,z-D],[x-A,y,z+D],[x-A,y+h,z+D],[x-A,y+h,z-D],k,e);q([x-A,y+h,z+D],[x+A,y+h,z+D],[x+A,y+h,z-D],[x-A,y+h,z-D],k,e)},win=[.05,.035,.018];
  if(kind===1){bx(0,y1,-L*.02,W*1.15,H*.75,L*.3,wt);bx(0,y1+H*.3,-L*.02,W*1.17,H*.24,L*.24,win,9);bx(0,y1,L*.06,.09,L*1.12,.09,lin('#dfe3e6'));bx(0,y1+H*1.5,-L*.17,.16,.18,L*.44,lin('#e9ecee'))}
  else if(kind===2){bx(0,y1,-l*.72,W*1.7,H*2.1,L*.12,wt);bx(0,y1+H*1.55,-l*.72+.05,W*1.74,H*.24,L*.121,win,14);bx(0,y1+H*2.1,-l*.76,W*.7,H*.7,L*.05,lin('#c9472e'));for(let i=0;i<6;i++)for(const s of[-1,0,1])bx(s*W*.56,y1,-l*.48+i*L*.112,W*.52,H*(.7+((i*3+s+4)%3)*.42),L*.105,lin(['#b4452f','#2f6d9a','#d29a34','#3f7d5a','#8d9498'][(i*2+s+6)%5]))}
  else{bx(0,y1,-L*.12,W*1.05,H*1.65,L*.2,wt);bx(0,y1+H*.9,-L*.12,W*1.08,H*.45,L*.205,win,10);bx(0,y1+H*1.65,-L*.12,W*1.25,.1,L*.25,wt);bx(0,y1+H*1.7,-L*.16,.1,L*.2,.1,lin('#c9ced2'));bx(0,y1+H*1.7+L*.2,-L*.16,.26,.26,.26,lin('#fff3d6'),2.4);bx(W*.5,y1,L*.18,.5,.34,.8,lin('#d9632b'));bx(-W*.3,y1,-L*.36,.9,.42,.7,lin('#2f7ea8'))}}

function ports(){const old=cur;for(const a of trees)if(inPort(a[1],a[2]))a[3]=1e-4;/* 木は、乱数の順番を変えないように、見えない大きさにするだけ */portOn=1;M.port=portTex();for(const k of portList){cur=k;const p=PORTS[k];buildPort(p);if(k==='N')for(const w of p.way){const a=p.P(w[0],w[1]),b=p.P(w[2],w[3]);blocksN.push({x0:min(a[0],b[0]),x1:max(a[0],b[0]),z0:min(a[2],b[2]),z1:max(a[2],b[2]),up:1})}}cur=old;seaWalls()}
function buildPort(p){const{P,D,a0,a1,pa,PL,st}=p,H=p.h,K=k=>typeof k==='string'?lin(k):k,at=(m,a,b)=>{const q=P(a,b);return B(m,q[0],q[2])};
  const bg=(m,q)=>{const[n,t]=m.split(':');return MTG(B(n,q[0],q[2]),t)},bx=(m,a,y,b,w,h,d,k,o)=>{const q=P(a,b),g=bg(m,q);g.box(q[0],y,q[2],w,h,d,H,K(k),o);g.mt=0},cy=(m,a,y,b,r0,r1,h,k,n=10,o)=>{const q=P(a,b),g=bg(m,q);g.cyl(q[0],y,q[2],r0,r1,h,K(k),n,o);g.mt=0},bm=(m,A,C,t,k,e)=>at(m,A[0],A[2]).beam(P(A[0],A[2],A[1]),P(C[0],C[2],C[1]),t,K(k),e);
  const so=(a,b,w,d)=>{const q=P(a,b);solid(q[0],q[2],w,d,H)},gl=(a,y,b,s,c)=>{const q=P(a,b);glow(q[0],y,q[2],s,c)},po=(a,b,s,c,k=1)=>{const q=P(a,b);pool(q[0],q[2],s,c,k)};
  const fl=(m,A0,B0,A1,B1,y,k=[1,1,1])=>{const q=P((A0+A1)/2,(B0+B1)/2);B(m,q[0],q[2]).flat([P(A0,B0),P(A1,B0),P(A1,B1),P(A0,B1)].map(v=>[v[0],v[2]]),y,k)};
  const bd=(id,a,y,b,face,w,h,back,cc)=>{const q=P(a,b);board(id,q[0],y,q[2],H+face,w,h,back,undefined,cc)};      // face：0=海を向く、PI=陸を向く
  const wall={T:'#9a9fa2',L:'#8f8574',D:'#c9c4b6',N:'#a6a59d',S:'#a9a59b',B:'#b99a6c'}[st],lampC={T:'#ffd9a0',L:'#ffcf8a',D:'#ffe2b0',N:'#e6f0ff',S:'#ffc27a',B:'#ffc987'}[st];
  // 岸壁の本体（海の中から立ち上がる）と、上の舗装
  bx('solid:conc',(a0+a1)/2,-5.4,D/2-.3,a1-a0,5.38,D+.6,wall,{ao:.5});
  const pv={T:'curb',L:'paveL',D:'paveD',N:'curb',S:'paveS',B:'paveB'}[st],pc=st==='N'?[.92,.92,.88]:st==='B'?[1,.95,.86]:[1,1,1];
  const R=6.5;fl(pv,a0,0,-R,D,.045,pc);fl(pv,R,0,a1,D,.045,pc);if(st==='B'){const w=p.way[0],c=(w[0]+w[2])/2,h=(w[2]-w[0])/2,q=P(0,D/2),g=B('roadB',q[0],q[2]),V=[];for(const b of[w[1],0,D])for(const s of[-1,1]){const v=P(c+s*h,b);V.push(g.v(v[0],.061,v[2],0,1,0,s*h,b,lin('#f0f1f4'),0,h))}for(const i of[0,2]){g.up(V[i],V[i+1],V[i+3]);g.up(V[i],V[i+3],V[i+2])}}   // バルカ：砂をかぶった舗装
  else{fl('road',-R,0,R,D,.06,lin('#f0f1f4'));for(const w of p.way)fl('road',w[0],w[1],w[2],w[3],w[1]<-9||st==='N'?.062:.062,lin('#f0f1f4'))}
  // 歩道をこえる所は、ゆるい坂の板
  {const w=p.way[0];if(st!=='N'&&st!=='B')fl('road',w[0],w[1]+.1,w[2],w[1]+7.5,.185,lin('#e4e6ea'))}
  // 白い線、のりばの枠と文字
  const ln=(A0,B0,A1,B1,k=WHITE)=>fl('mark',min(A0,A1)-.07,min(B0,B1)-.07,max(A0,A1)+.07,max(B0,B1)+.07,.085,k);
  const n0=D-13,n1=D-3.4;for(const[a,b,c,d]of[[-2.3,n0,-2.3,n1],[2.3,n0,2.3,n1],[-2.3,n0,2.3,n0],[-2.3,n1,2.3,n1]])ln(a,b,c,d,YEL);for(let b=n0+.8;b<n1;b+=1.6)for(const s of[-1,1])fl('mark',s*2.3-.45,b-.14,s*2.3+.45,b+.14,.086,YEL);
  for(const s of[-1,1]){ln(s*5.9,st==='N'&&s<0?1:.4,s*5.9,D-1);for(let b=2;b<n0-7;b+=6)ln(0,b,0,b+3)}
  {const q=[P(2,n0-4.6),P(-2,n0-4.6),P(-2,n0-.6),P(2,n0-.6)];B('port',q[0][0],q[0][2]).quad([q[0][0],.09,q[0][2]],[q[1][0],.09,q[1][2]],[q[2][0],.09,q[2][2]],[q[3][0],.09,q[3][2]],[.16,.16,.16],SG.nori)}
  // 海ぎわの車止め（車も人も落ちない）
  const edge=(A0,B0,A1,B1,hi=.3)=>{const la=abs(A1-A0),lb=abs(B1-B0),L=max(la,lb),n=max(1,round(L/4));so((A0+A1)/2,(B0+B1)/2,max(.9,la),max(.9,lb));for(let i=0;i<n;i++){const f=(i+.5)/n;bx('solid',lerp(A0,A1,f),0,lerp(B0,B1,f),la?L/n-.5:.34,hi,la?.34:L/n-.5,i%2?YEL:'#d9d9d2')}};
  edge(a0+.3,D-.3,pa-2.9,D-.3);edge(pa+2.9,D-.3,a1-.3,D-.3);edge(a0+.3,.6,a0+.3,D-.3);edge(a1-.3,.6,a1-.3,D-.3);
  // 係船柱、防げん材、はしご
  for(let a=a0+4;a<a1-2;a+=7)if(abs(a-pa)>3.6&&abs(a)>4.4){cy('prop',a,0,D-1.1,.26,.2,.5,'#2d3236',10);cy('prop',a,.5,D-1.1,.34,.3,.16,'#2d3236',10)}
  for(let a=a0+2;a<a1;a+=5)bx('prop',a,-2.5,D+.18,.5,2.2,.4,'#17191b');
  // 桟橋
  {const wood=st==='L'||st==='D',b1=D+PL,c=wood?'#8a6f50':'#b5b6b2',w=5.4;bx(wood?'solid:wood':'solid:conc',pa,-.62,D+PL/2,w,.6,PL,c,{b:1,ao:.7});wood?(()=>{for(let b=D+.5;b<b1;b+=1)bx('solid:wood',pa,-.02,b,w,.05,.86,(floor(b)%3?'#96795a':'#7f6547'))})():fl('curb',pa-w/2,D,pa+w/2,b1,.045,[1,1,1]);
    for(let b=D+3;b<b1;b+=6)for(const s of[-1,1])cy('solid',pa+s*2.1,-6,b,.34,.34,5.5,wood?'#5a4633':'#8d9090',8);
    edge(pa-w/2+.2,D,pa-w/2+.2,b1,.24);edge(pa+w/2-.2,D,pa+w/2-.2,b1,.24);edge(pa-w/2+.2,b1-.3,pa+w/2-.2,b1-.3,.24);
    const rc=st==='L'?'#23282c':st==='D'?'#eef0ee':'#e4e7e8';for(const s of[1]){const A=pa+s*(w/2-.2);for(let b=D+1;b<=b1-.2;b+=3)bx('prop',A,.2,b,.08,.9,.08,rc);for(const y of[.65,1.08])bx('prop',A,y,D+PL/2,.06,.06,PL-.8,rc)}
    for(let b=D+4;b<b1;b+=8){cy('prop',pa-w/2+.55,0,b,.24,.18,.46,'#2d3236',10);cy('prop',pa-w/2+.55,.46,b,.31,.27,.15,'#2d3236',10)}
    for(const b of[D+PL*.34,D+PL*.72]){lampP(pa+w/2-.45,b,-1,3.6)}
    // 先の目印の灯
    cy('prop',pa+1.6,0,b1-1.4,.3,.22,2.6,st==='N'?'#f2f2ee':'#d23a22',10);cy('prop',pa+1.6,2.6,b1-1.4,.2,.2,.45,'#7dffb0',8,{e:2.4});gl(pa+1.6,2.9,b1-1.4,9,'#38ff9a')}
  // 街灯（高い柱）
  function lampP(a,b,s,h=7){const old=st==='L';if(old){const q=P(a,b);propP('lampV:3.6:0',q[0],q[2],H);gl(a,3.9,b,5,'#ffcf8a');po(a,b,7,'#ffcf8a',.85)}
    else{const q=P(a,b),v=P(a+s,b);propP('lampP:'+h,q[0],q[2],atan2(v[0]-q[0],v[2]-q[2]));gl(a+s*1.4,h-.1,b,5.5,lampC);po(a+s*1.4,b,h>5?10:6.5,lampC,.85)}so(a,b,.3,.3)}
  for(const[a,b,s]of[[-7.6,D-6,1],[-7.6,6,1],[a0+5,D-5,1],[a1-3,D-5,-1],[a1-3,5,-1]])if(a>a0&&a<a1&&!(st==='T'&&a>7&&b<D-4))lampP(a,b,s);
  // 入り口の案内「フェリーのりば」
  if(st!=='N'){const b=st==='T'?-8:1.2,g=7.3;for(const s of[-1,1]){bx('prop',s*g,0,b,.26,6.7,.26,st==='D'?'#e9ebe9':'#59636b');so(s*g,b,.5,.5)}bx('prop',0,6.5,b,g*2+.3,.22,.22,st==='D'?'#e9ebe9':'#59636b');bd('ferry',0,5,b-.1,PI,6,1.5,0)}else{for(const s of[-1,1])bx('prop',-31+s*1.7,0,-7.3,.14,3.6,.14,'#59636b');{const q=P(-31,-7.3);board('ferry',q[0],2.2,q[2],PI/2,4.4,1.1,1)}}
  // 窓のある箱（待合所など）
  const WIN=[.05,.038,.02],hall=(a,b,w,d,h,c,o={})=>{const y=o.y??.9,hh=o.hh??1.6,e=o.e??4;if(o.fac){const q=P(a,b);bld({x:q[0],z:q[2],r:H+PI,w,d,h,fac:o.fac,tint:c,noroof:1,bay:o.bay||2.6,fl:h});bx('solid:conc',a,0,b,w+.16,.5,d+.16,'#8e9396')}else{bx(o.m||'solid:plaster',a,0,b,w,h,d,c,{ao:.8});so(a,b,w,d)}if(!o.blind&&!o.fac){bx('prop',a,y,b,w*.88,hh,d+.07,WIN,{e});bx('prop',a,y,b,w+.07,hh,d*.84,WIN,{e});const n=max(2,round(w*.88/1.7));for(let i=0;i<=n;i++)bx('prop',a+(i/n-.5)*w*.88,y,b,.1,hh,d+.14,o.fr||'#eceeec');const m=max(2,round(d*.84/1.7));for(let i=0;i<=m;i++)bx('prop',a,y,b+(i/m-.5)*d*.84,w+.14,hh,.1,o.fr||'#eceeec')}
    if(o.gable){const q=P(a,b);gable(B('solid',q[0],q[2]),(u,v,Y=0)=>P(a+u,b+v,Y),w+.8,d,h,o.gable,lin(o.roof||'#46545e'),.6,lin(o.gw||c))}else bx('solid:cut',a,h,b,w+1.2,.32,d+1.2,o.roof||'#dfe2e1',{b:1})};
  const TA=st==='T'?-20:-17;
  if(st==='T'){ // 東京風：フェリーターミナルと倉庫
    hall(TA,8,13,9,4.6,'#eef4f6',{fac:'glass',roof:'#2f5f8f'});bd('port'+p.k,TA,5.1,8,PI,10,2.5,1);bx('prop',TA,4.55,8,14.3,.12,10.3,'#ffe3b0',{e:.5});gl(TA,3,2.6,9,'#ffd9a0');po(TA,1.6,9,'#ffe2b8',.8);po(TA,14.6,8,'#ffe2b8',.7);
    [[-38.6,-4.2],[-38.6,11.4]].forEach(([a,b],i)=>{hall(a,b,13,13.4,6.4,i?'#6f7f88':'#8a4a38',{blind:1,gable:2.6,roof:i?'#40525e':'#4a4f54'});for(const f of[-1,1]){bx('prop',a+6.53,0,b+f*3.2,.12,4.2,4.4,'#39444c');for(let j=0;j<5;j++)bx('prop',a+6.6,.4+j*.8,b+f*3.2,.06,.07,4.4,'#5a666e')}{const q=P(a+6.62,b);board('soko'+i,q[0],4.7,q[2],H+PI/2,3.2,1.2,0)}gl(a+7.2,5.2,b,7,'#ffd08a');po(a+9,b,7,'#ffc985',.8)});
    for(const[a,b,n]of[[-28,20,3],[-25.4,20.4,2],[-28,23,1]])for(let i=0;i<n;i++)bx('prop',a,i*.92,b,1.2,.86,1.1,['#a9814f','#b98f5a','#8f6d45'][i]);for(const[a,b]of[[-28,20],[-25.4,20.4]])so(a,b,1.3,1.3);
    // 赤と白の鉄塔（港の目印）
    {const a=a0+3.4,b=D-3.4;for(let i=0;i<7;i++){const f=u=>1.5-u*.17,c=i%2?'#f4f4f0':'#dc4326';for(const[u,v]of[[1,1],[1,-1],[-1,-1],[-1,1]]){bm('land',[a+u*f(i),i*2.4,b+v*f(i)],[a+u*f(i+1),(i+1)*2.4,b+v*f(i+1)],.17,c);bm('land',[a+u*f(i),i*2.4,b+v*f(i)],[a+v*f(i+1),(i+1)*2.4,b-u*f(i+1)],.09,c)}}so(a,b,3.2,3.2);bx('prop',a,16.8,b,.6,.7,.6,'#ff6a4a',{e:2});gl(a,17.3,b,10,'#ff3a22')}}
  else if(st==='L'){ // ロンドン風：石の岸壁、れんがの税関、木の桟橋
    for(let a=a0+3;a<a1;a+=3)bx('solid:wood',a,-3,D+.05,2.7,2.6,.16,(floor(a)%2?'#8a8070':'#7b7263'));
    {const q=P(TA,8);bld({x:q[0],z:q[2],r:H+PI,w:14,d:9,h:7.2,fac:'brick',tint:'#f0ddcb',noroof:1,bay:3.5,fl:3.6});gable(B('solid',q[0],q[2]),(u,v,Y=0)=>P(TA+u,8+v,Y),14.8,9,7.2,3,lin('#4a4d55'),.5,MTL.red[3],'slate','red')}
    bx('solid:ashlar',TA,0,8,14.2,.7,9.2,'#b9b09c');bx('solid:cut',TA,7,8,14.5,.3,9.5,'#d8d0bd',{b:1});for(const s of[-5.5,5.5])bx('solid:red',TA+s,8.4,8,1,3,1.4,'#8a4f3c');bd('cust',TA,3.7,3.32,PI,7,1.3,0,[.8,.8,.8]);bd('port'+p.k,TA,5,12.7,0,9,2.2,0);
    // 時計の塔（小さめ）
    {const a=17,b=8;bx('solid:ashlar',a,0,b,4,10,4,'#c9bfa8',{ao:.7});so(a,b,4,4);bx('solid:cut',a,3.4,b,4.3,.3,4.3,'#ddd4c0',{b:1});bx('solid:cut',a,10,b,4.6,.45,4.6,'#ddd4c0',{b:1});for(let i=0;i<4;i++){const q=P(a+[0,2.05,0,-2.05][i],b+[2.05,0,-2.05,0][i]);board('clock',q[0],6.8,q[2],H+i*PI/2,2.4,2.4,0,undefined,[.55,.5,.4])}const q=P(a,b);B('solid',q[0],q[2]).cyl(q[0],10.45,q[2],2.7,.05,4.2,lin('#56665e'),4);gl(a,8,b+2.6,6,'#ffe2a8');gl(a,8,b-2.6,6,'#ffe2a8')}
    for(const a of[a0+4,a0+12,14,24])lampP(a,D-2.6,1);for(let i=0;i<3;i++){const a=22+i*2.6;cy('prop',a,0,16,.5,.5,1.05,'#7a5638',10);cy('prop',a,.3,16,.53,.53,.09,'#2c2f31',10);so(a,16,1,1)}for(const a of[-26,24])bench(a,D-4)}
  else if(st==='D'){ // DC風：白いボートハウスとヨット
    hall(TA,8,13,8,4,'#ffffff',{fac:'stone',bay:2.6,gable:2.4,roof:'#5d7f92',gw:'#f4f4ef'});bd('port'+p.k,TA,4.3,3.3,PI,8.4,2.1,0);bd('port'+p.k,TA,4.3,12.7,0,8.4,2.1,0);for(let i=0;i<6;i++)cy('solid',TA-6+i*2.4,0,2.6,.2,.17,3.7,'#fbfbf7',8);bx('solid',TA,3.7,2.8,13.6,.3,2.2,'#fbfbf7',{b:1});po(TA,1.6,8,'#ffe6bd',.8);
    for(let i=0;i<2;i++){const a=17+i*8.6;hall(a,7,7.4,10,4.2,i?'#eef2f2':'#f6f4ec',{blind:1,gable:2.8,roof:i?'#7b8f86':'#8a4a42',gw:'#f6f6f2'});bx('prop',a,0,12.05,4.4,3.3,.12,i?'#3f6f8c':'#7a3a34');bx('prop',a,0,1.95,4.4,3.3,.12,i?'#3f6f8c':'#7a3a34');for(let j=0;j<4;j++)for(const b of[12.13,1.87])bx('prop',a,.4+j*.8,b,4.4,.06,.05,'#e9ece9');bx('prop',a,5.2,12.06,1,1,.1,WIN,{e:12});gl(a,3.9,12.8,5,'#ffe0ae');po(a,14.4,6,'#ffdba6',.8)}bd('boat',21.3,3.75,12.2,0,6.4,1.2,0,[.7,.7,.7]);
    for(const[a,c]of[[14.6,'#24476b'],[19.4,'#8c2f2a'],[24.2,'#f0f0ea'],[29,'#2f6a5a']]){const q=P(a,D+5.6);boatGeo(at('prop',a,D+5),(x,y,z)=>{const v=P(a+x,D+5.6+z);return[v[0],-2.75+y,v[2]]},8.6,c,1)}
    for(const a of[-27,-24.6]){cy('prop',a,0,D-4,.09,.05,9,'#eef0ee',7);const q=P(a,D-4),w=a<-26?'#b3282d':'#2f5597';bx('prop',a+.95,7.4,D-4,1.8,1.1,.05,w);bx('prop',a+.95,7.8,D-4,1.82,.28,.06,'#f3f3ef')}for(const a of[-22,14,26])bench(a,D-4)}
  else if(st==='N'){ // 新潟風：漁港、漁船、網、小さな灯台
    const roof='#5e7a86';hall(TA-1,14,12,7,3.4,'#d9d4c4',{gable:1.8,roof,e:3.4,y:.9,hh:1.2,fr:'#6a5a48'});bd('port'+p.k,TA-1,3.5,10.3,PI,7,1.75,0,[.6,.6,.6]);bd('gyo',TA-1,2.35,17.6,0,6,1.1,0,[.6,.6,.6]);po(TA-1,8.8,7,'#ffd9a0',.8);
    // 屋根だけの荷さばき場
    {const a=19,b=7;for(const u of[-6,0,6])for(const v of[-3,3])bx('prop',a+u,0,b+v,.2,3.5,.2,'#8c9498');const q=P(a,b);gable(B('solid',q[0],q[2]),(u,v,Y=0)=>P(a+u,b+v,Y),13.6,7,3.6,1.4,lin('#7f8f93'),.7,lin('#a9b2b2'),'seam','seam');bx('prop',a,3.35,b,9,.08,.16,'#fff6dc',{e:2,b:1});gl(a,3.2,b,7,'#fff0cf');po(a,b,8,'#fff0cf',.9);so(a-6,b,.4,7);so(a+6,b,.4,7)}
    for(let i=0;i<9;i++){const a=15+i%3*1.3+(i>5?6:0),y=floor(i/3)%2*.42;bx('prop',a,y,6+(i%2)*1.2,.95,.4,.62,['#2f7ea8','#d9a62f','#e8e6dd','#3f8a5a'][i%4])}
    // ほしてある網
    for(const b of[17,20.5]){for(let i=0;i<=4;i++)bx('prop',14+i*3.4,0,b,.12,2.3,.12,'#7a624a');bx('prop',20.8,2.2,b,13.8,.09,.09,'#7a624a');for(let i=0;i<4;i++)for(let j=0;j<4;j++)bx('prop',14.5+i*3.4+j*.8,.35+((i+j)%3)*.12,b,.62,1.86,.05,['#2f5f62','#35706a','#2c5560','#3a6a58'][(i+j)%4])}so(20.8,18.7,14,4);
    for(let i=0;i<6;i++){const q=P(-25+i%3*1.1,20+floor(i/3)*1.1);B('prop',q[0],q[2]).ball(q[0],.42,q[2],.42,lin(i%2?'#d9632b':'#e8b23a'),0,1,1)}
    {const a=26.6,b=D-3.2;cy('solid',a,0,b,1.9,1.8,.7,'#c9c8c0',14);cy('land',a,.7,b,1.25,.86,7.2,'#f7f7f3',16);cy('land',a,3.2,b,1.1,1.0,1,'#cf3a28',16);cy('land',a,7.9,b,1.25,1.25,.18,'#e6e6e0',16);cy('prop',a,8.08,b,.62,.62,1.15,'#fff3c4',10,{e:3});cy('land',a,9.23,b,.95,.06,.75,'#cf3a28',12);so(a,b,3.6,3.6);gl(a,8.7,b,26,'#fff0b0');gl(a,8.7,b,9,'#ffffff')}
    for(const[a,b,L,c,r]of[[14,D+2.6,9,'#2a6f9e',PI/2],[24.6,D+2.8,10.5,'#f0f0ea',PI/2],[-20,D+2.7,9.6,'#8f2f28',-PI/2]]){const s=sin(r),q=cos(r);boatGeo(at('prop',a,b),(x,y,z)=>{const v=P(a+x*q+z*s,b-x*s+z*q);return[v[0],-2.75+y,v[2]]},L,c,0);gl(a,1.6,b,3.4,'#ffe6b0')}}
  else if(st==='B'){ // 砂漠の港：白い土壁の待合所とタイルの丸屋根、見張りの塔、市場の屋台、ヤシの木
    const se=seed,bl=lin('#2b8391'),c=lin('#efe6d2'),y0=.045,q=P(TA,8),G=(m,a,b)=>at(m,a,b),RG=(g,R,y,n,t,k,m)=>tube(g,Array.from({length:n+1},(_,i)=>[g.ox+cos(i/n*TAU)*R,y,g.oz+sin(i/n*TAU)*R]),t,k,m,4);
    // 待合所
    adobeB({x:q[0],z:q[2],r:H+PI,w:13,d:9,h:4.6,y:y0,wht:1});const o=HSB.pop();backL(o,i=>hash2(i*7.7+3,i*3.1));bd('port'+p.k,TA,4.7,3.2,PI,8.4,2.1,0);bd('port'+p.k,TA,4.7,12.8,0,8.4,2.1,0);po(TA,1.6,9,'#ffd9a0',.8);po(TA,14.4,8,'#ffd9a0',.7);
    {const g=B('solid',q[0],q[2]),O={x:q[0],y:0,z:q[2]};MTG(g,'adobe');lathe(g,[[2.78,3.9],[2.72,5.62],[2.92,5.70],[2.92,5.88],[2.60,5.92]],c,0,24,O);MTG(g);for(const[Y0,Y1,f]of[[0,3,.86],[3,5,1],[5,9,1.14]])lathe(g,[[2.56,0],[2.66,.36],[2.62,.80],[2.42,1.34],[2.04,1.92],[1.50,2.44],[.88,2.88],[.36,3.20],[.13,3.42],[0,3.46]].slice(Y0,Y1+1).map(v=>[v[0],v[1]+5.9]),bl.map(v=>v*f),0,24,O);
      const Z=B('baz',q[0],q[2]),t=BA.tile,u=(t[3]-t[1])/4;for(let i=0;i<24;i++){const f=(j,y)=>{const a=j/24*TAU;return[q[0]+sin(a)*2.775,y,q[2]+cos(a)*2.775]};Z.quad(f(i,5.02),f(i+1,5.02),f(i+1,5.58),f(i,5.58),WHT,[t[0],t[1]+u,t[2],t[1]+u*2],0,3)}lathe(B('prop',q[0],q[2]),[[.10,9.30],[.05,9.52],[.17,9.66],[.05,9.82],[.10,9.92],[.02,10.30],[0,10.34]],lin('#c9973f'),Mt.chrome,8,O)}
    {const f=o,p1=(a,b)=>ptF(f,a,b),W=[-4.9,4.9];for(const a of W)if(o.du===null||abs(a-o.du)>1.7){const v=p1(a,.02);prop('benB:'+(a>0?1:4),v[0],v[1],f.r,{y:y0});const s=p1(a,.27);solid(s[0],s[1],1.5,.48,f.r)}for(const a of[-6.05,6.05]){const v=p1(a,.38);potP(v[0],y0,v[1],1.2);solid(v[0],v[1],.55,.55)}
      for(const a of[-5.6,-2,2,5.6]){const v=P(TA+a,12.86);potP(v[0],y0,v[2],1.05);solid(v[0],v[2],.5,.5)}}
    // 見張りの塔（灯台）
    {const a=24,b=D-5,v=P(a,b),x=v[0],z=v[2],g=B('solid',x,z),h=B('prop',x,z),O={x,y:0,z},wd=lin('#6b4a2c');h.ox=x;h.oz=z;MTG(g,'stone');lathe(g,[[2.42,0],[2.42,.46],[2.22,.58],[2.12,.60]],lin('#c59b64'),0,24,O);MTG(g,'adobe');lathe(g,[[2.12,.55],[1.99,2.0],[1.86,3.5]],c,0,24,O);lathe(g,[[1.87,3.5],[1.735,5.0]],lin('#2f8d97'),0,24,O);lathe(g,[[1.735,5.0],[1.50,8.1],[1.58,8.32],[1.86,8.58],[2.08,8.70],[2.08,8.92],[1.1,8.94]],c,0,24,O);MTG(g);
      for(let i=0;i<14;i++){const t=i/14*TAU;tube(h,[[x+cos(t)*1.98,8.92,z+sin(t)*1.98],[x+cos(t)*1.98,9.78,z+sin(t)*1.98]],.026,wd,Mt.wood,4)}for(const y of[9.36,9.80])RG(h,1.98,y,20,.034,wd,Mt.wood);
      lathe(h,[[.98,8.94],[.98,9.22]],c,Mt.conc,12,O);lathe(h,[[.90,9.22],[.90,10.42]],lin('#ffe2a8'),Mt.lamp,12,{...O,e:1.1});for(let i=0;i<8;i++){const t=i/8*TAU;tube(h,[[x+cos(t)*.95,9.2,z+sin(t)*.95],[x+cos(t)*.95,10.45,z+sin(t)*.95]],.030,wd,Mt.wood,4)}lathe(g,[[1.24,10.40],[1.26,10.50],[1.02,10.86],[.62,11.30],[.22,11.66],[.06,11.86],[0,11.88]],bl,0,20,O);lathe(h,[[.05,11.8],[.14,11.98],[.03,12.14],[0,12.42]],lin('#c9973f'),Mt.chrome,7,O);
      const R=H+PI,f=(d,y,t=0)=>{const w=[x+sin(R+t)*d,z+cos(R+t)*d];return w};{const w=f(1.92,0);MTG(g,'wood').box(w[0],y0,w[1],1.16,2.18,.40,R,lin(WOODB[0]),{b:1});g.box(w[0],y0+2.18,w[1],1.6,.2,.46,R,wd,{b:1});MTG(g);const u=f(2.13,0);prop('doorB:1',u[0],u[1],R,{y:y0})}for(const[y,d,t]of[[5.7,1.665,0],[2.9,1.92,PI/2],[6.1,1.635,PI],[2.9,1.92,-PI/2]]){const w=f(d+.075,y,t);prop('winA:1:0',w[0],w[1],R+t,{y,s:.72})}so(a,b,4,4);gl(a,10.0,b,18,'#ffdc9a');po(a,b-2,7,'#ffd9a0',.6)}
    // 屋台と荷物
    for(let i=0;i<3;i++){const a=13.5+i*5,v=P(a,7);stallB(v[0],v[2],H+PI,[0,3,4][i]);so(a,7,3.7,2.8);for(const[u,w,k]of[[-1.2,9.0,'crtB:0'],[-.2,9.1,'sckB:'+i],[.6,8.95,'bskB:'+i],[1.4,9.05,'sckB:'+(i+1)%3]]){const n=P(a+u,w);prop(k,n[0],n[2],u*3+i,{y:y0,s:1.1})}so(a+.1,9.05,3.3,.9)}
    for(const[a,b,k]of[[10.2,D-1.9,0],[10.95,D-2.1,1],[10.5,D-2.75,1]]){const v=P(a,b);prop('drmB',v[0],v[2],a,{y:y0,k:lin(k?'#2f7a86':'#b8452e')});so(a,b,.62,.62)}
    for(const[a,b]of[[-27,20],[-9.6,D-9],[12,D-6],[27.6,5]]){const v=P(a,b);palmB(v[0],v[2],6.4+a%1.7,1.05,0)}
    for(const a of[-24,14])bench(a,D-4);seed=se}
  else{ // 上海風：荷役クレーンとコンテナ
    hall(TA,9,14,9,5,'#b9cbd8',{fac:'glass',roof:'#23292f'});bd('port'+p.k,TA,5.5,9,PI,10,2.5,1);bx('prop',TA,5.34,9,15.3,.09,10.3,'#a9d8e6',{e:.9});bx('solid:cut',TA,0,9,15.2,.46,10.2,'#5d6468',{b:1});gl(TA,3,2.6,10,'#cfe8f2');po(TA,2.2,9,'#d5e9f0',.7);
    const cc=['#b4452f','#2f6d9a','#d29a34','#3f7d5a','#8d9498','#a3352c','#e0ddd2'];for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=14.6+i*2.75,b=6.2+j*7;const n=1+floor(rnd()*3);for(let y=0;y<n;y++){const c=pick(cc);bx('solid',a,y*2.62+.02,b,2.44,2.58,6.06,c,{ao:.8});for(let u=0;u<6;u++)for(const s of[-1,1])bx('prop',a+s*1.23,y*2.62+.2,b-2.4+u*.96,.05,2.2,.16,c)}so(a,b,2.6,6.2)}
    // 大きなクレーン
    {const a=19,b=D-4.8,w=5.4,c='#e2612c',c2='#e8ebec';for(const u of[-w,w])for(const v of[-3.4,3.4]){bx('land',a+u,.9,b+v,.75,17,.75,c);bx('prop',a+u,0,b+v,1.1,.95,1.5,'#24292d');so(a+u,b+v,1.2,1.6)}for(const v of[-3.4,3.4]){bx('land',a,9.5,b+v,w*2,.7,.6,c);bx('land',a,17.4,b+v,w*2,.8,.7,c)}
      for(const u of[-1.7,1.7])bx('land',a+u,18.2,b+7,.6,.95,34,c);for(let i=0;i<9;i++)bx('land',a,18.4,b-8+i*3.9,3.4,.25,.25,c2);for(const u of[-w,w]){bm('land',[a+u,18,b],[a,27,b],.5,c)}bm('land',[a,27,b],[a,19,b+23],.28,c2);bm('land',[a,27,b],[a,19,b-9.6],.28,c2);bx('land',a,18.8,b-8,4.6,2.8,5.4,c2);bx('prop',a,15.6,b+9,1.9,1.9,2.2,WIN,{e:20});for(const u of[-.8,.8])bm('prop',[a+u,18.2,b+15],[a+u,8.6,b+15],.07,'#22272b');bx('land',a,6,b+15,6.06,2.5,2.44,'#2f6d9a',{b:1});gl(a,27.6,b,10,'#ff3a22');gl(a,19.4,b+23.6,8,'#ff3a22');gl(a,16,b+4,14,'#ffe2ad');po(a,b,13,'#ffd9a0',1)}
    for(const a of[a0+4,a0+13])lampP(a,D-2.6,1)}
  function bench(a,b){const q=P(a,b),v=P(a,b+1);propP('bench:1.9:#8a6a48:#2c3135',q[0],q[2],atan2(v[0]-q[0],v[2]-q[2]));so(a,b,1.9,.6)}
  if(st==='T'||st==='N')bench(-9.6,D-9);if(st==='N')so(-51.1,.6,2.6,1.6);   // 橋のたもとの、防波堤と手すりのすき間（前からあった穴）をふさぐ
}
/* 港の岸壁か桟橋の上か（島の形 slabs には入っていない、歩ける所） */
function onQuay(x,z,m=.6){for(const k of portList){const p=PORTS[k],[a,b]=p.loc(x,z);if((a>p.a0-m&&a<p.a1+m&&b>-1&&b<p.D+m)||(abs(a-p.pa)<2.6+m&&b>=p.D-1&&b<p.D+p.PL+m))return k}return ''}
/* 地図に港の岸壁と桟橋をかく */
function portMap(g){for(const k of portList){const{P,a0,a1,D,pa,PL}=PORTS[k],q=(A0,B0,A1,B1,c)=>{g.fillStyle=c;g.beginPath();[P(A0,B0),P(A1,B0),P(A1,B1),P(A0,B1)].forEach((v,i)=>i?g.lineTo(v[0],v[2]):g.moveTo(v[0],v[2]));g.closePath();g.fill()};q(a0,-1,a1,D,'#c9c8c4');q(pa-3,D,pa+3,D+PL,'#b59d7c');for(const w of PORTS[k].way)q(w[0]+1.5,w[1],w[2]-1.5,2,'#fff')}}
