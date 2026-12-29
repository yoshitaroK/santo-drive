# 運転中の見え方を、道の番号で撮る： drv.py <port> <前置き> "<街>:<級>:<何本目>:<割合>:<時間>" …
import json,subprocess,sys,os
H=os.path.dirname(os.path.abspath(__file__))
port,pre=sys.argv[1:3]
J=[{"js":"window.__c=null;gmode='d';selectTown('T');if(menuOpen)start();$('hud').style.opacity=0;setView(0);0","n":1}]
for a in sys.argv[3:]:
    k,c,i,f,t=a.split(':')
    J.append({"js":f"(()=>{{setTime({t},true);const E=edges.filter(e=>e.t==='{k}'&&e.cls==={c}&&e.len>40),e=E[{i}%E.length],A=lane(e,1,0),q=A.at(A.len*{f});teleport(q.x,q.z,Math.atan2(q.dx,q.dz));me.v=9;me.vx=me.fx*9;me.vz=me.fz*9;return[e.id,q.x,q.z].map(v=>+v.toFixed(1))}})()","n":16,"f":f"{pre}_{k}{c}{i}{t}"})
print(subprocess.run([H+'/c.sh',port,json.dumps({"jobs":J})],capture_output=True,text=True).stdout)
