// 操作ボタンの見た目を、いろいろな画面の大きさで撮る： node dev/pad-shot.js [操作 0〜2、または menu（メニューだけ）]   画像は WORK に pad_*.png
const {chromium}=require('playwright');(async()=>{const S=process.env.WORK||require('os').tmpdir(),only=process.argv[2];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({locale:'ja-JP',viewport:{width:844,height:326},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>console.log('エラー',e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.min.js'))return r.fulfill({path:S+'/t/package/build/three.min.js',contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForFunction('window.__ready',null,{timeout:150000});
await p.evaluate('window.__d=draw;window.requestAnimationFrame=()=>0;0');await p.waitForTimeout(200);
// ノッチのある iPhone の余白も入れて見る（よこ：左右47・下21）
for(const[n,w,h,sl,sb]of[['yoko',844,326,47,21],['tate',390,664,0,0],['chiisai',360,560,0,0],['se',568,250,0,0],['mini',320,454,0,0]]){await p.setViewportSize({width:w,height:h});
  await p.evaluate(([sl,sb])=>{const s=document.documentElement.style;s.setProperty('--sl',sl+'px');s.setProperty('--sr',sl+'px');s.setProperty('--sb',sb+'px')},[sl,sb]);
  for(const m of only==='menu'?[]:only?[+only]:n==='yoko'?[0,1,2]:n==='se'?[1]:[0]){await p.evaluate(m=>{(0,eval)('(m=>{if(menuOpen){selectTown("L");start();setTime(0,true)}setQuality("low");$("toast").style.display="none";setCtl(m);resize();tick(.03);tick(.03);__d()})')(m)},m);
    if(m===0)await p.evaluate('$("gas").classList.add("on");$("br").classList.add("on")');await p.screenshot({path:`${S}/pad_${n}${m}.png`,timeout:60000});await p.evaluate('$("gas").classList.remove("on");$("br").classList.remove("on")')}
  await p.evaluate('openMenu();tick(.03);__d()');await p.screenshot({path:`${S}/pad_${n}_menu.png`,timeout:60000})}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
