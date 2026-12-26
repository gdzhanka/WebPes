/* «Чай, на який приємно дивитися»: чашка вдома ввечері або біля намету в горах. Потребує bomb3d.js і story.js */
(() => {
const root = document.getElementById("cozy"), lib = window.yourPes3D, story = window.yourPesStory;
if (!root || !lib || !story) return;
const cv = root.querySelector("canvas"), x = cv.getContext("2d"), tabs = [...root.querySelectorAll("button")], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TAU = 6.2832, T = 13.5, IDS = ["yellow", "red", "blue"];
const TEA = {red:["#ff5a2e", "#c8102e", "255,90,60"], yellow:["#ffc93c", "#e8780c", "255,190,70"], blue:["#4fd2ff", "#1c4fe0", "90,190,255"]};
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const make = f => { const c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d"); q.scale(k0, k0); q.translate(500 * A, 0); f(q, 500 * A); return c; };
const lin = (q, y0, y1, ...s) => { const g = q.createLinearGradient(0, y0, 0, y1); s.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rad = (q, X, Y, r, ...s) => { const g = q.createRadialGradient(X, Y, 0, X, Y, r); s.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
let W, H, A, k0, home, wild, art, G, P, gcv;

/* ---------- місця ---------- */
function paintHome(q, X) {
  const R = rnd(5); q.fillStyle = lin(q, 0, 820, [0, "#2a0f5e"], [.55, "#5b1f8c"], [1, "#8a3478"]); q.fillRect(-X, 0, 2 * X, 1000);
  q.fillStyle = "rgba(255,190,255,.035)"; for (let i = -12; i < 13; i++) q.fillRect(i * 76, 0, 38, 800);
  /* вікно з вечірнім містом */
  const wx = -X * .36, w = 215, y0 = 70, y1 = 560; q.fillStyle = "#1c0a3c"; q.fillRect(wx - w - 18, y0 - 18, 2 * w + 36, y1 - y0 + 36);
  q.fillStyle = lin(q, y0, y1, [0, "#120a48"], [.5, "#42228e"], [.8, "#c04c94"], [1, "#ff9466"]); q.fillRect(wx - w, y0, 2 * w, y1 - y0);
  q.save(); q.beginPath(); q.rect(wx - w, y0, 2 * w, y1 - y0); q.clip();
  for (let i = 0; i < 46; i++) { q.fillStyle = `rgba(255,245,255,${.3 + R() * .7})`; q.beginPath(); q.arc(wx - w + R() * 2 * w, y0 + R() * 270, .8 + R() * 1.7, 0, 7); q.fill(); }
  q.fillStyle = rad(q, wx + 100, 170, 130, [0, "rgba(255,240,210,.55)"], [1, "rgba(255,200,230,0)"]); q.fillRect(wx - w, y0, 2 * w, 400); q.fillStyle = "#fff1d2"; q.beginPath(); q.arc(wx + 100, 186, 36, -.9, 2.1, true); q.quadraticCurveTo(wx + 78, 196, wx + 122.4, 157.8); q.fill();
  for (const [c, b, n] of [["#4a2a86", 400, 9], ["#2a1660", 450, 7]]) for (let i = 0; i < n; i++) { const bw = 2 * w / n, bx = wx - w + i * bw, h = b + R() * 70; q.fillStyle = c; q.fillRect(bx, h, bw + 1, 300); q.beginPath(); q.moveTo(bx - 4, h); q.lineTo(bx + bw / 2, h - 34); q.lineTo(bx + bw + 4, h); q.fill(); for (let j = 0; j < 8; j++) if (R() > .45) { q.fillStyle = R() > .3 ? "#ffcf7a" : "#ff9fc0"; q.fillRect(bx + 9 + (j % 2) * (bw * .45), h + 14 + (j >> 1) * 30, 11, 14); } }
  q.restore(); q.fillStyle = "#6b3a72"; q.fillRect(wx - 6, y0, 12, y1 - y0); q.fillRect(wx - w, 300, 2 * w, 11); q.strokeStyle = "#8a4c86"; q.lineWidth = 14; q.strokeRect(wx - w - 7, y0 - 7, 2 * w + 14, y1 - y0 + 14); q.fillStyle = "#9a5a90"; q.fillRect(wx - w - 40, y1 + 6, 2 * w + 80, 22);
  /* штори */
  for (const s of [-1, 1]) { const e = wx + s * (w + 28); for (let i = 0; i < 7; i++) { const a = e + s * (i * 17 - 34); q.fillStyle = i % 2 ? "#7a2a86" : "#94399a"; q.beginPath(); q.moveTo(a, 20); q.quadraticCurveTo(a + s * 12, 330, a - s * 8, 640); q.lineTo(a + s * 19, 640); q.quadraticCurveTo(a + s * 30, 330, a + s * 18, 20); q.fill(); } } q.fillStyle = "#c08a5a"; q.fillRect(-X, 14, 2 * X, 11);
  /* полиця з книжками й рослиною */
  const sx = X * .62; q.fillStyle = "#a0604e"; q.fillRect(sx - 150, 372, 400, 16); const cols = ["#e0568c", "#6a4fe0", "#f0a04a", "#3fa0b8", "#b04ac0", "#f0d080"]; let bx = sx - 128; for (let i = 0; i < 8; i++) { const bw = 20 + R() * 16, h = 92 + R() * 46; q.fillStyle = cols[i % 6]; q.fillRect(bx, 372 - h, bw, h); q.fillStyle = "rgba(255,255,255,.35)"; q.fillRect(bx + 4, 372 - h + 14, bw - 8, 4); bx += bw + 2; }
  /* стіл */
  q.fillStyle = lin(q, 760, 1000, [0, "#9a5448"], [.1, "#7c3f4a"], [1, "#2c1238"]); q.fillRect(-X, 760, 2 * X, 240); q.fillStyle = "rgba(255,210,160,.5)"; q.fillRect(-X, 760, 2 * X, 3); q.strokeStyle = "rgba(40,10,40,.28)"; q.lineWidth = 2; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(-X, 785 + i * 25); for (let u = -X; u <= X; u += 40) q.lineTo(u, 785 + i * 25 + Math.sin(u / 110 + i * 2) * 4); q.stroke(); }
}
function paintWild(q, X) {
  const R = rnd(19); q.fillStyle = lin(q, 0, 760, [0, "#070830"], [.45, "#221a78"], [.78, "#7a349c"], [1, "#e0688a"]); q.fillRect(-X, 0, 2 * X, 1000);
  q.save(); q.translate(0, 230); q.rotate(-.5); for (let i = 0; i < 26; i++) { q.fillStyle = rad(q, (i - 13) * 60, (R() - .5) * 70, 130, [0, `rgba(${i % 2 ? "190,130,255" : "120,150,255"},.11)`], [1, "rgba(120,100,255,0)"]); q.fillRect(-1200, -300, 2400, 600); } q.restore();
  for (let i = 0; i < 230; i++) { q.fillStyle = `rgba(255,250,255,${.2 + R() * .75})`; q.beginPath(); q.arc((R() * 2 - 1) * X, R() * 520, .6 + R() * R() * 2.6, 0, 7); q.fill(); }
  [["#6a3aa6", "#a85298", 530, 170, 1.3], ["#43287e", "#6c3a86", 615, 120, 2.2], ["#241658", "#3a2068", 690, 60, 3.4]].forEach(([a, b, y, h, f], n) => {
    const top = u => y - h * Math.abs(Math.sin(u / 260 * f * .8 + n * 1.9 + .6)) - h * .22 * Math.sin(u / 52 + n) - 5 * Math.sin(u / 13); q.fillStyle = lin(q, y - h, y + 120, [0, a], [1, b]); q.beginPath(); q.moveTo(-X, 1000); for (let u = -X; u <= X + 5; u += 5) q.lineTo(u, top(u)); q.lineTo(X, 1000); q.fill();
    q.fillStyle = lin(q, y - 10, y + 90, [0, "rgba(255,160,190,0)"], [.6, "rgba(255,160,190,.18)"], [1, "rgba(255,160,190,0)"]); q.fillRect(-X, y - 10, 2 * X, 100); });
  const fir = (u, b, h, c) => { q.fillStyle = c; for (let j = 0; j < 6; j++) { const w = h * (.09 + j * .042), y = b - h + j * h * .155; q.beginPath(); q.moveTo(u, y); q.quadraticCurveTo(u + w * .5, y + h * .16, u + w, y + h * .235); q.lineTo(u - w, y + h * .235); q.quadraticCurveTo(u - w * .5, y + h * .16, u, y); q.fill(); } };
  for (let i = 0; i < 26; i++) fir((i / 25 * 2 - 1) * X + R() * 30, 745 + R() * 14, 90 + R() * 80, "#1b1250"); fir(-X * .93, 800, 430, "#110b38"); fir(-X * .70, 790, 300, "#150d42"); fir(X * .97, 800, 460, "#110b38");
  q.fillStyle = lin(q, 735, 1000, [0, "#2c2458"], [.25, "#1c2444"], [1, "#0b1024"]); q.beginPath(); q.moveTo(-X, 1000); for (let u = -X; u <= X + 8; u += 8) q.lineTo(u, 748 + 8 * Math.sin(u / 90)); q.lineTo(X, 1000); q.fill();
  /* намет світиться зсередини */
  const tx = X * .60, ty = 772; q.fillStyle = rad(q, tx, ty - 70, 330, [0, "rgba(255,170,80,.55)"], [1, "rgba(255,120,120,0)"]); q.fillRect(tx - 340, ty - 400, 680, 560);
  q.fillStyle = "#c2562e"; q.beginPath(); q.moveTo(tx - 40, ty - 205); q.lineTo(tx + 190, ty); q.lineTo(tx + 60, ty); q.fill(); q.fillStyle = lin(q, ty - 205, ty, [0, "#ff9a3c"], [.6, "#ffc45e"], [1, "#ff8a3a"]); q.beginPath(); q.moveTo(tx - 40, ty - 205); q.lineTo(tx - 165, ty); q.lineTo(tx + 70, ty); q.fill(); q.fillStyle = rad(q, tx - 45, ty - 40, 110, [0, "#fff6c8"], [1, "#ffb84a"]); q.beginPath(); q.moveTo(tx - 41, ty - 172); q.quadraticCurveTo(tx - 74, ty - 60, tx - 92, ty); q.lineTo(tx + 6, ty); q.quadraticCurveTo(tx - 14, ty - 60, tx - 41, ty - 172); q.fill(); q.strokeStyle = "rgba(120,40,30,.6)"; q.lineWidth = 3; q.beginPath(); q.moveTo(tx - 40, ty - 205); q.lineTo(tx - 42, ty); q.moveTo(tx - 40, ty - 205); q.lineTo(tx - 225, ty + 12); q.moveTo(tx - 40, ty - 205); q.lineTo(tx + 235, ty + 10); q.stroke();
  /* колода-стіл */
  q.fillStyle = lin(q, 830, 1000, [0, "#8a5238"], [.12, "#66382f"], [1, "#22102a"]); q.beginPath(); q.moveTo(-X, 850); q.quadraticCurveTo(0, 822, X, 850); q.lineTo(X, 1000); q.lineTo(-X, 1000); q.fill(); q.strokeStyle = "rgba(255,190,130,.4)"; q.lineWidth = 3; q.beginPath(); q.moveTo(-X, 850); q.quadraticCurveTo(0, 822, X, 850); q.stroke(); q.strokeStyle = "rgba(30,8,24,.4)"; for (let i = 0; i < 7; i++) { q.beginPath(); q.moveTo(-X, 876 + i * 20); q.quadraticCurveTo(0, 852 + i * 20 + R() * 8, X, 876 + i * 20); q.stroke(); }
}

/* ---------- чашка ---------- */
const TOP = 400, BOT = 890, SURF = 492, half = y => { const k = (y - TOP) / (BOT - TOP); const c = cl((k - .66) / .34) * .97; return 236 - 40 * k - 78 * (1 - Math.sqrt(1 - c * c)); }, RY = .17;
const body = (y, pad = 0) => { x.beginPath(); const w = half(y) - pad; x.moveTo(-w, y); for (let v = y; v <= BOT - pad; v += 7) x.lineTo(-(half(v) - pad), v); const b = half(BOT) - pad; x.lineTo(-b, BOT - pad); x.ellipse(0, BOT - pad, b, b * RY, 0, Math.PI, 0, true); for (let v = BOT - pad; v >= y; v -= 7) x.lineTo(half(v) - pad, v); x.lineTo(w, y); };
const HERBS = [[1, -.10, 22, .25, 0], [0, -.62, 70, .21, .3], [3, .55, 52, .23, .5], [2, .20, 110, .22, .2], [5, -.34, 160, .22, .7], [6, .66, 178, .20, .9], [4, .06, 226, .20, .6], [8, .36, 276, .17, 1.1], [9, -.42, 280, .18, 1.2]];
const glowAt = (i, X, Y, r, a) => { if (a <= .01) return; x.globalAlpha = Math.min(1, a); x.drawImage(art.glow[i], X - r, Y - r, 2 * r, 2 * r); };
function cup(t, id, time) {
  const tea = ease(2.0, 7.6, t) * (1 - ease(11.9, 13.2, t)), out = 1 - ease(11.7, 12.9, t), open = v => ease(3.4 + v, 6.4 + v, t), [c1, c2, c3] = TEA[id], melt = ease(1.9, 6.6, t), hit = t > 1.15 ? Math.exp(-(t - 1.15) * 1.8) : 0;
  /* світло від чаю на столі */
  x.save(); x.translate(0, BOT + 26); x.scale(1, .2); x.fillStyle = rad(x, 0, 0, 330, [0, "rgba(8,2,24,.75)"], [.55, "rgba(8,2,24,.45)"], [1, "rgba(8,2,24,0)"]); x.fillRect(-340, -340, 680, 680); x.restore(); x.globalCompositeOperation = "lighter"; x.save(); x.translate(-20, BOT + 34); x.scale(1, .22); x.globalAlpha = .75 * tea; x.fillStyle = rad(x, 0, 0, 420, [0, `rgba(${c3},.75)`], [1, `rgba(${c3},0)`]); x.fillRect(-430, -430, 860, 860); x.restore(); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  /* ручка */
  const hd = () => { x.beginPath(); x.moveTo(214, 500); x.bezierCurveTo(400, 470, 400, 770, 192, 748); }; x.lineCap = "round"; hd(); x.strokeStyle = "rgba(200,180,255,.20)"; x.lineWidth = 46; x.stroke(); hd(); x.strokeStyle = "rgba(20,8,60,.30)"; x.lineWidth = 30; x.stroke(); x.save(); x.translate(-7, -9); hd(); x.strokeStyle = "rgba(255,240,255,.55)"; x.lineWidth = 6; x.stroke(); x.restore(); x.save(); x.translate(12, 9); hd(); x.strokeStyle = "rgba(255,180,130,.38)"; x.lineWidth = 4; x.stroke(); x.restore();
  /* скло й вода */
  body(TOP); x.fillStyle = "rgba(190,175,255,.13)"; x.fill(); const sw = half(SURF) - 15, lev = v => SURF + hit * 16 * Math.sin(v / 34 - t * 12);
  x.save(); body(SURF, 15); x.fillStyle = lin(x, SURF, BOT, [0, "rgba(190,205,255,.30)"], [1, "rgba(120,140,240,.34)"]); x.fill(); x.clip();
  if (tea > 0) { /* колір стікає донизу, а потім заповнює все */
    x.globalAlpha = Math.pow(tea, 1.5) * .88; x.fillStyle = lin(x, SURF, BOT, [0, c1], [1, c2]); x.fillRect(-260, SURF - 60, 520, 520);
    for (let i = 0; i < 20; i++) { const g = cl((t - 2 - i * .16) / 3.2), sway = Math.sin(time * .55 + i * 2.3), X = sway * 190 * ease(.15, 1, g) * (.35 + (i % 4) * .22), Y = mix(650, i % 3 ? 850 : 560, ease(0, 1, g)) + 20 * Math.cos(time * .7 + i), r = mix(24, 128, g); x.globalAlpha = Math.sin(Math.min(1, g * 1.4) * 1.57) * .42 * (t < 11.9 ? 1 : tea); if (g > 0) { x.fillStyle = rad(x, X, Y, r, [0, i % 2 ? c1 : c2], [1, `rgba(${c3},0)`]); x.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
    x.globalCompositeOperation = "lighter"; x.globalAlpha = tea * .55; x.fillStyle = rad(x, 60, 640, 240, [0, `rgba(${c3},.6)`], [1, `rgba(${c3},0)`]); x.fillRect(-260, 380, 560, 560); x.globalCompositeOperation = "source-over"; }
  x.globalAlpha = 1;
  /* трави, що розкриваються під поверхнею */
  HERBS.forEach(([p, u, d, s, w], i) => { const o = open(w * .8); if (o <= 0) return; const X = u * 175 * o + 7 * Math.sin(time * .8 + i), Y = mix(660, SURF + 66 + d, o) + 7 * Math.sin(time * 1.1 + i * 2), a = (i % 2 ? .5 : -.5) + .22 * Math.sin(time * .5 + i) + (1 - o) * 3; x.save(); x.translate(X, Y); x.rotate(a); x.scale(s * 1.85 * o, s * 1.85 * (.5 + .5 * o)); x.globalAlpha = o * out; x.drawImage(art.spr[p][0], 0, 0, 320, 400, -150, -188, 300, 375); x.restore(); });
  /* чай трохи огортає трави кольором */
  x.globalAlpha = tea * .20; x.fillStyle = c1; x.fillRect(-260, SURF - 60, 520, 520); x.globalAlpha = 1;
  if (t > .1 && melt < 1) { const f = cl((t - .2) / .95), y = t < 1.15 ? mix(150, 560, f * f) : mix(560, 655, ease(1.15, 2.6, t)) + 6 * Math.sin(t * 2.4); if (y > SURF - 60) heart(id, y, melt, t, 1); }
  /* бульбашки */
  const bb = ease(1.2, 1.7, t) * (1 - ease(7, 9, t)); if (bb > 0) for (let i = 0; i < 26; i++) { const k = (time * (.22 + i % 5 * .05) + i * .37) % 1, X = Math.sin(i * 17.3) * 130 + 8 * Math.sin(time * 4 + i), Y = mix(840, SURF + 14, k), r = 2.5 + i % 4 * 1.8; x.globalAlpha = bb * .75; x.strokeStyle = "#fff"; x.lineWidth = 1.6; x.beginPath(); x.arc(X, Y, r, 0, 7); x.stroke(); x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.arc(X - r * .35, Y - r * .35, r * .28, 0, 7); x.fill(); }
  x.restore(); x.globalAlpha = 1;
  /* поверхня */
  x.beginPath(); for (let a = 0; a <= 6.3; a += .1) { const X = Math.cos(a) * sw; x.lineTo(X, lev(X) + Math.sin(a) * sw * RY); } x.closePath(); x.fillStyle = "rgba(200,190,255,.28)"; x.fill(); x.globalAlpha = tea * .8; x.fillStyle = lin(x, SURF - 40, SURF + 40, [0, c2], [1, c1]); x.fill(); x.globalAlpha = 1; x.strokeStyle = "rgba(255,240,255,.5)"; x.lineWidth = 2.5; x.stroke();
  /* лимон і пелюстки на поверхні */
  const o = open(.2) * out; if (o > 0) { x.save(); x.translate(-62 + 10 * Math.sin(time * .5), SURF + 5 + 3 * Math.sin(time * 1.3)); x.scale(1, .36); x.rotate(time * .12); x.globalAlpha = o; const r = 74 * open(.2); x.drawImage(art.lemon, -r, -r, 2 * r, 2 * r); x.restore(); for (let i = 0; i < 7; i++) { x.save(); x.translate(40 + 125 * Math.sin(i * 2.1 + time * .06), SURF + 20 * Math.cos(i * 1.7) + 2 * Math.sin(time + i)); x.scale(.62, .32); x.rotate(i * 2 + time * .1); x.globalAlpha = o; x.drawImage(art.bits[[1, 6, 0, 3][i % 4]], -40, -40, 80, 80); x.restore(); } x.globalAlpha = 1; }
  if (t > .1 && t < 1.12) { const f = cl((t - .2) / .95), y = mix(150, 560, f * f); if (y <= SURF - 60) heart(id, y, 0, t, ease(.1, .35, t)); }
  if (t > 1.1 && t < 2.3) for (let i = 0; i < 24; i++) { const u = t - 1.1, X = Math.sin(i * 7.7) * (60 + 190 * u), Y = SURF - (260 + i % 5 * 70) * u + 420 * u * u; if (Y < SURF) { x.globalAlpha = 1 - u / 1.2; x.fillStyle = "#e8e0ff"; x.beginPath(); x.arc(X, Y, 3 + i % 4 * 1.6, 0, 7); x.fill(); } } x.globalAlpha = 1;
  /* відблиски скла */
  x.save(); body(TOP); x.clip(); const e = (s, w, c, a) => { x.beginPath(); for (let v = TOP; v <= BOT; v += 7) x.lineTo(s * (half(v) - w), v); x.strokeStyle = c; x.lineWidth = a; x.stroke(); }; e(-1, 4, "rgba(210,170,255,.65)", 9); e(1, 4, "rgba(255,190,140,.60)", 9); e(-1, 44, "rgba(255,255,255,.40)", 15); e(-1, 68, "rgba(255,255,255,.20)", 5); e(1, 38, "rgba(255,235,220,.26)", 7); x.restore();
  x.lineWidth = 5; x.strokeStyle = "rgba(245,232,255,.85)"; x.beginPath(); x.ellipse(0, TOP, half(TOP), half(TOP) * RY, 0, 0, 7); x.stroke(); x.lineWidth = 2; x.strokeStyle = "rgba(255,190,150,.6)"; x.beginPath(); x.ellipse(0, TOP + 5, half(TOP) - 8, (half(TOP) - 8) * RY, 0, 0, 7); x.stroke(); x.strokeStyle = "rgba(240,225,255,.5)"; x.lineWidth = 3; x.beginPath(); x.ellipse(0, BOT, half(BOT), half(BOT) * RY, 0, 0, Math.PI); x.stroke();
  /* пара й сердечка */
  x.globalCompositeOperation = "lighter"; for (let i = 0; i < 15; i++) { const k = (time * .10 + i / 15) % 1, X = (i % 3 - 1) * 62 + 46 * Math.sin(k * 5 + i + time * .3) * k, Y = SURF - 30 - k * 420, r = 34 + 96 * k; x.globalAlpha = Math.sin(k * 3.14) * .13; x.fillStyle = rad(x, X, Y, r, [0, "rgba(235,215,255,1)"], [1, "rgba(235,215,255,0)"]); x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 16; i++) { const k = (time * (.09 + i % 3 * .02) + i * .618) % 1, X = Math.sin(i * 9.1) * 150 * (.3 + k) + 24 * Math.sin(time + i), Y = SURF - 40 - k * 470, s = 7 + i % 4 * 4; x.globalAlpha = tea * Math.sin(k * 3.14) * .85; x.save(); x.translate(X, Y); x.rotate(.3 * Math.sin(time * 1.2 + i)); x.scale(s, s); x.fillStyle = i % 2 ? "#ff7ab8" : "#c08aff"; x.beginPath(); x.moveTo(0, .9); x.bezierCurveTo(-1.5, -.1, -.9, -1.15, 0, -.45); x.bezierCurveTo(.9, -1.15, 1.5, -.1, 0, .9); x.fill(); x.restore(); glowAt(i % 3, X + 20, Y + 12, 12, tea * Math.sin(k * 3.14) * .8); }
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
}
function heart(id, y, melt, t, al) { G.viewport(0, 0, 512, 512); G.clear(G.COLOR_BUFFER_BIT | G.DEPTH_BUFFER_BIT); P.draw(id, {ry:.5 * Math.sin(t * 1.3), rx:.16 + .12 * Math.sin(t), rz:.1 * Math.sin(t * .8), off:[0, 0], size:.86, melt, bare:melt > .45}); const s = 132 * (1 - .2 * melt); x.globalAlpha = al; x.drawImage(gcv, -s, y - s, 2 * s, 2 * s); x.globalAlpha = 1; }

/* ---------- живі дрібниці довкола ---------- */
function lifeHome(a, time) {
  const X = 500 * A; x.lineWidth = 3; x.strokeStyle = "rgba(40,14,60,.8)"; x.globalAlpha = a; const f = u => 92 + 46 * Math.pow(Math.sin((u / X + 1) * 3.14 * 1.5), 2); x.beginPath(); for (let u = -X; u <= X; u += 12) x.lineTo(u, f(u)); x.stroke();
  x.globalCompositeOperation = "lighter"; for (let i = 0; i < 17; i++) { const u = -X + (i + .5) * 2 * X / 17, b = .65 + .35 * Math.sin(time * 1.6 + i * 1.9); glowAt(i % 3 ? 0 : 1, u, f(u) + 12, 46, a * b); }
  const cx = -X * .70, fl = 1 + .06 * Math.sin(time * 11) + .05 * Math.sin(time * 17); x.globalAlpha = a * .8 * fl; x.fillStyle = rad(x, cx, 680, 330, [0, "rgba(255,160,70,.55)"], [1, "rgba(255,120,90,0)"]); x.fillRect(cx - 330, 350, 660, 660); x.globalCompositeOperation = "source-over"; x.globalAlpha = a;
  x.fillStyle = lin(x, 700, 850, [0, "#ffd9a0"], [.35, "#f0a878"], [1, "#a04a6c"]); x.fillRect(cx - 46, 712, 92, 132); x.beginPath(); x.ellipse(cx, 844, 46, 9, 0, 0, 7); x.fill(); x.fillStyle = "#ffe9bc"; x.beginPath(); x.ellipse(cx, 712, 46, 9, 0, 0, 7); x.fill(); x.fillStyle = "#fff3c0"; x.beginPath(); x.moveTo(cx + 3 * Math.sin(time * 7), 634 - 6 * fl); x.bezierCurveTo(cx + 22, 676, cx + 15, 704, cx, 706); x.bezierCurveTo(cx - 15, 704, cx - 20, 676, cx + 3 * Math.sin(time * 7), 634 - 6 * fl); x.fill(); x.globalAlpha = 1;
}
function lifeWild(a, time) {
  const X = 500 * A; x.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) glowAt(i % 3, Math.sin(i * 91.7) * X, (i * 173) % 430 + 20, 9 + i % 4 * 3, a * Math.max(0, Math.sin(time * 1.4 + i * 2.2)) * .8);
  const s = (time % 7) / 1; if (s < 1) { x.globalAlpha = a * Math.sin(s * 3.14); const g = x.createLinearGradient(-X * .9 + s * 620, 90 + s * 190, -X * .9 + s * 620 - 170, 90 + s * 190 - 52); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(190,150,255,0)"); x.strokeStyle = g; x.lineWidth = 4; x.beginPath(); x.moveTo(-X * .9 + s * 620, 90 + s * 190); x.lineTo(-X * .9 + s * 620 - 170, 90 + s * 190 - 52); x.stroke(); }
  /* багаття */
  const cx = -X * .66, cy = 800; x.globalAlpha = a * (.85 + .15 * Math.sin(time * 9)); x.fillStyle = rad(x, cx, cy - 40, 300, [0, "rgba(255,130,50,.55)"], [1, "rgba(255,90,60,0)"]); x.fillRect(cx - 300, cy - 340, 600, 600); x.globalCompositeOperation = "source-over"; x.globalAlpha = a; x.strokeStyle = "#5a2c28"; x.lineCap = "round"; x.lineWidth = 17; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(cx - 62 * d, cy + 14); x.lineTo(cx + 50 * d, cy - 10); x.stroke(); }
  for (const [w, h, c] of [[44, 150, "#ff5a2e"], [31, 112, "#ff9a34"], [18, 72, "#ffe28a"]]) for (let i = -1; i < 2; i++) { const hh = h * (i ? .66 : 1) * (.86 + .16 * Math.sin(time * (8 + i * 2) + w)), u = cx + i * w * .72, tip = u + 9 * Math.sin(time * 6 + i * 2 + w); x.fillStyle = c; x.globalAlpha = a * .85; x.beginPath(); x.moveTo(tip, cy - hh); x.bezierCurveTo(u + w * .7, cy - hh * .5, u + w * .8, cy, u, cy + 4); x.bezierCurveTo(u - w * .8, cy, u - w * .7, cy - hh * .5, tip, cy - hh); x.fill(); }
  x.globalCompositeOperation = "lighter"; for (let i = 0; i < 22; i++) { const k = (time * (.18 + i % 4 * .05) + i * .29) % 1; glowAt(0, cx + Math.sin(i * 5.3 + k * 5) * 70 * (.3 + k), cy - 60 - k * 470, 10 * (1 - k) + 4, a * (1 - k)); } x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
}

/* ---------- перебіг ---------- */
let time = .001, prev = 0, raf = 0, on = false, ready = false, place = 0, blend = 0, chosen = false, loops = 0, hold = false;
function size() { const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 1.6, 900 / w), nw = Math.round(w * k), nh = Math.round(h * k); if (!nw || nw === W && nh === H) return; W = cv.width = nw; H = cv.height = nh; A = W / H; k0 = H / 1000; home = make(paintHome); wild = make(paintWild); }
function draw() {
  const X = 500 * A, n = Math.floor(time / T), t = time - n * T; x.setTransform(k0, 0, 0, k0, W / 2, 0); x.lineJoin = "round"; x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; const b = blend * blend * (3 - 2 * blend);
  if (b < 1) { x.drawImage(home, -X, 0, 2 * X, 1000); lifeHome(1, time); } if (b > 0) { x.globalAlpha = b; x.drawImage(wild, -X, 0, 2 * X, 1000); lifeWild(b, time); x.globalAlpha = 1; }
  cup(t, IDS[n % 3], time);
  const v = x.createRadialGradient(0, 560, 300, 0, 560, 760); v.addColorStop(0, "rgba(10,4,40,0)"); v.addColorStop(1, "rgba(10,4,40,.55)"); x.fillStyle = v; x.fillRect(-X, 0, 2 * X, 1000);
}
const mark = () => tabs.forEach((b, i) => b.setAttribute("aria-pressed", i === place));
function loop(now) {
  raf = 0; if (!on || document.hidden || hold || document.querySelector("dialog[open]")) return; const dt = cl((now - prev) / 1000, 0, .05); prev = now; time += dt;
  if (Math.floor(time / T) !== loops) { loops = Math.floor(time / T); if (!chosen) { place = loops % 2; mark(); } }
  blend = cl(blend + Math.sign(place - blend) * dt / 1.1); if (Math.abs(place - blend) < .02) blend = place; draw(); raf = requestAnimationFrame(loop);
}
const wake = () => { if (on && ready && !raf && !calm) { prev = performance.now(); raf = requestAnimationFrame(loop); } };
tabs.forEach((b, i) => { b.onclick = () => { chosen = true; place = i; mark(); if (calm) { blend = i; if (ready) draw(); } wake(); }; }); mark();
async function begin() {
  gcv = document.createElement("canvas"); gcv.width = gcv.height = 512; G = gcv.getContext("webgl2", {alpha:true, antialias:true, premultipliedAlpha:true, preserveDrawingBuffer:true}); P = lib.painter(G); G.clearColor(0, 0, 0, 0); art = await story.art(); await Promise.all(IDS.map(i => P.load(i)));
  size(); ready = true; if (calm) time = 9.5; draw(); wake();
}
let begun = false; new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !begun) { begun = true; begin().catch(e => console.warn("Сцена недоступна:", e)); } wake(); }, {rootMargin:"200px"}).observe(root);
document.addEventListener("visibilitychange", wake); document.addEventListener("close", () => setTimeout(wake), true); addEventListener("resize", () => { if (ready) { size(); if (!raf) draw(); } });
window.yourPesCozy = {seek(t, p) { hold = true; time = t; if (p !== undefined) { place = blend = p; mark(); } draw(); }, play() { hold = false; wake(); }, get time() { return time; }};
})();
