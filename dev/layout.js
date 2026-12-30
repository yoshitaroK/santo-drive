// 前の公開版と、街の並びが同じか： WORK=作業用フォルダ node dev/layout.js 前の版.html 今の版.html
//  道・木・当たり判定（ぶつかる所）を、街ごとにくらべる。物が消えていたら × と終了コード 1。
//  わざと作りかえた街は、LAYOUT_OK=B のように書くと × にしない（数字は出す）。
const {chromium}=require('playwright');const path=require('path');
const OK=process.env.LAYOUT_OK||'',[A,B]=process.argv.slice(2);let ng=0;
const BX={T:[-150,150,180,480],L:[-530,-190,-330,10],D:[190,610,-360,20],N:[-190,190,590,960],S:[450,905,180,540],B:[-160,240,-820,-470]};
const NAME={T:'東京風',L:'ロンドン風',D:'DC風',N:'新潟風',S:'上海風',B:'バルカ','-':'街の外'};
const town=(x,z)=>{for(const k in BX){const[a,b,c,d]=BX[k];if(x>a-15&&x<b+15&&z>c-15&&z<d+15)return k}return'-'};
(async()=>{const S=process.env.WORK||require('os').tmpdir(),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const get=async f=>{const c=await b.newContext({locale:'ja-JP',viewport:{width:320,height:200}}),p=await c.newPage();
  await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.min.js'))return r.fulfill({path:S+'/t/package/build/three.min.js',contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
  await p.goto('file://'+path.resolve(f));await p.waitForFunction('window.__ready',null,{timeout:150000});
  const v=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const seen=new Set(),C=[],q=v=>Math.round(v*20)/20;for(const[,L]of hash)for(const c of L)if(!seen.has(c)){seen.add(c);C.push([q(c.x),q(c.z),q(c.w),q(c.d)])}
   return{V:typeof VER==='string'?VER:'',C,E:edges.map(e=>[e.t,e.w,Math.round(e.len*100)].join()),T:trees.map(a=>[q(a[1]),q(a[2])])}});await c.close();return v};
 const a=await get(A),n=await get(B);await b.close();
 const out=(ok,m)=>{if(!ok)ng++;console.log(ok?'○':'×',m)},diff=(P,Q)=>{const m=new Map();for(const v of P)m.set(v+'',(m.get(v+'')||0)+1);const L=[];for(const v of Q){const c=m.get(v+'')||0;c?m.set(v+'',c-1):L.push(v)}return L};
 out(a.E.join('|')===n.E.join('|'),`道 ${a.E.length} → ${n.E.length} 本`);
 const tl=diff(n.T,a.T),tn=diff(a.T,n.T),cl=diff(n.C,a.C),cn=diff(a.C,n.C),by=(L,k)=>L.filter(v=>town(v[0],v[1])===k);
 for(const k of[...Object.keys(BX),'-']){const w=[by(tl,k),by(tn,k),by(cl,k),by(cn,k)];if(k==='-'&&!w.some(L=>L.length))continue;
  out(OK.includes(k)||(w[0].length<=2&&w[2].length<=5),`${NAME[k]}: 木 消えた${w[0].length} 増えた${w[1].length}　当たり判定 消えた${w[2].length} 増えた${w[3].length}${OK.includes(k)?'（わざと変えた街）':''}${w[2].length?'　消えた所の例 '+JSON.stringify(w[2].slice(0,4)):''}`)}
 process.exit(ng?1:0)})();
