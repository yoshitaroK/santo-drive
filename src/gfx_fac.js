/* ============================================================
   建物の壁：本物の写真の材質と、計算で描く窓（へこみ・わく・窓台・ひさし・ベランダ）
   ・遠く：f_○○/d_○○ の絵（1枚=4列×4階）。近く：mt/mth（16種類の材質）を実物の大きさではる
   ・窓は平らな絵ではなく、視線がどこに当たるかを1点ごとに計算する。だから斜めから見ると、ちゃんと奥まって見える
   ・uv=(左から何列目/4, 下から何階目/4)  aEm=floor(1列の幅m×50)+1階の高さm/8  aTint=建物ごとの乱数（+1 なら、窓を描かない所）
   絵を作る側は dev/make-assets/mats.py と fac2.py。窓の位置の数字は、両方で同じにすること
   ============================================================ */
/* 材質の番号・1枚の実物の大きさ(m)・高さの差(m)・平均の色（mats.json の写し） */
const MTL={red:[0,2.56,.006,[.289,.117,.066]],stock:[1,2.133,.007,[.320,.235,.145]],grey:[2,2.56,.007,[.220,.205,.183]],ashlar:[3,2.56,.008,[.639,.586,.482]],plaster:[4,2.56,.0013,[.797,.759,.680]],conc:[5,3.2,.004,[.368,.354,.316]],tile2:[6,2.133,.005,[.224,.131,.090]],slate:[7,2.2,.012,[.104,.114,.128]],
  clay:[8,2.6,.030,[.251,.078,.038]],siding:[9,2.133,.006,[.632,.593,.499]],wood:[10,1.2,.008,[.208,.145,.089]],tile1:[11,2.133,.004,[.590,.550,.464]],mud:[12,2.2,.012,[.465,.280,.122]],rock:[13,3.2,.050,[.459,.394,.280]],stone:[14,2.2,.002,[.659,.606,.505]],board:[15,2.4,.005,[.334,.330,.311]]};
const g3=a=>`vec3(${a.map(v=>v.toFixed(4)).join()})`,gl3=h=>g3(lin(h));
/* 高さの絵から、GPUで凹凸の向きとすみの暗さを作る */
function packMats(im){const S=GQ.fast?1024:2048,o={type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:min(maxAniso,4)},h=imgTex(im.mth),rt=RT(S,S,o),k=Object.values(MTL).sort((a,b)=>a[0]-b[0]).map(m=>(m[2]*240/m[1]).toFixed(3));
  blit(PM(`uniform sampler2D h;void main(){float e=${(1/2048).toFixed(8)}*${S<2048?'1.6':'1.'};float K[16]=float[16](${k});int i=int(floor(v.x*4.)+4.*floor((1.-v.y)*4.));
vec2 g=vec2(texture2D(h,v+vec2(e,0.)).r-texture2D(h,v-vec2(e,0.)).r,texture2D(h,v+vec2(0.,e)).r-texture2D(h,v-vec2(0.,e)).r)*K[i]*${S<2048?'.72':'1.'};vec3 n=normalize(vec3(-g*1.25,1.));
float H=texture2D(h,v).r,b=0.;for(int j=0;j<8;j++){float a=float(j)*.7854;b+=texture2D(h,v+vec2(cos(a),sin(a))*${(5/2048).toFixed(6)}).r;}gl_FragColor=vec4(n.xy*.5+.5,H,clamp(1.-(b*.125-H)*1.5*min(1.,K[i]*1.4),.35,1.));}`,{h:{value:h}}),rt);h.dispose();
  U.uMtA.value=imgTex(im.mt,{anisotropy:min(maxAniso,4)});U.uMtN.value=rt.texture}
/* 遠く用の絵：色+よごれ、凹凸の向き+壁の地+ガラス */
function packFac2(ai,di){const ta=imgTex(ai),td=imgTex(di),o={type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:min(maxAniso,8)},a=RT(512,512,o),b=RT(512,512,o),u={a:{value:ta},d:{value:td}};
  blit(PM('uniform sampler2D a,d;void main(){gl_FragColor=vec4(texture2D(a,v).rgb,texture2D(d,vec2(.5+clamp(v.x,.001,.999)*.5,.5+clamp(v.y,.001,.999)*.5)).r);}',u),a);
  blit(PM(`uniform sampler2D d;float H(vec2 p){return texture2D(d,vec2(clamp(fract(p.x),.001,.999)*.5,.5+clamp(fract(p.y),.001,.999)*.5)).r;}
void main(){float e=1./512.;vec2 q=clamp(v,vec2(.001),vec2(.999))*.5,g=vec2(H(v+vec2(e,0.))-H(v-vec2(e,0.)),H(v+vec2(0.,e))-H(v-vec2(0.,e)))*4.8;vec3 n=normalize(vec3(-g,1.));gl_FragColor=vec4(n.xy*.5+.5,texture2D(d,q+vec2(.5,0.)).r,texture2D(d,q).r);}`,u),b);
  ta.dispose();td.dispose();return[a.texture,b.texture]}

/* 種類ごとの決まり。TY 0=四角い窓 1=アーチ窓 2=横に長い窓 3=ガラスの壁 4=ベランダ
   OP=窓の穴（左,下,右,上。1ますに対する割合） DP=奥行き(m) MV,MH=ガラスの割り方 FW,BW=わくの太さ(m) FC=わくの色 TC=石や窓台の色
   PARTS=壁から出っぱる物 P_(左,下,右,上,出っぱり(m),色)。出っぱりの小さい順に書く */
const FT={
 brick:{MT:'red',CELLS:4,TY:0,OP:'vec4(.2949,.1758,.7051,.8359)',DP:.15,SASH:1,MV:3,MH:4,FW:.055,BW:.024,FC:'#e4e1d8',TC:'#cfc6b2',LC:.12,GF:.10,
  PARTS:'P_(.2168,.8477,.7832,.9531,.030,TC) P_(-9.,.0547,9.,.1172,id.y<.5?.055:.0,TC) P_(.4609,.8438,.5391,.9766,.055,TC) P_(.2402,.1328,.7598,.1758,.085,TC) P_(id.x<1.5&&id.x>.5?.977:-.023,0.,id.x<1.5&&id.x>.5?1.016:.016,1.,id.x>.5&&id.x<2.5?.10:.0,vec3(.014))'},
 stock:{MT:'stock',CELLS:4,TY:0,OP:'vec4(.2949,.1758,.7051,.8359)',DP:.15,SASH:1,MV:3,MH:4,FW:.055,BW:.024,FC:'#e4e1d8',TC:'#c9c0ac',LC:.12,GF:.10,RUB:1,
  PARTS:'P_(-9.,.0547,9.,.1172,id.y<.5?.055:.0,TC) P_(.2402,.1328,.7598,.1758,.085,TC) P_(id.x<1.5&&id.x>.5?.977:-.023,0.,id.x<1.5&&id.x>.5?1.016:.016,1.,id.x>.5&&id.x<2.5?.10:.0,vec3(.014))'},
 stucco:{MT:'plaster',WT:'#fffaf0',CELLS:4,TY:0,OP:'vec4(.3047,.1641,.6953,.8047)',DP:.15,SASH:1,MV:3,MH:4,FW:.055,BW:.024,FC:'#eceae2',TC:'#ddd6c7',LC:.12,GF:.10,RAIL:1,CO:'.0833',
  PARTS:'P_(.2422,.1484,.3047,.8594,.040,TC) P_(.6953,.1484,.7578,.8594,.040,TC) P_(.2422,.8047,.7578,.8594,.040,TC) P_(-9.,.0234,9.,.0508,.055,TC) P_(-9.,.0508,9.,.0938,.105,TC) P_(.2266,.8516,.7734,.8750,.075,TC) P_(.25,.1250,.75,.1641,.090,TC) P_(.2031,.8750,.7969,.9258,.150,TC)'},
 stone:{MT:'ashlar',CELLS:4,TY:0,OP:'vec4(.2969,.1562,.7031,.8125)',DP:.24,MV:2,MH:3,FW:.06,BW:.035,FC:'#4f493f',TC:'#cdc4b1',LC:.30,GF:.12,
  PARTS:'P_(.2344,.1484,.2969,.8594,.045,TC) P_(.7031,.1484,.7656,.8594,.045,TC) P_(.2344,.8125,.7656,.8594,.045,TC) P_(-9.,0.,9.,.0312,id.y<.5?.10:.0,TC) P_(.2188,.1094,.7812,.1562,.10,TC) P_(.2188,.8555,.7812,.8984,.13,TC) P_(-.1016,0.,.1016,1.,.14,TC) P_(.8984,0.,1.1016,1.,.14,TC) P_(-9.,.0312,9.,.1016,id.y<.5?.19:.0,TC)'},
 arch:{MT:'ashlar',CELLS:4,TY:1,OP:'vec4(.2969,.1562,.7031,.7422)',RY:'.2031',DP:.22,MV:2,MH:2,FW:.06,BW:.035,FC:'#5a544a',TC:'#cdc4b1',LC:.30,GF:.12,
  PARTS:'P_(.2266,.1562,.2969,.7422,.045,TC) P_(.7031,.1562,.7734,.7422,.045,TC) P_(-9.,.0234,9.,.0703,.08,TC) P_(.2188,.1094,.7812,.1562,.10,TC) P_(.457,.9180,.543,.9961,.09,TC)'},
 punch:{BLK:'vec2(.92,.05)',MT:'conc',CELLS:8,TY:0,OP:'vec4(.1484,.2422,.8516,.7578)',DP:.17,MV:2,MH:1,FW:.045,BW:.05,FC:'#6d7073',TC:'#a9a69d',LC:.45,GF:.12,LACE:1,PARTS:'P_(.1094,.2148,.8906,.2422,.06,TC)'},
 tile:{BLK:'vec2(.92,.05)',MT:'tile2',CELLS:4,TY:0,OP:'vec4(.1328,.2422,.8672,.7891)',DP:.16,MV:2,MH:1,FW:.055,BW:.06,FC:'#3a3633',TC:'#96806f',LC:.12,GF:.12,LACE:1,WR:.42,PARTS:'P_(-9.,.9648,9.,1.,.03,vec3(.21,.12,.08)) P_(.1016,.2070,.8984,.2422,.06,TC)'},
 siding:{MT:'siding',CELLS:4,TY:0,OP:'vec4(.2383,.3672,.7617,.7266)',DP:.07,MV:2,MH:1,FW:.05,BW:.05,FC:'#d3d4d2',TC:'#c9c9c4',LC:.12,GF:.12,LACE:1,WR:.7,PARTS:'P_(-9.,.0078,9.,.0391,.02,vec3(.42,.39,.33)) P_(.2188,.3438,.7812,.3672,.035,TC) P_(.2188,.3672,.2383,.7266,.03,TC) P_(.7617,.3672,.7812,.7266,.03,TC) P_(.2188,.7266,.7812,.8125,.13,TC)'},
 ribbon:{MT:'tile1',WT:'#f2f2ee',CELLS:8,TY:2,OP:'vec4(0.,.1953,1.,.7734)',DP:.15,FW:.045,BW:.06,FC:'#8d9194',TC:'#b6b7b3',LC:.70,GF:.13,WR:.5,PARTS:'P_(-9.,.7734,9.,.8047,.04,TC) P_(-9.,.1641,9.,.1953,.06,TC)'},
 glass:{MT:'stone',WT:'#3a444c',CELLS:8,TY:3,OP:'vec4(0.,.0078,1.,.742)',DP:.05,FW:.03,BW:.05,FC:'#98a1a7',TC:'#98a1a7',LC:.75,GF:.16,PARTS:''},
 lane:{MT:'grey',LANE:1,CELLS:4,TY:0,OP:'vec4(0.)',DP:.13,FW:.05,BW:.028,FC:'#6f3626',TC:'#c2b7a3',LC:.20,GF:.10,LACE:1,WR:.88,
  PARTS:'P_(-9.,0.,9.,.075,gr>.5?.04:0.,vec3(.26,.24,.21)) P_(-9.,.955,9.,.985,id.y<1.5?.03:0.,vec3(.50,.43,.29)) P_(op.x-.03,op.y-.028,op.z+.03,op.y,kd==1.?0.:.065,TC) P_(.18,.075,.275,.93,dr>.5?.08:0.,TC) P_(.725,.075,.82,.93,dr>.5?.08:0.,TC) P_(.18,.735,.82,.93,dr>.5?.08:0.,TC) P_(.14,.915,.86,.96,dr>.5?.16:0.,TC) P_(.84,.36,.93,.52,gr*(1.-dr)>.5?.10:0.,vec3(.38,.41,.42)) P_(.61,.12,.86,.29,ac>.5?.30:0.,vec3(.62,.62,.59))'},
 balcony:{BLK:'vec2(.965,.02)',MT:'tile1',WT:'#dccdb4',CELLS:4,TY:4,OP:'vec4(.0469,.0625,.9531,.9609)',DP:1.15,FW:.05,BW:.055,FC:'#5a544c',TC:'#cbc1ae',LC:.12,GF:.12,LACE:1,WR:.6,PARTS:'P_(-9.,.0078,9.,.0547,.05,TC)'}};
/* 壁の材料を作る */
function facMat(k,im,x={}){const f=FT[k],m=MTL[f.MT],w=lin(f.WT||'#ffffff'),n=v=>{const s=String(v);return/[.]/.test(s)?s:s+'.'},t=f.maps||(f.maps=packFac2(im['f_'+k],im['d_'+k])),D={FACN:1,CELLS:n(f.CELLS),TY:f.TY,OP:f.OP,DP:n(f.DP),FW:n(f.FW),BW:n(f.BW),MV:n(f.MV||1),MH:n(f.MH||1),FC:gl3(f.FC),TC:gl3(f.TC),LCOOL:n(f.LC),GF:n(f.GF),WID:n(m[0]),WM:n(m[1]),WT:g3(w),RC:g3(m[3].map((v,i)=>v*w[i])),WR:n(f.WR||.85),PARTS:f.PARTS||' ',BLK:f.BLK||'vec2(.80,.09)',...x};
  for(const q of['SASH','RUB','RAIL','LACE','LANE'])if(f[q])D[q]=1;if(f.RY)D.RY=f.RY;if(f.CO)D.CO=f.CO;return mat('facade',t,D)}

/* どの壁でも使う小さな計算（FRAG の共通部分に足す） */
const FACFN=()=>`
uniform sampler2D uMtA,uMtN;
/* 材質の絵の i 番のますを、くり返してはる。u=何枚目か（1.0で1枚分） */
vec4 mtS(sampler2D t,float i,vec2 u,vec2 dx,vec2 dy){vec2 q=(vec2(mod(i,4.),floor(i*.25+.01))*512.+16.+vec2(fract(u.x),1.-fract(u.y))*480.)/2048.;const vec2 k=vec2(.234375);dx*=min(1.,.032/max(length(dx),1e-6));dy*=min(1.,.032/max(length(dy),1e-6));return textureGrad(t,vec2(q.x,1.-q.y),dx*k,dy*k);}
/* 材質の表：xyz=平均の色 w=1枚の実物の大きさ(m) */
const vec4 MK[16]=vec4[16](${Object.values(MTL).sort((a,b)=>a[0]-b[0]).map(m=>`vec4(${[...m[3],m[1]].map(v=>v.toFixed(4)).join()})`).join()});
/* 平らな面に材質 i をはる。p=場所 n=面の向き pX,pY=となりの点との差。al=色（平均が元の色になるようにかける） */
void mtW(float i,vec3 p,vec3 n,vec3 pX,vec3 pY,float bmp,inout vec3 al,inout vec3 N,inout float ao){vec3 T=abs(n.y)>.97?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n)),B=cross(n,T);vec4 k=MK[int(i+.5)];vec2 x=vec2(dot(pX,T),dot(pX,B))/k.w,y=vec2(dot(pY,T),dot(pY,B))/k.w,u=vec2(dot(p,T),dot(p,B))/k.w;
float f=1.-smoothstep(.05,.15,max(length(x),length(y))*k.w);if(f<.004)return;vec4 b=mtS(uMtN,i,u,x,y);al*=mix(vec3(1.),g2l(mtS(uMtA,i,u,x,y).rgb)/k.xyz,f);vec2 q=(b.rg*2.-1.)*bmp*f;N=normalize(n+T*q.x+B*q.y);ao*=mix(1.,b.a,f);}
#ifdef FACN
float LN(float x,float w,float f){return clamp((min(x+.5*f,.5*w)-max(x-.5*f,-.5*w))/f,0.,1.);}
/* 壁から h だけ出っぱった箱 [a,b]。m=奥へ1m進む間に横と縦へ動く量。cv=おおう割合 */
void bxF(vec2 p,vec2 m,vec2 a,vec2 b,float h,vec2 f,vec3 k,inout float cv,inout vec3 col,inout vec3 n){if(h<=0.)return;vec2 q=p-m*h,o=min(max(p,q),b)-max(min(p,q),a);float c=clamp(min(o.x/f.x,o.y/f.y)+.5,0.,1.);if(c<=0.)return;
vec2 v=m*h,e=max(max(a-q,q-b),vec2(0.))/max(abs(v),vec2(1e-5)),x=vec2(v.x>0.?b.x-q.x:q.x-a.x,v.y>0.?b.y-q.y:q.y-a.y)/max(abs(v),vec2(1e-5));if(max(e.x,e.y)>min(x.x,x.y)+.02)return;
vec3 g=max(e.x,e.y)<=0.?vec3(0.,0.,1.):e.x>e.y?vec3(q.x<a.x?-1.:1.,0.,.12):vec3(0.,q.y<a.y?-1.:1.,.12);n=mix(n,g,c);col=mix(col,k,c);cv+=(1.-cv)*c;}
float bxS(vec2 p,vec2 s,vec2 a,vec2 b,float h,vec2 f){if(h<=0.)return 1.;vec2 q=p+s*h,o=min(max(p,q),b)-max(min(p,q),a);vec2 v=q-p,i=1./(vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.)*max(abs(v),vec2(1e-5))),t0=(a-p)*i,t1=(b-p)*i,n=min(t0,t1),x=max(t0,t1);if(max(n.x,n.y)>min(x.x,x.y)+.05)return 1.;return 1.-clamp(min(o.x/f.x,o.y/f.y)+.5,0.,1.);}
#endif
`;
/* 屋根・えんとつ・石の壁・柱・橋： 形を作るとき g.mt（材質の番号 MTI）を入れておくと、その材質になる。0 なら前のまま（単色とざらつき） */
const MTI=Object.fromEntries(Object.entries(MTL).map(([k,m])=>[k,m[0]+2]));Object.assign(MTI,{flute:20,cut:21,seam:22,flat:23,adobe:24,deck:25});   // flute=みぞのある柱 cut=みがいた石（目地なし） seam=金属の屋根板 flat=ビルの屋上 adobe=土をぬった壁（バルカ） deck=色のある防水をぬった屋上
SURF.solid=`float id=floor(vM+.5);vec3 pX=dFdx(vP),pY=dFdy(vP);float fx=fwidth(vU.x);if(id<1.5){`+DETAIL+`}else{float l1=texture2D(uNoise,vec2(vP.x+vP.z,vP.y*.55)*.021).r,l2=texture2D(uNoise,vec2((vP.x-vP.z)*.45,vP.y*.045)).r,d1=texture2D(uDet,vec2(vP.x+vP.z,vP.y)*.55).r;alb*=(.80+.40*l1);ro=.86;
if(id<17.5){float i=id-2.;alb*=mix(1.,.80+.40*l2,step(abs(Ng.y),.5));mtW(i,vP,Ng,pX,pY,1.,alb,N,ao);ro=i==7.?.62:i==8.?.78:.86;}
else if(id==20.){float q=vU.x*20.,f=(abs(fract(q)-.5)-.5)*2.,w=clamp(1.3-fx*20.*1.6,0.,1.);vec3 T=normalize(cross(vec3(0.,1.,0.),Ng));float s=fract(q)-.5;N=normalize(Ng-T*s*1.5*w);ao*=mix(1.,.62+.38*smoothstep(0.,.42,abs(s)*2.),w);alb*=.93+.14*d1;}   // 円柱のみぞ（20本）
else if(id==21.){alb*=(.90+.20*d1)*(.86+.28*l2);}
else if(id==22.){vec3 T=abs(Ng.y)>.97?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),Ng));float q=dot(vP,T)/.5,w=max(fwidth(q),1e-3),s=abs(fract(q)-.5),j=(1.-smoothstep(.04-w*.5,.04+w*.5,s))*clamp(1.4-w*2.,0.,1.);alb*=(1.-.35*j)*(.86+.28*l2);N=normalize(Ng+T*sign(fract(q)-.5)*j*.5);ro=.45;}
else if(id==24.){vec3 T=abs(Ng.y)>.97?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),Ng));vec2 u9=vec2(dot(vP,T),abs(Ng.y)>.97?vP.z:vP.y);float q1=texture2D(uNoise,u9*.040+.13).r,q2=texture2D(uNoise,u9*.21+.41).r,q3=texture2D(uNoise,vec2(u9.x*.47+(q2-.5)*.10,u9.y*.035)+.77).r,bt=exp(-max(vP.y,0.)*1.7),w9=smoothstep(.545,.585,q1*.62+q2*.38+.085*bt);
vec3 a0=alb*(.88+.24*d1),a1=mix(alb,vec3(.42,.27,.14),.55),n0=Ng,n1=Ng;float o0=ao,o1=ao;if(w9<.99)mtW(4.,vP,Ng,pX,pY,2.2,a0,n0,o0);if(w9>.01){mtW(12.,vP,Ng,pX,pY,1.,a1,n1,o1);}
alb=mix(a0,a1,w9)*(.84+.20*q1+.12*q2)*(1.-.13*smoothstep(.52,.80,q3)*smoothstep(.40,.60,q1*.5+q2*.5)*step(abs(Ng.y),.5))*mix(1.,.78,bt*(.4+q2));N=normalize(mix(n0,n1,w9)+T*(q2-.5)*.22+vec3(0.,(q1-.5)*.16,0.));ao=mix(o0,o1,w9)*(1.-.35*smoothstep(.0,.5,w9)*smoothstep(1.,.5,w9));ro=.92;}   // 土をぬった壁：なめらかな所と、はがれて下の土が見える所。雨のすじ
else{vec2 w2=vU.x+vU.y>0.?vU:vP.xz;float q=texture2D(uNoise,vP.xz*.031).r,q2=texture2D(uNoise,vP.xz*.19+.37).r,w=max(fwidth(w2.x)+fwidth(w2.y),1e-3),s=id>24.5?abs(fract(w2.y/3.)-.5)*3.:min(abs(fract(w2.x)-.5),abs(fract(w2.y*.1)-.5)*10.),j=clamp((.018+.5*w-s)/w,0.,1.)*min(1.,.036/w),st=smoothstep(.50,.62,q*.62+q2*.38),rg=smoothstep(.055,.0,abs(q*.62+q2*.38-.50));   // j=つぎ目の線（遠くでは、うすくなって消える） st=水のたまる所 rg=水のあとの、ふちの線
alb*=(.66+.60*q)*(.86+.28*d1)*(1.-(id>24.5?.22:.42)*j)*(1.-.20*st)*(1.-.16*rg);ro=id>24.5?mix(.62,.80,d1)-.16*st:.9;}   // 屋上の防水（flat=つぎ目が1mごとのシート deck=色をぬった物）
}`+SURF.solid.slice(DETAIL.length);
SURF.fac0=SURF.facade;SNF.fac0=SNF.facade;   // 前からの描き方（新潟風の家・蔵、上海風の路地）
SURF.facade=`vec3 Tn=normalize(cross(vec3(0.,1.,0.),Ng));bool blk=vM>1.;vec2 U9=vU;if(blk)U9.x=(floor(vU.x*CELLS)+BLK.x+BLK.y*fract(vU.x*CELLS))/CELLS;   // blk=窓を描かない列（ドアの所）。遠くの絵の、窓も窓台もない所（BLK=左はしと幅）だけを引きのばす
vec4 A=textureGrad(tA,U9,dFdx(vU),dFdy(vU)),Bb=textureGrad(tB,U9,dFdx(vU),dFdy(vU));if(blk)Bb.a=0.;
{float sd=fract(vM);vec2 cs=vec2(floor(vE)*(.08/CELLS),fract(vE)*8.),cu=vU*vec2(CELLS,4.),id=floor(cu),p=(cu-id)*cs,fw=max(fwidth(cu)*cs,vec2(.0008));id=mod(id,vec2(CELLS,4.));vec2 iD=floor(cu);
vec2 wu=vec2(dot(vP,Tn),vP.y),wx=dFdx(wu),wy=dFdy(wu);float fm=max(length(wx),length(wy)),dt=texture2D(uDet,wu*.6).r,lo=texture2D(uNoise,wu*vec2(.02,.031)+sd).r,kn=1.-smoothstep(.024,.055,fm),fa=smoothstep(.16,.36,max(fw.x,fw.y));
#ifdef LANE   // 路地：上から2段は灰色れんがの長屋、下の2段はアパート。窓の穴は、列と段で決める
float gr=step(1.5,id.y)*step(id.y,2.5),kd=0.,dr=0.,ac=0.;vec4 op;vec2 mv;{vec2 l=p/cs;float od=mod(id.x,2.);
if(id.y>2.5){if(od<.5){op=l.x>.5?vec4(.53,.25,.92,.82):vec4(.08,.25,.47,.82);mv=vec2(2.,3.);}else{op=vec4(.10,.25,.87,.82);mv=vec2(4.,3.);}}
else if(id.y>1.5){if(od<.5){op=vec4(.275,.075,.725,.735);mv=vec2(1.);kd=dr=1.;}else{op=vec4(.21,.31,.79,.765);mv=vec2(3.,1.);kd=2.;}}
else{if(l.x>.585){op=vec4(.66,.34,.885,.70);mv=vec2(1.,2.);}else{op=vec4(.08,.235,.51,.78);mv=vec2(2.,1.);}ac=step(mod(id.x*5.+(3.-id.y)*3.,4.),1.5);}}
bool up=id.y>1.5;float wid=up?2.:4.,wmt=2.56;vec3 wtn=up?vec3(1.):vec3(.716,.597,.381),rcl=up?RC:vec3(.57,.45,.26);
#define OPV op
#define MVV mv
#else
#define wid WID
#define wmt WM
#define wtn WT
#define rcl RC
#define OPV OP
#define MVV vec2(MV,MH)
#endif
/* 壁の地 */
vec3 wA=g2l(A.rgb);vec2 nn=Bb.rg*2.-1.;float wo=1.,W=Bb.b*kn;ro=WR;
if(kn>.002){vec2 u=wu/wmt,ux=wx/wmt,uy=wy/wmt;vec4 b=mtS(uMtN,wid,u,ux,uy);vec3 k=g2l(mtS(uMtA,wid,u,ux,uy).rgb)*wtn*(A.a*1.25);
#ifdef LANE
if(up){float y=p.y/cs.y,f=fw.y/cs.y,r=id.y>2.5?max(LN(y-.8975,.065,f),LN(y-.2075,.035,f)):max(LN(y-.9375,.065,f),LN(y-.7825,.035,f));k=mix(k,dot(k,vec3(.4))/.235*vec3(.285,.112,.075),r);   // 赤いれんがの段と、窓の上の立てたれんが
if(id.y>2.5){float w=(op.z-op.x+.06)*cs.x*.5,x=p.x-(op.x+op.z)*.5*cs.x,q=x/.075,c=LN(y-.846,.05,f)*clamp((w-abs(x))/fw.x+.5,0.,1.);k=mix(k,mix(vec3(.31,.10,.06)*(.8+.45*h11(floor(q)+7.)),vec3(.34,.31,.27),smoothstep(.86,.94,abs(fract(q)-.5)*2.)*step(fw.x,.03)),c);}}
#endif
#ifdef CO
{float y=(fract(vU.y/CO+.5)-.5)*CO*4.*cs.y,j=LN(y,.022,fw.y);k*=1.-.42*j;b.g-=.18*clamp(y/.02,-1.,1.)*step(abs(y),.022);}   // しっくいの横の目地
#endif
wA=mix(wA,k,W);nn=mix(nn,b.rg*2.-1.,W);wo=mix(1.,b.a,W);}
float gv=mix(.66+.68*dt,.86+.28*dt,kn)*(.78+.44*lo);wA*=mix(gv,.78+.44*lo,W)*vC;
#ifdef RUB   // 窓の上の、赤いれんがを立てて並べた所
{vec2 h=vec2((p.x-.5*cs.x),p.y-.8437*cs.y);float w=.26*cs.x+.10*h.y,q=h.x/w*12.5,j=abs(fract(q)-.5)*2.,c=clamp((min(h.y,.113*cs.y-h.y))/fw.y+.5,0.,1.)*clamp((w-abs(h.x))/fw.x+.5,0.,1.)*(blk?0.:kn),r=h11(floor(q)+13.);wA=mix(wA,mix(vec3(.30,.12,.075)*(.80+.4*r),vec3(.42,.37,.30),smoothstep(.90,.97,j)*step(fw.x,.03))*(.75+.5*dt)*vC,c);}
#endif
/* 視線 rd（z=壁の奥へ）と、太陽の向き S（z=壁の手前へ） */
vec3 rd=vec3(-dot(V,Tn),-V.y,max(dot(V,Ng),.03)),S=vec3(dot(uSunD,Tn),uSunD.y,dot(uSunD,Ng));vec2 m=rd.xy/rd.z,sm=S.xy/max(S.z,.03);m=vec2(abs(m.x)<1e-4?1e-4:m.x,abs(m.y)<1e-4?1e-4:m.y);
vec2 o0=OPV.xy*cs,o1=OPV.zw*cs,ow=o1-o0;float dp=DP;
#if TY==2
#define INN(q,w) clamp(min((q).y-o0.y,o1.y-(q).y)/(w).y+.5,0.,1.)
#elif TY==3
#define INN(q,w) 1.
#elif TY==1
vec2 oc=vec2(.5*(o0.x+o1.x),o1.y),oR=vec2(ow.x*.5,RY*cs.y);
#define INN(q,w) clamp(((q).y>oc.y?(1.-length(((q)-oc)/oR))*min(oR.x,oR.y)/max((w).x,(w).y):min(min((q).x-o0.x,o1.x-(q).x)/(w).x,((q).y-o0.y)/(w).y))+.5,0.,1.)
#else
#define INN(q,w) clamp(min(min((q).x-o0.x,o1.x-(q).x)/(w).x,min((q).y-o0.y,o1.y-(q).y)/(w).y)+.5,0.,1.)
#endif
float ki=blk?0.:INN(p,fw)*(1.-fa),kg=0.,fr=0.,rS=1.,rO=1.,gz=0.,sF=0.;vec3 rN=Ng,rA=wA;vec2 q=p,pc=p;vec3 fc=FC;vec2 ri=iD;vec2 r0=p;float spd=0.;
/* 壁から出っぱる物 */
float bC=0.;vec3 bK=TC,bN=vec3(0.,0.,1.);
#define HB(x0,x1,h) (blk&&float(x0)>.004&&float(x1)<.996?0.:float(h))
#define P_(x0,y0,x1,y1,h,k) bxF(p,m,vec2(x0,y0)*cs,vec2(x1,y1)*cs,HB(x0,x1,h),fw,k,bC,bK,bN);
if(fa<1.){PARTS}
#undef P_
#define P_(x0,y0,x1,y1,h,k) bs*=bxS(bp,sm,vec2(x0,y0)*cs,vec2(x1,y1)*cs,HB(x0,x1,h),fw+.012);
float bs=1.;vec2 bp=p;if(S.z>.02&&fa<1.){PARTS}float sw=bs;
#if TY!=3
{/* 窓の穴：まず奥の面まで進み、その前に横や上下の壁に当たるか */
#if TY==2
pc=vec2(p.x,clamp(p.y,o0.y,o1.y));vec2 tt=vec2(1e3,((m.y>0.?o1.y:o0.y)-pc.y)/m.y);
#elif TY==1
pc=p.y>oc.y?p:clamp(p,o0,vec2(o1.x,99.));vec2 tt=(vec2(m.x>0.?o1.x:o0.x,m.y>0.?99.:o0.y)-pc)/m;{vec2 e=(pc-oc)/oR,d=m/oR;float A2=dot(d,d),B2=dot(e,d),C2=dot(e,e)-1.,D2=B2*B2-A2*C2;if(D2>0.){float z=(-B2+sqrt(D2))/A2;if(z>0.&&pc.y+m.y*z>oc.y&&z<min(tt.x,tt.y)+.5)tt.y=min(tt.y,z);}}
#else
pc=clamp(p,o0,o1);vec2 tt=((vec2(m.x>0.?o1.x:o0.x,m.y>0.?o1.y:o0.y))-pc)/m;
#endif
float zr=clamp(min(tt.x,tt.y),0.,dp);bool sx=tt.x<tt.y;q=pc+m*dp;
#ifdef SASH   // 上げ下げ窓：下の戸は、上の戸より奥にある
if(q.y<.5*(o0.y+o1.y)){dp+=.045;q=pc+m*dp;}
#endif
kg=INN(q,fw);vec2 g=q-o0,gn=g/ow;rN=sx?Tn*(m.x>0.?-1.:1.):vec3(0.,m.y>0.?-1.:1.,0.);rA=(!sx&&m.y<0.?TC:rcl*.92)*vC*(.8+.4*dt);
#if TY==1
{vec2 h=pc+m*zr-oc;if(h.y>0.){vec2 w=-normalize(h/oR);rN=Tn*w.x+vec3(0.,w.y,0.);rA=TC*vC*.9;}}
#endif
rO=mix(.92,.50,zr/dp);
#if TY==4
/* ベランダ：床・天井・横の壁・奥の引き戸。手前に、手すりか、曇りガラスか、低い壁 */
float ty=mod(id.x+3.-id.y,3.),h0=h21(iD+floor(sd*89.)),h1=h11(h0*57.+2.),yt=.4453*cs.y,yb=o0.y+.06;
vec2 e0=vec2(.125,.0781)*cs,e1=vec2(.875,.797)*cs;kg=kg*clamp(min(min(q.x-e0.x,e1.x-q.x)/fw.x,min(q.y-e0.y,e1.y-q.y)/fw.y)+.5,0.,1.);
if(zr>=dp-.001){rN=Ng;rA=RC*.78*vC;}else if(!sx&&m.y<0.)rA=vec3(.30,.29,.27);else if(!sx)rA=vec3(.58,.56,.52);rO=mix(.74,.42,zr/dp)*(!sx&&m.y>0.?.80:1.);
g=q-e0;ow=e1-e0;gn=g/ow;
#endif
/* ガラスの面にあるわくと桟 */
{vec2 bd=(fract(gn*MVV+.5)-.5)*ow/MVV;float ex=min(g.x,ow.x-g.x),ey=min(g.y,ow.y-g.y);
#if TY==4
bd=vec2((fract(gn.x*4.+.5)-.5)*ow.x/4.,9.);
#endif
#if TY==2
ri.x+=floor(q.x/cs.x);float gx=fract(q.x/cs.x)*cs.x;g.x=gx;ex=min(gx,cs.x-gx);gn.x=gx/cs.x;bd=vec2(9.,q.y-mix(o0.y,o1.y,.74));q.x=gx;
#endif
#if TY==1
if(q.y>oc.y)ex=(1.-length((q-oc)/oR))*min(oR.x,oR.y),ey=9.;else ey=g.y;bd.y=min(abs(q.y-oc.y),abs(g.y-.5*ow.y));
#endif
fr=max(1.-clamp(min((ex-FW)/fw.x,(ey-FW)/fw.y)+.5,0.,1.),max(LN(bd.x,BW,fw.x),LN(bd.y,BW,fw.y)));
#ifdef SASH
fr=max(fr,LN(g.y-.5*ow.y,.05,fw.y));
#endif
gz=.5+.5*smoothstep(0.,.22,min(ex,ey+.05));
#ifdef LANE
if(id.y<1.5){fc=vec3(.50,.52,.53);if(mv.x>1.5)fr=max(fr,LN(g.y-.75*ow.y,.05,fw.y));}
if(dr>.5){vec2 h=vec2(g.x-.5*ow.x,g.y-1.05);float a=abs(h.x),w=g2l(mtS(uMtA,10.,wu/1.2,wx/1.2,wy/1.2).ggg).r/.145,r=length(vec2(a-.10,h.y));fc=mix(vec3(.075,.012,.009),vec3(.018,.014,.012),step(1.5,id.x))*mix(1.,w,.6*kn);
fc*=1.-.8*LN(h.x,.016,fw.x);fc*=1.-.45*max(LN(a-.5*ow.x+.09,.012,fw.x),max(LN(g.y-.10,.012,fw.y),max(LN(g.y-ow.y+.10,.012,fw.y),LN(g.y-.62*ow.y,.012,fw.y))));fc=mix(fc,vec3(.34,.21,.07),LN(r-.045,.018,max(fw.x,fw.y))+LN(length(vec2(a-.10,h.y-.05)),.05,max(fw.x,fw.y)));fr=1.;}
#endif
}
/* 日ざしが、窓の中のその点まで届くか */
if(S.z>.02&&ki>0.){vec2 e=kg>.5?q+sm*dp:pc+m*zr+sm*zr;
#if TY==2
e.x=p.x;
#endif
bp=e;bs=1.;PARTS rS=INN(e,fw+mix(.006,.02,kg))*bs;
#if TY==4
rS*=ty<1.5?smoothstep(-.02,.02,e.y-yt):e.y<yt?.72:1.;
#endif
}
r0=clamp(q,min(o0,o1),max(o0,o1));
#if TY==4
{float z=.42;vec2 l=pc+m*z;   // 手前の手すりと、干した洗たく物
if(h0<.42&&zr>z&&ki>0.){float w=.40,k=floor((l.x-o0.x)/w),h=h21(vec2(k,h0*91.)),yp=.70*cs.y,len=.34+.42*h11(h*31.),hw=(h<.3?.19:.13)-.02*h;float cx=(k+.5)*w+o0.x,cl=clamp((hw-abs(l.x-cx))/fw.x+.5,0.,1.)*clamp(min(yp-l.y,l.y-yp+len)/fw.y+.5,0.,1.)*step(h,.78)*step(o0.x+.3,cx)*step(cx,o1.x-.3);float pl=LN(l.y-yp,.03,fw.y);
vec3 ck=h<.36?vec3(.72,.72,.70):h<.5?vec3(.16,.24,.42):h<.64?vec3(.62,.40,.40):vec3(.42,.52,.58);cl=max(cl,pl);rA=mix(rA,pl>.5?vec3(.42):ck*(.8+.3*sin(l.x*40.)*.3),cl);rN=normalize(mix(rN,Ng+Tn*.35*sin(l.x*23.),cl));rO=mix(rO,.8,cl);kg*=1.-cl;}
float c=0.;vec3 k=RC;vec3 kv=vec3(.50,.52,.53);
if(ty<.5){c=clamp((yt-p.y)/fw.y+.5,0.,1.);k=vec3(.70,.63,.52)*vC*(.75+.5*dt)*(.8+.4*lo);}
else if(ty<1.5){c=clamp((yt-p.y)/fw.y+.5,0.,1.);float j=max(max(LN(p.y-yt+.025,.05,fw.y),LN(p.y-yb,.05,fw.y)),LN((fract((p.x-o0.x)/(ow.x*.445)+.5)-.5)*ow.x*.445,.035,fw.x));k=mix(vec3(.44,.52,.50)*(.86+.2*lo),kv,j);sF=c*(1.-j);}
else{float j=LN((fract(p.x/.11)-.5)*.11,.020,fw.x)*clamp((yt-p.y)/fw.y+.5,0.,1.);c=max(j,max(LN(p.y-yt+.02,.05,fw.y),LN(p.y-yb,.04,fw.y)));k=kv;}
c*=ki;bK=mix(bK,k,c);bN=mix(bN,vec3(0.,0.,1.),c);bC+=(1.-bC)*c;}
#endif
}
#else
/* ガラスの壁：1.6m ごとの細い柱（10cm 出ている）と、階の間の色ガラス */
{kg=ki=1.-fa;pc=p;q=p+m*dp;ri.x+=floor(q.x/cs.x);float gx=fract(q.x/cs.x)*cs.x;vec2 g=vec2(gx,q.y-o0.y);spd=smoothstep(-.5,.5,(q.y-o1.y)/fw.y);
fr=max(max(LN(min(gx,cs.x-gx),.10,fw.x),LN(q.y-o1.y,.06,fw.y)),max(LN(q.y,.07,fw.y),LN(cs.y-q.y,.07,fw.y)));gz=.8;rA=RC;
float x1=p.x,x0=p.x-m.x*.10,hw=.028,cf=max(LN(x0,2.*hw,fw.x),LN(x0-cs.x,2.*hw,fw.x)),lo_=min(x0,x1),hi_=max(x0,x1),cs2=max(clamp((min(hi_,hw)-max(lo_,-hw))/fw.x+.5,0.,1.),clamp((min(hi_,cs.x+hw)-max(lo_,cs.x-hw))/fw.x+.5,0.,1.));cf*=1.-fa;cs2=max(cs2*(1.-fa),cf);
bC=cs2;bK=FC*(.9+.2*dt);bN=mix(vec3(m.x>0.?-1.:1.,0.,.15),vec3(0.,0.,1.),cf/max(cs2,.001));
if(S.z>.02){float a=q.x+sm.x*dp,b=a+sm.x*.10;a=fract(a/cs.x)*cs.x;b=a+sm.x*.10;rS=1.-max(clamp((min(max(a,b),hw)-max(min(a,b),-hw))/(fw.x+.01)+.5,0.,1.),clamp((min(max(a,b),cs.x+hw)-max(min(a,b),cs.x-hw))/(fw.x+.01)+.5,0.,1.));}
q.x=gx;r0=vec2(gx,q.y);}
vec2 ow2=vec2(cs.x,o1.y-o0.y),gn=vec2(r0.x/cs.x,(r0.y-o0.y)/ow2.y);
#endif
/* 重ねる：壁 → 穴の横の面 → わく → 出っぱり */
nn*=1.05;vec3 Nw=normalize(Tn*nn.x+vec3(0.,1.,0.)*nn.y+Ng*sqrt(max(.05,1.-dot(nn,nn))));vec2 hf=clamp(1.-dp*abs(m)/max(o1-o0,vec2(.01)),0.,1.);
#if TY==2||TY==3
hf.x=1.;
#endif
#if TY==4
hf=vec2(1.);
#endif
float gf=hf.x*hf.y;
#ifdef LANE
if(ac>.5&&bN.z>.6){vec2 h=p-m*.30-vec2(.695,.205)*cs;float r=length(h);bK*=mix(1.,.30+.35*step(.5,fract(r*24.)),clamp((.205-r)/fw.x+.5,0.,1.)*step(fw.x,.03));}   // 室外機のファン
if(kd==2.){float b=max(LN((fract(p.x/.105)-.5)*.105,.016,fw.x),max(LN(p.y-o0.y-.33*ow.y,.02,fw.y),LN(p.y-o0.y-.67*ow.y,.02,fw.y)))*ki*(1.-bC);bK=mix(bK,vec3(.020,.019,.018),b);bN=mix(bN,vec3(0.,0.,1.),b);bC+=(1.-bC)*b;}   // 鉄ごうし
#endif
bC*=1.-fa;
#if TY==0||TY==1||TY==4
vec2 gn=(r0-o0)/(o1-o0);
#elif TY==2
vec2 gn=vec2(r0.x/cs.x,(r0.y-o0.y)/ow.y);
#endif
alb=mix(mix(wA,rcl*.55*vC,Bb.a*(1.-gf)*fa),mix(rA,fc,kg),ki);N=mix(Nw,mix(rN,Ng,kg),ki);ao=mix(wo,mix(rO,gz,kg),ki);sN=mix(sw,rS,ki);
vec3 tg=mtS(uMtA,14.,wu/2.2,wx/2.2,wy/2.2).rgb;bK*=mix(1.,pow(tg.g,2.2)/.536,.6*kn)*(.80+.40*lo);alb=mix(alb,bK*(bK.r<.05?vec3(1.):vC),bC);N=normalize(mix(N,Tn*bN.x+vec3(0.,bN.y,0.)+Ng*bN.z,bC));ao=mix(ao,bN.y<-.5?.62:.95,bC);sN=mix(sN,1.,bC);
gM=mix(ki*kg*(1.-fr)*(1.-bC),Bb.a*gf,fa);ro=mix(ro,.45,max(ki*kg,sF));
#ifdef RAIL   // 細い鉄の手すり（1階おき）
if(mod(id.y,2.)<.5&&!blk){vec2 h=p-m*.16;float x=h.x-.5*cs.x,hw=.281*cs.x,y0=.172*cs.y,y1=.367*cs.y,c=clamp((hw-abs(x))/fw.x+.5,0.,1.),b=LN((fract(x/.115)-.5)*.115,.018,fw.x)*step(y0,h.y)*step(h.y,y1);b=max(b,max(LN(h.y-y1,.035,fw.y),max(LN(h.y-y1+.10,.018,fw.y),LN(h.y-y0,.03,fw.y))))*c*(1.-fa);
alb=mix(alb,vec3(.012,.013,.014),b);gM*=1.-b;N=normalize(mix(N,Ng,b));ro=mix(ro,.45,b);bC=max(bC,b);
if(S.z>.02){vec2 e=p+sm*.16;float X=e.x-.5*cs.x;sN*=1.-(1.-ki)*step(abs(X),hw)*max(LN(e.y-y1,.05,fw.y),.30*step(y0,e.y)*step(e.y,y1));}}
#endif
if(S.z<.02)sN=0.;
alb*=mix(1.,mix(.66,1.,smoothstep(0.,2.2,vP.y+lo)),1.-gM);
/* ガラスの向こうの部屋 */
if(gM>.01){float s=h21(ri+floor(sd*97.)),s2=h11(s*91.7+3.),s3=h11(s*37.1+7.),fc2=max(fw.x/cs.x,fw.y/cs.y);
vec3 rm=vec3(m*rd.z,rd.z),sz=vec3(cs,3.4+2.*s2),r1=vec3(clamp(r0,vec2(.02),cs-.02),0.);
vec3 iv=1./(rm+vec3(1e-4)),t3=max(-r1*iv,(sz-r1)*iv);float t=min(min(t3.x,t3.y),t3.z);vec3 z=(r1+rm*t)/sz;
vec3 wl=mix(vec3(.62,.58,.50),mix(vec3(.45,.50,.52),vec3(.66,.60,.52),s3),s2),k=wl;float zc=z.z;
if(t==t3.y){k=rm.y>0.?vec3(.78):vec3(.24,.17,.11);}
else if(t==t3.z){vec2 w=z.xy;if(s3<.4){vec2 g=vec2(fract(w.x*3.),fract(w.y*5.));if(w.y<.72){k=mix(vec3(.17,.11,.07),.15+.6*vec3(h21(floor(w*vec2(26.,5.))+ri),h21(floor(w*vec2(26.,5.))+ri+3.),h21(floor(w*vec2(26.,5.))+ri+7.)),step(.12,g.y)*step(.05,g.x));}}else if(s3<.7){if(abs(w.x-.5)<.2&&abs(w.y-.58)<.13)k=vec3(.12,.2,.28)+.2*h21(floor(w*20.));if(w.y<.28&&abs(w.x-.5)<.38)k=vec3(.20,.16,.15)*(.6+.6*s);}else{if(w.x>.62&&w.x<.86&&w.y<.66)k=vec3(.30,.19,.11);}}
float pl=uLit*(.35+.65*h11(s2*51.)),lit=mix(step(1.-pl,s),pl*.8,smoothstep(.35,1.1,fc2))*step(.001,uLit);vec3 lc=s2<LCOOL?vec3(.82,.93,1.):mix(vec3(1.,.66,.36),vec3(1.,.82,.6),s3);
float ao2=smoothstep(0.,.22,min(min(z.x,1.-z.x)+.05,min(z.y,1.-z.y)+.05))*.5+.5,sv=skyVis(vP,Ng);
gC=k*ao2*shI(Ng)*.10*sv*exp(-zc*2.1)*.8;float sn=max(dot(Ng,uSunD),0.)*sN;
if(lit>.02){float dl=length((z-vec3(.5,.96,.5))*sz);vec3 L=lc*(4.2+3.6*s3)/(.8+dl*dl*.55);gC+=k*ao2*L*(.55+.45*uNight)*lit;if(rm.y>0.&&t==t3.y&&length((z.xz-.5)*vec2(1.,1.6))<.16)gC+=lc*5.*lit;}
/* カーテン・ブラインド・レース */
{float u=clamp(gn.x,0.,1.),y=clamp(gn.y,0.,1.),cw=s3<.62?.10+.22*h11(s*17.):0.,bl=s3>.78?step(1.-(.2+.6*h11(s*7.)),y):0.,cu2=min(u,1.-u),wv=.72+.28*sin(u*(68.+20.*s)*ow.x+s*9.);
#ifdef LACE
float lc2=s3<.62?.80:s3>.78?0.:.35;{vec3 l=vec3(.74,.75,.74)*(.80+.20*sin(u*95.*ow.x+s*5.))*(shI(Ng)*.15*sv+uSunC*sn*.05+lc*lit*(.35+.5*uNight));gC=mix(gC,l,lc2*mix(1.,.72,uNight*lit));}   // レースのカーテン
#endif
float cc2=max(smoothstep(cw+.01,cw-.01,cu2)*step(.001,cw),bl);if(cc2>.0){float fo=bl>.5?.75+.25*sin(y*ow.y*105.)*step(fw.y,.03):mix(.72,wv,step(fw.x,.05));vec3 v=mix(vec3(.72,.68,.60),mix(vec3(.56,.60,.62),vec3(.42,.20,.16),step(.84,h11(s*23.))),s2)*fo;v=v*(shI(Ng)*.13*sv+uSunC*sn*.06)+v*lc*lit*(.9+.6*uNight);gC=mix(gC,v,cc2);}}
#if TY==3
gC=mix(gC,vec3(.012,.020,.027)*(shI(Ng)*.6+uSunC*sn*.3),spd);
#endif
gF=GF;vec2 pn=floor(gn*vec2(max(MV,2.),max(MH,2.)));vec2 wv=(vec2(h21(ri*1.7+pn),h21(ri*2.3+pn+5.))-.5)*.024;N=normalize(mix(N,Ng+Tn*wv.x+vec3(0.,wv.y,0.),gM));}
#ifdef FLOOD
{float up=clamp(.62-N.y*.9,.12,1.5),y=vP.y,l=1.5*exp(-y*.16)+.85*exp(-abs(fract(y/12.8-.02)*12.8)*.30)*step(3.,y)+.30;em+=alb*mix(vec3(1.,.60,.27),vec3(1.,.74,.45),smoothstep(6.,26.,y))*l*up*(1.-gM)*uNight*uNight*1.75;}
#endif
}`;
