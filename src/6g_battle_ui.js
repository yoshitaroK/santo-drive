/* ---------- 6g. バトル：自分の操作・カメラ・画面・音 ----------
   スマホ：左スティックで動く（いっぱいに倒すと走る）、画面をなぞって見回す、右のボタンで撃つ・構える・ジャンプ・しゃがむ・弾こめ・回復
   PC：WASD＋マウス。画面をクリックすると、マウスで見回せるようになる */
const FI={fire:false,mf:false,aim:false,z:0,d:3,sh:0,up:0,fric:1,asT:0,foe:null,red:false,map:false,lockT:0,noLock:false,seen:false,hurt:0,cy:0,kick:0,uiT:0,mapT:0,sp:0,dirs:[],pings:[],res:0,shk:0};
let gmode='d',lvSel=1,fov0=56,FTAP=null;const isTouch=()=>matchMedia('(pointer:coarse)').matches;
/* 指の操作（hands から毎回よばれる）。ボタンは1つずつ別の場所として見ているので、撃ちながら、ほかのボタンも押せる */
function fightHands(last){const F=last('B:fire'),p=BF[0];if(!FTAP)FTAP={aim(){FI.aim=!FI.aim},jump(){doJump()},crouch(){doCrouch()},reload(){if(BF[0])reloadF(BF[0])},heal(){doHeal()},g0(){swapF(BF[0],0)},g1(){swapF(BF[0],1)}};
  for(const z in FTAP){const f=last('B:'+z);if(f&&!f.tap){f.tap=1;if(p&&p.alive&&p.st==='go')FTAP[z]()}$('b_'+z).classList.toggle('dn',!!f)}
  FI.fire=!!F;$('b_fire').classList.toggle('on',FI.fire);if(F){aimBy(F.x-F.lx,F.y-F.ly);F.lx=F.x;F.ly=F.y}} // 撃つボタンの指をずらしても、ねらいを動かせる
const aimBy=(x,y)=>{const s=lookSens();lookY=angDiff(lookY-x*.0058*s,0);lookP+=y*.0044*s},lookSens=()=>(FI.aim?gunIs('sr')?.24:.62:1)*FI.fric,gunIs=k=>BF[0]&&gunF(BF[0]).k===k;
function doJump(){const p=BF[0];if(p.crT){p.crT=0;return}p.heal=0;jumpF(p)}
function doCrouch(){const p=BF[0];p.crT=p.crT?0:1}
function doHeal(){const p=BF[0];if(p.heal>0){p.heal=0;return}if(!healF(p))pickUI(tr(p.he<=0?'回復キットがありません':'体力はいっぱいです'))}
function bigMap(){FI.map=!FI.map;FI.mapT=0;$('mapb').classList.toggle('big',FI.map);mapAria()}
const mapAria=()=>$('mapb').setAttribute('aria-label',tr(ride!=='fight'?'地図と街の選択を開く':FI.map?'地図を小さくする':'街ぜんぶの地図を見る'));
function fightKey(k){const p=BF[0];if(!p)return false;if(k==='Tab'){bigMap();return true}if(k===' '){if(p.st==='go'&&p.alive)doJump();return true}if(k==='c'){if(p.st==='go')doCrouch();return true}if(k==='r'){reloadF(p);return true}if(k==='1'||k==='2'){swapF(p,+k-1);return true}if(k==='q'){swapF(p,1-p.cur);return true}if(k==='4'||k==='h'){if(p.st==='go')doHeal();return true}return k==='t'}

/* 自分の1歩（1コマに2〜3回） */
function fightStep(dt){const p=BF[0];if(!p)return;const k=input.keys;p.yaw=angDiff(p.yaw+lookY,0);p.pit=clamp(p.pit+lookP,-1.2,1.25);lookY=lookP=0;const syncMe=()=>{me.x=p.x;me.z=p.z;me.y=p.y;me.h=p.h;me.fx=sin(p.yaw);me.fz=cos(p.yaw);me.v=p.v;me.vx=p.vx;me.vz=p.vz};
  if(!p.alive){p.yaw+=dt*.12;syncMe();return}
  const kx=(k.ArrowRight||k.d?1:0)-(k.ArrowLeft||k.a?1:0),ky=(k.ArrowUp||k.w?1:0)-(k.ArrowDown||k.s?1:0),key=kx||ky,ix=key?kx:input.wx||0,iy=key?ky:input.wy||0,l=hypot(ix,iy),m=l<.14?0:min(1,l),sy=sin(p.yaw),cy=cos(p.yaw),ux=m?(sy*iy-cy*ix)/l:0,uz=m?(cy*iy+sy*ix)/l:0;
  if(p.st!=='go'){fallF(p,ux*m,uz*m,dt);p.h=angDiff(p.h+angDiff(p.yaw,p.h)*min(1,dt*5),0);if(p.st==='go'){p.pit=.04;FI.cy=p.y;landUI()}syncMe();return}
  const fire=FI.fire||FI.mf,w=wpF(p);p.aimT=FI.aim&&p.rl<=0&&p.heal<=0&&!(p.sw>0)?1:0;assist(p,dt);
  // 前へいっぱいに倒すと走る（撃つ・構える・しゃがむと、走るのをやめる）
  const can=!FI.aim&&!fire&&!p.crT&&p.heal<=0&&BT.t-p.fireT>.35,spr=can&&m&&iy/l>.45&&(k.Shift||!key&&m>(FI.spr?.88:.97));FI.spr=spr;const v=m?(spr?6.1:p.crT?1.9*m:(FI.aim?2.5:p.heal>0?1.5:p.rl>0?3.6:lerp(1.3,4.5,clamp((m-.14)/.62,0,1)))):0;if(m&&p.heal>0&&m>.6&&p.heal>.05)p.heal=0;moveF(p,ux*v,uz*v,dt);
  // 体は、いつも見ている方を向く。止まっているときだけ、少し見回しても体は残る
  const off=angDiff(p.yaw,p.h),act=m||fire||FI.aim||BT.t-p.fireT<1;if(act||abs(off)>.9)p.trn=true;if(!act&&abs(off)<.06)p.trn=false;if(p.trn){let to=p.yaw;if(spr)to=atan2(ux,uz);p.h=angDiff(p.h+angDiff(to,p.h)*min(1,dt*(act?16:7)),0)}
  // 撃つ
  if(fire&&p.heal<=0){if(gunF(p).m<=0&&p.rl<=0&&p.am>0)reloadF(p);else playerShot(p,w)}
  if(FI.kick>0){const r=min(FI.kick,dt*.16);FI.kick-=r;if(!fire)p.pit+=r*.7}syncMe()}
function spreadP(p,w){return((p.aim>.6&&FI.aim?w.ads:lerp(w.hip,w.ads,.15))+p.blm*(FI.aim?.55:1)+min(1.6,p.v*.22)*(FI.aim?.5:1)+(p.air?2.5:0))*(p.cr>.5?.72:1)*(isTouch()?.85:1)}
function playerShot(p,w){if(p.cd>0||p.sw>0||p.rl>0)return;const cp=cos(p.pit),dx=sin(p.yaw)*cp,dy=-sin(p.pit),dz=cos(p.yaw)*cp,c=camera.position,s=max(0,(p.x-c.x)*dx+(p.z-c.z)*dz)+.25,ox=c.x+dx*s,oy=c.y+dy*s,oz=c.z+dz*s;let L=rayB(ox,oy,oz,dx,dy,dz,300);const m=rayAll(p,ox,oy,oz,dx,dy,dz,L,isTouch()?1.35:1.1);if(m)L=m[1]+.1;
  let X=ox+dx*L-shX(p),Y=oy+dy*L-shY(p),Z=oz+dz*L-shZ(p),l=hypot(X,Y,Z);if(l<1.5){X=dx;Y=dy;Z=dz;l=1}if(shootF(p,X/l,Y/l,Z/l,(m&&FI.aim&&!w.pel?.5:1)*spreadP(p,w)*PI/180)){const q=w.kick*(FI.aim?.8:1.05)*(p.cr>.5?.75:1);p.pit=clamp(p.pit-q,-1.2,1.25);p.yaw+=rnf(-.45,.45)*q;FI.kick=min(.12,FI.kick+q);FI.shk=min(1,FI.shk+q*22)}}
/* ねらいの手助け：まん中の近くに敵がいるとき、見回す動きを少しゆっくりにする。スマホでは、敵のほうへほんの少し寄せる */
function assist(p,dt){if((FI.asT-=dt)<=0){FI.asT=.09;let b=null,bs=.085;const c=camera.position,cp=cos(p.pit),dx=sin(p.yaw)*cp,dy=-sin(p.pit),dz=cos(p.yaw)*cp;for(const f of BF){if(!f.i||!f.alive)continue;const X=f.x-c.x,Y=chestY(f)-c.y,Z=f.z-c.z,d=hypot(X,Y,Z);if(d>130||d<1)continue;const a=Math.acos(clamp((X*dx+Y*dy+Z*dz)/d,-1,1)),r=a-.35/d;if(r<bs&&(f.st!=='go'||seeB(shX(p),shY(p)+.15,shZ(p),f.x,chestY(f),f.z)||seeB(shX(p),shY(p)+.15,shZ(p),f.x,headY(f),f.z))){bs=r;b=f}}FI.foe=b;FI.red=b&&bs<.004;FI.fric=b&&isTouch()?lerp(.55,1,clamp(bs/.085,0,1)):1}
  const f=FI.foe;if(f&&f.alive&&isTouch()&&(FI.fire||FI.aim)){const c=camera.position,X=f.x-c.x,Y=chestY(f)-c.y,Z=f.z-c.z,d=hypot(X,Z);if(d<90){const ay=angDiff(atan2(X,Z),p.yaw),ap=-atan2(Y,d)-p.pit,k=[.20,.13,.07][BT.lv]*(gunIs('sr')?.6:1);if(abs(ay)<.10&&abs(ap)<.12){p.yaw+=clamp(ay*4,-k,k)*dt;p.pit+=clamp(ap*3,-k*.6,k*.6)*dt}}}}

/* カメラ：右の肩ごし。構えると近づき、スナイパーライフルではスコープをのぞく */
function fightCam(dt){const p=BF[0];if(!p)return;const sc=FI.aim&&p.aimT&&gunIs('sr')&&p.alive&&p.st==='go',a=FI.z+=((FI.aim&&p.alive&&p.aimT?1:0)-FI.z)*min(1,dt*13),sy=sin(p.yaw),cy=cos(p.yaw),fall=p.st!=='go';let z=lerp(1,1.42,a);BT.fp=sc&&a>.62;if(BT.fp)z=4.4;const fv=2*Math.atan(Math.tan(fov0*PI/360)/z)*180/PI;if(abs(camera.fov-fv)>.02){camera.fov=fv;camera.updateProjectionMatrix()}
  FI.cy+=(p.y-FI.cy)*(fall?1:min(1,dt*(p.air?22:16)));FI.shk*=exp(-dt*14);const pit=p.pit-(p.rec*.0)*1,cp=cos(pit),sp=sin(pit),fx=sy*cp,fy=-sp,fz=cy*cp;
  if(BT.fp){eye.set(p.x+sy*.12,FI.cy+lerp(1.68,1.18,p.cr),p.z+cy*.12);camera.position.copy(eye);look.set(eye.x+fx*10,eye.y+fy*10,eye.z+fz*10)}
  else{const D=!p.alive?5:fall?lerp(5.2,8.6,p.ch):lerp(2.75,1.75,a)*(camera.aspect<1?1.15:1),M=fall||!p.alive?0:lerp(.56,.60,a)*(camera.aspect<1?.6:1),H=fall?lerp(.6,2.2,p.ch):!p.alive?1:lerp(1.62,1.16,p.cr)+(a*-.02),y=FI.cy+H;let s=M?min(M,max(0,rayB(p.x,y,p.z,-cy,0,sy,M+.25,true)-.22)):0;FI.sh=s<FI.sh?s:FI.sh+(s-FI.sh)*min(1,dt*7);const X=p.x-cy*FI.sh,Z=p.z+sy*FI.sh,L=rayB(X,y,Z,-fx,-fy,-fz,D+.3,true),d=min(D,max(L-.28,min(.25,max(0,L-.04))));/* 壁が近くても、必ず壁の手前で止まる */FI.d=d<FI.d?d:FI.d+(d-FI.d)*min(1,dt*5);
    const ex=X-fx*FI.d,ez=Z-fz*FI.d,ey=max(gyB(ex,ez)+.22,y-fy*FI.d);camera.position.set(ex,ey+FI.shk*.012*sin(BT.t*90),ez);look.set(ex+fx*20,ey+fy*20,ez+fz*20);p.hide=FI.d<.66}
  camera.lookAt(look)}

/* ---- 画面の表示 ---- */
const SAY={k:0,p:0};
function say(id,s,t=1.5){const e=$(id);e.textContent=s;e.classList.add('on');clearTimeout(SAY[id]);SAY[id]=setTimeout(()=>e.classList.remove('on'),t*1000)}
const pickUI=s=>say('pmsg',s,1.3),killUI=f=>{say('kmsg',tr('{0} を倒した',f.n),2);killSnd()},hitMark=k=>{const e=$('mark');e.classList.remove('on','hd');void e.offsetWidth;e.classList.add('on');if(k===2)e.classList.add('hd');markSnd(k)};
function feedUI(f,by,kind){const e=document.createElement('div'),me_=f.i===0||by&&by.i===0;e.textContent=by?tr(by.n)+' → '+tr(f.n):tr(kind==='zone'?'{0} は円の外で力つきた':'{0} が脱落',f.n);if(me_)e.className='me';const F=$('feed');F.appendChild(e);while(F.children.length>3)F.firstChild.remove();setTimeout(()=>e.remove(),5000)}
function hurtUI(d,by){FI.hurt=min(1,FI.hurt+.25+d*.018);if(by){let e=FI.dirs.find(q=>q.f===by);if(!e){e={f:by};FI.dirs.push(e);if(FI.dirs.length>4)FI.dirs.shift()}e.t=1.6;e.x=by.x;e.z=by.z}thud(.5)}
const zoneHurt=()=>{FI.hurt=min(1,FI.hurt+.3)};
function zoneUI(mv){if(BT.over)return;const last=BT.z.i>=ZP.length-1;say('kmsg',tr(mv?'安全な円が ちぢみはじめました':last?'最後の円です':'次の円が決まりました'),2.4);beep(mv?520:700,.09)}
function landUI(){if(!FI.seen){FI.seen=true;say('kmsg',tr(isTouch()?'光っている物に近づくと、自動で拾います':'WASD 移動　クリック 撃つ　右クリック 構える　Shift 走る'),4.5)}else say('kmsg',tr('武器をさがそう'),2)}
const setTx=(id,s)=>{const e=$(id);if(e.textContent!==s)e.textContent=s},mmss=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
function battleHud(dt){const p=BF[0],z=BT.z;if(!p)return;const w=wpF(p),g=gunF(p);
  // 照準：いまの ちらばりの大きさに合わせて開く
  const sp=spreadP(p,w),H=innerHeight/2/Math.tan(camera.fov*PI/360),gap=clamp(Math.tan(sp*PI/180)*H,3,60);FI.sp+=(gap-FI.sp)*min(1,dt*18);const c=$('cross'),show=p.alive&&p.st==='go'&&!BT.fp&&p.heal<=0&&!BT.res;c.hidden=!show;c.style.setProperty('--g',FI.sp.toFixed(1)+'px');c.classList.toggle('red',!!FI.red);$('scope').hidden=!BT.fp;
  FI.hurt=max(0,FI.hurt-dt*1.4);const low=p.alive?clamp((38-p.hp)/38,0,1)*(.32+.12*sin(BT.t*5)):0;$('hurt').style.opacity=max(FI.hurt*.8,low).toFixed(2);
  {const E=$('dirs').children;for(let i=0;i<4;i++){const d=FI.dirs[i];if(d)d.t-=dt;const on=d&&d.t>0;E[i].style.opacity=on?min(1,d.t*1.4):0;if(on){const a=angDiff(p.yaw,atan2(d.x-p.x,d.z-p.z));E[i].style.transform=`rotate(${a.toFixed(3)}rad) translateY(${(-.27*min(innerHeight,innerWidth)).toFixed(0)}px)`}}FI.dirs=FI.dirs.filter(d=>d.t>0)}
  if(p.rl>0||p.heal>0){$('prog').hidden=false;$('prog').firstElementChild.style.width=round((p.rl||p.heal)*100)+'%';setTx('progt',tr(p.rl>0?'弾を入れています':'回復しています'))}else $('prog').hidden=true;
  if((FI.mapT-=dt)<=0){FI.mapT=FI.map?.12:.06;drawMapB()}if((FI.uiT-=dt)>0)return;FI.uiT=.09;
  $('hpb').firstElementChild.style.width=clamp(p.hp,0,100)+'%';$('hpb').classList.toggle('low',p.hp<35);$('arb').firstElementChild.style.width=clamp(p.ar,0,100)+'%';setTx('hpn',String(Math.ceil(p.hp)));
  for(let i=0;i<2;i++){const q=p.gun[i],e=$('b_g'+i);e.classList.toggle('sel',i===p.cur);e.classList.toggle('no',!q);setTx('gn'+i,tr(q?WP[q.k].s||WP[q.k].n:'なし'));setTx('ga'+i,q?q.m+' / '+p.am:'');if(i===p.cur)e.classList.toggle('low',q.m<=WP[q.k].mag*.25)}
  setTx('hen',String(p.he));$('b_heal').classList.toggle('want',p.he>0&&p.hp<60);$('b_heal').classList.toggle('no',p.he<=0);$('b_aim').classList.toggle('on',FI.aim);$('b_crouch').classList.toggle('on',!!p.crT&&p.st==='go');
  setTx('pname',tr('残り {0}人',BT.left));setTx('pside',tr('倒した数 {0}',p.kill));const out=p.st==='go'&&outZ(p.x,p.z),nz=nextZ(),far=outZ(p.x,p.z,nz),t=Math.ceil(z.t),Z=$('zonet');setTx('zonet',tr(z.i>=ZP.length?'最後の円':out?'円の外です！ 中へ':z.mv?'円がちぢみ中 {0}':'円がちぢむまで {0}',t));Z.classList.toggle('out',out);Z.classList.toggle('far',!out&&far);
  if(BT.res&&!FI.res&&BT.over>(BT.res.rank===1?2.6:1.9))showRes()}
/* 地図：近くを大きく。押すと街ぜんぶ。青い所は円の外、白い輪は次の円 */
function drawMapB(){const g=mctx,S=256,p=BF[0],z=BT.z,t=BM.t,big=FI.map,cx=(t.x0+t.x1)/2,cz=(t.z0+t.z1)/2,k=big?S*.97/max(t.x1-t.x0,t.z1-t.z0):1.35,X=big?cx:p.x,Z=big?cz:p.z,mh=big?PI:p.yaw;g.setTransform(1,0,0,1,0,0);g.fillStyle='#79aecb';g.fillRect(0,0,S,S);g.translate(S/2,S/2);g.scale(k,k);g.rotate(mh+PI);const s=1/MS;g.drawImage(mapC,MX-X,MZ-Z,mapC.width*s,mapC.height*s);
  const nz=nextZ(),ring=(c,col,w,d)=>{if(c.r<.5)return;g.beginPath();g.arc(c.x-X,c.z-Z,c.r,0,TAU);g.setLineDash(d||[]);g.strokeStyle=col;g.lineWidth=w/k;g.stroke();g.setLineDash([])};g.fillStyle='rgba(28,60,190,.34)';g.beginPath();g.rect(-900,-900,1800,1800);g.arc(z.x-X,z.z-Z,max(.1,z.r),0,TAU,true);g.fill();ring(z,'#2f62ff',5);if(z.i<ZP.length)ring(nz,'#fff',4);
  if(p.alive&&outZ(p.x,p.z,nz)){g.strokeStyle='#fff';g.lineWidth=3/k;g.setLineDash([7/k,6/k]);g.beginPath();g.moveTo(p.x-X,p.z-Z);g.lineTo(nz.x-X,nz.z-Z);g.stroke();g.setLineDash([])}
  for(const q of FI.pings){const a=1-(BT.t-q.t)/1.4;if(a>0&&a<=1){g.fillStyle=`rgba(232,48,30,${a.toFixed(2)})`;g.beginPath();g.arc(q.x-X,q.z-Z,6/k*(1.6-a*.6),0,TAU);g.fill()}}FI.pings=FI.pings.filter(q=>BT.t-q.t<1.4);
  g.save();g.translate(p.x-X,p.z-Z);g.scale(1/k,1/k);g.rotate(-p.yaw+PI);g.beginPath();g.moveTo(0,-17);g.lineTo(12,13);g.lineTo(0,6);g.lineTo(-12,13);g.closePath();g.fillStyle='#e0301e';g.fill();g.lineWidth=3.5;g.strokeStyle='#fff';g.stroke();g.restore();
  g.setTransform(1,0,0,1,0,0)}
/* 結果 */
function showRes(){const r=BT.res,w=r.rank===1;FI.res=1;FI.fire=FI.mf=FI.aim=false;letGo();document.exitPointerLock?.();const o=(store.get('bb')||'').split(','),br=+o[0]||99,bk=+o[1]||0,nb=r.rank<br||r.rank===br&&r.kill>bk;if(nb)store.set('bb',r.rank+','+r.kill);setTx('rtitle',w?tr('優勝！'):r.by?tr('{0} に倒された',r.by):tr(r.kind==='zone'?'円の外で力つきた':'バトル終了'));setTx('rrank',tr('{0}位',r.rank));setTx('rinfo',tr('倒した数 {0}　生き残った時間 {1}',r.kill,mmss(r.t)));setTx('rbest',nb?tr('自己ベスト！'):tr('これまでの最高 {0}位（倒した数 {1}）',br,bk));$('res').classList.toggle('win',w);$('res').hidden=false;$('hud').classList.add('rs')}
function hideRes(){FI.res=0;$('res').hidden=true;$('hud').classList.remove('rs')}

/* ---- 音 ---- */
const sOn=()=>eng&&eng.on&&eng.buf&&!menuOpen&&!document.hidden;let sndN=0,sndT=0;
function at(x,z,mx){const c=camera.position,dx=x-c.x,dz=z-c.z,d=hypot(dx,dz);if(d>mx)return null;const e=camera.matrixWorld.elements;return{d,g:(1-d/mx)/(1+d*.05),p:clamp((dx*e[0]+dz*e[2])/(d||1)*min(1,d/5),-1,1)*.8}}
/* 銃の音が重なっても割れないように、大きすぎる音をおさえてから出す */
let mixC=null;const mixN=()=>{if(!mixC||mixC.context!==AC){mixC=AC.createDynamicsCompressor();mixC.threshold.value=-12;mixC.knee.value=8;mixC.ratio.value=14;mixC.attack.value=.002;mixC.release.value=.12;mixC.connect(AC.destination)}return mixC};
const outP=(n,p)=>{if(AC.createStereoPanner&&abs(p)>.05){const q=AC.createStereoPanner();q.pan.value=p;n.connect(q).connect(mixN())}else n.connect(mixN())};
function noise(q,g,f0,f1,t,type='lowpass',Q=.7){const T0=AC.currentTime,n=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain();n.buffer=eng.buf;f.type=type;f.Q.value=Q;f.frequency.setValueAtTime(f0,T0);f.frequency.exponentialRampToValueAtTime(f1,T0+t);a.gain.setValueAtTime(g*q.g,T0);a.gain.exponentialRampToValueAtTime(.0006,T0+t);n.connect(f).connect(a);outP(a,q.p);n.start(T0,Math.random()*.7,t+.02)}
function tone(q,g,f0,f1,t,type='sine'){const T0=AC.currentTime,o=AC.createOscillator(),a=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,T0);o.frequency.exponentialRampToValueAtTime(f1,T0+t);a.gain.setValueAtTime(g*q.g,T0);a.gain.exponentialRampToValueAtTime(.0006,T0+t);o.connect(a);outP(a,q.p);o.start(T0);o.stop(T0+t+.02)}
const ME0={g:1,p:0,d:0},beep=(f,g=.08)=>{if(sOn())tone(ME0,g,f,f*1.02,.16)};
function shotSnd(f,k){if(f.i&&BT.n){const p=BF[0],d=hypot(f.x-p.x,f.z-p.z);if(d<95)FI.pings.push({x:f.x,z:f.z,t:BT.t})}if(!sOn())return;if(BT.t-sndT>.1){sndT=BT.t;sndN=0}if(f.i&&++sndN>5)return;const q=f.i?at(f.x,f.z,230):ME0;if(!q)return;const v=WP[k].vol,far=clamp(q.d/110,0,1),top=lerp({pi:5200,sm:5600,ar:4600,sg:2600,sr:3800}[k],700,far),t={pi:.13,sm:.10,ar:.16,sg:.30,sr:.42}[k]*(1+far*1.6);noise(q,.42*v*(f.i?1.25:.8),top,180,t);tone(q,.38*v*(f.i?1.1:.8),{pi:210,sm:190,ar:150,sg:110,sr:125}[k],42,t*.8);if(k==='sr'||k==='sg')noise(q,.10*v,900,120,t*2.4)}
function stepSnd(f,k){if(!sOn())return;const q=f.i?at(f.x,f.z,24):{g:.30,p:0,d:0};if(q)noise(q,.30*k,620+Math.random()*380,160,.09)}
const clickSnd=(f,k)=>{if(!sOn()||f.i&&BT.n&&hypot(f.x-camera.position.x,f.z-camera.position.z)>12)return;noise({g:1,p:0},.10*k,3800,1500,.05,'bandpass',2)},pickSnd=()=>{if(sOn()){tone(ME0,.07,620,940,.10,'triangle')}},markSnd=k=>{if(sOn())tone(ME0,.10,k===2?1900:1250,k===2?1500:900,.06,'square')},killSnd=()=>{if(sOn()){tone(ME0,.10,660,660,.10,'triangle');setTimeout(()=>sOn()&&tone(ME0,.10,990,990,.18,'triangle'),90)}},chuteSnd=()=>{if(sOn())noise(ME0,.35,900,140,.7)};
let windN=null;function battleSnd(){if(!eng||!eng.ng)return;const p=BF[0],on=sOn()&&p&&p.st!=='go'&&p.alive,T0=AC.currentTime;eng.g.gain.setTargetAtTime(0,T0,.06);eng.ng.gain.setTargetAtTime(on?.05+.10*p.fall:0,T0,.12)}

/* ---- 始める・やめる ---- */
RIDE.fight={views:['','','',''],step:fightStep,cam:fightCam,
  draw(dt){if(!BT.on)return;const d=menuOpen?0:dt;drawFighters(d);drawFx(d);heroG.visible=false;U.uCar.value.set(9e3,-900,9e3)},
  begin(){for(const c of cars)c.on=false;for(const p of peds)p.on=false;heroG.visible=false;Object.assign(FI,{fire:false,mf:false,aim:false,z:0,d:5,sh:0,kick:0,hurt:0,cy:BF[0].y,foe:null,red:false,map:false,dirs:[],pings:[],res:0,shk:0,fric:1});$('mapb').classList.remove('big');mapAria();$('feed').textContent='';hideRes();resize()},
  end(){BT.on=BT.fp=false;BF.length=0;BT.items=[];BT.z=null;hideFighters();hideRes();heroG.visible=true;document.exitPointerLock?.();$('mapb').classList.remove('big');$('mapb').setAttribute('aria-label',tr('地図と街の選択を開く'));townUI(curTown||'T')},
  back(){}};
/* いま持っている銃と交換する */
function swapOffer(){const p=BF[0];if(!p||!p.alive||p.st!=='go')return null;let b=null,bd=2;for(const o of BT.items)if(o.on&&o.t==='gun'){const d=hypot(o.x-p.x,o.z-p.z);if(d<bd&&wantB(p,o)===2){bd=d;b=o}}return b?{label:tr('持ちかえる：{0}',WP[b.k].s||WP[b.k].n)+(isTouch()?'':tr('（E）')),go(){const s=takeB(p,b);if(s)pickUI(s)}}:null}
function playBattle(k){const back=BT.on&&ride==='fight'&&BT.k===k&&BT.lv===lvSel&&!BT.res;const show=()=>{playing=true;menuOpen=false;$('menu').hidden=true;$('hud').hidden=false;resize();if(!isTouch())lockM()};if(back){show();return}
  $('load').hidden=false;$('lmsg').textContent=tr('バトルの用意をしています');$('bar').firstElementChild.style.width='60%';setTimeout(()=>{try{goTown(k);curTown=k;makeFighters();startB(k,lvSel);for(const f of BF)f.rgb=lin(f.col);setRide('fight');fightStep(.001);const s=TOWN[k];show();$('place').style.background='#10203ad9';U.uGlow.value.setRGB(...s.glow);envT_=0;toast(tr('バトル開始'),tr(isTouch()?'スティックで、降りる所をえらぶ':'WASDで、降りる所をえらぶ'),'#10203ae6')}finally{$('load').hidden=true}},40)}
/* PC：マウスで見回す。使えないブラウザでは、ドラッグで見回す */
let lockN=0;const lockNo=()=>{if(++lockN>=3)FI.noLock=true}; // 3回続けてことわられたら、使えないブラウザとみなす
function lockM(){const v=$('view');if(isTouch()||document.pointerLockElement===v)return;if(!v.requestPointerLock){FI.noLock=true;return}try{const r=v.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch{lockNo()}}
function bindBattle(){const v=$('view');
  document.addEventListener('mousemove',e=>{if(ride!=='fight'||menuOpen||FI.res)return;if(document.pointerLockElement===v||FI.noLock&&e.target===v){const s=lookSens();lookY=angDiff(lookY-clamp(e.movementX,-200,200)*.0023*s,0);lookP+=clamp(e.movementY,-200,200)*.0021*s}});
  v.addEventListener('mousedown',e=>{if(ride!=='fight'||menuOpen||FI.res||isTouch())return;if(document.pointerLockElement!==v&&!FI.noLock){lockM();return}if(e.button===0)FI.mf=true;if(e.button===2)FI.aim=true});
  addEventListener('mouseup',e=>{if(e.button===0)FI.mf=false;if(e.button===2&&ride==='fight'&&!isTouch())FI.aim=false});addEventListener('blur',()=>{FI.mf=false});
  document.addEventListener('pointerlockerror',lockNo);document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===v)lockN=0;else{FI.mf=false;if(!isTouch())FI.aim=false;if(ride==='fight'&&!menuOpen&&!FI.res&&!BT.over)openMenu()}});
  addEventListener('wheel',e=>{if(ride==='fight'&&!menuOpen&&BF[0]&&abs(e.deltaY)>4)swapF(BF[0],1-BF[0].cur)},{passive:true});
  $('ragain').onclick=()=>{const k=BT.k;hideRes();playBattle(k)};$('rmenu').onclick=()=>{hideRes();openMenu()};
  for(const b of $('segm').children)b.onclick=()=>setMode(b.dataset.m);for(const b of $('segl').children)b.onclick=()=>setLv(+b.dataset.l);$('restart').onclick=()=>{BT.res=BT.res||{};playBattle(selTown)};
  setLv(clamp(+(store.get('l')??1),0,2)|0);setMode(store.get('m')==='b'?'b':'d')}
function setLv(i){lvSel=i;store.set('l',i);for(const b of $('segl').children)b.setAttribute('aria-pressed',+b.dataset.l===i);selectTown(selTown)}
function setMode(m){gmode=m;store.set('m',m);$('menu').dataset.m=m;for(const b of $('segm').children)b.setAttribute('aria-pressed',b.dataset.m===m);const pc=!isTouch();$('how').textContent=tr(m==='b'?pc?'WASD 移動　マウス ねらう　クリック 撃つ　右クリック 構える　R 弾こめ　C しゃがむ　スペース ジャンプ　4 回復　E 銃を交換　1・2 持ちかえ　Tab 地図':'20人で戦い、最後まで残れば優勝。左のスティックで動き、なぞって ねらう。円の外は体力がへる':HOWD);selectTown(selTown)}
