/* ============================================================
   光と質感のエンジン（空の写真で照らす・影・映り込み・仕上げの色）
   ============================================================ */
/* 雪：SNOW_END の時刻まで、バルカ以外の街に雪を降らせて積もらせる。過ぎると自動で元の絵にもどる（雪のプログラムも入らない）。
   いまは 0 ＝ 雪なし。また降らせるときは、終わりの時刻を入れる。例：日本時間の2028年1月3日が終わるまでなら Date.UTC(2028,0,3,15)
   アドレスの後ろに ?snow=1（雪）か ?snow=0（雪なし）を付けると、日にちに関係なく試せる。降る粒と空は 7a_snow.js */
const SNOW_END=0,SNOWQ=(/[?&]snow=([01])/.exec(location.search)||[])[1],SNOW=SNOWQ?SNOWQ==='1':Date.now()<SNOW_END,SDEF=SNOW?'#define SNOW\n':'';
const V2=(x=0,y=0)=>new T.Vector2(x,y),V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),V4=(x=0,y=0,z=0,w=0)=>new T.Vector4(x,y,z,w);
const U={uHero:{value:V2()},uNight:{value:0},uCar:{value:V3()},uDir:{value:V2(0,1)},uHead:{value:0},uGlow:{value:new T.Color(1,.7,.4)},uTime:{value:0},
  uSunD:{value:V3(0,1,0)},uSunC:{value:V3(1,1,1)},uSH:{value:Array.from({length:9},()=>V3())},uBnc:{value:V3()},
  uEnv:{value:null},uEnvK:{value:1},uShS:{value:null},uShSM:{value:new T.Matrix4()},uShD:{value:null},uShDM:{value:new T.Matrix4()},uShT:{value:V4()},
  uVis:{value:null},uLamp:{value:null},uReg:{value:V4(0,0,1/400,0)},uRefl:{value:null},uReflM:{value:new T.Matrix4()},uReflK:{value:0},
  uFogC:{value:V3()},uFogS:{value:V3()},uFogD:{value:.001},uWet:{value:.5},uPass:{value:0},uNoise:{value:null},uDet:{value:null},uLit:{value:0},uArch:{value:.375},uA2C:{value:0},
  uMirY:{value:.06},uMir:{value:0},uMirS:{value:0},uMtn:{value:0},uTod:{value:0},
  uSnw:{value:1},uSnT:{value:null},uWx:{value:V4()},uMtA:{value:null},uMtN:{value:null}};   // 鏡の高さ／鏡を描いている最中か／鏡の空を後から足すか／遠くの山の見え方／朝0夕1夜2／積もった雪の量／雪の表面の絵／雲の色と濃さ
let renderer,maxAniso=1,GQ={shadow:4096,dyn:1024,msaa:4,ao:1,refl:.5,bloom:1,fxaa:1,env:128,tex:1024};
const ASSET=window.ASSET||{};
const loadImg=n=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('image '+n));i.src=ASSET[n]});
const imgTex=(i,o={})=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=min(maxAniso,8);t.needsUpdate=true;return Object.assign(t,o)};

/* 画面いっぱいに1枚描くための道具 */
const fsG=new T.BufferGeometry();fsG.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const fsM=new T.Mesh(fsG),fsC=new T.Camera(),fsS=new T.Scene();fsM.frustumCulled=false;fsS.add(fsM);
const PM=(fs,u,o={})=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp sampler2D;varying vec2 v;\n'+fs,...o});
const blit=(m,rt)=>{fsM.material=m;renderer.setRenderTarget(rt);renderer.render(fsS,fsC)};
const RT=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,depthBuffer:false,stencilBuffer:false,...o});

/* 壁：色の絵とデータの絵から、GPUで「色+ざらつき」「凹凸+高さ+ガラス」の2枚を作る */
function packFacade(ai,di,S){const ta=imgTex(ai),td=imgTex(di),o={type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:min(maxAniso,8)};
  const a=RT(S,S,o),b=RT(S,S,o),u={a:{value:ta},d:{value:td}};
  blit(PM(`uniform sampler2D a,d;void main(){vec3 c=pow(texture2D(a,v).rgb,vec3(2.2));float ao=texture2D(d,vec2(.5+v.x*.5,.3333+v.y*.6667)).r;float r=texture2D(d,vec2(clamp(v.x,.002,.998)*.25,v.y*.3333)).r;c*=mix(1.,ao,.75);gl_FragColor=vec4(pow(c,vec3(1./2.2)),r);}`,u),a);
  blit(PM(`uniform sampler2D d;float H(vec2 p){return texture2D(d,vec2(clamp(fract(p.x),.001,.999)*.5,.3333+clamp(fract(p.y),.001,.999)*.6667)).r;}
void main(){float e=1./1024.;vec2 g=vec2(H(v+vec2(e,0.))-H(v-vec2(e,0.)),H(v+vec2(0.,e))-H(v-vec2(0.,e)))*20.;vec3 n=normalize(vec3(-g,1.));float G=texture2D(d,vec2(.25+clamp(v.x,.002,.998)*.25,v.y*.3333)).r;gl_FragColor=vec4(n.xy*.5+.5,H(v),G);}`,u),b);
  ta.dispose();td.dispose();return[a.texture,b.texture]}
/* 地面：写真の明るさから細かい凹凸を作る */
function packGround(i,S,k){const ta=imgTex(i),o={type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:maxAniso};
  const b=RT(S,S,o);blit(PM(`uniform sampler2D a;float H(vec2 p){return dot(texture2D(a,p).rgb,vec3(.33));}
void main(){float e=1./${S}.;vec2 g=vec2(H(v+vec2(e,0.))-H(v-vec2(e,0.)),H(v+vec2(0.,e))-H(v-vec2(0.,e)))*${k.toFixed(1)};vec3 n=normalize(vec3(-g,1.));gl_FragColor=vec4(n.xy*.5+.5,H(v),1.);}`,{a:{value:ta}}),b);return[ta,b.texture]}

const COMMON=SDEF+`
precision highp sampler2D;precision highp samplerCube;precision highp sampler2DShadow;
uniform float uNight,uHead,uTime,uEnvK,uReflK,uFogD,uWet,uPass,uLit,uMirY,uMir,uMirS,uMtn,uA2C;
uniform vec3 uCar,uGlow,uSunD,uSunC,uSH[9],uBnc,uFogC,uFogS;uniform vec2 uDir;uniform vec4 uReg,uShT;
uniform samplerCube uEnv;uniform sampler2DShadow uShS,uShD;uniform mat4 uShSM,uShDM,uReflM;
uniform sampler2D uVis,uLamp,uRefl,uNoise,uDet;uniform float uArch;
#define g2l(c) pow(c,vec3(2.2))
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec3 shI(vec3 n){return max(vec3(0.),uSH[0]*.886227+1.023328*(uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x)+.858086*(uSH[4]*n.x*n.y+uSH[5]*n.y*n.z+uSH[7]*n.x*n.z)+uSH[6]*(.743125*n.z*n.z-.247708)+uSH[8]*.429043*(n.x*n.x-n.y*n.y));}
float pcf(sampler2DShadow t,vec3 c,float s){vec2 p=c.xy/s-.5,f=fract(p),e=1.-f;p-=f;   // なめらかな影：4回の読み取りで、まわり4×4マスを丸くぼかす（3次Bスプライン）
vec2 f2=f*f,w0=e*e*e/6.,w1=(3.*f2*f-6.*f2+4.)/6.,w3=f2*f/6.,g0=w0+w1,g1=1.-g0,a=(p-.5+w1/g0)*s,b=(p+1.5+w3/g1)*s;
return g0.y*(g0.x*texture(t,vec3(a.x,a.y,c.z))+g1.x*texture(t,vec3(b.x,a.y,c.z)))+g1.y*(g0.x*texture(t,vec3(a.x,b.y,c.z))+g1.x*texture(t,vec3(b.x,b.y,c.z)));}
float shadow(vec3 p,vec3 n,float ndl){float k=1.-clamp(ndl,0.,1.);vec4 a=uShSM*vec4(p+n*(.05+.16*k),1.);vec3 c=a.xyz*.5+.5;float s=1.;
vec2 q=abs(a.xy);float w=max(q.x,q.y);if(w<1.&&c.z<1.)s=mix(pcf(uShS,vec3(c.xy,c.z-uShT.z),uShT.x),1.,smoothstep(.9,1.,w));
#ifndef LEAF
if(uPass<.5){a=uShDM*vec4(p+n*.03,1.);c=a.xyz*.5+.5;q=abs(a.xy);if(max(q.x,q.y)<.98&&c.z<1.)s=min(s,pcf(uShD,vec3(c.xy,c.z-uShT.w),uShT.y));}
#endif
return s;}
vec4 regUV(vec3 p,vec3 n){vec2 u=(p.xz+n.xz*1.1-uReg.xy)*uReg.z+.5;float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);return vec4(u,in_,0.);}
float skyVis(vec3 p,vec3 n){vec4 u=regUV(p,n);vec4 a=texture2D(uVis,u.xy);float y=max(p.y,0.);float r=y<4.?mix(a.x,a.y,y*.25):y<12.?mix(a.y,a.z,(y-4.)*.125):y<28.?mix(a.z,a.w,(y-12.)*.0625):mix(a.w,1.,clamp((y-28.)/30.,0.,1.));return mix(1.,max(r,.04),u.z);}
vec3 lampL(vec3 p,vec3 n){if(uNight<.02)return vec3(0.);vec4 u=regUV(p,n*1.3);vec3 l=texture2D(uLamp,u.xy).rgb*u.z;float y=max(p.y,0.);float f=n.y>.5?exp(-y*.10):(.62+.25*smoothstep(0.,3.5,y))*exp(-max(y-3.5,0.)*.13);if(n.y<-.5)f*=.35;return l*f*uNight;}
vec3 headL(vec3 p,vec3 n){if(uHead<.02)return vec3(0.);vec2 d=p.xz-uCar.xz;float a=dot(d,uDir),b=d.x*uDir.y-d.y*uDir.x;float ab=abs(b);
float h=smoothstep(1.4,5.5,a)/(1.+a*a*.0018)*(1.-smoothstep(.14,.46,ab/(a+3.)))*(1.-smoothstep(.9,3.4+a*.02,p.y));float sp=.72+.5*exp(-pow((ab-a*.055-.55)*1.1,2.)*.6);
vec3 L=normalize(vec3(-uDir.x,.05,-uDir.y));float nl=n.y>.7?.55:max(dot(n,L),0.)*1.25;return vec3(1.,.93,.82)*h*sp*nl*uHead*15.;}
vec3 fogIt(vec3 c,vec3 p,float D,vec3 V){float y=cameraPosition.y,dy=p.y-y;float k=.012;float hf=exp(-max(y,0.)*k)*(abs(dy)>.01?(1.-exp(-dy*k))/(dy*k):1.);
if(uMtn>0.)D*=1.+uMtn*smoothstep(430.,640.,p.x)*step(p.x,930.)*smoothstep(150.,200.,p.z)*mix(1.4,.7,uNight);   // 新潟風の平野から見た上海風のビルは、かすませる
float f=1.-exp(-D*uFogD*clamp(hf,0.,1.4));float s=max(dot(-V,uSunD),0.);vec3 fc=mix(uFogC,uFogS,pow(s,6.)*.75+pow(s,40.)*.25);return mix(c,fc,f);}
vec2 envB(float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;return vec2(-1.04,1.04)*a+q.zw;}
float dgx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d+1e-5);}
#ifdef SNOW
uniform float uSnw;uniform vec4 uWx;uniform sampler2D uSnT;
float snM(vec2 p){return uSnw*smoothstep(-475.,-390.,p.y);}   // 雪のある所（北のバルカの手前でなくなる）
#endif
`;
const VERT=SDEF+`
uniform sampler2D tC;
#ifdef RICE
uniform float uTime;
#endif
attribute float aEm,aTint;varying vec3 vP,vN,vC;varying vec2 vU;varying float vE,vM;varying vec3 vL;
#ifdef CAR
varying vec3 vLD;attribute float iSpin;
#endif
#ifdef LEAF
uniform float uTime;varying float vSd;
#endif
#ifdef PED
attribute float iPh,aId;uniform highp sampler2D tPos,tNor;uniform vec4 uVat;
vec3 vat(highp sampler2D t,float f){return texture2D(t,vec2((aId+.5)/uVat.x,(f+.5)/uVat.y)).xyz;}
#endif
#ifdef FIG
attribute vec3 aB;attribute float iId;uniform highp sampler2D tBone;varying float vF;
vec4 bn(float i){return texture2D(tBone,vec2((i+.5)/48.,(iId+.5)/24.));}
#endif
void main(){vec3 p=position,n=normal;
#ifdef FIG
{float a=aB.x*3.,b=aB.y*3.;vec4 r0=mix(bn(a),bn(b),aB.z),r1=mix(bn(a+1.),bn(b+1.),aB.z),r2=mix(bn(a+2.),bn(b+2.),aB.z),q=vec4(position,1.);p=vec3(dot(r0,q),dot(r1,q),dot(r2,q));n=vec3(dot(r0.xyz,normal),dot(r1.xyz,normal),dot(r2.xyz,normal));vF=bn(45.).x;}
#endif
#ifdef PED
float ff=fract(iPh/6.28318)*uVat.z,f0=floor(ff),f1=mod(f0+1.,uVat.z);if(iPh<-.5){f0=f1=uVat.z;}p=mix(vat(tPos,f0),vat(tPos,f1),ff-f0);n=normalize(mix(vat(tNor,f0),vat(tNor,f1),ff-f0));
#endif
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
#ifdef RICE
{vec3 b=(m*vec4(uv.x,0.,uv.y,1.)).xyz;vec4 q=textureLod(tC,(b.xz-RICE_O)/RICE_S,0.);float k=q.r<.1?0.:q.r<.6?1.:2.3,dd=length(b.xz-cameraPosition.xz);k*=1.-smoothstep(RICE_R*.62,RICE_R,dd);float hh=fract(sin(dot(floor(b.xz*9.),vec2(12.98,78.23)))*43758.5);
p=k<.02?vec3(0.,-9000.,0.):vec3(uv.x,0.,uv.y)+(position-vec3(uv.x,0.,uv.y))*vec3(k>1.2?1.35:1.,k,k>1.2?1.35:1.)*(.72+.5*hh);p.xz+=position.y*vec2(sin(uTime*1.7+b.x*.6+b.z*.35),cos(uTime*1.3+b.z*.5))*.10*k;}
#endif
vec4 w=m*vec4(p,1.);
#ifdef LEAF
float sd=fract(m[3].x*.137+m[3].z*.311);vSd=sd;vec3 sw=vec3(sin(uTime*1.3+sd*30.+p.x*2.),.3*sin(uTime*1.9+p.z*3.+sd*9.),cos(uTime*1.1+sd*20.+p.y*2.));
if(aTint>.5)w.xyz+=sw*.010*clamp(p.y,0.,8.)+vec3(sin(uTime*2.7+p.y*5.+p.z*3.),.6*sin(uTime*3.3+p.x*6.),cos(uTime*2.3+p.x*4.))*.020*fract(uv.y*4.);   // 葉：ゆっくりゆれて、先だけ細かくふるえる
else if(aEm<.5&&p.y>1.5)w.xyz+=sw*.022*(p.y-1.5);
#endif
vL=p;
#ifdef GEAR
vL=position;
#endif
vP=w.xyz;vN=mat3(m)*n;vC=color;vE=aEm;vM=aTint;vU=uv;
#ifdef CAR
{vec3 d=w.xyz-cameraPosition;vLD=vec3(dot(m[0].xyz,d),dot(m[1].xyz,d),dot(m[2].xyz,d));}   // 車から見た視線の向き
#endif
#ifdef CAR
if(aTint>8.5){float a=iSpin*3.1*(p.x>0.?1.:-1.);vec4 R=aTint>9.2?RIMS:RIMA;vec2 q=(uv-R.xy)/R.zw;vU=R.xy+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*R.zw;}   // ホイールの絵を回す
#endif
#ifdef USE_INSTANCING_COLOR
#ifndef LEAF
#ifdef CAR
/* 色の数字に、1台ごとの合図をまぜてある。赤+2=ブレーキ 緑+2=運転する人がいる 青+2=左 +4=右のウインカー */
vec3 ic=instanceColor;float f1=step(1.5,ic.r),f2=step(1.5,ic.g),f3=floor(ic.b*.5+.01);if(ic.b<1.5)f3=0.;ic-=2.*vec3(f1,f2,f3);
if(aTint>.5&&aTint<1.5){if(aEm<.5||aTint>1.1)vC*=ic;}else if(aTint>1.5&&aTint<2.5&&aEm>.5)vE=aEm+f2;else if(aTint>7.5&&aTint<8.5)vE=aEm+10.*f1+((f3>1.5&&p.x<0.)||(f3>.5&&f3<1.5&&p.x>0.)?20.:0.)+40.*(1.-f2);
else if(aTint>5.5&&aTint<6.5)vE=aEm*f2*(1.+f1*6.*step(p.z,0.)*step(4.*color.g,color.r));   // 箱型の車の灯火
#else
if(aTint>.5&&aTint<1.5)vC*=instanceColor;
#endif
#ifdef FIG
if(aTint>1.5&&aTint<2.5)vC*=mix(vec3(.105,.098,.078),instanceColor,.16)*.62+.006;
#endif
#else
if(aTint>.5)vC*=instanceColor;
#endif
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
/* 表面の種類ごとの処理 → 最後に共通の光の計算 */
const FRAG=(body,sn='')=>COMMON+FACFN()+`
varying vec3 vP,vN,vC;varying vec2 vU;varying float vE,vM;varying vec3 vL;uniform sampler2D tA,tB,tC;
#ifdef LEAF
varying float vSd;
#endif
#ifdef FIG
varying float vF;
#endif
#ifdef CAR
varying vec3 vLD;uniform vec2 uHero;   // 自分の車：(人が乗っているか, ブレーキ)
/* 車の窓の中：いす・運転する人・お客さんを、視線と箱・だ円の交わりで出す。何も当たらなければ、反対の窓の向こうの景色 */
void bxI(vec3 p,vec3 i,vec3 c,vec3 h,vec3 k,inout float T,inout vec3 C){vec3 a=(c-p)*i,b=abs(h*i),n=a-b,f=a+b;float u=max(n.x,max(n.y,n.z)),w=min(f.x,min(f.y,f.z));if(u<w&&u>0.&&u<T){T=u;C=k*(u==n.y?1.7:u==n.x?.75:1.);}}
bool elI(vec3 p,vec3 d,vec3 c,vec3 h,inout float T,out vec3 n){vec3 o=(p-c)/h,v=d/h;float a=dot(v,v),b=dot(o,v),q=b*b-a*(dot(o,o)-1.);if(q<=0.)return false;float u=(-b-sqrt(q))/a;if(u<=0.||u>=T)return false;T=u;n=o+v*u;return true;}
void man(vec3 p,vec3 d,vec3 c,vec3 sh,vec3 sk,inout float T,inout vec3 C){vec3 n;if(elI(p,d,c,vec3(.083,.118,.100),T,n))C=(n.y>.42||n.z<-.18?vec3(.020,.016,.013):sk)*(.75+.45*n.y);if(elI(p,d,c-vec3(0.,.40,.05),vec3(.225,.31,.145),T,n))C=sh*(.75+.5*n.y);}
/* K=(窓の下の高さ,天井の高さ,中の半分の幅) Z=(前のいす,後ろのいす) か、バスなら (いちばん後ろ,いちばん前) */
vec3 cabin(vec3 p,vec3 d,vec3 W,vec3 Lw,vec3 K,vec2 Z,float ty){
vec3 s=vec3(d.x<0.?-1.:1.,d.y<0.?-1.:1.,d.z<0.?-1.:1.);d=s*max(abs(d),1e-4);vec3 i=1./d;bool bus=ty>4.5;float dr=bus?ty-5.:ty-1.;if(bus)Lw=Lw*1.3+vec3(1.,.93,.80)*uNight*dr*.55;
vec3 b=vec3(s.x*K.z,d.y<0.?K.x-(bus?1.:.70):K.y-.03,bus?(d.z<0.?Z.x:Z.y+(K.x>2.4?.5:1.55)):(d.z<0.?Z.y-.80:Z.x+1.15)),t3=max((b-p)*i,0.);float T=min(t3.x,min(t3.y,t3.z));vec3 q=p+d*T,c;
if(t3.y<=T)c=(d.y>0.?vec3(bus?.42:.11):vec3(bus?.05:.008))*Lw;else{float w=smoothstep(K.x,K.x+.02,q.y)*(1.-smoothstep(K.y-.09,K.y-.07,q.y));if(t3.x<=T)w*=bus?smoothstep(.03,.045,abs(fract(q.z/1.64+.5)-.5)*1.64):smoothstep(.040,.055,abs(q.z-Z.x+.16));c=mix(vec3(bus?.16:.02)*Lw,textureLod(uEnv,W,1.2).rgb*.60,w);}
vec3 C=vec3(0.);float T0=T;
if(bus){float k0=floor((p.z-Z.x)/.84);for(int j=0;j<4;j++){float k=k0+(d.z>0.?float(j):-float(j)),z=Z.x+(k+.35)*.84;if(z<Z.x||z>Z.y-.3)continue;for(float x=-1.;x<2.;x+=2.){float h=h21(vec2(k*3.7+floor(K.x*4.+.5)*9.,x*5.1));vec3 e=vec3(x*K.z*.60,K.x-.36,z);bxI(p,i,e,vec3(K.z*.34,.48,.05),vec3(.030,.055,.13),T,C);if(h<.42*dr)man(p,d,vec3(x*K.z*(h<.2?.44:.76),K.x+.23,z+.17),vec3(.05+h*.9,.07+.5*fract(h*7.),.05+.8*fract(h*13.))*.45,vec3(.30,.19,.13),T,C);}}
if(K.x<2.4){bxI(p,i,vec3(-K.z*.52,K.x-.30,Z.y+.42),vec3(.24,.42,.06),vec3(.05),T,C);if(dr>.5)man(p,d,vec3(-K.z*.52,K.x+.26,Z.y+.60),vec3(.05,.07,.12),vec3(.30,.19,.13),T,C);}}
else{float x=K.z*.50;vec3 u=vec3(.050,.048,.045);
for(float y=-1.;y<2.;y+=2.){bxI(p,i,vec3(y*x,K.x-.26,Z.x),vec3(.235,.36,.070),u,T,C);bxI(p,i,vec3(y*x,K.x+.155,Z.x-.01),vec3(.12,.075,.042),u,T,C);if(Z.x-Z.y>.3)bxI(p,i,vec3(y*x,K.x+.09,Z.y),vec3(.11,.055,.04),u*.85,T,C);}
if(Z.x-Z.y>.3)bxI(p,i,vec3(0.,K.x-.36,Z.y),vec3(K.z*.86,.41,.09),u*.85,T,C);bxI(p,i,vec3(0.,K.x-.14,Z.x+.98),vec3(K.z,.11,.20),vec3(.018),T,C);
if(dr>.5)man(p,d,vec3(-x,K.x+.20,Z.x+.15),vec3(.07,.09,.13),vec3(.30,.19,.13),T,C);}
return T<T0?C*Lw:c;}
#endif
void main(){vec3 Ng=normalize(vN),V=cameraPosition-vP;float D=length(V);V/=D;
#ifdef TWOSIDE
#ifdef LEAF
if(!gl_FrontFacing&&vM<.5)Ng=-Ng;   // 葉は、うらから見ても木の丸みにそった向きのまま
#else
if(!gl_FrontFacing)Ng=-Ng;
#endif
#endif
vec3 N=Ng,alb=vC,em=vec3(0.);float ro=.82,me=0.,ao=1.,cc=0.,wet=0.,trans=0.,sN=1.,spK=1.,gM=0.,oA=1.;vec3 gC=vec3(0.);float gF=.05;
if(vP.y<-900.)discard;
${body}
#ifdef SNOW
float vis=skyVis(vP,Ng),gli=0.;
${sn?`{float sK=snM(vP.xz);if(sK>.002){float k=0.,th=.05;vec3 sa=vec3(.82,.84,.87),sn=Ng;
${sn}
k*=sK*smoothstep(.03,.14,vis);   // 屋根や高架の下には積もらない
#ifndef FLATSN
if(uPass<.5&&D<70.){vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,sn),r2=cross(sn,dx);float dt=dot(dx,r1);sn=normalize(abs(dt)*sn-sign(dt)*(dFdx(k)*r1+dFdy(k)*r2)*th*exp(-D*.05)+sn*1e-9);}   // 雪のふちに厚みを出す
#endif
alb=mix(alb,sa*(.90+.10*k),k);N=normalize(mix(N,sn,k));ro=mix(ro,.86,k);spK=mix(spK,.55,k);me*=1.-k;cc*=1.-k;gM*=1.-k;wet*=1.-k;trans*=1.-k;em*=1.-k*.85;ao=mix(ao,max(ao,.9),k);
if(uPass<.5&&D<26.&&k>.5){float c=exp2(floor(log2(max(D,1.5))))*.0045;vec3 g=fract(vec3(floor(vP.xz/c),dot(floor(V.xz*31.),vec2(17.,59.))).xyz*vec3(.1031,.1030,.0973));g+=dot(g,g.yzx+33.33);gli=step(.9978,fract((g.x+g.y)*g.z))*(1.-smoothstep(14.,26.,D))*k;}   // きらめき
}}`:''}
#endif
float nv=max(dot(N,V),.02),ndl=dot(N,uSunD);
#ifndef SNOW
float vis=skyVis(vP,Ng);
#endif
float sh=(max(ndl,trans)>0.&&uSunC.x>.001)?shadow(vP,Ng,dot(Ng,uSunD))*sN:0.;
vec3 F0=mix(vec3(.04),alb,me),dif=alb*(1.-me);
vec3 amb=shI(N)*vis*mix(1.,.86,1.-vis)+uBnc*(.62-.38*N.y)*(.35+.65*vis);
amb+=lampL(vP,Ng)*3.1416+headL(vP,N)+uGlow*uNight*.10*(.4+.6*vis)*exp(-max(vP.y,0.)*.02);
vec3 Lo=dif*amb*ao*.31831;
Lo+=dif*uSunC*max(ndl,0.)*sh*.31831;
if(trans>0.)Lo+=dif*vec3(1.05,1.15,.55)*uSunC*max(-ndl*.75+.12,0.)*sh*trans*.31831;
#ifndef LEAF   // 葉は重なる枚数が多いので、つやと映りこみの計算を省く
float a=max(ro*ro,.004);vec3 Hh=normalize(V+uSunD);float nh=max(dot(N,Hh),0.),vh=max(dot(V,Hh),0.);
if(sh>0.&&ndl>0.){vec3 F=F0+(1.-F0)*pow(1.-vh,5.);float k=a*.5;Lo+=uSunC*ndl*sh*F*min(dgx(nh,a),90.)*.25/((nv*(1.-k)+k)*(ndl*(1.-k)+k))*spK;}
vec3 R=reflect(-V,N);float so=clamp(mix(vis,1.,.25)+R.y*.35,0.,1.)*ao;
if(spK>0.&&ro<.75){vec2 eb=envB(ro,nv);Lo+=textureLod(uEnv,R,ro*5.4).rgb*(F0*eb.x+eb.y)*so*spK;}else Lo+=shI(R)*.31831*(F0*envB(ro,nv).x+envB(ro,nv).y)*so*spK*.7;
if(cc>0.){float f=.04+.96*pow(1.-nv,5.);vec3 rc=textureLod(uEnv,R,.15).rgb;Lo=Lo*(1.-f*cc)+rc*f*cc*mix(.35,1.,so);if(sh>0.&&ndl>0.)Lo+=uSunC*ndl*sh*min(dgx(nh,.012),220.)*.012*cc;}
#ifdef SNOW
if(gli>0.)Lo+=gli*(uSunC*max(ndl,0.)*sh*.55+lampL(vP,Ng)*1.6+headL(vP,N)*1.2);
#endif
if(gM>0.){vec3 Rg=normalize(R);float f=gF<0.?0.:gF+(1.-gF)*pow(1.-nv,5.);vec3 rr=textureLod(uEnv,Rg,.3).rgb;float sg=sh>0.&&ndl>0.?min(dgx(nh,.02),160.)*.03*sh*step(0.,gF):0.;Lo=mix(Lo,gC*(1.-f)+rr*f*mix(.45,1.,so)+uSunC*sg,gM);}
#endif
Lo+=em;
#ifdef WETTABLE
if(wet>0.&&uPass<.5){float f=.02+.98*pow(1.-max(dot(Ng,V),0.),5.);vec3 rc;if(uReflK>.5){vec3 pp=vP;if(uMirS>.5)pp.y=2.*uMirY-vP.y;vec4 q=uReflM*vec4(pp,1.),r4;vec2 u=q.xy/q.w+N.xz*vec2(.05,.10);float sp=ro*.10+.004,l=ro*6.;r4=textureLod(uRefl,u,l*.6)*.34;r4+=textureLod(uRefl,u+vec2(0.,sp),l)*.22+textureLod(uRefl,u-vec2(0.,sp),l)*.22+textureLod(uRefl,u+vec2(0.,sp*2.4),l+.6)*.11+textureLod(uRefl,u-vec2(0.,sp*2.4),l+.6)*.11;rc=r4.rgb;if(uMirS>.5)rc+=max(1.-r4.a,0.)*textureLod(uEnv,normalize(vec3(R.x,abs(R.y)+.02,R.z)),ro*5.).rgb;}
else rc=textureLod(uEnv,normalize(vec3(R.x,abs(R.y)+.02,R.z)),ro*5.).rgb;Lo=Lo*(1.-f*wet)+rc*f*wet;}
#endif
if(!(Lo.x>=0.&&Lo.y>=0.&&Lo.z>=0.))Lo=vec3(0.);
gl_FragColor=vec4(fogIt(min(Lo,vec3(60.)),vP,D,V),oA);}`;
/* 細かいざらつき（コンクリートなど、単色の物にも質感をつける） */
const DETAIL=`vec3 an=abs(Ng);vec2 du=an.y>.6?vP.xz:an.x>an.z?vP.zy:vP.xy;float d1=texture2D(uDet,du*.55).r,d2=texture2D(uNoise,du*.021).r,d3=texture2D(uNoise,vec2(du.x*.9,du.y*.05)).r;
alb*=(.62+.76*d1)*(.80+.4*d2)*(an.y>.6?1.:.90+.2*d3);ro=clamp(.72+.3*d1,.3,1.);`;
const SURF={
solid:DETAIL+`alb*=mix(.72,1.,smoothstep(0.,.9,vP.y));em=vC*vE*mix(.0,
#ifdef LAND
.75
#else
.9
#endif
,uNight);`,
prop:`float d2=texture2D(uNoise,vP.xz*.31+vP.y*.23).r;alb*=.82+.36*d2;ro=.42+.3*d2;me=.0;ao=mix(.6,1.,smoothstep(0.,.5,vP.y));em=vC*vE*mix(.35,5.,uNight);
if(vM>1.5){/* ちょうちん：中の電球に近い所ほど明るく、ふちと骨は暗い */float q=vM<2.5?vU.y*11.:vU.x*14.,w=fwidth(q),e=abs(fract(q)-.5)*2.,ln=smoothstep(.80-w*1.5,1.-w*.5,e)*clamp(1.5-w*1.4,0.,1.),f=max(dot(Ng,V),0.),t=vU.y*2.-1.,hot=pow(f,2.2)*exp(-t*t*2.6);
alb*=1.-.5*ln;ro=.6;em=mix(vec3(.80,.040,.010)*(.30+.70*f),vec3(1.30,.27,.045),hot)*(1.-.60*ln)*vE*mix(.12,2.1,uNight);}`,
facade:`vec4 A=texture2D(tA,vU),Bb=texture2D(tB,vU);alb=g2l(A.rgb)*vC;ro=A.a;vec2 nn=(Bb.rg*2.-1.)*1.05;gM=smoothstep(.35,.65,Bb.a);
vec3 Tn=normalize(cross(vec3(0.,1.,0.),Ng));N=normalize(Tn*nn.x+vec3(0.,1.,0.)*nn.y+Ng*sqrt(max(.05,1.-dot(nn,nn))));
float dt=texture2D(uDet,vec2(dot(vP,Tn),vP.y)*.6).r,lo=texture2D(uNoise,vec2(dot(vP,Tn)*.02,vP.y*.031)+vM).r;alb*=mix(1.,(.66+.68*dt),.65*(1.-gM))*(.78+.44*lo);alb*=mix(.66,1.,smoothstep(0.,2.2,vP.y+lo));
#ifndef FAST
if(uPass<.5&&D<90.&&gM<.5){vec3 S=vec3(dot(uSunD,Tn),uSunD.y,dot(uSunD,Ng));if(S.z>.02){float h=Bb.b;vec2 st=S.xy/S.z*.6/12.8;float o=0.;for(int i=1;i<=5;i++){float t=float(i)*.075;float hh=texture2D(tB,vU+st*t).b;o=max(o,(hh-h-t)*9.);}sN=1.-clamp(o,0.,1.);}}
#endif
if(gM>.01){vec2 cu=vU*vec2(CELLS,4.);vec2 id=floor(cu),f=fract(cu);float s=h21(id+floor(vM*97.)),s2=h11(s*91.7+3.),s3=h11(s*37.1+7.);
vec3 rd=vec3(dot(-V,Tn),-V.y,max(dot(-V,-Ng),.05)),sz=vec3(12.8/CELLS,3.2,3.4+2.*s2),r0=vec3(f*sz.xy,0.),iv=1./(rd+vec3(1e-4)),t3=max(-r0*iv,(sz-r0)*iv);float t=min(min(t3.x,t3.y),t3.z);vec3 q=(r0+rd*t)/sz;
vec3 wl=mix(vec3(.62,.58,.50),mix(vec3(.45,.50,.52),vec3(.66,.60,.52),s3),s2);vec3 c=wl;float zc=q.z;
if(t==t3.y){c=rd.y>0.?vec3(.78):vec3(.24,.17,.11);}
else if(t==t3.z){vec2 w=q.xy;if(s3<.4){vec2 g=vec2(fract(w.x*3.),fract(w.y*5.));if(w.y<.72){c=mix(vec3(.17,.11,.07),.15+.6*vec3(h21(floor(w*vec2(26.,5.))+id),h21(floor(w*vec2(26.,5.))+id+3.),h21(floor(w*vec2(26.,5.))+id+7.)),step(.12,g.y)*step(.05,g.x));}}else if(s3<.7){if(abs(w.x-.5)<.2&&abs(w.y-.58)<.13)c=vec3(.12,.2,.28)+.2*h21(floor(w*20.));if(w.y<.28&&abs(w.x-.5)<.38)c=vec3(.20,.16,.15)*(.6+.6*s);}else{if(w.x>.62&&w.x<.86&&w.y<.66)c=vec3(.30,.19,.11);}}
float lit=step(1.-uLit*(.35+.65*h11(s2*51.)),s)*step(.001,uLit);vec3 lc=s2<LCOOL?vec3(.82,.93,1.):mix(vec3(1.,.66,.36),vec3(1.,.82,.6),s3);
float ao2=smoothstep(0.,.22,min(min(q.x,1.-q.x)+.05,min(q.y,1.-q.y)+.05))*.5+.5;
vec3 day=shI(Ng)*.10*skyVis(vP,Ng)*exp(-zc*2.1);gC=c*ao2*day*.8;
if(lit>.5){float dl=length((q-vec3(.5,.96,.5))*sz);vec3 L=lc*(4.2+3.6*s3)/(.8+dl*dl*.55);gC+=c*ao2*L*(.55+.45*uNight);if(rd.y>0.&&t==t3.y&&length((q.xz-.5)*vec2(1.,1.6))<.16)gC+=lc*5.;}
float cw=s3<.62?.10+.22*h11(s*17.):0.,cu2=min(f.x,1.-f.x);float bl=(s3>.78)?step(1.-(.2+.6*h11(s*7.)),f.y):0.;if(cu2<cw||bl>.5){float fo=bl>.5?.75+.25*sin(f.y*170.):.72+.28*sin(f.x*110.+s*9.);vec3 k=mix(vec3(.72,.68,.60),vec3(.56,.60,.62),s2)*fo;gC=k*(shI(Ng)*.11*skyVis(vP,Ng)+uSunC*max(dot(Ng,uSunD),0.)*.02)+k*lc*lit*(.9+.6*uNight);}
gF=GF;vec2 wv=(vec2(h21(id*1.7+floor(f*2.)),h21(id*2.3+floor(f*2.)+5.))-.5)*.022;N=normalize(Ng+Tn*wv.x+vec3(0.,wv.y,0.));}
#ifdef FLOOD
{float up=clamp(.62-N.y*.9,.12,1.5),y=vP.y,l=1.5*exp(-y*.16)+.85*exp(-abs(fract(y/12.8-.02)*12.8)*.30)*step(3.,y)+.30;em+=alb*mix(vec3(1.,.60,.27),vec3(1.,.74,.45),smoothstep(6.,26.,y))*l*up*(1.-gM)*uNight*uNight*1.75;}
#endif
`,
shop:`vec3 Tn=normalize(cross(vec3(0.,1.,0.),Ng));float W=max(abs(vM),1.);ro=.5;vec2 zB=vec2(textureSize(tB,0)),zC=vec2(textureSize(tC,0));   // 店の中の絵は、横の幅が同じなら、段の数がちがってもよい

if(vE<-900.){   // 日よけの布
float s=vM>0.?smoothstep(.23,.25,abs(fract(vU.x/.42)-.5)):0.;alb=mix(vC,vec3(.80,.75,.64),s)*(.93+.07*sin(vU.x*14.96));ro=.92;spK=.4;trans=vE<-2001.5?0.:.35;float u=vE<-2001.5?1.:vE<-2000.5?.55:.16;em=alb*vec3(1.,.76,.48)*uNight*u*.8;}
else if(vE<0.){   // 看板
float q0=floor(-vE)-1.,ty=floor(q0/64.);q0-=ty*64.;float wS=min(5.3333,W-.2),u=clamp((vU.x-W*.5)/wS+.5,.014,.986);vec2 g1=vec2(.25/wS,.046875);
alb=g2l(textureGrad(tA,vec2((mod(q0,4.)+u)*.25,1.-(floor(q0/4.)+1.-clamp(vU.y,.03,.97))*.046875),dFdx(vU)*g1,dFdy(vU)*g1).rgb);ro=ty<.5?.25:.55;
float lu=dot(alb,vec3(.3,.6,.1)),sp=W/max(1.,floor(W/1.9+.5)),lx=(fract(vU.x/sp)-.5)*sp,dt=1.-vU.y;
em=ty<.5?alb*(1.35+.25*cos(vU.x*4.)):ty<1.5?alb*vec3(1.,.77,.48)*(.12+3.*exp(-lx*lx*2.4/(.30+dt))/(1.+3.6*dt*dt)):alb*(smoothstep(.10,.45,lu)*2.6+.25);em*=uNight;
alb*=.86+.24*texture2D(uDet,vU*vec2(.35,.5)).r;}
else{   // 窓とドア
float q0=floor(vE)-1.,sd=floor(fract(vE)*64.),st=floor(q0/32.),rm=q0-st*32.,n=max(1.,floor(W/1.95+.5)),bx=clamp(vU.x/W,0.,.99999)*n,bi=floor(bx),h=h21(vec2(bi*3.7+sd*1.31,rm+sd*.77)),dr=floor(h11(sd*.37+.13)*n);
float c=bi==dr?(st==1.&&rm<.5?3.:2.):st==1.?step(.5,h):h<.24?3.:h<.55?1.:0.,ci=st*4.+c;vec2 g1=vec2(n/W/8.,404./3./2048.);
vec4 A=st>5.5?vec4(0.):textureGrad(tA,vec2((mod(ci,8.)+clamp(bx-bi,.004,.996))/8.,(1212.-(floor(ci/8.)+1.-clamp(vU.y/3.,.004,.996))*404.)/2048.),dFdx(vU)*g1,dFdy(vU)*g1);
vec3 a0=A.rgb/max(A.a,.03);float mx=max(a0.r,max(a0.g,a0.b));alb=g2l(a0)*mix(vC,vec3(1.),smoothstep(.05,.14,mx-min(a0.r,min(a0.g,a0.b))));gM=1.-A.a;ao=mix(.6,1.,smoothstep(0.,.5,vU.y));
if(gM>.01){   // ガラスの向こうの部屋。実物の大きさのまま、7.2m ごとにくり返す
vec3 rd=vec3(dot(-V,Tn),-V.y,max(dot(-V,-Ng),.04)),r0=vec3(vU.x,vU.y,0.),sz=vec3(W,3.,5.4),iv=1./(rd+vec3(1e-4)),t3=max(-r0*iv,(sz-r0)*iv);float t=min(min(t3.x,t3.y),t3.z),an=length(dFdx(V))+1e-5;vec3 p=r0+rd*t;
float xm=t==t3.x?(rd.x>0.?.999:.001):fract((p.x-W*.5)/7.2+.5),s=7./(7.+p.z);vec2 u=.5+(vec2(xm,p.y/3.)-.5)*s,rc=vec2(mod(rm,2.),floor(rm/2.));
vec3 k=g2l(textureLod(tB,vec2((rc.x+clamp(u.x,.003,.997))*.5,1.-(rc.y*455.+14.+(1.-clamp(u.y,.004,.996))*427.)*zB.x/(zB.y*2048.)),log2(max(zB.x*.0694*s*(D+t)*an,1.))-.3).rgb);
float tf=1.6/rd.z;if(tf<t){vec3 pf=r0+rd*tf;vec2 uf=vec2(fract((pf.x-W*.5)/7.2+.5),pf.y/3.);rc=vec2(mod(rm,3.),floor(rm/3.));vec4 F=textureLod(tC,vec2((rc.x*682.+3.+uf.x*676.)/2048.,1.-(rc.y*341.+30.+(1.-uf.y)*282.)*zC.x/(zC.y*2048.)),log2(max(zC.x*.0459*(D+tf)*an,1.))-.3);k=k*(1.-F.a)+g2l(F.rgb/max(F.a,.03))*F.a;}
k*=1.+1.5*smoothstep(.80,1.,min(k.r,min(k.g,k.b)));gC=k*vec3(.95,.98,.96)*mix(1.4,2.5,uNight);gF=.075;if(st>5.5){gF=-1.;gC*=mix(.40,1.,smoothstep(0.,.75,2.75-vU.y))*mix(vec3(1.35),vec3(.52,.41,.29),uNight);}}}   // st=6：ガラスのない店（バルカの市場）
`,
sign:`vec4 A=texture2D(tA,vU);alb=g2l(A.rgb);ro=.35;em=alb*mix(.0,2.6,smoothstep(.15,1.,uNight));em*=vC;alb*=.8;`,
ground:`
#ifdef DECAL
if(texture2D(tC,vU).a<.45)discard;
#endif
#ifdef ROAD
vec2 fU=fwidth(vU),dWx=dFdx(vP.xz),dWy=dFdy(vP.xz);
#endif
vec2 w=vP.xz;float n1=texture2D(uNoise,w*.013).r,n2=texture2D(uNoise,w*.057+.37).r,n3=texture2D(uNoise,w*.0037+.7).r;
vec2 u=w*SCL;vec3 c1=g2l(texture2D(tA,u).rgb),c2=g2l(texture2D(tA,mat2(.8,.6,-.6,.8)*u*.61+.31).rgb);float mx=smoothstep(.42,.6,n2);
#ifdef PATTERN
mx=0.;
#endif
alb=mix(c1,c2,mx)*vC;vec4 b=texture2D(tB,u);vec2 nn=(b.rg*2.-1.)*NK*exp(-D*.018);alb*=(.74+.52*n1)*(.86+.28*n3);ro=ROU-.12*n2;
#ifdef LOT
{vec2 z9=vec2(13.,11.),c9=floor(w/z9),f9=w-c9*z9,k9=w/vec2(2.4,1.9),j9=(.5-abs(fract(k9)-.5))*vec2(2.4,1.9),fw=fwidth(w);float h9=h21(c9*.37+1.7),e9=max(fw.x,fw.y)+.002,s9=1.-smoothstep(.006,.012+e9,min(j9.x,j9.y)),d9=min(min(f9.x,z9.x-f9.x),min(f9.y,z9.y-f9.y));   // 区画ごとに、コンクリート・古い舗装・砂利
vec3 as=g2l(texture2D(tC,w*.263).rgb)*vC*(.78+.5*n1),co=alb*.46*(.86+.24*h21(floor(k9)*.71))*(1.-.6*s9*clamp(.02/e9,0.,1.));alb=h9<.46?as*1.25:h9<.84?co:as*vec3(2.5,2.3,2.0);alb*=1.-.35*(1.-smoothstep(.03,.05+e9,d9));}
#endif
#ifdef ROAD
if(vM>0.){float o=vU.x,hw=vM;float lw=hw>6.2?hw*.5:hw>2.6?hw:hw*2.;float lc=abs(mod(abs(o),lw)-lw*.5);float tr=exp(-pow((lc-.78)*2.6,2.));float ed=smoothstep(hw-1.1,hw,abs(o));alb*=1.-.20*tr*(.5+n1)-.10*exp(-lc*lc*3.);alb=mix(alb,vec3(.085,.075,.062),ed*.55*(.35+n1));ro-=tr*.10;}
#ifdef STAIN
if(vM>0.){float o=vU.x,s=vU.y,a=abs(o),q1=texture2D(uNoise,vec2(s*.021,o*.09)).r,q2=texture2D(uNoise,vec2(s*.16+.3,o*.035)).r,q3=texture2D(uDet,vec2(s*.21,o*.5)).r;float st=(1.-smoothstep(.25,2.1+q1*2.2,a))*(.30+.95*q2)*(.6+.55*q1);st=max(st,.55*smoothstep(.52,.70,q2)*(1.-smoothstep(2.2,3.9,a)));
alb=mix(alb,(alb*1.1+.045)*vec3(1.52,.70,.40),clamp(st*1.05*(.7+.5*q3),0.,.9));float pp=1.-smoothstep(.155,.18,a);if(pp>0.){alb=mix(alb,vec3(.23,.155,.105)*(.75+.5*q3),pp*.85);vec2 z=vec2(o,(fract(s/1.4)-.5)*1.4);float rz=length(z);alb=mix(alb,vec3(.055,.045,.04),1.-smoothstep(.045,.065,rz));if(rz<.05){ro=.35;}}}
#endif
if(vE<.4){float pa=texture2D(uNoise,floor(w*.11)*.37+.1).r;vec2 pf=fract(w*.11);if(pa>.60&&min(min(pf.x,1.-pf.x),min(pf.y,1.-pf.y))>.12)alb*=.74;}
else if(vM>0.&&uPass<.5&&D<110.){   // うめもどした跡・つぎ目・ひび止めの黒い線・コンクリートの溝（vE の種類は 3d_street.js の KERB）
float o=vU.x,s=vU.y,hw=floor(vM*20.+.5)*.05,ek=floor(vE*2.+.25)*.5,ao_=abs(o),sd=step(0.,o),fo=fU.x+.002,fs=fU.y+.002,fd=1.-smoothstep(60.,110.,D),ty=floor(ek),gw=ty<1.5?.38:ty<3.5?.5:0.;if(ek-ty>.2)gw=0.;
if(ty<4.5){vec4 rt=ty<1.5?vec4(.44,.30,.35,17.):ty<2.5?vec4(.26,.85,.75,11.):ty<3.5?vec4(.20,.40,.55,15.):vec4(.58,.38,.30,14.);
float cl=floor((s+sd*7.3)/13.),h=h21(vec2(cl*1.31+hw,sd*3.7+ty)),h2=h21(vec2(cl*2.17+.7,sd+hw*1.9));
if(h<rt.x){float l=2.2+6.5*h21(vec2(h*91.,2.)),wd=.8+1.2*h21(vec2(h2*53.,4.)),b0=.45+max(hw-gw-.7-wd,0.)*h21(vec2(h*17.,7.));vec2 q=abs(vec2(s+sd*7.3-cl*13.-1.2-l*.5-h2*3.,ao_-b0-wd*.5))-vec2(l,wd)*.5;float d=max(q.x,q.y),f=max(fo,fs),dk=step(h21(vec2(h2,h)*31.),.62);
alb*=mix(1.,mix(1.17,.66,dk),(1.-smoothstep(-f,f,d))*fd);alb=mix(alb,vec3(.020,.020,.022),(1.-smoothstep(.014,.022+f,abs(d)))*clamp(.045/f,0.,1.)*fd*.8);}
float q1=textureLod(uNoise,vec2(s*.031,.17+sd*.43),0.).r,ln=hw>6.2?hw*.5:hw*.93,c2=floor(s/rt.w),h3=h11(c2*.713+hw*3.1);
float jd=min(ao_+(q1-.5)*.10,abs(ao_-ln+(q1-.5)*.22)),jw=.012+.018*q1;alb=mix(alb,vec3(.022),(1.-smoothstep(jw,jw+.008+fo,jd))*clamp(.036/fo,0.,1.)*fd*rt.z*smoothstep(.44,.56,textureLod(uNoise,vec2(s*.011+hw,.6),0.).r));   // 舗装のつぎ目
if(h3<rt.y){float q2=textureLod(uNoise,vec2(o*.043+c2*.37,c2*.19),0.).r,q3=textureLod(uNoise,vec2(o*.21,c2*.31),0.).r,y=abs(s-(c2+.25+.5*h11(c2*.37))*rt.w-(q2-.5)*2.6-(q3-.5)*.35),wl=.022+.030*q3,k=(1.-smoothstep(wl,wl+.010+fs,y))*clamp(.07/fs,0.,1.)*fd*smoothstep(-.1,.35,sin(o*.9+c2*2.)+.75);alb=mix(alb,vec3(.017,.017,.019),k*.88);ro=mix(ro,.95,k*.9);}   // ひび止め
float gx=hw-ao_;if(gx<gw+.02){float jl=ty<1.5?.6:ty<2.5?3.05:.5,js=(.5-abs(fract(s/jl)-.5))*jl;vec3 gc=vec3(.335,.325,.305)*(.55+.80*textureGrad(uDet,w*.55,dWx*.55,dWy*.55).r)*(.88+.24*h11(floor(s/jl)*.173+sd*7.));gc*=1.-.62*(1.-smoothstep(.003,.005+fs,js))*clamp(.012/fs,0.,1.);gc*=mix(.50,1.,smoothstep(0.,.17+.10*q1,gx))*(.78+.40*n1);
alb=mix(alb,gc,1.-smoothstep(gw-.004-fo*.5,gw+.004+fo*.5,gx));alb*=1.-.60*(1.-smoothstep(.004,.008+fo,abs(gx-gw)))*clamp(.02/fo,0.,1.);}
}else{float j=abs(fract(s/26.)-.5)*26.;j=13.-j;alb*=1.-.8*(1.-smoothstep(.045,.055+fs,j))*clamp(.09/fs,0.,1.);alb=mix(alb,vec3(.20,.195,.19),(smoothstep(.05,.056,j)-smoothstep(.13,.136+fs,j))*clamp(.12/fs,0.,1.)*.9);}   // 橋のつぎ目
}
#endif
#ifdef MARKING
{vec2 r=w*.27;float g=texture2D(uDet,w*.9).r*.6+texture2D(uNoise,w*.33).r*.55;float wr=smoothstep(.30,.50,g+.12);vec3 as=c1*vec3(1.);alb=mix(as,vC*.86*(.72+.4*n1)*(.8+.35*texture2D(uDet,w*.7).r),wr*.93);ro=mix(ro,.55,wr);}
#endif
float pud=smoothstep(.50,.66,n2*.62+n1*.42+(vM>0.?smoothstep(vM-1.6,vM-.1,abs(vU.x))*.14:0.))*uWet*PUD;float damp=clamp(uWet*DMP*(.55+n1*.6),0.,1.);
alb*=mix(1.,.56,max(pud,damp*.8));ro=mix(ro,.36,damp);ro=mix(ro,.035,pud);nn*=1.-pud*.96;wet=max(pud,damp*.62);spK=1.-wet;N=normalize(vec3(nn.x,1.,nn.y));
#ifdef SLOPE
N=normalize(N+(Ng-vec3(0.,1.,0.))*1.1);
#endif
#ifdef GRASS
alb*=mix(vec3(1.02,.90,.66),vec3(.66,.74,.64),smoothstep(.3,.7,n3*.6+n1*.4))*(.78+.5*texture2D(uDet,w*.35).r);
#endif`,
car:`float id=floor(vM+.5);if(vM>1.1&&vM<1.4&&length(vU)<uArch)discard;ao=clamp(.35+vL.y*1.5,.42,1.);ao*=mix(.72,1.,clamp(Ng.y*.5+.7,0.,1.));if(vU.y<-.5)ao=vU.x;
if(id==1.){ro=.34;me=.25;cc=1.;
#ifdef CAR
if(vE>.5)alb=mix(vec3(.012,.165,.240),vec3(.78,.72,.58),smoothstep(-.6,.6,(vL.y-.800)/max(fwidth(vL.y),.002)));   // 2色のタクシー
#endif
float fl=h21(floor(vL.xy*260.)+floor(vL.z*260.));alb*=.97+.06*fl;}
else if(id==2.){ro=.05;gM=1.;gF=.06;vec3 up=vec3(0.,1.,0.),Lw=shI(up)*.17*skyVis(vP,up)+lampL(vP,up)*.4;
#ifdef CAR
if(vE>.5&&uPass<.5&&D<60.){float ty=floor(vE+.5);gC=cabin(vL,normalize(vLD),-V,Lw,vC,vU,ty==4.?1.+uHero.x:ty);}else
#endif
gC=vec3(.02,.024,.028)*Lw;}
else if(id==3.){ro=.92;}
else if(id==4.){ro=.18;me=1.;}
else if(id==5.){ro=.5;}
else if(id==6.){ro=.08;cc=1.;em=vC*vE*mix(.35,7.,max(uNight,.0));}
#ifdef CAR
else if(id==9.){alb=g2l(texture2D(tA,vU).rgb);ro=.30;me=.35;}
else if(id==8.){vec4 A=texture2D(tA,vU);float am=clamp(A.a*2.-1.,0.,1.),of=step(39.,vE),e0=vE-40.*of,bl=step(19.,e0),br=step(9.,e0-20.*bl),ty=e0-20.*bl-10.*br;if(ty>2.5&&ty<4.5){br=uHero.y;of=1.-uHero.x;ty=ty>3.5?1.:2.;}am*=1.-of;   // 灯火の絵。ty 0=光らない 1=前 2=後ろ 3=自分の車の後ろ 4=自分の車の前 5=屋根の表示灯
alb=g2l(A.rgb)*vC;ro=.07;cc=1.;
if(ty>4.5)em=alb*am*uNight*2.6;else if(ty>1.5)em=vec3(1.,.030,.018)*(.12+alb.r)*am*(uNight*1.1+br*mix(3.2,5.,uNight));else if(ty>.5){alb*=.72;em=vec3(1.,.95,.86)*(.25+alb)*am*mix(.05+.9*smoothstep(.86,.97,am),13.,uNight);}else{ro=.35;cc=0.;spK=.6;}
if(bl>.5&&ty>.5&&fract(uTime*1.45)<.55){float q=max(alb.r,.001);em+=vec3(1.,.36,.03)*smoothstep(.02,.30,alb.r)*smoothstep(.16,.30,alb.g/q)*(1.-smoothstep(.22,.42,alb.b/q))*26.;}}
#endif
else{ro=.6;em=vC*vE*mix(.2,5.,uNight);}`,
leaf:`if(vM>.5){vec4 A=texture2D(tA,vU);vec2 ux=dFdx(vU),uy=dFdy(vU);float ld=max(0.,.5*log2(max(dot(ux,ux),dot(uy,uy))*1048576.+1e-6)),al=A.a*(1.+ld*.17);vec3 px=dFdx(vP),py=dFdy(vP);al*=smoothstep(.06,.34,abs(dot(normalize(cross(px,py)),V)));   // 真横から見た札は消す
if(uA2C>.5&&uPass<.5){al=clamp((al-.42)/max(fwidth(al)*.8,.02)+.5,0.,1.);if(al<.06)discard;oA=al;}else if(al<.45)discard;
alb=g2l(A.rgb)*vC;ro=.6;trans=.9;ao=vE;spK=.16;
vec2 nt=(texture2D(tB,vU).rg*2.-1.)*(1.-smoothstep(1.5,4.5,ld)*.7);float dt=sign(ux.x*uy.y-uy.x*ux.y);vec3 Tt=(px*uy.y-py*ux.y)*dt,Bt=(py*ux.x-px*uy.x)*dt;
N=normalize(Ng*.8+(Tt/max(length(Tt),1e-9)*nt.x+Bt/max(length(Bt),1e-9)*nt.y)*.85);}
else if(vE>.5){vec3 b=texture2D(tC,vU).rgb;float h=dot(b,vec3(.33));vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,Ng),r2=cross(Ng,px);float dt=dot(px,r1);N=normalize(abs(dt)*Ng-sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)*.05*exp(-D*.06)+Ng*1e-9);alb=g2l(b)*vC*1.05;ro=.9;ao=mix(.55,1.,vC.g);spK=.4;}
else{float d=texture2D(uDet,vec2(atan(vL.z,vL.x)*.8,vL.y*.7)).r;alb*=.5+.95*d;ro=.95;ao=.8;}`,
/* 兵士と銃：vM=1服 2装備 3黒い布 4かたいプラスチック 5ゴーグル 6肌 7金属。vF=消えていく進み */
gear:`float id=floor(vM+.5),d1=texture2D(uDet,vec2(vL.x+vL.z*.7,vL.y+vL.z*.2)*2.6).r;
#ifdef FIG
float n0=texture2D(uNoise,vec2(vL.x+vL.z*.8,vL.y)*1.15).r,n1=texture2D(uNoise,vec2(vL.z-vL.x*.7,vL.y)*1.9+.37).r;
if(vF>0.){float e=n1*.5+n0*.35+.30*(1.-vL.y*.5),c=vF*1.18-.10;if(e<c)discard;em=vec3(.55,.85,1.)*mix(22.,5.,uNight)*(1.-smoothstep(c,c+.10,e));}
if(id==1.)alb=mix(alb,mix(vec3(.050,.048,.044),alb,.14),1.-smoothstep(.93,.95,vL.y));/* ズボンは暗い色 */if(id==1.||id==2.){float k=id==1.?1.:.6;alb*=mix(1.,.50,smoothstep(.485,.515,n0)*k);alb*=mix(1.,1.45,smoothstep(.555,.585,n1)*k);}
ao=.55+.45*smoothstep(0.,1.0,vL.y);{float r=1.-clamp(dot(Ng,V),0.,1.);em+=(vec3(.40,.52,.80)*r*r*r*.10+alb*.05)*uNight;}/* 夜でも形がわかるように、ふちを少し明るくする */
#endif
alb*=.70+.60*d1;spK=.8;if(id<=3.){ro=.86;spK=.5;}else if(id==4.){ro=.42+.2*d1;}else if(id==5.){ro=.06;cc=1.;}else if(id==6.){ro=.6;}else{ro=.30+.22*d1;me=.65;}if(vE>0.)em+=vC*vE*mix(.4,3.,uNight);`,
ped:`vec4 A=texture2D(tA,vU);if(A.a<.4)discard;alb=g2l(A.rgb)*vC;ro=.78;ao=.55+.45*smoothstep(0.,1.2,vL.y);spK=.6;`
};
/* 雪の積もりかた（種類ごと）。k=おおわれた割合、sa=雪の色、sn=雪の面の向き、th=厚み(m) */
const SNF=(()=>{const T1=(p,s='.23')=>`vec4 t=texture2D(uSnT,(${p})*${s});`,BP='sn=normalize(Ng+vec3(t.r*2.-1.,0.,t.g*2.-1.)*.42*exp(-D*.012));',
  DR='{float h=.17+.30*max(0.,t.b-.36);k=max(k,(1.-smoothstep(h-.03,h+.03,vP.y))*step(-.02,vP.y)*(1.-smoothstep(.3,.6,abs(Ng.y))));}',   // 壁の根元にたまった雪
  top=(a,b,n)=>`k=smoothstep(${a},${b},Ng.y+(t.b-.5)*${n});`;
 return{
 solid:T1('vL.xz+vL.y*.31')+BP+top('.32','.70','.5')+DR,
 prop:T1('vL.xz+vL.y*.31','.31')+BP+top('.36','.74','.5')+DR+'th=.03;',
 facade:T1('vec2(dot(vP,Tn),vP.y)')+BP+'k=smoothstep(.30,.62,Bb.g*2.-1.+(t.b-.5)*.4)*(1.-gM)*(1.-smoothstep(60.,160.,D));'+DR+'th=.02;',
 shop:T1('vP.xz')+DR+'k*=1.-gM;th=.02;',
 roof:T1('vP.xz','.21')+`float q=texture2D(uNoise,vP.xz*.043).r;sn=normalize(mix(Ng,N,.16)+vec3(t.r*2.-1.,0.,t.g*2.-1.)*.30);k=smoothstep(.26,.36,q*.55+t.b*.45)*smoothstep(.02,.34,vU.y+(t.b-.5)*.6)*smoothstep(.2,.5,Ng.y);th=.09;`,
 hedge:T1('vec2(vP.x+vP.z,vP.y)','.5')+BP+'k=max(smoothstep(.22,.70,Ng.y*.95+(ao-.55)*.9+(t.b-.5)*.35),smoothstep(0.,.35,vP.y-.95+(t.b-.5)*1.1)*.94);',   // 横から見ても、上のほうは雪をかぶっている
 vinyl:T1('vP.xz+vP.y*.4')+BP+'k=smoothstep(.62,.92,Ng.y+(t.b-.5)*.9)*.9;',
 rice:'alb=mix(alb,vec3(.40,.29,.15)*(.6+.8*h21(floor(vP.xz*7.))),sK);trans*=.3;',
 leaf:`vec3 o=normalize(vN);`+T1('vL.xz+vL.y*.7','.55')+`if(vM>.5){k=smoothstep(-.05,.62,o.y*.8+(t.b-.5)*1.5+(ao-.7)*.55)*.95;sn=normalize(o+vec3(t.r-.5,.25,t.g-.5));sa*=.72+.28*ao;alb*=mix(vec3(1.),vec3(.70,.70,.66),sK);}else k=smoothstep(.12,.6,Ng.y+(t.b-.5)*.7);th=.0;`,
 car:T1('vL.xz','.37')+BP+'float f=Ng.y+(t.b-.5)*.26;k=id==1.?smoothstep(.80,.93,f):id==2.?smoothstep(.955,.99,f):id==3.?0.:smoothstep(.90,.98,f)*.7;th=.02;',
 ped:T1('vL.xz','.9')+BP+'k=smoothstep(.55,.92,Ng.y+(t.b-.5)*.5)*.55;th=.0;',
 ground:`vec4 t=texture2D(uSnT,w*.21),t2=texture2D(uSnT,w*.047+.3);float q=t.b,pn=t2.b*.55+q*.45,g=0.;sn=normalize(Ng+vec3(t.r*2.-1.,0.,t.g*2.-1.)*.52*exp(-D*.010)+vec3(t2.r*2.-1.,0.,t2.g*2.-1.)*.24*exp(-D*.003));
#if defined(ROAD)||defined(MARKING)
float mr=min(length(vec2(w.y-775.,max(max(-165.-w.x,w.x-190.),0.))),length(vec2(w.x+20.,max(max(590.-w.y,w.y-775.),0.))))+(t2.b-.5)*1.1+(q-.5)*.35;   // 新潟の消雪パイプの道までの距離
#endif
#if defined(ROAD)
if(vM>0.){float hw=vM,a=abs(vU.x),m=hw>9.?1.5:0.,l2=(hw-m-.6)*.5,c1=m+.25+l2*.5,q1=texture2D(uNoise,vec2(vU.y*.021,vU.x*.16)).r,q2=texture2D(uNoise,vec2(vU.y*.11,vU.x*.7+.3)).r;
#ifdef STAIN
k=smoothstep(hw-1.05,hw-.45,a+(t2.b-.5)*1.1+(q-.5)*.35+(q1-.5)*.7);g=(1.-smoothstep(.5,1.,k))*.7;   // 消雪パイプの道：水でとけて、ふちにだけ残る
#else
float lc=hw>6.4?min(abs(a-c1),abs(a-c1-l2)):hw>2.6?abs(a-hw*.5-.1):a;lc+=(q1-.5)*.42;
float tr=1.-smoothstep(.17,.40,abs(lc-.77)+(q2-.5)*.22),ed=smoothstep(hw-.9,hw-.3,a+(q2-.5)*.7);
k=1.-tr*clamp(.55+1.1*(q1*.6+q2*.4-.3),0.,1.);k*=mix(1.,smoothstep(.27,.36,pn),.8);k=max(k,ed);g=(1.-ed)*(.10+.55*tr)*(.5+q2);
#endif
}else{k=smoothstep(.36,.52,pn);g=.32;}
#ifndef STAIN
{float mk=smoothstep(3.0,3.6,mr);k*=mk;g=max(g,(1.-smoothstep(.5,1.,mk))*.7);}   // 交差する道も、水でとけた所は雪がない
#endif
sa=mix(sa,vec3(.46,.455,.46),clamp(g,0.,1.));th=.07;
#elif defined(MARKING)
k=smoothstep(.34,.42,pn)*smoothstep(3.0,3.6,mr);sa=mix(sa,vec3(.46,.455,.46),.10);th=.03;   // 道の雪と同じ色にして、線だけが浮いて見えないようにする
#elif defined(GRASS)
k=1.-.75*smoothstep(.50,.72,b.b+(.44-pn)*1.1)*exp(-D*.03);   // 草の先が少しのぞく
#elif defined(PATTERN)
k=smoothstep(.28,.37,pn);sa=mix(sa,sa*.84,smoothstep(.58,.36,pn));
#else
k=smoothstep(.20,.29,pn);
#endif
k*=smoothstep(.22,.60,Ng.y+(q-.5)*.3);`}})();
let wht;
function mat(kind,maps=[],defs={},o={}){if(!wht){wht=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);wht.needsUpdate=true}
  const D={...defs};if(GQ.fast)D.FAST=1;
  const m=new T.ShaderMaterial({uniforms:{...U,tA:{value:maps[0]||wht},tB:{value:maps[1]||wht},tC:{value:maps[2]||wht},...(o.u||{})},defines:D,vertexColors:true,vertexShader:VERT,fragmentShader:FRAG(SURF[kind],SNOW&&!D.NOSN?SNF[kind]:'')});const{u,...r}=o;Object.assign(m,r);return m}

/* ---------- 影・空の見え方・街灯の光（街の中を移動したときだけ作り直す） ---------- */
const shCamS=new T.OrthographicCamera(-1,1,1,-1,1,2400),shCamD=new T.OrthographicCamera(-1,1,1,-1,1,300),topCam=new T.OrthographicCamera(-200,200,200,-200,1,400);
shCamS.layers.set(3);shCamD.layers.set(2);topCam.layers.set(4);
let depthM,depthLeaf,depthLeafB,depthPed,depthFig,shRTs,shRTd,topRT,visRT,lampRT,visM,lampMesh,lampScene,reg={x:1e9,z:1e9},regTime='';
const REG=420;
function makeDepthRT(w,h){const rt=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false,stencilBuffer:false});const d=new T.DepthTexture(w,h,T.UnsignedIntType);d.format=T.DepthFormat;d.minFilter=d.magFilter=T.LinearFilter;rt.depthTexture=d;return rt}
function setCompare(rt){const gl=renderer.getContext(),t=renderer.properties.get(rt.depthTexture).__webglTexture;if(!t)return;renderer.state.activeTexture(gl.TEXTURE0);renderer.state.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}
function initLight(leafT,leafT2){
  const dv=f=>`attribute float aTint;varying vec2 q;varying float k;${f?'attribute float iPh,aId;uniform highp sampler2D tPos;uniform vec4 uVat;':''}void main(){vec3 p=position;q=uv;k=aTint;${f?'float ff=iPh<-.5?uVat.z:floor(fract(iPh/6.28318)*uVat.z);p=texture2D(tPos,vec2((aId+.5)/uVat.x,(ff+.5)/uVat.y)).xyz;':''}
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
gl_Position=projectionMatrix*viewMatrix*m*vec4(p,1.);}`;
  depthM=new T.ShaderMaterial({vertexShader:dv(0),fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide});
  depthLeaf=new T.ShaderMaterial({uniforms:{t:{value:leafT}},vertexShader:dv(0),fragmentShader:'uniform sampler2D t;varying vec2 q;varying float k;void main(){if(k>.5&&texture2D(t,q).a<.14+.42*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))discard;gl_FragColor=vec4(1.);}',side:T.DoubleSide});depthLeafB=depthLeaf.clone();depthLeafB.uniforms.t.value=leafT2;
  depthFig=u=>new T.ShaderMaterial({uniforms:u,vertexShader:'attribute vec3 aB;attribute float iId;uniform highp sampler2D tBone;vec4 bn(float i){return texture2D(tBone,vec2((i+.5)/48.,(iId+.5)/24.));}void main(){float a=aB.x*3.,b=aB.y*3.;vec4 q=vec4(position,1.);vec3 p=vec3(dot(mix(bn(a),bn(b),aB.z),q),dot(mix(bn(a+1.),bn(b+1.),aB.z),q),dot(mix(bn(a+2.),bn(b+2.),aB.z),q));gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide});
  depthPed=pedU=>new T.ShaderMaterial({uniforms:pedU,vertexShader:dv(1),fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide});
  shRTs=makeDepthRT(GQ.shadow,GQ.shadow);shRTb=makeDepthRT(GQ.shadow,GQ.shadow);shRTd=makeDepthRT(GQ.dyn,GQ.dyn);topRT=makeDepthRT(512,512);topRT.depthTexture.minFilter=topRT.depthTexture.magFilter=T.NearestFilter;
  visRT=RT(512,512,{type:T.UnsignedByteType});lampRT=RT(512,512);visRTb=RT(512,512,{type:T.UnsignedByteType});lampRTb=RT(512,512);U.uVis.value=visRT.texture;U.uLamp.value=lampRT.texture;
  visM=PM(`uniform sampler2D t;void main(){vec4 h=vec4(.3,4.,12.,28.),s=vec4(0.);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058))));
for(int i=0;i<14;i++){float a=(float(i)+j)*.4488;vec2 d=vec2(cos(a),sin(a));vec4 mx=vec4(0.);for(int k=1;k<=11;k++){float r=1.1*pow(1.42,float(k));vec2 u=v+d*r/${REG}.;float H=(1.-texture2D(t,vec2(u.x,1.-u.y)).r)*399.+0.-20.;mx=max(mx,(vec4(H)-h)/r);}mx=max(mx,vec4(0.));s+=1./(1.+mx*mx);}gl_FragColor=s/14.;}`,{t:{value:topRT.depthTexture}});
  // 街灯の光を上から見た地図に足し込む
  const src=glows.map(a=>{const big=min(a[3],14),k=big*(a[1]>14?.10:1)*(a[1]<3?.4:1)*1.5;const m=(a[4]+a[5]+a[6])/3,q=.45,z=a[3]===7?k*.45:k;return[a[0],a[2],max(1.6,min(a[1],9)),min(26,7+big*2.2),lerp(a[4],m,q)*z,lerp(a[5],m,q)*z,lerp(a[6],m,q)*z]}).concat(pls.map(a=>{const m=(a[3]+a[4]+a[5])/3,q=.5,z=a[2]===1.5?4:8;return[a[0],a[1],4.5,a[2]*3+4,lerp(a[3],m,q)*z,lerp(a[4],m,q)*z,lerp(a[5],m,q)*z]})),n=src.length,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const P=new Float32Array(n*4),C=new Float32Array(n*3);
  src.forEach((a,i)=>{P.set(a.slice(0,4),i*4);C.set(a.slice(4),i*3)});g.setAttribute('p',new T.InstancedBufferAttribute(P,4));g.setAttribute('c',new T.InstancedBufferAttribute(C,3));g.instanceCount=n;
  lampMesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{r:U.uReg},transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,vertexShader:'attribute vec4 p;attribute vec3 c;uniform vec4 r;varying vec2 q;varying vec3 k;varying float h,R;void main(){q=position.xy;k=c;h=p.z;R=p.w;vec2 w=p.xy+position.xy*p.w;vec2 u=(w-r.xy)*r.z*2.;gl_Position=vec4(u,0.,1.);}',fragmentShader:'varying vec2 q;varying vec3 k;varying float h,R;void main(){float d=length(q);if(d>1.)discard;float m=d*R;gl_FragColor=vec4(k*h/pow(m*m+h*h,1.5)*h*.42*(1.-d*d)*(1.-d*d),1.);}'}));lampMesh.frustumCulled=false;lampScene=new T.Scene();lampScene.add(lampMesh)}
const stat=[];                       // 動かない影の持ち主
const swapDraw=(list,cam,rt,all=list,keep=false)=>{const s=[],hid=[];if(all!==list){const k=new Set(list);for(const o of all)if(!k.has(o)&&o.visible){o.visible=false;hid.push(o)}}for(const o of list){s.push(o.material,o.visible);o.material=o.userData.dm||depthM;o.visible=o.userData.on===undefined?true:o.userData.on}const ac=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(rt);if(!keep)renderer.clear();renderer.render(scene,cam);renderer.autoClear=ac;list.forEach((o,i)=>{o.material=s[i*2];o.visible=s[i*2+1]});for(const o of hid)o.visible=true};
function fitShadow(cam,x,y,z,R,hy,far){const d=U.uSunD.value,up=abs(d.y)>.98?V3(1,0,0):V3(0,1,0);cam.up.copy(up);cam.position.set(x+d.x*far*.5,y+d.y*far*.5,z+d.z*far*.5);cam.lookAt(x,y,z);const el=Math.asin(clamp(d.y,.02,1)),v=R*sin(el)+hy*cos(el);cam.left=-R;cam.right=R;cam.top=v+hy*.5*cos(el);cam.bottom=-v*.9;cam.near=1;cam.far=far;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);cam.matrixWorldInverse.copy(cam.matrixWorld).invert()}
/* 影・空の見え方・街灯の地図。走行中は裏で数コマに分けて作り、できたら差し替える（一瞬の重さを出さないため） */
let shRTb,visRTb,lampRTb,regJob=null;
function regBegin(x,z){const j={x:round(x/8)*8,z:round(z/8)*8,s:0};fitShadow(shCamS,j.x,0,j.z,REG*.46,46,2200);j.m=new T.Matrix4().multiplyMatrices(shCamS.projectionMatrix,shCamS.matrixWorldInverse);
  j.near=stat.filter(o=>{const s=o.userData.bs;return s&&hypot(s.x-j.x,s.z-j.z)-s.r<REG*(U.uSunD.value.y<.3?1.3:.8)});j.near.sort((a,b)=>triN(b)-triN(a));j.low=j.near.filter(o=>!o.userData.tree);
  topCam.position.set(j.x,380,j.z);topCam.up.set(0,0,-1);topCam.lookAt(j.x,0,j.z);topCam.left=-REG/2;topCam.right=REG/2;topCam.top=REG/2;topCam.bottom=-REG/2;topCam.near=1;topCam.far=400;topCam.updateProjectionMatrix();topCam.updateMatrixWorld(true);return j}
/* 面の多い順に配って、どのコマも同じくらいの重さにする */
const triN=o=>o.userData.tc||(o.userData.tc=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)),part=(L,i,n)=>n<2?L:L.filter((_,q)=>q%n===i);
function regStep(j,n,m){const s=j.s++;
  if(s<n){swapDraw(part(j.near,s,n),shCamS,shRTb,stat,s>0);return false}
  if(s<n+m){swapDraw(part(j.low,s-n,m),topCam,topRT,stat,s>n);return false}
  if(s===n+m){const r=U.uReg.value,o=r.clone();blit(visM,visRTb);r.set(j.x,j.z,1/REG,0);renderer.setRenderTarget(lampRTb);renderer.setClearColor(0,1);renderer.clear();renderer.render(lampScene,fsC);r.copy(o);return false}
  [shRTs,shRTb]=[shRTb,shRTs];[visRT,visRTb]=[visRTb,visRT];[lampRT,lampRTb]=[lampRTb,lampRT];setCompare(shRTs);
  U.uShS.value=shRTs.depthTexture;U.uShSM.value.copy(j.m);U.uShT.value.x=1/GQ.shadow;U.uShT.value.z=.35/2200;U.uVis.value=visRT.texture;U.uLamp.value=lampRT.texture;U.uReg.value.set(j.x,j.z,1/REG,0);reg.x=j.x;reg.z=j.z;return true}
function updateRegion(x,z,force){const key=timeIdx+'',d=hypot(x-reg.x,z-reg.z);
  if(force||regTime!==key||d>REG*.34){regJob=null;regTime=key;const j=regBegin(x,z);while(!regStep(j,1,1));return true}
  if(!regJob&&d>=REG*.17)regJob=regBegin(x,z);if(regJob&&regStep(regJob,8,4))regJob=null;return false}
const dynCast=[];
function updateDyn(x,z){fitShadow(shCamD,x,0,z,30,3,240);const s=60/GQ.dyn;pedLim(1);swapDraw(dynCast,shCamD,shRTd);pedLim(0);if(!shRTd.cmp){setCompare(shRTd);shRTd.cmp=1}U.uShD.value=shRTd.depthTexture;U.uShDM.value.multiplyMatrices(shCamD.projectionMatrix,shCamD.matrixWorldInverse);U.uShT.value.y=1/GQ.dyn;U.uShT.value.w=.06/240}

/* ---------- 映り込み：周囲360°（車やガラス用）と、路面の鏡 ---------- */
let envA,envB_,envCam,envI=0,envFace=0,reflRT,mirCam=new T.PerspectiveCamera();
mirCam.layers.set(1);
function initEnv(){const mk=()=>new T.WebGLCubeRenderTarget(GQ.env,{type:T.HalfFloatType,format:T.RGBAFormat,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});envA=mk();envB_=mk();envCam=new T.CubeCamera(.5,1500,envA);for(const c of envCam.children)c.layers.set(1);U.uEnv.value=envB_.texture}
const pedLim=n=>{for(const k of pedM)k.m.count=(n?k.n1:k.n2)|0};
function envStep(x,y,z,all){const gh=glowM&&glowM.uniforms.h,gv=gh&&gh.value;if(gh)gh.value=GQ.env;/* 光のにじみの大きさを、映り込み用の絵の大きさに合わせる */const n=all?6:1,hid=(GQ.fast?dynCast.concat(heroG,chunks.filter(c=>c.tree&&hypot(c.x-x,c.z-z)-c.r>100).map(c=>c.o)):[heroG]).filter(o=>o.visible);/* スマホでは、映り込みの中の遠い木をはぶく */for(const o of hid)o.visible=false;for(let i=0;i<n;i++){const rt=envI?envB_:envA,f=envFace;if(f===0){envCam.position.set(x,y,z);envCam.updateMatrixWorld(true)}const g=rt.texture.generateMipmaps;rt.texture.generateMipmaps=f===5;U.uPass.value=1;renderer.setRenderTarget(rt,f);renderer.render(scene,envCam.children[f]);rt.texture.generateMipmaps=true;U.uPass.value=0;envFace=(f+1)%6;if(envFace===0){U.uEnv.value=rt.texture;envI^=1}}for(const o of hid)o.visible=true;if(gh)gh.value=gv}
const _bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function drawMirror(){const c=camera,Y=U.uMirY.value;mirCam.matrixAutoUpdate=false;const m=new T.Matrix4().set(1,0,0,0,0,-1,0,2*Y,0,0,1,0,0,0,0,1);mirCam.matrixWorld.multiplyMatrices(m,c.matrixWorld);
  // 上下をひっくり返した分、画面の上下も入れ替えて面の表裏を保つ
  mirCam.matrixWorld.multiply(new T.Matrix4().makeScale(1,-1,1));mirCam.matrixWorldInverse.copy(mirCam.matrixWorld).invert();mirCam.projectionMatrix.copy(c.projectionMatrix);const pe=mirCam.projectionMatrix.elements;pe[9]*=-1;
  U.uReflM.value.copy(_bias).multiply(mirCam.projectionMatrix).multiply(mirCam.matrixWorldInverse);
  // 路面より下を切り取る
  const n=V3(0,1,0).transformDirection(mirCam.matrixWorldInverse),p=V3(0,Y,0).applyMatrix4(mirCam.matrixWorldInverse),q=V4(n.x,n.y,n.z,-p.dot(n)),s=V4((Math.sign(q.x)+pe[8])/pe[0],(Math.sign(q.y)+pe[9])/pe[5],-1,(1+pe[10])/pe[14]);q.multiplyScalar(2/q.dot(s));pe[2]=q.x;pe[6]=q.y;pe[10]=q.z+1;pe[14]=q.w;
  mirCam.projectionMatrixInverse.copy(mirCam.projectionMatrix).invert();mirCam.updateMatrixWorld=()=>{};U.uPass.value=1;U.uMir.value=U.uMirS.value;U.uRefl.value=null;pedLim(1);renderer.setRenderTarget(reflRT);renderer.render(scene,mirCam);pedLim(0);U.uPass.value=0;U.uMir.value=0;U.uRefl.value=reflRT.texture}

/* ---------- 仕上げ：陰り(AO)・光のにじみ・写真の色 ---------- */
let adA,adB,adN=0,mainRT,aoRT,aoRT2,ldrRT,bl=[],pm={},pw=0,ph=0;
function initPost(){const D=n=>({value:n});
  pm.ao=PM(`uniform sampler2D d;uniform mat4 pi;uniform vec2 px,fs;uniform float k;vec3 P(vec2 u){u=(floor(u*fs+.25)+.5)/fs;vec4 q=pi*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return q.xyz/q.w;}
void main(){float z=texture2D(d,v).r;if(z>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=P(v),a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,e=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
float R=1.1,r=min(R*k/-p.z,.22);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
for(int i=0;i<10;i++){float t=(float(i)+.5)/10.,an=float(i)*2.39996+j;vec2 u=v+vec2(cos(an),sin(an)*px.y/px.x)*r*t*t*1.0;vec3 w=P(u)-p;float dd=dot(w,w);s+=max(0.,dot(w,n)-.02-.0012*-p.z)/(dd+.05)*step(dd,R*R*4.);}
float ao=clamp(1.-s*.20,0.,1.);ao=mix(ao*ao,1.,smoothstep(45.,110.,-p.z));gl_FragColor=vec4(ao,-p.z/200.,0.,1.);}`,{d:D(null),pi:D(new T.Matrix4()),px:D(V2()),fs:D(V2()),k:D(1)});
  pm.aob=PM(`uniform sampler2D t;uniform vec2 s;void main(){vec2 c=texture2D(t,v).rg;float a=0.,w=0.;for(int i=-3;i<=3;i++){vec2 q=texture2D(t,v+s*float(i)).rg;float k=exp(-abs(q.g-c.g)*260.)*exp(-float(i*i)*.12);a+=q.r*k;w+=k;}gl_FragColor=vec4(a/w,c.g,0.,1.);}`,{t:D(null),s:D(V2())});
  pm.dn=PM(`uniform sampler2D t;uniform vec2 p;uniform float f;vec3 S(vec2 o){vec3 c=min(texture2D(t,v+o*p).rgb,vec3(40.));return f>.5?c/(1.+max(c.r,max(c.g,c.b))*.25):c;}
void main(){vec3 c=S(vec2(0.))*.25+(S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)))*.125+(S(vec2(-2.,0.))+S(vec2(2.,0.))+S(vec2(0.,-2.))+S(vec2(0.,2.)))*.0625;gl_FragColor=vec4(c,1.);}`,{t:D(null),p:D(V2()),f:D(0)});
  pm.up=PM(`uniform sampler2D t,b;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb)*2.+texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.);}`,{t:D(null),b:D(null),p:D(V2()),k:D(1)});
  pm.fin=PM(`uniform sampler2D t,b,o,dp,ad;uniform vec2 ae;uniform float ex,bk,ak,ti,vg,sat;uniform vec3 lf,gn,lv;uniform vec4 sun;uniform vec3 sc;
vec3 agx(vec3 c){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
c=A*c;c=clamp((log2(max(c,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 x=c,x2=x*x,x4=x2*x2;c=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,vec3(0.)),vec3(1.28));c=l*.0+mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,sat);c=B*c;return clamp(c,0.,1.);}
void main(){vec2 q=v-.5;vec3 c=texture2D(t,v).rgb;
#ifdef AO
float a=texture2D(o,v).r;float lm=max(c.r,max(c.g,c.b));c*=mix(1.,a,ak*(1.-smoothstep(1.5,5.,lm)));
#endif
#ifdef BLOOM
vec3 g=texture2D(b,v).rgb*.22;c=mix(c,g,bk);
if(sun.w>0.){vec2 d=(sun.xy-v)/14.;float s=0.,w=1.,h=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))));vec2 u=v+d*h;for(int i=0;i<13;i++){s+=step(.99999,texture2D(dp,u).r)*w;w*=.93;u+=d;}float m=1.-smoothstep(0.,.95,length((sun.xy-v)*vec2(sun.z,1.)));c+=sc*s*.075*m*m*sun.w;}
#endif
c*=ex*clamp(pow(ae.x/max(texture2D(ad,vec2(.5)).r,.002),ae.y),.36,1.7);c=agx(c);c=c*gn+lf*(1.-c);float vv=1.-dot(q,q)*vg;c*=vv;c=clamp((c-lv.x)*lv.y,0.,1.);c=mix(c,c*c*(3.-2.*c),lv.z);/* 写真のように、黒を黒く、白を白く */c+=(fract(sin(dot(gl_FragCoord.xy+ti,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,{t:D(null),b:D(null),o:D(null),dp:D(null),ad:D(null),ae:D(V2(.5,.6)),ex:D(1),bk:D(.08),ak:D(.9),ti:D(0),vg:D(.42),sat:D(1.22),lf:D(V3()),gn:D(V3(1,1,1)),lv:D(V3(0,1,0)),sun:D(V4()),sc:D(V3())});
  // 目が慣れるように、画面の明るさに合わせて露出を変える
  pm.ad=PM(`uniform sampler2D t,p;uniform float k;void main(){float s=0.,w=0.;for(int y=0;y<6;y++)for(int x=0;x<6;x++){vec2 u=(vec2(float(x),float(y))+.5)/6.;float q=1.2-length((u-vec2(.5,.45))*vec2(1.,1.3));vec3 c=texture2D(t,u).rgb;s+=log(dot(c,vec3(.3,.6,.1))+.002)*q;w+=q;}float l=exp(s/w);float o=texture2D(p,vec2(.5)).r;gl_FragColor=vec4(k>.99?l:mix(o,l,k),0.,0.,1.);}`,{t:D(null),p:D(null),k:D(1)});adA=RT(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});adB=RT(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  pm.fx=PM(`uniform sampler2D t;uniform vec2 p;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}void main(){vec3 m=texture2D(t,v).rgb,nw=texture2D(t,v+vec2(-1.,1.)*p).rgb,ne=texture2D(t,v+p).rgb,sw=texture2D(t,v-p).rgb,se=texture2D(t,v+vec2(1.,-1.)*p).rgb;float M=L(m),a=L(nw),b=L(ne),c=L(sw),d=L(se),lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));
vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078),i=1./(min(abs(g.x),abs(g.y))+r);g=clamp(g*i,-8.,8.)*p;vec3 A=.5*(texture2D(t,v+g*(1./3.-.5)).rgb+texture2D(t,v+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb);float l=L(B);vec3 o=(l<lo||l>hi)?A:B;if(hi-lo<.045)o=m;
vec3 bl=(nw+ne+sw+se)*.25;o+=clamp((m-bl)*.28,-.05,.05);gl_FragColor=vec4(clamp(o,0.,1.),1.);}`,{t:D(null),p:D(V2())})}
let msMax=-1;
function sizePost(w,h){w=max(2,w|0);h=max(2,h|0);if(w===pw&&h===ph&&mainRT&&mainRT.q===JSON.stringify(GQ))return;pw=w;ph=h;for(const r of[mainRT,aoRT,aoRT2,ldrRT,reflRT,...bl])r&&r.dispose();
  const o={type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,stencilBuffer:false,depthBuffer:true};const mk=n=>{const t=n>1&&T.WebGLMultisampleRenderTarget?new T.WebGLMultisampleRenderTarget(w,h,o):new T.WebGLRenderTarget(w,h,o);if(n>1)t.samples=n;t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);return t};
  // 機種によって使えるなめらかさ（MSAA）が違うので、確かめてから使う
  const gl=renderer.getContext();if(msMax<0){let a=null;try{a=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)}catch(e){}msMax=a&&a.length?max(...a):0}
  let ns=min(GQ.msaa,msMax);mainRT=mk(ns);if(ns>1){renderer.setRenderTarget(mainRT);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){mainRT.dispose();msMax=0;mainRT=mk(0)}renderer.setRenderTarget(null)}mainRT.q=JSON.stringify(GQ);U.uA2C.value=mainRT.samples>1?1:0;
  const hw=max(2,w>>1),hh=max(2,h>>1),b={type:T.UnsignedByteType};aoRT=RT(hw,hh,{type:T.HalfFloatType});aoRT2=RT(hw,hh,{type:T.HalfFloatType});ldrRT=RT(w,h,b);reflRT=GQ.refl?RT(max(2,w*GQ.refl|0),max(2,h*GQ.refl|0),{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true}):null;U.uRefl.value=reflRT?reflRT.texture:null;U.uReflK.value=reflRT?1:0;
  bl=[];let x=hw,y=hh;for(let i=0;i<6&&min(x,y)>6;i++){bl.push(RT(x,y));bl[bl.length-1].u=RT(x,y);x>>=1;y>>=1}
  const F=pm.fin.defines||(pm.fin.defines={});delete F.AO;delete F.BLOOM;if(GQ.ao)F.AO=1;if(GQ.bloom)F.BLOOM=1;pm.fin.needsUpdate=true}
const GRADE={ex:1,bk:.06,sat:1.2,lf:V3(),gn:V3(1,1,1),lv:V3(0,1,0),vg:.42,ray:0,sc:V3()};
let envT_=0;const _sp=V3();
function draw(){const r=renderer;r.info.reset();scene.updateMatrixWorld();r.setClearColor(0,1);
  const cx=menuOpen?camera.position.x+camF.x*70:me.x+camF.x*24,cz=menuOpen?camera.position.z+camF.z*70:me.z+camF.z*24;const ch=updateRegion(menuOpen?cx:me.x+camF.x*40,menuOpen?cz:me.z+camF.z*40);updateDyn(menuOpen?cx:me.x+camF.x*12,menuOpen?cz:me.z+camF.z*12);
  const hv=heroG.visible;if(GQ.env){heroG.visible=false;const ex=menuOpen?cx:me.x,ez=menuOpen?cz:me.z;if(ch||envT_===0){envStep(ex,1.7,ez,1);envStep(ex,1.7,ez,1);envT_=1}else if(!regJob&&++envT_%GQ.envN===0)envStep(ex,1.7,ez);/* 影の地図を作っているあいだは、映り込みの更新を休む（1コマに重さを重ねない） */heroG.visible=hv}
  camera.updateMatrixWorld();if(ride==='ship')U.uReflK.value=0;/* 海の上では、路面の鏡を休む */else if(reflRT&&camera.position.y<60&&!snowDry()){U.uReflK.value=1;drawMirror()}else if(ride==='fight'||SNOW)U.uReflK.value=0;
  r.setRenderTarget(mainRT);r.render(scene,camera);
  if(GQ.ao){const u=pm.ao.uniforms;u.d.value=mainRT.depthTexture;u.pi.value.copy(camera.projectionMatrixInverse);u.px.value.set(1/aoRT.width,1/aoRT.height);u.fs.value.set(pw,ph);u.k.value=camera.projectionMatrix.elements[0]*.5;blit(pm.ao,aoRT);const b=pm.aob.uniforms;b.t.value=aoRT.texture;b.s.value.set(1/aoRT.width,0);blit(pm.aob,aoRT2);b.t.value=aoRT2.texture;b.s.value.set(0,1/aoRT.height);blit(pm.aob,aoRT)}
  if(GQ.bloom){let s=mainRT.texture,sw=pw,sh=ph;const d=pm.dn.uniforms;bl.forEach((t,i)=>{d.t.value=s;d.p.value.set(1/sw,1/sh);d.f.value=i?0:1;blit(pm.dn,t);s=t.texture;sw=t.width;sh=t.height});const u=pm.up.uniforms;let p=bl[bl.length-1];for(let i=bl.length-2;i>=0;i--){u.t.value=p.texture;u.b.value=bl[i].texture;u.p.value.set(1/p.width,1/p.height);u.k.value=.85;blit(pm.up,bl[i].u);p=bl[i].u}pm.fin.uniforms.b.value=p.texture;const a=pm.ad.uniforms;a.t.value=bl[min(3,bl.length-1)].texture;a.p.value=adA.texture;a.k.value=envT_<=2?1:.05;blit(pm.ad,adB);[adA,adB]=[adB,adA];pm.fin.uniforms.ad.value=adA.texture;pm.fin.uniforms.ae.value.set(...GRADE.ae)}
  const f=pm.fin.uniforms;f.t.value=mainRT.texture;f.o.value=aoRT.texture;f.dp.value=mainRT.depthTexture;f.ex.value=GRADE.ex*fade;f.bk.value=GRADE.bk;f.sat.value=GRADE.sat;f.lf.value.copy(GRADE.lf);f.gn.value.copy(GRADE.gn);f.lv.value.copy(GRADE.lv);f.vg.value=GRADE.vg;f.ti.value=(U.uTime.value*60%97);
  _sp.copy(U.uSunD.value).multiplyScalar(900).add(camera.position).project(camera);const vis=_sp.z<1&&abs(_sp.x)<1.6&&abs(_sp.y)<1.6&&U.uSunD.value.dot(camera.getWorldDirection(V3()))>0;f.sun.value.set(_sp.x*.5+.5,_sp.y*.5+.5,pw/ph,vis?GRADE.ray:0);f.sc.value.copy(GRADE.sc);
  if(GQ.fxaa){blit(pm.fin,ldrRT);pm.fx.uniforms.t.value=ldrRT.texture;pm.fx.uniforms.p.value.set(1/pw,1/ph);blit(pm.fx,null)}else blit(pm.fin,null)}
