/* ---------- 3. 素材（画像ファイルは使わず、その場で描く） ---------- */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const JP='"Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","IPAPGothic",sans-serif';
function tex(c,rep=true){const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=min(maxAniso,rep?8:4);return t}
/* 看板・標識・文字のまとめ画像（2048×2048） */
const SG={};      // 名前 → uv
function signTex(){const S=2048,c=canvas(S,S),g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,S,S);g.textAlign='center';g.textBaseline='middle';
  const put=(id,x,y,w,h,fn)=>{SG[id]=[x/S+.0006,1-(y+h)/S+.0006,(x+w)/S-.0006,1-y/S-.0006];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(w,h);g.restore()};
  const V=['ラーメン','カラオケ','居酒屋','純喫茶','焼き鳥','整体院','まんが館','洋食屋','占いの館','夜カフェ','写真館','雀荘ツモ','寿司処','英会話','歯科','古着市場'];
  const VC=[['#c8201c','#ffe45c'],['#6d1fa0','#fff'],['#f3e8d2','#b01e14'],['#3b2415','#ffd98a'],['#e8641e','#fff'],['#f4f7f7','#15744f'],['#1b57b8','#fff'],['#0f7a62','#fff'],['#2b1258','#ff9ce6'],['#101626','#7fe8ff'],['#f8f8f4','#22314a'],['#0d5b36','#fff'],['#17324f','#fff'],['#ffcf22','#1b2c55'],['#e9f6fb','#1279b0'],['#e43d6f','#fff']];
  V.forEach((s,i)=>put('v'+i,i*128,0,128,512,(w,h)=>{g.fillStyle=VC[i][0];g.fillRect(0,0,w,h);g.strokeStyle=VC[i][1];g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);g.fillStyle=VC[i][1];const n=s.length,z=min(96,440/n);g.font=`900 ${z}px ${JP}`;for(let k=0;k<n;k++){g.save();g.translate(w/2,h/2+(k-(n-1)/2)*z*1.08);if(s[k]==='ー')g.rotate(PI/2);g.fillText(s[k],0,0);g.restore()}}));
  const Hs=[['金魚湯','#1e66a8','#fff'],['スナック 紫陽花','#7a3d97','#ffe3ff'],['定食 ふくろう亭','#efe4c8','#8a2015'],['BAR 深海','#071a33','#61d6ff'],['質 まねき屋','#f7c600','#b01212'],['ゲーム パレット座','#e23b78','#fff'],['お好み焼 鉄丸','#201712','#ff9b3d'],['ビデオ 銀河堂','#192b6b','#ffe45c'],
   ['貸ビル 空室あり','#fff','#c42a1a'],['空き地通り商店街','#12653f','#fff'],['ネイル ルリ色','#f7d3df','#7d2348'],['うなぎ 川風','#4a2d1a','#ffe0a0'],['時計 トキワ堂','#e9e6dd','#223'],['餃子 三日月','#d42b1f','#fff'],['自転車 くるくる','#0f8c96','#fff'],['レコード 針音','#111','#ff5e4d']];
  Hs.forEach((s,i)=>put('h'+i,i%4*512,512+(i>>2)*128,512,128,(w,h)=>{g.fillStyle=s[1];g.fillRect(0,0,w,h);g.strokeStyle=s[2];g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);g.fillStyle=s[2];let f=82;do{f-=2;g.font=`900 ${f}px ${JP}`}while(g.measureText(s[0]).width>w-44);g.fillText(s[0],w/2,h/2+3)}));
  // 案内標識（橋の方向など）
  const guide=(id,x,bg,rows,bd='#fff',fg='#fff')=>put(id,x,1024,512,256,(w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=bd;g.lineWidth=7;g.strokeRect(9,9,w-18,h-18);g.fillStyle=fg;rows.forEach(([t,f,y])=>{let z=f;g.font=`900 ${z}px ${JP}`;while(g.measureText(t).width>w-50){z-=2;g.font=`900 ${z}px ${JP}`}g.fillText(t,w/2,y)})});
  guide('gT','0'*1,'#0b4ea2',[['↑ 東京',84,92],['TOKYO ・ 左側通行',42,186]]);guide('gL',512,'#00603a',[['↑ LONDON',78,92],['KEEP LEFT 左側通行',42,186]],'#ffd23e');
  guide('gD',1024,'#1c6b3c',[['↑ WASHINGTON',66,92],['KEEP RIGHT 右側通行',42,186]]);guide('gC',1536,'#ffd23e',[['⇄ 通行側が変わります',44,86],['LANE SIDE CHANGES',44,176]],'#1b1500','#1b1500');
  // 屋上広告
  [['炭酸水 シュワット','#0e8fd0','#fff'],['時を旅する腕時計 TOKINAMI','#101318','#e9c878'],['歯みがき ミントン','#fff','#10a08a'],['眠らない街ラジオ 88.0','#e3322b','#fff']].forEach((s,i)=>put('b'+i,i*512,1280,512,256,(w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,s[1]);q.addColorStop(1,i===2?'#d9f5ef':'#000');g.fillStyle=s[1];g.fillRect(0,0,w,h);g.globalAlpha=.45;g.fillStyle=q;g.fillRect(0,0,w,h);g.globalAlpha=1;g.fillStyle=s[2];g.globalAlpha=.18;for(let k=0;k<14;k++){g.beginPath();g.arc(rnd()*w,rnd()*h,rr(8,46),0,TAU);g.fill()}g.globalAlpha=1;const p=s[0].split(' ');let f=94;for(const[y,t]of[[p[1]?88:128,p[0]],[180,p.slice(1).join(' ')]]){f=94;do{f-=2;g.font=`900 ${f}px ${JP}`}while(g.measureText(t).width>w-50);g.fillText(t,w/2,y)}}));
  // 丸・三角などの標識 128px
  const m=(id,i,fn)=>put(id,i%16*128,1536+(i>>4)*128,128,128,fn),R1=(s,f=52)=>(w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.beginPath();g.arc(64,64,54,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=13;g.strokeStyle='#d01f1f';g.stroke();g.fillStyle='#143c96';g.font=`900 ${f}px ${JP}`;g.fillText(s,64,68)};
  // ロンドンの吊り看板（架空の店）
  [['KETTLE &','THIMBLE','#14233f','#e6c98a',0],['MOTH &','LANTERN','#5d1a22','#f0dcae',1],['HERON &','BUTTON','#16382a','#e9d9a8',2],['ANCHOR &','PLUM','#1d1b1a','#d8b25a',3]].forEach((s,i)=>put('pub'+i,(8+i)*128,1536+128,128,128,(w,h)=>{g.fillStyle=s[2];g.fillRect(0,0,w,h);g.strokeStyle=s[3];g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);g.lineWidth=1;g.strokeRect(10,10,w-20,h-20);g.fillStyle=s[3];g.save();g.translate(64,48);g.lineWidth=4;g.beginPath();if(s[4]===0){g.ellipse(0,6,20,15,0,0,TAU);g.fill();g.beginPath();g.arc(0,-6,12,PI,0);g.stroke();g.beginPath();g.moveTo(18,2);g.lineTo(32,-8);g.stroke()}else if(s[4]===1){g.fillRect(-11,-12,22,28);g.beginPath();g.moveTo(-15,-12);g.lineTo(0,-24);g.lineTo(15,-12);g.fill();g.fillStyle=s[2];g.fillRect(-5,-6,10,16)}else if(s[4]===2){g.ellipse(-2,4,17,9,-.4,0,TAU);g.fill();g.beginPath();g.moveTo(10,-2);g.quadraticCurveTo(22,-14,10,-24);g.lineTo(28,-20);g.stroke();g.beginPath();g.moveTo(-2,12);g.lineTo(-2,24);g.stroke()}else{g.moveTo(0,-22);g.lineTo(0,20);g.moveTo(-18,6);g.quadraticCurveTo(0,30,18,6);g.moveTo(-9,-14);g.lineTo(9,-14);g.stroke()}g.restore();g.fillStyle=s[3];g.font='700 17px Georgia,serif';g.fillText(s[0],64,89);g.fillText(s[1],64,108)}));
  m('s40',0,R1('40'));m('s30',1,R1('30'));m('s20',2,R1('20'));
  m('stop',3,(w,h)=>{g.fillStyle='#d01f1f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font=`900 38px ${JP}`;g.fillText('止まれ',64,66)});
  m('STOP',4,(w,h)=>{g.fillStyle='#c4161c';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(6,6,116,116);g.fillStyle='#fff';g.font='900 40px Arial,sans-serif';g.fillText('STOP',64,67)});
  m('mph',5,(w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(6,6,116,116);g.fillStyle='#111';g.font='900 22px Arial,sans-serif';g.fillText('SPEED',64,28);g.fillText('LIMIT',64,50);g.font='900 50px Arial';g.fillText('25',64,92)});
  m('bus',6,(w,h)=>{g.fillStyle='#c8201c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='900 30px Arial';g.fillText('BUS',64,46);g.fillText('STOP',64,84)});
  put('plate',1024,1792,256,128,(w,h)=>{g.fillStyle='#eef0ea';g.fillRect(0,0,w,h);g.strokeStyle='#9aa39b';g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#14603a';g.font=`700 30px ${JP}`;g.fillText('三都 326',w/2,28);g.font=`900 72px Arial,sans-serif`;g.fillText('12-26',w/2+14,84);g.font=`700 34px ${JP}`;g.fillText('み',34,86)});
  m('vend',7,(w,h)=>{g.fillStyle='#eef4f6';g.fillRect(0,0,w,h);g.fillStyle='#cfe6f2';g.fillRect(10,10,w-20,74);for(let r=0;r<3;r++)for(let j=0;j<7;j++){g.fillStyle=pick(['#d8321f','#2a7fc4','#3b9b4a','#f0b429','#7a4a2a','#fff']);g.fillRect(14+j*14.500,14+r*24,9,18)}g.fillStyle='#333';g.fillRect(24,98,80,18)});
  m('phone',8,(w,h)=>{g.fillStyle='#b3151b';g.fillRect(0,0,w,h);g.fillStyle='#f3e9d0';g.fillRect(14,6,100,16);g.fillStyle='#9fb4bf';for(let r=0;r<5;r++)for(let j=0;j<3;j++)g.fillRect(16+j*34,30+r*19,28,15)});
  // 時計の文字盤 256px
  put('clock',0,1792,256,256,(w)=>{g.fillStyle='#8a7440';g.fillRect(0,0,w,w);g.beginPath();g.arc(128,128,116,0,TAU);g.fillStyle='#fbf3dc';g.fill();g.lineWidth=9;g.strokeStyle='#1d2a3a';g.stroke();g.translate(128,128);g.fillStyle='#1d2a3a';for(let i=0;i<12;i++){g.save();g.rotate(i*PI/6);g.fillRect(-5,-104,10,26);g.restore()}g.save();g.rotate(-1.1);g.fillRect(-6,-66,12,80);g.restore();g.rotate(.65);g.fillRect(-4,-96,8,114)});
  put('dest',256,1792,512,128,(w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.fillStyle='#ffd23e';g.font='900 64px Arial,sans-serif';g.fillText('27 Otter Hill',w/2,h/2+4)});
  put('ad',256,1920,512,128,(w,h)=>{g.fillStyle='#f3e3c0';g.fillRect(0,0,w,h);g.fillStyle='#7a1f2a';g.font='italic 900 56px Georgia,serif';g.fillText('Pemble Tea, always.',w/2,h/2)});
  const t=tex(c,false);t.anisotropy=min(maxAniso,8);return mat('sign',[t])}

/* 路面の文字（透明つき） */
const RD={};
function roadTex(){const c=canvas(1024,512),g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
  const put=(id,x,y,w,h,s,f,o)=>{RD[id]=[x/1024,1-(y+h)/512,(x+w)/1024,1-y/512];g.save();g.translate(x+w/2,y+h/2);g.font=`900 ${f}px ${o?'Arial,sans-serif':JP}`;const m=g.measureText(s).width;g.scale(min(1.6,(w-10)/m),h/f*.92);g.fillText(s,0,f*.05);g.restore()};
  put('tomare',0,0,256,256,'止まれ',80);put('n40',256,0,192,256,'40',110,1);put('n30',448,0,192,256,'30',110,1);put('look',640,0,384,128,'LOOK RIGHT',60,1);put('slow',640,128,384,128,'SLOW',80,1);
  put('STOP',0,256,320,256,'STOP',100,1);
  const arrow=(id,x,t)=>{RD[id]=[x/1024,0,(x+128)/1024,.5];g.save();g.translate(x+64,256);g.lineWidth=16;g.strokeStyle='#fff';g.beginPath();if(t===0){g.moveTo(0,250);g.lineTo(0,70);g.stroke();g.beginPath();g.moveTo(-34,90);g.lineTo(0,6);g.lineTo(34,90);g.fill()}else{g.moveTo(-14*t,250);g.lineTo(-14*t,120);g.quadraticCurveTo(-14*t,86,10*t,84);g.stroke();g.beginPath();g.moveTo(8*t,40);g.lineTo(60*t,84);g.lineTo(8*t,130);g.fill()}g.restore()};
  put('ting',744,256,256,256,'停',150);
  arrow('up',330,0);arrow('rt',470,1);arrow('lt',610,-1);
  const t=tex(c,false);t.anisotropy=maxAniso;return t}
const softTex=()=>{const c=canvas(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)};

