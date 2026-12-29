# ページの中の式を1つ計算して見せる： ev.py <port> '<式>'
import json,subprocess,sys,os
H=os.path.dirname(os.path.abspath(__file__))
r=subprocess.run([H+'/c.sh',sys.argv[1],json.dumps({"jobs":[{"js":"JSON.stringify("+sys.argv[2]+")","n":0}]})],capture_output=True,text=True).stdout
i=r.find('[');print(json.JSONDecoder().raw_decode(r[i:])[0][0] if i>=0 else r)
