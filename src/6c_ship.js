/* ---------- 6c. 船 ----------
   車を1台のせて走る小さなフェリー。船に乗っている間は me が船になる。船の中の場所は x=左(＋)右(−)、y=水面から、z=前(＋) */
const SEA=-2.7,SHIP={half:13,dk:2.72,car:-7.7,off:[-9.5,-4.7,0,4.7,9.5],r:3.5};
let shipG=null,rampM,wakeM,shipT=0,shipK='T',leaveK=null,rampA=0,seaWarn=0,shipHold=0,seaGood={x:0,z:0,h:0};
const berth=(p,o=0)=>{const q=p.P(0,p.D+14.6+o);return{x:q[0],z:q[2],h:p.h}},portName=k=>PORTS[k].name;
const nearPort=(x,z)=>{let k=portList[0],bd=1e9;for(const i of portList){const q=berth(PORTS[i]),d=hypot(q.x-x,q.z-z);if(d<bd){bd=d;k=i}}return[k,bd]};

/* --- 海の壁：島の岸、橋、平野の岸、柱、港。船だけが使う --- */
const SEAC=32,seaH=new Map();
function seaSolid(x,z,w,d,r=0){const o={x,z,w:w/2,d:d/2,c:cos(r),s:sin(r)},R=hypot(w,d)/2+5;for(let i=floor((x-R)/SEAC);i<=floor((x+R)/SEAC);i++)for(let j=floor((z-R)/SEAC);j<=floor((z+R)/SEAC);j++){const k=i*4096+j;let l=seaH.get(k);if(!l)seaH.set(k,l=[]);l.push(o)}return o}
const seaNear=(x,z)=>seaH.get(floor(x/SEAC)*4096+floor(z/SEAC))||[];
const ringR=(x,z)=>{const a=atan2(z-FAR.z,x-FAR.x);return FAR.r-10+40*sin(a*7)+25*sin(a*17)},ringD=(x,z)=>hypot(x-FAR.x,z-FAR.z)-ringR(x,z)+58; // ＋なら海の外れ
const onLand=(x,z)=>{for(const k in TOWN){const t=TOWN[k];if(x>=t.x0&&x<=t.x1&&z>=t.z0&&z<=t.z1&&t.slabs.some(s=>inPoly(s,x,z)))return true}return false};
function seaWalls(){
  for(const k in TOWN)for(const sl of TOWN[k].slabs)for(let i=0;i<sl.length;i++){const a=sl[i],b=sl[(i+1)%sl.length],L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)continue;let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(!inPoly(sl,mx+nx*1.5,mz+nz*1.5)){nx=-nx;nz=-nz}seaSolid(mx+nx*3,mz+nz*3,L,6,atan2(-(b[1]-a[1]),b[0]-a[0]))}
  for(const e of edges)if(e.bridge||e.r.rb){const W=e.w/2+e.sw+.6,p=e.poly.p;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=hypot(b[0]-a[0],b[1]-a[1]);seaSolid((a[0]+b[0])/2,(a[1]+b[1])/2,W*2,L+1,atan2(b[0]-a[0],b[1]-a[1]))}}
  // 新潟風のまわりの平野（田んぼの1枚ずつ。farPlain と同じ決め方）
  const ins=(x,z)=>inPoly(PLAIN,x,z)&&!(x>-191&&x<191&&z>589&&z<961);
  for(let i=-24;i<28;i++)for(let j=0;j<12;j++){const x0=-190+i*54,x1=x0+54,z0=570+j*98,z1=z0+98;let a=x0+1.1,b=x1-1.1,c=z0+2.2,d=z1-2.2;const mx=(x0+x1)/2,mz=(z0+z1)/2;if(mx<-163&&x1>-190.5&&z0<962)b=min(b,-190.6);if(mz>940&&z0<960.5&&x1>-190&&x0<190)c=max(c,960.8);if(z0<960&&x0<190&&x1>-190&&!(mx<-163)&&!(z1>1000))continue;if(b-a<4||d-c<6)continue;if(!ins((a+b)/2,(c+d)/2)&&!ins(a+3,d-3)&&!ins(b-3,d-3))continue;seaSolid((a+b)/2,(c+d)/2+1,b-a+4,d-c+5)}
  // 高架道路の柱
  for(let z=-1000;z<140;z+=50)seaSolid(75,z,3,3);for(let s=22;s<VIA.len-60;s+=44){const q=VIA.at(s);if(q.x>462&&q.x<912)continue;seaSolid(q.x,q.z,3,3)}seaSolid(625,440,3,3);
  for(const[x,z,l]of[[598,304,24],[655,410,22],[598,486,18]])seaSolid(x,z,17,l+1);   // 上海風の川の遊覧船（岸とのすき間もふさぐ）
  for(const k of portList){const{P,a0,a1,D,pa,PL,h}=PORTS[k],q=P((a0+a1)/2,D/2),v=P(pa,D+PL/2);seaSolid(q[0],q[2],a1-a0+.8,D+.6,h);seaSolid(v[0],v[2],6,PL+.6,h);if(PORTS[k].st==='D'||PORTS[k].st==='N'){const w=P(k==='D'?22:19,D+4);seaSolid(w[0],w[2],k==='D'?20:19,11,h);if(k==='N'){const u=P(-20,D+3),t=P(-31,11);seaSolid(u[0],u[2],11,4.5,h);seaSolid(t[0],t[2],9,30,h)}}}}

/* --- 船の形 --- */
function shipGeo(){const p=new Geo(),c=new Geo(),W=lin('#f2f4f3'),NV=lin('#17427e'),RD=lin('#93281f'),DK=lin('#4d6f62'),GY=lin('#c3c9cb'),OR=lin('#e8662a'),GL=[.05,.036,.018],S=[[-13,3.35,3.0],[-12,3.8,3.5],[-6,4,3.85],[3,4,3.85],[7,3.82,3.4],[10,3.2,2.4],[12,2.5,1.4],[13,2.15,.9]];
  const hw=(q,y)=>y<=0?q[2]:lerp(q[2],q[1],min(1,y/2.3)),sd=(G,s,A,C,xa0,xa1,xb0,xb1,y0,y1,k,e,m)=>s>0?G.quad([xb0,y0,C],[xa0,y0,A],[xa1,y1,A],[xb1,y1,C],k,0,e,m):G.quad([-xa0,y0,A],[-xb0,y0,C],[-xb1,y1,C],[-xa1,y1,A],k,0,e,m);
  for(let i=1;i<S.length;i++){const A=S[i-1],C=S[i];for(const s of[1,-1]){for(const[y0,y1,k]of[[-1,.28,RD],[.28,1.55,NV],[1.55,1.72,W],[1.72,3.72,W]])sd(c,s,A[0],C[0],hw(A,y0),hw(A,y1),hw(C,y0),hw(C,y1),y0,y1,k,0,1);
      // 内がわの壁と手すり
      const a=A[1]-.13,b=C[1]-.13;sd(p,-s,A[0],C[0],-a,-a,-b,-b,2.72,3.72,W);s>0?p.quad([a,3.72,C[0]],[b+.13,3.72,C[0]],[a+.13,3.72,A[0]],[a,3.72,A[0]],GY):p.quad([-b-.13,3.72,C[0]],[-b,3.72,C[0]],[-a,3.72,A[0]],[-a-.13,3.72,A[0]],GY);p.beam([s*(A[1]-.06),4.05,A[0]],[s*(C[1]-.06),4.05,C[0]],.07,GY);p.beam([s*(C[1]-.06),3.7,C[0]],[s*(C[1]-.06),4.05,C[0]],.06,GY)}
    p.quad([-C[1],2.72,C[0]],[C[1],2.72,C[0]],[A[1],2.72,A[0]],[-A[1],2.72,A[0]],DK)}
  {const b=S[0],f=S[S.length-1];for(const[y0,y1,k]of[[-1,.28,RD],[.28,1.55,NV],[1.55,2.72,W]]){c.quad([hw(b,y0),y0,-13],[-hw(b,y0),y0,-13],[-hw(b,y1),y1,-13],[hw(b,y1),y1,-13],k,0,0,1);c.quad([-hw(f,y0),y0,13],[hw(f,y0),y0,13],[hw(f,y1),y1,13],[-hw(f,y1),y1,13],k,0,0,1)}}
  p.box(0,2.72,12.86,4.2,1.7,.2,0,W);for(const x of[-1.4,0,1.4])p.box(x,2.8,12.98,.12,1.5,.06,0,GY); // 前のとびら（上がったまま）
  // 甲板の線
  for(const s of[-1,1])p.box(s*1.75,2.725,0,.12,.012,22,0,YEL);for(let i=0;i<5;i++)for(const z of[-11.4,10.4])p.box(-1.4+i*.7,2.725,z,.35,.012,.7,0,i%2?YEL:lin('#23272a'));
  // 両わきの箱と柱、上の甲板
  for(const s of[-1,1]){p.box(s*3.42,2.72,.4,.95,2.5,8.6,0,W,{ao:.85});for(const z of[-2.4,-.4,1.6,3.4])p.box(s*2.93,3.2,z,.04,1.5,.8,0,lin('#dfe5e6'));for(const z of[-5.6,6.4])p.box(s*3.6,2.72,z,.22,2.5,.22,0,W)}
  p.box(0,5.2,.4,8.1,.2,13,0,W,{b:1});c.box(0,5.18,.4,8.16,.12,13.06,0,NV,{m:1});for(const z of[-4.4,-1,2.4,5.4])p.box(0,5.1,z,2.6,.08,.22,0,lin('#fff3d8'),{e:1.7,b:1});
  // 客室
  c.box(0,5.4,-.2,6.1,2.1,7.6,0,W,{m:1});p.box(0,6.05,-.2,6.16,.95,7,0,GL,{e:4.4});p.box(0,6.05,-.2,5.4,.95,7.66,0,GL,{e:4.4});for(let i=0;i<=7;i++)p.box(0,6.0,-3.7+i,6.2,1.05,.14,0,W);for(let i=0;i<=5;i++)p.box(-2.7+i*1.08,6.0,-.2,.14,1.05,7.7,0,W);p.box(0,7.5,-.2,6.7,.14,8.3,0,lin('#dfe4e4'),{b:1});p.box(0,7.36,-.2,6.74,.13,8.34,0,NV);
  // 操舵室
  c.box(0,7.6,1.9,4.7,1.85,3,0,W,{m:1});p.box(0,8.15,1.9,4.76,.86,2.7,0,GL,{e:2.6});p.box(0,8.1,1.92,4.3,.95,3.05,0,GL,{e:2.6});for(let i=0;i<=4;i++)p.box(-2.15+i*1.075,8.08,1.92,.1,1,3.1,0,W);for(let i=0;i<=2;i++)p.box(0,8.08,.55+i*1.35,4.8,1,.12,0,W);p.box(0,9.4,1.95,5.2,.13,3.5,0,NV,{b:1});
  // マスト、レーダー、えんとつ
  p.cyl(0,9.5,1.1,.07,.05,.35,GY,6);p.box(0,9.62,1.1,1.5,.1,.16,0,W);p.box(0,9.77,1.1,.2,.18,.2,0,lin('#fff4d8'),{e:2.4});for(const s of[-1,1]){p.box(s*1.75,7.6,-2.6,1,1.5,1.3,0,NV);p.box(s*1.75,8.5,-2.6,1.04,.3,1.34,0,W);p.box(s*1.75,9.1,-2.6,.6,.2,.8,0,lin('#1b1f22'))}
  // 上の甲板の手すり、うきわ、いかだ、いす
  for(const s of[-1,1]){for(const y of[5.85,6.3])p.beam([s*3.95,y,-6],[s*3.95,y,6.8],.05,GY);for(let i=0;i<=8;i++)p.box(s*3.95,5.4,-6+i*1.6,.05,.92,.05,0,GY);for(const z of[-4.8,5.4])p.cyl(s*3.55,5.4,z,.3,.3,.9,W,10);for(const z of[-3.2,3])p.geom(new T.TorusGeometry(.36,.1,6,12),new T.Matrix4().makeRotationY(PI/2).setPosition(s*4.0,5.95,z),OR)}
  for(const z of[-6,6.8]){for(const y of[5.85,6.3])p.beam([-3.95,y,z],[3.95,y,z],.05,GY);for(let i=1;i<5;i++)p.box(-3.95+i*1.58,5.4,z,.05,.92,.05,0,GY)}for(const x of[-1.6,1.6])p.box(x,5.4,-5,2,.42,.5,0,lin('#3a78a8'));p.box(0,5.4,5.4,3,.42,.5,0,lin('#3a78a8'));
  // 航海灯：左が赤、右が緑
  p.box(2.45,8.7,3.2,.18,.3,.3,0,lin('#ff2a1a'),{e:3,b:1});p.box(-2.45,8.7,3.2,.18,.3,.3,0,lin('#2aff6a'),{e:3,b:1});p.box(0,4.2,-5.72,.3,.2,.1,0,lin('#ffffff'),{e:1.6});
  // 船首の錨、ひっかき柱
  for(const s of[-1,1]){p.box(s*3.0,1.9,10.2,.1,.7,.5,.4*s,lin('#23272a'));for(const z of[-11.6,8.6])p.cyl(s*3.2,2.72,z,.13,.13,.5,lin('#2d3236'),8)}
  const n=new Geo();for(const s of[1,-1]){const z0=s>0?9.6:6.2,z1=s>0?6.2:9.6,x=z=>(z>7?lerp(3.82,3.2,(z-7)/3):3.95)+.03;n.quad([s*x(z0),2.75,z0],[s*x(z1),2.75,z1],[s*x(z1),3.4,z1],[s*x(z0),3.4,z0],[.13,.13,.13],SG.maru)}n.quad([1.7,1.75,-13.03],[-1.7,1.75,-13.03],[-1.7,2.4,-13.03],[1.7,2.4,-13.03],[.13,.13,.13],SG.maru);
  return[c,p,n]}
const shipGlow=[[2.6,8.85,3.3,5,'#ff2a1a'],[-2.6,8.85,3.3,5,'#22ff66'],[0,9.95,1.1,7,'#fff2d0'],[0,4.4,-5.8,4,'#ffffff'],[0,4.9,-4.4,7,'#ffdca0'],[0,4.9,5.4,7,'#ffdca0'],[3.4,6.5,0,8,'#ffc98a'],[-3.4,6.5,0,8,'#ffc98a']];
const npcB=[];let npcM=null;
function makeShip(){if(shipG||!portList.length)return;shipG=new T.Group();shipG.rotation.order='YXZ';const[c,p,n]=shipGeo(),add=(g,m,cast)=>{const o=new T.Mesh(g.build?g.build():g,m);if(cast){o.layers.enable(2);dynCast.push(o)}shipG.add(o);return o};add(c,M.car,1);add(p,M.prop,1);add(n,M.port);
  {const g=new Geo();g.box(0,0,-1.3,5.6,.14,2.6,0,lin('#aeb5b8'),{b:1});for(let i=0;i<5;i++)g.box(0,.14,-.3-i*.5,5.2,.04,.1,0,lin('#6d7478'));for(const s of[-1,1])g.box(s*2.7,.1,-1.3,.14,.25,2.6,0,YEL);rampM=add(g,M.prop);rampM.position.set(0,2.6,-13)}
  {const g=new T.BufferGeometry(),P=[],C=[],Z=[];for(const a of shipGlow){const k=lin(a[4]);P.push(a[0],a[1],a[2]);C.push(...k);Z.push(a[3])}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('s',new T.Float32BufferAttribute(Z,1));const o=new T.Points(g,glowM);o.frustumCulled=false;o.renderOrder=20;shipG.add(o)}
  {const o=new T.Mesh(new T.PlaneGeometry(13,33).rotateX(-PI/2),new T.MeshBasicMaterial({map:softTex(),color:0x000000,transparent:true,opacity:.55,depthWrite:false}));o.position.y=.05;o.renderOrder=6;shipG.add(o)}
  scene.add(shipG);makeWake();
  // 沖を行く小さな漁船（1回の描画でまとめて）
  {const g=new Geo();boatGeo(g,(x,y,z)=>[x,y,z],11,'#2a6f9e',0);npcM=new T.InstancedMesh(g.build(),M.prop,9);npcM.frustumCulled=false;npcM.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(npcM);
    for(const[x,z,a,b,s]of[[-420,300,120,60,3],[-700,60,60,170,4],[-690,-380,130,60,3.5],[-430,-560,90,50,4.5],[480,-560,110,60,4],[800,-330,90,150,4],[960,60,70,130,3.5],[1020,430,60,150,4],[860,760,150,70,3]])npcB.push({x,z,a,b,s,p:x*.7+z})}}
/* --- 航跡と船首の波：うしろへ流れて広がり、消えていく帯 --- */
const WN=54,wk=[];
function makeWake(){const g=new T.BufferGeometry(),I=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(WN*6*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('q',new T.BufferAttribute(new Float32Array(WN*6*2),2).setUsage(T.DynamicDrawUsage));for(let r=0;r<3;r++)for(let i=1;i<WN;i++){const a=(r*WN+i-1)*2,b=a+2;I.push(a,a+1,b+1,a,b+1,b)}g.setIndex(I);
  const m=new T.ShaderMaterial({uniforms:{...U},transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12,vertexShader:'attribute vec2 q;varying vec2 k;varying vec3 w;void main(){w=position;k=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:COMMON+'varying vec2 k;varying vec3 w;void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;float n=texture2D(uNoise,w.xz*.045+uTime*vec2(.004,-.003)).r,m=texture2D(uNoise,w.xz*.19-uTime*vec2(.006,.004)).r,e=1.-abs(k.x);float a=k.y*smoothstep(0.,.45,e)*smoothstep(.62,1.05,n*.55+m*.62+k.y*.42);vec3 c=(shI(vec3(0.,1.,0.))+uSunC*max(uSunD.y,0.))*.27+uGlow*uNight*.02+lampL(vec3(w.x,.3,w.z),vec3(0.,1.,0.))*.5;gl_FragColor=vec4(fogIt(c,w,D,-v),clamp(a,0.,.92));}'});
  wakeM=new T.Mesh(g,m);wakeM.frustumCulled=false;wakeM.renderOrder=7;wakeM.visible=false;scene.add(wakeM)}
function stepWake(dt){const v=max(0,me.v),L=wk[0];for(const s of wk)s.t+=dt;if(!L||hypot(L.x-me.x,L.z-me.z)>2.4){wk.unshift({x:me.x,z:me.z,fx:me.fx,fz:me.fz,t:0,v});if(wk.length>WN)wk.length=WN}
  const P=wakeM.geometry.attributes.position,Q=wakeM.geometry.attributes.q,put=(r,i,x,z,nx,nz,w,a)=>{const o=(r*WN+i)*2;P.setXYZ(o,x-nx*w,SEA+.06,z-nz*w);P.setXYZ(o+1,x+nx*w,SEA+.06,z+nz*w);Q.setXY(o,-1,a);Q.setXY(o+1,1,a)};
  for(let i=0;i<WN;i++){const s=i?wk[min(i-1,wk.length-1)]:{x:me.x,z:me.z,fx:me.fx,fz:me.fz,t:0,v},end=i-1>=wk.length-1?0:1,nx=-s.fz,nz=s.fx,k=min(1,s.v/9),age=s.t;
    put(0,i,s.x-s.fx*11,s.z-s.fz*11,nx,nz,2.6+min(5.5,age*.62),end*k*exp(-age*.16)*(1-i/WN));
    for(const d of[1,-1]){const o=d*(1.5+min(17,age*2.3+max(0,min(1,age*2))*1.7)),f=11.6-min(4,age*3);put(d>0?1:2,i,s.x+s.fx*f+nx*o,s.z+s.fz*f+nz*o,nx,nz,.7+min(1.5,age*.35),end*k*exp(-age*.38)*1.05*(1-i/WN))}}
  P.needsUpdate=Q.needsUpdate=true}

/* --- 船を置く --- */
function poseShip(x,z,h,pitch,roll,up){shipG.position.set(x,SEA+up,z);shipG.rotation.set(pitch,h,roll,'YXZ');rampM.rotation.x=rampA}
const wave=()=>[.0085*sin(shipT*.83+.5)+.004*sin(shipT*1.7),.016*sin(shipT*.71)+.007*sin(shipT*1.37+1),.09*sin(shipT*.9)+.05*sin(shipT*1.63+1)];
/* 毎コマ呼ばれる：乗っていないときは、いちばん近い港の桟橋につないでおく */
function stepShips(dt){if(!shipG)return;shipT+=dt;if(npcM){let n=0;const c=camera.position;for(const b of npcB){const t=U.uTime.value*b.s/(b.a+b.b)*1.3+b.p,x=b.x+cos(t)*b.a,z=b.z+sin(t)*b.b;if(hypot(x-c.x,z-c.z)>1100)continue;mt.makeRotationY(atan2(-sin(t)*b.a,cos(t)*b.b)).setPosition(x,SEA+.05*sin(t*40),z);npcM.setMatrixAt(n++,mt)}npcM.count=n;npcM.visible=n>0;npcM.instanceMatrix.needsUpdate=true}
  if(ride==='ship')return;const[k]=nearPort(camera.position.x,camera.position.z);shipK=k;const q=berth(PORTS[k]),w=wave();rampA=-.06;poseShip(q.x,q.z,q.h,w[0]*.5,w[1]*.6,w[2]*.6);shipG.visible=hypot(q.x-camera.position.x,q.z-camera.position.z)<620*quality.far;wakeM.visible=false}

/* --- 乗る・降りる --- */
const horn=()=>{if(!eng||!eng.on)return;const t=AC.currentTime,g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=620;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.12);g.gain.setValueAtTime(.22,t+1.35);g.gain.exponentialRampToValueAtTime(.001,t+2);for(const h of[116.5,147,175]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start(t);o.stop(t+2.05)}f.connect(g).connect(AC.destination)};
function boardShip(k){const w=ride==='walk';shipK=k;shipHold=shipT+3;setRide('ship');toast(tr('{0}から出航',portName(k)),(w?tr('車も乗せました　'):'')+tr('▲で進む　◀▶で曲がる　▼でゆっくり、うしろへ'),TOWN[k].sign);horn()}
function leaveShip(k){shipHold=shipT+3;leaveK=k;setRide('car');leaveK=null;curTown=limT=k;townUI(k);toast(tr('{0}に着きました',portName(k)),tr(TOWN[k].side<0?'左側通行です':'右側通行です'),TOWN[k].sign);envT_=0;cullT=0;horn()}
OFFER.unshift(()=>{if(!shipG||shipT<shipHold)return null;/* 乗った・降りた直後は出さない（2回押しても戻らないように） */
  if(ride==='ship'){if(abs(me.v)>4.2)return null;for(const k of portList){const p=PORTS[k],[a,b]=p.loc(me.x,me.z);if(abs(a)<30&&b>p.D-4&&b<p.D+p.PL+26)return{label:tr('{0}に降りる',portName(k)),go(){leaveShip(k)}}}return null}
  if(abs(me.v)>1.6)return null;for(const k of portList){const p=PORTS[k];if(abs(me.x-p.x)>70||abs(me.z-p.z)>70)continue;const[a,b]=p.loc(me.x,me.z);
    if(ride==='car'?abs(a)<4.4&&b>p.D-15&&b<p.D:abs(a)<4.6&&b>p.D-7&&b<p.D+1&&hypot(me.x-carAt.x,me.z-carAt.z)>3.4)return{label:tr('船に乗る'),go(){boardShip(k)}}}return null});
/* 船の当たり：やわらかく押し返す */
function shipPush(o,b,r){const px=me.x+me.fx*o,pz=me.z+me.fz*o,dx=px-b.x,dz=pz-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;let nu=u-clamp(u,-b.w,b.w),nv=v-clamp(v,-b.d,b.d),l=hypot(nu,nv),pen;if(l>=r)return;
  if(l<1e-4){const a=b.w-abs(u),c=b.d-abs(v);if(a<c){nu=u<0?-1:1;nv=0;pen=a+r}else{nu=0;nv=v<0?-1:1;pen=c+r}}else{nu/=l;nv/=l;pen=r-l}
  const nx=nu*b.c+nv*b.s,nz=-nu*b.s+nv*b.c;me.x+=nx*pen;me.z+=nz*pen;const vn=me.vx*nx+me.vz*nz;if(vn<0){me.vx-=nx*vn*1.05;me.vz-=nz*vn*1.05;const f=min(.3,-vn*.012);me.vx*=1-f;me.vz*=1-f;if(vn<-1.6){bump=min(.8,-vn/16);thud(bump)}if(o)me.yr-=clamp((nx*me.fz-nz*me.fx)*Math.sign(o)*-vn*.03,-.16,.16)}}
/* まだ壁に食いこんでいる深さ。せまい所で回って、はさまるのを防ぐ（食いこみが深くなる動きは、なかったことにする） */
let shipR0=0;function shipDeep(){let m=0;for(const o of SHIP.off){const x=me.x+me.fx*o,z=me.z+me.fz*o,r=SHIP.r-(abs(o)>9?.9:0);for(const q of seaNear(x,z)){const dx=x-q.x,dz=z-q.z,u=abs(dx*q.c-dz*q.s)-q.w,v=abs(dx*q.s+dz*q.c)-q.d;m=max(m,r-(u>0||v>0?hypot(max(u,0),max(v,0)):max(u,v)))}}return m}
RIDE.ship={views:['後ろ','遠め','操舵室','真上'],
  begin(){const q=berth(PORTS[shipK]);Object.assign(me,{x:q.x,z:q.z,h:q.h,fx:sin(q.h),fz:cos(q.h),vx:0,vz:0,v:0,st:0,yr:0,ax:0,rl:0,pt:0});seaGood={x:me.x,z:me.z,h:me.h};camH=me.h;wk.length=0;wakeM.visible=true;shipG.visible=true;seaWarn=0;envT_=0;cullT=0;shipUI(1)},
  end(){const k=leaveK||nearPort(me.x,me.z)[0],p=PORTS[k],q=p.P(0,p.D-8.2),h=p.h+PI;shipK=k;Object.assign(carAt,{x:q[0],z:q[2],h,fx:sin(h),fz:cos(h),v:0,y:.06});wakeM.visible=false;wk.length=0;me.gy=.06;townUI(k)},
  back(){const[k]=nearPort(me.x,me.z),p=PORTS[k],q=berth(p,p.PL+8),h=p.h+PI;Object.assign(me,{x:q.x,z:q.z,h,fx:sin(h),fz:cos(h),vx:0,vz:0,v:0,yr:0});seaGood={x:me.x,z:me.z,h};camH=h;wk.length=0;shipUIT=0;toast(tr('{0}の前です',portName(k)),tr('黄色いボタンで、港に降りられます'),TOWN[k].sign)},
  step(dt){const g=gasIn(),b=brkIn(),X0=me.x,Z0=me.z,H0=me.h;steerInput(dt);const v=me.v;let a=0;if(g)a+=v<0?3.6*g:2.9*g*max(0,1-Math.pow(v/23.2,2));if(b&&!g)a-=v>.3?3.9*b:1.7*b*max(0,1+v/5);if(b&&g)a-=2.4;a-=v*(g?.012:.10)+(g||b?0:Math.sign(v)*.14);
    let nv=v+a*dt;if(!g&&!b&&abs(nv)<.03)nv=0;if(b&&!g&&v>.3&&nv<0)nv=0;me.ax=a;
    me.yr+=(input.steer*(.12+.24*min(1,abs(v)/8))-me.yr)*min(1,dt*1.7);me.h-=me.yr*dt;me.fx=sin(me.h);me.fz=cos(me.h);
    const lat=(me.vx*-me.fz+me.vz*me.fx)*exp(-dt*1.5);me.vx=me.fx*nv-me.fz*lat;me.vz=me.fz*nv+me.fx*lat;me.x+=me.vx*dt;me.z+=me.vz*dt;
    for(let n=0;n<5;n++)for(const o of SHIP.off)for(const q of seaNear(me.x+me.fx*o,me.z+me.fz*o))shipPush(o,q,SHIP.r-(abs(o)>9?.9:0));
    {const r=shipDeep();if(r>.25&&r>shipR0+.001){me.x=X0;me.z=Z0;me.h=H0;me.fx=sin(H0);me.fz=cos(H0);me.yr=0;me.vx*=.7;me.vz*=.7}else shipR0=r}
    if(onLand(me.x,me.z)){Object.assign(me,seaGood);me.fx=sin(me.h);me.fz=cos(me.h);me.vx=me.vz=0;me.v=0;return}else{seaGood.x=me.x;seaGood.z=me.z;seaGood.h=me.h}
    // 海の外れ：知らせて、内がわへ向きを戻す
    const e=ringD(me.x,me.z);if(e>0){const ux=(me.x-FAR.x),uz=(me.z-FAR.z),l=hypot(ux,uz),nx=ux/l,nz=uz/l,vn=me.vx*nx+me.vz*nz;if(vn>0){me.vx-=nx*vn*min(1,dt*(1+e*.4));me.vz-=nz*vn*min(1,dt*(1+e*.4))}if(e>18){me.x-=nx*(e-18);me.z-=nz*(e-18)}me.h+=clamp(angDiff(atan2(-ux,-uz),me.h),-.55*dt,.55*dt);if(seaWarn<=0){seaWarn=6;toast(tr('海のはずれです'),tr('船の向きを、街の方へ戻します'),'#0b4ea2')}}
    seaWarn-=dt;me.v=me.vx*me.fx+me.vz*me.fz},
  draw(dt){const w=wave(),k=min(1,dt*2.2);me.rl+=(clamp(me.yr*me.v*.0105,-.07,.07)-me.rl)*k;me.pt+=(clamp(-me.ax*.006-me.v*.0009,-.03,.03)-me.pt)*k;rampA+=(1.0-rampA)*min(1,dt*1.3);
    const p=w[0]+me.pt,r=w[1]+me.rl,zl=SHIP.car;poseShip(me.x,me.z,me.h,p,r,w[2]);Object.assign(carAt,{x:me.x+me.fx*zl,z:me.z+me.fz*zl,h:me.h,fx:me.fx,fz:me.fz,v:0,y:SEA+w[2]+SHIP.dk+.02-zl*p});parkHero();heroG.rotation.set(p,me.h,r,'YXZ');stepWake(dt);shipUI(dt)},
  cam(dt){camH+=angDiff(me.h,camH)*min(1,dt*(1.5+abs(me.v)*.04));const a=camH+lookY,sx=sin(a),cx=cos(a),v=abs(me.v);
    if(view===2){const p=shipG.rotation.x,z=3.75,y=SEA+8.72+shipG.position.y-SEA-z*p,A=me.h+lookY;eye.set(me.x+me.fx*z,y,me.z+me.fz*z);camera.position.copy(eye);look.set(eye.x+sin(A)*20,y-1.9-p*20-lookP*16,eye.z+cos(A)*20);camera.up.set(-me.fz*-shipG.rotation.z*.6,1,me.fx*-shipG.rotation.z*.6).normalize();camera.lookAt(look);camera.up.set(0,1,0);return}
    if(view===3){eye.set(me.x-sx*22,78+v*1.2,me.z-cx*22);camera.position.copy(eye);camera.lookAt(me.x+sx*14,0,me.z+cx*14);return}
    const D=(view?58:33)+v*.28,H=view?23:11.4,q=max(-.32,-lookP);eye.set(me.x-sx*D,max(1.2,SEA+H+lookP*D*.8),me.z-cx*D);camera.position.copy(eye);const f=max(0,cos(lookY))*(view?12:9);look.set(me.x+me.fx*f,view?1.5:.9,me.z+me.fz*f);camera.lookAt(look)}};
/* 船のときの左上の表示：いちばん近い港までの距離 */
let shipUIT=0;function shipUI(dt){if((shipUIT-=dt)>0)return;shipUIT=.4;const[k,d]=nearPort(me.x,me.z);$('pname').textContent=tr('海の上');$('pside').textContent=tr('{0}まで {1}',portName(k),d<1000?round(d/10)*10+'m':(d/1000).toFixed(1)+'km');$('place').style.background='#0b4ea2'}
/* 船の音：低いエンジンと、水を切る音 */
function shipSound(){const on=eng.on&&!menuOpen&&!document.hidden,T0=AC.currentTime,v=min(1,abs(me.v)/22),g=gasIn()*.12;eng.o.frequency.setTargetAtTime(31+(v+g)*24,T0,.25);eng.o2.frequency.setTargetAtTime(15.5+(v+g)*12,T0,.25);eng.f.frequency.setTargetAtTime(130+(v+g)*170,T0,.2);eng.g.gain.setTargetAtTime(on?.07+v*.04:0,T0,.15);eng.ng.gain.setTargetAtTime(on?.012+v*.085:0,T0,.3)}
/* 地図：船のときの陸（遠くの陸地の輪と平野）と、港の錨の印 */
function seaMap(g){g.fillStyle='#b9c7a4';g.beginPath();for(let i=0;i<=72;i++){const a=i/72*TAU,r=FAR.r-10+40*sin(a*7)+25*sin(a*17);g[i?'lineTo':'moveTo'](FAR.x+cos(a)*r-me.x,FAR.z+sin(a)*r-me.z)}g.closePath();g.rect(-5000,-5000,10000,10000);g.fill('evenodd');g.fillStyle='#c3d59a';g.beginPath();[[190,960],[190,800],[-190,800],[-190,572],[-730,572],[-730,668],[-1330,668],[-1900,860],[-1900,2300],[1500,2300],[1120,1690],[800,1340],[470,1100]].forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]-me.x,p[1]-me.z));g.closePath();g.fill()}
function mapAnchors(g,S,z,SH){const mh=ride==='walk'?WK.yaw:me.h,c=cos(mh+PI),s=sin(mh+PI),[nk]=nearPort(me.x,me.z);for(const k of portList){if(!SH&&k!==nk)continue;const p=PORTS[k],q=SH?berth(p):{x:p.x,z:p.z},dx=(q.x-me.x)*z,dz=(q.z-me.z)*z;let x=S/2+dx*c-dz*s,y=S*.6+dx*s+dz*c;const l=hypot(x-S/2,y-S/2),far=l>104;if(far){x=S/2+(x-S/2)/l*104;y=S/2+(y-S/2)/l*104}
  g.setTransform(1,0,0,1,x,y);const r=k===nk?15:far?11.5:13;g.fillStyle=TOWN[k].sign;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.lineWidth=2.5;g.strokeStyle=k===nk?'#ffd23e':'#fff';g.stroke();const f=r/15;g.scale(f,f);g.strokeStyle='#fff';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.arc(0,-6.5,2.2,0,TAU);g.moveTo(0,-4.3);g.lineTo(0,8);g.moveTo(-4.5,-1.6);g.lineTo(4.5,-1.6);g.moveTo(-8,1.5);g.quadraticCurveTo(-6.5,8.500,0,8.500);g.quadraticCurveTo(6.5,8.500,8,1.500);g.stroke()}}
