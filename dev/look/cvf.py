# 好きな所から撮る（自分の車もほかの車も写さない）： cvf.py <port> <前置き> "<名前>:<時間>:cx,cy,cz,tx,ty,tz" …
import json,subprocess,sys,os
H=os.path.dirname(os.path.abspath(__file__))
port,pre=sys.argv[1:3];J=[{"js":"gmode='d';if(menuOpen){selectTown('T');start()}$('hud').style.opacity=0;setView(0);0","n":1}]
for a in sys.argv[3:]:
    n,t,c=a.split(':');c=[float(x) for x in c.split(',')]
    J.append({"js":f"setTime({t},true);at({c[0]}-16,{c[2]}-9,0);cam({','.join(map(str,c))});0","n":11})
    J.append({"js":"for(const c of cars)c.on=false;0","n":1,"f":f"{pre}_{n}"})
J.append({"js":"window.__c=null;0"});print(subprocess.run([H+'/c.sh',port,json.dumps({"jobs":J})],capture_output=True,text=True).stdout)
