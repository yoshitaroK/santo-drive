/* ---------- 6b. 歩く ----------
   歩く人の体は、街の歩行者と同じ本物の人体の動き（PEDS）。近くで見るので、立つ・歩く・走るを毎コマ混ぜて形を作る。
   足がすべって見えないように、進んだ長さの分だけ足を動かす（WSTR = 1まわり（2歩）で進む長さ。体のデータから測った）
   歩けるのは、島の上（TOWN[k].slabs）と、道・橋の上だけ。海と川には出られない */
const WK={yaw:0,pit:.1,run:false,far:false,hop:false,ph:0,amp:0,rn:0,y:.06,cy:.06,jy:0,vy:0,air:false,vx:0,vz:0,cd:3,sh:0,up:0,t:0,step:0,seen:false};
const WKIND=2,WSTR=1.456,WRSTR=2.55,WPH=.157;let wkM=null,wkD=null; // WPH: 足が体の真下を通るときの、動きの番号
function makeWalker(){const K=pedM[WKIND];if(!K)return;const u=K.m.material.uniforms,v=u.uVat.value.x,f=u.uVat.value.z,P=u.tPos.value.image.data,N=u.tNor.value.image.data,G=K.m.geometry,uv=G.attributes.uv.array,F=n=>new Float32Array(n),S=F(v*3),SN=F(v*3),W=F(v*f*3),WN=F(v*f*3),Q=F(v*f*3),QN=F(v*f*3),C=F(v*3);
  for(let i=0;i<v;i++)for(let j=0;j<3;j++){S[i*3+j]=P[(f*v+i)*4+j];SN[i*3+j]=N[(f*v+i)*4+j];for(let k=0;k<f;k++){W[(k*v+i)*3+j]=P[(k*v+i)*4+j];WN[(k*v+i)*3+j]=N[(k*v+i)*4+j]}}
  // 走る形：歩く動きを大きくして、ひじを曲げる（腕は、絵の中の場所で見分ける）
  const arm=[];for(let i=0;i<v;i++){const a=uv[i*2],b=uv[i*2+1],y=S[i*3+1],up=y>.72&&y<1.47,sl=up&&a>.6185&&a<.666&&(b>.8||(b>.53&&b<.695)),hand=up&&a>.695&&a<.7305&&b>.75&&b<.8,sw=up&&a>.5&&a<.6185&&b>.795;arm.push(sl||hand?(S[i*3]>0?1:-1):0);const c=sl||sw?[5.2,.42,.28]:[1,1,1];for(let j=0;j<3;j++)C[i*3+j]=c[j]} // 服は、車と同じ赤
  const E=1.085;for(let k=0;k<f;k++){const el={1:[0,0,0],'-1':[0,0,0]};
    for(let i=0;i<v;i++){const o=(k*v+i)*3,y0=S[i*3+1],up=clamp((y0-.75)/.5,0,1),kz=lerp(1.34,1.12,up);Q[o]=S[i*3]+(W[o]-S[i*3])*1.1;let dy=W[o+1]-y0;if(dy>0&&y0<.7)dy*=1.75;Q[o+1]=y0+dy;Q[o+2]=S[i*3+2]+(W[o+2]-S[i*3+2])*(arm[i]?1.25:kz);for(let j=0;j<3;j++)QN[o+j]=WN[o+j];if(arm[i]&&abs(y0-E)<.07){const e=el[arm[i]];e[0]+=Q[o+1];e[1]+=Q[o+2];e[2]++}}
    for(let i=0;i<v;i++)if(arm[i]){const o=(k*v+i)*3,e=el[arm[i]],h=clamp((E+.05-S[i*3+1])/.1,0,1)*1.32,ey=e[0]/e[2],ez=e[1]/e[2],c=cos(h),s=sin(h),y=Q[o+1]-ey,z=Q[o+2]-ez,ny=QN[o+1],nz=QN[o+2];Q[o+1]=ey+y*c+z*s;Q[o+2]=ez-y*s+z*c;QN[o+1]=ny*c+nz*s;QN[o+2]=-ny*s+nz*c;Q[o]-=arm[i]*.05*clamp((E-S[i*3+1])/.25,0,1)}}
  const g=new T.BufferGeometry(),A=(n,a)=>{const b=new T.BufferAttribute(a,3);if(n!=='color')b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b)};A('position',S.slice());A('normal',SN.slice());A('color',C);for(const n of['uv','aEm','aTint'])g.setAttribute(n,G.attributes[n]);g.setIndex(G.index);
  wkD={v,f,S,SN,W,WN,Q,QN};wkM=new T.Mesh(g,mat('ped',[IMG.ped],{TWOSIDE:1},{side:T.DoubleSide}));wkM.frustumCulled=false;wkM.rotation.order='YXZ';wkM.layers.enable(1);wkM.layers.enable(2);wkM.visible=wkM.userData.on=false;dynCast.push(wkM);scene.add(wkM)}
function poseWalker(){const{v,f,S,SN,W,WN,Q,QN}=wkD,g=wkM.geometry.attributes,p=g.position.array,n=g.normal.array,ff=((WK.ph/TAU)%1+1)%1*f,a=floor(ff)%f,t=ff-floor(ff),oa=a*v*3,ob=(a+1)%f*v*3,r=WK.rn*WK.amp,w=WK.amp-r,s=1-WK.amp,w0=w*(1-t),w1=w*t,r0=r*(1-t),r1=r*t;
  for(let i=0,m=v*3;i<m;i++){p[i]=S[i]*s+W[oa+i]*w0+W[ob+i]*w1+Q[oa+i]*r0+Q[ob+i]*r1;n[i]=SN[i]*s+WN[oa+i]*w0+WN[ob+i]*w1+QN[oa+i]*r0+QN[ob+i]*r1}g.position.needsUpdate=g.normal.needsUpdate=true}

/* 歩ける所と、足もとの高さ */
const wQuay=(x,z)=>{if(typeof portList!=='undefined')for(const k of portList){const p=PORTS[k];if(abs(x-p.x)>90||abs(z-p.z)>90)continue;const[a,b]=p.loc(x,z);if(a>p.a0&&a<p.a1&&b>-1&&b<p.D||abs(a-p.pa)<2.6&&b>p.D-1&&b<p.D+p.PL)return true}return false}; // 港の岸壁と桟橋（港がある版だけ）
const wLand=(x,z)=>{if(wQuay(x,z))return true;for(const k in TOWN){const t=TOWN[k];if(x>t.x0-60&&x<t.x1+60&&z>t.z0-60&&z<t.z1+60)for(const s of t.slabs)if(inPoly(s,x,z))return true}for(const e of near2(x,z)){const p=e.poly.p,w=e.w/2+e.sw+.1;for(let i=1;i<p.length;i++)if(segD(x,z,p[i-1],p[i])<w)return true}return false};
const wDry=(x,z)=>wLand(x+.32,z)&&wLand(x-.32,z)&&wLand(x,z+.32)&&wLand(x,z-.32);
function roadY(x,z){let m=99,sw=0,E=null,j=0;for(const e of near2(x,z)){const p=e.poly.p;for(let i=1;i<p.length;i++){const d=segD(x,z,p[i-1],p[i])-e.w/2;if(d<m){m=d;sw=e.sw;E=e;j=i}}}
  let y=m<=.1?.06:m<sw?PY:.02;if(y===PY&&m<CUT&&E.cut.length){const a=E.poly.p[j-1],b=E.poly.p[j],l=hypot(b[0]-a[0],b[1]-a[1])||1;y=swY(E,E.poly.c[j-1]+clamp(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l,0,l),m,(z-a[1])*(b[0]-a[0])>(x-a[0])*(b[1]-a[1])?1:-1)}return y<.03&&lotAt(x,z)?LOTY:y}
const groundY=(x,z)=>roadY(x,z)-.5*depthN(x,z);   // 横断歩道の前は、歩道が車道の高さまで下がっている
/* 丸い体を、回転した長方形の外へ押し出す。めり込んでいた深さを返す */
function wBox(p,b,w,d,c,s,r){const dx=p.x-b.x,dz=p.z-b.z,u=dx*c-dz*s,v=dx*s+dz*c,cu=clamp(u,-w,w),cv=clamp(v,-d,d);let nu=u-cu,nv=v-cv,l=hypot(nu,nv),q;if(l>=r)return 0;
  if(l<1e-4){const a=w-abs(u),e=d-abs(v);if(a<e){nu=u<0?-1:1;nv=0;q=a+r}else{nu=0;nv=v<0?-1:1;q=e+r}}else{nu/=l;nv/=l;q=r-l}p.x+=(nu*c+nv*s)*q;p.z+=(-nu*s+nv*c)*q;return q}
function wNear(x,z){const r=new Set();for(const a of[-.4,.4])for(const b of[-.4,.4])for(const o of near(x+a,z+b))r.add(o);return r}
const wPush=(p,r)=>{let q=0;for(const b of wNear(p.x,p.z))q=max(q,wBox(p,b,b.w,b.d,b.c,b.s,r));return q},wCars=(p,r,fn)=>{let q=0;for(const c of cars)if(c.on&&(c.x-p.x)**2+(c.z-p.z)**2<60){const h=wBox(p,c,c.wid/2,c.len/2,c.dz,c.dx,r);if(h){q=max(q,h);if(fn)fn(c)}}return q},wMine=(p,r)=>wBox(p,carAt,.85,1.95,carAt.fz,carAt.fx,r);
/* 降り立つ所：右（運転席の側）、左、後ろ、前の順に、何もない所を探す */
const wFree=(x,z)=>{const p={x,z};return wDry(x,z)&&!wPush(p,.32)&&!wCars(p,.45)};
function outSpot(C){for(const[r,f]of[[1.4,0],[-1.4,0],[0,-2.6],[0,2.6],[1.5,-1.9],[-1.5,-1.9],[1.5,1.9],[-1.5,1.9],[2.4,0],[-2.4,0],[0,-4],[0,4]]){const x=C.x-C.fz*r+C.fx*f,z=C.z+C.fx*r+C.fz*f;if(wFree(x,z))return[x,z]}return null}
function wPut(x,z,h){Object.assign(me,{x,z,h,fx:sin(h),fz:cos(h),vx:0,vz:0,v:0,y:groundY(x,z),gy:.06});Object.assign(WK,{yaw:h,pit:.1,y:me.y,cy:me.y,jy:0,vy:0,air:false,vx:0,vz:0,amp:0,rn:0,cd:view===1?6:3})}
function getOut(){const s=outSpot(me),h=me.h;if(!s)return;setRide('walk');wPut(s[0],s[1],h)}

function walkStep(dt){const k=input.keys,w=WK;w.yaw=angDiff(w.yaw+lookY,0);w.pit=clamp(w.pit+lookP,-.7,1.1);lookY=lookP=0; // 見回した向きが、前になる
  const kx=(k.ArrowRight||k.d?1:0)-(k.ArrowLeft||k.a?1:0),ky=(k.ArrowUp||k.w?1:0)-(k.ArrowDown||k.s?1:0),key=kx||ky,ix=key?kx:input.wx||0,iy=key?ky:input.wy||0,l=hypot(ix,iy),m=l<.14?0:min(1,l);
  if(kx&&!looking)w.yaw=angDiff(w.yaw-kx*dt*1.25,0); // キーだけでも向きを変えられるように、横へ歩くとカメラもゆっくり回る
  w.far=!key&&m>(w.far?.86:.97);const mud=depthN(me.x,me.z)>.3,run=m>.4&&(w.run||k.Shift||w.far),tv=m?(run?5.6:lerp(.7,1.9,(m-.14)/.86))*(mud?.5:1):0,sy=sin(w.yaw),cy=cos(w.yaw),tx=m?(sy*iy-cy*ix)/l*tv:0,tz=m?(cy*iy+sy*ix)/l*tv:0;
  const ax=tx-w.vx,az=tz-w.vz,al=hypot(ax,az),am=dt*(w.air?4:m?13:20),q=al>am?am/al:1;w.vx+=ax*q;w.vz+=az*q;
  // 壁・車・人をよけて進む。海や川には出ない
  const x0=me.x,z0=me.z,p={x:x0+w.vx*dt,z:z0+w.vz*dt};let i=0;for(;i<3;i++)if(!(wPush(p,.3)+wMine(p,.3)+wCars(p,.36,c=>{if(c.v>.2)c.hit=max(c.hit,.7)})))break;
  if(i>2&&wPush({...p},.3)>.03&&wPush({x:x0,z:z0},.3)<.03){p.x=x0;p.z=z0} // 体の幅よりせまい すき間には、押し込まない
  for(const o of peds)if(o.on){const dx=p.x-o.x-o.ox,dz=p.z-o.z-o.oz,d=hypot(dx,dz);if(d<.5&&d>.01){const s=(.5-d)*.7;p.x+=dx/d*s;p.z+=dz/d*s}}
  if(!wDry(p.x,p.z)&&wDry(x0,z0)){if(wDry(p.x,z0))p.z=z0;else if(wDry(x0,p.z))p.x=x0;else{p.x=x0;p.z=z0}}
  me.x=p.x;me.z=p.z;const rx=(p.x-x0)/dt,rz=(p.z-z0)/dt,rv=hypot(rx,rz),wv=hypot(w.vx,w.vz);if(rv<wv-.05){w.vx=rx;w.vz=rz}me.v=min(rv,wv);me.vx=w.vx;me.vz=w.vz;
  if(m&&wv>.05)me.h=angDiff(me.h+angDiff(atan2(tx,tz),me.h)*min(1,dt*11),0);me.fx=sin(me.h);me.fz=cos(me.h);
  // ジャンプ
  if(w.hop&&!w.air&&!mud){w.air=true;w.vy=4.4;footSnd(.6)}w.hop=false;if(w.air){w.vy-=12*dt;w.jy+=w.vy*dt;if(w.jy<=0&&w.vy<0){w.jy=0;w.air=false;footSnd(1)}}
  w.y+=(groundY(me.x,me.z)-w.y)*min(1,dt*13);me.y=w.y+w.jy;
  // 足の運び
  w.amp+=((w.air?1:min(1,me.v/.55))-w.amp)*min(1,dt*9);w.rn+=((w.air?1:clamp((me.v-2.3)/1.7,0,1))-w.rn)*min(1,dt*8);w.ph+=w.air?dt*1.2:me.v*dt/lerp(WSTR,WRSTR,w.rn)*TAU*(1+.3*w.rn*cos(2*(w.ph-WPH)));
  const st=floor((w.ph-WPH+.9)/PI);if(st!==w.step){w.step=st;if(!w.air&&me.v>.5)footSnd(.35+.5*w.rn)}}
function footSnd(k){if(!eng||!eng.on||!eng.buf)return;const t=AC.currentTime,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=eng.buf;f.type='lowpass';f.frequency.value=420+Math.random()*340;g.gain.setValueAtTime(.16*k,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);n.connect(f).connect(g).connect(AC.destination);n.start(t,Math.random()*.8,.1)}

function walkDraw(dt){parkHero();if(!wkM)return;const w=WK,r=w.rn*w.amp;w.t+=dt;poseWalker();wkM.userData.on=true;wkM.visible=view!==2&&(view===3||w.cd>.85);
  wkM.position.set(me.x,me.y+(w.air?0:r*.05*(1-cos(2*(w.ph-WPH)))),me.z);wkM.rotation.set(r*.17,me.h,0);wkM.scale.y=1+.0035*sin(w.t*1.8)*(1-w.amp)}
/* カメラ：後ろは、少し右の肩ごし。建物にめり込まないように手前へ寄せる */
const wWall=(x,z)=>{for(const b of near(x,z)){if(b.w<1.2&&b.d<1.2||b.w<.55||b.d<.55)continue;const u=(x-b.x)*b.c-(z-b.z)*b.s,v=(x-b.x)*b.s+(z-b.z)*b.c;if(abs(u)<b.w+.22&&abs(v)<b.d+.22)return true}return false};
function walkCam(dt){const w=WK,sy=sin(w.yaw),cy=cos(w.yaw),cp=cos(w.pit),sp=sin(w.pit);w.cy+=(me.y-w.cy)*min(1,dt*(w.air?6:11));
  if(view===2){const b=w.amp*.022*cos(2*(w.ph-WPH));eye.set(me.x+sy*.1,w.cy+1.56+b,me.z+cy*.1);camera.position.copy(eye);look.set(eye.x+sy*cp*10,eye.y-sp*10,eye.z+cy*cp*10)}
  else if(view===3){eye.set(me.x-sy*9,w.cy+26,me.z-cy*9);camera.position.copy(eye);look.set(me.x+sy*2,w.cy,me.z+cy*2)}
  else{const D=(view?6.4:2.9)*(camera.aspect<1?1.12:1),y=w.cy+(view?1.7:1.52);const M=(view?.3:.5)*(camera.aspect<1?.62:1);let sh=0;while(sh<M&&!wWall(me.x-cy*(sh+.2),me.z+sy*(sh+.2)))sh+=.1;sh=min(sh,M);w.sh=sh<w.sh?sh:w.sh+(sh-w.sh)*min(1,dt*6);const px=me.x-cy*w.sh,pz=me.z+sy*w.sh;let d=D;
    for(let s=.3;s<=D+.3;s+=.3)if(wWall(px-sy*cp*s,pz-cy*cp*s)){d=max(0,s-.3);break}
    w.cd=d<w.cd?d:w.cd+(d-w.cd)*min(1,dt*3.5); // 近づくときはすぐ、離れるときはゆっくり
    const ex=px-sy*cp*w.cd,ez=pz-cy*cp*w.cd,ey=max(groundY(ex,ez)+.3,y+sp*w.cd),q={x:ex,z:ez};w.up+=((wMine(q,.35)||wCars(q,.3)?max(0,w.cy+1.9-ey):0)-w.up)*min(1,dt*9);camera.position.set(ex,ey+w.up,ez); // 車の中には入らず、屋根の上から見る
    look.set(px+sy*cp*8,y-sp*8,pz+cy*cp*8)}
  camera.lookAt(look)}
RIDE.walk={views:['後ろ','遠め','目線','真上'],step:walkStep,draw:walkDraw,cam:walkCam,
  begin(){wPut(me.x,me.z,me.h);WK.run=WK.hop=false;$('gas').setAttribute('aria-label','ジャンプ');$('brk').setAttribute('aria-label','走る・歩くの切り替え');if(!WK.seen){WK.seen=true;toast('歩けます',matchMedia('(hover:hover) and (pointer:fine)').matches?'WASDか矢印キー　Shift 走る　スペース ジャンプ　なぞって見回す':'なぞると見回せます')}},
  end(){if(wkM)wkM.visible=wkM.userData.on=false;WK.run=false;me.gy=carAt.y;$('gas').setAttribute('aria-label','アクセル');$('brk').setAttribute('aria-label','ブレーキ。止まってからはバック')},
  back(){const s=outSpot(carAt);if(s)wPut(s[0],s[1],carAt.h)}};
OFFER.push(()=>ride==='car'&&abs(me.v)<1.39&&outSpot(me)?{label:'降りる',go:getOut}:null,()=>ride==='walk'&&!WK.air&&hypot(me.x-carAt.x,me.z-carAt.z)<4?{label:'乗る',go(){setRide('car')}}:null);
