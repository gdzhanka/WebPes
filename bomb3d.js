/* 3D-бомбочки: обертання та розчинення в чайнику. Без сторонніх бібліотек. */
(() => {
const DYE = {red:[.86,.07,.13], yellow:[.98,.62,.08], blue:[.08,.42,.92]};
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- геометрія гранчастого серця ---------- */
const OUT = [[262,680],[268,600],[332,424],[560,341],[615,365],[690,435],[755,380],[820,345],[1077,432],[1132,590],[1100,720],[1065,815],[910,985],[725,1130],[665,1153],[545,1065],[385,935],[330,830]]
  .map(([x, y]) => [(x - 697) / 450, -(y - 747) / 450]);
function heartMesh() {
  const C = [0, -.02], ring = (s, z) => OUT.map(([x, y]) => [C[0] + (x - C[0]) * s, C[1] + (y - C[1]) * s, z]);
  const rings = [ring(.95, -.24), ring(1, -.12), ring(.80, .16), ring(.45, .25)], n = OUT.length, T = [];
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = rings[k][i], b = rings[k][j], c = rings[k + 1][i], d = rings[k + 1][j];
    T.push([a, b, c], [b, d, c]);
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push([rings[3][i], rings[3][j], [C[0], C[1], .27]], [rings[0][j], rings[0][i], [C[0], C[1], -.24]]); }
  const v = [];
  for (const [a, b, c] of T) {
    const u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]);
    let N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const m = a.map((q, i) => (q + b[i] + c[i]) / 3); m[1] += .02;
    const l = Math.hypot(...N) * (N[0] * m[0] + N[1] * m[1] + N[2] * m[2] < 0 ? -1 : 1) || 1; N = N.map(q => q / l);
    for (const p of [a, b, c]) v.push(...p, ...N);
  }
  /* висота поверхні під прикрасою */
  const top = (x, y) => {
    let z = -.02;
    for (const [a, b, c] of T) {
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-6) continue;
      const p = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, q = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, r = 1 - p - q;
      if (p > -1e-4 && q > -1e-4 && r > -1e-4) z = Math.max(z, p * a[2] + q * b[2] + r * c[2]);
    }
    return z;
  };
  const G = 48, h = [], g = [];
  for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const x = i / G * 2 - 1, y = j / G * 2 - 1; h.push([x, y, top(x, y)]); }
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = j * (G + 1) + i; for (const q of [k, k + 1, k + G + 1, k + 1, k + G + 2, k + G + 1]) g.push(...h[q]); }
  return {heart:new Float32Array(v), decor:new Float32Array(g)};
}

const HEAD = "#version 300 es\nprecision highp float;\n";
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const PLACE = `
uniform mat3 rot;uniform vec2 off;uniform float size,aspect,flip;
vec4 place(vec3 p,out vec3 q){q=rot*(p*vec3(flip,1,1));float w=1.-q.z*.2;return vec4((q.xy*size+off*w)/vec2(aspect,1),-q.z*.4*w,w);}`;
const HEART_V = HEAD + PLACE + `
layout(location=0)in vec3 p;layout(location=1)in vec3 n;out vec3 N,P,Q;
void main(){P=vec3(p.x*flip,p.yz);N=rot*(n*vec3(flip,1,1));gl_Position=place(p,Q);}`;
const HEART_F = HEAD + NOISE + `
in vec3 N,P,Q;uniform sampler2D tex;uniform mat3 rot;uniform float melt,time;uniform vec3 dye;out vec4 o;
float box(vec3 r,vec3 d,float w){return smoothstep(w,w+.10,dot(r,normalize(d)));}
void main(){
  float m=0.;
  if(melt>0.){m=fbm(P.xy*3.4+P.z*2.)*.75+(1.-length(P.xy))*.30;if(m<melt*1.12)discard;}
  vec3 n=normalize(N),v=normalize(vec3(-Q.xy*.2,1.));
  vec3 lv=transpose(rot)*v;                       /* погляд у координатах серця */
  vec2 uv=vec2(.5)+vec2(P.x,-P.y)*.5;
  vec2 deep=clamp(uv+vec2(-lv.x,lv.y)*.10,.03,.97); /* внутрішній шар зсувається: глибина */
  vec3 front=texture(tex,vec2(uv.x/3.,uv.y)).rgb,back=texture(tex,vec2((2.+deep.x)/3.,deep.y)).rgb;
  float f=smoothstep(-.22,-.02,P.z);
  vec3 c=mix(back*.86,front*.84+back*.18,f);
  c*=c;                                            /* лінійне світло */
  float d=max(dot(n,normalize(vec3(-.45,.7,.6))),0.),fr=pow(1.-max(dot(n,v),0.),3.);
  c*=.62+.62*d;
  c+=dye*dye*(.03+.36*fr)+dye*.12*max(dot(n,normalize(vec3(.6,-.7,.2))),0.);
  vec3 r=reflect(-v,n);
  c+=vec3(1.,.97,.94)*(box(r,vec3(-.55,.75,.75),.93)*.34+box(r,vec3(.8,.25,.6),.95)*.16);
  c+=vec3(.55,.45,1.)*fr*.22;
  if(melt>0.)c+=dye*smoothstep(.10,0.,m-melt*1.12)*.55;
  o=vec4(pow(clamp(c,0.,1.),vec3(.5)),1);
}`;
const DECOR_V = HEAD + PLACE + `
layout(location=0)in vec3 p;uniform sampler2D tex;uniform float lift;out vec2 T;out vec3 Q;out float H;
void main(){T=vec2(.5+p.x*flip*.5,.5-p.y*.5);
  float a=textureLod(tex,vec2((1.+clamp(T.x,.02,.98))/3.,T.y),3.5).a;H=smoothstep(.15,1.,a);
  vec3 q=vec3(p.xy,p.z+.015+H*lift);gl_Position=place(q,Q);}`;
const DECOR_F = HEAD + `
in vec2 T;in vec3 Q;in float H;uniform sampler2D tex;uniform float fade;out vec4 o;
void main(){vec4 c=texture(tex,vec2((1.+clamp(T.x,.004,.996))/3.,T.y));if(c.a<.5)discard;
  vec3 n=normalize(cross(dFdx(Q),dFdy(Q)));n*=sign(n.z);
  o=vec4(c.rgb*(.80+.26*max(dot(n,normalize(vec3(-.45,.7,.6))),0.)),fade);}`;

function program(gl, v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
    const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return {p, u};
}
const images = {};
const image = id => images[id] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/tex-${id}.webp`; });
const mesh = heartMesh();

/* Малює бомбочку в будь-якому WebGL-контексті */
function painter(gl) {
  const H = program(gl, HEART_V, HEART_F), D = program(gl, DECOR_V, DECOR_F), tex = {};
  const vao = (data, parts) => {
    const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (let i = 0; i < parts; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, parts * 12, i * 12); }
    return {a, n:data.length / 3 / parts};
  };
  const hv = vao(mesh.heart, 2), dv = vao(mesh.decor, 1);
  return {
    async load(id) {
      const im = await image(id); if (tex[id]) return;
      const t = tex[id] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    },
    draw(id, o) {
      if (!tex[id]) return;
      const [cy, sy, cx, sx, cz, sz] = [Math.cos(o.ry), Math.sin(o.ry), Math.cos(o.rx), Math.sin(o.rx), Math.cos(o.rz || 0), Math.sin(o.rz || 0)];
      /* Rz * Rx * Ry, по стовпцях */
      const A = [[cy, sx * sy, -cx * sy], [0, cx, sx], [sy, -sx * cy, cx * cy]].map(([x, y, z]) => [cz * x - sz * y, sz * x + cz * y, z]).flat();
      gl.enable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[id]);
      const set = ({p, u}, off, size) => { gl.useProgram(p); gl.uniformMatrix3fv(u.rot, false, A); gl.uniform2fv(u.off, off); gl.uniform1f(u.size, size); gl.uniform1f(u.aspect, o.aspect || 1); gl.uniform1f(u.flip, id === "yellow" ? -1 : 1); gl.uniform1i(u.tex, 0); };
      const melt = o.melt || 0;
      if (melt < 1) { set(H, o.off, o.size); gl.uniform1f(H.u.melt, melt); gl.uniform3fv(H.u.dye, DYE[id]); gl.bindVertexArray(hv.a); gl.drawArrays(gl.TRIANGLES, 0, hv.n); }
      {
        set(D, o.decorOff || o.off, o.size); gl.uniform1f(D.u.lift, id === "blue" ? .16 : id === "red" ? .05 : .13); gl.uniform1f(D.u.fade, 1); gl.bindVertexArray(dv.a); gl.drawArrays(gl.TRIANGLES, 0, dv.n);
      }
      gl.disable(gl.DEPTH_TEST);
    }
  };
}

/* ---------- бомбочки на сторінці ---------- */
const S = 640, shared = document.createElement("canvas"); shared.width = shared.height = S;
const gl = shared.getContext("webgl2", {alpha:true, antialias:true, premultipliedAlpha:true, preserveDrawingBuffer:true});
if (!gl) return;                                   /* старий браузер: лишаються звичайні зображення */
let paint; try { paint = painter(gl); } catch (e) { console.warn("3D недоступне:", e.message); return; }
gl.clearColor(0, 0, 0, 0);
const views = [];
const seen = new IntersectionObserver(es => es.forEach(e => { const v = views.find(v => v.el === e.target); v.on = e.isIntersecting; wake(); }));
let running = false, last = 0, paused = false;
function wake() { if (!running && !paused) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
function frame(t) {
  const dt = Math.min((t - last) / 1000, .05); last = t; let any = false;
  for (const v of views) if (v.on && v.ready) {
    any = true;
    if (!v.drag) {
      v.ry += v.vy * dt; v.rx += v.vx * dt; v.vy *= Math.exp(-dt * 2.2); v.vx *= Math.exp(-dt * 2.2);
      v.rest += dt;
      if (v.rest > 1.6) {                          /* плавно повертається лицем і похитується */
        const goal = Math.round(v.ry / 6.2832) * 6.2832 + (calm ? 0 : Math.sin(t / 1500 + v.k) * .5), e = 1 - Math.exp(-dt * 1.8);
        v.ry += (goal - v.ry) * e; v.rx += ((calm ? .1 : .12 + Math.sin(t / 2100 + v.k) * .12) - v.rx) * e;
      }
    }
    gl.viewport(0, 0, S, S); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    paint.draw(v.id, {ry:v.ry, rx:v.rx, off:[0, .02], size:.86});
    v.ctx.clearRect(0, 0, S, S); v.ctx.drawImage(shared, 0, 0);
  }
  if (any && !paused && !document.hidden) requestAnimationFrame(frame); else running = false;
}
document.addEventListener("visibilitychange", wake);
document.querySelectorAll("[data-bomb]").forEach((el, k) => {
  const v = {el, k:k * 1.7, id:el.dataset.bomb, ry:0, rx:.1, vy:0, vx:0, rest:9, on:false}, c = document.createElement("canvas");
  c.width = c.height = S; v.ctx = c.getContext("2d"); c.setAttribute("aria-hidden", "true");
  views.push(v); seen.observe(el);
  let x, y, moved = 0, when;
  el.addEventListener("pointerdown", e => { if (e.button) return; v.drag = true; moved = 0; x = e.clientX; y = e.clientY; when = e.timeStamp; v.vx = v.vy = 0; });
  addEventListener("pointermove", e => {
    if (!v.drag) return;
    const dx = e.clientX - x, dy = e.clientY - y, dt = Math.max((e.timeStamp - when) / 1000, .008); x = e.clientX; y = e.clientY; when = e.timeStamp; moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6 && !el.hasPointerCapture(e.pointerId)) try { el.setPointerCapture(e.pointerId); } catch {}
    const q = 3.6 / el.clientWidth; v.ry += dx * q; v.rx = Math.max(-1.3, Math.min(1.3, v.rx + dy * q)); v.vy = Math.max(-9, Math.min(9, dx * q / dt)); v.vx = 0; wake();
  });
  const up = () => { if (v.drag) { v.drag = false; v.rest = 0; } };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  el.addEventListener("dragstart", e => e.preventDefault());
  el.addEventListener("keydown", e => { const s = {ArrowLeft:-1, ArrowRight:1}[e.key]; if (s) { e.preventDefault(); v.vy = s * 2.6; v.rest = 0; wake(); } });
  el.addEventListener("click", () => { if (moved > 6) { moved = 0; return; } openTea(v.id); });
  paint.load(v.id).then(() => { v.ready = true; el.append(c); el.classList.add("is3d"); wake(); }).catch(() => {});
});
document.querySelectorAll("[data-melt]").forEach(b => b.addEventListener("click", () => openTea(b.dataset.melt)));

/* ---------- чайник ---------- */
const QUAD = HEAD + "out vec2 uv;void main(){uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(uv*2.-1.,0,1);}";
const SHAPE = `
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-mix(r1,r2,h);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ell(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*k/max(length(p/(r*r)),1e-4)*1.;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float body(vec2 p){float d=ell(p-vec2(0,-.22),vec2(.76,.62));d=smax(d,-(p.y+.72),.12);d=smin(d,max(abs(p.x)-.36,abs(p.y-.30)-.09),.10);return smax(d,p.y-.385,.02);}
float spout(vec2 p){return smin(cap(p,vec2(.56,-.30),vec2(.90,-.02),.17,.085),cap(p,vec2(.90,-.02),vec2(1.06,.27),.085,.05),.07);}
float pot(vec2 p){return smin(body(p),max(spout(p),dot(p-vec2(1.06,.27),normalize(vec2(.45,1.)))),.08);}
const float LEVEL=.13;`;
const SIM_F = HEAD + NOISE + SHAPE + `
in vec2 uv;uniform sampler2D dyeT;uniform float t,dt,rate,mixAll,act;uniform vec2 src;out vec4 o;
bool wet(vec2 p){return pot(p)<-.03&&p.y<LEVEL;}
float psi(vec2 p){return ns(p*2.6+vec2(t*.22,-t*.13))*.13+ns(p*6.1-vec2(t*.31,t*.2))*.060+ns(p*13.+vec2(t*.4,t*.3))*.014;}
void main(){
  vec2 p=uv*2.4-1.2;if(!wet(p)){o=vec4(0);return;}
  float e=.01;vec2 v=vec2(psi(p+vec2(0,e))-psi(p-vec2(0,e)),-(psi(p+vec2(e,0))-psi(p-vec2(e,0))))/(2.*e)*act;
  float c0=texture(dyeT,uv).r,dx=p.x-src.x;
  v.y+=(-.34*exp(-dx*dx*16.)+.13*smoothstep(.25,.6,abs(p.x)))*act*smoothstep(-.70,-.45,p.y);   /* солодкий сироп опускається */
  v.x+=dx*.55*exp(-(p.y+.66)*(p.y+.66)*30.)*act;
  vec2 q=p-v*dt;if(!wet(q))q=p;
  vec2 s=vec2(1.2/384.);vec2 w=(q+1.2)/2.4;
  float c=texture(dyeT,w).r,b=0.;int n=0;
  for(int i=0;i<4;i++){vec2 k=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);if(wet(q+k*s*4.)){b+=texture(dyeT,w+k*s*2.).r;n++;}}
  if(n>0)c=mix(c,b/float(n),.018);
  float g=length((p-src)/vec2(.24,.22));
  c+=rate*dt*smoothstep(1.15,.35,g)*1.5*pow(fbm(p*11.+vec2(t*.7,-t)),1.6)*1.4;
  c+=(1.-c)*mixAll*dt;
  o=vec4(clamp(c,0.,1.6),0,0,1);
}`;
const VIEW_F = HEAD + NOISE + SHAPE + `
in vec2 uv;uniform sampler2D dyeT;uniform float t,lid,wave,bub,layer,done;uniform vec2 half2;uniform vec3 dye;out vec4 o;
void main(){
  vec2 p=(uv*2.-1.)*half2+vec2(.06,-.02);
  float d=pot(p),table=-.72;
  /* тло: стіл і вечірнє світло */
  vec3 glow=mix(vec3(.62,.50,1.),dye*1.15+.10,done*.75);
  vec3 bg=mix(vec3(.035,.03,.14),vec3(.13,.10,.36),exp(-dot(p-vec2(0,-.1),p-vec2(0,-.1))*1.1))+glow*.34*exp(-dot(p-vec2(0,-.12),p-vec2(0,-.12))*2.6);
  for(int i=0;i<7;i++){float f=float(i);vec2 c=vec2(h1(vec2(f,3.1))*2.8-1.4,h1(vec2(f,7.7))*1.1-.1);float r=.05+.07*h1(vec2(f,1.3));bg+=vec3(.5,.32,.85)*.10*smoothstep(r,r-.02,length(p-c));}
  if(p.y<table){float k=(table-p.y);bg=mix(vec3(.13,.085,.25),vec3(.05,.035,.14),clamp(k*2.6,0.,1.));
    bg+=glow*.30*exp(-p.x*p.x*2.4-k*7.);bg*=1.-.72*exp(-p.x*p.x*3.2-k*26.);bg+=.012*(fbm(p*vec2(5,60))-.5);}
  vec3 c=bg;float a=1.;
  /* ручка */
  float hd=abs(ell(p-vec2(-.78,-.10),vec2(.31,.34)))-.042;hd=max(hd,-(d-.0));
  float lev=LEVEL+wave*.045*sin(p.x*17.-t*13.)*exp(-abs(p.x)*2.2)+.003*sin(p.x*9.+t*1.7);
  bool water=d<-.03&&p.y<lev;
  if(layer<.5){
    if(hd<.004){float s=smoothstep(-.042,0.,hd);c=mix(c*1.12+.05,vec3(.86,.84,1.),.12+.5*s*s);c+=smoothstep(.010,0.,abs(hd+.026))*.16;c=mix(c,bg,smoothstep(-.004,.004,hd));}
    if(d<0.)c=c*1.07+vec3(.05,.045,.09);
    if(water){float k=texture(dyeT,(p+1.2)/2.4).r;float lit=.62+.55*exp(-dot(p-vec2(.05,-.2),p-vec2(.05,-.2))*2.2);
      float L=dot(c,vec3(.33)),edge=smoothstep(0.,-.20,d);
      vec3 w=mix(c,vec3(L),.55)*.72+vec3(.085,.12,.19)*lit;
      vec3 tea=dye*(.40+.62*edge)*lit*(.90+.30*fbm(p*3.+vec2(t*.05,-t*.07)))+vec3(1.,.9,.95)*.10*exp(-dot(p-vec2(-.15,-.05),p-vec2(-.15,-.05))*9.);
      tea+=dye*.25*smoothstep(-.35,-.68,p.y)*edge;
      c=mix(w,tea,1.-exp(-k*1.9));}
    /* бульбашки */
    if(water&&bub>0.)for(int i=0;i<16;i++){float f=float(i),q=fract(t*(.22+.25*h1(vec2(f,2.)))+h1(vec2(f,5.)));vec2 b=vec2((h1(vec2(f,9.))-.5)*.62+.02*sin(t*4.+f),mix(-.55,LEVEL-.01,q));float r=.006+.012*h1(vec2(f,4.)),l=length(p-b);
      c+=bub*(smoothstep(r,r-.005,l)*.10+smoothstep(.005,0.,abs(l-r))*.42);}
    /* кришка */
    vec2 L=p-vec2(lid*.62,.40+lid*.42);float an=-lid*.45;L=mat2(cos(an),-sin(an),sin(an),cos(an))*L;
    float ld=max(abs(L.x)-.375,abs(L.y)-.032)-.012,kn=length((L-vec2(0,.085))/vec2(1.25,1.))-.045;
    float wd=min(ld,kn);if(wd<.006){float g=fbm(vec2(L.x*5.,L.y*70.));vec3 wo=mix(vec3(.42,.24,.12),vec3(.80,.56,.32),g*.6+.25+L.y*3.);wo*=.72+.4*smoothstep(.4,-.3,L.x);c=mix(c,wo,smoothstep(.006,-.002,wd));}
  }else{
    /* передня стінка: вода перед бомбочкою, відблиски скла */
    c=vec3(0);a=0.;
    if(water){float k=texture(dyeT,(p+1.2)/2.4+vec2(.004,.02)).r;a=(1.-exp(-k*.95))*.72;c=dye*.80*a;}
    if(d<.005&&d>-.2){float s=smoothstep(-.055,0.,d);float r=.42*s*s+.35*smoothstep(.007,0.,abs(d+.003));float sd=.55+.45*dot(normalize(p-vec2(0,-.2)+1e-4),normalize(vec2(-.6,.7)));c+=vec3(.86,.84,1.)*r*sd;a=max(a,r*sd*.55);}
    vec2 e=(p-vec2(0,-.22))/vec2(.76,.62);float l=length(e),g=atan(e.y,e.x);
    float hl=smoothstep(.045,.0,abs(l-.86)-.018)*smoothstep(.0,.25,(g<-1.57?g+6.2832:g)-2.25)*smoothstep(.0,.35,3.55-(g<-1.57?g+6.2832:g))*step(d,0.);
    hl+=.6*smoothstep(.03,.0,abs(l-.88)-.006)*smoothstep(.0,.2,g+.75)*smoothstep(.0,.2,.05-g)*step(d,0.);
    c+=vec3(1.,.98,1.)*hl*.38;
    if(d<-.02){float w=abs(p.y-lev);c+=vec3(.9,.92,1.)*smoothstep(.009,0.,w)*.42;c+=dye*.12*smoothstep(.04,0.,lev-p.y)*step(p.y,lev);}
  }
  o=vec4(c+(h1(gl_FragCoord.xy+t)-.5)*.008*(1.-layer),a);
}`;

let tea;
function buildTea() {
  const d = document.createElement("dialog"); d.className = "tea"; d.setAttribute("aria-label", "Бомбочка розчиняється в чайнику");
  d.innerHTML = `<canvas width="1000" height="760" aria-hidden="true"></canvas><button class="close" type="button" aria-label="Закрити">×</button>
    <div class="after"><p class="say" role="status"></p><div class="acts"><button class="btn line" type="button">Розчинити ще раз</button><a class="btn" href="nabir.html">Зібрати набір</a></div></div>`;
  document.body.append(d);
  const cv = d.querySelector("canvas"), g = cv.getContext("webgl2", {antialias:true, alpha:false});
  const P = painter(g), sim = program(g, QUAD, SIM_F), view = program(g, QUAD, VIEW_F), empty = g.createVertexArray();
  const half = g.getExtension("EXT_color_buffer_float"); if (half) g.getExtension("OES_texture_float_linear");
  const N = 384, F = [0, 1].map(() => {
    const t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t);
    if (half) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, N, N, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR);
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return {t, f};
  });
  const A = cv.width / cv.height, HY = 1.0, HX = HY * A;
  let id, time, prev, raf, told, turn = -1;
  const ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const quad = () => { g.bindVertexArray(empty); g.drawArrays(g.TRIANGLES, 0, 3); };
  const state = t => {
    const fall = Math.max(0, Math.min(1, (t - .9) / .55)), sink = ease(1.4, 2.9, t), y = t < 1.45 ? 1.25 - 1.13 * fall * fall : .12 - .46 * sink;
    const melt = ease(2.6, 8.6, t), up = ease(5.2, 8.8, t), x = .03 * Math.sin(t * 1.3) * sink;
    return {x, y, melt, up, lid:ease(0, .7, t) * (1 - ease(1.9, 2.9, t)), wave:t > 1.35 ? Math.exp(-(t - 1.35) * 1.5) : 0, active:t > 1.45 ? 1 : 0};
  };
  const step = (t, dt) => {
    const s = state(t);
    g.bindFramebuffer(g.FRAMEBUFFER, F[1].f); g.viewport(0, 0, N, N); g.disable(g.BLEND); g.useProgram(sim.p);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, F[0].t); g.uniform1i(sim.u.dyeT, 0);
    g.uniform1f(sim.u.t, t); g.uniform1f(sim.u.dt, dt); g.uniform2f(sim.u.src, s.x, s.y);
    g.uniform1f(sim.u.rate, s.active * (.25 + 1.0 * ease(2.2, 3.6, t)) * (1 - ease(7.6, 8.8, t)) * (t > 1.6 ? 1 : .4));
    g.uniform1f(sim.u.mixAll, 1.6 * ease(7, 11, t)); g.uniform1f(sim.u.act, 1 - .55 * ease(9, 14, t)); quad(); F.reverse();
  };
  const show = t => {
    const s = state(t);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height); g.clear(g.DEPTH_BUFFER_BIT); g.disable(g.BLEND);
    const layer = l => {
      g.useProgram(view.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, F[0].t); const u = view.u;
      g.uniform1i(u.dyeT, 0); g.uniform1f(u.t, t); g.uniform1f(u.lid, s.lid); g.uniform1f(u.wave, s.wave); g.uniform1f(u.bub, ease(1.5, 2.2, t) * (1 - ease(8, 10, t))); g.uniform1f(u.layer, l); g.uniform1f(u.done, ease(4, 10, t));
      g.uniform2f(u.half2, HX, HY); g.uniform3fv(u.dye, DYE[id]); quad();
    };
    layer(0);
    const bob = .010 * Math.sin(t * 1.9), k = .27, at = [s.x - .06, s.y + .02];
    P.draw(id, {ry:.5 * Math.sin(t * 1.1) + (t < 1.5 ? (1.5 - t) * 2.2 : 0), rx:.18 + .16 * Math.sin(t * .9), rz:.12 * Math.sin(t * .8), size:k * (1 - .22 * s.melt), aspect:A, melt:s.melt >= .995 ? 1 : s.melt, off:at, decorOff:[at[0] + .09 * s.up, at[1] + (.03 + bob - s.y) * s.up]});
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); layer(1); g.disable(g.BLEND);
  };
  const tell = () => {
    if (told) return; told = true; const list = typeof FORTUNES === "undefined" ? [] : FORTUNES;
    turn = (turn + 1) % (list.length || 1); d.querySelector(".say").textContent = list[turn] || "Ваш чай готовий!"; d.classList.add("done");
  };
  const loop = n => {
    if (!d.open) return; const dt = Math.min((n - prev) / 1000, .04); prev = n; time += dt;
    step(time, dt); show(time); if (time > 8.8) tell(); raf = requestAnimationFrame(loop);
  };
  const start = () => {
    cancelAnimationFrame(raf); told = false; d.classList.remove("done"); d.querySelector(".say").textContent = "";
    for (const f of F) { g.bindFramebuffer(g.FRAMEBUFFER, f.f); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); }
    time = 0; prev = performance.now();
    if (calm) { for (; time < 12; time += .04) step(time, .04); show(time); tell(); return; }   /* без руху: одразу готовий чай */
    raf = requestAnimationFrame(loop);
  };
  d.querySelector(".close").onclick = () => d.close(); d.querySelector(".line").onclick = start;
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => { cancelAnimationFrame(raf); paused = false; wake(); });
  return {async open(i) { id = i; await P.load(i); if (!d.open) d.showModal(); paused = true; start(); },
    seek(t) { cancelAnimationFrame(raf); start(); cancelAnimationFrame(raf); for (time = 0; time < t; time += .033) step(time, .033); show(time); if (time > 8.8) tell(); }};
}
function openTea(id) {
  try { tea ||= buildTea(); } catch (e) { console.warn("Чайник недоступний:", e.message); return; }
  return tea.open(id);
}
window.yourPesTea = {open:openTea, seek:t => tea && tea.seek(t)};
})();
