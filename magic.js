/* «Як заварити»: чарівна сцена у вечірній кімнаті. Потребує bomb3d.js */
(() => {
const lib = window.yourPes3D, page = document.getElementById("magic");
if (!lib) { if (page) page.classList.add("off"); return; }
const {painter, program, HEAD, NOISE} = lib, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Час подій, секунди */
/* спершу церемонія: розпаковка й передбачення тривають Q секунд, потім t = 0 і чайник */
const Q = 8.0, OPEN = .5, READ = 2.2, ROLL = 6.9, HIT = 3.0, BURST = 5.2, LID = 10.2, END = 12.2;
/* CUES: коли крок підсвічується; JUMP: куди веде натискання, одразу на саму дію; PACE: проміжки без подій ідуть швидше */
const CUES = [0, READ - .5, Q - .5, Q + LID - .3], JUMP = [.3, READ - .3, Q + 1.9, Q + LID - .1], PACE = T => { const t = T - Q; return t > -.6 && t < 2.1 ? 1.7 : t > 7.6 && t < LID ? 1.7 : 1; };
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
/* Тло: вечірня кімната (img/kimnata.webp), живе полум'я та порошинки у світлі */
const BG = HEAD + NOISE + `
in vec2 uv;uniform sampler2D D;uniform float t,A,lit;uniform vec3 cam;out vec4 o;
void main(){vec2 p=(uv*2.-1.)*vec2(A,1.)/cam.z+cam.xy*.7;
  float fl=.90+.10*ns(vec2(t*4.,1.))+.03*sin(t*11.);
  vec3 col=texture(D,vec2((p.x+2.9)/5.8,(1.9-p.y)/3.8)).rgb;
  vec2 q=p-vec2(1.16,.045);float near=exp(-dot(q,q)*1.1);col*=mix(1.,fl*1.06,near)*mix(vec3(1.),mix(vec3(.72,.70,.80),vec3(1.),1.-near*.75),1.-lit);
  vec2 f=q-vec2(.010*sin(t*2.3)*max(q.y,0.)*9.+.004*sin(t*7.),.0);float h=.150+.012*sin(t*6.)+.010*ns(vec2(t*3.,7.));float v=clamp(f.y/h,0.,1.);
  float w=.031*pow(sin(3.1416*pow(v,.62)),.8)*step(0.,f.y)*step(f.y,h);float body=smoothstep(w+.012,w-.012,abs(f.x))*smoothstep(0.,.02,f.y)*smoothstep(h+.01,h-.02,f.y);
  col+=mix(vec3(.55,.34,.30),vec3(1.35,.86,.36),smoothstep(.0,.40,v))*body*1.2*lit;
  col+=vec3(1.,.50,.17)*(.30*exp(-length(q-vec2(0,.07))*5.)+.10*exp(-length(q-vec2(0,.07))*1.7))*fl*lit;
  for(int i=0;i<10;i++){float n=float(i);vec2 b=vec2(h1(vec2(n,3.))*3.4-1.7,mod(h1(vec2(n,8.))*1.5+t*.012*(1.+h1(vec2(n,2.))),1.5)-.35);b.x+=.05*sin(t*.25+n*2.);float r=.004+.006*h1(vec2(n,1.));col+=vec3(1.,.74,.42)*smoothstep(r,r*.2,length(p-b))*.35*(.5+.5*sin(t*.7+n*2.3))*(.3+.7*exp(-pow(b.x-1.,2.)));}
  o=vec4(col,1);}`;
/* Барвник для показу: рахується раз на кадр у малій текстурі. r густина, g сяйво, b відблиски, a шум відтінку */
const DYE = HEAD + NOISE + POT + `
in vec2 uv;uniform sampler2D T;uniform float t;out vec4 o;
vec2 dye(vec2 p){vec2 w=vec2(fbm(p*6.+vec2(t*.10,-t*.14)),fbm(p*6.+vec2(7.-t*.12,t*.08)))-.45;vec2 q=(p+w*.085+vec2(.8,.98))/1.6;vec2 s=vec2(0);float n=0.;
  for(int i=0;i<8;i++){float a=float(i)*2.4,r=.0065*sqrt(float(i)+.5)*2.;vec2 e=texture(T,q+vec2(cos(a),sin(a))*r).rg;s+=e;n+=1.;}return s/n;}
void main(){vec2 p=uv*1.6-vec2(.8,.98);float n=fbm(p*3.2+vec2(t*.06,-t*.08));
  if(p.y>LEVEL+.05||p.y<BOT-.16){o=vec4(0,0,0,n);return;}
  vec2 q=vec2(p.x,clamp(p.y,BOT+.02,LEVEL-.02));vec2 e=dye(q);float e2=dye(vec2(-q.x*.82+.03,max(q.y*.92-.03,BOT+.03))).r;e.r=e.r*.72+e2*.42;
  /* тонкі струмочки, доки барвник не розійшовся */
  float thin=1.-smoothstep(.5,1.15,e.r);if(thin>.01){vec2 wq=q*vec2(7.,4.5)+vec2(fbm(q*5.+t*.12),fbm(q*5.-t*.10))*2.6;float wsp=1.-abs(2.*fbm(wq+vec2(0,t*.22))-1.);e.r*=mix(1.,.12+1.55*pow(wsp,2.2),thin*.95);}
  o=vec4(e,pow(1.-abs(2.*fbm(p*vec2(5.,4.)+vec2(t*.12,-t*.10))-1.),7.),n);}`;
const VIEW = HEAD + NOISE + POT + `
in vec2 uv;uniform sampler2D T,B;uniform vec3 c1,c2,c3,hot,hot2,low;uniform float t,A,layer,wave,bub,boom,glow,done,lidY,ray,steam;uniform vec3 cam;out vec4 o;
vec3 bgAt(vec2 p){vec2 q=(p-cam.xy)*cam.z/vec2(A,1.);return texture(B,clamp(q*.5+.5,.003,.997)).rgb;}
vec3 env(vec3 r){vec3 c=vec3(.085,.034,.036)+vec3(.95,.84,.74)*pow(max(dot(r,normalize(vec3(-.9,.30,.35))),0.),7.)*.55+vec3(1.,.56,.20)*pow(max(dot(r,normalize(vec3(.88,.14,.42))),0.),10.)*1.9;
  vec2 s=r.xy/(abs(r.z)+.25);{float wx=abs(s.x+.92),wy=abs(s.y-.42);float win=smoothstep(.135,.12,wx)*smoothstep(.46,.43,wy)*(1.-.85*smoothstep(.016,.008,wx))*(1.-.85*smoothstep(.030,.018,abs(s.y-.44)));c+=vec3(1.,.95,.88)*win*1.05;}c+=vec3(1.,.80,.60)*smoothstep(.05,.02,abs(s.x-1.12))*smoothstep(.42,.30,abs(s.y-.15))*.7;return c;}
vec3 teaCol(vec2 p,float k){float m=clamp(.35+.9*(texture(T,(p+vec2(.8,.98))/1.6).a-.45)-p.y*.45,0.,1.);vec3 a=mix(c1,c2,m);return mix(a,c3,(1.-smoothstep(.0,.8,k))*.35);}
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2,out float s){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);vec2 q=p-a-d*h;s=dot(q,normalize(vec2(-d.y,d.x)))/mix(r1,r2,h);return length(q)-mix(r1,r2,h);}
vec4 tube(vec2 p,float s,vec2 across){s=clamp(s,-1.,1.);vec3 n=normalize(vec3(across*s,sqrt(1.-s*s)+.02));vec3 c=bgAt(p-n.xy*.10)*.86;float f=pow(max(1.-n.z,0.),2.2);c=mix(c,env(reflect(vec3(0,0,-1),n)),.16+.72*f);c+=vec3(1.,.78,.60)*f*.16+vec3(1.,.90,.80)*(smoothstep(.10,.03,abs(s+.52))*.34+smoothstep(.05,.01,abs(s-.68))*.20)*(.35+.65*ns(p*7.));return vec4(c,1);}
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
    if(dot(ca,ca)<3.5)c+=mix(vec3(.42,.26,.17),low,done)*(.10+.75*glow)*exp(-dot(ca,ca)*1.5)*(.45+.95*pow(fbm(p*vec2(7.,22.)+t*.15),2.)*2.);
    {float bw=prof(BOT);float yb=BOT-bw*K*sqrt(max(1.-p.x*p.x/(bw*bw),0.));vec2 q=vec2(p.x+.006*(ns(vec2(p.x*6.,p.y*60.))-.5),2.*yb-p.y);if(p.y<yb&&q.y<.40&&abs(q.x)<prof(q.y)){float h=q.y-BOT,ed=abs(q.x)/prof(q.y);float k=texture(T,(vec2(q.x*.95,clamp(q.y,BOT+.03,LEVEL-.03))+vec2(.8,.98))/1.6).r;vec3 rc=q.y<LEVEL?mix(vec3(.10,.07,.06),teaCol(q,k)*.95,1.-exp(-k*1.6)):vec3(.07,.05,.045);rc+=vec3(1.,.80,.62)*smoothstep(.86,1.,ed)*.35;c=mix(c,rc,.46*exp(-h*2.3)*smoothstep(0.,.03,h+.03));}}
    /* промені */
    vec2 rd=p-vec2(0,-.15);float an=atan(rd.y,rd.x);float rs=pow(ns(vec2(an*5.+t*.12,t*.18))*ns(vec2(an*11.-t*.16,3.)),1.3)*2.4;c+=mix(vec3(1.,.56,.24),vec3(1.,.76,.46),.5+.5*sin(an*3.+t*.4))*rs*ray*.42*exp(-length(rd)*1.05);
    float ss;vec2 ax=normalize(vec2(-.40,.26));vec2 ac=vec2(-ax.y,ax.x);
    float sd=cap(p,vec2(-.52,-.05),vec2(-.93,.22),.155,.112,ss);float cut=dot(p-vec2(-.93,.22),ax);
    if(sd<0.&&cut<0.){c=tube(p,ss,ac).rgb;float in2=(p.y<LEVEL)?1.:0.;float k=texture(T,(vec2(-.60,-.12)+vec2(.8,.98))/1.6).r;c=mix(c,teaCol(p,k)*.75,in2*(1.-exp(-k*1.2))*.8);}
    vec2 so=vec2(dot(p-vec2(-.93,.22),ac)/.112,cut/.035);float sl=length(so);if(sl<1.08){c=mix(c,bgAt(p)*.7+vec3(.05,.025,.02),step(sl,1.)*.6);c+=vec3(1.,.90,.80)*smoothstep(.13,.0,abs(sl-.98))*.65;}
    vec2 hp=(p-vec2(.66,-.06))/vec2(1.,1.06);float hr=length(hp)-.335;if(abs(hr)<.062&&p.x>.36)c=tube(p,hr/.062,normalize(hp)).rgb;
    if(ins||rr<1.){
      vec2 lens=vec2(p.x*(.45-.75*x*x),(p.y+.2)*.60-.02);vec3 rf=bgAt(mix(p,lens,p.y<LEVEL?1.:.12));
      c=mix(rf*.90+vec3(.030,.018,.016),c,.10);
      if(water){float k0=smoothstep(0.,.35,1.-abs(x));vec4 e=texture(T,(vec2(p.x*(base?.96:1.),max(p.y,BOT+.02))+vec2(.8,.98))/1.6);float lit=.52+.65*exp(-dot(p-vec2(.10,-.22),p-vec2(.10,-.22))*3.)+.35*smoothstep(.2,.7,p.x);
        vec3 wt=rf*vec3(.96,.95,.94)+vec3(.075,.056,.048)*lit;/* світло крізь чай: темніше вгорі й по краях, сяє внизу з боку свічки */
        float deep=mix(.42,1.,smoothstep(.10,-.52,p.y))*(.50+.50*k0)+.34*exp(-dot(p-vec2(.30,-.34),p-vec2(.30,-.34))*7.);
        vec3 tc=teaCol(p,e.r)*lit*deep;tc+=low*.20*smoothstep(-.40,-.64,p.y);float dens=mix(.42,1.55,smoothstep(.10,-.55,p.y));c=mix(wt,tc+rf*tc*.9,1.-exp(-e.r*mix(1.2,1.9,done)*dens));
        if(done>.01&&p.y<-.30){float bed=smoothstep(-.40,-.66,p.y+.16*(ns(p*7.)-.5));float sp=0.;for(int i=0;i<3;i++){float k=float(i);vec2 gp=mat2(cos(k*1.1+.4),-sin(k*1.1+.4),sin(k*1.1+.4),cos(k*1.1+.4))*vec2(p.x*(1.+.35*x*x),p.y)*(34.+k*17.);vec2 id=floor(gp)+k*31.;vec2 gq=fract(gp)-.5+(vec2(h1(id),h1(id+3.))-.5)*.55;float rs=.10+.24*h1(id+6.);float sa=h1(id+5.)*3.;gq=vec2(gq.x*cos(sa)-gq.y*sin(sa),(gq.x*sin(sa)+gq.y*cos(sa))*1.7);sp=max(sp,smoothstep(rs,rs*.45,length(gq))*step(1.-.42*bed,h1(id+9.)));}c=mix(c,c*vec3(.30,.20,.16),sp*done*.85);c*=1.-bed*done*.26;}
        c+=(hot*e.g*.42+hot2*pow(e.g,2.)*.14)*(.5+.5*k0);
        c+=vec3(1.,.82,.58)*e.b*.26*lit*done*(1.-exp(-e.r*2.));}
      if(surf){float sr=length(su);vec2 e=texture(T,(vec2(p.x,LEVEL-.05)+vec2(.8,.98))/1.6).rg;vec3 sc=mix(bgAt(vec2(p.x,.55-p.y))*.55+vec3(.085,.055,.048),teaCol(p,e.r)*.95,(1.-exp(-e.r*1.8))*.8);
        float rp=sin(sr*22.-t*9.)*wave+(fbm(vec2(p.x*9.,p.y*40.)+t*.3)-.45)*.5;sc+=vec3(1.,.88,.76)*max(rp,0.)*.22;sc+=hot*e.g*.28;c=mix(c,sc,.82);c+=vec3(1.,.90,.80)*smoothstep(.05,0.,abs(sr-.98))*.30;}
      if(!surf&&p.y>LEVEL)c+=vec3(.80,.60,.46)*pow(abs(x),6.)*.16;
      if(water&&bub>.02)for(int i=0;i<22;i++){float f=float(i),q=fract(t*(.20+.30*h1(vec2(f,2.)))+h1(vec2(f,5.)));vec2 b=vec2((h1(vec2(f,9.))-.5)*.80+.02*sin(t*4.+f),mix(-.58,LEVEL,q));float r=.005+.012*h1(vec2(f,4.)),l=length(p-b);c+=bub*vec3(1.,.88,.95)*(smoothstep(r,r*.6,l)*.10+smoothstep(.004,0.,abs(l-r*.9))*.55+smoothstep(r*.35,0.,length(p-b-vec2(-r,r)*.35))*.7);}
      c+=vec3(1.,.90,.80)*smoothstep(.045,.0,abs(rr-.975))*step(.40,p.y)*.55;
    }
  }else{
    c=vec3(0);a=0.;bool front=ins&&!(rr<1.&&p.y>.40-prof(.40)*K*sqrt(max(1.-rim.x*rim.x,0.)));
    if(front){
      if(water&&!surf){vec2 e=texture(T,(vec2(p.x*.95,max(p.y*.96-.0,BOT+.03))+vec2(.8,.98))/1.6).rg;a=(1.-exp(-e.r*.85))*.36;c=teaCol(p,e.r)*.80*a;}
      vec3 r=reflect(vec3(0,.10,-1.),n);float f=pow(1.-clamp(n.z,0.,1.),2.6);
      float dr=0.;if(p.y>-.04){vec2 gq=vec2(asin(nx)*17.,p.y*46.+ns(vec2(nx*9.,3.))*2.);vec2 id=floor(gq);vec2 q=fract(gq)-.5+(vec2(h1(id),h1(id+4.))-.5)*.5;float rr2=.14+.30*h1(id+2.);dr=smoothstep(rr2,rr2*.5,length(q))*step(mix(.80,.30,smoothstep(.0,.26,p.y)),h1(id+7.))*steam;n.xy+=q*dr*2.4;r=reflect(vec3(0,.10,-1.),normalize(n));}
      vec3 ev=env(r);float am=.10+.80*f+dr*.42;c+=ev*am;a=max(a,am*.34);
      c+=mix(vec3(.92,.80,.72),vec3(1.,.62,.30),smoothstep(-.5,.7,p.x))*smoothstep(.93,1.,abs(x))*.34;
      c+=vec3(1.,.78,.60)*.10*smoothstep(BOT+.07,BOT-.06,p.y);
    }
    float fr=smoothstep(.055,.0,abs(rr-.975))*step(p.y,.405);c+=mix(vec3(1.,.92,.84),vec3(1.,.74,.46),smoothstep(-.3,.4,p.x))*fr*.85;a=max(a,fr*.4);
    /* бамбукова кришка */
    vec2 L=p-vec2(0,lidY);if(lidY<1.6){float R=.465,th=.055;vec2 tp=(L-vec2(0,th))/vec2(R,R*K),bt=L/vec2(R,R*K);bool top=dot(tp,tp)<1.,sd2=(abs(L.x)<R&&L.y>0.&&L.y<th)||dot(bt,bt)<1.;
      vec2 ck=(L+vec2(0,.055))/vec2(.355,.355*K);bool cork=(abs(L.x)<.355&&L.y<0.&&L.y>-.055)||dot(ck,ck)<1.;
      if(top||sd2||cork){vec3 wd;if(top){float gr=fbm(vec2(L.x*2.2,(L.y-th)*70.));wd=mix(vec3(.60,.33,.17),vec3(.93,.66,.40),gr*.55+.36)*(.72+.35*smoothstep(-.5,.5,L.x));wd+=vec3(.5,.3,.2)*.10*smoothstep(.2,-.5,L.x);{float pl=L.x/.116+.5;wd*=.90+.16*h1(vec2(floor(pl),3.));wd*=1.-.34*smoothstep(.035,.012,min(fract(pl),1.-fract(pl)));}wd*=1.-.25*smoothstep(.9,1.,length(tp));wd+=vec3(1.,.85,.62)*.16*exp(-dot(tp-vec2(-.35,.2),tp-vec2(-.35,.2))*5.);}
        else if(sd2){wd=mix(vec3(.38,.17,.13),vec3(.78,.46,.24),smoothstep(-.4,.45,L.x))*(.55+.45*sqrt(max(1.-pow(L.x/R,2.),0.)));}else wd=vec3(.10,.055,.035)+vec3(.35,.15,.08)*smoothstep(.0,.35,L.x);c=wd;a=1.;}}
    /* пара */
    float st=smoothstep(.36,.62,p.y)*exp(-p.x*p.x*(5.-2.4*p.y));if(st>.01)st*=pow(fbm(vec2(p.x*3.4+sin(p.y*4.-t)*.16,p.y*2.6-t*.42)),2.2)*2.0*(1.-smoothstep(1.,.75,lidY)*.6);c+=mix(vec3(.90,.80,.72),vec3(1.,.82,.66),done*.7)*st*(.16+.30*done);
    c+=mix(hot,hot2,.4)*boom*.16*exp(-length(p-vec2(0,-.22))*2.4);
  }
  o=vec4(c,a);}`;
/* Летючі прикраси: лимон, пелюстки, листя, ягоди */
const SPR_V = HEAD + `layout(location=0)in vec2 q;uniform mat3 rot;uniform vec3 pos;uniform float size,A,cell;uniform vec3 cam;out vec2 T;out float L;
void main(){vec3 v=rot*vec3(q*size,0);vec2 p=pos.xy+v.xy+vec2(0,v.z*.2);T=vec2((mod(cell,8.)+.5+q.x*.49)/8.,(floor(cell/8.)+.5-q.y*.49)/3.);L=.72+.4*abs(rot[2].z);gl_Position=vec4((p-cam.xy)*cam.z/vec2(A,1),0,1);}`;
const SPR_F = HEAD + `in vec2 T;in float L;uniform sampler2D S;uniform vec4 tint;uniform float herb,lemon;out vec4 o;void main(){vec4 c=texture(S,T);if(c.a<.01)discard;c.rgb=mix(c.rgb,c.rgb*tint.rgb,mix(.45,.13,herb))*L;if(lemon>.5)c.rgb*=1.25;if(herb>.5){float y=dot(c.rgb,vec3(.3,.6,.1));c.rgb=max(mix(vec3(y),c.rgb,1.12),0.);c.rgb*=mix(.95,1.35,smoothstep(.05,.6,y/max(c.a,.01)));}o=vec4(c.rgb,c.a)*tint.a;}`;
/* Іскри, краплі й сердечка */
const PT_V = HEAD + `uniform float t,A,px;uniform vec3 cam;out vec3 C;out float H,Al;
float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
void main(){float i=float(gl_VertexID),a=h(i),b=h(i+.31),c=h(i+.67),d=h(i+.83);vec2 p=vec2(9.);float s=0.,al=0.;H=0.;C=mix(vec3(1.,.68,.28),vec3(1.,.88,.62),d);
  if(i<150.){ /* кільце, що збирається навколо сердечка, а потім вихор угору */
    float u=fract(a+t*(.05+.05*b)),an=a*6.283+t*(.7+.5*b),k=smoothstep(5.2,7.6,t);
    float R0=.34+.20*b,y0=mix(.80,-.20,smoothstep(2.0,3.4,t))+(c-.5)*.16;vec3 o0=vec3(cos(an)*R0,y0+sin(an)*.09,sin(an));
    float yy=-.1+u*1.5,R1=.10+.62*smoothstep(.25,1.5,yy+.2)+.10*b;float a2=an+yy*5.;vec3 o1=vec3(cos(a2)*R1,yy+sin(a2)*R1*.18,sin(a2));
    vec3 q=mix(o0,o1,k);p=q.xy;s=(1.4+3.4*c*c)*(1.+.45*q.z);al=(.5+.5*sin(t*(3.+5.*b)+a*30.))*(.45+.55*q.z*.5+.2)*mix(smoothstep(0.,1.2,t),smoothstep(0.,.12,u)*smoothstep(1.,.6,u),k)*(1.-.45*smoothstep(12.,15.,t));}
  else if(i<250.){ /* вибух */
    float u=clamp((t-5.4-.35*a)/2.6,0.,1.),e=1.-pow(1.-u,3.),an=b*6.283;float R=e*(.12+.55*c);p=vec2(0,-.22)+vec2(cos(an+u*1.4)*R*.95,sin(an+u*1.4)*R*.62);p.y=clamp(p.y,-.64,.05);s=(1.8+4.6*d)*(1.-u*.5);al=step(.001,u)*(1.-u)*1.1;C=mix(vec3(1.,.82,.48),vec3(1.,.58,.28),d);}
  else if(i<310.){ /* сплеск */
    float u=(t-3.0-.05*a);vec2 v=vec2((b-.5)*1.15,.75+1.0*c);p=vec2((b-.5)*.22,.10)+v*u-vec2(0,1.55*u*u);s=2.5+4.*d;al=step(0.,u)*step(.06,p.y)*step(u,1.4)*.8;C=vec3(1.,.93,.84);}
  else{ /* сердечка з пари */
    float n=i-310.,u=fract((t-6.6)*(.10+.05*b)+a);float on=smoothstep(6.6,8.,t);p=vec2((b-.5)*.34*(1.+u*2.4)+.09*sin(t*.9+a*20.),.44+u*1.0);s=7.+12.*c;al=on*smoothstep(0.,.18,u)*smoothstep(1.,.55,u)*.55*step(a,.7);H=1.;C=mix(vec3(1.,.74,.56),vec3(1.,.52,.46),d);}
  Al=al;gl_Position=vec4((p-cam.xy)*cam.z/vec2(A,1),0,1);gl_PointSize=max(s*px*cam.z*(H>.5?1.:2.6),1.);}`;
const PT_F = HEAD + `in vec3 C;in float H,Al;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float k;if(H>.5){vec2 q=vec2(abs(p.x),-p.y)*1.18;q.y+=.12;q.y-=sqrt(q.x+.002)*.62;float d=length(q*vec2(1.,1.12))-.66;k=smoothstep(.06,-.10,d)*.38+smoothstep(.10,.0,abs(d+.04))*.75;}
  else{float r=length(p);k=exp(-r*r*16.)*1.5+exp(-r*4.5)*.30+max(0.,1.-abs(p.x)*14.)*max(0.,1.-abs(p.y))*.35+max(0.,1.-abs(p.y)*14.)*max(0.,1.-abs(p.x))*.35;k*=smoothstep(1.,.6,r);}o=vec4(C*k*Al,0);}`;
/* Пакування: 0 формочка, 1 плівка, 2 сувій, 3 стрічка. Полотно 3.4 на 4.7, серце в нулі */
const LAY_V = HEAD + `layout(location=0)in vec2 q;uniform vec4 at;uniform vec2 sc,piv;uniform float A,z,cell,op;out vec2 T;out vec2 w;
void main(){vec2 v=q*vec2(1.7,2.35)+vec2(0,.75);w=v;T=vec2((cell+.5+q.x*.4985)/4.,.5-q.y*.5);v-=piv;if(cell>.5&&cell<1.5){float u=max(v.y,0.);v.x*=1.+op*(.5+.35*u);v.y*=1.-op*.22;}v*=sc;float c=cos(at.z),s=sin(at.z);v=vec2(v.x*c-v.y*s,v.x*s+v.y*c);gl_Position=vec4((v+at.xy)*z/vec2(A,1),0,1);}`;
const LAY_F = HEAD + NOISE + `in vec2 T,w;uniform sampler2D S;uniform vec4 at;uniform float cell,t,op;out vec4 o;void main(){vec4 c=texture(S,T);if(cell>.5&&cell<1.5){float g=ns(w*5.+vec2(t*.55,-t*.3));c*=.72+.75*g*g*1.6;c.a=min(c.a,1.);c.rgb=min(c.rgb,vec3(1.25));}if(cell<.5)c.rgb*=.86;if(cell>1.5&&cell<2.5)c.rgb*=.93;o=c*at.w;}`;
/* Фокус: чайник позаду розмитий, доки ми розпаковуємо; під формочкою м'яка тінь */
const FOC = HEAD + `in vec2 uv;uniform sampler2D T,B;uniform float f,A;uniform vec3 sh;out vec4 o;void main(){vec3 c=mix(texture(T,uv).rgb,texture(B,uv).rgb,smoothstep(0.,.45,f));c*=1.+.10*f;vec2 p=(uv*2.-1.)*vec2(A,1.);vec2 d=(p-vec2(.03,sh.x))/vec2(1.30,.52)/sh.y;c*=1.-sh.z*exp(-dot(d,d)*1.6);o=vec4(c,1);}`;
const DOWN = HEAD + `in vec2 uv;uniform sampler2D T;out vec4 o;void main(){vec3 c=texture(T,uv).rgb;if(!(c.r+c.g+c.b<60.))c=vec3(0);c=clamp(c,0.,4.);float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.62,1.15,l),1);}`;
const BLUR = HEAD + `in vec2 uv;uniform sampler2D T;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(T,uv).rgb*.2;for(int i=1;i<6;i++){float w=.16*exp(-float(i*i)*.09);c+=(texture(T,uv+d*float(i)*1.5).rgb+texture(T,uv-d*float(i)*1.5).rgb)*w;}o=vec4(c,1);}`;
const FIN = HEAD + `in vec2 uv;uniform sampler2D T,G;uniform float t,flash;out vec4 o;void main(){vec3 c=texture(T,uv).rgb;{vec2 e=1./vec2(textureSize(T,0));vec3 b=(texture(T,uv+vec2(e.x,0)).rgb+texture(T,uv-vec2(e.x,0)).rgb+texture(T,uv+vec2(0,e.y)).rgb+texture(T,uv-vec2(0,e.y)).rgb)*.25;c=max(c+clamp(c-b,-.25,.25)*.55,0.)*1.12;}if(!(c.r+c.g+c.b<60.))c=textureLod(T,uv+vec2(.003),0.).rgb;if(!(c.r+c.g+c.b<60.))c=vec3(.5,.1,.2);c=max(c,0.)+texture(G,uv).rgb*.55;{float m=max(c.r,max(c.g,c.b));float k=m>.65?.65+.35*(1.-exp(-(m-.65)/.35)):m;c*=k/max(m,1e-3);c=mix(c,vec3(k),smoothstep(1.3,3.2,m)*.75);c=max(mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.04),0.);}c+=vec3(1.,.70,.42)*flash*.55*exp(-length((uv-vec2(.5,.42))*vec2(2.,2.4))*1.6);vec2 v=uv-.5;c*=1.-dot(v,v)*.55;c=mix(c,c*c*(3.-2.*c),.35*step(c,vec3(1.)));o=vec4(c+(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.98,78.2)))*43758.5)-.5)*.012,1);}`;

/* Колір чаю: темний, світлий, край, сяйво, іскристе сяйво, світло на столі, відтінок прикрас */
const TEA = {
  red:   {c1:[.30,.014,.010], c2:[.78,.155,.036], c3:[.60,.05,.06], hot:[1,.42,.14],  hot2:[1,.30,.20],  low:[.85,.24,.07],  tint:[0,.22,.30], herbs:[5,6,9,10,7,4]},
  yellow:{c1:[.62,.25,.012],  c2:[1,.68,.14],    c3:[.90,.42,.08], hot:[1,.70,.24],   hot2:[1,.55,.22],  low:[1,.55,.10],  tint:[0,.08,.32], herbs:[4,1,3,7,1,4]},
  blue:  {c1:[.010,.055,.30], c2:[.07,.38,.74],  c3:[.13,.14,.56], hot:[.12,.46,.78],  hot2:[.20,.26,.60], low:[.10,.42,.95], tint:[.26,.06,0], herbs:[8,0,3,2,0,8]}
};
/* колір чаю для бомбочок, доданих у кабінеті */
COLORS.forEach(c => { if (!c.tint) return; const v = Vytryna.rgb(c.tint), m = (k, p = 1) => v.map(x => Math.pow(x, p) * k + .01); TEA[c.id] = {c1:m(.34, 2.2), c2:m(.86, 1.5), c3:m(.6, 1.8), hot:m(.95), hot2:m(.8, 1.2), low:m(.9), tint:v.map(x => (1 - x) * .28), herbs:[5, 1, 3, 7, 4, 8]}; });

/* Малюнки прикрас */
/* Сітка 8 на 3: 0 лимон, 1 цедра, 2-10 сухі шматочки, 11-21 трави в порядку з story.js */
const photo = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${n}.webp`; });
let herbs; const loadHerbs = () => herbs ||= Promise.all([photo("travy"), photo("shmatochky"), photo("lymon-sushenyi"), photo("yagody"), photo("rozpakovka")]).catch(e => { herbs = 0; throw e; });
function atlas([travy, bits, lemon, hips]) {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 768; const x = c.getContext("2d");
  const at = (i, f) => { x.save(); x.translate(i * 256 + 128, 128); f(); x.restore(); }, R = Math.random;
  const grad = (r, ...s) => { const q = x.createRadialGradient(0, 0, 0, 0, 0, r); s.forEach(([o, k]) => q.addColorStop(o, k)); return q; };
  x.imageSmoothingQuality = "high"; x.drawImage(lemon, 4, 4, 248, 248);
  x.imageSmoothingQuality = "high"; const cell = i => [i % 8 * 256, (i >> 3) * 256];
  for (let i = 0; i < 9; i++) { const [X, Y] = cell(i + 2); x.drawImage(bits, i * 120, 0, 120, 120, X + 8, Y + 8, 240, 240); }
  for (let i = 0; i < 11; i++) { const [X, Y] = cell(i + 11); x.drawImage(travy, i * 320, i === 1 || i === 3 ? 0 : 640, 320, 400, X + 27, Y + 2, 202, 252); }
  [1, 10, 22, 23].forEach((c, i) => { const [X, Y] = cell(c); x.clearRect(X, Y, 256, 256); x.drawImage(hips, i * 160, 0, 160, 160, X + 8, Y + 8, 240, 240); });
  return c;
}
/* [малюнок, x, y, розмір, затримка, фаза, глибина] кінцеві місця в чайнику */
const ITEMS = [[14,-.34,-.40,.20,.3,1.0,0],[15,.36,-.41,.20,.5,5.2,0],[18,.05,-.40,.21,.6,.3,0],[21,-.12,-.50,.19,.8,4.9,0],[19,.20,-.50,.19,.9,1.5,0],
  [11,-.24,-.47,.19,.1,5.3,1],[12,.16,-.42,.19,.2,.8,1],[17,.40,-.50,.17,.7,4.6,1],[16,.0,-.53,.17,.5,1.9,1],[13,.30,-.015,.15,.4,1.45,1],[20,-.42,-.50,.15,1.0,1.1,1],
  [1,-.20,-.57,.060,.2,.4,1],[22,.10,-.585,.056,.5,2.2,1],[23,.31,-.565,.058,.7,4,1],[10,-.33,-.555,.054,.4,3,1],[23,.02,-.52,.052,1.2,5.4,1],[22,-.08,-.60,.055,.3,.6,1],[1,.42,-.52,.054,.2,2,1],[10,.22,-.60,.056,.8,4.4,1],[23,-.42,-.47,.050,1.1,3.6,0],[22,.50,-.42,.050,.9,1.2,0],
  [8,.36,.060,.050,.2,1,1],[5,.20,.075,.040,.7,4,0],[3,.46,.030,.045,.5,2.2,1],[4,.27,.045,.040,.4,3,1],[2,-.46,.030,.055,1.2,5.4,1],[7,-.36,-.10,.028,.2,2,1],[7,.14,-.21,.026,.6,1,1],[2,.44,-.22,.040,.8,.7,1]];

/* Ставить сцену в блок root; onStep(k) повідомляє про новий крок */
function mount(root, {onStep = () => {}, start = "red"} = {}) {
const cv = root.querySelector("canvas"), g = cv.getContext("webgl2", {alpha:false, antialias:false});
if (!g) { root.classList.add("off"); return null; }
let id = start;
const P = painter(g), pr = {sim:program(g, QUAD, SIM), dye:program(g, QUAD, DYE), bg:program(g, QUAD, BG), view:program(g, QUAD, VIEW), spr:program(g, SPR_V, SPR_F), pt:program(g, PT_V, PT_F), down:program(g, QUAD, DOWN), blur:program(g, QUAD, BLUR), lay:program(g, LAY_V, LAY_F), foc:program(g, QUAD, FOC), fin:program(g, QUAD, FIN)};
const none = g.createVertexArray(), sq = g.createVertexArray(); g.bindVertexArray(sq); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
const hf = g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float");
const target = (w, h) => { const t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); if (hf) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return {t, f, w, h}; };
const S = [target(384, 384), target(384, 384)], soft = target(320, 320);
const sprites = g.createTexture(), wrap = g.createTexture(); let filled = false;
async function fill() { if (filled) return; const pics = await loadHerbs(); if (filled) return; filled = true; g.bindTexture(g.TEXTURE_2D, sprites); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, atlas(pics)); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.bindTexture(g.TEXTURE_2D, wrap); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pics[4]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); }
const room = g.createTexture(); let hung = false;
async function hang() { if (hung) return; const i = await photo("kimnata"); hung = true; g.bindTexture(g.TEXTURE_2D, room); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); }
const HEARTK = 1.0, PAPER = .52;
let W, H, A, base, bgT, ms, res, b1, b2, scale = 1;
function size() {
  const r = cv.getBoundingClientRect(), a = r.width / Math.max(r.height, 1) || 1.6, h = Math.round(Math.min(760, Math.max(540, r.height * Math.min(devicePixelRatio, 1.5))) * scale), w = Math.round(h * a);
  if (w === W && h === H) return; W = cv.width = w; H = cv.height = h; A = a; base = Math.min(1, a / 1.22);
  for (const o of [bgT, res, b1, b2]) if (o) { g.deleteTexture(o.t); g.deleteFramebuffer(o.f); }
  if (ms) { g.deleteFramebuffer(ms.f); g.deleteRenderbuffer(ms.c); g.deleteRenderbuffer(ms.d); }
  bgT = target(Math.round(w * .8), Math.round(h * .8)); res = target(w, h); b1 = target(w >> 2, h >> 2); b2 = target(w >> 2, h >> 2);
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
  use(pr.sim, {t, dt, rate:(t > HIT ? .35 : 0) * (1 - ease(7.8, 9, t)) + 1.5 * ease(BURST - .4, BURST + .2, t) * (1 - ease(7, 8.6, t)), mixAll:.85 * ease(7.4, 10.8, t), act:1 - .45 * ease(12, 17, t), boom, src:[0, y]}); tex(pr.sim, "T", 0, S[0].t); quad(); S.reverse();
}
/* передній план: загорнута бомбочка розкривається, сувій розгортається, серце злітає до чайника */
function front(T, t, cam, focus, flush, hs) {
  flush(); full(b1); use(pr.blur, {d:[.8 / b1.w, 0]}); tex(pr.blur, "T", 0, res.t); quad();
  for (const k of [.8]) { full(b2); use(pr.blur, {d:[0, k / b1.h]}); tex(pr.blur, "T", 0, b1.t); quad(); full(b1); use(pr.blur, {d:[k / b1.w, 0]}); tex(pr.blur, "T", 0, b2.t); quad(); }
  const s = Math.min(1.3, 1 / base), G = .425 * s, yb = -.37 * s, gone = ease(-.5, .8, t), sway = .012 * Math.sin(T * 1.3), X = -px * .10;
  g.bindFramebuffer(g.FRAMEBUFFER, ms.f); g.viewport(0, 0, W, H); g.disable(g.BLEND); g.clear(g.DEPTH_BUFFER_BIT);
  use(pr.foc, {f:focus, A, sh:[(yb - .62 * G) * base, G * base, .72 * (1 - gone)]}); tex(pr.foc, "T", 0, res.t); tex(pr.foc, "B", 1, b1.t); quad();
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const lay = (cell, x, y, r, a, sc = [1, 1], piv = [0, 0], op = 0) => { if (a <= .003) return; use(pr.lay, {at:[x, y, r, a], sc:sc.map(k => k * G), piv, A, z:base, cell, op, t:T}); tex(pr.lay, "S", 0, wrap); g.bindVertexArray(sq); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
  const at = (px, py) => [X + px * G, yb + py * G];
  lay(0, X, yb - gone * 1.0 * s, 0, 1 - gone);
  { /* серце */
    const h = ease(-.7, 1.4, t), y1 = (heartAt(Math.max(t, 0)) - cam[1]) * cam[2], y = (yb + .02 * G) * base * (1 - h) + y1 * h + .10 * Math.sin(h * 3.14), sz = HEARTK * G * base * (1 - h) + hs * cam[2] * h, k = Math.max(t, 0), turn = ease(-.7, 1.4, t);
    g.disable(g.BLEND); P.draw(id, {ry:.55 * Math.sin(k * .9) * h + turn * 6.2832, rx:-.60 * (1 - h) + (.22 + .14 * Math.sin(k * 1.1)) * h, rz:.10 * Math.sin(k * .8) * h, aspect:A, size:sz, off:[X * base * (1 - h) - cam[0] * cam[2] * h, y], melt:0, burst:0, bare:false}); g.enable(g.BLEND); }
  const film = ease(OPEN + .9, OPEN + 2.9, T), N = [-.05, 1.35];
  lay(1, ...at(N[0], N[1] + film * .55), sway, 1 - film, [1 + film * .12, 1 + film * .12], N, film);
  { /* сувій: виїжджає з-під стрічки й лягає горизонтально */
    const k = ease(OPEN + .7, OPEN + 1.9, T), out = ease(ROLL + .5, ROLL + 1.2, T), P0 = [-.085, 1.16], long = Math.min(1.55, 1.62 * A) / base, f = long / (2.035 * G), a = at(...P0), y1 = PAPER / base;
    lay(2, a[0] * (1 - k), a[1] * (1 - k) + y1 * k + .10 * Math.sin(k * 3.14) + out * .5, sway * (1 - k) - 1.337 * k, 1 - out, [1 + (f - 1) * k, 1 + (f - 1) * k], P0);
    root.style.setProperty("--paper", (long * base * cv.clientHeight / 2 * .955).toFixed(1) + "px"); }
  const b = ease(OPEN, OPEN + .8, T), b2_ = ease(OPEN + .6, OPEN + 1.7, T);
  lay(3, ...at(N[0] + .10 * b + .9 * b2_, N[1] + .06 * b - 1.0 * b2_), sway - .10 * b - .9 * b2_, 1 - ease(OPEN + .9, OPEN + 1.7, T), [1 + .16 * b, 1 - .22 * b], N);
  g.disable(g.BLEND);
}
function draw(T) {
  const t0 = T - Q, t = Math.max(t0, 0), lit = ease(-.9, .5, t0), focus = 1 - ease(-.7, 1.1, t0), away = t0 < 1.5;
  size(); px += (mx - px) * .05; py += (my - py) * .05;
  const z = base * (1.0 + .10 * ease(2.5, 5.6, t) - .06 * ease(6.5, 11, t)), cam = [px * .06, .10 - py * .04 + .03 * ease(9, 13, t) - .06 * ease(3, 5.4, t) * (1 - ease(8, 11, t)), z];
  const boom = t > BURST ? Math.exp(-(t - BURST) * .9) : 0, glow = Math.max(ease(4, 6, t) * .8, boom), done = ease(6, 11, t), lidY = 1.9 - 1.46 * ease(LID, LID + 1.5, t), wave = t > HIT ? Math.exp(-(t - HIT) * 1.3) + boom * .5 : 0;
  full(soft); use(pr.dye, {t}); tex(pr.dye, "T", 0, S[0].t); quad();
  full(bgT); use(pr.bg, {t:T, A, lit, cam}); tex(pr.bg, "D", 0, room); quad();
  g.bindFramebuffer(g.FRAMEBUFFER, ms.f); g.viewport(0, 0, W, H); g.clear(g.DEPTH_BUFFER_BIT); g.disable(g.BLEND);
  const view = layer => { use(pr.view, {...TEA[id], tint:null, herbs:null, t:T, A, cam, layer, steam:.35 + .65 * ease(2, 8, t), wave, bub:ease(3.2, 4, t) * (1 - .8 * ease(9, 12, t)), boom, glow, done, lidY, ray:.06 + .75 * boom + .16 * ease(6, 9, t)}); tex(pr.view, "T", 0, soft.t); tex(pr.view, "B", 1, bgT.t); quad(); };
  view(0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const y = heartAt(t), hs = .235, ry = .55 * Math.sin(t * .9) + (t < HIT ? 0 : .3 * Math.sin(t * 1.7)), rx = .22 + .14 * Math.sin(t * 1.1), rz = .10 * Math.sin(t * .8), broke = ease(BURST - .3, BURST + 2.1, t);
  const sprite = (cell, x, yy, s, r, al) => { use(pr.spr, {pos:[x, yy, 0], herb:cell > 10 ? 1 : 0, lemon:cell ? 0 : 1, size:s, A, cell, cam, tint:[...TEA[id].tint.map(k => 1 - k * done), al]}); g.uniformMatrix3fv(pr.spr.u.rot, false, r); tex(pr.spr, "S", 0, sprites); g.bindVertexArray(sq); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
  const items = d => { for (const [c, x, yy, s, w, f, z2] of ITEMS) if (z2 === d) { const u = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - BURST - w * .5) / 3.4)), 3); if (u <= 0) continue; const an = (1 - u) * 5 + f, sw = (1 - u) * .30, spin = (1 - u) * 7 + t * .25; sprite(c > 10 ? 11 + TEA[id].herbs[(c - 11) % 6] : c, x * u + Math.cos(an) * sw * u + .012 * Math.sin(t * .7 + f), -.22 + (yy + .22) * u + Math.sin(an) * sw * .5 * u + .008 * Math.sin(t * 1.1 + f * 2), s * Math.min(1, u * 1.6), c > 10 ? mat(.18 * Math.sin(t * .6 + f * 3) + (1 - u) * 1.1, .38 * Math.sin(t * .5 + f * 2) + (1 - u) * 2.2, f + .16 * Math.sin(t * .45 + s * 90) + (1 - u) * 4) : mat(.5 + .5 * Math.sin(spin * .8 + f), .7 * Math.sin(spin + f), f + spin * .5), Math.min(1, u * 3) * (d ? 1 : c > 10 ? .88 : .72)); } };
  items(0);
  if (broke < 1 && !away) { g.disable(g.BLEND); P.draw(id, {ry, rx, rz, aspect:A, size:hs * z, off:[-cam[0] * z, (y - cam[1]) * z], melt:broke * .9 + (broke > 0 ? .02 : 0), burst:Math.pow(broke, 1.2) * 1.25, bare:broke > .02}); g.enable(g.BLEND); }
  { /* лимон: спершу на сердечку, потім спливає */
    /* справжня сушена скибка: спершу на сердечку, потім зависає під поверхнею */
    const u = ease(BURST - .1, BURST + 2.6, t), lx = -.055 * (1 - u) - .19 * u + .16 * Math.sin(u * 3.14), ly = (y + .035) * (1 - u) - .075 * u + .16 * Math.sin(u * 3.14), s = (id === "red" ? .085 + .085 * u : .17 * ease(0, .35, u)) * ease(1.5, 2, t);
    if (!away) sprite(0, lx + ry * .16 * (1 - u), ly, s, mat(rx + (.18 + .16 * Math.sin(t * .8)) * u, ry * (1 - u) + .35 * Math.sin(t * .6) * u + Math.sin(u * 3.14) * 2.4, rz + .5 + u * 1.2 + t * .05 * u), 1); }
  items(1); view(1);
  g.blendFunc(g.ONE, g.ONE); use(pr.pt, {t:t0, A, cam, px:H / 760}); g.bindVertexArray(none); g.drawArrays(g.POINTS, 0, 340); g.disable(g.BLEND);
  const flush = () => { g.bindFramebuffer(g.READ_FRAMEBUFFER, ms.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, res.f); g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST); };
  if (away) front(T, t0, cam, focus, flush, hs);
  g.bindFramebuffer(g.READ_FRAMEBUFFER, ms.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, res.f); g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST);
  full(b1); use(pr.down, {}); tex(pr.down, "T", 0, res.t); quad();
  for (const k of [1, 2.6]) { full(b2); use(pr.blur, {d:[k / b1.w, 0]}); tex(pr.blur, "T", 0, b1.t); quad(); full(b1); use(pr.blur, {d:[0, k / b1.h]}); tex(pr.blur, "T", 0, b2.t); quad(); }
  full(null); use(pr.fin, {t:T, flash:t > BURST - .15 ? Math.exp(-Math.pow((t - BURST) * 2.6, 2)) * .55 + boom * .10 : 0}); tex(pr.fin, "T", 0, res.t); tex(pr.fin, "G", 1, b1.t); quad();
}

/* програвання */
const say = root.querySelector(".say");
let time = 0, prev = 0, raf = 0, on = false, ready = false, turn = -1, slow = 0, frames = 0, now = -1;
const mark = () => { let k = 0; CUES.forEach((c, i) => { if (time >= c) k = i; }); if (k !== now) { now = k; onStep(k); } root.classList.toggle("done", time > Q + END); root.classList.toggle("read", time > READ && time < ROLL); };
const clear = () => { for (const s of S) { full(s); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); } };
const next = () => { turn = (turn + 1) % FORTUNES.length; say.textContent = FORTUNES[turn]; };
function loop(n) {
  raf = 0; if (!on || document.hidden) return; const real = Math.max(0, (n - prev) / 1000), dt = Math.min(real, .045) * PACE(time); prev = n; time += dt;
  if (time > Q) step(time - Q, dt); draw(time); mark();
  if (++frames > 20 && scale > .6) { slow = slow * .95 + real * .05; if (slow > .042) { scale *= .82; slow = .03; frames = 0; } }
  raf = requestAnimationFrame(loop);
}
const wake = () => { if (on && ready && !raf && !calm) { prev = performance.now(); raf = requestAnimationFrame(loop); } };
function seek(t) { if (t < time || t - time > .1) { if (t < time) { clear(); time = 0; } for (; time < t; time += .066) if (time > Q + 2) step(time - Q, .066); time = t; } draw(time); mark(); wake(); }
async function play(i = id) { await Promise.all([P.load(i), fill(), hang()]); id = i; ready = true; next(); clear(); time = 0; now = -1; seek(calm ? 6 : 0); }
new IntersectionObserver(e => { on = e[0].isIntersecting; wake(); }, {threshold:.15}).observe(root);
document.addEventListener("visibilitychange", wake); addEventListener("resize", () => { if (ready && !raf && cv.clientWidth) draw(time); });
cv.addEventListener("webglcontextlost", () => root.classList.add("off"));
clear();
return {play, seek, go:k => { root.classList.add("jump"); setTimeout(() => root.classList.remove("jump"), 120); return seek(calm ? [.8, 6, Q + 7.5, Q + 13][k] : JUMP[k]); }, hold() { on = false; }, info:() => ({W, H, scale, time, id, ms:slow})};
}

/* ---------- сторінка «Як заварити» ---------- */
let scene = null;
if (page) {
  const steps = [...document.querySelectorAll("#magicSteps li")];
  scene = mount(page, {onStep:k => steps.forEach((s, i) => { s.classList.toggle("now", i === k); s.firstElementChild.setAttribute("aria-current", i === k ? "step" : "false"); })});
  if (scene) {
    steps.forEach((s, i) => { s.firstElementChild.onclick = () => { steps.forEach(q => q.classList.toggle("now", q === s)); requestAnimationFrame(() => setTimeout(() => scene.go(i))); if (page.getBoundingClientRect().top < 0) page.scrollIntoView({block:"start"}); }; });
    page.querySelector("[data-again]").onclick = () => scene.play();
    scene.play().catch(() => page.classList.add("off"));
  }
}

/* ---------- вікно після натискання на бомбочку ---------- */
const TELL = TEKSTY.chainyk;
let box;
function build() {
  box = document.createElement("dialog"); box.className = "tea story"; box.setAttribute("aria-label", "Бомбочка розчиняється в чайнику");
  box.innerHTML = `<div class="magic"><canvas aria-hidden="true"></canvas><div class="wish"><div><p class="say" role="status"></p></div></div></div><button class="close" type="button" aria-label="Закрити">×</button><div class="tell"><p></p><i>${"<b></b>".repeat(4)}</i><div class="go"><button class="btn line" type="button">${TEKSTY.knopky.again}</button><a class="btn" href="nabir.html">${TEKSTY.knopky.order}</a></div></div>`;
  document.body.append(box); const cap = box.querySelector(".tell p"), dots = [...box.querySelectorAll(".tell b")];
  box.querySelector(".close").onclick = () => box.close(); box.addEventListener("click", e => { if (e.target === box) box.close(); }); box.addEventListener("close", () => lib.pause(false));
  box.querySelector(".go button").onclick = () => scene.play();
  box.showModal();
  scene = mount(box.querySelector(".magic"), {onStep(k) { cap.textContent = TELL[k]; cap.classList.remove("in"); void cap.offsetWidth; cap.classList.add("in"); dots.forEach((b, i) => b.classList.toggle("on", i <= k)); }});
}
async function open(id) { lib.pause(true); try { if (!box) build(); else if (!box.open) box.showModal(); await scene.play(id); } catch (e) { console.warn("Сцена недоступна:", e); if (box) box.close(); lib.pause(false); } }
window.yourPesMagic = {open, get scene() { return scene; }};
})();
