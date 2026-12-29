# バトルで空から降りる所を撮る： para.py <port> <前置き> <街>:<時間>:<コマ数> …
import json,os,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));port,pre=sys.argv[1:3];J=[]
for a in sys.argv[3:]:
    k,t,n=a.split(':')
    J.append({"js":f"(()=>{{window.__c=null;$('hud').style.opacity=1;goTown('{k}');curTown='{k}';setTime({t},true);makeFighters();startB('{k}',1);for(const f of BF)f.rgb=lin(f.col);if(ride!=='fight')setRide('fight');const p=BF[0],T=TOWN['{k}'];return [ride,Math.round(p.x),Math.round(p.y),Math.round(p.z)]}})()","n":int(n),"f":f"{pre}_{k}{n}"})
    J.append({"js":"(()=>{const p=BF[0];return [ride,p.st,Math.round(p.x),Math.round(p.y),Math.round(p.z),renderer.info.render.calls,renderer.info.render.triangles]})()","n":0})
print(subprocess.run([H+'/c.sh',port,json.dumps({"jobs":J})],capture_output=True,text=True).stdout)
