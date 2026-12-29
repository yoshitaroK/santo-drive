/* ============================================================
   新潟風・上海風の街で使う表面（水田、瓦、川、光る壁、大画面）
   ============================================================ */
/* 遠くの山並み：方角と高さから絵を引き、その時間の日ざしで照らして、かすみをかける */
const MTNF=`uniform sampler2D mA,mB;uniform float uTod;
vec3 mtn(vec3 d,vec3 c,float lod){if(uMtn<.002||d.y>.205||d.y<-.02)return c;float el=asin(d.y)*57.29578;vec2 u=vec2(atan(d.x,-d.z)/6.28318+.5,(max(el,-.1)+.35)/12.);vec4 a=textureLod(mA,u,lod);if(a.a<.004)return c;vec4 b=textureLod(mB,u,lod);
float sh=uTod<.5?b.r:uTod<1.5?b.g:b.b;sh*=sh;vec3 al=g2l(a.rgb);float sn=smoothstep(.20,.55,al.g);al=mix(al*vec3(.80,.74,.86),al,sn);
#ifdef SNOW
al=mix(al,vec3(.74,.77,.82)*(.55+.9*smoothstep(.02,.30,al.g)),uSnw*mix(.62,.92,smoothstep(1.,5.,el)));   // 山も雪をかぶる
#endif
vec3 L=al*(uSunC*sh*(uTod>.5&&uTod<1.5?1.25:1.)+shI(vec3(0.,.9,.2))*.95)*.31831;
float D=(b.a-.35)*32308.+3000.,f=1.-exp(-D*(uTod<.5?.000040:uTod<1.5?.000046:.00007)*(1.25-.55*smoothstep(0.,5.,el)));vec3 hz=skyC(normalize(vec3(d.x,.13,d.z)),5.)*(uTod<.5?vec3(.80,.90,1.02):vec3(.92,.90,.98));return mix(c,mix(L,hz,max(f,smoothstep(.5,-.15,el)*.55)),a.a*uMtn);}`;
/* 水田：鏡のような水面、泥、苗の列。uv=田んぼの中の位置(m)、色=(幅/200,奥行/200,種類)、aTint=番号、aEm=列の向き */
const PADF=`varying vec3 w,k;varying vec2 q;varying float id,dr;
float lineI(float x,float a){float f=floor(x);return f*a+min(x-f,a);}
void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 sz=k.xy*200.;float ty=k.z,ed=min(min(q.x,sz.x-q.x),min(q.y,sz.y-q.y)),t=uTime;vec2 p=w.xz;
float gu=smoothstep(.40,.66,texture2D(uNoise,p*.0042+t*vec2(.0030,.0019)+id*.37).r)*.85+.15*smoothstep(.45,.6,texture2D(uNoise,p*.021-t*.004).r);
vec2 g=vec2(0.);{vec2 a=p*.16+t*vec2(.021,.013),b=p*.47-t*vec2(.031,.022);float a0=texture2D(uNoise,a).r,b0=texture2D(uNoise,b).r;g=vec2(texture2D(uNoise,a+vec2(.008,0.)).r-a0,texture2D(uNoise,a+vec2(0.,.008)).r-a0)+.7*vec2(texture2D(uNoise,b+vec2(.008,0.)).r-b0,texture2D(uNoise,b+vec2(0.,.008)).r-b0);}
float A=mix(.10,1.15,gu)/(1.+D*.012);vec3 n=normalize(vec3(-g.x*A,1.,-g.y*A)),R=reflect(-V,n);R.y=abs(R.y)+.0015;
float lo=clamp(log2(1.+D*.02)*.5+gu*1.2,0.,3.);vec3 sk=mtn(R,skyC(R,lo),lo*.5);
if(uPass<.5&&uReflK>.5){vec4 z=uReflM*vec4(w,1.);vec2 u=z.xy/z.w+n.xz*vec2(.30,.55)/(1.+D*.03);vec4 r=textureLod(uRefl,clamp(u,.002,.998),gu*1.4);r=mix(r,textureLod(uRefl,clamp(u+vec2(0.,.006*gu),.002,.998),1.+gu),.35);sk=r.rgb+max(1.-r.a,0.)*sk;}
float nv=max(dot(n,V),0.),F=.02+.98*pow(1.-nv,5.);
float sh=uSunC.x>.001?shadow(w,vec3(0.,1.,0.),uSunD.y):0.;vec3 vis=vec3(skyVis(w,vec3(0.,1.,0.)));vec3 lp=lampL(vec3(w.x,.05,w.z),vec3(0.,1.,0.))*3.1416+headL(w+vec3(0.,.3,0.),vec3(0.,1.,0.));
vec3 amb=shI(vec3(0.,1.,0.))*vis+lp,sun=uSunC*max(uSunD.y,0.)*sh;
float n1=texture2D(uNoise,p*.19+id).r,n2=texture2D(uDet,p*.42).r;vec3 mud=mix(vec3(.052,.038,.024),vec3(.098,.072,.045),n1*.7+.3*n2)*(ty>1.5?1.15:1.);if(ty>2.5){float dp=max(dr,0.),cau=texture2D(uNoise,p*.55+t*vec2(.05,.03)).r*texture2D(uNoise,p*.63-t*vec2(.04,.05)).r;mud=vec3(.36,.245,.135)*(.70+.45*n1+.25*n2)*(1.+2.2*smoothstep(.22,.42,cau)*exp(-dp*1.6)*sh)*mix(.55,1.,smoothstep(0.,.12,dp))*exp(-vec3(1.45,.76,.66)*dp*(1.+.55/max(V.y,.35)))+vec3(.011,.034,.040)*(1.-exp(-dp*.95));mud*=.80+.40*texture2D(uNoise,p*.033+.4).r;}   // オアシスの水：浅い所は底の砂がすけて、深い所は青緑
else mud=mix(mud,vec3(.030,.034,.014),smoothstep(.9,.1,ed)*(.3+.6*n1));
vec3 c=mud*(amb+sun)*.31831*.85*(1.-F)+sk*F;
vec3 H=normalize(V+uSunD);float nh=max(dot(n,H),0.);c+=uSunC*min(dgx(nh,.018+.05*gu),160.)*.05*F*sh*max(uSunD.y,.12)*2.4;
if(ty<1.75){float s=dr>.5?p.x:p.y,l=dr>.5?p.y:p.x,x=s/.30,fw=max(fwidth(x),.001),hg=ty<.5?.13:.34,hw=ty<.5?.20:.52;float co=(lineI(x+hw*.5+fw*.5+.0,hw)-lineI(x+hw*.5-fw*.5,hw))/fw;
float y=l/.1714,fy=max(fwidth(y),.001),cy=(lineI(y+.3+fy*.5,.6)-lineI(y+.3-fy*.5,.6))/fy;co*=mix(cy,.75,.35);float ct=min(length(V.xz)/max(V.y,.006),60.),ac=abs(dr>.5?V.x:V.z)/max(length(V.xz),.01);
float g1=ty<.5?.055:.5,cv=1.-exp(-(co*(ty<.5?.75:1.9)+hg*ct*(.05+.75*ac)*g1));cv=min(cv,ty<.5?.50:.965);cv*=smoothstep(.18,.38,ed)*(ty<.5?smoothstep(RICE_R*.55,RICE_R*.98,D):mix(.75,1.,smoothstep(RICE_R*.55,RICE_R*.98,D)));
float wv=texture2D(uNoise,p*.016+t*vec2(.012,.007)).r,vn=texture2D(uNoise,p*.045+id*.7).r;vec3 gr=(ty<.5?vec3(.118,.205,.036):mix(vec3(.105,.215,.026),vec3(.165,.285,.042),vn))*(.72+.5*wv)*(.8+.4*vn);
#ifdef SNOW
gr=mix(gr,vec3(.36,.27,.14)*(.6+.8*vn),snM(p));cv*=1.-.45*snM(p);   // 冬の田んぼ：刈ったあとの株
#endif
float bk=pow(max(dot(-V,uSunD),0.),3.);
vec3 gl=gr*(amb*.78+uSunC*sh*(.30+.45*max(uSunD.y,0.)+bk*1.3))*.31831+sk*(ty<.5?.03:.05)*F;c=mix(c,gl,cv);}
#ifdef SNOW
{float sk=snM(p);if(sk>.002){vec4 s1=texture2D(uSnT,p*.21),s2=texture2D(uSnT,p*.037+id*.7);float pn=s2.b*.66+s1.b*.34+.16*smoothstep(1.6,.1,ed),k=smoothstep(.335,.385,pn)*sk;vec3 sn=normalize(vec3((s1.r*2.-1.)*.42,1.,(s1.g*2.-1.)*.42)),sa=vec3(.82,.84,.87)*(.93+.10*s1.b);
if(ty<1.75){float s=dr>.5?p.x:p.y,l=dr>.5?p.y:p.x,x=s/.30,y=l/.1714,fx=max(fwidth(x),.001),fy=max(fwidth(y),.001),a=(lineI(x+.22+fx*.5,.44)-lineI(x+.22-fx*.5,.44))/fx,b=(lineI(y+.3+fy*.5,.6)-lineI(y+.3-fy*.5,.6))/fy,e=clamp(a*mix(b,.6,.3)*smoothstep(.2,.45,ed)*(.35+1.1*s1.a),0.,1.)*smoothstep(.62,.40,pn);
sa=mix(sa,vec3(.30,.22,.12),e*.62);sn=normalize(sn+vec3(dr>.5?1.:0.,0.,dr>.5?0.:1.)*sin(x*6.2832)*.10/(1.+fx*6.));}   // 雪から出た株の列
sa=mix(sa*.72,sa,smoothstep(.36,.46,pn));vec3 L=sa*(shI(sn)*vis+uBnc*.24*vis+lp+uSunC*max(dot(sn,uSunD),0.)*sh)*.31831;c=mix(c,L,k);}}
#endif
gl_FragColor=vec4(fogIt(min(c,vec3(60.)),w,D,V),1.);}`;
const PADV=`attribute vec3 color;attribute float aEm,aTint;varying vec3 w,k;varying vec2 q;varying float id,dr;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;k=color;q=uv;id=aTint;dr=aEm;gl_Position=projectionMatrix*viewMatrix*p;}`;
/* 川：海と同じ波に、街の明かりの映り込みを縦に流して足す */
const RIVF=`varying vec3 w;void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec2 p=w.xz;float t=uTime;vec2 g=vec2(0.);float am=1.,fr=.012;for(int i=0;i<4;i++){vec2 q=p*fr+t*vec2(.013,.009)*(i==1||i==3?-1.:1.)*(1.+float(i)*.4);float a=texture2D(uNoise,q).r;g+=am*vec2(texture2D(uNoise,q+vec2(.006,0.)).r-a,texture2D(uNoise,q+vec2(0.,.006)).r-a);p=mat2(.8,.6,-.6,.8)*p;fr*=2.7;am*=.62;}
float fa=1./(1.+D*.004);vec3 n=normalize(vec3(g.x*1.9*fa,1.,g.y*1.9*fa));vec3 r=reflect(v,n);r.y=abs(r.y)+.01;float F=.02+.98*pow(1.-max(dot(-v,n),0.),5.);vec3 rn=normalize(r),s=mtn(rn,skyC(rn,2.5),3.);
float e=smoothstep(0.,60.,min(min(w.x-RX0,RX1-w.x),min(w.z-RZ0,RZ1-w.z))),rv=e*(1.-smoothstep(0.,150.,length(max(abs(w.xz-vec2(626.,360.))-vec2(42.,180.),0.))));   // rv=1 川の中（緑）、河口から先は0（海の青）
if(uPass<.5&&uReflK>.5&&e>0.){vec3 pp=w;pp.y+=2.*(uMirY-w.y)*D/(D+110.);vec4 q=uReflM*vec4(pp,1.);vec2 u=q.xy/q.w+n.xz*vec2(.10,.05);float st=.010+.030*fa;vec3 m=vec3(0.);float ws=0.;for(int i=-4;i<=4;i++){float x=float(i),k=exp(-x*x*.10);vec2 uu=u+vec2(n.x*x*.012,x*st);k*=step(0.,uu.y)*step(uu.y,1.)+.02;m+=min(textureLod(uRefl,clamp(uu,.003,.997),1.6+abs(x)*.35).rgb,vec3(14.))*k;ws+=k;}s=mix(s,m/ws*(1.+.55*uNight),e);}
vec3 deep=(mix(vec3(.018,.045,.052),vec3(.030,.043,.036),rv)*(shI(vec3(0.,1.,0.))+uSunC*max(uSunD.y,0.)))*.31831*(1.+g.x*3.);vec3 c=mix(deep,s,F*mix(1.,.92,uNight*e)+.10*uNight*e);vec3 h=normalize(uSunD-v);float nh=max(dot(n,h),0.);c+=uSunC*min(dgx(nh,.03+.05*(1.-fa)),60.)*.06*F*max(uSunD.y,.1)*3.;
c+=lampL(vec3(w.x,.3,w.z),vec3(0.,1.,0.))*F*.9;gl_FragColor=vec4(fogIt(min(c,vec3(60.)),w,D,-v),1.);}`;
Object.assign(SURF,{
/* 屋根。uv=(軒に沿ったm, 軒から上へのm)、aTint 0=いぶし・釉薬の桟瓦 1=波板 2=中国風の丸瓦 3=銅板・板ぶき */
roof:`float kd=floor(vM+.5),nr=1.-smoothstep(16.,60.,D);vec3 Tn=normalize(cross(vec3(0.,1.,0.),Ng)+vec3(1e-4,0.,0.)),Bn=cross(Ng,Tn);float n1=texture2D(uNoise,vP.xz*.11+vP.y*.07).r,n2=texture2D(uDet,vU*.5).r;ao=.92;
if(kd<.5){vec2 q=vU/vec2(.29,.25);float fx=fract(q.x),fy=fract(q.y),hs=h21(floor(q)+.5);float sx=sin(fx*6.2832),bx=cos(fx*6.2832+.5*sx);N=normalize(Ng+(Tn*bx*.62-Bn*.17+Bn*smoothstep(.12,.0,fy)*.5)*nr);ao=mix(.86,(.52+.48*smoothstep(1.,.80,fy))*(.74+.26*(sx*.5+.5)),nr);alb*=(.82+.36*hs*nr+.18*(1.-nr))*(.72+.5*n1);ro=.34+.16*n1;}
else if(kd<1.5){float x=vU.x/.105*6.2832,f2=1.-smoothstep(6.,22.,D);N=normalize(Ng+Tn*cos(x)*.55*f2);ao=mix(.9,.75+.25*(sin(x)*.5+.5),f2);float ru=smoothstep(.50,.72,n1*.65+texture2D(uNoise,vec2(vU.x*.35,vU.y*.05)).r*.5);alb=mix(alb*(.8+.4*n2),vec3(.16,.062,.026)*(.6+.8*n2),ru*.85);ro=.45+.35*ru;me=.25*(1.-ru);}
else if(kd<2.5){float fx=fract(vU.x/.23),fy=fract(vU.y/.18),t=abs(fx-.5)*2.;float up=step(t,.56),s=up>.5?(fx-.5)/.28:(fx<.5?fx/.22:(fx-1.)/.22);N=normalize(Ng+(Tn*(up>.5?s*.95:-s*.55)-Bn*.10)*nr);ao=mix(.72,(up>.5?1.:.45+.2*t)*(.72+.28*smoothstep(1.,.84,fy)),nr);alb*=(.7+.6*n1)*(.85+.3*h21(floor(vU/vec2(.23,.18)))*nr);ro=.72;}
else{float fy=fract(vU.y/.32);N=normalize(Ng-Bn*.12*nr);ao=mix(.9,.62+.38*smoothstep(1.,.86,fy),nr);alb*=(.7+.6*n1)*(.8+.4*n2);ro=.6;}
em=vC*vE*mix(0.,1.,uNight);`,
/* 刈り込んだ生垣・低い木 */
hedge:`vec3 a=abs(Ng);vec2 q=a.x>.62?vP.zy:a.y>.62?vP.xz:vP.xy;float n2=texture2D(uNoise,q*.19).r;vec2 u=q*1.18;vec3 l=mix(g2l(texture2D(tA,u).rgb),g2l(texture2D(tA,vec2(u.y,-u.x)*.86+.37).rgb),smoothstep(.42,.58,texture2D(uNoise,q*.47+.2).r));
float h=dot(l,vec3(.3,.6,.1)),k=smoothstep(.02,.15,h),fd=exp(-D*.03);vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,Ng),r2=cross(Ng,px);float dt=dot(px,r1);N=normalize(abs(dt)*Ng-sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)*.5*fd+Ng*1e-9);
#ifdef FLOWER
float m=smoothstep(.07,.16,l.b);alb=mix(l*vec3(.95,1.02,.9),vec3(dot(l,vec3(.4)))*(vC*1.5+.05),m);trans=.5;
#else
alb=l*mix(vec3(1.),vC/vec3(.198,.323,.069),.5);trans=.35;
#endif
alb*=.8+.4*n2;ro=.6;spK=.45;ao=mix(.45,1.,k)*mix(.55,1.05,smoothstep(0.,.6,vP.y));`,
/* ビニールハウスのフィルム */
vinyl:`float n1=texture2D(uNoise,vec2(vP.x+vP.z,vP.y)*.33).r,n2=texture2D(uNoise,vec2(vP.z*.16,vP.y*.5+vP.x*.1)).r;N=normalize(Ng+vec3(n1-.5,(n2-.5)*.5,n1-.5)*.42);ro=.16+.25*n1;trans=.6;alb*=.72+.35*n2;alb=mix(alb,vec3(.13,.24,.07),.62*smoothstep(1.35,.25,vP.y+n1*.7));em=vec3(1.,.85,.6)*.0;`,
/* 稲の苗 */
rice:`ro=.55;trans=.9;spK=.35;ao=mix(.55,1.,smoothstep(0.,.09,vL.y));alb*=.8+.5*texture2D(uNoise,vP.xz*.35).r;N=normalize(Ng+vec3(0.,.9,0.));`,
/* 高いビル。uv=(壁に沿ったm, 高さm)、aTint=模様の番号+乱数、aEm=光の強さ */
led:`float hs=fract(vM),hq=floor(hs*91.),st=floor(vM+.0005),t=uTime,Hh=vE;vec3 Tn=normalize(cross(vec3(0.,1.,0.),Ng)+vec3(1e-4,0.,0.));float bay=st>3.5&&st<4.5?2.6:1.55,fl=3.9;vec2 g=vU/vec2(bay,fl),id=floor(g),f=fract(g),fw=clamp(fwidth(g),.001,1.);
float mx=st>3.5&&st<4.5?.30:.085,my=st>3.5&&st<4.5?.30:.17;float li=(floor(g.x+fw.x*.5+mx*.5)*mx+min(fract(g.x+fw.x*.5+mx*.5),mx)-floor(g.x-fw.x*.5+mx*.5)*mx-min(fract(g.x-fw.x*.5+mx*.5),mx))/fw.x,lj=(floor(g.y+fw.y*.5)*my+min(fract(g.y+fw.y*.5),my)-floor(g.y-fw.y*.5)*my-min(fract(g.y-fw.y*.5),my))/fw.y;float fr=clamp(1.-(1.-li)*(1.-lj),0.,1.);
float dt=texture2D(uDet,vU*.31).r,lo=texture2D(uNoise,vU*.013+hs).r;ro=.34;me=.35;alb*=(.72+.4*dt);vec2 ii=id+hq;float s=h21(ii),s2=h11(s*91.7+3.),s3=h11(s*37.1+7.);
gM=1.-fr;gF=.13+.10*lo;vec3 gt=mix(vec3(.035,.050,.062),vC*.10,.55)*(.55+.9*lo);gC=gt*shI(Ng)*.34*skyVis(vP,Ng)+gt*uSunC*max(dot(Ng,uSunD),0.)*.05;
{vec2 wv=(vec2(h21(ii*1.7),h21(ii*2.3+5.))-.5)*.030;N=normalize(Ng+(Tn*wv.x+vec3(0.,wv.y,0.))*(1.-fr)*(1.-smoothstep(60.,260.,D))+vec3(0.,.075,0.));}
float far=smoothstep(.20,.70,max(fw.x,fw.y)),rfl=h11(id.y*3.1+hq*.55),zn=h21(vec2(floor((id.x+floor(rfl*37.))/(4.+floor(fract(rfl*7.)*8.))),id.y)+hq*.19),lp=uLit*(.10+1.15*rfl*rfl),bz=step(1.-lp,mix(zn,s,step(.90,s2)))*step(.001,uLit);vec3 lc=mix(mix(vec3(.80,.90,1.),vec3(1.,.95,.86),s3),vec3(1.,.70,.40),step(.70,s2));float rl=.55+.45*smoothstep(0.,1.,f.y);lc=mix(lc,mix(vec3(.78,.88,1.),vec3(1.,.78,.52),step(.62,h11(rfl*91.+floor(id.x/9.)))),.75);gC+=lc*mix(bz*(.55+.45*s3)*rl,lp*.62,far)*(.30+1.05*uNight)*(st>3.5&&st<4.5?.8:.62);
/* 近く：ガラスの奥の部屋（天井の灯り・床・奥の壁）と、わくの厚み */
{vec2 bm=vec2(bay,fl),fm=fw*bm;float k2=1.-smoothstep(.03,.085,max(fm.x,fm.y));if(k2>0.){vec2 e2=vec2(min(f.x,1.-f.x)*bay-mx*bay*.5,min(f.y-my,1.-f.y)*fl);
if(fr<1.){vec3 rd=vec3(-dot(V,Tn),-V.y,max(dot(V,Ng),.05));float y1=max(f.y-my,0.)*fl,hc=fl*(1.-my)-y1,tb=7.5/rd.z,tc=rd.y>1e-3?hc/rd.y:1e5,tf=rd.y<-1e-3?-y1/rd.y:1e5,th=min(tb,min(tc,tf)),x=g.x*bay+rd.x*th,z=rd.z*th,w=fm.x+th*.004;
float r7=h11(id.y*5.3+hq*.7),lit=mix(.30+.70*step(.45,r7),clamp(lp*1.1+.10*step(.6,r7),0.,1.),uNight);vec3 c;
if(tc<=min(tb,tf)){float a=abs(fract(z/2.1)-.5)*2.1,b=abs(fract(x/2.6+.3)-.5)*2.6,l=clamp((.10-a)/(w*2.5)+.5,0.,1.)*clamp((.75-b)/(w*2.)+.5,0.,1.);c=vec3(.17,.175,.18)*(1.-.10*step(.47,abs(fract(x/.6)-.5))*step(w,.05))+vec3(3.2,3.1,2.9)*l;}
else if(tf<=tb)c=vec3(.075,.072,.070)*(.8+.5*texture2D(uNoise,vec2(x,z)*.23).r);
else{float q=h11(floor(x/3.1)+id.y*7.+hq),yb=y1+rd.y*th;c=mix(vec3(.17,.16,.15),vec3(.10,.12,.15),step(.6,q))*(.75+.5*q);c=mix(c,vec3(.05,.045,.04),step(abs(fract(x/3.1)-.5),.14)*step(yb,2.1));}
c*=lit*exp(-z*.085)*(.55+.9*uNight)*mix(vec3(1.),lc,.5);c+=gt*shI(Ng)*.22*exp(-z*.5)*skyVis(vP,Ng);float bl=step(h21(ii+3.7),.22),bh=(.25+.55*s2)*fl*(1.-my);if(bl>.5&&hc<bh)c=vec3(.30,.29,.27)*(shI(Ng)*.10*skyVis(vP,Ng)+lit*.35*(.4+uNight))*(.82+.18*step(.35,fract(y1/.05)));
gC=mix(gC,c,k2*(1.-far));gC*=mix(1.,mix(.35,1.,smoothstep(0.,.22,min(e2.x,e2.y))),k2);}
float bv=smoothstep(.035,0.,min(e2.x<0.?-e2.x:9.,e2.y<0.?-e2.y:9.));N=normalize(N+(Tn*(f.x>.5?-1.:1.)*step(e2.x,0.)*.6+vec3(0.,(f.y<.5?1.:-1.)*step(0.,e2.x)*step(e2.y,0.)*.6,0.))*bv*fr*k2);}}
if(uNight>.03){vec3 e=vec3(0.);float n=uNight*uNight,y=vP.y,q=fract(t*.012+hs*3.);
#define TW(q,i) max(0.,1.-abs(mod((q)*6.-i+3.,6.)-3.))
#define LP(q) (vec3(.04,.20,1.)*TW(q,0.)+vec3(.03,.62,1.)*TW(q,1.)+vec3(.62,.72,.80)*TW(q,2.)+vec3(1.,.50,.13)*TW(q,3.)+vec3(1.,.12,.42)*TW(q,4.)+vec3(.40,.09,1.)*TW(q,5.))
vec3 p1=LP(q),p2=LP(q+.19);
if(st<.5){float w=3.*1.55,x=vU.x/w,a=max(fwidth(x),.001),c=.10,l=(floor(x+a*.5+c*.5)*c+min(fract(x+a*.5+c*.5),c)-floor(x-a*.5+c*.5)*c-min(fract(x-a*.5+c*.5),c))/a;float r=.35+.65*pow(.5+.5*sin(y*.055-t*.55+floor(x+.5)*.35),2.);e=mix(p1,p2,clamp(y/150.,0.,1.))*l*r*9.;}
else if(st<1.5){float x=vU.y/(fl*3.),a=max(fwidth(x),.001),c=.07,l=(floor(x+a*.5)*c+min(fract(x+a*.5),c)-floor(x-a*.5)*c-min(fract(x-a*.5),c))/a;float r=.18+1.5*exp(-pow(fract(y*.0075-t*.045+hs)-.5,2.)*46.);e=mix(p2,vec3(.9,.95,1.),.25)*l*r*12.;}
else if(st<2.5){float a=texture2D(uNoise,vU*vec2(.0085,.0060)+t*vec2(.004,-.007)).r-.5,w1=sin(vU.x*.10+y*.055-t*.42+a*7.),w2=sin(y*.082-vU.x*.05+t*.30+a*5.+hs*20.);float v=smoothstep(-.7,.9,w1);e=mix(p1*.75,p2*1.25,v)*(.16+1.15*pow(.5+.5*w2,2.2))+vec3(.75,.85,1.)*.9*pow(max(0.,w1*w2),9.);float vl=(floor(g.x+fw.x*.5+.13)*.26+min(fract(g.x+fw.x*.5+.13),.26)-floor(g.x-fw.x*.5+.13)*.26-min(fract(g.x-fw.x*.5+.13),.26))/fw.x;e*=(.34+3.3*vl)*(1.-.45*lj)*1.45;}
else if(st<3.5){e=vec3(1.,.80,.52)*lj*.35*step(.8,h11(id.y*7.7+hq*.37));}
else if(st<4.5){float a=fract(vU.y/19.5);e=vC*vec3(1.,.66,.32)*fr*(.35+2.3*exp(-a*3.2))*1.1;}
else{float a=.5+.5*sin(y*.09-t*.5);e=mix(p1,p2,a)*fr*2.2;}
em=e*n*Hh;}`,
/* 大画面：広告を順番に映す。uv=0..1、色=(列,段,枚数) */
scr:`float T0=uTime/6.5+vM*5.,k=floor(T0),q=fract(T0);float wi=smoothstep(.90,1.,q);float s=mod(k+step(vU.x,wi)*step(.0001,wi)+floor(vM*8.),8.);vec2 o=vec2(mod(s,4.),floor(s/4.));vec3 c=g2l(texture2D(tA,vec2((o.x+clamp(vU.x,.004,.996))*.25,.5-(o.y+1.-clamp(vU.y,.008,.992))*.125)).rgb);
vec2 px=vU*vec2(220.,112.);float fd=1.-smoothstep(.2,.8,max(fwidth(px.x),fwidth(px.y)));vec2 a=abs(fract(px)-.5);c*=mix(1.,1.25*smoothstep(.5,.30,max(a.x,a.y)),fd);c*=.9+.1*sin(vU.y*40.-uTime*3.);c*=1.-.62*smoothstep(.30,.95,dot(c,vec3(.3,.6,.1)));alb=c*.25+.01;ro=.3;em=c*mix(1.5,4.6,uNight);`
});
for(const k of['roof','rice','hedge','vinyl','led','scr'])SURF[k]='{'+SURF[k]+'}';   // 変数の名前がぶつからないように囲む
/* 空の材料ができたあとに、水の材料を作る */
let paddyM,riverM,riceM=null,riceI=null,padTex=null;
const RICE_R=17,RIV={x0:350,x1:960,z0:30,z1:700};
function makeWater(im){const u=sky.u;
  paddyM=new T.ShaderMaterial({uniforms:u,defines:GQ.fast?{FAST:1,RICE_R:RICE_R+'.'}:{RICE_R:RICE_R+'.'},vertexShader:PADV,fragmentShader:COMMON+SKYF+PADF,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});M.paddy=paddyM;
  riverM=new T.ShaderMaterial({uniforms:u,defines:{RX0:RIV.x0+'.',RX1:RIV.x1+'.',RZ0:RIV.z0+'.',RZ1:RIV.z1+'.'},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:COMMON+SKYF+RIVF});
  const m=new T.Mesh(new T.PlaneGeometry(RIV.x1-RIV.x0,RIV.z1-RIV.z0).rotateX(-PI/2),riverM);m.position.set((RIV.x0+RIV.x1)/2,-2.62,(RIV.z0+RIV.z1)/2);m.layers.enable(1);m.matrixAutoUpdate=true;scene.add(m);seaMeshes.push(m);sky.river=m}
/* 近くの苗：車のまわりの田んぼにだけ立てる */
function makeRice(){const g=new Geo(),S=2.4;for(let r=0;r<8;r++)for(let i=0;i<14;i++){const x=(i+.5)*S/14-S/2,z=(r+.5)*.30-S/2;for(let b=0;b<4;b++){const a=rnd()*TAU,h=rr(.10,.17),o=rr(.02,.055),w=.0075,ca=cos(a),sa=sin(a),X=x+rr(-.012,.012),Z=z+rr(-.012,.012),k=rr(.8,1.2),c0=[.060*k,.115*k,.020],c1=[.150*k,.260*k,.045],n=[ca*.5,.6,sa*.5],P=[[X-sa*w,-.02,Z+ca*w],[X+sa*w,-.02,Z-ca*w],[X+sa*w*.8+ca*o*.45,h*.62,Z-ca*w*.8+sa*o*.45],[X-sa*w*.8+ca*o*.45,h*.62,Z+ca*w*.8+sa*o*.45],[X+ca*o*1.5,h,Z+sa*o*1.5]],v=P.map((p,j)=>g.v(p[0],p[1],p[2],...n,x,z,j<2?c0:c1,0,0));g.I.push(v[0],v[1],v[2],v[0],v[2],v[3],v[3],v[2],v[4])}}
  const m=mat('rice',[null,null,padTex],{RICE:1,TWOSIDE:1,RICE_R:RICE_R+'.',RICE_O:'vec2(-190.,590.)',RICE_S:'vec2(380.,370.)'},{side:T.DoubleSide});riceI=new T.InstancedMesh(g.build(),m,220);riceI.frustumCulled=false;riceI.count=0;riceI.layers.enable(1);riceI.instanceMatrix.setUsage(T.DynamicDrawUsage);riceI.visible=false;scene.add(riceI)}
const _rm=new T.Matrix4();
function drawRice(){if(!riceI)return;const x=camera.position.x,z=camera.position.z,on=camera.position.y<14&&x>-215&&x<215&&z>565&&z<985;riceI.visible=on;if(!on)return;let n=0;const S=2.4,i0=floor((x-RICE_R)/S),i1=floor((x+RICE_R)/S),j0=floor((z-RICE_R)/S),j1=floor((z+RICE_R)/S);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const X=(i+.5)*S,Z=(j+.5)*S,dx=X-x,dz=Z-z;if(dx*dx+dz*dz>(RICE_R+1.4)**2||dx*camF.x+dz*camF.z<-2.5)continue;const p=padAt(X,Z)||padAt(X-S/2,Z-S/2)||padAt(X+S/2,Z+S/2)||padAt(X-S/2,Z+S/2)||padAt(X+S/2,Z-S/2);if(!p||p.ty>1.6||n>=220)continue;const r=p.dr?1:0;_rm.set(r?0:1,0,r?1:0,X,0,1,0,PADY,r?-1:0,0,r?0:1,Z,0,0,0,1);riceI.setMatrixAt(n++,_rm)}
  riceI.count=n;riceI.visible=n>0;riceI.instanceMatrix.needsUpdate=true}
/* 街ごとの鏡の高さと、遠くの山の見え方 */
function townLight(){const x=camera.position.x,z=camera.position.z,N=TOWN.N,d=hypot(max(N.x0-x,0,x-N.x1),max(N.z0-z,0,z-N.z1));U.uMtn.value=1-clamp((d-12)/82,0,1);const n=d<6||hypot(x-POND.x,z-POND.z)<75?1:0;U.uMirS.value=n;U.uMirY.value=n?PADY:.06;if(sky.river)sky.river.visible=x>120&&z>-330}
