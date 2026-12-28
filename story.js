/* Історія центрального сердечка: трави збирають, сушать і складають у бомбочку. Потребує bomb3d.js */
(() => {
const lib = window.yourPes3D; if (!lib) return;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = 6.2832;
const CAPS = [0, 5.3, 9.3, 12.9].map((t, i) => [t, TEKSTY.travy[i]]), END = 14.6;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const back = (a, b, x) => { x = cl((x - a) / (b - a)) - 1; return 1 + 2.5 * x * x * x + 1.5 * x * x; };
const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const make = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };

/* ---------- рослини: чебрець, ромашка, м'ята, жасмин, липа, калина, шипшина, кмин, чорниця, суниця, брусниця ---------- */
const NAMES = ["чебрець", "ромашка", "м’ята", "жасмин", "липа", "калина", "шипшина", "кмин", "чорниця", "суниця", "брусниця"], SW = 320, SH = 640;
const dark = make(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(10,2,18,1)"); q.addColorStop(.5, "rgba(10,2,18,.55)"); q.addColorStop(1, "rgba(10,2,18,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
let spr, far, soft, glow, bits, lemon, pic = {}, ready;
const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${n}.webp`; });
const core = () => ready ||= Promise.all([load("travy"), load("shmatochky"), load("lymon")]).then(([h, b, l]) => {
  spr = NAMES.map((_, i) => [0, 1].map(d => make(SW, SH, x => x.drawImage(h, i * SW, d * SH, SW, SH, 0, 0, SW, SH))));
  bits = Array.from({length:9}, (_, i) => make(120, 120, x => x.drawImage(b, i * 120, 0, 120, 120, 0, 0, 120, 120))); lemon = make(240, 240, x => { x.drawImage(l, 0, 0); x.globalCompositeOperation = "source-atop"; const q = x.createRadialGradient(120, 120, 20, 120, 120, 114); q.addColorStop(0, "rgba(190,96,20,.30)"); q.addColorStop(.75, "rgba(196,104,16,.38)"); q.addColorStop(1, "rgba(128,62,14,.62)"); x.fillStyle = q; x.fillRect(0, 0, 240, 240); });
  glow = ["255,214,140", "255,130,215", "190,130,255"].map(c => make(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(255,255,255,1)`); q.addColorStop(.14, `rgba(${c},.9)`); q.addColorStop(.45, `rgba(${c},.2)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }));
}).catch(e => { ready = 0; throw e; });
async function sprites() {
  await core(); if (soft) return;
  const [luka, trava, stina, vikno, motuzka] = await Promise.all(["luka", "trava", "stina", "vikno", "motuzka"].map(load)); pic = {luka, trava, stina, vikno, motuzka};
  /* soft: з м'якою тінню для пучків; far: рослини в серпанку */
  soft = spr.map(p => p.map(s => make(SW, SH, x => { x.shadowColor = "rgba(16,5,22,.62)"; x.shadowBlur = 13; x.shadowOffsetX = -5; x.shadowOffsetY = 7; x.drawImage(s, 0, 0); })));
  far = spr.map(p => make(160, 320, x => { x.imageSmoothingQuality = "high"; x.drawImage(p[0], 0, 0, 160, 320); x.globalCompositeOperation = "source-atop"; const q = x.createLinearGradient(0, 0, 0, 320); q.addColorStop(0, "rgba(150,70,80,.20)"); q.addColorStop(1, "rgba(46,22,50,.55)"); x.fillStyle = q; x.fillRect(0, 0, 160, 320); }));
}

/* ---------- декорації (готуються один раз на розмір) ---------- */
let W, H, A, k0, rows;
function scenery() {
  const X = 500 * A;
  rows = [[790, .34, .50, 1], [850, .48, .38, 2], [920, .66, .22, 3], [1012, .92, .12, 4], [1075, 1.15, .5, 5]].map(([y, s, dk, n]) => ({y, h:340 * s, g:make(Math.ceil(W * 1.15), Math.ceil(340 * s * k0), (x, w, h) => {
    x.scale(k0, k0); x.imageSmoothingQuality = "high"; const L = 1720 * s; for (let u = -L * ((n * .37) % 1); u < X * 2.3; u += L) x.drawImage(pic.trava, u, 0, 1800 * s, 340 * s);
    x.globalCompositeOperation = "source-atop"; x.fillStyle = n < 4 ? `rgba(120,64,80,${dk})` : `rgba(26,14,44,${dk})`; x.fillRect(0, 0, X * 2.3, 400); })}));
}

/* ---------- розкладка ---------- */
const PICK = [[1,-.34],[0,.30],[6,1],[2,-.62],[4,-1],[9,.12],[7,.62],[3,1],[8,-.12],[5,-1],[10,.46]]; /* ±1: гілка нахиляється збоку */
const FIELD = (() => { const R = rnd(77), a = []; for (let i = 0; i < 74; i++) a.push({p:[1,0,2,1,7,0,8,9,10,1,0][i % 11], u:R() * 2 - 1, z:i / 74, s:.85 + R() * .35, f:R() * 6}); return a; })();
const FAN = i => (i / (PICK.length - 1) - .5) * 1.25, ORDER = [9,4,6,3,7,0,1,10,2,5,8];
const BITS = (() => { const R = rnd(5), a = []; for (let i = 0; i < 210; i++) { let x, y; do { x = R() * 2.4 - 1.2; y = R() * 2.4 - 1.2; } while (Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y > -.05); a.push({b:Math.floor(R() * 9), src:Math.floor(R() * 5) - 2, ox:R() - .5, oy:R(), t:R() * 1.7, hx:x * 128, hy:-y * 128, s:.42 + R() * .4, f:R() * 6, d:R() < .5 ? 3 : 4}); } return a; })();
const HX = 0, HY = 470;
let x, G, P, gcv;
const plant = (p, X, Y, a, s, dry, sway = 0, set = soft) => { x.save(); x.translate(X, Y); x.rotate(a); x.transform(1, 0, sway, 1, 0, 0); x.scale(s * (1 - .10 * dry), s); const g = x.globalAlpha; if (dry < 1) { x.globalAlpha = g * (dry > .5 ? 2 - 2 * dry : 1); x.drawImage(set === far ? far[p] : set[p][0], -150, -590, 300, 600); } if (dry > 0) { x.globalAlpha = g * Math.min(1, dry * 2); x.drawImage(set[p][1], -150, -590, 300, 600); } x.restore(); };
const spark = (i, X, Y, r, a) => { if (a <= .01) return; x.globalAlpha = Math.min(a, 1); x.drawImage(glow[i], X - r, Y - r, 2 * r, 2 * r); };
const ribbon = (s, k) => { x.save(); x.scale(s, s); x.globalAlpha *= cl(k); x.drawImage(pic.motuzka, -84, -98, 196, 196); x.restore(); };
const bunch = (X, Y, rot, s, dry, set, al = 1, tie = 1) => { x.save(); x.globalAlpha = al; x.translate(X, Y); x.rotate(rot); set.forEach((p, i) => { const a = (i / (set.length - 1) - .5) * 1.25 * (1 - .22 * dry), o = [ -Math.sin(a) * 120 * s, Math.cos(a) * 120 * s ]; plant(p, o[0], o[1], a, s * (.86 + .14 * Math.sin(i * 2.6)), dry); }); if (tie > 0) ribbon(s * 1.05, tie); x.restore(); };
const SETS = [ORDER.map(i => PICK[i][0]), [0,0,0,0,0,0,0], [2,2,2,2,2,2], [1,1,1,1,1,1,1], [4,4,3,4,4]];
const hang = i => i * Math.min(250, 210 + 60 * (A - .8)), handY = t => 660 - 20 * ease(4.2, 4.8, t);
const heartPath = s => { x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, X = 16 * Math.pow(Math.sin(a), 3), Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); x.lineTo(HX + X * s * 9.6, HY - 8 - Y * s * 10.2); } x.closePath(); };

function drawMeadow(t) {
  const X = 500 * A, z = 1.02 + .06 * ease(0, 5, t), wind = u => .035 * Math.sin(t * 1.5 + u * 3) + .018 * Math.sin(t * 3.1 + u * 7);
  x.save(); x.translate(0, 620); x.scale(z, z); x.translate(0, -620); const m0 = Math.max(1, X / 800); x.drawImage(pic.luka, -800 * m0, 1000 - 1000 * m0, 1600 * m0, 1000 * m0);
  const row = (r, n) => { x.save(); x.translate(0, r.y); x.transform(1, 0, wind(n) * .8, 1, 0, 0); x.drawImage(r.g, -X * 1.15, -r.h, X * 2.3, r.h); x.restore(); };
  let n = 0; for (const f of FIELD) { const y = mix(778, 985, f.z); while (n < 4 && y > rows[n].y - 14) row(rows[n], n++); plant(f.p, f.u * X * 1.05, y, 0, f.s * mix(.17, .40, f.z), 0, -wind(f.u * 3 + f.f) * 1.2, far); }
  while (n < 4) row(rows[n], n++); x.restore();
  /* зірвані трави злітаються в букет */
  const Y = handY(t), s1 = .84, names = [];
  ORDER.forEach((i, n) => { if (t > 4.75) return; const [p, u] = PICK[i], a1 = FAN(n), t0 = .8 + i * .22, k = ease(t0, t0 + 1.25, t), side = Math.abs(u) === 1, X0 = u * X * (side ? 1.12 : .92), Y0 = side ? 560 + (i % 3) * 90 : 1015 - (i % 3) * 14, X1 = -Math.sin(a1) * 120 * s1, Y1 = Y + Math.cos(a1) * 120 * s1, a0 = side ? -u * 1.15 : 0;
    const a = mix(a0, a1, k) + Math.sin(k * 3.14) * (side ? 0 : u > 0 ? -.55 : .55), s = mix(side ? .72 : .56, s1 * (.86 + .14 * Math.sin(n * 2.6)), k), px = mix(X0, X1, k), py = mix(Y0, Y1, k) - Math.sin(k * 3.14) * 170; plant(p, px, py, a, s, 0, -wind(u * 3) * (1 - k));
    if (k > 0 && k < 1) { x.globalCompositeOperation = "lighter"; for (let j = 0; j < 7; j++) { const q = cl(k - j * .035), g = ease(0, 1, q); spark(0, mix(X0, X1, g) + Math.sin(j * 5 + i) * 16, mix(Y0, Y1, g) - Math.sin(q * 3.14) * 170 - 60 + Math.cos(j * 3) * 16, 11 - j, (1 - j / 7) * .6); } x.globalCompositeOperation = "source-over"; } x.globalAlpha = 1;
    const l = ease(t0 - .35, t0, t) * (1 - ease(t0 + .62, t0 + .95, t)); if (l > .01) names.push([NAMES[p], px + Math.sin(a) * 545 * s, Math.max(70, py - Math.cos(a) * 545 * s), l]); });
  row(rows[4], 5);
  x.textAlign = "center"; x.font = "400 46px 'Bad Script', cursive"; for (const [w, X1, Y1, l] of names) { const m = x.measureText(w).width / 2 + 14; x.globalAlpha = l; x.shadowColor = "rgba(20,4,40,.95)"; x.shadowBlur = 14 * k0; x.fillStyle = "#fff6e6"; x.strokeStyle = "#fff6e6"; x.lineWidth = 2; x.lineJoin = "round"; const xx = Math.max(m - X, Math.min(X - m, X1)); x.strokeText(w, xx, Y1); x.fillText(w, xx, Y1); } x.shadowBlur = 0;
  x.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const u = Math.sin(i * 12.9) * X, y = 600 + (Math.sin(i * 78.2) * .5 + .5) * 340; spark(0, u + Math.sin(t * .7 + i) * 40, y + Math.cos(t * .9 + i * 2) * 26, 6 + 4 * Math.sin(i), .2 + .5 * Math.max(0, Math.sin(t * 2 + i * 1.7))); } x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
}
function drawAttic(t, al) {
  const X = 500 * A, day = (Math.sin((t - 5.6) * 3.1 - .4) + 1) / 2, wx = X * (A > 1 ? .62 : .48), wy = 655, w = 105, h = 150;
  x.globalAlpha = al; x.drawImage(pic.stina, -Math.max(800, X), 0, Math.max(1600, 2 * X), 1000); x.fillStyle = `rgba(${Math.round(mix(28, 120, day))},${Math.round(mix(14, 60, day))},${Math.round(mix(78, 30, day))},${mix(.46, .12, day)})`; x.fillRect(-X, 0, 2 * X, 1000);
  /* вікно, за яким минають дні */
  x.save(); x.beginPath(); x.rect(wx - w, wy - h, 2 * w, 2 * h); x.clip(); x.drawImage(pic.luka, 760, 130, 420, 600, wx - w, wy - h, 2 * w, 2 * h); x.fillStyle = `rgba(16,8,66,${.80 * (1 - day)})`; x.fillRect(wx - w, wy - h, 2 * w, 2 * h); x.globalCompositeOperation = "lighter"; const my = wy - 100 + 190 * day; spark(2, wx + 42, my, 70, al * (1 - day)); x.globalAlpha = al * (1 - day); x.fillStyle = "#f4e6ff"; x.beginPath(); x.arc(wx + 42, my, 17, 0, 7); x.fill(); x.globalAlpha = al * day * .35; x.fillStyle = "#ffcf8a"; x.fillRect(wx - w, wy - h, 2 * w, 2 * h); x.restore(); x.globalAlpha = al;
  x.shadowColor = "rgba(10,2,20,.7)"; x.shadowBlur = 22 * k0; x.shadowOffsetX = -10 * k0; x.shadowOffsetY = 12 * k0; x.drawImage(pic.vikno, wx - 164, wy - 215, 328, 420); x.shadowColor = "transparent"; x.shadowBlur = x.shadowOffsetX = x.shadowOffsetY = 0;
  /* мотузка й пучки */
  x.strokeStyle = "#a98454"; x.lineWidth = 6; x.beginPath(); x.moveTo(-X, 150); x.quadraticCurveTo(0, 190, X, 150); x.stroke(); x.strokeStyle = "rgba(84,54,26,.6)"; x.setLineDash([3, 5]); x.stroke(); x.setLineDash([]);
  const dry = ease(6.2, 8.8, t), gone = ease(9.4, 10.9, t), n = A > 1.1 ? 2 : 1;
  const sh = (X1, k) => { x.globalAlpha = al * .75 * k * (1 - gone); x.drawImage(dark, X1 - 205, 200, 330, 420); x.globalAlpha = al; };
  for (let i = -n; i <= n; i++) if (i) { const k = back(5.3 + Math.abs(i) * .25, 6.4 + Math.abs(i) * .25, t), X1 = hang(i), Y1 = mix(-420, 236, k); sh(X1, k); x.strokeStyle = "#c9a06a"; x.lineWidth = 3; x.globalAlpha = al * (1 - gone); x.beginPath(); x.moveTo(X1, 172); x.lineTo(X1, Y1); x.stroke(); bunch(X1, Y1, Math.PI + .035 * Math.sin(t * 1.3 + i * 2), A > 1.1 ? .70 : .60, dry, SETS[i + 2 + (i < 0 ? 1 : 0)], al * (1 - gone)); }
  for (let i = -n; i <= n + 1; i++) { const X1 = hang(i - .5), k = back(6 + (i + n) * .1, 7 + (i + n) * .1, t), Y1 = mix(-200, 262 + (i & 1) * 34, k); x.globalAlpha = al * (1 - gone); x.strokeStyle = "#c9a06a"; x.lineWidth = 2; x.beginPath(); x.moveTo(X1, 172); x.lineTo(X1, Y1); x.stroke(); x.save(); x.translate(X1, Y1 + 36); x.scale(.45 + .55 * Math.abs(Math.cos(t * .8 + i)), 1); x.drawImage(lemon, -38, -38, 76, 76); x.restore(); }
  /* м'який промінь із вікна */
  x.globalCompositeOperation = "lighter"; const bx = wx - 420 - 160 * (1 - day), b = x.createLinearGradient(wx, wy, bx, 960); b.addColorStop(0, `rgba(255,${Math.round(150 + 40 * day)},${Math.round(200 - 100 * day)},${.012 + .032 * day})`); b.addColorStop(1, "rgba(255,160,110,0)"); x.globalAlpha = al * (1 - .7 * gone); x.fillStyle = b;
  for (let i = 1; i <= 10; i++) { const s = i / 10 * 1.25; x.beginPath(); x.moveTo(wx - w * .9, wy - h * .8 * s); x.lineTo(wx - w * .9, wy + h * .8 * s); x.lineTo(bx - 60 + 190 * s, 1000); x.lineTo(bx - 60 - 260 * s, 1000); x.fill(); }
  for (let i = 0; i < 40; i++) spark(i % 5 ? 0 : 1, Math.sin(i * 45.3) * X + Math.sin(t * .4 + i) * 30, (i * 137.5 + t * 14 * (1 + i % 3)) % 860 + 60, 5 + i % 4 * 2, al * (.2 + .35 * Math.sin(t + i) ** 2)); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
}
function drawSwirl(t) {
  const fill = ease(10.8, 12.5, t), al = 1 - ease(12.7, 13, t);
  const g = x.createRadialGradient(HX, HY, 0, HX, HY, 420); g.addColorStop(0, `rgba(255,120,170,${.55 * ease(9.6, 12.4, t)})`); g.addColorStop(1, "rgba(150,60,255,0)"); x.fillStyle = g; x.fillRect(-900, 0, 1800, 1000);
  const pos = b => { const k = cl((t - 9.2 - b.t) / 1.9), e = ease(0, 1, k), sx = hang(Math.max(-1.6 * A, Math.min(1.6 * A, b.src))) + b.ox * 150 - HX, sy = 330 + b.oy * 280 - HY, r = Math.hypot(sx, sy), a = Math.atan2(sy, sx), R1 = Math.hypot(b.hx, b.hy), a1 = Math.atan2(b.hy, b.hx), turn = Math.round((a + 7 - a1) / TAU) * TAU + a1 - a, r2 = mix(r + 90 * Math.sin(k * 3.14), R1, e), a2 = a + turn * Math.pow(k, 1.4); return [HX + Math.cos(a2) * r2, HY + Math.sin(a2) * r2 * mix(1, .97, k), k]; };
  const items = inside => { for (const b of BITS) { const [X, Y, k] = pos(b); if (k <= 0 || (k >= .97) !== inside) continue; x.globalAlpha = al * Math.min(1, k * 8); x.save(); x.translate(X, Y); x.rotate(b.f + k * 9 + (k < 1 ? 0 : .06 * Math.sin(t * 2 + b.f))); x.scale(b.s, b.s * (k < 1 ? .4 + .6 * Math.abs(Math.cos(t * b.d + b.f)) : .95)); x.drawImage(bits[b.b], -40, -40, 80, 80); x.restore(); } };
  /* сердечко наповнюється */
  x.save(); heartPath(1); x.globalAlpha = al * ease(9.6, 10.6, t); x.fillStyle = "rgba(60,8,50,.55)"; x.fill(); x.clip(); items(true); if (fill > 0) { const top = HY + 185 - 390 * fill; x.globalAlpha = al * .80; const q = x.createLinearGradient(0, top, 0, HY + 190); q.addColorStop(0, "rgba(255,70,80,.85)"); q.addColorStop(1, "rgba(150,0,28,.95)"); x.fillStyle = q; x.beginPath(); x.moveTo(-220, 800); for (let u = -220; u <= 220; u += 10) x.lineTo(u, top + 9 * Math.sin(u / 28 + t * 6) * (1 - fill * .8)); x.lineTo(220, 800); x.fill(); x.globalAlpha = al * .5; x.fillStyle = "#ffb3a8"; for (let i = 0; i < 16; i++) { const y = HY + 170 - (t * 90 + i * 53) % 340; if (y > top) { x.beginPath(); x.arc(Math.sin(i * 7) * 120, y, 2 + i % 4, 0, 7); x.fill(); } } } x.restore();
  x.globalCompositeOperation = "lighter"; x.globalAlpha = al * ease(9.6, 10.6, t); for (const [w, c] of [[22, "rgba(255,70,150,.16)"], [10, "rgba(255,130,190,.35)"], [3.5, "rgba(255,230,240,.95)"]]) { heartPath(1); x.lineWidth = w; x.strokeStyle = c; x.stroke(); } x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; items(false);
  x.globalCompositeOperation = "lighter"; for (let i = 0; i < 80; i++) { const k = cl((t - 9.3 - (i % 20) * .1) / 2.2), r = mix(560, 150, ease(0, 1, k)), a = i * 2.4 + k * 8; spark(i % 3, HX + Math.cos(a) * r, HY + Math.sin(a) * r * .9, 8 + i % 5 * 3, al * Math.sin(k * 3.14) * .9); } x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
}
const bomb = (id, X, Y, s, o, al = 1) => { if (al <= 0 || s <= 1) return; G.viewport(0, 0, 640, 640); G.clear(G.COLOR_BUFFER_BIT | G.DEPTH_BUFFER_BIT); P.draw(id, {off:[0, 0], size:.86, ...o}); x.globalAlpha = al; x.drawImage(gcv, X - s, Y - s, 2 * s, 2 * s); x.globalAlpha = 1; };
function drawFinal(t) {
  const X = 500 * A, k = ease(12.6, 13.4, t), u = t - 12.6, cy = 455;
  x.globalAlpha = k * .86; const q = x.createRadialGradient(0, cy, 60, 0, cy, 900); q.addColorStop(0, "#8a35c8"); q.addColorStop(.4, "#40189a"); q.addColorStop(1, "#0d0838"); x.fillStyle = q; x.fillRect(-X, 0, 2 * X, 1000);
  x.globalCompositeOperation = "lighter"; x.save(); x.translate(0, cy); x.rotate(t * .06); for (let i = 0; i < 14; i++) { x.rotate(TAU / 14); const g = x.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, "rgba(255,140,220,.30)"); g.addColorStop(1, "rgba(255,140,220,0)"); x.fillStyle = g; x.globalAlpha = k * (.4 + .3 * Math.sin(t + i * 2)); x.beginPath(); x.moveTo(0, 0); x.lineTo(900, -70); x.lineTo(900, 70); x.fill(); } x.restore(); x.globalCompositeOperation = "source-over";
  /* вінок із сухих трав */
  const N = 22; for (let i = 0; i < N; i++) { const a = i / N * TAU + .03 * Math.sin(t + i), g = back(12.7 + (i % 11) * .035, 13.7 + (i % 11) * .035, t); if (g <= 0) continue; x.globalAlpha = cl(g); const r = 50; plant([1,5,0,4,6,2,3,8,7,10,9][i % 11], Math.sin(a) * r, cy - Math.cos(a) * r, a, (i % 2 ? .58 : .50) * g * (A > 1 ? 1 : .92), i % 2); }
  x.globalAlpha = k * .5; const sh = x.createRadialGradient(0, cy + 20, 40, 0, cy + 20, 260); sh.addColorStop(0, "rgba(20,2,50,.95)"); sh.addColorStop(1, "rgba(20,2,50,0)"); x.fillStyle = sh; x.fillRect(-300, cy - 280, 600, 600); x.globalAlpha = 1;
  const side = back(13.3, 14.4, t), dx = Math.min(X * .66, 440), sy = 640, rock = i => ({ry:.45 * Math.sin(t * .9 + i), rx:.12 + .1 * Math.sin(t * 1.2 + i)});
  if (side > 0) { bomb("yellow", -dx * side, mix(cy, sy, side) + 8 * Math.sin(t * 1.4), 135 * cl(side), rock(1)); bomb("blue", dx * side, mix(cy, sy, side) + 8 * Math.sin(t * 1.4 + 2), 135 * cl(side), rock(3)); }
  bomb("red", 0, mix(HY, cy, k) + 6 * Math.sin(t * 1.2), 206 * mix(1.06, 1, k) , {ry:calm ? 0 : (1 - Math.pow(cl(u / 2), .5)) * 6.28 + .4 * Math.sin(u * .9), rx:.12}, ease(12.55, 12.75, t));
  for (let i = 0; i < 26; i++) { const y = (i * 97 + u * (46 + i % 5 * 14)) % 1100 - 60; x.globalAlpha = k * .8; x.save(); x.translate(Math.sin(i * 33.7) * X + Math.sin(t * .8 + i) * 34, y); x.rotate(t * .7 + i); x.scale(.42, .42 * Math.cos(t * 1.6 + i)); x.drawImage(bits[[1, 6, 0, 3][i % 4]], -40, -40, 80, 80); x.restore(); }
  x.globalCompositeOperation = "lighter"; for (let i = 0; i < 70; i++) { const e = 1 - Math.pow(1 - cl(u / 2.4), 3), r = e * (180 + i * 7.5), a = i * 2.4; spark(i % 3, Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * .8, 9 + i % 4 * 4, (1 - .55 * e) * (.4 + .6 * Math.sin(t * 3 + i) ** 2)); }
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
}
function draw(t) {
  x.setTransform(k0, 0, 0, k0, W / 2, 0); x.lineJoin = "round"; x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  const at = ease(4.9, 5.7, t);
  if (at < 1) drawMeadow(t); if (at > 0 && t < 13.5) drawAttic(t, at);
  if (t > 4.4 && t < 11) { /* букет перевертається й стає головним пучком */
    const k = ease(4.9, 6.1, t), gone = ease(9.4, 10.9, t); if (k > .9) { x.strokeStyle = "#c9a06a"; x.lineWidth = 3; x.globalAlpha = 1 - gone; x.beginPath(); x.moveTo(0, 172); x.lineTo(0, 236); x.stroke(); }
    if (t > 4.75) bunch(0, mix(640, 236, k) - 60 * Math.sin(k * 3.14), Math.PI * k + .03 * Math.sin(t * 1.3) * k, mix(.84, A > 1.1 ? .76 : .64, k), ease(6.2, 8.8, t), SETS[0], 1 - gone, ease(4.4, 4.7, t)); else { x.save(); x.translate(0, handY(t)); ribbon(.88, back(4.4, 4.75, t)); x.restore(); } }
  if (t > 9.2 && t < 13) drawSwirl(t);
  if (t > 12.5) drawFinal(t);
  const f = Math.exp(-Math.pow((t - 12.62) * 4.5, 2)); if (f > .01) { x.globalCompositeOperation = "lighter"; const q = x.createRadialGradient(0, HY, 0, 0, HY, 700); q.addColorStop(0, `rgba(255,236,220,${f})`); q.addColorStop(1, `rgba(255,90,170,${f * .25})`); x.fillStyle = q; x.fillRect(-1000, 0, 2000, 1000); x.globalCompositeOperation = "source-over"; }
  const X = 500 * A, v = x.createRadialGradient(0, 500, 380, 0, 500, 640 * Math.max(1, A)); v.addColorStop(0, "rgba(10,4,40,0)"); v.addColorStop(1, "rgba(10,4,40,.62)"); x.globalAlpha = 1; x.fillStyle = v; x.fillRect(-X, 0, 2 * X, 1000);
}

/* ---------- вікно ---------- */
let d, cv, cap, dots, time = 0, prev = 0, raf = 0, now = -1, hold = false;
function build() {
  d = document.createElement("dialog"); d.className = "tea story"; d.setAttribute("aria-label", "Як трави стають бомбочкою");
  d.innerHTML = `<canvas aria-hidden="true"></canvas><button class="close" type="button" aria-label="Закрити">×</button><div class="tell"><p role="status"></p><i></i><div class="go"><button class="btn line" type="button">${TEKSTY.knopky.again}</button><a class="btn" href="nabir.html">${TEKSTY.knopky.order}</a></div></div>`;
  document.body.append(d); cv = d.querySelector("canvas"); x = cv.getContext("2d"); cap = d.querySelector("p"); dots = d.querySelector("i"); dots.innerHTML = "<b></b>".repeat(CAPS.length);
  d.querySelector(".close").onclick = () => d.close(); d.querySelector(".go button").onclick = () => { time = 0; play(); };
  d.addEventListener("click", e => { if (e.target === d) d.close(); }); d.addEventListener("close", () => { cancelAnimationFrame(raf); raf = 0; lib.pause(false); });
  gcv = document.createElement("canvas"); gcv.width = gcv.height = 640; G = gcv.getContext("webgl2", {alpha:true, antialias:true, premultipliedAlpha:true, preserveDrawingBuffer:true}); P = lib.painter(G); G.clearColor(0, 0, 0, 0);
  addEventListener("resize", () => { if (d.open) { size(); show(); } });
}
function size() { const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 1.6, 1240 / w), nw = Math.round(w * k), nh = Math.round(h * k); if (nw === W && nh === H) return; W = cv.width = nw; H = cv.height = nh; A = W / H; k0 = H / 1000; scenery(); }
function show() { draw(time); let k = 0; CAPS.forEach((c, i) => { if (time >= c[0]) k = i; }); if (k !== now) { now = k; cap.textContent = CAPS[k][1]; cap.classList.remove("in"); void cap.offsetWidth; cap.classList.add("in"); [...dots.children].forEach((b, i) => b.classList.toggle("on", i <= k)); } d.classList.toggle("done", time > END); }
function loop(n) { raf = 0; if (!d.open || hold) return; time += Math.max(0, Math.min((n - prev) / 1000, .05)) * (time > .6 && time < 4.3 ? .62 : 1); prev = n; show(); raf = requestAnimationFrame(loop); }
function play() { hold = false; now = -1; if (calm) { time = 16; show(); return; } prev = performance.now(); if (!raf) raf = requestAnimationFrame(loop); }
window.yourPesStory = {async art() { await core(); return {spr, bits, glow, lemon}; }, async open() { if (!d) build(); await Promise.all([sprites(), document.fonts.load("400 50px 'Bad Script'", "чебрець"), ...["red", "yellow", "blue"].map(i => P.load(i))]); if (!d.open) d.showModal(); lib.pause(true); size(); time = 0; play(); }, seek(t) { hold = true; time = t; show(); }, get time() { return time; }};
})();
