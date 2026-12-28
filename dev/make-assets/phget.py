# Poly Haven から1つ取る： python3 -I phget.py <id> <解像度> <種類 gltf|tex|hdri> [地図の名前...]
import sys,json,os,subprocess,concurrent.futures as cf
ident,res,kind=sys.argv[1:4];maps=sys.argv[4:]
base=os.environ.get('WORK','.')+f'/ph/{ident}_{res}'   # WORK=作業用フォルダ
if os.path.isdir(base) and os.path.exists(base+'/.ok'):print('ある',base);sys.exit()
os.makedirs(base,exist_ok=True)
def get(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for _ in range(4):
        r=subprocess.run(['curl','-sf','--max-time','900','-o',p,u])
        if r.returncode==0:return
    raise SystemExit('失敗 '+u)
j=json.loads(subprocess.run(['curl','-sf','--max-time','60','https://api.polyhaven.com/files/'+ident],capture_output=True).stdout)
jobs=[]
if kind=='gltf':
    x=j['gltf'][res]['gltf'];jobs.append((x['url'],base+'/'+os.path.basename(x['url'])))
    for k,v in x.get('include',{}).items():
        q=os.path.normpath(k)
        if q.startswith('..') or q.startswith('/'):raise SystemExit('変な場所 '+k)
        jobs.append((v['url'],base+'/'+q))
elif kind=='tex':
    for m in maps:
        x=j[m][res];x=x.get('png') or x.get('jpg') if m not in('Diffuse','diff') else x.get('jpg') or x.get('png');jobs.append((x['url'],base+'/'+m+os.path.splitext(x['url'])[1]))
elif kind=='hdri':
    x=j['hdri'][res]['hdr'];jobs.append((x['url'],base+'/a.hdr'))
with cf.ThreadPoolExecutor(6) as e:list(e.map(lambda a:get(*a),jobs))
open(base+'/.ok','w').write('1');print('OK',base,sum(os.path.getsize(p) for _,p in jobs)//1000000,'MB')
