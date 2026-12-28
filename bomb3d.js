/* 3D-бомбочки, які можна обертати. Без сторонніх бібліотек. */
(() => {
const DYE = {red:[.84,.16,.06], yellow:[.98,.62,.08], blue:[.08,.42,.92]}, KIND = id => ["red", "yellow", "blue"].includes(id) ? id : "blue";
COLORS.forEach(c => { if (c.tint) DYE[c.id] = Vytryna.rgb(c.tint); });
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- геометрія гранчастого серця ---------- */
const OUT = [[262,680],[268,600],[332,424],[560,341],[615,365],[690,435],[755,380],[820,345],[1077,432],[1132,590],[1100,720],[1065,815],[910,985],[725,1130],[665,1153],[545,1065],[385,935],[330,830]]
  .map(([x, y]) => [(x - 697) / 450, -(y - 747) / 450]);
function heartMesh() {
  const C = [0, -.02], ring = (s, z) => OUT.map(([x, y]) => [C[0] + (x - C[0]) * s, C[1] + (y - C[1]) * s, z]);
  const half = [[1, .06], [.955, .21], [.83, .365], [.61, .49], [.32, .57]], rings = [...half.map(([s, z]) => ring(s, -z)).reverse(), ...half.map(([s, z]) => ring(s, z))], n = OUT.length, T = [];
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = rings[k][i], b = rings[k][j], c = rings[k + 1][i], d = rings[k + 1][j];
    T.push([a, b, c], [b, d, c]);
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push([rings[9][i], rings[9][j], [C[0], C[1], .595]], [rings[0][j], rings[0][i], [C[0], C[1], -.595]]); }
  const v = [];
  for (const [a, b, c] of T) {
    const u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]);
    let N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const m = a.map((q, i) => (q + b[i] + c[i]) / 3); m[1] += .02;
    const l = Math.hypot(...N) * (N[0] * m[0] + N[1] * m[1] + N[2] * m[2] < 0 ? -1 : 1) || 1; N = N.map(q => q / l);
    for (const p of [a, b, c]) v.push(...p, ...N);
  }
  /* висота поверхні під прикрасою */
  const top = (x, y) => { for (let s = 1; s > .5; s -= .04) { const z = hit(x * s, y * s + C[1] * (1 - s)); if (z > -9) return z - (1 - s) * .5; } return 0; };
  const hit = (x, y) => {
    let z = -10;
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
uniform float burst;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;out vec3 N,P,Q,M;
void main(){M=n*vec3(flip,1,1);P=vec3(p.x*flip,p.yz);N=rot*(n*vec3(flip,1,1));float h=fract(sin(dot(n,vec3(12.98,78.2,37.7)))*4375.5);vec3 b=n*burst*(.5+1.6*h)+vec3(-n.y,n.x,0)*burst*burst*(h-.3)*1.2;gl_Position=place(p*(1.-burst*.25)+b,Q);}`;
const HEART_F = HEAD + NOISE + `
in vec3 N,P,Q,M;uniform sampler2D tex;uniform mat3 rot;uniform float melt,time;uniform vec3 dye;out vec4 o;
float box(vec3 r,vec3 d,float w){return smoothstep(w,w+.10,dot(r,normalize(d)));}
void main(){
  float m=0.;
  if(melt>0.){m=fbm(P.xy*3.4+P.z*2.)*.75+(1.-length(P.xy))*.30;if(m<melt*1.12)discard;}
  vec3 n=normalize(N),v=normalize(vec3(-Q.xy*.2,1.));
  vec3 lv=transpose(rot)*v;                       /* погляд у координатах серця */
  vec2 uv=vec2(.5)+vec2(P.x,-P.y)*.5;
  vec2 deep=clamp(uv+vec2(-lv.x,lv.y)*.10,.03,.97); /* внутрішній шар зсувається: глибина */
  vec3 front=texture(tex,vec2(uv.x/3.,uv.y)).rgb,back=texture(tex,vec2((2.+deep.x)/3.,deep.y)).rgb;
  float f=smoothstep(-.10,.10,P.z);
  vec3 c=mix(back*.98,front*.84+back*.18,f);
  /* боки беруть текстуру збоку, щоб вона не розтягувалась на ребрі */
  vec2 s1=vec2(.52+P.z*.42,.5-P.y*.42),s2=vec2(.5+P.x*.42,.55+P.z*.42);
  vec3 a=abs(normalize(M)),side=mix(texture(tex,vec2((2.+s2.x)/3.,s2.y)).rgb,texture(tex,vec2((2.+s1.x)/3.,s1.y)).rgb,smoothstep(-.15,.15,a.x-a.y));
  c=mix(c,side,smoothstep(.62,.30,a.z));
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
  o=vec4(c.rgb*(.90+.14*max(dot(n,normalize(vec3(-.45,.7,.6))),0.)),fade);}`;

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
const image = id => images[id] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; Promise.resolve(Vytryna.art("tex", COLORS.find(c => c.id === id) || {id})).then(u => i.src = u, no); });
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
      if (melt < 1) { set(H, o.off, o.size); gl.uniform1f(H.u.melt, melt); gl.uniform1f(H.u.burst, o.burst || 0); gl.uniform3fv(H.u.dye, DYE[id]); gl.bindVertexArray(hv.a); gl.drawArrays(gl.TRIANGLES, 0, hv.n); }
      if (!o.bare) {
        set(D, o.decorOff || o.off, o.size); gl.uniform1f(D.u.lift, KIND(id) === "blue" ? .16 : id === "red" ? .05 : .13); gl.uniform1f(D.u.fade, 1); gl.bindVertexArray(dv.a); gl.drawArrays(gl.TRIANGLES, 0, dv.n);
      }
      gl.disable(gl.DEPTH_TEST);
    }
  };
}

window.yourPes3D = {painter, program, HEAD, NOISE};

/* ---------- бомбочки на сторінці ---------- */
const S = 640, shared = document.createElement("canvas"); shared.width = shared.height = S;
const gl = shared.getContext("webgl2", {alpha:true, antialias:true, premultipliedAlpha:true, preserveDrawingBuffer:true});
if (!gl) return;                                   /* старий браузер: лишаються звичайні зображення */
let paint; try { paint = painter(gl); } catch (e) { console.warn("3D недоступне:", e.message); return; }
gl.clearColor(0, 0, 0, 0);
const views = [], openTea = id => window.yourPesMagic && window.yourPesMagic.open(id);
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
  el.addEventListener("click", () => { if (moved > 6) { moved = 0; return; } if ("story" in el.dataset && window.yourPesStory) window.yourPesStory.open().catch(() => openTea(v.id)); else openTea(v.id); });
  paint.load(v.id).then(() => { v.ready = true; el.append(c); el.classList.add("is3d"); wake(); }).catch(() => {});
});
window.yourPes3D.pause = p => { paused = p; if (!p) wake(); };
document.querySelectorAll("[data-melt]").forEach(b => b.addEventListener("click", () => openTea(b.dataset.melt)));
})();
