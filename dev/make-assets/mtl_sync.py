# mats.json の平均の色を、gfx_fac.js の表に写す
import json,re
D='./fac/';p='./src/gfx_fac.js';s=open(p).read()
for k,v in json.load(open(D+'mats.json')).items():
    m='['+','.join(f'{x:.3f}'.lstrip('0') for x in v['mean'])+']';s,n=re.subn(r'(\b'+k+r':\[\d+,[\d.]+,[\d.]+,)\[[^\]]*\]',r'\g<1>'+m,s,count=1);assert n==1,k
open(p,'w').write(s);print(re.search(r'const MTL=.*?\};',s,re.S).group(0))
