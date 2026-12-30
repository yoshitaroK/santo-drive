// 公開ページを本当に開いて、エラーがないか・雪が出ていないかを調べる。WORK に絵を2枚出す： node live.js   手元の版は PAGE=file://… を付ける
const {chromium}=require('playwright');(async()=>{const S=process.env.WORK,PAGE=process.env.PAGE||'https://yoshitarok.github.io/santo-drive/?t='+Date.now();let ng=0;const ok=(m,c,x)=>{if(!c)ng++;console.log(c?'  ○':'  ×',m,x===undefined?'':JSON.stringify(x))};
const b=await chromium.launch({proxy:process.env.PAGE?undefined:{server:new URL(process.env.HTTPS_PROXY).origin},args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({locale:'ja-JP',viewport:{width:960,height:540},deviceScaleFactor:2}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))er.push(m.text().slice(0,300))});
await p.route('**/three.min.js',r=>r.fulfill({path:S+'/t/package/build/three.min.js',contentType:'text/javascript'}));
await p.goto(PAGE,{waitUntil:'commit',timeout:60000});await p.waitForFunction('window.__ready',null,{timeout:90000});await p.waitForTimeout(300);console.log(await p.textContent('#ver'));
await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(300);const E=x=>p.evaluate(x);
ok('雪は降らない・積もらない（雪のプログラムが入っていない）',await E('SNOW===false&&!snoM&&renderer.info.programs.every(q=>!renderer.getContext().getAttachedShaders(q.program).some(s=>renderer.getContext().getShaderSource(s).includes("#define SNOW")))'),await E('[new Date().toISOString(),SNOW,SNOW_END]'));
const shot=async(n,js,k)=>{await E(`(()=>{${js}})();for(let i=0;i<${k};i++)tick(1/30);cullT=0;tick(.001);draw();0`);await p.screenshot({path:S+'/'+n+'.png'})};
const HIDE="for(const i of['lz','rz','toast'])$(i).style.display='none';",GO="me.v=11;me.vx=me.fx*11;me.vz=me.fz*11;",GREEN="for(const n of nodes)if(n.sig){const a=n.arms.find(a=>Math.abs(Math.cos(a.ang))>.9);if(a){n.ph=a.grp;n.st='g';n.tm=99;n.dirty=true}}";
await shot('end_N',`selectTown('N');start();setTime(0,true);teleport(-96,773,PI/2);${HIDE}${GREEN}${GO}`,24);await shot('end_T',`openMenu();selectTown('T');start();setTime(2,true);teleport(-62,225,0);${GO}`,5);
ok('街を回っても、雪は出てこない',await E('["T","L","D","N","S","B"].every(k=>{goTown(k);for(let i=0;i<4;i++)tick(1/30);return !snoM&&!SNOW})'));
console.log('エラー',er.length,er.slice(0,3),ng||er.length?'×あり':'全部○');await b.close();process.exit(ng||er.length?1:0)})().catch(e=>{console.error('失敗',e.message.slice(0,300));process.exit(1)});
