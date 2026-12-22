/* PRビデオの撮影用の道具（ページ側）。ゲームのページに後から差し込む。ゲーム本体のファイルは変えない。
   しくみ
   1. ゲームのくり返しは止めてある。交通・人は 1/120 秒の固定の刻みで進め、途中の時刻は前後の間を取って描く
      → 何枚重ねて描いても、途中から撮り直しても、同じ動きになる
   2. 1コマは「シャッターが開いている間」の N 枚を、明るさを丸める前の値で足し合わせて作る（本物の動きのぼけ）
      1枚ごとに画素より細かく位置をずらすので輪郭もなめらか。枚数の間のすき間は、物の動く向きに少し伸ばして埋める
   3. 重なって見えない面を先に外す（奥行きだけ先に描く）ので、ゲームの描き方より速い */
var PV={vt:0,W:0,H:0,cam:null,shot:null};
{
/* ---------- 決まった動きにする ---------- */
Object.defineProperty(performance,'now',{configurable:true,value:()=>PV.vt*1000});   // ゆれの計算に使われる時計
PV.seed=n=>{seed=n|0};
const smooth01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},smoother=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
PV.ease=smooth01;PV.ease5=smoother;
PV.mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
/* 時刻と値の並び → なめらかな曲線（単調な3次） */
PV.keys=(K,t)=>{const n=K.length;if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=1;while(K[i][0]<t)i++;const ar=Array.isArray(K[0][1]),f=j=>{
    const y=k=>ar?K[k][1][j]:K[k][1],x=k=>K[k][0],d=k=>(y(k+1)-y(k))/(x(k+1)-x(k)),m=k=>{if(k===0||k===n-1)return 0;const a=d(k-1),b=d(k);return a*b<=0?0:2*a*b/(a+b)},h=x(i)-x(i-1),u=(t-x(i-1))/h,u2=u*u,u3=u2*u;
    return(2*u3-3*u2+1)*y(i-1)+(u3-2*u2+u)*h*m(i-1)+(-2*u3+3*u2)*y(i)+(u3-u2)*h*m(i)};return ar?K[0][1].map((_,j)=>f(j)):f(0)};

/* ---------- 材質の手直し（見た目は同じで、速く・細かく） ---------- */
const LODB=.6;                                                  // 何枚も重ねる分、模様は少し細かいものを使う
const seen=new Set();
PV.patch=()=>{scene.traverse(x=>{const m=x.material;if(!m||!m.fragmentShader||seen.has(m))return;seen.add(m);if(!m.uniforms.uSH)return;
    let f=m.fragmentShader.replace('if(vP.y<-900.)discard;','');
    if(f.includes('void main')&&!f.includes('LODB'))f=`uniform float uLodB,uCls;\n#undef texture2D\n#define texture2D(S,P) texture(S,P,uLodB)\n#define LODB\n`+f;
    // 自分の車・ほかの車・人・それ以外 を不透明度の値で見分けられるようにする（ぼけの向きを決めるため）
    if(m===M.car||m===M.sign||m===M.prop)f=f.replace('gl_FragColor=vec4(fogIt(min(Lo,vec3(60.)),vP,D,V),1.);','vec2 hd=vP.xz-uCar.xz;float hb=step(abs(dot(hd,uDir)),2.25)*step(abs(dot(hd,vec2(uDir.y,-uDir.x))),1.05)*step(vP.y,1.8);gl_FragColor=vec4(fogIt(min(Lo,vec3(60.)),vP,D,V),uCls<.5?1.:hb>.5?0.:'+(m===M.car?'.5':'1.')+');');
    if(m.defines&&m.defines.PED)f=f.replace('vP,D,V),1.);','vP,D,V),uCls<.5?1.:.5);');
    m.fragmentShader=f;m.uniforms.uLodB=PV.uLodB;m.uniforms.uCls=PV.uCls;m.needsUpdate=true});
  skyM.renderOrder=6;for(const s of seaMeshes)s.renderOrder=5;
  Object.assign(glowM,{blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});brakeM.material.opacity=0;cockpit.traverse(o=>{if(o.material&&o.material.isMeshBasicMaterial)o.material.opacity=0});
  // 奥行きだけ先に描く組：10=壁や地面、11=木
  const solidM=new Set([M.solid,M.land,M.shop,M.sign,M.prop,M.road,M.curb,...Object.keys(M).filter(k=>/^(soil|pave)/.test(k)).map(k=>M[k]),...['ribbon','balcony','glass','punch','tile','brick','stock','stucco','stone','arch','noka','kura','lane','roof','bank','led','scr','stoneF','archF','stuccoF','roadN','roadS'].map(k=>M[k]).filter(Boolean)]);
  for(const c of chunks){if(c.tree)c.o.layers.enable(11);else if(solidM.has(c.o.material))c.o.layers.enable(10)}};
PV.uLodB={value:-LODB};PV.uCls={value:1};
const VTX='mat4 m=modelMatrix;\n#ifdef USE_INSTANCING\nm=modelMatrix*instanceMatrix;\n#endif\n',PO={colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4};
const preM=new T.ShaderMaterial({vertexShader:'void main(){'+VTX+'gl_Position=projectionMatrix*viewMatrix*(m*vec4(position,1.));}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',...PO});
const preL=new T.ShaderMaterial({uniforms:{uTime:U.uTime,t:{value:M.leaf.uniforms.tA.value}},side:T.DoubleSide,vertexShader:'attribute float aTint;uniform float uTime;varying vec2 q;varying float k;void main(){q=uv;k=aTint;vec3 p=position;'+VTX+'vec4 w=m*vec4(p,1.);float sd=fract(m[3].x*.137+m[3].z*.311);if(p.y>1.5)w.xyz+=vec3(sin(uTime*1.3+sd*30.+p.x*2.),.3*sin(uTime*1.9+p.z*3.+sd*9.),cos(uTime*1.1+sd*20.+p.y*2.))*.022*(p.y-1.5);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform sampler2D t;varying vec2 q;varying float k;void main(){if(k>.5&&texture2D(t,q).a<.42)discard;gl_FragColor=vec4(1.);}',...PO});
const depthFirst=(cam,rt)=>{const L=cam.layers.mask,a=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(rt);renderer.clear();
  scene.overrideMaterial=preM;cam.layers.set(10);renderer.render(scene,cam);scene.overrideMaterial=preL;cam.layers.set(11);renderer.render(scene,cam);scene.overrideMaterial=null;cam.layers.mask=L;
  renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.autoClear=a};
// 路面の鏡：ゲームの drawMirror の「描く」所だけ差し替える
(0,eval)('drawMirror='+drawMirror.toString().replace('renderer.setRenderTarget(reflRT);renderer.render(scene,mirCam);','PV.uCls.value=0;PV.depthFirst(mirCam,reflRT);PV.uCls.value=1;'));PV.depthFirst=depthFirst;
// 近くの車は細かい形で描く（切り替わりが目に入らないように遠くまで）
(0,eval)('drawCars='+drawCars.toString().replace('d<30?','d<95?').replace('d<44?','d<95?'));

/* ---------- 大きさと仕上げ ---------- */
let acc,low,B=[],ldr,out,aeR;const D=v=>({value:v});
const NCAR=10,accM=PM(`uniform sampler2D t,o,d;uniform vec2 lp;uniform float ak,tN,ph,fr;uniform mat4 pi,m0,m1,h0,h1;uniform vec3 foc;uniform vec2 px;uniform vec4 cp[${NCAR}],cd[${NCAR}];
float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 velo(vec2 uv,float z,float cl){vec4 w=pi*vec4(vec3(uv,z)*2.-1.,1.);w/=w.w;                              // 画面の点 → 世界の点 → 物の動き
if(cl<.25){vec4 a=h0*w,b=h1*w;return(b.xy/b.w-a.xy/a.w)*.5;}
vec2 V=vec2(0.);if(cl<.75)for(int i=0;i<${NCAR};i++){vec2 r=w.xz-cp[i].xy;if(abs(dot(r,cp[i].zw))<cd[i].x&&abs(dot(r,vec2(cp[i].w,-cp[i].z)))<cd[i].y){V=cd[i].zw;break;}}
vec4 a=m0*vec4(w.x-V.x*fr,w.y,w.z-V.y*fr,1.),b=m1*vec4(w.x+V.x*(1.-fr),w.y,w.z+V.y*(1.-fr),1.);return(b.xy/b.w-a.xy/a.w)*.5;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec2 uv=(vec2(q)+.5)*lp;vec4 c0=texelFetch(t,q,0);float z=texelFetch(d,q,0).r;vec3 c=c0.rgb;bool he=c0.a<.25;
float r=ig(gl_FragCoord.xy+ph*5.588);vec2 vel=velo(uv,z,c0.a);float zc=z;
// 手前を速く横切る物の輪郭も、外側へなめらかに伸びるように、まわりの速い動きも見る
if(!he)for(int i=0;i<4;i++){float an=(float(i)+r)*1.5708;vec2 u=uv+vec2(cos(an),sin(an))*px*mix(5.,16.,fract(r*7.3+float(i)*.37));float kz=textureLod(d,u,0.).r;if(kz<z-.00006){float ka=textureLod(t,u,0.).a;if(ka>.25){vec2 k=velo(u,kz,ka);if(dot(k,k)>dot(vel,vel)*1.3){vel=k;zc=kz;}}}}
vel*=tN;vec4 w=m0*(pi*vec4(vec3(uv,z)*2.-1.,1.));float zl=0.;if(foc.x>0.){vec4 wp=pi*vec4(vec3(uv,z)*2.-1.,1.);wp/=wp.w;zl=abs(1./max((m0*wp).w,.1)-1./foc.x)*foc.y*foc.z;}   // ピントのぼけの半径（画素）
float L=max(length(vel/px),zl*2.);
if(L>.75){float n=1.,an=r*6.2832,nt=zl>2.?18.:8.;vec2 lim=vel*min(1.,.12/max(length(vel),1e-5));for(int i=0;i<18;i++){if(float(i)>=nt)break;float s=(float(i)+fract(r+ph*.618))/nt-.5,ra=sqrt((float(i)+.5)/nt);an+=2.39996;vec2 u=uv+lim*s+vec2(cos(an),sin(an))*ra*zl*px;
 if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;vec4 k=textureLod(t,u,0.);if((k.a<.25)!=he)continue;c+=k.rgb;n+=1.;}c/=n;}
float ao=texture2D(o,uv).r;float lm=max(c.r,max(c.g,c.b));c*=mix(1.,ao,ak*(1.-smoothstep(1.5,5.,lm)));gl_FragColor=vec4(c,1.);}`,
  {t:D(null),o:D(null),d:D(null),lp:D(V2()),ak:D(.9),tN:D(.25),ph:D(0),fr:D(.5),pi:D(new T.Matrix4()),m0:D(new T.Matrix4()),m1:D(new T.Matrix4()),h0:D(new T.Matrix4()),h1:D(new T.Matrix4()),foc:D(V3()),px:D(V2()),cp:D(Array.from({length:NCAR},()=>V4(1e6,1e6,0,1))),cd:D(Array.from({length:NCAR},()=>V4()))});
const ADD={transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor};
const scaM=PM('uniform sampler2D t;void main(){gl_FragColor=texelFetch(t,ivec2(gl_FragCoord.xy),0);}',{t:D(null)},ADD);
const resM=PM('uniform sampler2D t;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(c.rgb/max(c.a,1.),1.);}',{t:D(null)});
const shpM=PM(`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 m=texture2D(t,v).rgb,b=(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb)*.25;gl_FragColor=vec4(clamp(m+clamp((m-b)*k,-.05,.05),0.,1.),1.);}`,{t:D(null),p:D(V2()),k:D(.35)});
/* ピントの外れた所の細かいざらつきをならす（最後に1回だけ）。ピントの合った物や自分の車とは混ぜない */
const dofM=PM(`uniform sampler2D t,m,d;uniform vec4 k;float coc(ivec2 q){float z=texelFetch(d,q,0).r,e=k.x*k.y/(k.y-z*(k.y-k.x));return abs(1./e-1./k.z)*k.w;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(t,0)-1;vec4 c=texelFetch(t,q,0);float r=coc(q);gl_FragColor=c;if(texelFetch(m,q,0).a<.25||r<2.5)return;
int R=r<6.?1:r<14.?2:3;vec3 s=c.rgb;float w=1.;for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){if(x==0&&y==0)continue;ivec2 p=clamp(q+ivec2(x,y),ivec2(0),S);if(texelFetch(m,p,0).a<.25)continue;float g=smoothstep(.35,.75,coc(p)/r);s+=texelFetch(t,p,0).rgb*g;w+=g;}
gl_FragColor=vec4(s/w,1.);}`,{t:D(null),m:D(null),d:D(null),k:D(V4())});
let hdr;
PV.size=(W,H)=>{if(PV.W===W&&PV.H===H)return;PV.W=W;PV.H=H;const w=W,h=H;GQ.msaa=0;camera.clearViewOffset();sizePost(w,h);glowM.uniforms.h.value=h;
  for(const r of[acc,low,hdr,ldr,out,aeR,...B.flatMap(b=>[b,b.u])])r&&r.dispose();acc=RT(W,H);low=RT(w,h);hdr=RT(W,H);ldr=RT(W,H,{type:T.UnsignedByteType});out=RT(W,H,{type:T.UnsignedByteType});aeR=RT(1,1,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  B=[];let x=W>>1,y=H>>1;for(let i=0;i<7&&min(x,y)>6;i++){const b=RT(x,y);b.u=RT(x,y);B.push(b);x>>=1;y>>=1}};
const bloom=()=>{let s=hdr.texture,sw=PV.W,sh=PV.H;const d=pm.dn.uniforms;B.forEach((t,i)=>{d.t.value=s;d.p.value.set(1/sw,1/sh);d.f.value=i?0:1;blit(pm.dn,t);s=t.texture;sw=t.width;sh=t.height});
  const u=pm.up.uniforms;let p=B[B.length-1];for(let i=B.length-2;i>=0;i--){u.t.value=p.texture;u.b.value=B[i].texture;u.p.value.set(1/p.width,1/p.height);u.k.value=.85;blit(pm.up,B[i].u);p=B[i].u}return p};
/* 画面の明るさ（目の慣れの元になる値）を測る */
const meter=()=>{const a=pm.ad.uniforms,i=min(B.length-1,max(0,round(Math.log2(PV.H/540))+3));a.t.value=B[i].texture;a.p.value=adA.texture;a.k.value=1;blit(pm.ad,aeR);const f=new Float32Array(4);renderer.readRenderTargetPixels(aeR,0,0,1,1,f);return f[0]};

/* ---------- カメラ ---------- */
const setCam=(c,jx=0,jy=0,lx=0,ly=0)=>{const P=c.p,L=c.l;camera.up.set(0,1,0);camera.position.set(...P);camera.lookAt(...L);if(c.roll)camera.rotateZ(c.roll);
  const n=c.near||.35,fov=c.fov||40,asp=PV.W/PV.H,top=n*Math.tan(fov*PI/360),rt=top*asp;
  // レンズの上で位置をずらす（ピントの合う距離 focus では像がずれないように、台形にひずませる）
  let sx=0,sy=0;if(c.focus&&c.ap){camera.updateMatrixWorld();const e=camera.matrixWorld.elements,ax=lx*c.ap/2,ay=ly*c.ap/2;camera.position.x+=e[0]*ax+e[4]*ay;camera.position.y+=e[1]*ax+e[5]*ay;camera.position.z+=e[2]*ax+e[6]*ay;sx=-ax*n/c.focus;sy=-ay*n/c.focus}
  sx+=jx*2*rt/PV.W;sy+=jy*2*top/PV.H-2*top*(c.sh||0);                          // 画素より細かいずらし（輪郭をなめらかに）
  camera.near=n;camera.far=3000;camera.aspect=asp;camera.fov=fov;camera.projectionMatrix.makePerspective(-rt+sx,rt+sx,top+sy,-top+sy,n,3000);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert();camera.getWorldDirection(camF);camF.y=0;camF.normalize()};
PV.setCam=setCam;

/* ---------- 交通・人・自分の車を固定の刻みで進める ---------- */
const DT=1/120,KC=['x','z','dx','dz'],KP=['x','z','ox','oz','hx','hz','ph','y'],KM=['x','z','h','v','st','roll','pitch','gy','spin','cH','ist','igas'],HN=16,hist=[];
let tick0=0;PV.freeze=false;
const pack=()=>{const a=[];for(const c of cars)for(const k of KC)a.push(c.on?c[k]:NaN);for(const p of peds)for(const k of KP)a.push(p.on?p[k]:NaN);for(const k of KM)a.push(me[k]);return a};
const unpack=(A,B2,t)=>{let i=0;const far=(o)=>!(hypot(A[i]-B2[i],A[i+1]-B2[i+1])<o);     // 前後で大きく飛んだものは、間を取らない
  for(const c of cars){const f=far(2);for(const k of KC){const v=f?B2[i]:lerp(A[i],B2[i],t);if(c.on&&v===v)c[k]=v;i++}}
  for(const p of peds){const f=far(1);for(const k of KP){const v=f?B2[i]:lerp(A[i],B2[i],t);if(p.on&&v===v)p[k]=v;i++}}
  for(const k of KM){me[k]=k==='h'||k==='cH'?A[i]+angDiff(B2[i],A[i])*t:lerp(A[i],B2[i],t);i++}};
const _pc=placeCar,_pp=placePed;placeCar=(c,a,b)=>{if(!PV.freeze)_pc(c,a,b)};placePed=(p,a,b)=>{if(!PV.freeze)_pp(p,a,b)};   // 撮影中は車や人を新しく出さない
function simTick(){const t=(tick0+1)*DT,S=PV.shot;PV.vt=1000+t;if(S)S.auto&&t>-1?pilot(S,DT):S.drive(t);me.cH+=angDiff(me.h,me.cH)*min(1,DT*(3.2+abs(me.v)*.12));me.ist=input.steer;me.igas=input.gas;stepCars(DT);stepPeds(DT);for(const p of peds)if(p.on)p.y+=((p.mode===3||(p.mode===0&&!p.e.sw)?.07:.17)-p.y)*DT*7.5;drawMe(DT);if(S&&S.tick)S.tick(t);tick0++;hist[((tick0%HN)+HN)%HN]={i:tick0,a:pack()}}
/* 実際の運転の計算（ゲームの stepMe）で走らせる：道筋 S.P の少し先を見て、ハンドルを回す */
const pilot=(S,dt)=>{const P=S.P;let bd=1e9,b=S._s??0;for(let u=S._s==null?0:max(0,b-2),e=S._s==null?P.len:b+4;u<=e;u+=.25){const q=P.at(min(u,P.len),{}),d=hypot(q.x-me.x,q.z-me.z);if(d<bd){bd=d;b=u}}S._s=b;
  const q=P.at(min(P.len,b+5+me.v*.5),{}),a=angDiff(atan2(q.x-me.x,q.z-me.z),me.h);input.steer+=(clamp(-a*2.2,-1,1)-input.steer)*min(1,dt*9);input.gas=me.v<(S.vmax||30)?1:0;stepMe(dt)};
/* ゲームの「後ろから見る」カメラと「運転席」のカメラ（ゲームの moveCam と同じ式） */
PV.chase=port=>{const D=6.3+abs(me.v)*.05;return{p:[me.x-sin(me.cH)*D,2.55,me.z-cos(me.cH)*D],l:[me.x+me.fx*3.4,1.15,me.z+me.fz*3.4],fov:port?76:56,sh:port?.1:.03}};
PV.driver=()=>{const x=-.36,y=1.17+me.gy,z=-.16,e=[me.x+me.fz*x+me.fx*z,y,me.z-me.fx*x+me.fz*z],a=me.h-me.st*.35;return{p:e,l:[e[0]+sin(a)*10,y-.42-me.pitch*5,e[2]+cos(a)*10],fov:56,sh:.02,roll:-me.roll*.5,near:.1}};
PV.simReset=t=>{me.cH=me.h;me.ist=me.igas=0;tick0=round(t/DT);const S=PV.shot;if(S)S.drive(tick0*DT);me.gy=.06;me.roll=me.pitch=0;PV.vt=1000+t;drawMe(DT);hist.length=0;hist[((tick0%HN)+HN)%HN]={i:tick0,a:pack()}};
PV.simTo=t=>{while(tick0<floor(t/DT+1e-6)+1)simTick()};
/* 時刻 t の姿にする（前後の刻みの間を取る）。cb の後で元に戻す */
PV.at=(t,cb)=>{PV.simTo(t);const i=floor(t/DT+1e-6),h=k=>{const q=hist[((k%HN)+HN)%HN];if(!q||q.i!==k)throw new Error('その時刻の記録がない '+t);return q.a},now=pack(),fx=me.fx,fz=me.fz;
  unpack(h(i),h(i+1),clamp(t/DT-i,0,1));me.fx=sin(me.h);me.fz=cos(me.h);PV.vt=1000+t;U.uTime.value=100+t;
  try{cb()}finally{unpack(now,now,1);me.fx=fx;me.fz=fz}};
/* 自分の車を道に沿って動かす（動きは式で決める。s=道のり、v=速さ） */
PV.newT=typeof townLight==='function';
PV.along=(P,s,v,ax=0)=>{const b=P.at(clamp(s-1.21,0,P.len),{}),f=P.at(clamp(s+1.21,0,P.len),{}),h=atan2(f.x-b.x,f.z-b.z),b2=P.at(clamp(s-3.2,0,P.len),{}),m=P.at(clamp(s,0,P.len),{}),f2=P.at(clamp(s+3.2,0,P.len),{});
  const k=angDiff(atan2(f2.x-m.x,f2.z-m.z),atan2(m.x-b2.x,m.z-b2.z))/3.2;Object.assign(me,{x:(b.x+f.x)/2,z:(b.z+f.z)/2,h,v,ax,st:clamp(-Math.atan(WB*k),-.6,.6)});me.fx=sin(h);me.fz=cos(h);me.vx=me.fx*v;me.vz=me.fz*v};
/* なめらかな道筋を作る（点の並び → 0.5m ごと） */
PV.path=(pts,step=.5)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V3(p[0],0,p[1])),false,'centripetal');const n=max(8,round(c.getLength()/step));c.arcLengthDivisions=n*4;return new Poly(c.getSpacedPoints(n).map(v=>[v.x,v.z]))};

/* ---------- 1コマを描く ---------- */
const HAL=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r};
const VP=new T.Matrix4(),HM=new T.Matrix4();
const place=(ts,S,lens)=>{let c;PV.at(ts,()=>{c=S.cam(ts);PV.cam=c;setCam(c,...(lens||[0,0,0,0]));drawCars();drawPeds();drawSignals();drawMe(0);if(PV.newT){townLight();drawRice()}
    sky.sea.position.y=PV.newT&&camera.position.x>400&&camera.position.z>150?-3.4:-2.7;   // 川の面（-2.62）と海の面が近すぎて、計算の誤差で前後が入れかわりちらつくのを防ぐ
    sky.sea.position.x=camera.position.x;sky.sea.position.z=camera.position.z;skyM.position.copy(camera.position);PV.pose={x:me.x,z:me.z,h:me.h,y:heroG.position.y};
    PV.near=cars.filter(c=>c.on).map(c=>({x:c.x,z:c.z,dx:c.dx,dz:c.dz,v:c.v,l:c.len/2+.35,w:c.wid/2+.35,q:hypot(c.x-camera.position.x,c.z-camera.position.z)})).sort((a,b)=>a.q-b.q).slice(0,NCAR);scene.updateMatrixWorld()});return c};
const viewProj=(ts,S)=>{let m,h;PV.at(ts,()=>{const c=S.cam(ts);setCam(c);m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);h=new T.Matrix4().makeRotationY(me.h).setPosition(me.x,0,me.z)});return{m,h}};
/* S=場面、t=コマの始まりの時刻（秒）、o={n:枚数, fps, shut:シャッターの割合} */
/* まわり360°の映り込み。光のにじみの大きさを、映り込み用の絵の大きさに合わせる（そのままだと、画面の大きさで計算されて巨大な赤いもやになる）
   映り込みの中にも前の映り込みが入るので、場面の最初（PV.cold）は落ち着くまでくり返す：途中から撮り直しても同じ絵になる */
const env6=(x,y,z)=>{const u=glowM.uniforms.h,h=u.value;u.value=GQ.env;envStep(x,y,z,1);u.value=h};
PV.frame=(S,t,o)=>{const N=o.n,sh=(o.shut??.5)/o.fps;
  renderer.setRenderTarget(acc);renderer.setClearColor(0,0);renderer.clear();renderer.setClearColor(0,1);
  // ぼけの向きを決めるための行列：シャッターの始めと終わり。車は車の動きも加える
  const v0=viewProj(t,S),v1=viewProj(t+sh,S);
  place(t+sh/2,S);quality.far=S.far||3;cullT=0;cull(0);renderer.info.reset();
  if(!o.noEnv){PV.envs=(PV.envs|0)+1;const e=S.env?S.env(t):[PV.pose.x,1.7,PV.pose.z];for(let i=PV.cold?4:1;i--;)env6(...e);PV.cold=0}
  for(let k=0;k<N;k++){const R=sqrt((((k*3)%N)+.5)/N),th=k*2.39996,fr=(k+.5)/N;
    const cc=place(t+fr*sh,S,[HAL(k+1,2)-.5,HAL(k+1,3)-.5,cos(th)*R*.85,sin(th)*R*.85]);
    updateDyn(PV.pose.x+camF.x*(S.dynF??6),PV.pose.z+camF.z*(S.dynF??6));
    if(reflRT&&camera.position.y<60)drawMirror();
    depthFirst(camera,mainRT);
    {const u=pm.ao.uniforms;u.d.value=mainRT.depthTexture;u.pi.value.copy(camera.projectionMatrixInverse);u.px.value.set(1/aoRT.width,1/aoRT.height);u.k.value=camera.projectionMatrix.elements[0]*.5;blit(pm.ao,aoRT);const b=pm.aob.uniforms;b.t.value=aoRT.texture;b.s.value.set(1/aoRT.width,0);blit(pm.aob,aoRT2);b.t.value=aoRT2.texture;b.s.value.set(0,1/aoRT.height);blit(pm.aob,aoRT)}
    const u=accM.uniforms;u.t.value=mainRT.texture;u.d.value=mainRT.depthTexture;u.o.value=aoRT.texture;u.lp.value.set(1/pw,1/ph);u.px.value.set(1/PV.W,1/PV.H);u.ph.value=k;u.tN.value=1/N;u.fr.value=fr;
    VP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);u.pi.value.copy(VP).invert();u.m0.value.copy(v0.m);u.m1.value.copy(v1.m);
    HM.makeRotationY(PV.pose.h).setPosition(PV.pose.x,0,PV.pose.z).invert();u.h0.value.copy(v0.m).multiply(v0.h).multiply(HM);u.h1.value.copy(v1.m).multiply(v1.h).multiply(HM);
    for(let i=0;i<NCAR;i++){const c=PV.near[i];if(c){u.cp.value[i].set(c.x,c.z,c.dx,c.dz);u.cd.value[i].set(c.l,c.w,c.dx*c.v*sh,c.dz*c.v*sh)}else{u.cp.value[i].set(1e6,1e6,0,1);u.cd.value[i].set(0,0,0,0)}}
    const f=PV.H/2/Math.tan((cc.fov||40)*PI/360);u.foc.value.set(cc.ap?cc.focus:0,cc.ap?cc.ap/2:0,f*1.4/sqrt(N));PV.lens=cc.ap?[cc.near||.35,3000,cc.focus,cc.ap/2*f]:null;
    blit(accM,low);scaM.uniforms.t.value=low.texture;renderer.autoClear=false;blit(scaM,acc);renderer.autoClear=true}
  resM.uniforms.t.value=acc.texture;blit(resM,hdr);if(PV.lens){const u=dofM.uniforms;u.t.value=hdr.texture;u.m.value=mainRT.texture;u.d.value=mainRT.depthTexture;u.k.value.set(...PV.lens);blit(dofM,acc);[acc,hdr]=[hdr,acc]}const bp=bloom();
  if(o.meter)return meter();
  // 仕上げ：ゲームと同じ色の処理。明るさの自動調整は、あらかじめ測った値で固定する
  const L=o.L,f=pm.fin.uniforms,G=GRADE;if(pm.fin.defines.AO){delete pm.fin.defines.AO;pm.fin.needsUpdate=true}
  f.t.value=hdr.texture;f.b.value=bp.texture;f.dp.value=mainRT.depthTexture;f.ae.value.set(1,0);f.ex.value=G.ex*clamp(Math.pow(G.ae[0]/max(L,.002),G.ae[1]),.36,1.7)*(S.ev||1);f.bk.value=S.bk??G.bk;f.sat.value=S.sat??G.sat;f.lf.value.copy(G.lf);f.gn.value.copy(G.gn);f.vg.value=S.vg??G.vg*.8;f.ti.value=(t*o.fps*1.37)%97;
  place(t+sh/2,S);const sp=U.uSunD.value.clone().multiplyScalar(900).add(camera.position).project(camera),vis=sp.z<1&&abs(sp.x)<1.6&&abs(sp.y)<1.6&&U.uSunD.value.dot(camera.getWorldDirection(V3()))>0;f.sun.value.set(sp.x*.5+.5,sp.y*.5+.5,PV.W/PV.H,vis?G.ray:0);f.sc.value.copy(G.sc);
  blit(pm.fin,ldr);shpM.uniforms.t.value=ldr.texture;shpM.uniforms.p.value.set(1/PV.W,1/PV.H);shpM.uniforms.k.value=o.sharp??.35;blit(shpM,out)};
/* 操作ボタンなど（HTMLの部分）を時刻 t の姿にする。画素の撮影はブラウザの透明スクリーンショットで行う */
PV.hud=(S,t)=>{if(!PV.hudOn){PV.hudOn=1;const s=document.createElement('style');s.textContent='html,body{background:transparent!important}#view,#menu,#load,#toast,#warn{display:none!important}*{transition:none!important}';document.head.appendChild(s)}
  PV.at(t,()=>{input.steer=me.ist;uiT=mapT=wrongT=0;$('hud').hidden=false;townUI(S.town);$('ltime').textContent=TIMES[S.time].n;$('lview').textContent=VIEWS[S.view||0];if($('sndw')){$('lsnd').textContent='音あり';$('bsnd').setAttribute('aria-pressed',true);$('sndw').setAttribute('d','M16 9q3 3 0 6M19 6.500q5.500 5.500 0 11')}   // 音を出しているときの表示
    $('gas').classList.toggle('on',me.igas>.5);if($('bl')){$('hud').dataset.ctl='0';for(const[id,v]of[['bl',me.ist<-.1],['br',me.ist>.1],['brk',false]])$(id).classList.toggle('on',v)}   // 新しい操作：左 ◀ ▶、右 ▲ ▼
    const c=curTown;curTown=S.town;const z=zoneAt;hud(1/30);curTown=c;townUI(S.town)})};
PV.pixels=()=>{const b=new Uint8Array(PV.W*PV.H*4);renderer.readRenderTargetPixels(out,0,0,PV.W,PV.H,b);return b};

/* ---------- 場面を作る部品 ---------- */
/* 車を基準にした位置（右 r・上 u・前 f、m） → 世界の位置 */
PV.loc=(r,u,f)=>[me.x-me.fz*r+me.fx*f,u,me.z+me.fx*r+me.fz*f];
/* 手持ち・車載らしいわずかなゆれ */
PV.sway=(t,k=1)=>{const f=(a,b,c)=>sin(t*a+b)*.5+sin(t*a*1.87+c)*.3+sin(t*a*3.13+b*2)*.2;return{p:[f(5.1,1,2)*.012*k,f(6.3,3,1)*.010*k,f(4.7,5,4)*.012*k],l:[f(4.1,2,5)*.05*k,f(5.7,4,3)*.045*k,0]}};
/* 車を基準にしたカメラ：k=[右,上,前, 見る所の右,上,前, 画角] */
PV.rig=(k,t,sw=1)=>{const w=PV.sway(t,sw),p=PV.loc(k[0],k[1],k[2]),l=PV.loc(k[3],k[4],k[5]);return{p:p.map((v,i)=>v+w.p[i]),l:l.map((v,i)=>v+w.l[i]),fov:k[6]}};
/* ほかの車を決まった場所に置く（場面の配役） */
PV.put=(i,o)=>{const c=cars[i],L=lane(edges[o.e],o.dir,o.ln||0),s=clamp(o.s,0,L.len-.5),p=L.at(s,{});Object.assign(c,{on:true,path:L,s,v:o.v??8,stuck:0,ghost:0,wait:0,hit:0,type:o.type,col:carCol(o.col||pick(PAL[o.type])),len:SIZE[o.type][0],wid:SIZE[o.type][1],x:p.x,z:p.z,dx:p.dx,dz:p.dz,pers:o.pers??1});chooseNext(c);return c};
/* 行く手の信号を青にする（赤信号を通り抜ける絵にしない） */
PV.green=()=>{const A=atan2(me.fz,me.fx)+PI;for(const n of nodes)if(n.sig){let b=null,m=.7;for(const a of n.arms){const d=abs(angDiff(a.ang,A));if(d<m){m=d;b=a}}if(b){n.ph=b.grp;n.st='g';n.tm=99;n.dirty=true}}};
PV.clear=fn=>{for(const c of cars)if(c.on&&fn(c))c.on=false};PV.clearPeds=fn=>{for(const p of peds)if(p.on&&fn(p))p.on=false};
/* 速さの並び [[時刻,速さ],...] を足し合わせて、道のりを出す */
PV.speed=K=>{const q=[];let s=0;const n=1200,T0=K[0][0],T1=K[K.length-1][0];for(let i=0;i<=n;i++){const t=lerp(T0,T1,i/n);if(i)s+=(PV.keys(K,t)+PV.keys(K,t-(T1-T0)/n))/2*(T1-T0)/n;q.push(s)}
  return t=>{if(t<=T0)return{s:K[0][1]*(t-T0),v:K[0][1],a:0};if(t>=T1)return{s:s+K[K.length-1][1]*(t-T1),v:K[K.length-1][1],a:0};const u=(t-T0)/(T1-T0)*n,i=min(n-1,floor(u)),v=PV.keys(K,t);return{s:lerp(q[i],q[i+1],u-i),v,a:(PV.keys(K,t+.02)-PV.keys(K,t-.02))/.04}}};

/* ---------- 場面の準備 ---------- */
PV.begin=(name,o={})=>{const S=typeof name==='string'?SHOTS[name]:name;PV.shot=S;PV.freeze=false;if(!PV.ready){selectTown(S.town);start();PV.patch();PV.ready=1;const w=PV.W,h=PV.H;PV.W=0;if(w)PV.size(w,h)}   // start() は描く大きさを画面に合わせて変えてしまうので、撮影の大きさに戻す
  menuOpen=false;PV.seed(S.seed||1);selTown=curTown=S.town;U.uGlow.value.setRGB(...TOWN[S.town].glow);if(timeIdx!==S.time||!PV.lit){setTime(S.time,true);PV.lit=1}
  view=S.view||0;heroG.body.visible=view!==2;cockpit.visible=view===2;for(const w of wheelsM)w.visible=view!==2;S._s=null;input.gas=0;input.steer=0;input.brake=0;input.keys={};heroG.visible=S.hero!==false;
  for(const n of nodes)if(n.sig){n.ph=0;n.st='g';n.tm=rr(2,9);n.dirty=true}
  // 影・空の見え方・街灯の地図は、場面の間ずっと同じものを使う
  const wm=S.warm??6,r=S.reg||(()=>{S.drive(S.dur/2);return[me.x,me.z]})();S.drive(-wm);const h=me.h;teleport(me.x,me.z,h);S.drive(-wm);if(S.cast)S.cast();
  PV.cold=1;PV.simReset(-wm);while(tick0<-1)simTick();PV.freeze=true;if(!S.sig)PV.green();if(S.cast2)S.cast2();
  updateRegion(r[0],r[1],true);return name};
}
