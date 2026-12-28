/* ============================================================
   農機と船で使う形の部品：なめらかな面を計算で作り、灯火や窓を面に沿って貼る（ふつうの車は 5a_carmesh.js）
   色分け番号  1=塗装 2=ガラス 3=ゴム 4=メッキ 5=黒い樹脂 6=灯火
   ============================================================ */
const BODY=[1,1,1],GLASS=[.02,.024,.028],TIRE=[.012,.012,.013],PLAS=[.018,.018,.02],CHR=[.72,.73,.75],LENS=[1,.96,.88],RED=[.55,.012,.008];
/* 断面をつないで車体を作る。st=[z,下y,中y,上y,下幅,中幅,上幅] */
function loft(g,st,k,m=0,e=0){const pt=(s,i)=>i<3?[[s[4],s[1]],[s[5],s[2]],[s[6],s[3]]][i]:[[-s[6],s[3]],[-s[5],s[2]],[-s[4],s[1]]][i-3];
  for(let i=0;i<6;i++){const j=(i+1)%6,q=[];for(let a=1;a<st.length;a++){const A=pt(st[a-1],i),B2=pt(st[a-1],j),C=pt(st[a],i),z0=st[a-1][0],z1=st[a][0];const u=[B2[0]-A[0],B2[1]-A[1],0],v=[C[0]-A[0],C[1]-A[1],z1-z0];let n=[u[1]*v[2],-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=-(hypot(...n)||1);q.push(n.map(t=>t/l))}
    let pa=0;st.forEach((s,a)=>{const n0=q[max(0,a-1)],n1=q[min(q.length-1,a)],n=[n0[0]+n1[0],n0[1]+n1[1],n0[2]+n1[2]],l=hypot(...n)||1,A=pt(s,i),B2=pt(s,j);const x=g.v(A[0],A[1],s[0],n[0]/l,n[1]/l,n[2]/l,0,0,k,e,m);g.v(B2[0],B2[1],s[0],n[0]/l,n[1]/l,n[2]/l,0,0,k,e,m);if(a)g.I.push(pa,x,pa+1,x,x+1,pa+1);pa=x})}
  for(const[s,f]of[[st[0],1],[st[st.length-1],-1]]){const p=[0,1,2,3,4,5].map(i=>[pt(s,i)[0],pt(s,i)[1],s[0]]);for(let i=1;i<5;i++)f>0?g.tri(p[0],p[i],p[i+1],k,e,m):g.tri(p[0],p[i+1],p[i],k,e,m)}}
/* 格子の点から、なめらかな法線つきの面を作る。idf(i,j) が材質番号と色を返す（-1で面なし） */
function skin(g,P,ni,nj,idf,uvf){const at=(i,j)=>P[i*nj+j],N=[];
  for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){let ax=0,ay=0,az=0;const c=at(i,j);
    for(const[a,b]of[[[i+1,j],[i,j+1]],[[i,j+1],[i-1,j]],[[i-1,j],[i,j-1]],[[i,j-1],[i+1,j]]]){if(a[0]<0||b[0]<0||a[1]<0||b[1]<0||a[0]>=ni||b[0]>=ni||a[1]>=nj||b[1]>=nj)continue;const p=at(...a),q=at(...b),ux=p[0]-c[0],uy=p[1]-c[1],uz=p[2]-c[2],vx=q[0]-c[0],vy=q[1]-c[1],vz=q[2]-c[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=hypot(x,y,z);if(l<1e-7)continue;ax+=x/l;ay+=y/l;az+=z/l}
    const l=hypot(ax,ay,az)||1;N.push([ax/l,ay/l,az/l])}
  const cache=new Map(),V=(i,j,m,k,e)=>{const key=i*1000+j+'_'+m+'_'+k[0].toFixed(3);let v=cache.get(key);if(v===undefined){const p=at(i,j),n=N[i*nj+j],u=uvf?uvf(p):[9,9];v=g.v(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],k,e||0,m);cache.set(key,v)}return v};
  for(let i=0;i<ni-1;i++)for(let j=0;j<nj-1;j++){const f=idf(i,j);if(!f)continue;const[m,k,e]=f,a=V(i,j,m,k,e),b=V(i+1,j,m,k,e),c=V(i+1,j+1,m,k,e),d=V(i,j+1,m,k,e);g.I.push(a,b,c,a,c,d)}}
/* 面へ向けて線を飛ばし、当たった点を返す（部品を面に沿わせるため） */
function caster(g){const P=g.P,I=g.I,tr=[];for(let i=0;i<I.length;i+=3)tr.push([I[i]*3,I[i+1]*3,I[i+2]*3]);
  return(o,d)=>{let best=1e9;for(const[a,b,c]of tr){const ex=P[b]-P[a],ey=P[b+1]-P[a+1],ez=P[b+2]-P[a+2],fx=P[c]-P[a],fy=P[c+1]-P[a+1],fz=P[c+2]-P[a+2],px=d[1]*fz-d[2]*fy,py=d[2]*fx-d[0]*fz,pz=d[0]*fy-d[1]*fx,D=ex*px+ey*py+ez*pz;if(abs(D)<1e-9)continue;const tx=o[0]-P[a],ty=o[1]-P[a+1],tz=o[2]-P[a+2],u=(tx*px+ty*py+tz*pz)/D;if(u<-1e-5||u>1.00001)continue;const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,v=(d[0]*qx+d[1]*qy+d[2]*qz)/D;if(v<-1e-5||u+v>1.00001)continue;const t=(fx*qx+fy*qy+fz*qz)/D;if(t>1e-4&&t<best)best=t}
    return best<1e8?[o[0]+d[0]*best,o[1]+d[1]*best,o[2]+d[2]*best]:null}}
/* 面に沿った部品。dir: f前 r後 s横(+x) o横(-x) t上。q=[[a,b]×4] 左下→右下→右上→左上（外から見て） */
let LO=0; // 1のとき、遠くの車・影・映り込み用の軽い形を作る
function patch(g,cast,dir,q,nu,nv,off,k,m,e=0,bulge=0){if(LO){if(dir==='s'||dir==='o')return;nu=min(nu,2);nv=1}const D={f:[0,0,-1],r:[0,0,1],s:[-1,0,0],o:[1,0,0],t:[0,-1,0]}[dir],O=(a,b)=>dir==='f'?[a,b,9]:dir==='r'?[-a,b,-9]:dir==='s'?[9,b,-a]:dir==='o'?[-9,b,a]:[a,9,-b];const pts=[];let last=null;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,a=lerp(lerp(q[0][0],q[1][0],u),lerp(q[3][0],q[2][0],u),v),b=lerp(lerp(q[0][1],q[1][1],u),lerp(q[3][1],q[2][1],u),v);let h=cast(O(a,b),D);if(!h)h=last?[last[0],last[1],last[2]]:null;if(!h)return;last=h;const w=off+bulge*Math.pow(4*u*(1-u)*4*v*(1-v),.4);pts.push([h[0]-D[0]*w,h[1]-D[1]*w,h[2]-D[2]*w])}
  skin(g,pts,nu+1,nv+1,()=>[m,k,e])}
/* 車輪：丸い肩のタイヤ＋5本スポーク */
function wheelAt(g,x,y,z,r,w,sd=1,rim=[.42,.43,.45]){rim=rim===CHR?[.62,.63,.65]:rim;if(LO){const pr=[[-.5,.55],[-.5,.92],[-.15,1],[.15,1],[.5,.92],[.5,.68],[.3,.0]],n=9,pt=[];for(const q of pr)for(let j=0;j<=n;j++){const a=j/n*TAU;pt.push([x+q[0]*w*sd,y+sin(a)*q[1]*r,z+cos(a)*q[1]*r*sd])}skin(g,pt,pr.length,n+1,i=>i>=5?[5,[.2,.2,.21]]:[3,TIRE]);return}const pr=[[.0,.62],[-.5,.64],[-.5,.90],[-.40,.985],[-.2,1],[.2,1],[.40,.985],[.5,.90],[.5,.70],[.44,.66]],n=20,pt=[];
  for(let i=0;i<pr.length;i++)for(let j=0;j<=n;j++){const a=j/n*TAU,q=pr[i];pt.push([x+q[0]*w*sd,y+sin(a)*q[1]*r,z+cos(a)*q[1]*r*sd])}skin(g,pt,pr.length,n+1,i=>i>=8?[5,rim]:[3,TIRE]);
  // ホイール（奥の暗い皿、縁、スポーク）
  const d=(ox,r0,r1,ox1,k,m)=>{const p=[];for(const[o,q]of[[ox,r0],[ox1,r1]])for(let j=0;j<=n;j++){const a=j/n*TAU;p.push([x+o*w*sd,y+sin(a)*q*r,z+cos(a)*q*r*sd])}skin(g,p,2,n+1,()=>[m,k])};
  d(.44,.665,.60,.30,rim,5);d(.30,.60,.0,.16,[.02,.02,.022],5);
  for(let i=0;i<5;i++){const a=i/5*TAU,c=cos(a),s=sin(a),q=(u,v,o)=>[x+o*w*sd,y+(s*u+c*v)*r,z+(c*u-s*v)*r*sd];const A=.075,Bq=.05,X=.47,Y=.38;g.quad(q(.08,-A,X),q(.08,A,X),q(.63,Bq,Y),q(.63,-Bq,Y),rim,0,0,5);g.quad(q(.08,-A,.2),q(.08,-A,X),q(.63,-Bq,Y),q(.63,-Bq,.2),rim,0,0,5);g.quad(q(.08,A,X),q(.08,A,.2),q(.63,Bq,.2),q(.63,Bq,Y),rim,0,0,5)}
  d(.47,.15,.0,.50,rim,5)}
/* 箱型の車体（トラクター・田植え機） */
function boxShell(g,x0,z0,z1,w,y0,y1,rc,k,m){const zs=[],rows=[],nj=15;const S=ins=>{const W=w/2-ins,t=y1-ins*.8,q=[[W*.97,y0+ins*.3],[W,y0+.1],[W,lerp(y0,t,.5)],[W-.005,t-.16],[W-.05,t-.04],[W-.16,t-.002],[0,t+.03]];return q};
  const R=(z,ins,pull=0)=>{const s=S(ins),yc=(y0+y1)/2,r=[];for(let j=0;j<13;j++){const a=j<=6?j:12-j;r.push([x0+(j<=6?-1:1)*s[a][0]*(1-pull),lerp(s[a][1],yc,pull),z])}r.unshift([x0,r[0][1],z]);r.push([x0,r[0][1],z]);rows.push(r)};
  R(z0-.01,rc*.8,.97);R(z0-.01,rc*.8,.4);for(const a of[90,60,30,0])R(z0+rc-rc*sin(a*PI/180),rc*.8*(1-cos(a*PI/180)));const n=max(2,round((z1-z0)/.9));for(let i=1;i<n;i++)R(lerp(z0+rc,z1-rc,i/n),0);for(const a of[0,30,60,90])R(z1-rc+rc*sin(a*PI/180),rc*.8*(1-cos(a*PI/180)));R(z1+.01,rc*.8,.4);R(z1+.01,rc*.8,.97);
  const h=new Geo();skin(h,[].concat(...rows),rows.length,nj,()=>[m,k]);const b=g.n;for(let i=0;i<h.n;i++)g.v(h.P[i*3],h.P[i*3+1],h.P[i*3+2],h.N[i*3],h.N[i*3+1],h.N[i*3+2],h.U[i*2],h.U[i*2+1],[h.C[i*3],h.C[i*3+1],h.C[i*3+2]],h.E[i],h.M[i]);for(const i of h.I)g.I.push(b+i);return caster(h)}
const sq=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
