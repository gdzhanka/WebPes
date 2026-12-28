/* Спільне для магазину й кабінету: дані, картинки нових кольорів і коробок */
(() => {
const DRAFT = "yourpes-chernetka", q = new URLSearchParams(location.search);
let look = false; try { if (q.has("chernetka")) sessionStorage.chernetka = "1"; look = !!sessionStorage.chernetka && !document.documentElement.dataset.kabinet; if (look) { const d = JSON.parse(localStorage[DRAFT] || "null"); if (d) window.TEKSTY = d.data; else { look = false; delete sessionStorage.chernetka; } } } catch { look = false; }
const T = window.TEKSTY, COLS = {4:2, 6:3, 8:4, 9:3, 12:4, 15:5, 16:4, 20:5, 25:5}, OWN = [4, 6, 9];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const form = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const pcs = n => `${n} ${form(n, "бомбочка", "бомбочки", "бомбочок")}`, onpcs = n => `${n} ${form(n, "бомбочку", "бомбочки", "бомбочок")}`;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", {willReadFrequently:true})]; };
const url = c => new Promise(ok => c.toBlob(b => ok(URL.createObjectURL(b)), "image/png"));
const memo = {}, once = (k, f) => memo[k] ||= f().then(u => memo[k] = u);

/* Новий колір: синя бомбочка перефарбовується, прикраса, стрічка й сувій лишаються своїми */
const tint = (kind, hex) => once(`${kind}${hex}`, async () => {
  const im = await load(`img/${kind}-blue.webp`), [c, x] = sheet(im.width, im.height), t = rgb(hex); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const v = Math.max(a[i], a[i + 1], a[i + 2]), s = Math.max(0, a[i + 2] - a[i]) / (v || 1), k = Math.min(1, s * 1.15), l = Math.min(255, v * 1.12 + 6 * k); if (k > .04) for (let j = 0; j < 3; j++) a[i + j] = l * (1 - k + k * t[j]); }
  x.putImageData(d, 0, 0); return url(c);
});
const art = (kind, c) => c.tint ? tint(kind, c.tint) : `img/${kind}-${c.id}.webp`;

/* Нова коробка складається з частин коробки на 9: те саме світло, картон і стрічка */
const dims = n => { const w = COLS[n], h = n / w; return {cols:w, rows:h, W:w * 250 + 220, H:h * 250 + 220}; };
const box = n => OWN.includes(n) ? `img/korobka-${n}.webp` : once(`b${n}`, async () => {
  const im = await load("img/korobka-9.webp"), {cols, rows, W, H} = dims(n), [c, x] = sheet(W, H);
  const cut = k => { const l = [[0, 0, 360]]; for (let i = 1; i < k - 1; i++) l.push([360, 110 + i * 250, 250]); l.push([610, 110 + (k - 1) * 250, 360]); return l; };
  for (const [sy, dy, h] of cut(rows)) for (const [sx, dx, w] of cut(cols)) x.drawImage(im, sx, sy, w, h, dx, dy, w, h);
  return url(c);
});
const lid = n => OWN.includes(n) ? `img/kryshka-${n}.webp` : once(`l${n}`, async () => {
  const im = await load("img/kryshka-9.webp"), {W, H} = dims(n), [p, y] = sheet(970, 970), [c, x] = sheet(W, H);
  const soft = (sx, sy, w, h, e) => { const [m, z] = sheet(w, h); z.filter = `blur(${e / 2}px)`; z.fillRect(e, e, w - 2 * e, h - 2 * e); z.filter = "none"; z.globalCompositeOperation = "source-in"; z.drawImage(im, sx, sy, w, h, 0, 0, w, h); return m; };
  y.drawImage(im, 0, 0); y.drawImage(soft(640, 400, 190, 250, 12), 400, 395);              /* картон без наліпки */
  const band = (S, a, b) => [[0, 0, a, a], [a, a, b - a, S - 970 + b - a], [b, S - 970 + b, 970 - b, 970 - b]];
  for (const [sy, dy, h, dh] of band(H, 660, 900)) for (const [sx, dx, w, dw] of band(W, 640, 900)) x.drawImage(p, sx, sy, w, h, dx, dy, dw, dh);
  const k = Math.min(1.35, Math.min(W, H) / 970), s = soft(405, 400, 180, 240, 10); x.drawImage(s, W / 2 - 87 * k, Math.max(H / 2 - 114 * k, 385), 180 * k, 240 * k);
  return url(c);
});
/* Картинка для головної: відкрита коробка й така сама з бантом */
const shot = (n, colors) => once(`s${n}`, async () => {
  const [c, x] = sheet(1840, 1332), {cols, W, H} = dims(n), [b, l, ...h] = await Promise.all([box(n), lid(n), ...colors.map(q => art("zapakovana", q))].map(async u => load(await u))), k = Math.min(840 / W, 1100 / H), y = (1332 - H * k) / 2 + 30;
  x.shadowColor = "rgba(5,9,6,.6)"; x.shadowBlur = 46; x.shadowOffsetY = 30; x.drawImage(b, 60 + (840 - W * k) / 2, y, W * k, H * k); x.drawImage(l, 940 + (840 - W * k) / 2, y, W * k, H * k);
  x.shadowBlur = 8; x.shadowOffsetY = 5; x.shadowColor = "rgba(40,28,28,.4)";
  for (let i = 0; i < n; i++) { const im = h[(i % cols + Math.floor(i / cols)) % h.length], w = 340 * k; x.drawImage(im, 60 + (840 - W * k) / 2 + (110 + i % cols * 250 - 35) * k, y + (110 + Math.floor(i / cols) * 250 - 162) * k, w, w * im.height / im.width); }
  return url(c);
});
/* <img data-art="..."> отримує картинку, щойно вона готова */
const put = (img, src) => { if (typeof src === "string") img.src = src; else src.then(u => img.src = u); };
window.Vytryna = {T, DRAFT, COLS, esc, form, pcs, onpcs, rgb, art, box, lid, shot, dims, put, look};
if (look) addEventListener("DOMContentLoaded", () => { const p = document.createElement("p"); p.className = "draft"; p.innerHTML = `Це ваша чернетка, покупці її ще не бачать. <button class="quiet" type="button">Закрити перегляд</button>`; document.body.prepend(p); p.lastElementChild.onclick = () => { delete sessionStorage.chernetka; location.href = "kabinet.html"; }; });
})();
