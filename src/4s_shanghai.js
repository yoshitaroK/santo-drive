/* --- 上海風の街：川の西に石造りの岸辺と古い路地、東に高いビルの街 --- */
LANDMARK.push([868,360],[863,266],[539,328]);Object.assign(FK,{stoneF:.86,archF:.86,stuccoF:.85});
const SN=['#ff3f6e','#ffb43c','#42c8ff','#b06bff','#5dffb0','#ff6de0'],ease01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},range=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));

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
function glassT(x,z,r,w,d,h,o={}){const P=locP(x,z,r),g=B('led',x,z),W=w/2,D=d/2,c=o.cut??1.5,st=o.st||0,k=lin(o.tint||'#7f93a3'),hs=st+rnd()*.97+.01,e=o.e??1,y0=o.y0||0,tp=o.tp||1,bay=st===4?2.6:1.55,q=[[-W+c,D],[W-c,D],[W,D-c],[W,-D+c],[W-c,-D],[-W+c,-D],[-W,-D+c],[-W,D-c]];let u=0;
  for(let i=0;i<8;i++){const a=q[i],b=q[(i+1)%8],L=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/bay))*bay;g.quad(P(a[0],a[1],y0),P(b[0],b[1],y0),P(b[0]*tp,b[1]*tp,h),P(a[0]*tp,a[1]*tp,h),k,[u,y0,u+L,h],e,hs);u+=L}
  const s=B('land',x,z),b0=s.n,rc=lin('#4b5258');for(const v of q){const p=P(v[0]*tp,v[1]*tp,h);s.v(p[0],p[1],p[2],0,1,0,0,0,rc)}for(let i=1;i<7;i++)s.up(b0,b0+i,b0+i+1);
  // 角の光る柱
  if(o.edge){const E=B('led',x,z),hu=5+rnd()*.9;for(const[a,b]of[[1,1],[1,-1],[-1,-1],[-1,1]]){const f=(t,y)=>{const l=y>y0+1?tp:1;return P((a*(W-c*.5)+a*.3-b*t*.42)*l,(b*(D-c*.5)+b*.3+a*t*.42)*l,y)},s1=a*b>0?1:1;const p=f(1,y0),q2=f(-1,y0),r2=f(-1,h+1.6),s2=f(1,h+1.6);E.quad(p,q2,r2,s2,k,[0,y0,1.5,h],o.edge*s1,hu)}}
  // 屋上：手すり壁、機械室、アンテナ、赤い灯
  if(!o.bare){const w2=w*tp,d2=d*tp,kp=k.map(v=>v*.9);for(const[a,b,ww,dd]of[[0,d2/2-.5,w2-2,.3],[0,-d2/2+.5,w2-2,.3],[w2/2-.5,0,.3,d2-2],[-w2/2+.5,0,.3,d2-2]]){const p=P(a,b);s.box(p[0],h-.2,p[2],ww,2.2,dd,r,kp)}
    const p=P(0,0);s.box(p[0],h,p[2],w2*.55,3.6,d2*.5,r,lin('#7d858b'));for(let i=0;i<3;i++){const v=P((-.25+i*.25)*w2,d2*.32);s.box(v[0],h,v[2],w2*.13,1.8,2,r,lin('#a4aaad'))}if(o.mast){s.cyl(p[0],h+3.6,p[2],.45,.08,o.mast,lin('#c9ced2'),6);glow(p[0],h+3.6+o.mast,p[2],6,'#ff2a1a')}else{const v=P(w2*.4,d2*.4);glow(v[0],h+2.6,v[2],4.5,'#ff2a1a')}}
  if(!o.nosolid)solid(x,z,w,d,r);return P}
/* お店の列：(x0,z0) から (x1,z1) へ歩くとき、左手が道 */
function shopRow(x0,z0,x1,z1,o={}){const L=hypot(x1-x0,z1-z0),n=max(1,round(L/(o.w||8.4))),dx=(x1-x0)/L,dz=(z1-z0)/L,nx=dz,nz=-dx,H=o.h||4.2;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=[lerp(x0,x1,a)+nx*.05,lerp(z0,z1,a)+nz*.05],C=[lerp(x0,x1,b)+nx*.05,lerp(z0,z1,b)+nz*.05],s=o.id??floor(rnd()*16),u=s%4/4,v=1-((s>>2)+1)/4,mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;
    B('shop2',mx,mz).quad([C[0],0,C[1]],[A[0],0,A[1]],[A[0],H,A[1]],[C[0],H,C[1]],[1,1,1],[u+.0008,v+.0008,u+.2492,v+.2492],0,L/n);pool(mx+nx*2.6,mz+nz*2.6,L/n*.45,pick(['#ffb871','#ffc890','#ffd9b0']),.62)}}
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

/* ---------- 街全体 ---------- */
function shanghai(){cur='S';viaduct();riverBridges();towersE()}
