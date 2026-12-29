/* ---------- 9. くり返し処理 ---------- */
let wrongT=0,uiT=0,mapT=0;
function hud(dt){if(ride==='fight')return battleHud(dt);uiT-=dt;if(uiT<0){uiT=.08;const k=abs(me.v)*3.6;$('kmh').textContent=round(k);$('arc').setAttribute('stroke-dasharray',min(100,k/1.3)+' 200');$('gear').textContent=ride==='ship'?(me.v<-.2?'うしろ':'前へ'):me.v<-.2?'R バック':'D';$('gear').style.color=me.v<-.2?'#ffd23e':'';$('wheel').setAttribute('aria-valuenow',round(input.steer*100))}
  $('wsvg').style.transform=`rotate(${input.steer*WMAX}rad)`;mapT-=dt;if(mapT<0){mapT=.06;drawMap()}
  const z=ride==='ship'?'':zoneAt(me.x,me.z);if(z&&z!==curTown){curTown=z;townUI(z);toast(TOWN[z].name+'へようこそ',TOWN[z].side<0?'左側通行です':'ここから右側通行です',TOWN[z].sign)}
  // 逆走のお知らせ
  let bad=false;if(ride==='car'&&me.v>3){let bd=1e9,be=null,o=0,al=0;for(const e of near2(me.x,me.z)){const p=e.poly.p;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=segD(me.x,me.z,a,b);if(d<bd){bd=d;be=e;const l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;al=dx*me.fx+dz*me.fz;o=((me.x-a[0])*-dz+(me.z-a[1])*dx)}}}
      if(be&&be.cls>1&&bd<be.w/2){if(be.ring)bad=al<-.6;else if(abs(al)>.8){const off=o*Math.sign(al)*sideAt(me.x,me.z);bad=off<-1.1&&!nearNode(be)}}}
  wrongT=bad?wrongT+dt:max(0,wrongT-dt*3);const w=$('warn'),s=wrongT>1.3;if(s===w.hidden){w.hidden=!s;w.textContent=sideAt(me.x,me.z)<0?'逆走しています。左側へ':'逆走しています。右側へ'}}
const near2=(x,z)=>edges.filter(e=>e.bb?x>e.bb[0]&&x<e.bb[2]&&z>e.bb[1]&&z<e.bb[3]:(e.bb=[1e9,1e9,-1e9,-1e9],e.poly.p.forEach(p=>{e.bb[0]=min(e.bb[0],p[0]-12);e.bb[1]=min(e.bb[1],p[1]-12);e.bb[2]=max(e.bb[2],p[0]+12);e.bb[3]=max(e.bb[3],p[1]+12)}),true));
const nearNode=e=>[e.a,e.b].some((n,i)=>n.arms.length>2&&hypot(me.x-n.x,me.z-n.z)<e.tr[i]+3);
const eye=new T.Vector3(),look=new T.Vector3();
function moveCam(dt){const fx=me.fx,fz=me.fz;if(!looking&&(lookY||lookP)&&(lookT-=dt)<0){const k=exp(-dt*5);lookY*=k;lookP*=k;if(abs(lookY)+abs(lookP)<.002)lookY=lookP=0} // なぞった分だけまわりを見て、離すと前に戻る
  if(menuOpen){const t=TOWN[selTown],c={T:[-40,370,135,62,16],L:[-350,-140,125,58,8],D:[430,-150,170,70,4],N:[30,772,110,26,6],S:[640,360,190,74,34],B:[34,-600,118,30,3]}[selTown],a={T:-.8,L:-.72,D:-.95,N:-1.75,S:-1.45,B:.55}[selTown]+sin(performance.now()*.00012)*.32;camera.position.set(c[0]+sin(a)*c[2],c[3],c[1]+cos(a)*c[2]);camera.lookAt(c[0],c[4],c[1]);if(U.uGlow.value.r)U.uGlow.value.setRGB(...t.glow)}
  else if(RIDE[ride].cam)RIDE[ride].cam(dt);
  else if(view===2){const x=-.36,y=1.17+me.y,z=-.16;eye.set(me.x+fz*x+fx*z,y,me.z-fx*x+fz*z);camera.position.copy(eye);const a=me.h-me.st*.35+lookY;look.set(eye.x+sin(a)*10,y-.42-me.pitch*5-lookP*9,eye.z+cos(a)*10);camera.up.set(-fz*me.roll*.5,1,fx*me.roll*.5).normalize();camera.lookAt(look);camera.up.set(0,1,0)}
  else if(view===3){camH+=angDiff(me.h,camH)*min(1,dt*3);const h=34+abs(me.v)*.6;const a=camH+lookY;eye.set(me.x-sin(a)*8,h,me.z-cos(a)*8);camera.position.lerp(eye,min(1,dt*10));if(camera.position.distanceTo(eye)>30)camera.position.copy(eye);camera.lookAt(me.x+sin(a)*5,0,me.z+cos(a)*5)}
  else{const back=me.v<-1.5?0:0;camH+=angDiff(me.h+back,camH)*min(1,dt*(3.2+abs(me.v)*.12));const D=(view?11.5:6.3)+abs(me.v)*.05,H=view?5.4:2.55;let d=D;const sx=sin(camH+lookY),cx=cos(camH+lookY),lw=max(0,cos(lookY))*3.4;
    // 建物にめり込まないように手前へ寄せる
    for(let s=1.5;s<=D+.6;s+=.7){const x=me.x-sx*s,z=me.z-cx*s;let hit=false;for(const b of near(x,z)){if(b.w<1.1&&b.d<1.1)continue;if(H<2.7||b.w>2){const u=(x-b.x)*b.c-(z-b.z)*b.s,v=(x-b.x)*b.s+(z-b.z)*b.c;if(abs(u)<b.w+.35&&abs(v)<b.d+.35&&!(b.w<1.2||b.d<.8)){hit=true;break}}}if(hit){d=max(2.6,s-.8);break}}
    camD+=(d-camD)*min(1,dt*(d<camD?14:2.5));eye.set(me.x-sx*camD,max(.6,H+(D-camD)*.32+lookP*camD*.9),me.z-cx*camD);camera.position.copy(eye);look.set(me.x+fx*lw,1.15,me.z+fz*lw);camera.lookAt(look)}
  if(!menuOpen)camB();
  if(bump>0&&!menuOpen){camera.position.y+=sin(performance.now()*.06)*bump*.07;bump=max(0,bump-dt*2.4)}
  camera.getWorldDirection(camF);camF.y=0;camF.normalize()}
let camD=6.3;
const onWalk=()=>{let m=99,sw=0;for(const e of near2(me.x,me.z)){const p=e.poly.p;for(let i=1;i<p.length;i++){const d=segD(me.x,me.z,p[i-1],p[i])-e.w/2;if(d<m){m=d;sw=e.sw}}}return m>.15&&m<sw||m>.15&&lotAt(me.x,me.z)};
function drawMe(dt){const lat=me.v*Math.tan(me.st)/WB*me.v;me.roll+=(clamp(lat*.0065,-.07,.07)-me.roll)*min(1,dt*7);me.pitch+=(clamp(-me.ax*.0055,-.045,.06)-me.pitch)*min(1,dt*7);{const g=(f,s)=>-.5*depthN(me.x+me.fx*f-me.fz*s,me.z+me.fz*f+me.fx*s),a=g(1.2,.7),b=g(1.2,-.7),c=g(-1.2,.7),d=g(-1.2,-.7),h=(a+b+c+d)/4,k=min(1,dt*12);me.gy=(me.gy??.06)+((onWalk()?.17:.06)+h-(me.gy??.06))*k;me.tp=(me.tp||0)+((c+d-a-b)/4.8-(me.tp||0))*k;me.tr=(me.tr||0)+((b+d-a-c)/2.8-(me.tr||0))*k}me.y=me.gy+(abs(me.v)>1?sin(performance.now()*.031)*.006:0);
  heroG.position.set(me.x,me.y,me.z);heroG.rotation.set(me.tp,me.h,me.tr,'YXZ');const b=view===2?cockpit:heroG.body;b.rotation.set(me.pitch,0,me.roll*(1));U.uHero.value.set(1,(input.brake||input.keys.ArrowDown||input.keys.s||input.keys[' '])&&me.v>-.2?1:0);
  me.spin+=me.v*dt/.32;wheelsM.forEach((w,i)=>{w.rotation.y=i<2?-me.st:0;w.rotation.x=me.spin});steerM.rotation.z=input.steer*2.2;if(cockpit.visible){const k=min(120,abs(me.v)*3.6),gr=k<18?k/18:k<36?.35+(k-18)/28:k<62?.38+(k-36)/42:.42+(k-62)/95;rpmS+=((.09+.62*min(1,gr)+(input.gas?.05:0))-rpmS)*min(1,dt*6);needleV.rotation.z=(135-270*k/120)*PI/180;needleR.rotation.z=(135-270*rpmS)*PI/180;gaugeM.color.setScalar(lerp(.42,.26,U.uNight.value))}
  U.uCar.value.set(me.x,me.y,me.z);U.uDir.value.set(me.fx,me.fz)}
let last=0,fT=0,fN=0,slow=0,prevF=0,noGain=0,perfOff=false;
/* 画質の自動調整：重いときだけ少しずつ軽くする。軽くしても速くならない端末（30fps固定など）では元に戻す */
let skipW=0,fast=0,ups=0,upPrev=0,lowered=0;
function perf(ms){if(quality.mode!=='auto'||perfOff||document.hidden||ms>400)return;fT+=ms;fN++;if(fT<1100)return;const f=1000*fN/fT;fT=fN=0;if(skipW>0){skipW--;return}
  // 解像度を上げて重くなったら、すぐ元に戻す
  if(upPrev){if(f<50){quality.pr=upPrev;upPrev=0;ups=9;skipW=1;resize();return}upPrev=0}
  if(prevF){if(f<prevF*1.07){if(++noGain>=2){perfOff=true;setQuality('auto');return}}else noGain=0;prevF=0}
  if(f>=42){slow=0;const top=min(window.devicePixelRatio||1,2);if(f>=56&&!lowered&&ups<3&&quality.pr<top-.05){if(++fast>=2){fast=0;ups++;upPrev=quality.pr;quality.pr=min(top,quality.pr+.25);skipW=1;resize()}}else fast=0;return}
  fast=0;if(++slow<2)return;prevF=f;lowered=1;skipW=1;
  if(quality.pr>1.05){quality.pr=max(1,quality.pr-(f<30?.6:.3));resize()}
  else if(GQ.refl){GQ.refl=0;resize()}else if(GQ.msaa){GQ.msaa=0;resize()}else if(GQ.ao){GQ.ao=0;GQ.envN=6;resize()}
  else if(quality.pr>.72){quality.pr=.7;quality.far=.7;resize()}else perfOff=true}
function frame(t){requestAnimationFrame(frame);const ms=t-last;last=t;const dt=min(.05,max(.001,ms/1000));perf(ms);tick(dt);draw()}
function tick(dt){U.uTime.value+=dt;
  // 時間帯の切り替え：いったん暗くしてから新しい光に替える
  if(timeT<1){const o=timeT;timeT=min(1,timeT+dt/.8);if(o<.42&&timeT>=.42){applyTime(timeIdx);cullT=0}fade=timeT<.42?1-timeT/.42:timeT<.5?0:(timeT-.5)/.5}else fade=1;
  if(!menuOpen){const n=dt>.02?3:2;for(let i=0;i<n;i++)RIDE[ride].step(dt/n);if(!isFinite(me.x+me.z+me.h))goTown(curTown||'T');if(ride==='fight')stepBattle(dt)}
  stepCars(dt);stepPeds(dt);drawCars();drawPeds();drawSignals();RIDE[ride].draw(dt);stepShips(dt);moveCam(dt);stepSnow(dt);townLight();drawRice();if(!menuOpen){hud(dt);stepOffer(dt)}engine(dt);cull(dt);
  skyM.position.copy(camera.position);sky.sea.position.x=camera.position.x;sky.sea.position.z=camera.position.z;}
let fade=1;

const step=(p,m)=>new Promise(r=>{packBins();$('bar').firstElementChild.style.width=p+'%';$('lmsg').textContent=m;setTimeout(r,16)});
const IMG={};
async function boot(saved){
  const fail=m=>{$('lmsg').textContent=m};
  if(!T){fail('3Dの部品を読み込めませんでした。通信を確認して、もう一度開いてください。');return}
  try{renderer=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'})}catch{fail('この端末・ブラウザでは3Dを表示できません。別のブラウザで開いてください。');return}
  /* スマホがグラフィックのメモリーを取り上げたとき（ほかのアプリから戻った時など）は、画面が真っ黒になるので、開き直す。続けて3回起きたら、くり返さずに知らせる */
  $('view').addEventListener('webglcontextlost',()=>{let n=0;try{const o=(sessionStorage.lost||'0:0').split(':');n=Date.now()-o[1]<18e4?+o[0]:0;sessionStorage.lost=(n+1)+':'+Date.now()}catch{}
    if(n>2){$('load').hidden=false;return fail('スマホのメモリーが足りなくなりました。ほかのアプリやタブを閉じてから、もう一度開いてください。')}const go=()=>{if(!document.hidden)location.reload()};document.hidden?document.addEventListener('visibilitychange',go):setTimeout(go,300)});
  if(!renderer.capabilities.isWebGL2){fail('このブラウザは古く、新しい3D表示に対応していません。最新のブラウザで開いてください。');return}
  renderer.outputEncoding=T.LinearEncoding;renderer.toneMapping=T.NoToneMapping;renderer.info.autoReset=false;maxAniso=renderer.capabilities.getMaxAnisotropy();scene.autoUpdate=false;
  if(!renderer.extensions.get('EXT_color_buffer_float')&&!renderer.extensions.get('EXT_color_buffer_half_float')){fail('この端末のブラウザは、新しい3D表示に対応していません。別の端末かブラウザで開いてください。');return}
  BALL=[new T.IcosahedronGeometry(1,1),new T.SphereGeometry(1,12,9),new T.IcosahedronGeometry(1,0)];BALL[2].setAttribute('normal',BALL[2].attributes.position.clone());
  {const m=quality.mode,t=m==='low'?'low':m==='high'?'high':PHONE?'mid':'high';Object.assign(GQ,TIER[t])}
  await step(5,'写真の素材を読み込んでいます');const im={};
  await Promise.all(Object.keys(ASSET).map(async k=>{im[k]=await loadImg(k)}));
  await step(14,'壁の質感を作っています');
  U.uNoise.value=noiseTex();const dc=imgTex(im.conc,{anisotropy:4});U.uDet.value=dc;
  packMats(im);for(const k in FT)M[k]=facMat(k,im);
  for(const k of['noka','kura'])if(im['f_'+k]){const[a,b]=packFacade(im['f_'+k],im['d_'+k],1024);M[k]=mat('fac0',[a,b],{CELLS:'4.',LCOOL:'.06',GF:'.05'})}
  const G={};for(const[k,s]of[['asph',5],['slab',6],['brickp',7],['grass',6],['soil',6],['conc',4]])G[k]=packGround(im[k],k==='conc'?512:1024,s);
  await step(24,'お店を開けています');M.shop=shopTex(im);M.sign=signTex();const rt=roadTex();
  const po=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-n*2}),gr=(k,scl,d,o)=>mat('ground',G[k],{SCL:scl,NK:'.55',ROU:'.88',PUD:'.0',DMP:'.55',WETTABLE:1,...d},o);
  M.soilT=mat('ground',[G.conc[0],G.conc[1],G.asph[0]],{SCL:'vec2(.31)',NK:'.55',ROU:'.88',PUD:'.0',DMP:'.55',WETTABLE:1,LOT:1});M.grav=gr('asph','vec2(.52)',{NK:'1.5',DMP:'.3',ROU:'.95'});M.soilL=gr('grass','vec2(.278)',{GRASS:1,NK:'1.1',DMP:'.0',ROU:'.96'});M.soilD=gr('grass','vec2(.278)',{GRASS:1,NK:'1.1',DMP:'.0',ROU:'.96'});
  M.paveT=gr('brickp','vec2(.35)',{PATTERN:1,PUD:'.45'},po(1));M.paveL=gr('slab','vec2(.24,.268)',{PATTERN:1,PUD:'.45'},po(1));M.paveD=gr('slab','vec2(.24,.268)',{PATTERN:1,PUD:'.4'},po(1));
  M.curb=gr('conc','vec2(.6)',{},po(1));M.kerb=mat('kerb',G.conc,{},po(1));M.tact=mat('tact',[],{WETTABLE:1},po(3));M.cover=mat('cover',[imgTex(im.cover,{premultiplyAlpha:true}),imgTex(im.cover_n)],{WETTABLE:1},{...po(5),transparent:true,depthWrite:false});M.road=gr('asph','vec2(.263)',{ROAD:1,PUD:'1.',DMP:'1.',NK:'.8',ROU:'.86'},po(1));M.mark=gr('asph','vec2(.263)',{MARKING:1,PUD:'1.',DMP:'1.',NK:'.5',ROU:'.86'},po(3));
  M.rtext=mat('ground',[...G.asph,rt],{SCL:'vec2(.263)',NK:'.5',ROU:'.86',PUD:'1.',DMP:'1.',WETTABLE:1,MARKING:1,DECAL:1},po(4));
  newMats(G,im);M.solid=mat('solid');M.land=mat('solid',[],{LAND:1});M.prop=mat('prop');M.fine=mat('prop');M.pf=mat('pf',[imgTex(im.props)]);M.rail=mat('rail',[],{TWOSIDE:1},{side:T.DoubleSide,transparent:true,depthWrite:false});M.propI=SNOW?mat('prop',[],{NOSN:1}):M.prop;{const R=k=>{const r=PIC(k);return`vec4(${[(r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2].map(v=>v.toFixed(5))})`};M.car=mat('car',[lampTex(im)],{CAR:1,RIMA:R('rimA'),RIMS:R('rimS')})};const lt=packLeaf(im.leaf_c,im.leaf_d);M.bush=M.leaf=mat('leaf',[...lt,imgTex(im.bark)],{LEAF:1,TWOSIDE:1},{side:T.DoubleSide,alphaToCoverage:true});const lt2=packLeaf(im.des_c,im.des_d);M.leafB=M.bushB=mat('leaf',[...lt2,imgTex(im.palm_b)],{LEAF:1,TWOSIDE:1},{side:T.DoubleSide,alphaToCoverage:true});M.shopB=shopTexB(im);M.baz=mat('baz',[imgTex(im.bal)],{TWOSIDE:1},{side:T.DoubleSide});if(im.ped)IMG.ped=imgTex(im.ped,{wrapS:T.ClampToEdgeWrapping,wrapT:T.ClampToEdgeWrapping});
  await step(34,'道路を引いています');reseed('ground');groundAndRoads();await step(40,'東京風の街を建てています');reseed('T');tokyo();await step(48,'ロンドン風の街を建てています');reseed('L');london();await step(56,'DC風の街を建てています');reseed('D');washington();
  await step(64,'新潟風の田んぼに水を張っています');reseed('N');niigata();await step(72,'上海風の街を建てています');reseed('S');shanghai();await step(76,'砂漠に砂丘を積んでいます');reseed('B');balka();{const sd=seed;reseed('port');ports();seed=sd}
  await step(80,'橋をかけています');reseed('bridge');bridges();newBridges();signals();life();petals();reseed('far');farCity();await step(86,'空と光を用意しています');initLight(lt[0],lt2[0]);initEnv();initPost();makeSky(im);makeSnow();reseed('sky');finish();{const sd=seed;reseed('misc');makeRice();seed=sd}await step(92,'車と人を出しています');makeFleet();makeParked();makePeds();makeWalker();makeHero();makeShip();makeMap();
  bindUI();setQuality(quality.mode);setTime(saved.t??+store.get('t',0)%3,true);goTown('T');
  if(saved.p){Object.assign(me,saved.p);me.fx=sin(me.h);me.fz=cos(me.h)}
  await step(97,'エンジンをかけています');tick(.016);draw();
  $('load').hidden=true;$('menu').hidden=false;selectTown('T');last=performance.now();requestAnimationFrame(frame);window.__ready=true}
window.claude?.hot?.snapshot?.(()=>({t:timeIdx}));
if(window.claude?.hot?.ready)window.claude.hot.ready(d=>boot(d||{}));else boot(window.claude?.hot?.data||{});
