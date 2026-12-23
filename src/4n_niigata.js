/* --- 新潟風の田舎：水を張った田んぼの平野、屋敷、消雪パイプの道 --- */
const PADY=-.42,GY=.03,PMAP=1024,padD=new Uint8Array(PMAP*PMAP*4),pads=[],padG=new Map(),blocksN=[],LANDMARK=[[118,740],[124,804],[-132,798]];
const pk=(x,z)=>(floor(x/12)+50)*1000+floor(z/12);
const padAt=(x,z)=>{const L=padG.get(pk(x,z));if(L)for(const p of L)if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)return p;return null};
/* 田んぼ1枚。ty 0=植えたばかり 1=育った苗 2=水だけ、dr=1 なら列は南北 */
function paddy(x0,z0,x1,z1,ty=0,dr=0,far){const w=x1-x0,d=z1-z0,id=rnd(),y=far?-.36:PADY;B('paddy',(x0+x1)/2,(z0+z1)/2).quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[w/200,d/200,ty],[0,d,w,0],dr,id);if(far)return;
  const p={x0,z0,x1,z1,ty,dr};pads.push(p);for(let i=floor(x0/12);i<=floor(x1/12);i++)for(let j=floor(z0/12);j<=floor(z1/12);j++){const k=(i+50)*1000+j;let L=padG.get(k);if(!L)padG.set(k,L=[]);L.push(p)}
  if(ty<1.6){const f=(v,o,s)=>clamp(round((v-o)/s*PMAP),0,PMAP),a=f(x0+.25,-190,380),b=f(x1-.25,-190,380),c=f(z0+.25,590,370),e=f(z1-.25,590,370);for(let j=c;j<e;j++)for(let i=a;i<b;i++)padD[(j*PMAP+i)*4]=ty?255:127}}
/* あぜ：台形の土手。(x0,z0)-(x1,z1) はまっすぐな線 */
function levee(x0,z0,x1,z1,top=-.12,w=.55,base=1.5,m='bank'){const l=hypot(x1-x0,z1-z0),nx=-(z1-z0)/l,nz=(x1-x0)/l,g=B(m,(x0+x1)/2,(z0+z1)/2),q=(a,o,y)=>a?[x1+nx*o,y,z1+nz*o]:[x0+nx*o,y,z0+nz*o],k=[.92,1,.86],W=w/2,b=base/2,yb=PADY-.08;
  const Q=(a,b2,c,d)=>g.quad(a,b2,c,d,k);Q(q(0,b,yb),q(1,b,yb),q(1,W,top),q(0,W,top));Q(q(1,-b,yb),q(0,-b,yb),q(0,-W,top),q(1,-W,top));Q(q(0,W,top),q(1,W,top),q(1,-W,top),q(0,-W,top))}
/* 田んぼの区画：道から一段下がる。r=[x0,z0,x1,z1]、角は道のふくらみに合わせて切る */
function basin(r,sl=.95,ch=3.2){const[x0,z0,x1,z1]=r,g=B('bank',(x0+x1)/2,(z0+z1)/2),t=B('soilN',(x0+x1)/2,(z0+z1)/2),k=[1,1.02,.94];blocksN.push({x0,z0,x1,z1,sl,ch});
  const O=[[x0+ch,z0],[x1-ch,z0],[x1,z0+ch],[x1,z1-ch],[x1-ch,z1],[x0+ch,z1],[x0,z1-ch],[x0,z0+ch]],c=ch+sl*.42,a=x0+sl,b=z0+sl,e=x1-sl,f=z1-sl,cc=ch-sl*.58,I=[[a+cc,b],[e-cc,b],[e,b+cc],[e,f-cc],[e-cc,f],[a+cc,f],[a,f-cc],[a,b+cc]];
  for(let i=0;i<8;i++){const j=(i+1)%8,p=O[i],q=O[j],u=I[i],v=I[j],L=max(1,ceil(hypot(q[0]-p[0],q[1]-p[1])/20));for(let n=0;n<L;n++){const s=n/L,w=(n+1)/L,m=(A,C,h)=>[lerp(A[0],C[0],h),lerp(A[1],C[1],h)],P=m(p,q,s),Q=m(p,q,w),U=m(u,v,s),V=m(u,v,w);g.quad([U[0],PADY-.1,U[1]],[V[0],PADY-.1,V[1]],[Q[0],GY,Q[1]],[P[0],GY,P[1]],k)}}
  for(const[p,q,s]of[[O[7],O[0],[x0,z0]],[O[1],O[2],[x1,z0]],[O[3],O[4],[x1,z1]],[O[5],O[6],[x0,z1]]]){const i=t.n;for(const u of[p,q,s])t.v(u[0],GY,u[1],0,1,0,u[0]/9,u[1]/9,[1,1,1]);t.up(i,i+1,i+2)}}
/* コンクリートの用水路 */
function ditch(x0,z0,x1,z1,w=.62){const l=hypot(x1-x0,z1-z0),r=atan2(-(z1-z0),x1-x0),nx=-(z1-z0)/l,nz=(x1-x0)/l,n=max(1,round(l/24)),c=lin('#8d897f');for(let i=0;i<n;i++){const f=(i+.5)/n,x=lerp(x0,x1,f),z=lerp(z0,z1,f);for(const o of[-w/2-.05,w/2+.05])B('solid',x,z).box(x+nx*o,PADY-.2,z+nz*o,l/n+.02,.34,.09,r,c)}}
/* 地面を矩形に分けて張る。holes=[x0,z0,x1,z1,材料(なし=穴)] */
function floorN(X0,Z0,X1,Z1,holes,y,m){const xs=[...new Set([X0,X1,...holes.flatMap(h=>[h[0],h[2]])])].filter(v=>v>=X0&&v<=X1).sort((a,b)=>a-b),zs=[...new Set([Z0,Z1,...holes.flatMap(h=>[h[1],h[3]])])].filter(v=>v>=Z0&&v<=Z1).sort((a,b)=>a-b);
  for(let j=0;j<zs.length-1;j++){let s=null;const put=(e)=>{if(s&&s.m){for(let a=s.x;a<e-.001;a+=60){const b=min(e,a+60);const g=B(s.m,(a+b)/2,(zs[j]+zs[j+1])/2),i=g.n;for(const p of[[a,zs[j]],[b,zs[j]],[b,zs[j+1]],[a,zs[j+1]]])g.v(p[0],y,p[1],0,1,0,p[0]/9,p[1]/9,[1,1,1]);g.up(i,i+1,i+2);g.up(i,i+2,i+3)}}};
    for(let i=0;i<xs.length-1;i++){const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2,h=holes.find(h=>x>h[0]&&x<h[2]&&z>h[1]&&z<h[3]),k=h?h[4]||'':m;if(!s||s.m!==k){put(xs[i]);s={x:xs[i],m:k}}}put(X1)}}

/* ---------- 瓦屋根 ---------- */
/* 面を張る：点と uv(m) を並べる。kd=屋根の種類（材料 roof の aTint） */
function face(g,p,uv,k,kd=0,e=0){const a=V3(...p[0]),n=V3(...p[1]).sub(a).cross(V3(...p[2]).sub(a)).normalize(),i=p.map((q,j)=>g.v(q[0],q[1],q[2],n.x,n.y,n.z,uv[j][0],uv[j][1],k,e,kd));for(let j=2;j<i.length;j++)g.I.push(i[0],i[j-1],i[j])}
/* 四方に流れる屋根のすそ：外側の四角(Wo,Do,y0)から内側(Wi,Di,y1)へ */
function skirt(P,x,z,Wo,Do,y0,Wi,Di,y1,k,kd,so='#cfc8b8',th=.13){const g=B('roof',x,z),s=B('solid',x,z),dk=k.map(v=>v*.8),sk=lin(so);
  for(const[a,b,c,d,h]of[[-1,1,1,1,0],[1,1,1,-1,1],[1,-1,-1,-1,0],[-1,-1,-1,1,1]]){const A=P(a*Wo,b*Do,y0),C=P(c*Wo,d*Do,y0),D=P(c*Wi,d*Di,y1),E=P(a*Wi,b*Di,y1),o=h?Do:Wo,i=h?Di:Wi,L=hypot(h?Wo-Wi:Do-Di,y1-y0);
    face(g,[A,C,D,E],[[-o,0],[o,0],[i,L],[-i,L]],k,kd);const A2=[A[0],y0-th,A[2]],C2=[C[0],y0-th,C[2]];g.quad(A2,C2,C,A,dk,0,0,3);
    const D2=P(c*Wi,d*Di,y0-th+(y1-y0)*.35),E2=P(a*Wi,b*Di,y0-th+(y1-y0)*.35);s.quad(C2,A2,E2,D2,sk)}}
const ridgeT=(P,x,z,a,y,k,r,w=.32,h=.42)=>{const c=P(0,0,0),g=B('prop',x,z);g.box(c[0],y-.1,c[2],a*2,h,w,r,k,{ao:.8});g.box(c[0],y-.1+h,c[2],a*2+.06,.09,w*.62,r,k.map(v=>v*1.25));for(const s of[-1,1]){const e=P(s*a,0,0);g.box(e[0],y-.18,e[2],.16,h+.32,w*1.5,r,k.map(v=>v*1.1))}};
/* 入母屋 */
function irimoya(P,x,z,r,W,D,y,k,kd=0,p=.5,gi=1.7,wallc='#e9e4d8'){const g=B('roof',x,z),Wi=W-gi,Di=D-gi,y1=y+gi*p,yr=y+D*p,o=.45,L0=hypot(gi,gi*p),L1=hypot(Di,Di*p);skirt(P,x,z,W,D,y,Wi,Di,y1,k,kd);
  for(const s of[1,-1]){const A=P(-s*(Wi+o),s*Di,y1),C=P(s*(Wi+o),s*Di,y1),E=P(s*(Wi+o),0,yr),F=P(-s*(Wi+o),0,yr);face(g,[A,C,E,F],[[-Wi-o,L0],[Wi+o,L0],[Wi+o,L0+L1],[-Wi-o,L0+L1]],k,kd);
    const w=B('solid',x,z),a=P(s*(Wi-.05),s*Di,y1-.05),b=P(s*(Wi-.05),-s*Di,y1-.05),c=P(s*(Wi-.05),0,yr-.05);w.tri(a,b,c,lin(wallc));const pr=B('prop',x,z),u=(d,yy)=>P(s*(Wi+o),d,yy-.12);pr.beam(u(Di,y1),u(0,yr),.17,lin('#4a3626'));pr.beam(u(-Di,y1),u(0,yr),.17,lin('#4a3626'));
    // 隅の棟
    for(const t of[1,-1]){const e=P(s*W,t*D,y+.06),f=P(s*Wi,t*Di,y1+.08);pr.beam(e,f,.2,k.map(v=>v*1.05))}
    // 裏側（軒うら）
    B('solid',x,z).quad(P(s*(Wi+o),-s*Di,y1-.02),P(s*(Wi+o),0,yr-.02),P(s*Wi,0,yr-.02),P(s*Wi,-s*Di,y1-.02),lin('#8a7a66'));B('solid',x,z).quad(P(s*(Wi+o),0,yr-.02),P(s*(Wi+o),s*Di,y1-.02),P(s*Wi,s*Di,y1-.02),P(s*Wi,0,yr-.02),lin('#8a7a66'))}
  ridgeT(P,x,z,Wi+o+.05,yr,k,r)}
/* 切妻（むねは左右方向） */
function kiri(P,x,z,r,W,D,y,k,kd=0,p=.5,ox=.5,oz=.7,wallc='#e9e4d8',rid=1){const g=B('roof',x,z),s=B('solid',x,z),pr=B('prop',x,z),yr=y+D*p,ye=y-oz*p,L=hypot(D+oz,(D+oz)*p),X=W+ox;
  for(const t of[1,-1]){const A=P(-t*X,t*(D+oz),ye),C=P(t*X,t*(D+oz),ye),E=P(t*X,0,yr),F=P(-t*X,0,yr);face(g,[A,C,E,F],[[-X,0],[X,0],[X,L],[-X,L]],k,kd);g.quad([A[0],ye-.12,A[2]],[C[0],ye-.12,C[2]],C,A,k.map(v=>v*.8),0,0,3);s.quad(P(t*X,t*(D+oz),ye-.12),P(-t*X,t*(D+oz),ye-.12),P(-t*X,0,yr-.12),P(t*X,0,yr-.12),lin('#9a8a74'));
    const a=P(t*W,t*D,y-.02),b=P(t*W,-t*D,y-.02),c=P(t*W,0,yr-.06);s.tri(a,b,c,lin(wallc));for(const u of[1,-1])pr.beam(P(t*X,u*(D+oz),ye-.06),P(t*X,0,yr-.06),.15,k.map(v=>v*.9))}
  if(rid)ridgeT(P,x,z,X+.04,yr,k,r,.26,.3)}
const locP=(x,z,r)=>{const c=cos(r),s=sin(r);return(a,b,y=0)=>[x+a*c+b*s,y,z-a*s+b*c]};
/* 壁1面。row 0=2階 1=1階 2=蔵 3=納屋、bay=3.2m ごとの柱間、u0=何番目の絵から */
function wallN(P,x,z,a,b,y0,y1,row,u0=0,m='noka',k=[.9,.9,.9],t0=0){const L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(L/3.2))/4,v0=1-(row+1)/4,h=min(.25,(y1-y0)/12.8);B(m,x,z).quad(P(...a,y0),P(...b,y0),P(...b,y1),P(...a,y1),k,[u0/4,v0+t0/12.8,u0/4+n,v0+t0/12.8+h],0,rnd()*.98+.01)}
const four=(P,x,z,W,D,y0,y1,row,u=[0,0,0,0],m,k,t0)=>{wallN(P,x,z,[-W,D],[W,D],y0,y1,row,u[0],m,k,t0);wallN(P,x,z,[W,D],[W,-D],y0,y1,row,u[1],m,k,t0);wallN(P,x,z,[W,-D],[-W,-D],y0,y1,row,u[2],m,k,t0);wallN(P,x,z,[-W,-D],[-W,D],y0,y1,row,u[3],m,k,t0)};
const KAWARA=['#24272b','#2c2f33','#3a2822','#20242a','#33241f','#2a2d30'];
/* 母屋（2階建て・入母屋） */
function farmhouse(x,z,r,w=12.8,d=8.4,o={}){const P=locP(x,z,r),W=w/2,D=d/2,k=lin(o.roof||pick(KAWARA)),B0=(a,b,y,ww,hh,dd,c,m='prop',oo)=>{const q=P(a,b);B(m,x,z).box(q[0],y,q[2],ww,hh,dd,r,lin(c),oo)},one=o.one;
  B0(0,0,0,w+.3,.38,d+.3,'#8f8b82','solid');const y1=3.15,ins=one?0:1.15,W2=W-ins,D2=D-ins,run=ins+.95,ye=3.0,yi=ye+run*.42;
  four(P,x,z,W,D,.38,y1,1,[pick([0,1]),2,3,0]);
  if(one){irimoya(P,x,z,r,W+1.05,D+1.05,2.95,k,0,.52,2)}
  else{skirt(P,x,z,W+.95,D+.95,ye,W2,D2,yi,k,0);const y2=6.35;four(P,x,z,W2,D2,yi-.25,y2,0,[0,1,3,2]);irimoya(P,x,z,r,W2+1,D2+1,y2-.12,k,0,.5,1.55)}
  // 玄関の小屋根、踏み石、縁側
  const px=(w>12?-1:1)*W*.32,pp=(a,b,y)=>P(a+px,b+D+.85,y);kiri(pp,x,z,r,1.35,.85,2.75,k,0,.45,.25,.35,'#5a4636',0);for(const s of[-1,1])B0(px+s*1.2,D+1.5,0,.16,2.7,.16,'#4a3626');B0(px,D+1.1,0,2.2,.16,1.4,'#a7a297','solid');
  const lp=P(px+.9,D+.3);B('prop',x,z).box(lp[0],2.15,lp[2],.2,.3,.2,r,lin('#ffe2a8'),{e:1.6});glow(lp[0],2.3,lp[2],2.4,'#ffc478');pool(P(px,D+2.2)[0],P(px,D+2.2)[2],3.4,'#ffb869',.55);
  for(const s of[-1,1])if(rnd()<.75){const q=P(s*W*.6,D+3);pool(q[0],q[2],2.6,'#ffb46a',.22)}
  // 室外機、プロパン、雨どい、アンテナ
  B0(W+.45,-D*.3,.1,.36,.62,.85,'#d8d9d4');for(const s of[0,.45]){const q=P(-W-.4,-D*.2+s);B('prop',x,z).cyl(q[0],0,q[2],.18,.18,1.25,lin('#c9cccb'),8)}
  for(const[a,b]of[[W-.1,D+.05],[-W+.1,D+.05]]){const q=P(a,b);B('prop',x,z).cyl(q[0],.2,q[2],.045,.045,2.8,lin('#6b5a48'),5)}
  if(rnd()<.7){const q=P(-W2*.5,0),yy=(one?2.95+(D+1.05)*.52:6.23+(D2+1)*.5);const g=B('prop',x,z),c=lin('#9da2a4');g.cyl(q[0],yy,q[2],.022,.022,1.9,c,4);for(const y of[1.3,1.6,1.85]){const a=P(-W2*.5-.5,0,yy+y),b=P(-W2*.5+.5,0,yy+y);g.beam(a,b,.025,c)}}
  solid(x,z,w+.3,d+.3,r);return P}
/* 白壁の土蔵 */
function kuraN(x,z,r,w=6.4,d=5,h=5.2){const P=locP(x,z,r),W=w/2,D=d/2,k=lin(pick(KAWARA));four(P,x,z,W,D,0,3.2,2,[2,0,1,3],'noka',[.95,.95,.93]);const c=P(0,0),s=B('solid',x,z);s.box(c[0],3.2,c[2],w,h-3.2,d,r,lin('#dcd8cd'));s.box(c[0],3.14,c[2],w+.16,.14,d+.16,r,lin('#e4e0d6'),{b:1});s.box(c[0],h-.42,c[2],w+.3,.42,d+.3,r,lin('#e4e0d6'),{b:1});
  const q=P(0,D+.05);B('prop',x,z).box(q[0],3.55,q[2],.9,.85,.14,r,lin('#23262a'));B('prop',x,z).box(q[0],4.45,q[2],1.3,.12,.4,r,lin('#2b2e32'),{b:1});
  kiri(P,x,z,r,W,D,h,k,0,.55,.45,.65,'#dcd8cd');solid(x,z,w,d,r)}
/* 納屋・車庫（波板の屋根） */
function shedN(x,z,r,w=7,d=5.4,h=3.1,o={}){const P=locP(x,z,r),W=w/2,D=d/2,k=lin(o.roof||pick(['#5e7a86','#7d8a86','#6d4a3a','#4e6a5a','#8a8f90']));four(P,x,z,W,D,0,h,3,[o.u??1,0,2,3]);kiri(P,x,z,r,W,D,h,k,1,.32,.35,.45,'#6b5846',0);solid(x,z,w,d,r)}
const HEDGE=lin('#7ea650');
function hedge(x0,z0,x1,z1,h=1.25,w=.75,c=HEDGE){const l=hypot(x1-x0,z1-z0);if(l<.6)return;const x=(x0+x1)/2,z=(z0+z1)/2,r=atan2(-(z1-z0),x1-x0),k=c.map(v=>v*rr(.8,1.15));B('hedge',x,z).box(x,0,z,l,h,w,r,k);B('hedge',x,z).box(x,h-.02,z,l-.12,.09,w-.16,r,k);solid(x,z,l,w,r)}
function wallB(x0,z0,x1,z1,h=1.15,c='#a5a39b'){const l=hypot(x1-x0,z1-z0),n=max(1,round(l/14));for(let i=0;i<n;i++){const f=(i+.5)/n,x=lerp(x0,x1,f),z=lerp(z0,z1,f),r=atan2(-(z1-z0),x1-x0),g=B('solid',x,z);g.box(x,0,z,l/n,h,.14,r,lin(c));g.box(x,h,z,l/n+.02,.07,.2,r,lin('#8d8b84'));solid(x,z,l/n,.3,r)}}
const shrub=(x,z,s,c)=>{const g=B('hedge',x,z);g.ball(x,s*.55,z,s,(c?lin(c):HEDGE).map(v=>v*rr(.75,1.2)),0,.8,1);if(s>.6)solid(x,z,s,s)};
const treeN=(x,z,s,k,c)=>{trees.push([cur,x,z,s,rnd()*TAU,c,k]);solid(x,z,.5,.5)};
/* 電柱（いなかなので灯りはたまにだけ） */
function poleN(p,i,lamp){const g=B('prop',p.x,p.z),c=lin('#9f9b93'),r=atan2(p.nx,p.nz);g.cyl(p.x,0,p.z,.16,.11,9.4,c,7);for(const y of[8.3,8.9])g.box(p.x,y,p.z,.09,.09,1.9,r,lin('#7d7a74'));if(i%3===1)g.cyl(p.x+p.nx*.42,6.7,p.z+p.nz*.42,.27,.27,.85,lin('#9a9fa2'),8);for(const o of[-.8,0,.8])g.box(p.x+p.nx*o,8.98,p.z+p.nz*o,.08,.18,.08,r,lin('#e9e6dd'));
  if(lamp){const x=p.x+p.nx*1.1,z=p.z+p.nz*1.1;g.beam([p.x,5,p.z],[x,5.25,z],.06,c);g.box(x,5.12,z,.24,.12,.62,r,lin('#f4fbff'),{e:2.2,b:1});glow(x,5.05,z,4.2,'#e6f2ff');pool(x,z,6.5,'#cfe0ee',.75)}solid(p.x,p.z,.3,.3)}
/* 矢羽根：雪で道のふちが見えなくなったときの目印 */
function yabane(p,r){const g=B('prop',p.x,p.z),x=p.x+p.nx*1.35,z=p.z+p.nz*1.35;g.cyl(p.x,0,p.z,.055,.05,5.2,lin('#e6e8e6'),6);for(let i=0;i<5;i++)g.cyl(p.x,.3+i*.9,p.z,.062,.06,.42,lin('#c8372b'),6,{open:1});g.beam([p.x,5.1,p.z],[x,5.1,z],.07,lin('#e6e8e6'));board('ya',x,3.95,z,r,.42,1.25,1,undefined,[.30,.30,.30])}

/* 田んぼの中の盛り土（まわりは土手） */
const mound=(r,m,h=GY)=>{const[a,b,c,d]=r,s=1.3,g=B('bank',(a+c)/2,(b+d)/2),k=[.95,1,.88],y=PADY-.1,q=[[a,b],[c,b],[c,d],[a,d]],w=[[a-s,b-s],[c+s,b-s],[c+s,d+s],[a-s,d+s]];for(let i=0;i<4;i++){const j=(i+1)%4;g.quad([w[i][0],y,w[i][1]],[w[j][0],y,w[j][1]],[q[j][0],h,q[j][1]],[q[i][0],h,q[i][1]],k)}floorN(a,b,c,d,[],h,m)};
function niigata(){cur='N';const t=TOWN.N,S=B;{const l=M.leaf.uniforms.tA.value;l.wrapS=l.wrapT=T.RepeatWrapping;l.needsUpdate=true;M.hedge.uniforms.tA.value=l}
  /* --- 田んぼと地面 --- */
  const H=[],pad=(r,sl,ch)=>{H.push(r);basin(r,sl,ch)},yard=(x0,z0,x1,z1,m='soilY')=>H.push([x0,z0,x1,z1,m]);
  // 道のふち（中心からの距離）：県道 5.6、町道 4.2、農道 2.7
  const cx=[-165,-92,-20,72,165],hx=[4.2,2.7,0,2.7,4.2],cz=[625,700,775,855,935],hz=[4.2,2.7,5.6,2.7,4.2];
  const fields=(x0,z0,x1,z1,n,along,ty)=>{ // 区画の中を n 枚に分ける。along=1 なら東西に並べる
    const g=.62;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=along?[lerp(x0,x1,a),z0,lerp(x0,x1,b),z1]:[x0,lerp(z0,z1,a),x1,lerp(z0,z1,b)];const e=[A[0]+(along&&i?g:0),A[1]+(!along&&i?g:0),A[2]-(along&&i<n-1?g:0),A[3]-(!along&&i<n-1?g:0)];paddy(...e,ty[i%ty.length],along?1:0);if(i)along?levee(A[0],z0,A[0],z1):levee(x0,A[1],x1,A[1])}};
  const L=.55; // すその下へ少しもぐらせる
  const full=(i,j,n,al,ty,o={})=>{const x0=cx[i]+(cx[i]===-20?(j<2?5.6:4.2):hx[i]),x1=cx[i+1]-(cx[i+1]===-20?(j<2?5.6:4.2):hx[i+1]),z0=(o.z0??cz[j]+hz[j]),z1=(o.z1??cz[j+1]-hz[j+1]),r=[x0,z0,x1,z1];pad(r,1,j===1||j===2?4:3);
    let a=x0+L,b=z0+L,c=x1-L,d=z1-L;if(o.dn){ditch(x0+3,z0+1.55,x1-3,z0+1.55);paddy(a,b,c,z0+1.9,2);b=z0+2.05}if(o.ds){ditch(x0+3,z1-1.55,x1-3,z1-1.55);paddy(a,z1-1.9,c,d,2);d=z1-2.05}fields(a,b,c,d,n,al,ty)};
  full(0,0,3,1,[0,1,0]);full(1,0,3,1,[1,0,0]);full(2,0,3,1,[0,2,0]);full(3,0,4,1,[0,0,1,0]);
  full(2,1,3,1,[2,0,0],{ds:1,z0:739});full(2,2,3,1,[0,0,2],{dn:1});            // 出発点の両側
  full(0,1,2,1,[0,1],{z1:733});full(1,1,2,1,[0,0],{z1:733});full(0,2,2,1,[1,0],{z0:821});full(1,2,2,1,[0,2],{z0:817});
  full(0,3,3,1,[0,0,1]);full(1,3,3,1,[0,2,0]);full(2,3,4,1,[0,0,0,1]);full(3,3,4,1,[1,0,0,0]);
  // 島の外まわりの細長い田
  for(const[r,n,al,ty]of[[[-186,594,-160,620.8],1,1,[0]],[[-155,594,-94,620.8],2,1,[1,0]],[[-90,594,-28.5,620.8],2,1,[0,0]],[[-11.5,594,70,620.8],3,1,[0,2,0]],[[74,594,186,620.8],4,1,[0,1,0,0]],[[-186,629.2,-169.2,768],3,0,[0,0,1]],[[-186,782,-169.2,930.8],3,0,[2,0,0]],[[169.2,629.2,186,766],3,0,[0,1,0]],[[169.2,784,186,930.8],3,0,[0,0,0]],[[-186,939.2,-22.6,956],3,1,[0,1,0]],[[-17.4,939.2,186,956],4,1,[0,0,2,0]]]){pad(r,1,2.4);fields(r[0]+L,r[1]+L,r[2]-L,r[3]-L,n,al,ty)}
  /* お宮の森：田んぼに浮かぶ島 */
  const sx=118,s0=[74.7,702.7,162.3-1.5,769.4];pad([74.7,702.7,160.8,769.4],1,4);const SI=[104,722,132,752];
  {const[a,b,c,d]=SI,x0=74.7+L,x1=160.8-L,z0=702.7+L,z1=769.4-L;ditch(78,767.9,sx-3,767.9);ditch(sx+3,767.9,157,767.9);paddy(x0,767.5,sx-1.9,z1,2);paddy(sx+1.9,767.5,x1,z1,2);
    paddy(x0,z0,89,767.3,0,1);paddy(90.3,z0,a-.2,767.3,0,1);paddy(c+.2,z0,146,767.3,2,1);paddy(147.3,z0,x1,767.3,1,1);paddy(a+.4,z0,c-.4,b-.2,0,0);paddy(a+.4,d+.2,sx-1.9,767.3,0,0);paddy(sx+1.9,d+.2,c-.4,767.3,0,0);
    levee(89.6,z0,89.6,768);levee(146.6,z0,146.6,768);levee(a,z0,a,b);levee(a,d,a,768);levee(c,z0,c,b);levee(c,d,c,768);
    mound([a+1,b+1,c-1,d-1],'soilN',.1);mound([sx-1.4,d-1.5,sx+1.4,771],'soilN');B('paveN',sx,755).flat(rect(sx-.9,741.5,sx+.9,770.6),.13,[.92,.92,.9],1/4);blocksN.push({x0:a,z0:b,x1:c,z1:d,up:1},{x0:sx-1.5,z0:d-2,x1:sx+1.5,z1:772,up:1})}
  shrine(sx,737);
  /* 米の乾燥・貯蔵施設 */
  pad([74.7,826,160.8,852.3],1,3);fields(75.2,826.5,160.3,851.8,3,1,[0,1,0]);pad([74.7,781,92,822.5],1,3.4);fields(75.2,781.5,91.5,822,1,1,[0]);yard(94,779.6,161,824,'');B('road',127,802).flat(rect(94,779.6,161,824),GY,lin('#eceae4'));
  elevator(100,803);
  /* 集落 */
  hamlet(yard);
  /* 地面の残り */
  floorN(t.x0,t.z0,t.x1,t.z1,H,GY,'soilN');
  // 海ぎわの護岸（北と東）と、平野との境の用水（南と西）
  const sea=(x0,z0,x1,z1)=>{const l=hypot(x1-x0,z1-z0),n=round(l/3),r=atan2(-(z1-z0),x1-x0),g=lin('#b3aea2');for(let i=0;i<n;i++){const f=(i+.5)/n,x=lerp(x0,x1,f),z=lerp(z0,z1,f);if(roadDist(x,z)<2.3)continue;const s=B('solid',x,z);s.box(x,-4,z,l/n+.03,4.7,.5,r,g,{ao:.7});solid(x,z,l/n+.2,1,r)}};
  sea(-190,590.3,190,590.3);sea(189.7,590,189.7,960);
  for(const[a,b,c,d]of[[-189.5,590,-189.5,960],[-190,959.4,190,959.4]]){solid((a+c)/2,(b+d)/2,max(1,c-a),max(1,d-b));const r=c>a?0:PI/2,l=max(c-a,d-b),n=16;for(let i=0;i<n;i++){const f=(i+.5)/n,x=lerp(a,c,f),z=lerp(b,d,f);B('solid',x,z).box(x,-1.2,z,l/n+.02,1.35,.35,r,lin('#aaa69b'),{ao:.7})}}
  /* はざ木：稲を干すために道ばたに植えた木 */
  for(let x=-13;x<=66;x+=4.1)if(abs(x-26)>3){treeN(x+rr(-.25,.25),851.6+rr(-.12,.12),rr(.92,1.12),5,pick(['#5f7f3a','#6b8a42','#587636']));}
  for(const y of[1.6,2.6,3.6])for(let x=-13;x<60;x+=16)B('prop',x,851.6).beam([x,y,851.6],[min(66,x+16.2),y,851.6],.07,lin('#8a7a62'));
  /* ビニールハウス */
  for(let i=0;i<4;i++)vinyl(-6+i*9.2,719,0,6.2,27);
  yard(-13.8,703,31,738.6);
  /* 道ばたのもの */
  stand(47,768.6);busStop(-38.5,767.3,0);
  {const x=52.5,z=781.3;B('soilY',x,z).flat(rect(x-2.2,z-1.6,x+2.2,z+1.4),GY+.01,[1,1,1]);S('solid',x,z).box(x,0,z,2.7,.14,1.3,0,lin('#a9a59b'));S('prop',x,z).box(x,.14,z,1.05,1.85,.72,PI,lin('#c9302c'));board('vend',x,.2,z-.37,PI,1,1.74);glow(x,1.2,z-.6,3.6,'#dff2ff');glow(x,1.9,z-.5,1.6,'#ffffff');pool(x,z-1.6,3.2,'#d5ecff',1.2);S('prop',x,z).box(x+.95,.14,z+.1,.5,.95,.5,0,lin('#4a7fa8'));solid(x,z,1.8,1)}
  parkedN.push([37,763.4,.45,'tractor',PADY-.05],[25,785.4,PI/2+.04,'planter',PADY-.05]);
  // 電柱と電線（県道の北側、南北の道の西側、町道）
  const line=(e,k,o,st,off,lm)=>{const P=[];for(let s=e.tr[0]+4;s<e.len-e.tr[1]-2;s+=st)P.push(side(e,s,k,o));P.forEach((p,i)=>{poleN(p,i,lm&&i%lm===off);if(i)wireN(P[i-1],p)});return P};
  for(const e of t.edges){const q=e.poly.at(e.len/2),ew=abs(e.poly.at(0).dx)>.7;if(e.r.sn&&ew)line(e,q.x<-20?1:1,e.sw?1.75:1.25,30,1,q.x<-20?2:4);else if(e.r.sn)line(e,1,1.3,30,0,3);else if(e.cls===2&&ew&&q.z<700)line(e,1,.6,34,2,5);else if(e.cls===2&&!ew&&q.x<-100)line(e,-1,.6,34,1,6);else if(e.cls===2&&!ew&&abs(q.x+20)<5)line(e,1,.8,32,1,4)}
  // 矢羽根
  for(const e of t.edges)if(e.r.sn&&!e.sw)for(const k of[1,-1])for(let s=e.tr[0]+14;s<e.len-e.tr[1]-10;s+=40){const p=side(e,s,k,.75),r=atan2(-p.dx*k,-p.dz*k);if(!p.bad)yabane({x:p.x,z:p.z,nx:p.nx,nz:p.nz},-k<0?r+PI:r+PI)}
  // 標識
  for(const e of t.edges)for(const end of[0,1]){const a=armOf(e,end);if(e.len<30)continue;const s=v=>end?e.len-v:v,k=end?-1:1,r=(p)=>atan2(p.dx*(end?-1:1),p.dz*(end?-1:1));if(a.minor&&e.cls>1){const p=side(e,s(e.tr[end]+3),k,.7);if(!p.bad){post(p.x,p.z,2.7);board('stop',p.x,1.95,p.z,r(p),.72,.72)}}else if(e.r.sn&&e.len>60){const p=side(e,s(e.len*.36),k,e.sw?.6:.8);if(!p.bad){post(p.x,p.z,3);board('s40',p.x,2.3,p.z,r(p),.65,.65)}}}
  farPlain();padTex=new T.DataTexture(padD,PMAP,PMAP,T.RGBAFormat);padTex.needsUpdate=true}
function wireN(a,b){const w=wires[cur],n=8;for(const[o,y,sg]of[[-.8,9.15,.6],[0,9.15,.65],[.8,9.15,.55],[.1,6.4,.85],[.2,6.1,1]]){let p=null;for(let i=0;i<=n;i++){const t=i/n,q=[lerp(a.x+a.nx*o,b.x+b.nx*o,t),y-sg*4*t*(1-t),lerp(a.z+a.nz*o,b.z+b.nz*o,t)];if(p)w.push(...p,...q);p=q}}}

/* お宮：石の鳥居、灯ろう、杉の木立、小さな社殿 */
function shrine(x,z){const g=B('solid',x,z),st=lin('#8f8c84'),st2=lin('#7c7a72'),p=B('prop',x,z);
  // 鳥居
  const tz=758;for(const s of[-1,1]){g.cyl(x+s*1.75,-.1,tz,.24,.19,4.3,st,12);g.cyl(x+s*1.75,-.1,tz,.36,.33,.42,st2,12);solid(x+s*1.75,tz,.6,.6)}g.box(x,3.25,tz,4.6,.26,.2,0,st,{b:1});g.box(x,4.15,tz,5.1,.24,.3,0,st,{b:1});for(const s of[-1,1]){g.beam([x,4.52,tz],[x+s*2.95,4.72,tz],.32,st);}g.box(x,3.5,tz,.42,.66,.1,0,st2,{b:1});board('miya',x,3.52,tz+.06,0,.36,.6,0);
  for(let i=-7;i<=7;i++){const u=i/7;p.ball(x+u*1.6,2.98-.16*(1-u*u),tz,.075+.05*(1-u*u),lin('#d8c48a'),0,1)}for(const u of[-.9,-.3,.3,.9])p.tri([x+u-.09,2.86,tz+.05],[x+u+.09,2.86,tz+.05],[x+u,2.44,tz+.05],lin('#f4f2ea'));
  // 灯ろう
  for(const s of[-1,1])for(const q of[748.5]){const X=x+s*2.3;g.cyl(X,.1,q,.36,.3,.3,st2,6);g.cyl(X,.4,q,.14,.12,.95,st,8);g.cyl(X,1.35,q,.32,.32,.12,st,6);g.box(X,1.47,q,.36,.36,.36,0,lin('#ffd9a0'),{e:1.3});g.cyl(X,1.83,q,.5,.08,.32,st2,6);g.ball(X,2.2,q,.1,st,0,1.2);glow(X,1.65,q,2.6,'#ffb765');pool(X,q,3.2,'#ffad5c',.6);solid(X,q,.6,.6)}
  // 社殿
  const P=locP(x,z-4.5,0),zz=z-4.5,w=3.1,d=2.6;g.box(x,.1,zz,7.4,.45,6.4,0,st2);for(let i=0;i<3;i++)g.box(x,.1,zz+3.3+i*.32,2.6,.42-i*.14,.34,0,st);four(P,x,zz,w,d,.55,3.35,3,[2,0,2,0],'noka',[.72,.62,.55]);for(const s of[-1,1])for(const b of[-1,1]){const q=P(s*w,b*d);p.box(q[0],.55,q[2],.24,2.9,.24,0,lin('#4a3424'))}
  {const q=P(0,d+.04);p.box(q[0],.75,q[2],1.9,2.1,.06,0,lin('#3b2a1c'));for(let i=-4;i<=4;i++)p.box(q[0]+i*.21,.8,q[2]+.05,.04,2,.04,0,lin('#7a5c40'));p.box(x,.55,zz+d+.55,6.2,.12,1.1,0,lin('#6b543c'));glow(x,2.3,q[2]+.5,3.4,'#ffbd6e');pool(x,q[2]+1.6,3.6,'#ffb060',.6)}
  irimoya(P,x,zz,0,w+1.5,d+1.7,3.35,lin('#4b5a52'),3,.62,1.5,'#5a4636');{const kp=(a,b,y)=>P(a,b+d+1.9,y);kiri(kp,x,zz,0,1.5,1.1,2.95,lin('#4b5a52'),3,.6,.3,.3,'#5a4636',0);for(const s of[-1,1])p.box(x+s*1.4,.3,zz+d+2.7,.18,2.7,.18,0,lin('#4a3424'))}solid(x,zz,7.4,7);
  // 杉
  for(const[a,b,s]of[[107,725,1.12],[112,723.6,1.3],[118.5,723.8,1.2],[124.5,724,1.32],[129.3,726,1.1],[106.3,731,1.22],[130,732,1.25],[106.6,737.5,1.1],[129.6,738.5,1.18],[107.5,744.5,1.02],[128.7,745,1.08],[112,728.2,.95],[125.3,729,1.0],[109.7,749.3,.86],[126.6,749.6,.9]])treeN(a,b,s,3,pick(['#5d8546','#547b40','#668f4c','#5a7f48']));
  for(let i=0;i<9;i++)shrub(x+pick([-1,1])*rr(5,11.5),rr(724,750),rr(.45,.85),pick(['#7ea650','#86a552']))}

/* 米の乾燥・貯蔵施設：サイロの列と塔 */
function elevator(x0,z0){const g=B('land',x0+22,z0),c=lin('#cfcdc5'),c2=lin('#b9b7ae'),bl=lin('#4f7f8c'),R=3.75;
  for(let i=0;i<5;i++)for(const b of[-1,1]){const x=x0+12+i*7.6,z=z0+b*3.85;g.cyl(x,0,z,R,R,26.5,c,26,{open:1});for(const y of[6.6,13.2,19.8,26.2])g.cyl(x,y,z,R+.06,R+.06,.22,c2,26,{open:1});g.cyl(x,0,z,R+.12,R+.12,1.1,c2,26,{open:1});for(let k=0;k<3;k++){const a=(b>0?0:PI)+(k-1)*.7;g.box(x+sin(a)*(R+.06),.0,z+cos(a)*(R+.06),.12,26.4,.12,a,c2)}}
  const cx=x0+27.2;solid(cx,z0,38.4,15.2);g.box(cx,26.4,z0,39.4,.5,15.6,0,c2,{b:1});g.box(cx,26.9,z0,39,4.3,6.4,0,c);g.box(cx,31.2,z0,39.6,.35,7,0,bl,{b:1});for(let i=0;i<9;i++)for(const s of[-1,1])g.box(cx-17+i*4.25,28.4,z0+s*3.22,2,1.3,.1,0,lin('#2f3d47'),{e:i%4===1?.5:0});
  for(const s of[-1,1])for(let i=0;i<=26;i++){if(i<26)g.beam([cx-19.5+i*1.5,27.95,z0+s*7.6],[cx-18+i*1.5,27.95,z0+s*7.6],.07,lin('#d9d6c8'));g.box(cx-19.5+i*1.5,26.9,z0+s*7.6,.06,1.05,.06,0,lin('#d9d6c8'))}
  // 塔
  const X=x0+2.2;g.box(X,0,z0,9.6,38,11,0,c,{ao:.85});g.box(X,38,z0,10.2,.6,11.6,0,bl,{b:1});g.box(X+1.4,38.6,z0,3.4,2.6,4,0,c2);solid(X,z0,9.6,11);for(let k=0;k<8;k++){g.box(X-4.86,4+k*4.2,z0+2.6,.1,1.5,1.7,0,lin('#2f3d47'),{e:k%3===1?.7:0});g.box(X+1.8,4+k*4.2,z0+5.56,1.7,1.5,.1,0,lin('#2f3d47'),{e:k===5?.7:0})}g.box(X,33.4,z0,9.7,1.5,11.1,0,bl);
  // 外階段
  for(let k=0;k<9;k++){const y=k*4.1,s=k%2?1:-1;g.beam([X-5.7,y+.1,z0+s*2.4-2],[X-5.7,y+4.2,z0-s*2.4-2],.22,lin('#c8a13a'));g.box(X-5.7,y+4.05,z0-s*2.9-2,1.5,.12,1.3,0,lin('#9aa0a0'),{b:1})}
  board('rice',cx,28,z0-3.32,PI,15,3.2,0);board('rice',X-4.95,22.5,z0-1.2,-PI/2,6.4,3.2,0);
  glow(X,40.6,z0,5,'#ff3322');glow(X-3,14,z0-6,5,'#ffd59a');
  // 荷受け場（大きな鉄骨の屋根）
  const P=locP(x0+26,z0-15.6,0),bx=x0+26,bz=z0-15.6;four(P,bx,bz,11,4.6,0,5.6,3,[1,1,1,1],'noka',[1.1,1.15,1.2]);B('solid',bx,bz).box(bx,3.2,bz,22.05,2.9,9.25,0,lin('#c3cac8'));kiri(P,bx,bz,0,11,4.6,6.1,lin('#5f8794'),1,.3,.6,.7,'#c3cac8',0);solid(bx,bz,22,9.2);for(const i of[-1,1]){const q=P(i*5.4,-4.68);B('prop',bx,bz).box(q[0],0,q[2],5.2,4.1,.1,0,lin('#54606a'));glow(q[0],4.8,q[2]-.6,5,'#ffe0a6');pool(q[0],q[2]-4,6,'#ffd59a',.55)}
  g.beam([x0+26,9.2,z0-11],[X+2,34,z0-5.4],.9,c2);g.beam([x0+34,8,z0-11],[x0+36,27,z0-7],.7,c2);
  for(let i=0;i<3;i++){const x=x0+45+i*3.2,z=z0-17;B('prop',x,z).box(x,0,z,2.4,1.5,2.4,0,lin(pick(['#3f74a0','#c9b98a','#3f74a0'])));solid(x,z,2.4,2.4)}
  wallB(x0-5,780,x0+18,780,.8);wallB(x0+36,780,x0+60,780,.8);for(let i=0;i<12;i++)shrub(x0+38+i*1.9,781.2,.55)}

/* 酒蔵：白壁、れんがの煙突、杉玉 */
function brewery(x,z){const P=locP(x,z,PI),k=lin('#25282c'),S=B('solid',x,z),pr=B('prop',x,z);
  const hall=(px,pz,r,w,d,h,u)=>{const Q=locP(px,pz,r),c=lin('#dedacf');four(Q,px,pz,w/2,d/2,0,3.2,2,u,'noka',[.95,.95,.93]);B('solid',px,pz).box(px,3.2,pz,w,h-3.2,d,r,c);B('solid',px,pz).box(px,3.14,pz,w+.16,.14,d+.16,r,lin('#e4e0d6'),{b:1});for(let i=0;i<round(w/4);i++)for(const s of[1,-1]){const q=Q((i+.5)*4-w/2+(w%4)/2,s*(d/2+.04));B('prop',px,pz).box(q[0],h-2,q[2],1.1,.95,.1,r,lin('#2b2723'),{e:i%3===1?.6:0});B('prop',px,pz).box(q[0],h-1,q[2],1.5,.1,.36,r,k,{b:1})}kiri(Q,px,pz,r,w/2,d/2,h,k,0,.48,.6,.9,'#dedacf');solid(px,pz,w,d,r);return Q};
  const A=hall(x,z,PI,27,11,6.4,[0,2,0,1]);hall(x-2,z+16,PI,24,11,7.6,[1,1,3,3]);hall(x+17.5,z+15,PI/2,14,7,5.4,[2,0,1,1]);
  // 入口：小屋根、のれん、杉玉
  const ez=z-5.5;const EP=(a,b,y)=>A(a-4,b+6.6,y);kiri(EP,x,z,PI,2.6,1.2,3,k,0,.45,.3,.4,'#5a4636',0);for(const s of[-1,1])pr.box(x+4+s*2.4,0,ez-2,.2,3,.2,0,lin('#4a3626'));board('noren',x+4,1.55,ez-.12,PI,3.2,1.1,0);pr.box(x+4,0,ez-.06,3.2,2.7,.08,0,lin('#2d231a'));pr.ball(x+4,2.72,ez-1.5,.46,lin('#6a5a30'),0,1,1);glow(x+4,2.2,ez-1.3,3.6,'#ffc67c');pool(x+4,ez-3.2,4.4,'#ffb566',.8);board('sake',x-6,3.35,ez-.12,PI,6,3,0);
  // 煙突
  const cx=x+12.5,cz=z+7.4,br=lin('#8a4630'),G=B('land',cx,cz);G.box(cx,0,cz,3,3.2,3,0,lin('#7d3f2c'));for(let i=0;i<20;i++){const y=3.2+i*1.02,r0=1.18-i*.022;G.cyl(cx,y,cz,r0,r0-.022,.98,br.map(v=>v*(i%2?1.05:.93)),14,{open:1});G.cyl(cx,y+.98,cz,r0-.03,r0-.03,.05,br.map(v=>v*.55),14,{open:1})}G.cyl(cx,23.4,cz,.95,.98,.7,lin('#6d3a2a'),14);for(const y of[9,15,20])G.cyl(cx,y,cz,1.16,1.14,.14,lin('#3a3c3e'),14,{open:1});solid(cx,cz,3,3);board('ento',cx,12.2,cz-1.22,PI,1.05,6.4,0);
  // 仕込み水のタンク、木箱、塀
  for(let i=0;i<3;i++){pr.cyl(x-18.6,0,z-1+i*3.1,1.25,1.25,3.6,lin('#b9c3c6'),14);pr.cyl(x-18.6,3.6,z-1+i*3.1,1.25,.3,.5,lin('#a5b0b3'),14);solid(x-18.6,z-1+i*3.1,2.5,2.5)}for(let i=0;i<7;i++)pr.box(x-10.4+i%4*.62,.0+floor(i/4)*.4,ez-.9,.55,.38,.42,PI+rr(-.1,.1),lin(pick(['#c9a24a','#b98d3e','#4f7a5a'])))
}
/* 集落：県道の両側に屋敷が並ぶ */
function hamlet(yard){const seedCars=[];
  const lot=(x0,x1,sd,v)=>{ // sd=-1 北側（道は南） / +1 南側（道は北）
    const w=x1-x0,zf=775+sd*6.6,zb=775+sd*(sd<0?39.5:39.5),r=sd<0?0:PI,m=(x0+x1)/2,Z=o=>zf+sd*o;yard(x0,min(zf,Z(31.5)),x1,max(zf,Z(31.5)));
    const hw=min(13.6,w-6.5),fx=v%2?1:-1,hx=m+fx*(w/2-hw/2-1.7);farmhouse(hx,Z(13.6),r,hw,v%3===2?7.8:8.6,{one:v===4||v===9});
    // 蔵か納屋
    const ox=m-fx*(w/2-3.9);if(v%3===0){kuraN(ox,Z(22),r+(v%2?PI/2*fx*sd:0));shedN(m+fx*2,Z(26.5),r,7.5,5,2.9,{u:2})}else if(v%3===1){shedN(ox,Z(18.5),r,6.4,6.2,3.1);kuraN(m+fx*3,Z(26.2),r,6,4.8,4.9)}else{shedN(ox,Z(12),r,6.2,6.4,3.2);shedN(m+fx*1,Z(26.8),r,9,5,3.3,{u:0})}
    // 門まわり：生垣か塀、入口は蔵の側
    const g0=m-fx*(w/2-1.2),g1=g0+fx*4.8,a=g1,b=m+fx*(w/2-.6);v%4===1?wallB(min(a,b),zf+sd*.4,max(a,b),zf+sd*.4,1.2):hedge(min(a,b),zf+sd*.6,max(a,b),zf+sd*.6,rr(1.1,1.5));for(const q of[g1])B('solid',q,zf).box(q,0,zf+sd*.45,.45,1.55,.45,0,lin('#99958b'));
    hedge(x0+.5,Z(2),x0+.5,Z(9),1.4,.7);hedge(x1-.5,Z(10),x1-.5,Z(24),1.7,.8);
    // 庭木
    treeN(m+fx*(w/2-3.2),Z(4.6),rr(.85,1.1),4,'#5f8a44');if(w>17)treeN(m+fx*1.2,Z(3.8),rr(.6,.8),4,'#6b944a');for(let i=0;i<4;i++)shrub(m+fx*rr(-1,w/2-3),Z(rr(3,6.8)),rr(.4,.75),pick(['#7ea650','#8fb45a','#d98aa0','#86a552']));treeN(m+rr(-3,3),Z(30.2),rr(.8,1.1),pick([undefined,undefined,3]),pick(['#5f8a3f','#6d9449']));
    // 畑
    const bx=m-fx*(w/2-4);if(v%2===0)for(let i=0;i<5;i++){B('soilY',bx,Z(28)).box(bx,0,Z(26.6+i*.95),5,.22,.5,0,[.55,.5,.45]);for(let j=0;j<9;j++)B('hedge',bx,Z(28)).ball(bx-2.2+j*.55,.3,Z(26.6+i*.95),.19,lin(pick(['#5f8a35','#6fa03e','#4d7a30'])),0,.8,0)}
    parkedN.push([m-fx*(w/2-3.7),Z(rr(5.5,7.5)),r+PI+rr(-.08,.08),pick(['ktruck','ktruck','kei','sedan'])])};
  let v=0;for(const[a,b]of[[-160,-139.5],[-138.5,-118],[-117,-97.5]])lot(a,b,-1,v++);for(const[a,b]of[[-87,-68.5],[-67.5,-48.5],[-47.5,-28.5]])lot(a,b,-1,v++);
  for(const[a,b]of[[-87,-68],[-67,-48],[-47,-28.5]])lot(a,b,1,v++);
  yard(-161,781.6,-97,814);brewery(-131,792.6);wallB(-160,782,-134,782,1.6,'#d9d5ca');wallB(-122,782,-98,782,1.6,'#d9d5ca');treeN(-101,786,1,4,'#5f8a44');treeN(-104,812,1.1,3,'#5d8546');treeN(-99.5,810,1.2,3,'#547b40');treeN(-157,811,1.15,3,'#5d8546');
  // 離れて建つ家：田の中の屋敷林
  for(const[x,z,rr_,v2]of[[-128,714.5,701.5,0],[-56,872,856.8,3],[128,875,856.8,1],[48,645,628,2],[-138,905,931,5]]){const X0=x-13,X1=x+13,Z0=z-10.5,Z1=z+10.5,dv=rr_<z?[x+6.6,rr_,x+10.6,Z0+.6]:[x+6.6,Z1-.6,x+10.6,rr_];mound([X0,Z0,X1,Z1],'soilY');mound(dv,'soilY');for(const q of[[X0,Z0,X1,Z1],dv])blocksN.push({x0:q[0],z0:q[1],x1:q[2],z1:q[3],up:1});farmhouse(x-3,z-1,0,12.8,8.4,{one:v2===3});shedN(x+8.6,z+2,-PI/2,6,5,3);if(v2%2)kuraN(x+8.6,z-5.6,0,5.6,4.6,4.8);for(let i=0;i<7;i++)treeN(x-11.4+i*3.7,Z0+1.3,rr(.8,1.15),i%3?3:undefined,pick(['#5d8546','#668f4c','#6f9a4c']));for(let i=0;i<4;i++)treeN(X0+1.2,Z0+5+i*4,rr(.75,1.05),3,'#5d8546');hedge(X0+1,Z1-.8,x-1,Z1-.8,1.3);treeN(x-8,Z1-3.4,.95,4,'#5f8a44');parkedN.push([x+4.4,Z1-4,PI,pick(['ktruck','kei'])])}
}
const parkedN=[];
/* ビニールハウス */
function vinyl(x,z,r,w,l){const g=B('vinyl',x,z),n=9,W=w/2,h=2.9,c=[.80,.84,.84],q=i=>{const a=PI*i/n;return[-cos(a)*W,(i===0||i===n)?0:.95+sin(a)*(h-.95)]};for(let i=0;i<n;i++){const a=q(i),b=q(i+1);g.quad([x+b[0],b[1],z+l/2],[x+a[0],a[1],z+l/2],[x+a[0],a[1],z-l/2],[x+b[0],b[1],z-l/2].slice(),c)}
  const p=B('prop',x,z),s=lin('#b9bfc1');for(let k=0;k<=9;k++){const Z=z-l/2+k*l/9;for(let i=0;i<n;i++){const a=q(i),b=q(i+1);p.beam([x+a[0]*1.01,a[1]+.01,Z],[x+b[0]*1.01,b[1]+.01,Z],.045,s)}}
  for(const e of[-1,1]){const Z=z+e*l/2;for(let i=0;i<n;i++){const a=q(i),b=q(i+1);const A=[x+a[0],a[1],Z],Bb=[x+b[0],b[1],Z],C=[x,0,Z];e>0?g.tri(C,Bb,A,c):g.tri(C,A,Bb,c)}p.box(x,0,Z+e*.03,1.7,2.1,.05,0,lin('#dfe4e2'));p.box(x,0,Z+e*.06,.05,2.1,.05,0,s);p.box(x,2.1,Z+e*.05,1.8,.07,.07,0,s)}solid(x,z,w,l,r)}
/* 無人の直売所 */
function stand(x,z){const p=B('prop',x,z),w=lin('#8a6d4c'),w2=lin('#a58a64');B('soilY',x,z).flat(rect(x-2.8,z-1.6,x+2.8,z+2.2),GY+.012,[1,1,1]);for(const s of[-1,1])for(const b of[-.8,.8])p.box(x+s*1.7,0,z+b,.11,b>0?2.35:2.05,.11,0,w);
  const P=locP(x,z,0),g=B('roof',x,z);face(g,[P(-2.1,1.35,2.5),P(2.1,1.35,2.5),P(2.1,-1.2,2.02),P(-2.1,-1.2,2.02)],[[0,0],[4.2,0],[4.2,2.6],[0,2.6]],lin('#7d8a86'),1);B('solid',x,z).quad(P(2.1,1.35,2.46),P(-2.1,1.35,2.46),P(-2.1,-1.2,1.98),P(2.1,-1.2,1.98),w);p.box(x,.2,z-.85,3.4,1.7,.05,0,w2);for(const[y,d]of[[.72,.1],[1.12,-.25]])p.box(x,y,z+d,3.3,.06,.62,0,w2,{b:1});
  for(let i=0;i<22;i++){const u=i%11,y=i<11?.78:1.18,d=i<11?.1:-.25,c=pick(['#c23a2a','#d8702a','#6fa03e','#e0c23a','#5a3a6a','#e8e4da']);p.ball(x-1.45+u*.29,y+.1,z+d+rr(-.12,.12),.105,lin(c),0,.9,0)}
  board('muj',x,2.42,z+1.42,0,2.9,.62,0);glow(x,2.2,z+.5,3,'#ffd9a0');pool(x,z+1.6,2.8,'#ffcf90',.5);solid(x,z,3.8,2)}
/* 木のバス待合所 */
function busStop(x,z,r){const P=locP(x,z,r),p=B('prop',x,z),w=lin('#7a624a');four(P,x,z,1.7,.95,.1,2.35,3,[2,2,2,0],'noka',[.95,.9,.85]);const q=P(0,.97);p.box(q[0],.1,q[2],2.9,2.05,.05,r,lin('#1f1a15'));p.box(q[0],.45,q[2]+.03,2.6,.08,.05,r,lin('#a08562'));kiri(P,x,z,r,1.7,.95,2.35,lin('#6d4a3a'),1,.35,.3,.45,'#7a624a',0);B('solid',x,z).box(x,0,z,4,.12,2.6,r,lin('#a9a59b'));solid(x,z,3.4,1.9,r);
  const b=P(2.9,1.7);p.cyl(b[0],0,b[2],.05,.05,2.4,lin('#d9dcda'),6);p.cyl(b[0],0,b[2],.28,.26,.18,lin('#8f8b82'),10);board('busN',b[0],1.55,b[2],r+PI/2,.52,1.04,1);glow(q[0],2.1,q[2]+.4,2.6,'#fff0d0');pool(q[0],q[2]+1.4,3.2,'#ffe6b8',.6)}
/* 平野の続き：遠くまで田んぼ、屋敷林、送電線 */
/* とても遠い木のかたまり用の、面の少ない玉 */
const BALLF=(g=>{g.attributes.normal.array.set(g.attributes.position.array);return g})(new T.IcosahedronGeometry(1,0));
function farPlain(){const old=cur;cur='F';const gx=54,gz=98,W=2.2,ins=(x,z)=>inPoly(PLAIN,x,z)&&!(x>-191&&x<191&&z>589&&z<961);
  for(let i=-36;i<28;i++)for(let j=0;j<18;j++){const x0=-190+i*gx,x1=x0+gx,z0=570+j*gz,z1=z0+gz;let a=x0+W/2,b=x1-W/2,c=z0+W,d=z1-W;const mx=(x0+x1)/2,mz=(z0+z1)/2;
      // 島ととなり合う所は島の境で切る
      if(mx<-163&&x1>-190.5&&z0<962)b=min(b,-190.6);if(mz>940&&z0<960.5&&x1>-190&&x0<190)c=max(c,960.8);if(z0<960&&x0<190&&x1>-190&&!(mx<-163)&&!(z1>1000))continue;if(b-a<4||d-c<6)continue;if(!ins((a+b)/2,(c+d)/2)&&!ins(a+3,d-3)&&!ins(b-3,d-3))continue;
      const h=rnd();paddy(a,c,b,d,h<.62?0:h<.72?2:1,1,1);const g=B('soilN',mx,mz),k=[.9,.98,.8],y=-.16,q=(X0,Z0,X1,Z1)=>{const s=g.n;for(const p of[[X0,Z0],[X1,Z0],[X1,Z1],[X0,Z1]])g.v(p[0],y,p[1],0,1,0,p[0]/9,p[1]/9,k);g.up(s,s+1,s+2);g.up(s,s+2,s+3)};q(a-W,d,b,d+W*2);q(b,c,b+W,d)}
  // 島のふちから外へのつなぎ
  {const g=B('soilN',-200,800);for(const r of[[-196,588,-189.4,961],[-196,959.2,196,962.4]]){const s=g.n;for(const p of[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])g.v(p[0],-.2,p[1],0,1,0,p[0]/9,p[1]/9,[1,1,1]);g.up(s,s+1,s+2);g.up(s,s+2,s+3)}}
  // 遠くの集落と屋敷林
  for(let i=0;i<46;i++){const a=rr(-.12,.62)*TAU*.62+PI*.36,R=170+pow(rnd(),1.3)*1150,x=clamp(cos(a)*R,-1500,1100),z=840+sin(a)*R;if(!ins(x,z)||!ins(x-40,z-30)||(x>-300&&x<300&&z<1070))continue;const g=B('land',x,z),n=floor(rr(3,8)),k=lin('#2f4a27');
    for(let j=0;j<n;j++){const X=x+rr(-42,42),Z=z+rr(-20,20),w=rr(10,15),d=rr(7,9),h=rr(3.4,5.8),r=pick([0,PI/2]),P=locP(X,Z,r),c=lin(pick(['#d9d4c6','#c9c2b2','#8a7a66','#b9b5aa']));g.box(X,-.3,Z,w,h+.3,d,r,c,{ao:.7});gable(g,P,w+1.4,d+1,h,2.5,lin(pick(KAWARA)),.5,c)}
    for(let j=0;j<n*3;j++){const X=x+rr(-52,52),Z=z-rr(-6,26),s=rr(2.4,4.6);const c=k.map(v=>v*rr(.75,1.3)),sy=rr(.95,1.7);hypot(X,Z-775)<430?g.ball(X,s*.95,Z,s,c,0,sy,0):g.geom(BALLF,new T.Matrix4().makeScale(s,s*sy,s).setPosition(X,s*.95,Z),c)}}
  // 送電線の鉄塔
  {const L=[];for(let i=0;i<8;i++)L.push([-760+i*235,1190+i*34-pow(i-3.5,2)*3]);L.forEach((p,i)=>{const[x,z]=p;if(!ins(x,z))return;const g=B('land',x,z),c=lin('#8d9698'),h=44;for(const[u,v]of[[1,1],[1,-1],[-1,-1],[-1,1]]){g.beam([x+u*3.6,-.4,z+v*3.6],[x+u*.9,30,z+v*.9],.34,c);g.beam([x+u*.9,30,z+v*.9],[x+u*.35,h,z+v*.35],.26,c);for(let q=0;q<5;q++){const a=q/5,b=(q+1)/5,A=lerp(3.6,.9,a),C=lerp(3.6,.9,b),y0=a*30,y1=b*30;g.beam([x+u*A,y0,z+v*A],[x+(v)*C,y1,z-u*C],.16,c)}}for(const[y,w]of[[31,8],[36,7],[41,6]])for(const s of[-1,1]){g.beam([x,y+1.4,z],[x,y,z+s*w],.2,c);g.beam([x,y,z],[x,y,z+s*w],.2,c)}
      if(i&&ins(...L[i-1]))for(const[y,w]of[[31,8],[36,7],[41,6]])for(const s of[-1,1]){const q=L[i-1];let pr=null;for(let k=0;k<=8;k++){const t=k/8,P=[lerp(q[0],x,t),y-1.6-9*4*t*(1-t)*.6,lerp(q[1],z,t)+s*w];if(pr)wires.X.push(...pr,...P);pr=P}}})}
  cur=old}

/* 車が田んぼに入ったときの高さ */
function depthN(x,z){if(z<-470)return depthB(x,z);if(x<-190||x>190||z<590||z>960)return 0;for(const b of blocksN)if(b.up&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return 0;for(const b of blocksN){if(b.up||x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;const u=min(x-b.x0,b.x1-x),v=min(z-b.z0,b.z1-z),d=min(u,v,(u+v-b.ch)*.707);return clamp(d/b.sl,0,1)}return 0}

function mapExtra(g,P,i){if(!i)return;for(const p of pads){if((p.x1-p.x0)*(p.z1-p.z0)<60)continue;g.fillStyle=p.ty===1?'#9cc75f':'#a8cfdd';g.fillRect(p.x0+.8,p.z0+.8,p.x1-p.x0-1.6,p.z1-p.z0-1.6)}}
/* --- 新しい3本の橋 --- */
function newBridges(){cur='X';
  // 東京–新潟：水色の鉄のトラス
  for(const e of by(4)){deck(e,20,e.len-2,'#dfe9ea','#8fb0b8',36);const a=34,b=e.len-14,W=e.w/2+e.sw+.7,n=10,c=lin('#7fb2bd'),h=7.6,p=(s,o,y)=>{const q=offs(e.poly.at(s),o);return[q[0],y,q[1]]};for(const o of[-W,W]){for(let i=0;i<n;i++){const s=lerp(a,b,i/n),t=lerp(a,b,(i+1)/n),m=(s+t)/2,g=B('land',...((v)=>[v[0],v[2]])(p(m,o,0)));g.beam(p(s,o,.7),p(t,o,.7),.42,c);if(i<n-1&&i>0)g.beam(p(s,o,h),p(t,o,h),.42,c);if(i===0){g.beam(p(s,o,.7),p(t,o,h),.42,c)}else if(i===n-1){g.beam(p(s,o,h),p(t,o,.7),.42,c)}else g.beam(p(i%2?s:t,o,h),p(i%2?t:s,o,.7),.26,c);if(i)g.beam(p(s,o,.7),p(s,o,h),.24,c)}}
    for(let i=1;i<n;i++){const s=lerp(a,b,i/n),g=B('land',...((v)=>[v[0],v[2]])(p(s,0,0)));g.beam(p(s,-W,h),p(s,W,h),.3,c);if(i<n-1)g.beam(p(s,-W,h),p(lerp(a,b,(i+1)/n),W,h),.16,c);g.beam(p(s,-W,h-1.3),p(s,W,h-1.3),.16,c)}for(const s of[a+8,b-8])lampJ(side(e,s,1,1.2));gantry(e,24,['gN','gT'])}
  // DC–上海：白い桁橋
  for(const e of by(5)){deck(e,24,e.len-2,'#e8ecef','#c9cdd0',36);lamps2(e);gantry(e,e.len*.5,['gS','gD'])}
  // 新潟–上海：海をわたる長い橋
  for(const e of by(6)){deck(e,2,e.len-2,'#e9ecee','#c4c8cb',44);lamps2(e);gantry(e,e.len*.5-34,['gC','gC']);gantry(e,e.len*.5,['gS','gN']);gantry(e,e.len*.5+34,['gC','gC'])}}
