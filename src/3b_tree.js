/* ---------- 木・低木・生け垣・花だん ----------
   葉：本物の木をはかった立体素材（CC0）から切り出した「葉のついた枝先」16種類の絵（assets/leaf_c.webp=色、leaf_d.webp=すけ具合と面の向き）
   枝ぶり：dev/make-assets/trees.py が計算で育てた形（assets/trees.json）
   番号：0 ケヤキ 1 クスノキ 2 カツラ 3 杉 4 庭の松 5 はざ木 6 プラタナス 7 桜 8 低木。ここでは乱数 rnd() を使わない（街の並びが変わらないように） */
const TREEJ=window.TREES||[],hash2=(a,b)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)};
const LREF=lin('#7b9a4a'),isPink=k=>k[0]>k[1]*1.25,leafTint=(c,v=1)=>{const k=lin(c||'#7b9a4a');return isPink(k)?[v,v,v]:k.map((x,i)=>clamp(1+(x/LREF[i]-1)*.5,.65,1.4)*v)};
function packLeaf(ci,di){const C={wrapS:T.ClampToEdgeWrapping,wrapT:T.ClampToEdgeWrapping},N={...C,generateMipmaps:false,minFilter:T.LinearFilter},ta=imgTex(ci,N),td=imgTex(di,N),o={type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:min(maxAniso,4),...C};
  const a=RT(1024,1024,o),b=RT(512,512,o),u={a:{value:ta},d:{value:td}};
  blit(PM('uniform sampler2D a,d;void main(){gl_FragColor=vec4(texture2D(a,v).rgb,texture2D(d,vec2(clamp(v.x,.0005,.9995)*.6666667,v.y)).r);}',u),a);
  blit(PM('uniform sampler2D d;void main(){float x=.6666667+clamp(v.x,.001,.999)*.3333333,y=clamp(v.y,.001,.999)*.5;gl_FragColor=vec4(texture2D(d,vec2(x,.5+y)).r,texture2D(d,vec2(x,y)).r,0.,1.);}',u),b);
  ta.dispose();td.dispose();return[a.texture,b.texture]}
/* 葉の札を1枚：o=つけ根 d=のびる向き s=横の向き t=絵の番号 a0,a1=つけ根と先の明るさ nf=面の向き */
function leafCard(g,o,d,s,t,a0,a1,nf,k){const u0=(t&3)/4+2/1024,u1=u0+252/1024,v1=1-(t>>2)/4-2/1024,v0=v1-252/1024,b=g.n;
  for(const[u,w]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){const x=o[0]+s[0]*u+d[0]*w,y=o[1]+s[1]*u+d[1]*w,z=o[2]+s[2]*u+d[2]*w,n=nf(x,y,z),l=hypot(...n)||1;g.v(x,y,z,n[0]/l,n[1]/l,n[2]/l,u<0?u0:u1,w?v1:v0,k,w?a1:a0,1)}
  g.I.push(b,b+1,b+2,b,b+2,b+3)}
/* 木1本の形。lo=1：遠くで使う、面の少ない形 */
function treeGeo(kd,lo=0){const t=TREEJ[kd],g=new Geo(),O=t.o.map(v=>v/100);
  t.b.forEach((b,bi)=>{if(lo&&bi>4)return;const Q=lo&&b.length>4?b.filter((_,i)=>i===0||i===b.length-1||i%3===1):b,P=Q.map(a=>V3(a[0]/100,a[1]/100,a[2]/100)),R=Q.map(a=>a[3]/1000),r0=Q.length>1&&bi===0?R[1]:R[0],n=r0>.12?(lo?4:7):r0>.05?(lo?3:5):3,W=clamp(TAU*r0,.22,1);let X=null,L=hash2(bi,kd),p=-1;
    P.forEach((q,i)=>{const d=(i<P.length-1?P[i+1]:q).clone().sub(i?P[i-1]:q).normalize();if(!X)X=(abs(d.y)>.9?V3(1,0,0):V3(0,1,0)).cross(d);else X.addScaledVector(d,-X.dot(d));X.normalize();const Y=d.clone().cross(X);if(i)L+=q.distanceTo(P[i-1]);
      const e=hypot((q.x-O[0])/O[3],(q.y-O[1])/O[4],(q.z-O[2])/O[5]),k=[1,1,1].map(v=>v*lerp(.42,1,clamp(e*1.05-.1,0,1))),s=g.n;
      for(let j=0;j<=n;j++){const a=j/n*TAU,c=cos(a),f=sin(a),nx=X.x*c+Y.x*f,ny=X.y*c+Y.y*f,nz=X.z*c+Y.z*f;g.v(q.x+nx*R[i],q.y+ny*R[i],q.z+nz*R[i],nx,ny,nz,(t.k+.03+.94*W*j/n)/4,L,k,1,0)}
      if(p>=0)for(let j=0;j<n;j++)g.I.push(p+j,p+j+1,s+j+1,p+j,s+j+1,s+j);p=s})});
  const S=lo?1.36:1,nf=(x,y,z)=>[(x-O[0])/O[3],(y-O[1])/O[4]+.12,(z-O[2])/O[5]];
  t.c.forEach((a,i)=>{if(lo&&i%2)return;const q=a.map(v=>v/100),h=hash2(i,kd+.5),v=.88+.24*hash2(i,kd+.7);leafCard(g,q.slice(0,3),q.slice(3,6).map(e=>e*S),q.slice(6,9).map(e=>e*S),a[9],q[10],q[11],nf,[v*(.92+.2*h),v,v*(1.06-.14*h)])});
  return g.build()}
/* 木の種類：指定がなければ、街ごとに似合う木を選ぶ（ロンドン風はプラタナスの並木） */
const treeKind=a=>{if(a[6])return a[6];if(isPink(lin(a[5]||'#7b9a4a')))return 7;const h=floor(abs(a[1]*7.3+a[2]*3.1))%3;return a[0]==='L'?[6,1,6][h]:a[0]==='S'?[1,2,1][h]:a[0]==='D'?[1,0,2][h]:h};
/* 低木：丸い形に葉の枝先をさす */
function bushAt(x,y,z,s,c,sy=.8,n=26,st=1,m='bush'){const g=B(m,x,z),t=TREEJ[8],a=hash2(x,z)*TAU,C=cos(a)*s,E=sin(a)*s,H=s*sy,k=leafTint(c,.92+.2*hash2(z,x)),R=q=>[q[0]*C+q[2]*E,q[1]*H,q[2]*C-q[0]*E],nf=(X,Y,Z)=>[X-x,(Y-y)*.9+s*.15,Z-z];
  t.c.forEach((q,i)=>{if(i>=n||i%st)return;const v=.86+.28*hash2(i,x);const o=R([q[0]/100,q[1]/100,q[2]/100]);leafCard(g,[o[0]+x,o[1]+y,o[2]+z],R([q[3]/100,q[4]/100,q[5]/100]),R([q[6]/100,q[7]/100,q[8]/100]),q[9],q[10]/100,q[11]/100,nf,k.map(e=>e*v))})}
/* 遠くの集落を囲む屋敷林：葉の枝先だけで作る軽い木（s=はば、h=高さ） */
const farTree=(x,z,s,h,near)=>bushAt(x,-.3,z,s/1.12,hash2(x,z)<.3?'#3a4a22':'#2f4a27',h/1.4/(s/1.12),26,near?1:2,'leaf');
/* 生け垣の上のふちに、葉の枝先を並べる */
function fringe(x0,z0,x1,z1,h,w,c){const l=hypot(x1-x0,z1-z0),dx=(x1-x0)/l,dz=(z1-z0)/l,n=max(2,round(l/.30)),g=B('bush',(x0+x1)/2,(z0+z1)/2),k=leafTint(c);
  for(let i=0;i<n;i++){const s=i%2?1:-1,a=hash2(x0+i*1.7,z0),b=hash2(z1,x1+i*2.3),f=(i+.2+.6*a)/n*l,u=s*(w/2-.10-.12*b),L=.34+.16*a,X=x0+dx*f-dz*u,Z=z0+dz*f+dx*u,ox=-dz*s,oz=dx*s,t=(b-.5)*.9,d=[ox*.42+dx*t,.86,oz*.42+dz*t],m=L/hypot(...d),D=d.map(q=>q*m),W=[dx*L,(a-.5)*.2,dz*L],v=.86+.28*b;leafCard(g,[X,h-.17,Z],D,W,i%6,.62,1,()=>[ox*.55,.85,oz*.55],k.map(q=>q*v))}}
/* 花だん・つつじ：葉の間に花がさく丸い株 */
function flowerAt(x,y,z,s,c,sy=.7){const k=lin(c),f=k[1]<max(k[0],k[2])*.9;B(f?'flower':'hedge',x,z).ball(x,y,z,s*.94,f?k:lin('#7ea650'),0,sy,1);bushAt(x,y-.06,z,s*(f?.86:.98),f?'#6d9349':c,sy,f?18:26)}
