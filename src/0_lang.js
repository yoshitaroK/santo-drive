'use strict';
/* ---------- 0. 画面の言葉（日本語・英語） ----------
   日本語は、もとの場所（page_top.html と各プログラム）にそのまま書く。英語は、下の EN の表だけに書く。
   画面に文字を出すときは tr('日本語') を通す。{0} {1} の所には、うしろに渡した物が入る（街の名前なども、表にあれば英語になる）。
   英語になるのは画面の文字だけ。街の中の看板・標識は街の一部なので、tr を通さない（どちらの言葉でも同じ絵）。
   言葉の決め方：住所のうしろの ?lang=en（か ja） → 前にボタンで選んだ言葉 → 端末の言葉（日本語の端末は日本語、ほかは英語）
   文字を足したら、ここにも英語を足す。忘れると dev/lang.js のテストが教えてくれる。 */
const EN={
// 題・街の名前
'三都ドライブ':'Santo Drive','3Dドライブ画面':'3D driving view',
'東京風':'Tokyo style','ロンドン風':'London style','DC風':'DC style','新潟風':'Niigata style','上海風':'Shanghai style','バルカ':'Republic of ','共和国':'Balka',
'東京風の街':'Tokyo-style city','ロンドン風の街':'London-style city','ワシントンDC風の街':'Washington DC-style city','新潟風の田舎':'Niigata-style countryside','上海風の街':'Shanghai-style city','バルカ共和国':'Republic of Balka',
'東京港':'Tokyo Port','ロンドン港':'London Port','DC港':'DC Port','新潟港':'Niigata Port','上海港':'Shanghai Port','バルカ港':'Balka Port',
// 最初の画面
'遊び方':'Game mode','ドライブ':'Drive','バトル':'Battle','橋でつながった6つの場所を、好きな道で。':'Six places joined by bridges. Take any road you like.',
'左側通行':'Keep left','右側通行':'Keep right','敵の強さ':'Enemy strength','やさしい':'Easy','ふつう':'Normal','むずかしい':'Hard',
'時間':'Time of day','朝':'Morning','夕方':'Evening','夜':'Night','画質':'Graphics quality','画質 自動':'Quality: Auto','きれい':'High','軽い':'Low',
'この街を走る':'Drive in this town','{0}を走る':'Drive in the {0}','つづきを走る':'Keep driving','{0}でバトル':'Battle in the {0}','バトルをつづける':'Continue the battle','はじめから':'Start over',
'矢印キーで運転　E 降りる・乗る（車・船）　C 視点　T 時間　R 道に戻る　M メニュー':'Arrow keys: drive · E: get in or out (car, ship) · C: view · T: time · R: back to the road · M: menu',
'◀▶で曲がる　▲進む　▼ブレーキとバック　なぞると見回す　止まって「降りる」で歩く　地図の⚓で船に乗る':'◀▶ steer · ▲ go · ▼ brake, reverse · Drag to look · Stop and “Get out” to walk · Ships at ⚓ on the map',
'WASD 移動　マウス ねらう　クリック 撃つ　右クリック 構える　R 弾こめ　C しゃがむ　スペース ジャンプ　4 回復　E 銃を交換　1・2 持ちかえ　Tab 地図':'WASD: move · Mouse: aim · Click: fire · Right-click: use sights · R: reload · C: crouch · Space: jump · 4: heal · E: take a gun · 1 / 2: change gun · Tab: map',
'20人で戦い、最後まで残れば優勝。左のスティックで動き、なぞって ねらう。円の外は体力がへる':'20 fighters, one winner. Left stick moves, dragging aims. You lose health outside the circle.',
'版 {0}':'v{0}','新しい版があります。押して更新':'New version. Tap to update',
// 読みこみ中
'街を組み立てています':'Building the towns','写真の素材を読み込んでいます':'Loading the photo materials','壁の質感を作っています':'Making the wall textures','お店を開けています':'Opening the shops','道路を引いています':'Laying the roads',
'東京風の街を建てています':'Building the Tokyo-style city','ロンドン風の街を建てています':'Building the London-style city','DC風の街を建てています':'Building the DC-style city','新潟風の田んぼに水を張っています':'Filling the Niigata-style rice paddies with water',
'上海風の街を建てています':'Building the Shanghai-style city','砂漠に砂丘を積んでいます':'Piling up the desert dunes','橋をかけています':'Putting up the bridges','空と光を用意しています':'Setting up the sky and light','車と人を出しています':'Bringing out the cars and people','エンジンをかけています':'Starting the engine',
'3Dの部品を読み込めませんでした。通信を確認して、もう一度開いてください。':'The 3D library could not be loaded. Check your connection and open the page again.',
'この端末・ブラウザでは3Dを表示できません。別のブラウザで開いてください。':'This device or browser cannot show 3D. Please open the page in another browser.',
'スマホのメモリーが足りなくなりました。ほかのアプリやタブを閉じてから、もう一度開いてください。':'Your phone ran out of memory. Close other apps and tabs, then open the page again.',
'このブラウザは古く、新しい3D表示に対応していません。最新のブラウザで開いてください。':'This browser is too old for the 3D graphics used here. Please open the page in an up-to-date browser.',
'この端末のブラウザは、新しい3D表示に対応していません。別の端末かブラウザで開いてください。':'The browser on this device does not support the 3D graphics used here. Please try another device or browser.',
// 走っているときのボタン
'街を選ぶ':'Choose a town','視点を切り替える':'Change the view','後ろ':'Behind','遠め':'Far','運転席':'Driver','真上':'Top','目線':'POV','操舵室':'Helm',
'朝・夕方・夜を切り替える':'Change the time of day','音を出す・消す':'Turn the sound on or off','音あり':'Sound on','音なし':'Muted','近くの道に戻る':'Return to the nearest road','戻る':'Reset',
'操作のしかたを切り替える':'Change the controls','ボタン':'Buttons','スティック':'Stick','ハンドル':'Wheel','地図と街の選択を開く':'Open the town menu',
'左に曲がる':'Steer left','右に曲がる':'Steer right','アクセル':'Accelerator','ブレーキ。止まってからはバック':'Brake. Reverse once stopped','走る':'Run','ジャンプ':'Jump','走る・歩くの切り替え':'Switch between running and walking',
'うしろ':'Reverse','前へ':'Forward','R バック':'R','降りる':'Get out','乗る':'Get in',
// 走っているときのお知らせ
'{0}へようこそ':'Welcome to the {0}','左側通行です':'Drive on the left','右側通行です':'Drive on the right','ここから右側通行です':'From here, drive on the right','逆走しています。左側へ':'Wrong way! Keep left','逆走しています。右側へ':'Wrong way! Keep right',
'田んぼに落ちました':'You drove into a rice paddy','アクセルで はい上がるか、「戻る」で道に戻れます':'Hit the gas to climb out, or use “Reset” to return to the road',
'操作：{0}':'Controls: {0}','左の ◀ ▶ で曲がります':'Steer with ◀ ▶ on the left','左のスティックで曲がります。上で進み、下でブレーキ':'Steer with the left stick. Up to go, down to brake','左のハンドルを回して曲がります':'Turn the wheel on the left to steer',
'歩けます':'You can walk now','WASDか矢印キー　Shift 走る　スペース ジャンプ　なぞって見回す':'WASD or arrow keys: move · Shift: run · Space: jump · Drag: look around','なぞると見回せます':'Drag to look around',
// 船
'船に乗る':'Board ship','{0}から出航':'Leaving {0}','車も乗せました　':'Your car is on board. ','▲で進む　◀▶で曲がる　▼でゆっくり、うしろへ':'▲ go · ◀▶ steer · ▼ slow down, then reverse',
'{0}に着きました':'Arrived at {0}','{0}に降りる':'Land at {0}','{0}の前です':'You are near {0}','黄色いボタンで、港に降りられます':'Use the yellow button to go ashore','海のはずれです':'This is the edge of the sea','船の向きを、街の方へ戻します':'Turning your ship back toward the towns','海の上':'At sea','{0}まで {1}':'{1} to {0}',
// バトルのボタン
'1つ目の銃を持つ':'Hold gun 1','2つ目の銃を持つ':'Hold gun 2','回復':'Heal','回復キットを使う':'Use a med kit','弾こめ':'Reload','弾を入れる':'Reload','しゃがむ':'Crouch','構える':'Aim','銃を構えてねらう':'Aim with the sights','撃つ':'Fire','もう1回':'Play again','メニュー':'Menu',
'街ぜんぶの地図を見る':'Show the map of the whole town','地図を小さくする':'Make the map smaller','持ちかえる：{0}':'Swap to: {0}','（E）':' (E)','なし':'Empty',
'ピストル':'Pistol','サブマシンガン':'Submachine gun','アサルトライフル':'Assault rifle','アサルト':'Assault rifle','ショットガン':'Shotgun','スナイパーライフル':'Sniper rifle','スナイパー':'Sniper rifle','弾 +{0}':'Ammo +{0}','回復キット':'Med kit','ベスト':'Vest',
// バトルのお知らせと結果
'バトルの用意をしています':'Getting the battle ready','バトル開始':'Battle start','スティックで、降りる所をえらぶ':'Use the stick to pick a landing spot','WASDで、降りる所をえらぶ':'Use WASD to pick a landing spot',
'光っている物に近づくと、自動で拾います':'Walk up to glowing items to pick them up','WASD 移動　クリック 撃つ　右クリック 構える　Shift 走る':'WASD: move · Click: fire · Right-click: use sights · Shift: run','武器をさがそう':'Find a weapon',
'残り {0}人':'{0} left','倒した数 {0}':'Kills {0}','最後の円':'Final circle','円の外です！ 中へ':'Outside! Get in the circle','円がちぢみ中 {0}':'Circle shrinking {0}','円がちぢむまで {0}':'Circle shrinks in {0}',
'安全な円が ちぢみはじめました':'The safe circle is shrinking','最後の円です':'Final circle','次の円が決まりました':'The next circle is set','弾を入れています':'Reloading','回復しています':'Healing','回復キットがありません':'No med kits left','体力はいっぱいです':'Your health is full',
'{0} を倒した':'You took out {0}','{0} は円の外で力つきた':'Circle → {0}','{0} が脱落':'Out: {0}',
'優勝！':'You win!','{0} に倒された':'Taken out by {0}','円の外で力つきた':'Caught outside the circle','バトル終了':'Battle over','{0}位':'#{0}','倒した数 {0}　生き残った時間 {1}':'Kills {0} · Survived {1}','自己ベスト！':'New personal best!','これまでの最高 {0}位（倒した数 {1}）':'Best so far: #{0} (kills {1})',
'あなた':'You','カラス':'Crow','ハヤブサ':'Falcon','ミケ':'Calico','ゴンタ':'Gonta','ラムネ':'Ramune','ワサビ':'Wasabi','モグラ':'Mole','サンダー':'Thunder','キナコ':'Kinako','ダイフク':'Daifuku','ウメボシ':'Umeboshi','ペンギン':'Penguin','カミナリ':'Lightning','ポンズ':'Ponzu','マグロ':'Tuna','ミント':'Mint','オニギリ':'Onigiri','トンボ':'Dragonfly','シラタマ':'Shiratama','カボチャ':'Pumpkin','ヒグマ':'Grizzly','ツバメ':'Swallow','ソーダ':'Soda','アンズ':'Apricot',
// 版の番号を押すと出る、操作の記録
'版 {0}　操作 {1}　確かめ {2}':'v{0} · controls {1} · check {2}','左':'L','右':'R','画':'V','外':'-',' もどった':' back ','知らせなしで離れた ':'lost '
};
for(const k in EN)if(EN[k].includes(' · '))EN[k]=EN[k].split(' · ').map(s=>s.replace(/ /g,'\u00a0')).join(' · '); // 「・」で区切った言葉は、とちゅうで行が変わらないようにする
/* 走っているときの左上の札は、せまいので英語では短い名前にする */
const TAG_EN={T:'Tokyo style',L:'London style',D:'DC style',N:'Niigata style',S:'Shanghai style',B:'Republic of Balka'},townTag=k=>LANG==='en'?TAG_EN[k]:TOWN[k].name;
let LANG='ja';
const tr=(s,...a)=>(LANG==='en'?EN[s]??s:s).replace(/\{(\d)\}/g,(_,i)=>LANG==='en'?EN[a[i]]??a[i]:a[i]);
const saveLang=l=>{try{localStorage.setItem('santo.lang',l)}catch{}};
/* もとから画面にある文字：日本語を覚えておいて、言葉に合わせて書きかえる */
const LTX=[];
function langPage(){document.documentElement.lang=LANG;for(const[o,k,s]of LTX)if(k==='aria-label')o.setAttribute(k,tr(s));else o[k]=tr(s);const b=document.getElementById('lang');b.lastElementChild.textContent=LANG==='en'?'日本語':'English';b.lang=LANG==='en'?'ja':'en';b.setAttribute('aria-label',LANG==='en'?'日本語にする':'Switch to English')}
/* ボタンで切りかえる。プログラムが書いた文字は、8_ui.js の relabel がいまの様子に合わせて書き直す */
function setLang(l){LANG=l;saveLang(l);langPage();relabel()}
{const JA=/[ぁ-んァ-ヶ一-龠]/;if(JA.test(document.title))LTX.push([document,'title',document.title]);
 for(const e of document.querySelectorAll('#view,#hud,#hud *,#menu,#menu *,#load,#load *')){if(e.closest('#lang'))continue;const a=e.getAttribute('aria-label');if(a&&JA.test(a))LTX.push([e,'aria-label',a]);for(const n of e.childNodes)if(n.nodeType===3&&JA.test(n.nodeValue))LTX.push([n,'nodeValue',n.nodeValue])}
 const q=/[?&]lang=(ja|en)\b/.exec(location.search);let l=q&&q[1];if(l){saveLang(l);try{history.replaceState(null,'',location.pathname+location.search.replace(/([?&])lang=(ja|en)&?/,'$1').replace(/[?&]$/,'')+location.hash)}catch{}}
 else try{l=localStorage.getItem('santo.lang')}catch{}
 if(l!=='ja'&&l!=='en')l=/^ja\b/i.test(navigator.language||'ja')?'ja':'en';if(l==='en'){LANG=l;langPage()}}
