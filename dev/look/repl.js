// 1つのブラウザを開いたまま、命令を受け取って絵を撮る道具。 node repl.js <port> <mode> <page>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,PORT,MODE='l',PAGE]=process.argv;
fs.mkdirSync(process.env.WORK+'/look',{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const o={l:{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1},l2:{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2},h:{viewport:{width:1100,height:620},deviceScaleFactor:1},p:{viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:1}}[MODE];
 const c=await b.newContext({locale:'ja-JP',...o}),p=await c.newPage();let errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text().slice(0,900))});p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,700)));
 await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.min.js'))return r.fulfill({path:process.env.WORK+'/t/package/build/three.min.js',contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort()});
 const open=async page=>{errs=[];const t0=Date.now();await p.goto(page);await p.waitForFunction('window.__ready',null,{timeout:200000});
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.cam=(...a)=>{window.__c=a};window.at=(x,z,h)=>teleport(x,z,h);
   (0,eval)('const _mc=moveCam;moveCam=dt=>{_mc(dt);if(window.__c){const c=window.__c;camera.position.set(c[0],c[1],c[2]);camera.lookAt(c[3],c[4],c[5]);camera.getWorldDirection(camF);camF.y=0;camF.normalize()}}')});return Date.now()-t0};
 let ld;try{ld=await open(PAGE)}catch(e){ld='ERR '+e.message.slice(0,300)}
 console.log('ready',ld,errs.filter(e=>!/ERR_FAILED|GPU stall/.test(e)).join('\n'));
 http.createServer((q,s)=>{let d='';q.on('data',x=>d+=x);q.on('end',async()=>{const out=[];try{const J=JSON.parse(d);
   if(J.quit){s.end('bye');await b.close();process.exit(0)}
   if(J.open)out.push('open '+await open(J.open));
   for(const j of J.jobs||[]){const t=Date.now();const r=await p.evaluate(j=>{let o;try{o=(0,eval)(j.js||'0')}catch(e){return'ERR '+e.stack.slice(0,500)}for(let i=0;i<(j.n||0);i++)tick(1/30);if(j.f){cullT=0;tick(.001);draw();if(j.d)for(let i=0;i<j.d;i++){tick(1/30);draw()}}return JSON.stringify([o,renderer.info.render.calls,renderer.info.programs.length,renderer.info.render.triangles])},j).catch(e=>'ERR '+e.message.slice(0,500));
     if(j.f)await p.screenshot({path:j.f.startsWith('/')?j.f:process.env.WORK+'/look/'+j.f+'.png'});out.push((j.f||'-')+' '+r+' '+(Date.now()-t)+'ms')}
  }catch(e){out.push('ERR '+e.message.slice(0,600))}
  const e2=[...new Set(errs)].filter(e=>!/ERR_FAILED|GPU stall/.test(e));errs=[];s.end(out.join('\n')+(e2.length?'\nE: '+e2.slice(0,6).join('\n'):'')+'\n')})}).listen(+PORT,'127.0.0.1')})();
