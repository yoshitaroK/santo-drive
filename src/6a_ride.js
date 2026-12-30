/* ---------- 6a. 乗りかえ（車・歩き・船） ----------
   me は「いま自分が動かしているもの」。地図、ほかの車、歩行者、光は me のまわりに作られる。車に乗っていないとき、車は carAt にある。
   RIDE[k]：step(dt) 位置の計算（毎コマ2〜3回）　draw(dt) 絵の更新　cam(dt) カメラ　begin() 始めるとき　end() やめるとき　back() 「戻る」ボタン　views 視点の名前4つ
   OFFER：いま押せることを調べる関数の一覧。{label,go} か null を返す。先に見つかったものが #bride のボタン（PCは E キー）に出る */
let ride='car',offer=null,offT=0;const OFFER=[],carAt={x:0,z:0,h:0,fx:0,fz:1,v:0,y:.06};
const RIDE={car:{step:stepMe,draw:drawMe,back:backToRoad,begin(){Object.assign(me,{x:carAt.x,z:carAt.z,h:carAt.h,fx:sin(carAt.h),fz:cos(carAt.h),vx:0,vz:0,v:0,st:0,ax:0,roll:0,pitch:0});camH=me.h}}};
function setRide(k){if(k===ride)return;if(ride==='car')Object.assign(carAt,{x:me.x,z:me.z,h:me.h,fx:me.fx,fz:me.fz,y:me.gy??.06});const a=RIDE[ride],b=RIDE[k];if(a.end)a.end();ride=k;
  input.steer=0;input.kb=input.drag=false;$('hud').dataset.ride=k;letGo();for(const f of held.values())f.dead=true;lookY=lookP=0;if(b.begin)b.begin();setView(view);offer=null;offT=.3;$('bride').hidden=true}
/* 右の2つのボタンの読み上げ（歩いているときは、ジャンプと走る） */
const PAD={car:['アクセル','ブレーキ。止まってからはバック'],walk:['ジャンプ','走る・歩くの切り替え']};function padAria(k){const[a,b]=PAD[k]||PAD.car;$('gas').setAttribute('aria-label',tr(a));$('brk').setAttribute('aria-label',tr(b))}
function parkHero(){heroG.position.set(carAt.x,carAt.y,carAt.z);heroG.rotation.set(0,carAt.h,0,'YXZ');heroG.body.rotation.set(0,0,0);U.uHero.value.set(0,0);for(const w of wheelsM)w.rotation.y=0;U.uCar.value.set(carAt.x,carAt.y,carAt.z);U.uDir.value.set(carAt.fx,carAt.fz)}
function goBack(){(RIDE[ride].back||backToRoad)()}
function doOffer(){const o=offer;if(!o||menuOpen)return;offer=null;offT=.3;$('bride').hidden=true;o.go()}
function stepOffer(dt){if((offT-=dt)>0)return;offT=.15;let o=null;if(ride==='fight')o=swapOffer();else for(const f of OFFER)if(o=f())break;offer=o;const b=$('bride');if(b.hidden!==!o)b.hidden=!o;if(o&&b.textContent!==o.label)b.textContent=o.label}
