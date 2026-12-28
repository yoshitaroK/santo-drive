/* ---------- 6d. バトル：地形・当たり判定・銃・ルール ----------
   1つの街に20人。0番が自分で、1〜19番はコンピューター（動かし方は 6e_bot.js）。最後まで残った人が1位。
   BT=試合の状態　BF=20人の一覧　街のほかの物（建物・塀・止まっている車）は、いままでの当たり判定（solid）に「高さ」を足して使う */
const NF=20,BT={on:false,k:'T',lv:1,t:0,z:null,items:[],left:NF,over:0,best:null},BF=[];
/* 銃。dmg=1発の強さ rpm=1分に撃てる数 hip/ads=ふつう/構えのちらばり(度) blm=続けて撃つと広がる分 kick=はね上がり r0→r1=この長さで弱くなっていく */
const WP={
 pi:{n:'ピストル',dmg:21,rpm:290,mag:12,rl:1.5,hip:1.5,ads:.5,blm:.30,kick:.011,r0:16,r1:60,pref:13,vol:.7,len:.18},
 sm:{n:'サブマシンガン',dmg:15,rpm:760,mag:30,rl:1.9,hip:1.9,ads:.95,blm:.13,kick:.0042,r0:16,r1:65,pref:14,vol:.8,len:.37},
 ar:{n:'アサルトライフル',s:'アサルト',dmg:22,rpm:600,mag:30,rl:2.2,hip:2.2,ads:.40,blm:.15,kick:.0058,r0:42,r1:150,pref:27,vol:1,len:.70},
 sg:{n:'ショットガン',dmg:11,pel:8,rpm:72,mag:6,rl:2.5,hip:3.2,ads:2.5,blm:0,kick:.030,r0:9,r1:30,pref:7,vol:1.25,len:.71},
 sr:{n:'スナイパーライフル',s:'スナイパー',dmg:84,rpm:42,mag:5,rl:2.8,hip:4.2,ads:.03,blm:0,kick:.034,r0:140,r1:300,pref:52,vol:1.35,len:.95}},GKS=Object.keys(WP);
const LV=[{n:'やさしい',err:2.7,react:[.9,1.6],see:58,dmg:.55,burst:[2,4],rest:[.9,1.7],crowd:1,safe:25},{n:'ふつう',err:1.75,react:[.5,1.0],see:75,dmg:.8,burst:[3,6],rest:[.55,1.15],crowd:2,safe:12},{n:'むずかしい',err:1.1,react:[.25,.55],see:95,dmg:1,burst:[4,9],rest:[.3,.7],crowd:4,safe:4}];
const BNAME=['カラス','ハヤブサ','ミケ','ゴンタ','ラムネ','ワサビ','モグラ','サンダー','キナコ','ダイフク','ウメボシ','ペンギン','カミナリ','ポンズ','マグロ','ミント','オニギリ','トンボ','シラタマ','カボチャ','ヒグマ','ツバメ','ソーダ','アンズ'];
const BCOL=['#5f6b48','#7d6f4e','#4a5a6c','#6b6b66','#6d5138','#3f5a4a','#8a7f62','#4d4f57','#5a4a5e','#77684a','#3e4f63','#66704f'];
const rnf=(a,b)=>a+Math.random()*(b-a),pickF=a=>a[Math.random()*a.length|0]; // 試合の乱数（街づくりの乱数 rnd とは別）

/* ---- 地面の高さ・物の高さ・歩ける所 ----
   G：地面の高さ（0.5mごと）。道や歩道の形そのものから作る　b.h：当たり判定の物の高さ。低い物は、飛びこえたり、かくれて撃ったりできる
   W：歩ける所（1mごと。1=歩ける 2=ぬかるみ）　CV：物かげ（まわりに背の高い物がある所） */
const FLATM=/^(soil|pave|curb|road|dirt|bank|grav)/,bMaps={};let BM=null;
function eachTri(g,fn){const P=g.attributes.position.array,I=g.index.array;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;fn(P[a],P[a+1],P[a+2],P[b],P[b+1],P[b+2],P[c],P[c+1],P[c+2])}}
/* 三角形の内側にある点 (x,z) の高さ。外なら null */
const triY=(x,z,ax,ay,az,bx,by,bz,cx,cy,cz)=>{const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(abs(d)<1e-7)return null;const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,w=1-u-v,e=-1e-4;return u<e||v<e||w<e?null:u*ay+v*by+w*cy};
function battleMap(k){if(bMaps[k])return BM=bMaps[k];const t=TOWN[k],s=.5,x0=t.x0-4,z0=t.z0-4,nx=round((t.x1-t.x0+8)/s)+1,nz=round((t.z1-t.z0+8)/s)+1,G=new Float32Array(nx*nz).fill(-9),x1=x0+nx*s,z1=z0+nz*s,sol=new Set(),pts=new Map(),town=[];
  for(const c of chunks)if(c.o.isMesh&&!c.tree&&c.x+c.r>x0&&c.x-c.r<x1&&c.z+c.r>z0&&c.z-c.r<z1)town.push(c);
  for(let x=x0-8;x<x1+16;x+=HC)for(let z=z0-8;z<z1+16;z+=HC)for(const b of near(x,z))sol.add(b);
  // 物の高さ：物の形の上の数か所で、いちばん高い面を調べて、まん中の値をとる
  for(const b of sol){b.p=[];const n=b.w<.6?1:b.w<3?3:5,m=b.d<.6?1:b.d<3?3:5,nn=n===1&&b.d>1.5?1:n,L=n===1&&m>1?5:m,K=m===1&&n>1?5:nn;for(let i=0;i<K;i++)for(let j=0;j<L;j++){const u=K<2?0:((i+.5)/K*2-1)*b.w,v=L<2?0:((j+.5)/L*2-1)*b.d,q=[b.x+u*b.c+v*b.s,b.z-u*b.s+v*b.c,-9];b.p.push(q);const key=floor(q[0])*8192+floor(q[1]);let l=pts.get(key);if(!l)pts.set(key,l=[]);l.push(q)}}
  for(const c of town){const m=c.o.name.split('|')[1],flat=FLATM.test(m);if(!flat&&/^(mark|rtext|led|scr)$/.test(m))continue;
    if(m==='paddy'){continue}
    eachTri(c.o.geometry,(ax,ay,az,bx,by,bz,cx,cy,cz)=>{const X0=min(ax,bx,cx),X1=max(ax,bx,cx),Z0=min(az,bz,cz),Z1=max(az,bz,cz);if(X1<x0||X0>x1||Z1<z0||Z0>z1||ay+by+cy>900)return;
      if(flat){const i0=max(0,Math.ceil((X0-x0)/s-.01)),i1=min(nx-1,floor((X1-x0)/s+.01)),j0=max(0,Math.ceil((Z0-z0)/s-.01)),j1=min(nz-1,floor((Z1-z0)/s+.01));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const y=triY(x0+i*s,z0+j*s,ax,ay,az,bx,by,bz,cx,cy,cz);if(y!==null&&y>G[j*nx+i])G[j*nx+i]=y}return}
      if(max(ay,by,cy)<.12||X1-X0<.01&&Z1-Z0<.01)return;for(let i=floor(max(X0,x0-8));i<=min(X1,x1+8);i++)for(let j=floor(max(Z0,z0-8));j<=min(Z1,z1+8);j++){const l=pts.get(i*8192+j);if(l)for(const q of l){const y=triY(q[0],q[1],ax,ay,az,bx,by,bz,cx,cy,cz);if(y!==null&&y>q[2])q[2]=y}}})}
  const tr=new Set();for(const a of trees)tr.add(round(a[1]*20)+'_'+round(a[2]*20));const pk=new Map();for(const c of parked)pk.set(round(c.x*20)+'_'+round(c.z*20),(c.y||0)+({truck:2.4,bus:3,busc:3,coach:3,ktruck:1.75,suv:1.7,tractor:1.9,moto:1.05,moto2:1.05}[c.type]||1.45));
  for(const b of sol){const a=b.p.map(q=>q[2]).sort((a,b)=>a-b),y=a[a.length>>1],key=round(b.x*20)+'_'+round(b.z*20);b.h=pk.get(key)??(tr.has(key)?max(y,(k==='B'?max(0,hB(b.x,b.z)):0)+5):y);b.no=b.h<-8;delete b.p} // no=形が見えない壁（海ぎわなど）：人は止めるが、弾は通す
  // 地面の形がない所（田んぼの水など）は、いままでの深さの式で
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(G[j*nx+i]<-3)G[j*nx+i]=-.5*depthN(x0+i*s,z0+j*s);
  const m=BM={k,t,x0,z0,s,nx,nz,G,sol,hill:k==='B'||k==='N'};
  // 歩ける所（1mごと）
  const wx=m.wx=t.x1-t.x0,wz=m.wz=t.z1-t.z0,W=m.W=new Uint8Array(wx*wz);m.X=t.x0;m.Z=t.z0;near2(0,0);const E=edges.filter(e=>{const b=e.bb;return b&&b[2]>t.x0&&b[0]<t.x1&&b[3]>t.z0&&b[1]<t.z1});
  for(let j=0;j<wz;j++)for(let i=0;i<wx;i++){const x=t.x0+i+.5,z=t.z0+j+.5;let ok=0;for(const q of t.slabs)if(inPoly(q,x,z)&&inPoly(q,x+.9,z)&&inPoly(q,x-.9,z)&&inPoly(q,x,z+.9)&&inPoly(q,x,z-.9)){ok=1;break}if(!ok)for(const e of E){const b=e.bb;if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue;const p=e.poly.p;for(let q=1;q<p.length;q++)if(segD(x,z,p[q-1],p[q])<e.w/2+e.sw-.5){ok=1;break}if(ok)break}W[j*wx+i]=ok&&depthN(x,z)>.3?2:ok}
  const rh=m.rh=new Float32Array(wx*wz).fill(-99);for(const b of sol){const r=.46,R=hypot(b.w,b.d)+r;for(let j=max(0,floor(b.z-R-m.Z));j<=min(wz-1,b.z+R-m.Z);j++)for(let i=max(0,floor(b.x-R-m.X));i<=min(wx-1,b.x+R-m.X);i++){const dx=m.X+i+.5-b.x,dz=m.Z+j+.5-b.z;if(abs(dx*b.c-dz*b.s)<b.w+r&&abs(dx*b.s+dz*b.c)<b.d+r&&(b.no||b.h>gyB(m.X+i+.5,m.Z+j+.5)+.34)){W[j*wx+i]=0;if(!b.no&&b.h>rh[j*wx+i])rh[j*wx+i]=b.h}}}
  // つながっている、いちばん広い所だけを残す
  const id=new Int32Array(wx*wz),q=new Int32Array(wx*wz);let n=0,best=0,bi=0;for(let c=0;c<W.length;c++){if(!W[c]||id[c])continue;let a=0,b=0;q[b++]=c;id[c]=++n;while(a<b){const u=q[a++],i=u%wx;for(const v of[i?u-1:-1,i<wx-1?u+1:-1,u-wx,u+wx])if(v>=0&&v<W.length&&W[v]&&!id[v]){id[v]=n;q[b++]=v}}if(b>best){best=b;bi=n}}
  m.cells=[];for(let c=0;c<W.length;c++){if(id[c]!==bi)W[c]=0;else m.cells.push(c)}
  // どの場所からも、いちばん近い歩ける所がわかる地図（パラシュートで降りる所を決める）
  const nr=m.nr=new Int32Array(W.length).fill(-1);{let a=0,b=0;for(const c of m.cells){nr[c]=c;q[b++]=c}while(a<b){const u=q[a++],i=u%wx;for(const v of[i?u-1:-1,i<wx-1?u+1:-1,u-wx,u+wx])if(v>=0&&v<W.length&&nr[v]<0){nr[v]=nr[u];q[b++]=v}}}
  m.g=new Float32Array(W.length);m.from=new Int32Array(W.length);m.st=new Uint32Array(W.length);m.run=0;m.hp=new Int32Array(W.length);m.hf=new Float32Array(W.length);return bMaps[k]=m}
const cellB=(x,z)=>{const i=floor(x-BM.X),j=floor(z-BM.Z);return i<0||j<0||i>=BM.wx||j>=BM.wz?-1:j*BM.wx+i},cxB=c=>BM.X+c%BM.wx+.5,czB=c=>BM.Z+floor(c/BM.wx)+.5,walkB=(x,z)=>{const c=cellB(x,z);return c<0?0:BM.W[c]};
const clampB=(x,z)=>[clamp(x,BM.X+.5,BM.X+BM.wx-.5),clamp(z,BM.Z+.5,BM.Z+BM.wz-.5)],nearB=(x,z)=>{const[a,b]=clampB(x,z);return BM.nr[cellB(a,b)]};
/* 地面の高さ（なめらかにつなぐ） */
function gyB(x,z){const m=BM,u=clamp((x-m.x0)/m.s,0,m.nx-1.001),v=clamp((z-m.z0)/m.s,0,m.nz-1.001),i=u|0,j=v|0,p=u-i,q=v-j,k=j*m.nx+i,G=m.G;return(G[k]*(1-p)+G[k+1]*p)*(1-q)+(G[k+m.nx]*(1-p)+G[k+m.nx+1]*p)*q}

/* ---- 弾の通り道 ---- */
const HIT={t:0,nx:0,ny:1,nz:0,b:null};let rayN=0;
/* (o)から(d)へ、建物・塀・木・車・地面に当たるまでの長さ。big=大きい物だけ見る（カメラ用） */
function rayB(ox,oy,oz,dx,dy,dz,L,big){let best=L;const q=++rayN;HIT.b=null;HIT.nx=HIT.nz=0;HIT.ny=1;
  if(!BM.hill){if(dy<-1e-5){let t=(.07-oy)/dy;if(t<best+3){t=(gyB(ox+dx*t,oz+dz*t)-oy)/dy;t=(gyB(ox+dx*t,oz+dz*t)-oy)/dy}if(t<best)best=max(0,t)}}else{let a=oy-gyB(ox,oz),v=0;for(let t=1.2;t<999;t+=t<50?1.2:2.5){const u=min(t,best),h=oy+dy*u-gyB(ox+dx*u,oz+dz*u);if(h<0){best=max(0,v+(u-v)*(a>0?a/(a-h):0));break}a=h;v=u;if(u===best)break}}
  let ci=floor(ox/HC),cj=floor(oz/HC);const sx=dx>0?1:-1,sz=dz>0?1:-1,ix=abs(dx)<1e-9?1e9:HC/abs(dx),iz=abs(dz)<1e-9?1e9:HC/abs(dz);let tx=abs(dx)<1e-9?1e9:((ci+(dx>0?1:0))*HC-ox)/dx,tz=abs(dz)<1e-9?1e9:((cj+(dz>0?1:0))*HC-oz)/dz,t=0;
  while(t<best){const l=hash.get(ci*4096+cj);if(l)for(const b of l){if(b.q===q||b.no)continue;b.q=q;if(big&&(b.w<.55||b.d<.55||b.w<1.2&&b.d<1.2))continue;const h=b.h===undefined?99:b.h,rx=ox-b.x,rz=oz-b.z,u=rx*b.c-rz*b.s,v=rx*b.s+rz*b.c,du=dx*b.c-dz*b.s,dv=dx*b.s+dz*b.c;let t0=0,t1=best,ax=0,sg=0;
      if(abs(du)<1e-9){if(abs(u)>b.w)continue}else{let a=(-b.w-u)/du,e=(b.w-u)/du;if(a>e){const w=a;a=e;e=w}if(a>t0){t0=a;ax=1;sg=du>0?-1:1}if(e<t1)t1=e}
      if(abs(dv)<1e-9){if(abs(v)>b.d)continue}else{let a=(-b.d-v)/dv,e=(b.d-v)/dv;if(a>e){const w=a;a=e;e=w}if(a>t0){t0=a;ax=2;sg=dv>0?-1:1}if(e<t1)t1=e}
      if(t0>=t1)continue;if(oy+dy*t0<h){best=t0;HIT.b=b;HIT.ny=0;if(ax===2){HIT.nx=b.s*sg;HIT.nz=b.c*sg}else{HIT.nx=b.c*sg;HIT.nz=-b.s*sg}}else if(dy<0){const w=(h-oy)/dy;if(w<t1&&w<best){best=w;HIT.b=b;HIT.nx=HIT.nz=0;HIT.ny=1}}}
    if(tx<tz){t=tx;tx+=ix;ci+=sx}else{t=tz;tz+=iz;cj+=sz}}
  return HIT.t=best}
const seeB=(ax,ay,az,bx,by,bz)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,l=hypot(dx,dy,dz)||1e-3;return rayB(ax,ay,az,dx/l,dy/l,dz/l,l)>l-.05};
/* 人の形（胴の円柱と頭の球）。しゃがむと低くなる */
const headY=f=>f.y+lerp(1.70,1.20,f.cr),chestY=f=>f.y+lerp(1.25,.82,f.cr);
function rayMan(f,ox,oy,oz,dx,dy,dz,L,fat=1){const X=ox-f.x,Z=oz-f.z,s=.16*fat,hy=headY(f)-oy,hx=f.x+sin(f.h)*.05*(1+f.cr*2)-ox,hz=f.z+cos(f.h)*.05*(1+f.cr*2)-oz,p=hx*dx+hy*dy+hz*dz,d2=hx*hx+hy*hy+hz*hz-p*p;let best=L,kind=0;if(p>0&&d2<s*s){const t=p-sqrt(s*s-d2);if(t>0&&t<best){best=t;kind=2}}
  const a=dx*dx+dz*dz,r=.30*fat;if(a>1e-8){const b=X*dx+Z*dz,c=X*X+Z*Z-r*r,D=b*b-a*c;if(D>0){const t=(-b-sqrt(D))/a,y=oy+dy*t-f.y;if(t>0&&t<best&&y>.02&&y<lerp(1.52,1.02,f.cr)){best=t;kind=kind===2&&best>t+.25?2:1}}}return kind?[best,kind]:null}
/* だれに当たるか */
function rayAll(me_,ox,oy,oz,dx,dy,dz,L,fat){let best=null,b=L;for(const f of BF){if(f===me_||!f.alive||!f.i&&f.ghost)continue;const X=f.x-ox,Y=f.y+.9-oy,Z=f.z-oz,p=X*dx+Y*dy+Z*dz;if(p<0||p>b+1.5||X*X+Y*Y+Z*Z-p*p>1.7)continue;const r=rayMan(f,ox,oy,oz,dx,dy,dz,b,fat);if(r){b=r[0];best=[f,r[0],r[1]]}}return best}

/* ---- 体の動き（自分も敵も同じ） ---- */
const FR=.3,STEPUP=.38;
/* 体を物の外へ押し出す。足もとより低い物は、上に乗れる */
function pushB(p,r,y){let q=0;for(const b of wNear(p.x,p.z)){if((b.h??99)<=y+STEPUP&&!b.no)continue;q=max(q,wBox(p,b,b.w,b.d,b.c,b.s,r))}return q}
/* 足の下の高さ：地面か、乗っている物の上 */
function floorB(x,z,y){let g=gyB(x,z);for(const b of near(x,z)){const h=b.h??99;if(b.no||h>y+STEPUP||h<=g)continue;const dx=x-b.x,dz=z-b.z;if(abs(dx*b.c-dz*b.s)<b.w+.12&&abs(dx*b.s+dz*b.c)<b.d+.12)g=h}return g}
const insideB=(x,z)=>x>BM.X+.6&&z>BM.Z+.6&&x<BM.X+BM.wx-.6&&z<BM.Z+BM.wz-.6&&wDry(x,z);
/* (tx,tz)=出したい速さ。地面を歩く・飛ぶ・ぶつかる */
function moveF(f,tx,tz,dt){const mud=!f.air&&BM.hill&&depthN(f.x,f.z)>.3;if(mud){tx*=.62;tz*=.62}const ax=tx-f.vx,az=tz-f.vz,al=hypot(ax,az),am=dt*(f.air?5:tx||tz?22:30),q=al>am?am/al:1;f.vx+=ax*q;f.vz+=az*q;
  const x0=f.x,z0=f.z,p={x:x0+f.vx*dt,z:z0+f.vz*dt};let i=0;for(;i<3;i++)if(!pushB(p,FR,f.y))break;if(i>2&&pushB({...p},FR,f.y)>.03&&pushB({x:x0,z:z0},FR,f.y)<.03){p.x=x0;p.z=z0}
  for(const o of BF)if(o!==f&&o.alive&&o.st==='go'){const dx=p.x-o.x,dz=p.z-o.z,d=hypot(dx,dz);if(d<.55&&d>.01&&abs(o.y-f.y)<1.5){const s=(.55-d)*.6;p.x+=dx/d*s;p.z+=dz/d*s}}
  if(!insideB(p.x,p.z)&&insideB(x0,z0)){if(insideB(p.x,z0))p.z=z0;else if(insideB(x0,p.z))p.x=x0;else{p.x=x0;p.z=z0}}
  f.x=p.x;f.z=p.z;const rx=(p.x-x0)/dt,rz=(p.z-z0)/dt,rv=hypot(rx,rz),wv=hypot(f.vx,f.vz);if(rv<wv-.05){f.vx=rx;f.vz=rz}f.v=min(rv,wv);
  // 高さ：段差はなめらかに上り下りし、高い所からは落ちる
  const g=floorB(f.x,f.z,f.y);if(f.air){f.vy-=13*dt;f.y+=f.vy*dt;if(f.y<=g&&f.vy<=0){const v=-f.vy;f.y=g;f.air=false;f.vy=0;stepSnd(f,1.1);if(v>12&&f.i===0)hurtF(f,(v-12)*7,null,'fall')}}
  else if(g<f.y-.55){f.air=true;f.vy=0}else f.y+=(g-f.y)*min(1,dt*14);
  // 形
  const run=f.v>3.1?1:0;f.amp+=((f.air?0:min(1,f.v/.6))-f.amp)*min(1,dt*10);f.rn+=((run?clamp((f.v-2.6)/2.4,.35,1):0)-f.rn)*min(1,dt*9);f.airK=(f.airK||0)+((f.air?1:0)-(f.airK||0))*min(1,dt*(f.air?10:14));f.ph+=f.v*dt/(lerp(lerp(1.5,2.75,f.rn),1.35,f.cr))*TAU;
  const st=floor((f.ph+.9)/PI);if(st!==f.sN){f.sN=st;if(!f.air&&f.v>.6)stepSnd(f,(.3+.5*f.rn)*(1-.55*f.cr))}
  if(f.v>.35){const a=angDiff(atan2(f.vx,f.vz),f.h),b=abs(a)>1.75;f.bk=b;const l=b?angDiff(a,PI):a;f.lg+=(clamp(l,-1.25,1.25)-f.lg)*min(1,dt*9)}else{f.lg+=(0-f.lg)*min(1,dt*7);f.bk=false}}
const jumpF=f=>{if(f.st!=='go'||f.air||f.heal>0)return;f.air=true;f.vy=5.4;f.crT=0;stepSnd(f,.7)};
/* 空から降りる：まっすぐ落ちる → 高さ75mでパラシュート。屋根の上には降りず、道のほうへ流れる */
/* 屋根の上にいるとき：まわり32方向のうち、もっと高い建物にじゃまされずに、いちばん早く歩ける所へ出る向き */
function landDir(f,sx,sz){const W=BM.W,H=BM.rh;let b=null,bs=1e9;for(let i=0;i<32;i++){const a=i/32*TAU,dx=cos(a),dz=sin(a);for(let d=1;d<80;d++){const c=cellB(f.x+dx*d,f.z+dz*d);if(c<0||H[c]>f.y-.4)break;if(W[c]&&W[cellB(f.x+dx*(d+.9),f.z+dz*(d+.9))]){const s=d*(1-.4*(dx*sx+dz*sz));if(s<bs){bs=s;b=[dx,dz,d+.9]}break}}}return b}
function fallF(f,sx,sz,dt){f.at=(f.at||0)+dt;const g=gyB(...clampB(f.x,f.z)),c0=cellB(f.x,f.z),free=c0>=0&&BM.W[c0],top=c0<0?-99:BM.rh[c0],up=f.y-max(g,top),op=f.ch>.01||up<f.open;if(op&&f.ch<1){if(!f.ch&&f.i===0)chuteSnd();f.ch=min(1,f.ch+dt*2.2);f.fall=1-f.ch}else if(!op)f.fall=min(1,f.fall+dt*3);
  const vy=lerp(-29,-8.5,f.ch),sp=lerp(15,12.5,f.ch);f.vy+=(vy-f.vy)*min(1,dt*(f.ch?2.6:3));let tx=sx*sp,tz=sz*sp,thru=false;
  const lost=(f.hv||0)>2.5;if(lost){if(f.tc===undefined)f.tc=nearB(f.x,f.z);const dx=cxB(f.tc)-f.x,dz=czB(f.tc)-f.z,d=hypot(dx,dz)||1,v=min(9,d*3);tx=dx/d*v;tz=dz/d*v;thru=true} // 屋根の上に長くいたら、いちばん近い歩ける所へまっすぐ降ろす
  else if(!free&&up<70){if((f.lt=(f.lt||0)-dt)<=0||!f.ld){f.lt=.3;f.ld=landDir(f,sx,sz);if(!f.ld){const c=nearB(f.x,f.z),dx=cxB(c)-f.x,dz=czB(c)-f.z,d=hypot(dx,dz)||1;f.ld=[dx/d,dz/d,d,1]}}const[dx,dz,d,t]=f.ld,need=d/max(.7,(up-2)/8.5),k=(f.hv||0)>1.5?1:clamp(need/4.5,0,1),v=clamp(need*1.25,4,15);tx=lerp(tx,dx*v,k);tz=lerp(tz,dz*v,k);thru=!!t}else f.ld=null; // thru：まわりが全部高い建物なら、すり抜ける
  const a=min(1,dt*(lost?6:2.8));f.vx+=(tx-f.vx)*a;f.vz+=(tz-f.vz)*a;const[x,z]=clampB(f.x+f.vx*dt,f.z+f.vz*dt);let y=f.y+f.vy*dt;const p={x,z};if(!thru)pushB(p,.5,y-.3);const c1=cellB(p.x,p.z),t1=c1<0?-99:BM.rh[c1];if(t1>g+1&&f.y>=t1-.4&&y<t1+.6){y=t1+.6;f.hv=(f.hv||0)+dt} // hv：屋根の上にいた時間の合計
  f.x=p.x;f.z=p.z;f.y=y;
  const l=hypot(f.vx,f.vz);if(l>1.5&&f.i)f.h=angDiff(f.h+angDiff(atan2(f.vx,f.vz),f.h)*min(1,dt*3),0);
  if(y<=g+.05){const q=nearB(f.x,f.z);if(!walkB(f.x,f.z)){f.x=cxB(q);f.z=czB(q)}Object.assign(f,{st:'go',y:gyB(f.x,f.z),vy:0,air:false,vx:f.vx*.3,vz:f.vz*.3,fall:0,crT:.6});f.landT=BT.t;stepSnd(f,1.6);puff(f.x,g,f.z,10,.9)}}

/* ---- 人を作る・武器を持つ ---- */
function newF(i){return{i,n:i?'':'あなた',x:0,y:200,z:0,h:0,yaw:0,pit:0,vx:0,vy:-10,vz:0,v:0,air:false,st:'fall',fall:0,ch:0,open:75,hp:100,ar:0,alive:true,ph:Math.random()*6,amp:0,rn:0,cr:0,crT:0,lg:0,bk:false,aim:0,aimT:0,rec:0,rl:0,heal:0,hurt:0,diss:0,blm:0,cd:0,ty:0,t:Math.random()*9,gun:[{k:'pi',m:WP.pi.mag},null],cur:0,am:48,he:1,kill:0,dmg:0,col:null,by:null,byT:-99,fireT:-99,sN:0,ox:0,oy:0}}
const gunF=f=>f.gun[f.cur],wpF=f=>WP[gunF(f).k];
function swapF(f,i){if(i===f.cur||!f.gun[i]||!f.alive)return false;f.cur=i;f.rl=0;f.heal=0;f.cd=max(f.cd,.35);f.sw=.35;f.blm=0;return true}
function reloadF(f){const g=gunF(f);if(f.rl>0||f.am<=0||g.m>=wpF(f).mag||f.st!=='go'||!f.alive)return false;f.rl=1e-3;f.heal=0;clickSnd(f,1);return true}
function healF(f){if(f.heal>0||f.he<=0||f.hp>=100||f.st!=='go'||!f.alive)return false;f.heal=1e-3;f.rl=0;return true}
/* 時間で進むもの：弾の入れかえ、回復、構え、反動 */
function tickF(f,dt){const w=wpF(f),g=gunF(f);f.t+=dt;f.cd-=dt;f.sw=max(0,(f.sw||0)-dt);f.rec=max(0,f.rec-dt*7);f.hurt=max(0,f.hurt-dt*4);f.blm*=exp(-dt*(f.cd>-.05?2.2:6));f.cr+=(f.crT-f.cr)*min(1,dt*9);f.aim+=((BT.t-f.fireT<.7||f.aimT?1:0)*(f.rn>.6&&!f.aimT&&BT.t-f.fireT>.25?0:1)*(f.heal>0?0:1)-f.aim)*min(1,dt*13);if(f.crT===.6&&f.cr>.5)f.crT=0;
  if(f.rl>0){f.rl+=dt/w.rl;if(f.rl>=1){const n=min(w.mag-g.m,f.am);g.m+=n;f.am-=n;f.rl=0;clickSnd(f,.8)}}
  if(f.heal>0){f.heal+=dt/3;if(f.heal>=1){f.heal=0;f.he--;f.hp=min(100,f.hp+50);healFx(f)}}}
/* 銃口の場所。絵が出ている人は、絵の銃から */
function muzzle(f,o){if(f.G&&f.drawn>BT.n-3){const m=GUN[gunF(f).k].mz,p=mPt(f.G,...m),c=cos(f.h),s=sin(f.h);o[0]=f.x+p[0]*c+p[2]*s;o[1]=f.y+p[1];o[2]=f.z-p[0]*s+p[2]*c}else{o[0]=f.x+sin(f.yaw)*.7-cos(f.yaw)*.15;o[1]=chestY(f)+.15;o[2]=f.z+cos(f.yaw)*.7+sin(f.yaw)*.15}return o}
/* 肩の高さ（弾はここから出る） */
const shX=f=>f.x-cos(f.yaw)*.13,shZ=f=>f.z+sin(f.yaw)*.13,shY=f=>f.y+lerp(1.47,1.0,f.cr);
/* 1回撃つ。(dx,dy,dz)=ねらう向き、sp=ちらばり(ラジアン) */
const mzO=[0,0,0];
function shootF(f,dx,dy,dz,sp){const g=gunF(f),w=WP[g.k];if(f.cd>0||f.rl>0||f.heal>0||f.sw>0||!f.alive||f.st!=='go')return false;if(g.m<=0){f.cd=.3;if(!reloadF(f)&&f.am<=0)clickSnd(f,.5);return false}
  g.m--;f.cd=60/w.rpm;f.fireT=BT.t;f.rec=1;f.blm=min(f.blm+w.blm,2.2);const ox=shX(f),oy=shY(f),oz=shZ(f),mz=muzzle(f,mzO),near_=hypot(camera.position.x-f.x,camera.position.z-f.z)<170;let hitAny=0;
  for(let i=0,n=w.pel||1;i<n;i++){const a=Math.random()*TAU,r=sp*sqrt(Math.random())*(i&&w.pel?1:.8);let ux=-dz,uz=dx,l=hypot(ux,uz)||1;ux/=l;uz/=l;const vx=-uz*dy,vy=uz*dx-ux*dz,vz=ux*dy,c=cos(a)*r,s=sin(a)*r;let X=dx+ux*c+vx*s,Y=dy+vy*s,Z=dz+uz*c+vz*s;l=hypot(X,Y,Z);X/=l;Y/=l;Z/=l;
    let L=rayB(ox,oy,oz,X,Y,Z,320);const wall=L<319.9,nx=HIT.nx,ny=HIT.ny,nz=HIT.nz,sb=HIT.b,m=rayAll(f,ox,oy,oz,X,Y,Z,L,f.i?1:1.12);if(m)L=m[1];const hx=ox+X*L,hy=oy+Y*L,hz=oz+Z*L;
    if(near_&&(!w.pel||i<4))tracer(mz[0],mz[1],mz[2],hx,hy,hz,f.i===0);if(m){hitAny=max(hitAny,m[2]);let k=lerp(1,.5,clamp((L-w.r0)/(w.r1-w.r0),0,1))*(m[2]===2?(w.pel?1.4:1.9):1);if(f.i)k*=m[0].i?paceK():LV[BT.lv].dmg;hurtF(m[0],w.dmg*k,f,g.k,m[2]===2);if(near_)hitFx(hx,hy,hz,m[0])}else if(wall&&near_)wallFx(hx,hy,hz,nx,ny,nz,sb,w.pel?.5:1)}
  if(near_)flash(f,mz,w,dx,dy,dz);shotSnd(f,g.k);if(f.i===0||!BT.n||Math.random()<.5)hearShot(f);if(f.i===0&&hitAny)hitMark(hitAny);if(g.m<=0&&f.am>0)f.autoR=.35;return true}
function hurtF(f,d,by,kind,head){if(!f.alive||BT.over&&!f.i)return;if(f.ar>0&&by){const a=min(f.ar,d*.55);f.ar-=a;d-=a}f.hp-=d;f.hurt=1;f.heal=0;if(by){f.by=by;f.byT=BT.t;by.dmg+=min(d,max(0,f.hp+d));if(f.i&&botHit)botHit(f,by)}if(f.i===0)hurtUI(d,by);if(f.hp<=0)dieF(f,by,kind)}
function dieF(f,by,kind){f.hp=0;f.alive=false;f.rank=BT.left--;f.dieT=BT.t;f.kindD=kind;if(by){by.kill++;if(by.i===0)killUI(f)}feedUI(f,by,kind);endFx(f);dropF(f);if(BT.left<=1||f.i===0)endB(f)}
/* 負けた人の持ち物が、その場に残る */
function dropF(f){const p=[];for(const g of f.gun)if(g&&g.k!=='pi')p.push(['gun',g.k,g.m]);p.push(['am',0,max(20,min(60,f.am))]);if(f.he>0)p.push(['he',0,1]);if(f.ar>40)p.push(['ve',0,round(f.ar)]);p.forEach((q,i)=>{const a=i/p.length*TAU+f.h,x=f.x+sin(a)*.8,z=f.z+cos(a)*.8,o=pushB({x,z},.2,f.y)?{x:f.x+sin(a)*.2,z:f.z+cos(a)*.2}:{x,z};addItem(q[0],q[1],q[2],o.x,o.z,1)})}

/* ---- 落ちている物 ---- */
const ITN={am:'弾',ve:'ベスト',he:'回復キット'};
function addItem(t,k,n,x,z,dead){const o={t,k,n,x,z,y:floorB(x,z,gyB(x,z)+.3)+.02,r:Math.random()*TAU,on:true,dead:!!dead,id:BT.items.length};BT.items.push(o);return o}
function spawnItems(){BT.items=[];const m=BM,W=m.W,w=m.wx,side=m.cells.filter(c=>W[c]===1&&(!W[c-1]||!W[c+1]||!W[c-w]||!W[c+w])),area=m.cells.length,N=clamp(round(area/620),80,130),put=[],bag=[];for(const[t,k,n]of[['gun','ar',.15],['gun','sm',.14],['gun','sg',.10],['gun','sr',.08],['am',0,.20],['ve',0,.16],['he',0,.17]])for(let i=0;i<n*N;i++)bag.push([t,k]);
  for(let i=bag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}
  for(const[t,k]of bag){for(let q=0;q<60;q++){const c=Math.random()<.8?pickF(side):pickF(m.cells),x=cxB(c),z=czB(c),s=q<30?13:q<45?9:6;if(gapB(x,z)<.4&&q<50)continue;if(put.some(p=>abs(p[0]-x)<s&&abs(p[1]-z)<s))continue;put.push([x,z]);addItem(t,k,t==='gun'?WP[k].mag:t==='am'?60:t==='ve'?100:1,x,z);if(t==='gun'&&Math.random()<.45){const o=[[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].find(d=>walkB(x+d[0],z+d[1]));if(o)addItem('am',0,40,x+o[0],z+o[1])}break}}}
const gapB=(x,z)=>gapAt(BM.t,x,z); // 車道のふちからの長さ
/* 拾えるか、何になるか。0=いらない 1=そのまま拾う 2=持っている銃と交換 */
function wantB(f,o){if(o.t==='am')return f.am<240?1:0;if(o.t==='he')return f.he<5?1:0;if(o.t==='ve')return o.n>f.ar+8?1:0;const h=f.gun.some(g=>g&&g.k===o.k);if(h)return o.taken===f.i?0:f.am<240?1:0;return f.gun.some(g=>!g||g.k==='pi')?1:2}
function takeB(f,o){const w=wantB(f,o);if(!w||!o.on)return'';o.on=false;const see=f.i===0;let s='';if(o.t==='am'){f.am+=o.n;s='弾 +'+o.n}else if(o.t==='he'){f.he+=o.n;s='回復キット'}else if(o.t==='ve'){f.ar=o.n;s='ベスト'}
  else if(f.gun.some(g=>g&&g.k===o.k)){f.am+=o.n||10;s='弾 +'+(o.n||10)}
  else{let i=f.gun.findIndex(g=>!g);if(i<0)i=f.gun.findIndex(g=>g.k==='pi');if(i<0){i=f.cur;const q=gunF(f);addItem('gun',q.k,q.m,o.x+.3,o.z+.2,1).wait=BT.t+2.5}f.gun[i]={k:o.k,m:o.n};f.rl=0;f.heal=0;if(f.i===0||gunF(f).k==='pi'||w===2)f.cur=i;f.sw=.3;s=WP[o.k].n;f.am+=o.dead?0:20}
  if(see)pickSnd();return s}

/* ---- 安全な円 ---- */
const ZP=[[50,32,.52,1],[30,28,.30,2.5],[24,24,.16,5],[18,20,.07,9],[12,18,0,14]]; // [待つ秒, ちぢむ秒, 半径(はじめの何倍か), 円の外で1秒にへる体力]
function zoneInit(){const m=BM,t=m.t,cx=(t.x0+t.x1)/2,cz=(t.z0+t.z1)/2;let c;const R=max(...[[t.x0,t.z0],[t.x1,t.z0],[t.x0,t.z1],[t.x1,t.z1]].map(p=>hypot(p[0]-cx,p[1]-cz)))*.92;
  // 最後の場所を先に決めて、そこへ向かって円が入れ子になるようにする
  for(let q=0;q<80;q++){c=pickF(m.cells);const x=cxB(c),z=czB(c);if(m.W[c]===1&&x>t.x0+(t.x1-t.x0)*.2&&x<t.x1-(t.x1-t.x0)*.2&&z>t.z0+(t.z1-t.z0)*.2&&z<t.z1-(t.z1-t.z0)*.2)break}
  const ex=cxB(c),ez=czB(c),L=[{x:cx,z:cz,r:R}];ZP.forEach((p,i)=>{const a=L[i],r=R*p[2],dx=ex-a.x,dz=ez-a.z,d=hypot(dx,dz),k=min(d,(a.r-r)*(i<2?.8:1))*(i>2?1:rnf(.6,1));L.push({x:a.x+(d?dx/d:0)*k,z:a.z+(d?dz/d:0)*k,r})});BT.z={L,i:0,t:ZP[0][0],mv:false,x:cx,z:cz,r:R,dm:0}}
function zoneStep(dt){const z=BT.z;if(z.i<ZP.length){z.t-=dt;const a=z.L[z.i],b=z.L[z.i+1],p=ZP[z.i];if(!z.mv){if(z.t<=0){z.mv=true;z.t=p[1];zoneUI(1)}}else{const k=clamp(1-z.t/p[1],0,1);z.x=lerp(a.x,b.x,k);z.z=lerp(a.z,b.z,k);z.r=lerp(a.r,b.r,k);if(z.t<=0){z.i++;z.mv=false;if(z.i<ZP.length){z.t=ZP[z.i][0];zoneUI(0)}}}}
  if((z.dm-=dt)<=0){z.dm=1;const d=ZP[min(z.i,ZP.length-1)][3];for(let i=NF;i--;){const f=BF[i];/* 自分は最後：同時に力つきたら、自分の勝ち */if(f.alive&&(f.st==='go'||BT.t>40)&&BT.left>1&&hypot(f.x-z.x,f.z-z.z)>z.r){hurtF(f,d,null,'zone');if(f.i===0)zoneHurt()}}}}
/* 試合の進み具合：コンピューターどうしの戦いで、人が減りすぎも残りすぎもしないようにする（1試合5分くらい） */
const paceN=()=>BT.t<35?19:lerp(19,2,clamp((BT.t-35)/215,0,1)),paceK=()=>BT.left>paceN()?.9:.10;
const nextZ=()=>{const z=BT.z;return z.L[min(z.i+1,z.L.length-1)]},outZ=(x,z,c=BT.z,m=0)=>hypot(x-c.x,z-c.z)>c.r-m;

/* ---- 試合の始まりと進み ---- */
function startB(k,lv){battleMap(k);Object.assign(BT,{on:true,k,lv,t:0,n:0,left:NF,over:0,res:null});BF.length=0;const m=BM,nm=BNAME.slice().sort(()=>Math.random()-.5);spawnItems();zoneInit();const land=[];
  for(let i=0;i<NF;i++){const f=newF(i);let c;for(let q=0;q<50;q++){c=pickF(m.cells);const x=cxB(c),z=czB(c),d=q<25?42:q<40?26:12;if((m.W[c]===1||q>40)&&!land.some(p=>hypot(p[0]-x,p[1]-z)<d))break}const x=cxB(c),z=czB(c);land.push([x,z]);f.tx=x;f.tz=z;f.col=i?pickF(BCOL):'#a3281c';if(i){f.n=nm[i-1];botInit(f)}
    const a=Math.random()*TAU,r=rnf(20,70),[sx,sz]=clampB(x+sin(a)*r,z+cos(a)*r);Object.assign(f,{x:sx,z:sz,y:gyB(sx,sz)+(i?rnf(120,185):150),h:atan2(x-sx,z-sz)});f.yaw=f.h;BF.push(f)}
  const p=BF[0],z=BT.z.L[2];p.h=p.yaw=atan2(z.x-p.x,z.z-p.z);p.pit=.5}
function stepBattle(dt){BT.n++;BT.t+=dt;if(BF[0].st==='go'||BT.t>16)zoneStep(dt);botTurn(dt);for(const f of BF){if(f.alive){tickF(f,dt);if(f.i)botStep(f,dt);if(f.autoR>0&&(f.autoR-=dt)<=0)reloadF(f)}else if(f.diss<1)f.diss=min(1,f.diss+dt*.62)}
  for(const o of BT.items)if(o.on)for(const f of BF)if(f.alive&&f.st==='go'&&abs(f.x-o.x)<1.25&&abs(f.z-o.z)<1.25&&!(o.wait>BT.t)&&abs(f.y-o.y)<1.8&&wantB(f,o)===1){const s=takeB(f,o);if(s&&f.i===0)pickUI(s);break}
  if(BT.over)BT.over+=dt}
/* 終わり：自分が負けたか、最後の1人になった */
function endB(f){if(BT.over)return;const p=BF[0];if(!p.alive){BT.over=1e-3;p.rank=max(p.rank,1)}else if(BT.left<=1){BT.over=1e-3;p.rank=1}else return;BT.res={rank:p.rank,kill:p.kill,dmg:round(p.dmg),t:BT.t,by:p.by&&BT.t-p.byT<6?p.by.n:null,kind:p.kindD}}
