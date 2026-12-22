/* 場面の一覧（ページ側）。時刻は場面の始まりからの秒。1拍=14コマ、1小節=56コマ（30コマ/秒、128.57拍/分）
   考え方：「同じ車、変わる街」。街が変わる所では、カメラと車の位置関係（R1・R2・R3）を保ったまま続ける
*/
var BAR=56/30,BEAT=14/30,SHOTS={};
{
const K=PV.keys;
/* 街をまたいで続くカメラ。k=[右,上,前, 見る所の右,上,前, 画角]、τ=切り替わりからの秒 */
const R1=τ=>K([[-BAR,[.9,.62,-5.6, 3.2,2.3,18, 44]],[0,[1.75,.95,-7.1, 5.2,4.2,30, 46]],[BAR,[2.05,1.15,-7.9, 6,5.6,34, 46]]],τ);      // 後ろ・低い
const R2=τ=>K([[-BAR,[-2.2,.95,6.6, 1.3,3.2,-14, 44]],[0,[-3,.62,8.4, 1.6,3.4,-16, 42]],[BAR,[-3.7,.55,9.6, 1.9,4.6,-20, 40]]],τ);     // 前・低い
const R3=τ=>K([[-BAR,[26.4,1.15,-1.2, 0,2.7,-1.2, 21]],[0,[26.4,1.05,-1.2, 0,2.25,-1.2, 23.2]],[BAR,[26.4,1.0,-1.2, 0,2.1,-1.2, 24]]],τ);   // 真横・望遠
const line=(e,dir,ln=0)=>lane(edges[e],dir,ln);

/* 1-2小節 東京風：路地で走り出す */
SHOTS.S1={town:'T',time:2,dur:2*BAR,seed:11,warm:9,ev:.74,
  drive(t){const P=this.P||=PV.path([[-62,190],[-62,230],[-62,280],[-62,328]]),q=(this.V||=PV.speed([[.6,0],[1.1,2.2],[2.2,7],[4.2,12.5]]))(t);PV.along(P,35+(t<.6?0:q.s),t<.6?0:q.v,t<.6?0:q.a);input.brake=t<.5?1:0},
  cam(t){const w=PV.sway(t,.5),p=K([[0,[-60.55,.42,219.4]],[1.3,[-60.6,.46,220.0]],[2*BAR,[-60.5,1.05,223.4]]],t),l=K([[0,[-62.6,1.55,236]],[1.3,[-62.5,1.9,238]],[2*BAR,[-62.3,4.5,262]]],t);
    return{p:p.map((v,i)=>v+w.p[i]),l:l.map((v,i)=>v+w.l[i]),fov:K([[0,38],[2*BAR,41]],t),ap:.12,focus:max(4,hypot(me.x-p[0],me.z-p[2])-1.6)}},   // ピントは車を追い、街の明かりがぼけた丸から形になっていく
  cast2(){PV.clearPeds(p=>abs(p.x+62)<4&&p.z<234)}};
/* 3小節 東京風：路地を望遠で正面から */
SHOTS.S2={town:'T',time:2,dur:BAR,seed:5,warm:8,ev:.76,
  drive(t){const P=this.P||=PV.path([[-62,190],[-62,230],[-62,280],[-62,328]]);PV.along(P,56+10.5*max(t,-3),10.5)},
  cam(t){const w=PV.sway(t,.6);return{p:[-62.9+w.p[0],.85+w.p[1],285+w.p[2]-t*.7],l:[-62+w.l[0]*.6,1.35+w.l[1]*.6,240],fov:15,focus:37-10*t,ap:.10}},
  cast2(){PV.clearPeds(p=>abs(p.x+62)<5&&p.z>262&&p.z<290)}};
/* 4小節 東京風：大通り。R1 で次の街へ */
SHOTS.S3={town:'T',time:2,dur:BAR,seed:21,warm:10,ev:.76,
  drive(t){const P=this.P||=PV.path([[-18.2,214],[-18.2,260],[-18.2,320],[-18.2,380],[-18.2,440]]);PV.along(P,66+13*max(t,-5),13)},cam(t){return PV.rig(R1(t-BAR),t)}};
/* 5小節 ロンドン風：橋。時計塔と赤い2階建てバス */
SHOTS.S4={town:'L',time:1,dur:BAR,seed:4,warm:8,
  drive(t){const P=this.P||=line(46,1);PV.along(P,14+11.5*max(t,-1),11.5)},cam(t){return PV.rig(R1(t),t)},
  cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<60);PV.put(0,{type:'bus',e:46,dir:-1,s:30,v:8.5});PV.put(1,{type:'cab',e:46,dir:-1,s:48,v:8.5,col:'#15171a'});PV.put(2,{type:'cab',e:46,dir:1,s:52,v:10,col:'#15171a'})}};
/* 6小節 ロンドン風：塔のある橋を、前から */
SHOTS.S5={town:'L',time:1,dur:BAR,seed:9,warm:8,
  drive(t){const P=this.P||=PV.path([[-246.6,-104],[-247.3,-84],[-247.6,-72],[-249.6,-50],[-253,-26],[-255,-12]]);PV.along(P,35.4+11.5*max(t,-2),11.5)},cam(t){return PV.rig(R2(t-BAR),t)},
  cast2(){PV.clearPeds(p=>p.z>-62&&p.z<-14&&p.x>-262&&p.x<-240)}};
/* 7小節 ワシントンDC風：白いドームを背に、前から */
SHOTS.S6={town:'D',time:0,dur:BAR,seed:6,warm:8,
  drive(t){const P=this.P||=PV.path([[540,-97.2],[500,-97.2],[450,-97.2],[404,-97.2]]);PV.along(P,58+12*max(t,-3),12)},cam(t){return PV.rig(R2(t),t)}};
/* 8小節 ワシントンDC風：芝生の向こうのドームと、真横から */
SHOTS.S7={town:'D',time:0,dur:BAR,seed:8,warm:8,
  drive(t){const P=this.P||=PV.path([[395.4,-198],[395.4,-170],[395.4,-140],[395.4,-104]]);PV.along(P,40+10.5*max(t,-2),10.5)},cam(t){return PV.rig(R3(t-BAR),t,.6)}};
/* 9-10小節 新潟風（見せ場）：R3 のまま水田へ。カメラが水面すれすれまで沈み、雪山と車がさかさまに映る → 上がって、空を映す田んぼが広がる
   水だけの田んぼ（x41-69, z783-852）ごしに、農道 x=72 を南へ走る車を撮る */
SHOTS.S8={town:'N',time:1,dur:2*BAR,seed:14,warm:6,reg:[72,835],
  drive(t){const P=this.P||=PV.path([[72.9,770],[72.9,800],[72.9,840],[72.9,900]]);PV.along(P,47.5+7*max(t,-3.5),7)},
  cam(t){return PV.rig(K([[-.5,[26.4,1.05,-1.2, 0,2.25,-1.2, 23.2]],[0,[26.4,1.05,-1.2, 0,2.25,-1.2, 23.2]],[.8,[26.4,.34,-1.2, 0,1.2,-1.2, 27]],[1.75,[26.8,.32,-1.4, 0,1.3,-1.4, 27.6]],[2.75,[32,4.6,-5.5, -6,2.8,-1.6, 32]],[2*BAR,[40,10.5,-10, -12,4,-1.4, 37]]],t),t,.5)},
  cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<60);PV.clearPeds(p=>hypot(p.x-me.x,p.z-me.z)<400)}};
/* 11小節 上海風：川の上から、光る塔の街へ下りていく */
SHOTS.S9={town:'S',time:2,dur:BAR,seed:12,warm:7,reg:[640,370],
  drive(t){const P=this.P||=PV.path([[470,361.98],[560,361.98],[640,361.98],[740,361.98]]);PV.along(P,118+13*max(t,-4),13)},
  cam(t){const w=PV.sway(t,.5),p=K([[-.6,[559,27,297]],[0,[563,25,299]],[BAR,[591,9.5,307]],[BAR+.6,[595,7.5,308]]],t),l=K([[-.6,[735,45,352]],[0,[735,44,352]],[BAR,[735,38,352]],[BAR+.6,[735,37,352]]],t);return{p:p.map((v,i)=>v+w.p[i]),l:l.map((v,i)=>v+w.l[i]*3),fov:53,near:.8}},env(){return[620,16,330]}};
/* 12小節 上海風：斜張橋の上、車の後ろ。最後はゲームの画面と同じカメラになる */
SHOTS.S10={town:'S',time:2,dur:BAR,seed:17,warm:7,
  drive(t){const P=this.P||=PV.path([[540,361.98],[600,361.98],[660,361.98],[740,361.98]]);PV.along(P,58+13*max(t,-3),13);me.cH=me.h},
  cam(t){const a=[1.75,.95,-7.1, .6,6.2,30, 47],D=6.3+13*.05,f=(30+D)/(3.4+D),b=[0,2.55,-D, 0,2.55+(1.15-2.55)*f,30, 56],e=PV.ease(clamp((t-.3)/(BAR-.35),0,1)),r=PV.rig(PV.mix(a,b,e),t,1-e);r.sh=.03*e;return r},
  cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<26)}};

/* 13-14小節 実際のゲーム画面（操作の計算もゲームのまま）。H=横画面、P=たて画面のスマホ */
const line2=p=>PV.path(p),G={
 T:{town:'T',time:2,seed:31,ev:.9,P:()=>PV.path([[-62,190],[-62,230],[-62,280],[-62,345]]),s:33,v:3.5,cast2(){PV.clearPeds(p=>abs(p.x+62)<1.6);PV.clear(c=>abs(c.x+62)<3)}},
 L:{town:'L',time:1,seed:32,P:()=>line(46,1),s:16,v:11,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<45);PV.put(0,{type:'bus',e:46,dir:-1,s:34,v:8});PV.put(1,{type:'cab',e:46,dir:1,s:50,v:11.5,col:'#15171a'})}},
 D:{town:'D',time:0,seed:33,P:()=>PV.path([[300,-92.78],[340,-92.78],[380,-92.78],[420,-92.78],[460,-92.78]]),s:96,v:12,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<30)}},
 N:{town:'N',time:1,seed:34,P:()=>line2([[-10,773],[60,773],[120,773],[190,773]]),s:30,v:12,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<45)}},
 S:{town:'S',time:2,seed:35,ev:.95,P:()=>line2([[640,361.98],[700,361.98],[760,361.98],[815,361.98]]),s:52,v:11,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<34)}}};
const play=(g,o)=>({warm:6,auto:1,hud:1,...g,P:null,drive(t){this.P||=g.P();const v=o.v??g.v;PV.along(this.P,(o.s??g.s)+v*t,v)},cam(){return this.view===2?PV.driver():PV.chase(this.port)},...o});
for(const k of'TLDN')SHOTS['H'+k]=play(G[k],{dur:BEAT,...(k==='N'&&{v:4.9})});   // 新潟風は「40」の速度標識の横を通るので、40 km/h くらいで走る
SHOTS.HS=play(G.S,{dur:2*BEAT});
SHOTS.HC=play(G.S,{dur:2*BEAT,view:2,s:G.S.s+16});
for(const k of'TLDNS')SHOTS['P'+k]=play(G[k],{dur:BAR,port:1,s:G[k].s+(k==='S'?0:4)});
/* 15小節の背景と、最後の題名の背景：夕方の海 */
SHOTS.E1={town:'L',time:1,dur:BAR+105/30,seed:15,warm:8,ev:.62,reg:[-330,190],
  drive(t){const P=this.P||=line(117,1);PV.along(P,118+10*(t+3),10)},
  cam(t){const w=PV.sway(t,.35);return{p:[-268+w.p[0]-t*.45,2.6+w.p[1]+t*.05,139+w.p[2]+t*.2],l:[-343+w.l[0],15.5+w.l[1],176],fov:44}},env(){return[-280,4,150]}};
}
