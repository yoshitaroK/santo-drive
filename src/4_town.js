/* ---------- 4. 街づくり ---------- */
/* 街を1つ作り終わるたびに、ためた形（bins）を小さい入れ物（PKB）へ移す。全部の街を大きいまま持つと、読みこみ中にスマホのメモリーが足りなくなる */
const PKB=new Map(),packBins=()=>{for(const[k,g]of bins)if(g.n){const m=k.split('|')[1],a=g.pack(/^(leaf|bush|flower|hedge|prop|pf|rail|sign)/.test(m)),L=PKB.get(k);L?L.push(a):PKB.set(k,[a])}bins.clear()};
const M={},bins=new Map(),trees=[],glows=[],lamps=[],wires={T:[],L:[],D:[],N:[],S:[],X:[]};
let cur='X',MUTE=0,trash=null,OLD=0;            // MUTE=1 のあいだは、形を作っても捨てる（あとから橋を通した所の建物）
/* バルカ共和国への橋の通り道（OLD=1：前からある街を、並びを変えずに作っているあいだ） */
const onNew=(x,z)=>OLD&&z<-290&&z>-372&&(segD(x,z,[-372,-298],[-376,-346])<7.4||segD(x,z,[400,-342],[400,-370])<8.4);
/* NEAR2=1 の間に作った小物は、近く（95m くらい）だけ描く入れ物 prop2・bush2 などに入る */
let NEAR2=0;const NEARM=/^(prop|bush|flower|hedge)$/;
const B=(m,x,z)=>{if(MUTE||onNew(x,z)||inPort(x,z))return trash=new Geo();const n2=NEAR2&&NEARM.test(m),S=cur==='F'?640:n2||m==='fine'||m==='baz'||m==='prop'&&/[TLDSB]/.test(cur)?80:160;if(n2)m+='2';const k=cur+'|'+m+'|'+floor((x+3000)/S)+'|'+floor((z+3000)/S);let b=bins.get(k);if(!b)bins.set(k,b=new Geo());return b};
const glow=(x,y,z,s,c)=>{if(MUTE||onNew(x,z)||inPort(x,z))return;const k=lin(c);glows.push([x,y,z,s,k[0],k[1],k[2],cur])};
const pls=[],pool=(x,z,s,c,a=1)=>{if(MUTE||onNew(x,z)||inPort(x,z))return;const k=lin(c);pls.push([x,z,s,k[0]*a,k[1]*a,k[2]*a])};
const WHITE=lin('#e9e9e4'),YEL=lin('#e2a61c');
const roadDist=(x,z)=>{let m=60;for(const e of edges){if(OLD&&e.bridge>6)continue;const b=e.bx||(e.bx=[min(...e.poly.p.map(q=>q[0])),min(...e.poly.p.map(q=>q[1])),max(...e.poly.p.map(q=>q[0])),max(...e.poly.p.map(q=>q[1]))]),h=m+e.w/2;if(x<b[0]-h||x>b[2]+h||z<b[1]-h||z>b[3]+h)continue;const p=e.poly.p;for(let i=1;i<p.length;i++){const d=segD(x,z,p[i-1],p[i])-e.w/2;if(d<m)m=d}}return m};
/* 道の横の点：s=道のり、k=右(+1)左(-1)、o=車道のふちからの距離 */
const side=(e,s,k,o)=>{const q=e.poly.at(s),f=k*(e.w/2+o),x=q.x-q.dz*f,z=q.z+q.dx*f;return{x,z,bad:roadDist(x,z)<.15,nx:q.dz*k,nz:-q.dx*k,dx:q.dx,dz:q.dz}};
function decal(id,x,z,dx,dz,w,l,c=WHITE){const u=RD[id],X=-dz*w/2,Z=dx*w/2,Y=dx*l/2,W=dz*l/2;B('rtext',x,z).quad([x-X-Y,.095,z-Z-W],[x+X-Y,.095,z+Z-W],[x+X+Y,.095,z+Z+W],[x-X+Y,.095,z-Z+W],c,u)}

function groundAndRoads(){
  const asp={T:'#f2f3f8',L:'#eceaea',D:'#fffdf8',N:'#fbf6f0',S:'#f0f1f6',B:'#fff2dc'};
  for(const k in TOWN){if(k==='N'||k==='B')continue;cur=k;const t=TOWN[k];           // 新潟風の地面は niigata() で作る
    for(const sl of t.slabs){const cc=sl.map(p=>new T.Vector2(p[0],p[1])),g=B('soil'+k,(t.x0+t.x1)/2,(t.z0+t.z1)/2),b=g.n,c=k==='T'?[.8,.78,.75]:k==='S'?[.84,.835,.83]:[1,1,1];
      for(const p of sl)g.v(p[0],0,p[1],0,1,0,p[0]/9,p[1]/9,c);for(const f of T.ShapeUtils.triangulateShape(cc,[]))g.up(b+f[0],b+f[1],b+f[2]);
      const s=B('solid',(t.x0+t.x1)/2,(t.z0+t.z1)/2),w=lin(k==='T'?'#8e9296':k==='L'?'#8c8271':k==='S'?'#a09a8e':'#b7ae9b'),w2=tint(k==='L'?'#4c463d':'#4b5357',1),n=sl.length;let ar=0;for(let i=0;i<n;i++){const a=sl[i],q=sl[(i+1)%n];ar+=a[0]*q[1]-q[0]*a[1]}
      for(let i=0;i<n;i++){let a=sl[i],q=sl[(i+1)%n];if(ar>0)[a,q]=[q,a];const L=hypot(q[0]-a[0],q[1]-a[1]),m=max(1,round(L/3));
        MTG(s,k==='L'||k==='D'||k==='S'?'ashlar':'conc').quad([a[0],-5,a[1]],[q[0],-5,q[1]],[q[0],0,q[1]],[a[0],0,a[1]],w2,0,0,0,w);
        for(let j=0;j<m;j++){const f=(j+.5)/m,x=lerp(a[0],q[0],f),z=lerp(a[1],q[1],f);if(roadDist(x,z)<2.3||inPort(x,z))continue;const r=atan2(-(q[1]-a[1]),q[0]-a[0]);s.box(x,0,z,L/m+.05,.95,.4,r,w,{ao:.8});solid(x,z,L/m+.2,1,r)}MTG(s)}}}
  // 一段高い歩道・縁石・車道
  for(const e of edges)e.cut=e.sw<1.3||e.ring?[]:[0,1].filter(i=>e.cw[i]).map(i=>({end:i,s:i?e.len-e.tr[1]-2.3:e.tr[0]+2.3,h:1.6}));driveCuts();
  for(const e of edges){const k=TOWN[e.t]?e.t:'X',q=e.poly.at(e.len/2),st=TOWN[e.t]?e.t:{TL:'T',TN:'T',NS:'S',LB:'L'}[e.t]||'D';cur=k;e.st=st;
    const s0=e.a.arms.length===1?0:e.tr[0],s1=e.b.arms.length===1?e.len:e.len-e.tr[1],h=e.w/2;
    if(e.sw&&s1-s0>.5){walkway(e,st,s0,s1);tactile(e,s0,s1)}
    B(e.t==='B'?(e.cls===3?'roadB':'dirtB'):e.r.sn?'roadN':'road',q.x,q.z).ribbon(e.poly,0,e.len,-h,h,.06,e.t==='N'&&e.cls===1?[1.35,1.3,1.2]:lin(asp[st]),h,e.sw||k==='X'||e.cls===1&&KERB[k].st<4?KERB[k].st+(e.sw||k==='X'?0:.5):0)}
  for(const n of nodes){const t=n.t,k=TOWN[t]?t:'X',st=k==='X'?'T':k,rm=k!=='B'?'road':n.arms.some(a=>a.e.cls===3)?'roadB':'dirtB';cur=k;n.town=k;
    const ends=hw=>n.arms.map(a=>{const q=a.end?a.e.poly.at(a.e.len-a.tr-hw):a.e.poly.at(a.tr+hw),d=a.end?-1:1,h=a.e.w/2,nx=-q.dz*d,nz=q.dx*d;return{q,d,e:a.e,L:x=>[q.x-nx*(h+x),q.z-nz*(h+x)],R:x=>[q.x+nx*(h+x),q.z+nz*(h+x)],sw:a.e.sw}});
    const E=ends(0),sw=max(...n.arms.map(a=>a.e.sw));
    if(n.arms.length===1){const p=[];for(let i=0;i<12;i++)p.push([n.x+cos(i/12*TAU)*(n.arms[0].e.w/2),n.z+sin(i/12*TAU)*(n.arms[0].e.w/2)]);B(rm,n.x,n.z).flat(p,.06,lin(asp[st]));continue}
    const rp=[];for(const a of E)rp.push(a.L(0),a.R(0));{const g=B(rm,n.x,n.z),i0=g.n;g.flat(rp,.059,lin(asp[st]));if(rm==='road'&&k!=='N')for(let i=i0;i<g.n;i++)g.E[i]=5}
    if(sw)for(let i=0;i<E.length;i++){const a=E[i],b=E[(i+1)%E.length],p=a.R(0),q=b.L(0),L=hypot(p[0]-q[0],p[1]-q[1]);if(L<.4)continue;const wa=max(a.sw,.6),wb=max(b.sw,.6);
      // 角を丸くする：2本の縁石の延長が交わる点へ向けて曲げる
      const D=a.q.dx*b.q.dz-a.q.dz*b.q.dx,pin=[],pou=[],P2=a.R(wa),Q2=b.L(wb);let C=null;if(abs(D)>.3){const u=((q[0]-p[0])*b.q.dz-(q[1]-p[1])*b.q.dx)/D;C=[p[0]+a.q.dx*u,p[1]+a.q.dz*u];if(hypot(C[0]-p[0],C[1]-p[1])>14||hypot(C[0]-q[0],C[1]-q[1])>14)C=null}
      const N=C?6:1;for(let j=0;j<=N;j++){const t=j/N,u=1-t;pin.push(C?[u*u*p[0]+2*u*t*C[0]+t*t*q[0],u*u*p[1]+2*u*t*C[1]+t*t*q[1]]:[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]);pou.push([lerp(P2[0],Q2[0],t),lerp(P2[1],Q2[1],t)])}
      cornerWalk(n,st,pin,pou,rm,lin(asp[st]));tactCorner(n,a,b)}}
  // 路面の線
  for(const e of edges){const q=e.poly.at(e.len/2);cur=TOWN[e.t]?e.t:'X';const g=B('mark',q.x,q.z),P=e.poly,y=.08;
    const s0=e.tr[0]+(e.cw[0]?5:.3),s1=e.len-e.tr[1]-(e.cw[1]?5:.3);if(s1-s0<2)continue;
    const line=(o,w,c,d=0,gp=0)=>{if(!d)return g.ribbon(P,s0,s1,o-w/2,o+w/2,y,c);for(let s=s0+1;s<s1-1;s+=d+gp)g.ribbon(P,s,min(s+d,s1),o-w/2,o+w/2,y,c)};
    const two=e.w>=13,m=e.med/2;
    if((e.cls===1&&e.t==='N')||(e.cls<3&&e.t==='B'))continue;
    if(e.cls===1){line(-e.w/2+.35,.13,WHITE);line(e.w/2-.35,.13,WHITE)}
    else if(!e.oneway){
      if(e.t==='D'||(e.t==='S'&&two&&!e.med)||e.t==='DS'){line(-.17,.13,YEL);line(.17,.13,YEL)}
      else if(e.t==='S'&&!e.med)line(0,.14,YEL,4,4);
      else if(e.med){line(-m-.3,.14,WHITE);line(m+.3,.14,WHITE)}
      else if(e.bridge===2||e.bridge===3||e.bridge===6||e.bridge===7||(two&&e.t==='T'))line(0,.18,e.bridge?YEL:WHITE);
      else line(0,.14,WHITE,e.t==='L'?3:5,e.t==='L'?3.5:5);
      if(two){const lw=(e.w/2-m-.5)/2;line(m+.2+lw,.13,WHITE,4,5);line(-m-.2-lw,.13,WHITE,4,5)}
      if(e.t==='L'){for(const o of[.35,.6]){line(-e.w/2+o,.1,YEL);line(e.w/2-o,.1,YEL)}}
      else{line(-e.w/2+.45,.14,WHITE);line(e.w/2-.45,.14,WHITE)}}
    for(const end of[0,1]){const a=armOf(e,end),S=v=>end?e.len-v:v,sd=e.r.sd[end]*(end?1:-1);
      if(e.cw[end]){const w=e.t==='D'?.6:.46;for(let o=-e.w/2+.5;o<e.w/2-.4;o+=w*2)g.ribbon(P,min(S(e.tr[end]+.7),S(e.tr[end]+3.9)),max(S(e.tr[end]+.7),S(e.tr[end]+3.9)),o,o+w,y,WHITE)}
      if((a.n.sig||a.minor)&&!e.oneway){const v=e.tr[end]+(e.cw[end]?4.6:.4);g.ribbon(P,min(S(v),S(v+.42)),max(S(v),S(v+.42)),min(sd*(m+.1),sd*(e.w/2-.3)),max(sd*(m+.1),sd*(e.w/2-.3)),y,WHITE)}
      const at=(v,o)=>{const p=P.at(S(v)),d=end?1:-1;return[p.x-p.dz*o,p.z+p.dx*o,p.dx*d,p.dz*d]};
      const v0=e.tr[end]+(e.cw[end]?5:1),lane=(e.w/2+m)/2*sd;
      if(e.len>40&&!e.oneway&&!e.bridge){
        if(a.minor&&!a.n.ring){const p=at(v0+(e.t==='T'||e.t==='N'?2.6:3),e.cls===1?0:lane);decal(e.t==='T'||e.t==='N'?'tomare':e.t==='L'?'slow':e.t==='S'?'ting':'STOP',...p,e.cls===1?2.2:e.t==='S'?2:2.5,e.t==='L'?2:e.t==='S'?2.6:3.6)}
        else if(two&&a.n.sig){const lw=(e.w/2-m-.5)/2,o1=m+.2+lw/2,o2=o1+lw,tn=TOWN[e.t].side;decal(tn<0?'rt':'lt',...at(v0+6,o1*sd),1.3,4);decal('up',...at(v0+6,o2*sd),1.3,4)}
        if(e.t==='L'&&e.cw[end]&&e.cls===3)decal('look',...at(e.tr[end]+6.6,lane),2.6,1);
        if(e.t==='T'&&e.cls>=2&&e.len>60){const p=at(e.len/2-4,two?(m+.2+(e.w/2-m-.5)/4)*sd:lane);decal(e.cls===3?'n40':'n30',...p,1.7,3.6)}}}
    if(e.med){const s=MTG(B('solid',q.x,q.z),'conc');const pts=new Poly(P.sub(s0+1,s1-1)),h=pts.at(pts.len/2);s.box(h.x,.06,h.z,e.med,.22,pts.len,atan2(h.dx,h.dz),lin('#b9b7b0'));MTG(s)}}
  // マンホール
  for(const e of edges)if(TOWN[e.t]&&e.len>30&&e.t!=='D'&&e.t!=='N'&&e.t!=='B')for(let i=0;i<2;i++){const s=rr(e.tr[0]+8,e.len-e.tr[1]-8),p=e.poly.at(s),o=rr(-.3,.3)*e.w;cur=e.t;manhole(e,s,o)}
  for(const e of edges)if(TOWN[e.t]){cur=e.t;roadBits(e)}
}

const FK={ribbon:.8,balcony:.82,stucco:.85,stone:.86,arch:.86,punch:.95};
/* 建物ごとの色。石としっくいは、材質の絵にもう色があるので、うすめる */
const tintF=o=>{const k=lin(o.tint||'#ffffff'),m=/^(ston|arch|stuc)/.test(o.fac)?.6:0,q=(k[0]+k[1]+k[2])/3;return k.map(v=>lerp(v,q,m))};
/* 建物1つ。正面はローカルの +z 側 */
function bld(o){if(!MUTE&&!onNew(o.x,o.z)&&!inPort(o.x,o.z)){o.t=cur;BLD.push(o)}/* 港や新しい橋のために消した家は、表に入れない（入れると、前庭だけが残る） */const{x,z,r,w,d,h}=o,c=cos(r),s=sin(r),y0=o.y||0,P=(a,b,y)=>[x+a*c+b*s,y,z-a*s+b*c],W=w/2,D=d/2,g=B(o.fac,x,z),bay=o.bay||3.2,fl=o.fl||3.2,fk=FK[o.fac]||1,k=tintF(o).map(v=>v*fk),kb=k;
  const g0=o.shop!==undefined?4:0,y1=y0+h,nf=max(1,round((h-g0)/fl));
  const face=(a,b,len,front)=>{const u=floor(rnd()*4)/4,v=floor(rnd()*4)/4,n=max(1,round(len/bay))/4,b0=front&&g0?y0+g0:y0,nv=max(1,front?nf:round(h/fl)),sd=rnd()*.98+.01,em=floor(len/n*12.5)+(y1-b0)/nv/8,K=front&&g0?k:kb,
      q=(t0,t1,ya,yb,m)=>{const A=(t,y)=>P(lerp(a[0],b[0],t),lerp(a[1],b[1],t),y),f=(y1-b0);g.quad(A(t0,ya),A(t1,ya),A(t1,yb),A(t0,yb),K,[u+n*t0,v+nv/4*(ya-b0)/f,u+n*t1,v+nv/4*(yb-b0)/f],em,m)};
    if(front&&o.door!==undefined){/* ドアを付ける列は、窓を描かない。ドアは列のまん中（o.dx） */const N=n*4,i=clamp(floor((o.door/w+.5)*N),0,N-1),y2=b0+(y1-b0)/nv;o.dx=((i+.5)/N-.5)*w;o.bw=w/N;if(i)q(0,i/N,b0,y2,sd);q(i/N,(i+1)/N,b0,y2,sd+1);if(i<N-1)q((i+1)/N,1,b0,y2,sd);if(nv>1)q(0,1,y2,y1,sd)}else q(0,1,b0,y1,sd)};
  face([-W,D],[W,D],w,1);face([W,D],[W,-D],d,o.shop2);face([W,-D],[-W,-D],w);face([-W,-D],[-W,D],d);
  if(g0){const l=P(-W,D+.02,0),q=P(W,D+.02,0);shopF([l[0],l[2]],[q[0],q[2]],y0,4,o.shop+(cur==='S'?16:0));
    const f=P(0,D+2.4,0);pool(f[0],f[2],w*.42,'#ffb871',.5,-c,s,.5)}
  if(!o.noroof)deckG(B('solid',x,z),P,W,D,y1,o.roofc,o.deck?'deck':'flat');
  if(!o.nosolid&&!MUTE){solid(x,z,w,d,r)}return P}
/* 屋上の床：まん中と、手すり壁のきわのよごれた帯。W,D=横と奥行きの半分 kind=flat（つぎ目のあるシート）か deck（色をぬった防水） */
function deckG(g,P,W,D,y,k=[.22,.22,.225],kind='flat'){const w=W*2,d=D*2,e=min(1.1,W*.4,D*.4),ed=k.map(v=>v*.60);MTG(g,kind);g.quad(P(-W+e,D-e,y),P(W-e,D-e,y),P(W-e,-D+e,y),P(-W+e,-D+e,y),k,[e,e,w-e,d-e]);
  for(const[a,b,a2,b2,U]of[[-W,D,W,D,[0,0,w,0]],[W,D,W,-D,[w,0,w,d]],[W,-D,-W,-D,[w,d,0,d]],[-W,-D,-W,D,[0,d,0,0]]]){const i=v=>v>0?v-e:v+e,n=g.n;[[a,b,U[0],U[1],ed],[a2,b2,U[2],U[3],ed],[i(a2),i(b2),U[2]?U[2]-e:e,U[3]?U[3]-e:e,k],[i(a),i(b),U[0]?U[0]-e:e,U[1]?U[1]-e:e,k]].forEach(([p,q,u,v,c])=>{const t=P(p,q,y);g.v(t[0],t[1],t[2],0,1,0,u,v,c,0)});g.I.push(n,n+1,n+2,n,n+2,n+3)}MTG(g)}
const gable=(g,P,w,d,y,h,k,ov=.4,kw,m='slate',mw='plaster')=>{const W=w/2,D=d/2+ov;MTG(g,m);g.quad(P(-W,D,y-.15),P(W,D,y-.15),P(W,0,y+h),P(-W,0,y+h),k);g.quad(P(W,-D,y-.15),P(-W,-D,y-.15),P(-W,0,y+h),P(W,0,y+h),k);MTG(g,mw);g.tri(P(W,d/2,y),P(W,-d/2,y),P(W,0,y+h),kw||k);g.tri(P(-W,-d/2,y),P(-W,d/2,y),P(-W,0,y+h),kw||k);MTG(g)};
/* これから作る形の材質を決める。MTG(g,'slate')…作る…MTG(g) で元にもどす。名前の表は gfx_fac.js の MTI */
function MTG(g,k){g.mt=k?MTI[k]:0;return g}

/* 道の両側に建物を並べる */
function row(t,e,k,st){const L=[];let s=e.tr[0]*.4,end=e.len-e.tr[1]*.4;
  while(s<end-4){const o=st(e);o.w=min(o.w,end-s);if(o.w<4.5)break;let ok=false;
    for(const m of[1,.75,.55]){const d=o.d*m,q=e.poly.at(s+o.w/2),f=k*(e.w/2+e.sw+o.set+d/2),x=q.x-q.dz*f,z=q.z+q.dx*f,r=atan2(q.dz*k,-q.dx*k);if(fits(t,x,z,r,o.w,d)){Object.assign(o,{x,z,r,d,e});ok=true;break}}
    if(!ok){s+=2;continue}L.push(o);s+=o.w+(o.gapx||0)}
  for(const o of L){occupy(t,o.x,o.z,o.r,o.w,o.d);MUTE=(t.id==='D'||t.id==='L')&&!footprint(t,o.x,o.z,o.r,o.w,o.d,(a,b)=>addR.every(r=>r.poly.p.every((p,i,P)=>!i||segD(a,b,P[i-1],p)>9.5)))?1:0;o.fn(o);MUTE=0}}
const addR=roads.filter(r=>r.add);

function treeAt(t,x,z,s,col){if(roadDist(x,z)<.4)return;trees.push([cur,x,z,s,rnd()*TAU,col]);solid(x,z,.5,.5)}
function sign(id,P,x0,x1,y0,y1,zf,cc=[1,1,1]){ // 壁の看板（正面向き）。cc=夜の明るさ
  const a=P(x0,zf,y0);B(SG[id][4]||'sign',a[0],a[2]).quad(a,P(x1,zf,y0),P(x1,zf,y1),P(x0,zf,y1),cc,SG[id])}
function board(id,x,y,z,r,w,h,back,k='#5c6066',cc=[1,1,1]){const c=cos(r)*w/2,s=-sin(r)*w/2,nx=sin(r)*.06,nz=cos(r)*.06,g=B(SG[id][4]||'sign',x,z);
  g.quad([x-c+nx,y,z-s+nz],[x+c+nx,y,z+s+nz],[x+c+nx,y+h,z+s+nz],[x-c+nx,y+h,z-s+nz],cc,SG[id]);
  if(back)g.quad([x+c-nx,y,z+s-nz],[x-c-nx,y,z-s-nz],[x-c-nx,y+h,z-s-nz],[x+c-nx,y+h,z+s-nz],cc,SG[id]);else B('prop',x,z).quad([x+c-nx,y,z+s-nz],[x-c-nx,y,z-s-nz],[x-c-nx,y+h,z-s-nz],[x+c-nx,y+h,z+s-nz],lin(k))}
const post=(x,z,h,c='#80868c',r=.06)=>B('prop',x,z).cyl(x,0,z,r,r*.8,h,lin(c),6);

/* 屋上の手すり壁の上に、金属のふた（笠木）をかぶせる。t=壁の厚み y=壁の上の高さ */
function cope(S,o,t,y){const{w,d,h,r}=o,c=cos(r),s=sin(r),k=lin('#b9bebd');MTG(S);for(const[a,b,ww,dd]of[[0,d/2-t/2,w+.12,t+.14],[0,-d/2+t/2,w+.12,t+.14],[w/2-t/2,0,t+.14,d-t*2-.14],[-w/2+t/2,0,t+.14,d-t*2-.14]])S.box(o.x+a*c+b*s,h+y,o.z-a*s+b*c,ww,.075,dd,r,k)}
const roofK=o=>{const i=floor(hash2(o.x,o.z*1.3)*8);o.roofc=DECK[i];o.deck=i<5};   // 屋上の色と、防水の種類
const ROOFD=['#8f8d86','#a39d8c','#767777','#9c9a94'].map(lin);   // DC風の屋上（白っぽいシートと砂利）
/* --- 東京風 --- */
const neon=['#ff4d6a','#ffb43c','#4fd6ff','#b06bff','#5dff9b','#ff6de0'];
function tokyo(){cur='T';const t=TOWN.T;
  // 赤い電波塔の広場
  const tx=-62,tz=395;occupy(t,tx,tz,0,44,112);tower(tx,tz);
  const H=n=>4+n*3.2;
  const big=o=>{const fac=o.fac=pick(['ribbon','glass','punch','tile','ribbon','balcony']);o.tint=pick(['#fff','#e9eef2','#f4ead9','#d9dde0','#ffe9da']);o.shop=floor(rnd()*8);roofK(o);const P=bld(o),S=B('solid',o.x,o.z),p=B('prop',o.x,o.z),{w,d,h,r}=o,at=(a,b)=>{const q=P(a,b,0);return[q[0],q[2]]};
    // 屋上：手すり壁と階段室の箱
    const gc=lin(pick(['#c9c8c2','#a9adb0','#b9b0a2']));MTG(S,'conc');for(const[a,b,ww,dd]of[[0,d/2-.15,w,.3],[0,-d/2+.15,w,.3],[w/2-.15,0,.3,d],[-w/2+.15,0,.3,d]]){const q=at(a,b);S.box(q[0],h-.05,q[1],ww+.06,1,dd+.06,r,gc)}
    let q=at(-w*.2,-d*.22);S.box(q[0],h,q[1],3.4,2.8,3.6,r,gc,{ao:.8});MTG(S);o.rf=rnd()<.7?2:1;/* 屋上の物は、3i_roof.js の roofT() が置く */cope(S,o,.3,.93)
    // 縦看板
    const n=h>14?2:1,sd=rnd()<.5?-1:1;for(let i=0;i<n;i++){const hh=min(6.4,h-6),yy=5+i*(hh+.5);if(yy+hh>h)break;const u=at(sd*(w/2-.1),d/2+.95),id=floor(rnd()*16);board('v'+id,u[0],yy,u[1],r+PI/2,1.6,hh,1);p.box(u[0],yy-.1,u[1],1.75,hh+.2,.09,r+PI/2,lin('#3b3f45'));const c=pick(neon);const v=at(sd*(w/2-.1),d/2+1.4);glow(v[0],yy+hh/2,v[1],7,c);
      const f=at(sd*(w/2-.6),d/2+6.5);pool(f[0],f[1],1.5,c,.5,sin(r),cos(r),3)}
    if(rnd()<.6)sign('h'+floor(rnd()*16),P,-w*.36,w*.36,4.15,4.15+w*.18,d/2+.12);
    if(h>20&&rnd()<.5){const u=at(0,d/2-.8);board('b'+floor(rnd()*4),u[0],h+1.6,u[1],r,min(w*.9,12),min(w*.45,6),0);o.bb=1}
    if(h>30){const u=at(w/2-.4,d/2-.4);glow(u[0],h+1.6,u[1],4,'#ff2a1a')}
    for(let i=0;i<4;i++){const y=5+3.2*i;if(y<h-3){q=at(-sd*(w/2+.22),-d*.2+i*.2);prop('acU:1',q[0],q[1],r-sd*PI/2,{y})}}};
  const small=o=>{const wood=o.h<8;o.fac=pick(['punch','balcony','tile','punch']);o.tint=pick(['#fff','#f1e3cc','#cfd6da','#e8d2bd','#c7b49c']);if(!o.house)o.shop=pick([0,1,4,4,5,6,7,0]);else o.door=-o.w*.2;o.noroof=wood;roofK(o);if(wood){o.fac='siding';o.tint=['#e7edff','#c9d6ee','#fbf3e6','#c0a594','#c6d2cc','#8792a3','#a98468','#e7edff'][floor(hash2(o.x,o.z)*8)]}const P=bld(o),S=B('solid',o.x,o.z),{w,d,h,r}=o,p=B('prop',o.x,o.z);
    if(wood)gable(S,P,w,d,h,2.1,lin(pick(['#3f4a56','#4a4643','#43332d','#39465a'])),.6,tintF(o).map((v,i)=>v*MTL.siding[3][i]),'slate','siding');
    else{for(const[a,b,ww,dd]of[[0,d/2-.1,w,.25],[0,-d/2+.1,w,.25],[w/2-.1,0,.25,d],[-w/2+.1,0,.25,d]]){const q=P(a,b,0);MTG(S,'conc').box(q[0],h-.05,q[2],ww,.7,dd,r,lin('#bdb9b0'))}cope(S,o,.25,.63);o.rf=3}if(wood)o.rf=4
    if(!o.house){for(const a of[-w*.38,w*.38]){const q=P(a,d/2+.45,0);if(o.shop===0||o.shop===4){const u=P(a,d/2,0),k=lin('#1c1815');p.lantern(q[0],3,q[2],.34,.92,1);p.beam([u[0],3.66,u[2]],[q[0],3.66,q[2]],.04,k);p.beam([q[0],3.46,q[2]],[q[0],3.66,q[2]],.02,k);glow(q[0],3,q[2],2.6,'#c04a26')}}
      const id=floor(rnd()*16),q=P(w*.42,d/2+.7,0);if(rnd()<.75&&h>7){board('v'+id,q[0],4.2,q[2],r+PI/2,.95,min(3.4,h-4.4),1);glow(q[0],6,q[2],4.5,pick(neon))}
      if(rnd()<.5)sign('h'+floor(rnd()*16),P,-w*.3,w*.3,4.1,4.1+w*.15,d/2+.08)}
    else{const q=P(o.dx,d/2,0),j=hash2(o.x,o.z);prop(`doorT:${wood?(j<.35?2:0):j<.6?1:0}:${floor(hash2(o.z,o.x)*4)}`,q[0],q[2],r,{y:0});const l=P(o.dx+.92,d/2+.2,2.1);glow(l[0],2.05,l[2],2.4,'#ffc979')}};
  for(const c of[3,2,1])for(const e of t.edges)if(e.cls===c)for(const k of[1,-1])row(t,e,k,e=>c===3?{w:rr(9,17),d:rr(12,17),h:H(floor(rr(4,12))),set:.2,gapx:rr(.1,.6),fn:big}:c===2?{w:rr(7,13),d:rr(9,14),h:H(floor(rr(2,6))),set:.3,gapx:rr(.2,.8),fn:rnd()<.6?big:small}:{w:rr(5.5,9),d:rr(7,10),h:rnd()<.45?6.8:H(floor(rr(1,3.9))),set:.75,gapx:rr(.2,.7),house:rnd()<.3,fn:small});
  for(let i=0;i<900;i++){const x=rr(-140,140),z=rr(190,470),w=rr(6,13),d=rr(6,13);if(fits(t,x,z,0,w,d,1.5)){occupy(t,x,z,0,w,d);small({x,z,r:pick([0,PI/2,PI,-PI/2]),w:min(w,d),d:min(w,d),h:H(floor(rr(1,5))),house:1})}}
  // 高架道路（海の上を遠くまで続く）
  cur='X';const con=lin('#a7aaab'),con2=lin('#8a8e90');
  for(let z=-400;z<500;z+=50){const g=MTG(B('solid',75,z),'conc');g.box(75,8.3,z+25,11.6,1.1,50,0,con,{b:1,ao:.72});g.box(75,7.5,z+25,6,.9,50,0,con2,{b:1,ao:.6});for(const o of[-5.7,5.7]){g.box(75+o,9.3,z+25,.25,1.15,50,0,lin('#c9cccc'));if(z>120&&z<540)g.box(75+o*1.03,9.7,z+25,.05,.35,50,0,lin('#4f9b7a'))}
    {const Y=9.405,up=(x0,x1,z0,z1,y,k)=>g.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],k),wl=lin('#d9dad4');MTG(g,'deck');up(75-5.58,75+5.58,z,z+50,Y,lin('#4a4c4e'));MTG(g);for(const x of[-4.6,4.6])up(75+x-.08,75+x+.08,z,z+50,Y+.02,wl);for(let i=0;i<4;i++)up(75-.07,75+.07,z+2+i*12.5,z+9+i*12.5,Y+.02,wl);for(const x of[-5.45,5.45])g.box(75+x,Y,z+25,.24,.05,50,0,con2);g.box(75,Y+.005,z,11.1,.03,.42,0,lin('#2c2e30'));MTG(g,'conc')}   // 道の上：アスファルト・線・つぎ目
    if(z<140){g.box(75,-5,z,2.4,12.6,2.4,0,con2);g.box(75,6.6,z,9,1,2.4,0,con2)}MTG(g)}
  cur='T';for(const e of t.edges)if(e.med){const s0=e.tr[0]+9,s1=e.len-e.tr[1]-9,n=max(1,round((s1-s0)/24));for(let i=0;i<=n;i++){const q=e.poly.at(lerp(s0,s1,i/n)),g=MTG(B('solid',q.x,q.z),'conc');g.box(q.x,0,q.z,1.7,6.8,1.7,0,con2,{ao:.75});g.box(q.x,6.5,q.z,9,1.05,1.9,0,con2,{b:1});MTG(g).box(q.x,.3,q.z,1.76,1.2,1.76,0,YEL);solid(q.x,q.z,2,2);
      const a=q.x-3.4;for(const X of[q.x-4.6,q.x+4.6]){prop('lampU',X,q.z+6,0,{y:7.24});glow(X,7.2,q.z+6,3.4,'#ffdf9e');pool(X,q.z+6,6.5,'#ffcf8a',.6)}}}
  // 電柱と電線、街灯、街路樹
  for(const e of t.edges){if(e.cls===3){for(const k of[1,-1]){let i=0;for(let s=e.tr[0]+8;s<e.len-e.tr[1]-7;s+=10.5,i++){const p=side(e,s,k,1);if(i%3===1)lampJ(p);else pit(0,p),treeAt(t,p.x,p.z,rr(.8,1.05),pick(['#7fa04a','#8fae52','#6d9446']));}
        const p0=e.tr[0]+6,p1=e.len-e.tr[1]-6;for(let s=p0;s<p1-2;s+=2.1){const a=side(e,s,k,.35),b=side(e,s+1.75,k,.35);if(a.bad||b.bad||onDrive(e,s+.87,k))continue;prop('guard',a.x,a.z,atan2(-(b.z-a.z),b.x-a.x))}}}
    else{const k=e.id%2?1:-1,o=e.cls===1?.3:.5,P=[];for(let s=max(6,e.tr[0]+2);s<e.len-4;s+=min(24,max(14,(e.len-10)/max(1,round((e.len-10)/24)))))P.push(side(e,offCw(e,s),k,o));P.forEach((p,i)=>{pole(p,i);if(i)wire(P[i-1],p)});
      if(P.length&&e.cls===2)for(let s=e.tr[0]+14;s<e.len-12;s+=26)lampJ(side(e,s,-k,.5),1);
      if(e.cls===1)for(let s=12;s<e.len-10;s+=rr(13,24)){const p=side(e,s,-k,.32);if(rnd()<.6){const r=atan2(p.nx,p.nz);prop('vend:'+floor(hash2(p.x,p.z)*3),p.x,p.z,r);if(hash2(p.z,p.x)<.6)prop('bin:J',p.x+p.dx*.98-p.nx*.06,p.z+p.dz*.98-p.nz*.06,r);glow(p.x+p.nx*.5,1.2,p.z+p.nz*.5,3,'#d9f0ff');solid(p.x,p.z,1,.6,atan2(p.nx,p.nz))}}}}
  // 標識
  for(const e of t.edges)for(const end of[0,1]){const a=armOf(e,end),s=v=>end?e.len-v:v,k=end?-1:1;if(e.len<30)continue;if(a.minor){const p=side(e,s(e.tr[end]+3),k,e.cls===1?.25:.6);if(p.bad)continue;prop('sgn:stop:2.32',p.x,p.z,atan2(p.dx*(end?-1:1),p.dz*(end?-1:1)))}
    else if(e.cls===3){const p=side(e,s(e.len*.4),k,.7);prop('sgn:s40:2.62',p.x,p.z,atan2(p.dx*(end?-1:1),p.dz*(end?-1:1)))}}}
function lampJ(p,c=0){if(p.bad)return;const x=p.x+p.nx*2.2,z=p.z+p.nz*2.2;prop('lampJ:'+c,p.x,p.z,atan2(p.nx,p.nz));glow(x,7.24,z,5,'#ffe2ad');pool(x,z,8,'#ffc985',.75);solid(p.x,p.z,.3,.3)}
function pole(p,i){if(p.bad)return;const h=hash2(p.x,p.z);p.y=roadY(p.x,p.z);prop(`pole:${i%2?0:1}:${i%2}:${h<.34?-1:floor((h-.34)/.66*6)}:1`,p.x,p.z,atan2(p.nx,p.nz),{y:p.y});
  const x=p.x+p.nx*1.02,z=p.z+p.nz*1.02;glow(x,5.2,z,4,'#dff0ff');pool(x,z,5.2,'#bcd4e8',.55);solid(p.x,p.z,.3,.3)}
function wire(a,b){const w=wires[cur],n=7;for(const[o,y,sg]of[[-.8,9.15,.5],[0,9.15,.55],[.8,9.15,.45],[-.6,8.4,.6],[.6,8.4,.7],[.1,6.4,.75],[.2,6.1,.9]]){let p=null;for(let i=0;i<=n;i++){const t=i/n,q=[lerp(a.x+a.nx*o,b.x+b.nx*o,t),y+lerp(a.y||0,b.y||0,t)-sg*4*t*(1-t),lerp(a.z+a.nz*o,b.z+b.nz*o,t)];if(p)w.push(...p,...q);p=q}}
  // 建物への引き込み線
  for(const s of[1,-1]){const h=rr(4.500,6.5);w.push(a.x,8.3,a.z,a.x-a.nx*rr(1,3)*s+rr(-3,3),h,a.z-a.nz*rr(1,3)*s+rr(-3,3))}}
function tower(x,z){const g=B('land',x,z),H=118,red=lin('#ea4a1e'),wh=lin('#f4efe6'),hw=y=>14.5*Math.pow(1-y/122,1.9)+.35,ys=[0,9,17,25,32,39,45,51,57,63,69,75,81,87,93,99,105,111,118];
  for(let i=1;i<ys.length;i++){const a=ys[i-1],b=ys[i],A=hw(a),C=hw(b),k=i%4===3?wh:red,t=max(.16,.85-a*.006);for(const[u,v]of[[1,1],[1,-1],[-1,-1],[-1,1]]){g.beam([x+u*A,a,z+v*A],[x+u*C,b,z+v*C],t,k,.85);const u2=v,v2=-u;g.beam([x+u*C,b,z+v*C],[x+u2*C,b,z+v2*C],t*.55,k,.85);if(i>1||1){g.beam([x+u*A,a,z+v*A],[x+u2*C,b,z+v2*C],t*.45,k,.85);g.beam([x+u2*A,a,z+v2*A],[x+u*C,b,z+v*C],t*.45,k,.85)}}}
  g.box(x,46,z,14,1,14,0,wh,{e:.7,b:1});g.box(x,47,z,13,2.8,13,0,lin('#4c6475'),{e:1.1});g.box(x,49.8,z,14,1.3,14,0,wh,{e:.7});g.box(x,83,z,6.5,2.8,6.5,0,wh,{e:1,b:1});g.cyl(x,118,z,.3,.05,12,wh,6,{e:.8});
  glow(x,120,z,10,'#ff3a22');glow(x,49,z,34,'#ff9a4a');glow(x,84,z,20,'#ffb46a');for(const a of[-1,1])for(const b of[-1,1])glow(x+a*13,4,z+b*13,12,'#ff8a3c');
  bld({x,z,r:PI,w:21,d:21,h:8,fac:'glass',tint:'#fff',shop:2});for(const a of[-1,1])for(const b of[-1,1]){MTG(B('solid',x,z),'conc').box(x+a*14.7,0,z+b*14.7,3.6,1.6,3.6,0,lin('#b9b4aa'));MTG(B('solid',x,z));solid(x+a*14.7,z+b*14.7,3.6,3.6)}
  B('paveT',x,z).flat(rect(x-22,341,x+22,451.4),.012,[1.02,.98,.94],1/4);
  for(let i=0;i<5;i++)for(const s of[-1,1]){for(const zz of[346+i*6.5,421+i*6])treeAt(TOWN.T,x+s*17,zz,rr(.85,1.1),pick(['#f0b7c6','#86a84e','#f3c3d0']));}
  for(const zz of[352,366,428,440])for(const s of[-1,1])lampOld(x+s*8,zz,'#ffd9a0')}
function lampOld(x,z,c='#ffd08a',h=4,r=0){if(roadDist(x,z)<.15)return;prop(`lampV:${h}:${cur==='D'?1:cur==='B'?2:0}`,x,z,r);glow(x,h+.4,z,4.6,c);pool(x,z,6.2,c,.7);solid(x,z,.3,.3)}

/* --- ロンドン風 --- */
function london(){OLD=1;cur='L';const t=TOWN.L,stone='#d6caac';
  // 時計塔と議事堂風の建物
  const cx=-337,cz=-140;occupy(t,-300,-139,0,86,20);
  {const g=B('land',cx,cz),k=lin(stone),k2=lin('#bdb093'),dk=lin('#3d4a4e'),gold=lin('#d9a93a');
    bld({x:cx,z:cz,r:0,w:9.6,d:9.6,h:40,fac:'stone',tint:stone,bay:2.4,fl:4,noroof:1});MTG(g,'ashlar');
    for(const a of[-1,1])for(const b of[-1,1])g.box(cx+a*4.8,0,cz+b*4.8,1.5,55,1.5,0,k2,{ao:.8});
    for(const y of[13,26,39])g.box(cx,y,cz,10.6,.8,10.6,0,k2,{b:1});g.box(cx,40,cz,10.8,11.6,10.8,0,k,{b:1,e:.25});
    for(let i=0;i<4;i++){const r=i*PI/2;board('clock',cx+sin(r)*5.45,41.4,cz+cos(r)*5.45,r,8.6,8.6,0);glow(cx+sin(r)*7,45.7,cz+cos(r)*7,13,'#ffe9b0')}
    g.box(cx,51.6,cz,11.8,1,11.8,0,k2,{b:1});g.box(cx,52.6,cz,8.6,4.6,8.6,0,k,{e:.5});MTG(g,'seam');
    const py=(y,w,h,c)=>{const W=w/2;for(const[a,b,d,e]of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])g.tri([cx+a*W,y,cz+b*W],[cx+d*W,y,cz+e*W],[cx,y+h,cz],c)};
    py(57.2,10,9,dk);MTG(g).box(cx,62.5,cz,3.4,3.6,3.4,0,gold,{e:.6});py(66,4,10,dk);g.ball(cx,76.3,cz,.5,gold);
    // 長い石の建物
    bld({x:-294,z:-139,r:0,w:66,d:14,h:17,fac:'stone',tint:stone,bay:3,fl:4.2});const s=B('land',-294,-139);gable(s,(a,b,y)=>[-294+a,y,-139+b],66,12,17,4.6,lin('#59646a'),.2,k,'slate','ashlar');MTG(s,'ashlar');
    for(let i=0;i<=11;i++)for(const b of[-1,1]){const x=-327+i*6;s.box(x,0,-139+b*7.2,1.3,18.6,1.3,0,k2,{ao:.7});s.cyl(x,18.6,-139+b*7.2,.7,.02,4,k2,4)}
    MTG(s);MTG(g,'ashlar').box(-262,0,-139,11,34,14,0,k,{ao:.7});for(const a of[-1,1])for(const b of[-1,1]){g.box(-262+a*5.5,0,-139+b*7,1.8,38,1.8,0,k2);g.cyl(-262+a*5.5,38,-139+b*7,1.1,.02,5,dk,4)}MTG(g);solid(-262,-139,12.5,15.5);
    for(let i=0;i<8;i++)glow(-322+i*8,5,-129,9,'#ffbf6a')}
  // 円形交差点の中央
  {const g=MTG(B('solid',...RC),'cut');
    g.cyl(RC[0],0,RC[1],12.2,12.1,.2,lin('#cfc8b8'),32);B('soilL',...RC).flat(Array.from({length:32},(_,i)=>[RC[0]+cos(i/32*TAU)*11.6,RC[1]+sin(i/32*TAU)*11.6]),.24,[1,1,1]);
    g.cyl(RC[0],0,RC[1],6,6,.7,lin('#c9c0ac'),20);MTG(g).cyl(RC[0],.7,RC[1],5.4,5.4,.05,lin('#16323a'),20);MTG(g,'cut').cyl(RC[0],0,RC[1],2.2,1.8,3.2,lin('#d8cfba'),8);g.cyl(RC[0],3.2,RC[1],.8,.62,13,lin('#e3dac4'),14,{e:.25});g.box(RC[0],16.2,RC[1],2,.6,2,0,lin('#d8cfba'));MTG(g).ball(RC[0],17.8,RC[1],1.1,lin('#7ba08c'),.3);g.cyl(RC[0],18.8,RC[1],.35,.02,2.4,lin('#7ba08c'),6);
    for(const r of[0,PI/4])solid(...RC,16,16,r);for(let i=0;i<8;i++){const a=i*PI/4+.2,x=RC[0]+cos(a)*9,z=RC[1]+sin(a)*9;for(let j=0;j<5;j++)flowerAt(x+rr(-1,1),.35,z+rr(-1,1),.52,pick(['#a5303f','#b8902f','#b0607f','#4a6b30']))}}
  const FC=['brick','brick','stock','stock','stucco'];let run=null,left=0;
  const terr=o=>{if(o.shop===undefined)o.door=o.w*.27;const P=bld(o),S=B('solid',o.x,o.z),p=B('prop',o.x,o.z),{w,d,h,r}=o,slate=lin(pick(['#4b5259','#565a5e','#5d5550']));
    const bm=o.fac==='brick'?'red':o.fac==='stock'?'stock':'plaster',bk=tintF(o).map((v,i)=>v*MTL[bm][3][i]);gable(S,P,w,d,h,3.1,slate,.15,bk,'slate',bm);
    let q=P(-w/2+.35,0,0);MTG(S,bm).box(q[0],h+.8,q[2],.75,4,2.6,r,bk,{ao:.8});MTG(S,'cut').box(q[0],h+4.68,q[2],.90,.14,2.75,r,lin('#b9ae98'),{b:1});for(let i=0;i<3;i++){const u=P(-w/2+.35,-.8+i*.8,0);p.cyl(u[0],h+4.8,u[2],.17,.13,.7,lin('#c2714c'),6)}
    q=P(0,d/2+.1,0);S.box(q[0],h-.35,q[2],w,.45,.5,r,lin('#e9e2d0'),{b:1});
    for(const a of[-w*.22,w*.22]){const u=P(a,d/2-1.7,0);MTG(S,'cut').box(u[0],h+.6,u[2],1.4,1.7,2,r,lin('#efe9db'));MTG(S);const f=P(a,d/2-.66,0);p.box(f[0],h+.95,f[2],1,1.1,.06,r,lin('#5b6b78'),{e:rnd()<.5?1.3:0});}
    if(o.shop===undefined){pick([0,0,0,0,0]);const u=P(o.dx,d/2,0),q=hash2(o.x,o.z),x1=o.dx-.98;prop(`doorL:${o.fac==='stucco'?2:floor(q*2)}:${floor(hash2(o.z,o.x)*6)}`,u[0],u[2],r,{y:0});const hw=.86,ry=d/2+1.45;for(const[a,b]of[[-w/2,o.dx-hw],[o.dx+hw,w/2]])if(b-a>.5){const A=P(a,ry,0),B=P(b,ry,0);railing(A[0],A[2],B[0],B[2],1.02)}const l=P(o.dx-1.02,d/2+.25,0);glow(l[0],2.42,l[2],2.6,'#ffcf87')}
    else if(rnd()<.8){const u=P(w*.42,d/2+.7,0);p.box(u[0],3.68,u[2],.96,1.0,.05,r+PI/2,lin('#15171a'));{const a=P(w*.42,d/2,0),b=P(w*.42,d/2+1.2,0);p.beam([a[0],4.78,a[2]],[b[0],4.78,b[2]],.045,lin('#15171a'));p.beam([a[0],4.45,a[2]],[lerp(a[0],b[0],.55),4.78,lerp(a[2],b[2],.55)],.03,lin('#15171a'))}
      {const id='pub'+floor(rnd()*4),n=[sin(r+PI/2),cos(r+PI/2)],t=[cos(r+PI/2),-sin(r+PI/2)],sg=B('sign',u[0],u[2]);for(const k of[1,-1]){const ox=n[0]*.03*k,oz=n[1]*.03*k,q=(a,y)=>[u[0]+ox+t[0]*a*k,y,u[2]+oz+t[1]*a*k];sg.quad(q(-.44,3.72),q(.44,3.72),q(.44,4.64),q(-.44,4.64),[1,1,1],SG[id])}}}};
  for(const c of[3,2])for(const e of t.edges)if(e.cls===c&&!e.ring)for(const k of[1,-1]){left=0;row(t,e,k,()=>{if(left<=0){run={fac:pick(FC),h:[9.6,12.8,12.8,16][floor(rnd()*4)]+(c===3?3.2:0),tint:pick(['#fff','#f6e9d8','#efe0d8','#ffefe0'])};left=floor(rr(3,7))}left--;const sh=c===3||rnd()<.22;return{w:rr(7,8.6),d:11,h:run.h+(sh?.8:0),set:sh?.2:1.7,fac:run.fac,tint:run.tint,shop:sh?8+floor(rnd()*4):undefined,gapx:left?0:rr(0,3),bay:2.7,fn:terr}})}
  for(let i=0;i<800;i++){const x=rr(-522,-198),z=rr(-322,2),w=rr(8,20),d=rr(8,11);if(rnd()<.35&&fits(t,x,z,0,w,d,3)){occupy(t,x,z,0,w,d);terr({x,z,r:pick([0,PI]),w:floor(w/7+.6)*7||7,d,h:pick([9.6,9.6,12.8]),fac:pick(FC),bay:2.7})}
    else if(freeAt(t,x,z)>3.5){treeAt(t,x,z,rr(.9,1.4),pick(['#5f8a45','#6d9349','#7b9a4a']));occupy(t,x,z,0,5,5)}}
  // 街灯、並木、赤い箱、横断歩道の黄色い灯り
  for(const e of t.edges){if(e.ring)continue;for(const k of[1,-1]){let i=0;for(let s=e.tr[0]+7+(k>0?0:6);s<e.len-e.tr[1]-6;s+=12,i++){const p=side(e,s,k,.6),riv=p.z>-103&&p.z<-42;if(riv)continue;if(i%2)lampOld(p.x,p.z,undefined,undefined,atan2(p.nx,p.nz));else if(e.cls===2||rnd()<.45)pit(2,p),treeAt(t,p.x,p.z,rr(.85,1.1),pick(['#6d9349','#7b9a4a','#86a552']))}
      if(e.len>50){const s=e.len*.5+k*9,p=side(e,s,k,1.8),r=atan2(-p.nx,-p.nz);if(!p.bad&&(p.z<-105||p.z>-40)){prop('phone',p.x,p.z,r);glow(p.x,2.2,p.z,2.4,'#fff0cf');solid(p.x,p.z,1,1,r);const u=side(e,s+3,k,1);prop('pillar',u.x,u.z,atan2(-u.nx,-u.nz))}}}
    for(const end of[0,1])if(e.cw[end]&&!armOf(e,end).n.sig)for(const k of[1,-1]){const p=side(e,end?e.len-e.tr[1]-4.4:e.tr[0]+4.4,k,.5);prop('belisha',p.x,p.z);glow(p.x,3.1,p.z,2.6,'#ff9d1e')}
    const p=side(e,e.len*.35,-1,.7);if(!p.bad&&e.len>50&&(p.z<-105||p.z>-40))prop('sgn:s20:2.4:#3a4046',p.x,p.z,atan2(-p.dx,-p.dz))}
  // 橋2本
  for(const e of t.edges){const twin=e.poly.at(e.len/2).x>-300;let a=-1,b=-1;for(let s=0;s<=e.len;s+=1){const q=e.poly.at(s);if(q.z>bankN(q.x)-1&&q.z<bankS(q.x)+1){if(a<0)a=s;b=s}}if(a<0||b-a<20)continue;
    deck(e,a,b,twin?'#7fb0c4':'#6f9a78',twin?'#dfe6e8':'#d9cfb4');
    const m=(a+b)/2;if(twin){for(const s of[a+9,b-9]){const q=e.poly.at(s),r=atan2(q.dx,q.dz),g=B('land',q.x,q.z),st=lin('#d2c5a5'),bl=lin('#6fa7c0'),P=(l,f)=>[q.x+cos(r)*l+sin(r)*f,q.z-sin(r)*l+cos(r)*f];
        for(const o of[-9.4,9.4]){const u=P(o,0);MTG(g,'ashlar').box(u[0],-5,u[1],4.6,25,6,r,st,{ao:.75});solid(u[0],u[1],4.6,6,r);MTG(g,'ashlar');for(const i of[-1,1])for(const j of[-1,1]){const v=P(o+i*2.2,j*2.9);g.box(v[0],-5,v[1],1,27.500,1,r,lin('#bfae88'));g.cyl(v[0],22.5,v[1],.7,.02,3,bl,4)}const rf=P(o,0);MTG(g,'slate').cyl(rf[0],20,rf[1],2.900,.05,8,lin('#59707c'),4);MTG(g);glow(rf[0],12,rf[1],14,'#ffcf87')}
        const u=P(0,0);MTG(g,'ashlar').box(u[0],8,u[1],14.4,4.4,4.6,r,st,{b:1,e:.2});MTG(g).box(u[0],12.4,u[1],14.4,.7,5,r,bl)}
      const A=e.poly.at(a+9),C=e.poly.at(b-9),g=B('land',A.x,A.z);for(const o of[-9.4,9.4]){const p=offs(A,o),q=offs(C,o);g.beam([p[0],16.5,p[1]],[q[0],16.5,q[1]],1.2,lin('#8fc0d4'),.4);g.beam([p[0],14.4,p[1]],[q[0],14.4,q[1]],.5,lin('#e6eef0'),.4);
        for(const[Q,sg]of[[A,-1],[C,1]]){let pr=null;for(let i=0;i<=8;i++){const s=(sg<0?a+9:b-9)+sg*i*2.6,w=e.poly.at(clamp(s,0,e.len)),v=offs(w,o*.86),y=1.2+14*Math.pow(1-i/8,1.7);if(pr)g.beam(pr,[v[0],y,v[1]],.4,lin('#5fa3c2'),.3);if(i%2)g.beam([v[0],1,v[1]],[v[0],y,v[1]],.12,lin('#e6eef0'));pr=[v[0],y,v[1]]}}}}
    else for(let i=0;i<=4;i++)for(const k of[1,-1]){const p=side(e,lerp(a+2,b-2,i/4),k,2.5);lampOld(p.x,p.z,'#ffd9a0',4.4)}}
}
/* 橋の横板・手すり・橋脚 */
function deck(e,a,b,rail,body,pier=22){const n=max(2,round((b-a)/5)),W=e.w/2+e.sw+.35;let p=null;
  for(let i=0;i<=n;i++){const s=lerp(a,b,i/n),q=e.poly.at(s),L=offs(q,-W),Rr=offs(q,W);if(p){const g=MTG(B('land',q.x,q.z),'conc'),c=lin(body),cd=tint(body,.55),rl=lin(rail);
      g.quad([Rr[0],-1.7,Rr[1]],[p[1][0],-1.7,p[1][1]],[p[1][0],.02,p[1][1]],[Rr[0],.02,Rr[1]],cd,0,0,0,c);g.quad([p[0][0],-1.7,p[0][1]],[L[0],-1.7,L[1]],[L[0],.02,L[1]],[p[0][0],.02,p[0][1]],cd,0,0,0,c);
      g.quad([p[1][0],-1.7,p[1][1]],[Rr[0],-1.7,Rr[1]],[L[0],-1.7,L[1]],[p[0][0],-1.7,p[0][1]],cd);
      for(const[u,v]of[[p[0],L],[p[1],Rr]]){const mx=(u[0]+v[0])/2,mz=(u[1]+v[1])/2,l=hypot(v[0]-u[0],v[1]-u[1]),r=atan2(-(v[1]-u[1]),v[0]-u[0]);g.box(mx,0,mz,l+.1,.42,.4,r,c,{ao:.8});g.box(mx,.98,mz,l+.1,.12,.2,r,rl,{b:1});g.box(mx,.68,mz,l+.1,.07,.09,r,rl,{b:1});for(let j=0;j<3;j++){const t=(j+.5)/3;g.box(lerp(u[0],v[0],t),.4,lerp(u[1],v[1],t),.1,.62,.1,r,rl)}B('rail',mx,mz).quad([u[0],.40,u[1]],[v[0],.40,v[1]],[v[0],1.0,v[1]],[u[0],1.0,u[1]],rl,[0,0,l,.6],1,.6);solid(mx,mz,l+.5,.7,r)}MTG(g)}
    p=[L,Rr]}
  for(let s=a+pier/2;s<b;s+=pier){const q=e.poly.at(s),g=MTG(B('land',q.x,q.z),'conc');g.box(q.x,-6,q.z,2.4,4.6,W*1.7,atan2(q.dx,q.dz)+PI/2,tint(body,.7),{});MTG(g)}}

/* 石の建物の屋上：ふちの石の内がわに、灰色の防水の床 */
const topG=(g,P,W,D,y,k=[.27,.265,.25])=>deckG(g,P,W,D,y,k);
/* 石の円柱：台座・みぞのある柱・柱頭。r=下の太さ rt=上の太さ h=全体の高さ q=建物の向き */
function colG(g,x,y,z,r,rt,h,k,e=0,q=0,n=14){const c=r*.95,o={x,y,z,e,a:1},m=MTI.cut;MTG(g,'cut').box(x,y,z,r*2.7,r*.30,r*2.7,q,k,{e});lathe(g,[[r*1.32,r*.30],[r*1.32,r*.56],[r*1.05,r*.74]],k,m,n,o);lathe(g,[[r,r*.74],[rt,h-c]],k,MTI.flute,n,o);lathe(g,[[rt*1.07,h-c],[rt*1.07,h-c*.62],[rt*1.44,h-c*.28]],k,m,n,o);g.box(x,y+h-c*.28,z,rt*3.1,c*.28,rt*3.1,q,k,{e,b:1});MTG(g)}

/* --- ワシントンDC風 --- */
function washington(){cur='D';const t=TOWN.D,st='#dcd8cd',mz=-150;occupy(t,400,mz,0,366,86);
  B('soilD',400,mz).flat(rect(221,-191.5,393,-108.5),.012,[1,1.03,.95]);B('soilD',500,mz).flat(rect(407,-191.5,584,-108.5),.012,[1,1.03,.95]);
  for(const zz of[-178,-122])for(const[a,b]of[[224,389],[411,535]])B('paveD',(a+b)/2,zz).flat(rect(a,zz-1.8,b,zz+1.8),.02,[1.02,.97,.86],1/4);
  // ドームの議事堂風
  {const x=556,g=B('land',x,mz),w=lin(st),w2=lin('#cbc5b6'),P=bld({x,z:mz,r:-PI/2,w:74,d:22,h:15,fac:'stone',tint:'#fffdf6',bay:3.6,fl:4.4});topG(g,P,35.2,9.2,17.42);MTG(g,'ashlar').box(x,15,mz,23.4,1,75.4,0,w,{b:1});g.box(x,16,mz,20,1.4,72,0,w2);
    g.box(x-4,0,mz,24,17,26,0,w,{ao:.75,e:.12});g.box(x-6,17,mz,22,1.1,27.4,0,w);solid(x-6,mz,24,26);
    for(const o of[-30,0,30]){const n=o?5:8,hw=o?7:12;const X=x-(o?12.8:19);for(let i=0;i<n;i++){const z=mz+o+(i/(n-1)-.5)*2*(hw-1);colG(g,X,1.4,z,.62,.52,12,w,.3)}MTG(g,'cut').box(X+1.6,13.4,mz+o,5.4,1.6,hw*2+1,0,w,{b:1,e:.2});g.box(X+1.6,0,mz+o,6,1.5,hw*2+1.6,0,w2,{});
      const T1=[X-1.1,15,mz+o+hw+.5],T2=[X-1.1,15,mz+o-hw-.5],T3=[X-1.1,18.6,mz+o];g.tri(T2,T1,T3,w,.2);g.quad(T1,[X+8,15,mz+o+hw+.5],[X+8,18.6,mz+o],T3,w2);g.quad([X+8,15,mz+o-hw-.5],T2,T3,[X+8,18.6,mz+o],w2);solid(X+1.6,mz+o,6.4,hw*2+1.6);
      for(let i=0;i<5;i++)g.box(X-1.8-i*.55,0,mz+o,.6,1.3-i*.27,hw*1.6,0,w)}
    const dx=x-4;MTG(g,'cut').cyl(dx,18,mz,12.6,12.6,3.4,w,28,{e:.3});g.cyl(dx,21.4,mz,9.4,9.4,9,w2,28,{e:.45});for(let i=0;i<24;i++){const a=i/24*TAU;g.cyl(dx+cos(a)*10.9,21.4,mz+sin(a)*10.9,.42,.36,8,w,9,{e:.55,m:MTI.flute})}g.cyl(dx,29.4,mz,11.9,11.9,1.2,w,28,{e:.4});g.cyl(dx,30.6,mz,10,9.6,3.4,w,28,{e:.4});
    const dome=new T.SphereGeometry(9.7,32,12,0,TAU,0,PI/2);g.geom(dome,new T.Matrix4().makeScale(1,1.16,1).setPosition(dx,34,mz),(v)=>{const a=atan2(v.z-mz,v.x-dx);return abs(sin(a*12))<.25?w2:w},.42);
    g.cyl(dx,44.8,mz,2.3,2.1,4,w,12,{e:1});g.cyl(dx,48.8,mz,2.5,.5,2,w,12,{e:.4});MTG(g).cyl(dx,50.8,mz,.5,.25,4,lin('#5d6f68'),6);glow(dx-6,40,mz,40,'#ffe3b0');glow(dx,47,mz,14,'#ffe3b0');for(let i=0;i<9;i++)glow(x-22,3,mz-36+i*9,10,'#ffdca0')}
  // 白い記念塔
  {const x=345,g=B('land',x,mz),w=lin('#dedace'),v=(s,y)=>[[x-s,y,mz+s],[x+s,y,mz+s],[x+s,y,mz-s],[x-s,y,mz-s]];MTG(g,'ashlar');const lv=[[4.6,0],[4.1,28],[3.2,76]];for(let k=1;k<3;k++){const a=v(...lv[k-1]),b=v(...lv[k]);for(let i=0;i<4;i++)g.quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],k===1?lin('#d2ccbe'):w,0,k===1?.8:.5)}
    const a=v(3.2,76);for(let i=0;i<4;i++)g.tri(a[i],a[(i+1)%4],[x,83,mz],w,.5);MTG(g);solid(x,mz,9.4,9.4);const c=[];for(let i=0;i<24;i++)c.push([x+cos(i/24*TAU)*17,mz+sin(i/24*TAU)*17]);B('paveD',x,mz).flat(c,.022,[1,1,1],1/4);glow(x,81,mz,5,'#ff3a22');for(let i=0;i<4;i++)glow(x+cos(i*PI/2+.8)*9,2,mz+sin(i*PI/2+.8)*9,14,'#ffe6bb');
    for(let i=0;i<20;i++){const q=i/20*TAU,X=x+cos(q)*14.5,Z=mz+sin(q)*14.5;prop(`flagP:${i%4===3?'fgB':'fgA'}:6.6`,X,Z,.55,{y:0});solid(X,Z,.24,.24)}}
  // 円柱の記念堂と水盤
  {const x=240,g=MTG(B('land',x,mz),'ashlar'),w=lin(st);g.box(x,0,mz,22,1.4,34,0,lin('#ddd6c5'));g.box(x,1.4,mz,19,.7,31,0,w);g.box(x-1,2.1,mz,11,9.6,23,0,lin('#e6dfce'),{e:.35});for(let i=0;i<10;i++)for(const X of[x-8.300,x+8.300])colG(g,X,2.1,mz-13.9+i*3.09,.75,.62,9.6,w,.25);for(let i=1;i<5;i++)for(const Z of[mz-13.9,mz+13.9])colG(g,x-8.3+i*3.32,2.1,Z,.75,.62,9.6,w,.25);MTG(g,'ashlar').box(x,11.7,mz,19,2,30.4,0,w,{b:1,e:.2});g.box(x,13.7,mz,15,2.4,26,0,lin('#e6dfce'));solid(x,mz,22,34);glow(x+7,6,mz,22,'#ffd9a0');for(let i=0;i<5;i++)g.box(x+11.4+i*.8,0,mz,.8,1.2-i*.24,22,0,w);MTG(g);
    pools.push([266,mz-8,322,mz+8]);const r=MTG(B('solid',294,mz),'cut');for(const[X,Z,a,b]of[[294,mz-8.4,57,.8],[294,mz+8.4,57,.8],[265.6,mz,.8,17.6],[322.4,mz,.8,17.6]])r.box(X,0,Z,a,.42,b,0,lin('#d6cfbe'));MTG(r);solid(294,mz,58,18)}
  for(const zz of[-185,-171,-129,-115])for(let x=262;x<536;x+=11.5){if(abs(x-400)<14||(abs(x-345)<20&&abs(zz-mz)<24))continue;treeAt(t,x,zz,rr(1,1.25),pick(abs(zz-mz)>30?['#5d8f44','#68984a','#73a04c']:['#f2b8c8','#f6c9d4','#efb0c4']))}
  for(let x=258;x<535;x+=23)for(const zz of[-178,-122])if(abs(x-400)>10)lampOld(x+5,zz+2.4,'#ffe6bf',3.8);
  const W=lin(st);
  const gov=o=>{o.fac=pick(['stone','stone','arch']);o.tint=pick(['#ffffff','#fbf4e6','#f3efe6','#f7ead6']);o.bay=o.w/(round((o.w/4-1)/2)*2+1);o.fl=4;o.door=0;const P=bld(o),S=MTG(B('solid',o.x,o.z),'cut'),{w,d,h,r}=o,bx=(a,b,y,ww,hh,dd,k,e)=>{const q=P(a,b,0);S.box(q[0],y,q[2],ww,hh,dd,r,k,{b:1,e})};
    MTG(S,'ashlar');bx(0,0,0,w+.8,1.3,d+.8,lin('#cfc7b5'));MTG(S,'cut');bx(0,0,h,w+1.4,.9,d+1.4,W);bx(0,0,h+.9,w-1,1,d-1,lin('#ddd6c6'));for(const[a,b,ww,dd]of[[0,d/2-.75,w-1.1,.45],[0,-d/2+.75,w-1.1,.45],[w/2-.75,0,.45,d-1.95],[-w/2+.75,0,.45,d-1.95]])bx(a,b,h+1.8,ww,.55,dd,lin('#ddd6c6'));topG(S,P,w/2-.95,d/2-.95,h+1.93,ROOFD[floor(hash2(o.x,o.z)*4)]);o.rf=5;MTG(S,'cut');bx(0,0,h*.5-.2,w+.3,.45,d+.3,W);
    if(w>21){const n=6,pw=min(w*.5,17),ch=h-3.4;for(let i=0;i<n;i++){const q=P((i/(n-1)-.5)*pw,d/2+2.2,0);colG(S,q[0],1.1,q[2],.62,.5,ch,W,.12,r)}MTG(S,'ashlar');bx(0,d/2+1.4,0,pw+2.6,.94,3.56,lin('#d6cfbe'));MTG(S,'cut');bx(0,d/2+1.4,.94,pw+2.7,.16,3.66,lin('#ded7c7'));{const sw=pw*.6;for(let i=0;i<5;i++)bx(0,d/2+3.2+i*.24+.12,0,sw,1.1*(5-i)/6,.24,lin(i%2?'#d2cbbb':'#d8d1c1'));for(const s of[-1,1]){bx(s*(sw/2+.3),d/2+3.2+.62,0,.6,.98,1.24,lin('#d6cfbe'));bx(s*(sw/2+.3),d/2+3.2+.62,.98,.72,.14,1.36,W)}}bx(0,d/2+1.4,ch+1.1,pw+2,1.3,3.4,W);
      const a=P(-pw/2-1,d/2+3.1,ch+2.4),b=P(pw/2+1,d/2+3.1,ch+2.4),c=P(0,d/2+3.1,ch+5),a2=P(-pw/2-1,d/2,ch+2.4),b2=P(pw/2+1,d/2,ch+2.4),c2=P(0,d/2,ch+5);S.tri(a,b,c,W);S.quad(b,b2,c2,c,W);S.quad(a2,a,c,c2,W);const q=P(0,d/2+1.2,0),q2=P(0,d/2+3.6,0);solid(q[0],q[2],pw+2,3.6,r);solid(q2[0],q2[2],pw*.6+1.2,1.6,r);for(const s of[-1,1]){const l=P(s*pw*.3,d/2+2.6,0);glow(l[0],2.5,l[2],8,'#ffdca0')}}MTG(S);{const q=P(0,d/2,0);prop('doorD:'+(w>21?0:1),q[0],q[2],r,{y:0})}};
  const shopD=o=>{o.fac=pick(['stone','arch','brick','brick']);o.tint=pick(['#fff','#f3e7d6','#ffe9dc']);o.shop=12+floor(rnd()*4);o.fl=4;const P=bld(o),q=P(0,0,0);const S=MTG(B('solid',o.x,o.z),'cut');S.box(q[0],o.h,q[2],o.w+.7,.8,o.d+.7,o.r,W,{b:1});for(const[a,b,ww,dd]of[[0,o.d/2,o.w+.35,.35],[0,-o.d/2,o.w+.35,.35],[o.w/2,0,.35,o.d-.35],[-o.w/2,0,.35,o.d-.35]]){const p=P(a,b,0);S.box(p[0],o.h+.7,p[2],ww,.65,dd,o.r,lin('#cfc9bb'))}MTG(S);topG(S,P,o.w/2-.17,o.d/2-.17,o.h+.82,ROOFD[floor(hash2(o.x,o.z)*4)]);o.rf=6};
  for(const c of[3,2])for(const e of t.edges)if(e.cls===c)for(const k of[1,-1])row(t,e,k,()=>{const sh=c===2&&rnd()<.45;return sh?{w:rr(10,16),d:14,h:pick([12,16,16]),set:.4,gapx:rr(0,1),fn:shopD}:{w:rr(22,36),d:rr(17,22),h:pick([16,16,20,20,24]),set:3.6,gapx:rr(4,8),fn:gov}});
  for(let i=0;i<500;i++){const x=rr(198,602),z=rr(-352,12);if(freeAt(t,x,z)>3.2){treeAt(t,x,z,rr(.9,1.3),pick(['#5d8f44','#68984a','#7aa552','#8a9e48']));occupy(t,x,z,0,6,6)}}
  for(const e of t.edges)for(const k of[1,-1]){let i=0;for(let s=e.tr[0]+7;s<e.len-e.tr[1]-6;s+=10.5,i++){const p=side(e,s,k,1.1);if(i%3===1)lampD(p);else pit(1,p),treeAt(t,p.x,p.z,rr(.85,1.1),pick(['#6a9a48','#78a651','#8aac55']))}
    if(e.len>50){const p=side(e,offCw(e,e.len*.3),k,.6);if(!p.bad)prop('hydrant',p.x,p.z,atan2(p.nx,p.nz));const u=side(e,offCw(e,e.len*.62),k,1.5);if(u.bad)continue;prop('bench:1.8:#8a5f39:#1c2a24',u.x,u.z,atan2(-u.nx,-u.nz))}}
  for(const e of t.edges)for(const end of[0,1]){const a=armOf(e,end);if(e.len<30)continue;const s=v=>end?e.len-v:v,k=end?1:-1,mi=a.minor,p=side(e,s(mi?e.tr[end]+4:e.len*.42),k,.8);if(p.bad)continue;prop(mi?'sgn:STOP:2.4':'sgn:mph:2.45',p.x,p.z,atan2(p.dx*(end?-1:1),p.dz*(end?-1:1)))}}
const pools=[];
function lampD(p){if(p.bad)return;prop('lampD',p.x,p.z,atan2(p.nx,p.nz));glow(p.x,4.95,p.z,6,'#ffe9c4');pool(p.x+p.nx*1.5,p.z+p.nz*1.5,7.5,'#ffdcae',.7);solid(p.x,p.z,.3,.3)}

/* --- 橋 --- */
const by=n=>edges.filter(e=>e.bridge===n);
const gantry=(e,s,items,k)=>{const q=e.poly.at(s),r=atan2(-q.dx,-q.dz),g=B('prop',q.x,q.z),c=lin(k||'#a3aaae'),h=e.w/2+1.2,mt=k?Mt.paint:Mt.galv;for(const o of[-h,h]){const p=offs(q,o);lathe(g,[[.34,0],[.34,.22],[.34,.22],[.19,.24],[.19,.30],[.165,7.62],[.165,7.62],[0,7.70]],c,mt,10,{x:p[0],y:roadY(p[0],p[1]),z:p[1]})}
    {const n=round(h*2/1.6),A=[];for(let i=0;i<=n;i++){const v=offs(q,lerp(-h,h,i/n));A.push([v[0],i%2?7.55:6.55,v[1]])}for(const y of[7.55,6.55])tube(g,[A[0],A[n]].map(v=>[v[0],y,v[2]]),.085,c,mt,7);tube(g,A,.042,c,mt,5)}
    for(const[id,back]of[[items[0],0],[items[1],1]]){const f=back?-1:1;board(id,q.x-q.dx*.3*f,5.2,q.z-q.dz*.3*f,back?r+PI:r,6.4,3.2,0)}};
const lamps2=(e,c)=>{for(let s=14,i=0;s<e.len-10;s+=26,i++){const p=side(e,s,i%2?1:-1,1.2);lampJ(p)}};
function bridges(){cur='X';
  // 東京–ロンドン：白いつり橋
  for(const e of by(1)){deck(e,2,e.len-2,'#eef1f2','#cfd6da',40);lamps2(e);const L=e.len,T1=L*.3,T2=L*.7,hh=34,w=lin('#f3f5f5'),W=e.w/2+e.sw+1.1;
    for(const s of[T1,T2]){const q=e.poly.at(s),r=atan2(q.dx,q.dz),g=B('land',q.x,q.z);for(const o of[-W,W]){const p=offs(q,o);g.box(p[0],-6,p[1],1.8,hh+8,2.6,r,w,{e:.35,ao:.7});solid(p[0],p[1],1.8,2.6,r);glow(p[0],hh+2.5,p[1],7,'#ff3a22')}const a=offs(q,-W),b=offs(q,W);for(const y of[11,22,hh])g.beam([a[0],y,a[1]],[b[0],y,b[1]],1.5,w,.35)}
    for(const o of[-W,W]){let p=null,k=0;for(let s=6;s<=L-6;s+=6,k++){const y=s<T1?lerp(1.2,hh,Math.pow((s-6)/(T1-6),1.6)):s>T2?lerp(1.2,hh,Math.pow((L-6-s)/(L-6-T2),1.6)):4+(hh-4)*Math.pow(abs(s-L/2)/(T2-L/2),2),q=offs(e.poly.at(s),o),g=B('land',q[0],q[1]);if(p)g.beam(p,[q[0],y,q[1]],.32,w,.4);if(k%2)g.beam([q[0],1,q[1]],[q[0],y,q[1]],.1,w);if(k%2)glow(q[0],y,q[1],3.4,'#bfe3ff');p=[q[0],y,q[1]]}}
    gantry(e,L*.5,['gL','gT'])}
  // ロンドン–DC：石のアーチと白い柱
  for(const e of by(2)){deck(e,2,e.len-2,'#e8e2d2','#cfc6b2',26);for(let s=18;s<e.len-12;s+=26)for(const k of[1,-1]){const p=side(e,s,k,2.1);lampOld(p.x,p.z,'#ffe2b4',4.6)}
    for(const s of[8,e.len-8])for(const k of[1,-1]){const p=side(e,s,k,3.4),g=MTG(B('land',p.x,p.z),'ashlar');g.box(p.x,-6,p.z,3,13,3,0,lin('#e4dcc8'),{ao:.7});MTG(g,'cut').box(p.x,7,p.z,3.6,.7,3.6,0,lin('#efe9da'));MTG(g).cyl(p.x,7.7,p.z,1,.4,3,lin('#7ba08c'),8);solid(p.x,p.z,3,3)}
    gantry(e,e.len*.5-34,['gC','gC'],'#6c6a60');gantry(e,e.len*.5,['gD','gL'],'#6c6a60');gantry(e,e.len*.5+34,['gC','gC'],'#6c6a60')}
  // DC–東京：赤いアーチ橋と赤い門
  for(const e of by(3)){deck(e,2,e.len-2,'#d5472c','#b9382a',44);lamps2(e);const red=lin('#d23a22'),W=e.w/2+e.sw+.8,A=e.len*.28,C=e.len*.72;
    for(const o of[-W,W]){let p=null,k=0;for(let i=0;i<=26;i++){const f=i/26,s=lerp(A,C,f),y=26*4*f*(1-f)-.5,q=offs(e.poly.at(s),o),g=B('land',q[0],q[1]);if(p)g.beam(p,[q[0],y,q[1]],1.1,red,.55);if(i%2===0&&y>2)g.beam([q[0],.8,q[1]],[q[0],y,q[1]],.18,lin('#f0d8cf'),.3);if(i%3===0&&y>1)glow(q[0],y,q[1],5,'#ff7a4a');p=[q[0],y,q[1]]}}
    for(let i=6;i<=20;i+=2){const f=i/26,q=e.poly.at(lerp(A,C,f)),y=26*4*f*(1-f)-.5,a=offs(q,-W),b=offs(q,W);if(y>9)B('land',q.x,q.z).beam([a[0],y,a[1]],[b[0],y,b[1]],.6,red,.5)}
    gantry(e,e.len*.5-34,['gC','gC']);gantry(e,e.len*.5,['gT','gD']);gantry(e,e.len*.5+34,['gC','gC']);
    const q=e.poly.at(e.len-16),r=atan2(q.dx,q.dz),g=B('land',q.x,q.z),V=e.w/2+2.3,dk=lin('#23262a');for(const o of[-V,V]){const p=offs(q,o);g.cyl(p[0],-3,p[1],.62,.5,14.6,red,12,{e:.35});g.cyl(p[0],-.2,p[1],.8,.76,1.3,dk,12);solid(p[0],p[1],1.3,1.3)}
    const S=(o,y)=>{const p=offs(q,o);return[p[0],y,p[1]]};g.beam(S(-V-1.6,9.2),S(V+1.6,9.2),.8,red,.35);g.beam(S(-V-2.4,11.8),S(0,11.5),1,red,.35);g.beam(S(0,11.5),S(V+2.4,11.8),1,red,.35);g.beam(S(-V-2.8,12.6),S(0,12.2),.6,dk);g.beam(S(0,12.2),S(V+2.8,12.6),.6,dk);glow(q.x,8,q.z,20,'#ff7a4a')}
}

/* 信号機は 3e_props.js の signals() */

