# 画面が消えた時に開き直すか： lost.py <port>
import json,subprocess,sys,time,os
H=os.path.dirname(os.path.abspath(__file__))
def c(j,n=0):return subprocess.run([H+'/c.sh',sys.argv[1],json.dumps({"jobs":[{"js":j,"n":n}]})],capture_output=True,text=True).stdout.strip()[:300]
print('前',c("window.__mark=1;sessionStorage.lost||'なし'"))
print(c("setTimeout(()=>renderer.forceContextLoss(),50);0"));time.sleep(22)
print('後',c("(window.__mark||'新しいページ')+' '+(window.__ready||'準備中')+' '+sessionStorage.lost+' '+$('lmsg').textContent"))
