// 「指が離れた」という知らせが届かなかったときの確認（iPhoneで起きる）。そのあともハンドルとペダルが動くこと
//   全部: node dev/touch-lost.js　／　一部だけ: node dev/touch-lost.js ab　／　別のページで: PAGE=file:///… node dev/touch-lost.js
const {chromium}=require('playwright');(async()=>{const S=process.env.WORK||require('os').tmpdir(),PAGE=process.env.PAGE||'file://'+require('path').resolve(__dirname,'../index.html'),only=process.argv[2]||'';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
let n=0,ng=0,er=[];const ok=(m,c,x)=>{n++;if(!c)ng++;console.log(c?'  ○':'  ×',m,c?'':'→ '+JSON.stringify(x))},near=(a,b,e=.03)=>Math.abs(a-b)<e,W=1.9,run=k=>!only||only.includes(k);
const UP=['touchend','touchcancel','pointerup','pointercancel','lostpointercapture'],DOWN=['touchstart','pointerdown'];
async function open(ctx){const c=await b.newContext({deviceScaleFactor:1,locale:'ja-JP',...ctx}),p=await c.newPage();p.on('pageerror',e=>er.push(e.message));
  // __lose に入れた種類の知らせを、ゲームに届く前に消す。ブラウザ自身は、指が離れたことを知っている
  await p.addInitScript(T=>{window.__lose=[];window.__lost=0;window.__ids=new Set();for(const t of T)addEventListener(t,e=>{if(t==='pointerdown')__ids.add(e.pointerId);if(__lose.includes(t)){e.stopImmediatePropagation();__lost++}},true);
    window.__blind=true;const has=Element.prototype.hasPointerCapture;Element.prototype.hasPointerCapture=function(i){return window.__blind||has.call(this,i)}},[...UP,...DOWN]); // __blind: ブラウザに聞いても「まだある」としか答えない
  await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.min.js'))return r.fulfill({path:S+'/t/package/build/three.min.js',contentType:'text/javascript'});return u.startsWith('file:')||u.startsWith('http://127.0.0.1')?r.continue():r.abort()});
  await p.goto(PAGE);await p.waitForFunction('window.__ready',null,{timeout:150000});await p.evaluate('draw=()=>{};0'); // 描画を止めて操作だけ確認
  // 指の動きは次のコマでまとめて届くので、2コマ待ってから読む
  const st=()=>p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))).then(()=>({drag:!!input.drag,steer:+input.steer.toFixed(3),gas:input.gas,brake:input.brake,gasOn:$("gas").classList.contains("on"),brkOn:$("brk").classList.contains("on"),menu:menuOpen,view,kmh:round(abs(me.v)*3.6),deg:round(input.steer*WMAX*180/PI)}))');
  const until=(js,ms=1200)=>p.waitForFunction(js,null,{timeout:ms,polling:40}).then(()=>true,()=>false),center=()=>until('!input.drag&&input.steer===0'),wait=t=>p.waitForTimeout(t);
  const losing=async(T,f)=>{await p.evaluate(T=>{__lose=T;__lost=0},T);await f();const k=await p.evaluate(()=>{__lose=[];return __lost});if(!k)throw Error('知らせを消せていない（テストの不具合）')};
  const mid=async s=>{const r=await p.locator(s).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}};
  return{c,p,st,until,center,wait,losing,mid}}
// ハンドルの輪の上の点（a: 上が0、右まわりが＋）
const ring=q=>a=>({x:q.x+Math.sin(a)*q.w*.4,y:q.y-Math.cos(a)*q.w*.4});

if([...'abcdefhijklm'].some(run)){const{c,p,st,until,center,wait,losing,mid}=await open({viewport:{width:360,height:640},hasTouch:true,isMobile:true}),cd=await c.newCDPSession(p);
const F=new Map(),T=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints}),down=(id,q)=>{F.set(id,{x:q.x,y:q.y,id});return T('touchStart',[...F.values()])},move=(...m)=>{for(const[id,q]of m)F.set(id,{x:q.x,y:q.y,id});return T('touchMove',[...F.values()])},up=id=>{const q=F.get(id);F.delete(id);return T('touchEnd',[q])};
const lost=async id=>{await losing(UP,()=>up(id));await wait(200)}, // 人の速さに合わせて、次に触れるまで少しあける
  tap=async(id,q)=>{await down(id,q);await up(id)};
for(const[nm,w,h]of[['たて 360x640',360,640],['よこ 780x390',780,390]]){console.log(nm);await p.setViewportSize({width:w,height:h});await wait(200);
  // 前の失敗を次に持ちこさない（直す前のページでも、1つずつ別々に確かめるため）
  const reset=async()=>{for(const id of[...F.keys()])await up(id);await p.evaluate(()=>{for(const i of __ids)for(const s of['wheel','gas','brk'])document.getElementById(s).dispatchEvent(new PointerEvent('pointercancel',{pointerId:i}));__ids.clear();(0,eval)('if(menuOpen)start();input.gas=input.brake=0;input.steer=0;input.keys={};goTown(curTown)')});await wait(60)};
  for(const id of[...F.keys()])await up(id); // 前の項目で画面に残した指を離す
  if(!(await st()).menu)await p.evaluate('openMenu()');
  if(run('i')&&h<400){await p.setViewportSize({width:w,height:160});await wait(100);const y=await p.evaluate('$("menu").scrollTop');await down(1,{x:w/2,y:145});for(let i=1;i<=8;i++){await move([1,{x:w/2,y:145-i*15}]);await wait(20)}await up(1);ok('i メニューは指で動かせる（スクロール）',await until(`$("menu").scrollTop>${y}+20`,3000),y);await p.setViewportSize({width:w,height:h});await wait(100)}
  await p.tap('#go');await until('!menuOpen');await p.evaluate('window.setCtl||0;setCtl(2)');
  const P=ring(await mid('#wheel')),G=await mid('#gas'),K=await mid('#brk'),V=await mid('#bview'),M=await mid('#mapb'),N=await mid('#place'),E={x:w/2,y:h*.42};
  const turn=async(id,a,z)=>{for(let i=1;i<=4;i++)await move([id,P(a+(z-a)*i/4)])},hold=async()=>{await down(1,P(0));await turn(1,0,-.9)};
  // 普通に動くか：つかんで回して離す、アクセルを踏んで離す
  const works=async m=>{const s0=(await st()).steer;await down(8,P(.3));await turn(8,.3,.9);const s=await st();await up(8);const c=await center();await down(9,G);const g=await st();await up(9);const g2=await st();ok(m,near(s.steer,s0+.6/W)&&c&&g.gas===1&&g.gasOn&&!g2.gas&&!g2.gasOn,{s0,s,c,g,g2})};

  if(run('a'))for(const[id,m]of[[2,'次の指'],[1,'次の指（同じ番号）']]){await reset();await hold();await lost(1);await wait(300);const s=await st();
    if(id===2)console.log(`  （報告の画面と同じ：指はもう無いのに ハンドル ${s.deg}°のまま、${s.kmh}km/h）`);
    await down(id,P(1.4));const s1=await st();ok(`a ${m}でつかんでも とばない`,near(s1.steer,s.steer),[s,s1]);await turn(id,1.4,2.1);const s2=await st();ok(`a ${m}で 回せる`,near(s2.steer,s.steer+.7/W),[s,s2]);await up(id);ok(`a ${m}を離すと まん中に戻る`,await center(),await st())}

  if(run('b'))for(const[m,q]of[['空いている所',E],['アクセル',G],['視点ボタン',V]]){await reset();await hold();await lost(1);const v=(await st()).view;await down(2,q);const s=await st();await up(2);ok(`b ${m}に触れると ハンドルが まん中に戻る`,await center(),await st());
    if(q===G)ok('b そのアクセルも効く',s.gas===1&&s.gasOn,s);if(q===V)ok('b そのボタンも1回だけ効く',await until(`view===${(v+1)%4}`)&&(await wait(350),(await st()).view===(v+1)%4),await st())}

  if(run('c'))for(const[m,q]of[['ハンドル',P(0)],['空いている所',E],['ブレーキ',K],['視点ボタン',V]]){await reset();await down(1,G);const s=await st();await lost(1);await down(2,q);const s1=await st();await up(2);ok(`c ${m}に触れると アクセルが戻る`,s.gas===1&&!s1.gas&&!s1.gasOn,[s,s1])}

  if(run('d'))for(const[m,q,id]of[['地図',M,'mapb'],['街の名前',N,'place']]){await reset();await hold();await down(2,G);await tap(3,q);let o=await until('menuOpen',500);ok(`d 押さえたまま 別の指で${m}を押せる`,o,'メニューが開かない');if(!o)await p.evaluate(id=>document.getElementById(id).click(),id);
    const s=await st();ok(`d ${m}でメニューを開くと 全部はなれる`,s.menu&&!s.drag&&!s.gas&&!s.gasOn,s);await lost(1);await lost(2);await p.tap('#go');await until('!menuOpen');ok('d 「走る」のあと まん中に戻っている',await center()&&!(await st()).gas,await st());await works('d 「走る」のあと ハンドルもアクセルも普通に動く')}
  if(run('d')){await reset();await hold();await down(2,G);await tap(3,M);const o=await until('menuOpen',500);if(o)await tap(3,await mid('#go'));const o2=o&&await until('!menuOpen',500);await up(1);await up(2);ok('d 押さえたまま 別の指で地図→「走る」、そのあと離しても 残らない',o2&&await center()&&!(await st()).gas,[o,o2,await st()])}

  // 片方の指で踏んだまま、別の指でボタンをたたく
  if(run('j')){const once=async v=>await until(`view===${(v+1)%4}`,600)&&(await wait(350),(await st()).view===(v+1)%4);await reset();await down(1,G);await wait(100);let v=(await st()).view;await tap(2,V);ok('j アクセルを踏んだまま 視点ボタンが1回だけ効く',await once(v)&&(await st()).gas===1,await st());await up(1);
    await wait(200);v=(await st()).view;await down(1,G);await wait(100);await down(2,V);await up(1);await up(2);ok('j アクセルを先に離しても 視点ボタンが1回だけ効く',await once(v)&&!(await st()).gas,await st())}

  if(run('e'))for(const[m,js]of[['ほかの画面に移る','dispatchEvent(new Event("blur"))'],['ページが隠れる','Object.defineProperty(document,"hidden",{value:true,configurable:true});Object.defineProperty(document,"visibilityState",{value:"hidden",configurable:true});document.dispatchEvent(new Event("visibilitychange"));delete document.hidden;delete document.visibilityState'],['ページを離れる','dispatchEvent(new Event("pagehide"))']]){
    await reset();await hold();await down(2,G);await p.evaluate(js+';0');const s=await st();ok(`e ${m}と 全部はなれる`,!s.drag&&!s.gas&&!s.gasOn&&await center(),s);await lost(1);await lost(2);await works(`e ${m}…戻ったあとも普通に動く`)}

  if(run('f'))for(const[x,y,m]of[[1,2,'先の指'],[2,1,'あとの指']]){await reset();const A={1:-1.2,2:1.2};await down(1,P(A[1]));await down(2,P(A[2]));for(let i=1;i<=4;i++)await move([1,P(A[1]+i*.12)],[2,P(A[2]+i*.12)]);const s=await st();await up(x);await wait(250);const s1=await st();ok(`f 両手で持って ${m}を離しても そのまま`,near(s.steer,.48/W)&&s1.drag&&near(s1.steer,s.steer),[s,s1]);
    await turn(y,A[y]+.48,A[y]+.9);const s2=await st();ok('f 残った指で回せる',near(s2.steer,.9/W),s2);await up(y);ok('f 両方離すと まん中に戻る',await center(),await st())}

  // 離した指が、ブラウザの「いまある指」の一覧に残り続けるとき（ここでは、置いたまま動かさない指で代わりにする）
  if(run('k')){const G2={x:G.x-6,y:G.y+9};
    await reset();await down(1,G);await wait(350);const s=await st();await tap(2,G2);let s1=await st();ok('k アクセルを踏み直して離すと、残っていた分も切れる',s.gas===1&&!s1.gas&&!s1.gasOn,[s,s1]);
    await down(3,P(0));await turn(3,0,.7);s1=await st();ok('k そのあとハンドルを持っても アクセルは入らない',!s1.gas&&near(s1.steer,.7/W),s1);await up(3);await tap(3,E);ok('k 空いている所に触れても 入らない',!(await st()).gas&&await center(),await st());
    await move([1,{x:G.x+3,y:G.y+2}]);s1=await st();ok('k 本当に指があって動いたら、またアクセルが入る',s1.gas===1&&s1.gasOn,s1);await up(1);ok('k その指を離すと切れる',!(await st()).gas,await st());
    await reset();await down(1,G);await wait(350);await down(2,K);s1=await st();ok('k ブレーキを踏むと、残っていたアクセルは切れる',!s1.gas&&!s1.gasOn&&s1.brake===1,s1);await up(2);s1=await st();ok('k ブレーキを離しても アクセルに戻らない',!s1.gas&&!s1.brake,s1);
    await reset();await down(1,K);await wait(350);await down(2,G);s1=await st();ok('k 残っていたブレーキは、アクセルを踏むと切れる',s1.gas===1&&!s1.brake&&!s1.brkOn,s1);await up(2);ok('k 離すと両方とも切れている',!(await st()).gas&&!(await st()).brake,await st());
    await reset();await hold();await wait(400);const h0=await st();await down(2,P(1.4));s1=await st();ok('k 残っていた指があっても ハンドルをつかめる（とばない）',near(s1.steer,h0.steer),[h0,s1]);await turn(2,1.4,2.1);s1=await st();ok('k 新しい指で回せる',near(s1.steer,h0.steer+.7/W),[h0,s1]);await up(2);ok('k 離すと まん中に戻る',await center(),await st());
    await reset();await down(1,G);await wait(350);await tap(2,M);await until('menuOpen',500);await tap(2,await mid('#go'));await until('!menuOpen');await tap(2,E);ok('k メニューを開いて閉じたあとも アクセルは入らない',!(await st()).gas,await st())}

  // 「指が離れた」のうち、touchend だけ届かないとき（pointerup は届く）
  if(run('l')){await reset();await hold();await down(2,G);await losing(['touchend','touchcancel'],()=>up(2));const s=await st();ok('l pointerup だけでも アクセルが切れる（ハンドルはそのまま）',!s.gas&&!s.gasOn&&s.drag,s);await losing(['touchend','touchcancel'],()=>up(1));ok('l pointerup だけでも ハンドルが戻る',await center(),await st())}

  // 知らせが全部届かなくても、ブラウザに聞けば「もう無い」とわかるとき。何も触らなくても離れる
  if(run('m')){await reset();await p.evaluate('__blind=false;0');for(let i=0;i<3;i++){await down(1,G);await wait(380);await up(1);await wait(40)} // はじめに、答えが信用できるかをゲームが確かめる
    await down(1,G);await wait(1500);let s=await st();ok('m 踏んでいる間は 切れない',s.gas===1&&s.gasOn,s);await lost(1);await wait(250);s=await st();ok('m 知らせが無くても、何も触らずに アクセルが切れる',!s.gas&&!s.gasOn,s);
    await hold();await wait(900);const h=await st();ok('m 持っている間は まん中に戻らない',h.drag&&near(h.steer,-.9/W),h);await lost(1);ok('m 知らせが無くても、何も触らずに ハンドルが戻る',await center(),await st());
    // うそを答えるブラウザでは信用しない（踏んでいるのに切れたら困る）
    await p.evaluate('trust=0;window.__has=Element.prototype.hasPointerCapture;{let c=0;addEventListener("pointerdown",()=>{c=0},true);Element.prototype.hasPointerCapture=()=>c++<1}0');for(let i=0;i<4;i++){await down(1,G);await wait(380);s=await st();await up(1);await wait(40);if(!s.gas)break}ok('m 答えが当てにならないブラウザでも、踏んでいれば走る',s.gas===1,s);await p.evaluate('__blind=true;Element.prototype.hasPointerCapture=__has;0')}

  // iPhoneでは、1本を離すのと同時に別の指が触れると「触れた」の方が届かないことがある
  if(run('h')){await reset();await down(1,P(0));await losing(DOWN,()=>down(2,G));await turn(1,0,.5);const s=await st();await up(2);const s1=await st();ok('h 「触れた」が届かなくても アクセルが効き、離すと戻る',s.gas===1&&!s1.gas&&near(s1.steer,.5/W),[s,s1]);await up(1)}
  await reset()}
await c.close()}

if(run('g')){console.log('パソコンのマウスとキー');const{c,p,st,until,center,wait,losing,mid}=await open({viewport:{width:1100,height:620}}),mv=q=>p.mouse.move(q.x,q.y);await p.click('#go');await until('!menuOpen');await p.evaluate('setCtl(2)');
  const P=ring(await mid('#wheel')),G=await mid('#gas'),turn=async(a,z)=>{for(let i=1;i<=4;i++)await mv(P(a+(z-a)*i/4))},lostUp=()=>losing(UP,()=>p.mouse.up());
  await mv(P(0));await p.mouse.down();await turn(0,.6);let s=await st();ok('g マウスで回せる',near(s.steer,.6/W),s);await p.mouse.move(-40,300);await p.mouse.up();ok('g 窓の外で離すと まん中に戻る',await center(),await st());
  await mv(P(0));await p.mouse.down();await turn(0,.6);await p.mouse.move(-40,300);await lostUp();await mv(P(-1.2));await wait(250);await turn(-1.2,-.6);s=await st();ok('g 窓の外で離した知らせが無くても、押していないマウスには付いてこない',!s.drag&&await center(),s);
  await p.mouse.down();await turn(-.6,-1.1);s=await st();ok('g もう一度つかめる（とばない）',near(s.steer,-.5/W),s);await lostUp();await p.mouse.down();const s1=await st();await turn(-1.1,-.8);const s2=await st();ok('g 知らせが無いまま押し直しても 新しく持てる',near(s1.steer,s.steer)&&near(s2.steer,-.2/W),[s1,s2]);await p.mouse.up();ok('g 離すと まん中に戻る',await center(),await st());
  await mv(G);await p.mouse.down();s=await st();await lostUp();await p.mouse.move(G.x-200,G.y-200);const g=await st();ok('g アクセルも残らない',s.gas===1&&s.gasOn&&!g.gas&&!g.gasOn,[s,g]);
  await p.keyboard.down('ArrowUp');await p.keyboard.down('ArrowLeft');const k=await until('me.v>1&&input.steer<-.5');await p.keyboard.up('ArrowLeft');await p.keyboard.up('ArrowUp');ok('g 矢印キーで走れて、離すと戻る',k&&await center(),await st());await c.close()}
ok('ページのエラーなし',!er.length,er);console.log(ng?`×が ${ng}件（${n}件中）`:`全部○（${n}件）`);await b.close();process.exit(ng?1:0)})().catch(e=>{console.error(e);process.exit(2)});
