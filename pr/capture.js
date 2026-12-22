/* 撮影：場面ごとに連番の絵を書き出す。途中で止めても、もう一度同じ命令を出せば続きから撮る。
   使い方: node pr/capture.js 種類 [場面 場面 ...]      種類は draft（960x540・下書き）か final（1920x1080・仕上げ）
   ・場面を書かなければ、まだ撮れていない場面を順に全部撮る。同時に何個動かしてもよい（場面ごとに受け持ちを決める印を置く）
   ・出力: $WORK/<種類>/<場面>/f0000.png（絵） h0000.png（操作ボタンだけの透明な絵。操作ボタンつきの場面のみ） L.json（明るさ）
   ・--redo を付けると、その場面を最初から撮り直す */
const fs=require('fs'),{open,png,WORK}=require('./lib.js');
const A=process.argv.slice(2),redo=A.includes('--redo'),[kind,...want]=A.filter(a=>!a.startsWith('--'));
const P={draft:{W:960,H:540,pw:293,ph:634,n:3,env:3},final:{W:1920,H:1080,pw:390,ph:844,n:7,env:1}}[kind];if(!P){console.log('種類は draft か final');process.exit(1)}
const dirOf=s=>`${WORK}/${kind}/${s}`,num=i=>String(i).padStart(4,'0'),alive=p=>{try{process.kill(p,0);return true}catch{return false}};
(async()=>{const s=await open({w:960,h:540,dpr:2,touch:true});let sink=null;s.sinks.px=(b,q)=>sink(b,q);
 const info=await s.p.evaluate(()=>Object.fromEntries(Object.entries(SHOTS).filter(([k])=>k!=='free').map(([k,v])=>[k,{n:Math.round(v.dur*30),hud:!!v.hud,port:!!v.port,ph:!!v.PH}])));
 const list=want.length?want:Object.keys(info);let done=0;
 for(const name of list){const I=info[name];if(!I){console.log('場面がない',name);continue}
  const D=dirOf(name);if(redo)fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
  const F=i=>`${D}/f${num(i)}.png`,H=i=>`${D}/h${num(i)}.png`,need=[...Array(I.n).keys()].filter(i=>!fs.existsSync(F(i))),needH=I.hud?[...Array(I.n).keys()].filter(i=>!fs.existsSync(H(i))):[];if(!need.length&&!needH.length)continue;
  const lk=D+'/lock';if(fs.existsSync(lk)&&alive(+fs.readFileSync(lk,'utf8'))&&+fs.readFileSync(lk,'utf8')!==process.pid)continue;fs.writeFileSync(lk,String(process.pid));
  const W=I.port?P.pw:P.W,Hh=I.port?P.ph:P.H,t0=Date.now();
  if(need.length){
   // 明るさ：0.4秒ごとに測っておき、間をなめらかにつなぐ（続きから撮っても同じ明るさになる）
   let L;if(fs.existsSync(D+'/L.json'))L=JSON.parse(fs.readFileSync(D+'/L.json'));else{L=await s.p.evaluate(async([name,W,H])=>{PV.size(W,H);PV.begin(name);const S=PV.shot,L=[];for(let t=0;t<S.dur+.4;t+=.4)L.push([t,PV.frame(S,min(t,S.dur-.04),{n:1,fps:30,meter:1})]);return L},[name,Math.round(W/3/2)*2,Math.round(Hh/3/2)*2]);fs.writeFileSync(D+'/L.json',JSON.stringify(L))}
   await s.p.evaluate(([name,W,H])=>{PV.size(W,H);PV.begin(name)},[name,W,Hh]);
   for(const i of need){sink=b=>{fs.writeFileSync(F(i)+'.tmp',png(b,W,Hh,{level:1}));fs.renameSync(F(i)+'.tmp',F(i))};
    await s.p.evaluate(async([i,L,n,ev,first])=>{const t=i/30,k=L.map(a=>[a[0],Math.log(a[1])]);PV.frame(PV.shot,t,{n,fps:30,L:Math.exp(PV.keys(k,t)),noEnv:!first&&i%ev!==0});await fetch('/px',{method:'POST',body:PV.pixels()})},[i,L,I.ph&&kind==='draft'?2:P.n,P.env,i===need[0]]);
    if(s.errs.length){console.log(name,i,s.errs.splice(0).slice(0,3).join(' | '))}}}
  if(needH.length){await s.p.setViewportSize(I.port?{width:390,height:844}:{width:960,height:540});await s.p.evaluate(n=>{PV.begin(n);PV.W=0},name);
   for(const i of needH){await s.p.evaluate(t=>PV.hud(PV.shot,t),(i+.25)/30);await s.p.screenshot({path:H(i),omitBackground:true})}}
  fs.rmSync(lk,{force:true});done++;console.log(`${new Date().toTimeString().slice(0,8)} ${name} ${need.length}コマ ${needH.length?'操作ボタン'+needH.length+'枚 ':''}${((Date.now()-t0)/1000).toFixed(0)}秒`)}
 console.log('終わり',done);await s.close()})().catch(e=>{console.error(e);process.exit(1)});
