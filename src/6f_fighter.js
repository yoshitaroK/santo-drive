/* ---------- 6f. バトルの見た目：兵士・銃・パラシュート ----------
   兵士の体は、立った形（元の形）で1つ作り、15本の骨で動かす。骨の向きは1人ずつ毎コマ計算して、小さな絵（tBone）にして GPU に送る。
   向きのきまり：元の形では、前が +z、上が +y、体の右手側が -x（道と同じ） */
const BO={pel:0,ch:1,hd:2,uL:3,uR:4,fL:5,fR:6,hL:7,hR:8,tL:9,tR:10,sL:11,sR:12,oL:13,oR:14},NBO=15,BTW=48,FMAX=24;
const RP=[[0,.96,0],[0,1.10,0],[0,1.50,0],[.195,1.43,0],[-.195,1.43,0],[.235,1.145,-.01],[-.235,1.145,-.01],[.262,.885,.01],[-.262,.885,.01],[.095,.93,0],[-.095,.93,0],[.105,.50,.005],[-.105,.50,.005],[.11,.09,-.02],[-.11,.09,-.02]];
/* 形を作る道具：輪を順につないだ筒。rings=[[中心x,y,z, 半径1, 半径2, 骨a, 骨b, bの重さ], …] ax=輪の向き（y=横の輪 z=前を向いた輪 x） e=角ばり（2=だ円 5=箱に近い） */
class Skin{constructor(lo=0){this.g=new Geo();this.b=[];this.lo=lo}
  mark(a,b=a,w=0){while(this.b.length<this.g.n*3)this.b.push(a,b,w)}
  tube(rings,n,k,m,{ax='y',e=2,k2,thin}={}){if(this.lo){n=max(5,round(n*.5));if(rings.length>5)rings=rings.filter((r,i)=>i===0||i===rings.length-1||i%2)}const g=this.g,R=rings.map(r=>{const o=[];for(let j=0;j<n;j++){const a=j/n*TAU,c=cos(a),s=sin(a),q=2/(r[8]||e),u=Math.sign(c)*Math.pow(abs(c),q)*r[3],v=Math.sign(s)*Math.pow(abs(s),q)*r[4];o.push(ax==='y'?[r[0]+u,r[1],r[2]+v]:ax==='z'?[r[0]+u,r[1]+v,r[2]]:[r[0],r[1]+u,r[2]+v])}return o}),I0=g.n;
    R.forEach((L,i)=>{const r=rings[i];for(let j=0;j<n;j++){const p=L[j],a=L[(j+1)%n],b=L[(j+n-1)%n],c=(R[i+1]||L)[j],d=(R[i-1]||L)[j],ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2],vx=c[0]-d[0],vy=c[1]-d[1],vz=c[2]-d[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z)||1;if(x*(p[0]-r[0])+y*(p[1]-r[1])+z*(p[2]-r[2])<0)l=-l;
      g.v(p[0],p[1],p[2],x/l,y/l,z/l,j/n,i,typeof k2==='function'?k2(p,i)||k:k,0,m);this.b.push(r[5]||0,r[6]??r[5]??0,r[7]||0)}});
    for(let i=1;i<R.length;i++)for(let j=0;j<n;j++){const a=I0+(i-1)*n+j,b=I0+(i-1)*n+(j+1)%n,c=a+n,d=b+n;this.tri(a,b,d);this.tri(a,d,c)}}
  tri(a,b,c){const P=this.g.P,N=this.g.N,q=(i,j)=>P[i*3+j],ux=q(b,0)-q(a,0),uy=q(b,1)-q(a,1),uz=q(b,2)-q(a,2),vx=q(c,0)-q(a,0),vy=q(c,1)-q(a,1),vz=q(c,2)-q(a,2),x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,d=x*(N[a*3]+N[b*3]+N[c*3])+y*(N[a*3+1]+N[b*3+1]+N[c*3+1])+z*(N[a*3+2]+N[b*3+2]+N[c*3+2]);d>=0?this.g.I.push(a,b,c):this.g.I.push(a,c,b)}
  /* 角の丸い箱 */
  rbox(x,y,z,w,h,d,k,m,bo,{r=.02,e=5,n=12,b2,w2,k2}={}){if(this.lo){if(w*h*d>2e-4)this.box(x,y,z,w,h,d,0,k,m,bo);return}const W=w/2,D=d/2,t=bo,u=b2??bo,v=w2||0,q=(yy,s)=>[x,y+yy,z,max(.002,W-s),max(.002,D-s),t,u,v];this.tube([q(0,W),q(0,r),q(r*.35,r*.35),q(r,0),q(h-r,0),q(h-r*.35,r*.35),q(h,r),q(h,W)],n,k,m,{e,k2})}
  box(x,y,z,w,h,d,rot,k,m,bo){this.g.box(x,y,z,w,h,d,rot,k,{b:1,m});this.mark(bo)}
  beam(a,b,t,k,m,bo){if(this.lo&&t<.02)return;const g=this.g,s=g.n;g.beam(a,b,t,k);for(let i=s;i<g.n;i++)g.M[i]=m;this.mark(bo)}
  cyl(x,y,z,r0,r1,h,k,m,bo,n=8){this.g.cyl(x,y,z,r0,r1,h,k,n,{m});this.mark(bo)}
  build(){const g=this.g.build();g.setAttribute('aB',new T.BufferAttribute(new Float32Array(this.b),3));return g}}

/* 兵士。m（材質の番号）：1=服の色 2=装備の色 3=黒い布・ゴム 4=固いプラスチック 5=ゴーグル 6=肌 */
function fighterGeo(lo){const s=new Skin(lo),B=BO,cl=[1,1,1],ge=[1,1,1],bk=lin('#24262a'),pl=lin('#33373c'),tr=[.60,.58,.55],so=lin('#1b1c1e');
  for(const d of[1,-1]){const T_=d>0?B.tL:B.tR,S_=d>0?B.sL:B.sR,O_=d>0?B.oL:B.oR,U_=d>0?B.uL:B.uR,F_=d>0?B.fL:B.fR,H_=d>0?B.hL:B.hR;
    // ズボン（ひざの前後は輪を細かくして、曲げてもつぶれないように）
    s.tube([[d*.078,.99,-.002,.080,.112,B.pel,T_,.0],[d*.086,.94,-.004,.094,.118,B.pel,T_,.35],[d*.092,.87,-.004,.098,.114,B.pel,T_,.75],[d*.096,.79,-.002,.094,.105,T_],[d*.099,.70,.002,.086,.096,T_],[d*.102,.61,.004,.077,.086,T_],[d*.104,.555,.006,.071,.081,T_,S_,.15],[d*.105,.52,.008,.069,.079,T_,S_,.38],[d*.105,.49,.006,.068,.077,T_,S_,.65],[d*.106,.455,.000,.068,.076,T_,S_,.9],[d*.107,.40,-.010,.070,.079,S_],[d*.108,.33,-.014,.069,.077,S_],[d*.109,.27,-.014,.068,.073,S_],[d*.109,.245,-.014,.054,.060,S_]],12,tr,1);
    // ブーツ
    s.tube([[d*.109,.285,-.014,.050,.056,S_],[d*.109,.28,-.014,.060,.066,S_],[d*.109,.20,-.018,.056,.062,S_],[d*.110,.14,-.020,.054,.063,S_,O_,.4],[d*.110,.10,-.014,.053,.070,O_],[d*.110,.075,.0,.050,.09,O_]],12,bk,3);
    s.tube([[d*.112,.054,-.1055,.002,.002,O_],[d*.112,.054,-.105,.024,.034,O_],[d*.112,.056,-.098,.040,.046,O_],[d*.112,.058,-.05,.046,.056,O_],[d*.113,.055,.02,.047,.055,O_],[d*.115,.047,.09,.050,.046,O_],[d*.116,.040,.14,.048,.038,O_],[d*.116,.034,.172,.036,.028,O_],[d*.116,.030,.182,.014,.016,O_],[d*.116,.030,.1825,.001,.001,O_]],12,bk,3,{ax:'z',e:2.6});
    s.rbox(d*.113,0,.033,.104,.026,.292,so,4,O_,{r:.008,e:3.2,n:14});
    // ひざあて
    s.rbox(d*.105,.435,.076,.112,.135,.040,pl,4,S_,{r:.014,e:3.6});s.tube([[d*.105,.53,.004,.074,.083,T_,S_,.4],[d*.105,.515,.004,.078,.087,T_,S_,.5],[d*.105,.50,.004,.074,.083,T_,S_,.6]],12,bk,3);
    // そで。肩の先は胴といっしょに少し動かす
    s.tube([[d*.120,1.475,-.004,.030,.050,B.ch],[d*.155,1.470,-.004,.050,.066,B.ch,U_,.35],[d*.186,1.440,-.004,.064,.070,B.ch,U_,.7],[d*.203,1.385,-.004,.063,.068,U_],[d*.214,1.31,-.004,.059,.064,U_],[d*.224,1.235,-.006,.055,.060,U_],[d*.231,1.18,-.008,.053,.058,U_,F_,.18],[d*.235,1.145,-.010,.052,.057,U_,F_,.5],[d*.239,1.11,-.010,.051,.056,U_,F_,.82],[d*.246,1.04,-.006,.049,.054,F_],[d*.254,.965,.0,.044,.047,F_],[d*.260,.915,.006,.040,.042,F_],[d*.261,.905,.006,.030,.032,F_]],10,cl,1);
    s.tube([[d*.236,1.185,-.016,.058,.062,U_,F_,.2],[d*.2375,1.15,-.020,.060,.066,U_,F_,.5],[d*.240,1.105,-.018,.056,.062,U_,F_,.8]],10,pl,4);
    // 手（手ぶくろ。軽くにぎった形）
    s.tube([[d*.260,.925,.006,.034,.036,F_],[d*.262,.905,.008,.037,.040,F_,H_,.5],[d*.264,.875,.010,.030,.043,H_],[d*.264,.835,.014,.028,.047,H_],[d*.260,.80,.020,.029,.043,H_],[d*.252,.775,.026,.027,.036,H_],[d*.246,.762,.030,.012,.018,H_]],9,bk,3,{e:2.6});
    s.beam([d*.255,.865,.045],[d*.243,.800,.066],.024,bk,3,H_);
    // 肩ひも
    s.tube([[d*.098,1.355,.136,.026,.010,B.ch],[d*.100,1.44,.112,.026,.012,B.ch],[d*.102,1.500,.050,.027,.012,B.ch],[d*.102,1.512,-.01,.027,.012,B.ch],[d*.102,1.488,-.075,.026,.012,B.ch],[d*.100,1.40,-.128,.026,.012,B.ch]],6,ge,2,{e:3})}
  // 腰
  s.tube([[0,.835,-.004,.030,.05,B.pel],[0,.850,-.004,.095,.085,B.pel],[0,.90,-.006,.152,.112,B.pel],[0,.96,-.004,.162,.116,B.pel],[0,1.02,-.002,.158,.112,B.pel,B.ch,.3],[0,1.05,0,.150,.105,B.pel,B.ch,.5]],16,tr,1,{e:2.4});
  s.tube([[0,.992,-.002,.162,.114,B.pel],[0,.995,-.002,.170,.123,B.pel],[0,1.035,-.002,.169,.122,B.pel],[0,1.038,-.002,.160,.112,B.pel]],16,bk,3,{e:2.5});
  s.rbox(.0,.990,.120,.052,.050,.016,lin('#8b8f93'),4,B.pel,{r:.006});
  for(const[x,z,w]of[[.155,.055,.07],[-.150,.060,.06],[.165,-.03,.075],[.06,-.118,.09],[-.06,-.118,.09]])s.rbox(x,.925,z,abs(z)>.1?w:.05,.10,abs(z)>.1?.045:w,ge,2,B.pel,{r:.012,e:4});
  // 右ももの拳銃入れ
  s.rbox(-.196,.66,.012,.040,.17,.085,bk,4,B.tR,{r:.012,e:4});s.tube([[-.099,.735,.0,.095,.102,B.tR],[-.099,.725,.0,.099,.106,B.tR],[-.099,.705,.0,.095,.102,B.tR]],12,bk,3);
  // 胴（上着）と首
  s.tube([[0,.955,0,.150,.108,B.pel],[0,.965,0,.168,.122,B.pel],[0,1.01,0,.166,.120,B.pel,B.ch,.25],[0,1.07,0,.158,.114,B.pel,B.ch,.6],[0,1.14,0,.160,.116,B.ch],[0,1.23,0,.170,.124,B.ch],[0,1.33,0,.176,.126,B.ch],[0,1.41,-.004,.170,.112,B.ch],[0,1.47,-.010,.140,.090,B.ch],[0,1.505,-.012,.092,.074,B.ch],[0,1.53,-.012,.070,.068,B.ch,B.hd,.3],[0,1.55,-.012,.060,.060,B.ch,B.hd,.5]],16,cl,1,{e:2.4});
  s.tube([[0,1.49,-.012,.064,.066,B.ch,B.hd,.2],[0,1.53,-.008,.063,.066,B.ch,B.hd,.5],[0,1.58,-.004,.062,.068,B.hd],[0,1.62,0,.062,.070,B.hd]],12,bk,3);
  // ベスト：前と後ろの板を、丸い胴に巻く
  s.tube([[0,1.075,0,.160,.112,B.ch],[0,1.08,0,.184,.142,B.ch],[0,1.10,0,.189,.148,B.ch],[0,1.22,0,.190,.151,B.ch],[0,1.31,0,.184,.150,B.ch],[0,1.365,0,.160,.146,B.ch],[0,1.39,0,.128,.138,B.ch],[0,1.395,0,.110,.110,B.ch]],20,ge,2,{e:3});
  for(const x of[-.098,0,.098]){s.rbox(x,1.085,.160,.082,.135,.038,ge,2,B.ch,{r:.010,e:5});s.rbox(x,1.19,.163,.074,.034,.026,bk,4,B.ch,{r:.006,e:5})}
  s.rbox(.105,1.265,.153,.062,.075,.030,ge,2,B.ch,{r:.008});s.rbox(-.095,1.262,.150,.050,.105,.030,bk,4,B.ch,{r:.008});s.beam([-.075,1.36,.150],[-.070,1.445,.135],.008,bk,4,B.ch);
  // 背中の荷物
  s.rbox(0,1.085,-.225,.300,.345,.165,ge,2,B.ch,{r:.045,e:4,n:16});s.rbox(0,1.125,-.318,.225,.175,.060,ge,2,B.ch,{r:.022,e:4,n:12});s.rbox(0,1.335,-.232,.285,.085,.170,ge,2,B.ch,{r:.034,e:4,n:14});
  for(const d of[1,-1]){s.rbox(d*.168,1.115,-.215,.058,.17,.110,ge,2,B.ch,{r:.018,e:4});s.beam([d*.085,1.10,-.312],[d*.085,1.425,-.296],.018,bk,3,B.ch)}
  s.tube([[-.185,1.045,-.225,.012,.012,B.ch],[-.184,1.045,-.225,.052,.052,B.ch],[-.09,1.045,-.225,.056,.056,B.ch],[.09,1.045,-.225,.056,.056,B.ch],[.184,1.045,-.225,.052,.052,B.ch],[.185,1.045,-.225,.012,.012,B.ch]],12,lin('#5a5f4e'),1,{ax:'x'});
  // 頭：目出し帽・ゴーグル・ヘルメット
  s.tube([[0,1.555,.012,.040,.050,B.hd],[0,1.575,.014,.064,.078,B.hd],[0,1.61,.012,.076,.094,B.hd],[0,1.655,.006,.080,.100,B.hd],[0,1.70,.0,.080,.100,B.hd],[0,1.74,-.004,.06,.08,B.hd]],14,bk,3);
  s.rbox(0,1.612,.082,.082,.040,.034,lin('#b98a68'),6,B.hd,{r:.012,e:2.6});
  s.rbox(0,1.632,.078,.150,.062,.066,bk,3,B.hd,{r:.016,e:3.2,n:16});s.rbox(0,1.640,.092,.132,.046,.060,[.035,.05,.06],5,B.hd,{r:.014,e:3.0,n:16});s.tube([[0,1.650,.0,.084,.104,B.hd],[0,1.664,-.001,.0875,.107,B.hd],[0,1.678,-.002,.084,.104,B.hd]],14,bk,3);
  s.tube([[0,1.692,-.012,.092,.106,B.hd],[0,1.686,-.012,.104,.120,B.hd],[0,1.698,-.012,.112,.130,B.hd],[0,1.732,-.012,.111,.129,B.hd],[0,1.775,-.013,.100,.117,B.hd],[0,1.808,-.014,.077,.090,B.hd],[0,1.827,-.015,.045,.053,B.hd],[0,1.834,-.015,.006,.007,B.hd]],16,ge,2,{e:2.15});
  s.rbox(0,1.722,.114,.044,.044,.022,bk,4,B.hd,{r:.006});for(const d of[1,-1]){s.rbox(d*.106,1.712,-.010,.016,.030,.12,bk,4,B.hd,{r:.006});s.rbox(d*.090,1.605,-.012,.034,.075,.060,bk,4,B.hd,{r:.014,e:3});s.beam([d*.080,1.60,.02],[d*.030,1.553,.060],.012,bk,3,B.hd)}
  return s.build()}

/* ---------- 銃。原点=にぎる所、+z=銃口、+y=上 ---------- */
function gunGeo(k){const s=new Skin(),mt_=lin('#2c2f33'),bk=lin('#191b1d'),tan=lin('#86714e'),wd=lin('#7a4a26'),ol=lin('#565c40'),B=(x,y,z,w,h,d,c=mt_,m=4,r=0)=>s.box(x,y,z,w,h,d,r,c,m,0),Z=(y,z0,z1,r,c=mt_,m=7,n=10,x=0)=>s.tube([[x,y,z0,r*.6,r*.6],[x,y,z0+.0005,r,r],[x,y,z1-.0005,r,r],[x,y,z1,r*.55,r*.55]],n,c,m,{ax:'z'}),grip=(c=bk)=>s.tube([[0,.0,.004,.017,.026],[0,-.045,-.012,.016,.024],[0,-.092,-.030,.017,.025],[0,-.098,-.032,.010,.016]],8,c,4,{e:3}),guard=(z=.045)=>{s.beam([0,-.034,z+.028],[0,-.036,z-.024],.006,bk,4,0);s.beam([0,-.034,z+.028],[0,-.002,z+.034],.006,bk,4,0)};
  if(k==='ar'){B(0,-.004,.07,.044,.072,.27);B(0,.068,.17,.020,.016,.46,bk);s.tube([[0,.040,.205,.020,.026],[0,.040,.21,.027,.033],[0,.040,.45,.026,.031],[0,.040,.455,.016,.018]],8,tan,4,{ax:'z',e:3});Z(.044,.45,.66,.0105);Z(.044,.625,.69,.0165,bk);Z(.036,-.24,-.06,.015);
    s.tube([[0,.012,-.315,.016,.066],[0,.010,-.312,.019,.074],[0,.022,-.25,.020,.058],[0,.034,-.17,.019,.034],[0,.036,-.165,.010,.016]],8,tan,4,{ax:'z',e:4});s.tube([[0,.0,.116,.012,.030],[0,-.05,.118,.012,.030],[0,-.10,.126,.012,.030],[0,-.150,.140,.012,.030],[0,-.196,.158,.012,.030],[0,-.200,.159,.008,.022],[0,-.201,.159,.001,.001]],8,bk,4,{e:5});grip(tan);guard();
    B(0,.084,.085,.030,.012,.075,bk);s.tube([[0,.118,.052,.010,.010],[0,.118,.053,.021,.021],[0,.118,.118,.021,.021],[0,.118,.119,.017,.017]],12,bk,4,{ax:'z'});Z(.118,.1185,.1205,.0165,[.10,.20,.24],5,12);B(0,.084,.40,.010,.034,.010,bk)}
  else if(k==='sm'){B(0,-.002,.075,.042,.068,.25,bk);B(0,.066,.10,.018,.012,.20,mt_);Z(.034,.20,.335,.0165,bk);Z(.034,.33,.36,.010);s.tube([[0,.0,.112,.011,.019],[0,-.10,.116,.011,.019],[0,-.214,.124,.011,.019],[0,-.218,.124,.008,.014],[0,-.219,.124,.001,.001]],8,mt_,4,{e:5});grip();guard();s.beam([.016,.05,-.05],[.016,.045,-.235],.009,mt_,7,0);s.beam([-.016,.05,-.05],[-.016,.045,-.235],.009,mt_,7,0);s.rbox(0,-.045,-.240,.040,.115,.018,bk,3,0,{r:.006});
    B(0,.078,.09,.026,.010,.05,bk);s.tube([[0,.102,.072,.010,.010],[0,.102,.073,.017,.017],[0,.102,.108,.017,.017],[0,.102,.109,.013,.013]],10,bk,4,{ax:'z'});Z(.102,.1085,.110,.013,[.22,.12,.10],5,10);s.box(0,-.040,.235,.020,.060,.024,0,bk,4,0)}
  else if(k==='sg'){B(0,-.004,.085,.042,.066,.25);Z(.046,.20,.70,.0125);Z(.018,.20,.62,.0120);s.tube([[0,.020,.30,.018,.020],[0,.020,.302,.025,.028],[0,.020,.455,.025,.028],[0,.020,.457,.018,.020]],10,wd,4,{ax:'z',e:2.8});B(0,.058,.69,.006,.014,.008,lin('#d8c070'));B(0,.030,.60,.018,.036,.014);
    s.tube([[0,-.012,-.345,.014,.058],[0,-.012,-.342,.020,.064],[0,.0,-.25,.021,.052],[0,.014,-.14,.019,.036],[0,.022,-.05,.017,.030],[0,.024,-.03,.012,.02]],10,wd,4,{ax:'z',e:2.8});B(0,-.074,-.346,.036,.126,.012,bk,3);grip(wd);guard();for(let i=0;i<4;i++)s.beam([.026,.012,.02+i*.03],[.026,.052,.02+i*.03],.016,lin('#b03024'),4,0)}
  else if(k==='sr'){B(0,-.002,.09,.044,.066,.32,mt_);s.tube([[0,.006,.24,.016,.020],[0,.006,.245,.024,.030],[0,.010,.50,.020,.024],[0,.010,.505,.012,.014]],8,ol,4,{ax:'z',e:3});Z(.042,.24,.90,.0115);Z(.042,.86,.945,.0185,bk);s.tube([[0,-.008,-.345,.016,.066],[0,-.008,-.342,.021,.074],[0,.004,-.25,.021,.062],[0,.022,-.13,.019,.036],[0,.022,-.05,.018,.034],[0,.02,-.03,.012,.02]],8,ol,4,{ax:'z',e:3.4});B(0,-.082,-.348,.038,.140,.014,bk,3);s.box(0,-.080,.115,.026,.084,.080,0,bk,4,0);grip(ol);guard();
    Z(.124,-.055,.27,.0165,bk,4,12);s.tube([[0,.124,.235,.016,.016],[0,.124,.262,.028,.028],[0,.124,.325,.029,.029],[0,.124,.326,.024,.024]],12,bk,4,{ax:'z'});Z(.124,.3255,.3275,.0245,[.10,.14,.24],5,12);s.tube([[0,.124,-.10,.019,.019],[0,.124,-.099,.023,.023],[0,.124,-.055,.022,.022],[0,.124,-.045,.016,.016]],12,bk,4,{ax:'z'});for(const z of[.02,.18])B(0,.064,z,.024,.050,.022,bk);s.box(.032,.115,.10,.026,.020,.022,0,bk,4,0);s.beam([-.022,.045,-.01],[-.058,.028,-.022],.010,mt_,7,0);for(const d of[1,-1])s.beam([d*.018,-.012,.49],[d*.026,-.020,.30],.010,bk,4,0)}
  else{B(0,.022,.075,.028,.034,.200,mt_,7);B(0,.002,.085,.024,.022,.165,bk);s.tube([[0,.012,-.002,.014,.022],[0,-.045,-.016,.014,.023],[0,-.088,-.030,.015,.025],[0,-.092,-.031,.010,.018]],8,bk,4,{e:3.4});guard(.050);B(0,.056,-.012,.012,.010,.010,bk);B(0,.056,.165,.006,.009,.010,lin('#d8c070'));Z(.038,.1745,.177,.0085,[.004,.004,.004],3,8)}
  return s.g.build()}
/* 左手を置く所、銃口、弾倉の場所。long=両手で肩にあてて構える銃 */
const GUN={ar:{lh:[.004,.012,.33],mz:[0,.044,.70],mg:[0,-.10,.13],long:1},sm:{lh:[.004,-.030,.235],mz:[0,.034,.37],mg:[0,-.12,.12],long:1},sg:{lh:[.004,.0,.375],mz:[0,.046,.71],mg:[0,-.01,.12],long:1},sr:{lh:[.004,-.010,.36],mz:[0,.042,.95],mg:[0,-.08,.115],long:1},pi:{lh:[.018,-.040,.010],mz:[0,.038,.18],mg:[0,-.09,-.03],long:0}};

/* ---------- パラシュート（四角く、横に丸く曲がった形）と、ひも ---------- */
function chuteGeo(){const s=new Skin(),g=s.g,nx=10,nz=5,W=1.02,R=3.3,top=[1,1,1],P=(i,j,u)=>{const a=(i/nx-.5)*2*W,t=j/nz,q=1-t,h=(.30*sin(PI*Math.pow(t,.6))+.05)*u;return[sin(a)*(R+h),3.9+cos(a)*(R+h)-R,(t-.42)*-2.3+.1]};
  for(const u of[1,0])for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=P(i,j,u),b=P(i+1,j,u),c=P(i+1,j+1,u),d=P(i,j+1,u),w=i%2,k=w?[.80,.78,.72]:top,m=w?3:1;u?g.quad(d,c,b,a,k,0,0,m):g.quad(a,b,c,d,k.map(v=>v*.8),0,0,m)}
  for(const i of[0,nx])for(let j=0;j<nz;j++)g.quad(P(i,j,0),P(i,j+1,0),P(i,j+1,1),P(i,j,1),top,0,0,1);for(let i=0;i<nx;i++)g.quad(P(i,0,0),P(i+1,0,0),P(i+1,0,1),P(i,0,1),[.05,.05,.06],0,0,3);
  const ln=lin('#d8d8d0');for(let i=0;i<=nx;i+=2)for(const j of[0,2,4]){const a=P(i,j,0),sd=a[0]>0?1:-1;g.beam(a,[sd*.17,1.62,.02],.011,ln)}return g.build()}

/* ---------- 骨の向きの計算。行列は [横の行×3]=12個の数。元の形の点 → 体の中の点 ---------- */
const mI=()=>[1,0,0,0,0,1,0,0,0,0,1,0],mPt=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]],mDir=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[4]*v[0]+m[5]*v[1]+m[6]*v[2],m[8]*v[0]+m[9]*v[1]+m[10]*v[2]];
function mMul(a,b){const o=new Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];o[r*4]=p*b[0]+q*b[4]+s*b[8];o[r*4+1]=p*b[1]+q*b[5]+s*b[9];o[r*4+2]=p*b[2]+q*b[6]+s*b[10];o[r*4+3]=p*b[3]+q*b[7]+s*b[11]+a[r*4+3]}return o}
/* 回転：まず z、次に x（+で前へ倒れる・下を向く）、最後に y（+で左を向く） */
function mEul(y,x,z,px=0,py=0,pz=0){const cy=cos(y),sy=sin(y),cx=cos(x),sx=sin(x),cz=cos(z),sz=sin(z);return[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx,px,cx*sz,cx*cz,-sx,py,-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx,pz]}
const mAbout=(P,c,R)=>{const q=mDir(R,c),p=mPt(P,c[0],c[1],c[2]),o=mMul(P,R);const d=mDir(P,q);o[3]=p[0]-d[0];o[7]=p[1]-d[1];o[11]=p[2]-d[2];return o}; // 点 c を中心に回す
/* 向き a を向き b に合わせる回転（いちばん短く回る） */
function mAlign(a,b){const la=hypot(...a)||1,lb=hypot(...b)||1,ax=a[0]/la,ay=a[1]/la,az=a[2]/la,bx=b[0]/lb,by=b[1]/lb,bz=b[2]/lb,vx=ay*bz-az*by,vy=az*bx-ax*bz,vz=ax*by-ay*bx,c=ax*bx+ay*by+az*bz;if(c<-.9995)return[1,0,0,0,0,-1,0,0,0,0,-1,0];const k=1/(1+c);return[vx*vx*k+c,vx*vy*k-vz,vx*vz*k+vy,0,vy*vx*k+vz,vy*vy*k+c,vy*vz*k-vx,0,vz*vx*k-vy,vz*vy*k+vx,vz*vz*k+c,0]}
/* 肩から手まで、ひじを pole の側に曲げて届かせる */
function armIK(M,ch,up,fo,ha,H,pole,HR){const A0=RP[up],E0=RP[fo],H0=RP[ha],A=mPt(ch,...A0),d1=[E0[0]-A0[0],E0[1]-A0[1],E0[2]-A0[2]],d2=[H0[0]-E0[0],H0[1]-E0[1],H0[2]-E0[2]],l1=hypot(...d1),l2=hypot(...d2);let dx=H[0]-A[0],dy=H[1]-A[1],dz=H[2]-A[2],L=hypot(dx,dy,dz)||1e-3;const m=(l1+l2)*.995;if(L>m){const k=m/L;H=[A[0]+dx*k,A[1]+dy*k,A[2]+dz*k];dx*=k;dy*=k;dz*=k;L=m}dx/=L;dy/=L;dz/=L;
  const a=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-a*a)),pd=pole[0]*dx+pole[1]*dy+pole[2]*dz;let px=pole[0]-dx*pd,py=pole[1]-dy*pd,pz=pole[2]-dz*pd;const pl=hypot(px,py,pz)||1;px/=pl;py/=pl;pz/=pl;const E=[A[0]+dx*a+px*h,A[1]+dy*a+py*h,A[2]+dz*a+pz*h];
  const place=(R,c,p)=>{const q=mDir(R,c);R[3]=p[0]-q[0];R[7]=p[1]-q[1];R[11]=p[2]-q[2];return R},R0=ch.slice();R0[3]=R0[7]=R0[11]=0;
  const R1=mMul(mAlign(mDir(R0,d1),[E[0]-A[0],E[1]-A[1],E[2]-A[2]]),R0),R2=mMul(mAlign(mDir(R1,d2),[H[0]-E[0],H[1]-E[1],H[2]-E[2]]),R1);M[up]=place(R1,A0,A);M[fo]=place(R2.slice(),E0,E);M[ha]=place(HR?HR.slice():R2.slice(),H0,H)}

const wrapA=a=>{a=(a+PI)%TAU;return a<0?a+PI:a-PI},bell=(q,c,w)=>exp(-((wrapA(q-c)/w)**2)),mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
/* 1人分の形を決める。f の中身：
   ph 足の運び　amp 動いている(0-1)　rn 走っている　cr しゃがみ　air 空中　lg 足の向き（体から見て。+で左）　bk 後ろ向きに歩く　aim 構え　pit 上下の向き（+で下）
   rec 撃った反動　rl 弾を入れる進み(0-1)　hurt 当たったひるみ　fall 落下　ch パラシュート　k 銃の種類　t 時間　heal 回復中　tuck ゆれ
   返すもの：M=骨15本、G=銃の行列（体の中の座標） */
const FM=Array.from({length:NBO},mI);
function poseFighter(f){const D=PI/180,q=f.ph,am=f.amp,rn=f.rn,cr=f.cr,air=f.air,fall=f.fall||0,cht=f.ch||0,M=FM,gd=GUN[f.k]||GUN.pi,long=gd.long,aim=f.aim*(1-fall)*(1-cht),dirS=f.bk?-1:1;
  // --- 脚の角度（ももの振り、ひざの曲げ、足首） ---
  const leg=[];for(const s of[1,-1]){const p=dirS*q+(s>0?0:PI),wh=22*sin(p)+5,wk=7+52*bell(p,-.55,.8)+8*bell(p,2.3,.5),wt=-12*bell(p,1.5,.6)+30*bell(p,-1.75,.55),rh=40*sin(p)+15,rk=20+88*bell(p,-.80,.95)+16*bell(p,1.9,.6),rt=-6*bell(p,1.4,.7)+34*bell(p,-1.9,.7);
    let h=lerp(wh,rh,rn),k=lerp(wk,rk,rn),t=lerp(wt,rt,rn);const st=lerp(s>0?4:-3,s>0?16:-13,aim),sk=lerp(3,s>0?14:9,aim);h=lerp(st,h,am);k=lerp(sk,k,am);t=lerp(0,t,am);
    // しゃがみ：左足を前に立てて、右ひざを低くする。動くときは低い姿勢の小またで
    const ch_=lerp(s>0?88:12,58+24*sin(p),am),ck=lerp(s>0?96:104,92+34*bell(p,-.55,.9),am),ct=lerp(s>0?0:42,18*bell(p,-1.75,.7),am);h=lerp(h,ch_,cr);k=lerp(k,ck,cr);t=lerp(t,ct,cr);
    h=lerp(h,s>0?42:-4,air);k=lerp(k,s>0?72:52,air);t=lerp(t,28,air);h=lerp(h,s>0?-16:-8,fall);k=lerp(k,s>0?44:36,fall);t=lerp(t,40,fall);h=lerp(h,s>0?20:10,cht);k=lerp(k,s>0?30:18,cht);t=lerp(t,26,cht);leg.push([h*D,k*D,t*D])}
  // --- 腰・胴・頭 ---
  const lean=(lerp(lerp(1,4,am),13,rn*am)*(1-aim*.55)+cr*lerp(8,14,am)+air*4)*D*(f.bk?.3:1),tw=sin(q)*am*lerp(5,9,rn)*D*dirS,flat=fall*78*D,ply=f.lg*(1-fall)*(1-cht)-aim*.30*(1-am)*(1-cr*.4);
  const P=mEul(ply-tw*.6,lean*.45+flat,sin(q*2)*0,0,0,0),pel=mAbout(mI(),RP[0],P);
  // 足が地面につくように、腰の高さを決める
  const T0=[mAbout(pel,RP[9],mEul(-cr*(1-am)*.05,-leg[0][0]-lean*.45-flat*0,.03+cr*(1-am)*.12)),mAbout(pel,RP[10],mEul(cr*(1-am)*.30,-leg[1][0]-lean*.45,-.03-cr*(1-am)*.10))],SH=[mAbout(T0[0],RP[11],mEul(0,leg[0][1],0)),mAbout(T0[1],RP[12],mEul(0,leg[1][1],0))],FT=[0,1].map(i=>mAbout(SH[i],RP[13+i],mEul(0,-(leg[i][1]-leg[i][0])*(1-fall)*(1-cht*.6)*lerp(1,.55,rn*am*.5)+leg[i][2],0)));
  let low=9;for(let i=0;i<2;i++)for(const z of[-.115,.175]){const y=FT[i][4]*(i?-.113:.113)+FT[i][6]*z+FT[i][7];if(y<low)low=y}
  const g0=-low,g1=max(g0,-.085+.022*sin(2*q+1.2)),dy=lerp(lerp(g0,g1,am*rn*(1-cr)),0,max(fall,cht));
  M[0]=pel;M[9]=T0[0];M[10]=T0[1];M[11]=SH[0];M[12]=SH[1];M[13]=FT[0];M[14]=FT[1];
  const bend=lean*.55+aim*.07+f.pit*.55*(1-fall)*(1-cht)*lerp(.35,1,aim)+(f.hurt||0)*.22,cy=-ply+tw*1.1-aim*(long?.42:.0)*1+(f.hurt||0)*.15;
  const ch=M[1]=mAbout(pel,RP[1],mEul(cy,bend-flat*.12,sin(q)*am*rn*.03));
  // 頭は、いつも前（ねらう方）を見る。構えるときは、ほおを銃につける
  const hy=(aim*(long?.42:.0))*1-tw*.4,hp=f.pit*lerp(.5,.42,aim)-lean*.9*(1-aim*.4)-flat*.62;M[2]=mAbout(ch,RP[2],mEul(hy,hp+aim*.05,aim*(long?.16:.03)));
  // --- 銃 ---
  const bob=am*(1-aim*.75),b1=sin(q*2+.6)*.012*bob*(1+rn),b2=sin(q)*.018*bob*(1+rn*.8),rl=f.rl||0,rm=rl>0?clamp(min(rl/.16,(1-rl)/.16),0,1):0,rc=f.rec||0,R3=(a,b,c)=>mEul(a,b,c);
  const sh=mPt(ch,-.150,1.405,.055),pit=f.pit,gA=long?R3(0,pit-rc*.05-rm*.12,rm*.45):R3(0,pit-rc*.14-rm*.35,rm*.3),oA=long?mDir(gA,[.035,.0,.300-rc*.030]):[0,0,0],pA=long?[sh[0]+oA[0],sh[1]+oA[1]-.012-rm*.05,sh[2]+oA[2]]:(()=>{const c=mPt(ch,0,1.42,0),o=mDir(gA,[-.012,.075-rm*.12,.50-rc*.03-rm*.14]);return[c[0]+o[0],c[1]+o[1],c[2]+o[2]]})();
  // 構えていないとき：長い銃は胸の前に斜め、ピストルはおなかの前で下に向ける
  const ry=long?lerp(.95,.70,rn*am):.18,rp=long?lerp(.52,.30,rn*am)+cr*-.18:.95,pr=mPt(ch,long?-.145:-.030,(long?1.185:1.13)+b1+cr*.03,(long?.225:.315)+abs(b2)*.3),gR=R3(ry+b2*1.5,rp+b1*2-rm*.5,long?-.28+rm*.4:0);
  const a2=aim,Gp=mix3(pr,pA,a2),yr=lerp(ry+b2*1.5,0,a2),pr2=lerp(rp+b1*2-rm*.5,pit-rc*(long?.05:.14)-rm*(long?.12:.35),a2),rr_=lerp(long?-.28+rm*.4:0,long?rm*.45:rm*.3,a2);let G=mEul(yr,pr2,rr_,Gp[0],Gp[1],Gp[2]);
  // --- 腕 ---
  const wr=mDir(G,[0,-.012,-.062]),HRt=[G[3]+wr[0],G[7]+wr[1],G[11]+wr[2]];let lp=gd.lh;if(rl>0){const mg=gd.mg,po=[.17,-.30,-.10];lp=rl<.18?mix3(gd.lh,mg,rl/.18):rl<.42?mix3(mg,po,(rl-.18)/.24):rl<.68?mix3(po,mg,(rl-.42)/.26):rl<.8?mg:mix3(mg,gd.lh,(rl-.8)/.2)}
  const lw=mDir(G,[lp[0]+.012,lp[1]-.030,lp[2]-.055]),HLt=[G[3]+lw[0],G[7]+lw[1],G[11]+lw[2]];
  let hR=HRt,hL=HLt;if(fall>0||cht>0){const w=f.t*7,fr=mPt(ch,-.52,1.50+sin(w)*.02,.20),fl=mPt(ch,.52,1.50+cos(w*1.1)*.02,.20),cr_=mPt(ch,-.20,1.93,.05),cl_=mPt(ch,.20,1.93,.05),k=fall+cht;hR=mix3(HRt,mix3(fr,cr_,cht/k),min(1,k));hL=mix3(HLt,mix3(fl,cl_,cht/k),min(1,k))}
  if(f.heal){const p=mPt(ch,.05,1.22,.30);hL=mix3(hL,p,f.heal)}
  armIK(M,ch,BO.uR,BO.fR,BO.hR,hR,fall>.5?[-.3,-.2,-1]:mix3([-.55,-.85,-.35],[-.75,-.75,-.10],aim));armIK(M,ch,BO.uL,BO.fL,BO.hL,hL,fall>.5?[.3,-.2,-1]:mix3([.75,-.70,-.25],[.35,-.95,.15],aim));
  if(fall+cht>.5){const w=mMul(mEul(0,0,.62),mEul(0,-1.52,0)),p=mPt(ch,.06,1.16,-.365);G=mMul(ch,w);G[3]=p[0];G[7]=p[1];G[11]=p[2]} // 落ちている間は、銃を背中に
  for(let i=0;i<NBO;i++)M[i][7]+=dy;G[7]+=dy;return{M,G}}

/*GAME*/
/* ---------- 画面に出す：20人の骨の向きを1枚の絵（tBone）に書いて GPU に送る ---------- */
let figTex,figD,figM=null,gunIM={},itIM={},chuteM,ringT=0;
const ammoGeo=()=>{const s=new Skin(),o=lin('#4d5637'),y=lin('#d9b23a');s.rbox(0,0,0,.30,.17,.17,o,4,0,{r:.012});s.rbox(0,.165,0,.31,.030,.18,lin('#3c4430'),4,0,{r:.008});s.box(0,.06,.086,.18,.05,.004,0,y,4,0);s.box(0,.06,-.086,.18,.05,.004,0,y,4,0);s.beam([-.07,.20,0],[-.07,.235,0],.012,lin('#22262a'),7,0);s.beam([.07,.20,0],[.07,.235,0],.012,lin('#22262a'),7,0);s.beam([-.076,.235,0],[.076,.235,0],.016,lin('#22262a'),7,0);return s.g.build()},
  vestGeo=()=>{const s=new Skin(),c=lin('#46526a'),d=lin('#2c3444');s.rbox(0,0,0,.44,.10,.40,c,3,0,{r:.035,e:4});s.rbox(0,.095,.02,.34,.045,.30,d,3,0,{r:.02,e:4});for(const x of[-.11,0,.11])s.rbox(x,.135,.05,.085,.03,.13,c,3,0,{r:.01});for(const x of[-.14,.14])s.rbox(x,.05,-.22,.07,.05,.12,d,3,0,{r:.015});return s.g.build()},
  healGeo=()=>{const s=new Skin(),w=lin('#eceff0'),g=lin('#1f9a57');s.rbox(0,0,0,.34,.17,.24,w,4,0,{r:.03,e:4});s.box(0,.168,0,.15,.008,.05,0,g,4,0);s.box(0,.168,0,.05,.009,.15,0,g,4,0);for(const z of[-.121,.121]){s.box(0,.065,z,.11,.036,.004,0,g,4,0);s.box(0,.028,z,.036,.11,.004,0,g,4,0)}s.beam([-.06,.17,-.09],[-.06,.21,-.09],.014,lin('#9aa3a8'),4,0);s.beam([.06,.17,-.09],[.06,.21,-.09],.014,lin('#9aa3a8'),4,0);s.beam([-.066,.21,-.09],[.066,.21,-.09],.018,lin('#9aa3a8'),4,0);return s.g.build()};
function makeFighters(){if(figM)return;figD=new Float32Array(BTW*FMAX*4);figTex=new T.DataTexture(figD,BTW,FMAX,T.RGBAFormat,T.FloatType);figTex.minFilter=figTex.magFilter=T.NearestFilter;figTex.generateMipmaps=false;figTex.needsUpdate=true;const un={tBone:{value:figTex}};
  const inst=(g,m,n,col,lay,dm)=>{const o=new T.InstancedMesh(g,m,n);if(col){o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);o.instanceColor.setUsage(T.DynamicDrawUsage)}o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.count=0;o.visible=false;if(lay){lay===2?o.layers.set(1):o.layers.enable(1);o.layers.enable(2);o.userData.on=false;if(dm)o.userData.dm=dm;dynCast.push(o)}scene.add(o);return o};
  const fm=mat('gear',[],{FIG:1,GEAR:1},{u:un}),gm=mat('gear',[],{GEAR:1}),hi=fighterGeo(0),lo=fighterGeo(1),dm=depthFig(un),withId=g=>{const q=new T.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(g.index);const a=new T.InstancedBufferAttribute(new Float32Array(FMAX),1);a.setUsage(T.DynamicDrawUsage);q.setAttribute('iId',a);return q};
  figM=[inst(withId(hi),fm,FMAX,1),inst(withId(lo),fm,FMAX,1),inst(withId(lo),fm,FMAX,1,2,dm)]; // 近い人・遠い人・影と映り込み用
  for(const k of GKS)gunIM[k]=inst(gunGeo(k),gm,110,0,1);itIM={am:inst(ammoGeo(),gm,140),ve:inst(vestGeo(),gm,60),he:inst(healGeo(),gm,90)};chuteM=inst(chuteGeo(),mat('gear',[],{GEAR:1,TWOSIDE:1},{side:T.DoubleSide}),NF,1);makeFx()}
const _g4=new T.Matrix4(),_b4=new T.Matrix4(),setM=(m,a)=>m.set(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],a[9],a[10],a[11],0,0,0,1),pfP={};
/* 兵士の形を計算して、骨の絵と銃の場所に書く */
function drawFighters(dt){if(!figM)return;const cp=camera.position,zm=camera.projectionMatrix.elements[5]/1.88,near_=20*max(1,zm);for(const m of figM)m.count=0;for(const k in gunIM)gunIM[k].count=0;chuteM.count=0;camera.getWorldDirection(vw);
  for(const f of BF){if(!f.alive&&f.diss>=1)continue;const X=f.x-cp.x,Y=f.y+1-cp.y,Z=f.z-cp.z,d=hypot(X,Y,Z),front=X*vw.x+Y*vw.y+Z*vw.z>-3,sh=d<42;if(!(front&&d<330*max(1,zm*.6))&&!sh)continue;
    Object.assign(pfP,{ph:f.ph,amp:f.amp,rn:f.rn*(1-f.cr),cr:f.cr,air:f.airK||0,lg:f.lg,bk:f.bk,aim:f.aim,pit:f.pit,rec:f.rec,rl:f.rl,hurt:f.hurt,fall:f.fall,ch:f.ch*(f.st==='go'?0:1),k:gunF(f).k,t:f.t,heal:f.heal>0?1:0,ty:0});const{M,G}=poseFighter(pfP),o=f.i*BTW*4;for(let b=0;b<NBO;b++)figD.set(M[b],o+b*12);figD[o+180]=f.diss;f.G=G.slice();f.drawn=BT.n;
    _b4.makeRotationY(f.h).setPosition(f.x,f.y,f.z);const put=m=>{const i=m.count++;m.setMatrixAt(i,_b4);m.instanceColor.setXYZ(i,...f.rgb);m.geometry.attributes.iId.setX(i,f.i)},see=!(f.i===0&&(BT.fp||f.hide)); // 自分は、スコープをのぞくときと、カメラが近すぎるときは描かない（影は残す）
    if(front&&see)put(figM[d<near_?0:1]);if(sh)put(figM[2]);
    if(f.alive&&see&&d<160*max(1,zm)){const m=gunIM[gunF(f).k];if(m.count<110){setM(_g4,G).premultiply(_b4);m.setMatrixAt(m.count++,_g4)}}
    if(f.ch>.02&&f.st!=='go'&&f.alive){const i=chuteM.count++,k=f.ch,e=.25+.75*k;_g4.makeScale(e,.35+.65*k,e).setPosition(0,(1-k)*.6,0).premultiply(_b4);chuteM.setMatrixAt(i,_g4);chuteM.instanceColor.setXYZ(i,...f.rgb)}}
  figTex.needsUpdate=true;
  // 落ちている物：横に寝かせて置く
  for(const k in itIM)itIM[k].count=0;ringT+=dt;const zz=max(1,zm*.5);for(const o of BT.items){if(!o.on)continue;const X=o.x-cp.x,Z=o.z-cp.z,d=hypot(X,Z);if(d>95*zz||d>6&&X*vw.x+Z*vw.z<0)continue;const m=o.t==='gun'?gunIM[o.k]:itIM[o.t];if(m.count>=m.instanceMatrix.count)continue;if(o.t==='gun'){_g4.makeRotationZ(PI/2*.96).premultiply(_b4.makeRotationY(o.r)).setPosition(o.x,o.y+.045,o.z)}else _g4.makeRotationY(o.r).setPosition(o.x,o.y,o.z);m.setMatrixAt(m.count++,_g4)}
  const all=[...figM,chuteM,...Object.values(gunIM),...Object.values(itIM)];for(const m of all){m.visible=m.count>0;if(m.userData.on!==undefined)m.userData.on=m.visible;if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;if(m.geometry.attributes.iId)m.geometry.attributes.iId.needsUpdate=true}}}
function hideFighters(){if(!figM)return;for(const m of[...figM,chuteM,...Object.values(gunIM),...Object.values(itIM)]){m.count=0;m.visible=false;if(m.userData.on!==undefined)m.userData.on=false}fxM.visible=zoneM.visible=false;PT.length=0}

/* ---------- 光と煙（1つのメッシュに、四角い面を並べる） ---------- */
const FXN=900,PT=[];let fxM,fxP,fxC,fxU,fxn=0,zoneM;
function makeFx(){const g=new T.BufferGeometry(),A=(n,s)=>{const a=new T.BufferAttribute(new Float32Array(FXN*4*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a.array},I=new Uint16Array(FXN*6);fxP=A('position',3);fxC=A('qc',4);fxU=A('qu',3);for(let i=0;i<FXN;i++)I.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);g.setIndex(new T.BufferAttribute(I,1));
  const o={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,side:T.DoubleSide};
  // 色の4つ目が 0 なら光（足し算）、1 なら煙（ぬりつぶし）。qu.z=形：0丸 1線 2輪 3火花 4煙 5立つ光
  fxM=new T.Mesh(g,new T.ShaderMaterial({uniforms:{uNoise:U.uNoise},vertexShader:'attribute vec4 qc;attribute vec3 qu;varying vec4 c;varying vec3 u;void main(){c=qc;u=qu;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D uNoise;varying vec4 c;varying vec3 u;void main(){vec2 p=u.xy;float r=length(p),k=floor(u.z+.5),a;if(k==0.)a=exp(-r*r*5.)*smoothstep(1.,.7,r);else if(k==1.)a=(1.-p.y*p.y)*(1.-p.y*p.y)*smoothstep(-1.,.6,p.x);else if(k==2.)a=smoothstep(.70,.86,r)*smoothstep(1.,.92,r)+.12*smoothstep(1.,.2,r);else if(k==3.){float s=atan(p.y,p.x);a=smoothstep(1.,0.,r/(.42+.58*pow(abs(cos(s*2.5)),3.)))*1.4+exp(-r*r*18.)*2.;}else if(k==4.){float n=texture2D(uNoise,p*.13+c.rg*.7).r;a=smoothstep(1.,.15,r+(n-.5)*.7);a*=a;}else a=(1.-p.x*p.x)*(1.-p.x*p.x)*smoothstep(1.,-1.,p.y)*smoothstep(-1.,-.9,p.y);if(k==4.)gl_FragColor=vec4(c.rgb*c.a*a,c.a*a);else gl_FragColor=vec4(c.rgb*a,0.);}',...o}));fxM.frustumCulled=false;fxM.renderOrder=30;fxM.visible=false;scene.add(fxM);
  // 安全な円の壁
  zoneM=new T.Mesh(new T.CylinderGeometry(1,1,1,144,1,true).translate(0,.5,0),new T.ShaderMaterial({uniforms:{uTime:U.uTime,uNight:U.uNight,R:{value:1}},vertexShader:'varying vec3 w;varying vec2 q;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=uv;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'uniform float uTime,uNight,R;varying vec3 w;varying vec2 q;void main(){float D=length(w-cameraPosition),y=w.y,s=q.x*6.2832*R;vec2 g=vec2(s*.5,y*.5-uTime*.35);vec2 f=abs(fract(g)-.5),e=fwidth(g)*1.2;float l=max(smoothstep(.5-.03-e.x,.5,f.x),smoothstep(.5-.03-e.y,.5,f.y))*exp(-D*.035);float b=exp(-max(y,0.)*.9)*1.2+exp(-max(y,0.)*.10)*.34;float a=(b+l*.55+.10)*smoothstep(80.,30.,y)*smoothstep(.4,2.5,D);vec3 c=mix(vec3(.10,.55,2.6),vec3(.05,.30,1.25),uNight);gl_FragColor=vec4(c*a*mix(1.7,.75,uNight),clamp(a*.55,0.,.72));}',...o}));zoneM.frustumCulled=false;zoneM.renderOrder=28;zoneM.visible=false;scene.add(zoneM)}
const fxq=(k,a,b,c,d,r,g,bl,al)=>{if(fxn>=FXN)return;const i=fxn++,p=i*12,u=k===5?[-1,-1,1,-1,1,1,-1,1]:[-1,-1,1,-1,1,1,-1,1];[a,b,c,d].forEach((q,j)=>{fxP[p+j*3]=q[0];fxP[p+j*3+1]=q[1];fxP[p+j*3+2]=q[2];const o=(i*4+j)*4;fxC[o]=r;fxC[o+1]=g;fxC[o+2]=bl;fxC[o+3]=al;const w=(i*4+j)*3;fxU[w]=u[j*2];fxU[w+1]=u[j*2+1];fxU[w+2]=k})};
let cR=V3(),cU=V3();const bill=(k,x,y,z,s,ro,r,g,b,a,sy=s)=>{const c=cos(ro),n=sin(ro),X=[cR.x*c+cU.x*n,cR.y*c+cU.y*n,cR.z*c+cU.z*n],Y=[cU.x*c-cR.x*n,cU.y*c-cR.y*n,cU.z*c-cR.z*n],q=(i,j)=>[x+X[0]*s*i+Y[0]*sy*j,y+X[1]*s*i+Y[1]*sy*j,z+X[2]*s*i+Y[2]*sy*j];fxq(k,q(-1,-1),q(1,-1),q(1,1),q(-1,1),r,g,b,a)};
const lite=()=>[1,.62,.20][timeIdx],dayK=()=>[3.0,1.5,.09][timeIdx]; // 光る物の強さと、煙の明るさ（朝・夕方・夜）
/* 粒：k形 x,y,z v速さ t残り時間 s大きさ gs大きくなる速さ c色 a煙の濃さ g重さ */
const pt=o=>{if(PT.length>420)PT.splice(0,20);o.m=o.t;PT.push(o)};
function tracer(x,y,z,X,Y,Z,mine){const l=hypot(X-x,Y-y,Z-z);if(l<2)return;pt({k:1,x,y,z,X:(X-x)/l,Y:(Y-y)/l,Z:(Z-z)/l,l,p:0,t:l/420+.03,w:mine?.016:.020,c:mine?[1,.80,.42]:[1,.62,.30]})}
function flash(f,m,w,dx,dy,dz){if(BT.fp&&f.i===0)return;const s=w===WP.pi?.16:w===WP.sg||w===WP.sr?.34:.25;pt({k:3,x:m[0]+dx*.05,y:m[1]+dy*.05,z:m[2]+dz*.05,vx:0,vy:0,vz:0,t:.055,s:s*rnf(.8,1.2),gs:0,ro:Math.random()*6,c:[26,16,6]});pt({k:0,x:m[0],y:m[1],z:m[2],vx:0,vy:0,vz:0,t:.06,s:s*2.6,gs:0,ro:0,c:[5,3,1.2]});pt({k:4,x:m[0]+dx*.12,y:m[1]+dy*.12,z:m[2]+dz*.12,vx:dx*1.6,vy:.35,vz:dz*1.6,t:.55,s:.05,gs:.55,ro:Math.random()*6,c:[.8,.8,.82],a:.16})}
function wallFx(x,y,z,nx,ny,nz,b,k=1){const w=b?[.72,.69,.64]:[.62,.56,.46];for(let i=0;i<2;i++)pt({k:4,x:x+nx*.05,y:y+ny*.05,z:z+nz*.05,vx:nx*1.4+rnf(-.5,.5),vy:ny*1.4+rnf(.1,.8),vz:nz*1.4+rnf(-.5,.5),t:rnf(.4,.75)*k,s:.05,gs:.75,ro:Math.random()*6,c:w,a:.42});if(b&&Math.random()<.6)for(let i=0;i<3;i++)pt({k:0,x:x+nx*.04,y:y+ny*.04,z:z+nz*.04,vx:nx*3+rnf(-2,2),vy:ny*3+rnf(-.5,2.5),vz:nz*3+rnf(-2,2),t:rnf(.1,.24),s:.022,gs:0,ro:0,c:[16,10,4],g:9})}
/* 当たった印：血ではなく、白い光の粒 */
function hitFx(x,y,z,f){for(let i=0;i<5;i++)pt({k:0,x,y,z,vx:rnf(-2,2),vy:rnf(-.5,2.5),vz:rnf(-2,2),t:rnf(.12,.28),s:.035,gs:0,ro:0,c:f.ar>0?[4,9,16]:[13,12,9],g:6});pt({k:0,x,y,z,vx:0,vy:0,vz:0,t:.09,s:.22,gs:0,ro:0,c:f.ar>0?[3,6,11]:[8,8,7]})}
function endFx(f){for(let i=0;i<46;i++){const a=Math.random()*TAU,r=rnf(.05,.32),y=rnf(.1,1.7);pt({k:0,x:f.x+cos(a)*r,y:f.y+y*lerp(1,.7,f.cr),z:f.z+sin(a)*r,vx:cos(a)*rnf(.1,.7),vy:rnf(.6,2.6),vz:sin(a)*rnf(.1,.7),t:rnf(.7,2.0),s:rnf(.025,.06),gs:-.02,ro:0,c:[5,9,14],w0:rnf(0,.5)})}pt({k:5,x:f.x,y:f.y,z:f.z,t:1.5,s:.55,h:9,c:[1.6,3.2,5.5]})}
function healFx(f){for(let i=0;i<14;i++){const a=Math.random()*TAU;pt({k:0,x:f.x+cos(a)*.4,y:f.y+rnf(.1,1),z:f.z+sin(a)*.4,vx:0,vy:rnf(.6,1.5),vz:0,t:rnf(.5,1.1),s:.04,gs:0,ro:0,c:[2,9,4]})}}
function puff(x,y,z,n,s){for(let i=0;i<n;i++){const a=i/n*TAU;pt({k:4,x:x+cos(a)*.2,y:y+.08,z:z+sin(a)*.2,vx:cos(a)*1.6*s,vy:.25,vz:sin(a)*1.6*s,t:rnf(.5,.9),s:.12,gs:.7,ro:Math.random()*6,c:[.70,.66,.58],a:.35})}}
function drawFx(dt){const L=lite(),D=dayK(),e=camera.matrixWorld.elements,cp=camera.position;cR.set(e[0],e[1],e[2]);cU.set(e[4],e[5],e[6]);fxn=0;
  // 落ちている物の目印：足もとの輪と、立つ光
  const IC={am:[1.0,.72,.18],ve:[.22,.55,1.3],he:[.18,1.1,.42],gun:[1.2,1.05,.80]};for(const o of BT.items){if(!o.on)continue;const X=o.x-cp.x,Z=o.z-cp.z,d=hypot(X,Z);if(d>75||X*vw.x+Z*vw.z<-2)continue;const c=o.t==='gun'&&o.k==='sr'?[1.3,.5,1.3]:IC[o.t],f=smoothK(75,45,d)*L,s=.42+.03*sin(ringT*3+o.id),y=o.y+.02,k=(timeIdx?2.6:4.2)*f;fxq(2,[o.x-s,y,o.z+s],[o.x+s,y,o.z+s],[o.x+s,y,o.z-s],[o.x-s,y,o.z-s],c[0]*k,c[1]*k,c[2]*k,0);
    if(d>3.5){const l=hypot(X,Z)||1,rx=-Z/l*.10,rz=X/l*.10,h=.9+min(1.8,d*.05),q=k*.55*smoothK(3.5,8,d);fxq(5,[o.x-rx,o.y,o.z-rz],[o.x+rx,o.y,o.z+rz],[o.x+rx,o.y+h,o.z+rz],[o.x-rx,o.y+h,o.z-rz],c[0]*q,c[1]*q,c[2]*q,0)}}
  for(let i=PT.length-1;i>=0;i--){const p=PT[i];if((p.t-=dt)<=0){PT.splice(i,1);continue}const q=p.t/p.m;
    if(p.k===1){p.p+=dt*420;const a=max(0,p.p-26),b=min(p.l,p.p);if(a>=p.l)continue;const A=[p.x+p.X*a,p.y+p.Y*a,p.z+p.Z*a],C=[p.x+p.X*b,p.y+p.Y*b,p.z+p.Z*b],vx=C[0]-cp.x,vy=C[1]-cp.y,vz=C[2]-cp.z;let sx=p.Y*vz-p.Z*vy,sy=p.Z*vx-p.X*vz,sz=p.X*vy-p.Y*vx;const l=hypot(sx,sy,sz)||1,w=max(p.w,hypot(vx,vy,vz)*.0011)/l;sx*=w;sy*=w;sz*=w;const k=13*L;fxq(1,[A[0]-sx,A[1]-sy,A[2]-sz],[C[0]-sx,C[1]-sy,C[2]-sz],[C[0]+sx,C[1]+sy,C[2]+sz],[A[0]+sx,A[1]+sy,A[2]+sz],p.c[0]*k,p.c[1]*k,p.c[2]*k,0);continue}
    if(p.k===5){const X=p.x-cp.x,Z=p.z-cp.z,l=hypot(X,Z)||1,s=p.s*q,rx=-Z/l*s,rz=X/l*s,k=q*L;fxq(5,[p.x-rx,p.y,p.z-rz],[p.x+rx,p.y,p.z+rz],[p.x+rx,p.y+p.h,p.z+rz],[p.x-rx,p.y+p.h,p.z-rz],p.c[0]*k,p.c[1]*k,p.c[2]*k,0);continue}
    if(p.g)p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.k===4){const k=1-dt*2.6;p.vx*=k;p.vz*=k;p.vy*=k}p.s=max(.004,p.s+p.gs*dt);const k=p.k===4?D:L*min(1,q*2.2);bill(p.k,p.x,p.y,p.z,p.s,p.ro,p.c[0]*k,p.c[1]*k,p.c[2]*k,p.k===4?p.a*q*min(1,(1-q)*8+.2):0)}
  const g=fxM.geometry;g.setDrawRange(0,fxn*6);g.attributes.position.needsUpdate=g.attributes.qc.needsUpdate=g.attributes.qu.needsUpdate=true;fxM.visible=fxn>0;const z=BT.z;zoneM.visible=!!z&&z.r>.5;if(z){zoneM.position.set(z.x,-3,z.z);zoneM.scale.set(z.r,83,z.r);zoneM.material.uniforms.R.value=max(1,round(z.r));zoneM.updateMatrix()}}
const smoothK=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
