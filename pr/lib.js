/* PRビデオの撮影で共通に使う道具（Node側）
   - ゲームの index.html をそのまま小さなサーバーで配り、撮影用の page.js を後から差し込む（ゲーム本体は変えない）
   - ページから送られてきた画素（生のRGB）を受け取る */
/* PAGE=別のindex.html を付けると、そのページで撮る（まだ main に入っていない街の下見用） */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),WORK=process.env.WORK;
if(!WORK){console.error('先に export WORK=作業用フォルダ をしてください');process.exit(1)}
const THREE_JS=WORK+'/t/package/build/three.min.js',FONT=WORK+'/dl/zen/x/package/files';
const FACE=[500,700,900].map(w=>['japanese','latin'].map(s=>`@font-face{font-family:'Zen Kaku Gothic New';font-weight:${w};font-display:block;src:url(http://font.local/${s}-${w}.woff2) format('woff2');${s==='latin'?'unicode-range:U+0000-00FF,U+2000-206F;':''}}`).join('')).join('');

/* 配るときだけの小さな直し（index.html そのものは変えない）
   空の色が、見上げる角度 9.2度の所で急に少しだけ（8%）変わり、夕方や朝の空にうすい横線が見える → なめらかに変わるようにする */
const FIX=[['smoothstep(-.005,.16,d.y)*.92+.08*step(.16,d.y)','smoothstep(-.005,.16,d.y)*.92+.08*smoothstep(.05,.30,d.y)']];
async function open({w=960,h=540,dpr=1,touch=false,page:src}={}){
  const sinks={};                                            // 名前 → 画素を受け取る関数
  const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
    if(q.method==='POST'){const b=[];q.on('data',d=>b.push(d));q.on('end',async()=>{try{await sinks[u.pathname.slice(1)]?.(Buffer.concat(b),u.searchParams);r.end('ok')}catch(e){console.error(e);r.statusCode=500;r.end()}});return}
    if(u.pathname==='/'){r.setHeader('content-type','text/html; charset=utf-8');let t=fs.readFileSync(src||process.env.PAGE||ROOT+'/index.html','utf8');for(const[a,b]of FIX)t=t.replace(a,b);return r.end(t)}
    r.statusCode=404;r.end()});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port;
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc']});
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,hasTouch:touch,isMobile:touch}),p=await c.newPage(),errs=[];
  p.on('console',m=>{const t=m.text();if(m.type()==='log')console.log('  [page]',t);else if(['error','warning'].includes(m.type())&&!/ERR_FAILED|GPU stall|404/.test(t))errs.push(t.slice(0,900))});p.on('pageerror',e=>errs.push('PE '+(e.stack||e.message).slice(0,900)));
  // 外には一切つながない：Three.js と字体は手元のファイルを渡す
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();
    if(u.includes('three.min.js'))return r.fulfill({path:THREE_JS,contentType:'text/javascript'});
    if(u.includes('fonts.googleapis.com'))return r.fulfill({body:FACE,contentType:'text/css'});
    const f=u.match(/^http:\/\/font\.local\/(\w+)-(\d+)\.woff2/);if(f)return r.fulfill({path:`${FONT}/zen-kaku-gothic-new-${f[1]}-${f[2]}-normal.woff2`,contentType:'font/woff2',headers:{'access-control-allow-origin':'*'}});
    return r.abort()});
  // 操作ボタンはスマホの形で出すが、模様の細かさはパソコンと同じにする（交通の台数もそろう）
  await p.addInitScript(()=>{try{localStorage.setItem('santo.q','high')}catch{}const m=window.matchMedia.bind(window);window.matchMedia=q=>q==='(pointer:coarse)'?{matches:false,addEventListener(){},addListener(){}}:m(q)});
  const t0=Date.now();await p.goto(base+'/');await p.waitForFunction('window.__ready',null,{timeout:240000});
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
  await p.addScriptTag({path:__dirname+'/page.js'});await p.addScriptTag({path:__dirname+'/shots.js'});
  return{b,c,p,srv,base,sinks,errs,loadMs:Date.now()-t0,close:async()=>{await b.close();srv.close()}}}

/* 生のRGBA → PNG（ffmpeg不要の小さな書き出し） */
const zlib=require('zlib'),crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function png(rgba,w,h,{flip=true,level=3,alpha=false}={}){const n=alpha?4:3,st=w*n,raw=Buffer.alloc((st+1)*h);
  for(let y=0;y<h;y++){const s=(flip?h-1-y:y)*w*4,d=y*(st+1);raw[d]=1;let a=0,b=0,c=0,e=0;for(let x=0;x<w;x++){const i=s+x*4,o=d+1+x*n,R=rgba[i],G=rgba[i+1],B=rgba[i+2];raw[o]=R-a;raw[o+1]=G-b;raw[o+2]=B-c;a=R;b=G;c=B;if(alpha){const A=rgba[i+3];raw[o+3]=A-e;e=A}}}
  const ck=(t,d)=>{const L=Buffer.alloc(4),T=Buffer.concat([Buffer.from(t),d]),C=Buffer.alloc(4);L.writeUInt32BE(d.length);let c=0xffffffff;for(const v of T)c=crcT[(c^v)&255]^(c>>>8);C.writeUInt32BE((c^0xffffffff)>>>0);return Buffer.concat([L,T,C])};
  const H=Buffer.alloc(13);H.writeUInt32BE(w,0);H.writeUInt32BE(h,4);H[8]=8;H[9]=alpha?6:2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',H),ck('IDAT',zlib.deflateSync(raw,{level})),ck('IEND',Buffer.alloc(0))])}
module.exports={open,png,WORK,ROOT};
