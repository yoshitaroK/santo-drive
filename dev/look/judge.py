# 数字だけを出すテスト（壁抜け・橋・渋滞）の合否を決める： judge.py <結果のフォルダー>   × があれば終了コード 1
import json,sys
D=sys.argv[1]+'/';ng=0
def ok(m,c,x=''):
    global ng
    ng+=not c;print('  ○' if c else '  ×',m,x)
def rd(f):return [json.loads(l[len('undefined '):]) for l in open(D+f,encoding='utf8') if l.startswith('undefined ')]
try:
    r=rd('walls.txt');ok('壁抜け：でたらめに540回走って、建物の中や海に入らない',len(r)==1 and r[0][0]==[],r[0][0][:4] if r else '結果がない')
    r=rd('bridge.txt');L=r[0][0]['r'] if r else [];B=[q for q in L if q[0].startswith('bridge')]
    ok('橋：16通り（8本を両方向）を、ぶつからずに渡れる',len(B)==16 and all(q[-1] and q[6]==0 for q in B),[q for q in B if not q[-1] or q[6]])
    ok('街の道：最後まで走れる（急カーブで街灯に触れるのは1回まで）',all(q[-1] and q[6]<=1 for q in L),[q for q in L if not q[-1] or q[6]>1])
    r=rd('traffic.txt');T=r[-1][0][0] if r else []
    ok('ほかの車：重なりが0.5%以下、長い停止が45秒以下、35秒をこえる停止が1%以下',len(T)==6 and all(float(q[4])<=.5 and q[6]<=45 and float(q[8])<=1 for q in T),[[q[0],'重なり',q[4],'停止',q[6]] for q in T])
except Exception as e:ok('結果を読める',False,repr(e))
print('全部○' if not ng else f'×が {ng}件');sys.exit(1 if ng else 0)
