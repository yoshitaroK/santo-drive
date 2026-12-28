# 乗用車を全部作って書き出す： WORK=作業用フォルダ python3 cars.py <出す場所/cars> [名前…]
import sys,os,time,importlib,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from carmesh import *;import carpack;from carparts import *
DROP=('ドアの線','線','霧灯','反射板','格子のふち','方向指示','窓のメッキ','帯','横の方向','ボンネット','後ろのとびら','後ろのバンパー','前のバンパー','戸のレール','下の銀','後ろの銀','柱','前のふち','後ろのふち','横のふち')
def build(k,n,lite=0):
    if k[:4]=='moto':   # スクーター
        import car_moto;t=time.time();M,F=car_moto.build(k,lite);W=weld(M,ao(F,*M.cat()[:2]),62 if lite else 34);print(k,'遠く用' if lite else '','点',len(W['P']),'三角(片側)',len(W['I'])//3,round(time.time()-t,1),'秒',flush=True);return W,[[0,0,0,0,0]]
    t=time.time();mod=importlib.import_module('car_'+dict(coach='bus',busc='bus').get(k,k));C=getattr(mod,k)();P,N=soup(C,n,HS.get(k,.0125)*(2 if lite else 1));M=Mesh();R=C.regions()
    if lite:R=[r[:5]+(dict(r[5],h=.010 if '灯火' in r[0] else .016,pre=[]),) for r in R if not r[0].startswith(DROP) and not (('灯火' in r[0]) and 'のふち' in r[0])]
    st=cut(M,C,P,N,R,C.p['col'],.010 if lite else TOL.get(k,.0030));M=thin(M,LITE.get(k,430) if lite else GOAL.get(k,2300),*((.05,.95,.5) if lite else (.06,.42,.80)));wells(M,C,6 if lite else 12);floor(M,C);i0=len(M.P)
    LQ[0]=1. if k=='hero' else .40
    if k in HS:mod.parts(M,C,lite)   # 箱型の車
    elif not lite and hasattr(mod,'parts'):mod.parts(M,C);[nplate(M,*a[:2],PL8[k][0],*a[2:]) for a in PL8[k][1:] if k!='hero']
    if lite and k in('taxi','cab'):
        from car_taxi import roofsign;roofsign(M,C,*((.05,1.708,(1,1,1)) if k=='taxi' else (.42,1.782,(1,.62,.20),.21,.060)),n=60)
    if lite and k in PL8:
        q=PL8[k]
        for a in q[1:]:nplate(M,*a[:2],q[0],*a[2:])

    half_only(M,i0);M.one=0;A=ao(C.F,*M.cat()[:2]);W=weld(M,A,24 if lite else 16);print(st) if '-v' in sys.argv else 0;print(k,'遠く用' if lite else '','点',len(W['P']),'三角(片側)',len(W['I'])//3,round(time.time()-t,1),'秒',flush=True);return W,(C.p['cabin'] if isinstance(C.p['cabin'][0],list) else [C.p['cabin']])
TOL=dict(hero=.0016,truck=.004,bus=.005,coach=.005,busc=.005);PL8=dict(hero=('plateW',(-1.866,.747),(1.942,.482)),sedan=('plateW',(-2.254,.700),(2.310,.430)),kei=('plateY',(-1.700,.655),(1.712,.530)),taxi=('plateG',(-2.190,.735),(2.214,.440)),cab=('plateL',(-2.270,.720,.26,.055),(2.300,.385,.26,.055)),suv=('plateW',(-2.372,.790),(2.402,.520)));GOAL=dict(hero=5200,ktruck=1500,truck=1500,bus=2300,coach=2200,busc=2400);LITE=dict(ktruck=260,truck=300,bus=420,coach=400,busc=460);HS=dict(ktruck=.014,truck=.016,bus=.021,coach=.021,busc=.021)
ALL=['hero','sedan','kei','taxi','cab','suv','ktruck','truck','bus','coach','busc','moto','moto2']
def job(a):return a,build(a.rstrip('_'),NN.get(a.rstrip('_'),1500) if a[-1]!='_' else 900,int(a[-1]=='_'))
NN=dict(hero=3000)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    out=sys.argv[1];want=[a for a in sys.argv[2:] if a[0]!='-'] or [k+s for k in ALL for s in('','_')]
    with ProcessPoolExecutor(4) as ex:D=dict(ex.map(job,want))
    print('全部',carpack.pack(D,out),'バイト')
