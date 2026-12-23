/* 下見用：ブラウザを開いたままにして、好きな場面・時刻の絵をすぐ撮る。
   起動: node pr/scout.js &
   撮影: node pr/scout.js go '{"shot":"T1","t":[0,1,2],"W":640,"H":360,"n":4,"out":"a","cols":3}'   （まとめて1枚の絵にする）
   自由なカメラ: '{"free":[{"town":"T","time":2,"me":[-62,225,0],"p":[-62,1,215],"l":[-62,1.5,240],"fov":40,"v":9}],"out":"b"}'
   ページで JS を動かす: '{"js":"..."}'   場面の一覧を読み直す: '{"reload":1}'   ブラウザごと開き直す: '{"restart":1}'   終わる: '{"quit":1}' */
const http=require('http'),fs=require('fs'),{execFileSync}=require('child_process');
if(process.argv[2]==='go'){const a=process.argv[3],b=a.startsWith('@')?fs.readFileSync(a.slice(1)):a;const q=http.request({port:7788,method:'POST'},r=>{r.on('data',d=>process.stdout.write(d))});q.on('error',e=>console.log('下見サーバーにつながらない',e.message));q.end(b)}
else(async()=>{const{open,png,WORK}=require('./lib.js');let s=null,got=[];
 const boot=async()=>{if(s)await s.close();s=await open({w:480,h:270});s.sinks.px=(b,q)=>{got.push({b,w:+q.get('w'),h:+q.get('h'),n:q.get('n')})};console.log('ready',s.loadMs)};await boot();
 http.createServer((q,r)=>{const b=[];q.on('data',d=>b.push(d));q.on('end',async()=>{const t0=Date.now();let j;try{j=JSON.parse(Buffer.concat(b).toString()||'{}');got=[];
   if(j.quit){r.end('bye\n');await s.close();process.exit(0)}
   if(j.restart)await boot();else if(j.reload)await s.p.addScriptTag({path:__dirname+'/shots.js'});
   const res=await s.p.evaluate(async j=>{const o={L:[]};if(j.js)o.js=await(0,eval)(j.js);
     const shoot=async(S,ts)=>{PV.size(j.W||640,j.H||360);for(const t of ts){const L=j.L||PV.frame(S,t,{n:1,fps:30,meter:1});PV.frame(S,t,{n:j.n||2,fps:30,L,shut:j.shut});await fetch('/px?w='+PV.W+'&h='+PV.H+'&n='+encodeURIComponent((S.name||j.shot||'')+' '+t.toFixed(2)),{method:'POST',body:PV.pixels()});o.L.push(+L.toFixed(4))}};
     if(j.shot)for(const n of[].concat(j.shot)){if(!j.keep)PV.begin(n);SHOTS[n].name=n;const d=SHOTS[n].dur;await shoot(PV.shot,j.t==null?[0]:j.t==='all'?[...Array(j.k||4)].map((_,i)=>d*i/((j.k||4)-1)*.999):[].concat(j.t))}
     if(j.free){let i=0;for(const f of j.free){const S=SHOTS.free={name:f.name||String(i),seed:3,warm:4,dur:1,...f,drive(t){const v=f.v||0,h=f.me[2];Object.assign(me,{x:f.me[0]+sin(h)*v*t,z:f.me[1]+cos(h)*v*t,h,v,fx:sin(h),fz:cos(h),st:0,ax:0})},cam:()=>({...f})};PV.begin(f.same&&i?S:S);await shoot(S,[f.t||0]);i++}}
     return JSON.stringify(o)},j);
   if(got.length&&j.out){const W=got[0].w,H=got[0].h;got.forEach((g,i)=>fs.writeFileSync(`${WORK}/${j.out}_${i}.png`,png(g.b,g.w,g.h,{level:1})));
     execFileSync('python3',['-I',__dirname+'/sheet.py',`${WORK}/${j.out}.jpg`,String(j.cols||Math.ceil(Math.sqrt(got.length))),String(j.tw||W),...got.flatMap((g,i)=>[`${WORK}/${j.out}_${i}.png`,g.n])])}
   r.end(res.slice(0,3000)+' '+(Date.now()-t0)+'ms\n'+s.errs.splice(0).slice(0,4).join('\n'))}catch(e){r.end('ERR '+(e.message||e).slice(0,1500)+'\n'+s.errs.splice(0).slice(0,4).join('\n')+'\n')}})}).listen(7788,'127.0.0.1')})();
