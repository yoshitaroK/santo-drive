/* ---------- 東京風の屋上（版 5.3）：階段室・室外機・受水そう・変電設備の箱・煙出し・ダクト・配管・アンテナ、木の家の雨どいと太陽光の板 ----------
   ビルの屋上のふちと階段室の箱は 4_town.js の tokyo() が作り、その場所を o.rf に残す。ここは life() から呼ばれて、乱数 rnd() を使わずに物を足す */
const HCOL=['#cfcdc4','#b3b6b5','#c4b9a9'].map(lin);
const RK=['#dcdcd4','#c9cbc6','#e4e0d2','#b9bdbb'].map(lin);
Object.assign(SHAPE,{
/* ビル用の大きな室外機を n 台ならべた列（正面 +z）。鉄骨の台・前を通る銀色の配管つき */
rfV(g,f,G,n){const W=.94,D=.78,H=1.62,P=1.06,y=.22,st=lin('#8f9695'),m=G('mid'),L=n*P;for(const z of[-.28,.28])sbox(g,0,.08,z,L+.1,.14,.12,st,Mt.galv);for(let i=0;i<=n;i++)sbox(m,(i-n/2)*P*.96,0,0,.24,.09,.9,lin('#a7a49b'),Mt.conc,1);
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*P,a=x-W/2,b=x+W/2,h=D/2;cardQ(G,'vrf',[a,y,h],[b,y,h],[b,y+H,h],[a,y+H,h]);cardQ(G,'vrf',[b,y,-h],[a,y,-h],[a,y+H,-h],[b,y+H,-h]);cardQ(G,'vrf',[b,y,h],[b,y,-h],[b,y+H,-h],[b,y+H,h]);cardQ(G,'vrf',[a,y,-h],[a,y,h],[a,y+H,h],[a,y+H,-h]);cardQ(G,'vrfT',[a,y+H,h],[b,y+H,h],[b,y+H,-h],[a,y+H,-h]);
    lathe(m,[[.36,y+H],[.38,y+H+.10],[.36,y+H+.10],[.34,y+H]],RK[1],Mt.paint,12,{x});for(const u of[-.10,.02])tube(m,[[x+.22+u,y+.12,h],[x+.22+u,y+.12,h+.12],[x+.22+u,.10,h+.22]],.028,lin('#c9ccca'),Mt.galv,5)}
  tube(m,[[-L/2,.10,D/2+.24],[L/2+.3,.10,D/2+.24]],.055,lin('#c4c8c6'),Mt.galv,5,{cap:3});tube(m,[[-L/2+.2,.10,D/2+.38],[L/2+.3,.10,D/2+.38]],.040,lin('#b9bdbb'),Mt.galv,5,{cap:3})},
/* 四角い受水そう（板を組んだ水のタンク）。w×d×h 枚（1枚 1m）。鉄骨の台・はしご・管つき */
rfW(g,f,G,w,d,h){const y=.62,st=lin('#8a918f'),m=G('mid'),X=w/2,Z=d/2;for(const x of[-X+.12,0,X-.12])sbox(g,x,.22,0,.14,.40,d+.1,st,Mt.galv);for(const x of[-X+.12,X-.12])for(const z of[-Z+.2,Z-.2])sbox(g,x,0,z,.34,.24,.34,lin('#a7a49b'),Mt.conc,1);
  const pan=(o,u,v,a,b)=>{for(let i=0;i<a;i++)for(let j=0;j<b;j++){const p=(s,t)=>[0,1,2].map(q=>o[q]+u[q]*s+v[q]*t);cardQ(G,'frp',p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))}};
  pan([-X,y,Z],[1,0,0],[0,1,0],w,h);pan([X,y,-Z],[-1,0,0],[0,1,0],w,h);pan([X,y,Z],[0,0,-1],[0,1,0],d,h);pan([-X,y,-Z],[0,0,1],[0,1,0],d,h);pan([-X,y+h,Z],[1,0,0],[0,0,-1],w,d);
  for(let i=0;i<=w;i++)sbox(m,-X+i,y,Z+.02,.05,h,.05,st,Mt.galv);for(let j=1;j<h;j++)sbox(m,0,y+j-.02,Z+.02,w,.05,.05,st,Mt.galv);lathe(m,[[.32,y+h],[.32,y+h+.10],[.36,y+h+.10],[.30,y+h+.17],[0,y+h+.19]],RK[2],Mt.paint,10,{x:-X+.6,z:0});lathe(m,[[.05,y+h],[.05,y+h+.24],[.11,y+h+.24],[.09,y+h+.34],[0,y+h+.36]],RK[1],Mt.paint,7,{x:X-.35,z:.2});
  for(const s of[-.2,.2])tube(m,[[X-.5+s,.02,Z+.16],[X-.5+s,y+h+.72,Z+.16],[X-.5+s,y+h+.72,Z-.34],[X-.5+s,y+h,Z-.34]],.020,st,Mt.galv,4);for(let i=0;i<(y+h)/.32;i++)tube(f,[[X-.7,.24+i*.32,Z+.16],[X-.3,.24+i*.32,Z+.16]],.012,st,Mt.galv,4);
  tube(m,[[-X-.12,.02,-Z+.4],[-X-.12,y+h-.3,-Z+.4],[-X+.02,y+h-.3,-Z+.4]],.045,lin('#9aa7ad'),Mt.paint,5);tube(m,[[-X+.4,y+.05,Z+.02],[-X+.4,y+.05,Z+.24],[-X+.4,.05,Z+.24]],.045,lin('#4f7f9a'),Mt.paint,5)},
/* 丸い高架水そう。4本足 */
rfR(g,f,G,c){const k=[lin('#e6e2d3'),lin('#dfe6ea'),lin('#cfd6c9')][c||0],st=lin('#7f8785'),m=G('mid'),y=.62,R=1.02,H=1.62;for(const[x,z]of[[-.72,-.72],[.72,-.72],[.72,.72],[-.72,.72]])tube(g,[[x,0,z],[x*.95,y,z*.95]],.055,st,Mt.galv,4,{o:.5});for(const s of[-1,1]){sbox(g,0,y-.06,s*.70,1.66,.10,.10,st,Mt.galv);sbox(g,s*.70,y-.06,0,.10,.10,1.66,st,Mt.galv)}
  lathe(g,[[R*.9,y+.02],[R,y+.10],[R,y+H],[R*.93,y+H+.13],[R*.62,y+H+.28],[.26,y+H+.36]],k,Mt.paint,12);lathe(g,[[.26,y+H+.34],[.27,y+H+.48],[0,y+H+.53]],k,Mt.paint,6);for(let i=0;i<3;i++){const a=y+.18+i*.46;lathe(m,[[R,a],[R*1.024,a+.03],[R*1.024,a+.09],[R,a+.12]],k,Mt.paint,12)}
  for(const s of[-.17,.17])tube(m,[[s,.02,R+.12],[s,y+H+.5,R+.12],[s,y+H+.62,R-.16],[s,y+H+.25,R-.34]],.017,st,Mt.galv,4);for(let i=0;i<7;i++)tube(f,[[-.17,.26+i*.31,R+.12],[.17,.26+i*.31,R+.12]],.011,st,Mt.galv,4);
  tube(m,[[-.4,y,-.3],[-.4,.12,-.3],[-1.3,.12,-.3]],.045,lin('#9aa7ad'),Mt.paint,5);tube(m,[[.5,y,-.4],[.5,.05,-.4]],.045,lin('#4f7f9a'),Mt.paint,5)},
/* 変電設備の箱（キュービクル）。低い金あみのさくの中 */
rfC(g,f,G){const w=2.3,d=1.15,h=2.0,y=.18,X=w/2,Z=d/2,k=lin('#d0cbb8');sbox(g,0,0,0,w+.3,y,d+.3,lin('#a9a69c'),Mt.conc,1);cardQ(G,'cub',[-X,y,Z],[X,y,Z],[X,y+h,Z],[-X,y+h,Z]);cardQ(G,'cub',[X,y,-Z],[-X,y,-Z],[-X,y+h,-Z],[X,y+h,-Z]);for(const s of[-1,1])cardQ(G,'cub',[s*X,y,s*Z],[s*X,y,-s*Z],[s*X,y+h,-s*Z],[s*X,y+h,s*Z],0,[.96,.96,.95]);
  sbox(g,0,y+h,0,w+.14,.09,d+.16,k,Mt.paint);sbox(g,-.5,y+h+.09,0,.62,.17,.62,k,Mt.paint,1);const q=1.0;for(const[a,b]of[[[-X-q,Z+q],[X+q,Z+q]],[[X+q,Z+q],[X+q,-Z-.25]],[[-X-q,-Z-.25],[-X-q,Z+q]]]){const l=hypot(b[0]-a[0],b[1]-a[1]);for(const t of[0,.5,1])tube(g,[[lerp(a[0],b[0],t),0,lerp(a[1],b[1],t)],[lerp(a[0],b[0],t),1.22,lerp(a[1],b[1],t)]],.022,lin('#98a09e'),Mt.galv,4);G('rail').quad([a[0],.08,a[1]],[b[0],.08,b[1]],[b[0],1.2,b[1]],[a[0],1.2,a[1]],lin('#8f9896'),[0,0,l,1.12],3,1.12)}
  tube(G('mid'),[[X+.02,.45,-.2],[X+.6,.45,-.2],[X+.6,.10,-.2],[X+1.9,.10,-.2]],.045,lin('#b4b9b7'),Mt.galv,5)},
/* アメリカ風の、箱形の大きな空調機（正面 +z） */
rfU(g,f,G,c){const k=RK[c%4],w=3.0,d=1.9,h=1.42,y=.32,X=w/2,Z=d/2,m=G('mid');sbox(g,0,0,0,w-.2,y,d-.2,lin('#7f8583'),Mt.galv,1);sbox(g,0,y,0,w,h,d,k,Mt.paint,1);for(const x of[-.72,.42])cardQ(G,'vrfT',[x-.52,y+h+.02,.52],[x+.52,y+h+.02,.52],[x+.52,y+h+.02,-.52],[x-.52,y+h+.02,-.52]);
  for(const s of[1,-1]){cardQ(G,'louv',[-s*1.36,y+.12,s*(Z+.012)],[-s*.10,y+.12,s*(Z+.012)],[-s*.10,y+h-.14,s*(Z+.012)],[-s*1.36,y+h-.14,s*(Z+.012)]);sbox(m,s*.72,y+.10,s*(Z+.01),.03,h-.2,.02,lin('#8e918d'),Mt.paint)}
  {const a=y+.35,b=y+h-.05,x=X+.62,q=[[X,b,Z-.1],[X,b,-Z+.1],[x,a+.25,-Z+.1],[x,a+.25,Z-.1]];g.quad(q[3],q[2],q[1],q[0],k,0,0,Mt.paint);g.tri([X,a,Z-.1],[x,a+.25,Z-.1],[X,b,Z-.1],k,0,Mt.paint);g.tri([x,a+.25,-Z+.1],[X,a,-Z+.1],[X,b,-Z+.1],k,0,Mt.paint)}
  tube(m,[[-X,.55,.3],[-X-.35,.55,.3],[-X-.35,.10,.3],[-X-2.2,.10,.3]],.04,lin('#c0a23a'),Mt.paint,5)},
/* 高いビルの冷却塔 */
rfK(g,f,G){const W=1.6,H=2.7,y=.55,k=RK[1],m=G('mid'),st=lin('#8a918f');for(const s of[-1,1])sbox(g,s*(W-.2),0,0,.24,y,W*2,st,Mt.galv,1);for(let i=0;i<4;i++){const a=i*PI/2,c=cos(a),s=sin(a),q=(u,v)=>[u*c+W*s,v,-u*s+W*c];for(let x=0;x<2;x++)for(let j=0;j<2;j++)cardQ(G,'louv',q(-W+x*W,y+j*H/2),q(-W+(x+1)*W,y+j*H/2),q(-W+(x+1)*W,y+(j+1)*H/2),q(-W+x*W,y+(j+1)*H/2))}
  sbox(g,0,y+H,0,W*2+.1,.14,W*2+.1,k,Mt.paint,1);cardQ(G,'vrfT',[-1.3,y+H+.30,1.3],[1.3,y+H+.30,1.3],[1.3,y+H+.30,-1.3],[-1.3,y+H+.30,-1.3]);sbox(g,0,y+H+.14,0,2.6,.15,2.6,k,Mt.paint,1);lathe(m,[[.96,y+H+.30],[1.0,y+H+.62],[.95,y+H+.62],[.92,y+H+.30]],k,Mt.paint,14);
  for(const s of[-.2,.2])tube(m,[[W+.12,.1,s],[W+.12,y+H+1.1,s],[W-.3,y+H+1.1,s],[W-.3,y+H+.2,s]],.018,st,Mt.galv,4);tube(m,[[-.5,y+.1,W],[-.5,y+.1,W+.5],[-.5,.12,W+.7],[-2.6,.12,W+.7]],.11,lin('#7f9aa6'),Mt.paint,6)},
/* 窓そうじのゴンドラをつるす機械。レールの上を走る。腕は +z（外）へ */
rfG(g,f,G){const w=lin('#d8dbd8'),y=lin('#d9a21c'),st=lin('#8a918f'),m=G('mid');for(const z of[-.7,.7])sbox(g,0,.12,z,7.4,.16,.14,st,Mt.galv,1);sbox(g,0,.42,0,2.3,.95,1.7,w,Mt.paint);sbox(g,0,1.37,0,.75,1.25,.75,y,Mt.paint,1);tube(g,[[0,2.35,-2.1],[0,2.55,0],[0,3.35,4.7]],[.20,.22,.13],w,Mt.paint,4,{o:.5,cap:3});sbox(g,0,1.95,-2.35,1.1,.75,.7,st,Mt.galv);sbox(g,0,3.25,4.6,2.1,.14,.14,y,Mt.paint);
  for(const x of[-1,1]){tube(m,[[x,3.25,4.6],[x,2.6,4.6]],.012,st,Mt.galv,3);for(const z of[-.7,.7])lathe(m,[[.17,.26],[.17,.42]],st,Mt.galv,7,{x:x*.95,z})}tube(m,[[0,2.55,0],[0,3.1,.9],[0,3.35,4.7]],.02,st,Mt.galv,3)},
/* ヘリポート：円い台と H の字 */
rfQ(g,f,G){const k=lin('#56655e'),w=lin('#e6e6df'),st=lin('#8a918f'),n=22,m=G('mid');lathe(g,[[5.0,.55],[5.2,.60],[5.2,.86],[5.2,.86],[0,.86]],k,Mt.conc,n);const ring=(a,b)=>{const s=g.n;for(let i=0;i<=n;i++){const t=i/n*TAU;g.v(sin(t)*b,.875,cos(t)*b,0,1,0,0,0,w,0,Mt.paint);g.v(sin(t)*a,.875,cos(t)*a,0,1,0,0,0,w,0,Mt.paint);if(i){const q=s+i*2;g.I.push(q-2,q,q-1,q,q+1,q-1)}}};ring(4.15,4.5);for(const[x,z,a,b]of[[-1.15,0,.5,3.6],[1.15,0,.5,3.6],[0,0,1.9,.5]])g.quad([x-a/2,.875,z+b/2],[x+a/2,.875,z+b/2],[x+a/2,.875,z-b/2],[x-a/2,.875,z-b/2],w,0,0,Mt.paint);
  for(let i=0;i<6;i++){const a=i/6*TAU;tube(g,[[sin(a)*4,0,cos(a)*4],[sin(a)*4.4,.6,cos(a)*4.4]],.10,st,Mt.galv,4)}for(let i=0;i<11;i++){const a=i/11*TAU;lathe(m,[[.07,.86],[.07,.98],[0,1.0]],lin('#7dffb0'),Mt.lamp,6,{x:sin(a)*4.95,z:cos(a)*4.95,e:.7})}},
/* 天窓：低いガラスの三角屋根。w×d */
rfS(g,f,G,w,d){const X=w/2,Z=d/2,y=.45,t=y+.75,c=lin('#aeb4b2'),k=lin('#5f7680'),m=Mt.glass;sbox(g,0,0,0,w+.2,y,d+.2,c,Mt.paint,1);const r=max(0,X-Z*.9),A=[-X,y,Z],B1=[X,y,Z],C=[X,y,-Z],D1=[-X,y,-Z],E=[-r,t,0],F=[r,t,0];g.quad(A,B1,F,E,k,0,0,m);g.quad(C,D1,E,F,k,0,0,m);g.tri(B1,C,F,k,0,m);g.tri(D1,A,E,k,0,m);
  for(const p of[[E,F],[A,E],[B1,F],[C,F],[D1,E]])tube(g,p,.035,c,Mt.paint,3);const n=max(1,round(w/1.1));for(let i=1;i<n;i++){const x=lerp(-X,X,i/n),u=clamp(x,-r,r);for(const s of[1,-1])tube(G('mid'),[[x,y,s*Z],[u,t,0]],.022,c,Mt.paint,3)}},
/* きのこ形の換気口 */
rfM(g,f,G,c){const k=RK[c%4];lathe(G('mid'),[[.13,0],[.13,.35],[.27,.36],[.27,.43],[.16,.54],[0,.58]],k,Mt.galv,6)},
/* 排気のダクト：箱から出て、上を向いた四角い筒 */
rfD(g,f,G,c){const k=lin('#b2b8b6'),m=G('mid');sbox(g,0,.12,-.35,.92,.78,.92,RK[c%4],Mt.paint);for(const x of[-.38,.38])sbox(g,x,0,-.35,.10,.12,1.0,lin('#8f9695'),Mt.galv,1);tube(g,[[0,.52,.10],[0,.52,.62],[0,.66,.90],[0,.94,1.04],[0,1.72,1.04]],[.30,.30,.30,.30,.30],k,Mt.galv,4,{o:.5});tube(g,[[0,1.70,1.04],[0,1.78,1.04]],.34,k,Mt.galv,4,{o:.5});cardQ(G,'louv',[-.40,.18,-.82],[-.40,.18,.10],[-.40,.84,.10],[-.40,.84,-.82].map(v=>v));cardQ(G,'louv',[-.24,1.785,1.28],[.24,1.785,1.28],[.24,1.785,.80],[-.24,1.785,.80]);for(const y of[1.05,1.4])sbox(m,0,y,1.04,.47,.03,.47,k,Mt.galv);sbox(m,0,0,1.04,.06,1.0,.06,lin('#8f9695'),Mt.galv,1)},
/* 階段室（3.4×2.8×3.6 の箱）の飾り：屋根のふち、鉄の戸、灯り、空気の口、雨どい、はしご */
rfH(g,f,G,c,W=1.7,D=1.8,H=2.8){const m=G('mid'),X=W-1.15,k=HCOL[c%3],gv=lin('#8f9695');
  sbox(g,X,0,D+.02,1.12,.10,.40,lin('#a7a49b'),Mt.conc,1);cardQ(G,'dorR',[X-.46,.10,D+.03],[X+.46,.10,D+.03],[X+.46,2.08,D+.03],[X-.46,2.08,D+.03]);sbox(g,X,2.14,D+.30,1.24,.06,.62,k,Mt.conc);sbox(m,X,2.24,D+.05,.26,.10,.10,lin('#f0ede2'),Mt.paint,0);if(W>1.5)cardQ(G,'louv',[-1.25,1.55,D+.02],[-.55,1.55,D+.02],[-.55,2.05,D+.02],[-1.25,2.05,D+.02]);cardQ(G,'louv',[W+.02,1.7,.45],[W+.02,1.7,-.45],[W+.02,2.2,-.45],[W+.02,2.2,.45]);
  tube(m,[[-W-.07,H,D-.25],[-W-.07,.12,D-.25],[-W-.35,.05,D-.25]],.045,gv,Mt.galv,5);const Z=-D+.48;for(const z of[Z,Z+.4])tube(m,[[W+.14,.3,z],[W+.14,H+.95,z],[W-.30,H+.95,z],[W-.30,H+.18,z]],.018,gv,Mt.galv,4);for(let i=0;i<9;i++)tube(f,[[W+.14,.42+i*.30,Z],[W+.14,.42+i*.30,Z+.4]],.011,gv,Mt.galv,4)},
/* 高いビルの角の、赤い灯り */
rfB(g,f,G){const k=lin('#8f9695');tube(g,[[0,0,0],[0,1.45,0]],.035,k,Mt.galv,4);lathe(g,[[.05,1.45],[.09,1.48],[.09,1.62],[.05,1.68],[0,1.69]],lin('#c81a12'),Mt.lamp,8,{e:.8})},
/* テレビのアンテナ。h=柱の高さ */
rfA(g,f,G,h){const k=lin('#a9aeae'),m=G('mid');tube(g,[[0,0,0],[0,h,0]],.022,k,Mt.galv,4);tube(m,[[0,h-.18,-.55],[0,h-.18,.85]],.012,k,Mt.galv,4);for(let i=0;i<8;i++){const z=-.5+i*.18,l=.30-.018*i;tube(f,[[-l,h-.18,z],[l,h-.18,z]],.006,k,Mt.galv,3)}lathe(m,[[0,0],[.10,.02],[.19,.06],[.24,.12]].map(p=>[p[0],h-.75+p[1]]),lin('#dfe2e0'),Mt.paint,9,{x:.16});for(const a of[0,2.1,4.2])tube(m,[[0,h*.62,0],[cos(a)*1.0,0,sin(a)*1.0]],.005,k,Mt.galv,3)},
/* 屋上の物干し。c=タオルの色 */
rfL(g,f,G,c){const st=lin('#b4b9b8'),m=G('mid'),K=['#f2f0ea','#7fa8c9','#e8b7b0','#e9d79a','#a9c6a1','#d9dfe6'].map(lin);for(const x of[-1.35,1.35]){sbox(g,x,0,0,.34,.16,.34,lin('#a7a49b'),Mt.conc,1);tube(g,[[x,.1,0],[x,1.72,0]],.022,st,Mt.galv,4);tube(m,[[x,1.62,-.42],[x,1.62,.42]],.014,st,Mt.galv,4)}for(const z of[-.36,.36])tube(m,[[-1.6,1.64,z],[1.6,1.64,z]],.013,st,Mt.chrome,4);
  for(let i=0;i<7;i++){const z=i<4?-.36:.36,x=-1.05+(i%4)*.66+(i>3?.2:0),w=.46+.10*hash2(i,c),h=.55+.45*hash2(i+3,c),k=K[floor(hash2(i+7,c)*6)],s=.05*sin(i*2.3+c);for(const b of[0,1])g.quad(...(b?[[x+w/2,1.63-h,z+s],[x-w/2,1.63-h,z+s],[x-w/2,1.65,z],[x+w/2,1.65,z]]:[[x-w/2,1.63-h,z+s],[x+w/2,1.63-h,z+s],[x+w/2,1.65,z],[x-w/2,1.65,z]]),k)}}
});
/* ---- 屋上に物を置く ----
   o.rf： 1=階段室のある大きなビル 2=そこに水のタンクも 3=小さなビル 4=木の家（4_town.js の tokyo() が入れる）。a=建物の横、b=奥から正面へ、y=屋上からの高さ */
const DECK=['#4b695a','#757b79','#587068','#82837d','#6d5b50','#565a5c','#676a6c','#45474a'].map(lin);   // 防水の色（緑・灰・茶。うしろの3つは、つぎ目のあるシート）
function roofT(o){const{w,d,h,r,rf}=o;if(!rf)return;const W=w/2,D=d/2,c=cos(r),s=sin(r),H=i=>hash2(o.x*1.7+i*5.3,o.z-i*2.9),P=(a,b,y=0)=>[o.x+a*c+b*s,h+y,o.z-a*s+b*c],at=(k,a,b,q=0,y=0)=>prop(k,o.x+a*c+b*s,o.z-a*s+b*c,r+q,{y:h+y,np:1});
  if(rf===4)return eaveT(o,W,D,P,H);
  const bb=o.bb?1.5:0,k=floor(H(1)*4);
  if(rf<3){const sa=-w*.2,sb=-d*.22,L=sb+1.8,R=sa+1.7;{const c=floor(H(2)*3);at('rfH:'+c,sa,sb);hutT(o,P,sa,sb,3.4,3.6,2.8,HCOL[c])}
    if(rf===2)H(3)<.62?at('rfR:'+floor(H(4)*3),sa,sb,0,2.98):at('rfW:2:2:'+(H(4)<.5?1:2),sa,sb,0,2.98);else at('rfA:3.4',sa-1.1,sb-1.2,H(5)*6,2.98);
    // 室外機の列（右がわ。前を、まん中の通り道へ向ける）
    const n=min(5,floor((d-2.8-bb)/1.06))-floor(H(6)*2),a0=W-.95;if(n>0){at('rfV:'+n,a0,-D+1.2+n*.53,-PI/2);if(a0-2.9>R+.9&&H(7)<.6&&n>1)at('rfV:'+(n-1),a0-2.7,-D+1.2+(n-1)*.53,-PI/2);
      const g=B('prop',o.x,o.z),z=-D+1.2+n*1.06+.3,q=lin('#c0c5c3');if(z<D-.8-bb)for(const u of[0,.16])tube(g,[P(a0-.63-u,z-.3,.10),P(a0-.63-u,min(z,L-.4),.10),P(R+.02,min(z,L-.4),.10)],.05,q,Mt.galv,4)}
    // 階段室の前の広い所
    const f0=L+1.3,f1=D-.8-bb,F=f1-f0;if(F>2.6&&w>10.5&&H(8)<.62)at('rfC',-W+2.6,f0+F*.45+.2,0);else if(F>2.2&&rf===1&&w>8)at('rfW:3:2:2',-W+2.4,f0+F*.5);else if(F>2&&H(9)<.7)at('rfD:'+k,-W+1.4,f0+F*.4);
    if(F>1.4)for(let i=0;i<2+floor(H(10)*3);i++)at('rfM:'+k,W*.05+i*.95-.6,f1-.5-(i%2)*.7);if(H(11)<.5)at('rfA:2.8',-W+.7,-D+.7,H(12)*6);if(h>30)at('rfB',W-.4,D-.4);if(o.bb)boardF(o,P,W,D);return}
  // 小さなビル
  const n=o.house?1+floor(H(3)*2):2+floor(H(3)*3);for(let i=0;i<n;i++)if(-W+1.1+i*1.05<W-.8)at('acU:0',-W+1.1+i*1.05,-D+.85);
  if(w>6&&d>7.5&&h>9){const a=W-1.9,b=-D+1.9;const c=floor(H(2)*3);at('rfH:'+c+':1.2:1.3:2.45',a,b);hutT(o,P,a,b,2.4,2.6,2.45,HCOL[c],1);if(H(4)<.35)at('rfR:'+floor(H(5)*3),a,b,0,2.63)}
  if(o.house&&w>5.4&&H(6)<.7)at('rfL:'+floor(H(7)*9),min(0,W-2.2),D-1.7);else if(H(6)<.6&&d>7)at('rfD:'+k,-W+1.5,.6);
  if(H(8)<.7)at('rfA:'+(H(8)<.35?2.4:3),-W+.6,D-.6,H(9)*6);for(let i=0;i<1+floor(H(10)*2);i++)at('rfM:'+k,W-.8-i*.8,D-.9)}
/* 階段室の箱と、屋根のふち（壁と同じコンクリート）。box=0 なら、箱は 4_town.js が作ってある */
function hutT(o,P,a,b,w,d,h,k,box){const S=MTG(B('solid',o.x,o.z),'conc'),q=P(a,b);if(box)S.box(q[0],o.h,q[2],w,h,d,o.r,k,{ao:.8});S.box(q[0],o.h+h-.02,q[2],w+.36,.20,d+.36,o.r,k,{b:1});MTG(S)}
/* 屋上の大きな看板の、裏の鉄骨 */
function boardF(o,P,W,D){const g=B('prop',o.x,o.z),bw=min(o.w*.9,12)/2,bh=min(o.w*.45,6),k=lin('#6b7275'),b=D-1.02,b2=max(D-2.5,-D+1),n=max(2,round(bw/1.6)),y1=1.6+bh;for(let i=0;i<=n;i++){const a=lerp(-bw+.15,bw-.15,i/n);tube(g,[P(a,b,0),P(a,b,y1)],.055,k,Mt.galv,4,{o:.5});tube(g,[P(a,b2,.02),P(a,b,1.5+bh*.72)],.045,k,Mt.galv,4,{o:.5});tube(g,[P(a,b2,.02),P(a,b,1.6)],.035,k,Mt.galv,4,{o:.5})}
  for(const y of[1.62,1.6+bh*.5,y1-.05])tube(g,[P(-bw,b,y),P(bw,b,y)],.045,k,Mt.galv,4,{o:.5});for(let i=0;i<n;i++){const a=lerp(-bw+.15,bw-.15,i/n),a2=lerp(-bw+.15,bw-.15,(i+1)/n);tube(g,[P(a,b,i%2?y1:1.6),P(a2,b,i%2?1.6:y1)],.026,k,Mt.galv,3)}}
/* 木の家：のきの裏・鼻かくし・雨どい・たてどい・破風の板・むねの瓦・太陽光の板・アンテナ（屋根の形は 4_town.js の gable と同じ：のきの出 .6、むねの高さ 2.1） */
function eaveT(o,W,D,P,H){const g=B('prop',o.x,o.z),E=D+.6,y=-.15,wood=lin(['#e8e4d8','#4a3629','#5a5f63','#d5cdbb'][floor(H(1)*4)]),gt=lin(['#efece2','#4b3a30','#3c4245'][floor(H(2)*3)]),tl=lin(['#39434d','#42403d','#3d3029'][floor(H(3)*3)]),m=Mt.paint,sl=(E-0)/hypot(E,2.25),
  bar=(p,q,hh,t,nx,k)=>{/* 長い板：p,q=上のふちの両はし hh=高さ t=厚み nx=外向き */const u=v=>[v[0]+nx[0]*t,v[1],v[2]+nx[2]*t],dn=v=>[v[0],v[1]-hh,v[2]],a=u(p),b=u(q);g.quad(dn(a),dn(b),b,a,k,0,0,m);g.quad(dn(q),dn(p),p,q,k,0,0,m);g.quad(dn(p),dn(q),dn(b),dn(a),k,0,0,m);g.quad(a,b,q,p,k,0,0,m)};
  const f=P(0,1),e=P(0,0),nb=[f[0]-e[0],0,f[2]-e[2]],r1=P(1,0),na=[r1[0]-e[0],0,r1[2]-e[2]],neg=v=>v.map(t=>-t);
  for(const s of[1,-1]){const n=s>0?nb:neg(nb),A=P(-W*s,E*s,y+.05),C=P(W*s,E*s,y+.05);bar(A,C,.17,.03,n,wood);
    g.quad(P(W*s,E*s,y-.10),P(-W*s,E*s,y-.10),P(-W*s,D*s,y-.10),P(W*s,D*s,y-.10),wood.map(v=>v*.86),0,0,m);   // のきの裏
    const G0=P(-W-.05,(E+.09)*s,y-.02),G1=P(W+.05,(E+.09)*s,y-.05);tube(g,[G0,G1],.055,gt,m,5,{cap:3});
    const X=s*(H(4+s)<.5?W-.25:-W+.25);tube(g,[P(X,(E+.09)*s,y-.05),P(X,(E+.05)*s,y-.18),P(X,(D+.06)*s,y-.55),P(X,(D+.06)*s,.12-o.h)],.036,gt,m,5);
    // 破風の板（両わき）
    for(const t of[1,-1]){const a=P(W*t,E*s,y+.06),b=P(W*t,0,2.16),q=t>0?na:neg(na);s*t>0?bar(a,b,.20,.035,q,wood):bar(b,a,.20,.035,q,wood)}}
  // むねの瓦
  tube(g,[P(-W-.05,0,2.13),P(W+.05,0,2.13)],.10,tl,m,6,{cap:3});tube(g,[P(-W-.02,0,2.05),P(W+.02,0,2.05)],.16,tl,m,6,{cap:3});for(const t of[-1,1])tube(g,[P(t*(W-.02),0,2.05),P(t*(W+.10),0,2.12),P(t*(W+.10),0,2.42)],[.13,.13,.05],tl,m,5,{cap:2});
  if(H(8)<.6)prop('rfA:'+(H(8)<.3?2:2.6),...(()=>{const p=P((H(9)-.5)*W,0);return[p[0],p[2]]})(),H(9)*6,{y:o.h+2.1,np:1});
  if(H(10)<.24){const s=cos(o.r)>0?1:-1,q=(a,t)=>{const b=E*(1-t),yy=y+t*2.25;return P(a*s,b*s,yy+.10)},nc=max(2,floor((o.w-.8)/1.05)),L=hypot(E,2.25),t0=.16,dt=1.55/L;for(let i=0;i<nc;i++)for(let j=0;j<floor((1-t0-.08)/dt);j++){const a=(i-nc/2)*1.05;B('pf',o.x,o.z).quad(q(a+.02,t0+j*dt),q(a+1.03,t0+j*dt),q(a+1.03,t0+j*dt+dt*.97),q(a+.02,t0+j*dt+dt*.97),[1,1,1],pfuv('sol'),0)}}}
/* ---- DC風の屋上（o.rf 5=役所 6=店のビル） ---- */
const roofP=(o,h)=>{const c=cos(o.r),s=sin(o.r),P=(a,b,y=0)=>[o.x+a*c+b*s,h+y,o.z-a*s+b*c];return[P,(k,a,b,q=0,y=0)=>prop(k,o.x+a*c+b*s,o.z-a*s+b*c,o.r+q,{y:h+y,np:1})]};
function roofD(o){const{w,d}=o,W=w/2,D=d/2,h=o.h+(o.rf===5?1.93:.82),[P,at]=roofP(o,h),H=i=>hash2(o.x*1.3+i*4.7,o.z-i*3.3),k=floor(H(1)*4),ho={x:o.x,z:o.z,r:o.r,h},st=lin(['#d9d2c2','#cfc8b8','#c9c6bd'][floor(H(2)*3)]);
  if(w<9){for(const v of[D-1.9,-D+2,-D+3.2])at('rfM:'+k,(v>0?.4:-.5),v);return}   // 細い建物は換気口だけ
  if(o.rf===5){const s=H(3)<.5?1:-1,n=w>29?3:2;at('rfH:0',s*(W-3.6),-D+3.6);hutT(ho,P,s*(W-3.6),-D+3.6,3.4,3.6,2.8,st,1);for(let i=0;i<n;i++)at('rfU:'+k,s*(W-9.2-i*5.4),-D+3.1,H(4)<.5?0:PI);
    if(H(5)<.62)at('rfS:'+(w>27?8:5)+':3',-s*W*.18,D*.30);else at('rfD:'+k,-s*(W-3),D*.2),at('rfU:'+k,s*W*.1,D*.25,PI/2);for(let i=0;i<4;i++)at('rfM:'+k,s*(W-2.2-i*1.9),D-2.2-(i%2)*1.4);if(H(6)<.45)at('rfA:2.6',-s*(W-1.8),-D+2,H(7)*6);
    if(H(8)<.5){const p=P(0,D-1.6);prop('flagP:'+(H(9)<.4?'fgB':'fgA')+':7:1.8',p[0],p[2],.55,{y:h,np:1})}return}
  const s=H(3)<.5?1:-1;at('rfU:'+k,s*(W-2.8),-D+2.6);if(H(4)<.5&&d>11)at('rfU:'+k,s*(W-2.8),-D+6.2);if(H(5)<.6){at('rfH:0:1.2:1.3:2.45',-s*(W-2.3),-D+2.6);hutT(ho,P,-s*(W-2.3),-D+2.6,2.4,2.6,2.45,st,1)}
  H(6)<.5?at('rfS:3:2',-s*W*.2,D*.2):at('rfD:'+k,-s*W*.3,D*.1);for(let i=0;i<2+floor(H(7)*2);i++)at('rfM:'+k,s*(W-1.4-i*1.3),D-1.9-(i%2)*.9);if(H(8)<.5)at('rfA:2.4',-s*(W-1.1),D-1.4,H(9)*6)}
/* ---- 上海風の屋上 ---- RFS＝4s_shanghai.js が入れる表 { k:G高いビル P低層部 O古い店 B石の建物, x,z,r,w,d,h } */
const RFS=[];
function roofS(o){const{w,d,h,k}=o,W=w/2,D=d/2,[P,at]=roofP(o,h),H=i=>hash2(o.x*1.3+i*4.7,o.z-i*3.3);
  if(k==='G'){const n=w>22?3:2;for(let i=0;i<n;i++)at('rfK',(i-(n-1)/2)*w*.25,D-3.2);for(const s of[-1,1])if(H(1+s)<.8)at('rfV:'+(w>24?5:4),s*w*.20,-D+2.3);at('rfG',(H(3)<.5?1:-1)*(W-2.2),0,H(3)<.5?PI/2:-PI/2);
    if(!o.mast&&w>19&&H(4)<.6)at('rfQ',0,0,H(5)<.5?0:PI/2,3.85);else if(!o.mast)at('rfD:1',-w*.12,0,0,3.85),at('rfA:3.4',w*.14,d*.1,1,3.85),at('rfM:1',w*.05,-d*.12,0,3.85);
    const lv=(a0,b0,a1,b1)=>{const L=hypot(a1-a0,b1-b0),m=max(1,floor(L/2.2)),g=B('pf',o.x,o.z);for(let i=0;i<m;i++)if(i%3!==2){const t0=(i+.12)/m,t1=(i+.88)/m,q=(t,y)=>P(lerp(a0,a1,t),lerp(b0,b1,t),y);g.quad(q(t0,1.1),q(t1,1.1),q(t1,2.6),q(t0,2.6),[1,1,1],pfuv('louv'),0)}},X=w*.275+.03,Z=d*.25+.03;lv(-X,Z,X,Z);lv(X,Z,X,-Z);lv(X,-Z,-X,-Z);lv(-X,-Z,-X,Z);return}
  if(k==='P'){const T1=RFS.filter(t=>t.k==='G'&&abs(t.x-o.x)<W&&abs(t.z-o.z)<D);let i=0;for(let b=-D+4;b<D-3;b+=6.2)for(let a=-W+4;a<W-3;a+=6.4,i++){const p=P(a,b);if(T1.some(t=>abs(p[0]-t.x)<t.w/2+3.4&&abs(p[2]-t.z)<t.d/2+3.4))continue;const q=H(i);q<.24?at('rfV:4',a,b,q<.12?0:PI,.05):q<.40?at('rfS:4:3',a,b,0,.05):q<.52?at('rfK',a,b,0,.05):q<.66?at('rfU:1',a,b,PI/2,.05):q<.80?at('rfD:'+(i&3),a,b,q*9,.05):at('rfM:1',a,b,0,.05)}return}
  if(k==='O'){at('rfR:1',-W*.42,-D*.35);const a=W*.42,b=-D+2;at('rfH:1:1.2:1.3:2.45',a,b);hutT({x:o.x,z:o.z,r:o.r,h},P,a,b,2.4,2.6,2.45,lin('#a39f94'),1);if(H(1)<.7&&w>6.5)at('rfL:'+floor(H(2)*9),-W*.05,D*.42);for(let i=0;i<2;i++)at('acU:0',-W+1.2+i*1.1,D*.1);if(H(3)<.5)at('rfA:2.4',W-.7,D-.7,H(4)*6);return}
  for(const s of[-1,1]){at('rfV:3',s*W*.66,-D+2.4);if(H(s+2)<.6)at('rfD:1',s*(W-2.2),0,PI);at('rfM:1',s*W*.5,D-2.4)}}
