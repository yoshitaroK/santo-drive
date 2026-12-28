/* ---------- 道と歩道の細かい物：縁石・側溝・点字ブロック・マンホール・花びら（版 4.8） ----------
   並べる場所を決めるのに、街づくりの乱数（rnd）は使わない（使うと街の並びが変わるため）。かわりに hash2 を使う */
const PY=.17,CUT=1.15,CFL=.7;                          // 歩道の高さ、切り下げの奥行き、切り下げの横のなだらかな所の長さ
/* 街ごとの作り： bl=縁石1本の長さ kc=縁石の色 st=道のふち（1東京 2DC 3上海 4ロンドン 5橋。0は前のまま） gw=コンクリートの溝の幅 */
const KERB={T:{bl:.6,kc:'#c9c8c3',st:1,gw:.38},L:{bl:.91,kc:'#b9b3a9',st:4,gw:0},D:{bl:3.05,kc:'#d3d0c7',st:2,gw:.5},S:{bl:.99,kc:'#b6b2aa',st:3,gw:.5},N:{bl:.6,kc:'#c9c7c0',st:0,gw:0},B:{bl:.6,kc:'#cdb594',st:0,gw:0},X:{bl:.6,kc:'#c6c5c0',st:5,gw:0}};

/* 水たまりと、ぬれた色（gfx.js の ground と同じ計算。地面と同じ所がぬれる） */
const WETG=(pud,dmp)=>`{float m1=texture2D(uNoise,vP.xz*.013).r,m2=texture2D(uNoise,vP.xz*.057+.37).r,pud=smoothstep(.50,.66,m2*.62+m1*.42)*uWet*${pud},damp=clamp(uWet*${dmp}*(.55+m1*.6),0.,1.);
alb*=(.80+.40*m1)*mix(1.,.56,max(pud,damp*.8));ro=mix(ro,.36,damp);ro=mix(ro,.05,pud);N=normalize(mix(N,Ng,pud*.9));wet=max(pud,damp*.62);spK=1.-wet;}`;
/* 表面の向きを変えるための、絵の横と縦の向き */
const TBN='vec3 dPx=dFdx(vP),dPy=dFdy(vP);vec2 dUx=dFdx(vU),dUy=dFdy(vU);float dts=sign(dUx.x*dUy.y-dUy.x*dUx.y);vec3 Tt=(dPx*dUy.y-dPy*dUx.y)*dts,Bt=(dPy*dUx.x-dPx*dUy.x)*dts;Tt/=max(length(Tt),1e-9);Bt/=max(length(Bt),1e-9);';
Object.assign(SURF,{
/* 縁石： vU=(道のり, 断面にそった高さ) vM=1本の長さ */
kerb:`float bl=floor(vM*100.+.5)*.01,s=vU.x/bl,fw=fwidth(vU.x)+1e-4,j=(.5-abs(fract(s)-.5))*bl,jl=(1.-smoothstep(.004,.005+fw,j))*clamp(.013/fw,0.,1.),up=smoothstep(.35,.85,Ng.y),n1=texture2D(uNoise,vP.xz*.057+.37).r,n2=texture2D(uNoise,vec2(vU.x*.23,vU.y*1.3)+.2).r;
vec2 ku=vec2(vU.x+floor(s)*.37,vU.y+vP.y)*.62;vec4 b=texture2D(tB,ku);alb=g2l(texture2D(tA,ku).rgb)*vC*(.86+.28*h11(floor(s)*.137+bl))*(.80+.40*n1);
alb*=mix(mix(.46,1.,smoothstep(.02,.12,vU.y)),1.,up);alb*=1.-(1.-up)*.50*smoothstep(.55,.72,n2);alb*=1.-.72*jl;ro=.80-.12*n1;ao=mix(.62,1.,smoothstep(0.,.10,vU.y));N=normalize(Ng+vec3(b.r-.5,(b.r+b.g-1.)*.5,b.g-.5)*.5*exp(-D*.05));
{float damp=clamp(uWet*.6*(.55+n1*.6),0.,1.);alb*=mix(1.,.60,damp*.8);ro=mix(ro,.36,damp);}`,
/* 点字ブロック： vU=(横, たて) を30cmの板で。vM=横のはじまり vE=1なら点、0なら線 */
tact:`vec2 tq=vec2(vU.x-vM,vU.y)/.3,tc=fract(tq);float px=max(fwidth(vU.x),fwidth(vU.y))+1e-5,fd=1.-smoothstep(.004,.016,px),h=0.;${TBN}
vec2 sl=vec2(0.);if(vE>.5){vec2 q=(fract(tc*5.)-.5)*.06;float r=length(q);h=1.-smoothstep(.011-px*.5,.0165+px*.5,r);sl=q/max(r,1e-4)*smoothstep(.009,.0125,r)*(1.-smoothstep(.0150,.0185,r));}
else{float q=(fract(tc.x*4.)-.5)*.075,e=.15-abs(tc.y-.5)*.3;h=(1.-smoothstep(.0125-px*.5,.0185+px*.5,abs(q)))*smoothstep(.008-px,.014+px,e);sl=vec2(sign(q)*smoothstep(.0105,.0135,abs(q))*(1.-smoothstep(.0170,.0205,abs(q)))*step(.012,e),0.);}
float n1=texture2D(uNoise,vP.xz*.21).r,d1=texture2D(uDet,vP.xz*.8).r,wr=smoothstep(.52,.85,n1*.7+d1*.4)*.38,jd=min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y))*.3,jl=(1.-smoothstep(.0015,.003+px,jd))*clamp(.006/px,0.,1.);
alb=vC*(.70+.55*d1)*(.90+.20*h21(floor(tq)));alb=mix(alb,vec3(dot(alb,vec3(.3,.42,.1)))*vec3(1.05,1.,.86),wr);alb*=mix(.90,mix(.74,1.06,h),fd);alb*=1.-.6*jl;ro=.62+.2*d1;N=normalize(Ng+(Tt*sl.x+Bt*sl.y)*.8*fd);`+WETG('.45','.55'),
/* 道に貼る絵（マンホール・格子・しみ・花びら）： vM=金属らしさ vE=濃さをへらす量 */
cover:`vec4 A=texture2D(tA,vU);oA=A.a*(1.-smoothstep(58.,92.,D))*(1.-vE);if(oA<.012)discard;vec3 b=texture2D(tB,vU).rgb;${TBN}vec2 nt=b.rg*2.-1.;alb=g2l(A.rgb/max(A.a,.02))*vC;ro=b.b;me=vM;N=normalize(Ng+(Tt*nt.x+Bt*nt.y)*exp(-D*.04));`+WETG('1.','1.')});
Object.assign(SNF,{kerb:`vec4 t=texture2D(uSnT,vP.xz*.21);sn=normalize(Ng+vec3(t.r*2.-1.,0.,t.g*2.-1.)*.42*exp(-D*.012));k=smoothstep(.30,.70,Ng.y+(t.b-.5)*.5);th=.04;`,
 tact:`vec4 t=texture2D(uSnT,vP.xz*.21),t2=texture2D(uSnT,vP.xz*.047+.3);sn=normalize(Ng+vec3(t.r*2.-1.,0.,t.g*2.-1.)*.4);k=smoothstep(.28,.37,t2.b*.55+t.b*.45);`});
/* マンホールなどの絵の場所： [x,y,横,たて,実物の横の長さ(m)]（1024の絵の中の位置。作るのは dev/make-assets/covers.py） */
const CV={mT:[0,0,256,256,.82],mC:[256,0,256,256,.82],mD:[512,0,256,256,.86],mS:[768,0,256,256,.86],mL:[0,256,256,256,.76],hyd:[256,256,256,192,1],vT:[512,256,128,128,.33],vS:[512,384,128,128,.33],wL:[640,256,128,128,.3],fr:[640,384,128,128,.56],gT:[768,256,256,128,.64],gD:[768,384,256,128,1.1],gL:[0,512,192,192,.56],gS:[192,512,320,192,.86],oil:[0,704,256,256,2],crk:[256,704,256,256,2.4],petal:[512,512,512,512,1]};
/* 絵を貼る： (dx,dz)=絵の上の向き。sx,sy=大きさの倍率 */
function cover(id,x,z,dx,dz,y=.085,sx=1,sy=1,c,me=.3,fa=0){if(SNOW&&id[0]!=='m')return;c=c||(me===.3?[.74,.74,.75]:[1,1,1]);const[a,b,w,h,m]=CV[id],W=m*sx/2,H=m*h/w*sy/2,e=.75,X=-dz*W,Z=dx*W,Y=dx*H,V=dz*H;
  B('cover',x,z).quad([x-X-Y,y,z-Z-V],[x+X-Y,y,z+Z-V],[x+X+Y,y,z+Z+V],[x-X+Y,y,z-Z+V],c,[(a+e)/1024,1-(b+h-e)/1024,(a+w-e)/1024,1-(b+e)/1024],fa,me)}

/* 道のり s の所の点と向き（曲がり目では、前と後ろの平均） */
function acr(P,s){const A=P.at(max(0,s-.02)),C=P.at(min(P.len,s+.02)),q=P.at(clamp(s,0,P.len));let dx=A.dx+C.dx,dz=A.dz+C.dz;const l=hypot(dx,dz)||1;return{x:q.x,z:q.z,dx:dx/l,dz:dz/l}}
const spanS=(P,s0,s1,ex=[])=>{const r=[s0,s1];for(const s of[...P.c,...ex])if(s>s0+.02&&s<s1-.02)r.push(s);r.sort((a,b)=>a-b);return r.filter((s,i)=>!i||s-r[i-1]>.015)};
/* 歩道の高さ。横断歩道の前だけ、車道の高さまで下げる。v=車道のふちからの距離 */
const swY=(e,s,v,k)=>{let y=PY;if(e.cut&&v<CUT)for(const r of e.cut){if(r.k&&r.k!==k)continue;const a=(abs(s-r.s)-r.h)/CFL;if(a<1)y=min(y,lerp(.078,PY,clamp(max(a,(v-.16)/(CUT-.16)),0,1)))}return y};
/* 面の表を、頂点にもたせた向きのほうへそろえて四角を足す */
function qn(g,a,b,c,d){const P=g.P,N=g.N,q=(i,j)=>P[i*3+j],ux=q(b,0)-q(a,0),uy=q(b,1)-q(a,1),uz=q(b,2)-q(a,2),vx=q(d,0)-q(a,0),vy=q(d,1)-q(a,1),vz=q(d,2)-q(a,2);
  const k=(uy*vz-uz*vy)*N[a*3]+(uz*vx-ux*vz)*N[a*3+1]+(ux*vy-uy*vx)*N[a*3+2];k>0?g.I.push(a,b,c,a,c,d):g.I.push(a,c,b,a,d,c)}
/* 縁石： L=[{x,z, nx,nz=歩道のほうへの向き, u=道のり, y=上の高さ, yi=歩道側の高さ}] */
function kerbStrip(g,L,k,bl){let A=null;for(const p of L){const R=[],v=(o,y,a,b,w)=>R.push(g.v(p.x+p.nx*o,y,p.z+p.nz*o,-p.nx*a,b,-p.nz*a,p.u,w,k,0,bl)),h=max(.012,p.y-.05);
    v(0,.045,1,0,0);v(.008,p.y-min(.03,h),1,.08,max(.02,p.y-.09));v(.012,p.y-min(.026,h),.92,.38,.13);v(.036,p.y,.3,.95,.15);v(.17,p.yi,0,1,.30);
    if(A)for(let j=0;j<4;j++)qn(g,A[j],R[j],R[j+1],A[j+1]);A=R}}
/* まっすぐな所の歩道と縁石 */
function walkway(e,st,s0,s1){const K=KERB[st],P=e.poly,h=e.w/2,g=B('pave'+st,P.at(e.len/2).x,P.at(e.len/2).z),c=B('kerb',P.at(e.len/2).x,P.at(e.len/2).z),kc=lin(K.kc),ex=[];for(const r of e.cut)ex.push(r.s-r.h-CFL,r.s-r.h,r.s+r.h,r.s+r.h+CFL);
  const S=spanS(P,s0,s1,ex),O=e.cut.length&&e.sw>CUT+.1?[.16,CUT,e.sw]:[.16,e.sw];
  for(const k of[1,-1]){let A=null;const L=[];for(const s of S){const q=acr(P,s),nx=-q.dz*k,nz=q.dx*k,R=O.map(o=>g.v(q.x+nx*(h+o),swY(e,s,o,k),q.z+nz*(h+o),0,1,0,0,0,[1,1,1]));if(A)for(let j=1;j<R.length;j++)qn(g,A[j-1],R[j-1],R[j],A[j]);A=R;L.push({x:q.x+nx*h,z:q.z+nz*h,nx,nz,u:s,y:swY(e,s,0,k)+.004,yi:swY(e,s,.16,k)+.004})}
    kerbStrip(c,L,kc,K.bl);
    // 歩道の外側の立ち上がり
    let D=null;for(const s of S){const q=acr(P,s),nx=-q.dz*k,nz=q.dx*k,x=q.x+nx*(h+e.sw),z=q.z+nz*(h+e.sw),R=[g2(c,x,-.05,z,nx,nz,s,.02,kc,K.bl),g2(c,x,PY,z,nx,nz,s,.13,kc,K.bl)];if(D)qn(c,D[0],R[0],R[1],D[1]);D=R}}}
const g2=(c,x,y,z,nx,nz,u,v,k,bl)=>c.v(x,y,z,nx,0,nz,u,v,k,0,bl);
/* 交差点の角の、丸い歩道と縁石と溝。pin=車道側の線 pou=外側の線 */
function cornerWalk(n,st,pin,pou,road,ac){const K=KERB[st],g=B('pave'+st,n.x,n.z),c=B('kerb',n.x,n.z),P=new Poly(pin),L=[];
  pin.forEach((p,j)=>{const q=acr(P,P.c[j]);let nx=-q.dz,nz=q.dx;if(nx*(pou[j][0]-p[0])+nz*(pou[j][1]-p[1])<0){nx=-nx;nz=-nz}L.push({x:p[0],z:p[1],nx,nz,u:P.c[j],y:PY+.004,yi:PY+.004})});
  kerbStrip(c,L,lin(K.kc),K.bl);let A=null,D=null;const r=K.gw?B(road,n.x,n.z):0;
  L.forEach((p,j)=>{const R=[g.v(p.x+p.nx*.16,PY,p.z+p.nz*.16,0,1,0,0,0,[1,1,1]),g.v(pou[j][0],PY,pou[j][1],0,1,0,0,0,[1,1,1])];if(A)qn(g,A[0],R[0],R[1],A[1]);A=R;
    if(r){const w=K.gw+.012,Q=[r.v(p.x,.0615,p.z,0,1,0,5,p.u,ac,K.st,5),r.v(p.x-p.nx*w,.0615,p.z-p.nz*w,0,1,0,5-w,p.u,ac,K.st,5)];if(D)qn(r,D[0],Q[0],Q[1],D[1]);D=Q}})}

/* ---- 点字ブロック ---- */
const TACT={T:{c:'#dba215',w:.3},S:{c:'#c79a2a',w:.6}},PADC={T:'#dba215',S:'#c79a2a',D:'#87402f',L:'#8e463b',Lb:'#c4aa80'};
/* 2点を結ぶ帯。(ax,az)-(bx,bz) に線がのびる。w=幅 dot=1なら点 */
function tq(g,a,b,w,dot,c,y=PY+.006){const L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,X=-dz*w/2,Z=dx*w/2,v=(p,s,t,Y)=>g.v(p[0]+X*s,Y,p[1]+Z*s,0,1,0,s>0?w:0,t,c,dot,0);const y0=a[2]===undefined?y:a[2],y1=b[2]===undefined?y:b[2];qn(g,v(a,-1,0,y0),v(a,1,0,y0),v(b,1,L,y1),v(b,-1,L,y1))}
const tOf=e=>e.tl===undefined?(e.tl=(e.t==='T'||e.t==='S')&&e.sw>=2.2&&!e.ring&&!e.bridge?max(1.55,e.sw*(e.t==='S'?.66:.62)):0):e.tl;   // 線を引く所（車道のふちからの距離）。0なら引かない
function tactile(e,s0,s1){const t=e.t;if(!PADC[t]||e.sw<1.3)return;const P=e.poly,h=e.w/2,m=P.at(e.len/2),g=B('tact',m.x,m.z),oL=tOf(e),T0=TACT[t],W=T0&&T0.w,pt=(s,o,k,y)=>{const q=acr(P,s);return[q.x-q.dz*(h+o)*k,q.z+q.dx*(h+o)*k,y]};
  for(const k of[1,-1]){
    if(oL){const c=lin(T0.c),cs=e.cut.filter(r=>!r.drive).map(r=>r.s),S=spanS(P,s0,s1,cs.flatMap(s=>[s-.3,s+.3]));for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i],mid=(a+b)/2,j=cs.some(s=>abs(mid-s)<.29);tq(g,pt(a,oL,k),pt(b,oL,k),j?max(.6,W):W,j?1:0,c,PY+(j?.007:.006))}}
    for(const r of e.cut){if(r.drive)continue;const sig=armOf(e,r.end).n.sig,c=lin(t==='L'&&!sig?PADC.Lb:PADC[t]),d=t==='L'?.8:.6,a=.24,H=t==='D'?1.2:1.5,Y=o=>swY(e,r.s,o)+.006;
      tq(g,pt(r.s,a,k,Y(a)),pt(r.s,min(a+d,CUT),k,Y(min(a+d,CUT))),H*2,1,c);
      if(oL&&oL-.3>a+d+.05)tq(g,pt(r.s,a+d,k,Y(a+d)),pt(r.s,min(CUT,oL-.3),k,Y(min(CUT,oL-.3))),W,0,c),oL-.3>CUT&&tq(g,pt(r.s,CUT,k),pt(r.s,oL-.3,k),W,0,c)}}}
/* 交差点の角で、2本の道の線をつなぐ。a,b=となりあう道 {q,d,e,k}（k=どちら側か） */
function tactCorner(n,a,b){const oa=tOf(a.e),ob=tOf(b.e);if(!oa&&!ob)return;const pt=(m,o,r)=>[m.q.x-m.q.dz*m.d*r*(m.e.w/2+o),m.q.z+m.q.dx*m.d*r*(m.e.w/2+o)],g=B('tact',n.x,n.z),t=a.e.t,T0=TACT[t]||TACT.T,c=lin(T0.c),end=(m,o,r)=>{const p=pt(m,o,r),dx=m.q.dx*m.d,dz=m.q.dz*m.d;tq(g,[p[0]+dx*.02,p[1]+dz*.02],[p[0]-dx*.58,p[1]-dz*.58],max(.6,T0.w),1,c,PY+.007)};
  if(!oa||!ob||!TACT[t]){if(oa)end(a,oa,1);if(ob)end(b,ob,-1);return}
  const A=pt(a,oa,1),C=pt(b,ob,-1),ax=-a.q.dx*a.d,az=-a.q.dz*a.d,bx=-b.q.dx*b.d,bz=-b.q.dz*b.d,D=ax*bz-az*bx;if(abs(D)<.3){if(hypot(A[0]-C[0],A[1]-C[1])<30&&ax*bx+az*bz<-.9)tq(g,A,C,T0.w,0,c);return}
  const u=((C[0]-A[0])*bz-(C[1]-A[1])*bx)/D,v=((C[0]-A[0])*az-(C[1]-A[1])*ax)/D;if(u<-.4||v<-.4||u>14||v>14){end(a,oa,1);end(b,ob,-1);return}
  const I=[A[0]+ax*u,A[1]+az*u];tq(g,A,I,T0.w,0,c);tq(g,C,I,T0.w,0,c);const w=max(.6,T0.w);tq(g,[I[0]-ax*w/2,I[1]-az*w/2],[I[0]+ax*w/2,I[1]+az*w/2],w,1,c,PY+.0075)}

/* ---- マンホール・側溝の格子・しみ ---- */
/* 前からある、道ごとに2つのマンホール（場所は街づくりの乱数で決まっている） */
function manhole(e,s,o){const p=e.poly.at(s),q=sign1(o)*max(abs(o),.95),x=p.x-p.dz*q,z=p.z+p.dx*q,h=hash2(x,z),id=e.t==='T'?(h<.34?'mC':'mT'):e.t==='L'?'mL':e.t==='D'?'mD':'mS',f=h>.5?1:-1;cover(id,x,z,p.dx*f,p.dz*f,.072);
  if(e.t!=='D'&&hash2(z,x)<.55){const a=s+(h>.5?1.9:-1.7),u=q+(h-.5)*.9,r=e.poly.at(clamp(a,1,e.len-1));cover(e.t==='S'?'vS':e.t==='L'?'wL':'vT',r.x-r.dz*u,r.z+r.dx*u,r.dx,r.dz,.072)}}
function roadBits(e){const t=e.t,P=e.poly,K=KERB[t];if(!K||!K.st||e.len<16||e.ring)return;const h=e.w/2,at=(s,o)=>{const q=P.at(s);return[q.x-q.dz*o,q.z+q.dx*o,q.dx,q.dz]},free=s=>e.cut.every(r=>abs(s-r.s)>r.h+1.2),H=(i,j=0)=>hash2(e.id*7.31+i*3.7,e.len+j*5.3+i);
  const a=e.tr[0]+1.2,b=e.len-e.tr[1]-1.2;
  // 側溝の格子（歩道のある道だけ）
  if(e.sw)for(const k of[1,-1]){const id={T:'gT',L:'gL',D:'gD',S:'gS'}[t],step={T:19,L:31,D:37,S:21}[t],[, ,w,hh,m]=CV[id],d=m*hh/w,o=h-(K.gw?K.gw/2:d/2+.02);for(let s=a+2.5+H(k,1)*step*.5;s<b-1;s+=step){let u=s;if(!free(u))u+=4.2;if(u>b||!free(u))continue;const p=at(u,o*k);cover(id,p[0],p[1],-p[3]*k,p[2]*k,t==='L'?.086:.07)}}
  if(t==='D'&&e.len>30)for(let i=0;i<2;i++)manhole(e,lerp(a+5,b-5,H(i,2)),(H(i,3)-.5)*e.w*.62);
  if(t==='T'&&e.cls>1&&e.len>42){const s=lerp(a+7,b-7,.25+.5*H(4,4)),p=at(s,(h-1.55)*(H(5,5)<.5?1:-1));cover('hyd',p[0],p[1],p[2],p[3],.073,1,1,[1,1,1],.12)}
  // 止まる所の油のしみ、細かいひび
  if(e.cls>1)for(const end of[0,1]){const q=armOf(e,end);if(!(q.n.sig||q.minor)||e.oneway)continue;const two=e.w>=13,m=e.med/2,sd=e.r.sd[end]*(end?1:-1),L=two?[m+.25+(h-m-.6)/4,m+.25+(h-m-.6)*.75]:[(h+m)/2];L.forEach((o,i)=>{const v=e.stop[end]+2.4+H(i,end+6)*1.6;if(v>e.len*.45)return;const p=at(end?e.len-v:v,o*sd);cover('oil',p[0],p[1],p[2],p[3],.083,.62,1.35,[1,1,1],0,.25+.35*H(i,end+8))})}
  if((t==='L'||t==='D')&&e.cls>1)for(let i=0;i<2;i++)if(H(i,11)<.6){const p=at(lerp(a+3,b-3,H(i,12)),(H(i,13)<.5?1:-1)*h*(.42+.3*H(i,14)));cover('crk',p[0],p[1],p[2],p[3],.071,.7+.4*H(i,15),1+.7*H(i,16),[1,1,1],0,.3)}
  // 歩道の小さなふた
  if(e.sw>2)for(const k of[1,-1]){const st={T:17,L:15,D:26,S:22}[t];for(let s=a+3+H(k,20)*8;s<b;s+=st*(.7+.6*H(s,21))){const o=t==='T'?.72:t==='S'?.95:e.sw-.75,p=at(s,(h+o)*k);if(!free(s))continue;cover(t==='L'?'wL':'fr',p[0],p[1],p[2],p[3],PY+.009,t==='D'?1.5:1,t==='D'?1:1,t==='L'?[1.1,1.1,1.1]:[1,1,1],.25)}}}
/* さくらの木の下の花びら。歩道や車道の下には、かくれて出ない */
function petals(){for(const a of trees){if(treeKind(a)!==7||!TOWN[a[0]]||a[0]==='N'||a[0]==='B')continue;cur=a[0];const[,x,z,s]=a,h=hash2(x,z)*TAU;for(let i=0;i<7;i++){const q=hash2(x+i*1.3,z),w=hash2(z,x+i*2.1),r=i?s*(1.5+1.5*q):.2,b=h+i*TAU/6+w*.6,R=2.5+.9*w,X=x+cos(b)*r,Z=z+sin(b)*r;cover('petal',X,Z,sin(b*3+q*5),cos(b*3+q*5),.045+i*.0012,R,R,[1,1,1],0,.04)}}}
