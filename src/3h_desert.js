/* ============================================================
   3h. バルカ共和国の部品（版 5.2）：ヤシ・草・アカシア・ラクダ・つぼ・じゅうたん・日よけ・店の品物・ランプ・格子窓
   絵：assets/bal.webp（布・格子窓・タイル・看板）、des_c/des_d.webp（砂漠の植物16種類）、palm_b.webp（ヤシの幹）、shop_br/shop_bf.webp（店の中）。形：assets/camel.bin
   町づくりの乱数 rnd() は、版 5.1 までの部品と同じ回数だけ引く（burn）。細かいちがいは、場所から決まる hash2 で出す（町の並びと当たり判定が変わらないように）
   ============================================================ */
const burn=n=>{for(;n--;)rnd()};
/* 絵の中の場所 [左,下,右,上]（1024×1024。dev/make-assets/balatlas.py と合わせる） */
const baR=(x,y,w,h)=>[x/1024,1-(y+h)/1024,(x+w)/1024,1-y/1024];
const BA={rug:i=>baR(i%4*256+7,(i>>2)*384+2,242,380),cush:i=>baR(512+i*128+9,392,110,112),lat:j=>baR(512+j*192+1,513,190,254),tile:baR(897,513,126,254),sign:i=>baR(i%3*342+1,769+(i/3|0)*85,338,82),band:j=>baR(j*512+1,941,510,38),cloth:baR(4,984,1016,36)};
const latH=(j,b)=>{const r=BA.lat(j),m=(r[1]+r[3])/2;return b?[r[0],m,r[2],r[3]]:[r[0],r[1],r[2],m]};
/* 布・絵の面： vM=1 日よけの布（光がすける） 2 格子窓（夜は、すき間から部屋の明かり） 3 タイル。0 はじゅうたんや看板 */
SURF.baz=`vec4 A=texture2D(tA,vU);float md=floor(vM+.5);alb=g2l(A.rgb);float L9=dot(alb,vec3(.3,.6,.1)),d9=texture2D(uDet,vP.xz*1.7+vP.y*vec2(1.3,1.9)).r,d8=texture2D(uNoise,vP.xz*.21+vP.y*.17).r;alb*=vC*(.80+.32*d9)*(.86+.28*d8);ro=.94;spK=.35;ao=mix(.62,1.,smoothstep(.02,.5,vP.y));
if(md==1.){em=alb*vE*uNight*vec3(1.,.72,.42);float b9=-dot(Ng,uSunD);if(b9>.02)em+=alb*alb*uSunC*b9*shadow(vP,-Ng,b9)*.31831*1.1;}
else if(md==2.){float q=1.-smoothstep(.010,.050,L9);em=vec3(1.,.55,.20)*vE*q*uNight;ro=.72;}
else if(md==3.){ro=.24;spK=1.;}
else em=alb*vE*uNight*1.5;`;
/* 布を格子で作る： q(u,v)=場所（表から見て u=左→右、v=下→上） uv=絵の場所の関数 k=色か、色の関数 */
function gridS(g,q,nu,nv,uv,k,e=0,m=0){const b=g.n,P=[],w=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(q(i/nu,j/nv));const at=(i,j)=>P[clamp(j,0,nv)*w+clamp(i,0,nu)];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=at(i,j),n=nr3(cr3(sb3(at(i+1,j),at(i-1,j)),sb3(at(i,j+1),at(i,j-1)))),t=uv(i/nu,j/nv);g.v(p[0],p[1],p[2],n[0],n[1],n[2],t[0],t[1],typeof k==='function'?k(i/nu,j/nv):k,e,m)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*w+i;g.I.push(a,a+1,a+w+1,a,a+w+1,a+w)}}
const uvR=(r,rot)=>rot?(u,v)=>[lerp(r[0],r[2],v),lerp(r[3],r[1],u)]:(u,v)=>[lerp(r[0],r[2],u),lerp(r[1],r[3],v)],WHT=[1,1,1];
const RUGI=c=>max(0,RUGB.indexOf(c));
/* じゅうたん1枚： i=絵の番号 n,m=たてと横に分ける数 rot=横長に使う */
const rugB=(q,i,n=5,rot=0,m=2)=>{const p=q(.5,.5);gridS(B('baz',p[0],p[2]),q,m,n,uvR(BA.rug(i%6),rot),WHT)};
/* 巻いたじゅうたん： a→b=軸 R=太さ */
function rollB(a,b,R,i){const g=B('baz',a[0],a[2]),r=BA.rug(i%6),c=BA.cloth,n=9,d=nr3(sb3(b,a)),X=nr3(cr3(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),Y=cr3(d,X),N=t=>{const C=cos(t),S=sin(t);return[X[0]*C+Y[0]*S,X[1]*C+Y[1]*S,X[2]*C+Y[2]*S]},s0=g.n;
  for(const[p,u]of[[a,0],[b,1]])for(let j=0;j<=n;j++){const q=N(j/n*TAU);g.v(p[0]+q[0]*R,p[1]+q[1]*R,p[2]+q[2]*R,...q,lerp(r[0],r[2],u),lerp(r[1],r[3],.04+.26*j/n),WHT,0,0)}for(let j=0;j<n;j++)g.I.push(s0+j,s0+j+1,s0+n+2+j,s0+j,s0+n+2+j,s0+n+1+j);
  const A=lin('#c9b48a'),D=lin('#4a2a1c');for(const[p,s]of[[a,-1],[b,1]])for(let l=0;l<4;l++){const o=g.n,r0=R*(1-l*.25),r1=R*(.75-l*.25),k=l%2?D:A;for(let j=0;j<=n;j++){const q=N(j/n*TAU);for(const f of[r0,r1])g.v(p[0]+q[0]*f,p[1]+q[1]*f,p[2]+q[2]*f,d[0]*s,d[1]*s,d[2]*s,lerp(c[0],c[2],.1+.02*j),lerp(c[1],c[3],f/R),k,0,0)}for(let j=0;j<n;j++){const v=o+j*2;s>0?g.I.push(v,v+2,v+3,v,v+3,v+1):g.I.push(v,v+3,v+2,v,v+1,v+3)}}}

/* ---------- 植物 ---------- */
/* ナツメヤシ：葉のつけ根のあとが残る幹、弓なりの葉、枯れて垂れた葉、実のふさ */
function palmB(x,z,h,s=1,Y){const y=Y??hB(x,z)-.1,g=B('leafB',x,z),R=i=>hash2(x*1.31+i*7.7,z*1.73-i*3.1),a=rnd()*TAU,l=rr(.3,1.9);burn(39);
  const F=[[0,.40],[.03,.31],[.11,.245],[.28,.215],[.48,.205],[.68,.20],[.84,.21],[.94,.285],[1,.20]],n=8,k0=[.98,.93,.84].map(v=>v*(.85+.3*R(2))),P=t=>[x+cos(a)*l*t*t,y+h*t,z+sin(a)*l*t*t];let pr=-1;
  F.forEach(([t,r],i)=>{const c=P(t),b=g.n,q=lerp(1,.78,t);for(let j=0;j<=n;j++){const A=j/n*TAU,C=cos(A),S=sin(A);g.v(c[0]+C*r*s,c[1],c[2]+S*r*s,C,0,S,j/n,h*t/1.05,[k0[0]*q,k0[1]*q,k0[2]*q],1,0)}if(i)for(let j=0;j<n;j++)g.I.push(pr+j,b+j,b+j+1,pr+j,b+j+1,pr+j+1);pr=b});
  const T0=P(1),fr=(b,L,e0,bd,vA,ro,w,v0,k,ao,dy)=>{const o=[cos(b),0,sin(b)],sd=[-o[2],0,o[0]],B0=g.n,m=5;let r=.13*s,yy=dy;
    for(let j=0;j<=m;j++){const t=j/m,e=e0-bd*Math.pow(t,1.35),C=cos(e),S=sin(e);if(j){const q=e0-bd*Math.pow(t-.5/m,1.35);r+=cos(q)*L/m;yy+=sin(q)*L/m}
      const U0=[-S*o[0],C,-S*o[2]],cr=cos(ro),sr=sin(ro),X=sd.map((v,i)=>v*cr+U0[i]*sr),U=U0.map((v,i)=>v*cr-sd[i]*sr),c=[T0[0]+o[0]*r,T0[1]+yy,T0[2]+o[2]*r],A=lerp(.42,1,Math.pow(t,.6))*ao;
      for(const q of[0,-1,1]){const p=c.map((v,i)=>v+(X[i]*q*cos(vA)+U[i]*abs(q)*sin(vA))*w),N=[0,1,2].map(i=>U[i]*.6+o[i]*.45+X[i]*q*.25+(i===1?.35:0)),z=hypot(...N)||1;g.v(...p,N[0]/z,N[1]/z,N[2]/z,lerp(.004,.996,t),v0+.125+q*.1225,k,A,1)}}
    for(let j=0;j<m;j++){const p=B0+j*3;for(const q of[1,2])q===1?g.I.push(p,p+3,p+4,p,p+4,p+1):g.I.push(p,p+2,p+5,p,p+5,p+3)}};
  const N=32;for(let i=0;i<N;i++){const u=i/(N-1),b=i*2.39996+R(9)*6,f=.88+.24*R(i+200),gr=lerp(1.12,.82,u)*f;fr(b,(3.15+.95*R(i+20))*s*min(1,.66+u*2.4),lerp(1.40,-.34,Math.pow(u,.82))+(R(i+60)-.5)*.24,(.80+.5*R(i+100))*(.62+.55*u),lerp(.66,-.10,u),(R(i+140)-.5)*.8,.355*s,.75,[gr*(1+.10*(R(i+230)-.4)),gr,gr*lerp(.95,.82,u)],1-.28*u,lerp(.12,-.34,u)*s)}
  for(let i=0,m=3+floor(R(5)*4);i<m;i++)fr(i*2.4+R(i+300)*1.5,(1.9+.6*R(i+310))*s,-.75-.55*R(i+320),.55,-.25,(R(i+330)-.5)*.9,.30*s,.5,[1,.94,.84],.72,-.42*s);
  if(R(3)<.62)for(let i=0;i<4;i++){const b=i*1.63+R(4)*6,c=cos(b),d=sin(b),q=.34*s,w=.23*s,t=1.0*s*(.85+.3*R(i+350)),X=T0[0]+c*(q+.16*s),Z=T0[2]+d*(q+.16*s),y0=T0[1]-.30*s-t;for(const f of[0,1])leafCard(g,[X,y0,Z],[-c*.16*s,t,-d*.16*s],f?[c*w*2,0,d*w*2]:[-d*w*2,0,c*w*2],8,.95,.6,()=>[c,.5,d],[1.12,1.02,.92])}
  solid(x,z,.5,.5)}
const DGR=k=>[k[0],k[1],k[2]];
/* 植物の札を数枚まじえて立てる： t=絵の番号 w,h=大きさ n=枚数 */
function cardB(x,y,z,t,w,h,n,k,q=0,m='bushB'){const g=B(m,x,z),a=hash2(x*3.7+q,z)*PI;for(let i=0;i<n;i++){const b=a+i*PI/n,c=cos(b),s=sin(b),f=.9+.2*hash2(i+x,z+q),l=(hash2(z+i,x+q)-.5)*.22*h;leafCard(g,[x-s*w*.06,y,z+c*w*.06],[-s*l,h*f,c*l],[c*w,0,s*w],t,.58,1,(X,Y,Z)=>[(X-x)*.8,h*.8,(Z-z)*.8],k)}}
/* 草むら：乾いた草と低い木。水べ（色を指定したとき）は、アシとパピルス */
function tuftB(x,z,s=1,k='#8a8248'){burn(36);const y=hB(x,z)-.05,h=hash2(x*1.7,z*2.3),v=.85+.3*hash2(z,x);
  if(k!=='#8a8248'){const t=h<.42?9:h<.74?10:11,q=t===11?.72:1;cardB(x,y,z,t,1.15*s*q,(t===11?.72:1.35)*s,3,t===11?[.62*v,.92*v,.42*v]:[v,v*1.04,v*.92]);return}
  h<.30?cardB(x,y,z,12,1.15*s,.92*s,3,[v,v,v]):cardB(x,y,z,11,.95*s,.74*s,3,[v*1.02,v*.98,v*.92])}
/* アカシア：平たい傘の形の木 */
function acaciaB(x,z,s=1){const y=hB(x,z)-.1,g=B('leafB',x,z),R=i=>hash2(x*.91+i*3.3,z*1.17+i*5.9),H=(3.7+.9*R(1))*s,W=(2.7+.9*R(2))*s,k=lin('#6b5238'),a0=R(3)*TAU,m=2+floor(R(4)*2);
  for(let i=0;i<m;i++){const a=a0+i*TAU/m+(R(i+10)-.5)*.6,c=cos(a),d=sin(a),q=(.35+.35*R(i+14))*s,f=[x+c*q,y+H*.48,z+d*q];tube(g,[[x+c*.05,y,z+d*.05],[x+c*q*.35,y+H*.22,z+d*q*.35],f],[.13*s,.10*s,.085*s],k,0,6);
    for(let j=0;j<3;j++){const b=a+(j-1)*.85+(R(i*3+j+20)-.5)*.4,L=W*(.45+.35*R(i*3+j+30));tube(g,[f,[f[0]+cos(b)*L*.45,y+H*.74,f[2]+sin(b)*L*.45],[f[0]+cos(b)*L,y+H*.95,f[2]+sin(b)*L]],[.075*s,.05*s,.022*s],k,0,4)}}
  for(let i=0;i<40;i++){const u=sqrt((i+.5)/40),b=i*2.39996+a0,r=u*W,c=cos(b),d=sin(b),yy=y+H*(1.02-.10*u*u)+(R(i+50)-.5)*.34*s,L=(1.25+.4*R(i+90))*s,e=(R(i+130)-.35)*.55,t=b+(R(i+170)-.5)*1.5,C=cos(t),S=sin(t),w=1.35*s,ro=(R(i+210)-.5)*.6,v=.86+.3*R(i+250);
    leafCard(g,[x+c*r-C*L*.5,yy-L*e*.5,z+d*r-S*L*.5],[C*L,L*e,S*L],[-S*w,w*ro,C*w],13,.62,1,(X,Y,Z)=>[(X-x)*.35,1.5*s,(Z-z)*.35],[v*.98,v,v*.90])}
  solid(x,z,.5*s,.5*s)}
/* 壁にはうブーゲンビリア：q(a,b,y)=壁の面の場所の関数 a=横のまん中 w=はば h=高さ */
function bougB(q,a,w,h,k=WHT){const p=q(a,0,0),g=B('bushB',p[0],p[2]),o=q(a,1,0),nx=o[0]-p[0],nz=o[2]-p[2],R=i=>hash2(p[0]*1.9+i*4.1,p[2]*1.3+i*2.7),y0=p[1],n=round(9+w*h*2.6);
  tube(g,[q(a+.1,.10,.0),q(a-.05,.13,h*.35),q(a+.12*w,.10,h*.75)],[.045,.035,.02],lin('#6b5238'),0,4);
  for(const gr of[1,0])for(let i=0,m=gr?round(n*.62):n;i<m;i++){const t=(i+.5)/m,y=h*((gr?.03:.13)+(gr?.90:.84)*Math.pow(t,gr?1:.72)),sp=w*.5*(.35+.65*sin(PI*min(1,.18+t*.8))),u=(R(i+gr*500)-.5)*2*sp*(gr?1.1:1),L=(gr?.95:.60)+.34*R(i+40),b=(R(i+80)-.5)*1.7,z0=gr?0:.07,c=q(a+u,.05+z0+.10*R(i+120),y),d=q(a+u+sin(b)*L,.14+z0+.18*R(i+160),y+cos(b)*L*.9),e=q(a+u+cos(b)*L*.95,.07+z0+.12*R(i+200),y-sin(b)*L*.9),v=.86+.34*R(i+240);
    leafCard(g,c,sb3(d,c),sb3(e,c),gr?13:14,gr?.5:.72,1,(X,Y,Z)=>[nx+(X-p[0])*.2,.45,nz+(Z-p[2])*.2],gr?[.62*v,.88*v,.50*v]:[k[0]*v*1.12,k[1]*v*(1+.5*R(i+280)),k[2]*v*1.05])}}

/* ---------- ラクダ（assets/camel.bin。作り方は dev/make-assets/camel.py） ---------- */
const CAMG={};
function camelB(x,z,h,s=1,sit=0,k='#b0814e'){if(roadDist(x,z)<1.6)return;const c=RUGI(pick(RUGB)),J=window.CAMEL,q=J[sit?'sit':'stand'],y=hB(x,z)-.02,K=lin(k),C=cos(h),S=sin(h),g=B('solid',x,z),b=g.n;
  const a=CAMG[sit]||(CAMG[sit]=(()=>{const r=new Rd(unpack(J.data,J.size),q.o),n=q.n;return{P:[r.d16(n),r.d16(n),r.d16(n)],N:[r.d16(n),r.d16(n)],I:r.ix(q.t),A:r.u8(n)}})()),W=(X,Y,Z)=>[x+(X*C+Z*S)*s,y+Y*s,z+(Z*C-X*S)*s];
  for(let i=0;i<q.n;i++){let u=a.N[0][i]/2047,v=a.N[1][i]/2047,w=1-abs(u)-abs(v);if(w<0){const t=u;u=(1-abs(v))*(t<0?-1:1);v=(1-abs(t))*(v<0?-1:1)}const l=hypot(u,v,w)||1,A=a.A[i]/128;g.v(...W(a.P[0][i]*q.s,a.P[1][i]*q.s,a.P[2][i]*q.s),(u*C+w*S)/l,v/l,(w*C-u*S)/l,0,0,[K[0]*A,K[1]*A,K[2]*A],0,0)}
  for(const i of a.I)g.I.push(b+i);
  const G=q.rug,m=G.length-1,n=G[0].length-1;gridS(B('baz',x,z),(u,v)=>{const p=G[m-round(v*m)][round(u*n)];return W(p[0],p[1]+.012,p[2])},n,m,uvR(BA.rug([0,1,2,3][c]),1),WHT);
  solid(x,z,1.1*s,2.6*s,h)}

/* ---------- 小物のひな形 ---------- */
const CLB=['#b8321f','#1b6a76','#cf8a1e','#2b4f8a','#7a2f6a','#2f7346','#c9541f','#a8285a'],SPB=['#d8901a','#b8341a','#8a5a1e','#d9c13a','#6a7a2a','#a8401e'],FRB=['#e07a1a','#c8261c','#e8b92a','#6fa032','#8a2a4a','#f0d060'];
const cushS=(Z,x,y,z,s,i,t=.22,ry=0)=>gridS(Z,(u,v)=>{const a=u*2-1,b=v*2-1,e=(1-a*a*a*a)*(1-b*b*b*b),X=(u-.5)*s,Y=v*s*.92,D=.03+.085*e,c=cos(ry),q=sin(ry),B1=Y*sin(-t)+D*cos(t);return[x+X*c+B1*q,y+Y*cos(t)+D*sin(t),z-X*q+B1*c]},4,4,uvR(BA.cush(i%4)),WHT);
Object.assign(SHAPE,{
/* 素焼きのつぼ：0 水がめ 1 背の高いつぼ 2 口の広いはち 3 首の細いかざりつぼ。色は、置くときに掛ける */
potA(g,f,G,t){const S=[[[.12,0],[.21,.09],[.275,.24],[.29,.37],[.25,.51],[.155,.62],[.13,.68],[.185,.75],[.185,.775],[.14,.765]],[[.15,0],[.215,.12],[.268,.34],[.275,.58],[.23,.80],[.16,.91],[.15,.96],[.20,1.0],[.20,1.03],[.15,1.02]],[[.16,0],[.24,.09],[.31,.25],[.33,.37],[.355,.42],[.355,.45],[.305,.445]],[[.10,0],[.12,.03],[.20,.16],[.225,.30],[.175,.44],[.085,.56],[.07,.71],[.12,.82],[.12,.835],[.08,.83]]][t],m=t===3?Mt.paint:Mt.conc,e=S[S.length-1],n=9;
  lathe(g,S,WHT,m,n);lathe(g,[[e[0],e[1]],[e[0]*.9,e[1]-.10],[0,e[1]-.11]].map(p=>p),[.16,.13,.11],Mt.conc,n);
  const b=(r0,y0,r1,y1,k)=>lathe(g,[[r0,y0],[r1,y1]],k,m,n);if(t===0){for(const s of[-1,1])tube(g,[[s*.14,.67,0],[s*.26,.655,0],[s*.30,.56,0],[s*.245,.50,0]],.022,[.9,.9,.9],m,4);b(.283,.40,.268,.455,[.42,.34,.30])}else if(t===1){b(.279,.50,.279,.57,[.42,.34,.30]);b(.262,.67,.245,.735,[1.6,1.5,1.35])}else if(t===3){b(.222,.24,.229,.30,[1.9,1.7,1.3]);b(.228,.32,.215,.36,[.30,.28,.32])}},
/* くだものの木箱（手前に少しかたむけてならべる） */
fruB(g,f,G,c){const k=lin('#a8824c'),W=.66,D=.84,q=z=>.02+(.42-z)*.26,M=G('mid'),K=lin(FRB[c]);for(const s of[-1,1]){tube(g,[[s*W/2,q(.42)+.07,.42],[s*W/2,q(-.42)+.07,-.42]],.075,k,Mt.wood,4,{o:.5})}sbox(g,0,q(.42),.42,W+.05,.13,.025,k,Mt.wood);sbox(g,0,0,-.42,W+.05,q(-.42)+.13,.025,k,Mt.wood);
  g.quad([-W/2,q(.42)+.08,.42],[W/2,q(.42)+.08,.42],[W/2,q(-.42)+.08,-.42],[-W/2,q(-.42)+.08,-.42],[K[0]*.42,K[1]*.42,K[2]*.42],0,0,Mt.conc);
  for(let a=0;a<5;a++)for(let b=0;b<6;b++){const x=(a-2)*.128+(b%2?.03:-.03),z=(b-2.5)*.138,h=hash2(a+c*7,b);M.ball(x,q(z)+.105+(h<.35?.05:0),z,.070+.008*h,[K[0]*(.8+.4*h),K[1]*(.75+.45*hash2(b,a+c)),K[2]],0,.95,2,Mt.paint)}},
/* 香辛料の麻袋：口を巻いて、山もりに */
spiB(g,f,G,c){const b=lin('#a88a5c'),n=12;lathe(g,[[.20,0],[.265,.05],[.28,.18],[.255,.29],[.29,.31],[.295,.345],[.255,.36],[.235,.335]],b,Mt.conc,n);lathe(g,[[.245,.335],[.13,.44],[.035,.505],[0,.51]],lin(SPB[c]),Mt.conc,n)},
/* たたんだ布の山 */
cloB(g,f,G,c){let y=0;for(let i=0;i<6;i++){const h=.045+.02*hash2(i,c),w=.60-.05*hash2(c,i),k=lin(CLB[(c+i*3)%8]),v=.8+.4*hash2(i+3,c);rbox(g,(hash2(i,c+5)-.5)*.05,y,(hash2(c+2,i)-.5)*.05,w,h,.40,h*.42,k.map(q=>q*v),Mt.conc,{nb:1,nc:1});y+=h}},
/* 屋台の台：板と脚、前にたらした布（下に帯もよう） */
tabS(g,f,G,L,c){const k=lin('#7c5a38'),Z=G('baz'),w=x=>.478+.012*sin(x*9)+.008*sin(x*17),nu=max(4,round(L/.17)),r=BA.cloth,b=BA.band(c%2),m=max(1,round(L/2.3));for(let i=0;i<4;i++)sbox(g,0,.645,-.355+i*.237,L,.05,.225,k.map(v=>v*(.86+.09*(i*2%5))),Mt.wood);for(const x of[-L/2+.15,L/2-.15])for(const z of[-.36,.36])sbox(g,x,0,z,.09,.645,.09,k,Mt.wood,1);
  gridS(Z,(u,v)=>{const x=(u-.5)*L;return[x,.10+.605*v,w(x)*(1-.02*v)]},nu,2,(u,v)=>[lerp(r[0],r[2],.05+u*.9),lerp(r[1],r[3],v)],lin(CLB[c]).map(v=>v*.92),0,0);
  for(let i=0;i<m;i++)gridS(Z,(u,v)=>{const x=(-.5+(i+u)/m)*L;return[x,.10+.16*v,w(x)+.007]},max(3,round(nu/m)),1,uvR(b),WHT)},
/* 戸口のランプ（壁の面が原点） */
lanB(g,f,G){const m=Mt.bronze,b=lin('#7a5528'),z=.24;tube(g,[[0,.06,0],[0,.15,.07],[0,.15,.17],[0,.06,z]],.012,b,m,4);lathe(g,[[0,-.40],[.02,-.38],[.075,-.34]],b,m,6,{z});lathe(g,[[.072,-.34],[.108,-.21],[.10,-.09]],lin('#ffa040'),Mt.lamp,6,{z,e:.40});lathe(g,[[.118,-.095],[.105,-.06],[.045,-.02],[.02,.05],[0,.06]],b,m,6,{z});for(let i=0;i<6;i++){const a=i/6*TAU,c=cos(a),s=sin(a);tube(f,[[s*.074,-.34,z+c*.074],[s*.110,-.21,z+c*.110],[s*.103,-.09,z+c*.103]],.006,b,m,3)}},
/* つりランプ（上のはしが原点） */
lanH(g,f,G,c){const m=Mt.bronze,b=lin('#8a6430'),k=lin(['#ffa845','#ff6a38','#4fb0d4','#ffc55c','#8fcc66'][c]);tube(g,[[0,-.30,0],[0,0,0]],.006,b,m,3);lathe(g,[[0,-.73],[.02,-.70],[.055,-.655]],b,m,8);lathe(g,[[.052,-.655],[.125,-.58],[.142,-.50],[.115,-.42],[.07,-.37]],k,Mt.lamp,8,{e:.34});lathe(g,[[.082,-.375],[.06,-.345],[.018,-.30],[0,-.28]],b,m,8);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,C=cos(a),S=sin(a);tube(f,[[.054,-.655],[.128,-.58],[.145,-.50],[.118,-.42],[.074,-.37]].map(p=>[S*p[0],p[1],C*p[0]]),.005,b,m,3)}},
/* 店の看板（板に筆で書いた字） */
bdB(g,f,G,i){const w=2.3,h=.57,k=lin('#4a3220');G('baz').quad([-w/2,0,.05],[w/2,0,.05],[w/2,h,.05],[-w/2,h,.05],WHT,BA.sign(i),.5,0);for(const y of[-.035,h-.015])sbox(g,0,y,.03,w+.10,.05,.075,k,Mt.wood);for(const s of[-1,1])sbox(g,s*(w/2+.02),0,.03,.05,h,.075,k,Mt.wood)},
/* 白いふちの アーチの窓（原点＝窓の下のまん中、壁の面）。l=明かりがついている */
winA(g,f,G,l,j){const n=8,arc=(R,y,b)=>[[R,b],...Array.from({length:n+1},(_,i)=>{const t=i/n*PI;return[cos(t)*R,y+sin(t)*R*1.12]}),[-R,b]],w=.44,y=.98,P=arc(w+.17,y,-.14),Q=arc(w,y,0),k=lin('#efe7d6'),o=lin('#5a3d26');plate(g,P,.030,k,Mt.conc);rim(g,P,-.10,.030,k.map(v=>v*.9),Mt.conc);plate(G('baz'),Q,.036,WHT,2,l?.42:.02,BA.lat(j));tube(g,[...Q.map(p=>[p[0],p[1],.045]),[w,0,.045]],.032,o,Mt.wood,4);sbox(g,0,-.20,.05,1.16,.08,.17,k,Mt.conc)},
/* 白いふちの戸口。a=1：上に、タイルをはった半円の窓 */
dorA(g,f,G,a){const k=lin('#efe7d6'),m=Mt.conc,x0=.73,x1=.95;for(const s of[-1,1])sbox(g,s*(x0+x1)/2,0,-.02,x1-x0,2.50,.12,k,m,1);if(!a){sbox(g,0,2.50,-.02,x1*2,.20,.12,k,m);return}const n=10;for(let i=0;i<n;i++){const p=(R,t)=>[cos(t)*R,2.5+sin(t)*R],t=i/n*PI,u=(i+1)/n*PI,A=p(x0,t),B1=p(x1,t),C=p(x1,u),D=p(x0,u);g.quad([...A,.04],[...B1,.04],[...C,.04],[...D,.04],k,0,0,m);g.quad([...B1,.04],[...B1,-.10],[...C,-.10],[...C,.04],k,0,0,m)}plate(G('baz'),Array.from({length:n+1},(_,i)=>[cos(i/n*PI)*x0,2.5+sin(i/n*PI)*x0]),.012,WHT,3,0,BA.tile)},
/* 木の格子でかこった出窓（壁の面が原点、床の高さ） */
oriB(g,f,G,l){const Z=G('baz'),W=Mt.wood,k=lin('#7a5030'),k2=lin('#5d3b22'),w=1.74,h=2.0,d=.60,e=l?.42:.02;for(const x of[-.66,0,.66])tube(g,[[x,-.62,.0],[x,-.30,.18],[x,-.08,d-.05]],[.045,.06,.05],k2,W,5);sbox(g,0,-.09,d/2,w+.14,.10,d+.12,k2,W);sbox(g,0,h,d/2,w+.24,.09,d+.20,k2,W);sbox(g,0,h+.09,d/2-.04,w+.10,.10,d+.06,k,W);
  for(let i=0;i<4;i++)sbox(g,-w/2+i*w/3,0,d,.07,h,.07,k2,W,1);for(const s of[-1,1])sbox(g,s*w/2,0,.05,.07,h,.07,k2,W,1);sbox(g,0,.60,d+.005,w,.075,.075,k2,W);for(const s of[-1,1])sbox(g,s*(w/2+.005),.60,d/2,.075,.075,d,k2,W);
  const pn=(A,B1)=>{for(const[y0,y1,j,b]of[[.01,.60,0,0],[.67,1.34,1,0],[1.34,2.0,1,1]])Z.quad([A[0],y0,A[1]],[B1[0],y0,B1[1]],[B1[0],y1,B1[1]],[A[0],y1,A[1]],WHT,latH(j,b),e,2)};for(let i=0;i<3;i++)pn([-w/2+i*w/3,d],[-w/2+(i+1)*w/3,d]);pn([-w/2,.03],[-w/2,d]);pn([w/2,d],[w/2,.03])},
/* 壁にかけたじゅうたん（棒のまん中が原点） */
wrB(g,f,G,i){tube(g,[[-.72,0,.07],[.72,0,.07]],.020,lin('#5a3f28'),Mt.wood,5,{cap:3});gridS(G('baz'),(u,v)=>[(u-.5)*1.2,.02-1.78*(1-v),.072+.020*sin(u*8+i*2)*(1-v)],4,3,uvR(BA.rug(i)),WHT)},
/* 屋上のふちにかけて干したじゅうたん（ふちの外の角が原点） */
prB(g,f,G,i){gridS(G('baz'),(u,v)=>{const x=(u-.5)*1.15;return v<.72?[x,-1.02*(1-v/.72),.035+.015*sin(u*9+i)*(1-v)]:v<.86?[x,.03,.0]:[x,.035,-.40]},4,7,uvR(BA.rug(i)),WHT)},
/* 口をしばった麻袋 */
sckB(g,f,G,i){const k=lin(['#a88a5c','#b59a70','#8f7850'][i]),S=[[.19,0],[.275,.07],[.29,.26],[.225,.46],[.08,.54],[.05,.58],[.10,.65],[.06,.67]];lathe(g,S,k,Mt.conc,10);tube(g,ngon(6,.062).map(p=>[p[0],.575,p[1]]).concat([[.062,.575,0]]),.012,lin('#6a5030'),Mt.wood,3)},
/* 編んだかご（ふたつき） */
bskB(g,f,G,i){const A=lin('#b8935a'),D=lin(['#9a2f1e','#1f5f6a','#3a2a1c'][i]),n=10,L=(s,k)=>lathe(g,s,k,Mt.wood,n);L([[.20,0],[.245,.06],[.262,.13]],A);L([[.262,.13],[.272,.20]],D);L([[.272,.20],[.268,.30],[.255,.35]],A);L([[.285,.35],[.285,.375],[.20,.445]],D);L([[.20,.445],[.11,.51]],A);L([[.11,.51],[.035,.555],[.03,.59],[0,.60]],D)},
/* 敷物をかけた長いす（後ろが壁） */
benB(g,f,G,i){const k=lin('#6b4a2e'),Z=G('baz'),L=1.5;for(const x of[-.62,.62])for(const z of[.06,.38])sbox(g,x,0,z,.07,.38,.07,k,Mt.wood,1);sbox(g,0,.38,.22,L,.05,.42,k,Mt.wood);gridS(Z,(u,v)=>{const x=(u-.5)*1.42;return v<.34?[x,.19+.25*v/.34,.445]:[x,.445,lerp(.445,.03,(v-.34)/.66)]},2,6,uvR(BA.rug(i),1),WHT);for(const s of[-1,1])cushS(Z,s*.36,.44,.09,.44,i+(s>0?1:0),.24,s*.06)},
/* 茶器をのせた丸い台と、まわりの丸いす */
teaB(g,f,G,i){const w=lin('#6b4428'),b=lin('#b98a3c'),W=Mt.wood;lathe(g,[[.20,0],[.10,.12],[.12,.27],[.34,.29],[.36,.31],[.36,.335],[0,.336]],w,W,10);lathe(g,[[.27,.337],[.30,.36],[.27,.348],[0,.348]],b,Mt.bronze,12);lathe(g,[[.05,.35],[.085,.40],[.075,.46],[.035,.50],[.04,.51],[.012,.545],[0,.56]],lin('#c9ccd0'),Mt.chrome,8,{x:.02});tube(g,[[.09,.41,0],[.14,.44,0],[.165,.50,0]],[.016,.012,.008],lin('#c9ccd0'),Mt.chrome,4);for(let j=0;j<4;j++){const a=j*1.5+.9;lathe(f,[[.020,.35],[.018,.39],[.027,.425],[0,.41]],lin(['#c86a1e','#a8401a'][j%2]),Mt.paint,6,{x:cos(a)*.19,z:sin(a)*.19})}
  for(let j=0;j<3;j++){const a=j*2.1+i;lathe(g,[[.17,0],[.225,.07],[.235,.17],[.20,.27],[.10,.30],[0,.305]],lin(CLB[(i*2+j)%8]),Mt.conc,9,{x:cos(a)*.72,z:sin(a)*.72})}},
/* 木箱 */
crtB(g,f,G,i){const k=lin(['#a8844e','#8f6d42'][i]),w=.56,h=.36,d=.40;sbox(g,0,.02,0,w-.05,h-.03,d-.05,lin('#2a1e14'),Mt.wood,1);for(const s of[-1,1])for(let j=0;j<3;j++){sbox(g,0,.01+j*.122,s*d/2,w,.095,.02,k.map(v=>v*(.85+.1*((j*2+i)%3))),Mt.wood);sbox(g,s*w/2,.01+j*.122,0,.02,.095,d,k,Mt.wood)}sbox(g,0,h,0,w+.02,.022,d+.02,k,Mt.wood)},
/* 壁に立てかけたはしご（足もとが原点、+z が手前） */
ladB(g,f,G,L){const k=lin('#8a6a44');for(const s of[-1,1])tube(g,[[s*.22,0,.55],[s*.19,L,.06]],.032,k,Mt.wood,5,{cap:2});for(let y=.32;y<L-.1;y+=.33)tube(g,[[-.24,y,lerp(.55,.06,y/L)],[.24,y,lerp(.55,.06,y/L)]],.020,k,Mt.wood,4)},
/* 木の荷車と、つんだスイカ */
cartB(g,f,G){const k=lin('#7a5636'),W=Mt.wood,M=G('mid'),R=.44;for(let i=0;i<5;i++)sbox(g,0,.72,-.40+i*.20,1.75,.045,.185,k.map(v=>v*(.85+.08*(i*2%4))),W);for(const s of[-1,1]){sbox(g,0,.765,s*.50,1.75,.17,.035,k,W);sbox(g,s*.87,.765,0,.035,.17,1.0,k,W);tube(g,[[.80,.70,s*.36],[1.55,.80,s*.34]],.030,k,W,5,{cap:2});tube(g,[[.70,.70,s*.40],[.74,0,s*.40]],.032,k,W,5);
    const c=Array.from({length:15},(_,i)=>{const a=i/14*TAU;return[-.25+cos(a)*R,R+sin(a)*R,s*.60]});tube(g,c,.036,lin('#5a3d26'),W,5);for(let i=0;i<4;i++){const a=i*PI/4;tube(g,[[-.25+cos(a)*R,R+sin(a)*R,s*.60],[-.25-cos(a)*R,R-sin(a)*R,s*.60]],.020,k,W,4)}}tube(g,[[-.25,R,-.64],[-.25,R,.64]],.035,k,W,6,{cap:3});
  for(let i=0;i<24;i++){const l=i<15?0:i<22?1:2,n=i<15?i:i<22?i-15:i-22,c=[5,4,2][l],x=(n%c-(c-1)/2)*.32-.02+l*.03,z=(floor(n/c)-(l?.5:1))*.30,h=hash2(i,3);M.ball(x,.92+l*.21,z,.155,lin(['#2f5a26','#3f6d2c','#274a22'][floor(h*3)]),0,.9,1,Mt.paint)}g.quad([-.8,.90,.44],[.8,.90,.44],[.8,.90,-.44],[-.8,.90,-.44],lin('#22381c'),0,0,Mt.conc)},
/* つぼをならべる木の台 */
jarS(g,f,G){const k=lin('#6b4a2e'),W=Mt.wood;for(const x of[-.60,.60])for(const z of[.06,.44])sbox(g,x,0,z,.06,.44,.06,k,W,1);for(const z of[.07,.43])sbox(g,0,.36,z,1.34,.06,.06,k,W);for(const x of[-.40,.02,.42])sbox(g,x+.18,.36,.25,.05,.05,.42,k,W)}
});

/* つぼ1つ：形は場所から決める */
function potB(x,y,z,s=1,k){k=k||lin(pick(['#a8522e','#b9683a','#8a3f26','#2f6f8a','#c99a5a','#5f8078']));const h=hash2(x*3.1,z*2.3);prop('potA:'+(k[2]>k[0]?3:floor(h*3.6)),x,z,h*TAU,{y,s,k})}
/* 鉢植え：アロエか、低い木 */
function potP(x,y,z,s=1){const h=hash2(x*5.1,z*1.9);prop('potA:2',x,z,h*TAU,{y,s,k:lin(['#a8522e','#b9683a','#2f6f8a','#c99a5a'][floor(h*4)])});h<.45?cardB(x,y+.38*s,z,15,.80*s,.72*s,3,WHT,1):cardB(x,y+.38*s,z,h<.75?14:12,.85*s,.80*s,3,WHT,1)}

/* ---------- 日よけ・店の品物・屋台 ---------- */
/* しま模様の日よけ布。P=場所の関数、奥の高さ y0 から手前 y1 へ。光がすけて、まん中が少したるみ、ふちは半円がならぶ */
function clothB(g0,P,x0,x1,z0,z1,y0,y1,c){const o=P((x0+x1)/2,z1,0),g=B('baz',o[0],o[2]),n=max(3,round((x1-x0)/.42)),k=c.map(lin),ph=hash2(o[0],o[2])*6,r=BA.cloth,Y=(x,t)=>lerp(y0,y1,t)-.12*sin(PI*min(1,t*1.04))*(1+.3*sin(x*1.9+ph))-.03*t*sin(x*3.1+ph*2);
  for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n),f=.88+.16*hash2(i*3.3+ph,x0),K=k[i%2].map(v=>v*f),U=(u,t)=>[lerp(r[0],r[2],.02+.075*(i%12+u)),lerp(r[1],r[3],t)];
    gridS(g,(u,t)=>{const x=lerp(a,b,u);return P(x,lerp(z1,z0,t),Y(x,1-t))},1,4,U,K,.12,1);
    gridS(g,(u,t)=>{const x=lerp(a,b,u),q=2*u-1;return P(x,z1+.012*sin(x*7+ph)*(1-t),lerp(Y(x,1)-.13-.10*sqrt(1-q*q),Y(x,1),t))},4,1,U,K,.12,1)}}
/* 店の品物：0くだもの 1つぼ 2じゅうたん 3香辛料 4布 */
function goodsB(g,P,x0,x1,z0,y0,kind){const L=x1-x0,q=P(0,0,0),w=P(0,1,0),r=atan2(w[0]-q[0],w[2]-q[2]),at=(u,b,y,key,s=1,R=0)=>{const p=P(u,b,0);prop(key,p[0],p[2],r+R,{y,s})};
  if(kind===1){for(let u=x0+.3;u<x1;u+=rr(.5,.75))potB(...P(u,z0+rr(-.2,.25),y0),rr(.7,1.35));return}
  if(kind===2){const k=lin('#5d4028'),y=y0+2.26,b=z0-.22;let n=0;tube(g,[P(x0-.12,b,y),P(x1+.12,b,y)],.03,k,Mt.wood,6,{cap:3});for(const u of[x0-.06,x1+.06])tube(g,[P(u,b,y0),P(u,b,y+.05)],.035,k,Mt.wood,5);
    for(let u=x0;u<x1-1;u+=1.7,n++){const c=RUGI(pick(RUGB)),i=(c+(hash2(u*3+q[0],q[2])<.4?4:0))%6;rugB((a,t)=>P(u+a*1.36,b+.035+.028*sin(a*9+u*3)*(1-t),y0+.20+t*2.07),i,3,0,5)}
    for(let i=0;i<3;i++){const u=lerp(x0,x1,(i+.5)/3),c=RUGI(pick(RUGB)),f=(hash2(u,q[2])-.5)*.25;rollB(P(u-.45,z0+.36-f*.5,y0+.145),P(u+.55,z0+.36+f,y0+.145),.145,c+2)}const e=hash2(q[2],q[0]);if(L>3.4)at(e<.5?x0+.45:x1-.45,z0+.02,y0,'cloB:'+floor(e*8),1.55);return}
  const n=max(2,round(L/.72)),T=y0+.70,h=floor(hash2(q[0]*1.7,q[2])*8);at((x0+x1)/2,z0,y0,`tabS:${round(L*10)/10}:${h}`);
  for(let i=0;i<n;i++){const u=x0+(i+.5)*L/n;if(kind===0){const c=FRB.indexOf(pick(FRB));burn(24);at(u,z0,T,'fruB:'+c,min(1.08,L/n/.72))}
    else if(kind===3){const b=rr(-.1,.1),c=SPB.indexOf(pick(SPB)),s=min(1,L/n/.62)*.94;at(u,z0+.22+b*.2,T,'spiB:'+c,s*.80,i);at(u+.04,z0-.25,T,'spiB:'+(c*2+i+1)%6,s*.95,i+2)}
    else{const c=CLOTHB.indexOf(pick(CLOTHB));at(u,z0+.20,T,'cloB:'+c,.95);at(u,z0-.22,T,'cloB:'+(c+3+i)%8,1.05,.1)}}}
/* 市場の屋台 */
function stallB(x,z,r,kind){const P=locP(x,z,r),g=B('prop',x,z),W=rr(1.6,2.0),k=lin('#6b4a2c'),h=rr(2.5,2.9),w=Mt.wood;for(const[a,b,y]of[[-W,-1.1,h],[W,-1.1,h],[-W,1.35,h-.55],[W,1.35,h-.55]]){const e=hash2(a+x,b+z)-.5;tube(g,[P(a,b,-.1),P(a+e*.05,b-e*.04,y*.5),P(a,b,y+.03)],[.058,.048,.045],k,w,6)}
  for(const[a,b]of[[[-W-.1,-1.1,h-.03],[W+.1,-1.1,h-.03]],[[-W-.1,1.35,h-.58],[W+.1,1.35,h-.58]],[[-W,-1.2,h],[-W,1.5,h-.60]],[[W,-1.2,h],[W,1.5,h-.60]]])tube(g,[P(...a),P(...b)],.034,k,w,5,{cap:3});
  clothB(g,P,-W-.15,W+.15,-1.25,1.55,h+.05,h-.47,pick(CLOTHB));goodsB(g,P,-W+.2,W-.2,.55,0,kind);
  const l=P(0,.3,h-.75),e=hash2(x*1.7,z);prop('lanH:'+floor(e*5),l[0],l[2],r,{y:h-.20});glow(...l,2.6,'#ffcf8a');pool(l[0],l[2],3.4,'#ffb066',.62);if(e<.55&&kind!==2)rugB((a,t)=>P((a-.5)*W*1.5,-1.06+.03*sin(a*11+x)*(1-t),h-.10-1.75*(1-t)),floor(e*11),4,1,6);solid(x,z,W*2+.2,2.5,r)}
/* 丸い白いテント：フェルトの壁に帯もよう、じゅうたんの戸 */
function yurtB(x,z,r,s=1){const P=locP(x,z,r),g=B('solid',x,z),Z=B('baz',x,z),y=hB(x,z)-.03,R=3.1*s,w=lin('#e6dcc8'),wd=lin('#7a5232'),c=['#a8361f','#1d6a80','#b9801f'].indexOf(pick(['#a8361f','#1d6a80','#b9801f'])),n=28,O={x,y,z};
  lathe(g,[[R*1.01,0],[R*1.03,.7*s],[R*1.015,1.3*s],[R*.99,1.72*s]],w,0,n,O);lathe(g,[[R+.17,1.60*s],[R+.17,1.68*s],[R*.99,1.84*s],[R*.80,2.30*s],[R*.55,2.76*s],[R*.30,3.10*s],[.60*s,3.22*s]],lin('#efe7d6'),0,n,O);lathe(g,[[.64*s,3.18*s],[.62*s,3.30*s],[.40*s,3.42*s],[0,3.46*s]],wd,0,12,O);
  const bd=(y0,y1,q,j,m,e)=>{const u=BA.band(j);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(t,f)=>[x+sin(t)*(f?q[1]:q[0]),y+(f?y1:y0)*s,z+cos(t)*(f?q[1]:q[0])],k=i%4;Z.quad(p(a,0),p(b,0),p(b,1),p(a,1),WHT,[lerp(u[0],u[2],k/4),u[1],lerp(u[0],u[2],(k+1)/4),u[3]],0,0)}};bd(.98,1.30,[R*1.03+.02,R*1.018+.02],c%2);bd(1.42,1.60,[R+.185,R+.185],(c+1)%2);bd(.06,.22,[R*1.022+.02,R*1.026+.02],(c+1)%2);
  for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,S=sin(a),C=cos(a);tube(g,[[R+.19,1.66],[R*.80+.03,2.31],[R*.55+.03,2.775],[.62*s,3.24]].map(q=>[x+S*q[0],y+q[1]*s,z+C*q[0]]),.018,lin('#b59a6a'),0,3)}
  const f=P(0,R*1.03,0);prop('yurD:'+[0,1,4][c],f[0],f[2],r,{y,s});const l=P(.95*s,R+.25,y+1.75*s),q=P(.95*s,R*1.02,0);prop('lanB',q[0],q[2],r,{y:y+1.72*s});glow(...l,2.6,'#ffc27a');{const q=P(0,R+1.5,0);pool(q[0],q[2],4,'#ffb066',.6)}solid(x,z,R*1.86,R*1.86,r);solid(x,z,R*1.86,R*1.86,r+PI/4)}
SHAPE.yurD=(g,f,G,i)=>{const k=lin('#6a3a20'),W=Mt.wood;for(const s of[-1,1])sbox(g,s*.56,0,.02,.12,1.66,.22,k,W,1);sbox(g,0,1.60,.02,1.36,.14,.26,k,W);gridS(G('baz'),(u,v)=>[(u-.5)*1.02,.04+1.56*v,.10+.02*sin(u*8)*(1-v)],4,3,uvR(BA.rug(i)),WHT)};

Object.assign(SHAPE,{
/* 格子窓と、開いた木の雨戸。c=雨戸の色 l=明かりがついている j=格子の絵（原点＝窓の下のまん中、壁の面） */
winB(g,f,G,c,l,j){const k=lin(WOODB[c]),W=Mt.wood,o=lin('#5a3d26'),w=.44,h=1.15;G('baz').quad([-w,0,.034],[w,0,.034],[w,h,.034],[-w,h,.034],WHT,BA.lat(j),l?.42:.02,2);
  for(const s of[-1,1])sbox(g,s*(w+.03),-.02,.02,.075,h+.04,.12,o,W,1);sbox(g,0,h,.03,w*2+.56,.16,.18,o,W);sbox(g,0,-.11,.05,w*2+.32,.11,.24,lin('#c9ab80'),Mt.conc);
  for(const s of[-1,1]){const x0=s*(w+.08),x1=s*(w+.49),z0=.075,z1=.125,A=s>0?[x0,z0]:[x1,z1],C=s>0?[x1,z1]:[x0,z0];g.quad([A[0],.01,A[1]],[C[0],.01,C[1]],[C[0],h-.01,C[1]],[A[0],h-.01,A[1]],k,[0,0,.41,h],0,W);const e=x1+s*.0;g.quad(...(s>0?[[e,.01,z1],[e,.01,z1-.035],[e,h-.01,z1-.035],[e,h-.01,z1]]:[[e,.01,z1-.035],[e,.01,z1],[e,h-.01,z1],[e,h-.01,z1-.035]]),k.map(v=>v*.7),0,0,W);
    for(const y of[.06,.53,h-.16])g.quad([A[0]+.03,y,A[1]+.018],[C[0]-.03,y,C[1]+.018],[C[0]-.03,y+.10,C[1]+.018],[A[0]+.03,y+.10,A[1]+.018],k.map(v=>v*.74),[0,0,.10,.4],0,W)}},
/* 床に置くクッション */
cuB(g,f,G,i){cushS(G('baz'),0,.012,.28,.62,i,1.42)},
/* 屋上の皿の形のアンテナ */
dshB(g,f,G){const k=lin('#d5d2c8');tube(g,[[0,0,0],[0,.75,0]],.025,lin('#8b8f92'),Mt.galv,5);const c=[0,.85,.10],n=12,t=.62,C=cos(t),S=sin(t),R=.42,q=(a,r)=>{const x=cos(a)*r,y=sin(a)*r,z=r*r*.55;return[c[0]+x,c[1]+y*C+z*S,c[2]-y*S+z*C]};for(const s of[1,-1])for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,r0=R*j/3,r1=R*(j+1)/3,A=q(a,r0),B1=q(b,r0),D1=q(b,r1),E=q(a,r1);s>0?g.quad(A,E,D1,B1,k,0,0,Mt.paint):g.quad(B1,D1,E,A,k.map(v=>v*.7),0,0,Mt.paint)}tube(g,[q(-PI/2,R*.95),[0,.98,.55]],.010,lin('#8b8f92'),Mt.galv,4);rbox(g,0,.94,.55,.06,.07,.10,.012,lin('#5a5d60'),Mt.paint)}
});

/* ---------- 国境の門の飾り・遮断機・ドラム缶 ---------- */
Object.assign(SHAPE,{
/* 門の柱にはる、アーチ形のタイルの飾り（壁の面が原点） */
nicB(g,f,G){const n=10,w=.62,y=2.3,A=(R,b)=>[[R,b],...Array.from({length:n+1},(_,i)=>{const t=i/n*PI;return[cos(t)*R,y+sin(t)*R*1.25]}),[-R,b]],k=lin('#efe3ca');plate(g,A(w+.16,.0),.035,k,Mt.conc);rim(g,A(w+.16,.0),-.05,.035,k.map(v=>v*.9),Mt.conc);plate(G('baz'),A(w,.14),.045,WHT,3,0,BA.tile);tube(g,[...A(w,.14).map(p=>[p[0],p[1],.05]),[w,.14,.05]],.030,lin('#c9973f'),Mt.conc,4)},
/* 上がった遮断機：+x が道のまん中のほう */
barB(g,f,G){const r=lin('#b8321f'),w=lin('#efe9da'),d=lin('#3a3f42'),P=Mt.paint;rbox(g,0,0,0,.62,.14,.62,.02,lin('#a49c8b'),Mt.conc,{nb:1});rbox(g,0,.14,0,.38,.92,.34,.035,w,P,{nb:1});sbox(g,0,.42,0,.392,.16,.352,r,P);sbox(g,0,.74,0,.392,.16,.352,r,P);lathe(g,[[.085,-.24],[.085,-.24],[.085,.24],[.085,.24],[0,.24]],d,Mt.galv,8,{y:1.12});
  const X=t=>[t*1.1,1.12+t*4.2,0],n=9;for(let i=0;i<n;i++)tube(g,[X(i/n),X((i+1)/n)],lerp(.062,.040,i/n),i%2?w:r,P,7,{cap:i===n-1?2:0});tube(g,[X(0),X(-.17)],.075,d,P,6,{cap:2});lathe(g,[[.05,0],[.06,.05],[.03,.10],[0,.11]],lin('#ff4a2a'),Mt.lamp,7,{x:X(1)[0],y:X(1)[1],e:.6})},
/* ドラム缶。色は、置くときに掛ける */
drmB(g,f){const S=[[.285,0],[.295,.02],[.285,.04],[.285,.27],[.300,.29],[.285,.31],[.285,.57],[.300,.59],[.285,.61],[.285,.84],[.297,.86],[.297,.88],[.27,.88],[.27,.855]];lathe(g,S,WHT,Mt.paint,12);lathe(g,[[.27,.855],[0,.855]],[.8,.78,.74],Mt.galv,12);lathe(f,[[.035,.855],[.035,.875],[0,.878]],[.4,.4,.4],Mt.galv,6,{x:.16})}
});
/* 門の柱（c=まん中 r=向き、はば2.3×奥行き3.0）に、タイルの帯とアーチの飾り */
function gatT(c,r){const Z=B('baz',c[0],c[1]),t=BA.tile,q=(t[3]-t[1])/4,P=locP(c[0],c[1],r),y0=5.55,y1=6.35;for(const[w,d,n,A]of[[2.3,1.5,3,(u,o)=>P(u,1.5+o,0)],[2.3,1.5,3,(u,o)=>P(-u,-1.5-o,0)],[3,1.15,4,(u,o)=>P(1.15+o,-u,0)],[3,1.15,4,(u,o)=>P(-1.15-o,u,0)]])for(let i=0;i<n;i++){const a=A(-w/2+w*i/n,.02),b=A(-w/2+w*(i+1)/n,.02);Z.quad([a[0],y0,a[2]],[b[0],y0,b[2]],[b[0],y1,b[2]],[a[0],y1,a[2]],WHT,[t[0],t[1]+q,t[2],t[1]+q*3],0,3)}
  for(const s of[1,-1]){const p=P(0,1.5*s,0);prop('nicB',p[0],p[2],r+(s<0?PI:0),{y:1.55})}const g=MTG(B('solid',c[0],c[1]),'adobe'),k=lin('#dcbc8c');for(const[a,b]of[[-1,-1.4],[1,-1.4],[-1,1.4],[1,1.4],[0,1.4],[0,-1.4],[-1.05,0],[1.05,0]]){const p=P(a,b,0);g.box(p[0],7.27,p[2],.46,.34,.46,r,k,{b:1});g.box(p[0],7.60,p[2],.24,.22,.24,r,k,{b:1})}MTG(g)}

/* ---------- 裏と横の壁・風の塔・小石 ---------- */
Object.assign(SHAPE,{
/* 小さな空気穴：木のまぐさと、奥の暗い穴（原点＝穴の下のまん中、壁の面） */
venS(g){const o=lin('#5a3d26');sbox(g,0,0,.012,.34,.46,.02,[.035,.026,.02],0);sbox(g,0,.46,.04,.56,.09,.14,o,Mt.wood);sbox(g,0,-.07,.04,.46,.07,.14,lin('#c9ab80'),Mt.conc);for(const s of[-.06,.06])sbox(g,s,0,.03,.022,.46,.02,o,Mt.wood)},
/* 地面にちらばる小石（近くだけ） */
pebS(g,f,G,i){for(let j=0;j<8;j++){const a=hash2(j,i+.3)*TAU,q=.1+.8*hash2(j+9,i+.7),s=.018+.055*Math.pow(hash2(j+3,i+5.1),2);f.ball(cos(a)*q,s*.2,sin(a)*q,s,lin(['#c4a57a','#ab8a62','#d6bb90','#98785a'][j%4]),0,.6,2)}}
});
/* 家 o の横と裏の壁：小さな窓・空気穴・干したじゅうたん・裏口・丸太。すぐ前に物がある所には付けない */
function backL(o,H){const lean=y=>.22*clamp((y+.6)/(o.h+.6),0,1),W=(l,j)=>o.wht?`winA:${l}:${j}`:`winB:${o.wc}:${l}:${j}`,wd=lin('#6b4a2c');
  for(const q of[1,2,3]){const r=o.r+q*PI/2,w=q===2?o.w:o.d,O={x:o.x,z:o.z,r,w,d:q===2?o.d:o.w},n=max(1,floor((w-1.2)/2.4)),G=B('prop',o.x,o.z);let ok=0;
    for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*(w-1.2),e=H(100+q*20+i),e2=H(180+q*20+i),c=ptF(O,a,.75);if(!clr(c[0],c[1],.35))continue;ok++;
      const at=(key,y,s=1)=>{const f=ptF(O,a,-lean(y+.3));prop(key,f[0],f[1],r,{y:o.y0+y,s})},no=y=>o.sw.some(v=>v[0]===q&&abs(v[1]-a)<1.7&&abs(v[2]-y)<1.9);
      if(!no(1.4)){if(e<.36)at(W(e<.14?1:0,floor(e*50)%2),1.42,.88);else if(e<.58)at('venS',1.95);else if(e<.70)at('wrB:'+floor(e*61%6),2.45);else if(e<.82&&q===2){const c=ptF(O,a,-lean(1)-.02),g=MTG(B('solid',o.x,o.z),'wood');g.box(c[0],o.y0,c[1],1.16,2.18,.16,r,lin(WOODB[o.wc]),{b:1});g.box(c[0],o.y0+2.18,c[1],1.6,.2,.3,r,wd,{b:1});MTG(g);const f=ptF(O,a,-lean(1)+.02);prop('doorB:'+floor(e*97%3),f[0],f[1],r,{y:o.y0})}}
      for(let s=1;s<floor((o.h+.6)/3.3);s++){const y=1.35+s*3.2,E=(e2*(1+s*3.7))%1;if(o.tow&&y>8||no(y))continue;if(E<.50)at(W(E<.24?1:0,floor(E*50)%2),y,.88);else if(E<.66)at('venS',y+.4)}}
    if(ok>=n*.5&&!o.tow&&H(90+q)<.62){const y=o.y0+o.h-.98;for(let u=-w/2+.8;u<w/2-.6;u+=1.22){const e=hash2(u+q,o.x),A=ptF(O,u,-.42),C=ptF(O,u,.20+.16*e);tube(G,[[A[0],y,A[1]],[C[0],y-.03,C[1]]],.066+.016*e,wd.map(v=>v*(.8+.4*e)),Mt.wood,6,{cap:2})}}}
  if(o.up){const[uw,ud,cx,cz,y2]=o.up,c=locP(o.x,o.z,o.r)(cx,cz,0);for(let q=0;q<4;q++){const w=q%2?ud*2:uw*2,O={x:c[0],z:c[2],r:o.r+q*PI/2,w,d:q%2?uw*2:ud*2},e=H(240+q);if(w<2.5||e>.70)continue;const a=(H(250+q)-.5)*max(0,w-2.6),f=ptF(O,a,-.10);prop(e<.56?W(e<.3?1:0,q%2):'venS',f[0],f[1],O.r,{y:o.y0+o.h+(e<.56?.62:1.1),s:.88})}}}
/* 風の塔（家 adobeB の上のほうに付ける）：四方に、風を入れるたての口。木の棒が壁からつき出る */
function towB(x,z,r,w,h){const g=B('solid',x,z),G=B('prop',x,z),k=lin('#d3ab78'),wd=lin('#6b4a2c'),L=y=>.22*clamp((y+.6)/(h+.6),0,1),a0=9.15,a1=11.45;
  for(let q=0;q<4;q++){const O={x,z,r:r+q*PI/2,w,d:w},P=(a,b,y)=>{const p=ptF(O,a,b-L(y));return[p[0],y,p[1]]};MTG(g);g.quad(P(-2,.012,a0),P(2,.012,a0),P(2,.012,a1),P(-2,.012,a1),[.03,.022,.016],0,0,0,[.075,.055,.04]);MTG(g,'adobe');
    for(let i=0;i<6;i++){const p=P(-2.05+i*.82,.02,(a0+a1)/2);g.box(p[0],a0-.05,p[2],i%5?.20:.30,a1-a0+.1,.30,O.r,k,{b:1})}for(const[y,hh,d]of[[a0-.24,.22,.44],[a1,.24,.50]]){const p=P(0,.03,y);g.box(p[0],y,p[2],4.5,hh,d,O.r,k,{b:1})}MTG(g);
    for(const[y,m]of[[8.45,3],[11.98,3]])for(let i=0;i<m;i++){const u=(i-1)*1.55,A=P(u,-.4,y),C=P(u,.52+.1*hash2(i,q),y-.02);tube(G,[A,C],.062,wd,Mt.wood,6,{cap:2})}}}

/* ---------- オアシスの岸と水 ---------- */
/* 岸：砂の面を細かい輪でなめらかに作り、水ぎわはぬれた色に。水：uv=場所 aEm=深さ(m)（gfx_new.js の PADF の ty=3） */
function shoreB(sand,id){const{x,z,r}=POND,n=72,K=sand.map(v=>v*.916),S=B('roadSand',x,z),W=B('paddy',x,z),R=r+5,hS=p=>-1.7*sm01((r+3-p)/7),at=(a,p)=>{const c=cos(a),s=sin(a),q=(p-2.2*sin(3*a+1))/hypot(c,1.15*s);return[x+c*q,z+s*q]};
  const ring=(g,D,f)=>{let pr=-1;for(const d of D){const b=g.n;for(let i=0;i<=n;i++){const a=i/n*TAU;f(g,at(a,r+d),r+d,a)}if(pr>=0)for(let i=0;i<n;i++){g.up(pr+i,pr+i+1,b+i+1);g.up(pr+i,b+i+1,b+i)}pr=b}return pr};
  ring(S,[-1.5,-.4,.4,1.0,1.6,2.3,3.2,4.4,5.6,7],(g,q,p,a)=>{const s=(hS(p+.2)-hS(p-.2))/.4,l=hypot(s,1),h=p<=r+3?hS(p)+.01:hB(q[0],q[1])+(p>r+6.5?-.06:.02);g.v(q[0],h,q[1],-s*cos(a)/l,1/l,-s*sin(a)/l,q[0],q[1],K,1-sm01((p-r-.85)/1.25),.9)});
  const w=(g,q,p)=>g.v(q[0],PADY,q[1],0,1,0,q[0]-x+R,q[1]-z+R,[R/100,R/100,3],max(0,PADY-hS(p)),id),e=ring(W,[1.1,.72,.2,-.5,-1.5,-2.5,-4,-8],w),c=w(W,[x,z],0);for(let i=0;i<n;i++)W.up(c,e+i,e+i+1);
  // 水ぎわのアシ・パピルスと、岸の草
  for(let i=0;i<120;i++){const a=hash2(i,1.7)*TAU,m=nB(a*2.6+3,.5);if(m<.44)continue;const p=r+lerp(-.9,1.5,hash2(i,2.9)),q=at(a,p),h=hash2(i,4.1),v=.85+.3*hash2(i,5.3),t=m>.62?10:9;cardB(q[0],hS(p)-.06,q[1],t,lerp(1.2,1.7,h),lerp(1.5,2.5,h),3,[v*.95,v,v*.9],i)}
  for(let i=0;i<150;i++){const a=hash2(i,7.7)*TAU,p=r+lerp(1.0,5.6,Math.pow(hash2(i,8.9),1.5)),q=at(a,p),h=hash2(i,9.1),v=.8+.4*hash2(i,3.3);if(nB(a*4+7,p*.5)<.36)continue;cardB(q[0],(p<=r+3?hS(p):hB(q[0],q[1]))-.05,q[1],11,lerp(.6,1.1,h),lerp(.35,.75,h),2,[.52*v,.86*v,.36*v],i)}}

/* ---------- 町の飾り：店先・家の前・市場・アカシアの木 ---------- */
/* 家 o の壁ぎわに置く。a=右へ w=はば d=奥行き。形の原点は壁の面 */
const wallF=(o,key,a,w,d,sol=1)=>{const L=.22*.6/(o.h+.6),b=d/2+.03,p=ptF(o,a,b);if(!clrBox(p[0],p[1],w,d,o.r))return 0;const q=ptF(o,a,.02-L);prop(key,q[0],q[1],o.r,{y:o.y0});if(sol)solid(p[0],p[1],w,d,o.r);return p};
function balL(){
  for(const o of HSB){const W=o.w/2,H=i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1),wq=(a,b,y)=>{const p=ptF(o,a,b-.22*clamp((y+.6)/(o.h+.6),0,1));return[p[0],o.y0+y,p[1]]};
    if(o.k>=0){const L=o.w-1.6,n=max(1,round(L/2.3)),ho=W-.42;for(let i=0;i<n;i++){const a=(i+.5)/n*L-L/2,p=ptF(o,a,.42);prop('lanH:'+floor(H(20+i)*5),p[0],p[1],o.r,{y:o.y0+2.72,s:.95})}
      for(const s of[-1,1]){const e=H(30+s),p=ptF(o,s*ho,.36);if(!clr(p[0],p[1],.30))continue;const y=o.y0;if(o.k===3||e<.3){prop('sckB:'+floor(e*17%3),p[0],p[1],e*6,{y});solid(p[0],p[1],.5,.5)}else if(e<.62){prop('bskB:'+floor(e*23%3),p[0],p[1],e*6,{y,s:1.1});solid(p[0],p[1],.5,.5)}else{potB(p[0],y,p[1],.95,lin(['#a8522e','#b9683a','#c99a5a'][floor(e*31%3)]));solid(p[0],p[1],.5,.5)}}}
    else if(o.du!==null){const s0=H(31)<.5?1:-1;let bn=0;if(H(32)<.46)for(const s of[s0,-s0]){const a=o.du+s*1.95;if(abs(a)>W-.85)continue;if(wallF(o,'benB:'+floor(H(33)*6),a,1.5,.48)){bn=s;break}}
      for(const s of[s0,-s0]){if(s===bn||H(34+s)>.62)continue;const a=o.du+s*(1.05+.12*H(36)),p=ptF(o,a,.33);if(abs(a)<W-.3&&clr(p[0],p[1],.24)){H(37+s)<.62?potP(p[0],o.y0,p[1],.95):potB(p[0],o.y0,p[1],.95,lin(['#a8522e','#2f6f8a','#c99a5a'][floor(H(38)*3)]));solid(p[0],p[1],.45,.45)}}
      if(!bn&&H(39)<.34){const s=o.du>0?-1:1,a=s*(W-1.1);if(abs(a-o.du)>1.9){const p=wallF(o,'jarS',a,1.36,.50);if(p)for(let i=0;i<3;i++){const q=ptF(o,a+(i-1)*.42,.27);prop('potA:0',q[0],q[1],i*2+o.x,{np:1,y:o.y0+.40,s:.72,k:lin(['#b9683a','#a8522e','#c08a5a'][i])})}}}}
    // 窓のない壁に、じゅうたん。屋上のふちにも干す
    for(const u of o.free)if(H(40+round(u))<.62){const q=wq(u,.0,2.45);prop('wrB:'+floor(H(41+round(u))*6),q[0],q[2],o.r,{y:q[1]})}
    if(H(44)<.24){const n=1+floor(H(45)*2.4);for(let i=0;i<n;i++){const a=(H(46)-.5)*(o.w-4)+i*1.32,q=wq(a,0,o.h);if(abs(a)<W-1.2)prop('prB:'+floor(H(47+i)*6),q[0],q[2],o.r,{y:q[1]})}}
    // 壁をはうブーゲンビリア（店のない家のすみ）
    if(o.k<0&&H(50)<.26){const s=H(51)<.5?-1:1;for(const m of[s,-s]){const a=m*(W-1.15);if(o.du!==null&&abs(a-o.du)<2.1)continue;const p=ptF(o,a,.28);if(!clr(p[0],p[1],.2))continue;bougB((u,b,y)=>{const q=wq(u,b,y);return q},a,2.1,min(o.h-.1,3.3+1.2*H(52)),H(53)<.6?WHT:[1.02,.95,1.12]);break}}
    // はしご・アンテナ
    if(o.k<0&&o.h<4.5&&H(54)<.20){const a=(H(55)<.5?-1:1)*(W-.55);if(o.du===null||abs(a-o.du)>1.3)wallF(o,'ladB:'+(round(o.h*10)/10+.35),a,.5,.60)}
    if(H(56)<.24){const c=cos(o.r),s=sin(o.r),a=(H(57)-.5)*o.w*.5,b=-o.d*.18;prop('dshB',o.x+a*c+b*s,o.z-a*s+b*c,.6+H(58),{y:o.y0+o.h-.6})}}
  for(const o of HSB)backL(o,i=>hash2(o.x*1.3+i*7.7,o.z-i*3.1));
  // 市場の広場：じゅうたんをしいた茶の席・荷車・木箱と袋の山・水がめ
  let n=0;for(let i=0;i<260&&n<7;i++){const x=lerp(28.5,63.5,hash2(i,11.3)),z=lerp(-610,-568,hash2(i,12.9)),r=hash2(i,13.7)*TAU;if(!clrBox(x,z,2.9,2.5,r))continue;const P=locP(x,z,r),k=n++;
    if(k<4){rugB((u,v)=>P((u-.5)*2.9,(.5-v)*2.1,.030+.010*sin(u*11+i)*sin(v*8)),floor(hash2(i,3)*6),4,1,6);prop('teaB:'+k,x,z,r,{y:.035});solid(x,z,1.5,1.5)}
    else if(k<6){prop('cartB',x,z,r,{y:0});solid(x,z,2.3,1.25,r)}
    else{prop('jarS',...((q)=>[q[0],q[2]])(P(0,-.25,0)),r,{y:0});for(let j=0;j<3;j++){const q=P((j-1)*.42,.0,0);prop('potA:0',q[0],q[2],j*2,{np:1,y:.40,s:.72,k:lin(['#b9683a','#a8522e','#c08a5a'][j])})}solid(x,z,1.4,.6,r)}}
  for(let i=0,m=0;i<300&&m<16;i++){const x=lerp(27.5,64.5,hash2(i,21.3)),z=lerp(-611,-567,hash2(i,22.9)),e=hash2(i,23.7);if(!clr(x,z,.62))continue;m++;if(e<.45){prop('sckB:'+m%3,x-.18,z,e*9,{y:0});prop('sckB:'+(m+1)%3,x+.32,z+.12,e*17,{y:0,s:.92});if(e<.22)prop('bskB:'+m%3,x+.02,z+.48,e*5,{y:0})}else if(e<.75){prop('crtB:0',x,z,e*9,{y:0,s:1.2});prop('fruB:'+floor(e*40%6),x,z,e*9,{y:.44,s:.72})}else{prop('bskB:'+m%3,x,z,e*9,{y:0,s:1.25});prop('bskB:'+(m+1)%3,x+.55,z+.1,e*3,{y:0})}solid(x+.05,z+.08,.95,.8)}
  for(let i=0;i<520;i++){const x=lerp(-26,128,hash2(i,41.3)),z=lerp(-656,-530,hash2(i,42.9));if(roadDist(x,z)<.35||abs(hB(x,z))>.25||!clr(x,z,.12))continue;prop('pebS:'+i%4,x,z,hash2(i,43.7)*TAU,{y:hB(x,z)+.002,s:.8+.6*hash2(i,44.1)})}
  // アカシアの木：砂漠の道ばたと野原に
  const T0=TOWN.B,A=[];for(let i=0;i<700&&A.length<20;i++){const x=lerp(-134,214,hash2(i,31.3)),z=lerp(-784,-506,hash2(i,32.9)),rd=roadDist(x,z);if(rd<5||rd>46||inB(x,z)<19||hypot(x-46,z+589)<38||hypot(x+112,z+702)<22||hypot(x-POND.x,z-POND.z)<34||(x<-104&&z>-660&&z<-560)||freeAt(T0,x,z)<0||abs(hB(x+2,z)-hB(x-2,z))+abs(hB(x,z+2)-hB(x,z-2))>1.5||A.some(a=>hypot(a[0]-x,a[1]-z)<15)||near(x,z).some(b=>hypot(b.x-x,b.z-z)<max(b.w,b.d)+3.6))continue;A.push([x,z]);acaciaB(x,z,.85+.45*hash2(i,33.1))}}
