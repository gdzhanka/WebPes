/* «Як заварити»: чарівна сцена за мотивами справжнього відео. Потребує bomb3d.js */
(() => {
const lib = window.yourPes3D, page = document.getElementById("magic");
if (!lib) { if (page) page.classList.add("off"); return; }
const {painter, program, HEAD, NOISE} = lib, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Час подій, секунди */
const HIT = 3.0, BURST = 5.4, LID = 11.4, END = 13.6, CUES = [0, 2.0, 5.0, 11.2];
const ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

const QUAD = HEAD + "out vec2 uv;void main(){uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(uv*2.-1.,0,1);}";
const POT = `
const float K=.20,LEVEL=.07,BOT=-.66;
float prof(float y){float t=abs((y+.25)/.47);float b=t<1.?.70*pow(1.-pow(t,2.4),.4167):0.;
  float n=.37+.035*smoothstep(.26,.40,y)+.02*smoothstep(.14,.0,y);float h=max(.13-abs(b-n),0.)/.13;
  return y>-.05?max(b,n)+h*h*.13*.25:b;}`;
const SIM = HEAD + NOISE + POT + `
in vec2 uv;uniform sampler2D T;uniform float t,dt,rate,mixAll,act,boom;uniform vec2 src;out vec4 o;
bool wet(vec2 p){return p.y>BOT&&p.y<LEVEL+.06&&abs(p.x)<prof(p.y)-.02;}
float psi(vec2 p){return ns(p*2.8+vec2(t*.20,-t*.16))*.15+ns(p*6.5-vec2(t*.33,t*.2))*.062+ns(p*14.+vec2(t*.4,t*.3))*.015;}
void main(){vec2 p=uv*1.6-vec2(.8,.98);if(!wet(p)){o=vec4(0);return;}
  float e=.01;vec2 v=vec2(psi(p+vec2(0,e))-psi(p-vec2(0,e)),-(psi(p+vec2(e,0))-psi(p-vec2(e,0))))/(2.*e)*act;
  vec2 d=p-src;float r=length(d)+1e-3;
  v+=d/r*boom*.95*exp(-r*2.6);v+=vec2(-d.y,d.x)/r*boom*.42*exp(-r*3.);
  v.y+=(-.22*exp(-d.x*d.x*22.)+.10*smoothstep(.2,.5,abs(p.x)))*act*(1.-boom);
  vec2 q=p-v*dt;if(!wet(q))q=p;vec2 w=(q+vec2(.8,.98))/1.6;vec4 c=texture(T,w);
  vec2 s=vec2(2./384.);vec4 b=(texture(T,w+vec2(s.x,0))+texture(T,w-vec2(s.x,0))+texture(T,w+vec2(0,s.y))+texture(T,w-vec2(0,s.y)))*.25;c.r=mix(c.r,max(b.r,c.r*.9),.02);
  float k=smoothstep(.27,.05,r)*pow(fbm(p*12.+vec2(t*.8,-t)),1.6)*2.2;
  c.r+=rate*dt*k;c.g+=(rate*.35+boom*3.2)*dt*k;c.g*=exp(-dt*.42);c.r+=(1.05-c.r)*mixAll*dt;
  o=vec4(clamp(c.rg,0.,1.8),0,1);}`;
/* Тло: фіолетова стіна, помаранчеве світло свічки, картина із сердечками */
const BG = HEAD + NOISE + `
in vec2 uv;uniform sampler2D D;uniform float t,A;uniform vec3 cam;out vec4 o;
void main(){vec2 p=(uv*2.-1.)*vec2(A,1.)/cam.z*mix(1.,.94,1.)+cam.xy*.7;
  float fl=.88+.12*ns(vec2(t*5.,1.))+.05*sin(t*13.);
  float lamp=pow(fbm(p*2.6+vec2(-t*.10,t*.05)+fbm(p*3.+t*.06)*1.4),2.4)*2.6;
  vec3 wall=mix(vec3(.40,.05,.78),vec3(.62,.16,.72),smoothstep(-1.,.9,p.x));
  wall+=vec3(.52,.08,.75)*lamp*exp(-pow(p.x+1.15,2.)*1.1);
  wall=mix(wall,vec3(1.,.46,.16),smoothstep(.30,1.35,p.x)*(.85-.25*p.y)*fl);
  wall*=.62-.20*p.y*p.y;
  vec2 c=(p-vec2(-.42,.30))*mat2(.999,.03,-.03,.999);vec2 hs=vec2(.80,.52);float bx=max(abs(c.x)-hs.x,abs(c.y)-hs.y);
  if(bx<.02){vec3 b=texture(D,vec2(.5+c.x/hs.x*.5,.5-c.y/hs.y*.5)).rgb;b*=b*1.25;b+=b*.25*fbm(c*22.);
    b*=.9+.35*smoothstep(-.8,.8,c.x)*fl;wall=mix(b,wall,smoothstep(-.012,.012,bx));wall+=vec3(.30,.18,.5)*smoothstep(.02,.0,abs(c.y-hs.y+.01))*step(bx,.01)*.5;}
  /* стіл */
  float ty=-.18;float dn=ty-p.y;vec3 tb=mix(vec3(.13,.055,.24),vec3(.030,.015,.075),clamp(dn*1.5,0.,1.));
  tb+=vec3(.42,.08,.62)*exp(-pow(p.x+1.2,2.)*1.2-dn*1.6)*.6+vec3(1.,.42,.14)*exp(-pow(p.x-1.05,2.)*5.-dn*2.6)*.42*fl;tb*=.82+.42*fbm(vec2(p.x*9.,dn*30.));
  vec3 col=mix(wall,tb,smoothstep(-.02,.03,dn));
  /* свічка */
  vec2 q=p-vec2(1.16,-.02);float w=.20,cy=max(abs(q.x)-w,abs(q.y)-.27);
  if(cy<.02){float nx=clamp(q.x/w,-1.,1.);vec3 cg=mix(vec3(.20,.08,.30),vec3(.72,.42,.28),smoothstep(-.16,.12,q.y)*.9)*(.5+.5*sqrt(1.-nx*nx*.9));cg=mix(cg,vec3(1.,.72,.40),exp(-dot(q-vec2(0,.10),q-vec2(0,.10))*26.)*fl);cg+=vec3(.9,.75,1.)*pow(abs(nx),9.)*.35;if(q.y>.12)cg=mix(col,cg,.35+.4*pow(abs(nx),6.));col=mix(cg,col,smoothstep(-.012,.012,cy));}
  vec2 f=q-vec2(.006*sin(t*7.),.185);f.x*=1.+f.y*3.;float fd=length(f*vec2(2.6,1.))-.068;
  col+=vec3(1.,.72,.30)*smoothstep(.03,-.03,fd)*1.5*fl+vec3(1.,.42,.12)*.34*exp(-length(q-vec2(0,.17))*4.6)*fl;
  for(int i=0;i<12;i++){float n=float(i);vec2 b=vec2(h1(vec2(n,3.))*2.8-1.4,h1(vec2(n,8.))*1.1-.05);b.y+=.03*sin(t*.4+n);float r=.03+.06*h1(vec2(n,1.));float l=length(p-b);col+=mix(vec3(.75,.25,1.),vec3(1.,.55,.25),smoothstep(-.4,1.,b.x))*(smoothstep(r,r*.7,l)*.07+smoothstep(.012,0.,abs(l-r*.86))*.05)*(.6+.4*sin(t*.8+n*2.));}
  o=vec4(col,1);}`;
const VIEW = HEAD + NOISE + POT + `
in vec2 uv;uniform sampler2D T,B;uniform vec3 c1,c2,c3,hot,hot2,low;uniform float t,A,layer,wave,bub,boom,glow,done,lidY,ray;uniform vec3 cam;out vec4 o;
vec3 bgAt(vec2 p){vec2 q=(p-cam.xy)*cam.z/vec2(A,1.);return texture(B,clamp(q*.5+.5,.003,.997)).rgb;}
vec3 env(vec3 r){vec3 c=vec3(.10,.05,.24)+vec3(.62,.10,.95)*pow(max(dot(r,normalize(vec3(-.9,.25,.35))),0.),5.)*1.3+vec3(1.,.50,.18)*pow(max(dot(r,normalize(vec3(.88,.22,.42))),0.),9.)*1.9;
  vec2 s=r.xy/(abs(r.z)+.25);c+=vec3(1.,.93,1.)*smoothstep(.10,.06,abs(s.x+.92))*smoothstep(.52,.36,abs(s.y-.42))*1.15;c+=vec3(1.,.80,.60)*smoothstep(.05,.02,abs(s.x-1.12))*smoothstep(.42,.30,abs(s.y-.15))*.7;return c;}
vec3 teaCol(vec2 p,float k){float m=clamp(.35+.9*(fbm(p*3.2+vec2(t*.06,-t*.08))-.45)-p.y*.45,0.,1.);vec3 a=mix(c1,c2,m);return mix(a,c3,(1.-smoothstep(.0,.8,k))*.35);}
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2,out float s){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);vec2 q=p-a-d*h;s=dot(q,normalize(vec2(-d.y,d.x)))/mix(r1,r2,h);return length(q)-mix(r1,r2,h);}
vec4 tube(vec2 p,float s,vec2 across){s=clamp(s,-1.,1.);vec3 n=normalize(vec3(across*s,sqrt(1.-s*s)+.02));vec3 c=bgAt(p-n.xy*.10)*.86;float f=pow(1.-n.z,2.2);c=mix(c,env(reflect(vec3(0,0,-1),n)),.16+.72*f);c+=vec3(.55,.35,.95)*f*.30;return vec4(c,1);}
void main(){vec2 p=(uv*2.-1.)*vec2(A,1.)/cam.z+cam.xy;
  float w=prof(p.y),x=p.x/max(w,1e-3);vec2 bs=(p-vec2(0,BOT))/vec2(prof(BOT),prof(BOT)*K);
  bool base=p.y<=BOT&&dot(bs,bs)<1.;bool ins=(p.y>BOT&&p.y<.40&&abs(x)<1.)||base;if(base)x=p.x/prof(BOT);
  float dw=(prof(max(p.y,BOT+.02)+.012)-prof(max(p.y,BOT+.02)-.012))/.024;float nx=clamp(x,-1.,1.);vec3 n=normalize(vec3(nx,base?-.9:-dw*.9,sqrt(max(1.-nx*nx,0.))+.03));
  float rl=prof(LEVEL)-.025;vec2 su=(p-vec2(0,LEVEL+wave*.02*sin(length(p.x)*26.-t*16.)))/vec2(rl,rl*K);bool surf=dot(su,su)<1.;
  bool water=((p.y>BOT+.0||base)&&p.y<LEVEL&&abs(p.x)<w-.022||base&&dot(bs*1.05,bs*1.05)<1.)||surf;
  vec2 rim=(p-vec2(0,.40))/vec2(prof(.40),prof(.40)*K);float rr=length(rim);
  vec3 c;float a=1.;
  if(layer<.5){
    c=bgAt(p);
    /* тінь і кольорове світло на столі */
    vec2 sh=(p-vec2(.03,BOT-.05))/vec2(.78,.16);float s2=dot(sh,sh);c*=1.-.62*exp(-s2*1.5);vec2 ca=(p-vec2(-.10,BOT-.11))/vec2(.95,.15);
    c+=mix(vec3(.55,.35,1.),low,done)*(.10+.75*glow)*exp(-dot(ca,ca)*1.5)*(.45+.95*pow(fbm(p*vec2(7.,22.)+t*.15),2.)*2.);
    /* промені */
    vec2 rd=p-vec2(0,-.15);float an=atan(rd.y,rd.x);float rs=pow(ns(vec2(an*5.+t*.12,t*.18))*ns(vec2(an*11.-t*.16,3.)),1.3)*2.4;c+=mix(vec3(1.,.36,.20),vec3(.95,.30,.95),.5+.5*sin(an*3.+t*.4))*rs*ray*exp(-length(rd)*1.05);
    float ss;vec2 ax=normalize(vec2(-.40,.26));vec2 ac=vec2(-ax.y,ax.x);
    float sd=cap(p,vec2(-.52,-.05),vec2(-.93,.22),.155,.112,ss);float cut=dot(p-vec2(-.93,.22),ax);
    if(sd<0.&&cut<0.){c=tube(p,ss,ac).rgb;float in2=(p.y<LEVEL)?1.:0.;float k=texture(T,(vec2(-.60,-.12)+vec2(.8,.98))/1.6).r;c=mix(c,teaCol(p,k)*.75,in2*(1.-exp(-k*1.2))*.8);}
    vec2 so=vec2(dot(p-vec2(-.93,.22),ac)/.112,cut/.035);float sl=length(so);if(sl<1.08){c=mix(c,bgAt(p)*.7+vec3(.10,.05,.18),step(sl,1.)*.6);c+=vec3(.85,.72,1.)*smoothstep(.13,.0,abs(sl-.98))*.65;}
    vec2 hp=(p-vec2(.66,-.06))/vec2(1.,1.06);float hr=length(hp)-.335;if(abs(hr)<.062&&p.x>.36)c=tube(p,hr/.062,normalize(hp)).rgb;
    if(ins||rr<1.){
      vec2 lens=vec2(p.x*(.45-.75*x*x),(p.y+.2)*.60-.02);vec3 rf=bgAt(mix(p,lens,p.y<LEVEL?1.:.12));
      c=mix(rf*.90+vec3(.05,.03,.09),c,.10);
      if(water){float k0=smoothstep(0.,.35,1.-abs(x));vec2 e=texture(T,(vec2(p.x*(base?.96:1.),max(p.y,BOT+.02))+vec2(.8,.98))/1.6).rg;float lit=.52+.65*exp(-dot(p-vec2(.10,-.22),p-vec2(.10,-.22))*3.)+.35*smoothstep(.2,.7,p.x);
        vec3 wt=rf*vec3(.86,.88,1.02)+vec3(.09,.09,.16)*lit;vec3 tc=teaCol(p,e.r)*lit*(.55+.6*k0);tc+=hot*.25*smoothstep(-.40,-.64,p.y);c=mix(wt,tc+rf*tc*.7,1.-exp(-e.r*2.1));
        c+=(hot*e.g*.80+hot2*pow(e.g,2.)*.35)*(.5+.5*k0);
        c+=vec3(1.,.82,.62)*pow(fbm(p*vec2(9.,7.)+vec2(t*.25,-t*.2)),5.)*2.6*lit*(.3+done);}
      if(surf){float sr=length(su);vec2 e=texture(T,(vec2(p.x,LEVEL-.05)+vec2(.8,.98))/1.6).rg;vec3 sc=mix(bgAt(vec2(p.x,.55-p.y))*.55+vec3(.10,.08,.18),teaCol(p,e.r)*.95,(1.-exp(-e.r*1.8))*.8);
        float rp=sin(sr*22.-t*9.)*wave+(fbm(vec2(p.x*9.,p.y*40.)+t*.3)-.45)*.5;sc+=vec3(.95,.75,1.)*max(rp,0.)*.22;sc+=hot*e.g*.5;c=mix(c,sc,.82);c+=vec3(1.,.86,.95)*smoothstep(.05,0.,abs(sr-.98))*.30;}
      if(!surf&&p.y>LEVEL)c+=vec3(.40,.22,.62)*pow(abs(x),5.)*.30;
      if(water&&bub>0.)for(int i=0;i<22;i++){float f=float(i),q=fract(t*(.20+.30*h1(vec2(f,2.)))+h1(vec2(f,5.)));vec2 b=vec2((h1(vec2(f,9.))-.5)*.80+.02*sin(t*4.+f),mix(-.58,LEVEL,q));float r=.005+.012*h1(vec2(f,4.)),l=length(p-b);c+=bub*vec3(1.,.88,.95)*(smoothstep(r,r*.6,l)*.10+smoothstep(.004,0.,abs(l-r*.9))*.55+smoothstep(r*.35,0.,length(p-b-vec2(-r,r)*.35))*.7);}
      c+=vec3(.85,.72,1.)*smoothstep(.045,.0,abs(rr-.975))*step(.40,p.y)*.55;
    }
  }else{
    c=vec3(0);a=0.;bool front=ins&&!(rr<1.&&p.y>.40-prof(.40)*K*sqrt(max(1.-rim.x*rim.x,0.)));
    if(front){
      if(water&&!surf){vec2 e=texture(T,(vec2(p.x*.95,max(p.y*.96-.0,BOT+.03))+vec2(.8,.98))/1.6).rg;a=(1.-exp(-e.r*.85))*.36;c=teaCol(p,e.r)*.80*a;}
      vec3 r=reflect(vec3(0,.10,-1.),n);float f=pow(1.-clamp(n.z,0.,1.),2.6);
      float dr=0.;if(p.y>-.04){vec2 gq=vec2(asin(nx)*9.,p.y*26.);vec2 id=floor(gq);vec2 q=fract(gq)-.5+(vec2(h1(id),h1(id+4.))-.5)*.5;float rr2=.10+.22*h1(id+2.);dr=smoothstep(rr2,rr2*.5,length(q))*step(.42,h1(id+7.));n.xy+=q*dr*1.6;r=reflect(vec3(0,.10,-1.),normalize(n));}
      vec3 ev=env(r);float am=.10+.80*f+dr*.22;c+=ev*am;a=max(a,am*.34);
      c+=mix(vec3(.62,.36,1.),vec3(1.,.62,.36),smoothstep(-.5,.7,p.x))*smoothstep(.90,1.,abs(x))*.42;
      c+=vec3(.8,.6,1.)*.14*smoothstep(BOT+.07,BOT-.06,p.y);
    }
    float fr=smoothstep(.055,.0,abs(rr-.975))*step(p.y,.405);c+=mix(vec3(.80,.62,1.),vec3(1.,.74,.50),smoothstep(-.3,.4,p.x))*fr*.85;a=max(a,fr*.4);
    /* бамбукова кришка */
    vec2 L=p-vec2(0,lidY);if(lidY<1.6){float R=.465,th=.055;vec2 tp=(L-vec2(0,th))/vec2(R,R*K),bt=L/vec2(R,R*K);bool top=dot(tp,tp)<1.,sd2=(abs(L.x)<R&&L.y>0.&&L.y<th)||dot(bt,bt)<1.;
      vec2 ck=(L+vec2(0,.055))/vec2(.355,.355*K);bool cork=(abs(L.x)<.355&&L.y<0.&&L.y>-.055)||dot(ck,ck)<1.;
      if(top||sd2||cork){vec3 wd;if(top){float gr=fbm(vec2(L.x*2.2,(L.y-th)*70.));wd=mix(vec3(.60,.33,.17),vec3(.93,.66,.40),gr*.55+.36)*(.72+.35*smoothstep(-.5,.5,L.x));wd+=vec3(.5,.2,.7)*.16*smoothstep(.2,-.5,L.x);wd*=1.-.25*smoothstep(.9,1.,length(tp));}
        else if(sd2){wd=mix(vec3(.38,.17,.13),vec3(.78,.46,.24),smoothstep(-.4,.45,L.x))*(.55+.45*sqrt(max(1.-pow(L.x/R,2.),0.)));}else wd=vec3(.12,.06,.09)+vec3(.35,.15,.08)*smoothstep(.0,.35,L.x);c=wd;a=1.;}}
    /* пара */
    float st=smoothstep(.36,.62,p.y)*exp(-p.x*p.x*(5.-2.4*p.y))*pow(fbm(vec2(p.x*3.4+sin(p.y*4.-t)*.16,p.y*2.6-t*.42)),2.2)*2.0*(1.-smoothstep(1.,.75,lidY)*.6);c+=mix(vec3(.72,.55,1.),vec3(1.,.60,.42),done*.7)*st*(.20+.40*done);
    c+=mix(hot,hot2,.4)*boom*.16*exp(-length(p-vec2(0,-.22))*2.4);
  }
  o=vec4(c,a);}`;
/* Летючі прикраси: лимон, пелюстки, листя, ягоди */
const SPR_V = HEAD + `layout(location=0)in vec2 q;uniform mat3 rot;uniform vec3 pos;uniform float size,A,cell;uniform vec3 cam;out vec2 T;out float L;
void main(){vec3 v=rot*vec3(q*size,0);vec2 p=pos.xy+v.xy+vec2(0,v.z*.2);T=vec2((mod(cell,8.)+.5+q.x*.49)/8.,(floor(cell/8.)+.5-q.y*.49)/3.);L=.72+.4*abs(rot[2].z);gl_Position=vec4((p-cam.xy)*cam.z/vec2(A,1),0,1);}`;
const SPR_F = HEAD + `in vec2 T;in float L;uniform sampler2D S;uniform vec4 tint;uniform float herb;out vec4 o;void main(){vec4 c=texture(S,T);if(c.a<.01)discard;c.rgb=mix(c.rgb,c.rgb*tint.rgb,mix(.45,.13,herb))*L;if(herb>.5){float y=dot(c.rgb,vec3(.3,.6,.1));c.rgb=max(mix(vec3(y),c.rgb,1.30),0.);c.rgb*=mix(.62,.92,smoothstep(.1,.75,y/max(c.a,.01)));}o=vec4(c.rgb,c.a)*tint.a;}`;
/* Іскри, краплі й сердечка */
const PT_V = HEAD + `uniform float t,A,px;uniform vec3 cam;out vec3 C;out float H,Al;
float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
void main(){float i=float(gl_VertexID),a=h(i),b=h(i+.31),c=h(i+.67),d=h(i+.83);vec2 p=vec2(9.);float s=0.,al=0.;H=0.;C=mix(vec3(1.,.72,.30),vec3(1.,.35,.85),step(.6,d));
  if(i<150.){ /* кільце, що збирається навколо сердечка, а потім вихор угору */
    float u=fract(a+t*(.05+.05*b)),an=a*6.283+t*(.7+.5*b),k=smoothstep(5.2,7.6,t);
    float R0=.34+.20*b,y0=mix(.80,-.20,smoothstep(2.0,3.4,t))+(c-.5)*.16;vec3 o0=vec3(cos(an)*R0,y0+sin(an)*.09,sin(an));
    float yy=-.1+u*1.5,R1=.10+.62*smoothstep(.25,1.5,yy+.2)+.10*b;float a2=an+yy*5.;vec3 o1=vec3(cos(a2)*R1,yy+sin(a2)*R1*.18,sin(a2));
    vec3 q=mix(o0,o1,k);p=q.xy;s=(2.2+5.*c)*(1.+.45*q.z);al=(.5+.5*sin(t*(3.+5.*b)+a*30.))*(.45+.55*q.z*.5+.2)*mix(smoothstep(0.,1.2,t),smoothstep(0.,.12,u)*smoothstep(1.,.6,u),k)*(1.-.45*smoothstep(12.,15.,t));}
  else if(i<250.){ /* вибух */
    float u=clamp((t-5.4-.35*a)/2.6,0.,1.),e=1.-pow(1.-u,3.),an=b*6.283;float R=e*(.12+.55*c);p=vec2(0,-.22)+vec2(cos(an+u*1.4)*R*.95,sin(an+u*1.4)*R*.62);p.y=clamp(p.y,-.64,.05);s=(3.+7.*d)*(1.-u*.5);al=step(.001,u)*(1.-u)*1.1;C=mix(vec3(1.,.80,.42),vec3(1.,.30,.35),d);}
  else if(i<310.){ /* сплеск */
    float u=(t-3.0-.05*a);vec2 v=vec2((b-.5)*1.15,.75+1.0*c);p=vec2((b-.5)*.22,.10)+v*u-vec2(0,1.55*u*u);s=2.5+4.*d;al=step(0.,u)*step(.06,p.y)*step(u,1.4)*.8;C=vec3(.92,.82,1.);}
  else{ /* сердечка з пари */
    float n=i-310.,u=fract((t-6.6)*(.10+.05*b)+a);float on=smoothstep(6.6,8.,t);p=vec2((b-.5)*.34*(1.+u*2.4)+.09*sin(t*.9+a*20.),.44+u*1.0);s=9.+17.*c;al=on*smoothstep(0.,.18,u)*smoothstep(1.,.55,u)*.85;H=1.;C=mix(vec3(1.,.36,.55),vec3(.86,.42,1.),d);}
  Al=al;gl_Position=vec4((p-cam.xy)*cam.z/vec2(A,1),0,1);gl_PointSize=max(s*px*cam.z*(H>.5?1.:2.6),1.);}`;
const PT_F = HEAD + `in vec3 C;in float H,Al;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float k;if(H>.5){vec2 q=vec2(abs(p.x),-p.y)*1.18;q.y+=.12;q.y-=sqrt(q.x+.002)*.62;float d=length(q*vec2(1.,1.12))-.66;k=smoothstep(.06,-.10,d)*.38+smoothstep(.10,.0,abs(d+.04))*.75;}
  else{float r=length(p);k=exp(-r*r*16.)*1.5+exp(-r*4.5)*.30+max(0.,1.-abs(p.x)*14.)*max(0.,1.-abs(p.y))*.35+max(0.,1.-abs(p.y)*14.)*max(0.,1.-abs(p.x))*.35;k*=smoothstep(1.,.6,r);}o=vec4(C*k*Al,0);}`;
const DOWN = HEAD + `in vec2 uv;uniform sampler2D T;out vec4 o;void main(){vec3 c=texture(T,uv).rgb;if(!(c.r+c.g+c.b<60.))c=vec3(0);c=clamp(c,0.,4.);float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.62,1.15,l),1);}`;
const BLUR = HEAD + `in vec2 uv;uniform sampler2D T;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(T,uv).rgb*.2;for(int i=1;i<6;i++){float w=.16*exp(-float(i*i)*.09);c+=(texture(T,uv+d*float(i)*1.5).rgb+texture(T,uv-d*float(i)*1.5).rgb)*w;}o=vec4(c,1);}`;
const FIN = HEAD + `in vec2 uv;uniform sampler2D T,G;uniform float t,flash;out vec4 o;void main(){vec3 c=texture(T,uv).rgb;if(!(c.r+c.g+c.b<60.))c=textureLod(T,uv+vec2(.003),0.).rgb;if(!(c.r+c.g+c.b<60.))c=vec3(.5,.1,.2);c=max(c,0.)+texture(G,uv).rgb*.80;{float m=max(c.r,max(c.g,c.b));float k=m>.65?.65+.35*(1.-exp(-(m-.65)/.35)):m;c*=k/max(m,1e-3);c=mix(c,vec3(k),smoothstep(1.3,3.2,m)*.75);c=max(mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.10),0.);}c+=vec3(1.,.62,.45)*flash*exp(-length((uv-vec2(.5,.42))*vec2(2.,2.4))*1.6);vec2 v=uv-.5;c*=1.-dot(v,v)*.95;c=mix(c,c*c*(3.-2.*c),.35*step(c,vec3(1.)));o=vec4(c+(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.98,78.2)))*43758.5)-.5)*.012,1);}`;

/* Колір чаю: темний, світлий, край, сяйво, іскристе сяйво, світло на столі, відтінок прикрас */
const TEA = {
  red:   {c1:[.80,.03,.10], c2:[1,.40,.05],   c3:[.86,.10,.55], hot:[1,.55,.16],   hot2:[1,.30,.62],  low:[1,.26,.07],   tint:[0,.30,.42]},
  yellow:{c1:[.92,.36,.02], c2:[1,.76,.10],   c3:[1,.40,.30],   hot:[1,.78,.26],   hot2:[1,.55,.25],  low:[1,.55,.08],   tint:[0,.10,.42]},
  blue:  {c1:[.01,.15,.74], c2:[.03,.62,.86], c3:[.38,.16,.90], hot:[.08,.50,.80],  hot2:[.30,.20,.70],  low:[.10,.50,1],   tint:[.34,.10,0]}
};

/* Малюнки прикрас */
/* Сітка 8 на 3: 0 лимон, 1 цедра, 2-10 сухі шматочки, 11-21 трави в порядку з story.js */
const photo = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${n}.webp`; });
let herbs; const loadHerbs = () => herbs ||= Promise.all([photo("travy"), photo("shmatochky")]).catch(e => { herbs = 0; throw e; });
function atlas([travy, bits]) {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 768; const x = c.getContext("2d");
  const at = (i, f) => { x.save(); x.translate(i * 256 + 128, 128); f(); x.restore(); }, R = Math.random;
  const grad = (r, ...s) => { const q = x.createRadialGradient(0, 0, 0, 0, 0, r); s.forEach(([o, k]) => q.addColorStop(o, k)); return q; };
  at(0, () => { /* сушений лимон */
    const wob = (r, k) => { x.beginPath(); for (let a = 0; a <= 6.3; a += .08) x.lineTo(Math.cos(a) * (r + 4 * Math.sin(a * 5 + 1) + 2 * Math.sin(a * 11)), Math.sin(a) * (r + 4 * Math.sin(a * 5 + 1) + 2 * Math.sin(a * 11)) * k); x.closePath(); };
    wob(112, 1); x.fillStyle = grad(118, [0, "#d8c26a"], [.8, "#ece0a4"], [.9, "#f8f0c8"], [1, "#d8b632"]); x.fill();
    for (let i = 0; i < 9; i++) { x.save(); x.rotate(i * 6.283 / 9 + .1); x.beginPath(); x.moveTo(14, 0); x.quadraticCurveTo(58, -44, 92, -25); x.quadraticCurveTo(102, 0, 92, 25); x.quadraticCurveTo(58, 44, 14, 0); const q = x.createLinearGradient(10, 0, 100, 0); q.addColorStop(0, "rgba(150,96,40,.9)"); q.addColorStop(.6, "rgba(214,164,44,.88)"); q.addColorStop(1, "rgba(240,208,84,.9)"); x.fillStyle = q; x.fill(); x.strokeStyle = "rgba(255,226,160,.5)"; x.lineWidth = 1.5; for (let k = -2; k < 3; k++) { x.beginPath(); x.moveTo(26, k * 2); x.lineTo(86, k * 9); x.stroke(); } if (i % 4 === 1) { x.fillStyle = "#f0d58a"; x.beginPath(); x.ellipse(40, 3, 15, 7, .1, 0, 7); x.fill(); x.strokeStyle = "#a8742c"; x.stroke(); } x.restore(); }
  });
  at(1, () => { /* апельсинова цедра */ x.lineCap = "round"; x.strokeStyle = "#e2761b"; x.lineWidth = 36; x.beginPath(); x.arc(0, 20, 78, 3.5, 6.0); x.stroke(); x.strokeStyle = "#ffcf7a"; x.lineWidth = 12; x.beginPath(); x.arc(0, 20, 64, 3.5, 6.0); x.stroke(); });
  x.imageSmoothingQuality = "high"; const cell = i => [i % 8 * 256, (i >> 3) * 256];
  for (let i = 0; i < 9; i++) { const [X, Y] = cell(i + 2); x.drawImage(bits, i * 120, 0, 120, 120, X + 8, Y + 8, 240, 240); }
  for (let i = 0; i < 11; i++) { const [X, Y] = cell(i + 11); x.drawImage(travy, i * 320, 0, 320, 400, X + 27, Y + 2, 202, 252); }
  return c;
}
/* [малюнок, x, y, розмір, затримка, фаза, глибина] кінцеві місця в чайнику */
const ITEMS = [[14,-.40,-.13,0.198,.3,.5,0],[15,.40,-.12,0.198,.5,5.9,0],[18,.02,-.17,0.185,.6,.2,0],[21,-.20,-.42,0.178,.8,5.7,0],[19,.24,-.44,0.178,.9,.5,0],
  [11,-.21,-.17,0.185,.1,6.0,1],[12,.21,-.20,0.191,.2,.4,1],[13,-.43,-.36,0.172,.4,.6,1],[17,.44,-.35,0.165,.7,5.8,1],[16,.02,-.47,0.172,.5,6.1,1],[20,-.03,-.30,0.152,1.0,.3,1],
  [8,-.33,.070,.055,.2,1,1],[3,.33,.055,.055,.5,2.2,1],[5,.13,.070,.045,.7,4,0],[4,.24,.045,.045,.4,3,1],[2,-.52,-.24,.050,1.2,5.4,1],[6,.33,-.58,.036,.3,.6,1],[7,-.10,-.60,.034,.2,2,1],[9,-.30,-.57,.034,.8,4.4,0],[10,.14,-.60,.036,1.1,3.6,1],[1,.54,-.18,.045,.9,1.2,0]];

/* Ставить сцену в блок root; onStep(k) повідомляє про новий крок */
function mount(root, {onStep = () => {}, start = "red"} = {}) {
const cv = root.querySelector("canvas"), g = cv.getContext("webgl2", {alpha:false, antialias:false});
if (!g) { root.classList.add("off"); return null; }
let id = start;
const P = painter(g), pr = {sim:program(g, QUAD, SIM), bg:program(g, QUAD, BG), view:program(g, QUAD, VIEW), spr:program(g, SPR_V, SPR_F), pt:program(g, PT_V, PT_F), down:program(g, QUAD, DOWN), blur:program(g, QUAD, BLUR), fin:program(g, QUAD, FIN)};
const none = g.createVertexArray(), sq = g.createVertexArray(); g.bindVertexArray(sq); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
const hf = g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float");
const target = (w, h) => { const t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); if (hf) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return {t, f, w, h}; };
const S = [target(384, 384), target(384, 384)];
const sprites = g.createTexture(); let filled = false;
async function fill() { if (filled) return; const pics = await loadHerbs(); if (filled) return; filled = true; g.bindTexture(g.TEXTURE_2D, sprites); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, atlas(pics)); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); }
/* картина з відео: сердечка й напис */
function picture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 666; const x = c.getContext("2d"); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  const q = x.createLinearGradient(0, 0, 1024, 300); q.addColorStop(0, "#35109c"); q.addColorStop(1, "#5a20c4"); x.fillStyle = q; x.fillRect(0, 0, 1024, 666);
  for (let i = 0; i < 230; i++) { x.fillStyle = ["#24087a", "#4a1bd0", "#6a2be0", "#1c0660", "#8b3be6"][i % 5]; x.globalAlpha = .22 + .3 * R(); x.beginPath(); x.arc(R() * 1024, R() * 666, 22 + 46 * R(), 0, 7); x.fill(); }
  const heart = (X, Y, z, a, r) => { x.save(); x.translate(X, Y); x.rotate(r); x.scale(z, z); x.beginPath(); x.moveTo(0, .9); x.bezierCurveTo(-1.5, -.1, -.9, -1.15, 0, -.45); x.bezierCurveTo(.9, -1.15, 1.5, -.1, 0, .9); x.globalAlpha = a; x.fillStyle = "#b45cff"; x.fill(); x.lineWidth = .07; x.strokeStyle = "#e6b8ff"; x.stroke(); x.restore(); };
  for (const [X, Y, z, a, r] of [[905,95,62,.8,.2],[800,235,40,.6,-.2],[95,300,50,.55,-.25],[950,330,46,.6,.1],[250,390,58,.5,.15],[80,500,44,.5,.2],[60,60,38,.5,-.1],[420,60,30,.45,.2],[690,60,34,.5,-.15]]) heart(X, Y, z, a, r);
  x.globalAlpha = 1; x.fillStyle = "#f4dcff"; x.shadowColor = "#d58cff"; x.shadowBlur = 16; x.font = "700 104px Caveat, cursive"; x.fillText("Ти можеш все", 120, 170); x.font = "700 78px Caveat, cursive"; x.fillText("і навіть більше!", 200, 262);
  return c;
}
const paint = g.createTexture(), hang = () => { g.bindTexture(g.TEXTURE_2D, paint); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture()); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); };
let W, H, A, base, bgT, ms, res, b1, b2, scale = 1;
function size() {
  const r = cv.getBoundingClientRect(), a = r.width / Math.max(r.height, 1) || 1.6, h = Math.round(Math.min(760, Math.max(540, r.height * Math.min(devicePixelRatio, 1.5))) * scale), w = Math.round(h * a);
  if (w === W && h === H) return; W = cv.width = w; H = cv.height = h; A = a; base = Math.min(1, a / 1.22);
  for (const o of [bgT, res, b1, b2]) if (o) { g.deleteTexture(o.t); g.deleteFramebuffer(o.f); }
  if (ms) { g.deleteFramebuffer(ms.f); g.deleteRenderbuffer(ms.c); g.deleteRenderbuffer(ms.d); }
  bgT = target(w >> 1, h >> 1); res = target(w, h); b1 = target(w >> 2, h >> 2); b2 = target(w >> 2, h >> 2);
  const n = Math.min(4, g.getParameter(g.MAX_SAMPLES)), fmt = hf ? g.RGBA16F : g.RGBA8; ms = {f:g.createFramebuffer(), c:g.createRenderbuffer(), d:g.createRenderbuffer()}; g.bindFramebuffer(g.FRAMEBUFFER, ms.f);
  for (const [b, f, at] of [[ms.c, fmt, g.COLOR_ATTACHMENT0], [ms.d, g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT]]) { g.bindRenderbuffer(g.RENDERBUFFER, b); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, f, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, at, g.RENDERBUFFER, b); }
}
const use = (p, o) => { g.useProgram(p.p); for (const k in o) { const u = p.u[k], v = o[k]; if (!u || !v && v !== 0) continue; if (typeof v === "number") g.uniform1f(u, v); else g["uniform" + v.length + "fv"](u, v); } };
const tex = (p, k, i, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(p.u[k], i); };
const full = f => { g.bindFramebuffer(g.FRAMEBUFFER, f ? f.f : null); g.viewport(0, 0, f ? f.w : W, f ? f.h : H); g.disable(g.BLEND); g.disable(g.DEPTH_TEST); };
const quad = () => { g.bindVertexArray(none); g.drawArrays(g.TRIANGLES, 0, 3); };
const mat = (rx, ry, rz) => { const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz); return [[cy, sx * sy, -cx * sy], [0, cx, sx], [sy, -sx * cy, cx * cy]].map(([x, y, z]) => [cz * x - sz * y, sz * x + cz * y, z]).flat(); };
let mx = 0, my = 0, px = 0, py = 0;
root.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; });
const heartAt = t => { const f = Math.max(0, Math.min(1, (t - 2.2) / .8)), s = ease(HIT, 5.0, t); return t < HIT ? .80 + .02 * Math.sin(t * 2) - .72 * f * f : .08 - .30 * s; };
function step(t, dt) {
  full(S[1]); const y = heartAt(t), boom = t > BURST ? Math.exp(-(t - BURST) * 1.25) : 0;
  use(pr.sim, {t, dt, rate:(t > HIT ? .35 : 0) * (1 - ease(8.4, 9.6, t)) + 1.5 * ease(BURST - .4, BURST + .2, t) * (1 - ease(7, 8.6, t)), mixAll:.85 * ease(8.2, 12, t), act:1 - .45 * ease(12, 17, t), boom, src:[0, y]}); tex(pr.sim, "T", 0, S[0].t); quad(); S.reverse();
}
function draw(t) {
  size(); px += (mx - px) * .05; py += (my - py) * .05;
  const z = base * (1.0 + .10 * ease(2.5, 5.6, t) - .06 * ease(6.5, 11, t)), cam = [px * .06, .10 - py * .04 + .03 * ease(9, 13, t) - .06 * ease(3, 5.4, t) * (1 - ease(8, 11, t)), z];
  const boom = t > BURST ? Math.exp(-(t - BURST) * .9) : 0, glow = Math.max(ease(4, 6, t) * .8, boom), done = ease(6, 11, t), lidY = 1.9 - 1.46 * ease(LID, LID + 1.5, t), wave = t > HIT ? Math.exp(-(t - HIT) * 1.3) + boom * .5 : 0;
  full(bgT); use(pr.bg, {t, A, cam}); tex(pr.bg, "D", 0, paint); quad();
  g.bindFramebuffer(g.FRAMEBUFFER, ms.f); g.viewport(0, 0, W, H); g.clear(g.DEPTH_BUFFER_BIT); g.disable(g.BLEND);
  const view = layer => { use(pr.view, {...TEA[id], tint:null, t, A, cam, layer, wave, bub:ease(3.2, 4, t) * (1 - .8 * ease(9, 12, t)), boom, glow, done, lidY, ray:.06 + .75 * boom + .16 * ease(6, 9, t)}); tex(pr.view, "T", 0, S[0].t); tex(pr.view, "B", 1, bgT.t); quad(); };
  view(0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const y = heartAt(t), hs = .235, ry = .55 * Math.sin(t * .9) + (t < HIT ? 0 : .3 * Math.sin(t * 1.7)), rx = .22 + .14 * Math.sin(t * 1.1), rz = .10 * Math.sin(t * .8), broke = ease(BURST - .3, BURST + 2.1, t);
  const sprite = (cell, x, yy, s, r, al) => { use(pr.spr, {pos:[x, yy, 0], herb:cell > 10 ? 1 : 0, size:s, A, cell, cam, tint:[...TEA[id].tint.map(k => 1 - k * done), al]}); g.uniformMatrix3fv(pr.spr.u.rot, false, r); tex(pr.spr, "S", 0, sprites); g.bindVertexArray(sq); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
  const items = d => { for (const [c, x, yy, s, w, f, z2] of ITEMS) if (z2 === d) { const u = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - BURST - w * .5) / 3.4)), 3); if (u <= 0) continue; const an = (1 - u) * 5 + f, sw = (1 - u) * .30, spin = (1 - u) * 7 + t * .25; sprite(c, x * u + Math.cos(an) * sw * u + .012 * Math.sin(t * .7 + f), -.22 + (yy + .22) * u + Math.sin(an) * sw * .5 * u + .008 * Math.sin(t * 1.1 + f * 2), s * Math.min(1, u * 1.6), c > 10 ? mat(.18 * Math.sin(t * .6 + f * 3) + (1 - u) * 1.1, .38 * Math.sin(t * .5 + f * 2) + (1 - u) * 2.2, f + .16 * Math.sin(t * .45 + s * 90) + (1 - u) * 4) : mat(.5 + .5 * Math.sin(spin * .8 + f), .7 * Math.sin(spin + f), f + spin * .5), Math.min(1, u * 3) * (d ? 1 : c > 10 ? .88 : .72)); } };
  items(0);
  if (broke < 1) { g.disable(g.BLEND); P.draw(id, {ry, rx, rz, aspect:A, size:hs * z, off:[-cam[0] * z, (y - cam[1]) * z], melt:broke * .9 + (broke > 0 ? .02 : 0), burst:Math.pow(broke, 1.2) * 1.25, bare:broke > .02}); g.enable(g.BLEND); }
  { /* лимон: спершу на сердечку, потім спливає */
    const u = ease(BURST - .1, BURST + 2.6, t), lx = -.055 * (1 - u) - .10 * u + .16 * Math.sin(u * 3.14), ly = (y + .035) * (1 - u) + .035 * u + .10 * Math.sin(u * 3.14), s = id === "red" ? .085 + .055 * u : .14 * ease(0, .35, u);
    sprite(0, lx + ry * .16 * (1 - u), ly, s, mat(rx + (-.55 + .25 * Math.sin(t * .8)) * u, ry * (1 - u) + .35 * Math.sin(t * .6) * u + Math.sin(u * 3.14) * 2.4, rz + .5 + u * 1.2 + t * .05 * u), 1); }
  items(1); view(1);
  g.blendFunc(g.ONE, g.ONE); use(pr.pt, {t, A, cam, px:H / 760}); g.bindVertexArray(none); g.drawArrays(g.POINTS, 0, 340); g.disable(g.BLEND);
  g.bindFramebuffer(g.READ_FRAMEBUFFER, ms.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, res.f); g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST);
  full(b1); use(pr.down, {}); tex(pr.down, "T", 0, res.t); quad();
  for (const k of [1, 2.6]) { full(b2); use(pr.blur, {d:[k / b1.w, 0]}); tex(pr.blur, "T", 0, b1.t); quad(); full(b1); use(pr.blur, {d:[0, k / b1.h]}); tex(pr.blur, "T", 0, b2.t); quad(); }
  full(null); use(pr.fin, {t, flash:t > BURST - .15 ? Math.exp(-Math.pow((t - BURST) * 2.6, 2)) * .55 + boom * .10 : 0}); tex(pr.fin, "T", 0, res.t); tex(pr.fin, "G", 1, b1.t); quad();
}

/* програвання */
const say = root.querySelector(".say");
let time = 0, prev = 0, raf = 0, on = false, ready = false, turn = -1, slow = 0, frames = 0, now = -1;
const mark = () => { let k = 0; CUES.forEach((c, i) => { if (time >= c) k = i; }); if (k !== now) { now = k; onStep(k); } root.classList.toggle("done", time > END); };
const clear = () => { for (const s of S) { full(s); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); } };
const next = () => { turn = (turn + 1) % FORTUNES.length; say.textContent = FORTUNES[turn]; };
function loop(n) {
  raf = 0; if (!on || document.hidden) return; const real = Math.max(0, (n - prev) / 1000), dt = Math.min(real, .045); prev = n; time += dt;
  step(time, dt); draw(time); mark();
  if (++frames > 20 && scale > .6) { slow = slow * .95 + real * .05; if (slow > .042) { scale *= .82; slow = .03; frames = 0; } }
  raf = requestAnimationFrame(loop);
}
const wake = () => { if (on && ready && !raf && !calm) { prev = performance.now(); raf = requestAnimationFrame(loop); } };
function seek(t) { if (t < time || t - time > .1) { if (t < time) { clear(); time = 0; } for (; time < t; time += .033) step(time, .033); } draw(time); mark(); wake(); }
async function play(i = id) { await Promise.all([P.load(i), fill()]); id = i; ready = true; next(); clear(); time = 0; now = -1; seek(calm ? 14.5 : 0); }
new IntersectionObserver(e => { on = e[0].isIntersecting; wake(); }, {threshold:.15}).observe(root);
document.addEventListener("visibilitychange", wake); addEventListener("resize", () => { if (ready && !raf && cv.clientWidth) draw(time); });
cv.addEventListener("webglcontextlost", () => root.classList.add("off"));
clear(); hang(); document.fonts.load("700 90px Caveat", "Ти можеш").then(() => { hang(); if (ready && !raf) draw(time); }).catch(() => {});
return {play, seek, go:k => seek(calm ? [.5, 3.6, 8, 14.5][k] : CUES[k] + .01), hold() { on = false; }, info:() => ({W, H, scale, time, id, ms:slow})};
}

/* ---------- сторінка «Як заварити» ---------- */
let scene = null;
if (page) {
  const steps = [...document.querySelectorAll("#magicSteps li")];
  scene = mount(page, {onStep:k => steps.forEach((s, i) => { s.classList.toggle("now", i === k); s.firstElementChild.setAttribute("aria-current", i === k ? "step" : "false"); })});
  if (scene) {
    steps.forEach((s, i) => { s.firstElementChild.onclick = () => scene.go(i); });
    page.querySelector("[data-again]").onclick = () => scene.play();
    scene.play().catch(() => page.classList.add("off"));
  }
}

/* ---------- вікно після натискання на бомбочку ---------- */
const TELL = ["Гаряча вода вже чекає", "Опускаємо бомбочку", "Вона розчиняється", "Чай готовий!"];
let box;
function build() {
  box = document.createElement("dialog"); box.className = "tea story"; box.setAttribute("aria-label", "Бомбочка розчиняється в чайнику");
  box.innerHTML = `<div class="magic"><canvas aria-hidden="true"></canvas><div class="wish"><p class="say" role="status"></p></div></div><button class="close" type="button" aria-label="Закрити">×</button><div class="tell"><p></p><i>${"<b></b>".repeat(4)}</i><div class="go"><button class="btn line" type="button">Ще раз</button><a class="btn" href="nabir.html">Зібрати набір</a></div></div>`;
  document.body.append(box); const cap = box.querySelector(".tell p"), dots = [...box.querySelectorAll(".tell b")];
  box.querySelector(".close").onclick = () => box.close(); box.addEventListener("click", e => { if (e.target === box) box.close(); }); box.addEventListener("close", () => lib.pause(false));
  box.querySelector(".go button").onclick = () => scene.play();
  box.showModal();
  scene = mount(box.querySelector(".magic"), {onStep(k) { cap.textContent = TELL[k]; cap.classList.remove("in"); void cap.offsetWidth; cap.classList.add("in"); dots.forEach((b, i) => b.classList.toggle("on", i <= k)); }});
}
async function open(id) { lib.pause(true); try { if (!box) build(); else if (!box.open) box.showModal(); await scene.play(id); } catch (e) { console.warn("Сцена недоступна:", e); if (box) box.close(); lib.pause(false); } }
window.yourPesMagic = {open, get scene() { return scene; }};
})();
