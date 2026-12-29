# 空から降りる場面の重さ： skyperf.py <port> <街>:<x>:<z>:<高さ> …（向きは街のまん中）
import json,os,subprocess,sys,re
H=os.path.dirname(os.path.abspath(__file__));port=sys.argv[1];J=[{"js":"window.__c=null;window.__pr0=window.__pr0||quality.pr;quality.pr=.2;resize();0","n":1}]
for a in sys.argv[2:]:
    k,x,z,y=a.split(':')
    J.append({"js":f"(()=>{{goTown('{k}');curTown='{k}';setTime(0,true);makeFighters();startB('{k}',1);for(const f of BF)f.rgb=lin(f.col);if(ride!=='fight')setRide('fight');const p=BF[0],b=TOWN['{k}'];let c=0,t=0;for(let i=0;i<8;i++){{p.x={x};p.z={z};p.y={y};p.h=p.yaw=Math.atan2({{T:0,L:-360,D:400,N:0,S:678,B:40}}['{k}']-p.x,{{T:330,L:-160,D:-170,N:775,S:360,B:-640}}['{k}']-p.z);p.pit=.5;cullT=0;tick(1/30);draw();if(i>3){{c+=renderer.info.render.calls;t+=renderer.info.render.triangles}}}}return '{k} 高さ{y} 命令'+Math.round(c/4)+' 三角'+Math.round(t/4000)+'千'}})()","n":0})
J.append({'js':'quality.pr=window.__pr0;resize();0'})
r=subprocess.run([H+'/c.sh',port,json.dumps({"jobs":J})],capture_output=True,text=True).stdout
print('\n'.join(re.findall(r'[TLDNSB] 高さ[^"\\]*',r)) or r[:900])
