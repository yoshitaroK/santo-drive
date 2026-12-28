/* ---------- 建物のドア（版 5.0） ----------
   3e_props.js の「ひな形」と同じ決まり： 足もとのまん中が原点、+z が道のほう、+x が道から見て右。壁の面が z=0 */
const DOORK=['#16324f','#5e1519','#173a2b','#17191c','#2f4a5c','#5a3a22'];   // ドアの塗料の色
/* はめ板のある戸。x0,x1,y0,y1=戸の四角 z=面 C=縦の板の数 L=横の桟の高さの表 */
function leaf6(g,f,x0,x1,y0,y1,z,k,m,L,C=2){plate(g,rct(x0,y0,x1,y1),z,k,m);const w=x1-x0,s=.105,mid=.085,xs=[];for(let i=0;i<C;i++)xs.push([x0+s+i*((w-s*2+mid)/C),x0+s+i*((w-s*2+mid)/C)+(w-s*2-mid*(C-1))/C]);
  for(const x of[x0+s/2,x1-s/2])sbox(f,x,y0,z+.014,s,y1-y0,.028,k,m,1);for(let i=1;i<C;i++)sbox(f,(xs[i-1][1]+xs[i][0])/2,y0,z+.014,mid,y1-y0,.028,k,m,1);
  for(let j=0;j<L.length;j++){const[a,b]=L[j];for(const[u,v]of xs)sbox(f,(u+v)/2,a,z+.013,v-u,b-a,.026,k,m,0);if(j){const c=L[j-1][1]+.035,d=a-.035;for(const[u,v]of xs)sbox(f,(u+v)/2,c,z+.006,v-u-.07,d-c,.016,k,m,0,.7)}}}
const brass=()=>lin('#b98a3a');
Object.assign(SHAPE,{
/* ロンドン風の玄関。s=0 三角の飾り屋根 1 平らなひさし 2 白い柱（しっくいの家） c=色 */
doorL(g,f,G,s,c){const st=lin(s===2?'#e6e1d6':'#d3cbbb'),k=lin(DOORK[c]),P=Mt.paint,S=Mt.conc,y0=.32,w=.96,yt=y0+2.04,top=2.93;
  // 階段と、道までの敷石
  rbox(g,0,.16,.36,1.74,.16,.72,.012,lin('#c4bdae'),S,{nb:1});rbox(g,0,0,.56,1.74,.16,1.12,.012,lin('#c4bdae'),S,{nb:1});sbox(g,0,0,1.42,1.74,.05,.62,lin('#b9b3a6'),S,1);
  // 石の枠
  for(const x of[-1,1]){sbox(g,x*(w/2+.115),y0,.11,.23,top-y0,.22,st,S,1);sbox(f,x*(w/2+.115),y0,.13,.27,.20,.26,st,S,1);sbox(f,x*(w/2+.115),top-.12,.13,.27,.12,.27,st,S,0)}
  sbox(g,0,top,.12,w+.50,.20,.24,st,S,0);
  if(s===0){const W=w/2+.36,a=[[-W,top+.20],[W,top+.20],[0,top+.52]];plate(g,a,.30,st,S);rim(g,a,.0,.30,st,S);sbox(g,0,top+.17,.18,W*2+.05,.06,.36,st,S,0);tube(f,[[-W-.02,top+.22,.31],[0,top+.545,.31]],.028,st,S,4);tube(f,[[W+.02,top+.22,.31],[0,top+.545,.31]],.028,st,S,4)}
  else{sbox(g,0,top+.20,.24,w+.74,.10,.48,st,S,0);sbox(f,0,top+.16,.20,w+.60,.05,.40,st,S,0);if(s===1)for(const x of[-1,1])sbox(f,x*(w/2+.115),top-.02,.25,.13,.24,.20,st,S,0)}
  // 戸の上の明かり窓（半円の放射状のわく）
  const z=.045,wh=lin('#e8e5dc');plate(g,rct(-w/2,yt+.05,w/2,top),z,lin('#20272c'),Mt.glass);sbox(g,0,yt,z+.03,w,.06,.06,wh,P,0);
  for(let i=1;i<6;i++){const a=i/6*PI;tube(f,[[cos(a)*.10,yt+.07+sin(a)*.09,z+.012],[cos(a)*.46,yt+.07+sin(a)*.44,z+.012]],.009,wh,P,4)}for(const R of[[.10,.09],[.46,.44]])tube(f,Array.from({length:9},(_,i)=>{const a=i/8*PI;return[cos(a)*R[0],yt+.07+sin(a)*R[1],z+.012]}),.012,wh,P,4);
  // 戸と金具
  leaf6(g,f,-w/2,w/2,y0,yt,z,k,P,[[y0,y0+.21],[y0+.72,y0+.88],[y0+1.44,y0+1.54],[yt-.12,yt]]);
  lathe(f,[[.022,0],[.022,.03],[.022,.03],[.045,.05],[.045,.075],[0,.09]],brass(),Mt.chrome,9,{x:0,y:0,z:0});{const n=f.n-1;}
  sbox(f,0,y0+.76,z+.034,.27,.07,.012,brass(),Mt.chrome,0);tube(f,Array.from({length:11},(_,i)=>{const a=i/10*TAU;return[sin(a)*.042,y0+1.36+cos(a)*.048,z+.050]}),.008,brass(),Mt.chrome,5);
  // 壁のランプ
  const lx=-(w/2+.56),ly=2.30;tube(g,[[lx,ly+.02,0],[lx,ly+.02,.13]],.012,lin('#15181a'),P,4);const gl=lin('#ffe9c0');rbox(g,lx,ly-.13,.18,.13,.24,.13,.010,gl,Mt.lamp,{e:1.6,nc:1});sbox(g,lx,ly+.11,.18,.17,.03,.17,lin('#15181a'),P,0);sbox(g,lx,ly-.15,.18,.15,.02,.15,lin('#15181a'),P,0);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])sbox(f,lx+a*.066,ly-.13,.18+b*.066,.012,.24,.012,lin('#15181a'),P,1)},
/* 東京風の家の玄関。s=0 木目の戸 1 アパートの鉄の戸 2 格子の引き戸 c=色 */
doorT(g,f,G,s,c){const P=Mt.paint,S=Mt.conc,fr=lin(s===1?'#8d9294':'#3b332d'),w=s===2?1.66:s===1?.86:.92,sl=s?0:.26,W=w+sl,h=2.12,y0=.16,z=.05,x0=-W/2;
  rbox(g,0,0,.42,W+.62,y0,.84,.014,lin(s===2?'#8f8b84':'#a39a8c'),S,{nb:1});
  for(const x of[-1,1])sbox(g,x*(W/2+.035),y0,.055,.07,h+.07,.11,fr,P,1);sbox(g,0,y0+h,.055,W+.14,.07,.11,fr,P,0);
  if(s===0){const k=lin(['#6b4a30','#3d2c22','#7a5c3e','#4c3a2c'][c]);plate(g,rct(x0,y0,x0+w,y0+h),z,k,Mt.wood);for(let i=1;i<6;i++)sbox(f,x0+w*i/6,y0,z+.003,.008,h,.006,lin('#1c1410'),P,1);
    plate(g,rct(x0+w+.03,y0+.10,x0+W-.02,y0+h-.08),z,lin('#20272c'),Mt.glass);sbox(g,x0+w+.012,y0,z+.02,.04,h,.05,fr,P,1);tube(g,[[x0+w-.10,y0+.72,z+.075],[x0+w-.10,y0+1.42,z+.075]],.013,lin('#c9ccce'),Mt.chrome,6,{cap:3});for(const y of[.78,1.36])tube(f,[[x0+w-.10,y0+y,z],[x0+w-.10,y0+y,z+.075]],.009,lin('#c9ccce'),Mt.chrome,5);for(const y of[.62,1.52])lathe(f,[[.022,0],[.022,.001]],lin('#b4b8ba'),Mt.chrome,8,{x:x0+w-.10,y:y0+y,z:z+.01})}
  else if(s===1){const k=lin(['#7d8f98','#a79a84','#6f7f74','#93877b'][c]);plate(g,rct(x0,y0,x0+w,y0+h),z,k,P);rbox(f,x0+w-.11,y0+.86,z+.02,.07,.20,.030,.008,lin('#b8bcbe'),Mt.chrome,{});lathe(f,[[.030,0],[.034,.03],[.034,.05],[0,.075]],lin('#c0c4c6'),Mt.chrome,8,{x:x0+w-.11,y:y0+.93,z:z+.04});sbox(f,x0+w*.5,y0+.62,z+.006,.30,.075,.012,lin('#9fa4a6'),Mt.chrome,0);lathe(f,[[.012,0],[.012,.001]],lin('#222'),P,6,{x:0,y:y0+1.45,z:z+.004});
    /* となりのメーター箱 */rbox(g,W/2+.42,.42,.06,.46,1.55,.12,.010,lin('#b9bdbd'),P,{nb:1});sbox(f,W/2+.24,1.1,.125,.02,.10,.012,lin('#5a5f61'),P,0);plate(G('pf'),rct(W/2+.32,1.42,W/2+.52,1.76),.123,[1,1,1],0,0,pfuv('meter'))}
  else{const k=lin(['#4a3322','#5a4230','#3a281c','#6a5038'][c]);for(const q of[0,1]){const a=x0+q*(w/2-.02),b=a+w/2+.02,zz=z+(q?.0:.03);plate(g,rct(a,y0,b,y0+h),zz-.018,vec(.56,.55,.50),P,0);for(const x of[a+.03,b-.03])sbox(g,x,y0,zz,.06,h,.035,k,Mt.wood,1);for(const y of[0,.42,h-.07])sbox(g,(a+b)/2,y0+y,zz,b-a,y===.42?.05:.07,.035,k,Mt.wood,1);for(let i=1;i<9;i++)sbox(f,a+.06+(b-a-.12)*i/9,y0+.45,zz-.004,.020,h-.50,.022,k,Mt.wood,1);plate(g,rct(a+.06,y0+.05,b-.06,y0+.43),zz-.006,k,Mt.wood)}sbox(f,x0+w/2-.10,y0+.95,z+.052,.035,.12,.006,lin('#2a2523'),P,0)}
  // ひさし・表札・インターホン・ポスト・明かり
  const cy=y0+h+.20;if(s===2){g.quad([-W/2-.35,cy,.78],[W/2+.35,cy,.78],[W/2+.35,cy+.34,0],[-W/2-.35,cy+.34,0],lin('#3a3f44'),0,0,0,P);sbox(g,0,cy-.05,.40,W+.60,.05,.74,lin('#5a4634'),Mt.wood,0)}else{rbox(g,0,cy,.36,W+.50,.09,.72,.012,lin(s?'#a9aba6':'#4a4642'),P,{});if(!s)plate(f,rct(-.05,cy-.002,.05,cy),.4,lin('#fff'),0)}
  const sx=-(W/2+.24);rbox(g,sx,1.28,.018,.13,.20,.036,.006,lin('#d9dad6'),P,{});sbox(f,sx,1.38,.038,.075,.055,.006,lin('#15181a'),P,0);rbox(f,sx,1.60,.012,.24,.10,.024,.004,lin(s===2?'#6a4b30':'#8c8f8e'),s===2?Mt.wood:P,{});if(s!==1)rbox(g,sx,.86,.075,.30,.24,.15,.012,lin(['#7d1f1c','#c9ccca','#2b3438','#8a6a44'][c]),P,{});
  rbox(g,W/2+.24,2.02,.07,.11,.17,.10,.010,lin('#fff0d2'),Mt.lamp,{e:1.5,nc:1});sbox(g,W/2+.24,2.19,.07,.15,.025,.14,lin('#2a2c2e'),P,0)}});
const vec=(a,b,c)=>[a,b,c];
