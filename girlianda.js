/* Гірлянда: стільки бомбочок, скільки в обраній коробці. Їх можна штовхати й розгойдувати */
(() => {
const root = document.getElementById("shots"); if (!root) return;
const lib = window.yourPes3D, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = 6.2832, cv = document.createElement("canvas"), x = cv.getContext("2d");
cv.setAttribute("aria-hidden", "true"); root.append(cv);
const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; Promise.resolve(src).then(u => i.src = u, no); });
/* справжнє 3D-серце малюється на окремому полотні й переноситься сюди */
const S = 400, gem = document.createElement("canvas"); gem.width = gem.height = S; let gl = null, paint = null;
try { gl = lib && gem.getContext("webgl2", {alpha:true, antialias:true, premultipliedAlpha:true, preserveDrawingBuffer:true}); if (gl) { paint = lib.painter(gl); gl.clearColor(0, 0, 0, 0); } } catch { paint = null; }
const HUE = {red:"255,46,34", yellow:"255,186,40", blue:"40,128,255"}, hue = c => c.tint ? Vytryna.rgb(c.tint).map(v => Math.round(v * 255)).join() : HUE[c.id] || "255,200,140";
let W = 0, H = 0, D = 1, set = [], gone = [], bow, roll, flat = {}, dark = {}, ready = false, on = false, raf = 0, last = 0, T = 0, held = null, mouse = null;

const sag = u => H * .035 + Math.min(H * .13, 62) * (1 - Math.pow(u * 2 - 1, 2));
function build(n) {
  const wide = W > 760, cols = wide ? Math.min(n, 9) : n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols), top = sag(.5), room = H - top - 14, pitch = W / cols;
  const d = wide && rows === 1 ? Math.min(pitch * 1.22, H * .40, 236) : Math.min(pitch * .97, room / (rows * .90 + .34), 220), out = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols), u = (c + .5) / cols * (wide ? .94 : .96) + (wide ? .03 : .02), wave = [.30, .78, .12, .60, .95, .22, .70, .05, .50][(c * (cols === 3 ? 2 : 1)) % 9];
    const slack = wide && rows === 1 ? (H - 22 - sag(u) - d) * (n < 6 ? .25 + wave * .7 : wave) : Math.max(0, room - (rows - 1) * d * .90 - d * 1.06) * (c % 2 ? 1 : .35);
    out.push({c:COLORS[(c + r * (cols === 3 ? 2 : 1)) % COLORS.length], up:r ? out[i - cols] : null, u, d, L:r ? d * .90 : Math.max(d * .56, slack + d * .5), k:0, wait:.05 * c + .12 * r, x:u * W, y:-d, px:u * W, py:-d, ry:(i * 1.7) % 1 - .5, vy:(i % 2 ? 1 : -1) * (3 + i % 3), a:0, ph:i * 1.3});
  }
  return out;
}
function choose(n) { if (!ready || !W) return; for (const b of set) if (!calm) { b.px = b.x - (Math.random() - .5) * 5; b.py = b.y + 2; gone.push(b); } set = build(n); held = null; if (calm) { set.forEach(b => b.k = 1); for (let i = 0; i < 400; i++) move(1 / 60); draw(); } else wake(); }
function size() { const w = root.clientWidth, h = root.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (w === W && h === H && d === D) return; W = w; H = h; D = d; cv.width = w * d; cv.height = h * d; gone = []; set = []; choose(+root.dataset.n || 9); }

function move(dt) {
  T += dt; const g = 1500, wind = W < 760 ? 0 : calm ? 0 : Math.sin(T * .7) * 16 + Math.sin(T * 1.9) * 8;
  for (const b of set) {
    b.wait -= dt; if (b.wait > 0) continue; b.k += (1 - b.k) * (1 - Math.exp(-dt * 5));
    if (b === held) continue;
    const f = Math.exp(-dt * .55), nx = b.x + (b.x - b.px) * f + (wind + Math.sin(T * 1.1 + b.ph) * 16) * dt * dt, ny = b.y + (b.y - b.py) * f + g * dt * dt; b.px = b.x; b.py = b.y; b.x = nx; b.y = ny;
  }
  if (held && mouse) { held.px = held.x; held.py = held.y; held.x += (mouse.x - held.x) * .35; held.y += (mouse.y - held.y) * .35; }
  for (let q = 0; q < 6; q++) {
    for (const b of set) {
      const ax = b.up ? b.up.x : b.u * W, ay = b.up ? b.up.y : sag(b.u), dx = b.x - ax, dy = b.y - ay, l = Math.hypot(dx, dy) || 1, L = b.L * b.k + 1, e = (l - L) / l; if (l < L && !b.up) { if (b.wait > 0) continue; }
      if (b.up) { const m = b.up === held ? 1 : b === held ? 0 : .5; b.x -= dx * e * m; b.y -= dy * e * m; b.up.x += dx * e * (1 - m); b.up.y += dy * e * (1 - m); } else { b.x -= dx * e; b.y -= dy * e; }
    }
    for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) {            /* сусідні бомбочки відштовхуються */
      const a = set[i], b = set[j]; if (a.up === b || b.up === a || a.k < .9 || b.k < .9) continue; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, m = (a.d + b.d) * .37; if (l >= m) continue;
      const s = (m - l) / l * .5; if (a !== held) { a.x -= dx * s; a.y -= dy * s; } if (b !== held) { b.x += dx * s; b.y += dy * s; } if (!q) { a.vy -= dx / l * .5; b.vy += dx / l * .5; }
    }
  }
  for (const b of set) if (b !== held) b.x = Math.max(b.d * .43, Math.min(W - b.d * .43, b.x));
  for (const b of set) { const ax = b.up ? b.up.x : b.u * W, ay = b.up ? b.up.y : sag(b.u), t = Math.atan2(ax - b.x, b.y - ay); b.a += (t - b.a) * Math.min(1, dt * 14); b.vy += (-b.ry * 5 + Math.sin(T * .8 + b.ph) * 2) * dt; b.vy *= Math.exp(-dt * .75); b.ry += b.vy * dt; }
  for (const b of gone) { const nx = 2 * b.x - b.px, ny = 2 * b.y - b.py + 2400 * dt * dt; b.px = b.x; b.py = b.y; b.x = nx; b.y = ny; b.ry += b.vy * dt; b.a += dt * (b.ph % 2 - 1); }
  gone = gone.filter(b => b.y < H + b.d);
}

const path = f => { x.beginPath(); for (let i = -1; i <= 41; i++) x[i < 0 ? "moveTo" : "lineTo"](i / 40 * W, sag(i / 40) + f(i / 40)); };
function string(b) {
  const ax = b.up ? b.up.x - Math.sin(b.up.a) * b.up.d * .40 : b.u * W, ay = b.up ? b.up.y + Math.cos(b.up.a) * b.up.d * .40 : sag(b.u), bx = b.x + Math.sin(b.a) * b.d * .38, by = b.y - Math.cos(b.a) * b.d * .38;
  const w = Math.max(2.4, b.d * .020), g = x.createLinearGradient(ax - w, 0, ax + w, 0); g.addColorStop(0, "#5a0b14"); g.addColorStop(.45, "#cf4450"); g.addColorStop(1, "#6a0f19");
  x.strokeStyle = g; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
}
function heart(b, loose) {
  const d = b.d; x.save(); x.translate(b.x, b.y); x.rotate(b.a);
  if (paint && b.c.ok) { gl.viewport(0, 0, S, S); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); paint.draw(b.c.id, {ry:b.ry, rx:.12 + Math.sin(T * .6 + b.ph) * .06, off:[0, .0], size:.86}); x.drawImage(gem, -d / 2, -d / 2, d, d); }
  else x.drawImage(flat[b.c.id], -d * .46, -d * .46, d * .92, d * .92);
  const w = d * .46, h = w * bow.height / bow.width, s = d * .40, sw = s * roll.width / roll.height;
  x.translate(0, -d * .37); x.save(); x.rotate(-b.a * .7 - .1 + Math.sin(T * 1.3 + b.ph) * .03); x.drawImage(roll, -sw * .78 + d * .02, -s * .22, sw, s); x.restore();
  x.drawImage(bow, -w * .465, -h * .60, w, h); x.restore();
}
function draw() {
  x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
  const fl = calm ? .8 : .78 + .12 * Math.sin(T * 5.1) * Math.sin(T * 2.3) + .06 * Math.sin(T * 11), lx = W * .68, ly = H * 1.05;
  /* тіні на стіні й кольорове світло, що проходить крізь бомбочку */
  for (const b of set) { const sx = b.x + (b.x - lx) * .055 + Math.sin(T * 5) * .6, sy = b.y + (b.y - ly) * .06 + 10, q = b.d * 1.42; x.save(); x.globalAlpha = .50 * fl; x.translate(sx, sy); x.rotate(b.a); x.drawImage(dark[b.c.id], -q / 2, -q / 2, q, q); x.restore();
    x.save(); x.globalCompositeOperation = "lighter"; const r = b.d * .82, g = x.createRadialGradient(sx, sy, 0, sx, sy, r), h = hue(b.c); g.addColorStop(0, `rgba(${h},${.26 * fl})`); g.addColorStop(.55, `rgba(${h},${.12 * fl})`); g.addColorStop(1, `rgba(${h},0)`); x.fillStyle = g; x.fillRect(sx - r, sy - r, r * 2, r * 2); x.restore(); }
  /* атласна стрічка */
  const w = Math.max(9, Math.min(16, W * .012)); x.lineCap = "butt"; x.save(); x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 12 * D; x.shadowOffsetY = 12 * D; x.strokeStyle = "#5d0c16"; x.lineWidth = w; path(() => 0); x.stroke(); x.restore();
  const g = x.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 2 ? "#a3202d" : i % 4 ? "#7c1420" : "#d25560"); x.strokeStyle = g; x.lineWidth = w * .62; path(() => -w * .06); x.stroke(); x.strokeStyle = "rgba(255,190,170,.25)"; x.lineWidth = 1; path(() => -w * .36); x.stroke();
  for (const b of set) string(b); for (const b of gone) heart(b); for (const b of set) heart(b);
}
function loop(t) { raf = 0; if (!on || document.hidden) return; let dt = Math.min(.05, (t - last) / 1000); last = t; while (dt > 0) { move(Math.min(dt, 1 / 90)); dt -= 1 / 90; } draw(); raf = requestAnimationFrame(loop); }
function wake() { if (on && ready && !raf && !calm) { last = performance.now(); raf = requestAnimationFrame(loop); } }

const at = e => { const r = cv.getBoundingClientRect(); return {x:e.clientX - r.left, y:e.clientY - r.top}; }, near = p => set.find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.d * .46);
cv.addEventListener("pointerdown", e => { if (calm) return; mouse = at(e); held = near(mouse) || null; if (held) { held.vy += (mouse.x - held.x) / held.d * 14 || 4; try { cv.setPointerCapture(e.pointerId); } catch {} } });
cv.addEventListener("pointermove", e => { if (calm) return; const p = at(e); if (!held && mouse) { const b = near(p), dx = p.x - mouse.x; if (b) { b.px -= Math.max(-3, Math.min(3, dx * .10)); b.vy += Math.max(-1.5, Math.min(1.5, dx * .05)); } cv.style.cursor = b ? "grab" : ""; } mouse = p; });
for (const k of ["pointerup", "pointercancel", "pointerleave"]) cv.addEventListener(k, () => { held = null; if (k !== "pointerup") mouse = null; });
let sy = scrollY; addEventListener("scroll", () => { const d = Math.max(-40, Math.min(40, scrollY - sy)); sy = scrollY; if (on) for (const b of set) if (!b.up) b.px += d * .012 * (b.ph % 2 > 1 ? 1 : -1); }, {passive:true});
new IntersectionObserver(l => { on = l[l.length - 1].isIntersecting; if (on && !set.length) size(); wake(); }, {rootMargin:"60px"}).observe(root);
new ResizeObserver(() => ready && size()).observe(root); document.addEventListener("visibilitychange", wake); document.addEventListener("korobka", e => choose(e.detail));

Promise.all([pic("img/bantyk.webp"), pic("img/suvii.webp"), ...COLORS.map(async c => {
  const i = flat[c.id] = await pic(Vytryna.art("bomb", c)), k = dark[c.id] = document.createElement("canvas"), z = k.getContext("2d"); k.width = k.height = 220; z.filter = "blur(9px)"; z.drawImage(i, 36, 36, 148, 148); z.filter = "none"; z.globalCompositeOperation = "source-in"; z.fillStyle = "#050302"; z.fillRect(0, 0, 220, 220);
  if (paint) await paint.load(c.id).then(() => c.ok = true, () => {});
})]).then(([a, b]) => { bow = a; roll = b; ready = true; size(); wake(); }).catch(e => console.warn("Гірлянда недоступна:", e));
window.yourPesGarland = {info:() => ({set:set.map(b => [b.c.id, Math.round(b.x), Math.round(b.y), Math.round(b.d)]), W, H, on})};
})();
