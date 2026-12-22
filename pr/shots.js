/* 場面の一覧（ページ側）。時刻は場面の始まりからの秒。1拍=14コマ、1小節=56コマ（30コマ/秒、128.57拍/分）
   考え方：「同じ車、変わる街」。街が変わる所では、カメラと車の位置関係（R1・R2・R3）を保ったまま続ける
   PH=1 の場面は、新しい街（新潟風・上海風）ができるまでの仮の映像 */
var BAR=56/30,BEAT=14/30,SHOTS={};
{
const K=PV.keys;
/* 街をまたいで続くカメラ。k=[右,上,前, 見る所の右,上,前, 画角]、τ=切り替わりからの秒 */
const R1=τ=>K([[-BAR,[.9,.62,-5.6, 3.2,2.3,18, 44]],[0,[1.75,.95,-7.1, 5.2,4.2,30, 46]],[BAR,[2.05,1.15,-7.9, 6,5.6,34, 46]]],τ);      // 後ろ・低い
const R2=τ=>K([[-BAR,[-2.2,.95,6.6, 1.3,3.2,-14, 44]],[0,[-3,.62,8.4, 1.6,3.4,-16, 42]],[BAR,[-3.7,.55,9.6, 1.9,4.6,-20, 40]]],τ);     // 前・低い
const R3=τ=>K([[-BAR,[26.4,1.15,-1.2, 0,2.9,-1.2, 19]],[.5,[26.4,1.15,-1.2, 0,2.9,-1.2, 19]],[1.6*BAR,[37,8.5,-13, -9,3.4,5, 31]],[2*BAR,[39,9.6,-14.5, -9.6,3.4,5.6, 32]]],τ);   // 真横・望遠 → 上がって広がる
const line=(e,dir,ln=0)=>lane(edges[e],dir,ln);

/* 1-2小節 東京風：路地で走り出す */
SHOTS.S1={town:'T',time:2,dur:2*BAR,seed:11,warm:9,ev:.74,
  drive(t){const P=this.P||=PV.path([[-62,190],[-62,230],[-62,280],[-62,328]]),q=(this.V||=PV.speed([[.6,0],[1.1,2.2],[2.2,7],[4.2,12.5]]))(t);PV.along(P,35+(t<.6?0:q.s),t<.6?0:q.v,t<.6?0:q.a);input.brake=t<.5?1:0},
  cam(t){const w=PV.sway(t,.5),p=K([[0,[-61.15,.40,218.3]],[1.3,[-61.2,.44,219.0]],[2*BAR,[-61.75,2.35,224.6]]],t),l=K([[0,[-62.05,1.75,236]],[1.3,[-62.05,2.1,238]],[2*BAR,[-62.05,6.8,262]]],t);return{p:p.map((v,i)=>v+w.p[i]),l:l.map((v,i)=>v+w.l[i]),fov:K([[0,37],[2*BAR,43]],t)}},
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
  drive(t){const P=this.P||=PV.path([[-246.6,-104],[-247.3,-84],[-247.6,-72],[-249.6,-50],[-253,-26],[-255,-12]]);PV.along(P,40+11.5*max(t,-2),11.5)},cam(t){return PV.rig(R2(t-BAR),t)},
  cast2(){PV.clearPeds(p=>p.z>-62&&p.z<-14&&p.x>-262&&p.x<-240)}};
/* 7小節 ワシントンDC風：白いドームを背に、前から */
SHOTS.S6={town:'D',time:0,dur:BAR,seed:6,warm:8,
  drive(t){const P=this.P||=PV.path([[540,-97.2],[500,-97.2],[450,-97.2],[404,-97.2]]);PV.along(P,58+12*max(t,-3),12)},cam(t){return PV.rig(R2(t),t)}};
/* 8小節 ワシントンDC風：芝生の向こうのドームと、真横から */
SHOTS.S7={town:'D',time:0,dur:BAR,seed:8,warm:8,
  drive(t){const P=this.P||=PV.path([[395.4,-198],[395.4,-170],[395.4,-140],[395.4,-104]]);PV.along(P,38+10.5*max(t,-2),10.5)},cam(t){return PV.rig(R3(t-BAR),t,.6)}};
/* 9-10小節 新潟風（仮：夕方の海の橋） */
SHOTS.S8={PH:1,town:'L',time:1,dur:2*BAR,seed:14,warm:6,
  drive(t){const P=this.P||=line(117,1);PV.along(P,P.len-88+10.5*max(t,-5),10.5)},cam(t){return PV.rig(R3(t),t,.6)},
  cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<75)}};
/* 11小節 上海風（仮：東京風の夜を上から） */
SHOTS.S9={PH:1,town:'T',time:2,dur:BAR,seed:12,warm:8,ev:.9,reg:[-62,270],
  drive(t){const P=this.P||=PV.path([[-62,190],[-62,230],[-62,280],[-62,328]]);PV.along(P,36+10*max(t,-3),10)},
  cam(t){const w=PV.sway(t,.5),p=K([[0,[-57,27,203]],[BAR,[-59,21,211]]],t),l=K([[0,[-66,21,330]],[BAR,[-63,15,330]]],t);return{p:p.map((v,i)=>v+w.p[i]),l:l.map((v,i)=>v+w.l[i]*2),fov:46}},env(){return[-62,24,215]}};
/* 12小節 上海風（仮：夜の橋から街へ）。最後はゲームの画面と同じカメラになる */
SHOTS.S10={PH:1,town:'T',time:2,dur:BAR,seed:17,warm:6,ev:.85,
  drive(t){const P=this.P||=line(119,1);PV.along(P,P.len-62+13*max(t,-4),13);me.cH=me.h},
  cam(t){const c=PV.chase(),a=[-2.6,.75,-6.3, -1.6,4.2,30, 46],D=6.3+13*.05,b=[0,2.55,-D, 0,1.15,3.4, 56],e=PV.ease(clamp((t-.25)/(BAR-.3),0,1)),n=[0,.98,-D-1, 0,0,30,56];
    // 向きの計算が飛ばないように、見る所はどちらも 30m 先でそろえる
    const f=(30+D)/(3.4+D);b[4]=2.55+(1.15-2.55)*f;b[5]=30;const r=PV.rig(PV.mix(a,b,e),t,1-e);r.sh=.03*e;return r},
  cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<45)}};

/* 13-14小節 実際のゲーム画面（操作の計算もゲームのまま）。H=横画面、P=たて画面のスマホ */
const G={
 T:{town:'T',time:2,seed:31,ev:.9,P:()=>PV.path([[-62,190],[-62,230],[-62,280],[-62,345]]),s:22,v:10,cast2(){PV.clearPeds(p=>abs(p.x+62)<1.6);PV.clear(c=>abs(c.x+62)<3)}},
 L:{town:'L',time:1,seed:32,P:()=>line(46,1),s:16,v:11,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<45);PV.put(0,{type:'bus',e:46,dir:-1,s:34,v:8});PV.put(1,{type:'cab',e:46,dir:1,s:50,v:11.5,col:'#15171a'})}},
 D:{town:'D',time:0,seed:33,P:()=>PV.path([[300,-91.2],[340,-91.2],[380,-91.2],[420,-91.2],[460,-91.2]]),s:96,v:12,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<30)}},
 N:{PH:1,town:'L',time:1,seed:34,P:()=>line(117,1),s:52,v:12,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<45)}},
 S:{PH:1,town:'T',time:2,seed:35,ev:.9,P:()=>line(119,1),s:384,v:12,cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<40)}}};
const play=(g,o)=>({warm:6,auto:1,hud:1,...g,P:null,drive(t){this.P||=g.P();PV.along(this.P,(o.s??g.s)+g.v*t,g.v)},cam(){return this.view===2?PV.driver():PV.chase(this.port)},...o});
for(const k of'TLDN')SHOTS['H'+k]=play(G[k],{dur:BEAT});
SHOTS.HS=play(G.S,{dur:2*BEAT});
SHOTS.HC=play(G.S,{dur:2*BEAT,view:2,s:G.S.s+16});
for(const k of'TLDNS')SHOTS['P'+k]=play(G[k],{dur:BAR,port:1,s:G[k].s+(k==='S'?-6:4)});
/* 15小節の背景と、最後の題名の背景：夕方の海 */
SHOTS.E1={town:'L',time:1,dur:BAR+105/30,seed:15,warm:8,ev:.62,reg:[-330,190],
  drive(t){const P=this.P||=line(117,1);PV.along(P,118+10*(t+3),10)},
  cam(t){const w=PV.sway(t,.35);return{p:[-268+w.p[0]-t*.45,2.6+w.p[1]+t*.05,139+w.p[2]+t*.2],l:[-343+w.l[0],15.5+w.l[1],176],fov:44}},env(){return[-280,4,150]}};
}
