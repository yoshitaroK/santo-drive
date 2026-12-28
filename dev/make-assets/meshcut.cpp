// 三角形をへらす道具：色分けの境目と折れ目を守り、形と「面の向き」のずれが小さい辺から順につぶす
// 使い方： meshcut in.bin out.bin 目標の数 向きの重み(m) いちばん長い辺(m) 最大の折れ(cos)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <array>
#include <map>
#include <queue>
#include <algorithm>
#include <set>
using namespace std;typedef double D;typedef vector<D> V;
struct V3{D x,y,z;};static V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static V3 operator*(V3 a,D k){return{a.x*k,a.y*k,a.z*k};}
static D dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V3 cr(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static D len(V3 a){return sqrt(dot(a,a));}static V3 nm(V3 a){D l=len(a);return l>1e-15?a*(1/l):a;}
struct Q{D a[21],b[6],c;Q(){for(D&v:a)v=0;for(D&v:b)v=0;c=0;}void add(const Q&q){for(int i=0;i<21;i++)a[i]+=q.a[i];for(int i=0;i<6;i++)b[i]+=q.b[i];c+=q.c;}
 D ev(const D*p)const{D s=c;int k=0;for(int i=0;i<6;i++){s+=2*b[i]*p[i];for(int j=i;j<6;j++,k++)s+=(i==j?1:2)*a[k]*p[i]*p[j];}return s;}};
int n,m;vector<V3> P,Nv;vector<array<int,3>> F;vector<int> R;vector<array<V3,3>> C;D al;
static void six(int v,D*o){o[0]=P[v].x;o[1]=P[v].y;o[2]=P[v].z;o[3]=Nv[v].x*al;o[4]=Nv[v].y*al;o[5]=Nv[v].z*al;}
static D d6(const D*a,const D*b){D s=0;for(int i=0;i<6;i++)s+=a[i]*b[i];return s;}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int h[2];fread(h,4,2,f);n=h[0];m=h[1];vector<float> p(n*3);fread(p.data(),4,n*3,f);vector<int> t(m*3);fread(t.data(),4,m*3,f);R.resize(m);fread(R.data(),4,m,f);vector<float> q(m*9);fread(q.data(),4,m*9,f);fclose(f);
 int goal=atoi(v[3]);al=atof(v[4]);D mx=atof(v[5]),mc=atof(v[6]);P.resize(n);Nv.assign(n,{0,0,0});F.resize(m);C.resize(m);for(int i=0;i<n;i++)P[i]={p[i*3],p[i*3+1],p[i*3+2]};
 vector<vector<int>> A(n);for(int i=0;i<m;i++)for(int k=0;k<3;k++){F[i][k]=t[i*3+k];C[i][k]={q[i*9+k*3],q[i*9+k*3+1],q[i*9+k*3+2]};Nv[F[i][k]]=Nv[F[i][k]]+C[i][k];A[F[i][k]].push_back(i);}for(auto&w:Nv)w=nm(w);
 map<pair<int,int>,vector<int>> E;for(int i=0;i<m;i++)for(int k=0;k<3;k++){int a=F[i][k],b=F[i][(k+1)%3];E[{min(a,b),max(a,b)}].push_back(i);}
 vector<Q> K(n);auto cn=[&](int i,int a){for(int k=0;k<3;k++)if(F[i][k]==a)return C[i][k];return V3{0,0,0};};
 for(int i=0;i<m;i++){D a[6],b[6],d[6],e1[6],e2[6];six(F[i][0],a);six(F[i][1],b);six(F[i][2],d);D l=0;for(int j=0;j<6;j++){e1[j]=b[j]-a[j];l+=e1[j]*e1[j];}l=sqrt(l);if(l<1e-12)continue;for(D&x:e1)x/=l;D w=0;for(int j=0;j<6;j++)w+=(d[j]-a[j])*e1[j];l=0;for(int j=0;j<6;j++){e2[j]=d[j]-a[j]-w*e1[j];l+=e2[j]*e2[j];}l=sqrt(l);if(l<1e-12)continue;for(D&x:e2)x/=l;
  D ar=len(cr(P[F[i][1]]-P[F[i][0]],P[F[i][2]]-P[F[i][0]]))*.5;Q z;int k=0;D p1=d6(a,e1),p2=d6(a,e2);for(int x=0;x<6;x++){for(int y=x;y<6;y++,k++)z.a[k]=ar*((x==y)-e1[x]*e1[y]-e2[x]*e2[y]);z.b[x]=ar*(p1*e1[x]+p2*e2[x]-a[x]);}z.c=ar*(d6(a,a)-p1*p1-p2*p2);for(int j=0;j<3;j++)K[F[i][j]].add(z);}
 vector<set<int>> G(n);   // 守る線（色の境目・折れ目・はし）でつながった点
 for(auto&e:E){int a=e.first.first,b=e.first.second;auto&w=e.second;bool k=w.size()!=2;if(!k){k=R[w[0]]!=R[w[1]]||dot(cn(w[0],a),cn(w[1],a))<.90||dot(cn(w[0],b),cn(w[1],b))<.90;}if(!k)continue;G[a].insert(b);G[b].insert(a);D l=len(P[b]-P[a]);for(int i:w){V3 g=nm(cr(P[F[i][1]]-P[F[i][0]],P[F[i][2]]-P[F[i][0]])),s=nm(cr(P[b]-P[a],g));D d=-dot(s,P[a]),W=l*l*.7;Q z;D u[6]={s.x,s.y,s.z,0,0,0};int k2=0;for(int x=0;x<6;x++){for(int y=x;y<6;y++,k2++)z.a[k2]=W*u[x]*u[y];z.b[x]=W*d*u[x];}z.c=W*d*d;K[a].add(z);K[b].add(z);}}
 vector<int> dead(n,0),ver(n,0);vector<char> fd(m,0);struct I{D c;int u,v,a,b;bool operator<(const I&o)const{return c>o.c;}};priority_queue<I> pq;
 auto nb=[&](int u){set<int> s;for(int i:A[u])if(!fd[i])for(int w:F[i])if(w!=u)s.insert(w);return s;};
 auto push=[&](int u,int w){if(!G[u].empty()&&(G[u].size()!=2||!G[u].count(w)))return;D l=len(P[u]-P[w]);if(l>mx)return;D x[6];six(w,x);Q z=K[u];z.add(K[w]);D e=max(0.,z.ev(x));pq.push({e+1e-12*l,u,w,ver[u],ver[w]});};
 for(auto&e:E){push(e.first.first,e.first.second);push(e.first.second,e.first.first);}
 int left=m;D last=0;while(left>goal&&!pq.empty()){I i=pq.top();pq.pop();int u=i.u,w=i.v;if(dead[u]||dead[w]||ver[u]!=i.a||ver[w]!=i.b)continue;
  set<int> nu=nb(u),nw=nb(w);if(!nu.count(w))continue;int sh=0,cm=0;for(int x:nu)cm+=nw.count(x);for(int j:A[u])if(!fd[j]&&(F[j][0]==w||F[j][1]==w||F[j][2]==w))sh++;if(cm!=sh||sh>2)continue;
  if(!G[u].empty()){int o=-1;for(int x:G[u])if(x!=w)o=x;if(o<0||G[w].count(o))continue;V3 a=nm(P[u]-P[o]),b=nm(P[w]-P[u]);if(dot(a,b)<.80)continue;}
  bool ok=true;for(int j:A[u]){if(fd[j])continue;auto g=F[j];if(g[0]==w||g[1]==w||g[2]==w)continue;V3 o=cr(P[g[1]]-P[g[0]],P[g[2]]-P[g[0]]);for(int&x:g)if(x==u)x=w;V3 e1=P[g[1]]-P[g[0]],e2=P[g[2]]-P[g[0]],r=cr(e1,e2);D lr=len(r),lo=len(o);if(lr<1e-9){ok=false;break;}if(dot(r,o)<.35*lr*lo){ok=false;break;}r=r*(1/lr);for(int k=0;k<3&&ok;k++)if(dot(r,F[j][k]==u?Nv[w]:C[j][k])<mc)ok=false;D L=max(len(e1),max(len(e2),len(e2-e1)));if(L>mx*1.6||lr<L*L*.02)ok=false;if(!ok)break;}
  if(!ok)continue;last=i.c;
  if(!G[u].empty()){int o=-1;for(int x:G[u])if(x!=w)o=x;G[o].erase(u);G[o].insert(w);G[w].erase(u);G[w].insert(o);G[u].clear();}
  for(int j:A[u]){if(fd[j])continue;if(F[j][0]==w||F[j][1]==w||F[j][2]==w){fd[j]=1;left--;continue;}for(int k=0;k<3;k++)if(F[j][k]==u)F[j][k]=w;A[w].push_back(j);}
  dead[u]=1;K[w].add(K[u]);vector<int> z;for(int j:A[w])if(!fd[j])z.push_back(j);sort(z.begin(),z.end());z.erase(unique(z.begin(),z.end()),z.end());A[w]=z;ver[w]++;for(int x:nb(w)){push(x,w);push(w,x);}}
 f=fopen(v[2],"wb");vector<int> o;for(int j=0;j<m;j++)if(!fd[j]){o.push_back(j);o.push_back(F[j][0]);o.push_back(F[j][1]);o.push_back(F[j][2]);}int k=o.size()/4;fwrite(&k,4,1,f);fwrite(o.data(),4,o.size(),f);fclose(f);fprintf(stderr,"%d -> %d (%.3g)\n",m,k,last);}
