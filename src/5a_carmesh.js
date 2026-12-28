/* ============================================================
   乗用車の形：式で作った曲面を三角形にしたもの（assets/cars.bin。作り方は dev/make-assets/cars.py）
   片側だけ入っているので、読むときに反対側を写す（終わりの one 個の番号は、ワイパーのように片方だけの部品）
   ============================================================ */
const CAR3=window.CARS3||{};let car3;
function carShape(k,o={}){const q=CAR3[k],g=new Geo(),n=q.n,E=o.drv||1;if(!car3)car3=unpack(CAR3.data,CAR3.size);
  const r=new Rd(car3,q.o),P=[r.d16(n),r.d16(n),r.d16(n)],N=[r.d16(n),r.d16(n)],I=r.ix(q.t),C=r.u8(n),A=r.u8(n),W=[r.u8(n),r.u8(n)];
  for(const s of[1,-1]){const b=g.n;for(let i=0;i<n;i++){let x=N[0][i]/2047,y=N[1][i]/2047,z=1-abs(x)-abs(y);if(z<0){const u=x;x=(1-abs(y))*(u<0?-1:1);y=(1-abs(u))*(y<0?-1:1)}const l=hypot(x,y,z),p=q.pal[C[i]],m=p[3],X=P[0][i]*q.s*s,Y=P[1][i]*q.s,Z=P[2][i]*q.s;
      if(m===2){const G=q.cab[p[4]];g.v(X,Y,Z,s*x/l,y/l,z/l,G[3],G[4],G,G[5]||E,2)}else if(m===2.1)g.v(X,Y,Z,s*x/l,y/l,z/l,0,0,p,0,2);else if(p[5]){const r=CAR3.pics[p[5]-1];g.v(X,Y,Z,s*x/l,y/l,z/l,lerp(r[0],r[2],W[0][i]/255),lerp(r[1],r[3],W[1][i]/255),p,p[4],m)}else g.v(X,Y,Z,s*x/l,y/l,z/l,A[i]/252,-1,p,p[4],m)}
    for(let i=0;i<(s>0?q.t:q.t-(q.one||0));i+=3)s>0?g.I.push(b+I[i],b+I[i+1],b+I[i+2]):g.I.push(b+I[i],b+I[i+2],b+I[i+1])}
  return g}
/* 灯火・格子・ホイール・番号札の絵（assets/lamps.webp。Blender で撮ったもの） */
const lampTex=im=>{const t=new T.Texture(im.lamps);t.anisotropy=min(maxAniso,4);t.needsUpdate=true;return t};
const PICN=['headR','headK','tailH','tailV','headW','headS','rimA','tailW','tailS','rimS','grilH','grilB','lampT','plateW','plateL','plateB','plateY','plateG','destL','destT','destS','logo'],PIC=k=>CAR3.pics[PICN.indexOf(k)];
/* 絵を貼った四角。q=左下→右下→右上→左上（外から見て） ty 0=光らない 1=前 2=後ろ 5=表示灯 */
const picQ=(g,q,k,ty=0,c=[1,1,1])=>{const r=PIC(k),u=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],a=q[0],b=q[1],d=q[3],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...n)||1,o=g.n;for(let i=0;i<4;i++)g.v(...q[i],n[0]/l,n[1]/l,n[2]/l,...u[i],c,ty,8);g.I.push(o,o+1,o+2,o,o+2,o+3)};
/* 車輪：タイヤの丸い肩＋ホイールの絵（走った分だけ回る） */
function wheelPic(g,x,y,z,r,w,s,k){const n=LO?9:20,pr=LO?[[-.5,.90],[0,1],[.5,.90],[.48,.70]]:[[-.5,.64],[-.5,.90],[-.38,.985],[-.18,1],[.18,1],[.38,.985],[.5,.91],[.5,.72],[.42,.685]],pt=[];if(!x)for(;pr[0][0]<-.2;)pr.shift();   // 二輪は、左右で半分ずつ
  for(const q of pr)for(let j=0;j<=n;j++){const a=j/n*TAU;pt.push([x+q[0]*w*s,y+sin(a)*q[1]*r,z+cos(a)*q[1]*r*s])}skin(g,pt,pr.length,n+1,()=>[3,TIRE]);
  const p=PIC(k),cu=(p[0]+p[2])/2,cv=(p[1]+p[3])/2,hu=(p[2]-p[0])/2*.985,hv=(p[3]-p[1])/2*.985,R=pr[pr.length-1],id=k==='rimS'?9.4:9,V=(q,o,a,nx)=>g.v(x+o*w*s,y+sin(a)*q*R[1]*r,z+cos(a)*q*R[1]*r*s,nx*s,sin(a)*sqrt(1-nx*nx),cos(a)*sqrt(1-nx*nx)*s,cu-cos(a)*q*hu*s,cv+sin(a)*q*hv,[1,1,1],0,id);
  const rg=LO?[[1,R[0],1],[0,R[0]-.1,1]]:[[1,R[0],.9],[.90,R[0]-.05,.96],[.45,R[0]-.10,.99],[0,R[0]-.04,1]];for(let i=0;i+1<rg.length;i++){const a=rg[i],b=rg[i+1],o=g.n;for(let j=0;j<=n;j++){V(a[0],a[1],j/n*TAU,a[2]);V(b[0],b[1],j/n*TAU,b[2])}for(let j=0;j<n;j++){const q=o+j*2;g.I.push(q,q+1,q+2);if(b[0])g.I.push(q+1,q+3,q+2)}}}
/* 街を走る車。車輪は [半径, 前, 後ろ, 左右, 幅, 絵] */
const WH={sedan:[.325,1.40,-1.36,.785,.205,'rimA'],kei:[.28,1.22,-1.24,.635,.155,'rimS'],taxi:[.315,1.34,-1.38,.740,.190,'rimS'],cab:[.33,1.46,-1.40,.795,.195,'rimS'],suv:[.375,1.44,-1.40,.850,.225,'rimA'],ktruck:[.265,1.10,-1.02,.655,.15,'rimS'],truck:[.37,1.92,-1.55,.79,.24,'rimS'],bus:[.48,2.50,-2.25,1.10,.29,'rimS'],coach:[.48,2.90,-2.65,1.10,.29,'rimS'],busc:[.48,2.90,-2.65,1.10,.29,'rimS']};
function newCar(k){const g=carShape(k+(LO?'_':'')),w=WH[k];for(const s of[-1,1])for(const z of[w[1],w[2]])wheelPic(g,s*w[3],w[0],z,w[0],w[4],s,w[5]);return g}
/* 電動スクーターと乗る人 */
function newMoto(k){const g=carShape(k+(LO?'_':''));for(const z of[.62,-.55])for(const s of[-1,1])wheelPic(g,0,.22,z,.22,.10,s,'rimA');return g}
/* 上海風のタクシー（架空の会社「銀帆出租」）：下が青緑、上がクリーム色 */
function taxiS2(){const g=newCar('sedan'),pw=PIC('plateW'),pb=PIC('plateB');for(let i=0;i<g.n;i++){if(g.M[i]===1&&g.C[i*3]>.99)g.E[i]=1;else if(g.M[i]===8&&g.U[i*2]>pw[0]-.001&&g.U[i*2]<pw[2]+.001&&g.U[i*2+1]>pw[1]-.001&&g.U[i*2+1]<pw[3]+.001)for(let j=0;j<2;j++)g.U[i*2+j]=lerp(pb[j],pb[j+2],(g.U[i*2+j]-pw[j])/(pw[j+2]-pw[j]))}
  g.box(0,1.415,-.12,.56,.03,.17,0,PLAS,{m:5});g.box(0,1.44,-.12,.54,.13,.135,0,[.75,.85,.74],{m:1});for(const s of[-1,1])picQ(g,[[-.26*s,1.445,-.12+s*.069],[.26*s,1.445,-.12+s*.069],[.26*s,1.565,-.12+s*.069],[-.26*s,1.565,-.12+s*.069]],'lampT',5,[.62,1,.72]);return g}
