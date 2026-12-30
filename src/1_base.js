'use strict';
/* ============================================================
   三都ドライブ  （1単位 = 1m、x = 東、z = 南、y = 上）
   1. 道具  2. 道路網  3. 素材  4. 街づくり  5. 車と人
   6. 運転  7. 空と時間  8. 画面操作  9. くり返し処理
   ============================================================ */

/* ---------- 1. 道具 ---------- */
const T=window.THREE, $=id=>document.getElementById(id);
if(!T){$('lmsg').textContent=tr('3Dの部品を読み込めませんでした。通信を確認して、もう一度開いてください。');throw new Error('three.js')} // ここで知らせて止める（この先は、部品がないと動かない）
const PI=Math.PI, TAU=PI*2, {sin,cos,abs,min,max,hypot,sqrt,floor,round,atan2,exp}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
let seed=20261222;
const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+rnd()*(b-a), pick=a=>a[floor(rnd()*a.length)];
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const colCache={};
const lin=h=>colCache[h]||(colCache[h]=(k=>[k.r,k.g,k.b])(new T.Color(h).convertSRGBToLinear()));
const tint=(h,k)=>{const c=lin(h);return[c[0]*k,c[1]*k,c[2]*k]};

/* 折れ線（道のり s から位置と向きを求める） */
class Poly{
  constructor(p){this.p=p;const c=this.c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));this.len=c[c.length-1]}
  at(s,o){o=o||{};const p=this.p,c=this.c;let i=1;const n=p.length-1;while(i<n&&c[i]<s)i++;
    const a=p[i-1],b=p[i],L=c[i]-c[i-1]||1e-6,t=(s-c[i-1])/L;o.dx=(b[0]-a[0])/L;o.dz=(b[1]-a[1])/L;
    o.x=a[0]+(b[0]-a[0])*t;o.z=a[1]+(b[1]-a[1])*t;return o}
  sub(s0,s1){const r=[],a=this.at(s0),b=this.at(s1);r.push([a.x,a.z]);for(let i=0;i<this.p.length;i++)if(this.c[i]>s0+.4&&this.c[i]<s1-.4)r.push(this.p[i]);r.push([b.x,b.z]);return r}
}
const offs=(q,o)=>[q.x-q.dz*o,q.z+q.dx*o];           // 進行方向の右へ o だけずらす
function smooth(pts,step=5){                          // なめらかな曲線にする
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal');
  return c.getSpacedPoints(max(2,round(c.getLength()/step))).map(v=>[v.x,v.z])}

/* 形をためて最後に1つのメッシュにする（描画回数を減らす） */
/* ---------- しまってある形のデータを元に戻す（しまう側は dev/make-assets/packz.py） ---------- */
/* zlib と同じ方式で縮めたものを広げる。s=縮んだもの n=元の大きさ */
function inflate(s,n){const o=new Uint8Array(n);let i=2,p=0,b=0,k=0,end=0;const bit=c=>{while(k<c){b|=s[i++]<<k;k+=8}const v=b&(1<<c)-1;b>>>=c;k-=c;return v},
  tree=L=>{let m=1,c=0;for(const l of L)m=max(m,l);const t=new Uint16Array(1<<m);for(let l=1;l<=m;l++){for(let q=0;q<L.length;q++)if(L[q]===l){let r=0;for(let j=0;j<l;j++)r|=(c>>j&1)<<l-1-j;for(;r<1<<m;r+=1<<l)t[r]=q<<4|l;c++}c<<=1}return{t,m}},
  sym=h=>{while(k<h.m){b|=s[i++]<<k;k+=8}const e=h.t[b&(1<<h.m)-1];b>>>=e&15;k-=e&15;return e>>4},rep=(v,c)=>new Array(c).fill(v);
  while(!end){end=bit(1);const ty=bit(2);if(!ty){i-=k>>3;b=k=0;const l=s[i]|s[i+1]<<8;i+=4;o.set(s.subarray(i,i+l),p);p+=l;i+=l;continue}let A,B;
    if(ty===1){A=tree([...rep(8,144),...rep(9,112),...rep(7,24),...rep(8,8)]);B=tree(rep(5,30))}
    else{const a=bit(5)+257,d=bit(5)+1,c=bit(4)+4,q=rep(0,19),L=[];for(let j=0;j<c;j++)q[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][j]]=bit(3);const h=tree(q);while(L.length<a+d){const v=sym(h);if(v<16)L.push(v);else L.push(...(v===16?rep(L[L.length-1],3+bit(2)):rep(0,v===17?3+bit(3):11+bit(7))))}A=tree(L.slice(0,a));B=tree(L.slice(a))}
    for(;;){const v=sym(A);if(v<256){o[p++]=v;continue}if(v===256)break;const e=v<265||v>284?0:(v-261)>>2,l=v>284?258:v<265?v-254:(4+(v-261&3)<<e)+3+bit(e),d=sym(B),f=d<4?0:(d-2)>>1,q=d<4?d+1:(2+(d&1)<<f)+1+bit(f);for(let j=0;j<l;j++,p++)o[p]=o[p-q]}}
  return o}
const unpack=(b64,n)=>{const q=atob(b64),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return inflate(u,n)};
/* 広げたものから数の列を順に読む。d16=前の値との差で入っている数 ix=三角形の番号 */
class Rd{constructor(u,o=0){this.u=u;this.o=o}
  u8(n){return this.u.subarray(this.o,this.o+=n)}
  u16(n){const l=this.u8(n),h=this.u8(n),r=new Uint16Array(n);for(let i=0;i<n;i++)r[i]=l[i]|h[i]<<8;return r}
  d16(n,v=0){const z=this.u16(n),r=new Int16Array(n);for(let i=0;i<n;i++)r[i]=v+=z[i]>>1^-(z[i]&1);return r}
  ix(n){const z=this.u16(n);let h=0;for(let i=0;i<n;i++){const v=z[i];z[i]=h-v;if(!v)h++}return z}}
/* 小数を、16ビットの小数にする（色に使う。グラフィックの half float と同じ形） */
const _hf=new Float32Array(1),_hu=new Uint32Array(_hf.buffer);
const half=v=>{_hf[0]=v;const x=_hu[0],s=x>>>16&0x8000,e=(x>>>23&255)-112,m=x&0x7fffff;if(e<=0){if(e<-10)return s;const t=14-e;return s|((m|0x800000)+(1<<t-1)>>t)}return e>30?s|0x7bff:s|(e<<10|m>>13)+(m>>12&1)};
class Geo{
  constructor(){this.P=[];this.N=[];this.C=[];this.U=[];this.E=[];this.M=[];this.I=[];this.n=0}
  v(x,y,z,a,b,c,u,w,k,e,m){this.P.push(x,y,z);this.N.push(a,b,c);this.C.push(k[0],k[1],k[2]);this.U.push(u,w);this.E.push(e||0);this.M.push(m||this.mt||0);return this.n++}
  quad(a,b,c,d,k,uv,e,m,k2){ // a左下 b右下 c右上 d左上（外から見て）
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    uv=uv||[0,0,1,1];k2=k2||k;
    const i=this.v(a[0],a[1],a[2],x,y,z,uv[0],uv[1],k,e,m);this.v(b[0],b[1],b[2],x,y,z,uv[2],uv[1],k,e,m);
    this.v(c[0],c[1],c[2],x,y,z,uv[2],uv[3],k2,e,m);this.v(d[0],d[1],d[2],x,y,z,uv[0],uv[3],k2,e,m);
    this.I.push(i,i+1,i+2,i,i+2,i+3)}
  tri(a,b,c,k,e,m){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    const i=this.v(a[0],a[1],a[2],x,y,z,0,0,k,e,m);this.v(b[0],b[1],b[2],x,y,z,1,0,k,e,m);this.v(c[0],c[1],c[2],x,y,z,.5,1,k,e,m);this.I.push(i,i+1,i+2)}
  flat(pts,y,k,s=1){ // 上向きの面を中心から扇形に
    let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1]}cx/=pts.length;cz/=pts.length;
    const c=this.v(cx,y,cz,0,1,0,0,0,k),b=this.n;for(const p of pts)this.v(p[0],y,p[1],0,1,0,0,0,k);
    for(let i=0;i<pts.length;i++){const a=b+i,d=b+(i+1)%pts.length;this.up(c,a,d)}}
  up(a,b,c){const P=this.P,q=(i,j)=>P[i*3+j];const ny=(q(b,2)-q(a,2))*(q(c,0)-q(a,0))-(q(b,0)-q(a,0))*(q(c,2)-q(a,2));ny>0?this.I.push(a,b,c):this.I.push(a,c,b)}
  ribbon(poly,s0,s1,o0,o1,y,k,hw=0,e=0){ // 道に沿った帯
    const pts=new Poly(poly.sub(s0,s1)),n=pts.p.length;let pa,pb;
    for(let i=0;i<n;i++){const A=i?pts.at(pts.c[i]-.01):pts.at(.01),B=i<n-1?pts.at(pts.c[i]+.01):A;let dx=A.dx+B.dx,dz=A.dz+B.dz;const l=hypot(dx,dz)||1;dx/=l;dz/=l;
      const p=pts.p[i],x0=p[0]-dz*o0,z0=p[1]+dx*o0,x1=p[0]-dz*o1,z1=p[1]+dx*o1;
      const a=this.v(x0,y,z0,0,1,0,o0,s0+pts.c[i],k,e,hw),b=this.v(x1,y,z1,0,1,0,o1,s0+pts.c[i],k,e,hw);
      if(i){this.up(pa,pb,b);this.up(pa,b,a)}pa=a;pb=b}}
  curb(pts,y0,y1,w,k){ // 縁石：車道側の立ち上がりと上の面。ptsは車道を左に見る向き
    const q=new Poly(pts),n=pts.length;let A,B2;for(let i=0;i<n;i++){const a=q.at(max(0,q.c[i]-.02)),b=q.at(min(q.len,q.c[i]+.02));let dx=a.dx+b.dx,dz=a.dz+b.dz;const l=hypot(dx,dz)||1;dx/=l;dz/=l;const p=pts[i],nx=-dz,nz=dx;
      const v0=this.v(p[0],y0,p[1],-nx,0,-nz,0,0,k),v1=this.v(p[0],y1-.02,p[1],-nx,.1,-nz,0,1,k),v2=this.v(p[0]+nx*.03,y1,p[1]+nz*.03,-nx*.5,.85,-nz*.5,0,1,k),v3=this.v(p[0]+nx*w,y1,p[1]+nz*w,0,1,0,1,1,k);
      if(i)for(let j=0;j<3;j++){const a0=A+j,a1=A+j+1,b0=v0+j,b1=v0+j+1;this.I.push(a0,b0,b1,a0,b1,a1)}A=v0}}
  box(x,y,z,w,h,d,r,k,o={}){ // y は底面
    const c=cos(r||0),s=sin(r||0),q=(a,b,u)=>[x+a*c+b*s,y+u,z-a*s+b*c],W=w/2,D=d/2,e=o.e,m=o.m,kb=o.ao?[k[0]*o.ao,k[1]*o.ao,k[2]*o.ao]:k;
    this.quad(q(-W,D,0),q(W,D,0),q(W,D,h),q(-W,D,h),kb,0,e,m,k);this.quad(q(W,D,0),q(W,-D,0),q(W,-D,h),q(W,D,h),kb,0,e,m,k);
    this.quad(q(W,-D,0),q(-W,-D,0),q(-W,-D,h),q(W,-D,h),kb,0,e,m,k);this.quad(q(-W,-D,0),q(-W,D,0),q(-W,D,h),q(-W,-D,h),kb,0,e,m,k);
    this.quad(q(-W,D,h),q(W,D,h),q(W,-D,h),q(-W,-D,h),k,0,e,m);if(o.b)this.quad(q(-W,-D,0),q(W,-D,0),q(W,D,0),q(-W,D,0),kb,0,e,m)}
  beam(a,b,t,k,e){ // 2点を結ぶ角材
    const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),u=abs(d.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
    const r=d.clone().cross(u).normalize().multiplyScalar(t/2),v=r.clone().cross(d).normalize().multiplyScalar(t/2);
    const q=(P,i,j)=>[P.x+r.x*i+v.x*j,P.y+r.y*i+v.y*j,P.z+r.z*i+v.z*j];
    for(const[i,j,g,h]of[[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1],[-1,-1,1,-1]])this.quad(q(A,i,j),q(B,i,j),q(B,g,h),q(A,g,h),k,0,e)}
  cyl(x,y,z,r0,r1,h,k,n=8,o={}){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,ca=sin(a),sa=cos(a),cb=sin(b),sb=cos(b);
      const s=this.v(x+ca*r0,y,z+sa*r0,ca,0,sa,i/n,0,k,o.e,o.m);this.v(x+cb*r0,y,z+sb*r0,cb,0,sb,(i+1)/n,0,k,o.e,o.m);
      this.v(x+cb*r1,y+h,z+sb*r1,cb,0,sb,(i+1)/n,1,k,o.e,o.m);this.v(x+ca*r1,y+h,z+sa*r1,ca,0,sa,i/n,1,k,o.e,o.m);this.I.push(s,s+1,s+2,s,s+2,s+3);
      if(r1>.02&&!o.open)this.tri([x+ca*r1,y+h,z+sa*r1],[x+cb*r1,y+h,z+sb*r1],[x,y+h,z],k,o.e,o.m)}}
  geom(g,m,k,e,t){const gi=g.index,gp=g.attributes.position,gn=g.attributes.normal,v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(m),b=this.n;
    for(let i=0;i<gp.count;i++){v.fromBufferAttribute(gp,i).applyMatrix4(m);n.fromBufferAttribute(gn,i).applyMatrix3(nm).normalize();
      const kk=typeof k==='function'?k(v,n):k;this.v(v.x,v.y,v.z,n.x,n.y,n.z,0,0,kk,e,t)}
    if(gi)for(let i=0;i<gi.count;i++)this.I.push(b+gi.getX(i));else for(let i=0;i<gp.count;i++)this.I.push(b+i)}
  /* ちょうちん：jp=1 は和風（横の骨と黒い輪）、0 は中国風（縦の骨と金の輪）。光り方は gfx.js の prop の vM>1.5 の所 */
  lantern(x,y,z,r,h,jp,e=1){const n=12,m=8,q=.86,k=lin(jp?'#d8301a':'#d8261c'),c=lin(jp?'#14100e':'#c8963a'),A=this.n;
    for(let i=0;i<=m;i++){const u=i/m*2-1,w=sqrt(1-q*q*u*u),R=r*w;let nr=h/2,ny=r*q*q*u/w;const l=hypot(nr,ny);nr/=l;ny/=l;for(let j=0;j<=n;j++){const a=j/n*TAU,s=sin(a),o=cos(a);this.v(x+s*R,y+h*u/2,z+o*R,s*nr,ny,o*nr,j/n,i/m,k,e,jp?2:3)}}
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=A+i*(n+1)+j,b=a+n+1;this.I.push(a,a+1,b+1,a,b+1,b)}
    const R=r*sqrt(1-q*q)*1.04,b=y-h/2-.045,g=lin('#ff9a48');this.cyl(x,b,z,R,R,.075,c,10);this.cyl(x,y+h/2-.03,z,R,R,.075,c,10);
    for(let i=0;i<10;i++){const s=i/10*TAU,t=(i+1)/10*TAU;this.tri([x+sin(t)*R,b,z+cos(t)*R],[x+sin(s)*R,b,z+cos(s)*R],[x,b,z],g,e*.5)}}
  ball(x,y,z,r,k,e,sy=1,det=1,t){this.geom(BALL[det],new T.Matrix4().makeScale(r,r*sy,r).setPosition(x,y,z),k,e,t)}
  /* ためた数を、小さい入れ物に移しかえる（1つの点が 104バイト→40バイト）。f=1 は、草木や小物のように、面の向きが細かくなくてよい物 */
  pack(f){const n=this.n,c=this.C,q=this.N,C=new Uint16Array(n*4),N=f?new Int8Array(n*4):new Int16Array(n*4),z=f?127:32767,h=[0,0,0],l=[NaN,NaN,NaN];
    for(let i=0,j=0,k=0;i<n;i++,j+=4,k+=3){const s=z/max(1,abs(q[k]),abs(q[k+1]),abs(q[k+2]));for(let a=0;a<3;a++){N[j+a]=round(q[k+a]*s);const v=c[k+a];if(v!==l[a])h[a]=half(l[a]=v);C[j+a]=h[a]}}
    return{n,P:new Float32Array(this.P),N,C,U:new Float32Array(this.U),E:new Float32Array(this.E),M:new Float32Array(this.M),I:n>65535?new Uint32Array(this.I):new Uint16Array(this.I)}}
  build(){const g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),s));
    f('position',this.P,3);f('normal',this.N,3);f('color',this.C,3);f('uv',this.U,2);f('aEm',this.E,1);f('aTint',this.M,1);
    g.setIndex(new T.BufferAttribute(this.n>65535?new Uint32Array(this.I):new Uint16Array(this.I),1));g.computeBoundingSphere();return g}
}
/* pack() した物の列を1つにつなげて、メッシュの形にする。色は4つおきに並べて3つだけ使う（4つと書くと、Three.js が「透明度つきの色」とまちがえるため） */
function geoOf(L){const g=new T.BufferGeometry(),n=L.reduce((s,a)=>s+a.n,0),cat=k=>{if(L.length<2)return L[0][k];const r=new L[0][k].constructor(L.reduce((s,a)=>s+a[k].length,0));let o=0;for(const a of L){r.set(a[k],o);o+=a[k].length}return r},A=(m,k,s,z)=>g.setAttribute(m,new T.BufferAttribute(cat(k),s,z));
  A('position','P',3);A('normal','N',4,true);{const b=new T.InterleavedBuffer(cat('C'),4);b.isFloat16BufferAttribute=true;g.setAttribute('color',new T.InterleavedBufferAttribute(b,3,0,false))}A('uv','U',2);A('aEm','E',1);A('aTint','M',1);
  let I=L[0].I;if(L.length>1){I=new(n>65535?Uint32Array:Uint16Array)(L.reduce((s,a)=>s+a.I.length,0));let o=0,b=0;for(const a of L){for(let i=0;i<a.I.length;i++)I[o++]=a.I[i]+b;b+=a.n}}
  g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return g}
let BALL;

/* ---------- 2. 道路網 ---------- */
const TOWN={
  T:{id:'T',name:'東京風の街',side:-1,x0:-150,x1:150,z0:180,z1:480,spawn:[-20,452,PI],sign:'#0b4ea2',glow:[1,.62,.42]},
  L:{id:'L',name:'ロンドン風の街',side:-1,x0:-530,x1:-190,z0:-330,z1:10,spawn:[-360,-2,PI],sign:'#00603a',glow:[1,.66,.34]},
  D:{id:'D',name:'ワシントンDC風の街',side:1,x0:190,x1:610,z0:-360,z1:20,spawn:[400,6,PI],sign:'#6b3a1e',glow:[1,.8,.55]},
  N:{id:'N',name:'新潟風の田舎',side:-1,x0:-190,x1:190,z0:590,z1:960,spawn:[16,775,PI/2],sign:'#3f7327',glow:[1,.72,.42],cars:12,peds:12},
  S:{id:'S',name:'上海風の街',side:1,x0:450,x1:905,z0:180,z1:540,spawn:[523,360,PI/2],sign:'#a3213a',glow:[.42,.40,.60],cars:46,peds:60},
  B:{id:'B',name:'バルカ共和国',side:1,x0:-160,x1:240,z0:-820,z1:-470,spawn:[0,-548,PI/2],sign:'#9a5a1c',glow:[1,.66,.34],cars:14,peds:18}
};
/* 街を足しても元の3つの街の並びが変わらないように、段階ごとに乱数を決まった値から始める */
const SEED={net:268449710,ground:-1689566487,T:-1968060175,L:-269606340,D:273988473,bridge:-2024633197,far:-2024633197,sky:964207729,N:590960,S:830540,B:770620,misc:51966,port:20261223};
const reseed=k=>{seed=SEED[k]};
const bankW=z=>592+4*sin((z-170)/58), bankE=z=>660+4*sin((z-140)/64);      // 上海風の川（南北に流れる）の西岸と東岸
const bankN=x=>-97+5*sin((x+360)/62), bankS=x=>-47+5*sin((x+345)/70);
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
{ // 島の形（ロンドンは川で2つに分かれる）
  TOWN.T.slabs=[rect(-150,180,150,480)];TOWN.D.slabs=[rect(190,-360,610,20)];
  const n=[],s=[];for(let x=-190;x>=-530;x-=10)n.push([x,bankN(x)]);for(let x=-530;x<=-190;x+=10)s.push([x,bankS(x)]);
  TOWN.L.slabs=[[[-530,-330],[-190,-330],...n],[...s,[-190,10],[-530,10]]];
  TOWN.N.slabs=[rect(-190,590,190,960)];
  const w=[],e=[];for(let z=180;z<=540;z+=10)w.push([bankW(z),z]);for(let z=540;z>=180;z-=10)e.push([bankE(z),z]);
  TOWN.S.slabs=[[[450,540],[450,180],...w],[[905,180],[905,540],...e]];
}
const roads=[];
const R=(t,pts,w,sw,o={})=>roads.push({t,w,sw,cls:2,...o,poly:new Poly(o.curve?smooth(pts):pts)});
// 東京風：大通りと路地
R('T',[[-150,330],[150,330]],14,4,{cls:3});
R('T',[[-20,200],[-20,460]],13.4,3.6,{cls:3});
R('T',[[75,200],[75,460]],19,3.6,{cls:3,med:3});
R('T',[[-105,200],[-105,460]],8.6,2.4);R('T',[[130,200],[130,460]],8.6,2.4);
R('T',[[-105,200],[130,200]],8.6,2.4);R('T',[[-105,460],[130,460]],8.6,2.4);
for(const a of[[[-62,200],[-62,330]],[[-105,262],[-20,262]],[[28,200],[28,330]],[[-20,268],[75,268]],[[28,330],[28,460]],[[-20,392],[75,392]],[[75,262],[130,262]],[[75,398],[130,398]]])R('T',a,5,0,{cls:1});
// ロンドン風：曲がった道と円形交差点
const RC=[-365,-180],RR=17;
R('L',[[-360,10],[-360,-22],[-358,-72],[-362,-118],[-365,-163]],11,3,{cls:3,curve:1});
R('L',Array.from({length:33},(_,i)=>{const a=PI/4+i/32*TAU;return[RC[0]+cos(a)*RR,RC[1]+sin(a)*RR]}),8.6,2.6,{ring:1,oneway:1});
R('L',[[-348,-180],[-305,-192],[-248,-166],[-190,-170]],10.6,3,{cls:3,curve:1});
R('L',[[-382,-180],[-430,-166],[-478,-188],[-503,-235],[-478,-290],[-420,-304],[-372,-298]],9,2.6,{curve:1});
R('L',[[-365,-197],[-352,-245],[-372,-298]],9,2.6,{curve:1});
R('L',[[-372,-298],[-300,-306],[-236,-290],[-215,-235],[-248,-166]],9,2.6,{curve:1});
R('L',[[-430,-166],[-440,-132],[-405,-117],[-362,-118],[-300,-121],[-249,-118]],9,2.8,{curve:1});
R('L',[[-248,-166],[-249,-118],[-250,-72],[-256,-22]],9.6,2.4,{curve:1});
R('L',[[-360,-22],[-310,-16],[-256,-22]],9,2.6,{curve:1});
// DC風：広い碁盤目と斜めの大通り
R('D',[[190,-205],[590,-205]],17,5,{cls:3});R('D',[[215,-95],[590,-95]],17,5,{cls:3});
R('D',[[215,-342],[215,-4]],12,4);R('D',[[590,-342],[590,-4]],12,4);
R('D',[[215,-342],[590,-342]],12,4);R('D',[[215,-4],[590,-4]],12,4);
R('D',[[400,20],[400,-342]],13.4,4.5,{cls:3});
for(const x of[300,500]){R('D',[[x,-342],[x,-205]],11.4,4);R('D',[[x,-95],[x,-4]],11.4,4)}
R('D',[[215,-273.5],[590,-273.5]],11.4,4);R('D',[[215,-49.5],[590,-49.5]],11.4,4);
R('D',[[500,-205],[300,-342]],14,4.5,{cls:3});R('D',[[500,-95],[300,-4]],14,4.5,{cls:3});
// 3つの橋
R('TL',[[-150,330],[-232,322],[-325,232],[-360,110],[-360,10]],12,1.6,{curve:1,bridge:1,cls:3});
R('LD',[[-190,-170],[-60,-182],[60,-205],[190,-205]],12,1.6,{curve:1,bridge:2,cls:3,nojam:1});
R('DT',[[400,20],[398,112],[335,250],[232,322],[150,330]],12,1.6,{curve:1,bridge:3,cls:3,nojam:1});
// 新潟風：県道（sn=消雪パイプの道）、2車線の町道、田んぼの間の農道
R('N',[[-165,775],[-20,775]],8,2,{cls:3,sn:1});R('N',[[-20,775],[190,775]],8,0,{cls:3,sn:1});R('N',[[-20,590],[-20,775]],8,0,{cls:3,sn:1});
R('N',[[-20,775],[-20,935]],5.8,0);R('N',[[-165,625],[165,625]],6.2,0);R('N',[[-165,935],[165,935]],6.2,0);R('N',[[-165,625],[-165,935]],6.2,0);R('N',[[165,625],[165,935]],6.2,0);
for(const a of[[[-92,625],[-92,775]],[[72,625],[72,775]],[[-165,700],[-20,700]],[[-20,700],[165,700]],[[-92,775],[-92,935]],[[72,775],[72,935]],[[-165,855],[-20,855]],[[-20,855],[165,855]]])R('N',a,3.8,0,{cls:1});
// 上海風：川の西に石造りの岸辺と古い路地、東に高層ビルの街
R('S',[[562,180],[562,540]],17,5.5,{cls:3});R('S',[[465,360],[562,360]],15,4.5,{cls:3});R('S',[[562,360],[688,360]],15,3,{cls:3,rb:1});R('S',[[688,360],[815,360]],15,4.5,{cls:3});
R('S',[[688,200],[688,520]],15,4.5,{cls:3});R('S',[[752,200],[752,520]],13.4,4,{cls:3});R('S',[[465,440],[562,440]],19,3.6,{cls:3,med:3});R('S',[[688,440],[815,440]],19,3.6,{cls:3,med:3});
R('S',[[465,200],[465,520]],9,2.6);R('S',[[508,200],[508,520]],9,3.2);R('S',[[815,200],[815,520]],9,2.6);
R('S',[[465,200],[562,200]],9,2.6);R('S',[[562,200],[688,200]],9,2.2,{rb:2});R('S',[[688,200],[815,200]],9,2.6);R('S',[[465,280],[562,280]],9,2.8);R('S',[[688,280],[815,280]],9,3);R('S',[[465,520],[562,520]],9,2.6);R('S',[[688,520],[815,520]],9,2.6);
for(const z of[240,320,400,480])R('S',[[465,z],[508,z]],4.4,0,{cls:1});
// 新しい街への橋（add=あとから足した橋。元の街の建物の並びには影響させない）
R('TN',[[-20,460],[-20,590]],12,1.6,{bridge:4,cls:3,add:1});
R('DS',[[590,-4],[590,22],[586,70],[570,135],[562,180]],12,1.6,{curve:1,bridge:5,cls:3,add:1});
R('NS',[[190,775],[300,766],[428,704],[528,618],[562,540]],12,1.6,{curve:1,bridge:6,cls:3,nojam:1,add:1});
R('LB',[[-372,-298],[-374,-322],[-374,-350],[-359,-394],[-320,-440],[-246,-486],[-160,-520]],9,1.6,{curve:1,bridge:7,cls:3,nojam:1,add:1});
R('DB',[[400,-342],[399.4,-361],[393,-393],[377,-425],[350,-456],[306,-487],[240,-520]],12,1.6,{curve:1,bridge:8,cls:3,add:1});
// バルカ共和国：舗装の街道1本、町の通り、砂漠をまわる土の道、西の海岸への道
R('B',[[-160,-520],[-120,-526],[-60,-540],[-10,-548]],9,0,{curve:1,cls:3});R('B',[[-10,-548],[110,-548]],9,2.2,{cls:3});R('B',[[110,-548],[165,-541],[240,-520]],9,0,{curve:1,cls:3});
R('B',[[20,-548],[20,-625]],7.4,1.4);R('B',[[95,-548],[95,-625]],7.4,1.4);R('B',[[20,-625],[95,-625]],7.2,1.4);
R('B',[[20,-625],[-30,-637],[-74,-664],[-84,-700],[-42,-727],[45,-730],[124,-722],[164,-690],[150,-650],[95,-625]],7.4,0,{curve:1});R('B',[[-111,-525.5],[-119,-560],[-124,-590],[-124,-611]],5,0,{cls:1,curve:1});
for(const r of roads)r.sd=r.t.length>1?[TOWN[r.t[0]].side,TOWN[r.t[1]].side]:[TOWN[r.t].side,TOWN[r.t].side];
const zoneAt=(x,z)=>{for(const k in TOWN){const t=TOWN[k];if(x>=t.x0&&x<=t.x1&&z>=t.z0&&z<=t.z1)return k}return''};
/* その場所の通行ルール（1=右側、-1=左側）。橋の上では、真ん中で向こう側の街のルールに変わる */
function sideAt(x,z){const k=zoneAt(x,z);if(k)return TOWN[k].side;let bd=1e9,r=-1;for(const q of roads){if(!q.bridge)continue;const P=q.poly;for(let i=1;i<P.p.length;i++){const a=P.p[i-1],d=segD(x,z,a,P.p[i]);if(d<bd){bd=d;r=q.sd[P.c[i-1]+hypot(x-a[0],z-a[1])<P.len/2?0:1]}}}return r}

/* 交差点を自動で見つけ、道を区間(edge)に分ける */
const nodes=[],edges=[];
(function network(){
  const hits=roads.map(()=>[]),pts=[];
  const nodeFor=(x,z)=>{for(const n of pts)if(hypot(n.x-x,n.z-z)<8){n.x=(n.x*n.k+x)/(n.k+1);n.z=(n.z*n.k+z)/(n.k+1);n.k++;return n}const n={x,z,k:1,arms:[],id:pts.length};pts.push(n);return n};
  for(let i=0;i<roads.length;i++)for(let j=i+1;j<roads.length;j++){
    const A=roads[i].poly,B=roads[j].poly;
    for(const[sa,pa]of[[0,A.p[0]],[A.len,A.p[A.p.length-1]]])for(const[sb,pb]of[[0,B.p[0]],[B.len,B.p[B.p.length-1]]])
      if(hypot(pa[0]-pb[0],pa[1]-pb[1])<2){const n=nodeFor(pa[0],pa[1]);hits[i].push([sa,n]);hits[j].push([sb,n])}
    for(let a=1;a<A.p.length;a++)for(let b=1;b<B.p.length;b++){
      const p=A.p[a-1],q=A.p[a],r=B.p[b-1],s=B.p[b],dx=q[0]-p[0],dz=q[1]-p[1],ex=s[0]-r[0],ez=s[1]-r[1],D=dx*ez-dz*ex;if(abs(D)<1e-6)continue;
      const t=((r[0]-p[0])*ez-(r[1]-p[1])*ex)/D,u=((r[0]-p[0])*dz-(r[1]-p[1])*dx)/D,la=hypot(dx,dz),lb=hypot(ex,ez);
      const ta=a===1?-1.6/la:-1e-6,tb=a===A.p.length-1?1+1.6/la:1+1e-6,ua=b===1?-1.6/lb:-1e-6,ub=b===B.p.length-1?1+1.6/lb:1+1e-6;
      if(t<ta||t>tb||u<ua||u>ub)continue;
      const n=nodeFor(p[0]+dx*t,p[1]+dz*t);hits[i].push([clamp(A.c[a-1]+t*la,0,A.len),n]);hits[j].push([clamp(B.c[b-1]+u*lb,0,B.len),n])}}
  roads.forEach((r,i)=>{
    if(r.ring){const n=nodeFor(...r.poly.p[0]);hits[i].push([0,n],[r.poly.len,n])}
    const h=hits[i].sort((a,b)=>a[0]-b[0]),L=[];
    for(const q of h){const l=L[L.length-1];if(l&&l[1]===q[1]&&q[0]-l[0]<20)continue;L.push(q)}
    if(!L.length||L[0][0]>3)L.unshift([0,nodeFor(...r.poly.p[0])]);
    if(L[L.length-1][0]<r.poly.len-3)L.push([r.poly.len,nodeFor(...r.poly.p[r.poly.p.length-1])]);
    for(let k=1;k<L.length;k++){const[s0,a]=L[k-1],[s1,b]=L[k];
      const e={id:edges.length,r,t:r.t,w:r.w,sw:r.sw,cls:r.cls,med:r.med||0,oneway:!!r.oneway,ring:!!r.ring,bridge:r.bridge||0,a,b,poly:new Poly(r.poly.sub(s0,s1)),tr:[0,0],cw:[0,0],stop:[0,0],lanes:{}};
      e.len=e.poly.len;edges.push(e);
      const q0=e.poly.at(min(7,e.len/2)),q1=e.poly.at(max(e.len-7,e.len/2));
      a.arms.push({e,end:0,ang:atan2(q0.z-a.z,q0.x-a.x)});b.arms.push({e,end:1,ang:atan2(q1.z-b.z,q1.x-b.x)})}});
  for(const n of pts){n.arms.sort((a,b)=>a.ang-b.ang);nodes.push(n);
    const A=n.arms,deg=A.length;n.ring=A.some(a=>a.e.ring);n.t=(A.find(a=>TOWN[a.e.t])||A[0]).e.t;
    n.sig=deg>=3&&!n.ring&&A.filter(a=>a.e.cls>=2).length>=3&&n.t!=='B'&&(n.t!=='N'||A.filter(a=>a.e.cls===3).length>=2);   // 田舎は大きな交差点だけ信号
    for(const a of A){let t=deg===1?5:.2;for(const b of A){if(a===b||(b.e.bridge>6&&a.e.t!=='B'))continue;const d=angDiff(a.ang,b.ang),s=abs(sin(d)),c=cos(d);if(s<.3){if(c>0)t=max(t,20);continue}
        t=max(t,(b.e.w/2+max(0,c)*a.e.w/2)/s+1.6)}
      a.tr=min(t,40,a.e.len*.42);a.e.tr[a.end]=a.tr;a.n=n;
      const zebra=deg>=3&&!a.e.ring&&a.e.cls>=2&&!(a.e.bridge)&&(n.t!=='N'&&n.t!=='B'||n.sig);
      a.e.cw[a.end]=zebra?1:0;a.e.stop[a.end]=a.tr+(zebra?5.2:.8);
      a.minor=deg>=3&&!n.sig&&(n.ring?!a.e.ring:A.some(b=>b.e.cls>a.e.cls||(b.e.w>a.e.w+.1)))}
    if(n.sig){const g=[];for(const a of A){const o=((a.ang%PI)+PI)%PI;let k=g.findIndex(v=>{let d=abs(v-o);d=min(d,PI-d);return d<.42});if(k<0){k=g.length;g.push(o)}a.grp=k}
      n.phases=max(2,g.length);n.ph=0;n.st='g';n.tm=rr(2,9)}
  }
})();
reseed('net');
const G_T=9,Y_T=2.6,R_T=1.6;
const sigOf=a=>!a.n.sig?'g':a.n.ph===a.grp?a.n.st:'r';
const armOf=(e,end)=>(end?e.b:e.a).arms.find(a=>a.e===e&&a.end===end);

/* 空き地の地図（2mごとに「道からどれだけ離れているか」を記録） */
const RES=2;
function inPoly(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function segD(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
for(const k in TOWN){const t=TOWN[k];t.nx=(t.x1-t.x0)/RES;t.nz=(t.z1-t.z0)/RES;t.free=new Float32Array(t.nx*t.nz);t.gap=new Float32Array(t.nx*t.nz);
  const E=edges.filter(e=>e.t.includes(k)&&!(e.r.add&&(k==='T'||k==='D'||k==='L')));t.edges=E.filter(e=>e.t===k);
  t.free.fill(99);t.gap.fill(99);
  for(const e of E)for(let i=1;i<e.poly.p.length;i++){const a=e.poly.p[i-1],b=e.poly.p[i],m=40;
    const i0=max(0,floor((min(a[0],b[0])-m-t.x0)/RES)),i1=min(t.nx-1,floor((max(a[0],b[0])+m-t.x0)/RES)),j0=max(0,floor((min(a[1],b[1])-m-t.z0)/RES)),j1=min(t.nz-1,floor((max(a[1],b[1])+m-t.z0)/RES));
    for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const d=segD(t.x0+(q+.5)*RES,t.z0+(j+.5)*RES,a,b)-e.w/2,o=j*t.nx+q;if(d<t.gap[o])t.gap[o]=d;if(d-e.sw<t.free[o])t.free[o]=d-e.sw}}
  if(k==='L')for(let j=0;j<t.nz;j++)for(let q=0;q<t.nx;q++){const x=t.x0+(q+.5)*RES,z=t.z0+(j+.5)*RES,d=max(bankN(x)-z,z-bankS(x))-2;t.free[j*t.nx+q]=min(t.free[j*t.nx+q],d)}
  if(k==='S')for(let j=0;j<t.nz;j++)for(let q=0;q<t.nx;q++){const x=t.x0+(q+.5)*RES,z=t.z0+(j+.5)*RES,d=max(bankW(z)-x,x-bankE(z))-1.5;t.free[j*t.nx+q]=min(t.free[j*t.nx+q],d)}
}
const cell=(t,x,z)=>{const i=floor((x-t.x0)/RES),j=floor((z-t.z0)/RES);return i<1||j<1||i>=t.nx-1||j>=t.nz-1?-1:j*t.nx+i};
const freeAt=(t,x,z)=>{const c=cell(t,x,z);return c<0?-9:t.free[c]},gapAt=(t,x,z)=>{const c=cell(t,x,z);return c<0?-9:t.gap[c]};
function footprint(t,x,z,r,w,d,fn){const c=cos(r),s=sin(r),n=max(1,round(w/1.6)),m=max(1,round(d/1.6));for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=(i/n-.5)*w,b=(j/m-.5)*d;if(fn(x+a*c+b*s,z-a*s+b*c)===false)return false}return true}
const fits=(t,x,z,r,w,d,g=.15)=>footprint(t,x,z,r,w-.8,d-.8,(a,b)=>freeAt(t,a,b)>g);
const occupy=(t,x,z,r,w,d)=>footprint(t,x,z,r,w,d,(a,b)=>{const c=cell(t,a,b);if(c>=0)t.free[c]=-5});

/* 当たり判定の壁（回転した長方形） */
const HC=16,hash=new Map();
function solid(x,z,w,d,r=0){if(MUTE||onNew(x,z)||inPort(x,z))return;const o={x,z,w:w/2,d:d/2,c:cos(r),s:sin(r)},R=hypot(w,d)/2;
  for(let i=floor((x-R)/HC);i<=floor((x+R)/HC);i++)for(let j=floor((z-R)/HC);j<=floor((z+R)/HC);j++){const k=i*4096+j;let l=hash.get(k);if(!l)hash.set(k,l=[]);l.push(o)}return o}
const near=(x,z)=>hash.get(floor(x/HC)*4096+floor(z/HC))||[];

