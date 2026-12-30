/* ---------- 8a. 指の操作 ----------
   左手：◀▶（ボタン）・スティック・ハンドルのどれか　右手：▲アクセルと▼ブレーキ　何もない所をなぞる：まわりを見る

   スマホでは「指が離れた」という知らせが届かないことがある。触れた・離れたを覚えて数えると、1回の取りこぼしで、動かなくなったり踏みっぱなしになったりする。
   そこで、知らせが来るたびに「いま画面にある指」の一覧だけを見て、全部を決め直す。一覧に「もういない指」が残ることと、知らせがまったく来ないことにも備える：
   1) 0.1秒ごとに「この指はまだある？」とブラウザに聞く（答えが当たっていると確かめてから使う）
   2) 同じ側では、あとから触れた指だけが効く。その指が離れたとき、ぴくりとも動いていなかった古い指は、いないものとする（動いたら戻す） */
const CTL=['ボタン','スティック','ハンドル'];let ctl=0,lookY=0,lookP=0,lookT=0,looking=false;
const held=new Map(),tlog=[];let grip=null,gripA=0,gripB=0,trust=0; // held: いま触れている指とマウス {z:どこに触れたか, born:触れた時刻, seen:最後に動いた時刻, off:いないものとする}
const zoneOf=el=>el.closest&&el.closest('[data-z]')?el.closest('[data-z]').dataset.z:$('lz').contains(el)?'L':$('rz').contains(el)?'R':el===$('view')?'V':'';
const midOf=id=>{const r=$(id).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width/2]};
function hands(){const live=z=>[...held.keys()].filter(i=>{const f=held.get(i);return f.z===z&&!f.off&&!f.dead}),last=z=>live(z).map(i=>held.get(i)).reduce((a,f)=>!a||f.born>=a.born?f:a,null);
  let g=0,b=0,turn=0,sx=null,kx=0,ky=0;const ft=ride==='fight',wk=ride==='walk'||ft,ct=wk?1:ctl,L=ct<2?last('L'):null,R=last('R'),V=last('V');
  if(ct===0&&L){const d=L.x-(midOf('bl')[0]+midOf('br')[0])/2;if(!L.s||abs(d)>6)L.s=d<0?-1:1;turn=L.s} // 指をすべらせると、左右を持ちかえられる
  if(ct===1&&L){const[x,y,r]=midOf('stick');kx=(L.x-x)/r/.8;ky=(L.y-y)/r/.8;const n=max(1,hypot(kx,ky));kx/=n;ky/=n;if(!wk){sx=abs(kx)<.12?0:Math.sign(kx)*(abs(kx)-.12)/.88;if(ky<-.45)g=min(1,(-ky-.45)/.35);if(ky>.45)b=min(1,(ky-.45)/.35)}}
  if(R&&!ft){const[p,q]=['gas','brk'].map(id=>{const[x,y,r]=midOf(id);return hypot(R.x-x,R.y-y)/r-(R.pd===id?.15:0)});R.pd=p<=q?'gas':'brk';if(!wk){g=R.pd==='gas'?1:0;b=1-g}else if(!R.tap){R.tap=1;if(R.pd==='gas')WK.hop=true;else WK.run=!WK.run}} // 近い方を踏む。すべらせて踏みかえられる
  input.gas=g;input.brake=b;input.turn=turn;input.sx=sx;input.wx=wk?kx:0;input.wy=wk?-ky:0; // 歩くとき：スティックの右と前
  for(const[id,v]of[['gas',wk?R&&R.pd==='gas':g],['brk',wk?WK.run:b],['bl',turn<0],['br',turn>0],['stick',ct===1&&L]])$(id).classList.toggle('on',!!v);$('knob').style.transform=`translate(${kx*40}px,${ky*40}px)`;
  looking=!!V;if(ft){if(V){aimBy(V.x-V.lx,V.y-V.ly);V.lx=V.x;V.ly=V.y}fightHands(last);return}if(V){lookY=angDiff(lookY-(V.x-V.lx)*.0056,0);lookP=clamp(lookP+(V.y-V.ly)*.004,-.2,.8);V.lx=V.x;V.ly=V.y;lookT=.6}
  // ハンドル：つかんだ所からどれだけ回したか。離すと、まん中へ戻り始める
  const W=ct===2?live('L'):[];if(!W.length){if(input.drag)input.kb=true;input.drag=false;grip=null;return}input.drag=true;
  let w=W.reduce((a,i)=>held.get(i).seen>held.get(a).seen?i:a);if(W.includes(grip)&&held.get(w).seen-held.get(grip).seen<300)w=grip; // 持っている指が止まっていて、別の指が動いていれば持ちかえる
  const f=held.get(w),[x,y]=midOf('wheel'),a=atan2(f.y-y,f.x-x);
  if(w!==grip){grip=w;gripB=input.steer*WMAX;input.kb=false} // いまの向きから始めるので、とばない
  else if(hypot(f.x-x,f.y-y)>=14){gripB=clamp(gripB+angDiff(a,gripA),-WMAX,WMAX);input.steer=gripB/WMAX} // まん中のすぐ近くでは回さない
  gripA=a}
const tname=(i,f)=>String(i).slice(-3)+tr({L:'左',R:'右',V:'画'}[f&&f.z]||'外')+(f&&f.off?'×':''),tnote=s=>{tlog.push((performance.now()/1000).toFixed(1)+' '+s);if(tlog.length>36)tlog.shift()}; // 操作の記録（メニューの版の番号を押すと見える。どこにも送らない）
function leave(f){f.off=true;if(f.z)for(const o of held.values())if(!o.off&&o.z===f.z&&o.seen<f.born)o.off=true}
function letGo(){for(const[i,f]of held)if(f.type==='touch')f.off=true;else held.delete(i);input.keys={};hands()}
function setCtl(i){ctl=((i|0)%3+3)%3;$('hud').dataset.ctl=ctl;$('lctl').textContent=tr(CTL[ctl]);letGo();store.set('c',ctl)}
function bindHands(){const touch='ontouchstart'in window,downs=[];let multi=false;
  const done=(f,t)=>{if(f.cap&&!f.lost&&t-f.born>300)trust++;leave(f)}; // 踏んでいる間ずっと「ある」と答えて、普通に離れた：ブラウザの答えは当てになる
  // 指。見るだけにして（passive）、メニューのスクロールやボタンを待たせない
  for(const t of['touchstart','touchmove','touchend','touchcancel'])document.addEventListener(t,e=>{const now=performance.now(),st=t==='touchstart',ts=Array.from(e.touches),ch=Array.from(e.changedTouches,c=>c.identifier),who=ch.map(i=>tname(i,held.get(i)));let back='';if(st)multi=ts.length>1;
    for(const[i,f]of held)if(f.type!=='mouse'&&!ts.some(c=>c.identifier===i)){held.delete(i);if(!f.off)done(f,now)}
    for(const c of ts){const i=c.identifier,k=[c.clientX,c.clientY,c.radiusX,c.radiusY,c.force].join();let f=held.get(i);
      if(!f||(st&&ch.includes(i))){if(grip===i)grip=null;f={type:'touch',z:zoneOf(c.target),el:c.target,born:now,seen:now,k,lx:c.clientX,ly:c.clientY};held.set(i,f); // 番号は使い回されることがある。同じ番号でも新しい指
        const q=downs.findIndex(d=>abs(d.x-c.clientX)+abs(d.y-c.clientY)<3);if(q>=0){f.p=downs.splice(q,1)[0].id;try{f.cap=f.el.hasPointerCapture(f.p)}catch{}}}
      else if(f.k!==k){f.seen=now;f.k=k;if(f.off){f.off=false;f.lx=c.clientX;f.ly=c.clientY;back=tr(' もどった')+tname(i,f)}if(f.lost){trust=-1e9;f.cap=f.lost=false}} // 動いた：本当にある指。「無い」と言われていたら、もうその答えは使わない
      f.x=c.clientX;f.y=c.clientY}
    if(t!=='touchmove'||back)tnote(t.slice(5)+' '+who.join()+back+' ｜ '+[...held].map(([i,f])=>tname(i,f)).join(' '));if(!menuOpen)hands()},{capture:true,passive:true});
  // ここに触れた指では、拡大や「前のページに戻る」などスマホ側の動作を始めさせない
  for(const id of['lz','rz','view','bz'])$(id).addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  // 2本以上の指が触れていると、ボタンをたたいても click が出ないことがある。そのときは代わりに押す（ブラウザの click は止めるので、2回にはならない）
  for(const b of document.querySelectorAll('button'))b.addEventListener('touchend',e=>{if((multi||e.touches.length)&&e.cancelable&&Array.from(e.changedTouches).some(c=>b.contains(c.target)&&b.contains(document.elementFromPoint(c.clientX,c.clientY)))){e.preventDefault();b.click()}},{passive:false});
  // マウス（と、touch の知らせが無いブラウザの指・ペン）。ボタンを押していない動きが来たら離す。新しく押したら前の分は捨てる
  for(const t of['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])document.addEventListener(t,e=>{const i='p'+e.pointerId,f=held.get(i),now=performance.now();
    if(touch&&e.pointerType==='touch'){ // 指は上で見ている。ここでは「離れた」だけを、もう1つの知らせとして使う
      if(t==='pointerdown'){downs.unshift({id:e.pointerId,x:e.clientX,y:e.clientY});downs.length=min(downs.length,5)}
      else if(t==='pointerup'||t==='pointercancel')for(const f of held.values())if(f.p===e.pointerId&&!f.off){done(f,now);if(t==='pointercancel')tnote('pointercancel');if(!menuOpen)hands()}return}
    if(t==='pointerdown'){const z=ride==='fight'&&e.target===$('view')?'':zoneOf(e.target);if(e.isPrimary)for(const[j,o]of held)if(o.type===e.pointerType)held.delete(j);if(grip===i)grip=null;if(z){e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}held.set(i,{type:e.pointerType,z,el:e.target,born:now,seen:now,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY})}}
    else if(!f)return;else if(t==='pointermove'&&e.buttons){f.x=e.clientX;f.y=e.clientY;f.seen=now}else held.delete(i);if(!menuOpen)hands()},true);
  setInterval(()=>{let n=0;for(const[i,f]of held)if(f.cap&&!f.off&&!f.lost&&!f.el.hasPointerCapture(f.p)){f.lost=true;if(trust>=2){leave(f);tnote(tr('知らせなしで離れた ')+tname(i,f));n=1}}if(n&&!menuOpen)hands()},100);
  addEventListener('blur',letGo);addEventListener('pagehide',letGo);document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo();else checkVer()});
  $('bctl').onclick=()=>{setCtl(ctl+1);toast(tr('操作：{0}',CTL[ctl]),tr(['左の ◀ ▶ で曲がります','左のスティックで曲がります。上で進み、下でブレーキ','左のハンドルを回して曲がります'][ctl]),'#0b4ea2')};
  setCtl(+(store.get('c')||0));
  $('ver').onclick=()=>{if(newVer){location.replace(location.pathname+'?v='+newVer);return}const p=$('tlog');p.hidden=!p.hidden;p.textContent=[tr('版 {0}　操作 {1}　確かめ {2}',VER,CTL[ctl],trust),navigator.userAgent,...tlog].join('\n')};checkVer()}
/* 版の番号。公開ページに新しい版が出ていたら、メニューで知らせる */
const VER=window.VERSION||'';let newVer='',verT=-1e9;
function checkVer(){$('ver').textContent=newVer?tr('新しい版があります。押して更新'):tr('版 {0}',VER);if(location.protocol!=='https:'||newVer||performance.now()-verT<6e4)return;verT=performance.now();
  fetch('version.txt?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(v=>{v=v.trim();if(/^[\d.]+-\w+$/.test(v)&&v!==VER){newVer=v;$('ver').classList.add('new');checkVer()}}).catch(()=>{})}
