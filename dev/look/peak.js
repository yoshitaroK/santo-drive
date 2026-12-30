// 読みこみ中に、ページがいちばん多くメモリーを使う瞬間を測る： node peak.js a.html b.html …
const {chromium}=require('playwright');const fs=require('fs'),cp=require('child_process');
const kids=p=>{try{return cp.execSync('pgrep -P '+p).toString().trim().split('\n').filter(Boolean).flatMap(q=>[+q,...kids(q)])}catch{return[]}};
const rss=p=>{try{const s=fs.readFileSync('/proc/'+p+'/status','utf8');return +(/VmRSS:\s+(\d+)/.exec(s)||[0,0])[1]/1024}catch{return 0}};
(async()=>{for(const f of process.argv.slice(2)){
 const srv=await chromium.launchServer({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc']});const b=await chromium.connect(srv.wsEndpoint());
 const c=await b.newContext({locale:'ja-JP',viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:3});const p=await c.newPage();let err='';p.on('pageerror',e=>err=e.message);
 await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.min.js'))return r.fulfill({path:process.env.WORK+'/t/package/build/three.min.js',contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort()});
 const rp=kids(srv.process().pid).filter(q=>{try{return fs.readFileSync('/proc/'+q+'/cmdline','utf8').includes('--type=renderer')}catch{return false}});
 let mx=0,L=[],on=true;const t0=Date.now();const loop=(async()=>{while(on){const now=Math.max(...kids(srv.process().pid).filter(q=>{try{return fs.readFileSync('/proc/'+q+'/cmdline','utf8').includes('--type=renderer')}catch{return false}}).map(rss),0);L.push([Date.now()-t0,Math.round(now)]);mx=Math.max(mx,now);await new Promise(r=>setTimeout(r,120))}})();
 await p.goto('file://'+process.cwd()+'/'+f,{waitUntil:'commit'});await p.waitForFunction('window.__ready',null,{timeout:150000,polling:300});await p.waitForTimeout(2500);
 const h=await p.evaluate(()=>{const m=performance.memory;return Math.round(m.usedJSHeapSize/1e6)+'/'+Math.round(m.totalJSHeapSize/1e6)});on=false;await loop;
 console.log(f,'いちばん多い時',Math.round(mx),'MB  おわり',L[L.length-1][1],'MB  JS',h,'  とちゅう',L.filter((_,i)=>i%Math.ceil(L.length/16)===0).map(a=>(a[0]/1000).toFixed(1)+':'+a[1]).join(' '),err);
 await b.close();await srv.close()}})();
