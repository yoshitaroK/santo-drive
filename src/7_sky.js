/* ---------- 7. 空と時間 ---------- */
/* 空は写真（CC0）。A=太陽の方角、el=高さ、sun=日ざし、mul=空の明るさ */
const TIMES=[
 {n:'朝',k:'m',el:42,sun:[14.6,13.1,10.2],mul:[1,1,1],bnc:[1.9,1.75,1.4],fog:[.86,1.02,1.28],fogS:[1.9,1.75,1.5],fd:.00055,night:0,head:0,wet:.22,lit:.10,disk:[90,80,60],
  g:{ae:[.5,.62],ex:.98,bk:.10,sat:1.24,lf:[0,.001,.003],gn:[1.01,1,.985],vg:.36,lv:[.045,1.14,.34],ray:.5,sc:[1,.86,.6]}},
 {n:'夕方',k:'e',el:8.2,sun:[11.5,5.2,1.7],mul:[1,.93,.86],bnc:[.62,.50,.50],fog:[.66,.60,.68],fogS:[4.4,2.2,.80],fd:.0007,night:.42,head:.35,wet:.55,lit:.42,disk:[70,34,9],
  g:{ae:[.35,.5],ex:1.45,bk:.16,sat:1.26,lf:[.004,.001,.005],gn:[1.02,.995,.965],vg:.42,lv:[.05,1.16,.36],ray:1.5,sc:[1.5,.72,.25]}},
 {n:'夜',k:'n',el:41.5,sun:[.20,.26,.40],mul:[.012,.017,.025],bnc:[.03,.03,.036],fog:[.022,.027,.042],fogS:[.026,.031,.046],fd:.0012,night:1,head:1,wet:.95,lit:.56,disk:[1.2,1.3,1.5],
  g:{ae:[.06,.25],ex:2.1,bk:.24,sat:1.2,lf:[.001,.002,.006],gn:[1,1,1.01],vg:.42,lv:[.02,1.12,.22],ray:0,sc:[0,0,0]}}];
const sky={};let timeIdx=0,timeT=1,skyM,seaM,glowM,seaMeshes=[];
function noiseTex(){const S=256,d=new Uint8Array(S*S*4),lay=[];for(const n of[8,16,32,64]){const a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=rnd();lay.push([n,a])}
  const sm=t=>t*t*(3-2*t);for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=0,w=.5;for(const[n,a]of lay){const fx=x/S*n,fy=y/S*n,i=floor(fx),j=floor(fy),u=sm(fx-i),t=sm(fy-j),g=(p,q)=>a[(q%n)*n+p%n];v+=w*lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),t);w*=.5}const o=(y*S+x)*4,b=clamp(v*270,0,255);d[o]=d[o+1]=d[o+2]=b;d[o+3]=255}
  const t=new T.DataTexture(d,S,S,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const SKYF=`uniform sampler2D sA;uniform float sAz,sNight;uniform vec3 sMul,sDisk;
vec3 skyC(vec3 d,float lod){float el=asin(clamp(d.y,0.,1.))/1.5708;el=clamp(el,.002,.998);vec2 u=vec2((atan(d.x,-d.z)-sAz)/6.28318+.5,el*(1.6-.6*el));/* 地平線に近いほど細かい絵 */vec3 t=pow(textureLod(sA,u,uPass>.5?max(lod,2.5):lod).rgb,vec3(2.2));vec3 c=4.*t/(1.-min(t,vec3(.985)))*sMul;if(sNight>.5)c=mix(vec3(dot(c,vec3(.33))),c,.55);
#ifdef SNOW
if(uWx.w>.001){vec2 p=d.xz/(max(d.y,0.)+.22);float n=textureLod(uNoise,p*.045+uTime*.0007,lod).r*.62+textureLod(uNoise,p*.13-uTime*.0011+.4,lod).r*.38,g=max(dot(d,uSunD),0.);vec3 cl=uWx.rgb*(.62+.80*n)*(1.12-.20*max(d.y,0.))+uSunC*(.10*pow(g,24.)+.035*pow(g,3.))*(.5+n);c=mix(c,cl,uWx.w*clamp(.80+.55*(n-.38),0.,1.));}
#endif
float s=max(dot(d,uSunD),0.);vec3 fc=mix(uFogC,uFogS,pow(s,6.)*.75+pow(s,40.)*.25);return mix(fc,c,smoothstep(-.004,.055,d.y));}`+MTNF;
const skyT={};
function makeSky(im){for(const q of TIMES){const t=new T.Texture(im['sky_'+q.k]);t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;skyT[q.k]=t}
  const mt_=n=>{const t=new T.Texture(im[n]);t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return{value:t}};
  const u={...U,mA:mt_('mtA'),mB:mt_('mtB'),sA:{value:null},sAz:{value:0},sNight:{value:0},sMul:{value:V3(1,1,1)},sDisk:{value:V3()}};sky.u=u;
  skyM=new T.Mesh(new T.SphereGeometry(2000,32,18),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}',
    fragmentShader:COMMON+SKYF+`varying vec3 d;void main(){if(uMir>.5){gl_FragColor=vec4(0.);return;}vec3 n=normalize(d);vec3 c=skyC(n,0.);float s=dot(n,uSunD);
if(sNight>.5){float up=smoothstep(.05,.35,n.y)*(1.-smoothstep(.35,.85,c.g/sMul.g));/* 星は、雲の切れ間だけ */vec2 q=n.xz/(n.y+.35)*120.;vec2 i=floor(q),f=fract(q)-.5;float h=h21(i+3.1);
#ifdef SNOW
up*=1.-uWx.w;
#endif
c+=step(.976,h)*smoothstep(.13,0.,length(f))*(h-.97)*22.*up*vec3(.8,.9,1.);c+=sDisk*smoothstep(.99990,.99994,s)+vec3(.05,.06,.09)*pow(max(s,0.),260.);c+=vec3(.022,.018,.021)*exp(-max(n.y,0.)*9.);}
else c+=sDisk*smoothstep(.99990,.99996,s)+sDisk*.02*pow(max(s,0.),900.);c=mtn(n,c,0.);gl_FragColor=vec4(min(c,vec3(90.)),1.);}`}));skyM.renderOrder=-10;skyM.frustumCulled=false;skyM.layers.enable(1);scene.add(skyM);
  seaM=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:COMMON+SKYF+`varying vec3 w;void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec2 p=w.xz;float t=uTime;vec2 g=vec2(0.);float am=1.,fr=.012;for(int i=0;i<4;i++){float e=.5/256./fr*fr;vec2 q=p*fr+t*vec2(.013,.009)*(i==1||i==3?-1.:1.)*(1.+float(i)*.4);float a=texture2D(uNoise,q).r;g+=am*vec2(texture2D(uNoise,q+vec2(.006,0.)).r-a,texture2D(uNoise,q+vec2(0.,.006)).r-a);p=mat2(.8,.6,-.6,.8)*p;fr*=2.7;am*=.62;}
float fa=1./(1.+D*.004);vec3 n=normalize(vec3(g.x*1.9*fa,1.,g.y*1.9*fa));vec3 r=reflect(v,n);r.y=abs(r.y)+.01;float F=.02+.98*pow(1.-max(dot(-v,n),0.),5.);vec3 s=mtn(normalize(r),skyC(normalize(r),2.5),3.);
vec3 deep=(vec3(.018,.045,.052)*(shI(vec3(0.,1.,0.))+uSunC*max(uSunD.y,0.)))*.31831*(1.+g.x*3.);vec3 c=mix(deep,s,F);vec3 h=normalize(uSunD-v);float nh=max(dot(n,h),0.);c+=uSunC*min(dgx(nh,.03+.05*(1.-fa)),60.)*.06*F*max(uSunD.y,.1)*3.;
c+=lampL(vec3(w.x,.3,w.z),vec3(0.,1.,0.))*F*.9;gl_FragColor=vec4(fogIt(min(c,vec3(60.)),w,D,-v),1.);}`});
  const add=(x,z,w,h,y)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h).rotateX(-PI/2),seaM);m.position.set(x,y,z);m.layers.enable(1);scene.add(m);seaMeshes.push(m);return m};sky.sea=add(0,0,5200,5200,-2.7);makeWater(im);
  for(const p of pools)add((p[0]+p[2])/2,(p[1]+p[3])/2,p[2]-p[0],p[3]-p[1],.3)}
function applyTime(i,keep){const q=wx>0?snowDay(TIMES[i],i,wx):TIMES[i],J=SKYJ[q.k],u=sky.u,A=J.az*PI/180,el=q.el*PI/180;U.uSunD.value.set(sin(A)*cos(el),sin(el),-cos(A)*cos(el));U.uSunC.value.set(...q.sun);
  if(u.sA.value&&u.sA.value!==skyT[q.k])u.sA.value.dispose();   // 使わない時間の空の絵（28MB）は、グラフィックのメモリーから下ろす
  u.sA.value=skyT[q.k];u.sAz.value=A;u.sNight.value=q.night;u.sMul.value.set(...q.mul);u.sDisk.value.set(...q.disk);J.sh.forEach((c,k)=>U.uSH.value[k].set(c[0]*q.mul[0],c[1]*q.mul[1],c[2]*q.mul[2]));if(SNOW)snowSH(i,wx);
  U.uBnc.value.set(...q.bnc);U.uFogC.value.set(...q.fog);U.uFogS.value.set(...q.fogS);U.uFogD.value=q.fd;U.uNight.value=q.night;U.uHead.value=q.head;U.uWet.value=q.wet;U.uLit.value=q.lit;U.uTod.value=i;
  const g=q.g;GRADE.ex=g.ex;GRADE.ae=g.ae;GRADE.bk=g.bk;GRADE.sat=g.sat;GRADE.lf.set(...g.lf);GRADE.gn.set(...g.gn);GRADE.lv.set(...(g.lv||[0,1,0]));GRADE.vg=g.vg;GRADE.ray=g.ray;GRADE.sc.set(...g.sc);
  if(glowM)glowM.uniforms.o.value=q.night*q.night*.55+q.night*.12;if(!keep)envT_=0}

/* 遠くの海岸に見えるかすんだ街並み（5つの街を囲む輪）。新潟風の街の南と西は、海ではなく田んぼの平野にする */
const FAR={x:150,z:290,r:1290};
const PLAIN=[[190,960],[190,590],[-190,590],[-430,606],[-760,664],[-1180,640],[-1500,690],[-1900,900],[-1900,2300],[1500,2300],[1120,1690],[800,1340],[470,1100]];
function farCity(){cur='F';for(let i=0;i<330;i++){const a=i/330*TAU+rr(-.01,.01),R=FAR.r+rr(30,470),x=FAR.x+cos(a)*R,z=FAR.z+sin(a)*R,c=.5+.5*sin(a*3+1)*cos(a*5),h=rr(12,34)+(rnd()<.35*c?rr(30,130)*c:0),w=rr(24,60),r=-a-PI/2,fac=pick(['ribbon','glass','punch','stone']),tint=pick(['#fff','#dfe6ea','#e9dfd0']),d=rr(20,40);if(inPoly(PLAIN,x,z-60)||inPoly(PLAIN,x-90,z)||(z>470&&x>-200))continue;/* 山のながめをじゃましない */MUTE=inPoly(NORB,x,z)?1:0;bld({x,z,r,w,d,h:round(h/3.2)*3.2,fac,tint,nosolid:1,y:-1});MUTE=0}
  const g=B('soilT',0,0),n=100;for(let i=0;i<n;i++){const p=(j,R)=>{const a=j/n*TAU,q=R+(R<FAR.r+100?40*sin(a*7)+25*sin(a*17):0);return[FAR.x+cos(a)*q,FAR.z+sin(a)*q]},A=p(i,FAR.r-10),C=p(i+1,FAR.r-10),D=p(i+1,FAR.r+680),E=p(i,FAR.r+680);if((inPoly(PLAIN,A[0],A[1])&&inPoly(PLAIN,C[0],C[1]))||(inPoly(NORB,A[0],A[1])&&inPoly(NORB,C[0],C[1])))continue;const v=[A,C,D,E].map(q=>g.v(q[0],-1.4,q[1],0,1,0,0,0,[.35,.42,.3]));g.up(v[0],v[1],v[2]);g.up(v[0],v[2],v[3])}}

/* ---------- 仕上げ：ためた形をメッシュにする ---------- */
const chunks=[];let stars;
/* 形のデータは、グラフィックへ送ったら手元の分を捨てる（スマホのメモリーを100MBほど空ける）。位置と番号だけは、バトルの地図作りで使うので残す */
const lean=g=>{for(const k of['normal','color','uv','aEm','aTint']){const a=g.attributes[k];(a.data||a).onUpload(function(){this.array=null})}return g};
function finish(){
  packBins();for(const[k,L]of PKB){const[t,m0]=k.split('|'),n2=/^(prop|bush|flower|hedge)2$/.test(m0),m=n2?m0.slice(0,-1):m0;if(!M[m])throw new Error('材料なし '+m);const o=new T.Mesh(lean(geoOf(L)),M[m]);L.length=0;o.name=k;o.matrixAutoUpdate=false;const flat=/^(soil|pave|grav|curb|kerb|tact|cover|road|mark|rtext|paddy|bank)/.test(m),far=t==='F';let l1=0;
    o.renderOrder=m.startsWith('soil')||m==='bank'?3:m.startsWith('pave')||m==='grav'?2:m==='curb'||m==='kerb'?2:m.startsWith('road')?2:m==='tact'?3:m==='mark'?4:m==='rtext'?5:m==='cover'?6:0;if(m!=='rtext'&&m!=='mark'&&m!=='tact'&&m!=='cover'&&m!=='paddy'&&m!=='fine'&&m!=='rail'&&!(GQ.fast&&(n2||m==='prop'||m==='baz'||m==='bush'||m==='bushB'||m==='pf'))){o.layers.enable(1);l1=/^(solid|hedge|flower|bushB?|kerb|curb|prop|baz|pf|balcony|shopB?|sign|roof|grav)$/.test(m)?230:0}scene.add(o);const s=o.geometry.boundingSphere,c={o,x:s.center.x,z:s.center.z,r:s.radius,l1:far?0:l1,sand:far&&s.center.z<-440&&!/^(rockB|soil)/.test(m)?1:0,k:far?1e9:n2?95:m==='fine'?30:m==='hedge'&&t==='N'?330:m==='rail'?110:m==='kerb'||m==='curb'?260:m==='baz'||m==='prop'&&/[TLDSB]/.test(t)?200:m==='prop'||m==='bush'||m==='bushB'||m==='pf'||t!=='N'&&(m==='flower'||m==='hedge')?170:/^(land|soil|paddy|bank|led)/.test(m)?1e9:m==='rtext'?160:m==='cover'?95:m==='tact'?170:m==='mark'||m==='roadSand'?300:560};chunks.push(c);
    if(!flat&&!far&&m!=='fine'&&m!=='rail'&&m!=='pf'){o.layers.enable(3);if(m!=='prop'&&m!=='baz'&&m!=='sign'&&m!=='bush'&&m!=='bushB')o.layers.enable(4);if(m==='leaf'||m==='bush')o.userData.dm=depthLeaf;else if(m==='leafB'||m==='bushB')o.userData.dm=depthLeafB;o.userData.bs=c;stat.push(o)}}
  PKB.clear();
  // 木（インスタンス描画）
  const TG=[0,1,2,3,4,5,6,7].map(k=>treeGeo(k)),TL=TG.map((_,k)=>treeGeo(k,1));
  for(const t in TOWN){const cells={};for(const a of trees){if(a[0]!==t)continue;const v=treeKind(a),c=floor((a[1]+3000)/110)+'_'+floor((a[2]+3000)/110)+'_'+v;(cells[c]=cells[c]||[]).push(a)}
    for(const c in cells){const A=cells[c],m=new T.InstancedMesh(TG[+c.slice(-1)],M.leaf,A.length);let x0=0,z0=0;A.forEach((a,i)=>{mt.makeRotationY(a[4]).scale(V3(a[3],a[3]*rr(.95,1.15),a[3])).setPosition(a[1],0,a[2]);m.setMatrixAt(i,mt);const k=leafTint(a[5],rr(.84,1.12));m.setColorAt(i,new T.Color(...k));x0+=a[1];z0+=a[2]});m.frustumCulled=false;m.matrixAutoUpdate=false;m.layers.enable(1);m.layers.enable(3);scene.add(m);
      x0/=A.length;z0/=A.length;const q={o:m,x:x0,z:z0,r:max(...A.map(a=>hypot(a[1]-x0,a[2]-z0)))+6,k:t==='N'?430:300,tree:1,l1:170,hi:TG[+c.slice(-1)],lo:TL[+c.slice(-1)]};chunks.push(q);m.userData.bs=q;m.userData.tree=1;m.userData.dm=depthLeaf;stat.push(m)}}
  // 電線
  for(const t in wires)if(wires[t].length){const o=wireMesh(wires[t]),s=o.geometry.boundingSphere;scene.add(o);chunks.push({o,x:s.center.x,z:s.center.z,r:s.radius,k:90})}
  // 光のにじみ
  {const g=new T.BufferGeometry(),P=[],C=[],S=[];for(const a of glows){P.push(a[0],a[1],a[2]);C.push(a[4],a[5],a[6]);S.push(a[3])}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('s',new T.Float32BufferAttribute(S,1));
    glowM=new T.ShaderMaterial({uniforms:{o:{value:0},h:{value:800},t:{value:softTex()}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:'attribute float s;attribute vec3 color;uniform float h;varying vec3 c;varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=-p.z;c=color;f=exp(-d*.0036)*smoothstep(1.,5.,d);p.xyz*=1.-min(.6/d,.2);gl_Position=projectionMatrix*p;gl_PointSize=min(s*.8*h*projectionMatrix[1][1]*.5/d,h*.3);if(d<.5)gl_PointSize=0.;}',fragmentShader:'uniform sampler2D t;uniform float o;varying vec3 c;varying float f;void main(){float a=texture2D(t,gl_PointCoord).a;gl_FragColor=vec4(c*(a*a*.7+pow(a,8.)*1.6)*o*f,1.);}'});
    stars=new T.Points(g,glowM);stars.frustumCulled=false;stars.renderOrder=20;stars.layers.enable(1);scene.add(stars)}
  makeFine();makeLights(M.pf.uniforms.tA.value)}
let cullT=0;
function cull(dt){cullT-=dt;if(cullT>0)return;cullT=.35;const x=camera.position.x,z=camera.position.z,q=quality.far*(PHONE?(ride==='ship'?.95:onQuay(x,z,14)?.5:1):ride==='ship'?1.45:1);/* 海ぎわは街が一度に全部見えて重いので、スマホでは細かい物の見える距離を短くする */for(const c of chunks){const d=hypot(c.x-x,c.z-z)-c.r;let v=d<c.k*q&&!(c.sand&&z<-440);/* sand：砂漠から見える所の、遠くのビル */if(v&&c.tree){const f=(c.x-x)*camF.x+(c.z-z)*camF.z;v=f>-c.r-14;const g=d>(PHONE?48:95)?c.lo:c.hi;if(c.o.geometry!==g)c.o.geometry=g}c.o.visible=v;/* 遠くの細かい物と木は、映り込みには描かない（小さすぎて見えないため） */if(c.l1){const w=d<c.l1*(PHONE?1:1.9);if(w!==c.w1){c.w1=w;w?c.o.layers.enable(1):c.o.layers.disable(1)}}}stepFine(x,z);stars.visible=U.uNight.value>.05}

