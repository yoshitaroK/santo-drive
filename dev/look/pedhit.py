# 歩く人が、当たり判定のある物の中に入らないか： pedhit.py <port> <街>…
import json,subprocess,sys,os
H=os.path.dirname(os.path.abspath(__file__))
J=[]
for k in sys.argv[2:]:
    J.append({"js":f"""(()=>{{window.__c=null;quality.pr=.2;resize();const E=edges.filter(e=>!e.bridge&&e.t==='{k}');let hit=0,n=0;const W={{}};for(let s=0;s<8;s++){{const e=E[Math.floor((s+.5)*E.length/8)],q=e.poly.at(e.len*.5);at(q.x,q.z,Math.atan2(q.dx,q.dz));for(let i=0;i<150;i++){{tick(1/15);if(i%5)continue;for(const p of peds){{if(!(p.x>-1e4)||p.y>5)continue;n++;for(const b of near(p.x,p.z)){{const u=(p.x-b.x)*b.c-(p.z-b.z)*b.s,v=(p.x-b.x)*b.s+(p.z-b.z)*b.c;if(Math.abs(u)<b.w-.05&&Math.abs(v)<b.d-.05){{hit++;const c=b.x.toFixed(0)+','+b.z.toFixed(0)+','+(b.w*2).toFixed(1)+'x'+(b.d*2).toFixed(1);W[c]=(W[c]||0)+1;break}}}}}}}}}}return '{k} 調べた '+n+' 中に入った '+hit+' '+JSON.stringify(W).slice(0,400)}})()""","n":0})
J.append({"js":"quality.pr=window.__pr0||2;resize();0","n":0})
print(subprocess.run([H+'/c.sh',sys.argv[1],json.dumps({"jobs":J})],capture_output=True,text=True).stdout[:1600])
