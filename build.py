#!/usr/bin/env python3
# src/ と assets/ を1つの index.html にまとめる：  python3 build.py
import base64,hashlib,json,os
V='5.3' # 版の番号。公開するたびに上げる
D=os.path.dirname(os.path.abspath(__file__));R=lambda p:open(os.path.join(D,p),encoding='utf8').read()
A={}
for f in sorted(os.listdir(D+'/assets')):
    if f.endswith('.webp'):A[f[:-5]]='data:image/webp;base64,'+base64.b64encode(open(D+'/assets/'+f,'rb').read()).decode()
out=[R('src/page_top.html').rstrip('\n'),'\n<script>window.ASSET='+json.dumps(A)+';']
if os.path.exists(D+'/assets/peds.json'):
    m=json.loads(R('assets/peds.json'));m['data']=base64.b64encode(open(D+'/assets/peds.bin','rb').read()).decode();out.append('window.PEDS='+json.dumps(m)+';')
if os.path.exists(D+'/assets/cars.json'):
    m=json.loads(R('assets/cars.json'));m['data']=base64.b64encode(open(D+'/assets/cars.bin','rb').read()).decode();out.append('window.CARS3='+json.dumps(m)+';')
if os.path.exists(D+'/assets/camel.json'):
    m=json.loads(R('assets/camel.json'));m['data']=base64.b64encode(open(D+'/assets/camel.bin','rb').read()).decode();out.append('window.CAMEL='+json.dumps(m)+';')
out.append('window.TREES='+R('assets/trees.json').strip()+';')
out.append('window.SKYJ='+json.dumps(json.loads(R('assets/sky.json')))+';</script>\n<script>\n')
for f in ['1_base.js','gfx.js','gfx_new.js','gfx_fac.js','3_draw.js','3a_draw_new.js','3b_tree.js','3c_shop.js','3d_street.js','3e_props.js','3f_door.js','3g_life.js','3h_desert.js','3i_roof.js','4_town.js','4n_niigata.js','4s_shanghai.js','4b_balka.js','4p_ports.js','5a_cars.js','5a_carmesh.js','5b_cars_new.js','5_traffic.js','6_drive.js','6a_ride.js','6b_walk.js','6c_ship.js','6d_battle.js','6e_bot.js','6f_fighter.js','6g_battle_ui.js','7_sky.js','7a_snow.js','8_ui.js','8a_hands.js','9_loop.js']:out.append(R('src/'+f))
out.append(R('src/page_end.html'))
s=''.join(out);V+='-'+hashlib.sha1(s.encode()).hexdigest()[:5];s=s.replace('<script>window.ASSET=','<script>window.VERSION='+json.dumps(V)+';window.ASSET=',1)
open(D+'/index.html','w',encoding='utf8').write(s);open(D+'/version.txt','w').write(V+'\n') # version.txt: 遊んでいる人に、新しい版が出たことを知らせるため
print(V,'index.html',round(len(s.encode())/1e6,2),'MB')
