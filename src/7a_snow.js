/* ---------- 7a. 雪もよう：うすぐもりの空と光、パラパラ降る粒 ----------
   いつまで降らせるかは gfx.js の SNOW_END。積もった雪は gfx.js の SNF と、gfx_new.js の田んぼ・山。ここは空と粒だけ。
   バルカ共和国には降らせない：カメラの z が -370 より北へ行くほど弱くなり、-465 で晴れる */
/* 朝・夕方・夜の「雪の日」の光。sun=雲ごしの日ざし、sky=くもり空の明るさ、cl=雲の濃さ、ほかは 7_sky.js の TIMES と同じ */
const WX=[
 {sun:[9.8,8.9,7.1],sky:[1.16,1.38,1.72],cl:.72,bnc:[2.5,2.7,3.0],fog:[.92,1.06,1.25],fogS:[2.0,1.85,1.55],fd:.0009,wet:.62,disk:.12,g:{ex:1.62,sat:1.24,bk:.10,ray:.15,ae:[.5,.62]}},
 {sun:[9.4,4.4,1.65],sky:[.80,.68,.84],cl:.50,bnc:[1.35,1.10,1.12],fog:[.80,.66,.76],fogS:[3.8,1.9,.82],fd:.0013,wet:.66,disk:.45,g:{ex:1.62,sat:1.20,bk:.15,ray:.9,ae:[.35,.5]}},
 {sun:[.07,.09,.14],sky:[.034,.032,.042],cl:.92,bnc:[.075,.070,.085],fog:[.040,.038,.050],fogS:[.044,.042,.054],fd:.0016,wet:.85,disk:.10,g:{ex:1.75,sat:1.16,bk:.22,ray:0,ae:[.06,.25]}}];
let wx=SNOW?1:0,snAmt=wx,snT=0,snoM=null;const snV=V3(),snP=V3(1e9,0,0);
const mixA=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
/* 晴れの日の光 q と、雪の日の光を、強さ k でまぜる */
function snowDay(q,i,k){const w=WX[i],g=q.g,h=w.g,m=(a,b)=>lerp(a,b,k);return{...q,sun:mixA(q.sun,w.sun,k),bnc:mixA(q.bnc,w.bnc,k),fog:mixA(q.fog,w.fog,k),fogS:mixA(q.fogS,w.fogS,k),fd:m(q.fd,w.fd),wet:m(q.wet,w.wet),disk:q.disk.map(v=>v*m(1,w.disk)),
  g:{...g,ex:m(g.ex,h.ex),sat:m(g.sat,h.sat),bk:m(g.bk,h.bk),ray:m(g.ray,h.ray),ae:mixA(g.ae,h.ae,k)}}}
/* 空からの光（球面調和）も、くもり空の一様な光とまぜる */
function snowSH(i,k){const s=WX[i].sky,c=WX[i].cl*k;U.uSH.value.forEach((v,j)=>{const a=j===0?1.7725:j===1?1.535:0;v.set(lerp(v.x,s[0]*a,c),lerp(v.y,s[1]*a,c),lerp(v.z,s[2]*a,c))});U.uWx.value.set(s[0],s[1],s[2],c)}

/* 雪の表面の絵：RG=でこぼこの向き、B=高さ、A=細かい粒。くり返してもつなぎ目が出ない */
function snowTex(){const S=PHONE?512:1024,rt=RT(S,S,{type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:min(maxAniso,8)});
  blit(PM(`float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float N(vec2 p,float n){p*=n;vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,n)+n*1.7,b=mod(i+1.,n)+n*1.7;return mix(mix(h2(a),h2(vec2(b.x,a.y)),f.x),mix(h2(vec2(a.x,b.y)),h2(b),f.x),f.y);}
float H(vec2 p){return .50*N(p,5.)+.25*N(p,11.)+.13*N(p,23.)+.07*N(p,47.)+.035*N(p,97.)+.015*N(p,211.);}
void main(){float e=1./512.;vec2 g=vec2(H(v+vec2(e,0.))-H(v-vec2(e,0.)),H(v+vec2(0.,e))-H(v-vec2(0.,e)))*16.;gl_FragColor=vec4(normalize(vec3(-g,1.)).xy*.5+.5,smoothstep(.12,.88,H(v)),N(v,128.)*.6+N(v,256.)*.4);}`,{}),rt);U.uSnT.rt=rt;return rt.texture}

/* 降る粒：カメラのまわりの箱の中で、くり返し降らせる。走ると、速さの分だけ線にのびる。屋根の下と車の中には出さない */
function makeSnow(){if(!SNOW)return;U.uSnT.value=snowTex();const n=PHONE?2600:4000,R=new Float32Array(n*4);for(let i=0;i<n*4;i++)R[i]=Math.random();
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('r',new T.InstancedBufferAttribute(R,4));g.instanceCount=n;
  snoM=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,cv:{value:V3()},fw:{value:V3()},k:{value:V2()}},side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  vertexShader:COMMON+`attribute vec4 r;uniform vec3 cv,fw;uniform vec2 k;varying vec3 q;varying vec4 c;
void main(){float fr=step(.42,fract(r.w*7.)),s=fract(r.w*113.),L=mix(12.,44.,fr),H=mix(9.,30.,fr),t=uTime,a=s*40.+r.x*20.;vec3 v=vec3(.55,-mix(.75,1.35,s),.30);
vec3 p=r.xyz*vec3(L,H,L)+v*t+vec3(sin(t*1.3+a),0.,cos(t*1.1+a*1.7))*mix(.16,.34,s),o=cameraPosition+fw*L*.30,h=vec3(L,H,L)*.5;p=mod(p-o+h,h*2.)-h;vec3 e=abs(p)/h;p+=o;
float A=k.y*(1.-smoothstep(.80,1.,max(e.x,max(e.y,e.z)))),vis=skyVis(p,vec3(0.,1.,0.));A*=smoothstep(.03,.14,vis);
vec3 w=p-uCar;if(abs(dot(w.xz,uDir))<2.05&&abs(w.x*uDir.y-w.z*uDir.x)<.90&&w.y<1.36&&w.y>-.5)A=0.;
vec3 P=(viewMatrix*vec4(p,1.)).xyz,m=(mat3(viewMatrix)*(cv-v))*(1./72.);float d=-P.z;if(A<.004||d<.4){gl_Position=vec4(2.,2.,2.,1.);return;}
if(P.z+m.z>-.3)m*=max(0.,(-.3-P.z)/m.z);vec3 Q=P+m;vec2 u=Q.xy/-Q.z-P.xy/-P.z;float sl=length(u),l=sl*d;u=sl>1e-5?u/sl:vec2(0.,1.);
float R=mix(.0105,.0205,s)*mix(1.,2.5,fr),px=k.x*d,W=max(R,px*.80);A*=min(1.,R*R/(W*W)*2.1)*mix(1.,2.*W/(2.*W+l),.62)*smoothstep(.4,1.5,d);
vec3 b=mix(P,Q,position.y*.5+.5);b.xy+=(u*position.y+vec2(-u.y,u.x)*position.x)*W;gl_Position=projectionMatrix*vec4(b,1.);q=vec3(position.x,position.y*(1.+l/(2.*W)),l/(2.*W));
vec3 E=shI(vec3(0.,.35,0.))*(.35+.65*vis)+uBnc*.55+uSunC*.30*vis+lampL(p,vec3(0.,0.,1.))*3.1416*1.6+headL(p,vec3(0.,1.,0.))*2.6;c=vec4(E*(.95+.75*uNight)*.3183,A);}`,
  fragmentShader:`varying vec3 q;varying vec4 c;void main(){float e=length(vec2(q.x,max(abs(q.y)-q.z,0.)));if(e>1.)discard;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.12,e));}`}));
  snoM.frustumCulled=false;snoM.renderOrder=21;scene.add(snoM)}
/* スマホでは、雪が道をおおっている間、路面の鏡（2回目の描画）を休んで軽くする。田んぼのある新潟風と、川に街が映る上海風では休まない */
const snowDry=()=>SNOW&&GQ.fast&&wx>=1&&snAmt>=1&&camera.position.z<500&&!(camera.position.x>430&&camera.position.z>90);
/* いまの場所の雪の強さ */
const wxAt=()=>snAmt*(menuOpen?selTown==='B'?0:1:sm01((camera.position.z+465)/95));
function stepSnow(dt){if(!snoM)return;if((snT-=dt)<0){snT=2;snAmt=snAmt>=1&&(SNOWQ||Date.now()<SNOW_END)?1:min(snAmt,.9999)}   // 期限をこえたら、遊んでいる途中でも とけていく
  if(snAmt<1)snAmt=max(0,snAmt-dt/8);U.uSnw.value=snAmt;const w=wxAt();if(abs(w-wx)>.004||(w!==wx&&(w<=0||w>=1))){wx=w;applyTime(U.uTod.value,1)}
  const c=camera.position,u=snoM.material.uniforms,k=1/max(dt,.004);if(snP.distanceTo(c)*k>140)snV.set(0,0,0);else snV.lerp(V3((c.x-snP.x)*k,(c.y-snP.y)*k,(c.z-snP.z)*k),.5);snP.copy(c);
  u.cv.value.copy(snV);camera.getWorldDirection(u.fw.value);u.k.value.set(2*Math.tan(camera.fov*PI/360)/max(2,ph),wx);snoM.visible=wx>.01}
