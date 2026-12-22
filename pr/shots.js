/* 場面の一覧（ページ側）。時刻は場面の始まりからの秒。BAR=1小節（56コマ） */
var BAR=56/30,BEAT=14/30,SHOTS={};
{
const K=PV.keys,E=PV.ease;
/* 前の場面から続くカメラ（同じ位置のまま街だけが変わる）。τ=切り替わりからの秒 */
const R1=τ=>K([[-BAR,[.9,.62,-5.6, 3.2,2.3,18, 44]],[0,[1.75,.95,-7.1, 5.2,4.2,30, 46]],[BAR,[2.05,1.15,-7.9, 6,5.6,34, 46]]],τ);      // 後ろ・低い
const R2=τ=>K([[-BAR,[-2.2,.95,6.6, 1.3,3.2,-14, 44]],[0,[-3,.62,8.4, 1.6,3.4,-16, 42]],[BAR,[-3.7,.55,9.6, 1.9,4.6,-20, 40]]],τ);     // 前・低い
/* 東京風：路地で走り出す */
SHOTS.S1={town:'T',time:2,dur:2*BAR,seed:11,warm:9,ev:.72,
  drive(t){const P=this.P||=PV.path([[-62,190],[-62,230],[-62,280],[-62,328]]),q=(this.V||=PV.speed([[.55,0],[1.1,2.2],[2.2,7],[4.2,12.5]]))(t);PV.along(P,24+(t<.55?0:q.s),t<.55?0:q.v,t<.55?0:q.a);input.brake=t<.45?1:0},
  cam(t){const w=PV.sway(t,.5),p=K([[0,[-60.95,.26,210.0]],[1.2,[-61.0,.30,210.7]],[2*BAR,[-61.6,2.5,215.5]]],t),l=K([[0,[-62.15,1.05,216]],[1.2,[-62.1,1.5,220]],[2*BAR,[-62.05,6.4,250]]],t);return{p:p.map((v,i)=>v+w.p[i]),l:l.map((v,i)=>v+w.l[i]),fov:K([[0,37],[2*BAR,42]],t)}}};
/* 東京風：路地を望遠で正面から */
SHOTS.S2={town:'T',time:2,dur:BAR,seed:5,warm:8,ev:.75,
  drive(t){const P=this.P||=PV.path([[-62,190],[-62,230],[-62,280],[-62,328]]);PV.along(P,56+10.5*max(t,-3),10.5)},
  cam(t){const w=PV.sway(t,.6);return{p:[-62.9+w.p[0],.85+w.p[1],285+w.p[2]-t*.7],l:[-62+w.l[0]*.6,1.35+w.l[1]*.6,240],fov:15,focus:38-10*t,ap:.06}}};
/* 東京風：大通り。塔が右に見える → R1 で次の街へ */
SHOTS.S3={town:'T',time:2,dur:BAR,seed:21,warm:10,ev:.75,
  drive(t){const P=this.P||=PV.path([[-18.2,214],[-18.2,260],[-18.2,320],[-18.2,380],[-18.2,440]]);PV.along(P,66+13*max(t,-5),13)},cam(t){return PV.rig(R1(t-BAR),t)}};
/* ロンドン風：橋。時計塔と赤い2階建てバス */
SHOTS.S4={town:'L',time:1,dur:BAR,seed:4,warm:8,
  drive(t){const e=edges[46],P=this.P||=lane(e,1,0);PV.along(P,14+11.5*max(t,-1),11.5)},cam(t){return PV.rig(R1(t),t)},
  cast2(){PV.clear(c=>hypot(c.x-me.x,c.z-me.z)<60);PV.put(0,{type:'bus',e:46,dir:-1,s:30,v:8.5});PV.put(1,{type:'cab',e:46,dir:-1,s:48,v:8.5,col:'#15171a'});PV.put(2,{type:'cab',e:46,dir:1,s:52,v:10,col:'#15171a'})}};
/* ロンドン風：跳ね橋の塔を背に、前から */
SHOTS.S5={town:'L',time:1,dur:BAR,seed:9,warm:8,
  drive(t){const P=this.P||=PV.path([[-246.6,-104],[-247.3,-84],[-247.6,-72],[-249.6,-50],[-253,-26],[-255,-12]]);PV.along(P,40+11.5*max(t,-2),11.5)},cam(t){return PV.rig(R2(t-BAR),t)}};
/* ワシントンDC風：白いドームを背に、前から */
SHOTS.S6={town:'D',time:0,dur:BAR,seed:6,warm:8,
  drive(t){const P=this.P||=PV.path([[540,-97.2],[500,-97.2],[450,-97.2],[404,-97.2]]);PV.along(P,58+12*max(t,-3),12)},cam(t){return PV.rig(R2(t),t)}};
/* ワシントンDC風：芝生の向こうのドームと、真横から */
SHOTS.S7={town:'D',time:0,dur:BAR,seed:8,warm:8,
  drive(t){const P=this.P||=PV.path([[395.4,-198],[395.4,-170],[395.4,-140],[395.4,-104]]);PV.along(P,38+10.5*max(t,-2),10.5)},
  cam(t){const w=PV.sway(t,.6);return{p:[369+w.p[0],1.15+w.p[1],me.z+w.p[2]-1.2],l:[395.4,2.9+w.l[1]*.6,me.z+w.l[0]*.6-1.2],fov:19}}};
}
