/* ---------- 8. 画面操作 ---------- */
let playing=false,view=0,selTown='T',curTown='';
const camP=new T.Vector3(0,5,0),camL=new T.Vector3(),camF=new T.Vector3(0,0,1);let camH=0;
const VIEWS=['後ろ','遠め','運転席','真上'];
const store={get(k,d){try{return localStorage.getItem('santo.'+k)??d}catch{return d}},set(k,v){try{localStorage.setItem('santo.'+k,v)}catch{}}};
const quality={mode:store.get('q','auto'),pr:1,far:1};
const PHONE=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|Mobile/.test(navigator.userAgent);
const TIER={high:{fast:0,shadow:4096,dyn:2048,msaa:4,ao:1,refl:.5,bloom:1,fxaa:1,env:256,envN:1},mid:{fast:1,shadow:2048,dyn:1024,msaa:4,ao:1,refl:.4,bloom:1,fxaa:1,env:128,envN:2},low:{fast:1,shadow:2048,dyn:1024,msaa:0,ao:0,refl:0,bloom:1,fxaa:1,env:128,envN:6}};
function setQuality(m){quality.mode=m;store.set('q',m);const d=window.devicePixelRatio||1,t=m==='low'?'low':m==='high'?'high':PHONE?'mid':'high';quality.pr=m==='low'?min(d,1):m==='high'?min(d,2):min(d,PHONE?1.6:1.5);quality.far=m==='low'?.7:1;applyTier({...TIER[t]});resize();for(const b of $('segq').children)b.setAttribute('aria-pressed',b.dataset.q===m)}
function applyTier(t){const o={...GQ};Object.assign(GQ,t);if(!shRTs)return;if(o.shadow!==GQ.shadow){shRTs.dispose();shRTb.dispose();shRTs=makeDepthRT(GQ.shadow,GQ.shadow);shRTb=makeDepthRT(GQ.shadow,GQ.shadow);regJob=null;reg.x=1e9}if(o.dyn!==GQ.dyn){shRTd.dispose();shRTd=makeDepthRT(GQ.dyn,GQ.dyn)}if(o.env!==GQ.env){envA.dispose();envB_.dispose();initEnv();envT_=0}
  if(!!o.fast!==!!GQ.fast)scene.traverse(x=>{const m=x.material;if(m&&m.defines&&m.uniforms&&m.uniforms.uSH){if(GQ.fast)m.defines.FAST=1;else delete m.defines.FAST;m.needsUpdate=true}})}
function resize(){const w=innerWidth,h=innerHeight,ft=ride==='fight'&&!menuOpen;document.documentElement.style.setProperty('--vh',h/100+'px');/* iPhone では vh が見えている高さより大きいので、本当の高さを入れておく */renderer.setPixelRatio(quality.pr);renderer.setSize(w,h,false);const a=w/h;camera.aspect=a;camera.fov=a<1?(playing&&!menuOpen&&view===2?64:min(76,2*Math.atan(Math.tan(25*PI/180)/a)*180/PI)):56;
  fov0=camera.fov;const sh=ft?0:menuOpen?(a<1?.2:.14):view===2?(a<1?.13:.02):a<1?.1:.03;camera.setViewOffset(w,h,0,h*sh,w,h);camera.updateProjectionMatrix();if(glowM)glowM.uniforms.h.value=h*quality.pr;sizePost(w*quality.pr,h*quality.pr)}
let toastT=0;function toast(a,b,c){const t=$('toast');t.firstElementChild.textContent=a;t.lastElementChild.textContent=b;t.style.background=c||'#0b4ea2';t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
function setTime(i,now){timeIdx=i;if(now){timeT=1;applyTime(i)}else timeT=0;$('ltime').textContent=tr(TIMES[i].n);for(const b of $('segt').children)b.setAttribute('aria-pressed',+b.dataset.k===i);store.set('t',i)}
function setView(i){view=i;const inC=i===2&&ride==='car';$('lview').textContent=tr((RIDE[ride].views||VIEWS)[i]);heroG.body.visible=!inC;cockpit.visible=inC;for(const w of wheelsM)w.visible=!inC;camP.set(me.x-me.fx*7,3.5,me.z-me.fz*7);camH=me.h;steerM.parent.visible=innerWidth>innerHeight;resize()}
function selectTown(k){selTown=k;for(const b of document.querySelectorAll('.town'))b.setAttribute('aria-pressed',b.dataset.t===k);const n=TOWN[k].name,on=ride==='fight'&&BT.on&&!BT.res&&BT.k===k&&BT.lv===lvSel;$('restart').hidden=!(gmode==='b'&&on);$('go').textContent=tr(gmode==='b'?on?'バトルをつづける':'{0}でバトル':playing&&curTown===k&&ride!=='fight'?'つづきを走る':'{0}を走る',n)}
function openMenu(){$('menu').hidden=false;$('hud').hidden=true;letGo();selectTown(curTown||selTown);menuOpen=true;if(ride==='fight'){FI.fire=FI.mf=FI.aim=false;document.exitPointerLock?.()}checkVer();resize()}
let menuOpen=true;
function start(){if(gmode==='b')return playBattle(selTown);const fresh=!playing||curTown!==selTown||ride==='fight';playing=true;menuOpen=false;$('menu').hidden=true;$('hud').hidden=false;if(fresh){goTown(selTown);curTown=selTown;townUI(selTown);toast(tr(TOWN[selTown].name),tr(TOWN[selTown].side<0?'左側通行です':'右側通行です'),TOWN[selTown].sign)}setView(view);resize()}
function townUI(k){const t=TOWN[k];$('pname').textContent=townTag(k);$('pside').textContent=tr(t.side<0?'左側通行':'右側通行');$('place').style.background=t.sign;U.uGlow.value.setRGB(...t.glow)}
/* 言葉を切りかえたとき：プログラムが書いた文字を、いまの様子に合わせて書き直す（もとから画面にある文字は 0_lang.js）。毎コマ書いている文字は、そのままで直る */
function relabel(){$('ltime').textContent=tr(TIMES[timeIdx].n);$('lview').textContent=tr((RIDE[ride].views||VIEWS)[view]);$('lsnd').textContent=tr(eng&&eng.on?'音あり':'音なし');$('lctl').textContent=tr(CTL[ctl]);padAria(ride);mapAria();if(ride!=='ship'&&ride!=='fight')townUI(curTown||selTown);setMode(gmode);checkVer()}
let HOWD='';
function bindUI(){
  for(const b of document.querySelectorAll('.town'))b.onclick=()=>{selectTown(b.dataset.t)};for(const b of $('segt').children)b.onclick=()=>setTime(+b.dataset.k);for(const b of $('segq').children)b.onclick=()=>{perfOff=false;prevF=noGain=0;setQuality(b.dataset.q)};
  $('go').onclick=start;$('lang').onclick=()=>setLang(LANG==='en'?'ja':'en');$('place').onclick=openMenu;$('mapb').onclick=()=>ride==='fight'?bigMap():openMenu();$('bview').onclick=()=>setView((view+1)%4);$('btime').onclick=()=>setTime((timeIdx+1)%3);$('bfix').onclick=goBack;$('bride').onclick=doOffer;$('bsnd').onclick=toggleSound;
  HOWD=matchMedia('(hover:hover) and (pointer:fine)').matches?'矢印キーで運転　E 降りる・乗る（車・船）　C 視点　T 時間　R 道に戻る　M メニュー':'◀▶で曲がる　▲進む　▼ブレーキとバック　なぞると見回す　止まって「降りる」で歩く　地図の⚓で船に乗る';
  bindHands();bindBattle();
  addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(menuOpen){if(k==='Escape'&&playing)start();return}if(k.startsWith('Arrow')||k===' '||k==='Tab'&&ride==='fight'){e.preventDefault()}input.keys[k]=true;if(e.repeat||ride==='fight'&&fightKey(k))return;if(k===' ')WK.hop=true;if(k==='c')setView((view+1)%4);if(k==='t')setTime((timeIdx+1)%3);if(k==='r')goBack();if(k==='e')doOffer();if(k==='m'||k==='Escape')openMenu()});
  addEventListener('keyup',e=>{delete input.keys[e.key.length===1?e.key.toLowerCase():e.key]});
  for(const t of['contextmenu','gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());
  addEventListener('resize',()=>{resize();steerM.parent.visible=innerWidth>innerHeight})}
const WMAX=1.9;
/* 音（初期状態は消音） */
let AC=null,eng=null;
function toggleSound(){const on=!(eng&&eng.on);try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const g=AC.createGain(),f=AC.createBiquadFilter(),o=AC.createOscillator(),o2=AC.createOscillator(),n=AC.createBufferSource(),ng=AC.createGain(),nf=AC.createBiquadFilter(),b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=300;nf.type='lowpass';nf.frequency.value=700;n.buffer=b;n.loop=true;g.gain.value=0;ng.gain.value=0;const og=AC.createGain();og.gain.value=.5;o.connect(f);o2.connect(og).connect(f);f.connect(g).connect(AC.destination);n.connect(nf).connect(ng).connect(AC.destination);o.start();o2.start();n.start();eng={g,f,o,o2,ng,buf:b,on:false}}
    AC.resume();eng.on=on;$('lsnd').textContent=tr(on?'音あり':'音なし');$('bsnd').setAttribute('aria-pressed',on);$('sndw').setAttribute('d',on?'M16 9q3 3 0 6M19 6.500q5.500 5.500 0 11':'M16 9l5 6M21 9l-5 6')}catch{}}
let rpm=0;function engine(dt){if(!eng)return;if(ride==='ship')return shipSound();if(ride==='fight')return battleSnd();const v=abs(me.v)*3.6,G=[0,22,42,66,96,140];let g=1;while(g<5&&v>G[g])g++;const t=.22+.7*(v-G[g-1]*.55)/(G[g]-G[g-1]*.55)+(input.gas||input.keys.ArrowUp?.12:0);rpm+=(t-rpm)*min(1,dt*7);const on=eng.on&&!menuOpen&&!document.hidden&&ride!=='walk',T0=AC.currentTime;eng.o.frequency.setTargetAtTime(34+rpm*78,T0,.04);eng.o2.frequency.setTargetAtTime(17+rpm*39,T0,.04);eng.f.frequency.setTargetAtTime(180+rpm*520,T0,.05);eng.g.gain.setTargetAtTime(on?.05+rpm*.05:0,T0,.06);eng.ng.gain.setTargetAtTime(on?min(.07,v*.0007):0,T0,.1)}
function thud(k){if(!eng||!eng.on)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(35,t+.2);g.gain.setValueAtTime(.35*k,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(AC.destination);o.start();o.stop(t+.26)}

/* ミニマップ */
const MS=1.1,MX=-570,MZ=-850;let mapC;
function makeMap(){mapC=canvas(1500*MS,1850*MS);const g=mapC.getContext('2d');g.scale(MS,MS);g.translate(-MX,-MZ);const P=(p,f)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));f?(g.closePath(),g.fill()):g.stroke()};
  const land={T:'#d9d4ca',L:'#d3d9c2',D:'#dcdcc6',N:'#c3d59a',S:'#dcd6d0',B:'#e6cc98'};mapExtra(g,P,0);for(const k in TOWN)for(const s of TOWN[k].slabs){g.fillStyle=land[k];P(s,1)}mapExtra(g,P,1);portMap(g);g.fillStyle='#a5c983';g.fillRect(222,-191,171,82);g.fillRect(407,-191,130,82);g.fillStyle='#7fb7d6';g.fillRect(266,-158,56,16);
  g.lineCap='round';g.lineJoin='round';for(const[c,x]of[['#8b8f96',2.5],['#fff',0]])for(const r of roads){g.strokeStyle=c;g.lineWidth=max(4,r.w*.8)+x;P(r.poly.p)}
  g.fillStyle='#e8472c';for(const[x,z]of[[-62,395],[-337,-140],[556,-150],[345,-150],...LANDMARK]){g.beginPath();g.arc(x,z,7,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}}
const mctx=$('mini').getContext('2d');
function drawMap(){const g=mctx,S=256,SH=ride==='ship',wk=ride==='walk',mh=wk?WK.yaw:me.h;g.setTransform(1,0,0,1,0,0);g.fillStyle='#79aecb';g.fillRect(0,0,S,S);g.translate(S/2,S*.6);const z=SH?.34:wk?1.9:1.05+max(0,.55-abs(me.v)*.02);g.scale(z,z);g.rotate(mh+PI);if(SH)seaMap(g);const s=1/MS;g.drawImage(mapC,(MX-me.x),(MZ-me.z),mapC.width*s,mapC.height*s);
  if(!SH){g.fillStyle='#2f6fd0';for(const c of cars)if(c.on&&abs(c.x-me.x)<140&&abs(c.z-me.z)<140){g.beginPath();g.arc(c.x-me.x,c.z-me.z,2.6,0,TAU);g.fill()}
  for(const n of nodes)if(n.sig&&abs(n.x-me.x)<140&&abs(n.z-me.z)<140)for(const a of n.arms){const q=a.e.poly.at(a.end?a.e.len-a.tr:a.tr,q1),st=sigOf(a);g.fillStyle=st==='g'?'#12a35f':st==='y'?'#f0a400':'#e02a1c';g.beginPath();g.arc(q.x-me.x,q.z-me.z,2.8,0,TAU);g.fill()}}mapAnchors(g,S,z,SH);
  if(wk){const X=carAt.x-me.x,Z=carAt.z-me.z,c=cos(mh+PI),s=sin(mh+PI),l=hypot(X,Z)*z||1,k=min(1,84/l)*z,x=S/2+(X*c-Z*s)*k,y=S*.6+(X*s+Z*c)*k-(l>84?14:0);g.setTransform(1,0,0,1,x,y);g.rotate(mh-carAt.h);g.fillStyle='#ffd23e';g.strokeStyle='#1b1500';g.lineWidth=3;g.beginPath();g.rect(-8,-13,16,26);g.fill();g.stroke();g.fillStyle='#1b1500';g.fillRect(-5,-8,10,5)} // 自分の車の場所
  g.setTransform(1,0,0,1,S/2,S*.6);if(wk)g.rotate(mh-me.h);g.beginPath();g.moveTo(0,-17);g.lineTo(12,13);g.lineTo(0,6);g.lineTo(-12,13);g.closePath();g.fillStyle='#e0301e';g.fill();g.lineWidth=3.5;g.strokeStyle='#fff';g.stroke();
  g.setTransform(1,0,0,1,0,0);g.font='900 24px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';const a=mh+PI,x=S/2+sin(a)*104,y=S/2-cos(a)*104;g.fillStyle='#10203a';g.beginPath();g.arc(x,y,15,0,TAU);g.fill();g.fillStyle='#fff';g.fillText('N',x,y+1)}

