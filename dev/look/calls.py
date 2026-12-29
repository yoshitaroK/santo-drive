# いちばん重い場面で、材料ごとの描く命令と三角形を数える： calls.py <port> <街> <何か所>
import json,subprocess,sys,os
H=os.path.dirname(os.path.abspath(__file__))
port,k,n=sys.argv[1:4]
js="""(()=>{gmode='d';window.__c=null;setView(0);const pr=quality.pr;quality.pr=.2;resize();const E=edges.filter(e=>!e.bridge&&e.t==='%s');let best=null;for(let i=0;i<%s;i++){const o=.3,e=E[Math.floor((i+o)*E.length/%s)%%E.length],q=e.poly.at(e.len*(.3+.4*((i*.37+o)%%1))),sd=TOWN['%s'].side*(-1),r=i%%2?-1:1,w=e.w>=13?e.w*.3:e.w*.24,hx=q.dx*r,hz=q.dz*r;at(q.x-hz*w*sd,q.z+hx*w*sd,Math.atan2(hx,hz));cullT=0;for(let j=0;j<4;j++){tick(1/30);draw()}const c=renderer.info.render.calls,t=renderer.info.render.triangles;if(!best||c>best.c)best={c,t,x:Math.round(q.x),z:Math.round(q.z),h:+Math.atan2(hx,hz).toFixed(2)}}
at(best.x,best.z,best.h);cullT=0;for(let j=0;j<3;j++){tick(1/30);draw()}
const cnt={},R=renderer,o=R.renderBufferDirect.bind(R);let on=0;R.renderBufferDirect=function(cam,sc,g,m,ob,gr){const p=(cam.isOrthographicCamera?'S ':cam===camera?'M ':'R ')+(ob.name?ob.name.split('|')[1]||ob.name:(ob.isInstancedMesh?'inst':m.name||m.type));const a=cnt[p]||(cnt[p]=[0,0]);a[0]++;const idx=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0);a[1]+=Math.min(idx,g.drawRange.count)/3*(ob.isInstancedMesh?ob.count:1);return o(cam,sc,g,m,ob,gr)};for(let j=0;j<4;j++){tick(1/30);draw()}R.renderBufferDirect=o;quality.pr=pr;resize();
return JSON.stringify([best,Object.entries(cnt).map(([k,v])=>[k,v[0]/4,Math.round(v[1]/4000)]).sort((a,b)=>b[1]-a[1]).slice(0,34)])})()"""%(k,n,n,k)
r=subprocess.run([H+'/c.sh',port,json.dumps({"jobs":[{"js":js,"n":0}]})],capture_output=True,text=True).stdout
i=r.find('[');v=json.loads(json.JSONDecoder().raw_decode(r[i:])[0][0]);print(v[0]);print('  '.join(f'{a} {b}/{c}千' for a,b,c in v[1]))
