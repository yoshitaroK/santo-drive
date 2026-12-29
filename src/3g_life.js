/* ---------- 暮らしの小物：駐車場・公園・店先・家の前（版 5.1） ----------
   形の決まりは 3e_props.js と同じ： 足もとのまん中が原点、+z が道のほう（正面）、+x が道から見て右。置くのは prop('名前:選ぶ値…', x, z, 向き)
   街づくりの乱数 rnd() は使わない（街の並びが変わるため）。ばらつきは hash2()
   絵は assets/props.webp（作るのは dev/make-assets/props.py） */
const BLD=[];    // 建てた建物の表 { t:街, o:建物の数字, P:場所の計算 }（4_town.js の bld が足す）
const LOTS=[];   // 歩道と同じ高さにした空き地 [x0,z0,x1,z1]。歩く・走る高さと、物を置く高さに使う
const LOTY=.16,lotAt=(x,z)=>{for(const p of LOTS)if(x>p[0]&&x<p[2]&&z>p[1]&&z<p[3])return true;return false};

/* 絵の四角。a左下 b右下 c右上 d左上（外から見て） e=夜の明るさ */
const cardQ=(G,id,a,b,c,d,e=0,k=[1,1,1])=>G('pf').quad(a,b,c,d,k,pfuv(id),e);
/* うすい板。a,b,c,d は表の面。t=厚み（裏へ） */
function pane3(g,a,b,c,d,t,k,m,kb=k){const n=nr3(cr3(sb3(b,a),sb3(d,a))).map(v=>v*t),[A,B,C,D]=[a,b,c,d].map(p=>sb3(p,n));g.quad(a,b,c,d,k,0,0,m);g.quad(B,A,D,C,kb,0,0,m);for(const[p,q,P,Q]of[[a,b,A,B],[b,c,B,C],[c,d,C,D],[d,a,D,A]])g.quad(P,Q,q,p,k,0,0,m)}
/* 車輪などの輪（横向きの軸のまわり） */
function hoop(g,y,z,R,r,k,m,s=12,n=3,x=0,a0=0,a1=TAU){const P=[];for(let i=0;i<=s;i++){const a=lerp(a0,a1,i/s);P.push([x,y+sin(a)*R,z+cos(a)*R])}tube(g,P,r,k,m,n)}

Object.assign(SHAPE,{
/* 買い物用の自転車。前が +z。c=色。色のある骨組みはいつも、車輪やかごは近くだけ描く（色がちがっても同じ形なので、1回でまとめて描ける） */
bikeJ(g,f,G,c){const k=lin(['#8f1f24','#23447a','#d9dad6','#2f5a45','#26292c','#b9a27a','#7a8f9c','#e0a81a','#2a78b8'][c]),b=lin('#17191b'),s=lin('#b4b9bb'),m=Mt.paint,ch=Mt.chrome,ru=Mt.rub,q=G('mid');
  for(const z of[-.53,.53]){hoop(q,.33,z,.315,.020,b,ru,16);hoop(f,.33,z,.290,.009,s,ch,16);lathe(f,[[.02,0],[.02,.01]],s,ch,6,{x:0,y:.325,z});for(let j=0;j<9;j++){const a=(j+.3)/9*TAU;tube(f,[[j%2?.022:-.022,.33,z],[0,.33+sin(a)*.288,z+cos(a)*.288]],.0022,s,ch,3)}
    hoop(g,.33,z,.352,.017,k,m,5,3,0,z<0?.1:.30,z<0?2.9:2.7)}
  tube(g,[[0,.80,.41],[0,.62,.33],[0,.42,.20],[0,.29,-.07]],.018,k,m,3);tube(f,[[0,.86,.40],[0,.70,.31],[0,.52,.14],[0,.50,-.13]],.011,k,m,4);
  tube(g,[[0,.29,-.07],[0,.76,-.205]],.017,k,m,3);tube(q,[[0,.76,-.205],[0,.89,-.24]],.013,s,ch,3);sbox(q,0,.88,-.265,.15,.055,.25,b,ru);
  tube(g,[[0,1.0,.355],[0,.66,.445]],.017,k,m,3);for(const x of[-.05,.05]){tube(g,[[x,.62,.46],[x,.33,.53]],.010,k,m,3);tube(g,[[x,.30,-.08],[x,.33,-.53]],.010,k,m,3);tube(f,[[x*.6,.70,-.19],[x,.33,-.53]],.009,k,m,3)}
  tube(q,[[-.27,1.0,.12],[-.25,1.03,.20],[-.11,1.02,.355],[.11,1.02,.355],[.25,1.03,.20],[.27,1.0,.12]],.011,s,ch,3);for(const x of[-1,1]){tube(f,[[x*.272,.998,.105],[x*.252,1.028,.195]],.017,b,ru,5,{cap:3});tube(f,[[x*.24,1.015,.21],[x*.255,.985,.12]],.005,s,ch,3)}
  // かご（針金の網）
  const w0=.13,w1=.185,z0=.49,z1=.70,z2=.455,z3=.79,y0=.745,y1=1.0,K=lin('#8f9698'),Q=[[[w0,y0,z1],[-w0,y0,z1],[-w1,y1,z3],[w1,y1,z3]],[[-w0,y0,z0],[w0,y0,z0],[w1,y1,z2],[-w1,y1,z2]],[[w0,y0,z0],[w0,y0,z1],[w1,y1,z3],[w1,y1,z2]],[[-w0,y0,z1],[-w0,y0,z0],[-w1,y1,z2],[-w1,y1,z3]],[[-w0,y0,z0],[-w0,y0,z1],[w0,y0,z1],[w0,y0,z0]]];
  for(const q of Q){const l=hypot(...sb3(q[1],q[0])),h=hypot(...sb3(q[3],q[0]));G('rail').quad(...q,K,[0,0,l,h],3,h)}tube(q,[[w1,y1,z3],[-w1,y1,z3],[-w1,y1,z2],[w1,y1,z2],[w1,y1,z3]],.007,K,ch,3);
  // 荷台・スタンド・チェーンのおおい・ペダル・灯り
  tube(q,[[-.06,.71,-.22],[-.06,.71,-.76],[.06,.71,-.76],[.06,.71,-.22]],.007,s,ch,3);for(let i=0;i<4;i++)tube(f,[[-.06,.71,-.34-i*.11],[.06,.71,-.34-i*.11]],.005,s,ch,3);for(const x of[-.07,.07]){tube(f,[[x*.86,.71,-.66],[x,.34,-.53]],.006,s,ch,3);tube(q,[[x,.33,-.53],[x*2.1,.012,-.62]],.009,s,ch,3)}tube(f,[[-.147,.012,-.62],[.147,.012,-.62]],.009,s,ch,3);
  sbox(q,.052,.245,-.30,.022,.10,.54,b,ru);tube(f,[[.06,.29,-.07],[.075,.20,.06],[.075,.20,.06],[.15,.20,.06]],.009,s,ch,4);tube(f,[[-.05,.29,-.07],[-.065,.38,-.20],[-.065,.38,-.20],[-.14,.38,-.20]],.009,s,ch,4);sbox(f,.115,.185,.06,.075,.03,.075,b,ru);sbox(f,-.105,.365,-.20,.075,.03,.075,b,ru);
  sbox(f,0,.60,-.885,.05,.05,.02,lin('#b01810'),Mt.rub);lathe(f,[[.012,.69],[.030,.70],[.030,.75],[.012,.76]],s,ch,7,{x:-.055,z:.52})},
/* 店の前の立て看板。id=絵 k=わくの色 */
aboard(g,f,G,id,c){const k=lin(c||'#6a4326'),m=Mt.paint;for(const s of[1,-1]){const q=(x,y,o=0)=>[x*s,y,s*(.235-(y-.03)*.245+o)],y0=.10,y1=.84;pane3(g,q(-.255,y0),q(.255,y0),q(.255,y1),q(-.255,y1),.022,k,m,lin('#3a3d3f'));cardQ(G,id,q(-.225,y0+.035,.004),q(.225,y0+.035,.004),q(.225,y1-.03,.004),q(-.225,y1-.03,.004),.10);for(const x of[-.22,.22])tube(f,[q(x,.0),q(x,y0+.02)],.012,k,m,3)}
  tube(f,[[-.258,.42,.13],[-.258,.38,0],[-.258,.42,-.13]],.004,lin('#9aa0a2'),Mt.chrome,3)},
/* のぼり旗。id=絵 */
nobori(g,f,G,id){const w=lin('#e9ebea'),m=Mt.paint;sbox(g,0,0,0,.36,.13,.36,lin('#1d2022'),Mt.rub,1);tube(g,[[0,.10,0],[0,2.62,0]],.012,w,m,3);tube(g,[[-.02,2.52,0],[.60,2.52,0]],.007,w,m,3);
  const K=pfuv(id),q=G('pf'),n=5;for(const b of[0,1]){let p=-1;for(let i=0;i<=n;i++){const t=i/n,y=2.50-1.86*t,i0=q.n;for(const u of[0,1]){const x=.02+.57*u,z=.060*sin(t*4.6+u*1.3)*(.25+.75*u)*(.3+.7*t)+(b?-.002:.002);q.v(x,y,z,-.12*cos(t*4.6),.0,b?-1:1,lerp(K[0],K[2],b?1-u:u),lerp(K[3],K[1],t),[1,1,1],0,0)}if(i)b?qn(q,p+1,p,i0,i0+1):qn(q,p,p+1,i0+1,i0);p=i0}}},
/* 室外機。w=1 なら壁の金具に乗っている（高さは呼ぶ側が決める） */
acU(g,f,G,w){const k=lin('#d9dad2'),q=G('mid');sbox(g,0,.05,.03,.80,.56,.27,k,Mt.paint,0);cardQ(G,'acu',[-.385,.075,.168],[.385,.075,.168],[.385,.590,.168],[-.385,.590,.168]);
  for(const x of[-.28,.28])w?(sbox(q,x,.0,-.02,.05,.05,.42,lin('#a9aeb0'),Mt.galv),tube(f,[[x,.02,.16],[x,-.24,-.20]],.013,lin('#a9aeb0'),Mt.galv,4)):sbox(q,x,0,.03,.10,.05,.34,lin('#a7a49b'),Mt.conc,1);
  tube(q,w?[[.44,.36,.02],[.47,.36,-.10],[.47,.80,-.16],[.47,1.15,-.17]]:[[.44,.36,.02],[.48,.36,-.08],[.48,1.0,-.12],[.48,2.2,-.12]],.030,lin('#cfcabb'),Mt.rub,4);for(let i=0;i<7;i++)sbox(f,.402,.16+i*.055,.03,.006,.02,.20,lin('#8f918a'),Mt.rub)},
/* ビールの箱を n 段つんだもの */
crate(g,f,G,n,c){const T=[[1,1,1],[1,.42,.30],[.55,.75,1]][c||0];for(let i=0;i<n;i++){const y=i*.315,j=.02*(i%2?1:-1),x0=-.225+j,x1=.225+j,D=.17,h=.305;for(const[a,b]of[[[x0,D],[x1,D]],[[x1,D],[x1,-D]],[[x1,-D],[x0,-D]],[[x0,-D],[x0,D]]])cardQ(G,'crB',[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],0,T)}
  g.quad([-.22,n*.315-.05,.165],[.22,n*.315-.05,.165],[.22,n*.315-.05,-.165],[-.22,n*.315-.05,-.165],lin('#1c1a16'),0,0,Mt.rub);for(let i=0;i<3;i++)for(let j=0;j<4;j++)if((i*5+j*3)%4)lathe(f,[[.030,0],[.030,.03],[.013,.07],[.014,.10],[0,.10]],lin((i+j)%3?'#3b2412':'#20452c'),Mt.chrome,6,{x:-.165+j*.11,y:n*.315-.09,z:-.11+i*.11})},
/* 工事などの三角の赤い筒 */
cone(_,f,G){const g=G('mid'),k=lin('#e2431a'),m=Mt.rub;rbox(g,0,0,0,.37,.035,.37,.01,k,m,{nb:1});lathe(g,[[.135,.03],[.082,.36]],k,m,9);lathe(g,[[.083,.36],[.058,.52]],lin('#eeeeea'),m,9);lathe(g,[[.057,.52],[.030,.68],[.030,.68],[0,.685]],k,m,9)},
/* ---- 駐車場 ---- */
pkS(g,f,G){const k=lin('#d9a90c'),m=Mt.paint;lathe(g,[[.085,0],[.085,2.3]],lin('#8f969a'),Mt.galv,8);lathe(f,[[.17,0],[.17,.03],[.17,.03],[.10,.05]],lin('#8f969a'),Mt.galv,10);rbox(g,0,2.62,0,1.02,1.72,.24,.03,k,m,{nc:1});rbox(g,0,2.16,0,.78,.42,.20,.02,lin('#1a1c1d'),m,{nc:1});
  for(const s of[1,-1]){cardQ(G,'pkP',[-.47*s,2.67,.122*s],[.47*s,2.67,.122*s],[.47*s,4.29,.122*s],[-.47*s,4.29,.122*s],.55);cardQ(G,'pkE',[-.32*s,2.19,.102*s],[.32*s,2.19,.102*s],[.32*s,2.55,.102*s],[-.32*s,2.55,.102*s],1.6)}},
pkR(g,f,G){const m=Mt.galv,k=lin('#a9afb2');for(const x of[-.36,.36])lathe(g,[[.026,0],[.026,2.14],[.026,2.14],[0,2.15]],k,m,6,{x,z:-.03});pane3(g,[-.42,1.0,.012],[.42,1.0,.012],[.42,2.12,.012],[-.42,2.12,.012],.03,lin('#dfe1df'),Mt.paint,lin('#8d9396'));cardQ(G,'pkR',[-.405,1.015,.016],[.405,1.015,.016],[.405,2.105,.016],[-.405,2.105,.016],.22)},
payM(g,f,G){const m=Mt.paint,w=lin('#e4e6e5'),b=lin('#1d5fae');rbox(g,0,0,0,.72,.12,.62,.02,lin('#a9a69e'),Mt.conc,{nb:1});rbox(g,0,.12,0,.50,1.42,.36,.025,w,m,{nc:1});cardQ(G,'pay',[-.215,.72,.184],[.215,.72,.184],[.215,1.497,.184],[-.215,1.497,.184],.35);
  for(const x of[-.33,.33])tube(g,[[x,.12,-.16],[x,2.06,-.16],[x,2.16,-.06],[x,2.18,.40]],.020,b,m,5);pane3(g,[-.42,2.17,.48],[.42,2.17,.48],[.42,2.25,-.30],[-.42,2.25,-.30],.035,b,m)},
/* 車をとめる場所の、車止めの石2つ */
stopW(g,f){for(const x of[-.48,.48]){g.mt=Mt.conc;const y=.115,c=lin('#b3b0a7');g.box(x,0,0,.60,y,.13,0,c);g.mt=0;sbox(f,x,.035,.067,.10,.045,.006,lin('#e8a51a'),Mt.paint)}},
flapL(g,f){rbox(g,0,0,0,.62,.055,.72,.015,lin('#6f7679'),Mt.galv,{nb:1});pane3(g,[-.22,.055,.26],[.22,.055,.26],[.22,.115,-.12],[-.22,.115,-.12],.02,lin('#e0a413'),Mt.paint);sbox(f,.25,.055,-.05,.06,.05,.42,lin('#2a2d2f'),Mt.rub,1)},
/* ---- 公園 ---- */
swing(g,f){const b=lin('#2a5fa8'),y=lin('#e3b21c'),m=Mt.paint,L=1.75,H=2.28;for(const x of[-L,L]){tube(g,[[x,0,.85],[x*.985,H,0]],.034,b,m,6);tube(g,[[x,0,-.85],[x*.985,H,0]],.034,b,m,6);tube(g,[[x*.995,.62,.62],[x*.995,.62,-.62]],.022,b,m,5)}tube(g,[[-L-.08,H,0],[L+.08,H,0]],.038,b,m,6,{cap:3});
  for(const[c,t]of[[-.82,.10],[.82,-.04]]){const zs=sin(t)*1.75,ys=H-cos(t)*1.78;for(const x of[-.22,.22]){tube(g,[[c+x,H-.03,0],[c+x,ys,zs]],.007,lin('#9aa0a2'),Mt.chrome,3);tube(f,[[c+x,H-.02,0],[c+x,H-.14,0]],.016,b,m,5)}sbox(g,c,ys-.03,zs,.50,.035,.19,lin('#1c1e20'),Mt.rub)}
  for(const z of[1.75,-1.75])tube(g,[[-1.5,0,z],[-1.5,.50,z],[-1.42,.58,z],[1.42,.58,z],[1.5,.50,z],[1.5,0,z]],.025,y,m,5)},
slide(g,f){const r=lin('#c8402a'),b=lin('#2f6db0'),s=lin('#b9bfc2'),m=Mt.paint,H=1.55;  // はしごは −z、すべる方が +z
  for(const x of[-.30,.30]){tube(g,[[x,0,-1.62],[x,H,-.98],[x,H+.62,-.92],[x,H+.72,-.72],[x,H+.72,-.36],[x,H+.30,-.10]],.022,b,m,5);tube(g,[[x,0,-.25],[x,H,-.25]],.026,b,m,5);tube(f,[[x,H+.36,-.95],[x,H+.36,-.20]],.014,b,m,4)}
  for(let i=1;i<6;i++){const t=i/6;sbox(g,0,H*t-.015,-1.62+.64*t,.58,.03,.10,s,Mt.galv)}sbox(g,0,H-.03,-.60,.62,.04,.78,r,m);
  const P=[[H,-.22],[H-.10,.02],[.95,.95],[.42,1.86],[.22,2.30],[.20,2.62]];let A=null;for(const[y,z]of P){const q=[[-.27,y+.17,z],[-.24,y,z],[.24,y,z],[.27,y+.17,z]];if(A){g.quad(q[1],q[2],A[2],A[1],s,0,0,Mt.chrome);g.quad(q[2],q[3],A[3],A[2],r,0,0,m);g.quad(q[0],q[1],A[1],A[0],r,0,0,m);g.quad(A[1],A[2],q[2],q[1],lin('#7d8386'),0,0,m);g.quad(A[2],A[3],q[3],q[2],r,0,0,m);g.quad(A[0],A[1],q[1],q[0],r,0,0,m)}A=q}
  for(const x of[-.27,.27])tube(g,P.map(([y,z])=>[x,y+.18,z]),.018,r,m,4);for(const x of[-.2,.2])tube(g,[[x,0,2.2],[x,.24,2.26]],.02,b,m,4)},
/* ばねの遊具。c=色 */
spring(g,f,G,c){const k=lin(['#e6e3da','#d9642a','#3f8f5a'][c]),d=lin(['#1d1f21','#7a2a12','#1d4a2c'][c]),m=Mt.paint;const P=[];for(let i=0;i<=26;i++){const a=i/26*TAU*4;P.push([cos(a)*.085,.02+i/26*.36,sin(a)*.085])}tube(g,P,.013,lin('#d8a51a'),m,3);
  g.ball(0,.62,-.02,.26,k,0,.72,1,m);g.ball(0,.82,.27,.165,k,0,.95,1,m);for(const s of[-1,1]){g.ball(s*.115,.95,.25,.055,d,0,1,0,m);g.ball(s*.055,.85,.412,.024,d,0,1,0,m);tube(g,[[s*.10,.86,.20],[s*.30,.88,.22]],.016,lin('#d8a51a'),m,4,{cap:2});tube(g,[[s*.10,.40,.02],[s*.28,.36,.05]],.016,lin('#d8a51a'),m,4,{cap:2})}sbox(g,0,.79,-.16,.24,.05,.26,d,m)},
/* 鉄棒（高さのちがう2つ） */
barH(g,f){const k=lin('#3a78b8'),s=lin('#a9afb2');for(const[x,h]of[[-1.7,1.35],[0,1.35],[1.7,1.05]])lathe(g,[[.038,0],[.038,h+.05],[.038,h+.05],[0,h+.07]],k,Mt.paint,7,{x});tube(g,[[-1.7,1.32,0],[0,1.32,0]],.016,s,Mt.chrome,5);tube(g,[[0,1.02,0],[1.7,1.02,0]],.016,s,Mt.chrome,5)},
/* 水飲み場 */
drinkF(g,f){const c=lin('#bdb8ac');rbox(g,0,0,0,.44,.80,.34,.02,c,Mt.stone,{nb:1});rbox(g,0,0,.42,.62,.07,.52,.015,c,Mt.stone,{nb:1});lathe(g,[[.145,.80],[.165,.83],[.165,.83],[.125,.81],[0,.80]],lin('#aeb4b6'),Mt.chrome,10);tube(f,[[0,.80,-.09],[0,.90,-.09],[0,.93,-.06]],.012,lin('#c9ced0'),Mt.chrome,5);tube(f,[[0,.52,.17],[0,.52,.25],[0,.47,.26]],.013,lin('#c9ced0'),Mt.chrome,5);sbox(f,0,.55,.215,.09,.018,.018,lin('#c9ced0'),Mt.chrome)},
/* 公園の入口の、自転車どめの柵 */
gateU(g,f){const k=lin('#d9b11e');tube(g,[[-.40,0,0],[-.40,.70,0],[-.33,.80,0],[.33,.80,0],[.40,.70,0],[.40,0,0]],.032,k,Mt.paint,6);tube(g,[[-.40,.40,0],[.40,.40,0]],.024,k,Mt.paint,5)},
/* 公園の名前の石 */
kpN(g,f,G){rbox(g,0,0,0,1.50,.20,.40,.03,lin('#a9a497'),Mt.stone,{nb:1});rbox(g,0,.18,0,1.30,.56,.20,.05,lin('#b8b2a4'),Mt.stone,{nc:1});cardQ(G,'kpN',[-.56,.27,.104],[.56,.27,.104],[.56,.645,.104],[-.56,.645,.104])},
/* 立て札。id=絵 w,h=大きさ y=下の高さ */
bill(g,f,G,id,w,h,y,c){const k=lin(c||'#6c5a44'),m=c?Mt.paint:Mt.wood;for(const x of w>1?[-w/2+.06,w/2-.06]:[-w/2+.05,w/2-.05])sbox(g,x,0,-.025,.055,y+h+.03,.045,k,m,1);pane3(g,[-w/2,y,.012],[w/2,y,.012],[w/2,y+h,.012],[-w/2,y+h,.012],.025,k,m);cardQ(G,id,[-w/2+.025,y+.025,.016],[w/2-.025,y+.025,.016],[w/2-.025,y+h-.025,.016],[-w/2+.025,y+h-.025,.016],.06)},
/* 掲示板（小さな屋根つき） */
kei(g,f,G){const k=lin('#7e858a'),m=Mt.galv;for(const x of[-.98,.98])lathe(g,[[.035,0],[.035,2.02]],k,m,6,{x});rbox(g,0,.82,0,1.90,1.18,.09,.015,k,m,{nc:1});cardQ(G,'kei',[-.90,.86,.047],[.90,.86,.047],[.90,1.96,.047],[-.90,1.96,.047],.15);pane3(g,[-1.08,2.04,.30],[1.08,2.04,.30],[1.08,2.12,-.14],[-1.08,2.12,-.14],.03,k,m)},
/* 時計の柱 */
clkP(g,f,G){const k=lin('#4b5a55'),m=Mt.paint;lathe(g,[[.13,0],[.10,.14],[.055,.30],[.045,3.1]],k,m,8);lathe(g,[[.05,3.10],[.09,3.13],[.02,3.18]],k,m,8);for(const s of[1,-1]){const P=ngon(20,.33,0,0,3.48),q=G('pf'),K=pfuv('clk');plate(q,P,s>0?.085:-.085,[1,1,1],0,.5,K,s>0?0:2)}rim(g,ngon(20,.36,0,0,3.48),-.09,.09,k,m);for(const s of[1,-1])plate(g,ngon(20,.36,0,0,3.48),s*.080,k,m,0,0,s>0?0:1)},
/* ---- 家の前・屋上 ---- */
/* 植木鉢 s=大きさ c=色 */
potP(g,f,G,s,c){const k=lin(['#9a5230','#5d6a74','#cfc8b8','#2f4a5c','#6f4a34'][c]);lathe(g,[[.115*s,0],[.180*s,.33*s],[.180*s,.33*s],[.150*s,.28*s]],k,Mt.rub,7);lathe(f,[[.166*s,.262*s],[.190*s,.268*s],[.190*s,.335*s],[.155*s,.335*s]],k,Mt.rub,9)},
/* 細長い植えこみの箱 w=長さ c=色 */
planter(g,f,G,w,c){const k=lin(['#8f8b81','#5a4030','#3b4044'][c||0]),m=[Mt.conc,Mt.wood,Mt.paint][c||0],h=.46,d=.52,t=.05;for(const z of[-1,1])sbox(g,0,0,z*(d/2-t/2),w,h,t,k,m,1);for(const x of[-1,1])sbox(g,x*(w/2-t/2),0,0,t,h,d-t*2,k,m,1);g.quad([-w/2+t,h-.07,d/2-t],[w/2-t,h-.07,d/2-t],[w/2-t,h-.07,-d/2+t],[-w/2+t,h-.07,-d/2+t],[1,1,1],0,0,Mt.soil)},
/* 電気のメーターと、壁の管 */
emt(g,f,G){cardQ(G,'emt',[-.10,1.45,.075],[.10,1.45,.075],[.10,1.74,.075],[-.10,1.74,.075]);rbox(g,0,1.44,.035,.21,.31,.075,.012,lin('#bfc3bf'),Mt.paint,{nc:1});tube(g,[[0,1.74,.03],[0,3.1,.03]],.016,lin('#cfcabb'),Mt.rub,4);rbox(g,.34,.42,.09,.26,.32,.16,.012,lin('#c9c8bd'),Mt.paint,{nc:1});tube(g,[[.28,.42,.07],[.28,.05,.07]],.014,lin('#a9a89d'),Mt.galv,4);tube(g,[[.40,.42,.07],[.40,.05,.07]],.014,lin('#a9a89d'),Mt.galv,4)},
/* ふた付きのごみ箱（ロンドン風）。c=色 */
binU(g,f,G,c){const k=lin(['#1c1f21','#1f4a2e','#23406a'][c]),m=Mt.rub,q=(w,d,y)=>[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d]],A=q(.20,.23,.08),B=q(.26,.31,.94);for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(A[i],A[j],B[j],B[i],k,0,0,m)}rbox(g,0,.93,.01,.57,.075,.68,.03,k,m,{nc:1});for(const x of[-.22,.22]){hoop(g,.095,-.25,.065,.028,lin('#101112'),m,7,3,x)}tube(f,[[-.20,.98,-.36],[.20,.98,-.36]],.016,k,m,5);sbox(f,0,.62,.292,.16,.16,.012,lin('#d8d8d0'),Mt.paint)},
/* 不動産の立て看板（ロンドン風の前庭） */
tolet(g,f,G,i){sbox(g,0,0,0,.07,2.55,.07,lin('#d9d5c8'),Mt.wood,1);for(const s of[1,-1])cardQ(G,'tl'+i,[s>0?.04:.62,1.70,.022*s],[s>0?.62:.04,1.70,.022*s],[s>0?.62:.04,2.46,.022*s],[s>0?.04:.62,2.46,.022*s]);sbox(g,.33,1.69,0,.60,.78,.040,lin('#e6e3da'),Mt.paint)},
/* 壁の青い丸い札 */
plaq(g,f,G){const P=ngon(22,.25,0,0,0);plate(G('pf'),P,.034,[1,1,1],0,0,pfuv('plq'));rim(g,P,0,.034,lin('#dfe6ee'),Mt.paint)},
/* 街灯の旗（DC風）。灯りの柱の横に付ける */
bnD(g,f,G,i){const k=lin('#22322c'),m=Mt.paint;for(const y of[2.02,3.58])tube(g,[[.05,y,0],[.76,y,0]],.014,k,m,4,{cap:2});const K=pfuv('bnD'+i),q=G('pf'),n=4;for(const b of[0,1]){let p=-1;for(let j=0;j<=n;j++){const t=j/n,y=3.57-1.54*t,i0=q.n;for(const u of[0,1])q.v(.09+.64*u,y,.03*sin(t*5+u)*u+(b?-.002:.002),0,0,b?-1:1,lerp(K[0],K[2],b?1-u:u),lerp(K[3],K[1],t),[1,1,1],0,0);if(j)b?qn(q,p+1,p,i0,i0+1):qn(q,p,p+1,i0+1,i0);p=i0}}},
/* 敷物を干した木のわく（バルカ） */
rugs(g,f,G,i){const k=lin('#7a5a38'),m=Mt.wood;for(const x of[-1.55,1.55]){tube(g,[[x,0,.42],[x,1.92,0]],.035,k,m,5);tube(g,[[x,0,-.42],[x,1.92,0]],.035,k,m,5)}tube(g,[[-1.75,1.93,0],[1.75,1.93,0]],.038,k,m,6,{cap:3});for(let j=0;j<3;j++){const x=-1.02+j*1.02,id='rug'+((i+j)%3),w=.45;for(const s of[1,-1]){const q=(a,y)=>[x+a*s,y,s*(.045+(1.96-y)*.03)];cardQ(G,id,q(-w,1.98-1.36+(j%2)*.1),q(w,1.98-1.36+(j%2)*.1),q(w,1.98),q(-w,1.98))}g.quad([x-w,1.98,.045],[x+w,1.98,.045],[x+w,1.98,-.045],[x-w,1.98,-.045],lin('#8a3a2a'),0,0,Mt.wood)}}
});

/* 金あみの柵。k=色 h=高さ。網は絵ではなく、gfx_new の rail がその場で計算して描く */
function meshF(x0,z0,x1,z1,h=1.2,y=0,k=lin('#4e6a58'),wall=1){const l=hypot(x1-x0,z1-z0),X=(x0+x1)/2,Z=(z0+z1)/2,r=atan2(-(z1-z0),x1-x0),n=max(1,round(l/2)),p=B('prop',X,Z);B('rail',X,Z).quad([x0,y+.04,z0],[x1,y+.04,z1],[x1,y+h,z1],[x0,y+h,z0],k,[0,0,l,h-.04],2,h-.04);
  for(let i=0;i<=n;i++){const t=i/n;p.box(lerp(x0,x1,t),y,lerp(z0,z1,t),.05,h+.03,.05,r,k,{m:Mt.paint})}p.box(X,y+h-.02,Z,l,.035,.035,r,k,{m:Mt.paint});if(wall)solid(X,Z,l,.3,r)}
/* コンクリートのブロックの塀 */
function blockW(x0,z0,x1,z1,h=1.2,y=0,k='#b9b6ae'){const l=hypot(x1-x0,z1-z0),X=(x0+x1)/2,Z=(z0+z1)/2,r=atan2(-(z1-z0),x1-x0),g=MTG(B('solid',X,Z),'conc');g.box(X,y,Z,l,h,.12,r,lin(k),{ao:.72});g.box(X,y+h,Z,l+.04,.05,.18,r,lin('#c6c3ba'),{b:1});MTG(g);solid(X,Z,l,.3,r)}
/* 歩道と同じ高さの地面をしく。m=材料（road・soilY・paveT・soilL など） */
function lotG(m,x0,z0,x1,z1,k=[1,1,1],y=LOTY){const g=B(m,(x0+x1)/2,(z0+z1)/2);g.flat(rect(x0,z0,x1,z1),y,k);if(!LOTS.some(p=>p[0]<=x0&&p[1]<=z0&&p[2]>=x1&&p[3]>=z1))LOTS.push([x0,z0,x1,z1])}
/* 路面の白い線 */
const lineW=(x0,z0,x1,z1,w=.12,k=WHITE,y=LOTY+.02)=>{const l=hypot(x1-x0,z1-z0)||1,dx=(x1-x0)/l*w/2,dz=(z1-z0)/l*w/2;B('mark',(x0+x1)/2,(z0+z1)/2).quad([x0-dz,y,z0+dx],[x1-dz,y,z1+dx],[x1+dz,y,z1-dx],[x0+dz,y,z0-dx],k)};
/* 木を1本（乱数 rnd() を進めない） */
const treeL=(x,z,s,c,kd)=>{trees.push([cur,x,z,s,hash2(x,z)*TAU,c,kd]);solid(x,z,.5,.5)};
/* とまっている車。5b_cars_new.js の makeParked が出す */
const parkedL=[],parkL=(x,z,h,ty,c)=>parkedL.push([x,z,h,ty,c,cur]);

/* ---- 小さな神社 ---- */
/* 点を結ぶ、反った梁。P=[[x,y]…] h=厚み d=奥行き */
function beamC(g,P,h,d,k,m){const D=d/2;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,e]=P[i],q=(x,y,z)=>[x,y,z];g.quad(q(a,b,D),q(c,e,D),q(c,e+h,D),q(a,b+h,D),k,0,0,m);g.quad(q(c,e,-D),q(a,b,-D),q(a,b+h,-D),q(c,e+h,-D),k,0,0,m);g.quad(q(a,b+h,D),q(c,e+h,D),q(c,e+h,-D),q(a,b+h,-D),k,0,0,m);g.quad(q(a,b,-D),q(c,e,-D),q(c,e,D),q(a,b,D),k,0,0,m)}
  for(const[i,s]of[[0,-1],[P.length-1,1]]){const[a,b]=P[i];s>0?g.quad([a,b,D],[a,b,-D],[a,b+h,-D],[a,b+h,D],k,0,0,m):g.quad([a,b,-D],[a,b,D],[a,b+h,D],[a,b+h,-D],k,0,0,m)}}
Object.assign(SHAPE,{
/* 鳥居 w=柱の間 h=高さ */
torii(g,f,G,w,h){const r=lin('#b5321a'),b=lin('#17181a'),m=Mt.paint,s=h/4,R=.15*s+.02;for(const x of[-1,1]){tube(g,[[x*(w/2+.12*s),0,0],[x*w/2,h*.88,0]],[R,R*.86],r,m,10);lathe(g,[[R+.035,0],[R+.03,.34*s],[R+.03,.34*s],[R,.36*s]],b,m,10,{x:x*(w/2+.115*s)});lathe(f,[[R*.86,h*.835],[R+.05,h*.85],[R+.05,h*.88],[R,h*.885]],r,m,10,{x:x*w/2})}
  sbox(g,0,h*.70,0,w+1.0*s,.21*s,.13*s,r,m,0);for(const x of[-1,1])sbox(f,x*(w/2-.22*s),h*.70+.17*s,0,.13*s,.06*s,.17*s,b,m,0);sbox(g,0,h*.70+.2*s,0,.15*s,h*.16,.10*s,r,m,1);
  const W=w/2+.95*s,P=t=>[-1,-.72,-.42,0,.42,.72,1].map(x=>[x*(W+t),h*.88+Math.pow(abs(x),2.6)*.17*s]);beamC(g,P(0),.20*s,.25*s,r,m);beamC(g,P(.10*s).map(p=>[p[0],p[1]+.20*s]),.13*s,.36*s,b,m);
  if(w>3){rbox(g,0,h*.745,.085*s,.46,.64,.06,.015,b,m,{nc:1});plate(f,rct(-.18,h*.745+.07,.18,h*.745+.57),.085*s+.034,lin('#c69a3a'),Mt.chrome);rbox(f,0,h*.745+.12,.085*s+.03,.27,.40,.02,.01,lin('#1b2a22'),m,{nc:1});
    const y=h*.665,n=12,L=[];for(let i=0;i<=n;i++){const t=i/n*2-1;L.push([t*(w/2-.12),y-.20*(1-t*t),.02])}tube(g,L,L.map((_,i)=>.035+.055*(1-abs(i/n*2-1))),lin('#c9b27a'),Mt.wood,7);for(const x of[-.27,0,.27]){const X=x*(w-.4),yy=y-.20*(1-(x*2*.94)**2);for(let j=0;j<3;j++){const o=j%2?.035:-.035;plate(f,[[X-.05+o,yy-.17-j*.11],[X+.05+o,yy-.17-j*.11],[X+.05-o,yy-.05-j*.11],[X-.05-o,yy-.05-j*.11]],.03,lin('#f1f0ea'),Mt.rub,0,0,2);plate(f,[[X-.05+o,yy-.17-j*.11],[X+.05+o,yy-.17-j*.11],[X+.05-o,yy-.05-j*.11],[X-.05-o,yy-.05-j*.11]],.032,lin('#f1f0ea'),Mt.rub)}}}},
/* 石の灯籠 */
toro(g,f){const c=lin('#a7a297'),m=Mt.stone;lathe(g,[[.36,0],[.36,.14],[.36,.14],[.27,.17],[.25,.26],[.25,.26],[.13,.30],[.115,.62],[.115,.95],[.14,1.02]],c,m,8);lathe(g,[[.13,1.02],[.30,1.12],[.31,1.20],[.31,1.20],[0,1.20]],c,m,6,{o:.0833});
  for(let i=0;i<6;i++){const a=i/6*TAU;sbox(g,sin(a)*.185,1.20,cos(a)*.185,.055,.34,.055,c,m,1)}lathe(g,[[.165,1.22],[.165,1.52]],lin('#ffd9a0'),Mt.lamp,6,{o:.0833,e:.9});lathe(g,[[.20,1.52],[.43,1.56],[.45,1.62],[.45,1.62],[.24,1.74],[.10,1.86],[.10,1.86],[.07,1.92],[.11,1.99],[.09,2.07],[0,2.16]],c,m,6,{o:.0833});lathe(f,[[.12,.58],[.145,.60],[.145,.66],[.12,.68]],c,m,10)},
/* 社（やしろ）。正面が +z。はば4.6m */
yashiro(g,f,G){const w=lin('#6b4a2e'),d=lin('#3a2718'),r=lin('#9c3a22'),wh=lin('#d9d2c2'),W=Mt.wood,P=Mt.paint,st=MTG(G('solid'),'cut');
  st.box(0,0,0,6.0,.42,5.0,0,lin('#b2ac9f'),{ao:.75});for(let i=0;i<3;i++)st.box(0,0,2.5+.33*(2-i)+.17,2.3,.14*(i+1)-.001,.34,0,lin('#bdb7a9'));
  // 床と縁、柱、壁
  sbox(g,0,.72,.0,5.0,.11,4.1,w,W,0);for(const x of[-2.3,-.8,.8,2.3])for(const z of[-1.85,1.85])sbox(g,x,.42,z,.13,.30,.13,d,W,1);for(let i=0;i<3;i++)sbox(g,0,.42+i*.14,2.55-.21*i,1.9,.07,.30,w,W,0);
  for(const x of[-1.9,-.72,.72,1.9])for(const z of[-1.35,1.25])lathe(g,[[.095,.83],[.095,3.05]],r,P,8,{x,z});for(const x of[-1.45,1.45])lathe(g,[[.085,.42],[.085,2.80]],r,P,8,{x,z:2.75});
  const pl=MTG(G('solid'),'plaster');for(const[a,b]of[[[-1.9,1.25],[-.72,1.25]],[[.72,1.25],[1.9,1.25]],[[1.9,1.25],[1.9,-1.35]],[[1.9,-1.35],[-1.9,-1.35]],[[-1.9,-1.35],[-1.9,1.25]]])pl.quad([a[0],.83,a[1]],[b[0],.83,b[1]],[b[0],2.95,b[1]],[a[0],2.95,a[1]],wh);MTG(pl);
  // 格子の戸（中に灯り）
  plate(g,rct(-.72,.83,.72,2.62),1.22,lin('#ffcf8a'),Mt.lamp,.35);sbox(g,0,2.62,1.24,1.44,.33,.06,d,W,0);for(let i=0;i<=12;i++)sbox(i%3?f:g,-.72+i*.12,.83,1.25,i%6?.028:.07,1.79,.05,d,W,1);for(let i=0;i<9;i++)sbox(f,0,.92+i*.20,1.262,1.44,.028,.03,d,W,0);sbox(g,0,.83,1.255,1.44,.34,.05,d,W,0);
  for(const y of[1.55,2.86])for(const z of[1.27,-1.37])sbox(g,0,y===1.55&&z>0?2.93:y,z,3.95,.13,.09,r,P,0);for(const x of[-1.92,1.92])for(const y of[1.55,2.86])sbox(g,x,y,-.05,.09,.13,2.7,r,P,0);
  // 屋根：前へ長くのびる形
  const R=MTG(G('solid'),'seam'),cu=lin('#456a5c'),Q=[[3.55,2.86],[2.9,2.98],[2.1,3.24],[1.3,3.66],[.6,4.22],[0,4.86]],K=[[0,4.86],[-.6,4.22],[-1.25,3.68],[-1.9,3.34],[-2.45,3.16]],X=3.0;for(const L of[Q,K])for(let i=1;i<L.length;i++){let[a,b]=[L[i-1],L[i]];if(L===K)[a,b]=[b,a];const s=L===K?-1:1,q=(x,p,o=0)=>[x*s,p[1]+o,p[0]];R.quad(q(-X,a),q(X,a),q(X,b),q(-X,b),cu);const u=(x,p)=>[x*s,p[1]-.13,p[0]];g.quad(u(-X,b),u(X,b),u(X,a),u(-X,a),lin('#8a6340'),0,0,W);
    for(const x of[-X,X]){const A=[x,a[1],a[0]],B=[x,b[1],b[0]],C=[x,b[1]-.13,b[0]],D=[x,a[1]-.13,a[0]];(x*s>0)?R.quad(D,C,B,A,cu):R.quad(C,D,A,B,cu);const bx=x*.985,h=.24,E=[bx,a[1]-.1,a[0]],F=[bx,b[1]-.1,b[0]];g.quad([bx,E[1]-h,E[2]],[bx,F[1]-h,F[2]],F,E,d,0,0,W);g.quad([bx,F[1]-h,F[2]],[bx,E[1]-h,E[2]],E,F,d,0,0,W)}}
  R.quad([-X,Q[0][1]-.13,Q[0][0]],[X,Q[0][1]-.13,Q[0][0]],[X,Q[0][1],Q[0][0]],[-X,Q[0][1],Q[0][0]],cu);R.quad([X,K[4][1]-.13,K[4][0]],[-X,K[4][1]-.13,K[4][0]],[-X,K[4][1],K[4][0]],[X,K[4][1],K[4][0]],cu);MTG(R);
  for(const x of[-1.9,1.9]){const t=(a,b,c)=>{x>0?pl.tri(a,b,c,wh):pl.tri(b,a,c,wh)};MTG(pl,'plaster');t([x,2.95,1.25],[x,2.95,-1.35],[x,4.55,0]);MTG(pl)}
  sbox(g,0,4.80,0,6.3,.24,.34,lin('#2c2a28'),P,0);sbox(g,0,5.04,0,6.4,.07,.44,cu,P,0);for(let i=0;i<5;i++)tube(g,[[-2+i,5.18,-.42],[-2+i,5.18,.42]],[.085,.085],w,W,8,{cap:3});for(const x of[-2.85,2.85])for(const s of[-1,1])tube(g,[[x+s*.03,4.75,s*-.42],[x+s*.03,5.75,s*.46]],.055,w,W,4,{cap:3});
  // さい銭箱、鈴のひも、しめなわ
  rbox(g,0,.83,1.72,1.05,.50,.46,.015,w,W,{nc:1});for(let i=0;i<8;i++)sbox(f,-.44+i*.126,1.32,1.72,.045,.03,.42,d,W,0);tube(g,[[0,2.75,2.35],[.02,1.9,2.38],[0,1.1,2.36]],[.03,.035,.045],lin('#c23a2a'),Mt.rub,6);lathe(g,[[0,2.62],[.10,2.66],[.13,2.75],[.09,2.86],[0,2.90]],lin('#c69a3a'),Mt.chrome,9,{z:2.35});
  const n=10,L=[];for(let i=0;i<=n;i++){const t=i/n*2-1;L.push([t*1.42,2.62-.16*(1-t*t),2.80])}tube(g,L,L.map((_,i)=>.04+.06*(1-abs(i/n*2-1))),lin('#c9b27a'),W,7);for(const x of[-.8,0,.8])for(let j=0;j<3;j++){const o=j%2?.04:-.04,y=2.40-.12*(1-x*x*.5)-j*.13;plate(f,[[x-.06+o,y-.13],[x+.06+o,y-.13],[x+.06-o,y],[x-.06-o,y]],2.83,lin('#f1f0ea'),Mt.rub)}
  for(const x of[-1.45,1.45]){lathe(g,[[.03,2.02],[.15,2.05],[.17,2.22],[.15,2.40],[.03,2.43]],lin('#ffb35a'),Mt.lamp,9,{x,z:2.98,e:1});tube(f,[[x,2.43,2.98],[x,2.70,2.90]],.008,d,P,3)}},
/* 手を清める水の屋根 */
temizu(g,f,G){const w=lin('#6b4a2e'),W=Mt.wood,c=lin('#99958a');for(const x of[-.95,.95])for(const z of[-.62,.62])sbox(g,x,0,z,.11,2.15,.11,w,W,1);const R=MTG(G('solid'),'seam'),cu=lin('#456a5c');for(const s of[1,-1]){R.quad([-1.45*s,2.12,1.12*s],[1.45*s,2.12,1.12*s],[1.45*s,2.80,0],[-1.45*s,2.80,0],cu);g.quad([-1.45*s,2.74,0],[1.45*s,2.74,0],[1.45*s,2.06,1.12*s],[-1.45*s,2.06,1.12*s],w,0,0,W);R.quad([-1.45*s,2.05,1.12*s],[1.45*s,2.05,1.12*s],[1.45*s,2.12,1.12*s],[-1.45*s,2.12,1.12*s],cu)}MTG(R);
  for(const x of[-1.38,1.38])for(const s of[1,-1])plate(g,[[-1.05,2.02],[1.05,2.02],[0,2.70]].map(p=>[p[0],p[1]]),0,w,W,0,0,s>0?0:1);sbox(g,0,2.74,0,3.0,.12,.20,lin('#2c2a28'),Mt.paint,0);for(const z of[-.62,.62])sbox(g,0,1.98,z,2.2,.13,.09,w,W,0);
  rbox(g,0,0,0,1.42,.16,.86,.03,c,Mt.stone,{nb:1});rbox(g,0,.14,0,1.30,.56,.74,.05,c,Mt.stone,{nb:1});g.quad([-.54,.705,.26],[.54,.705,.26],[.54,.705,-.26],[-.54,.705,-.26],lin('#1d3a42'),0,0,Mt.chrome);tube(g,[[-.45,.80,.20],[.50,.80,.20]],.018,lin('#8f9a4a'),W,5);for(const x of[-.2,.05,.28]){tube(f,[[x,.82,.36],[x+.02,.82,-.10]],.010,lin('#b59a5a'),W,4);lathe(f,[[.034,.80],[.034,.87]],lin('#b59a5a'),W,7,{x:x+.02,z:-.13})}tube(f,[[.45,.80,-.30],[.45,1.02,-.30],[.45,1.04,-.20],[.45,1.0,-.12]],.022,lin('#8f9a4a'),W,6)},
/* 絵馬をかける台 */
emaR(g,f){const w=lin('#7a5636'),W=Mt.wood;for(const x of[-.85,.85])sbox(g,x,0,0,.09,1.75,.09,w,W,1);for(const y of[.75,1.15,1.52])sbox(g,0,y,0,1.7,.05,.05,w,W,0);for(const s of[1,-1])g.quad([-1.05*s,1.72,.34*s],[1.05*s,1.72,.34*s],[1.05*s,1.95,0],[-1.05*s,1.95,0],lin('#4a4038'),0,0,W);for(let j=0;j<2;j++)for(let i=0;i<10;i++){const x=-.73+i*.162+(j%2)*.03,y=.92+j*.38,z=.05+.018*(i%3),h=.10,q=hash2(i,j);plate(f,[[x-.06,y],[x+.06,y],[x+.06,y+h*.7],[x,y+h],[x-.06,y+h*.7]],z,lin(q<.5?'#d9b27a':'#cfa365'),W);sbox(f,x,y+.03,z+.002,.05,.03,.004,lin(q<.3?'#b5321a':q<.6?'#2c2a28':'#3f6f4a'),Mt.rub,0)}}
});

/* ---------- 東京風の空き地 ---------- */
/* 歩道を下げて、車が入れるようにする所 [街, 歩道の上のx, z, 半分の幅]。4_town.js の groundAndRoads が使う */
const DRV=[['T',1.6,321,2.7]];
function driveCuts(){for(const[t,x,z,h]of DRV){let b=null,bd=9;for(const e of edges){if(e.t!==t||!(e.sw>1.3)||e.ring)continue;const P=e.poly;for(let i=1;i<P.p.length;i++){const a=P.p[i-1],c=P.p[i],l=hypot(c[0]-a[0],c[1]-a[1])||1,dx=(c[0]-a[0])/l,dz=(c[1]-a[1])/l,u=(x-a[0])*dx+(z-a[1])*dz,v=(z-a[1])*dx-(x-a[0])*dz,d=abs(abs(v)-(e.w+e.sw)/2);if(u<0||u>l||d>=bd)continue;bd=d;b={e,s:P.c[i-1]+u,k:v>0?1:-1}}}if(b)b.e.cut.push({end:0,s:b.s,h,k:b.k,drive:1})}}
const onDrive=(e,s,k)=>e.cut.some(r=>r.drive&&r.k===k&&abs(s-r.s)<r.h+1.1);

const lay=(key,x,z,r=0,w=0,d=w)=>{prop(key,x,z,r);if(w)solid(x,z,w,d,r)},keepS=f=>{const s=seed;f();seed=s},hedgeL=(...a)=>keepS(()=>hedge(...a));
/* 鉢植え s=大きさ c=葉か花の色 */
function potL(x,z,s,c,i=0,y=roadY(x,z)){prop(`potP:${s}:${floor(hash2(x,z+i)*5)}`,x,z,hash2(z,x)*6,{y});const f=isPink(lin(c));bushAt(x,y+.33*s+.14*s,z,.27*s,f?'#6d9349':c,1.05,14);if(!f)B('hedge',x,z).ball(x,y+.33*s+.09*s,z,.17*s,lin(c),0,.9,2);else B('flower',x,z).ball(x,y+.33*s+.20*s,z,.24*s,lin(c),0,.9,2)}
/* 小さな花の株（flowerAt より軽い） */
function bloom(x,y,z,s,c){const k=lin(c),f=k[1]<max(k[0],k[2])*.9;B(f?'flower':'hedge',x,z).ball(x,y,z,s*.97,f?k:lin('#7ea650'),0,.72,2);bushAt(x,y-.05,z,s*(f?.90:1),f?'#6d9349':c,.72,f?14:18)}
/* 自転車を n 台、横に並べる。r=前輪の向き */
function bikeRow(x,z,r,n,sp=.62,q=0){const c=cos(r),s=sin(r);let k=0;for(let i=0;i<n;i++){const h=hash2(x+i*1.7,z+q);if(h<.16)continue;const o=(i-(n-1)/2)*sp,j=(h-.5)*.22;prop('bikeJ:'+floor(hash2(z+i*2.3,x)*7),x+c*o+s*j,z-s*o+c*j,r+(hash2(i,x)-.5)*.10);k++}if(k)solid(x,z,n*sp,1.75,r)}

function lotsT(){cur='T';const AS=lin('#e4e6ec'),G1='#6d9349';
  /* ---- 1. コインパーキング（大通りの北、x=2 のあたり） ---- */
  lotG('road',-9.76,307.4,22,319.02,AS);lotG('road',5.4,279.5,16.1,307.4,AS);
  const X0=-9.3;for(let i=0;i<=6;i++)lineW(X0+i*2.5,308.0,X0+i*2.5,313.0);lineW(X0,308.0,X0+15,308.0);for(let i=0;i<=13;i++)lineW(10.6,280.9+i*2.5,15.6,280.9+i*2.5);lineW(15.6,280.9,15.6,313.4);
  const car=[['kei',5],['sedan',3],0,['suv',1],['kei',1],0],car2=[['sedan',1],0,['kei',3],['ktruck',0],0,['suv',2],['sedan',5],0,['kei',2],0,0,['sedan',2],0];
  car.forEach((c,i)=>{const x=X0+1.25+i*2.5;lay('stopW',x,308.75);if(!c)return lay('flapL',x,311.2,PI);parkL(x+hash2(i,2)*.2-.1,c[0]==='kei'?310.4:310.9,hash2(i,9)<.6?0:PI,c[0],PAL[c[0]][c[1]])});
  car2.forEach((c,i)=>{const z=282.15+i*2.5;lay('stopW',14.85,z,-PI/2);if(!c)return lay('flapL',12.4,z,PI/2);parkL(13.0,z+hash2(i,4)*.2-.1,hash2(i,3)<.6?-PI/2:PI/2,c[0],PAL[c[0]][c[1]])});
  blockW(-9.6,307.55,5.2,307.55,1.35,LOTY);blockW(5.5,279.7,16,279.7,1.35,LOTY);blockW(16.05,279.8,16.05,313.7,1.1,LOTY);
  meshF(-9.62,307.7,-9.62,317.6,1.05,LOTY);hedgeL(-9.2,318.35,-1.9,318.35,.78,.7);hedgeL(6.3,318.35,15.2,318.35,.78,.7);
  lay('pkS',-1.45,318.3,PI/2,.4);glow(-1.45,3.6,318.3,4.5,'#ffd23a');lay('pkR',5.35,318.35,.25,.9,.3);lay('payM',12.6,315.6,0,.8,.7);glow(12.6,2.0,316.0,3,'#eaf4ff');pool(12.6,316.6,4,'#dfeaff',.5);lay('cone',5.0,317.2,0,.3);
  lay('vend:0',19.4,314.75,0,1,.6);lay('vend:2',20.6,314.75,0,1,.6);lay('bin:J',21.55,314.8,0,.4);glow(20,1.2,315.3,3.4,'#d9f0ff');bikeRow(17.9,317.1,PI/2,3,.62);
  for(const[x,z]of[[17.1,314.9],[-8.9,317.6]])treeL(x,z,.8,G1,2);

  /* ---- 2. ひだまり公園（x=98 のあたり） ---- */
  lotG('grav',88.12,306.1,109.9,319.02,[2.1,1.75,1.32]);lotG('paveT',109.9,311.35,123.25,319.02);{const g=B('paveT',98.2,316);g.flat(rect(96.3,314.2,100.1,319.02),LOTY+.012,[1,1,1])}
  hedgeL(88.7,318.35,95.9,318.35,1.0,.8);hedgeL(103.3,318.35,109.6,318.35,1.0,.8);hedgeL(88.65,307.2,88.65,317.9,1.0,.8);
  meshF(88.3,306.3,109.8,306.3,1.7,LOTY);meshF(109.8,306.3,109.8,311.3,1.7,LOTY);meshF(109.85,311.4,122.9,311.4,1.2,LOTY);
  for(const x of[97.4,99.1])lay('gateU',x,318.45,0,.8,.12);lay('kpN',101.7,318.5,0,1.5,.4);lay('bill:kpR:.84:.66:.75',95.75,317.1,0,.9,.15);
  prop('swing',93.7,310.9,0);for(const s of[-1,1]){solid(93.7+s*1.75,310.9,.2,1.8);solid(93.7,310.9+s*1.75,3,.15)}lay('slide',101.4,309.9,0,.7,4.3);lay('spring:0',105.0,309.1,.6,.6);lay('spring:1',107.3,310.6,-.5,.6);lay('spring:2',105.2,312.2,-.2,.6);
  // 砂場
  {const x=92.0,z=315.6,g=B('solid',x,z);MTG(g,'conc');for(const s of[-1,1]){g.box(x,LOTY,z+s*1.25,3.6,.16,.16,0,lin('#bdb8ac'));g.box(x+s*1.72,LOTY,z,.16,.16,2.4,0,lin('#bdb8ac'))}MTG(g);B('grav',x,z).flat(rect(x-1.65,z-1.18,x+1.65,z+1.18),LOTY+.07,[3.4,2.8,2.0])}
  lay('barH',106.9,315.3,0,3.4,.2);lay('drinkF',102.4,315.9,-.4,.5,.4);lay('clkP',95.0,313.9,0,.25);
  for(const[x,z,r]of[[97.6,307.5,0],[104.0,316.95,PI],[89.9,313.2,PI/2]])lay('bench:1.7:#7a5232:#2c3a34',x,z,r,1.7,.55);
  for(const[x,z,s,c,k]of[[90.4,308.0,1.0,'#f0b7c6',7],[97.0,309.4,1.05,G1,0],[108.4,307.6,.95,'#7b9a4a',0],[108.3,317.2,.9,'#f3c3d0',7],[94.6,316.9,.8,G1,2]])treeL(x,z,s,c,k);
  for(const[x,z,c]of[[89.6,316.9,'#d98aa0'],[90.5,317.2,'#7ea650'],[108.9,313.0,'#d98aa0'],[109.0,314.2,'#7ea650'],[98.6,306.9,'#7ea650'],[99.7,306.9,'#d98aa0']])bloom(x,LOTY+.22,z,.42,c);
  for(const[x,z]of[[95.9,312.6],[103.9,313.8]])lampOld(x,z,'#ffe6bd',3.4);
  // となりの広場：掲示板・自転車置き場・花の箱
  lay('kei',112.0,317.9,0,2.1,.3);bikeRow(117.6,313.1,PI,9,.62);lay('bill:byk:.44:.92:1.05:#dfe3e4',122.2,312.4,0,.4,.12);for(const x of[115.6,118.9]){lay('planter:1.9:0',x,317.9,0,1.9,.55);for(let i=0;i<4;i++)bloom(x-.66+i*.44,LOTY+.44,317.9,.23,['#d9455f','#e8c23a','#7ea650','#e88aa8'][(i+(x>117))%4])}lay('bench:1.7:#7a5232:#2c3a34',122.0,315.6,-PI/2,1.7,.55);

  /* ---- 3. 路地の奥の神社（x=-82 のあたり） ---- */
  const gv=[1.95,1.80,1.56],px=-82;lotG('grav',-98.32,309.4,-73.1,319.02,gv);lotG('grav',-88.6,283.4,-73.9,309.4,gv);lotG('grav',-84.6,274.6,-76.4,283.4,gv);
  {const g=B('paveL',px,300),s=B('solid',px,300);g.flat(rect(px-1.15,291.8,px+1.15,319.02),LOTY+.02,[1.05,1.02,.96]);g.flat(rect(-91.5,314.6,px-1.15,316.0),LOTY+.02,[1.05,1.02,.96]);MTG(s,'cut');for(const q of[-1.22,1.22])for(let i=0;i<7;i++)s.box(px+q,LOTY,293.6+i*3.9,.16,.07,3.86,0,lin('#b9b4a8'));MTG(s)}
  lay('yashiro',px,288.4,0);solid(px,288.4,6,5);glow(px,2.0,291.8,5,'#ffb35a');
  prop('torii:4:4.6',px,317.4,0);for(const s of[-1,1])solid(px+s*2.05,317.4,.4,.4);
  for(let i=0;i<7;i++){const z=308.6-i*1.7;prop('torii:1.9:2.9',px,z,0);for(const s of[-1,1])solid(px+s*1.0,z,.25,.25)}
  for(const z of[314.0,310.8,295.2])for(const s of[-1,1]){lay('toro',px+s*2.5,z,0,.7);glow(px+s*2.5,1.5,z,2.2,'#ffb765')}
  lay('temizu',-92.6,315.4,0,2.1,1.5);lay('emaR',-77.3,312.2,-.5,1.8,.3);for(const[x,z,r]of[[-95.6,312.4,PI/2],[-76.0,316.6,-PI/2]])lay('bench:1.7:#7a5232:#2c3a34',x,z,r,1.7,.55);
  for(const[x,z,s,c,k]of[[-95.4,316.8,1.15,'#f0b7c6',7],[-90.0,311.4,1.35,'#5d8546',1],[-75.2,310.6,1.0,'#f3c3d0',7],[-87.2,305.6,1.0,'#5d8546',3],[-76.6,304.2,1.1,'#547b40',3],[-87.4,299.2,1.15,'#547b40',3],[-76.2,297.4,1.0,'#5d8546',3],[-87.2,293.4,1.05,'#5d8546',3],[-75.6,292.0,1.2,'#547b40',3],[-87.4,287.0,1.1,'#547b40',3],[-75.4,286.2,.95,'#5d8546',1]])treeL(x,z,s,c,k);
  hedgeL(-98.0,318.4,-85.6,318.4,.72,.6);hedgeL(-78.4,318.4,-73.6,318.4,.72,.6);hedgeL(-97.9,310.2,-97.9,317.9,.72,.6);blockW(-98.2,309.55,-88.7,309.55,1.3,LOTY);blockW(-88.5,284,-88.5,309.5,1.3,LOTY);blockW(-73.6,284.6,-73.6,309.4,1.3,LOTY);
  for(let i=0;i<22;i++){const s=i%2?1:-1,z=292.6+i*1.1,x=px+s*(1.75+.5*hash2(i,3));if(z<312&&abs(z-295.2)>.7&&abs(z-310.8)>.8)bloom(x,LOTY+.17,z,.30+.1*hash2(i,5),['#7ea650','#7ea650','#c9506e','#e9e4ee'][floor(hash2(i,8)*4)])}

  /* ---- 4. 店の前のあいた所（まん中の通りの西と東） ---- */
  lotG('paveT',-59.3,313.4,-29.6,319.02);for(const x of[-56.5,-49.6,-42.7,-35.8]){lay('planter:2.2:0',x,314.4,0,2.2,.55);for(let i=0;i<5;i++)(hash2(x,i)<.5?bloom(x-.84+i*.42,LOTY+.45,314.4,.24,['#d9455f','#e8c23a','#e88aa8','#f0ece2'][floor(hash2(i,x)*4)]):bushAt(x-.84+i*.42,LOTY+.56,314.4,.27,'#7ea650',.9,16))}
  bikeRow(-53.0,316.4,PI,6);bikeRow(-39.2,316.4,PI,6);for(const x of[-46.1,-32.6])lay('bench:1.7:#7a5232:#2c3a34',x,315.0,0,1.7,.55);treeL(-46.2,317.6,.85,G1,0);
  lotG('paveT',31.2,313.4,62.1,319.02);for(const x of[37.4,50.0,57.2]){lay('planter:2.2:1',x,317.9,0,2.2,.55);for(let i=0;i<5;i++)bushAt(x-.84+i*.42,LOTY+.58,317.9,.29,'#7ea650',.95,16)}bikeRow(43.6,317.2,PI,8);lay('bill:byk:.44:.92:1.05:#dfe3e4',46.6,318.4,0,.4,.12)}

/* ---------- 店の前・家の前 ---------- */
/* 細長い物が、道やほかの物とぶつからないか（長いほうにそって何か所か調べる） */
const clrBox=(x,z,w,d,r)=>{const L=max(w,d)/2,q=min(w,d)/2,a=w>=d?r:r-PI/2,n=max(1,Math.ceil(L/q/1.6));for(let i=-n;i<=n;i++){const t=i/n*max(0,L-q);if(!clr(x+cos(a)*t,z-sin(a)*t,q))return false}return true};
/* 建物 o の正面で、右へ a・手前へ b の所に置く（w,d=大きさ rr=向き）。ぶつかるなら置かない */
const atF=(o,key,a,b,w,d=w,rr=0,sol=1)=>{const c=cos(o.r),s=sin(o.r),x=o.x+a*c+(o.d/2+b)*s,z=o.z-a*s+(o.d/2+b)*c,q=abs(sin(rr))>.7;if(!clrBox(x,z,q?d:w,q?w:d,o.r))return 0;if(key)prop(key,x,z,o.r+rr);if(sol)solid(x,z,w,d,o.r+rr);return[x,z]};
const FLC=['#d9455f','#e8c23a','#e88aa8','#f0ece2','#c9506e','#e0662e'];
/* 鉢植えの列。a0 から右へ n 個 */
function potRow(o,a0,b,n,q=0){for(let i=0;i<n;i++){const h=hash2(o.x+i*3.1+q,o.z),s=[.65,.8,.95,1.1][floor(hash2(o.z,i+q)*4)],p=atF(o,0,a0+i*.40,b,.30,.30,0,0);if(p){potL(p[0],p[1],s,h<.40?FLC[floor(h*15)]:h<.7?'#7ea650':'#5f8a45',i);if(s>.9)solid(p[0],p[1],.3,.3)}}}
function frontT(o){const{w}=o,H=i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1),e=o.e,L=-w/2+.5,R=w/2-.5,ped=e&&e.cls===1?.30:.42;if(!e)return;
  if(o.shop===undefined){const D=o.dx,k=D<0?1:-1,far=k>0?R:L;   // 家：鉢植え、室外機、メーター、自転車
    if(H(1)<.8)potRow(o,k>0?D+.95:D-.95-.4*3,.24,2+floor(H(2)*3.4),1);if(H(3)<.75)atF(o,'acU:0',far-k*.15,.20,.9,.36);prop('emt',...(()=>{const c=cos(o.r),s=sin(o.r),a=D-k*.95;return[o.x+a*c+o.d/2*s,o.z-a*s+o.d/2*c]})(),o.r);if(H(4)<.38)atF(o,'bikeJ:'+floor(H(5)*7),far-k*1.75,.36,.5,1.7,PI/2*(H(6)<.5?1:-1));return}
  const T1=[['nobori:nb2','aboard:ab0','crate:2:0'],['aboard:ab1','P','B'],['nobori:nb0','J','B'],['nobori:nb3','aboard:ab3','N3'],['crate:3:0','nobori:nb1','aboard:ab0'],['B','P','aboard:ab1'],['F','F','P'],['aboard:ab2','nobori:nb0','crate:2:2']][o.shop&7];
  const one=(q,a,k)=>{if(q==='P')potRow(o,k>0?a-.8:a,.30,3,7);else if(q==='B'){for(let i=0;i<2;i++)atF(o,'bikeJ:'+floor(H(8+i)*7),a-k*(.5+i*1.85),ped,.5,1.7,PI/2*(H(9)<.5?1:-1))}else if(q==='J')atF(o,'bin:J',a,.32,.36);else if(q==='N3')atF(o,'nobori:nb3',a,.40,.36);
    else if(q==='F'){for(let i=0;i<4;i++){const p=atF(o,0,a-k*i*.46,.34,.40,.40,0,0);if(p){prop('planter:.42:1',p[0],p[1],o.r);bloom(p[0],roadY(p[0],p[1])+.46,p[1],.25,FLC[floor(hash2(p[0],p[1])*6)])}}}
    else q[0]==='c'?atF(o,q,a,.30,.46,.36):atF(o,q,a,q[0]==='n'?.36:.42,q[0]==='n'?.36:.52,q[0]==='n'?.36:.5,q[0]==='a'?(H(7)-.5)*.5:0)};
  const n=w>10?3:2,pi=floor(H(11)*3);if(H(12)<.82)one(T1[pi],L,-1);if(H(13)<.72)one(T1[(pi+1)%3],R,1);if(n>2&&H(14)<.5)one(T1[(pi+2)%3],L+w*.30,-1);
  if(e.cls<3&&H(15)<.3)atF(o,'cone',R-.9,.3,.36)}
/* ---------- ロンドン風：家の前庭と店先 ---------- */
Object.assign(SHAPE,{
/* 窓の外の花の箱 w=長さ c=箱の色（花は flowB が植える） */
wbox(g,f,G,w,c){const k=lin(['#1d2824','#e3dfd3','#4d3424'][c]);sbox(g,0,0,0,w,.17,.20,k,Mt.paint,0);sbox(f,0,.135,0,w+.03,.035,.23,k,Mt.paint,0);for(const x of[-w*.36,w*.36])sbox(f,x,-.10,-.03,.03,.10,.14,lin('#17191b'),Mt.paint,0)},
/* 店の前の丸いテーブルと、いす2つ。c=いすの色 */
cafe(g,f,G,c){const k=lin(['#1f4a3a','#7c2630','#22262a'][c]),m=Mt.paint,q=G('mid');lathe(g,[[.10,.715],[.30,.722],[.31,.735],[.31,.755],[.31,.755],[0,.757]],lin('#d3cec1'),Mt.stone,14);lathe(g,[[.020,.03],[.020,.72]],k,m,6);lathe(q,[[.20,0],[.19,.025],[.19,.025],[.03,.06]],k,m,10);
  for(const s of[-1,1]){const x=s*.64;lathe(g,[[0,.435],[.18,.440],[.19,.455],[.19,.455],[0,.462]],k,m,10,{x});for(const a of[-1,1])for(const b of[-1,1])tube(q,[[x+a*.17,0,b*.16],[x+a*.12,.44,b*.12]],.010,k,m,3);
    tube(g,[[x+s*.14,.45,-.15],[x+s*.20,.78,-.15],[x+s*.21,.88,-.07],[x+s*.21,.88,.07],[x+s*.20,.78,.15],[x+s*.14,.45,.15]],.011,k,m,4);tube(q,[[x+s*.15,.46,-.07],[x+s*.20,.76,-.05],[x+s*.205,.80,0],[x+s*.20,.76,.05],[x+s*.15,.46,.07]],.007,k,m,3)}
  lathe(f,[[.036,.757],[.040,.83],[.032,.83]],lin('#efece4'),Mt.chrome,8,{x:.10,z:.07});lathe(f,[[.07,.757],[.075,.765],[0,.766]],lin('#efece4'),Mt.chrome,10,{x:.10,z:.07});lathe(f,[[.03,.757],[.045,.80],[.03,.86]],lin('#8c3a3a'),Mt.chrome,8,{x:-.10,z:-.05})},
/* 花かごをつるす金具とかご。花は baskL が植える */
hangB(g,f,G){const k=lin('#15181a'),m=Mt.paint,q=G('mid');sbox(g,0,2.78,.012,.05,.34,.02,k,m,0);tube(g,[[0,3.05,.02],[0,3.07,.30],[0,3.06,.56]],.012,k,m,4);tube(q,[[0,2.82,.02],[0,2.88,.20],[0,3.05,.36]],.009,k,m,4);lathe(g,[[0,2.18],[.13,2.21],[.21,2.30],[.24,2.42]],lin('#4a3f2a'),Mt.rub,9,{z:.55});for(let i=0;i<3;i++){const a=i/3*TAU;tube(f,[[sin(a)*.23,2.42,.55+cos(a)*.23],[0,3.04,.55]],.004,k,m,3)}},
/* 半分に切った樽の植木鉢 */
barrel(g,f){const w=lin('#6a4a2c'),b=lin('#2a2c2e');lathe(g,[[.27,0],[.315,.16],[.335,.30],[.34,.44],[.34,.44],[.30,.44],[.30,.40]],w,Mt.wood,12);lathe(g,[[.30,.385],[0,.40]],lin('#3a2c20'),Mt.rub,10);for(const[y,r]of[[.07,.292],[.33,.342]])lathe(f,[[r,y],[r+.006,y+.005],[r+.006,y+.045],[r,y+.05]],b,Mt.galv,12)},
/* 四角い植木鉢 */
tub(g,f,G,c){const k=lin(['#23282b','#cfc8b8','#6b3a2a'][c]),q=(w,y)=>[[-w,y,w],[w,y,w],[w,y,-w],[-w,y,-w]],A=q(.155,0),B=q(.205,.42),C=q(.175,.40),m=c===0?Mt.paint:Mt.stone;for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(A[i],A[j],B[j],B[i],k,0,0,m);g.quad(B[i],B[j],C[j],C[i],k,0,0,m)}g.quad(...q(.18,.385),lin('#33261b'),0,0,Mt.rub);sbox(f,0,.375,.193,.36,.045,.03,k,m,0);tube(g,[[0,.38,0],[.01,1.02,0]],.016,lin('#6a5138'),Mt.wood,4)},
/* 古本をのせた台車 */
bookC(g,f,G){const w=lin('#3a4a3c'),m=Mt.paint,C=['#7a2a2a','#2a4a6a','#d8c9a0','#3a5a3a','#b98a3a','#4a3a5a','#1f2a34','#a85a3a'];for(const x of[-.56,.56])sbox(g,x,.12,0,.04,.95,.42,w,m,1);for(const y of[.30,.70])sbox(g,0,y,0,1.10,.03,.40,w,m,0);sbox(g,0,.30,-.19,1.10,.72,.02,w,m,1);
  for(const y of[.33,.73]){sbox(g,0,y,-.03,1.04,.20,.20,lin('#8a7a62'),Mt.rub,1);let x=-.50;for(let i=0;x<.48;i++){const h=.18+.07*hash2(i,y),t=.028+.03*hash2(y,i);sbox(f,x+t/2,y,.05,t*.94,h,.15,lin(C[floor(hash2(i,y*3)*8)]),Mt.rub,0);x+=t}}for(const x of[-.5,.5])for(const z of[-.15,.15])lathe(f,[[.05,.02],[.06,.06],[.05,.10]],lin('#17191b'),Mt.rub,8,{x,z})}
});
/* 建物 o の正面で、右へ a・手前へ b の場所 */
const ptF=(o,a,b)=>{const c=cos(o.r),s=sin(o.r),q=o.d/2+b;return[o.x+a*c+q*s,o.z-a*s+q*c]},putF=(o,key,a,b,rr=0,y=.045)=>{const p=ptF(o,a,b);prop(key,p[0],p[1],o.r+rr,{y});return p};
/* 葉の札を1列に。x0,z0→x1,z1 の線の上に n 枚。nx,nz=外の向き u=上への向き（−1で下へたれる） */
function leafRow(x0,z0,x1,z1,y,n,L,u,nx,nz,c){const l=hypot(x1-x0,z1-z0)||1,dx=(x1-x0)/l,dz=(z1-z0)/l,g=B('bush',(x0+x1)/2,(z0+z1)/2),k=leafTint(c);for(let i=0;i<n;i++){const a=hash2(x0+i*1.7,z0+y),b=hash2(z1+y,x1+i*2.3),f=(i+.2+.6*a)/n*l,h=L*(.8+.4*a),t=(b-.5)*1.1,d=[nx*.55+dx*t,u,nz*.55+dz*t],m=h/hypot(...d),v=.86+.28*b;leafCard(g,[x0+dx*f,y,z0+dz*f],d.map(q=>q*m),[dx*h,(a-.5)*.2,dz*h],i%6,.66,1,()=>[nx*.8,.65,nz*.8],k.map(q=>q*v))}}
/* 花の帯：窓の箱や看板の上に。o の正面、右へ a・手前へ b・高さ y・長さ l */
function flowB(o,a,b,y,l,c,big=1){const p=ptF(o,a,b),A=ptF(o,a-l/2,b),C=ptF(o,a+l/2,b),nx=sin(o.r),nz=cos(o.r),n=max(3,round(l/.26));B('flower',p[0],p[1]).box(p[0],y,p[1],l*.96,.15*big,.20*big,o.r,lin(c),{b:1});leafRow(A[0],A[1],C[0],C[1],y+.05*big,n,.27*big,.95,nx,nz,'#6d9349');leafRow(A[0]+nx*.07,A[1]+nz*.07,C[0]+nx*.07,C[1]+nz*.07,y+.05*big,n,.26*big,-.8,nx,nz,'#5f8a45')}
/* つるした花かごの花 */
function baskL(o,a,c,c2){const p=ptF(o,a,.55);prop('hangB',...ptF(o,a,0),o.r,{y:0});B('flower',p[0],p[1]).ball(p[0],2.52,p[1],.27,lin(c),0,.78,1);bushAt(p[0],2.46,p[1],.26,'#6d9349',.95,18);const q=ptF(o,a,.66);B('flower',q[0],q[1]).ball(q[0],2.40,q[1],.15,lin(c2),0,1,2)}
/* 丸く刈った木（足のある鉢）と、低い丸い株 */
const topiL=(x,z,y,s=1)=>{B('hedge',x,z).ball(x,y,z,.23*s,lin('#5d8344'),0,1,2);bushAt(x,y,z,.27*s,'#5a8040',1,22)};
const GLC=['#c9506e','#8f7fc4','#e9e4ee','#d98aa0','#7f9bd6','#e0b03a','#b23a4a'],SHR=['#7ea650','#5f8a45','#6d9349','#86a552'];
/* となりに家があるか。s=右か左か */
const nextL=(o,s)=>{const p=ptF(o,s*(o.w/2+.5),-1.2);return BLD.some(q=>q!==o&&q.t===o.t&&abs(q.x-p[0])<9&&abs(q.z-p[1])<9&&(()=>{const c=cos(q.r),n=sin(q.r),dx=p[0]-q.x,dz=p[1]-q.z;return abs(dx*c-dz*n)<q.w/2+.1&&abs(dx*n+dz*c)<q.d/2+.1})())};
/* 家の前庭。奥行きは 1.45m。左右に分けて、生け垣・花だん・敷石のどれかにする */
function yardL(o){const{w}=o,W=w/2,H=i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1),g=B('paveL',o.x,o.z),Q=(a,b,c,d)=>[ptF(o,a,b),ptF(o,c,b),ptF(o,c,d),ptF(o,a,d)],D=o.dx,hw=.87,up=o.fac==='stucco',row=[[-W,D-hw],[D+hw,W]],pal=floor(H(1)*7);
  g.flat(Q(-W,0,W,1.72),.045,[.92,.90,.86]);
  for(const s of[-1,1])if(!nextL(o,s)){const A=ptF(o,s*W,.02),C=ptF(o,s*W,1.45);railing(A[0],A[1],C[0],C[1],1.02);const m=ptF(o,s*W,.74);solid(m[0],m[1],.12,1.4,o.r)}
  row.forEach(([a,b],j)=>{const l=b-a;if(l<.7)return;const m=(a+b)/2,q=ptF(o,m,1.45),h=H(2+j*9),sg=j?1:-1;solid(q[0],q[1],l,.14,o.r);if(l<1)return;const in0=j?a:b;   // in0=ドア側のはし
    const kind=up?(h<.55?0:h<.8?1:2):h<.36?0:h<.70?1:2,A=ptF(o,a+.16,1.17),C=ptF(o,b-.16,1.17);
    if(kind===0){const hh=.82+.28*H(3+j);B('hedge',q[0],q[1]).box((A[0]+C[0])/2,.03,(A[1]+C[1])/2,l-.32,hh,.40,o.r,lin(['#5f8a45','#6d9349','#557d3d'][floor(H(4)*3)]));const nx=sin(o.r),nz=cos(o.r),n=round(l/.17);for(const[f,y,u,L,k]of[[.17,hh,.95,.21,'#6d9349'],[-.17,hh,.95,.21,'#6d9349'],[.19,hh*.66,.25,.17,'#5f8a45']])leafRow(A[0]+nx*f,A[1]+nz*f,C[0]+nx*f,C[1]+nz*f,y,n,L,u,f<0?-nx:nx,f<0?-nz:nz,k)}
    else if(kind===1){B('grav',q[0],q[1]).flat(Q(a+.05,.72,b-.05,1.40),.075,[.36,.25,.17]);const n=max(2,round((l-.3)/.50));for(let i=0;i<n;i++){const x=a+.30+(l-.60)*(n>1?i/(n-1):.5),e=hash2(o.x+i*2.1,o.z+j),p=ptF(o,x,1.02+.16*(e-.5));e<.62?bloom(p[0],.27,p[1],.29+.09*e,GLC[(pal+(i%3===1?2:0)+(e<.2?1:0))%7]):bushAt(p[0],.30,p[1],.33,SHR[i%4],1.05,16)}
      if(H(5+j)<.45){const p=ptF(o,m+(H(6)-.5)*l*.3,1.04);B('prop',p[0],p[1]).cyl(p[0],.05,p[1],.020,.016,1.05,lin('#6a5138'),5,{m:Mt.wood});topiL(p[0],p[1],1.28,.95)}}
    else{const n=1+floor(H(7+j)*2.4);for(let i=0;i<n;i++)putF(o,'binU:'+floor(hash2(o.x+i,o.z+j)*3),in0+sg*(.48+i*.66),.47,(hash2(o.z,o.x+i)-.5)*.16);if(l>2.2)for(let i=0;i<2;i++){const p=ptF(o,(j?b:a)-sg*(.36+i*.52),1.05);potL(p[0],p[1],[.95,1.1][i],i?GLC[pal]:SHR[pal%4],i,.045)}}
    if(kind!==2&&H(8+j)<.30)putF(o,'binU:'+floor(H(9)*3),in0+sg*.42,.42,0);if(kind!==1&&H(10+j)<.5){const p=ptF(o,in0+sg*.30,1.02);if(up||H(11)<.5){prop('tub:'+(up?0:1),p[0],p[1],o.r,{y:.045});topiL(p[0],p[1],1.20)}else potL(p[0],p[1],1.1,GLC[(pal+1)%7],j,.045)}
    if(!j&&H(12)<.09)putF(o,'tolet:'+(H(13)<.5?0:1),m,1.36,0,.0)});
  // 窓の花の箱、青い札、つるバラ
  const N=max(1,round(w/(o.bay||3.2))),bw=w/N,nf=max(1,round(o.h/3.2)),fh=o.h/nf,q=H(14),wc=floor(H(15)*3),wl=round(bw*.43*10)/10;if(q<.40)for(let i=0;i<N;i++){const a=((i+.5)/N-.5)*w;for(let j=q<.14?0:1;j<2;j++){if(!j&&abs(a-D)<.5)continue;const y=(j+.1758)*fh-.03,p=putF(o,`wbox:${wl}:${wc}`,a,.13,0,y);flowB(o,a,.13,y+.15,wl,GLC[pal===5?0:pal])}}
  if(H(16)<.12)putF(o,'plaq',D+(D<0?1:-1)*bw*.5,.0,0,2.35);
  if(q>.62&&H(17)<.34){const s=D<0?1:-1,x0=D+s*1.12,pk=H(18)<.55,V=[[0,.3],[.03,.75],[-.02,1.2],[.05,1.65],[0,2.1],[.06,2.55],[0,3.0],[-.10,3.42],[-.55,3.52],[-1.0,3.46],[-1.45,3.55],[-1.9,3.40],[.42,3.3],[.8,3.62]];B('prop',o.x,o.z).beam([...ptF(o,x0,.05)].reduce((u,v)=>[u,.03,v]),[...ptF(o,x0,.06)].reduce((u,v)=>[u,3.4,v]),.045,lin('#5a4630'));for(const[u,y]of V){const p=ptF(o,x0+s*u,.10),e=hash2(p[0]+y,p[1]);bushAt(p[0],y,p[1],.34,'#6d9349',.92,13);if(pk&&e<.75)B('flower',p[0],p[1]).ball(p[0]+sin(o.r)*.16,y+.05,p[1]+cos(o.r)*.16,.13+.05*e,lin(H(19)<.5?'#d98aa0':'#c9506e'),0,.9,2)}}}
/* ロンドン風の店先。8雑貨 9パブ 10喫茶 11本屋 */
function shopL(o){const{w,shop:t}=o,W=w/2,H=i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1),ok=(a,b,r)=>{const p=ptF(o,a,b);return clr(p[0],p[1],r)?p:0},tb=(a,k,y=1.18)=>{const p=ok(a,.36,.24);if(!p)return;prop(k,p[0],p[1],o.r);topiL(p[0],p[1],roadY(p[0],p[1])+y);solid(p[0],p[1],.5,.5,o.r)};
  if(t===9){flowB(o,0,.22,4.06,w*.93,'#c9364a',1.25);flowB(o,w*.18,.24,4.10,w*.30,'#e9e4ee',1.2);for(const a of[-.31,.02])baskL(o,a*w,a<0?'#c9506e':'#8f7fc4','#e9e4ee');for(const a of[-W+.42,W-.42]){const p=ok(a,.40,.3);if(p){prop('barrel',p[0],p[1],o.r);const y=roadY(p[0],p[1]);bushAt(p[0],y+.62,p[1],.34,'#5f8a45',1,20);bloom(p[0],y+.54,p[1],.33,a<0?'#c9506e':'#e0b03a');solid(p[0],p[1],.6,.6,o.r)}}atF(o,'aboard:abE',W*.45,.50,.52,.5,(H(1)-.5)*.5)}
  else if(t===10){for(const a of w>7.4?[-W+1.25,W-1.25]:[W-1.25]){const p=ok(a,.56,.34);if(p&&ok(a-.6,.56,.24)&&ok(a+.6,.56,.24)){prop('cafe:1',p[0],p[1],o.r);solid(p[0],p[1],1.7,.6,o.r)}}tb(0,'tub:0')}
  else if(t===8){tb(-W+.36,'tub:2');tb(W-.36,'tub:2');if(H(2)<.6)atF(o,'aboard:ab1',W*.40,.46,.52,.5,(H(1)-.5)*.5)}
  else{const p=ok(-W*.45,.36,.26);if(p&&ok(-W*.45-.4,.36,.24)&&ok(-W*.45+.4,.36,.24)){prop('bookC',p[0],p[1],o.r);solid(p[0],p[1],1.2,.5,o.r)}tb(W-.36,'tub:0')}
  // 上の階の窓の花（パブと喫茶）
  if(t===9||t===10||H(3)<.25){const N=max(1,round(w/(o.bay||3.2))),bw=w/N,nf=max(1,round((o.h-4)/3.2)),fh=(o.h-4)/nf,wl=round(bw*.43*10)/10,y=4+.1758*fh-.03,c=floor(H(4)*7);if(t!==9)for(let i=0;i<N;i++){const a=((i+.5)/N-.5)*w;putF(o,`wbox:${wl}:0`,a,.13,0,y);flowB(o,a,.13,y+.15,wl,GLC[c===5?1:c])}}}

/* ---------- DC風：役所の前の植えこみ、店先のテーブル、旗 ---------- */
/* 布の旗：つけ根 (x,y0〜y1) から +x へ l。風で波うつ */
function clothF(G,id,x,y0,y1,l,n=6,w=.10){const K=pfuv(id),q=G('pf');for(const b of[0,1]){let p=-1;for(let i=0;i<=n;i++){const u=i/n,z=w*sin(u*7.2)*sqrt(u),dz=w*7.2*cos(u*7.2)*sqrt(u)/l,s=b?-1:1,m=hypot(dz,1),d=-.10*u*u,j=q.n;for(const v of[0,1])q.v(x+l*u,lerp(y0,y1,v)+d*l,z+s*.002,-dz/m*s,.05,s/m,lerp(K[0],K[2],u),lerp(K[1],K[3],v),[1,1,1],0,0);if(i)b?qn(q,p+1,p,j,j+1):qn(q,p,p+1,j+1,j);p=j}}}
/* 日がさ：c1,c2=たがいちがいの色 */
function canopy(g,x,z,y,R,H,c1,c2,n=8){const a=lin(c1),b=lin(c2),d=q=>q.map(v=>v*.42);for(let i=0;i<n;i++){const k=i%2?b:a,A=(i/n)*TAU,C=((i+1)/n)*TAU,p=[x+cos(A)*R,y,z+sin(A)*R],q=[x+cos(C)*R,y,z+sin(C)*R],t=[x,y+H,z],m=(A+C)/2,N=nr3([cos(m)*H,R,sin(m)*H]),v=g.v(...p,...N,0,0,k,0,Mt.rub);g.v(...q,...N,1,0,k,0,Mt.rub);g.v(...t,...N,.5,1,k,0,Mt.rub);g.I.push(v+1,v,v+2);
  const w=g.v(...p,-N[0],-N[1],-N[2],0,0,d(k),0,Mt.rub);g.v(...q,-N[0],-N[1],-N[2],1,0,d(k),0,Mt.rub);g.v(...t,-N[0],-N[1],-N[2],.5,1,d(k),0,Mt.rub);g.I.push(w,w+1,w+2);const L=.15,P=[p[0],y-L,p[2]],Q=[q[0],y-L,q[2]];g.quad(Q,P,p,q,k,0,0,Mt.rub);g.quad(P,Q,q,p,d(k),0,0,Mt.rub)}}
Object.assign(SHAPE,{
/* 石の鉢 */
urn(g,f){const k=lin('#cdc6b6'),m=Mt.stone;sbox(g,0,0,0,.40,.10,.40,k,m,1);lathe(g,[[.15,.10],[.085,.17],[.080,.24],[.21,.36],[.275,.50],[.285,.60],[.33,.65],[.33,.69],[.33,.69],[.27,.69],[.26,.63]],k,m,12);lathe(g,[[.262,.64],[0,.645]],lin('#3a2c20'),Mt.rub,9)},
/* 旗ざお id=旗の絵 h=高さ */
flagP(g,f,G,id,h,t=1){const k=lin('#d3d6d6'),m=Mt.galv,s=h/8;lathe(g,[[(.075*s+.01)*t,0],[(.062*s+.01)*t,h*.5],[.036*t,h]],k,m,7);lathe(g,[[.03,h],[.075,h+.05],[.075,h+.11],[0,h+.16]],lin('#c9a23a'),Mt.chrome,8);lathe(f,[[.20,0],[.20,.05],[.12,.10],[.10,.18]],k,m,9);tube(f,[[.055,.9,0],[.05,h-.1,0]],.006,lin('#e9e9e4'),Mt.rub,3);const l=.255*h;clothF(G,id,.05,h-.12-l*.61,h-.12,l,7,.11*s)},
/* 壁からななめに出した旗 */
flagA(g,f,G,id){const k=lin('#e4e0d4'),m=Mt.paint,A=[0,0,.04],C=[0,1.0,1.12],q=G('pf'),K=pfuv(id);tube(g,[A,C],.020,k,m,5);lathe(g,[[0,-.05],[.045,0],[0,.05]],lin('#c9a23a'),Mt.chrome,6,{y:C[1],z:C[2]});sbox(g,0,-.09,.03,.12,.22,.06,lin('#2a2d30'),m,0);
  const at=(t,s)=>{const a=lerp(.30,.97,t);return[.05*sin(s*5+t*2)*s,lerp(A[1],C[1],a)-1.25*s,lerp(A[2],C[2],a)-.10*s*t]};for(const b of[0,1])for(let i=0;i<4;i++){const c=i/4,d=(i+1)/4,o=b?-.003:.003,P=(t,s)=>{const v=at(t,s);return[v[0]+o,v[1],v[2]]},U=s=>lerp(K[0],K[2],s),V=t=>lerp(K[1],K[3],t),j=q.n,N=b?-1:1;for(const[t,s]of[[0,c],[1,c],[1,d],[0,d]]){const v=P(t,s);q.v(v[0],v[1],v[2],N,.12,0,U(s),V(t),[1,1,1],0,0)}b?qn(q,j,j+1,j+2,j+3):qn(q,j+1,j,j+3,j+2)}},
/* 役所の名前を彫った石 */
signG(g,f,G,i){const k=lin('#c9c1b0'),m=Mt.stone;rbox(g,0,0,0,2.42,.16,.52,.03,lin('#a49c8b'),m,{nb:1});rbox(g,0,.15,0,2.16,.74,.32,.035,k,m,{nb:1});cardQ(G,'sgB'+i,[-.98,.23,.163],[.98,.23,.163],[.98,.813,.163],[-.98,.813,.163])},
/* ホットドッグの屋台（お客は +z のほう） */
cartH(g,f,G){const st=lin('#c3c8ca'),m=Mt.galv,d=lin('#17191b');rbox(g,0,.38,0,1.50,.62,.74,.03,st,m);sbox(g,0,1.0,0,1.62,.045,.84,lin('#dfe2e3'),Mt.chrome,0);cardQ(G,'crtA',[-.62,.39,.378],[.62,.39,.378],[.62,.985,.378],[-.62,.985,.378]);
  for(const s of[-1,1]){const P=[],R=.27;for(let i=0;i<=14;i++){const a=i/14*TAU;P.push([.42+cos(a)*R,.29+sin(a)*R,s*.41])}tube(g,P,.026,d,Mt.rub,4);for(let i=0;i<4;i++){const a=i*PI/4;tube(f,[[.42-cos(a)*R,.29-sin(a)*R,s*.41],[.42+cos(a)*R,.29+sin(a)*R,s*.41]],.007,st,Mt.chrome,3)}sbox(g,-.58,0,s*.30,.05,.40,.05,st,m,0)}
  rbox(g,.30,1.045,-.02,.62,.22,.50,.03,st,Mt.chrome,{nb:1});sbox(g,-.40,1.045,-.10,.46,.30,.30,lin('#b3261e'),Mt.paint,1);tube(g,[[-.75,.78,-.26],[-1.0,.88,-.26],[-1.0,.88,.26],[-.75,.78,.26]],.016,st,Mt.chrome,5);for(const[x,c]of[[-.12,'#c4261c'],[-.04,'#e8b81e'],[.04,'#5a7a2a']])lathe(f,[[.030,1.045],[.030,1.19],[.012,1.22],[.006,1.27]],lin(c),Mt.paint,7,{x,z:.28});
  tube(g,[[-.02,1.0,-.18],[-.02,2.62,-.18]],.021,st,m,5);canopy(g,-.02,-.18,2.12,1.22,.52,'#c4302a','#f3c43a')},
/* 日がさ（足つき）。c=色の組 */
paras(g,f,G,c){const[a,b]=[['#1f5a48','#efe6d2'],['#b8302a','#f3ecdc'],['#22406e','#efe6d2'],['#c0703a','#f3e6cc']][c];lathe(g,[[.27,0],[.26,.05],[.26,.05],[.05,.08],[.04,.28]],lin('#2a2d30'),Mt.rub,10);tube(g,[[0,.06,0],[0,2.72,0]],.020,lin('#c9b48a'),Mt.wood,5);canopy(g,0,0,2.18,1.28,.50,a,b);lathe(g,[[.03,2.66],[.04,2.70],[0,2.78]],lin(a),Mt.paint,6)}
});
/* 建物の正面にそった生け垣：a0→a1、手前へ b、高さ h、厚み t */
function hedgeF(o,a0,a1,b,h,t,c='#5f8a45',y=.02){const l=a1-a0;if(l<.5)return;const A=ptF(o,a0+.06,b),C=ptF(o,a1-.06,b),x=(A[0]+C[0])/2,z=(A[1]+C[1])/2,nx=sin(o.r),nz=cos(o.r),n=round(l/.18);B('hedge',x,z).box(x,y,z,l,h,t,o.r,lin(c));for(const[f,yy,u,L]of[[t/2-.04,h,.95,.21],[-t/2+.04,h,.95,.21],[t/2-.02,h*.62,.25,.18]])leafRow(A[0]+nx*f,A[1]+nz*f,C[0]+nx*f,C[1]+nz*f,y+yy,n,L,u,f<0?-nx:nx,f<0?-nz:nz,c);solid(x,z,l,t,o.r)}
/* 花だん：a0→a1、手前へ b0〜b1。K=色のならび */
function bedF(o,a0,a1,b0,b1,K,y=.05,sp=.46){if(a1-a0<.6)return;const p=ptF(o,(a0+a1)/2,(b0+b1)/2),l=a1-a0,n=max(2,round((l-.3)/sp)),m=max(1,round((b1-b0)/.52));B('grav',p[0],p[1]).flat([ptF(o,a0,b0),ptF(o,a1,b0),ptF(o,a1,b1),ptF(o,a0,b1)],y,[.36,.25,.17]);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const u=a0+.25+(l-.5)*(i+(j%2)*.5)/(n-1+(m>1?.5:0)),v=b0+(b1-b0)*(j+.5)/m,q=ptF(o,u,v),e=hash2(q[0],q[1]);bloom(q[0],y+.17,q[1],.25+.08*e,K[(j+(m>1?0:i))%K.length])}}
const DCF=[['#c9364a','#e9e4ee'],['#e0b03a','#c9364a'],['#e9e4ee','#8f7fc4'],['#d98aa0','#e9e4ee'],['#e0662e','#e0b03a']];
/* 石の鉢に植えた花 */
const urnL=(p,r,y,c)=>{prop('urn',p[0],p[1],r,{y});bushAt(p[0],y+.86,p[1],.33,'#6d9349',.95,16);for(let i=0;i<3;i++){const a=i/3*TAU+r;bloom(p[0]+cos(a)*.17,y+.74,p[1]+sin(a)*.17,.17,c[i%2])}};
/* 役所の前庭（奥行き 3.6m）。まん中に石段がある */
function govD(o){const{w}=o,W=w/2,H=i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1),big=w>21,pw=min(w*.5,17),x0=big?pw/2+1.6:1.5,K=DCF[floor(H(1)*5)],gc=['#5f8a45','#557d3d','#6d9349'][floor(H(2)*3)];
  if(big)for(const s of[-1,1])urnL(ptF(o,s*(pw*.3+.3),3.82),o.r,1.12,K);
  for(const s of[-1,1]){const R=W-.15,l=R-x0,m=s*(x0+l/2);if(l<1.2)continue;const sg=l>4.2&&(s>0?H(3)<.62:H(3)>.80),run=sg?[[x0,x0+l/2-1.42],[x0+l/2+1.42,R]]:[[x0,R]];
    if(sg){const p=ptF(o,m,2.95);prop('signG:'+floor(H(4)*3),p[0],p[1],o.r,{y:.0});solid(p[0],p[1],2.4,.5,o.r);bedF(o,m-1.25,m+1.25,3.24,3.52,K,.05,.40)}
    for(const[a,b]of run){const A=s>0?a:-b,C=s>0?b:-a;hedgeF(o,A,C,2.42,.62,.50,gc);bedF(o,A+.1,C-.1,2.78,3.42,K)}
    // 壁ぎわの低い木
    const n=max(1,round(l/2.7));for(let i=0;i<n;i++){const a=s*(x0+l*(i+.5)/n),p=ptF(o,a,1.0),e=hash2(p[0],p[1]);bushAt(p[0],.42,p[1],.56+.16*e,SHR[floor(e*4)],1.02,22);B('hedge',p[0],p[1]).ball(p[0],.40,p[1],.46+.12*e,lin('#5d8344'),0,.95,2)}
    if(big&&H(6)<.5&&l>2){const p=ptF(o,s*(x0+.55),1.72);prop('flagP:'+(H(7)<.62===s>0?'fgA':'fgB')+':8.4',p[0],p[1],o.r,{y:0});solid(p[0],p[1],.24,.24)}}}
/* DC風の店先。12デリ 13コーヒー 14画廊 15グリル */
function shopE(o){const{w,shop:t}=o,W=w/2,H=i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1),ok=(a,b,r)=>{const p=ptF(o,a,b);return clr(p[0],p[1],r)?p:0},tub=(a,k)=>{const p=ok(a,.42,.26);if(!p)return;prop(k,p[0],p[1],o.r);topiL(p[0],p[1],roadY(p[0],p[1])+1.18);solid(p[0],p[1],.5,.5,o.r)},
    cafe=(a,c,pr)=>{const p=ok(a,.86,.36);if(!p||!ok(a-.62,.86,.26)||!ok(a+.62,.86,.26))return;prop('cafe:'+c,p[0],p[1],o.r);solid(p[0],p[1],1.7,.6,o.r);if(pr!==undefined)prop('paras:'+pr,p[0],p[1],o.r)},
    box=(a,l,K)=>{const p=ok(a,.55,.3);if(!p||!ok(a-l*.35,.55,.3)||!ok(a+l*.35,.55,.3))return;prop(`planter:${l}:2`,p[0],p[1],o.r);const y=roadY(p[0],p[1]),n=round(l/.36);for(let i=0;i<n;i++){const q=ptF(o,a+(i-(n-1)/2)*.36,.55);i%2?bloom(q[0],y+.52,q[1],.23,K[i%4>1?0:1]):bushAt(q[0],y+.62,q[1],.30,SHR[i%4],1.05,14)}solid(p[0],p[1],l,.52,o.r)};
  const K=DCF[floor(H(5)*5)];
  if(t===12){cafe(.12*w,1);if(w>11.5)cafe(.36*w,1);tub(-W+.5,'tub:0');atF(o,'aboard:abD',-.10*w,1.05,.52,.5,(H(1)-.5)*.5)}
  else if(t===13){cafe(-.32*w,0);if(w>10.5)cafe(.27*w,0);box(-W+.85,1.4,K);box(W-.85,1.4,K);atF(o,'aboard:abK',-.10*w,1.05,.52,.5,(H(1)-.5)*.5)}
  else if(t===14){tub(-.36*w,'tub:0');tub(W-.55,'tub:0');if(H(2)<.6)box(.10*w,2.2,K)}
  else{cafe(.02*w,2);if(w>11)cafe(.30*w,2);for(const a of[-.22*w,W-.5]){const p=ok(a,.45,.36);if(p){prop('barrel',p[0],p[1],o.r);const y=roadY(p[0],p[1]);bushAt(p[0],y+.62,p[1],.34,'#5f8a45',1,18);bloom(p[0],y+.54,p[1],.33,K[0]);solid(p[0],p[1],.6,.6,o.r)}}}
  if(H(8)<.42)for(const a of w>12?[-.25,.25]:[0])putF(o,'flagA:'+(H(9)<.6?'fgA':'fgB'),a*w,0,0,4.72)}
/* 大きな広場と、広場ぞいの歩道 */
function mallD(){const t=TOWN.D,mz=-150;
  for(const e of t.edges){const q=e.poly.at(e.len/2);if(e.cls!==3||e.bridge||abs(q.dx)<.9||abs(abs(q.z-mz)-50)>12||e.len<40)continue;const k=(q.z>mz?1:-1)*(q.dx>0?-1:1);for(const u of hash2(e.id,3)<.5?[.24,.30]:[.76,.70]){const p=side(e,e.len*u,k,e.sw-.62);if(p.bad||!clr(p.x,p.z,.95))continue;prop('cartH',p.x,p.z,face1(p));solid(p.x,p.z,1.9,.95,face1(p));break}}
  for(let x=269;x<530;x+=23)for(const zz of[-178,-122])if(abs(x-400)>12&&abs(x-345)>21)for(const s of[1,-1]){const z=zz+s*2.35;if(clr(x,z,.9)){prop('bench:1.8:#8a5f39:#1c2a24',x,z,s>0?PI:0,{y:0});solid(x,z,1.8,.6)}}
  // 記念塔をかこむ花の輪
  const g=B('grav',345,mz),R=[17.4,18.7],n=48;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;if(i%12<1||i%12>10)continue;const P=(r,v)=>[345+cos(v)*r,mz+sin(v)*r];g.flat([P(R[0],a),P(R[1],a),P(R[1],b),P(R[0],b)],.05,[.36,.25,.17]);for(let j=0;j<2;j++)for(const h of[.25,.75]){const p=P(R[0]+.35+j*.62,lerp(a,b,h));bloom(p[0],.20,p[1],.31,j?'#c9364a':'#e9e4ee')}}}
/* 街灯の旗：太い道の、同じ通りには同じ絵 */
function flagsD(){for(const e of TOWN.D.edges){if(e.bridge||e.cls<3&&hash2(e.id,9)>.4)continue;const i=hash2(e.r.id||e.id,4)<.5?0:1;for(const k of[1,-1]){let j=0;for(let s=e.tr[0]+7;s<e.len-e.tr[1]-6;s+=10.5,j++){if(j%3!==1)continue;const p=side(e,s,k,1.1);if(!p.bad)prop('bnD:'+i,p.x,p.z,atan2(p.nx,p.nz))}}}}

/* ---------- 上海風：川ぞいの遊歩道、塔の足もとの広場、商店街の店先 ---------- */
Object.assign(SHAPE,{
/* うきわを掛けた柱（川の手すりのそば） */
lifeR(g,f,G){const m=Mt.paint,q=G('mid'),w=lin('#eef0ec'),r=lin('#e2521c');lathe(g,[[.05,0],[.05,1.62],[.05,1.62],[0,1.66]],lin('#5a656c'),m,7);sbox(g,0,1.38,.05,.34,.14,.03,lin('#c4261c'),m,0);const P=[],R=.29;for(let i=0;i<=16;i++){const a=i/16*TAU;P.push([cos(a)*R,.98+sin(a)*R,.10])}for(let k=0;k<4;k++){tube(g,P.slice(k*4,k*4+4),.062,r,m,6);tube(g,P.slice(k*4+3,k*4+5),.064,w,m,6)}tube(q,[[-.34,1.1,.13],[-.30,.72,.13],[0,.58,.14],[.30,.72,.13],[.34,1.1,.13]],.010,w,Mt.rub,3)},
/* 景色を見る望遠鏡 */
scope(g,f,G){const k=lin('#3f6f8a'),s=lin('#b9c0c4'),m=Mt.paint,q=G('mid');lathe(g,[[.20,0],[.20,.05],[.09,.12],[.075,1.10],[.11,1.18],[.11,1.24],[0,1.25]],lin('#5a656c'),m,9);rbox(g,0,1.24,.02,.30,.26,.42,.06,k,m);tube(g,[[0,1.38,.20],[0,1.41,.42]],[.10,.115],k,m,10,{cap:3});for(const x of[-.07,.07])tube(q,[[x,1.38,-.18],[x,1.37,-.27]],.030,lin('#15181a'),Mt.rub,7,{cap:3});sbox(q,0,.80,.085,.12,.16,.05,s,Mt.chrome,0);tube(q,[[-.16,1.34,0],[-.30,1.30,-.10]],.014,s,Mt.chrome,5,{cap:3})},
/* 案内図の板 */
mapB(g,f,G){const k=lin('#3f474c'),m=Mt.paint;for(const x of[-.86,.86])sbox(g,x,0,0,.08,2.05,.10,k,m,1);sbox(g,0,.76,0,1.70,1.14,.06,k,m,0);cardQ(G,'mapS',[-.80,.80,.034],[.80,.80,.034],[.80,1.858,.034],[-.80,1.858,.034]);rbox(g,0,2.05,0,2.0,.07,.42,.015,lin('#8f3a2a'),m)},
/* 飲み物の売店（窓は +z） */
kioS(g,f,G){const t=lin('#1f6f74'),w=lin('#eef0ea'),wd=lin('#a9794a'),m=Mt.paint,q=G('mid');sbox(g,0,0,0,3.1,.12,2.3,lin('#6a6e70'),Mt.conc,1);sbox(g,0,.12,1.04,3.0,.94,.10,t,m,0);sbox(g,0,.12,-1.04,3.0,2.6,.10,t,m,0);for(const x of[-1.45,1.45])sbox(g,x,.12,0,.10,2.6,2.18,t,m,0);sbox(g,1.02,1.06,1.04,.86,1.66,.10,w,m,0);sbox(g,-1.40,1.06,1.04,.12,1.66,.10,t,m,0);sbox(g,0,2.16,1.04,3.0,.56,.10,t,m,0);
  g.quad([-1.4,1.06,-.35],[.6,1.06,-.35],[.6,2.16,-.35],[-1.4,2.16,-.35],lin('#f2d9a8'),0,.9,Mt.lamp);sbox(g,-.40,1.02,1.16,2.02,.05,.42,wd,Mt.wood,0);sbox(q,-.40,1.55,-.26,1.96,.03,.20,wd,Mt.wood,0);const C=['#e8b81e','#c4433a','#7fb04a','#e9dcc0','#c9772a','#8c2f3a'];for(let i=0;i<11;i++){const x=-1.28+i*.175;lathe(q,[[.045,1.58],[.055,1.76],[.055,1.76],[0,1.77]],lin(C[i%6]),m,6,{x,z:-.25});if(i%2)lathe(q,[[.04,1.07],[.052,1.21],[.052,1.21],[0,1.215]],lin(C[(i+2)%6]),m,6,{x:x-.05,z:1.12})}
  cardQ(G,'kioS',[-1.38,2.20,1.096],[1.38,2.20,1.096],[1.38,2.70,1.096],[-1.38,2.70,1.096]);cardQ(G,'kioM',[.62,1.42,1.096],[1.42,1.42,1.096],[1.42,1.79,1.096],[.62,1.79,1.096]);rbox(g,0,2.72,.06,3.5,.12,2.9,.03,w,m);sbox(q,0,2.695,1.30,2.9,.03,.05,lin('#fff3d6'),Mt.lamp,0);
  for(let i=0;i<10;i++){const a=-1.5+i*.30,k=i%2?w:t;g.quad([a,1.96,1.84],[a+.30,1.96,1.84],[a+.30,2.22,1.09],[a,2.22,1.09],k,0,0,Mt.rub);g.quad([a+.30,1.96,1.84],[a,1.96,1.84],[a,2.22,1.09],[a+.30,2.22,1.09],k.map(v=>v*.5),0,0,Mt.rub);g.quad([a,1.84,1.845],[a+.30,1.84,1.845],[a+.30,1.96,1.84],[a,1.96,1.84],k,0,0,Mt.rub)}},
/* 蒸し器をのせた台 */
steam(g,f,G){const w=lin('#7a5230'),b=lin('#d2ab68'),b2=lin('#a97f42'),W=Mt.wood,q=G('mid');sbox(g,0,.70,0,1.0,.06,.50,w,W,0);for(const x of[-.44,.44])for(const z of[-.19,.19])sbox(q,x,0,z,.05,.70,.05,w,W,1);sbox(q,0,.24,0,.90,.04,.40,w,W,0);for(const[x,n]of[[-.24,4],[.24,3]]){for(let i=0;i<n;i++){const y=.76+i*.115;lathe(g,[[.205,y],[.205,y+.10],[.205,y+.10],[.19,y+.112]],i%2?b:b.map(v=>v*.9),W,12,{x});lathe(f,[[.208,y+.012],[.212,y+.02],[.212,y+.035],[.208,y+.045]],b2,W,12,{x})}const y=.76+n*.115;lathe(g,[[.215,y],[.20,y+.05],[.10,y+.085],[0,y+.09]],b,W,12,{x});tube(f,[[x-.05,y+.08,0],[x,y+.13,0],[x+.05,y+.08,0]],.010,b2,W,4)}},
/* 広場の街灯（四角い柱と、横に長い灯り） */
lampQ(g,f,G){const k=lin('#3c4449'),m=Mt.paint,q=G('mid');sbox(g,0,0,0,.30,.05,.30,k,m,1);rbox(g,0,.05,0,.15,4.15,.15,.02,k,m);for(const e of[1,-1]){rbox(g,0,4.10,e*.52,.17,.07,1.05,.02,k,m);sbox(g,0,4.075,e*.62,.12,.025,.74,lin('#fff2d8'),Mt.lamp,0)}sbox(q,0,.42,.078,.09,.30,.01,lin('#8d969b'),m,0)},
/* 停めてある電動スクーター c=色 bx=1 なら後ろに配達の箱 */
scoot(g,f,G,c,bx){const k=lin(['#c4302a','#e6e4dc','#23262a','#2f6f5a','#d9a62a','#3a6fa8'][c]),d=lin('#17191b'),s=lin('#b6bcc0'),m=Mt.paint,ru=Mt.rub,ch=Mt.chrome,q=G('mid');for(const z of[-.52,.55]){hoop(g,.225,z,.175,.050,d,ru,12,5);hoop(q,.225,z,.10,.030,s,ch,9,3)}
  rbox(g,0,.27,-.02,.27,.07,.50,.02,d,ru);rbox(g,0,.30,-.42,.29,.36,.62,.07,k,m);rbox(g,0,.66,-.36,.26,.10,.70,.04,d,ru);const F=[[.12,.30,.30],[.19,.55,.36],[.17,.84,.40],[.10,1.0,.38]];for(let i=1;i<4;i++){const[a,y,z]=F[i-1],[b,v,u]=F[i];g.quad([-a,y,z+.03],[a,y,z+.03],[b,v,u+.03],[-b,v,u+.03],k,0,0,m);g.quad([a,y,z-.03],[-a,y,z-.03],[-b,v,u-.03],[b,v,u-.03],k,0,0,m);for(const e of[-1,1])g.quad([e*a,y,z+.03*e],[e*a,y,z-.03*e],[e*b,v,u-.03*e],[e*b,v,u+.03*e],k,0,0,m)}
  tube(g,[[0,.88,.36],[0,.50,.48],[0,.24,.55]],.026,s,Mt.galv,5);rbox(g,0,.42,.56,.13,.05,.34,.02,k,m);tube(g,[[-.33,1.03,.24],[-.12,1.02,.34],[.12,1.02,.34],[.33,1.03,.24]],.016,d,ru,5,{cap:3});rbox(g,0,.94,.41,.20,.14,.09,.03,k,m);plate(q,ngon(12,.055,0,0,1.01),.458,lin('#fff6dc'),ch,.2);for(const x of[-1,1]){tube(q,[[x*.22,1.04,.30],[x*.27,1.20,.30]],.007,d,ru,3);rbox(q,x*.29,1.17,.30,.11,.075,.02,.01,d,ru)}rbox(q,0,.55,-.735,.16,.05,.02,.008,lin('#c4161c'),ch);tube(q,[[-.12,.30,-.16],[-.17,.03,-.10]],.012,s,ch,4);
  if(bx){rbox(g,0,.80,-.62,.46,.42,.44,.03,lin(bx===1?'#f0b81c':'#2a86c8'),m);sbox(q,0,.98,-.843,.30,.12,.01,lin('#f6f4ea'),ru,0)}else tube(q,[[-.10,.74,-.66],[-.10,.80,-.84],[.10,.80,-.84],[.10,.74,-.66]],.012,s,ch,4)}
});
const SHF=[['#c9364a','#e0b03a'],['#d98aa0','#e9e4ee'],['#e0662e','#e0b03a'],['#8f7fc4','#e9e4ee'],['#c9506e','#e88aa8']];
/* 石でかこんだ花だん。まん中 (x,z)、w=横 d=奥行き y=地面の高さ kd=中身（0 生け垣と花、1 芝生・花・丸い木、2 花の帯、3 木の根もと） */
function parL(x,z,r,w,d,kd,K,y=.165){const o={x,z,r,d:0,w},g=MTG(B('solid',x,z),'cut'),k=lin('#b9b2a4'),H=.36,t=.26,Y=y+H-.08,W=w/2,D=d/2;for(const[a,b,ww,dd]of[[0,D-t/2,w,t],[0,-D+t/2,w,t],[W-t/2,0,t,d-t*2],[-W+t/2,0,t,d-t*2]]){const p=ptF(o,a,b);g.box(p[0],y-.12,p[1],ww,H+.12,dd,r,k)}MTG(g);solid(x,z,w,d,r);
  const Q=(a,b,c,e)=>[ptF(o,a,b),ptF(o,c,b),ptF(o,c,e),ptF(o,a,e)],a=W-t,b=D-t;if(kd===1)B('soilD',x,z).flat(Q(-a,-b,a,b),Y,[1.0,1.02,.92]);else B('grav',x,z).flat(Q(-a,-b,a,b),Y,[.36,.25,.17]);
  const nx=sin(r),nz=cos(r),hd=(b0,h,th,c)=>{const A=ptF(o,-a+.08,b0),C=ptF(o,a-.08,b0),n=round((a*2-.16)/.19);B('hedge',(A[0]+C[0])/2,(A[1]+C[1])/2).box((A[0]+C[0])/2,Y,(A[1]+C[1])/2,a*2-.16,h,th,r,lin(c));for(const f of[1,-1])leafRow(A[0]+nx*f*(th/2-.03),A[1]+nz*f*(th/2-.03),C[0]+nx*f*(th/2-.03),C[1]+nz*f*(th/2-.03),Y+h,n,.19,.95,nx*f,nz*f,c)},
   row=(b0,c,sp=.50,s=.27)=>{const n=max(2,round((a*2-.4)/sp));for(let i=0;i<n;i++){const p=ptF(o,-a+.28+(a*2-.56)*i/(n-1),b0),e=hash2(p[0],p[1]);bloom(p[0],Y+.12,p[1],s+.06*e,typeof c==='string'?c:c[i%c.length])}};
  if(kd===0){for(const f of[1,-1])hd(f*(b-.20),.34,.34,'#5f8a45');const n=max(1,round((b*2-.9)/.55));for(let j=0;j<n;j++)row((j-(n-1)/2)*.55,K[j%2]);for(const f of[-1,1]){const p=ptF(o,f*(a-.55),0);topiL(p[0],p[1],Y+.42,1.9)}}
  else if(kd===1){for(const f of[1,-1])row(f*(b-.30),K,.46);for(const f of w>8?[-1,0,1]:[-.55,.55]){const p=ptF(o,f*a*.62,0);bushAt(p[0],Y+.45,p[1],.62,SHR[abs(round(f*3))%4],.95,24);B('hedge',p[0],p[1]).ball(p[0],Y+.42,p[1],.52,lin('#5d8344'),0,.95,2)}}
  else if(kd===2){const n=max(2,round(b*2/.50));for(let j=0;j<n;j++)row((j-(n-1)/2)*.50,j%3===1?'#7ea650':K[j%2])}
  else{const n=max(3,round((w+d)*1.1));for(let i=0;i<n;i++){const q=(i+.5)/n*TAU,p=ptF(o,cos(q)*(a-.22),sin(q)*(b-.22));i%3?bushAt(p[0],Y+.16,p[1],.30,SHR[i%4],.8,14):bloom(p[0],Y+.12,p[1],.26,K[0])}}}
function bundL(){cur='S';let n=0;
  for(let z=210,k=0;z<512;z+=7.4,k=(k+1)%3){if(abs(z-360)<17||abs(z-440)<11)continue;const xw=bankW(z),xe=bankE(z)+8.8;
    if(k===1){const m=z+3.7;if(abs(m-360)>21&&abs(m-440)>16&&m<506){const X0=583.1,X1=bankW(m)-4.3,d=min(3.2,X1-X0-.7);if(d>1.5)parL((X0+X1)/2,m,PI/2,11.5,d,n%3,SHF[n%5]);n++}parL(xe,z,PI/2,2.2,2.2,3,SHF[(n+2)%5])}
    if(k===2){const m=z+3.7;if(abs(m-360)>21&&abs(m-440)>16&&m<506)parL(bankE(m)+8.8,m,PI/2,11.5,2.9,(n+1)%3,SHF[(n+1)%5])}
    if(k===0&&abs(z-440)>14){prop('scope',xw-1.25,z+1.4,PI/2,{y:.165});solid(xw-1.25,z+1.4,.45,.45);prop('lifeR',bankE(z)+1.2,z,-PI/2,{y:.165});solid(bankE(z)+1.2,z,.35,.35)}
    if(k===2&&n%2){prop('lifeR',xw-1.2,z+2,PI/2,{y:.165});solid(xw-1.2,z+2,.35,.35)}}
  for(const[x,z,r]of[[577.4,214.5,-PI/2],[577.4,374.5,-PI/2],[577.4,453.5,-PI/2],[674.2,378.5,PI/2]])if(clr(x,z,1)){prop('mapB',x,z,r,{y:.165});solid(x,z,2,.4,r)}
  for(const[x,z0,z1,r]of[[580.7,228,340,-PI/2],[580.7,376,424,-PI/2],[580.7,456,500,-PI/2],[671.8,226,340,PI/2],[671.8,456,500,PI/2]])for(let z=z0;z<z1;z+=1.3)if(clr(x,z-1.2,1.35)&&clr(x,z+1.2,1.35)){prop('kioS',x,z,r,{y:.165});solid(x,z,3.2,2.4,r);const f={x,z,r,d:0,w:3},p=ptF(f,0,1.6),q=ptF(f,0,3.0);glow(p[0],2.3,p[1],3.2,'#ffe0a8');pool(q[0],q[1],4,'#ffd9a0',.7);for(const a of[-1.1,1.0]){const t=ptF(f,a,3.7);if(clr(t[0],t[1],.5)){prop('cafe:2',t[0],t[1],r+a*.3,{y:.165});prop('paras:'+(a>0?0:2),t[0],t[1],r,{y:.165});solid(t[0],t[1],1.6,.7,r)}}break}}
/* 塔の足もとの広場 */
function plazaS(){cur='S';let n=0;const P=(x,z,r,w,d,kd,y=.03)=>{for(const[a,b]of[[0,0],[-w/2,0],[w/2,0]]){const p=ptF({x,z,r,d:0,w},a,b);if(!clr(p[0],p[1],.9))return}parL(x,z,r,w,d,kd,SHF[n++%5],y)};
  // 丸い塔をかこむ花だん（足と足のあいだ）
  for(let i=0;i<16;i++){const a=(i+.5)/16*TAU,x=868+cos(a)*33.6,z=360+sin(a)*33.6;if(abs(z-360)<11||x>899||x<828)continue;P(x,z,PI/2-a,8.2,2.6,[0,2,1][i%3])}
  for(const[x,z,r,w,d,k]of[[838,316,0,11,3,1],[838,326,0,11,3,0],[860,307.5,0,13,3,2],[838,394,0,11,3,0],[838,404,0,11,3,1],[846,418,0,13,3,2],[866,420,0,13,3,0],[838,240,PI/2,12,3,1],[838,284,PI/2,12,3,2],[884,240,0,11,3,0],[842,448,PI/2,12,3,1],[842,484,PI/2,12,3,0],[884,488,0,11,3,2]])P(x,z,r,w,d,k);
  for(const[x,z,r]of[[845,312,0],[845,322,PI],[845,398,0],[845,409,PI],[856,414,0],[833,262,PI/2],[835,466,PI/2]])if(clr(x,z,1.1)){prop('bench:2.2:#7d5a3a:#3a4046',x,z,r,{y:.02});solid(x,z,2.2,.6,r)}
  // 木を植えた四角い鉢と、街灯（遠くからも見えるように、近くだけの入れ物には入れない）
  let i=0;for(const[x,z]of[[852,311],[852,321],[852,331],[852,389],[852,399],[852,409],[836,421],[874,428],[894,428],[846,232],[858,232],[838,296],[850,296],[846,442],[860,442],[874,488],[862,488],[893,330],[893,390]])if(clr(x,z,1.5)&&roadDist(x,z)>4){parL(x,z,0,2.4,2.4,3,SHF[i++%5],.03);NEAR2=0;treeN(x,z,.62+.16*hash2(x,z),undefined,['#7aa552','#8aac55','#6d9a4a'][i%3]);NEAR2=1}
  NEAR2=0;for(const[x,z]of[[831,320],[831,333],[831,387],[831,400],[858,316],[858,404],[846,410],[866,426],[838,252],[838,274],[852,240],[872,240],[842,440],[842,462],[842,496],[868,494],[895,345],[895,375]])if(clr(x,z,.8)&&roadDist(x,z)>2){prop('lampQ',x,z,hash2(x,z)<.5?0:PI/2,{y:.02});glow(x,4.05,z,4.2,'#ffe2b0');pool(x,z,7.5,'#ffe0b0',.8);solid(x,z,.3,.3)}NEAR2=1}
/* 商店街の店先：歩く人の通り道をふさがないように、建物から 0.75m まで */
function shopC(o){const{w,k:t,lane}=o,W=w/2,H=i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1),L=-W+.55,R=W-.55,K=SHF[floor(H(1)*5)],ab=a=>atF(o,'aboard:abC:#8d1c1a',a,.40,.52,.46,(H(2)-.5)*.4),
    bam=a=>{const p=atF(o,'tub:'+(H(3)<.5?1:2),a,.34,.44,.44);if(p){const y=roadY(p[0],p[1]);for(let i=0;i<3;i++)bushAt(p[0]+(i-1)*.05,y+.75+i*.36,p[1],.30-.03*i,'#8aac4a',1.25,14)}};
  if(t===0||t===4||t===7||t===10){atF(o,'steam',H(4)<.5?L+.1:R-.1,.33,1.05,.52);if(H(5)<.6)ab(H(4)<.5?R:L)}
  else if(t===1||t===12){bam(L);bam(R)}
  else if(t===6){for(const s of[-1,1])for(let i=0;i<4;i++){const a=s*(W-.45-i*.46),p=atF(o,0,a,.34,.40,.40,0,0);if(p){prop('planter:.42:1',p[0],p[1],o.r);bloom(p[0],roadY(p[0],p[1])+.46,p[1],.25,FLC[floor(hash2(p[0],p[1])*6)])}}}
  else if(t===5){atF(o,'bookC',L+.35,.34,1.2,.5);potRow(o,R-.8,.30,3,7)}
  else if(t===2||t===3){atF(o,`crate:${2+floor(H(6)*2)}:2`,L,.30,.46,.36);atF(o,`crate:${1+floor(H(7)*2)}:0`,L+.55,.30,.46,.36);if(H(5)<.4)ab(R)}
  else if(t===8||t===9){if(!lane){for(const a of[-.22*w,.24*w]){const p=atF(o,'cafe:2',a,.72,1.9,.7);if(p)prop('paras:'+(t===8?0:2),p[0],p[1],o.r)}}else potRow(o,L,.30,3,5);ab(R)}
  else{if(H(8)<.6)potRow(o,L,.30,2+floor(H(9)*3),3);if(H(10)<.45)potRow(o,R-.9,.30,3,9)}}
/* 貸し自転車の列。ななめに停めて、歩く人の通り道をあける。せまい歩道では車道ぎわ、広い歩道では建物ぎわ */
function bikesS(){cur='S';for(const[p,n,col,o,w]of BIKS){const c=col==='#2a72b8'?8:7,q=o>1?w-.56:.60,d=q-o,ang=1.12,r=atan2(p.nx,p.nz)+ang,m=round(n*.62),L=[];for(let i=0;i<m;i++){const x=p.x-p.nx*d+p.dx*i*1.02,z=p.z-p.nz*d+p.dz*i*1.02;if(!clr(x,z,.40)){if(L.length)break;continue}L.push([x,z])}if(L.length<2)continue;L.forEach(([x,z],i)=>prop('bikeJ:'+c,x,z,r+(hash2(x,z)-.5)*.14));const a=L[0],b=L[L.length-1];solid((a[0]+b[0])/2,(a[1]+b[1])/2,L.length*1.02,.98,r-ang)}}
/* 商店街の道ばたに停めた電動スクーター（街路樹のあいだ） */
function scootS(){cur='S';for(const e of TOWN.S.edges){if(e.cls!==2||e.r.rb||e.r.add||e.len<30)continue;const[a,b]=inner(e);for(const k of[1,-1])for(let s=a+2.5;s<b-2;s+=4.5){const h=hash2(s*1.7+e.id*3.3,k*5+e.id);if(h>.34)continue;const n=1+floor(h*8.8),r0=1.12*(h<.17?1:-1);let j=0;for(let i=0;i<n;i++){const p=side(e,s+i*.95,k,.57);if(p.bad||s+i*.95>b)break;const r=face1(p)+r0+(hash2(i,s)-.5)*.14;if(!clr(p.x,p.z,.42))break;const c=hash2(s+i*1.3,e.id);prop(`scoot:${floor(c*6)}:${c*7%1<.22?1:c*7%1<.36?2:0}`,p.x,p.z,r);j++}if(j){const m=side(e,s+(j-1)*.475,k,.57);solid(m.x,m.z,j*.95,.94,face1(m))}}}}

function life(){keepS(()=>{portOn=0;/* 港の敷地には、何も足さない */lotsT();NEAR2=1;for(const o of BLD){cur=o.t;if(o.rf){NEAR2=0;cur==='T'?roofT(o):roofD(o);NEAR2=1}/* 屋上は遠くからも見える */if(cur==='T')frontT(o);else if(cur==='L'){if(o.shop!==undefined)shopL(o);else if(o.dx!==undefined)yardL(o)}else if(cur==='D'){if(o.shop!==undefined)shopE(o);else if(o.w<40)govD(o)}}cur='S';NEAR2=0;for(const o of RFS)roofS(o);NEAR2=1;cur='D';mallD();flagsD();bundL();plazaS();bikesS();for(const o of SHS)shopC(o);scootS();cur='B';balL();NEAR2=0;portOn=1})}
