/* --- 上海風の街：川の西に石造りの岸辺と古い路地、東に高いビルの街 --- */
LANDMARK.push([868,360],[863,266],[539,328]);Object.assign(FK,{stoneF:.86,archF:.86,stuccoF:.85});
const NE=[2.1,2.1,2.1],SN=['#ff3f6e','#ffb43c','#42c8ff','#b06bff','#5dffb0','#ff6de0'],ease01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},range=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));

/* ---------- 高架道路の続き ---------- */
/* 東京の南で東へ曲がり、海をわたって、上海風の街の z=440 の道の上を通る */
const VIA=new Poly(smooth([[75,498],[77,520],[92,540],[125,549],[170,550],[340,548],[392,536],[430,500],[452,462],[480,443],[520,440],[600,440],[760,440],[900,440],[1100,440],[1600,440]],7));
/* 線にそって断面を押し出す。prof=[横,高さ]の列（反時計回り）、col(辺の番号)=色、w(道のり)=横の倍率 */
function extrude(m,poly,s0,s1,prof,col,o={}){const n=max(1,round((s1-s0)/(o.st||13)));let p=null;for(let i=0;i<=n;i++){const s=lerp(s0,s1,i/n),q=poly.at(s),w=o.w?o.w(s):1,R=prof.map(([a,y])=>{const v=offs(q,a*w);return[v[0],y,v[1]]});if(p){const g=B(m,(p[0][0]+R[0][0])/2,(p[0][2]+R[0][2])/2);for(let j=0;j<prof.length-(o.open?1:0);j++){const t=(j+1)%prof.length;g.quad(p[j],R[j],R[t],p[t],col(j),0,o.e||0,o.m||0)}}p=R}}
function viaduct(){const old=cur;cur='X';const c=lin('#b3b6b7'),c2=lin('#8f9395'),c3=c2.map(v=>v*.8),as=lin('#4d5054'),L=VIA.len,w=s=>1+.30*ease01((VIA.at(s).x-380)/90);
  extrude('solid',VIA,0,L,[[-5.85,10.45],[-5.85,8.5],[-3.4,7.45],[3.4,7.45],[5.85,8.5],[5.85,10.45],[5.62,10.45],[5.62,9.4],[-5.62,9.4],[-5.62,10.45]],j=>j===2?c3:j===1||j===3?c2:j===7?as:c,{w});
  // けたの両側の、青い光の帯
  for(const[a,h]of[[[[-5.93,8.66],[-5.81,8.42]],'#2f7dff'],[[[5.81,8.42],[5.93,8.66]],'#2f7dff'],[[[-3.62,7.56],[-3.22,7.42]],'#5a5cff'],[[[3.22,7.42],[3.62,7.56]],'#5a5cff']])extrude('solid',VIA,300,L-560,a,()=>lin(h),{w,open:1,e:2.6});
  for(let s=0;s<L;s+=9){const q=VIA.at(s);if(q.x>466&&q.x<905&&!(q.x>588&&q.x<664))for(const k of[-6.6,6.6])pool(q.x,q.z+k,6,'#3a78ff',.62)}
  const col=(x,z,r,y0,wd)=>{const g=B('solid',x,z);g.box(x,y0,z,2,6.9-y0,2,r,c2,{ao:.75});g.box(x,6.4,z,wd,1.12,2.2,r,c2,{b:1})};
  for(let s=22;s<L-60;s+=44){const q=VIA.at(s);if(q.x>462&&q.x<912)continue;col(q.x,q.z,atan2(q.dx,q.dz),-6,9)}
  cur='S';const pier=x=>{col(x,440,PI/2,x>592&&x<660?-6:0,11.4);if(x<592||x>660){const g=B('solid',x,440);g.box(x,.32,440,2.06,1.2,2.06,0,YEL);solid(x,440,2.1,2.1);for(const s of[-1,1])g.box(x,2.2,440+s*1.02,.14,4,.05,0,lin('#3f8cff'),{e:2.4})}};
  for(const e of TOWN.S.edges)if(e.med){const s0=e.tr[0]+9,s1=e.len-e.tr[1]-9,n=max(1,round((s1-s0)/24));for(let i=0;i<=n;i++)pier(e.poly.at(lerp(s0,s1,i/n)).x)}
  for(const x of[584,625,667,840,868,896])pier(x);cur=old}

/* ---------- 高いビルの部品 ---------- */
/* 四角いガラスのビル。st=夜の光り方 0縦の線 1横の帯 2流れる色 3窓あかり 4石の格子 5全部光る。tp=上の広がり */
function glassT(x,z,r,w,d,h,o={}){const P=locP(x,z,r),g=B('led',x,z),W=w/2,D=d/2,c=o.cut??1.5,st=o.st||0,k=lin(o.tint||'#7f93a3'),hs=st+(floor(rnd()*88)+1.5)/91,e=o.e??1,y0=o.y0||0,tp=o.tp||1,bay=st===4?2.6:1.55,q=[[-W+c,D],[W-c,D],[W,D-c],[W,-D+c],[W-c,-D],[-W+c,-D],[-W,-D+c],[-W,D-c]];let u=0;
  for(let i=0;i<8;i++){const a=q[i],b=q[(i+1)%8],L=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/bay))*bay;g.quad(P(a[0],a[1],y0),P(b[0],b[1],y0),P(b[0]*tp,b[1]*tp,h),P(a[0]*tp,a[1]*tp,h),k,[u,y0,u+L,h],e,hs);u+=L}
  const s=B('land',x,z),b0=s.n,rc=lin('#4b5258');for(const v of q){const p=P(v[0]*tp,v[1]*tp,h);s.v(p[0],p[1],p[2],0,1,0,0,0,rc)}for(let i=1;i<7;i++)s.up(b0,b0+i,b0+i+1);
  // 角の光る柱
  if(o.edge){const E=B('led',x,z),hu=5+rnd()*.9;for(const[a,b]of[[1,1],[1,-1],[-1,-1],[-1,1]]){const f=(t,y)=>{const l=y>y0+1?tp:1;return P((a*(W-c*.5)+a*.3-b*t*.42)*l,(b*(D-c*.5)+b*.3+a*t*.42)*l,y)},s1=a*b>0?1:1;const p=f(1,y0),q2=f(-1,y0),r2=f(-1,h+1.6),s2=f(1,h+1.6);E.quad(p,q2,r2,s2,k,[0,y0,1.5,h],o.edge*s1,hu)}}
  // 屋上：手すり壁、機械室、アンテナ、赤い灯
  if(!o.bare){const w2=w*tp,d2=d*tp,kp=k.map(v=>v*.9);for(const[a,b,ww,dd]of[[0,d2/2-.5,w2-2,.3],[0,-d2/2+.5,w2-2,.3],[w2/2-.5,0,.3,d2-2],[-w2/2+.5,0,.3,d2-2]]){const p=P(a,b);s.box(p[0],h-.2,p[2],ww,2.2,dd,r,kp)}
    const p=P(0,0);s.box(p[0],h,p[2],w2*.55,3.6,d2*.5,r,lin('#7d858b'));for(let i=0;i<3;i++){const v=P((-.25+i*.25)*w2,d2*.32);s.box(v[0],h,v[2],w2*.13,1.8,2,r,lin('#a4aaad'))}if(o.mast){s.cyl(p[0],h+3.6,p[2],.45,.08,o.mast,lin('#c9ced2'),6);glow(p[0],h+3.6+o.mast,p[2],6,'#ff2a1a')}else{const v=P(w2*.4,d2*.4);glow(v[0],h+2.6,v[2],4.5,'#ff2a1a')}}
  if(!o.nosolid)solid(x,z,w,d,r);return P}
/* 同じ店が続かないように、16軒をまぜて順に出す */
const SQ=[],nextShop=()=>{if(!SQ.length){for(let i=0;i<16;i++)SQ.splice(floor(rnd()*(i+1)),0,i)}return SQ.pop()};
/* お店の列：(x0,z0) から (x1,z1) へ歩くとき、左手が道 */
function shopRow(x0,z0,x1,z1,o={}){const L=hypot(x1-x0,z1-z0),n=max(1,round(L/(o.w||8.4))),dx=(x1-x0)/L,dz=(z1-z0)/L,nx=dz,nz=-dx,H=o.h||4.2;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=[lerp(x0,x1,a)+nx*.05,lerp(z0,z1,a)+nz*.05],C=[lerp(x0,x1,b)+nx*.05,lerp(z0,z1,b)+nz*.05],s=nextShop(),u=s%4/4,v=1-((s>>2)+1)/4,mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;
    B('shop2',mx,mz).quad([C[0],0,C[1]],[A[0],0,A[1]],[A[0],H,A[1]],[C[0],H,C[1]],[1,1,1],[u+.0008,v+.0008,u+.2492,v+.2492],0,L/n);pool(mx+nx*2.6,mz+nz*2.6,L/n*.45,pick(['#ffb871','#ffc890','#ffd9b0']),o.p??.5)}}
/* 大画面。r の向きを向く。幅 w、下 y、高さ h */
function screenS(x,y,z,r,w,h){const s=sin(r),c=cos(r),X=c*w/2,Z=-s*w/2,f=.18;B('scr',x,z).quad([x-X+s*f,y,z-Z+c*f],[x+X+s*f,y,z+Z+c*f],[x+X+s*f,y+h,z+Z+c*f],[x-X+s*f,y+h,z-Z+c*f],[1,1,1],0,1,rnd());B('solid',x,z).box(x-s*.12,y-.35,z-c*.12,w+.7,h+.7,.5,r,lin('#15181c'),{b:1});
  for(const a of[-.3,.3]){const k=h*.7+4;pool(x+s*k+c*w*a,z+c*k-s*w*a,h*.75+3,pick(['#5a8cff','#ff6a9a','#8f6bff','#58c8ff']),.55)}glow(x+s*2,y+h/2,z+c*2,max(w,h)*1.15,'#6a8cff')}
/* 高さごとの輪 ring(y)=[[x,z],...] を張って塔にする。uv は m */
function loftT(m,x,z,ys,ring,k,hs,e){const R=ys.map(ring),n=R[0].length,g=B(m,x,z),len=q=>q.reduce((s,p,i)=>s+hypot(p[0]-q[(i+1)%n][0],p[1]-q[(i+1)%n][1]),0);let W=R[0];for(const q of R)if(len(q)>len(W))W=q;const cum=[0];for(let i=1;i<=n;i++)cum[i]=cum[i-1]+hypot(W[i-1][0]-W[i%n][0],W[i-1][1]-W[i%n][1]);const ku=max(1,round(cum[n]/1.55))*1.55/cum[n];let pr=-1;
  for(let j=0;j<ys.length;j++){const s=g.n,q=R[j],q0=R[max(0,j-1)],q1=R[min(ys.length-1,j+1)],dy=ys[min(ys.length-1,j+1)]-ys[max(0,j-1)]||1;for(let i=0;i<=n;i++){const p=q[i%n],a=W[(i+n-1)%n],b=W[(i+1)%n];let nx=b[1]-a[1],nz=a[0]-b[0];const a2=q[(i+n-1)%n],b2=q[(i+1)%n];if(hypot(b2[0]-a2[0],b2[1]-a2[1])>.05){nx=b2[1]-a2[1];nz=a2[0]-b2[0]}const l=hypot(nx,nz)||1;nx/=l;nz/=l;if(nx*p[0]+nz*p[1]<0){nx=-nx;nz=-nz}const ny=(hypot(...q0[i%n])-hypot(...q1[i%n]))/dy,h=hypot(1,ny);g.v(x+p[0],ys[j],z+p[1],nx/h,ny/h,nz/h,cum[i]*ku,ys[j],k,e,hs)}
    if(pr>=0)for(let i=0;i<n;i++)outQ(g,pr+i,pr+i+1,s+i+1,s+i);pr=s}}
const outQ=(g,a,b,c,d)=>{const p=i=>V3(g.P[i*3],g.P[i*3+1],g.P[i*3+2]),A=p(a),n=p(b).sub(A).add(p(d).sub(p(c)).multiplyScalar(-1)).cross(p(d).sub(A).add(p(c).sub(p(b))));n.x*(g.N[a*3]+g.N[c*3])+n.y*(g.N[a*3+1]+g.N[c*3+1])+n.z*(g.N[a*3+2]+g.N[c*3+2])>0?g.I.push(a,b,c,a,c,d):g.I.push(a,c,b,a,d,c)};
const circ=(r,n=30)=>Array.from({length:n},(_,i)=>[cos(i/n*TAU)*r,sin(i/n*TAU)*r]);

/* ---------- 目印の塔 ---------- */
/* 光る球を連ねたテレビ塔 */
function pearl(x,z){const g=B('land',x,z),c=lin('#d6dade'),c2=lin('#a9b2ba'),leg=lin('#cfd4d8'),band=(y,r,h,e)=>g.cyl(x,y,z,r,r,h,c,40,{e});
  g.cyl(x,0,z,30,30,.45,lin('#b9b5ab'),44);loftT('led',x,z,[.45,5.2],()=>circ(19,40),lin('#8a98a4'),3.4,.9);band(5.2,20.4,.55,.55);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4,ca=cos(a),sa=sin(a);g.beam([x+ca*22,0,z+sa*22],[x+ca*4.2,38,z+sa*4.2],2.4,leg,.17);g.cyl(x+ca*22,0,z+sa*22,2.7,2.4,1.7,c2,14);solid(x+ca*22,z+sa*22,4.8,4.8);glow(x+ca*17,9,z+sa*17,9,'#7a8cff');pool(x+ca*19,z+sa*19,9,'#7f7bff',.5);const b=i*PI/2;g.cyl(x+cos(b)*3.1,5,z+sin(b)*3.1,1.35,1.25,86,leg,12,{e:.24,open:1})}
  const ball=(y,r,st,e,k,n=30,m=14)=>loftT('led',x,z,range(-PI/2+.02,PI/2-.02,m).map(t=>y+sin(t)*r),yy=>circ(sqrt(max(1e-4,r*r-(yy-y)**2)),n),lin(k),st,e);
  ball(37,11.4,2.37,1.5,'#7f6f9a',36,16);band(36.4,11.8,1.1,.75);for(const y of[52,58.5,65,71.5])ball(y,2.35,5.2,1.1,'#b9a9cf',16,8);ball(85,8.4,2.71,1.6,'#7f6f9a',32,14);band(84.5,8.8,.9,.75);
  g.cyl(x,93,z,2.1,1.5,11,c,14,{e:.35});ball(106,3.7,5.6,1.3,'#c9b9df',20,10);g.cyl(x,109.4,z,1.05,.62,10,c2,10,{e:.28});g.cyl(x,119.4,z,.6,.34,12,lin('#d8483a'),8,{e:.1});g.cyl(x,131.4,z,.32,.05,11,lin('#e8e6e0'),6);
  glow(x,142.6,z,9,'#ff3322');glow(x,37,z,44,'#b57bff');glow(x,85,z,33,'#7f9bff');glow(x,106,z,15,'#ff8ad0');solid(x,z,37,37)}
/* ねじれながら細くなるガラスの塔 */
function twist(x,z){const H=174,k=lin('#8fa6b5'),n=33,g=B('land',x,z),sh=y=>{const t=y/H,s=(1-.47*Math.pow(t,1.15))*17.8,tw=t*2.15;return Array.from({length:n},(_,i)=>{const a=i/n*TAU,r=s*(1+.115*cos(3*a))*(1-.12*exp(-(angDiff(a,.5)**2)*9)),b=a+tw;return[cos(b)*r,sin(b)*r]})};
  loftT('led',x,z,range(6.2,H,48),sh,k,1.21,1.5);loftT('led',x,z,[0,6.2],()=>circ(18,36),lin('#5c6b76'),3.3,.9);g.cyl(x,6,z,20,20,.6,lin('#d3d8db'),36,{e:.7});const top=sh(H),b=g.n;for(const p of top)g.v(x+p[0],H-.4,z+p[1],0,1,0,0,0,lin('#525c63'));for(let i=1;i<n-1;i++)g.up(b,b+i,b+i+1);
  // いただきの、高さがちがう羽根
  const hh=i=>4+9*Math.pow(.5+.5*cos(i/n*TAU-1.2),2),L=B('led',x,z);for(let i=0;i<n;i++){const p=top[i],q=top[(i+1)%n],v=[[x+p[0],H-.4,z+p[1]],[x+q[0],H-.4,z+q[1]],[x+q[0]*.95,H+hh(i+1),z+q[1]*.95],[x+p[0]*.95,H+hh(i),z+p[1]*.95]],uv=[i*1.55,H,i*1.55+1.55,H+7.8];L.quad(v[1],v[0],v[3],v[2],k,uv,1.7,1.21);L.quad(v[0],v[1],v[2],v[3],k,uv,1.2,5.3)}
  glow(x,H+13,z,9,'#ff3322');glow(x,H,z,36,'#9fd0ff');solid(x,z,33,33)}
/* 先が細く、上のほうに丸い窓のあいた塔 */
function gateT(x,z,r=PI/2){const P=locP(x,z,r),k=lin('#7d95a8'),g=B('led',x,z),W=13,H1=118,H2=151,dm=5.2,D=y=>y<H1?lerp(13,dm,Math.pow(y/H1,.9)):lerp(dm,3.4,(y-H1)/(H2-H1)),hs=.31,e=1.35,cy=134.5,R=7.4,bw=round(2*W/1.55)*1.55;
  const Q=(a,b,c,d,v0,wd,v1)=>g.quad(a,b,c,d,k,[0,v0,wd,v1],e,hs),ys=range(0,H1,7);for(let i=0;i<7;i++){const y=ys[i],Y=ys[i+1],d0=D(y),d1=D(Y),ds=max(1,round(d0*2/1.55))*1.55;Q(P(-W,d0,y),P(W,d0,y),P(W,d1,Y),P(-W,d1,Y),y,bw,Y);Q(P(W,-d0,y),P(-W,-d0,y),P(-W,-d1,Y),P(W,-d1,Y),y,bw,Y);Q(P(W,d0,y),P(W,-d0,y),P(W,-d1,Y),P(W,d1,Y),y,ds,Y);Q(P(-W,-d0,y),P(-W,d0,y),P(-W,d1,Y),P(-W,-d1,Y),y,ds,Y)}
  Q(P(W,D(H1),H1),P(W,-D(H1),H1),P(W,-D(H2),H2),P(W,D(H2),H2),H1,9.3,H2);Q(P(-W,-D(H1),H1),P(-W,D(H1),H1),P(-W,D(H2),H2),P(-W,-D(H2),H2),H1,9.3,H2);
  // 丸い窓のまわり
  const hy=(H2-H1)/2,ca=atan2(hy,W),A=[];for(let i=0;i<32;i++)A.push(i/32*TAU);A.push(ca,PI-ca,PI+ca,TAU-ca);A.sort((a,b)=>a-b);const out=t=>{const c=cos(t),s=sin(t),m=min(W/max(abs(c),1e-6),hy/max(abs(s),1e-6));return[c*m,s*m]};
  for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length],U=[out(a),out(b),[cos(b)*R,sin(b)*R],[cos(a)*R,sin(a)*R]];for(const f of[1,-1]){const s=g.n;for(const u of U){const y=cy+u[1],p=P(u[0],f*D(y),y),n0=P(0,f)[0]-x,n2=P(0,f)[2]-z;g.v(p[0],p[1],p[2],n0,.02,n2,(u[0]+W)*bw/(2*W),y,k,e,hs)}f>0?g.I.push(s,s+1,s+2,s,s+2,s+3):g.I.push(s,s+2,s+1,s,s+3,s+2)}
    const p=U[3],q=U[2],y0=cy+p[1],y1=cy+q[1];g.quad(P(p[0],D(y0),y0),P(q[0],D(y1),y1),P(q[0],-D(y1),y1),P(p[0],-D(y0),y0),k,[0,0,1.5,3],2.2,5.5)}
  const l=B('land',x,z);l.quad(P(-W,D(H2),H2),P(W,D(H2),H2),P(W,-D(H2),H2),P(-W,-D(H2),H2),lin('#59646c'));for(const s of[-1,1]){const p=P(s*W,0);glow(p[0],H2+1.4,p[2],5,'#ff3322')}glow(x,cy,z,30,'#8fb8ff');glassT(x,z,r,32,32,5.6,{st:3,bare:1,cut:.6,tint:'#66747f',e:.8});l.box(x,5.6,z,34,.55,34,r,lin('#d3d8db'),{e:.6})}
/* 段々に重なる塔 */
function tiers(x,z){const s=B('land',x,z),st=lin('#d6cfbd');glassT(x,z,0,38,38,6.2,{st:3,bare:1,cut:.6,tint:'#8d8778',e:.8});s.box(x,6.2,z,39.4,.6,39.4,0,st,{e:.7});let y=6.8,w=32.5;for(let i=0;i<10;i++){const h=lerp(14.6,8.4,i/9),w1=w*1.075,c=w1*.17,W=w1/2;glassT(x,z,0,w,w,y+h,{y0:y,st:4,tint:'#c2b594',cut:w*.17,tp:1.075,bare:1,nosolid:1,e:1.25});s.box(x,y+h,z,w1*.93,.7,w1*.93,0,st,{b:1,e:1.1});for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])s.beam([x+a*(W-c*.45),y+h-.5,z+b*(W-c*.45)],[x+a*(W+.5),y+h+1.7,z+b*(W+.5)],.6,st,1.1);y+=h+.7;w*=.905}
  s.cyl(x,y,z,4.6,2.2,5,lin('#c9c2ae'),8,{e:.9});s.cyl(x,y+5,z,1.6,.1,17,lin('#d9d5c8'),8,{e:.7});glow(x,y+22,z,8,'#ff3322');glow(x,y+3,z,27,'#ffcf87')}

/* ---------- 川をわたる2本の橋 ---------- */
function riverBridges(){for(const e of TOWN.S.edges){if(!e.r.rb)continue;const X0=e.poly.at(0).x,W=e.w/2+e.sw+.8,z=e.poly.at(0).z,a=584-X0,b=668-X0;
    if(e.r.rb===1){deck(e,a,b,'#e8edf0','#c3c9cd',90);const px=650,H=46,g=B('land',px,z),c=lin('#e3e7ea'),cb=lin('#eef2f5');
      for(const s of[-1,1]){g.beam([px,-6,z+s*(W+1.4)],[px,20,z+s*(W+.9)],2.4,c,.4);g.beam([px,19.4,z+s*(W+.9)],[px,H-9,z+s*1.1],2.1,c,.55);solid(px,z+s*(W+1.3),2.6,2.6);glow(px,12,z+s*W,12,'#8fb8ff');pool(px-4,z+s*(W-3),7,'#8fb0ff',.6)}g.box(px,H-10,z,2.4,13,2.6,0,c,{e:.6});g.beam([px,17,z-W],[px,17,z+W],1.7,c,.45);g.cyl(px,H+3,z,.4,.06,6,c,6);glow(px,H+9,z,7,'#ff3322');glow(px,H-3,z,22,'#a8c8ff');
      for(let i=0;i<9;i++)for(const s of[-1,1]){const y=H-1-i*.95;g.beam([px-.8,y,z+s*.8],[px-9-i*6.5,1,z+s*(W-.4)],.15,cb,.55);if(i<4)g.beam([px+.8,y,z+s*.8],[px+7+i*3.2,.6,z+s*(W-.4)],.15,cb,.55);if(i%2===0)glow(px-9-i*6.5,1.4,z+s*(W-.4),2.6,'#9fd0ff')}
      for(const s of[-1,1])for(const[y,o,h,k]of[[.5,-.1,.06,'#7fc0ff'],[-1,.40,.12,'#a06bff']])g.box(626,y,z+s*(W+o),83,h,.05,0,lin(k),{e:2.6,b:1});
      for(let x=590;x<664;x+=18)for(const s of[1,-1])if(abs(x-px)>4)lampS({x,z:z+s*(e.w/2+.9),nx:0,nz:-s,dx:1,dz:0},7.4)}
    else{deck(e,a,b,'#6a7a72','#59665f',40);const c=lin('#5f7269'),n=10,X=i=>lerp(589,663,i/n),Y=i=>i===0||i===n?.8:6.6+3.2*sin(PI*i/n);for(const s of[-1,1]){const zz=z+s*(W-.2);for(let i=0;i<n;i++){const g=B('land',X(i),zz);g.beam([X(i),Y(i),zz],[X(i+1),Y(i+1),zz],.55,c,.12);g.beam([X(i),.8,zz],[X(i+1),.8,zz],.5,c,.12);if(i)g.beam([X(i),.8,zz],[X(i),Y(i),zz],.34,c,.1);if(i&&i<n-1)i<n/2?g.beam([X(i),Y(i),zz],[X(i+1),.8,zz],.28,c,.1):g.beam([X(i),.8,zz],[X(i+1),Y(i+1),zz],.28,c,.1);if(i%2)glow(X(i),Y(i)+.2,zz,4,'#ffbf70')}}
      for(let i=1;i<n;i++){const g=B('land',X(i),z);g.beam([X(i),Y(i)-.2,z-W],[X(i),Y(i)-.2,z+W],.36,c,.12);if(i<n-1)g.beam([X(i),Y(i)-.2,z-W],[X(i+1),Y(i+1)-.2,z+W],.18,c);pool(X(i),z,5,'#ffbf78',.4)}
      for(const x of[587,665])for(const s of[-1,1]){const g=B('solid',x,z),zz=z+s*(W+.5),k=lin('#cbc3b0');g.box(x,-3,zz,2.4,8,2.2,0,k,{e:.14,ao:.7});g.box(x,5,zz,2.9,.5,2.7,0,k,{e:.2});solid(x,zz,2.4,2.2);glow(x,6,zz,4,'#ffd08a')}}}}
/* 街灯（車道側の長い腕と、歩道側の短い腕） */
function lampS(p,h=8.6,two){if(p.bad)return;const g=B('prop',p.x,p.z),c=lin('#4d555c'),r=atan2(p.nx,p.nz);g.cyl(p.x,0,p.z,.12,.07,h,c,7);g.cyl(p.x,0,p.z,.2,.18,.9,c,8);for(const s of two?[1,-1]:[1]){const L=s>0?2.6:1.5,y=s>0?h:h-2.6,x=p.x+p.nx*L*s,z=p.z+p.nz*L*s;g.beam([p.x,y-.5,p.z],[x,y,z],.08,c);g.box(x,y-.08,z,.32,.10,.95,r,lin('#fff6e6'),{e:2.6,b:1});glow(x,y-.12,z,5.4,'#fff0d6');pool(x,z,s>0?9:5,'#ffe2bd',s>0?.8:.5)}solid(p.x,p.z,.3,.3)}

/* ---------- 東の岸：高いビルの街 ---------- */
function towersE(){const F=glassT,pod=(x,z,w,d,h,sd,tint='#8d9aa3')=>{const W=w/2,D=d/2,s=B('solid',x,z);F(x,z,0,w,d,h,{y0:4.4,st:3,tint,cut:.6,bare:1,e:.8});s.box(x,4.15,z,w+1.8,.35,d+1.8,0,lin('#c9cdd0'),{b:1,e:.5});s.box(x,h,z,w-.4,1,d-.4,0,lin('#a4abaf'));s.box(x,0,z,w-.3,4.3,d-.3,0,lin('#3a4046'));
    if(sd.includes('w'))shopRow(x-W,z+D,x-W,z-D);if(sd.includes('e'))shopRow(x+W,z-D,x+W,z+D);if(sd.includes('n'))shopRow(x-W,z-D,x+W,z-D);if(sd.includes('s'))shopRow(x+W,z+D,x-W,z+D)};
  pod(720.6,240,40.6,64,15,'wesn');F(722,250,0,26.35,24.8,60,{st:0,tint:'#7f97a8',edge:1.2});F(713,220,0,20,18,42,{st:3,tint:'#a9b0b2'});
  pod(717.6,314,33.6,52,19,'wesn','#9aa4b0');F(714,302,0,24.8,23.2,70,{st:2,tint:'#8496a6',e:1.1});screenS(700.6,6.2,325,-PI/2,21,10.6);screenS(717,6.2,340.2,0,22,10.6);screenS(734.6,6.2,322,PI/2,17,8.5);
  pod(717.6,402,33.6,48,17,'wesn');F(716,411,0,23.2,21.7,58,{st:1,tint:'#90a2ad'});screenS(717,5.8,377.8,PI,22,9.8);screenS(700.6,5.8,394,-PI/2,18,9.4);
  pod(720.6,483,40.6,59,14,'wesn');F(712,498,0,20.2,23.2,64,{st:0,tint:'#8fa3b5',edge:1});F(731,468,0,18.6,20.2,50,{st:3,tint:'#b0b2ac'});
  pod(785.3,240,44.4,64,16,'wesn');F(785,238,0,29.4,29.4,98,{st:0,tint:'#7c93a8',edge:1.4,mast:12});tiers(787.3,311);
  pod(788.4,402,37,46,18,'wesn');F(789,405,0,31,26.3,104,{st:2,tint:'#8aa0b2',edge:1.1,tp:.86,mast:14});screenS(769.8,6.2,398,-PI/2,20,10.4);screenS(788,6.2,378.8,PI,24,10.4);
  pod(785.3,483,44.4,59,15,'wesn');F(786,484,0,26.3,26.3,88,{st:1,tint:'#94a4ac',edge:1});
  twist(863,266);pearl(868,360);gateT(864,466);
  F(884,214,.2,26.3,24.8,112,{st:0,tint:'#8398a9',edge:1.2,mast:16});F(842,209,0,23.2,23.2,74,{st:3,tint:'#a5adb0'});F(888,312,.35,23.2,21.7,96,{st:1,tint:'#8ba0ae'});F(890,412,-.3,24.8,20.2,108,{st:2,tint:'#7f95a6',mast:12});F(886,516,0,26.3,24.8,92,{st:0,tint:'#9aa7ad',edge:1});F(842,518,0,21.7,20.2,66,{st:3,tint:'#b3b1a6'})}

/* ---------- 西の岸：石造りの建物と遊歩道 ---------- */
/* 川を向いた石造りの建物。st=0丸屋根 1時計塔 2段々の頂 3円柱と三角の飾り */
function bund(z,w,h,st,tint){const d=17,xf=547.4,x=xf-d/2,r=PI/2,D=d/2,W=w/2,nb=round(w/3.4),P=bld({x,z,r,w,d,h,fac:st%2?'archF':'stoneF',tint,bay:w/nb,fl:4.1}),S=B('solid',x,z),L=B('land',x,z),st1=lin('#d8cfbb'),st2=lin('#c4baa4'),gr=lin('#7fa08c'),bx=(a,b,y,ww,hh,dd,k=st1,e=.16)=>{const q=P(a,b,0);S.box(q[0],y,q[2],ww,hh,dd,r,k,{b:1,e})};
  bx(0,0,0,w+.7,1.1,d+.7,st2,.05);bx(0,0,5.0,w+.8,.55,d+.8);bx(0,0,h-4.6,w+.5,.4,d+.5);bx(0,0,h-.5,w+1.7,.9,d+1.7,st1,.24);bx(0,0,h+.4,w-.4,1.2,d-.4,st2,.16);for(let i=0;i<=nb;i++)bx(-W+i*w/nb,D+.15,h-1.05,.42,.55,.7,st1,.2);
  // 入口と、壁の足もとの照明
  bx(0,D+.55,0,5.2,6.4,1.1,st1,.18);{const q=P(0,D+1.13,0);S.box(q[0],0,q[2],2.8,4.8,.08,r,lin('#2b2018'));for(const u of[-.62,.62])for(const[y,hh]of[[.75,1.0],[1.9,1.0],[3.35,.95]]){const v=P(u,D+1.18,0);B('prop',x,z).box(v[0],y,v[2],.92,hh,.03,r,lin('#8f6a38'),{e:.75})}glow(q[0]+.8,3.6,q[2],7,'#ffc070');pool(q[0]+3,q[2],5,'#ffb35c',.9)}
  for(let i=0;i<round(w/6.8);i++){const q=P(-W+(i+.5)*6.8,D+2,0);pool(q[0],q[2],3.6,'#ffa94e',.6)}
  if(st===0||st===3){const n=6,pw=min(w-6,17);for(let i=0;i<n;i++){const q=P((i/(n-1)-.5)*pw,D+.62,0);S.cyl(q[0],5.5,q[2],.56,.46,h-10.4,st1,12,{e:.3});S.box(q[0],5.4,q[2],1.3,.5,1.3,r,st1,{e:.2})}bx(0,D+.62,h-4.9,pw+2,1.2,1.5,st1,.26)}
  if(st===0){const c=P(0,0,0);L.cyl(c[0],h+1.4,c[2],6.4,6.4,2,st2,24,{e:.3});for(let i=0;i<12;i++){const a=i/12*TAU;L.cyl(c[0]+cos(a)*5.6,h+3.4,c[2]+sin(a)*5.6,.36,.32,4.2,st1,7,{e:.55})}L.cyl(c[0],h+3.4,c[2],4.7,4.7,4.2,lin('#a99f8a'),20,{e:.5});L.cyl(c[0],h+7.6,c[2],6.2,6,.8,st1,24,{e:.45});L.geom(new T.SphereGeometry(5.5,24,9,0,TAU,0,PI/2),new T.Matrix4().makeScale(1,1.05,1).setPosition(c[0],h+8.3,c[2]),gr,.42);L.cyl(c[0],h+13.6,c[2],1.1,.9,2,st1,10,{e:.8});L.cyl(c[0],h+15.6,c[2],.9,.05,2.6,lin('#6f907e'),8,{e:.3});glow(c[0]+4,h+9,c[2],20,'#ffc983')}
  if(st===1){const c=P(0,D-4.4,0),t=7.4;L.box(c[0],h,c[2],t,13.5,t,r,st1,{e:.34});for(const a of[-1,1])for(const b of[-1,1])L.box(c[0]+a*t/2,h,c[2]+b*t/2,1.2,14.6,1.2,r,st2,{e:.3});L.box(c[0],h+13.5,c[2],t+1.5,.8,t+1.5,r,st1,{b:1,e:.4});for(let i=0;i<4;i++){const q=i*PI/2;board('clock',c[0]+sin(q)*(t/2+.12),h+5.6,c[2]+cos(q)*(t/2+.12),q,5.4,5.4,0);glow(c[0]+sin(q)*(t/2+1.4),h+8.3,c[2]+cos(q)*(t/2+1.4),9,'#ffe3a6')}
    L.box(c[0],h+14.3,c[2],5.6,4.4,5.6,r,st2,{e:.5});const y=h+18.7,V=3.4;for(const[a,b,u,v]of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])L.tri([c[0]+a*V,y,c[2]+b*V],[c[0]+u*V,y,c[2]+v*V],[c[0],y+8.4,c[2]],gr,.3);L.cyl(c[0],y+8,c[2],.14,.05,4,st1,5)}
  if(st===2){let y=h+1.4;for(const[k,hh]of[[.72,4.2],[.46,4.4],[.22,4.6]]){bx(0,0,y,w*k,hh,d*k+1,st1,.36);for(let i=0;i<5;i++)bx((i/4-.5)*w*k*.92,(d*k+1)/2+.12,y,.5,hh+.5,.3,st2,.6);y+=hh}for(let i=0;i<7;i++)bx((i/6-.5)*w*.8,D+.3,5.6,.62,h-6.4,.5,st1,.24);const c=P(0,0,0);L.cyl(c[0],y,c[2],.3,.06,9,lin('#b9b2a2'),6);glow(c[0],y+9.4,c[2],5,'#ff3322');glow(c[0],h+8,c[2],20,'#ffc983')}
  if(st===3){const y=h+1.6;for(const s of[-1,1]){const a=P(-6.2*s,s*(D-1),y),b=P(6.2*s,s*(D-1),y),c=P(0,s*(D-1),y+3.4);S.tri(a,b,c,st1,.3)}S.quad(P(-6.2,-D+1,y),P(-6.2,D-1,y),P(0,D-1,y+3.4),P(0,-D+1,y+3.4),st2);S.quad(P(6.2,D-1,y),P(6.2,-D+1,y),P(0,-D+1,y+3.4),P(0,D-1,y+3.4),st2);for(const s of[-1,1]){const c=P(s*(W-2.6),D-2.6,0);L.cyl(c[0],h+1.4,c[2],2.1,2.1,3.6,st1,12,{e:.45});L.cyl(c[0],h+5,c[2],2.4,.1,3.6,gr,12,{e:.3})}}
  return P}
function planterS(x,z,w,d,h=.55){B('solid',x,z).box(x,0,z,w,h+.17,d,0,lin('#a9a397'));B('hedge',x,z).box(x,h+.1,z,w-.2,.42,d-.2,0,lin('#86a552'));w>d?fringe(x-w/2+.1,z,x+w/2-.1,z,h+.52,d-.2):fringe(x,z-d/2+.1,x,z+d/2-.1,h+.52,w-.2);solid(x,z,w,d)}
const GZ=[200,280,360,440,520],crossZ=(z,m)=>GZ.some(q=>abs(z-q)<m);
function riverside(){let i=0;const G=['#7aa552','#8aac55','#6d9a4a'];
  for(const[a,b]of[[207.4,272.4],[287.6,347.6],[372.6,426.4],[453.6,512.6]]){let z=a;const W=(b-a-1.6)/3;for(let j=0;j<3;j++,i++){bund(z+W/2,W,[25,21,29,24,22,27,23,26,20,28,24,22][i],[2,0,3,1,3,0,2,3,1,0,3,2][i],pick(['#fff','#f7ead2','#efe4d2','#f3e3cf']));z+=W+.8}}
  // 石だたみの遊歩道（両岸）
  for(let a=184;a<536;a+=8){const b=a+8;if((b>352&&a<368)||(b>193&&a<206))continue;const k=[1,1,1];B('paveS',582,a+4).quad([575.2,.165,b],[bankW(b)-.4,.165,b],[bankW(a)-.4,.165,a],[575.2,.165,a],k,[575.2/4,b/4,bankW(b)/4,a/4]);B('paveS',668,a+4).quad([bankE(b)+.4,.165,b],[676,.165,b],[676,.165,a],[bankE(a)+.4,.165,a],k,[0,b/4,4,a/4])}
  for(let z=210,k=0;z<512;z+=7.4,k=(k+1)%3){if(abs(z-360)<17||abs(z-440)<11)continue;const x=579.6,e=bankE(z)+3.4;if(k===0){planterS(x,z,2,3.4);treeN(x,z,.62,undefined,pick(G))}else if(k===1)lampOld(bankW(z)-3.2,z,'#ffd9a0',4.2);else{const g=B('prop',x,z),w=lin('#7a5a3c');g.box(x+2,.17,z,.55,.42,2.2,0,w);g.box(x+1.75,.6,z,.08,.5,2.2,0,w)}
    if(k===1)treeN(e+5.4,z,rr(.7,.9),undefined,pick(G));else if(k===2)lampOld(e,z,'#e6f0ff',4.2)}
  // 手すりと、足もとの光の帯
  for(let z=184;z<=538;z+=3){if(abs(z-360)<11||abs(z-200)<7||abs(z-440)<2)continue;const x=bankW(z)-.55,y=bankE(z)+.55;for(const[X,s,c]of[[x,-1,'#ffb25a'],[y,1,'#5fa8ff']]){const g=B('prop',X,z);g.box(X,1.02,z,.1,.07,3.02,0,lin('#bfa46a'),{b:1});for(const h of[.36,.7])g.box(X,h,z,.03,.03,3,0,lin('#8d9498'),{b:1});g.box(X,.17,z,.07,.9,.07,0,lin('#6f777c'));g.box(X-s*.3,.17,z,.05,.05,2.9,0,lin(c),{e:1.8})}}}
/* 遊覧船 */
function boats(){const hu=lin('#e9e6dd'),bt=(x,z,L,c1,c2)=>{const y=-2.75,g=B('land',x,z),W=2.7,l=L/2,S=[[-l,W*.8],[-l*.6,W],[l*.45,W],[l*.8,W*.62],[l,.06]];for(let i=0;i<4;i++){const[a,u]=S[i],[b,v]=S[i+1];g.quad([x+u*.82,y,z+b-(b-a)],[x+u*.82,y,z+a],[x+u,y+1.5,z+a],[x+u,y+1.5,z+a],hu);g.quad([x+v*.82,y,z+b],[x+u*.82,y,z+a],[x+u,y+1.5,z+a],[x+v,y+1.5,z+b],hu);g.quad([x-u*.82,y,z+a],[x-v*.82,y,z+b],[x-v,y+1.5,z+b],[x-u,y+1.5,z+a],hu);g.quad([x-v,y+1.5,z+b],[x+v,y+1.5,z+b],[x+u,y+1.5,z+a],[x-u,y+1.5,z+a],lin('#8a6d4c'))}const u=S[0][1];g.quad([x+u*.82,y,z-l],[x-u*.82,y,z-l],[x-u,y+1.5,z-l],[x+u,y+1.5,z-l],hu);
    for(const[y0,h,w,ln,o]of[[1.5,2.5,4.5,L*.68,-.06],[4.1,2.3,3.9,L*.5,-.08]]){const zc=z+L*o,yt=y+y0+h;g.box(x,y+y0,zc,w,h,ln,0,lin('#27323b'));g.box(x,y+y0+h*.62,zc,w+.05,.16,ln+.05,0,lin('#ffd49a'),{e:1.5});g.box(x,y+y0,zc,w+.06,h*.30,ln+.06,0,hu);g.box(x,yt,zc,w+.7,.18,ln+1,0,hu,{b:1});for(let i=0;i<=8;i++)for(const s of[-1,1])g.box(x+s*w/2,y+y0,zc+(i/8-.5)*ln,.14,h,.22,0,hu,{e:.12});for(let i=0;i<8;i++)for(const s of[-1,1]){const X=x+s*(w/2+.012),za=zc+(i/8-.5)*ln,zb=za+ln/8,ya=y+y0+h*.3,e=11+(i*7+(s>0?3:0)+floor(z))%5*3;g.quad([X,ya,s>0?zb:za],[X,ya,s>0?za:zb],[X,yt,s>0?za:zb],[X,yt,s>0?zb:za],lin('#40301f'),undefined,e)}for(const s of[-1,1]){const Z=zc+s*(ln/2+.012),xa=x-s*w/2,xb=x+s*w/2,ya=y+y0+h*.3;g.quad([xa,ya,Z],[xb,ya,Z],[xb,yt,Z],[xa,yt,Z],lin('#40301f'),undefined,16)}/* 夜は船室に明かりがつく */for(const s of[-1,1])g.box(x+s*(w/2+.36),yt+.02,zc,.05,.08,ln+1,0,lin(c1),{e:3});for(const s of[-1,1])g.box(x,yt+.02,zc+s*(ln/2+.5),w+.7,.08,.05,0,lin(c2),{e:3})}glow(x,y+5,z,16,c1);glow(x,y+3,z+4,12,c2)};
  bt(603,304,24,'#ffb43c','#ff5a8a');bt(648,410,22,'#42c8ff','#b06bff');bt(604,486,18,'#ff6a3c','#ffd25a')}

/* ---------- 西の岸の裏：商店街と古い路地 ---------- */
/* 店つきの建物：1階が店、上は古いれんが(kd=0)か集合住宅(1) */
function shopS(x,z,r,w,d,fl,kd){const P=locP(x,z,r),W=w/2,D=d/2,H=4+fl*3.2,k=lin(pick(kd?['#fff','#f3e6d6','#e2e6e4','#f6dccb']:['#fff','#f4e4da','#e6e8ec'])),p=B('prop',x,z),S=B('solid',x,z),C4=[[[-W,D],[W,D]],[[W,D],[W,-D]],[[W,-D],[-W,-D]],[[-W,-D],[-W,D]]],u=C4.map(()=>floor(rnd()*4));
  for(let f=0;f<fl;f++)C4.forEach(([a,b],i)=>wallN(P,x,z,a,b,4+f*3.2,7.2+f*3.2,kd?2+f%2:0,u[i],'lane',k));for(let i=1;i<4;i++)wallN(P,x,z,...C4[i],0,3.99,1,u[i],'lane',k);const A=P(-W,D),C=P(W,D);shopRow(C[0],C[2],A[0],A[2],{w,h:4,p:.17});
  if(!kd&&fl<4)kiri(P,x,z,r,W,D,H,lin(pick(['#6a5a50','#5b5450','#7a5a4a'])),2,.5,.25,.5,'#8e8a84',0);
  else{S.quad(P(-W,D,H),P(W,D,H),P(W,-D,H),P(-W,-D,H),lin('#6d6a64'));for(const[a,b,ww,dd]of[[0,D-.12,w,.24],[0,-D+.12,w,.24],[W-.12,0,.24,d],[-W+.12,0,.24,d]]){const q=P(a,b);S.box(q[0],H-.05,q[2],ww,.9,dd,r,lin('#a89f8f'))}const q=P(-W*.4,-D*.3),v=P(W*.35,0);S.box(q[0],H,q[2],1.6,.9,1.6,r,lin('#8b8b86'));S.cyl(q[0],H+.9,q[2],1,1,1.5,lin('#c9ced0'),10);S.box(v[0],H,v[2],2.4,2.3,2.6,r,lin('#9c988e'))}
  // 横の看板、縦のネオン、ちょうちん、室外機
  sign('sh'+floor(rnd()*16),P,-w*.40,w*.40,4.12,4.12+w*.2,D+.16,NE);{const q=P(0,D+1.2),v=P(0,D+3.4);const c=pick(SN);glow(q[0],4.12+w*.1,q[2],w*.7,c);pool(v[0],v[2],w*.42,c,.09)}
  if(rnd()<.85){const s=rnd()<.5?1:-1,hh=min(4.4,H-5.4),y=5.1,c=pick(SN),q=P(s*(W-.3),D+.85),v=P(s*(W-.3),D+1.5),v2=P(s*(W-.6),D+4.6),e=P(s*(W-.3),D,y+hh*.8);if(hh>2){board('sv'+floor(rnd()*16),q[0],y,q[2],r+PI/2,hh*.27,hh,1,undefined,NE);p.box(q[0],y-.08,q[2],hh*.27+.14,hh+.16,.1,r+PI/2,lin('#1d2024'));p.beam(e,[q[0],y+hh*.8,q[2]],.06,lin('#33373b'));glow(v[0],y+hh/2,v[2],hh*1.2,c);pool(v2[0],v2[2],2.4,c,.17)}}
  if(rnd()<.55)for(const a of[-.42,.42]){const q=P(a*w,D+.5);p.lantern(q[0],3.35,q[2],.30,.62,0);p.cyl(q[0],2.72,q[2],.035,.05,.32,lin('#e0a030'),5);glow(q[0],3.3,q[2],2.4,'#ff5a34')}
  for(let i=0;i<fl;i++)if(rnd()<(kd?.85:.35)){const q=P(rr(-.4,.4)*w,D+.32);p.box(q[0],5.0+i*3.2,q[2],.85,.62,.42,r,lin('#d5d7d3'))}
  solid(x,z,w,d,r)}
/* 路地の家並み（石の門がついた2階建て）。z=正面、s=1で南向き */
function laneRow(x0,x1,z,s,d=8.6){const n=max(1,round((x1-x0)/6.4)),w=(x1-x0)/n,x=(x0+x1)/2,r=s>0?0:PI,zc=z-s*d/2,P=locP(x,zc,r),W=(x1-x0)/2,D=d/2,k=lin(pick(['#fff','#f3e2d8','#e4e6ea'])),br=lin('#8d6a58'),rf=lin(pick(['#6a564c','#5d5450','#75594a']));[[[-W,D],[W,D]],[[W,D],[W,-D]],[[W,-D],[-W,-D]],[[-W,-D],[-W,D]]].forEach(([a,b],u)=>{wallN(P,x,zc,a,b,0,3.2,1,u,'lane',k);wallN(P,x,zc,a,b,3.2,6.4,0,u,'lane',k)});
  kiri(P,x,zc,r,W,D,6.4,rf,2,.62,.2,.45,'#8e8a84',0);const p=B('prop',x,zc),S=B('solid',x,zc);
  for(let i=0;i<n;i++){const a=-W+(i+.5)*w,c=P(a,D*.45),f=P(a,D*.45+1.02);S.box(c[0],6.9,c[2],1.7,1.9,2,r,br);p.box(f[0],7.25,f[2],1.3,1.2,.06,r,lin(i%2?'#b98f58':'#4a5a66'),{e:i%2?.6:0});face(B('roof',x,zc),[P(a-1.05,D*.45+1.3,8.7),P(a+1.05,D*.45+1.3,8.7),P(a+1.05,D*.1,9.25),P(a-1.05,D*.1,9.25)],[[0,0],[2.1,0],[2.1,2],[0,2]],rf,2);if(i){const q=P(-W+i*w,0);S.box(q[0],6.6,q[2],.4,3.2,1.6,r,br)}}
  solid(x,zc,x1-x0,d)}
/* 物干しざおと洗濯物、ちょうちんのひも */
function laundry(x,z0,z1,y){const p=B('prop',x,(z0+z1)/2);p.beam([x,y,z0],[x,y,z1],.05,lin('#b99a5a'));for(let z=z0+.4;z<z1-.8;){const w=rr(.35,.8),h=rr(.6,1.15);p.box(x,y-h,z+w/2,.03,h,w,0,lin(pick(['#e8edf0','#7f9cc0','#c8746a','#e6d9ae','#4d5f78','#a9c4a0','#c33f4a','#f1efe6'])),{b:1});z+=w+rr(.08,.3)}}
function lanterns(x0,z0,x1,z1,y,n){const p=B('prop',(x0+x1)/2,(z0+z1)/2);let q=null;for(let i=0;i<=n;i++){const t=i/n,X=lerp(x0,x1,t),Z=lerp(z0,z1,t),Y=y-.5*4*t*(1-t);if(q)p.beam(q,[X,Y,Z],.02,lin('#2a2a2c'));q=[X,Y,Z];if(i&&i<n){p.lantern(X,Y-.3,Z,.21,.42,0);glow(X,Y-.3,Z,1.7,'#ff5a34')}}pool((x0+x1)/2,(z0+z1)/2,3.2,'#ff6a3c',.22)}
function oldTown(){const seg=[[207.4,237.4],[242.6,272.4],[287.6,317.4],[322.6,347.4],[372.6,397.4],[402.6,426.4],[453.6,477.4],[482.6,512.4]],blk=[[207.4,272.4],[287.6,347.4],[372.6,426.4],[453.6,512.4]];
  for(const[a,b]of seg){const n=max(2,round((b-a)/7.6)),w=(b-a)/n;for(let j=0;j<n;j++)shopS(495.2,a+(j+.5)*w,PI/2,w-.06,10,pick([2,2,3,3]),rnd()<.42?1:0)}
  for(const[a,b]of blk){const n=round((b-a)/8.1),w=(b-a)/n;for(let j=0;j<n;j++)shopS(521.2,a+(j+.5)*w,-PI/2,w-.06,10.8,pick([2,3,3,4]),rnd()<.5?1:0);laneRow(472.6,489.6,a,-1,8.2);laneRow(472.6,489.6,b,1,8.2)}
  for(const[zl,nm]of[[240,'rd0'],[320,'rd2'],[400,'rd0'],[480,'rd2']]){laneRow(472.6,489.6,zl-2.7,1);laneRow(472.6,489.6,zl+2.7,-1);for(let x=474.6;x<489;x+=2.9)if(rnd()<.8)laundry(x,zl-2.6,zl+2.6,rr(4.2,5.2));for(const x of[476,482,488])lanterns(x,zl-2.6,x,zl+2.6,4,4);
    const g=B('solid',499.4,zl),k=lin('#cbc3b0');for(const s of[-1,1])g.box(499.4,0,zl+s*2.38,1.1,4.6,.4,0,k,{e:.14});g.box(499.4,4.6,zl,1.2,.9,5.1,0,k,{b:1,e:.2});g.box(499.4,5.5,zl,.8,.8,2.6,0,k,{e:.2});board(nm,500.05,4.68,zl,PI/2,2.5,.78,0);glow(500.8,4.4,zl,5,'#ffbf70');pool(501.6,zl,3.2,'#ffb765',.5);
    for(const x of[478.4,486.2]){const p=B('prop',x,zl+2.2);p.box(x,0,zl+2.32,.9,.9,.55,0,lin('#7a5a3c'));for(let q=0;q<5;q++)p.ball(x-.32+q*.16,1,zl+2.28,.12,lin(pick(['#d8702a','#c23a2a','#e0c23a','#6fa03e'])),0,.9,0);p.box(x-1.6,0,zl+2.36,.42,.46,.42,0,lin('#3f6fa0'))}}
  // プラタナスの並木と、西のはしの木
  for(let z=209;z<511;z+=9)for(const s of[-1,1])if(!crossZ(z,13)&&!(s<0&&[240,320,400,480].some(q=>abs(z+2-q)<4.4)))treeN(508+s*5.7,z+(s<0?2:0),rr(.92,1.12),6,pick(['#8aa552','#94ad58','#7f9c4c']));
  for(let z=208;z<514;z+=8.5)if(!crossZ(z,14))treeN(454.4,z,rr(.7,.95),undefined,pick(['#6d9a4a','#7aa552']))}

/* ---------- 道ばたの物 ---------- */
/* 中心の交差点の上の、丸い歩道橋 */
function ringWalk(x,z){const R0=19.2,R1=23.4,n=44,y=6.1,g=B('solid',x,z),p=B('prop',x,z),c=lin('#c3c8cb'),c2=lin('#9aa1a5'),fl=lin('#b0aca2'),bl=lin('#58b8ff'),rl=lin('#d9dde0'),P=(a,r,h)=>[x+cos(a)*r,h,z+sin(a)*r];
  for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;g.quad(P(b,R0,y),P(b,R1,y),P(a,R1,y),P(a,R0,y),fl);g.quad(P(a,R0+.4,y-.9),P(a,R1-.4,y-.9),P(b,R1-.4,y-.9),P(b,R0+.4,y-.9),c2);g.quad(P(b,R1-.4,y-.9),P(a,R1-.4,y-.9),P(a,R1,y+.12),P(b,R1,y+.12),c);g.quad(P(a,R0+.4,y-.9),P(b,R0+.4,y-.9),P(b,R0,y+.12),P(a,R0,y+.12),c);
    g.quad(P(b,R1+.03,y-.30),P(a,R1+.03,y-.30),P(a,R1+.05,y-.10),P(b,R1+.05,y-.10),bl,0,2.8);g.quad(P(a,R0-.03,y-.30),P(b,R0-.03,y-.30),P(b,R0-.05,y-.10),P(a,R0-.05,y-.10),bl,0,2.8);
    for(const r of[R0+.12,R1-.12]){g.beam(P(a,r,y+1.15),P(b,r,y+1.15),.06,rl);g.beam(P(a,r,y),P(a,r,y+1.15),.045,c2);for(const h of[.35,.65,.92])p.beam(P(a,r,y+h),P(b,r,y+h),.02,c)}}
  for(const a of[.62,.95,2.19,2.52,3.76,4.09,5.33,5.66]){const q=P(a,21.3,0);g.cyl(q[0],0,q[2],.46,.46,y-.9,c2,12);g.cyl(q[0],y-1.9,q[2],.46,1.3,1,c2,12);solid(q[0],q[2],1,1);pool(q[0],q[2],4.6,'#64b4ff',.6)}
  for(const s of[1,-1])for(const u of[1,-1]){const X=x+s*9.6,m=18,z0=z+u*21.2,L=13;for(let i=0;i<m;i++)g.box(X,y-(i+1)*y/m-.02,z0+u*(i+.5)*L/m,2,.34,L/m+.06,0,i%2?c:c2,{b:1});for(const o of[-1.05,1.05]){g.beam([X+o,y+1.1,z0],[X+o,1.15,z0+u*L],.06,rl);for(let i=0;i<=6;i++)p.beam([X+o,y*(1-i/6)+.05,z0+u*i*L/6],[X+o,y*(1-i/6)+1.08,z0+u*i*L/6],.04,c2)}solid(X,z0+u*L*.55,2.2,L*.85)}
  for(const[a,b,r]of[[0,-1,PI],[-1,0,-PI/2],[0,1,0],[1,0,PI/2]])board('ban',x+a*(R1+.06),y-.84,z+b*(R1+.06),r,8.6,1,0,undefined,[1.6,1.6,1.6])}
/* シェア自転車の列 */
function bikes(p,n,col){if(p.bad)return;const r=atan2(p.nx,p.nz),g=B('prop',p.x,p.z),k=lin(col),dk=lin('#1b1d20');for(let i=0;i<n;i++){const X=p.x+p.dx*i*.62,Z=p.z+p.dz*i*.62,t=r+.16*sin(i*2.7),s=sin(t),c=cos(t),q=(f,y,o=0)=>[X+s*f+c*o,y,Z+c*f-s*o];for(const f of[-.52,.52])for(let j=0;j<12;j++){const a=j/12*TAU,b=(j+1)/12*TAU,W=(u,R,o)=>q(f+cos(u)*R,.50+sin(u)*R,o);g.quad(W(a,.33,.02),W(b,.33,.02),W(b,.285,.02),W(a,.285,.02),dk);g.quad(W(b,.33,-.02),W(a,.33,-.02),W(a,.285,-.02),W(b,.285,-.02),dk)}
    for(const[a,b,w,m]of[[q(-.10,.45),q(.38,.98),.05,k],[q(-.10,.45),q(-.2,1.0),.036,k],[q(.52,.5),q(.36,1.18),.036,k],[q(-.52,.5),q(-.10,.45),.05,k],[q(-.52,.5),q(-.17,.82),.03,k],[q(-.86,.72),q(-.40,.87),.05,k]])g.beam(a,b,w,m);const w=q(.34,1.18),h=q(-.21,1.02),b=q(.62,.92);g.box(w[0],w[1],w[2],.5,.04,.05,t,dk);g.box(h[0],h[1],h[2],.14,.06,.26,t,dk);g.box(b[0],b[1],b[2],.30,.03,.24,t,dk,{b:1});for(const o of[-.15,.15]){const v=q(.62,.92,o);g.box(v[0],v[1],v[2],.015,.19,.24,t,lin('#6f777c'))}for(const f of[.51,.74]){const v=q(f,.92);g.box(v[0],v[1],v[2],.30,.19,.015,t,lin('#6f777c'))}}}
/* バス停。r の向きが車道 */
function busStopS(x,z,r){const P=locP(x,z,r),p=B('prop',x,z),c=lin('#5a6268');for(const a of[-2.6,2.6]){const q=P(a,-.6);p.box(q[0],.17,q[2],.1,2.5,.1,r,c)}const q=P(0,-.1),b=P(0,-.66),a=P(1.6,-.72),s=P(3.7,.5),l=P(0,.8);p.box(q[0],2.66,q[2],6,.12,1.7,r,lin('#8a949a'),{b:1});p.box(q[0],2.61,q[2],5.4,.05,.1,r,lin('#fff6e4'),{e:2.4,b:1});p.box(b[0],.6,b[2],3.4,.07,.4,r,lin('#a9794a'),{b:1});board('ad2'+floor(rnd()*8),a[0],.55,a[2],r,2.4,1.3,1,'#33383c');p.cyl(s[0],0,s[2],.05,.05,2.8,lin('#7d868c'),6);board('busS',s[0],1.5,s[2],r+PI/2,.62,1.22,1);glow(q[0],2.5,q[2],4,'#fff0d8');pool(l[0],l[2],3.6,'#ffe9c8',.8);solid(b[0],b[2],5.4,.5,r)}
function streetS(){const t=TOWN.S,G=['#7aa552','#8aac55','#6d9a4a'];
  // 広場と、東のはしの並木
  for(const[a,b,c,d]of[[823,303,898,340],[823,380,898,424]])B('paveS',(a+c)/2,(b+d)/2).flat(rect(a,b,c,d),.02,[.96,.97,1],1/4);for(let z=304;z<424;z+=10)if(abs(z-360)>14)treeN(827,z,rr(.7,.85),undefined,pick(G));for(let z=208;z<514;z+=11)if((z<300||z>428)&&!crossZ(z,13))treeN(823,z,rr(.7,.9),undefined,pick(G));
  for(const[x,z]of[[704,344],[716,344],[728,344],[771,344],[784,344],[704,375],[728,375],[797,375]])planterS(x,z,6,1.6);
  for(const e of t.edges){const q=e.poly.at(e.len/2),ew=abs(q.dx)>.7;if(e.cls===1||e.r.rb||e.r.add)continue;const plane=!ew&&abs(q.x-508)<2,riv=!ew&&abs(q.x-562)<2,a=e.tr[0]+8,b=e.len-e.tr[1]-7;
    for(const k of[1,-1]){let j=0;for(let s=a;s<b;s+=e.cls===3?12.5:14,j++){const p=side(e,s,k,1);if(e.cls===3){if(j%2===0)lampS(p,8.6,1);else if(!e.med&&!riv)treeAt(t,p.x,p.z,rr(.75,.95),pick(G))}else if(j%2===0&&!plane)lampS(p,6.6);else if(plane&&j%2&&!p.bad)lampOld(p.x+p.nx*-1.6,p.z+p.nz*-1.6,'#ffd9a0',3.8)}
      if(e.len>44&&rnd()<.75){const s=lerp(a+6,b-12,rnd()),p=side(e,s,k,.95);if(e.cls!==3)bikes(p,floor(rr(5,10)),pick(['#d8a818','#2a72b8','#d8a818']));else if(!e.med)bikes(side(e,s,k,e.sw-1),floor(rr(6,12)),pick(['#d8a818','#2a72b8','#d8a818']))}}
    if(e.len>45){const p=side(e,e.len*.62,1,1.5);if(!p.bad){post(p.x,p.z,2.9);board(ew?abs(q.z-360)<3?'rd3':'rd0':abs(q.x-562)<3?'rd1':abs(q.x-508)<3?'rd2':'rd3',p.x,2.3,p.z,atan2(p.dx,p.dz),1.3,.43,1)}}}
  for(const v of[[575.6,318,-PI/2],[549.6,402,PI/2],[677.4,322,PI/2],[699.2,398,-PI/2]])busStopS(...v)}

/* ---------- 街全体 ---------- */
function shanghai(){cur='S';viaduct();riverBridges();towersE();riverside();boats();oldTown();ringWalk(752,360);streetS()}
