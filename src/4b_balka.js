/* ---------- 4b. バルカ共和国（砂漠の国）：砂丘・赤い岩山・日干しレンガの町と市場・丸いテント・オアシス ----------
   国名のほかはすべて架空。地面は4mごとの高さの表 BH でできていて、車も hB(x,z) の高さに乗る */
const sm01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const BG={x0:-176,z0:-824,s:4,nx:109,nz:89},BH=new Float32Array(BG.nx*BG.nz),POND={x:30,z:-682,r:17},PORTB={x:-141,z0:-640,z1:-580,open:1};   // PORTB：バルカ港の岸壁の所（open=1で、岸壁の角から角まで柵を外す）
const NORB=[[-380,-880],[600,-880],[760,-1900],[-560,-1900]];                    // 遠くの街のかわりに、遠くの砂漠を置く所
/* 波打ちぎわから内側への距離（0=波打ちぎわ、12=砂浜の上のはし） */
const inB=(x,z)=>{const k=sm01((abs(z+610)-44)/30),w=-153+5*sin(z/31)*k,e=231+5*sin(z/29+1),n=-801+5*sin(x/34),s=-489+4*sin(x/27),a=min(x-w,e-x),b=min(z-n,s-z),R=40;return a>R&&b>R?min(a,b):R-hypot(max(R-a,0),max(R-b,0))};
const ringB=(lim,n)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,X=r=>40+cos(a)*r,Z=r=>-645+sin(a)*r;let r=90;while(inB(X(r),Z(r))>lim)r+=1;return[X(r),Z(r)]});
TOWN.B.slabs=[ringB(1,90)];LANDMARK.push([POND.x,POND.z],[60,-590],[-112,-702],[203,-700]);
Object.assign(SURF,{
/* 砂：向きのゆらぐ さざ波もよう。vM=踏み固めた所（さざ波なし）。波打ちぎわはぬれて暗い */
sand:`{vec2 w=vP.xz;float n1=texture2D(uNoise,w*.013).r,n2=texture2D(uNoise,w*.057+.37).r,n3=texture2D(uNoise,w*.0037+.7).r,g1=texture2D(uDet,w*.9).r;float L=dot(g2l(texture2D(tA,w*.30).rgb),vec3(.4,.4,.2)),wt=max(smoothstep(-2.0,-2.7,vP.y),vE),k=(1.-vM)*(1.-wt);
alb=vC*(.78+.44*n1)*(.88+.24*n3)*(.90+.2*g1);alb=mix(alb,alb*(.30+1.42*L),.25+.65*vM);
vec2 d1=normalize(vec2(.80,.60)+vec2(n1-.5,.5-n2)*1.1);float p1=dot(w,d1)*14.+n2*13.+n1*30.,a1=1.-smoothstep(.6,2.2,fwidth(p1)),r1=sin(p1+.6*sin(p1)),p2=dot(w,vec2(.74,.67))*1.9+n1*20.+n2*5.,a2=1.-smoothstep(.6,2.2,fwidth(p2)),pt=.35+.65*smoothstep(.35,.6,n2);
N=normalize(Ng+vec3(d1.x,0.,d1.y)*r1*.34*a1*k*pt+vec3(.74,0.,.67)*sin(p2)*.10*a2*k+vec3(g1-.5,0.,n2-.5)*.12);alb*=1.-(.5-.5*r1)*.17*a1*k*pt;{float pk=clamp(vM*1.3-.2,0.,1.)*(1.-wt),tq=texture2D(uNoise,w*.083+.21).r*.55+texture2D(uNoise,w*.29+.6).r*.45,fw=max(length(dFdx(w)),length(dFdy(w))),ft=pk*(1.-smoothstep(.012,.055,fw));alb*=mix(vec3(1.),vec3(.76,.71,.66),pk*smoothstep(.44,.62,tq));
if(ft>.01){vec2 c=floor(w*1.5),f=fract(w*1.5)-.5;float a=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),b=a*6.2832,cb=cos(b),sb=sin(b);vec2 p=f-(vec2(fract(a*7.13),fract(a*13.7))-.5)*.46,p2=vec2(p.x*cb-p.y*sb,p.x*sb+p.y*cb)/vec2(.085,.205);p2.x*=1.+.35*p2.y*step(0.,p2.y)*.5;float e=length(p2),on=ft*step(.42,a)*step(tq,.62)*(.55+.6*fract(a*31.7)),d=1.-smoothstep(.35,1.10,e);vec2 dr=p/max(length(p),1e-3);N=normalize(N+vec3(dr.x,0.,dr.y)*on*(-.52*smoothstep(.25,.75,e)*(1.-smoothstep(.75,1.15,e))+.10*smoothstep(1.0,1.25,e)*(1.-smoothstep(1.25,1.8,e))));alb*=1.-.15*d*on;}}
alb*=mix(1.,.40,wt);ro=mix(.95,.28,wt);spK=mix(.35,1.,wt);}`,
/* 土の道：ふちは砂にまぎれてぎざぎざ、わだち2本ずつ */
dirt:`{vec2 w=vP.xz;float n1=texture2D(uNoise,w*.013).r,n2=texture2D(uNoise,w*.057+.37).r,q=texture2D(uNoise,w*.10).r*.6+texture2D(uNoise,w*.37).r*.4;if(vM>0.&&abs(vU.x)>vM+.35-(q-.22)*3.4)discard;
vec3 c1=g2l(texture2D(tA,w*.30).rgb),c2=g2l(texture2D(tA,mat2(.8,.6,-.6,.8)*w*.19+.31).rgb);alb=mix(c1,c2,smoothstep(.42,.6,n2))*vC*vec3(3.9,2.75,1.75)*(.74+.52*n1);vec4 b=texture2D(tB,w*.30);vec2 nn=(b.rg*2.-1.)*.8*exp(-D*.018);
if(vM>0.){float o=abs(vU.x),c=vM>3.?vM*.5:0.,l=abs(abs(o-c)-.78),tr=exp(-l*l*6.);alb*=1.-.22*tr*(.45+n1);alb*=1.+.10*exp(-pow((o-c)*1.8,2.));alb=mix(alb,vec3(.50,.33,.18)*(.8+.4*n1),.65*smoothstep(vM-1.9,vM+.1,o+(q-.5)*2.4));}
ro=.95;spK=.35;N=normalize(vec3(nn.x,1.,nn.y));}`,
/* 岩：横のしまもよう（地層）と、たての割れ目、雨の流れたすじ。平らな所には砂がつもる。凹凸は、となりの点との差から作る */
rock:`{vec3 an=abs(Ng);float wx=smoothstep(.40,.60,an.x/(an.x+an.z+1e-4)),tp=smoothstep(.60,.80,an.y);
#define RK(t,s,o) mix(texture2D(t,vP.xy*s+o).r,texture2D(t,vP.zy*s+o).r,wx)
#define RB(t,s,o,b) mix(texture2D(t,vP.xy*s+o,b).r,texture2D(t,vP.zy*s+o,b).r,wx)
float n=texture2D(uNoise,vP.xz*.021+vP.y*.004,3.2).r,gs=mix(RB(uDet,vec2(.23,.19),.0,3.6),texture2D(uDet,vP.xz*.23,3.6).r,tp),g1=mix(RK(uDet,vec2(.23),.0),texture2D(uDet,vP.xz*.23).r,tp),g2=mix(RK(uDet,vec2(1.07,.71),.3),texture2D(uDet,vP.xz*.9).r,tp),q=vP.y+n*5.+(gs-.5)*.32,nb=texture2D(uNoise,vec2(vP.x+vP.z,vP.y*.8)*.047+.4).r,b1=texture2D(uNoise,vec2(q*.043,.37)).r,b2=texture2D(uNoise,vec2(q*.17,.71),1.6).r,b3=texture2D(uNoise,vec2(q*.57,.13),1.8).r;
float c1=RK(uNoise,vec2(.090,.010),.0),c2=RK(uNoise,vec2(.27,.030),.57),v1=RK(uNoise,vec2(.040,.0042),.21),fp=max(length(dFdx(vP)),length(dFdy(vP))),br=smoothstep(.47,.60,nb),ck=max((1.-smoothstep(.0,.026,abs(c1-.5)))*(1.-smoothstep(.10,.42,fp))*(.35+.65*br),.6*br*(1.-smoothstep(.0,.026,abs(c2-.52)))*(1.-smoothstep(.03,.13,fp)))*(1.-tp),bd=(1.-smoothstep(.0,.030,abs(b2-.46)))*(1.-tp);
vec3 k=mix(vec3(.60,.47,.42),vec3(1.26,1.13,1.0),smoothstep(.34,.66,b1))*(.73+.52*b2);k=mix(k,k*vec3(1.45,1.62,1.75),.55*smoothstep(.55,.66,b3)*(1.-tp));k=mix(k,vec3(.96,.84,.78)*(.86+.22*b2),.72*vM);k*=(.74+.52*g1)*(.84+.32*g2)*(.72+.56*gs)*(1.-.55*ck)*(1.-.34*bd*(1.-.8*vM))*mix(1.,.72,smoothstep(.50,.64,v1)*(1.-tp));alb=vC*k;
float s=smoothstep(.70,.93,Ng.y+(gs-.5)*.45);alb=mix(alb,vec3(.60,.40,.215)*(.78+.40*n)*(.85+.3*g2),s*.85);ro=.95;spK=.3;ao=mix(.62,1.,smoothstep(0.,3.5,vP.y))*(1.-.35*ck);
float e9=max(.07,fp*.8),b2u=texture2D(uNoise,vec2((q+e9)*.17,.71),1.6).r,b3u=texture2D(uNoise,vec2((q+e9)*.57,.13),1.8).r;vec3 T9=normalize(cross(vec3(0.,1.,0.),Ng)+vec3(1e-4,0.,0.)),o9=T9*e9;
#define RO(t,s,o) mix(texture2D(t,(vP.xy+o9.xy)*s+o).r,texture2D(t,(vP.zy+o9.zy)*s+o).r,wx)
#define CW(a,b) max((1.-smoothstep(.0,.085,abs(a-.5)))*(.35+.65*br),.5*br*(1.-smoothstep(.0,.095,abs(b-.52)))*(1.-smoothstep(.05,.2,fp)))
float kf=(1.-tp)*(1.-smoothstep(.25,.9,fp)),dS=((b2u-b2)*1.0+(b3u-b3)*.55)/e9,dC=-(CW(RO(uNoise,vec2(.090,.010),.0),RO(uNoise,vec2(.27,.030),.57))-CW(c1,c2))*.55/e9;
N=normalize(Ng-((vec3(0.,1.,0.)-Ng*Ng.y)*dS*(.62-.40*vM)+T9*dC*.36)*kf*(1.-s*.85)+(vec3(g2,g1,gs)-.5)*.10);}`,
/* 舗装：砂がふちと所々にたまる */
roadS:'{'+SURF.ground+'\n#ifdef PATTERN\nalb*=vec3(1.12,.88,.62);\n#endif\nvec2 wv=vec2(dot(w,vec2(.80,.60))*.034,dot(w,vec2(-.60,.80))*.17);float q9=texture2D(uNoise,wv).r*.62+texture2D(uNoise,wv*vec2(3.1,3.7)+.3).r*.38,gq=texture2D(uDet,w*.55).r,s9=clamp((vM>0.?smoothstep(vM-2.5,vM-.1,abs(vU.x)+(q9-.5)*4.2+(gq-.5)*1.2):0.)*.92+.16+.44*smoothstep(.45,.66,q9+(gq-.5)*.16),0.,.95);alb=mix(alb,vec3(.50,.33,.18)*(.8+.4*n1),s9);ro=mix(ro,.95,s9);spK=mix(spK,.35,s9);}'
});
function matsB(G,po){M.roadSand=M.soilB=mat('sand',G.conc);M.dirtB=mat('dirt',G.asph,{},po(1));M.roadB=mat('roadS',G.asph,{SCL:'vec2(.263)',ROAD:1,PUD:'.0',DMP:'.0',NK:'.8',ROU:'.9'},po(1));M.paveB=mat('roadS',G.slab,{SCL:'vec2(.24,.268)',PATTERN:1,PUD:'.0',DMP:'.0',NK:'.55',ROU:'.9'},po(1));M.rockB=mat('rock')}

/* ----- 砂丘の高さ ----- */
/* オアシスのまん中からの、ゆがめた距離（POND.r+3 から内側が、くぼ地） */
const pondB=(x,z)=>hypot(x-POND.x,(z-POND.z)*1.15)+2.2*sin(atan2(z-POND.z,x-POND.x)*3+1);
const flatB=(x,z)=>{const q=(x0,z0,x1,z1,w)=>sm01(hypot(max(x0-x,0,x-x1),max(z0-z,0,z-z1))/w);
  return q(-22,-652,122,-508,26)*q(-160,-650,-112,-570,16)*sm01((hypot(x+112,z+702)-21)/18)*sm01((hypot(x-POND.x,z-POND.z)-30)/14)*sm01((abs(x+136)-9)/8+(abs(z+524)-9)/8)*sm01((abs(x-212)-9)/8+(abs(z+528)-9)/8)};   // 町・港・野営地・オアシス・国境の門は平ら
const duneB=(x,z)=>{const w=22*sin(z/57+x/150)+9*sin(z/23+1.3),u=(x*.80+z*.60+w)/58,f=u-floor(u),a=f<.72?sm01(f/.72):sm01((1-f)/.28),n=.5+.5*sin(x/71+1.7)*cos(z/63-.6);return(1+4.3*n)*a+.35*sin(x/15+z/31)*sin(z/17)};
const bigB=(x,z)=>{let h=0;for(const[X,Z,a,b,H]of[[-56,-590,44,27,8.5],[112,-668,30,20,6],[188,-606,26,30,6]]){const p=(x-X)/a,q=(z-Z)/b+.35*p*p,r=p*p+q*q;if(r<1)h+=H*Math.pow(1-r,1.35)*(q>0?1:.95)}
  const zc=-768+4*sin(x/41),t=(z-zc)/25;if(abs(t)<1)h+=(13+3*sin(x/33+1))*Math.pow(1-t*t,1.6)*sm01((x+122)/36)*sm01((172-x)/30);return h};
function makeH(){for(let j=0;j<BG.nz;j++)for(let i=0;i<BG.nx;i++){const x=BG.x0+i*BG.s,z=BG.z0+j*BG.s,d=inB(x,z);let h=d<12?max(-5,-(12-d)*.24):0;const g=roadDist(x,z);
  if(d>12)h+=(duneB(x,z)*flatB(x,z)+bigB(x,z))*sm01((g-5)/24)*sm01((d-13)/18);if(g<6.5&&x>-163&&x<243)h=max(h,0);
  const p=pondB(x,z);if(p<POND.r+3)h=-1.7*sm01((POND.r+3-p)/7);BH[j*BG.nx+i]=h}}
function hB(x,z){const u=(x-BG.x0)/BG.s,v=(z-BG.z0)/BG.s,i=floor(u),j=floor(v);if(i<0||j<0||i>=BG.nx-1||j>=BG.nz-1)return-5;const p=u-i,q=v-j,k=j*BG.nx+i,a=BH[k],b=BH[k+1],c=BH[k+BG.nx+1],d=BH[k+BG.nx];return p>=q?a+(b-a)*p+(c-b)*q:a+(c-d)*p+(d-a)*q}
const depthB=(x,z)=>x<-160||x>240||onQuay(x,z)?0:-2*max(hB(x,z),-.13);                       // drawMe が車を地面の高さと傾きに合わせる
let camBy=0;function camB(){const g=me.z<-470?max(me.gy||0,0):0;let y=g>.3?g-.06:0;if(me.z<-470&&view!==2)y=max(y,hB(camera.position.x,camera.position.z)+.9-camera.position.y);camBy=abs(y-camBy)>12?y:lerp(camBy,y,.35);if(camBy>.01)camera.position.y+=view===2?0:camBy}

/* ----- 部品 ----- */
/* （ヤシ・草・つぼ・じゅうたん・日よけ・屋台・テント・ラクダの形は、3h_desert.js にある） */
/* なめらかな乱れ（0〜1）。岩の形に使う */
const nB=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(hash2(i,j),hash2(i+1,j),a),lerp(hash2(i,j+1),hash2(i+1,j+1),a),b)};
/* 横にぐるりと閉じた網目 G[j][i] に、なめらかな面をはる。col(i,j)=明るさ cap=まん中をふさぐ点 */
function skinB(g,G,K,col,cap){const nj=G.length,ni=G[0].length,b=g.n,at=(i,j)=>G[clamp(j,0,nj-1)][(i+ni)%ni];
  for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const p=at(i,j),n=nr3(cr3(sb3(at(i,j+1),at(i,j-1)),sb3(at(i+1,j),at(i-1,j)))),v=col(i,j);g.v(p[0],p[1],p[2],n[0],n[1],n[2],0,0,[K[0]*v,K[1]*v,K[2]*v],0,0)}
  for(let j=1;j<nj;j++)for(let i=0;i<ni;i++){const a=b+(j-1)*ni+(i+1)%ni,q=b+(j-1)*ni+i,c=b+j*ni+i,d=b+j*ni+(i+1)%ni;g.I.push(a,q,c,a,c,d)}
  if(cap){const c=g.v(...cap,0,1,0,0,0,K,0,0),t=b+(nj-1)*ni;for(let i=0;i<ni;i++)g.I.push(t+(i+1)%ni,t+i,c)}}
/* 岩山：段のある台地。たての柱のような割れ目と、くずれた石の斜面。sx,sz=横の広がり */
function mesaB(x,z,sx,sz,h,r=0,mt='rockB',o={}){const g=B(mt,x,z),a0=rnd()*TAU,a1=rnd()*TAU,y0=o.y??hB(x,z)-1.2,LV=[[0,1.34],[.13,1.12],[.19,1.02],[.50,.95],[.53,.86],[.92,.78],[1,.66]],c=cos(r),s=sin(r),K=lin(o.k||'#ab684a');burn((o.n||26)*7);
  const F=[0,.045,.09,.13,.165,.19,.23,.30,.38,.45,.495,.515,.54,.61,.70,.80,.88,.925,.955,.985],TP=[.93,.66,.34],nf=F.length,na=o.free?38:56,rg=[];
  const q0=f=>{let i=1;while(i<LV.length-1&&LV[i][0]<f)i++;const a=LV[i-1],b=LV[i];return lerp(a[1],b[1],clamp((f-a[0])/(b[0]-a[0]),0,1))};
  const G=[];for(let j=0;j<nf+TP.length;j++){const f=F[min(j,nf-1)],l=f*6,cl=sm01((f-.12)/.08),L=[],Q=[];for(let i=0;i<na;i++){const a=i/na*TAU,C=cos(a),S=sin(a),rd=Math.pow(1-abs(2*nB(C*3.3+a0*9+f*.5,S*3.3+a1*7+f*.8)-1),3),fn=nB(C*8+a1*5+f*1.6,S*8+a0*3-f*1.1);
      let R=(q0(f)+.014*sin(f*71+a0)*cl)*(1+.13*sin(a*2+a0)+.09*sin(a*5+a1+l*.35)+.05*sin(a*11+a0*3+l*.6)-cl*(.17*rd+.09*fn)+(1-cl)*.12*(nB(C*5+f*9+a1,S*5+a0*4)-.5)),H=h*(f+f*.035*sin(a*3+a1+l)+(1-cl)*.03*fn*f*6);
      if(j>=nf){const t=TP[j-nf];R*=t;H+=h*(.012+.018*(1-t))+.6*(nB(C*t*4+a0,S*t*4+a1)-.5)}const u=C*sx*R,v=S*sz*R;L.push([x+u*c+v*s,y0+H,z-u*s+v*c]);Q.push(1-.34*cl*rd*(j<nf?1:0))}G.push(L);rg.push(Q)}
  skinB(g,G,K,(i,j)=>rg[j][i]*(.93+.14*hash2(i,j+a0)),[x,y0+h*1.03,z]);
  if(!o.free)for(let i=0;i<4;i++){const a=i*PI/4,C=abs(cos(a)),S=abs(sin(a)),w=sx*2.2*C+sz*2.2*S;solid(x,z,sx*2.16*(i%2?.74:i?.42:1),sz*2.16*(i%2?.74:i?1:.42),r)}}
/* 石のアーチ：P=通る点 R=太さ */
function archB(g,P,R){const n=22,M=52,G=[],V=[];const at=(A,t)=>{const u=t*(A.length-1),i=min(floor(u),A.length-2),f=u-i,q=k=>A[clamp(k,0,A.length-1)],h=(a,b,c,d)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);return Array.isArray(A[0])?[0,1,2].map(m=>h(q(i-1)[m],q(i)[m],q(i+1)[m],q(i+2)[m])):h(q(i-1),q(i),q(i+1),q(i+2))};
  for(let j=0;j<=M;j++){const t=j/M,p=at(P,t),r=at(R,t),d=nr3(sb3(at(P,min(1,t+.01)),at(P,max(0,t-.01)))),X=nr3(cr3([0,0,1],d)),Y=cr3(d,X),L=[],Q=[];for(let i=0;i<n;i++){const a=i/n*TAU,C=cos(a),S=sin(a),e=nB(C*2.2+j*.16+9,S*2.2+j*.05+4),w=nB(C*5+j*.42,S*5-j*.3+7),k=r*(.82+.30*e+.16*w-.05*(j%5===0?1:0));L.push([p[0]+(X[0]*C-Y[0]*S)*k,p[1]+(X[1]*C-Y[1]*S)*k,p[2]+(X[2]*C-Y[2]*S)*k]);Q.push(.80+.34*w)}G.push(L);V.push(Q)}
  skinB(g,G,lin('#ab684a'),(i,j)=>V[j][i])}
/* 岩：いくつもの平らな面で切った、角のある石 */
const rockG=q=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,H=i=>hash2(q*7.3+i*1.7,i*3.9+q),pl=Array.from({length:11},(_,i)=>{const a=H(i)*TAU,y=H(i+20)*1.7-.75,r=sqrt(max(0,1-y*y));return[cos(a)*r,y,sin(a)*r,.60+.30*H(i+40)]});for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let f=1.02;for(const k of pl){const d=x*k[0]+y*k[1]+z*k[2];if(d>.05)f=min(f,k[3]/d)}f*=1+.05*(nB(x*3+q*5+y,z*3+y*2)-.5);p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();return g};
function rockB(x,z,s){const y=hB(x,z),g=B('rockB',x,z),k=tint(pick(['#ab684a','#a06042','#b87c54']),rr(.85,1.1));g.geom(pick(ROCKG),new T.Matrix4().makeRotationFromEuler(new T.Euler(rr(-.4,.4),rnd()*TAU,rr(-.4,.4))).scale(V3(s*rr(.8,1.3),s*rr(.6,.95),s*rr(.8,1.2))).setPosition(x,y+s*.25,z),k,0,1);if(s>.7)solid(x,z,s*1.7,s*1.7)}

const ADO=['#c49765','#d2ab78','#b98753','#dcbf90','#caa06c','#d4b080'],WOODB=['#1f7f86','#2f6fa0','#7a4a2a','#3f8a5a','#8a3a2a','#6a4a30'];
const CLOTHB=[['#c23a26','#f0dfbe'],['#1b7782','#f0dfbe'],['#dd9a22','#8a2f2a'],['#2b5b96','#f0d9a8'],['#7a2f6a','#e8b04a'],['#3a8246','#f0dfbe'],['#d55e26','#f4cf86'],['#b8285a','#f6d6a0']];
/* 日干しレンガの家。壁は土をぬった壁（gfx_fac.js の adobe）で、上ほど少し内へかたむく。しっくいの白い家は、アーチの窓 */
const HSB=[];   // 家の表（店先や家の前の飾り balL が使う）
function adobeB(o){const{x,z,r,w,d}=o,h=o.h,P=locP(x,z,r),g=B('solid',x,z),H=i=>hash2(x*1.31+i*7.7,z*1.17-i*3.1),W=w/2,D=d/2,y0=o.y||0;let t0=o.tint||pick(ADO);const wc=WOODB.indexOf(pick(WOODB)),c9=H(1),wht=!!o.wht||!o.tint&&c9<.27;
  if(!o.tint)t0=wht?['#ebe2cf','#f0e9da','#e6d9be'][floor(H(2)*3)]:c9<.36?'#cf9d7c':c9<.46?'#dbb47c':t0;const k=lin(t0),kd=[k[0]*.8,k[1]*.78,k[2]*.75],wd=lin('#6b4a2c'),lean=y=>.22*clamp((y+.6)/(h+.6),0,1),free=[];
  const body=(W,D,cx,cz,a,b,top)=>{const t=.22,p=[P(cx-W,cz+D,a),P(cx+W,cz+D,a),P(cx+W,cz-D,a),P(cx-W,cz-D,a)],q=[P(cx-W+t,cz+D-t,b),P(cx+W-t,cz+D-t,b),P(cx+W-t,cz-D+t,b),P(cx-W+t,cz-D+t,b)];for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(p[i],p[j],q[j],q[i],kd,0,0,0,k)}
    const I=.38,u=[P(cx-W+I+t,cz+D-I-t,b),P(cx+W-I-t,cz+D-I-t,b),P(cx+W-I-t,cz-D+I+t,b),P(cx-W+I+t,cz-D+I+t,b)],l=u.map(v=>[v[0],v[1]-.6,v[2]]);for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(q[i],q[j],u[j],u[i],k);g.quad(l[j],l[i],u[i],u[j],kd)}g.quad(...l,kd);
    if(top<2)for(const[sx,sz]of[[-1,1],[1,1],[1,-1],[-1,-1]]){const c=P(cx+sx*(W-.41),cz+sz*(D-.41),0);if(top)for(const[hw,y,hh]of[[.27,0,.30],[.17,.28,.24]])g.box(c[0],b+y-.03,c[2],hw*2,hh+.03,hw*2,r,k,{b:1});else lathe(g,[[.36,-.05],[.33,.12],[.24,.36],[.15,.52],[.05,.60],[0,.61]],k,0,9,{x:c[0],y:b,z:c[2]})}
    if(top===1){const n=max(1,round((W*2-1.9)/1.05));for(let i=0;i<n;i++){const e=cx-W+.95+(W*2-1.9)*(n>1?i/(n-1):.5),c=P(e,cz+D-.41,0);g.box(c[0],b-.03,c[2],.44,.27,.30,r,k,{b:1});g.box(c[0],b+.22,c[2],.22,.20,.28,r,k,{b:1})}}};
  const tp=H(3)<.46?0:H(3)<.78?1:2;MTG(g,'adobe');body(W,D,0,0,y0-.6,y0+h,tp);let up=0;const sw=[];if(o.up&&w>7){const uw=w*rr(.26,.34),cx=(W-uw)*(rnd()<.5?-.8:.8),y2=y0+h+rr(2.6,3.1);body(uw,D*.62,cx,-D*.25,y0+h-.7,y2,tp?2:0);up=[uw,D*.62,cx,-D*.25,y2]}
  // 色をぬった腰壁と、タイルの帯
  if(!o.shopf&&H(9)<(wht?.5:.22)){const c=lin(wht?['#3d7f98','#c98b3a','#4f8a78'][floor(H(8)*3)]:'#8a4a30'),e=.014,yb=-.4,yt=.92,Q=(a,b,y)=>P(a,b,y0+y),lb=lean(yb),lt=lean(yt);for(const[A,C]of[[[-1,1],[1,1]],[[1,1],[1,-1]],[[-1,-1],[-1,1]]]){const q=(v,y,l)=>Q(v[0]*(W-l+e),v[1]*(D-l+e),y);g.quad(q(A,yb,lb),q(C,yb,lb),q(C,yt,lt),q(A,yt,lt),c.map(v=>v*.8),0,0,0,c)}}
  MTG(g);if(o.wht||h>6&&(wht?H(7)<.7:H(7)<.16)){const n=max(3,round((w-.7)/.84)),Z=B('baz',x,z),t=BA.tile,q=(t[3]-t[1])/4,y1=h-.52,y2=h-.10;for(let i=0;i<n;i++){const a=lerp(-W+.35,W-.35,i/n),b=lerp(-W+.35,W-.35,(i+1)/n);Z.quad(P(a,D-lean(y1)+.012,y0+y1),P(b,D-lean(y1)+.012,y0+y1),P(b,D-lean(y2)+.012,y0+y2),P(a,D-lean(y2)+.012,y0+y2),WHT,[t[0],t[1]+q,t[2],t[1]+q*2],0,3)}}
  // 壁から出た丸太
  const st=max(1,round(h/3.3)),nw=max(1,floor(w/2.9)),yl=h-.95,low=h<4.2;{const L=[];for(let u=-W+.7;u<W-.5;u+=rr(.95,1.2))L.push(u);if(!(low&&o.shopf)&&H(12)<.86)for(const u of L){const e=hash2(x+u*3,z);tube(B('prop',x,z),[P(u,D-.45,y0+yl-.02),P(u,D+.30+.16*e,y0+yl-.05)],.070+.018*e,wd.map(v=>v*(.8+.4*e)),Mt.wood,7,{cap:2,o:e})}}
  const win=(u,y,f,s)=>{const e=rnd()<.62?rr(12,24):0;if(o.tow&&y-y0>9)return;if(f)sw.push([s>0?1:3,s>0?-u:u,y-y0]);const l=e?1:0,R=f?r+s*PI/2:r,q=f?P(s*(W-lean(y-y0-.15)),u,y):P(u,D-lean(y-y0-.15),y),j=floor(hash2(x+u,z+y)*2);prop(wht?`winA:${l}:${j}`:`winB:${wc}:${l}:${j}`,q[0],q[2],R,{y});if(l&&H(20+round(u*3)+round(y))<.5)glow(q[0]+sin(R)*.25,y+.6,q[2]+cos(R)*.25,1.5,'#ff9a48')};
  const dr=o.shopf?-1:floor(rnd()*nw),ori=st>1&&w>5.6&&H(5)<.46?floor(H(6)*nw):-1;
  for(let s=0;s<st;s++)for(let i=0;i<nw;i++){const u=(i+.5)/nw*(w-1.2)-W+.6,y=y0+s*3.2+1.25;if(!s&&(i===dr||o.shopf))continue;if(rnd()<.85){if(s===1&&i===ori){const l=rnd()<.62?(burn(1),1):0,q=P(u,D-lean(3.4),0);prop('oriB:'+l,q[0],q[2],r,{y:y0+3.92});if(l)glow(...P(u,D+.8,y0+4.9),2.2,'#ff9a48')}else win(u,y)}else if(!s)free.push(u)}
  for(const s of[-1,1])if(d>6)for(let i=0;i<st;i++)if(rnd()<.6)win(rr(-.2,.2)*d,y0+i*3.2+1.35,1,s);
  let du=null,gk=-1;if(dr>=0){const u=du=(dr+.5)/nw*(w-1.2)-W+.6,b=D-lean(1.),c=P(u,b-.02,0),ar=wht||H(4)<.25;MTG(g,'wood').box(c[0],y0,c[2],1.16,2.18,.16,r,lin(WOODB[wc]),{b:1});if(!ar)g.box(c[0],y0+2.18,c[2],1.6,.2,.3,r,wd,{b:1});MTG(g);{const f=P(u,b+.02,0);prop('doorB:'+floor(hash2(x+u,z)*3),f[0],f[2],r,{y:y0});if(ar)prop('dorA:'+(low?0:1),f[0],f[2],r,{y:y0})}
    const l=P(u+(ar?1.25:1.0),D-lean(2.3),0);prop('lanB',l[0],l[2],r,{y:y0+2.45});glow(...P(u+(ar?1.25:1.0),D+.22,y0+2.24),2.4,'#ffc27a');const f=P(u,D+1.4,0);pool(f[0],f[2],3.6,'#ffb066',.6);if(rnd()<.6){const p=P(u-1.3,D+.42,y0),s=rr(.7,1.1),k=pick(['#a8522e','#b9683a','#8a3f26','#2f6f8a','#c99a5a','#5f8078']);H(13)<.55?potP(...p,s*1.05):potB(...p,s,lin(k))}}
  if(o.shopf){const f=-W+.8,e=W-.8,L=e-f,b=D+.03,Z=2.6,c=pick(CLOTHB),G=B('prop',x,z),W0=Mt.wood;clothB(0,(a,q,y)=>P(a,q,y0+y),-W+.5,W-.5,D-lean(3),D+1.9,3.05,2.35,c);for(const u of[-W+.6,W-.6]){const q=.02*(hash2(u,x)-.5);tube(G,[P(u,D+1.8,y0-.1),P(u+q*2,D+1.8+q,y0+1.2),P(u,D+1.8,y0+2.37)],[.055,.046,.044],wd,W0,6)}
    tube(G,[P(-W+.45,D+1.86,y0+2.33),P(W-.45,D+1.86,y0+2.33)],.032,wd,W0,5,{cap:3});gk=floor(rnd()*5);const h9=hash2(z*1.3,x),rm=[h9<.5?2:3,0,1,2,h9<.6?1:3][gk],sd=floor(h9*63.9);B('shopB',x,z).quad(P(f,b,y0),P(e,b,y0),P(e,b,y0+Z),P(f,b,y0+Z),WHT,[0,0,L,Z],1+rm+6*32+(sd+.25)/64,L);
    const n=max(2,round(w/3.4));for(let i=0;i<=n;i++){const q=P(lerp(f,e,i/n),D+.09,0);MTG(g,'wood').box(q[0],y0,q[2],.20,Z+.02,.18,r,wd,{b:1})}{const q=P(0,D+.10,0);g.box(q[0],y0+Z,q[2],L+.46,.24,.24,r,wd,{b:1});g.box(q[0],y0-.1,q[2],L+.3,.17,.30,r,lin('#8a6a48'),{})}MTG(g);
    goodsB(G,P,-W+1,W-1,D+.75,y0,gk);{const q=P(0,D-lean(low?3.1:3.3),0);prop('bdB:'+[h9<.5?4:3,0,1,2,5][gk],q[0],q[2],r,{y:y0+(low?3.08:3.2),s:min(low?.86:1.1,(w-.8)/2.4)})}const q=P(0,D+1.7,0);pool(q[0],q[2],w*.42,'#ffb066',.75);glow(...P(rr(-1,1),D+.8,y0+2.2),2.8,'#ffcf8a')}
  if(rnd()<.45){const c=P(rr(-.25,.25)*w,-D*.4,0),k=lin(H(14)<.5?'#8f9698':'#2b2e31');lathe(MTG(g),[[.50,0],[.52,.05],[.50,.10],[.50,.42],[.52,.47],[.50,.52],[.50,.84],[.52,.89],[.47,.96],[.16,1.10],[.15,1.18],[0,1.19]],k,0,12,{x:c[0],y:y0+h-.6,z:c[2]})}
  solid(x,z,w,d,r);if(!MUTE)HSB.push({x,z,r,w,d,h,y0,k:gk,du,free,wht,wc,e:o.e,low,sw,up,tow:o.tow})}
const RUGB=[['#8f1f1c','#e6c88a','#1f4a6a'],['#1f3f6a','#d9a24a','#8f1f1c'],['#7a2a4a','#f0d9a8','#d08a2a'],['#a8481e','#f2deb0','#2a5a5a']];
/* たき火 */
function fireB(x,z){const g=B('prop',x,z),y=hB(x,z);for(let i=0;i<9;i++){const a=i/9*TAU;g.ball(x+cos(a)*.75,y+.08,z+sin(a)*.75,.18,tint('#6a625a',rr(.7,1.1)),0,.8,0)}for(let i=0;i<5;i++){const a=i*PI/5+.3;tube(g,[[x-cos(a)*.62,y+.07,z-sin(a)*.62],[x+cos(a)*.34,y+.34,z+sin(a)*.34]],[.075,.055],lin(i%2?'#3a2416':'#2a1a10'),Mt.wood,6,{cap:3})}lathe(g,[[.44,.02],[.30,.09],[0,.12]],lin('#ff5a14'),0,9,{x,y,z,e:.5});for(let i=0;i<6;i++){const h=rr(.55,1.15);for(let j=0;j<2;j++){const a=i*1.05+j*.5,o=(j?.27:.12)*(.7+.5*hash2(i,j+x)),H=h*(j?.55:1)*(1.08-.5*o),w=(j?.055:.075)*(.8+.4*hash2(j,i+z)),b=a*2.3+i;tube(g,[0,.14,.32,.54,.76,1].map(t=>[x+cos(a)*o*(1-.75*t)+sin(t*5+b)*.05*t,y+.08+H*t,z+sin(a)*o*(1-.75*t)+cos(t*4.3+b)*.05*t]),[.5,1,.92,.62,.30,.02].map(v=>v*w),lin(['#ff7a1c','#ffb53a','#ff5a12','#ffd060'][(i+j*2)%4]),0,5,{e:.8})}}glow(x,y+.7,z,9,'#ff9238');glow(x,y+.5,z,4,'#ffd27a');pool(x,z,12,'#ff8a3a',1.25);solid(x,z,1.5,1.5)}
/* 国境の門と検問所：道のりsの所 */
function gateB(e,s,f){const q=e.poly.at(s),r=atan2(q.dx,q.dz),V=e.w/2+1.9,g=B('solid',q.x,q.z),p=B('prop',q.x,q.z),k=lin('#c9a06c'),k2=lin('#dcbc8c'),wd=lin('#5a2f16');
  for(const o of[-V,V]){const c=offs(q,o);MTG(g,'stone').box(c[0],-.4,c[1],2.8,.9,3.6,r,lin('#9a7a54'));MTG(g,'adobe').box(c[0],.5,c[1],2.3,6.3,3.0,r,k,{ao:.8});g.box(c[0],6.8,c[1],2.8,.5,3.5,r,k2,{b:1});g.box(c[0],7.3,c[1],1.9,.8,2.5,r,k);MTG(g);gatT(c,r);solid(c[0],c[1],2.6,3.4,r);for(const m of[-1,1]){const x=c[0]+q.dx*1.75*m,z=c[1]+q.dz*1.75*m;prop('lanB',c[0]+q.dx*1.5*m,c[1]+q.dz*1.5*m,r+(m<0?PI:0),{y:3.85,s:1.7});glow(x,3.5,z,3.6,'#ffc27a');pool(x+q.dx*1.5*m,z+q.dz*1.5*m,5.5,'#ffb066',.8)}}
  const a=offs(q,-V),b=offs(q,V);for(const y of[6.2,8.0])g.beam([a[0],y,a[1]],[b[0],y,b[1]],.42,wd);const m=r+PI;for(const[d,R]of[[-1,m],[1,r]])board('sB',q.x+q.dx*.3*d,6.35,q.z+q.dz*.3*d,R,6.2,1.55,0);
  // 検問所の小屋と、上がった遮断機
  for(const o of[1,-1]){const c=offs(e.poly.at(s+f*11),o*(e.w/2+3.6)),R=atan2(-o*(-q.dz),-o*q.dx);if(o>0)adobeB({x:c[0],z:c[1],r:R,w:3.6,d:3.4,h:3.1,tint:'#d9b98a'});const h=offs(e.poly.at(s+f*7),o*(e.w/2+.7));prop('barB',h[0],h[1],atan2(-o*q.dx,-o*-q.dz)-PI/2,{y:0});solid(h[0],h[1],.6,.6);
    for(let i=0;i<4;i++){const u=offs(e.poly.at(s+f*(15+i*2.2)),o*(e.w/2+1.3));prop('drmB',u[0],u[1],i*1.7+s,{y:0,k:lin(i%2?'#c9c0ae':'#b8452e')});solid(u[0],u[1],.6,.6)}}}
/* 風車の水くみ */
function pumpB(x,z){const g=B('prop',x,z),k=lin('#8f8578'),H=9.5;for(let i=0;i<4;i++){const a=i*PI/2+.78;g.beam([x+cos(a)*1.3,0,z+sin(a)*1.3],[x+cos(a)*.15,H,z+sin(a)*.15],.10,k);for(let j=1;j<5;j++){const f=1.3-1.15*j/5,b=a+PI/2;g.beam([x+cos(a)*f,H*j/5,z+sin(a)*f],[x+cos(b)*f,H*j/5,z+sin(b)*f],.06,k)}}
  for(let i=0;i<14;i++){const a=i/14*TAU,c=cos(a),s=sin(a),q=(R,o)=>[x+c*R-s*o,H+.2+s*R+c*o,z+.55+o*.35];g.quad(q(.35,-.05),q(1.7,-.24),q(1.7,.24),q(.35,.05),lin(i%7?'#c8bda8':'#b8452e'));g.quad(q(1.7,-.24),q(.35,-.05),q(.35,.05),q(1.7,.24),lin('#a89c88'))}g.beam([x,H+.2,z+.6],[x,H+.2,z-1.7],.09,k);g.box(x,H-.2,z-2.1,.06,.9,1.0,0,lin('#b8452e'),{b:1});solid(x,z,2.6,2.6);
  const s=B('solid',x+3.4,z);s.cyl(x+3.4,0,z,1.25,1.25,.8,lin('#b99a70'),14);s.cyl(x+3.4,.79,z,1.05,1.05,.03,[.02,.06,.07],14);solid(x+3.4,z,2.3,2.3)}
/* 通りにわたした布の旗と電球 */
function buntB(a,b,y,n=16){const g=B('prop',(a[0]+b[0])/2,(a[1]+b[1])/2);let p=null;for(let i=0;i<=n;i++){const t=i/n,q=[lerp(a[0],b[0],t),y-1.0*4*t*(1-t),lerp(a[1],b[1],t)];if(p){g.beam(p,q,.025,[.03,.025,.02]);const m=[(p[0]+q[0])/2,(p[1]+q[1])/2-.5,(p[2]+q[2])/2],k=lin(CLOTHB[i%8][0]);g.tri(p,m,q,k);g.tri(q,m,p,k);if(i%2){g.ball(q[0],q[1]-.12,q[2],.07,lin('#ffe2b0'),1.3,1,0);glow(q[0],q[1]-.12,q[2],1.8,'#ffcf8a')}}p=q}pool((a[0]+b[0])/2,(a[1]+b[1])/2,6,'#ffb871',.45)}

/* 橋：deck() より軽い作り（遠くからは床と低い壁だけ、手すりは近くだけ描く） */
function deckB(e,a,b,rail,body,pier){const n=max(2,round((b-a)/7)),W=e.w/2+e.sw+.35,c=lin(body),cd=tint(body,.55),rl=lin(rail);let p=null;
  for(let i=0;i<=n;i++){const q=e.poly.at(lerp(a,b,i/n)),L=offs(q,-W),R=offs(q,W);if(p){const g=MTG(B('land',q.x,q.z),'conc'),h=B('prop',q.x,q.z),Y=(u,y)=>[u[0],y,u[1]];g.quad(Y(R,-1.7),Y(p[1],-1.7),Y(p[1],.02),Y(R,.02),cd,0,0,0,c);g.quad(Y(p[0],-1.7),Y(L,-1.7),Y(L,.02),Y(p[0],.02),cd,0,0,0,c);g.quad(Y(p[1],-1.7),Y(R,-1.7),Y(L,-1.7),Y(p[0],-1.7),cd);
      for(const[u,v]of[[p[0],L],[p[1],R]]){const x=(u[0]+v[0])/2,z=(u[1]+v[1])/2,l=hypot(v[0]-u[0],v[1]-u[1]),r=atan2(-(v[1]-u[1]),v[0]-u[0]);g.box(x,0,z,l+.12,.46,.4,r,c,{ao:.8});for(const[y,t]of[[.98,.2],[.70,.09]])h.box(x,y,z,l+.12,.10,t,r,rl,{b:1});for(let j=0;j<4;j++){const t=(j+.5)/4;h.box(lerp(u[0],v[0],t),.44,lerp(u[1],v[1],t),.1,.58,.1,r,rl)}solid(x,z,l+.5,.7,r)}MTG(g)}p=[L,R]}
  for(let s=a+pier/2;s<b;s+=pier){const q=e.poly.at(s);B('land',q.x,q.z).box(q.x,-6,q.z,2.4,4.6,W*1.7,atan2(q.dx,q.dz)+PI/2,tint(body,.7),{})}}

/* ----- 組み立て ----- */
let ROCKG;
function balka(){OLD=0;for(let i=trees.length;i--;){const a=trees[i];if(segD(a[1],a[2],[-372,-298],[-376,-346])<7.4||segD(a[1],a[2],[400,-342],[400,-370])<8.4)trees.splice(i,1)}   // 橋の通り道の木をどける
  cur='B';const t=TOWN.B;
  ROCKG=[0,1,2].map(q=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(!m[k])m[k]=rr(.72,1.12)}return rockG(q)});
  makeH();const sand=lin('#d6ab74'),red=lin('#c88a58'),far=lin('#d3ab7a');
  // 砂の地面（4mの網目）
  const C=20,H=(i,j)=>BH[clamp(j,0,BG.nz-1)*BG.nx+clamp(i,0,BG.nx-1)];
  for(let J=0;J<BG.nz-1;J+=C)for(let I=0;I<BG.nx-1;I+=C){const i1=min(I+C,BG.nx-1),j1=min(J+C,BG.nz-1),w=i1-I+1,g=B('roadSand',BG.x0+(I+i1)*2,BG.z0+(J+j1)*2),b=g.n;   // 近くだけ描く（遠くからは下の粗い網目）
    for(let j=J;j<=j1;j++)for(let i=I;i<=i1;i++){const x=BG.x0+i*4,z=BG.z0+j*4,h=H(i,j)-.9*sm01((POND.r+3.2-pondB(x,z))/2.2),nx=(H(i-1,j)-H(i+1,j))/8,nz=(H(i,j-1)-H(i,j+1))/8,l=hypot(nx,1,nz),e=sm01((x-120)/70)*.8,f=1-sm01(flatB(x,z)*2.2),k=[0,1,2].map(q=>lerp(lerp(sand[q],red[q],e),sand[q]*.86,f*.6));g.v(x,h,z,nx/l,1/l,nz/l,x,z,k,0,f*.9)}
    for(let j=0;j<j1-J;j++)for(let i=0;i<w-1;i++){const a=b+j*w+i,q=[a,a+1,a+w+1,a+w];if(q.every(v=>g.P[v*3+1]<-4.3))continue;g.up(q[0],q[1],q[2]);g.up(q[0],q[2],q[3])}}
  {cur='F';const g=B('soilB',40,-640),b=g.n,S=4,W=(BG.nx-1)/S+1,Z=(BG.nz-1)/S+1;for(let j=0;j<Z;j++)for(let i=0;i<W;i++){const x=BG.x0+i*16,z=BG.z0+j*16;let h=99;for(let q=-3;q<4;q++)for(let p=-3;p<4;p++)h=min(h,H(i*S+p,j*S+q));const nx=(H(i*S-3,j*S)-H(i*S+3,j*S))/24,nz=(H(i*S,j*S-3)-H(i*S,j*S+3))/24,l=hypot(nx,1,nz),e=sm01((x-120)/70)*.8;g.v(x,h-.5,z,nx/l,1/l,nz/l,x,z,[0,1,2].map(v=>lerp(sand[v],red[v],e)),0,.4)}for(let j=0;j<Z-1;j++)for(let i=0;i<W-1;i++){const a=b+j*W+i,q=[a,a+1,a+W+1,a+W];if(q.every(v=>g.P[v*3+1]<-4.6))continue;g.up(q[0],q[1],q[2]);g.up(q[0],q[2],q[3])}cur='B'}
  // 町：市場の広場を空けて、通りぞいに家をならべる
  occupy(t,46,-589,0,44,48);adobeB({x:101,z:-641,r:PI,w:5.4,d:5.4,h:12.6,tint:'#c9a06c',tow:1});towB(101,-641,PI,5.4,12.6);occupy(t,101,-641,0,9,9);
  for(const e of t.edges)if(e.sw&&!e.bridge)for(const k of[1,-1])row(t,e,k,()=>{const m=e.cls===3;return{w:rr(7,12.5),d:rr(7.5,10.5),h:pick(m?[3.8,6.7,7,6.6]:[3.6,3.7,6.6,3.6]),set:m?.5:.8,gapx:rr(0,2.6)*(m?.5:1),shopf:rnd()<(m?.6:.22),up:rnd()<.35,fn:adobeB}});
  {let n=0;for(const x of[33,45,57])for(let z=-608;z<=-569;z+=7.7,n++)stallB(x+rr(-.4,.4),z+rr(-.3,.3),(x===45?PI/2:-PI/2)+rr(-.06,.06),[0,1,3,2,4,0,3,2,1,0,4,2,1,3,0,2,1,3][n%18])}
  for(const x of[-2,38,66,92])buntB([x,-555.6],[x+rr(-2,2),-540.4],6.1);for(const[a,b]of[[[27,-611],[62,-598]],[[62,-598],[27,-583]],[[27,-583],[62,-568]]]){buntB(a,b,5.2,22);for(const p of[a,b]){B('prop',p[0],p[1]).cyl(p[0],0,p[1],.09,.07,5.2,lin('#6b4a2c'),6);solid(p[0],p[1],.3,.3)}}
  for(const e of t.edges)if(e.sw&&!e.bridge){let i=0;for(let s=e.tr[0]+5;s<e.len-e.tr[1]-4;s+=19,i++){const p=side(e,s,i%2?1:-1,.8);if(!p.bad)lampOld(p.x,p.z,'#ffc27a',3.7)}}
  for(let i=0;i<46;i++){const x=rr(24,66),z=rr(-612,-566);if(rnd()<.5)potB(x>50?66.5:26.2,0,z,rr(.7,1.3));else if(i<20){const X=i%2?65.4:27.4,a=rnd();prop('crtB:'+i%2,X,z,a,{y:0,s:1.15});if(hash2(i,3)<.5)prop('crtB:'+(i+1)%2,X+.05,z,a+.5,{y:.45,s:1.05})}}
  // オアシス
  {const{x,z,r}=POND,R=r+5;shoreB(sand,rnd());
    for(let i=0;i<18;i++){const a=i/18*TAU,q=(f,o)=>[x+cos(a+o)*(r+f),z+sin(a+o)*(r+f)/1.15],p=q(2.6,0),n=q(2.6,TAU/18);solid((p[0]+n[0])/2,(p[1]+n[1])/2,hypot(n[0]-p[0],n[1]-p[1])+.4,.8,atan2(-(n[1]-p[1]),n[0]-p[0]));for(let j=0;j<4;j++){const u=q(rr(.6,3.4),rr(0,.35));tuftB(u[0],u[1],rr(1,1.9),pick(['#6f8a3a','#7d9444','#8a9a4a']))}if(i%3===0){const u=q(2.8,.1);rockB(u[0],u[1],rr(.4,.8))}}
    for(let i=0,n=0;i<200&&n<34;i++){const a=rnd()*TAU,f=rr(4,17),X=x+cos(a)*(r+f),Z=z+sin(a)*(r+f)/1.15;if(roadDist(X,Z)<3||near(X,Z).some(b=>hypot(b.x-X,b.z-Z)<2.4))continue;n++;palmB(X,Z,rr(6,11),rr(.9,1.15))}
    pumpB(x+37,z+13);adobeB({x:x-36,z:z+20,r:.7,w:9,d:7,h:3.6,up:0});camelB(x-r-6,z+9,PI/2-.3,1);camelB(x-r-9,z+3,1.1,.94,0,'#c49a68');fireB(x-15,z+27)}
  for(const[x,z,h]of[[27,-616,8],[27.5,-563,7],[66,-613,9],[-16,-560,8],[-21,-538,9],[118,-560,8],[122,-537,9.5],[104,-614,7],[13,-640,9]])if(roadDist(x,z)>1.2)palmB(x,z,h);
  // 遊牧民の野営地
  {const x=-112,z=-702;fireB(x,z);for(const[a,R,s]of[[.5,13,1],[1.75,14,1.12],[3.0,13.5,.95],[4.1,15,1.05]]){const X=x+cos(a)*R,Z=z+sin(a)*R;yurtB(X,Z,atan2(x-X,z-Z),s)}
    for(let i=0;i<4;i++){const a=i*PI/2+.9,X=x+cos(a)*3.4,Z=z+sin(a)*3.4,P=locP(X,Z,-a+PI/2);{const c=RUGI(pick(RUGB));rugB((u,v)=>P((u-.5)*2.6,(.5-v)*1.7,.045+.012*sin(u*9+i)*sin(v*7)),c+(i===2?3:0),3,1,6)}for(const m of[-1,1]){const p=P(m*.8,-.62,0);prop('cuB:'+(CLOTHB.indexOf(pick(CLOTHB))+(m>0?1:0))%4,p[0],p[2],-a+PI/2+m*.12,{y:.05})}}
    camelB(x+15,z-9,2.4,1);camelB(x+15,z-1.5,1.2,1.04,1,'#c49a68');camelB(x-15,z+12,.3,.96,1);camelB(x+5,z-19,-1.9,1.05,0,'#8f6238');for(let i=0;i<6;i++)potB(x+rr(-5,5)+7,hB(x,z),z+rr(-1,1)-5,rr(.7,1.1))}
  // ラクダの列（砂漠のまん中をゆく）
  for(let i=0;i<5;i++){const x=-41+i*5.2,z=-650-i*1.5;if(roadDist(x,z)>1.5)camelB(x,z,PI/2+.27,rr(.95,1.05),0,pick(['#b0814e','#c49a68','#9a6c40']))}
  // 赤い岩山と石のアーチ
  mesaB(203,-708,13,21,31,.2);mesaB(199,-662,9,11,19,.6);mesaB(196,-764,15,12,24,-.3);mesaB(212,-628,5,7,12,.2);mesaB(-128,-764,10,8,15,.5);mesaB(103,-692,8,6,12,.8);mesaB(212,-585,5,6,8,1);
  {const x=-34,z=-686,g=B('rockB',x,z),P=[],R=[],y=hB(x,z);for(let i=0;i<=16;i++){const a=PI*i/16;P.push([x+cos(a)*(8.6+rr(-.4,.4)),y-1+sin(a)*11.5,z+sin(a*2+.6)*1.1+cos(a)*3]);R.push(lerp(3.3,1.7,Math.pow(sin(a),.7))*rr(.88,1.12))}burn(17);{const n=P.length-1,A=P[0],C=P[n];P.unshift([A[0]+.5,A[1]-3.8,A[2]]);R.unshift(R[0]*1.12);P.push([C[0]-.5,C[1]-3.8,C[2]]);R.push(R[n+1]*1.12)}/* 足もとが砂の坂で浮かないように、地面の下までのばす */archB(g,P,R);for(const s of[-1,1]){solid(x+s*8.6,z+s*3,6,6,.3);for(let i=0;i<4;i++)rockB(x+s*rr(9,14),z+rr(-5,5),rr(.7,1.9))}}
  // 岩と草をちらす
  for(let i=0,n=0;i<900&&n<150;i++){const x=rr(-140,216),z=rr(-786,-504);if(inB(x,z)<14||roadDist(x,z)<2.5||hypot(x-46,z+589)<34||hypot(x+112,z+702)<17||(x<-108&&z>-655&&z<-565))continue;if(freeAt(t,x,z)<0||near(x,z).some(b=>hypot(b.x-x,b.z-z)<max(b.w,b.d)+1.5))continue;n++;if(rnd()<(x>130?.62:.26))rockB(x,z,pick([.3,.4,.5,.6,.9,1.3]));else for(let j=0;j<3;j++)tuftB(x+rr(-1.4,1.4),z+rr(-1.4,1.4),rr(.7,1.3))}
  // 砂浜の上のはし：くいとロープの柵（海へ落ちない）。PORTB の所は柵がなく、柵のはしは岸壁の角につなぐ
  {const R=ringB(12.6,170),n=R.length,G=q=>PORTB.open&&q[0]<-128&&q[1]>PORTB.z0&&q[1]<PORTB.z1,K=q=>[PORTB.x-.7,q[1]<(PORTB.z0+PORTB.z1)/2?PORTB.z0+.3:PORTB.z1-.3];for(let i=0;i<n;i++){let a=R[i],b=R[(i+1)%n];const ga=G(a),gb=G(b);if(ga&&gb)continue;if(ga)a=K(b);else if(gb)b=K(a);const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,L=hypot(b[0]-a[0],b[1]-a[1]),r=atan2(-(b[1]-a[1]),b[0]-a[0]);if(roadDist(x,z)<8){let ok=0;for(let j=0;j<8;j++){const f=(j+.5)/8,X=lerp(a[0],b[0],f),Z=lerp(a[1],b[1],f);if(roadDist(X,Z)>=1.5){solid(X,Z,L/8+.3,.9,r);ok++}}if(ok<8)continue}else solid(x,z,L+.5,.9,r);const g=B('prop',x,z),y=hB(a[0],a[1]),y1=hB(b[0],b[1]),k=lin('#8a6a48');g.cyl(a[0],y-.2,a[1],.09,.08,1.25,k,6);const ym=(y+y1)/2;for(const h of[.52,.92]){g.beam([a[0],y+h,a[1]],[x,ym+h-.13,z],.045,lin('#cdb88e'));g.beam([x,ym+h-.13,z],[b[0],y1+h,b[1]],.045,lin('#cdb88e'))}}}
  // 街道が浜をわたる所（島の東と西の入口）の両側にも柵
  const railB=(e,s0,s1,o)=>{for(const k of[1,-1]){let p=null;const n=max(1,round(abs(s1-s0)/3));for(let i=0;i<=n;i++){const q=offs(e.poly.at(lerp(s0,s1,i/n)),k*o),g=B('prop',q[0],q[1]);g.box(q[0],-1.4,q[1],.22,2.35,.22,0,lin('#8a6a48'));if(p){for(const h of[.45,.85])g.beam([p[0],h,p[1]],[q[0],h,q[1]],.12,lin('#b08c5e'));solid((p[0]+q[0])/2,(p[1]+q[1])/2,hypot(q[0]-p[0],q[1]-p[1])+.4,.7,atan2(-(q[1]-p[1]),q[0]-p[0]))}p=q}}};
  for(const e of t.edges)if(e.cls===3&&!e.sw){if(abs(e.a.x+160)<2)railB(e,0,24.6,6.3);if(abs(e.b.x-240)<2)railB(e,e.len-24,e.len,7.7)}for(const e of by(7))railB(e,e.len-7,e.len,6.4);for(const e of by(8))railB(e,e.len-7,e.len,7.8);
  // 北の高い砂丘と岩のふもとは、登れないところで止まる
  {let p=null;for(let x=-108;x<=166;x+=6){let z=-738;while(z>-775&&hB(x,z)<2.6)z-=1;if(z<=-775){p=null;continue}if(p)solid((p[0]+x)/2,(p[1]+z)/2-1,hypot(x-p[0],z-p[1])+1.2,2,atan2(-(z-p[1]),x-p[0]));p=[x,z]}}
  // 国境の門（西と東）
  for(const e of t.edges)if(e.cls===3&&!e.sw){if(abs(e.a.x+160)<2)gateB(e,24,1);if(abs(e.b.x-240)<2)gateB(e,e.len-28,-1)}
  // 止まっている古い車
  for(const[x,z,h,ty,c]of[[27.5,-622.5,PI/2,'truck','#8d7f5c'],[29,-560,.15,'ktruck','#7f8f86'],[70,-586,3.0,'truck','#a0673c'],[-96,-690,.9,'suv','#a39468'],[-92,-721,2.2,'ktruck','#8a7a5a'],[57,-712,2.3,'suv','#6f7a5a'],[-128,-535.5,1.9,'suv','#b0a074'],[-20,-562,2.6,'truck','#6d7f8a'],[122,-566,.5,'suv','#8a5a3a'],[188,-549,1.8,'truck','#9a8a5a']])if(roadDist(x,z)>1.1)parkCar(x,z,h,ty,'B',c,hB(x,z)+.02);
  // 橋（島の手前までは地面の上なので、橋げたは海の上だけ）
  cur='X';for(const e of by(7)){deckB(e,33,e.len-5,'#d6bf98','#c4a67c',28);for(let s=44;s<e.len-12;s+=28)for(const k of[1,-1]){const p=side(e,s,k,1.9);lampOld(p.x,p.z,'#ffcf95',4.2)}gantry(e,e.len*.5-34,['gC','gC'],'#6a4a2e');gantry(e,e.len*.5,['gB','gL'],'#6a4a2e');gantry(e,e.len*.5+34,['gC','gC'],'#6a4a2e')}
  for(const e of by(8)){deckB(e,19,e.len-5,'#e4dcc8','#c9b795',30);lamps2(e);gantry(e,e.len*.5,['gB','gD'],'#6a4a2e')}
  // 東京から来る高架道路は、島の手前の海の上で終わる（工事中の先端）
  {const g=B('solid',75,-400);g.box(75,9.4,-399.6,11.4,1.3,.3,0,lin('#e8e2d2'),{b:1});for(let i=0;i<6;i++)g.box(70.3+i*1.9,9.5,-399.8,.95,1.1,.3,0,lin('#d8502a'));for(const o of[-5,5]){B('prop',75+o,-399).cyl(75+o,9.4,-399,.08,.06,2.2,lin('#5a5e62'),6);glow(75+o,11.8,-399,5,'#ff3a22')}}
  // 前からの街の橋のたもと：壁と手すりのあいだの細いすき間をふさぐ（見た目は変えない）
  for(const e of edges)if(e.bridge)for(const k in TOWN)if(TOWN[k].slabs[0]&&k!=='B'&&k!=='N'){let p=null;for(let s=-3;s<=e.len+3;s+=.5){const u=clamp(s,0,e.len),q=e.poly.at(u);q.x+=q.dx*(s-u);q.z+=q.dz*(s-u);const i=TOWN[k].slabs.some(v=>inPoly(v,q.x,q.z));if(p!==null&&i!==p)for(const m of[1,-1]){const c=offs(q,m*(e.w/2+e.sw+1.55));solid(c[0],c[1],4.4,2.4,atan2(-q.dz,q.dx))}p=i}}
  // 岸の壁と橋の手すりの間に残っていたすき間（新潟風の東の岸、上海風の南の岸）を、岸の壁と同じ形でふさぐ
  for(const[x0,z0,x1,z1]of[[189.7,782.7,192.9,782.9],[189.7,767.4,191.8,766.9],[574.4,540,570.7,542.1],[570.7,542.1,568.8,545],[549.8,540,553.3,539.9]]){const x=(x0+x1)/2,z=(z0+z1)/2,l=hypot(x1-x0,z1-z0),r=atan2(-(z1-z0),x1-x0);MTG(B('solid',x,z),'conc').box(x,-4,z,l+.3,4.7,.5,r,lin('#b3aea2'),{ao:.7});MTG(B('solid',x,z));solid(x,z,l+.4,1,r)}
  farB()}
/* 海の向こう（北）の大砂漠と台地 */
function farB(){cur='F';const zr=x=>290-sqrt(1285*1285-(x-150)*(x-150))+10*sin(x/60),X0=-430,NX=31,NZ=17,g=B('soilB',150,-1200),b=g.n,k=lin('#cfa574'),P=[];
  const hF=(x,d)=>{const e=sm01((x+430)/170)*sm01((730-x)/170),u=(x*.9-d*.55+60*sin(d/170))/190,f=u-floor(u),a=f<.7?sm01(f/.7):sm01((1-f)/.3),v=(x*.5+d*.8)/330,q=.5+.5*sin(v*TAU);return d<=0?-4:(2+e*sm01(d/120)*(6+22*a*(.4+.6*q)+26*sm01((d-220)/380)))};
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=X0+i*38,d=j?Math.pow(j-1,1.45)*13+14:0,z=zr(x)-d;P.push([x,hF(x,j?d:0),z])}
  P.forEach((p,n)=>{const i=n%(NX+1),j=(n-i)/(NX+1),q=(a,c)=>P[clamp(c,0,NZ)*(NX+1)+clamp(a,0,NX)],A=q(i-1,j),C=q(i+1,j),E=q(i,j-1),F=q(i,j+1),v=V3(C[0]-A[0],C[1]-A[1],C[2]-A[2]).cross(V3(F[0]-E[0],F[1]-E[1],F[2]-E[2])).normalize();if(v.y<0)v.negate();g.v(...p,v.x,v.y,v.z,p[0],p[2],k,0,0)});
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=b+j*(NX+1)+i;g.up(a,a+1,a+NX+2);g.up(a,a+NX+2,a+NX+1)}
  for(const[x,d,sx,sz,h]of[[-250,190,52,40,62],[-120,330,80,50,104],[30,250,40,34,58],[120,420,96,60,132],[262,210,46,40,70],[380,340,74,56,112],[498,230,54,44,76],[596,320,50,40,60],[-330,300,40,36,44]])mesaB(x,zr(x)-d,sx,sz,h,rr(-.5,.5),'rockB',{free:1,y:2,n:14})}
