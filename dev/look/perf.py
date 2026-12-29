# 1コマに描く量をくらべる： perf.py <port> "<街>:<何か所>" …   （走っているときの、ふつうのコマ）
import json,subprocess,sys,re,os
H=os.path.dirname(os.path.abspath(__file__))
port=sys.argv[1];J=[{"js":"gmode='d';if(menuOpen){selectTown('T');start()}window.__c=null;setView(0);window.__pr0=window.__pr0||quality.pr;quality.pr=.2;resize();window.__sp=(k,n,o)=>{const E=edges.filter(e=>!e.bridge&&e.t===k);const L=[];for(let i=0;i<n;i++){const e=E[Math.floor((i+o)*E.length/n)%E.length],q=e.poly.at(e.len*(.3+.4*((i*.37+o)%1))),sd=TOWN[k].side*(-1),r=i%2?-1:1,w=e.w>=13?e.w*.3:e.w*.24;const hx=q.dx*r,hz=q.dz*r;L.push([q.x-hz*w*sd,q.z+hx*w*sd,Math.atan2(hx,hz)])}return L};0","n":1}]
A=sys.argv[2:]
for a in A:
    k,n=a.split(':')
    J.append({"js":f"(()=>{{let S=[0,0,0,0];const L=__sp('{k}',{n},.3);for(const p of L){{at(p[0],p[1],p[2]);cullT=0;for(let i=0;i<3;i++){{tick(1/30);draw()}}let c=0,t=0;for(let i=0;i<4;i++){{tick(1/30);draw();c+=renderer.info.render.calls;t+=renderer.info.render.triangles}}S[0]+=c/4;S[1]+=t/4;S[2]=Math.max(S[2],c/4);S[3]=Math.max(S[3],t/4)}}return '{k} 平均 命令'+Math.round(S[0]/L.length)+' 三角'+Math.round(S[1]/L.length/1000)+'千  最大 命令'+Math.round(S[2])+' 三角'+Math.round(S[3]/1000)+'千'}})()"})
J.append({'js':'quality.pr=window.__pr0;resize();0'})
r=subprocess.run([H+'/c.sh',port,json.dumps({"jobs":J})],capture_output=True,text=True).stdout
print('\n'.join(re.findall(r'[TLDNSB] 平均[^"\\]*',r)) or r[:900])

if 'E: ' in r or 'ERR' in r:print('エラー！',r[-1500:])
