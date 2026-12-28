/* Кабінет: усе змінюється в чернетці, а публікація йде в GitHub лише з ключем власниці сайту */
(() => {
const API = "https://api.github.com/repos/gdzhanka/WebPes/contents/teksty.js", KEY = "yourpes-klyuch";
const V = window.Vytryna, $ = id => document.getElementById(id), copy = o => JSON.parse(JSON.stringify(o)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let base = copy(V.T), T = copy(base), key = "";
const say = (t, bad) => { $("say").textContent = t; $("say").classList.toggle("bad", !!bad); };
const store = () => { try { if (same(T, base)) delete localStorage[V.DRAFT]; else localStorage[V.DRAFT] = JSON.stringify({base, data:T}); } catch {} };
const state = () => { const d = !same(T, base); $("reset").hidden = !d; $("publish").disabled = !d; say(d ? "Є зміни, які покупці ще не бачать." : "Усе збережено, змін немає."); };
const touch = () => { store(); state(); };
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const field = (label, val, set, o = {}) => { const i = document.createElement(o.long ? "textarea" : "input"); if (o.long) i.rows = 2; else i.type = o.type || "text"; if (o.type === "number") { i.min = 1; i.max = 99999; i.inputMode = "numeric"; } if (o.hint) i.placeholder = o.hint; i.maxLength = o.long ? 220 : 60; i.value = val ?? ""; i.addEventListener("input", () => { set(o.type === "number" ? Math.round(+i.value) || 0 : i.value); i.classList.remove("bad"); touch(); }); return el("label", "fld", el("span", "", label), i); };
const check = (o, card) => { const i = document.createElement("input"); i.type = "checkbox"; i.checked = !o.off; i.onchange = () => { if (i.checked) delete o.off; else o.off = true; card.classList.toggle("off", !!o.off); touch(); }; return el("label", "chk", i, "У продажу"); };
const kill = (list, o, what) => { const b = el("button", "quiet", "Видалити"); b.type = "button"; b.setAttribute("aria-label", `Видалити: ${what}`); b.onclick = () => { if (confirm(`Видалити «${what}»?`)) { list.splice(list.indexOf(o), 1); draw(); touch(); } }; return b; };
function draw() {
  $("kolory").replaceChildren(...T.kolory.map(c => {
    const im = new Image(120, 120), card = el("div", `card${c.off ? " off" : ""}`); im.alt = ""; V.put(im, V.art("bomb", c));
    const box = el("div", "in", field("Назва кольору", c.name, v => c.name = v, {hint:"Фіолетова"}), field("Смак", c.flavor, v => c.flavor = v, {hint:"Лаванда й чорниця"}), field("Що всередині", c.note, v => c.note = v, {hint:"Лаванда та ягоди"})), act = el("div", "act", check(c, card));
    if (c.tint) { const f = field("Колір", c.tint, v => c.tint = v, {type:"color"}); let t; f.lastChild.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => V.put(im, V.art("bomb", c)), 120); }); box.append(f); act.append(kill(T.kolory, c, c.name || "Нова бомбочка")); }
    card.append(im, box, act); return card;
  }));
  $("korobky").replaceChildren(...T.korobky.sort((a, b) => a.n - b.n).map(s => {
    const im = new Image(120, 120), card = el("div", `card${s.off ? " off" : ""}`), sel = document.createElement("select"); im.alt = ""; V.put(im, V.lid(s.n));
    Object.keys(V.COLS).map(Number).filter(n => n === s.n || !T.korobky.some(k => k.n === n)).forEach(n => sel.add(new Option(V.onpcs(n), n, false, n === s.n))); sel.onchange = () => { s.n = +sel.value; draw(); touch(); };
    const act = el("div", "act", check(s, card)); if (T.korobky.length > 1) act.append(kill(T.korobky, s, `Коробка на ${V.onpcs(s.n)}`));
    card.append(im, el("div", "in", el("label", "fld", el("span", "", "На скільки"), sel), field("Ціна, грн", s.price || "", v => s.price = v, {type:"number"})), act); return card;
  }));
  $("addBox").hidden = T.korobky.length >= Object.keys(V.COLS).length;
  $("fort").replaceChildren(...T.peredbachennia.map((f, i) => { const r = el("div", "line1", field(`Передбачення ${i + 1}`, f, v => T.peredbachennia[i] = v, {long:1})); if (T.peredbachennia.length > 1) { const b = el("button", "quiet", "Видалити"); b.type = "button"; b.setAttribute("aria-label", `Видалити передбачення ${i + 1}`); b.onclick = () => { T.peredbachennia.splice(i, 1); draw(); touch(); }; r.append(b); } return r; }));
}
const focus = (box, s) => { const l = $(box).querySelectorAll(s); l[l.length - 1]?.focus(); };
$("addColor").onclick = () => { T.kolory.push({id:"c" + Date.now().toString(36), name:"", flavor:"", note:"", tint:["#7b3fa8", "#2f8f4e", "#d9568a", "#e0762b"][(T.kolory.length + 1) % 4]}); draw(); touch(); $("kolory").lastElementChild.querySelector("input").focus(); };
$("addBox").onclick = () => { const n = [12, 16, 8, 15, 20, 25, 4, 6, 9].find(n => !T.korobky.some(k => k.n === n)); T.korobky.push({n, price:0}); draw(); touch(); const i = [...$("korobky").querySelectorAll(".card")][T.korobky.findIndex(k => k.n === n)].querySelector("input[type=number]"); i.focus(); };
$("addFort").onclick = () => { T.peredbachennia.push(""); draw(); touch(); focus("fort", "textarea"); };
/* перевірка перед переглядом і публікацією */
function valid() {
  T.kolory.forEach(c => ["name", "flavor", "note"].forEach(k => c[k] = (c[k] || "").trim())); T.peredbachennia = T.peredbachennia.map(s => s.trim());
  const no = (m, box, i, s) => { const e = $(box).children[i]?.querySelector(s); say(m, 1); if (e) { e.classList.add("bad"); e.focus(); } return false; };
  let i = T.kolory.findIndex(c => !c.name); if (i > -1) return no("Впишіть назву кольору.", "kolory", i, "input");
  i = T.korobky.findIndex(s => !(s.price > 0)); if (i > -1) return no("Впишіть ціну коробки.", "korobky", i, "input[type=number]");
  i = T.peredbachennia.findIndex(s => !s); if (i > -1) return no("Впишіть передбачення або видаліть порожнє.", "fort", i, "textarea");
  if (T.kolory.every(c => c.off)) return no("Залиште в продажу хоча б одну бомбочку."); if (T.korobky.every(c => c.off)) return no("Залиште в продажу хоча б одну коробку.");
  store(); return true;
}
$("look").onclick = () => { if (valid()) { state(); open(same(T, base) ? "index.html" : "index.html?chernetka", "_blank"); } };
$("reset").onclick = () => { if (confirm("Скинути всі незбережені зміни?")) { T = copy(base); draw(); touch(); } };

/* GitHub */
const HEAD = "/* Смаки, кольори, коробки, ціни й передбачення. Змінюються в кабінеті: kabinet.html */\nwindow.TEKSTY = ";
const pack = o => btoa(Array.from(new TextEncoder().encode(HEAD + JSON.stringify(o, null, 2) + ";\n"), b => String.fromCharCode(b)).join(""));
const unpack = s => { const t = new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0))); return JSON.parse(t.slice(t.indexOf("window.TEKSTY =") + 15).trim().replace(/;$/, "")); };
const git = async (k, o = {}) => { let r; try { r = await fetch(API + (o.method ? "" : "?ref=main"), {...o, cache:"no-store", headers:{Authorization:`Bearer ${k}`, Accept:"application/vnd.github+json", "X-GitHub-Api-Version":"2022-11-28"}}); } catch { throw Error("Немає зв'язку з GitHub. Перевірте інтернет."); }
  if (r.status === 401) throw Error("Ключ не підходить або його термін закінчився."); if (r.status === 403) throw Error("Ключу бракує дозволу Contents: Read and write."); if (r.status === 404) throw Error("Ключ не бачить WebPes, або нову версію сайту ще не опубліковано."); if (r.status === 409 || r.status === 422) throw Error("Сайт щойно змінився. Оновіть сторінку й спробуйте ще раз."); if (!r.ok) throw Error(`GitHub не прийняв запит (${r.status}).`); return r.json(); };
const on = v => { $("keyOff").hidden = v; $("keyOn").hidden = !v; };
async function connect(k) {
  const r = await git(k), fresh = unpack(r.content), clean = same(T, base); key = k; on(true);
  if (!same(fresh, base)) { if (clean) { base = fresh; T = copy(base); draw(); } else if (confirm("На сайті вже новіші дані, ніж у вашій чернетці. Взяти їх? Чернетка зникне.")) { base = fresh; T = copy(base); draw(); } else base = fresh; }
  touch();
}
$("login").onclick = async () => { const k = $("key").value.trim(); if (!k) { $("keyMsg").textContent = "Вставте ключ."; return; } $("login").disabled = true; $("keyMsg").textContent = "Перевіряю ключ…"; try { await connect(k); (($("keep").checked) ? localStorage : sessionStorage).setItem(KEY, k); $("key").value = ""; $("keyMsg").textContent = ""; } catch (e) { $("keyMsg").textContent = e.message; } $("login").disabled = false; };
$("logout").onclick = () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); key = ""; on(false); };
$("publish").onclick = async () => {
  if (!valid()) return; if (!key) { say("Спершу під'єднайте ключ.", 1); $("keybox").scrollIntoView(); $("key").focus({preventScroll:true}); return; }
  if (!confirm("Опублікувати зміни? Їх побачать усі покупці.")) return;
  $("publish").disabled = true; say("Публікую…"); const sent = copy(T);
  try { const r = await git(key); if (!same(unpack(r.content), base)) throw Error("На сайті вже новіші дані. Оновіть сторінку, щоб їх побачити."); await git(key, {method:"PUT", body:JSON.stringify({message:"Update shop data from the owner page", content:pack(sent), sha:r.sha, branch:"main"})}); base = sent; touch(); if (same(T, base)) say("Опубліковано. На сайті зміни з'являться за кілька хвилин."); }
  catch (e) { say(e.message, 1); $("publish").disabled = false; }
};
let had = false; try { const d = JSON.parse(localStorage[V.DRAFT] || "null"); if (d?.data?.kolory && d.data.korobky && d.data.peredbachennia) { T = d.data; had = !same(T, base); } } catch {}
draw(); state(); if (had) say("Відкрито вашу чернетку. Покупці її ще не бачать.");
const saved = localStorage.getItem(KEY) || sessionStorage.getItem(KEY); if (saved) connect(saved).catch(e => { $("keyMsg").textContent = e.message; });
})();
