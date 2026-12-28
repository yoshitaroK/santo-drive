/* ---------- 5. 車と人 ---------- */
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.35,3000);
const PAL={sedan:['#e9ebec','#1f2328','#8d959c','#23406e','#8e1f24','#c8cdd1','#5b6b5c'],kei:['#f4f1e6','#a9d0dc','#e8c9a0','#f0b9b4','#dfe3e5','#8fae7c','#2b2f36'],taxi:['#1c2450','#23603f','#1c2450','#e7a614'],cab:['#15171a','#15171a','#15171a','#2b2024'],suv:['#17191c','#eceeef','#6c7378','#33424f','#7a2024'],truck:['#2f6fb2','#e8842c','#3b8d5a','#d8dcdd'],bus:['#c3161c'],coach:['#e8ecef','#2c5f9e'],ktruck:['#eef0ee','#eceeec','#f1f1ee','#cdd6d8'],taxis:['#ffffff'],busc:['#ffffff'],moto:['#b3262a','#1f2328','#e8e6e0','#2f6fb2'],moto2:['#1f2328','#23603f','#8d959c'],tractor:['#c4281c'],planter:['#1f6fa8']};
const MIX={T:['sedan','kei','kei','taxi','taxi','truck','sedan','coach','suv'],L:['sedan','cab','cab','bus','bus','sedan','truck','suv','sedan'],D:['suv','suv','sedan','sedan','sedan','coach','truck','taxi'],N:['kei','kei','ktruck','ktruck','kei','sedan','ktruck','truck'],S:['sedan','sedan','suv','taxis','taxis','taxis','busc','moto','moto2','moto','sedan'],B:['suv','truck','suv','ktruck','truck','suv','sedan']};
const SIZE={hero:[3.9,1.7],sedan:[4.5,1.8],kei:[3.4,1.5],taxi:[4.4,1.7],cab:[4.5,1.8],suv:[4.8,2],truck:[5.4,1.9],bus:[9.6,2.5],coach:[10.4,2.5],ktruck:[3.4,1.48],taxis:[4.55,1.8],busc:[10.4,2.5],moto:[1.8,.8],moto2:[1.8,.8],tractor:[3.9,2],planter:[3.2,2.2]};
const NC=46,NCAP=90,fleet={},fleetF={},fleetA={},cars=[];
function makeFleet(){const one=(k,g,a)=>{const m=new T.InstancedMesh(g,M.car,NCAP);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(NCAP*3).fill(1),3);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage);if(!a&&!LO){m.spin=new T.InstancedBufferAttribute(new Float32Array(NCAP),1).setUsage(T.DynamicDrawUsage);g.setAttribute('iSpin',m.spin)}m.frustumCulled=false;m.count=0;if(a){m.layers.set(1);m.layers.enable(2);dynCast.push(m)}scene.add(m);return m};
  for(const k of[...Object.keys(WH),'taxis','moto','moto2',...Object.keys(FARM)]){const mk=()=>(FARM[k]?FARM[k]():k==='taxis'?taxiS2():k.slice(0,4)==='moto'?newMoto(k):newCar(k)).build();fleet[k]=one(k,mk());LO=1;const g=mk();LO=0;fleetF[k]=one(k,g);fleetA[k]=one(k,g,1)}
  for(let i=0;i<NC;i++)cars.push({i,on:false});
  blob=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:blobTex(),color:0,transparent:true,opacity:.62,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12}),NC+61);blob.frustumCulled=false;blob.renderOrder=8;scene.add(blob)
  beam=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:beamTex(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-14}),NC);beam.frustumCulled=false;beam.renderOrder=9;beam.visible=false;scene.add(beam)}
/* ほかの車のライトが道を照らす光（車の前に広がる、2つの山） */
const beamTex=()=>{const W=64,H=96,c=canvas(W,H),g=c.getContext('2d'),d=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=(y+.5)/H,b=abs((x+.5)/W*2-1),w=.26+.62*a,t=clamp(1-b/w,0,1),k=clamp(a/.10,0,1)*pow(1-a,1.7)*t*t*(3-2*t)*(.72+.5*exp(-pow((b-.10-.10*a)*7,2))),i=(y*W+x)*4;d.data[i]=255*min(1,k*1.25);d.data[i+1]=d.data[i]*.94;d.data[i+2]=d.data[i]*.84;d.data[i+3]=255}g.putImageData(d,0,0);return new T.CanvasTexture(c)};
let beam;
const blobTex=()=>{const S=64,c=canvas(S,S),g=c.getContext('2d'),d=g.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=max(0,abs((x+.5)/S*2-1)-.52)/.48,v=max(0,abs((y+.5)/S*2-1)-.62)/.38,r=clamp(1-hypot(u,v),0,1);d.data[(y*S+x)*4+3]=255*r*r*(3-2*r)}g.putImageData(d,0,0);return new T.CanvasTexture(c)};
let blob;const setBlob=(i,x,z,dx,dz,w,l)=>{mt.set(dz*w,0,dx*l,x,0,1,0,.1,-dx*w,0,dz*l,z,0,0,0,1);blob.setMatrixAt(i,mt)};

const sideE=e=>e.r.sd[0];
/* 街ごとの車と人の数（田舎は少なく、上海風は多い） */
let limT='T';const limZ=()=>TOWN[limT=zoneAt(me.x,me.z)||limT],carLim=()=>ride==='fight'?0:limZ().cars||38,pedMax=()=>ride==='fight'?0:limZ().peds||46;
function lane(e,dir,ln){const key=dir+'_'+ln;if(e.lanes[key])return e.lanes[key];
  const k=sideE(e),m=e.med/2,two=e.w>=13,lw=two?(e.w/2-m-.6)/2:0,o=e.oneway?0:k*(two?m+.25+lw*(ln+.5):e.w/4+.1),a=dir>0?e.tr[0]:e.len-e.tr[1],b=dir>0?e.len-e.stop[1]:e.stop[0];
  let p=e.poly.sub(min(a,b),max(a,b));if(dir<0)p=p.slice().reverse();const q=new Poly(p),r=[];
  for(let i=0;i<p.length;i++){const s=q.c[i],A=q.at(max(0,s-.05)),C=q.at(min(q.len,s+.05));let dx=A.dx+C.dx,dz=A.dz+C.dz;const l=hypot(dx,dz)||1;r.push([p[i][0]-dz/l*o,p[i][1]+dx/l*o])}
  const P=new Poly(r);P.kind='lane';P.e=e;P.dir=dir;P.ln=ln;P.arm=armOf(e,dir>0?1:0);P.vmax=e.ring?6:e.bridge?14:e.cls===3?11.5:8.5;return e.lanes[key]=P}
function link(A,Z){const a=A.at(A.len),b=Z.at(0.01),d=hypot(b.x-a.x,b.z-a.z),h=d*.42,p=[];for(let i=0;i<=10;i++){const t=i/10,u=1-t,c0=u*u*u,c1=3*u*u*t,c2=3*u*t*t,c3=t*t*t;p.push([c0*a.x+c1*(a.x+a.dx*h)+c2*(b.x-b.dx*h)+c3*b.x,c0*a.z+c1*(a.z+a.dz*h)+c2*(b.z-b.dz*h)+c3*b.z])}
  const P=new Poly(p);P.kind='turn';P.n=A.arm.n;P.turn=angDiff(atan2(b.dz,b.dx),atan2(a.dz,a.dx));P.vmax=abs(P.turn)>.4?5.2:9;return P}
function chooseNext(c){const L=c.path,n=L.arm.n,k=sideE(L.e),opt=[];let W=0;
  for(const a of n.arms){if(a.e===L.e||a.e.cls===1||a.e.r.nojam||(a.e.oneway&&a.end!==0))continue;const d=angDiff(a.ang,L.arm.ang+PI),near=d*k>.4,farT=d*k<-.4;
    if(L.e.w>=13&&!L.e.oneway){if(L.ln===0&&near)continue;if(L.ln===1&&farT)continue}
    let w=abs(d)<.4?3:1;if(c.type==='bus'||c.type==='coach'||c.type==='busc')w*=a.e.cls===3||a.e.ring?4:.4;if(L.e.ring)w=a.e.ring?1:1.2;opt.push([a,w]);W+=w}
  let nx;if(!opt.length)nx=lane(L.e,-L.dir,0);else{let r=rnd()*W,a=opt[0][0];for(const o of opt){r-=o[1];if(r<=0){a=o[0];break}}const e=a.e,d=angDiff(a.ang,L.arm.ang+PI);let ln=0;if(e.w>=13&&!e.oneway)ln=abs(d)<.4&&L.e.w>=13?L.ln:d*k>0?1:0;nx=lane(e,a.end?-1:1,ln)}
  c.next=nx;c.turn=link(L,nx)}
const q1={},q2={};
const carCol=h=>{const c=lin(h),l=c[0]*.3+c[1]*.6+c[2]*.1;return c.map(v=>clamp(lerp(l,v,.92)*.76,.006,.66))};
function placeCar(c,minD,maxD){const cand=[];for(const e of edges){if(e.cls===1||e.r.nojam||e.ring||e.len<24)continue;const p=e.poly.at(e.len/2,q1),d=hypot(p.x-me.x,p.z-me.z);if(d<maxD+30)cand.push(e)}
  if(!cand.length){c.on=false;return}
  for(let t=0;t<12;t++){const e=pick(cand),L=lane(e,rnd()<.5?1:-1,e.w>=13?floor(rnd()*2):0);if(L.len<12)continue;const s=rr(4,L.len-6),p=L.at(s,q1),d=hypot(p.x-me.x,p.z-me.z);if(d<minD||d>maxD)continue;let ok=true;for(const o of cars)if(o.on&&o!==c&&hypot(o.x-p.x,o.z-p.z)<13){ok=false;break}if(!ok)continue;
    c.on=true;c.pass=c.po=0;c.path=L;c.s=s;c.v=5;c.stuck=0;c.ghost=0;c.wait=0;c.hit=0;c.type=pick(MIX[TOWN[e.t]?e.t:e.t.slice(-1)]||MIX.T);if((c.type==='bus'||c.type==='coach'||c.type==='busc')&&e.w<9.5)c.type='sedan';c.off=c.type.startsWith('moto')?.75*sideE(e):0;c.col=carCol(pick(PAL[c.type]));c.len=SIZE[c.type][0];c.wid=SIZE[c.type][1];c.x=p.x;c.z=p.z;c.dx=p.dx;c.dz=p.dz;c.pers=rr(.85,1.12);chooseNext(c);return}
  c.on=false}
const crossing=[];
function stepCars(dt){for(const n of nodes)if(n.sig){n.tm-=dt;if(n.tm<=0){if(n.st==='g'){n.st='y';n.tm=Y_T}else if(n.st==='y'){n.st='x';n.tm=R_T}else{n.st='g';n.ph=(n.ph+1)%n.phases;n.tm=G_T}n.dirty=true}}
  const lim=carLim();for(const c of cars){if(!c.on){if(c.i<lim&&rnd()<dt)placeCar(c,75,210);continue}
    const pd=hypot(c.x-me.x,c.z-me.z);if(c.i>=lim&&pd>120){c.on=false;continue}if(pd>250||(pd>90&&c.stuck>14)){placeCar(c,95,220);continue}
    const L=c.path;let vt=L.vmax*c.pers,gap=99,npc=false,mine=false;const rem=L.len-c.s;
    if(L.kind==='lane'){if(c.turn.vmax<vt)vt=min(vt,sqrt(c.turn.vmax**2+2*2.6*max(0,rem)));
      const a=L.arm,st=sigOf(a);let stop=false;
      if(a.n.sig&&!L.e.oneway){if(st!=='g')stop=!(st==='y'&&rem<c.v*c.v/7);
        else if(abs(c.turn.turn)>.4&&c.turn.turn*sideE(L.e)<0&&c.wait<5)for(const o of cars)if(o.on&&o!==c&&o.path.kind==='lane'&&o.path.arm.n===a.n&&o.path.arm!==a&&o.path.arm.grp===a.grp&&o.v>2&&o.path.len-o.s<20){stop=true;break}}
      else if(a.minor&&c.wait<6){const R=a.tr+7;vt=min(vt,sqrt(9+2*2.6*max(0,rem)));if(rem<7){for(const o of cars)if(o.on&&o!==c&&(o.path.kind==='turn'?o.path.n===a.n:o.path.arm.n===a.n&&!o.path.arm.minor&&o.path.len-o.s<11)&&o.v>.5){stop=true;break}if(!stop&&hypot(me.x-a.n.x,me.z-a.n.z)<R&&abs(me.v)>1)stop=true}}
      if(stop){gap=min(gap,rem);if(rem<3)c.wait+=dt}else if(rem>10)c.wait=0}
    // 前方の車・人・自分の車を避ける
    const n=min(8,2+floor((c.v*c.v/6+3)/2.4));
    for(let i=0;i<n;i++){const ah=c.len/2+1+i*2.4;let s=c.s+ah,p;if(s<=L.len)p=L.at(s,q1);else{s-=L.len;const N=L.kind==='lane'?c.turn:c.next;p=s<=N.len?N.at(s,q1):L.kind==='lane'?c.next.at(min(s-N.len,c.next.len),q1):N.at(N.len,q1)}
      let hit=false;const sh=c.pass||c.po||0;if(sh){p.x-=p.dz*sh;p.z+=p.dx*sh} // よけて通るときは、ずらした先を見る
      if(c.ghost<=0)for(const o of cars){if(!o.on||o===c)continue;const ox=o.x-p.x,oz=o.z-p.z;if(ox*ox+oz*oz>64)continue;const f=ox*o.dx+oz*o.dz,l=ox*o.dz-oz*o.dx;if(abs(f)<o.len/2+.6&&abs(l)<o.wid/2+.95){hit=npc=true;break}}
      if(!hit){const H=ride==='car'?me:carAt,ox=p.x-H.x,oz=p.z-H.z,f=ox*H.fx+oz*H.fz,l=ox*H.fz-oz*H.fx;if(abs(f)<2.7&&abs(l)<1.95&&!(ride!=='car'&&c.pass))hit=mine=true}if(!hit&&ride==='walk'&&(me.x-p.x)**2+(me.z-p.z)**2<3.4)hit=true;
      if(!hit)for(const w of crossing)if((w.x-p.x)**2+(w.z-p.z)**2<3.4){hit=true;break}
      if(hit){gap=min(gap,i*2.4);break}}
    // 曲がった先で同じ車線に入る車どうしは、先に着くほうへゆずる
    if(L.kind==='turn'&&c.ghost<=0)for(const o of cars)if(o.on&&o!==c&&o.path.kind==='turn'&&o.next===c.next){const a=L.len-c.s,b=o.path.len-o.s;if(b<a||(b===a&&o.i<c.i)){const g=a-b-(o.len+c.len)/2;if(g<gap){gap=max(0,g);npc=true}}}
    if(ride!=='car'||c.po)passMine(c,mine&&gap<9);if(c.pass)vt=min(vt,abs(c.pass-c.po)>.7?2.6:5);
    if(c.hit>0){c.hit-=dt;gap=0}
    vt=min(vt,sqrt(2*3.2*max(0,gap-1.2)));if(gap<1.3)vt=0;
    c.bk=vt<c.v-.35||c.v<.25?.3:(c.bk||0)-dt;c.v+=clamp(vt-c.v,-9*dt,2.6*dt);if(c.v<.05)c.v=0;
    if(c.v<.3){c.stuck+=dt;if(npc&&c.stuck>7&&sigOf(L.arm||{n:{}})!=='r')c.ghost=2.5}else c.stuck=0;c.ghost-=dt;
    c.sp=((c.sp||0)+c.v*dt)%100;c.s+=c.v*dt;while(c.s>=c.path.len){c.s-=c.path.len;if(c.path.kind==='lane')c.path=c.turn;else{c.path=c.next;c.wait=0;chooseNext(c)}}
    // 前輪・後輪の2点から向きを出す
    const p=c.path.at(c.s,q1);let bx,bz;if(c.s>1.6){const b=c.path.at(c.s-1.6,q2);bx=b.x;bz=b.z}else{bx=c.x-c.dx*1.6;bz=c.z-c.dz*1.6}
    let dx=p.x-bx,dz=p.z-bz;const l=hypot(dx,dz);if(l>.2){const t=min(1,dt*9);dx=lerp(c.dx,dx/l,t);dz=lerp(c.dz,dz/l,t);const h=hypot(dx,dz)||1;c.dx=dx/h;c.dz=dz/h}{const g=(c.pass||0)-(c.po||0),o=c.off+(c.po=(c.po||0)+clamp(g,-dt*(.4+c.v*.55),dt*(.4+c.v*.55)));c.x=p.x-c.dz*o;c.z=p.z+c.dx*o}}}
/* 道に置いたままの自分の車を、後ろの車がよけて通る（少し待って、向こうから車が来ていなければ、道のまん中の側へふくらむ） */
function passMine(c,mine){const H=carAt,f=(H.x-c.x)*c.dx+(H.z-c.z)*c.dz;if(c.pass){if(ride==='car'||f<-(c.len/2+2.6)||f>30)c.pass=0;return}
  if(ride==='car'||!mine||c.v>.6||c.stuck<1.5)return;const L=c.path,k=sideE(L.e||c.next.e),lat=(H.x-c.x)*-c.dz+(H.z-c.z)*c.dx+(c.po||0);
  if(c.stuck<9)for(const o of cars)if(o.on&&o!==c&&o.v>1&&o.dx*c.dx+o.dz*c.dz<-.5){const a=(o.x-c.x)*c.dx+(o.z-c.z)*c.dz,b=(o.x-c.x)*-c.dz+(o.z-c.z)*c.dx;if(a>-2&&a<26&&abs(b)<7)return}
  c.pass=lat-k*(.95+c.wid/2+.45);if(abs(c.pass)<.3)c.pass=-k*.3}
const mt=new T.Matrix4(),vw=V3();
function drawCars(){let nb=0;{const H=ride==='car'?me:carAt;const no=ride==='ship'||ride==='fight';setBlob(nb++,H.x,H.z,H.fx,H.fz,no?0:2.7,no?0:5.1)}const A3=[fleet,fleetF,fleetA];for(const F of A3)for(const k in F)F[k].count=0;const cp=camera.position;camera.getWorldDirection(vw);const put=c=>{const X=c.x-cp.x,Z=c.z-cp.z,d=hypot(X,Z),f=X*vw.x+Z*vw.z>-9;const y=c.y??.06,P=c.path,tn=!P?0:P.kind==='turn'?P.turn:P.len-c.s<34&&c.turn?c.turn.turn:0,bl=tn>.4?4:tn<-.4?2:0;mt.set(c.dz,0,c.dx,c.x,0,1,0,y,-c.dx,0,c.dz,c.z,0,0,0,1);for(const F of[f?(d<30?fleet:fleetF):null,f||d<44?fleetA:null]){if(!F)continue;const m=F[c.type];if(m.count>=NCAP)continue;const i=m.count++;m.setMatrixAt(i,mt);m.instanceColor.setXYZ(i,c.col[0]+(c.bk>0?2:0),c.col[1]+(c.path?2:0),c.col[2]+bl);if(m.spin)m.spin.setX(i,c.sp||0)}if(!(c.y<-.1))setBlob(nb++,c.x,c.z,c.dx,c.dz,c.wid*1.55,c.len*1.3)};for(const c of cars)if(c.on)put(c);
  {const k=U.uHead.value;let n=0;if(k>.02)for(const c of cars)if(c.on&&(c.y??0)>-.1){const X=c.x-cp.x,Z=c.z-cp.z;if(X*X+Z*Z>16900||X*vw.x+Z*vw.z<-16)continue;const l=c.wid<1?9:15,e=c.len/2+l/2-.4,w=c.wid<1?4.5:8;mt.set(c.dz*w,0,c.dx*l,c.x+c.dx*e,0,1,0,.1,-c.dx*w,0,c.dz*l,c.z+c.dz*e,0,0,0,1);beam.setMatrixAt(n++,mt)}beam.count=n;beam.visible=n>0;beam.instanceMatrix.needsUpdate=true;beam.material.color.setScalar(.20*k)}
  for(const c of parked)if(nb<NC+60&&hypot(c.x-cp.x,c.z-cp.z)<150)put(c)
  blob.count=nb;blob.instanceMatrix.needsUpdate=true;
  for(const F of A3)for(const k in F){const m=F[k];m.visible=m.userData.on=m.count>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;if(m.spin)m.spin.needsUpdate=true}}

/* 歩行者 */
const NP=60,peds=[];let pedM=[];
/* 歩く人：CC0の人体データから作った歩行アニメーション（頂点の位置を画像にして送る） */
function makePeds(){const D=window.PEDS;for(let i=0;i<NP;i++)peds.push({i,on:false,ph:rnd()*6,h:rr(.95,1.05),j:rr(-.6,.6),ox:0,oz:0,y:.17,kd:D?i%D.k.length:0});if(!D)return;
  const rd=new Rd(unpack(D.data,D.size));
  D.k.forEach((K,kd)=>{const{v,t,f,w}=K,P=new Float32Array(v*f*4),N=new Float32Array(v*f*4),uv=new Float32Array(v*2),I=rd.ix(t*3),W=rd.ix(v),id=new Float32Array(v),raw=new Int16Array(w*f*3);
    for(let j=0;j<2;j++){const a=rd.d16(v);for(let i=0;i<v;i++)uv[i*2+j]=a[i]/16383}for(let i=0;i<v;i++)id[i]=i;
    for(let k=0;k<f;k++)for(let j=0;j<3;j++){const a=rd.d16(w);for(let i=0;i<w;i++){const q=(k*w+i)*3+j,u=w*3;raw[q]=a[i]+(k>1?2*raw[q-u]-raw[q-2*u]:k?raw[q-u]:0)}}   // 前の2コマから先を読んだずれ
    for(let k=0;k<f;k++){const n=new Float32Array(w*3),R=(i,j)=>raw[(k*w+i)*3+j]/16000;for(let i=0;i<t;i++){const a=W[I[i*3]],b=W[I[i*3+1]],c=W[I[i*3+2]],ux=R(b,0)-R(a,0),uy=R(b,1)-R(a,1),uz=R(b,2)-R(a,2),vx=R(c,0)-R(a,0),vy=R(c,1)-R(a,1),vz=R(c,2)-R(a,2),x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,b,c]){n[q*3]+=x;n[q*3+1]+=y;n[q*3+2]+=z}}
      for(let i=0;i<v;i++){const q=W[i],l=hypot(n[q*3],n[q*3+1],n[q*3+2])||1,e=(k*v+i)*4;for(let j=0;j<3;j++){P[e+j]=R(q,j);N[e+j]=n[q*3+j]/l}P[e+3]=N[e+3]=1}}
    const dt=a=>{const x=new T.DataTexture(a,v,f,T.RGBAFormat,T.FloatType);x.minFilter=x.magFilter=T.NearestFilter;x.generateMipmaps=false;x.needsUpdate=true;return x},g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(P.slice(0,v*4).filter((_,i)=>i%4<3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(v*3).fill(1),3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('aEm',new T.BufferAttribute(new Float32Array(v),1));g.setAttribute('aTint',new T.BufferAttribute(new Float32Array(v),1));g.setAttribute('aId',new T.BufferAttribute(id,1));g.setIndex(new T.BufferAttribute(I,1));
    const n=peds.filter(p=>p.kd===kd).length,ph=new T.InstancedBufferAttribute(new Float32Array(n),1);ph.setUsage(T.DynamicDrawUsage);g.setAttribute('iPh',ph);const un={tPos:{value:dt(P)},tNor:{value:dt(N)},uVat:{value:V4(v,f,f-1,0)}};
    const m=new T.InstancedMesh(g,mat('ped',[IMG.ped],{PED:1,TWOSIDE:1},{side:T.DoubleSide,u:un}),n);m.frustumCulled=false;m.count=0;m.userData.dm=depthPed(un);m.layers.enable(1);m.layers.enable(2);dynCast.push(m);scene.add(m);pedM.push({m,ph})})}
const walkO=(e,p)=>e.w/2+(e.sw?e.sw*.58+p.j*min(1,e.sw*.3):-1.15);   // 歩道のない路地では、はみ出した家の壁に当たらない所を歩く
function placePed(p,minD,maxD){for(let t=0;t<14;t++){const e=pick(edges);if(!TOWN[e.t]||e.ring||e.len<20)continue;const s=rr(e.tr[0]+2.3,e.len-e.tr[1]-2.3),k=rnd()<.5?1:-1,q=e.poly.at(s,q1),o=walkO(e,p)*k,x=q.x-q.dz*o,z=q.z+q.dx*o,d=hypot(x-me.x,z-me.z);if(d<minD||d>maxD)continue;Object.assign(p,{on:true,e,s,k,dir:rnd()<.5?1:-1,v:rr(1.05,1.6),mode:0,x,z,ox:0,oz:0,w:0,hx:0,hz:1});return}p.on=false}
/* 曲がり角：いま歩いている線と、つぎの道の線が交わる所を通る（まっすぐ結ぶと、角の建物の中を通ってしまう） */
function cornerP(p,b,e,lim,x,z){const q=e.poly.at(lim,q1),ax=q.dx*p.dir,az=q.dz*p.dir,u=b.e.poly.at(b.s,q2),bx=u.dx,bz=u.dz,c=ax*bz-az*bx;b.via=false;if(abs(c)<.35)return;const t=((b.X-x)*bz-(b.Z-z)*bx)/c,X=x+ax*t,Z=z+az*t;if(t>.3&&t<16&&hypot(b.X-X,b.Z-Z)<16){b.via=true;b.vx=X;b.vz=Z}}
/* よける動き。建物の中へは入らない（車とぶつかりそうな時だけは、かまわずよける） */
const inWall=(x,z)=>{for(const b of near(x,z)){if(b.w<1.2||b.d<1.2)continue;const dx=x-b.x,dz=z-b.z;if(abs(dx*b.c-dz*b.s)<b.w+.22&&abs(dx*b.s+dz*b.c)<b.d+.22)return true}return false};
function pushP(p,x,z,soft){p.ox+=x;p.oz+=z;if(soft&&inWall(p.x+p.ox,p.z+p.oz)){p.ox-=x;p.oz-=z}}
function stepPeds(dt){crossing.length=0;const lim=pedMax();for(const p of peds){if(!p.on){if(p.i<lim&&rnd()<dt*2)placePed(p,45,115);continue}const D=hypot(p.x-me.x,p.z-me.z);if(p.i>=lim&&D>70){p.on=false;continue}if(D>130){placePed(p,60,120);continue}
    let tx=p.x,tz=p.z,mv=p.v;const e=p.e;
    if(p.mode===0){const end=p.dir>0?1:0,lim=end?e.len-e.tr[1]-2.3:e.tr[0]+2.3;p.s+=p.dir*p.v*dt;
      if((p.s-lim)*p.dir>=0){p.s=lim;const a=armOf(e,end),o=walkO(e,p)*p.k,q=e.poly.at(lim,q1),x=q.x-q.dz*o,z=q.z+q.dx*o;p.x=x;p.z=z;
        const r=rnd();if(e.cw[end]&&r<.5){p.mode=2;p.w=0}else{let best=null,bd=15;if(r<.93)for(const b of a.n.arms){if(b===a||b.e.ring||b.e.bridge)continue;for(const k of[1,-1]){const s=b.end?b.e.len-b.tr-2.3:b.tr+2.3,u=b.e.poly.at(s,q2),oo=walkO(b.e,p)*k,X=u.x-u.dz*oo,Z=u.z+u.dx*oo,d=hypot(X-x,Z-z);if(d<bd&&d>.1){bd=d;best={e:b.e,k,s,dir:b.end?-1:1,X,Z}}}}
          if(best){p.mode=1;p.to=best;cornerP(p,best,e,lim,x,z)}else p.dir*=-1}}
      else{const q=e.poly.at(p.s,q1),o=walkO(e,p)*p.k;tx=q.x-q.dz*o;tz=q.z+q.dx*o}}
    else if(p.mode===1){const b=p.to;if(b.via){const d=hypot(b.vx-p.x,b.vz-p.z);if(d<.25)b.via=false;else{tx=p.x+(b.vx-p.x)/d*p.v*dt;tz=p.z+(b.vz-p.z)/d*p.v*dt}}const d=hypot(b.X-p.x,b.Z-p.z);if(b.via);else if(d<.25){Object.assign(p,{e:b.e,k:b.k,s:b.s,dir:b.dir,mode:0})}else{tx=p.x+(b.X-p.x)/d*p.v*dt;tz=p.z+(b.Z-p.z)/d*p.v*dt}}
    else if(p.mode===2){const a=armOf(e,p.dir>0?1:0);mv=0;p.w+=dt;const go=a.n.sig?(sigOf(a)==='r'&&a.n.st==='g'&&a.n.tm>5.5):p.w>1&&rnd()<dt;if(go){p.mode=3;const q=e.poly.at(p.s,q1),o=-walkO(e,p)*p.k;p.to={X:q.x-q.dz*o,Z:q.z+q.dx*o}}else if(p.w>26){p.mode=0;p.dir*=-1}}
    else{const b=p.to,d=hypot(b.X-p.x,b.Z-p.z),v=p.v*1.25;crossing.push(p);if(d<.25){p.k*=-1;p.mode=0;if(rnd()<.5||!0)p.dir*=-1}else{tx=p.x+(b.X-p.x)/d*v*dt;tz=p.z+(b.Z-p.z)/d*v*dt}}
    const hx=tx-p.x,hz=tz-p.z,l=hypot(hx,hz);if(l>1e-4){const t=min(1,dt*8);p.hx=lerp(p.hx,hx/l,t);p.hz=lerp(p.hz,hz/l,t)}p.x=tx;p.z=tz;if(mv)p.ph+=dt*mv*4.6;
    // 車が近づいたら横へよける
    const H=ride==='car'?me:carAt,rx=p.x+p.ox-H.x,rz=p.z+p.oz-H.z,f=rx*H.fx+rz*H.fz,s=rx*-H.fz+rz*H.fx,ah=f*sign1(H.v);
    if(ride==='walk'){const x=p.x+p.ox-me.x,z=p.z+p.oz-me.z,d=hypot(x,z);if(d<1&&d>.01){const u=dt*(1.2+me.v*.5)*(1-d)*2;pushP(p,x/d*u,z/d*u,d>.55)}}
    if(ah>-2.4&&ah<2.8+abs(H.v)*.55&&abs(s)<1.75){const u=(s>=0?1:-1)*dt*(4+abs(H.v)*1.1);pushP(p,-H.fz*u,H.fx*u,abs(s)>1.05);p.ph+=dt*9}else if(H===me?D>5:hypot(rx,rz)>5&&D>1.6){p.ox*=1-dt*.8;p.oz*=1-dt*.8}}}
const sign1=v=>v<-.2?-1:1;
function drawPeds(){for(const k of pedM)k.m.count=0;const cp=camera.position;for(let ps=0;ps<2;ps++){for(const p of peds){if(!p.on||!pedM.length)continue;const X=p.x-cp.x,Z=p.z-cp.z,d=hypot(X,Z),nr=d<26;if(nr!==!ps||(d>6&&X*vw.x+Z*vw.z<(nr?-12:0)))continue;const K=pedM[p.kd],j=K.m.count++;const l=hypot(p.hx,p.hz)||1,a=p.hx/l*p.h,b=p.hz/l*p.h,ty=p.mode===3||(p.mode===0&&!p.e.sw)?.07:.17;p.y+=(ty-p.y)*.12;mt.set(b,0,a,p.x+p.ox,0,p.h,0,p.y,-a,0,b,p.z+p.oz,0,0,0,1);K.m.setMatrixAt(j,mt);K.ph.setX(j,p.mode===2?-1:p.ph)}if(!ps)for(const k of pedM)k.n1=k.m.count}for(const k of pedM)k.n2=k.m.count;
  for(const k of pedM){k.m.visible=k.m.userData.on=k.m.count>0;k.m.instanceMatrix.needsUpdate=true;k.ph.needsUpdate=true}}
