/* ---------- 6e. バトル：コンピューターの動き ----------
   見る（senseB）→ 考える（thinkB）→ 動く（botStep）。見るのと考えるのは、1人ずつ時間をずらして、1秒に数回だけ。
   することの順番：円の中へ逃げる → 見えている相手と戦う → 回復 → 見失った相手をさがす → 物を拾う → 円の中を見回る */
function botInit(b){Object.assign(b,{tar:null,vis:false,visT:-99,seeT:0,lx:0,lz:0,path:null,pi:0,goal:null,senseT:rnf(0,.4),thinkT:rnf(0,.6),lookT:0,str:1,strT:0,brst:0,restT:0,ex:0,ey:0,err:3,react:1,brave:rnf(.2,1),px:0,pz:0,stT:0,sk:rnf(.85,1.25),hearT:-99,hx:0,hz:0,skip:new Set(),mx:0,mz:0,covT:-99,urgent:false,wait:0})}
let pathN=0;const botTurn=()=>{pathN=2}; // 道さがしは重いので、1コマに2人まで
/* 道さがし（1mごとのます目）。行けない所なら、いちばん近い所まで */
function pathB(x0,z0,x1,z1,lim=8000){const m=BM,w=m.wx,W=m.W,a=nearB(x0,z0),b=nearB(x1,z1);if(a<0||b<0)return null;const run=++m.run,st=m.st,g=m.g,fr=m.from,H=m.hp,F=m.hf,bx=b%w,bz=floor(b/w),est=c=>{const u=abs(c%w-bx),v=abs(floor(c/w)-bz);return(max(u,v)+.414*min(u,v))*1.2};let n=0,best=a,bh=est(a),k=0;
  const push=(c,f)=>{let i=n++;while(i){const p=i-1>>1;if(F[p]<=f)break;H[i]=H[p];F[i]=F[p];i=p}H[i]=c;F[i]=f},pop=()=>{const c=H[0],f=F[--n],q=H[n];let i=0;for(;;){let j=i*2+1;if(j>=n)break;if(j+1<n&&F[j+1]<F[j])j++;if(F[j]>=f)break;H[i]=H[j];F[i]=F[j];i=j}H[i]=q;F[i]=f;return c};
  st[a]=run;g[a]=0;fr[a]=-1;push(a,bh);while(n&&k++<lim){const c=pop();if(c===b){best=b;break}const gc=g[c],i=c%w,fc=est(c);if(fc<bh){bh=fc;best=c}
    for(let dz=-1;dz<2;dz++)for(let dx=-1;dx<2;dx++){if(!dx&&!dz||i+dx<0||i+dx>=w)continue;const d=c+dz*w+dx;if(d<0||d>=W.length||!W[d]||dx&&dz&&!(W[c+dx]&&W[c+dz*w]))continue;const q=gc+(dx&&dz?1.414:1)*(W[d]===2?1.9:1);if(st[d]!==run||q<g[d]-1e-4){st[d]=run;g[d]=q;fr[d]=c;if(n<H.length-1)push(d,q+est(d))}}}
  const p=[];for(let c=best;c>=0;c=fr[c])p.push([cxB(c),czB(c)]);p.reverse();p.end=best===b;return p}
function walkLine(x0,z0,x1,z1){const d=hypot(x1-x0,z1-z0),n=Math.ceil(d/.45),s=walkB(x0,z0);for(let i=1;i<=n;i++){const w=walkB(lerp(x0,x1,i/n),lerp(z0,z1,i/n));if(!w||w===2&&s===1)return false}return true}
/* 行き先を決める */
function goB(b,x,z,why,o){if(pathN<=0){b.thinkT=.03;return false}pathN--;const p=pathB(b.x,b.z,x,z);if(!p||p.length<2){b.path=null;return false}b.path=p;b.pi=1;b.lookT=0;b.goal={why,x,z,o};return true}
/* 道にそって進む。着いたら false */
function followB(b,sp,dt){const p=b.path;if(!p)return false;const e=p.length-1;if((b.lookT-=dt)<=0){b.lookT=.22;let j=min(e,b.pi+16);while(j>b.pi&&!walkLine(b.x,b.z,p[j][0],p[j][1]))j--;b.pi=j}const q=p[b.pi],dx=q[0]-b.x,dz=q[1]-b.z,d=hypot(dx,dz)||1e-3;if(d<.55){if(b.pi>=e){b.path=null;return false}b.pi++}b.mx=dx/d*sp;b.mz=dz/d*sp;return true}
const randIn=(c,r)=>{let b=null;for(let i=0;i<40;i++){const a=Math.random()*TAU,d=sqrt(Math.random())*r,[x,z]=clampB(c.x+cos(a)*d,c.z+sin(a)*d),q=cellB(x,z);if(q>=0&&BM.W[q]===1)return[x,z];b=nearB(x,z)}return[cxB(b),czB(b)]};

/* 降りてすぐの自分は、自分から撃たないかぎり ねらわれない（LV の safe 秒） */
const freshP=()=>{const p=BF[0];return BT.t-(p.landT||0)<LV[BT.lv].safe&&!(p.fireT>p.landT)};
/* 見る：近い相手から順に、見えるか確かめる */
function senseB(b){const L=LV[BT.lv],R=L.see*(timeIdx===2?.72:1)*(gunF(b).k==='sr'?1.3:1),c=[];let crowd=0;for(const f of BF)if(f.i&&f.alive&&f.tar===BF[0]&&f.vis&&f!==b)crowd++;
  for(const f of BF){if(f===b||!f.alive||f.st!=='go')continue;const dx=f.x-b.x,dz=f.z-b.z,d=hypot(dx,dz);if(d>R)continue;const hot=b.by===f&&BT.t-b.byT<5,mine=b.tar===f,a=abs(angDiff(atan2(dx,dz),b.yaw));if(a>1.2&&d>(f.cr>.5||f.v<2?4:8)&&!hot&&!(mine&&b.vis))continue;if(!mine&&!hot&&d>R*(f.cr>.5?.5:f.v<.5?.8:1))continue;if(f.i===0&&!hot&&(crowd>=L.crowd&&d>14||freshP()))continue;c.push([d*(hot?.5:1)*(mine?.65:1),f])}
  c.sort((a,b)=>a[0]-b[0]);const x=b.x,z=b.z,y=headY(b)-.05;let t=null;for(let i=0;i<c.length&&i<4&&!t;i++){const f=c[i][1];if(seeB(x,y,z,f.x,chestY(f),f.z)){t=f;b.hd=0}else if(seeB(x,y,z,f.x,headY(f),f.z)){t=f;b.hd=1}}
  if(t){if(b.tar!==t||BT.t-b.visT>2.5){b.tar=t;b.seeT=BT.t;b.react=rnf(...L.react)*(b.by===t&&BT.t-b.byT<4?.55:1);b.err=3;b.brst=0}b.vis=true;b.visT=BT.t;b.lx=t.x;b.lz=t.z}else{b.vis=false;if(b.tar&&(!b.tar.alive||BT.t-b.visT>6))b.tar=null}}
/* 銃の音を聞く */
function hearShot(f){const R=WP[gunF(f).k].vol*62;for(const b of BF)if(b.i&&b!==f&&b.alive&&b.st==='go'&&!b.vis&&BT.t-b.hearT>2.5){const d=hypot(b.x-f.x,b.z-f.z);if(d<R&&Math.random()<.5){b.hearT=BT.t;b.hx=f.x+rnf(-5,5);b.hz=f.z+rnf(-5,5)}}}
/* 撃たれた：撃った相手のほうを向く */
function botHit(b,by){if(b.st!=='go'||b.vis&&b.tar!==by&&Math.random()<.6)return;if(b.tar!==by){b.tar=by;b.seeT=BT.t;b.react=rnf(...LV[BT.lv].react)*.8;b.err=3}b.lx=by.x;b.lz=by.z;b.visT=max(b.visT,BT.t-1.5);b.senseT=min(b.senseT,.12);b.thinkT=min(b.thinkT,.2);b.heal=0}
/* 相手から見えない所をさがす */
function coverB(b,f){let best=null,bs=1e9;const y=headY(f);for(let i=0;i<14;i++){const a=Math.random()*TAU,d=rnf(3,13),x=b.x+cos(a)*d,z=b.z+sin(a)*d;if(walkB(x,z)!==1||outZ(x,z,BT.z,2))continue;const s=d-hypot(x-f.x,z-f.z)*.25;if(s<bs&&!seeB(f.x,y,f.z,x,gyB(x,z)+.95,z)){bs=s;best=[x,z]}}return best}

/* 考える */
function thinkB(b){const z=BT.z,n=nextZ(),d=hypot(b.x-z.x,b.z-z.z),dn=hypot(b.x-n.x,b.z-n.z),need=z.i<ZP.length&&dn>n.r-2,late=z.mv?0:z.t,go=(dn-n.r)/4+7;b.urgent=d>z.r-1.5||need&&(z.mv?d>z.r-9||Math.random()<.5:late<go);const calm=!b.vis&&BT.t-b.visT>1.6,g=b.goal;
  if(b.urgent&&!(b.vis&&d<z.r-2)){b.heal=0;if(!g||g.why!=='zone'||!b.path||outZ(g.x,g.z,n,.5)){const a=atan2(b.z-n.z,b.x-n.x)+rnf(-.7,.7),r=n.r*rnf(.35,.85),[x,y]=n.r>4?randIn({x:n.x+cos(a)*r,z:n.z+sin(a)*r},min(8,n.r*.3)):randIn(n,max(1,n.r));goB(b,x,y,'zone')}return}
  if(b.heal>0){if(!b.vis)return;b.heal=0}
  if(b.vis){if(g&&g.why!=='cover'&&g.why!=='near'){b.goal=null;b.path=null}
    if(b.hp<38&&b.he>0&&b.brave<.75&&BT.t-b.covT>7){b.covT=BT.t;const c=coverB(b,b.tar);if(c&&goB(b,c[0],c[1],'cover'))return}
    // 銃を選ぶ：いまの間合いに合うほう
    const dd=hypot(b.tar.x-b.x,b.tar.z-b.z),fit=q=>q?abs(Math.log(dd/WP[q.k].pref))+(q.k==='pi'?.5:0)+(q.m?0:.8):9;if(fit(b.gun[1-b.cur])+.35<fit(b.gun[b.cur]))swapF(b,1-b.cur);return}
  const G=gunF(b);if(calm&&G.m<WP[G.k].mag*.55&&b.am>0&&b.rl<=0)reloadF(b);
  if(b.hp<66&&b.he>0&&calm&&BT.t-b.byT>2){if(healF(b)){b.crT=1;b.path=b.goal=null;return}}
  if(g&&g.why==='cover'&&b.path)return;
  if(b.tar&&BT.t-b.visT<6){if(b.brave>.4){if(!g||g.why!=='hunt'||!b.path)goB(b,b.lx,b.lz,'hunt')}else{b.path=null;b.crT=Math.random()<.5?1:0}return}
  if(g&&b.path&&(g.why==='hunt'||g.why==='item'&&g.o.on||g.why==='roam'&&Math.random()<.85&&!outZ(g.x,g.z,n)))return;
  // 物を拾う：足りない物ほど、遠くても取りに行く
  let bi=null,bs=0;const poor=!b.gun.some(q=>q&&q.k!=='pi');for(const o of BT.items){if(!o.on||b.skip.has(o.id)||o.wait>BT.t)continue;const e=hypot(o.x-b.x,o.z-b.z);if(e>(poor?75:34)||outZ(o.x,o.z,n,1)&&!poor||outZ(o.x,o.z,z,3)||wantB(b,o)!==1)continue;const v=(o.t==='gun'?(poor?60:b.gun.some(q=>!q||q.k==='pi')?26:4):o.t==='ve'?(b.ar<30?28:12):o.t==='he'?(b.he<2?20:7):b.am<60?22:6)-e*.6;if(v>bs){bs=v;bi=o}}
  if(bi){if(goB(b,bi.x,bi.z,'item',bi)){if(!b.path.end||b.path.length>90)b.skip.add(bi.id)}return}
  if(BT.t-b.hearT<5&&b.brave>.35&&!outZ(b.hx,b.hz,n)){if(goB(b,b.hx,b.hz,'hunt'))b.hearT=-99;return}
  if(b.wait>BT.t)return;if(Math.random()<.25&&!poor){b.wait=BT.t+rnf(1,3.5);b.crT=Math.random()<.4?1:0;return}
  const[x,y]=randIn(n,max(2,n.r*.9));goB(b,x,y,'roam')}

const turnB=(b,y,p,sp,dt)=>{b.yaw=angDiff(b.yaw+clamp(angDiff(y,b.yaw),-sp*dt,sp*dt),0);b.pit+=clamp(p-b.pit,-sp*dt,sp*dt)};
const gaus=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.63;
/* 動く */
function botStep(b,dt){if(b.st!=='go'){const dx=b.tx-b.x,dz=b.tz-b.z,d=hypot(dx,dz)||1,k=min(1,d/14)/d;fallF(b,dx*k,dz*k,dt);b.yaw=b.h;return}
  if((b.senseT-=dt)<=0){b.senseT=rnf(.22,.38);senseB(b)}if((b.thinkT-=dt)<=0){b.thinkT=rnf(.35,.65);thinkB(b)}b.mx=b.mz=0;const f=b.tar,g=b.goal,L=LV[BT.lv];let fight=false;
  if(f&&b.vis){fight=true;const w=wpF(b),dx=f.x-b.x,dz=f.z-b.z,d=hypot(dx,dz)||1,ty=b.hd?headY(f):chestY(f),el=-atan2(ty-shY(b),d),yaw=atan2(dx,dz);turnB(b,yaw,el,4.4,dt);
    // 手ぶれ：見つけてすぐは大きく、だんだん小さくなる。相手が速く動くと大きくなる
    b.err+=(1-b.err)*min(1,dt*1.2);const e=L.err*b.sk*(.35+.65*b.err)*(1+f.v*.10+b.v*.06)*(b.cr>.5?.8:1)*PI/180,k=min(1,dt*3.2),s=e*sqrt(2*k);b.ex+=-b.ex*k+gaus()*s*.7;b.ey+=-b.ey*k+gaus()*s*.5;
    const run=g&&(g.why==='cover'||b.urgent),far=d>w.r1*1.05&&gunF(b).k!=='sr';b.aimT=!run&&!far?1:0;
    if(run)followB(b,5.2,dt);
    else{if((b.strT-=dt)<=0){b.strT=rnf(.6,1.9);b.str=Math.random()<.28?0:Math.random()<.5?1:-1;b.crT=d>17&&!far&&Math.random()<.38?1:0}
      let fw=far||d>w.pref*1.5?1:d<w.pref*.5?-.8:0,sd=b.str*(b.crT?.3:1);if(b.crT)fw*=.3;const ux=dx/d,uz=dz/d,sp=far?4.8:b.brst>0?2.1:3.1;let mx=ux*fw-uz*sd,mz=uz*fw+ux*sd;const l=hypot(mx,mz);if(l>1){mx/=l;mz/=l}if(l>.05&&!walkB(b.x+mx*1.1,b.z+mz*1.1)){if(fw>0&&(b.path||goB(b,f.x,f.z,'near'))){followB(b,sp,dt);mx=0;mz=0}else{b.str*=-1;mx=mz=0}}if(mx||mz){b.mx=mx*sp;b.mz=mz*sp}}
    // 撃つ：反応してから、短く続けて撃ち、少し休む
    if(!far&&BT.t-b.seeT>b.react&&abs(angDiff(yaw,b.yaw))<.10&&b.rl<=0&&BT.t>b.restT){if(b.brst<=0){const one=w.rpm<120;b.brst=one?1:round(rnf(...L.burst))}if(b.cd<=0){const Y=b.yaw+b.ex,P=b.pit+b.ey,cp=cos(P);if(shootF(b,sin(Y)*cp,-sin(P),cos(Y)*cp,(w.ads*.8+b.blm*.5+(w.pel?w.hip*.6:0))*PI/180)){if(--b.brst<=0)b.restT=BT.t+rnf(...L.rest)*(w.rpm<120?1.5:1)}else if(gunF(b).m<=0){if(b.am<=0&&b.gun[1-b.cur])swapF(b,1-b.cur);b.brst=0}}}}
  else{b.aimT=b.tar&&BT.t-b.visT<2.5?1:0;b.brst=0;if(b.heal>0){if(b.heal>.98)b.crT=0}else{const sp=g?b.crT?1.9:g.why==='roam'?4.1:g.why==='hunt'?(BT.t-b.visT<6?3.2:4.2):5.3:0;if(b.path){b.crT=0;if(!followB(b,sp,dt)&&g){if(g.why==='cover')b.thinkT=0;b.goal=null}}}
    const m=hypot(b.mx,b.mz),to=b.tar&&BT.t-b.visT<4?atan2(b.lx-b.x,b.lz-b.z):BT.t-b.hearT<2.5&&m<.1?atan2(b.hx-b.x,b.hz-b.z):m>.1?atan2(b.mx,b.mz)+sin(b.t*1.1)*.5:b.yaw+sin(b.t*.7)*dt*1.1;turnB(b,to,.03,3.6,dt)}
  // 進めていなければ、道をさがし直す
  if((b.stT-=dt)<=0){b.stT=.8;if(hypot(b.mx,b.mz)>1&&hypot(b.x-b.px,b.z-b.pz)<.5){b.path=null;b.str*=-1;if(g&&g.o)b.skip.add(g.o.id);b.goal=null;b.thinkT=0;b.jam=(b.jam||0)+1;if(b.jam>2&&!walkB(b.x,b.z)){const c=nearB(b.x,b.z);b.x=cxB(c);b.z=czB(c)}}else b.jam=0;b.px=b.x;b.pz=b.z}
  moveF(b,b.mx,b.mz,dt);const m=b.v>.5,face=fight||b.aimT?b.yaw:m?atan2(b.vx,b.vz):b.yaw;b.h=angDiff(b.h+angDiff(face,b.h)*min(1,dt*10),0)}
