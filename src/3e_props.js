/* ---------- 道ばたの物の形：街灯・信号・ガードパイプ・電柱・標識・ベンチなど（版 4.9） ----------
   1つの物の「ひな形」を1回だけ作り、置く場所ごとに写す： prop('名前:選ぶ値…', x, z, 向き, {y,s,k})
   ひな形の向き： 足もとが原点、+z が車道のほう（正面）、+x が道にそった向き
   入れ物： 'prop'＝いつも見える形、'fine'＝近くでだけ見える細かい部分、'pf'＝絵を貼る面（assets/props.webp）
   素材の番号 Mt は、gfx.js の prop の「vM>9.5」の所と合わせる。街づくりの乱数 rnd() は使わない（街の並びが変わるため） */
const Mt={galv:10,paint:11,lamp:12,wood:13,conc:14,chrome:15,rub:16,stripe:17,glass:18,beacon:19,soil:20,grate:21,stone:22,bronze:23};
const sb3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nr3=a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cr3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

/* 曲がった管： P=通る点の表 R=太さ（半径。1つの数か、点ごとの表） n=断面の角の数 o={e:光る強さ, cap:1始まり+2終わり のふた} */
function tube(g,P,R,k,m,n=6,o={}){const N=P.length,e=o.e||0;let X=null,pr=0,len=0;
  for(let i=0;i<N;i++){const p=P[i],d=nr3(sb3(P[min(N-1,i+1)],P[max(0,i-1)])),r=R.length?R[i]:R;
    if(!X)X=nr3(cr3(abs(d[1])>.9?[0,0,1]:[0,1,0],d));else{const q=X[0]*d[0]+X[1]*d[1]+X[2]*d[2];X=nr3([X[0]-d[0]*q,X[1]-d[1]*q,X[2]-d[2]*q])}
    const Y=cr3(d,X),s=g.n;if(i)len+=hypot(...sb3(p,P[i-1]));
    for(let j=0;j<n;j++){const t=(j+(o.o||0))/n*TAU,c=cos(t),q=sin(t),a=X[0]*c+Y[0]*q,b=X[1]*c+Y[1]*q,f=X[2]*c+Y[2]*q;g.v(p[0]+a*r,p[1]+b*r,p[2]+f*r,a,b,f,j/n,len,k,e,m)}
    if(i)for(let j=0;j<n;j++){const u=(j+1)%n;g.I.push(pr+j,pr+u,s+u,pr+j,s+u,s+j)}
    for(const[w,sg]of[[1,-1],[2,1]])if((o.cap||0)&w&&i===(w===1?0:N-1)){const c=g.v(p[0],p[1],p[2],d[0]*sg,d[1]*sg,d[2]*sg,0,len,k,e,m);for(let j=0;j<n;j++){const u=(j+1)%n;sg>0?g.I.push(c,s+j,s+u):g.I.push(c,s+u,s+j)}}
    pr=s}}
/* ろくろで回した形： S=[[半径,高さ],…] 下から上へ。角をくっきりさせたい所は、同じ点を2回書く。o={x,y,z:中心, o:回しはじめ, a:回す量(1で1周)} */
function lathe(g,S,k,m,n=8,o={}){const X=o.x||0,Y=o.y||0,Z=o.z||0,e=o.e||0,w=o.a?n+1:n;let pr=-1;
  S.forEach((p,i)=>{let r=0,y=0;const f=(u,v)=>{const a=v[0]-u[0],b=v[1]-u[1],l=hypot(a,b);if(l>1e-6){r+=b/l;y-=a/l}};if(i)f(S[i-1],p);if(i<S.length-1)f(p,S[i+1]);const l=hypot(r,y)||1,s=g.n;r/=l;y/=l;
    for(let j=0;j<w;j++){const t=(j/n*(o.a||1)+(o.o||0))*TAU,c=cos(t),q=sin(t);g.v(X+q*p[0],Y+p[1],Z+c*p[0],q*r,y,c*r,j/n,p[1],k,e,m)}
    if(i&&!(S[i-1][0]===p[0]&&S[i-1][1]===p[1]))for(let j=0;j<n;j++){const u=o.a?j+1:(j+1)%n;if(S[i-1][0]>1e-4)g.I.push(pr+j,pr+u,s+u);if(p[0]>1e-4)g.I.push(pr+j,s+u,s+j)}
    pr=s})}
/* 角の丸い箱： (x,y,z)=底のまん中 b=角の丸み。o.nb=1 で底の面をなくす */
const RBE=[[0,1],[1,2],[2,0]];
function rbox(g,x,y,z,w,h,d,b,k,m,o={}){const W=w/2,H=h/2,D=d/2,e=o.e||0,I=[],L=w>=h&&w>=d?0:h>=d?1:2,cy=y+H;b=min(b,W*.9,H*.9,D*.9);
  for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1];for(let a=0;a<3;a++){const p=[s[0]*(a===0?W:W-b),s[1]*(a===1?H:H-b),s[2]*(a===2?D:D-b)];I.push(g.v(x+p[0],cy+p[1],z+p[2],a===0?s[0]:0,a===1?s[1]:0,a===2?s[2]:0,p[(L+1)%3]+p[(L+2)%3],p[L],k,e,m))}}
  const V=(s,a)=>I[((s[0]>0?1:0)|(s[1]>0?2:0)|(s[2]>0?4:0))*3+a];
  for(let a=0;a<3;a++)for(const t of[1,-1]){if(o.nb&&a===1&&t<0)continue;const u=(a+1)%3,v=(a+2)%3,q=(i,j)=>{const s=[0,0,0];s[a]=t;s[u]=i;s[v]=j;return V(s,a)};qn(g,q(-1,-1),q(1,-1),q(1,1),q(-1,1))}
  for(const[a,c]of RBE){const f=3-a-c;for(const s of[1,-1])for(const t of[1,-1]){if(o.nb&&((a===1&&s<0)||(c===1&&t<0)))continue;const q=(ax,j)=>{const r=[0,0,0];r[a]=s;r[c]=t;r[f]=j;return V(r,ax)};qn(g,q(a,-1),q(a,1),q(c,1),q(c,-1))}}
  if(b>.012&&!o.nc)for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1];if(o.nb&&s[1]<0)continue;const A=I[i*3],B1=I[i*3+1],C=I[i*3+2];s[0]*s[1]*s[2]>0?g.I.push(A,B1,C):g.I.push(A,C,B1)}}
/* 軽い箱：形は四角のまま、光の当たり方だけ角がまるく見える。t=1 で底をなくす */
function sbox(g,x,y,z,w,h,d,k,m,t,q=.30){const W=[w/2,h/2,d/2],L=w>=h&&w>=d?0:h>=d?1:2,cy=y+h/2;for(let a=0;a<3;a++)for(const s of[1,-1]){if(t&&a===1&&s<0)continue;const u=(a+1)%3,v=(a+2)%3,I=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[a]=s*W[a];p[u]=i*s*W[u];p[v]=j*W[v];n[a]=s;n[u]=i*s*q;n[v]=j*q;const l=hypot(...n);I.push(g.v(x+p[0],cy+p[1],z+p[2],n[0]/l,n[1]/l,n[2]/l,p[(L+1)%3]+p[(L+2)%3],p[L],k,0,m))}qn(g,...I)}}
/* 平らな板： pts=[[x,y],…] 正面(+z)から見て左まわり。z=面の場所。uv=絵の中の四角（なければ単色） */
function plate(g,pts,z,k,m,e,uv,back){const s=back?-1:1,c=g.n;let a=1e9,b=-1e9,u=1e9,v=-1e9;for(const p of pts){a=min(a,p[0]);b=max(b,p[0]);u=min(u,p[1]);v=max(v,p[1])}
  for(const p of pts){const U=(p[0]-a)/(b-a),V=(p[1]-u)/(v-u);g.v(p[0],p[1],z,0,0,s,uv?lerp(uv[0],uv[2],back===2?1-U:U):p[0],uv?lerp(uv[1],uv[3],V):p[1],k,e||0,m||0)}
  for(let i=1;i<pts.length-1;i++)back?g.I.push(c,c+i+1,c+i):g.I.push(c,c+i,c+i+1)}
const ngon=(n,r,o=0,x=0,y=0,sy=1)=>Array.from({length:n},(_,i)=>{const a=(i/n+o)*TAU;return[x+cos(a)*r,y+sin(a)*r*sy]}),rct=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
/* 板のふち（厚み） */
function rim(g,pts,z0,z1,k,m){let a=pts[pts.length-1];for(const b of pts){const n=nr3([b[1]-a[1],a[0]-b[0],0]),i=g.v(a[0],a[1],z0,n[0],n[1],0,0,0,k,0,m);g.v(b[0],b[1],z0,n[0],n[1],0,0,0,k,0,m);g.v(b[0],b[1],z1,n[0],n[1],0,0,0,k,0,m);g.v(a[0],a[1],z1,n[0],n[1],0,0,0,k,0,m);g.I.push(i,i+1,i+2,i,i+2,i+3);a=b}}
/* 小物の絵（assets/props.webp 1024×1536。作るのは dev/make-assets/props.py）の中の場所 [x,y,横,たて] */
const PF={vend0:[2,2,183,327],vend1:[189,2,183,327],vend2:[376,2,183,327],flag0:[563,2,80,259],flag1:[647,2,80,259],stD0:[731,2,250,52],stD1:[731,58,250,52],stD2:[731,114,250,52],stD3:[731,170,250,52],stD4:[731,226,250,52],stD5:[563,282,250,52],nmT0:[2,333,248,64],nmT1:[254,333,248,64],nmT2:[506,338,248,64],nmT3:[758,338,248,64],ad0:[2,401,78,229],ad1:[84,401,78,229],ad2:[166,401,78,229],ad3:[248,401,78,229],ad4:[330,401,78,229],ad5:[412,401,78,229],post:[494,406,115,216],timeT:[613,406,86,185],kioS:[817,282,170,38],tele:[703,406,170,31],sgB0:[703,441,168,50],sgB1:[703,495,168,50],sgB2:[703,549,168,50],dg:[613,603,160,32],sgnOne:[777,603,152,76],pkR:[494,626,110,150],kei:[608,639,150,96],news0:[933,406,84,150],news1:[933,560,84,150],news2:[762,683,84,150],news3:[608,739,84,150],pkP:[850,714,84,150],crtA:[696,837,150,74],bnD0:[938,714,62,150],bnD1:[850,868,62,150],kpN:[2,634,150,50],nb0:[875,441,44,150],nb1:[916,868,44,150],nb2:[964,868,44,150],nb3:[156,634,44,150],rug0:[2,688,92,140],rug1:[204,634,92,140],rug2:[300,634,92,140],wdB0:[204,778,140,38],wdB1:[348,778,140,38],wdB2:[98,820,140,38],busT:[242,820,136,136],sgnMph:[492,780,104,130],sgnPark:[382,820,96,130],mapS:[482,914,130,86],pay:[616,893,72,130],kioM:[692,915,130,60],sgn40:[692,979,128,128],sgn30:[824,1022,128,128],sgn20:[2,862,128,128],sgnTomare:[134,960,128,128],sgnGive:[2,994,128,128],sgnStop:[266,960,128,128],sgnNoEntry:[398,1004,128,128],sgnNoPark:[530,1027,128,128],sgnCross:[662,1111,128,128],sgnPedD:[794,1154,128,128],cub:[134,1092,128,116],vrf:[396,634,80,128],chui:[98,688,52,121],ab0:[926,1154,78,112],ab1:[926,1270,78,112],ab2:[2,1386,78,112],ab3:[2,1243,78,112],abE:[2,1126,78,112],abC:[84,1386,78,112],abD:[84,1243,78,112],abK:[166,1386,78,112],fgA:[266,1092,108,66],fgB:[166,1286,108,66],dorR:[956,1022,48,102],tagW:[985,2,36,100],vrfT:[134,862,96,84],acu:[166,1212,96,68],sol:[266,1162,60,96],meter:[248,1386,56,95],byk:[696,739,42,92],kpR:[278,1286,84,66],tl0:[330,1162,64,84],tl1:[398,1136,64,84],collect:[466,1136,60,84],ps0:[308,1386,58,82],ps1:[366,1286,58,82],ps2:[370,1386,58,82],ps3:[428,1286,58,82],binR:[530,1159,72,72],binK:[432,1386,72,72],plq:[432,1462,72,72],frp:[490,1286,72,72],louv:[248,1485,72,48],clk:[566,1235,64,64],icS:[508,1386,64,64],icW:[566,1303,64,64],icH:[508,1454,64,64],emt:[84,1126,44,64],crB:[398,954,64,40],pkE:[398,1235,64,36],tagY:[466,1224,32,54]};
const PFT=1024,PFH=1536,pfuv=id=>{const[x,y,w,h]=PF[id];return[(x+.7)/PFT,1-(y+h-.7)/PFH,(x+w-.7)/PFT,1-(y+.7)/PFH]};

const MODEL={},SHAPE={};
/* ひな形を、街の中の場所へ写す。r=向き（+z が (sin r, cos r) を向く） */
const FINE=new Map();  // 細かい部分（fine=すぐ近くだけ、mid=その2倍の遠さまで）： 同じ形は1つだけ持ち、近くにある分だけを、まとめて描く（形のデータを、置いた数だけ持つと重い）
const PLC=new Map();   // 置いた場所の表（あとから足す小物が、前に置いた物と重ならないように）
const clearOf=(x,z,R)=>{for(let i=floor((x-R)/8);i<=floor((x+R)/8);i++)for(let j=floor((z-R)/8);j<=floor((z+R)/8);j++){const L=PLC.get(i*4096+j);if(L)for(let k=0;k<L.length;k+=2)if(hypot(L[k]-x,L[k+1]-z)<R)return false}return true};
function prop(key,x,z,r=0,o={}){let t=MODEL[key];if(key.startsWith('sgn')&&!clearOf(x,z,.5)){x+=sin(r)*.9;z+=cos(r)*.9}if(!/^(guard|head|pedH|lampU|cdS|pit|fin|win[AB]|lan[BH]|wrB|prB|bdB|oriB|dorA|doorB|dshB|venS|pebS)/.test(key)&&!o.np){const k=floor(x/8)*4096+floor(z/8);PLC.has(k)?PLC.get(k).push(x,z):PLC.set(k,[x,z])}if(!t){t=MODEL[key]={};const G=n=>t[n]||(t[n]=new Geo()),[n,...a]=key.split(':');SHAPE[n](G('prop'),G('fine'),G,...a.map(v=>isNaN(+v)?v:+v))}
  const c=cos(r),s=sin(r),S=o.s||1,y=o.y??roadY(x,z),K=o.k;
  for(const m in t){const a=t[m],n=a.n;if(!n)continue;
    if(m==='fine'||m==='mid'){if(MUTE||onNew(x,z)||inPort(x,z))continue;let e=FINE.get(a);if(!e){let h=n+(m==='mid'?.5:0);for(const L of[a.P,a.C,a.M])for(const v of L)h=((h*31+round(v*2e3))|0)+(m==='mid'?.5:0);e=[...FINE.values()].find(v=>v.h===h)||{h,g:a,P:[],A:[],far:m==='mid'?2:1};FINE.set(a,e)}e.P.push(x,z);e.A.push(c*S,0,-s*S,0,0,S,0,0,s*S,0,c*S,0,x,y,z,1);continue}
    const g=B(m,x,z),b=g.n,P=a.P,N=a.N,C=a.C,U=a.U;
    for(let i=0;i<n;i++){const j=i*3,p=P[j]*S,q=P[j+2]*S;g.P.push(x+p*c+q*s,y+P[j+1]*S,z-p*s+q*c);g.N.push(N[j]*c+N[j+2]*s,N[j+1],-N[j]*s+N[j+2]*c);K?g.C.push(C[j]*K[0],C[j+1]*K[1],C[j+2]*K[2]):g.C.push(C[j],C[j+1],C[j+2]);g.U.push(U[i*2],U[i*2+1]);g.E.push(a.E[i]);g.M.push(a.M[i])}
    g.n+=n;for(const i of a.I)g.I.push(b+i)}}

/* ---- 街灯 ---- */
const ledHead=(g,y,z,w,l,k,up=0)=>{rbox(g,0,y,z,w,.075,l,.028,k,Mt.paint);const a=w*.40,b=l*.40,i=g.n;for(const[u,v]of[[-a,-b],[a,-b],[a,b],[-a,b]])g.v(u,y-.003,z+v,0,-1,0,0,0,lin('#fff3dc'),2.2,Mt.lamp);g.I.push(i,i+1,i+2,i,i+2,i+3)};
Object.assign(SHAPE,{
/* 東京風と橋の、LEDの街灯。c=0 めっきの銀色、1 こげ茶（商店街。旗つき） */
lampJ(g,f,G,c){const k=lin(c?'#43372f':'#a9afb3'),m=c?Mt.paint:Mt.galv,P=[[0,0,0],[0,6.1,0]],R=[.088,.060];for(let i=1;i<=5;i++){const a=i/5*1.36;P.push([0,6.1+.95*sin(a),.95*(1-cos(a))]);R.push(.060-.0025*i)}P.push([0,7.2,1.9]);R.push(.040);
  tube(g,P,R,k,m,7);ledHead(g,7.165,2.22,.29,.80,lin(c?'#3b312a':'#8b9195'));
  lathe(f,[[.18,0],[.18,.03],[.18,.03],[.115,.035],[.095,.10],[.09,.10]],k,m,10);for(let i=0;i<4;i++){const a=(i+.5)*PI/2;lathe(f,[[.018,.03],[.018,.075],[.018,.075],[0,.08]],lin('#8e9396'),Mt.galv,5,{x:sin(a)*.145,z:cos(a)*.145})}
  rbox(f,0,.62,-.080,.095,.30,.022,.008,k,m);lathe(f,[[.079,2.2],[.086,2.21],[.086,2.29],[.079,2.30]],k,m,8);lathe(f,[[.064,6.02],[.071,6.03],[.071,6.13],[.063,6.14]],k,m,8);plate(G('pf'),rct(-.04,1.62,.04,1.78),.0815,[1,1,1],0,0,pfuv('tagY'));
  if(c)for(const s of[1,-1]){const K=pfuv('flag'+(s>0?0:1)),q=G('pf'),n=5;for(const b of[0,1]){let p=-1;for(let i=0;i<=n;i++){const t=i/n,y=5.55-1.75*t,w=.035*sin(t*5),x0=s*.12,x1=s*.66,i0=q.n;for(const[x,u]of[[x0,b^(s<0)?1:0],[x1,b^(s<0)?0:1]])q.v(x,y,w*(abs(x)>.3?1:.2)+(b?-.003:.003),0,0,b?-1:1,lerp(K[0],K[2],s>0?(b?1-u:u):(b?1-u:u)),lerp(K[3],K[1],t),[1,1,1],0,0);if(i)qn(q,p,p+1,i0+1,i0);p=i0}}tube(g,[[0,5.57,0],[s*.70,5.57,0]],.012,k,m,4,{cap:2});tube(f,[[0,3.79,0],[s*.68,3.79,0]],.009,k,m,4,{cap:2})}},
/* 昔風のガラスの街灯（ロンドン風・バルカなど）。h=灯りの下の高さ c=色 */
lampV(g,f,G,h,c){const k=lin(['#15181a','#1c332c','#3b2d22'][c||0]),m=Mt.paint,gl=lin('#ffefcf');
  lathe(g,[[.160,0],[.128,.16],[.090,.60],[.062,.76],[.050,1.63],[.037,h-.10],[.080,h-.005]],k,m,7);lathe(f,[[.168,0],[.168,.07],[.138,.10],[.153,.15],[.112,.26]],k,m,9);lathe(f,[[.094,.58],[.116,.62],[.116,.69],[.068,.76]],k,m,9);lathe(f,[[.052,1.5],[.071,1.53],[.071,1.60],[.050,1.64]],k,m,8);lathe(f,[[.040,h-.24],[.064,h-.19],[.060,h-.14],[.036,h-.10]],k,m,8);
  tube(g,[[-.27,h-.34,0],[.27,h-.34,0]],.014,k,m,4);for(const s of[-1,1])lathe(f,[[.014,-.03],[.030,-.012],[.030,.012],[0,.032]],k,m,6,{x:s*.28,y:h-.34});
  const a=.108,b=.190,H=.45,y0=h+.03,y1=y0+H;for(let i=0;i<4;i++){const t=i*PI/2,C=cos(t),S=sin(t),q=(u,v,y)=>[u*C+v*S,y,-u*S+v*C];g.quad(q(-a,a,y0),q(a,a,y0),q(b,b,y1),q(-b,b,y1),gl,0,2.2,Mt.lamp);tube(g,[q(a,a,y0-.02),q(b,b,y1+.01)],.013,k,m,4);
    g.quad(q(-b-.035,b+.035,y1),q(b+.035,b+.035,y1),q(.065,.065,y1+.17),q(-.065,.065,y1+.17),k,0,0,m);tube(f,[q(0,a+.003,y0),q(0,b+.003,y1)],.006,k,m,3);tube(f,[q(-(a+b)/2,(a+b)/2+.003,(y0+y1)/2),q((a+b)/2,(a+b)/2+.003,(y0+y1)/2)],.006,k,m,3)}
  sbox(g,0,h-.012,0,a*2+.04,.045,a*2+.04,k,m);sbox(g,0,y1-.012,0,b*2+.075,.030,b*2+.075,k,m);lathe(g,[[.070,y1+.15],[.045,y1+.27],[0,y1+.44]],k,m,5);lathe(f,[[.070,y1+.15],[.084,y1+.19],[.048,y1+.25],[.058,y1+.28],[.022,y1+.34],[.030,y1+.38],[0,y1+.44]],k,m,7)},
/* ワシントンDC風の、2つの玉の街灯 */
lampD(g,f){const k=lin('#22322c'),m=Mt.paint,gl=lin('#fff4e0');
  lathe(g,[[.205,0],[.165,.22],[.114,.80],[.076,1.06],[.055,4.10],[.036,4.55],[0,4.88]],k,m,7);lathe(f,[[.218,0],[.218,.10],[.176,.14],[.192,.21],[.140,.34],[.120,.62]],k,m,11);lathe(f,[[.114,.80],[.144,.85],[.144,.93],[.090,1.0],[.076,1.07]],k,m,10);lathe(f,[[.055,4.02],[.090,4.08],[.090,4.17],[.050,4.24]],k,m,9);lathe(f,[[.036,4.52],[.064,4.57],[.028,4.72],[0,4.88]],k,m,8);
  tube(g,[[-.5,4.47,0],[-.47,4.33,0],[-.34,4.24,0],[0,4.30,0],[.34,4.24,0],[.47,4.33,0],[.5,4.47,0]],.027,k,m,4);
  for(const s of[-1,1]){lathe(g,[[.030,4.44],[.104,4.56]],k,m,7,{x:s*.5});lathe(f,[[.026,4.42],[.056,4.45],[.096,4.51],[.108,4.56]],k,m,9,{x:s*.5});lathe(g,[[.098,4.555],[.170,4.64],[.196,4.76],[.168,4.90],[.090,5.0],[0,5.04]],gl,Mt.lamp,9,{x:s*.5,e:2.2});lathe(f,[[.066,5.005],[.052,5.05],[.014,5.09],[.020,5.12],[0,5.18]],k,m,7,{x:s*.5});
    tube(f,[[s*.10,3.96,0],[s*.24,4.0,0],[s*.33,4.09,0],[s*.30,4.18,0],[s*.23,4.17,0],[s*.22,4.10,0]],.013,k,m,4)}},
/* 上海風の、背の高いLEDの街灯。h=高さ two=1 なら歩道のほうにも低い灯り */
lampS(g,f,G,h,two){const k=lin('#5a636b'),m=Mt.paint,A=(z,y,s)=>[[0,y-1.35,s*.05],[0,y-.62,s*.22],[0,y-.22,s*z*.42],[0,y-.075,s*z*.80]];
  lathe(g,[[.20,0],[.20,.95],[.20,.95],[.125,1.0],[.075,h-.4],[.055,h+.25],[.02,h+.42],[0,h+.44]],k,m,8);
  tube(g,A(2.6,h,1),[.055,.050,.042,.036],k,m,6);ledHead(g,h-.115,2.6,.32,1.0,k);if(two){tube(g,A(1.5,h-2.6,-1),[.045,.042,.036,.030],k,m,6);ledHead(g,h-2.6-.115,-1.5,.28,.8,k)}
  rbox(f,0,.25,-.196,.17,.46,.02,.008,k,m);for(const y of[.10,.86])lathe(f,[[.202,y],[.212,y+.01],[.212,y+.05],[.202,y+.06]],lin('#8e979d'),Mt.galv,8);lathe(f,[[.084,h-1.42],[.098,h-1.40],[.098,h-1.26],[.084,h-1.24]],k,m,8)},
/* 港の街灯 */
lampP(g,f,G,h){const k=lin('#9aa2a7'),m=Mt.galv;tube(g,[[0,0,0],[0,h-.7,0],[0,h-.25,.10],[0,h+.03,.42],[0,h+.12,1.1]],[.095,.062,.055,.048,.036],k,m,7);ledHead(g,h+.085,1.4,.30,.70,lin('#7d868b'));lathe(f,[[.19,0],[.19,.03],[.19,.03],[.11,.04],[.10,.12]],k,m,8);rbox(f,0,.55,-.082,.10,.30,.02,.008,k,m)},

/* ---- ガードパイプ（1まい 1.75m、x=0〜1.75） ---- */
guard(g,f){const k=lin('#e2e4e3');tube(g,[[0,-.02,0],[0,.69,0],[.035,.77,0],[.115,.80,0],[1.635,.80,0],[1.715,.77,0],[1.75,.69,0],[1.75,-.02,0]],.030,k,Mt.paint,6);for(const y of[.27,.53])tube(g,[[.02,y,0],[1.73,y,0]],.020,k,Mt.paint,5);
  for(const x of[0,1.75]){lathe(f,[[.066,0],[.066,.012],[.066,.012],[.034,.035]],lin('#b9bebf'),Mt.galv,8,{x});for(const y of[.27,.53])lathe(f,[[.030,y-.034],[.036,y-.030],[.036,y+.030],[.030,y+.034]],k,Mt.paint,7,{x})}},

/* ---- 電柱。tr=1 変圧器つき sl=足もとのカバー（1 黄色と黒、0 灰色） ad=広告の絵（-1 なし） lp=1 灯りつき ---- */
pole(g,f,G,tr,sl,ad,lp){const c=lin('#a5a198'),st=lin('#959b9e'),po=lin('#efede7'),bk=lin('#1b1c1d'),Y=9.4;
  lathe(g,[[.172,0],[.120,Y],[.120,Y],[0,Y+.03]],c,Mt.conc,9);
  for(const[y,w,I]of[[8.9,1.9,[-.8,0,.8]],[8.3,1.55,[-.6,.6]]]){sbox(g,.13,y,0,.075,.075,w,st,Mt.galv);lathe(f,[[.128,y-.02],[.136,y-.02],[.136,y+.05],[.128,y+.05]],st,Mt.galv,9);
    for(const z of I){lathe(g,[[.034,y+.07],[.020,y+.24]],po,Mt.paint,4,{x:.13,z});lathe(f,[[.014,y+.07],[.046,y+.10],[.034,y+.135],[.044,y+.145],[.030,y+.185],[.038,y+.195],[.020,y+.245],[0,y+.25]],po,Mt.paint,7,{x:.13,z})}
    for(const s of[-1,1])tube(f,[[.13,y-.42,s*.06],[.13,y+.01,s*w*.30]],.012,st,Mt.galv,4)}
  if(tr){lathe(g,[[.225,6.55],[.25,6.60],[.25,7.35],[.25,7.35],[.19,7.42],[0,7.45]],lin('#b9bebf'),Mt.paint,9,{z:.43});lathe(f,[[.252,7.29],[.270,7.30],[.270,7.35],[.250,7.36]],lin('#b9bebf'),Mt.paint,12,{z:.43});rbox(f,0,6.62,.17,.10,.08,.24,.01,st,Mt.galv,{nc:1});rbox(f,0,7.12,.17,.10,.08,.24,.01,st,Mt.galv,{nc:1});
    for(const[x,z,a,b]of[[-.10,.38,.13,.8],[.08,.36,.13,0],[0,.56,.13,.6]]){lathe(f,[[.03,7.40],[.048,7.44],[.032,7.48],[.045,7.52],[.022,7.60]],po,Mt.paint,6,{x,z});tube(f,[[x,7.58,z],[x+.05,7.95,z+.06],[a*.6,8.5,lerp(z,b,.6)],[a,8.92,b]],.007,bk,Mt.rub,3)}
    for(let i=0;i<8;i++){const t=(i+.5)/8*TAU;rbox(f,sin(t)*.257,6.68,.43+cos(t)*.257,.02,.54,.02,.004,lin('#a9aeaf'),Mt.paint,{nc:1})}}
  tube(g,[[.35,6.13,.15],[.42,6.13,.15],[.88,6.10,.15],[.95,6.10,.15]],[.02,.062,.062,.02],bk,Mt.rub,6);sbox(g,-.02,5.45,-.21,.24,.34,.14,lin('#c3c6c4'),Mt.paint);tube(f,[[0,5.79,-.21],[0,6.1,-.16],[0,6.4,-.13]],.011,bk,Mt.rub,4);tube(f,[[.05,2.0,-.165],[.05,5.45,-.15]],.016,lin('#a7a9a6'),Mt.paint,4);
  if(lp){tube(g,[[0,4.98,.12],[0,5.12,.55],[0,5.15,.84]],.017,st,Mt.galv,5);ledHead(g,5.10,1.02,.17,.44,lin('#c9cdce'))}
  lathe(g,[[.183,.42],[.180,1.92]],sl?[1,1,1]:lin('#83888a'),sl?Mt.stripe:Mt.rub,sl?12:9,{a:1});lathe(f,[[.180,1.92],[.166,1.94]],lin('#6d7274'),Mt.rub,9);
  for(let y=2.35,i=0;y<8;y+=.45,i++)tube(f,[[(i%2?1:-1)*.12,y,0],[(i%2?1:-1)*.29,y,0]],.009,st,Mt.galv,4,{cap:2});
  if(ad>=0)for(const s of[1,-1]){const q=G('pf'),K=pfuv('ad'+ad),n=6;let p=-1;for(let i=0;i<=n;i++){const t=(i/n-.5)*2.6+s*PI/2,x=sin(t),z=cos(t),a=q.n;q.v(x*.176,2.05,z*.176,x,0,z,lerp(K[0],K[2],i/n),K[1],[1,1,1],0,0);q.v(x*.174,3.40,z*.174,x,0,z,lerp(K[0],K[2],i/n),K[3],[1,1,1],0,0);if(i)qn(q,p,a,a+1,p+1);p=a}}
  plate(G('pf'),rct(-.05,3.62,.05,3.90),.166,[1,1,1],0,0,pfuv('tagW'));plate(G('pf'),rct(-.045,3.46,.045,3.58),.166,[1,1,1],0,0,pfuv('tagY'))},
});

/* ---- 信号 ---- */
/* 灯火のひさし： 中心 (x,y)、半径 r、面の場所 z、上の長さ L。full=1 なら下のほうまで囲む */
function visor(g,x,y,z,r,L,k,full){const n=10,a0=full?-.5:-.10,a1=PI-a0,kb=lin('#0b0c0d');let A=null;
  for(let i=0;i<=n;i++){const t=lerp(a0,a1,i/n),c=cos(t),s=sin(t),l=.03+(L-.03)*Math.pow(clamp(.30+.70*s,0,1),1.1),v=(q,R,d,K)=>g.v(x+c*R,y+s*R,z+q,c*d,s*d,0,0,0,K,0,Mt.paint),R=[v(0,r+.007,1,k),v(l,r+.007,1,k),v(0,r,-1,kb),v(l,r,-1,kb)];if(A){qn(g,A[0],R[0],R[1],A[1]);qn(g,A[2],R[2],R[3],A[3])}A=R}}
const stad=(w,r,v,n=6)=>{const P=[];for(const s of[1,-1])for(let i=0;i<=n;i++){const a=(i/n-.5)*PI+(s<0?PI:0);P.push(v?[-sin(a)*r,s*w+cos(a)*r]:[s*w+cos(a)*r,sin(a)*r])}return P};
/* ふちを面取りした平たい箱（正面 +z）。o=外の形 q=内がわの形 */
function slab(g,o,q,z0,z1,z2,k){plate(g,o,z0,k,Mt.paint,0,0,1);rim(g,o,z0,z1,k,Mt.paint);const n=o.length;for(let i=0;i<n;i++){const j=(i+1)%n,N=p=>nr3([p[0]-(p===o[i]?q[i][0]:q[j][0]),p[1]-(p===o[i]?q[i][1]:q[j][1]),z2-z1]),a=N(o[i]),b=N(o[j]);qn(g,g.v(o[i][0],o[i][1],z1,...a,0,0,k,0,Mt.paint),g.v(o[j][0],o[j][1],z1,...b,0,0,k,0,Mt.paint),g.v(q[j][0],q[j][1],z2,...b,0,0,k,0,Mt.paint),g.v(q[i][0],q[i][1],z2,...a,0,0,k,0,Mt.paint))}plate(g,q,z2,k,Mt.paint)}
const SGK={T:'#c4c9c8',N:'#c4c9c8',L:'#17191b',D:'#d79f12',S:'#1a1c1e',X:'#c4c9c8'},SGD={T:.45,N:.45,L:.36,D:.385,S:.40,X:.45},SGR={T:.150,N:.150,L:.125,D:.148,S:.150,X:.150};   // 箱の色、灯の間の長さ、灯の半径
Object.assign(SHAPE,{
/* 日本の信号の箱。v=1 ならたて（雪の多い新潟風） */
headT(g,f,G,v){const k=lin(SGK.T),w=SGD.T;slab(g,stad(w,.205,v),stad(w,.185,v),-.075,.055,.075,k);for(const u of[-w,0,w]){const x=v?0:u,y=v?u:0;plate(g,ngon(14,.172,0,x,y),.079,lin('#101213'),Mt.paint);visor(g,x,y,.079,.166,.235,k)}
  for(const u of[-w/2,w/2])rbox(f,v?0:u,v?u-.02:-.02,-.115,v?.05:.05,.04,.09,.006,k,Mt.paint,{nc:1})},
/* たての信号の箱： L 黒くて後ろに白ふちの板、D 黄色くて後ろに板、S 黒 */
headV(g,f,G,st){const k=lin(SGK[st]),kb=lin('#101213'),w=SGD[st],r=SGR[st],W=st==='L'?.33:.36,H=w+.01;
  for(const i of[-1,0,1])sbox(g,0,i*w-H/2,-.005,W,H,.17,k,Mt.paint,0,.16);
  if(st!=='S'){const a=st==='L'?.29:.30,b=w*1.5+(st==='L'?.13:.10),c=.055,o=rct(-a,-b,a,b),q=rct(-a+c*.5,-b+c*.5,a-c*.5,b-c*.5);plate(g,o,-.030,lin(st==='L'?'#e9e9e4':'#e8b81a'),Mt.paint);plate(g,q,-.024,kb,Mt.paint);plate(g,o,-.036,kb,Mt.paint,0,0,1)}
  for(const i of[-1,0,1]){plate(g,ngon(12,r+.018),.081,kb,Mt.paint);const b=g.n;for(let j=b-12;j<b;j++)g.P[j*3+1]+=i*w;visor(g,0,i*w,.081,r+.012,st==='D'?.24:.21,st==='D'?lin('#c8930f'):k,1)}},
/* 信号の柱とうで。arm=うでの長さ h=高さ k=1 右側通行、-1 左側通行（うでは +z へのびる） */
sigT(g,f,G,arm,h,k,nm){const c=lin('#c6cbcc'),m=Mt.paint,E=arm+.62;lathe(g,[[.115,0],[.092,h*.55],[.078,h+.34],[.078,h+.34],[.05,h+.37],[0,h+.38]],c,m,9);
  for(const y of[h+.20,h-.06])tube(g,[[0,y,.05],[0,y+.04,arm*.5],[0,y+.06,E]],.028,c,m,6,{cap:2});for(const z of[arm*.28,arm*.62,arm-.42,arm+.42])tube(g,[[0,h-.05,z],[0,h+.24,z]],.020,c,m,4);
  rbox(g,0,2.35,-.205,.34,.62,.20,.015,lin('#c9ccc8'),m,{nc:1});rbox(f,0,2.42,-.309,.28,.48,.008,.003,lin('#bfc3bf'),m,{nc:1});tube(f,[[.05,2.97,-.18],[.05,3.4,-.11],[.05,h-.2,-.09]],.014,lin('#8d9293'),Mt.rub,4);
  for(const y of[h+.20,h-.06,2.5,2.85])lathe(f,[[.092,y-.035],[.100,y-.03],[.100,y+.03],[.092,y+.035]],lin('#a3a9ab'),Mt.galv,9);lathe(f,[[.19,0],[.19,.05],[.19,.05],[.12,.07]],lin('#a9a69f'),Mt.conc,10);rbox(f,0,.7,.105,.11,.28,.02,.006,c,m,{nc:1});
  if(nm>=0){const z=arm*.40,a=.62,uv=pfuv('nmT'+nm);for(const s of[1,-1]){const q=G('pf'),i=q.n,y0=h-.46,y1=h-.14;for(const[u,v,U,V]of[[-a,y0,0,1],[a,y0,1,1],[a,y1,1,3],[-a,y1,0,3]])q.v(s*.018,v,z-u*s,s,0,0,uv[U?2:0],uv[V],[1,1,1],.25,0);q.I.push(i,i+1,i+2,i,i+2,i+3)}rbox(g,0,h-.47,z,.030,.34,a*2+.03,.006,lin('#dfe2e1'),m,{nc:1})}},
sigD(g,f,G,arm,h,k,nm){const c=lin(k===2?'#6a737a':'#a4abae'),m=k===2?Mt.paint:Mt.galv,E=arm+.5;lathe(g,[[.23,0],[.23,.045],[.23,.045],[.150,.06],[.142,.5],[.108,h+.3],[.108,h+.3],[.07,h+.36],[0,h+.38]],c,m,10);tube(g,[[0,h-.12,.02],[0,h+.02,.6],[0,h+.12,arm*.5],[0,h+.20,E]],[.088,.080,.062,.044],c,m,7,{cap:2});
  lathe(f,[[.112,h-.32],[.125,h-.31],[.125,h+.09],[.112,h+.10]],c,m,10);for(let i=0;i<4;i++){const a=(i+.5)*PI/2;lathe(f,[[.024,.045],[.024,.10],[.024,.10],[0,.11]],lin('#8b9194'),Mt.galv,6,{x:sin(a)*.185,z:cos(a)*.185})}rbox(f,-.145,.45,0,.02,.32,.14,.006,c,m,{nc:1});
  if(nm>=0){const a=.78,z=1.75,uv=pfuv('stD'+nm);rbox(g,0,h-.60,z,.022,.35,a*2+.03,.005,lin('#0f5c3a'),Mt.paint,{nc:1});for(const s of[1,-1]){const q=G('pf'),i=q.n;for(const[u,v,U,V]of[[-a,h-.585,0,1],[a,h-.585,1,1],[a,h-.265,1,3],[-a,h-.265,0,3]])q.v(s*.0145,v,z-u*s,s,0,0,uv[U?2:0],uv[V],[1,1,1],.35,0);q.I.push(i,i+1,i+2,i,i+2,i+3)}for(const u of[-.5,.5])tube(f,[[0,h-.26,z+u],[0,h+.04,z+u]],.014,c,m,4)}},
sigL(g,f){const c=lin('#17191b'),m=Mt.paint;lathe(g,[[.105,0],[.105,.42],[.105,.42],[.062,.45],[.056,3.55],[.056,3.55],[.03,3.58],[0,3.585]],c,m,9);lathe(f,[[.107,.30],[.107,.38]],lin('#d8d8d2'),m,9)},
/* 歩行者用の信号：柱（pedP）と箱（pedH。灯りの板は lights が描く） */
pedP(g,f,G,st){const c=lin(st==='L'?'#17191b':st==='D'?'#a4abae':st==='S'?'#6a737a':'#c6cbcc'),m=st==='D'?Mt.galv:Mt.paint,h=st==='D'?3.0:2.95;lathe(g,[[.080,0],[.080,.05],[.056,.09],[.050,h],[.050,h],[0,h+.03]],c,m,8);
  const y=1.0,z=.095;if(st==='T'||st==='N'||st==='X')rbox(g,0,y-.02,z,.13,.24,.09,.02,lin('#e2b008'),m,{nc:1});else if(st==='L'){rbox(g,0,y-.05,z,.15,.30,.09,.012,lin('#22262a'),m,{nc:1})}else rbox(g,0,y,z,.11,.22,.07,.02,lin(st==='D'?'#c9a21c':'#3a4046'),m,{nc:1});
  lathe(f,[[.030,0],[.030,.02],[.018,.03],[0,.03]],lin(st==='L'?'#e9e2c8':'#b6211a'),m,8,{y:0});{const n=f.n;for(let i=n-32;i<n;i++){const Y=f.P[i*3+1],Z=f.P[i*3+2];f.P[i*3+1]=y+.10-Z;f.P[i*3+2]=z+.045+Y;const a=f.N[i*3+1],b=f.N[i*3+2];f.N[i*3+1]=-b;f.N[i*3+2]=a}}},
pedH(g,f,G,st){const k=lin(st==='L'||st==='S'?'#17191b':st==='D'?'#23262a':SGK.T),m=Mt.paint,kb=lin('#0f1112');
  if(st==='D'){rbox(g,0,-.22,0,.46,.46,.17,.02,k,m,{nc:1});const e=[[-.215,.215],[.215,.215]];g.quad([-.225,.235,.08],[.225,.235,.08],[.225,.225,.24],[-.225,.225,.24],k,0,0,m);g.quad([-.225,.231,.24],[.225,.231,.24],[.225,.235,.08],[-.225,.235,.08],kb,0,0,m)}
  else{const H=st==='L'?.56:.66,W=st==='L'?.28:.33;rbox(g,0,-H/2,0,W,H,.15,.025,k,m,{nc:1});for(const y of[H*.235,-H*.235]){const a=W*.42;if(st!=='L'){g.quad([-a,y+a+.012,.075],[a,y+a+.012,.075],[a,y+a-.005,.21],[-a,y+a-.005,.21],k,0,0,m);g.quad([-a,y+a+.004,.21],[a,y+a+.004,.21],[a,y+a+.008,.075],[-a,y+a+.008,.075],kb,0,0,m)}else visor(g,0,y,.075,.112,.12,k,1)}}
  rbox(f,0,-.18,-.12,.05,.05,.12,.008,k,m,{nc:1});rbox(f,0,.14,-.12,.05,.05,.12,.008,k,m,{nc:1})}
});

/* ---- 標識 ---- 形： 丸 o・逆三角 t・八角 c・五角 p・ひし形 d・四角 r。絵は props.webp の sg～ */
const SGN={s40:['o','sgn40',.33],s30:['o','sgn30',.33],s20:['o','sgn20',.32],stop:['t','sgnTomare',.42],STOP:['c','sgnStop',.40],mph:['r','sgnMph',.31,1.25],cross:['p','sgnCross',.35],nopark:['o','sgnNoPark',.31],oneway:['r','sgnOne',.42,.5],noentry:['o','sgnNoEntry',.32],pedD:['d','sgnPedD',.44],give:['t','sgnGive',.42],park:['r','sgnPark',.24,1.35]};
const OUTL={o:()=>ngon(22,1),t:()=>{const P=[],r=.10;for(let i=0;i<3;i++){const a=(i/3-.25)*TAU,c=[cos(a)*(1.1547-r*2),.1547/2*1+sin(a)*(1.1547-r*2)];for(let j=-2;j<=2;j++){const t=a+j/2*PI/3;P.push([c[0]+cos(t)*r,c[1]+sin(t)*r])}}return P},c:()=>ngon(8,1.0824,1/16),p:()=>[[-1,-1],[1,-1],[1,.12],[.06,1],[-.06,1],[-1,.12]],d:()=>[[0,-1],[1,0],[0,1],[-1,0]],r:()=>{const P=[],r=.10;for(const[x,y,a]of[[1-r,-1+r,-PI/2],[1-r,1-r,0],[-1+r,1-r,PI/2],[-1+r,-1+r,PI]])for(let j=0;j<=2;j++)P.push([x+cos(a+j*PI/4)*r,y+sin(a+j*PI/4)*r]);return P}};
Object.assign(SHAPE,{
/* 標識1つと柱。id=種類 h=板のまんなかの高さ c=柱の色 */
sgn(g,f,G,id,h,c){const[t,uv,R,q=1]=SGN[id],K=pfuv(uv),P=OUTL[t]().map(p=>[p[0]*R,p[1]*R*q]),k=lin(c||'#c9cdce'),m=c?Mt.paint:Mt.galv,W=[1,1,1],pf=G('pf');
  const X=pf.n;plate(pf,P,.052,W,0,.30,K);/* 絵の中の場所を、形の外わくではなく -1〜1 の四角で決める */P.forEach((p,i)=>{pf.U[(X+i)*2]=lerp(K[0],K[2],p[0]/R*.5+.5);pf.U[(X+i)*2+1]=lerp(K[1],K[3],p[1]/(R*q)*.5+.5)});for(let i=X;i<pf.n;i++)pf.P[i*3+1]+=h;
  const Y=g.n;plate(g,P,.046,lin('#9da3a5'),Mt.galv,0,0,1);for(let i=Y;i<g.n;i++)g.P[i*3+1]+=h;const Z=f.n;rim(f,P,.046,.052,lin('#b5babc'),Mt.galv);for(let i=Z;i<f.n;i++)f.P[i*3+1]+=h;
  lathe(g,[[.034,0],[.030,h+R*q*.8],[.030,h+R*q*.8],[0,h+R*q*.8+.02]],k,m,7);for(const y of[h-R*q*.45,h+R*q*.42])rbox(f,0,y,.018,.12,.035,.05,.006,lin('#8e9497'),Mt.galv,{nc:1});lathe(f,[[.09,0],[.07,.03],[.036,.05]],lin('#a5a29a'),Mt.conc,8)}
});

/* ---- 電話ボックス・郵便受け・自動販売機・消火栓・ベンチ・ごみ箱など ---- */
const pfCard=(G,id,x0,y0,x1,y1,z,e=0,c=[1,1,1])=>plate(G('pf'),rct(x0,y0,x1,y1),z,c,0,e,pfuv(id));
Object.assign(SHAPE,{
phone(g,f,G){const R=lin('#b2161b'),m=Mt.paint,gl=lin('#2a3033'),pf=G('pf'),uv=pfuv('tele');rbox(g,0,0,0,.94,.11,.94,.012,lin('#55544f'),Mt.conc,{nc:1});for(const a of[-1,1])for(const b of[-1,1])rbox(g,a*.405,.11,b*.405,.10,2.12,.10,.014,R,m,{nc:1});
  for(let i=0;i<4;i++){const t=i*PI/2,C=cos(t),S=sin(t),q=(u,y,v)=>[u*C+v*S,y,-u*S+v*C],pan=(x0,y0,x1,y1,v,k,mt,e)=>g.quad(q(x0,y0,v),q(x1,y0,v),q(x1,y1,v),q(x0,y1,v),k,0,e,mt),bar=(h,u,y,v,w,H,d)=>{const p=q(u,y,v);h.box(p[0],y,p[2],w,H,d,t,R,{m})};
    pan(-.36,.11,.36,.47,.412,R,m);pan(-.36,.47,.36,2.10,.392,gl,Mt.glass,1);pan(-.36,2.10,.36,2.24,.412,R,m);for(const s of[-1,1])bar(g,s*.335,.47,.40,.05,1.63,.04);for(const s of[-1,1])bar(f,s*.215,.47,.398,.016,1.63,.028);for(let j=1;j<8;j++)bar(f,0,.47+1.63*j/8-.008,.398,.66,.016,.026);
    const a=q(-.30,2.265,.466),b=q(.30,2.265,.466),c=q(.30,2.375,.466),d=q(-.30,2.375,.466);pf.quad(a,b,c,d,[1,1,1],uv,.8);if(i===0){const p=q(.25,1.15,.43);f.box(p[0],p[1],p[2],.02,.22,.03,t,lin('#c9a85a'),{m:Mt.chrome})}}
  rbox(g,0,2.22,0,.925,.20,.925,.012,R,m,{nc:1});rbox(g,0,2.42,0,1.0,.045,1.0,.015,R,m,{nc:1});
  {const n=6,Y=(u,v)=>2.465+.17*(1-.52*u*u-.48*v*v)*1,I=[];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const u=i/n*2-1,v=j/n*2-1,N=nr3([.36*u,1,.34*v]);I.push(g.v(u*.47,Y(u,v),v*.47,...N,0,0,R,0,m))}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;qn(g,I[a],I[a+1],I[a+n+2],I[a+n+1])}
    for(let k=0;k<4;k++){const t=k*PI/2,C=cos(t),S=sin(t);let p=-1;for(let i=0;i<=n;i++){const u=i/n*2-1,x=u*.47,z=.47,a=g.v(x*C+z*S,2.46,-x*S+z*C,S,0,C,0,0,R,0,m),y=Y(k%2?1:u,k%2?u:1);g.v(x*C+z*S,y,-x*S+z*C,S,0,C,0,0,R,0,m);if(p>=0)qn(g,p,a,a+1,p+1);p=a}}}},
pillar(g,f,G){const R=lin('#b2161b'),m=Mt.paint,K=lin('#15171a');lathe(g,[[.262,0],[.262,.15],[.262,.15],[.238,.18]],K,m,12);lathe(g,[[.238,.17],[.238,1.21],[.238,1.21],[.268,1.23],[.268,1.28],[.252,1.30],[.250,1.335],[.215,1.40],[.125,1.455],[0,1.475]],R,m,12);
  rbox(g,0,1.075,.226,.29,.10,.05,.012,R,m,{nc:1});rbox(f,0,1.095,.232,.24,.036,.05,.006,lin('#050505'),Mt.rub,{nc:1});pfCard(G,'collect',-.075,.72,.075,.93,.2445);for(const x of[-.155,.155])tube(f,[[x,.24,.184],[x,.99,.184]],.006,K,Mt.rub,3);for(const y of[.24,.99])tube(f,[[-.155,y,.184],[-.08,y,.226],[.08,y,.226],[.155,y,.184]],.006,K,Mt.rub,3)},
/* 日本の赤いポスト */
post(g,f,G){const R=lin('#c9251d'),m=Mt.paint;rbox(g,0,0,0,.24,.48,.20,.012,lin('#8d9192'),m,{nc:1});rbox(f,0,0,0,.42,.04,.36,.008,lin('#9b978f'),Mt.conc,{nc:1});rbox(g,0,.46,0,.47,.86,.38,.030,R,m);pfCard(G,'post',-.205,.50,.205,1.27,.1925);rbox(g,0,1.10,.196,.40,.022,.055,.008,R,m,{nc:1})},
/* 自動販売機。i=絵の番号 */
vend(g,f,G,i){const k=lin(['#e9ecec','#c4221d','#1d4f9e'][i]),m=Mt.paint;rbox(g,0,.05,-.01,1.02,1.80,.62,.022,k,m,{nc:1});rbox(g,0,0,-.02,.96,.06,.56,.005,lin('#1a1b1c'),Mt.rub,{nc:1});pfCard(G,'vend'+i,-.485,.085,.485,1.825,.3035,1.5);rbox(f,0,1.845,.0,.98,.03,.58,.01,lin('#c9cccc'),m,{nc:1});for(let j=0;j<6;j++)f.box(.513,.35+j*.045,-.05,.006,.018,.36,0,lin('#2a2c2d'),{m:Mt.rub})},
bin(g,f,G,t){const m=Mt.paint;if(t==='L'){const k=lin('#15181b');lathe(g,[[.245,0],[.245,.06],[.225,.08],[.225,.80],[.225,.80],[.262,.82],[.262,.88],[.232,.92],[.15,1.02],[.05,1.06],[0,1.065]],k,m,10);lathe(f,[[.2275,.60],[.2275,.625]],lin('#c9a24a'),Mt.chrome,10);lathe(f,[[.2275,.70],[.2275,.725]],lin('#c9a24a'),Mt.chrome,10);for(const s of[-1,1])rbox(f,0,.83,s*.222,.24,.10,.03,.01,lin('#030303'),Mt.rub,{nc:1})}
  else if(t==='D'){const k=lin('#22372f');lathe(g,[[.20,.05],[.254,.78],[.254,.78],[.288,.80],[.288,.83],[.17,.865]],lin('#17251f'),m,10);for(let i=0;i<14;i++){const a=i/14*TAU,s=sin(a),c=cos(a);tube(f,[[s*.20,.05,c*.20],[s*.24,.14,c*.24],[s*.268,.78,c*.268]],.013,k,m,4)}for(const[r,y]of[[.243,.16],[.262,.62]])lathe(f,[[r+.012,y],[r+.018,y+.012],[r+.012,y+.024]],k,m,14);lathe(f,[[.262,.77],[.300,.79],[.300,.835],[.262,.857],[.17,.875]],k,m,14)}
  else if(t==='S'){for(const s of[-1,1]){sbox(g,s*.29,.08,0,.54,.86,.40,lin('#c3c8cb'),Mt.chrome,0,.10);rbox(f,s*.29,.60,.196,.34,.14,.02,.006,lin('#0a0b0c'),Mt.rub,{nc:1});pfCard(G,s<0?'binR':'binK',s*.29-.14,.24,s*.29+.14,.52,.2025)}for(const x of[-.52,.52])sbox(g,x,0,0,.05,.10,.34,lin('#4a5055'),m,1);rbox(g,0,.94,0,1.20,.05,.46,.015,lin('#5a636b'),m,{nc:1})}
  else{for(const s of[-1,1]){const k=lin(s<0?'#2f6fb4':'#8f9698');lathe(g,[[.20,0],[.20,.03],[.215,.05],[.215,.74],[.215,.74],[.225,.75],[.225,.80],[.12,.86],[0,.87]],k,m,10,{x:s*.24});for(const u of[-.075,.075])lathe(f,[[.050,.8235],[0,.8235+.012]],lin('#050505'),Mt.rub,8,{x:s*.24+u,z:.06})}}},
hydrant(g,f){const k=lin('#c39a1c'),c=lin('#b9bcbb'),m=Mt.paint;lathe(g,[[.160,0],[.160,.045],[.110,.055],[.104,.50],[.136,.53],[.110,.60],[.080,.71],[.028,.755],[0,.80]],k,m,8);lathe(f,[[.166,0],[.166,.047],[.166,.047],[.114,.056],[.108,.50],[.141,.515],[.141,.555],[.122,.575],[.114,.64],[.084,.71],[.046,.747],[.046,.747],[.031,.752],[.029,.802],[0,.802]],k,m,14);
  const noz=(q,r,l,y,rx)=>{const S=[[r,.08],[r,.13],[r*1.32,.135],[r*1.32,l],[r*1.32,l],[r*1.0,l+.02],[r*.35,l+.022],[r*.35,l+.05],[0,l+.05]],n=q.n;lathe(q,S,c,m,8);for(let i=n;i<q.n;i++){const j=i*3,Y=q.P[j+1],Z=q.P[j+2],X=q.P[j],a=q.N[j],b=q.N[j+1],d=q.N[j+2],C=cos(rx),s=sin(rx);/* y軸の物を、横向き(z)にたおしてから回す */const px=X,py=-Z,pz=Y,nx=a,ny=-d,nz=b;q.P[j]=px*C+pz*s;q.P[j+1]=py+y;q.P[j+2]=-px*s+pz*C;q.N[j]=nx*C+nz*s;q.N[j+1]=ny;q.N[j+2]=-nx*s+nz*C}};
  noz(f,.062,.185,.40,0);noz(f,.046,.17,.43,PI/2);noz(f,.046,.17,.43,-PI/2);tube(g,[[0,.40,.08],[0,.40,.20]],.078,c,m,6,{cap:2});tube(g,[[-.185,.43,0],[.185,.43,0]],.058,c,m,6,{cap:3});for(let i=0;i<8;i++){const t=(i+.5)/8*TAU;rbox(f,sin(t)*.127,.555,cos(t)*.127,.026,.018,.026,.005,lin('#7d7f7c'),Mt.galv,{nc:1});rbox(f,sin(t)*.145,.045,cos(t)*.145,.028,.018,.028,.005,lin('#7d7f7c'),Mt.galv,{nc:1})}},
/* ベンチ（背もたれは −z がわ）。w=長さ c=木の色 l=脚の色 */
bench(g,f,G,w,c,l){const k=lin(c||'#8a5f39'),i=lin(l||'#1f2325'),m=Mt.paint;for(let j=0;j<5;j++)sbox(g,0,.415,.205-j*.098,w,.032,.082,k,Mt.wood);for(let j=0;j<3;j++)sbox(g,0,.545+j*.115,-.262-j*.026,w,.090,.030,k,Mt.wood);
  for(const s of w>2?[-1,0,1]:[-1,1]){const x=s*(w/2-.17);tube(g,[[x,0,.235],[x,.22,.195],[x,.40,.215]],.021,i,m,4);tube(g,[[x,0,-.315],[x,.25,-.225],[x,.46,-.245],[x,.86,-.345]],.021,i,m,4);tube(g,[[x,.392,.235],[x,.392,-.25]],.020,i,m,4);tube(f,[[x,.40,.20],[x,.60,.225],[x,.635,.16],[x,.635,-.12],[x,.60,-.27]],.017,i,m,4)}},
bollard(g,f){const k=lin('#15181a'),m=Mt.paint;lathe(g,[[.100,0],[.098,.07],[.066,.11],[.056,.74],[.078,.79],[.050,.85],[.066,.93],[0,1.0]],k,m,7);lathe(g,[[.0655,.60],[.0625,.69]],lin('#e9e8e2'),m,7)},
belisha(g,f){for(let i=0;i<7;i++)lathe(g,[[.056,i*.395],[.056,(i+1)*.395]],lin(i%2?'#ecebe5':'#15171a'),Mt.paint,8);lathe(g,[[.056,2.76],[.10,2.77],[.10,2.80]],lin('#15171a'),Mt.paint,8);lathe(g,[[.07,2.80],[.145,2.86],[.17,2.96],[.145,3.06],[.08,3.12],[0,3.14]],lin('#ff8a14'),Mt.beacon,10,{e:2})},
meter(g,f,G){const k=lin('#5a6166'),m=Mt.paint;lathe(g,[[.034,0],[.030,1.12]],lin('#9aa1a4'),Mt.galv,6);rbox(g,0,1.10,0,.17,.27,.12,.03,k,m,{nc:1});lathe(g,[[.085,0],[.075,.045],[.045,.08],[0,.092]],k,m,8,{y:1.37});pfCard(G,'meter',-.062,1.15,.062,1.36,.0625);lathe(f,[[.07,0],[.05,.02],[.034,.03]],lin('#a5a29a'),Mt.conc,7)},
news(g,f,G,i){const k=lin(['#1f4b93','#b7261f','#d6a21b','#2c2f31'][i]),m=Mt.paint;rbox(g,0,.20,0,.50,.88,.42,.025,k,m,{nc:1});for(const a of[-1,1])for(const b of[-1,1])sbox(g,a*.19,0,b*.15,.05,.21,.05,lin('#1b1d1f'),m,1);pfCard(G,'news'+i,-.225,.24,.225,1.045,.2125,.25);rbox(f,0,1.08,.03,.20,.10,.16,.02,lin('#2a2c2e'),m,{nc:1})},
/* 路地の角の、オレンジ色の丸い鏡 */
mirror(g,f,G,two){const k=lin('#e2621b'),m=Mt.paint;lathe(g,[[.040,0],[.038,3.05],[.038,3.05],[0,3.07]],k,m,8);
  for(const s of two?[-1,1]:[0]){const r=.32,C=cos(s*.62),S=sin(s*.62),cx=s*.40,cy=2.62,cz=.11,tl=.14,q=(u,v,w)=>{const y=v*cos(tl)+w*sin(tl)*-1,z=v*sin(tl)*-1+w*cos(tl);return[cx+u*C+z*S,cy+y,cz-u*S+z*C]},dir=(u,v,w)=>{const p=q(u,v,w),o=q(0,0,0);return nr3(sb3(p,o))},n=16;let A=null,c=g.v(...q(0,0,.045),...dir(0,0,1),0,0,lin('#e9edf0'),0,Mt.chrome);
    for(let i=0;i<=n;i++){const t=i/n*TAU,a=cos(t),b=sin(t),B1=(rr0,w,nn,kk,mm)=>g.v(...q(a*rr0,b*rr0,w),...nn,0,0,kk,0,mm),mk=lin('#e9edf0'),N1=dir(a*.09,b*.09,1),N2=dir(a*.17,b*.17,1),V=[B1(r*.55,.033,N1,mk,Mt.chrome),B1(r,.006,N2,mk,Mt.chrome),B1(r,.022,dir(a*.3,b*.3,1),k,m),B1(r+.03,.012,dir(a,b,.6),k,m),B1(r+.03,-.02,dir(a,b,-.2),k,m),B1(0,-.055,dir(0,0,-1),lin('#8b9093'),m)];
      if(A){g.I.push(c,A[0],V[0]);qn(g,A[0],V[0],V[1],A[1]);qn(g,A[2],V[2],V[3],A[3]);qn(g,A[3],V[3],V[4],A[4]);g.I.push(A[4],V[5],V[4])}A=V}
    tube(f,[[0,2.62,.03],[cx*.8,2.62,.07]],.022,k,m,5)}
  pfCard(G,'chui',-.09,1.72,.09,2.14,.043);rbox(f,0,1.71,.028,.20,.44,.012,.003,lin('#c9cdcd'),Mt.galv,{nc:1})},
/* 日本のバス停 */
busT(g,f,G){const k=lin('#d8dcdb'),m=Mt.paint;lathe(g,[[.24,0],[.24,.10],[.21,.13],[.045,.14]],lin('#a8a59d'),Mt.conc,12);lathe(g,[[.027,.13],[.027,2.0]],k,m,7);lathe(g,[[.03,2.4],[0,2.44]],k,m,7);
  const P=ngon(20,.235,0,0,2.18),K=pfuv('busT');for(const b of[0,1]){const q=G('pf'),n=q.n;plate(q,P,b?-.016:.016,[1,1,1],0,.3,K,b?2:0)}rim(g,P,-.016,.016,k,m);for(const b of[0,1])plate(G('pf'),rct(-.20,.98,.20,1.84),b?-.018:.018,[1,1,1],0,.2,pfuv('timeT'),b?2:0);rim(g,rct(-.21,.97,.21,1.85),-.018,.018,k,m)}
});

/* 細い鉄の棒がならぶ柵（ロンドン風の家の前）。棒は絵ではなく、gfx.js の rail がその場で計算して描く（遠くでもちらつかない） */
function railing(x0,z0,x1,z1,h,y=0,k=lin('#15181b')){const l=hypot(x1-x0,z1-z0),g=B('rail',(x0+x1)/2,(z0+z1)/2);g.quad([x0,y,z0],[x1,y,z1],[x1,y+h,z1],[x0,y+h,z0],k,[0,0,l,h],0,h);
  const n=max(1,round(l/2.1)),r=atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++){const t=i/n,q=B('prop',x0,z0),X=lerp(x0,x1,t),Z=lerp(z0,z1,t);q.box(X,y,Z,.045,h+.02,.045,r,k,{m:Mt.paint});prop('fin',X,Z,0,{y:y+h+.02})}
  B('prop',x0,z0).box((x0+x1)/2,y,(z0+z1)/2,l,.10,.16,r,lin('#8f8a80'),{m:Mt.conc})}

SHAPE.fin=(g,f)=>lathe(f,[[.018,0],[.036,.03],[.036,.05],[.015,.09],[0,.13]],lin('#15181b'),Mt.paint,6);
/* 細かい部分を描く用意と、近くの分をえらぶ仕事（cull から、ときどき） */
function makeFine(){for(const e of new Set(FINE.values())){const n=e.P.length/2;e.A=new Float32Array(e.A);e.m=new T.InstancedMesh(e.g.build(),M.fine,min(n,120));e.m.frustumCulled=false;e.m.count=0;e.m.visible=false;e.m.instanceMatrix.setUsage(T.DynamicDrawUsage);e.g=null;scene.add(e.m);fines.push(e)}for(const t in MODEL)delete MODEL[t].fine,delete MODEL[t].mid;FINE.clear()}
const fines=[];
function stepFine(x,z){const R0=GQ.fast?34:55,fx=camF.x,fz=camF.z,top=camera.position.y+8;/* 頭の上 8m より高い物（下からは見えない屋上の物など）は描かない */for(const{P,A,m,far}of fines){const R=R0*far,I=m.instanceMatrix,cap=I.count;let c=0;for(let i=0;i<P.length&&c<cap;i+=2){const dx=P[i]-x,dz=P[i+1]-z;if(dx<R&&dx>-R&&dz<R&&dz>-R&&dx*dx+dz*dz<R*R&&dx*fx+dz*fz>-7&&A[i*8+13]<top){const j=i*8;I.array.set(A.subarray(j,j+16),c*16);c++}}if(c||m.count){m.count=c;m.visible=c>0;I.needsUpdate=true}}}

/* 高架下の灯り（下向き） */
SHAPE.lampU=(g,f)=>{const k=lin('#8f9497');rbox(g,0,.02,0,1.28,.13,.32,.02,k,Mt.paint,{nc:1});const i=g.n;for(const[u,v]of[[-.58,-.12],[.58,-.12],[.58,.12],[-.58,.12]])g.v(u,.012,v,0,-1,0,0,0,lin('#fff2cf'),1.8,Mt.lamp);g.I.push(i,i+1,i+2,i,i+2,i+3)};
/* 街路樹の根もと： k=0 土とコンクリートのわく（東京風）、1 鉄の格子（DC風）、2 土と石のわく（ロンドン風）、3 土とみかげ石（上海風） */
SHAPE.pit=(g,f,G,k)=>{const w=[.56,.70,.40,.54][k],i=g.n,m=k===1?Mt.grate:Mt.soil;for(const[u,v]of[[-w,-w],[w,-w],[w,w],[-w,w]])g.v(u,.012,v,0,1,0,u,v,[1,1,1],0,m);g.I.push(i,i+2,i+1,i,i+3,i+2);
  if(k===1)return;const b=[.09,0,.07,.10][k],h=[.055,0,.018,.040][k],c=lin(['#b4b1a9','','#a9a59c','#c4beb4'][k]);for(const s of[-1,1]){sbox(f,s*(w+b/2),0,0,b,h,w*2+b*2,c,Mt.conc,1);sbox(f,0,0,s*(w+b/2),w*2,h,b,c,Mt.conc,1)}
  lathe(f,[[w*.92,.014],[w*.55,.035],[.10,.075]],[1,1,1],Mt.soil,9)};
const pit=(k,p)=>{if(roadDist(p.x,p.z)<.4||onNew(p.x,p.z)||inPort(p.x,p.z))return;prop('pit:'+k,p.x,p.z,atan2(p.nx,p.nz))};
/* 残り秒の箱（上海風） */
SHAPE.cdS=(g,f)=>{const k=lin(SGK.S);rbox(g,0,-.20,-.005,.46,.40,.15,.02,k,Mt.paint,{nc:1});plate(f,rct(-.20,-.165,.20,.165),.0715,lin('#060707'),Mt.rub)};

const offCw=(e,s)=>{for(const i of[0,1]){if(!e.cw[i])continue;const u=(i?e.len-s:s)-e.tr[i];if(u>0&&u<4.9)s=i?e.len-e.tr[1]-4.9:e.tr[0]+4.9}return s};   // 横断歩道のわたり口なら、その先へずらす
const propP=(k,x,z,r)=>prop(k,x,z,r,{y:.045});   // 港の岸壁の上（地面の高さが街とちがう）

/* ---- 信号を置く ---- 灯り1つずつの表： n=交差点 grp=向きの組 L=種類（r y g、R=止まれの人 W=歩く人、1 0=残り秒の十の位と一の位） */
const heads=[];
function signals(){for(const n of nodes){if(!n.sig)continue;cur=TOWN[n.town]?n.town:'X';const st=cur,tw=TOWN[cur]||TOWN.T,k=tw.side,D=SGD[st],R=SGR[st],hz=st==='T'||st==='X',kd=hz?'headT:0':st==='N'?'headT:1':'headV:'+st,poles=[];
  const lit=(a,x,y,z,f,u,v,w,r,L,ic)=>heads.push({n,grp:a.grp,L,x:x+u*cos(f)+w*sin(f),y:y+v,z:z-u*sin(f)+w*cos(f),face:f,r,ic});
  const onCw=(x,z)=>n.arms.some(b=>{if(!b.e.cw[b.end])return 0;const e=b.e,q=e.poly.at(b.end?e.len-b.tr:b.tr),k=b.end?-1:1,X=x-q.x,Z=z-q.z,u=(X*q.dx+Z*q.dz)*k,v=abs(Z*q.dx-X*q.dz);return u>.1&&u<4.5&&v<e.w/2+e.sw+.2});   // 横断歩道のわたり口（点字ブロックの上）
  for(const a of n.arms){if(a.e.cls===1&&a.e.w<6)continue;const e=a.e,end=a.end,P=e.poly,q=P.at(end?e.len-a.tr:a.tr),dx=end?q.dx:-q.dx,dz=end?q.dz:-q.dz,rx=-dz*k,rz=dx*k,f=atan2(-dx,-dz);
    const head=(x,y,z)=>{prop(kd,x,z,f,{y});['r','y','g'].forEach((L,i)=>lit(a,x,y,z,f,hz?(k<0?1-i:i-1)*D:0,hz?0:(1-i)*D,hz||st==='N'?.084:.087,R,L,0))};
    const O=e.w/2+1;let far=a.tr+(max(...n.arms.filter(b=>b!==a).map(b=>b.tr))*.9),fx=q.x+dx*far+rx*O,fz=q.z+dz*far+rz*O,m=0;while(roadDist(fx,fz)<.4&&m<8){fx+=dx*1.2+rx*.4;fz+=dz*1.2+rz*.4;m++}for(let i=0;i<11&&(onCw(fx,fz)||!clearOf(fx,fz,.6));i++){fx+=dx*.6;fz+=dz*.6}
    const so=e.stop[end],nq=P.at(end?e.len-so+1:so-1),nx=nq.x+rx*(e.w/2+.7),nz=nq.z+rz*(e.w/2+.7);
    if(st==='L'){for(const[x,z]of[[nx,nz],m<8?[fx,fz]:null].filter(Boolean)){const y=roadY(x,z);prop('sigL',x,z,f,{y});head(x-dx*.15,y+2.98,z-dz*.15);poles.push([x,z,.058]);solid(x,z,.3,.3)}}
    else{const ok=m<8,x=ok?fx:nx,z=ok?fz:nz,h=hz?5.6:5.9,arm=round(min(e.w/2-.5,5.4)*10)/10,y=roadY(x,z),ax=x-rx*arm,az=z-rz*arm,r=atan2(-rx,-rz),ns=abs(dx)>.7;
      const nm=hz?floor(hash2(round(n.x),round(n.z))*4):st==='D'?floor(hash2(round((ns?n.x:n.z)/9),ns?3:8)*6):-1;prop(`${hz||st==='N'?'sigT':'sigD'}:${arm}:${h}:${st==='S'?2:1}:${nm}`,x,z,r,{y});
      head(ax-dx*.15,y+(hz?h+.07:h-.5),az-dz*.15);if(st==='D')head(x-rx*1.6-dx*.19,y+h-.62,z-rz*1.6-dz*.19);poles.push([x,z,st==='D'||st==='S'?.135:.10]);solid(x,z,.35,.35);
      if(st==='S'){const X=ax-dx*.15,Z=az-dz*.15,Y=y+h-.5-1.5*D-.225;prop('cdS',X,Z,f,{y:Y});for(const i of[1,0])lit(a,X,Y,Z,f,i?-.095:.095,0,.076,.155,i,'d')}}}
  // 歩行者用の信号： 横断歩道の両はし。近くに信号の柱があれば、その柱に付ける
  for(const a of n.arms){const e=a.e,end=a.end;if(!e.cw[end]||e.sw<1.3||(e.cls===1&&e.w<6))continue;for(const k of[1,-1]){let p,s=e.tr[end]+4.6;for(let i=0;i<6;i++,s+=.6){p=side(e,end?e.len-s:s,k,.5);if(!p.bad&&(poles.some(v=>hypot(v[0]-p.x,v[1]-p.z)<1.5)||!onCw(p.x,p.z)&&clearOf(p.x,p.z,.5)))break}if(p.bad)continue;let q=poles.find(v=>hypot(v[0]-p.x,v[1]-p.z)<1.5);const f=atan2(p.nx,p.nz),y=roadY(p.x,p.z);
      if(!q){prop('pedP:'+st,p.x,p.z,f,{y});solid(p.x,p.z,.2,.2);poles.push(q=[p.x,p.z,.052])}
      const w=q[2]+.13,X=q[0]+p.nx*w,Z=q[1]+p.nz*w,Y=y+(st==='L'?2.30:st==='D'?2.60:2.52);prop('pedH:'+st,X,Z,f,{y:Y});
      if(st==='D'){lit(a,X,Y,Z,f,-.100,0,.088,.098,'R','icH');lit(a,X,Y,Z,f,.100,0,.088,.098,'W','icW')}else{const H=st==='L'?.56:.66,r=st==='L'?.106:st==='S'?.128:.136,z=.079;lit(a,X,Y,Z,f,0,H*.235,z,r,'R','icS');lit(a,X,Y,Z,f,0,-H*.235,z,r,'W','icW')}}}}
  for(const[k,f]of[['T',extraT],['L',extraL],['D',extraD],['S',extraS]]){cur=k;f(TOWN[k])}}   // 小物は、ほかの物を全部置いたあとで

/* 灯り：LEDの粒が並んで見える板。1回でまとめて描く */
let lensM,lensDirty=true,sigT=-1;
function makeLights(tx){const g=new T.PlaneGeometry(2,2),n=heads.length,R=new Float32Array(n*4),K=new Float32Array(n);heads.forEach((h,i)=>{h.i=i;if(h.ic){const[x,y,w,q]=h.ic==='d'?[PF.dg[0],PF.dg[1],16,32]:PF[h.ic];R.set([x/PFT,1-(y+q)/PFH,w/PFT,q/PFH],i*4)}K[i]=!h.ic?0:h.n.town==='L'?1:h.ic==='d'?3:2});
  g.setAttribute('aR',new T.InstancedBufferAttribute(R,4));g.setAttribute('aK',new T.InstancedBufferAttribute(K,1));
  const m=new T.ShaderMaterial({uniforms:{tA:{value:tx},uNight:U.uNight},vertexShader:'attribute vec4 aR;attribute float aK;varying vec2 q;varying vec4 r;varying vec3 c;varying float k;void main(){q=position.xy;r=aR;k=aK;c=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position.xy*(aK>2.5?vec2(.5,1.):vec2(1.)),0.,1.);}',
   fragmentShader:`uniform sampler2D tA;uniform float uNight;varying vec2 q;varying vec4 r;varying vec3 c;varying float k;void main(){vec2 u=q*.5+.5;float m=textureGrad(tA,r.xy+u*r.zw,dFdx(u)*r.zw,dFdy(u)*r.zw).r,d=dot(q,q),n=k<.5?13.:k>2.5?14.:20.;vec2 z=vec2(k>2.5?n*.5:n,n),e=fract(u*z)-.5;vec2 fu=fwidth(u)*z;float w=max(fu.x,fu.y);
if(k<1.5&&d>1.)discard;float o=1.-smoothstep(.20-w*.4,.42+w*.4,length(e));o=mix(o*2.1,1.,smoothstep(.30,.75,w));if(k<.5)m=1.;float on=step(.2,max(c.r,max(c.g,c.b)));
vec3 L=c*m*o*(k<.5?1.-.25*d:1.15);vec3 g=(vec3(.018,.020,.022)+c*(.45+.8*o)*m)*mix(1.,.16,uNight);g+=vec3(.05,.055,.06)*(1.-uNight)*pow(max(0.,1.-length(q-vec2(-.35,.5))*1.3),2.);gl_FragColor=vec4(mix(g,L+vec3(.012),on),1.);}`});
  lensM=new T.InstancedMesh(g,m,n);lensM.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);lensM.frustumCulled=false;lensM.layers.enable(1);const mt=new T.Matrix4();for(const h of heads){mt.makeRotationY(h.face).scale(V3(h.r,h.r,h.r)).setPosition(h.x,h.y,h.z);lensM.setMatrixAt(h.i,mt)}scene.add(lensM)}
const LC={r:[6,.16,.08],y:[7,3.2,.2],g:[.25,5.2,2.9],R:[6,.40,.16],W:[.35,4.6,2.7],h:[7,2.3,.15],w:[4.4,4.6,4.8]},LD={r:[.05,.008,.006],y:[.05,.03,.006],g:[.006,.04,.03],R:[.045,.012,.010],W:[.010,.035,.028],h:[.03,.018,.010],w:[.026,.028,.030]};
function drawSignals(){const t=floor(U.uTime.value*2.4);let d=lensDirty||t!==sigT,c=0,v=0;for(const n of nodes)if(n.dirty){d=true;n.dirty=false}if(!d)return;const A=lensM.instanceColor,R=lensM.geometry.attributes.aR;sigT=t;
  for(const h of heads){const n=h.n,g=n.ph===h.grp,go=!g&&n.st==='g';let on,L=h.L;
    if(h.ic==='d'){let s=n.tm,q='g';if(!g){s+=(n.st==='g'?Y_T+R_T:n.st==='y'?R_T:0)+((h.grp-n.ph+n.phases)%n.phases-1)*(G_T+Y_T+R_T);q='r'}else if(n.st==='y')q='y';else if(n.st==='x'){s+=(n.phases-1)*(G_T+Y_T+R_T);q='r'}s=clamp(Math.ceil(s),0,99);const w=L?floor(s/10):s%10;if(h.dg!==w){h.dg=w;R.setX(h.i,(PF.dg[0]+w*16)/PFT);v=1}on=L&&!w?0:q;if(h.on===on)continue;h.on=on;A.setXYZ(h.i,...(on?LC[on]:[.004,.004,.004]));c=1;continue}
    if(L==='R')on=!go;else if(L==='W')on=go&&(n.tm>2.6||t%2===0);else{const s=g?n.st:'r';on=(s==='x'?'r':s)===L}
    if(h.on===on&&!lensDirty)continue;h.on=on;if(n.town==='D')L=L==='R'?'h':L==='W'?'w':L;A.setXYZ(h.i,...(on?LC:LD)[L]);c=1}
  lensDirty=false;if(c)A.needsUpdate=true;if(v)R.needsUpdate=true}

/* ---- 街ごとの、こまごました物 ---- ほかの物とぶつからない所にだけ置く */
const clr=(x,z,r)=>{if(roadDist(x,z)<.2||onNew(x,z)||inPort(x,z))return false;for(const b of wNear(x,z))if(wBox({x,z},b,b.w,b.d,b.c,b.s,r))return false;return clearOf(x,z,r+.35)};
const put=(key,p,r,w,d=w)=>{if(p.bad||!clr(p.x,p.z,max(w,d)*.5+.12))return 0;prop(key,p.x,p.z,r);solid(p.x,p.z,w,d,r);return 1};
const face1=p=>atan2(p.nx,p.nz),back1=p=>atan2(-p.nx,-p.nz),inner=e=>[e.tr[0]+(e.cw[0]?7:4),e.len-e.tr[1]-(e.cw[1]?7:4)];
function extraT(t){for(const e of t.edges){const[a,b]=inner(e),h=hash2(e.id,3),k=h<.5?1:-1;if(b-a<12)continue;
    if(e.cls===2&&hash2(e.id,5)<.62)for(const u of[.22,.4,.66,.8])if(put('post',side(e,lerp(a,b,u),k,.62),back1(side(e,lerp(a,b,u),k,.62)),.47,.40))break;
    if(e.cls===3&&b-a>40)for(const u of[.3,.36,.6])if(put('busT',side(e,lerp(a,b,u),-1,.95),atan2(e.poly.at(lerp(a,b,u)).dx,e.poly.at(lerp(a,b,u)).dz),.42))break;
    if(e.cls===1)for(const end of[0,1]){const q=armOf(e,end);if(!q.minor||hash2(e.id,end+11)<.35)continue;const s=e.tr[end]+.9,p=side(e,end?e.len-s:s,end?1:-1,.28);put('mirror:'+(hash2(e.id,end+17)<.5?1:0),p,atan2(p.dx*(end?-1:1),p.dz*(end?-1:1)),.16)}}}
function extraL(t){for(const e of t.edges){if(e.ring)continue;const[a,b]=inner(e);if(b-a>16)for(const k of[1,-1])for(const u of hash2(e.id,k)<.5?[.3,.36]:[.7,.64])if(put('bin:L',side(e,lerp(a,b,u),k,.62),face1(side(e,lerp(a,b,u),k,.62)),.5))break;
    for(const end of[0,1]){const s=v=>end?e.len-v:v,q=armOf(e,end);if(q.minor&&e.len>30){const p=side(e,s(e.tr[end]+(e.cw[end]?5.6:2.6)),end?-1:1,.55);put('sgn:give:2.45:#3a4046',p,atan2(p.dx*(end?-1:1),p.dz*(end?-1:1)),.12)}
      if(e.cw[end]&&e.cls===3)for(const k of[1,-1])for(const v of[5.6,7.1,8.6]){const p=side(e,s(e.tr[end]+v),k,.42);put('bollard',p,0,.2)}}}}
function extraD(t){for(const e of t.edges){const[a,b]=inner(e);if(b-a<14)continue;for(const k of[1,-1]){let i=0;
      if(e.cls===2)for(let s=e.tr[0]+12.25;s<b;s+=10.5,i++){const p=side(e,s,k,.5);if(hash2(e.id*3+i,k)<.72)put('meter',p,back1(p),.18);else if(hash2(e.id+i,k*5)<.5)put('sgn:park:2.25',p,atan2(p.dx,p.dz),.1)}
      const c=hash2(e.id,k*7);for(let j=0;j<(c<.42?0:2+floor(c*2.9-.8));j++){const p=side(e,a+2.2+j*.58,k,.72);put('news:'+floor(hash2(e.id+j,k*9)*4),p,back1(p),.50,.42)}
      for(const u of[.5,.56,.44]){const p=side(e,lerp(a,b,u),k,.75);if(put('bin:D',p,0,.56))break}}
    for(const end of[0,1])if(e.cw[end]&&!armOf(e,end).n.sig){const s=e.tr[end]+6.2,p=side(e,end?e.len-s:s,end?1:-1,.7);put('sgn:pedD:2.35',p,atan2(p.dx*(end?-1:1),p.dz*(end?-1:1)),.12)}}}
function extraS(t){for(const e of t.edges){if(e.cls===1||e.r.rb||e.r.add)continue;const[a,b]=inner(e);if(b-a<18)continue;for(const k of[1,-1]){for(const u of hash2(e.id,k)<.5?[.34,.42,.5]:[.66,.58,.5]){const p=side(e,lerp(a,b,u),k,.72);if(put('bin:S',p,back1(p),1.2,.46))break}
      for(const end of[0,1])if(e.cw[end])for(const v of[-.3,4.9,6.1]){const p=side(e,end?e.len-e.tr[end]-v:e.tr[end]+v,k,.40);put('bollard',p,0,.2)}}}}

/* 電線：いつも画面で1点より細くならない帯にして、細い分だけうすくする（遠くの線がちらつかない） */
function wireMesh(W){const n=W.length/6,P=new Float32Array(n*12),O=new Float32Array(n*12),S=new Float32Array(n*4),I=new Uint32Array(n*6);
  for(let i=0;i<n;i++){const a=W.slice(i*6,i*6+3),b=W.slice(i*6+3,i*6+6);for(let j=0;j<4;j++){P.set(j<2?a:b,(i*4+j)*3);O.set(j<2?b:a,(i*4+j)*3);S[i*4+j]=j===0||j===3?1:-1}I.set([i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2],i*6)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('o',new T.BufferAttribute(O,3));g.setAttribute('s',new T.BufferAttribute(S,1));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();
  const m=new T.ShaderMaterial({uniforms:{r:{value:V2(1,1)},uFogC:U.uFogC,uFogD:U.uFogD,uSunC:U.uSunC},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'attribute vec3 o;attribute float s;uniform vec2 r;varying float e,a,w,d;void main(){vec4 A=viewMatrix*vec4(position,1.),B=viewMatrix*vec4(o,1.);if(A.z>-.2&&B.z<-.2)A=mix(B,A,(-.2-B.z)/(A.z-B.z));else if(B.z>-.2&&A.z<-.2)B=mix(A,B,(-.2-A.z)/(B.z-A.z));vec4 P=projectionMatrix*A,Q=projectionMatrix*B;vec2 v=(Q.xy/Q.w-P.xy/P.w)*r;v/=max(length(v),1e-6);d=-A.z;float px=.017*projectionMatrix[1][1]*r.y*.5/max(P.w,.05);w=max(px,1.25);a=pow(min(px/1.25,1.),.20);e=s*(w*.5+1.);P.xy+=vec2(-v.y,v.x)*e*2./r*P.w;gl_Position=P;}',
   fragmentShader:'uniform vec3 uFogC,uSunC;uniform float uFogD;varying float e,a,w,d;void main(){float k=clamp(w*.5+.5-abs(e),0.,1.)*a*(1.-smoothstep(600.,1200.,d));if(k<.01)discard;gl_FragColor=vec4(mix(vec3(.010)+uSunC*.0012,uFogC,1.-exp(-d*uFogD*.6)),k*.92);}'});
  const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.onBeforeRender=(R)=>{const t=R.getRenderTarget();t?m.uniforms.r.value.set(t.width,t.height):R.getDrawingBufferSize(m.uniforms.r.value)};return o}

/* ---- 表面の計算 ---- */
SURF.prop=SURF.prop.replace(/^float d2=[^;]+;/,m=>m+`vec3 pX9=dFdx(vP),pY9=dFdy(vP);float id=floor(vM+.5),sq=vU.x*5.+vU.y*4.35,sw=fwidth(sq);vec2 q1=id==13.?vec2(vU.x*6.5,vU.y*.40):vec2(vU.x*1.3+vP.x*.9+vP.z*.7,vP.y*.55),q2=id==13.?vec2(vU.x*21.,vU.y*1.05+.3):vP.xz*2.3+vP.y*vec2(1.7,1.1);float n2=texture2D(uNoise,q1).r,n3=texture2D(uNoise,q2).r;
if(id>9.5){float foot=1.-smoothstep(0.,.50,vP.y-.12);me=0.;ao=mix(.58,1.,smoothstep(.08,.55,vP.y));
if(id==10.){float r=smoothstep(.52,.80,n2);alb*=.78+.44*n3;alb=mix(alb,vec3(.42,.40,.36)*(.7+.5*n3),r*.40+foot*.35*n3);me=.55*(1.-.6*r);ro=.36+.26*n3+.12*r;}   // めっきの鉄
else if(id==11.){float r=smoothstep(.54,.82,n2)*.42+foot*.65*n3;alb*=.90+.20*d2;alb=mix(alb,vec3(.15,.135,.115),r*.55);ro=.27+.34*r+.10*n3;}   // つやのある塗り
else if(id==12.){float f=max(dot(Ng,V),0.);alb=vC*.70;ro=.22;em=vC*vE*uNight*5.*(.60+.40*f);}   // 灯りのガラス：昼は光らない
else if(id==13.){alb*=(.60+.66*n2)*(.80+.40*n3);alb=mix(alb,vec3(dot(alb,vec3(.42)))*vec3(1.06,1.,.92),.28);ro=.60+.22*n2;}   // 木
else if(id==14.){alb*=(.70+.42*n2)*(.84+.32*n3)*mix(.74,1.,smoothstep(.1,1.7,vP.y));ro=.90;spK=.6;}   // コンクリート
else if(id==15.){alb*=.92;me=.90;ro=.13+.16*n3;}   // ステンレス・鏡
else if(id==16.){alb*=.82+.34*n3;ro=.52;}   // ゴム・プラスチック
else if(id==17.){float s=smoothstep(.5-sw,.5+sw,abs(fract(sq)-.5)*2.);alb=mix(vec3(.016,.016,.018),vec3(.78,.47,.015),mix(s,.5,smoothstep(.5,1.2,sw)))*(.76+.36*n2);ro=.42;}   // 黄色と黒
else if(id==18.){gM=1.;gF=.05;gC=textureLod(uEnv,-V,1.2).rgb*.55*mix(1.,.30,smoothstep(-.02,.22,V.y))+vec3(.010)+vec3(1.,.90,.70)*uNight*.30*(.4+.6*smoothstep(.4,2.3,vP.y));alb=vec3(.02);ro=.08;}   // 電話ボックスのガラス：向こうがわが見える
else if(id==20.){alb=mix(vec3(.050,.036,.024),vec3(.150,.112,.076),n2)*(.55+.9*n3);alb=mix(alb,vec3(.060,.085,.022)*(.6+.8*n3),smoothstep(.55,.75,n2)*.6);ro=.95;ao=1.;spK=.4;}   // 木の根もとの土
else if(id==21.){vec2 q9=abs(vU);float r9=max(q9.x,q9.y),k9=r9/.058,w9=max(fwidth(k9),1e-3),t9=abs(fract(k9)-.5)*2.,g9=smoothstep(.42-w9,.42+w9,t9),b9=min(abs(q9.x-q9.y)*.7,min(q9.x,q9.y)),e9=max(fwidth(b9),1e-4);g9=mix(g9,.58,smoothstep(.5,1.4,w9));g9=max(g9,1.-smoothstep(.012,.012+e9*1.5,b9));g9=max(g9,smoothstep(.655-e9,.655+e9,r9));g9*=smoothstep(.20-e9,.20+e9,length(vU));alb=mix(vec3(.012,.010,.008),vec3(.085,.078,.070)*(.7+.5*n2)+vec3(.05,.022,.008)*n3,g9);me=.35*g9;ro=mix(.95,.48,g9);ao=1.;}   // 鉄の格子
else if(id==22.){alb*=(.92+.12*n3)*(.86+.24*n2)*mix(.76,1.,smoothstep(.1,1.3,vP.y));ao=mix(.7,1.,smoothstep(.08,.5,vP.y));mtW(14.,vP,Ng,pX9,pY9,.20,alb,N,ao);ro=.84;spK=.7;}   // 石（段・わく・台座）
else if(id==23.){alb*=.72+.56*n3;alb=mix(alb,vec3(.10,.17,.13)*(.6+.8*n3),smoothstep(.56,.80,n2)*.45);me=.75;ro=.36+.22*n3;}   // 青銅
else{float b=smoothstep(.40,.5,abs(fract(uTime*.72)-.5)*2.);alb=vC*.55;ro=.16;em=vC*vE*mix(.55,4.2,uNight)*b;}   // 点めつする黄色い玉
}else{`)+'}';
Object.assign(SURF,{
pf:`vec4 A=texture2D(tA,vU);alb=g2l(A.rgb)*vC;ro=.32;ao=mix(.66,1.,smoothstep(.10,.60,vP.y));em=alb*vE*mix(.0,2.6,smoothstep(.15,1.,uNight));`,
/* 棒の並ぶ柵： vU=(横, 高さ)m vM=柵の高さ vE=0 先のとがった鉄柵、1 橋の手すりの棒、2 金あみ、3 針金のかご */
rail:`float px=max(fwidth(vU.x),1e-4),py=max(fwidth(vU.y),1e-4),br=step(.5,vE),h=floor(vM*100.+.5)*.01,Q=mix(.115,.125,br),u=(abs(fract(vU.x/Q)-.5))*Q,y=vU.y,t=(y-h+.14)/.14;
float hw=mix((.0085+.0110*sin(clamp(t*1.25,0.,1.)*3.1416))*(1.-smoothstep(.50,1.,t)),.0095,br),b=clamp((hw-u)/px+.5,0.,1.)-clamp((-hw-u)/px+.5,0.,1.);b=mix(b,min(1.,2.*hw/Q),smoothstep(Q*.35,Q*.9,px));
vec2 hy=abs(vec2(y-h+.16,y-.13));vec2 r=clamp((.017-hy)/py+.5,0.,1.)-clamp((-.017-hy)/py+.5,0.,1.);oA=max(b,(1.-br)*max(r.x,r.y));
if(vE>1.5){float fi=step(2.5,vE),s9=mix(.056,.040,fi),r9=mix(.0021,.0019,fi);vec2 p9=mix(vec2(vU.x+vU.y,vU.x-vU.y)*.7071,vU,fi),w9=mix(vec2((px+py)*.7071),vec2(px,py),fi),q9=(.5-abs(fract(p9/s9)-.5))*s9,k9=clamp((r9-q9)/w9+.5,0.,1.)*min(vec2(1.),2.*r9/w9+.25);k9=mix(k9,vec2(2.6*r9/s9),smoothstep(s9*.35,s9*.9,w9));oA=1.-(1.-k9.x)*(1.-k9.y);}
oA*=1.-smoothstep(85.,112.,D);if(oA<.02)discard;
vec3 Tn=normalize(cross(vec3(0.,1.,0.),Ng));N=normalize(Ng+Tn*clamp((fract(vU.x/Q)-.5)*Q/hw,-1.,1.)*.8*b);ro=.34;ao=mix(.6,1.,smoothstep(0.,.5,y));`});
SNF.rail='k=0.;';
