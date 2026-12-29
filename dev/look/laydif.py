# 当たり判定が、前の版と今の版でどう変わったか： laydif.py <前のport> <今のport>
import json,subprocess,sys,os
H=os.path.dirname(os.path.abspath(__file__))
from collections import Counter
js="""(()=>{const seen=new Set(),C=[];for(const[k,L]of hash)for(const c of L)if(!seen.has(c)){seen.add(c);C.push([c.x,c.z,c.w,c.d].map(v=>Math.round(v*20)/20).join())}
return JSON.stringify({C,E:edges.map(e=>[e.t,e.w,Math.round(e.len*100)].join()),T:trees.map(a=>[a[1],a[2]].map(v=>Math.round(v*20)/20).join())})})()"""
def get(p):
    r=subprocess.run([H+'/c.sh',p,json.dumps({"jobs":[{"js":js,"n":0}]})],capture_output=True,text=True).stdout
    i=r.find('[');return json.loads(json.JSONDecoder().raw_decode(r[i:])[0][0])
a,b=get(sys.argv[1]),get(sys.argv[2])
for k in 'ET':print({'E':'道','T':'木'}[k],len(a[k]),len(b[k]),'同じ' if a[k]==b[k] else 'ちがう')
A,B=Counter(a['C']),Counter(b['C']);L=list((A-B).elements());N=list((B-A).elements());f=lambda L:[tuple(map(float,q.split(','))) for q in L]
inB=lambda q:-165<q[0]<245 and -825<q[1]<-465
print('当たり判定',len(a['C']),'→',len(b['C']),' 消えた',len(L),' 増えた',len(N))
for n,S in(('消えた',f(L)),('増えた',f(N))):
    o=[q for q in S if not inB(q)];print(n,'バルカの外:',len(o),o[:8]);i=[q for q in S if inB(q)];print(n,'バルカの中:',len(i),i[:14])
