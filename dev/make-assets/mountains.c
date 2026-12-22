/* 新潟風の街の遠くに見える山並みを作る。
   1) 乱数の起伏 → 2) 雨水の浸食（水滴シミュレーション） → 3) 街の中心から見た360°の絵
   gcc -O3 -march=native -fopenmp mountains.c -o mountains -lm && ./mountains out.raw   → mountains.py で webp にする */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 2400
#define CELL 20.0f
#define W 8192
#define H 400
#define E0 (-.35f)
#define E1 (11.65f)
static float *h,*hb;static unsigned rs=12345;
static float rf(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs&0xffffff)/16777216.f;}
static float hsh(int x,int y,int s){unsigned n=x*374761393u+y*668265263u+s*2147483647u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)/16777216.f;}
/* 勾配つきの値ノイズ */
static float vn(float x,float y,int s,float*gx,float*gy){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j,a=hsh(i,j,s),b=hsh(i+1,j,s),c=hsh(i,j+1,s),d=hsh(i+1,j+1,s),su=u*u*u*(u*(u*6-15)+10),sv=v*v*v*(v*(v*6-15)+10),du=30*u*u*(u*(u-2)+1),dv=30*v*v*(v*(v-2)+1),k1=b-a,k2=c-a,k3=a-b-c+d;*gx=du*(k1+k3*sv);*gy=dv*(k2+k3*su);return a+k1*su+k2*sv+k3*su*sv;}
static float cl(float a,float b,float c){return a<b?b:a>c?c:a;}
static float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static float at(const float*q,float x,float y){x=x/CELL+N/2;y=y/CELL+N/2;if(x<1||y<1||x>=N-2||y>=N-2)return 0;int i=x,j=y;float u=x-i,v=y-j;const float*p=q+j*N+i;return (p[0]*(1-u)+p[1]*u)*(1-v)+(p[N]*(1-u)+p[N+1]*u)*v;}
/* 方角ごとの山の高さ（m）。0=北 90=東 180=南 270=西 */
static const float AZ[][2]={{0,0},{28,0},{44,420},{58,980},{72,1500},{86,1980},{97,1840},{108,2060},{122,1700},{138,1480},{152,1650},{168,1180},{184,900},{200,620},{216,430},{232,300},{246,240},{254,210},{262,520},{268,690},{274,560},{284,230},{300,130},{318,0},{360,0}};
static float hz(float a){int i=0;while(a>AZ[i+1][0])i++;float t=(a-AZ[i][0])/(AZ[i+1][0]-AZ[i][0]);t=t*t*(3-2*t);return AZ[i][1]*(1-t)+AZ[i+1][1]*t;}
int main(int c,char**v){h=calloc(N*N,4);hb=calloc(N*N,4);
#pragma omp parallel for
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=(i-N/2)*CELL,z=(j-N/2)*CELL,r=sqrtf(x*x+z*z),a=atan2f(x,-z)*57.29578f;if(a<0)a+=360;float gx,gy;
    float wx=vn(x/5200,z/5200,71,&gx,&gy)-.5f,wz=vn(x/5200,z/5200,72,&gx,&gy)-.5f;float X=x+wx*2600,Z=z+wz*2600;
    /* 尾根のとがった起伏（傾いた所は細かい波を弱める） */
    float s=0,am=1,f=1/7000.f,dx=0,dy=0,w=1,nm=0;for(int o=0;o<9;o++){float n=vn(X*f+o*17.3f,Z*f-o*9.1f,o+3,&gx,&gy)*2-1;float rg=1-fabsf(n);float sg=n>0?-1:1;dx+=2*gx*sg*am;dy+=2*gy*sg*am;float k=1/(1+.55f*(dx*dx+dy*dy)*.35f);s+=am*rg*rg*(o<5?1:k)*w;nm+=am;w=cl(rg*1.5f,.25f,1);float t=X*.8f-Z*.6f;Z=X*.6f+Z*.8f;X=t;am*=.485f;f*=2.03f;}
    s/=nm;float hh=hz(a),lone=ss(248,262,a)*(1-ss(276,290,a));
    float rc=12800+1500*(vn(a*.06f,3,9,&gx,&gy)-.5f)*2,pr=ss(rc-5600,rc-300,r)*(1-.55f*ss(rc+1500,rc+7000,r));if(lone>0){float q=(r-10500)/2300;pr=pr*(1-lone)+lone*expf(-q*q);}
    float H1=hh*pr*(.40f+.80f*s);
    /* 前山（主な山並みの手前にある、低い尾根） */
    {float q=(r-9300)/1500,am2=ss(36,60,a)*(1-ss(212,236,a));float m1=1-fabsf(vn(x/3300+5,z/3300,51,&gx,&gy)*2-1),m2=1-fabsf(vn(x/1400,z/1400+3,52,&gx,&gy)*2-1),m3=1-fabsf(vn(x/620,z/620,53,&gx,&gy)*2-1);float F=am2*expf(-q*q)*(150+900*(m1*m1*.62f+m2*m2*.26f+m3*m3*.12f)*(.45f+.75f*vn(a*.045f,8,54,&gx,&gy)));H1=(H1*H1+F*F)/(H1+F+1);}
    /* 手前の里山 */
    float fo=ss(5200,7600,r)*(1-ss(8600,11000,r))*ss(40,60,a)*(1-ss(205,235,a));float n2=vn(x/1500,z/1500,31,&gx,&gy)*.6f+vn(x/640,z/640,32,&gx,&gy)*.28f+vn(x/280,z/280,33,&gx,&gy)*.12f;H1+=fo*330*cl(n2*1.5f-.32f,0,1);
    h[j*N+i]=H1/CELL;}
  /* 浸食 */
  int R=3;float bw[49];int bo[49],nb=0;float sum=0;for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){float d=sqrtf(x*x+y*y);if(d<R){bo[nb]=y*N+x;bw[nb]=1-d/R;sum+=bw[nb++];}}for(int i=0;i<nb;i++)bw[i]/=sum;
  long ND=4200000;for(long d=0;d<ND;d++){float x=8+rf()*(N-16),y=8+rf()*(N-16),dx=0,dy=0,sp=1,wa=1,se=0;if(h[(int)y*N+(int)x]<2)continue;
    for(int l=0;l<72;l++){int i=x,j=y;float u=x-i,vv=y-j;float*p=h+j*N+i;float gx=(p[1]-p[0])*(1-vv)+(p[N+1]-p[N])*vv,gy=(p[N]-p[0])*(1-u)+(p[N+1]-p[1])*u,h0=(p[0]*(1-u)+p[1]*u)*(1-vv)+(p[N]*(1-u)+p[N+1]*u)*vv;
      dx=dx*.06f-gx*.94f;dy=dy*.06f-gy*.94f;float L=sqrtf(dx*dx+dy*dy);if(L<1e-6f)break;dx/=L;dy/=L;x+=dx;y+=dy;if(x<8||y<8||x>=N-9||y>=N-9)break;int i2=x,j2=y;float u2=x-i2,v2=y-j2;float*q=h+j2*N+i2;float h1=(q[0]*(1-u2)+q[1]*u2)*(1-v2)+(q[N]*(1-u2)+q[N+1]*u2)*v2,dh=h1-h0;
      float cap=fmaxf(-dh*sp*wa*5.f,.01f);if(se>cap||dh>0){float dp=dh>0?fminf(dh,se):(se-cap)*.3f;se-=dp;p[0]+=dp*(1-u)*(1-vv);p[1]+=dp*u*(1-vv);p[N]+=dp*(1-u)*vv;p[N+1]+=dp*u*vv;}
      else{float e=fminf((cap-se)*.32f,-dh);for(int k=0;k<nb;k++)p[bo[k]]-=e*bw[k];se+=e;}
      sp=sqrtf(fmaxf(0,sp*sp-dh*4.f));wa*=.985f;}}
  for(long i=0;i<(long)N*N;i++)h[i]=fmaxf(h[i],0)*CELL;
  /* ぼかした高さ（谷と尾根の見分け） */
  float*t=malloc(4L*N*N);memcpy(hb,h,4L*N*N);for(int it=0;it<3;it++){int B=6;
#pragma omp parallel for
    for(int j=0;j<N;j++)for(int i=0;i<N;i++){float s=0;for(int k=-B;k<=B;k++){int q=i+k;q=q<0?0:q>=N?N-1:q;s+=hb[j*N+q];}t[j*N+i]=s/(2*B+1);}
#pragma omp parallel for
    for(int j=0;j<N;j++)for(int i=0;i<N;i++){float s=0;for(int k=-B;k<=B;k++){int q=j+k;q=q<0?0:q>=N?N-1:q;s+=t[q*N+i];}hb[j*N+i]=s/(2*B+1);}}
  /* 360°の絵。1画素 = 色3 光3 陰り1 距離1 有無1 */
  float*o=calloc((long)W*H*9,4);float SA[3]={166,-104,150},SE[3]={32.4f,8.2f,41.5f},S[3][3];for(int k=0;k<3;k++){float A=SA[k]/57.29578f,E=SE[k]/57.29578f;S[k][0]=sinf(A)*cosf(E);S[k][1]=sinf(E);S[k][2]=-cosf(A)*cosf(E);}
#pragma omp parallel for schedule(dynamic,16)
  for(int i=0;i<W;i++){float az=((i+.5f)/W-.5f)*6.2831853f,sx=sinf(az),sz=-cosf(az);int row=0;float pr=3000,pe=-90;
    for(float r=3000;r<23800&&row<H;r+=9){float hh=at(h,sx*r,sz*r);if(hh<1.f)continue;float drop=r*r/(2*7.4e6f);float el=atan2f(hh-drop-2,r)*57.29578f;while(row<H){float re=E0+(row+.5f)/H*(E1-E0);if(re>el)break;
        float x=sx*r,z=sz*r,e=CELL;float gx=(at(h,x+e,z)-at(h,x-e,z))/(2*e),gz=(at(h,x,z+e)-at(h,x,z-e))/(2*e),a,b;
        float sl=sqrtf(gx*gx+gz*gz);float d1=vn(x/52,z/52,91,&a,&b);gx+=(a)*.20f*cl(sl*1.6f,.25f,1.2f);gz+=(b)*.20f*cl(sl*1.6f,.25f,1.2f);d1=vn(x/21,z/21,92,&a,&b);gx+=a*.10f*cl(sl*1.6f,.3f,1.2f);gz+=b*.10f*cl(sl*1.6f,.3f,1.2f);
        float nl=1/sqrtf(gx*gx+gz*gz+1),nx=-gx*nl,ny=nl,nz=-gz*nl;float*q=o+((long)(H-1-row)*W+i)*9;
        float cv=hb[0]*0+at(hb,x,z)-hh;                    /* +なら谷 */
        float n1=vn(x/900,z/900,41,&a,&b)-.5f,n2=vn(x/170,z/170,42,&a,&b)-.5f,n3=vn(x/46,z/46,43,&a,&b)-.5f;
        /* 色：森 → 低木・岩 → 雪（谷すじに残る） */
        float hv=hh+n1*320+n2*130;float con=ss(.05f,.35f,vn(x/420,z/420,44,&a,&b)-.35f+n2*.4f);float C[3]={.050f+.030f*n1+.018f*n3-.022f*con,.082f+.03f*n1+.022f*n3-.030f*con,.026f+.012f*n1-.006f*con};
        float rk=ss(900,1300,hv)*.75f+ss(1.0f,1.6f,sl)*ss(500,900,hh)*.7f;rk=cl(rk,0,1);float rc=.105f+.05f*n2+.03f*n3;C[0]+=(rc*1.06f-C[0])*rk;C[1]+=(rc*1.f-C[1])*rk;C[2]+=(rc*.90f-C[2])*rk;
        /* 雪：高い所ほど多く、急な岩には少なく、谷すじには下まで残る */
        float al=ss(760,1330,hh+n1*340+n2*120),sp2=ss(.95f,1.7f,sl+n2*.5f)*(1-.55f*ss(1350,1750,hh)),gul=ss(4,26,cv+n2*8)*ss(480,820,hh+n1*220);float sn=cl(al*(1-.85f*sp2)*(.62f+.5f*cl(cv*.03f+.5f,0,1))+gul*.75f*(1-al*.4f),0,1);sn=ss(.33f,.60f,sn+n3*.07f);C[0]+=(.80f-C[0])*sn;C[1]+=(.825f-C[1])*sn;C[2]+=(.86f-C[2])*sn;
        for(int k=0;k<3;k++)q[k]=cl(C[k],.004f,1);
        /* 日なた・日かげ */
        for(int k=0;k<3;k++){float nd=nx*S[k][0]+ny*S[k][1]+nz*S[k][2];if(nd<=0)continue;float sh=1,ls=1;for(int m=1;m<170;m++){float s=m<20?m*22.f:440+(m-20)*46.f;float hy=hh+3+s*S[k][1];if(hy>2300)break;float d=hy-at(h,x+S[k][0]*s,z+S[k][2]*s);float pn=d/(s*.02f+4);if(pn<sh)sh=pn;if(sh<=0){sh=0;break;}}q[3+k]=nd*cl(sh,0,1);}
        float ao=0;for(int m=0;m<10;m++){float A=m*.62832f+n3,mx=0;for(int s=1;s<=9;s++){float rr=26*powf(1.52f,s);float d=(at(h,x+sinf(A)*rr,z+cosf(A)*rr)-hh)/rr;if(d>mx)mx=d;}ao+=1/(1+mx*mx*1.0f);}q[6]=ao/10*(.55f+.45f*ny);q[7]=r;q[8]=1;row++;}}
  }
  FILE*f=fopen(v[1],"wb");fwrite(o,4,(long)W*H*9,f);fclose(f);f=fopen(v[2],"wb");fwrite(h,4,(long)N*N,f);fclose(f);return 0;}
