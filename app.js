/* Смаки, кольори, коробки й ціни лежать у teksty.js, картинки до них робить vytryna.js */
const V = window.Vytryna, T = V.T, INSTAGRAM = "your.pes", {esc, pcs, onpcs} = V;
const COLORS = T.kolory.filter(c => !c.off), SIZES = T.korobky.filter(s => !s.off).map(s => ({...s, ...V.dims(s.n)})).sort((a, b) => a.n - b.n);
const FORTUNES = T.peredbachennia, $ = id => document.getElementById(id);
const title = c => c.name + (c.flavor ? `, ${c.flavor}` : "");
const pics = root => root.querySelectorAll("[data-art]").forEach(i => { const [kind, id] = i.dataset.art.split(":"); V.put(i, V.art(kind, COLORS.find(c => c.id === id))); });
const each = s => (s.price % s.n ? "приблизно " : "") + Math.round(s.price / s.n) + " грн за бомбочку";

/* Коробка: кожне гніздо 250 точок, поле довкола 110 */
const shape = (el, s) => { const {W:w, H:h} = s, u = V.box(s.n), set = u => el.style.backgroundImage = `url("${u}")`; el.style.aspectRatio = w + "/" + h; el.dataset.n = s.n;
  if (typeof u === "string") set(u); else { el.style.backgroundImage = "none"; u.then(u => +el.dataset.n === s.n && set(u)); }
  return i => `left:${(110 + i % s.cols * 250) / w * 100}%;top:${(110 + Math.floor(i / s.cols) * 250) / h * 100}%;width:${25000 / w}%`; };

/* Кошик зберігається в браузері покупця */
const Cart = {
  key:"yourpes-koshyk",
  get all() { try { const l = JSON.parse(localStorage[this.key] || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } },
  save(l) { try { localStorage[this.key] = JSON.stringify(l); } catch {} this.count(); },
  ok:i => SIZES.some(s => s.n === i.n) && Array.isArray(i.balls) && i.balls.length === i.n && i.balls.every(b => COLORS.some(c => c.id === b)) && i.qty > 0,
  add(n, balls) { const l = this.all, k = [...balls].sort().join(), same = l.find(i => i.n === n && [...i.balls].sort().join() === k); if (same) same.qty = Math.min(99, same.qty + 1); else l.push({n, balls, qty:1}); this.save(l); },
  count() { const n = this.all.filter(this.ok).reduce((a, i) => a + i.qty, 0); document.querySelectorAll("[data-cart]").forEach(b => { b.hidden = !n; b.textContent = n; }); }
};
const inside = balls => { const m = new Map(); balls.forEach(id => { const k = title(COLORS.find(c => c.id === id)); m.set(k, (m.get(k) || 0) + 1); }); return [...m]; };
Cart.count(); addEventListener("storage", () => Cart.count()); addEventListener("pageshow", () => Cart.count());

/* Бомбочки на головній */
if ($("hearts")) {
  const h = $("hearts"), num = ["", "Один", "Два", "Три", "Чотири", "П'ять", "Шість", "Сім", "Вісім", "Дев'ять", "Десять"][COLORS.length], n = COLORS.length, f = (a, b, c) => V.form(n, a, b, c);
  $("kolorySkilky").textContent = num ? `${num} ${f("колір", "кольори", "кольорів")}, ${num.toLowerCase()} ${f("смак", "смаки", "смаків")}` : "Кожен колір має свій смак";
  h.querySelectorAll("[data-heart]").forEach(el => { if (!COLORS.some(c => c.id === el.dataset.heart)) el.remove(); });
  COLORS.forEach((c, i) => {
    let el = h.querySelector(`[data-heart="${c.id}"]`);
    if (!el) { el = document.createElement("div"); el.className = "heart"; el.dataset.heart = c.id; el.innerHTML = `<div class="spray"><img src="img/kvity-${["blue", "yellow", "red"][i % 3]}.webp" width="1100" height="660" loading="lazy" alt=""><button class="bomb" type="button" data-bomb="${esc(c.id)}"><img data-art="bomb:${esc(c.id)}" width="640" height="640" alt=""></button></div><h3></h3><p></p><button class="quiet" type="button" data-melt="${esc(c.id)}">Розчинити в чайнику</button>`; }
    el.querySelector("[data-bomb]").setAttribute("aria-label", `${c.name} бомбочка: розчинити в чайнику. Стрілки обертають`);
    el.querySelector("h3").textContent = c.name; el.querySelector("p").textContent = [c.flavor, c.note].filter(Boolean).join(". "); h.append(el);
  });
  h.classList.toggle("many", n !== 3); pics(h);
}

/* Коробки на головній: ціна перемикає малюнок */
if ($("korobkyLyst")) {
  const ul = $("korobkyLyst"), shots = $("shots"), main = SIZES.some(s => s.n === 9) ? 9 : SIZES[SIZES.length - 1].n;
  ul.innerHTML = SIZES.map(s => `<li><button type="button" data-size-shot="${s.n}"><span>${pcs(s.n)}</span><b class="price">${s.price} грн<small>${each(s)}</small></b></button><a class="quiet" href="nabir.html?size=${s.n}">Зібрати цю коробку</a></li>`).join("");
  const show = n => {
    if (!shots.querySelector(`[data-shot="${n}"]`)) { const i = new Image(1840, 1332); i.dataset.shot = n; i.className = "off"; i.alt = `Відкрита коробка на ${onpcs(n)} і така сама закрита коробка з бантом`; shots.append(i); V.put(i, V.shot(n, COLORS)); }
    ul.querySelectorAll("button").forEach(q => q.setAttribute("aria-pressed", +q.dataset.sizeShot === n)); shots.querySelectorAll("img").forEach(q => q.classList.toggle("off", +q.dataset.shot !== n));
  };
  ul.onclick = e => { const b = e.target.closest("button"); if (b) show(+b.dataset.sizeShot); }; show(main);
}

/* Передбачення */
if ($("roll")) {
  let k = 0, busy = false;
  $("fortune").textContent = FORTUNES[0];
  $("unroll").onclick = () => {
    if (busy) return;
    busy = true; $("roll").classList.remove("open");
    setTimeout(() => { k = (k + 1) % FORTUNES.length; $("fortune").textContent = FORTUNES[k]; $("roll").classList.add("open"); busy = false; }, 750);
  };
}

/* Конструктор набору */
if ($("build")) {
  const wanted = +new URLSearchParams(location.search).get("size");
  let size = SIZES.find(s => s.n === wanted) || SIZES[Math.min(1, SIZES.length - 1)], balls = [], timer = 0;

  const button = (attrs, html) => `<button type="button" class="opt" ${attrs}>${html}</button>`;
  $("sizes").innerHTML = SIZES.map(s => button(`data-size="${s.n}"`, `<b>${s.n}</b><span>${pcs(s.n).split(" ")[1]}<small>${each(s)}</small></span><i>${s.price} грн</i>`)).join("");
  $("colors").innerHTML = COLORS.map((c, i) => button(`data-color="${i}"`, `<img data-art="bomb:${esc(c.id)}" alt="" width="120" height="120">${esc(c.name)}${c.flavor ? `<small>${esc(c.flavor)}</small>` : ""}`)).join(""); pics($("colors"));

  const tie = on => { $("parcel").classList.toggle("tied", on); $("box").inert = on; $("tie").textContent = on ? T.knopky.open : T.knopky.close; };
  const draw = () => {
    const left = size.n - balls.length;
    document.querySelectorAll("[data-size]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.size === size.n));
    document.querySelectorAll("[data-color]").forEach(b => b.disabled = !left);
    const at = shape($("box"), size);
    $("box").innerHTML = Array.from({length:size.n}, (_, i) => {
      const c = COLORS[balls[i]];
      return c ? `<button type="button" class="slot full" style="${at(i)}" data-remove="${i}" aria-label="Прибрати: ${esc(title(c))}" title="Натисніть, щоб прибрати"><img data-art="zapakovana:${esc(c.id)}" alt=""></button>`
               : `<button type="button" class="slot" style="${at(i)}" disabled aria-label="Порожнє місце"></button>`;
    }).join(""); pics($("box"));
    $("state").textContent = $("left").textContent = left ? `У коробці ${balls.length} з ${size.n}` : T.nabir.full;
    $("sum").innerHTML = inside(balls.map(b => COLORS[b].id)).map(([k, n]) => `<li><span>${esc(k)}</span><b>${n} шт.</b></li>`).join("")
      + `<li><span>${T.nabir.fortune}</span><b>${size.n} шт.</b></li>`;
    $("total").textContent = size.price + " грн";
    /* зібраний набір закривається кришкою зі стрічкою */
    clearTimeout(timer); tie(false); V.put($("lid"), V.lid(size.n)); $("tie").hidden = !!left; $("fill").hidden = !left;
    if (!left) timer = setTimeout(() => tie(true), 900);
    $("fill").disabled = !left; $("clear").disabled = !balls.length;
    $("add").disabled = !!left; $("add").textContent = left ? `Додайте ще ${onpcs(left)}` : "Додати в кошик";
    $("msg").textContent = "";
  };
  $("build").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.size) { size = SIZES.find(s => s.n === +d.size); balls = balls.slice(0, size.n); }
    else if (d.color) { if (balls.length < size.n) balls.push(+d.color); }
    else if (d.remove) balls.splice(+d.remove, 1);
    else if (b.id === "fill") while (balls.length < size.n) {
      const count = COLORS.map((_, c) => balls.filter(x => x === c).length);
      balls.push(count.indexOf(Math.min(...count)));
    }
    else if (b.id === "tie") { clearTimeout(timer); tie(!$("parcel").classList.contains("tied")); return; }
    else if (b.id === "clear") balls = [];
    else return;
    draw();
  });
  $("add").onclick = () => { Cart.add(size.n, balls.map(b => COLORS[b].id)); balls = []; draw(); $("msg").innerHTML = `Коробка вже в кошику. <a href="koshyk.html">Перейти до кошика</a>`; };
  draw();
}

/* Сторінка кошика */
if ($("cartItems")) {
  const render = () => {
    const all = Cart.all, l = all.filter(Cart.ok), price = i => SIZES.find(s => s.n === i.n).price * i.qty;
    if (l.length < all.length) { Cart.save(l); $("cartNote").textContent = "Дещо з вашого кошика вже не продається, тому ми це прибрали."; }
    $("cartEmpty").hidden = !!l.length; $("cartFull").hidden = !l.length;
    $("cartItems").innerHTML = l.map((i, k) => { const s = V.dims(i.n); return `<li><div class="mini" style="aspect-ratio:${s.W}/${s.H}"><img class="mbox" alt="">${i.balls.map((b, j) => `<img data-art="zapakovana:${esc(b)}" alt="" style="left:${(110 + j % s.cols * 250 - 35) / s.W * 100}%;top:${(110 + Math.floor(j / s.cols) * 250 - 162) / s.H * 100}%;width:${34000 / s.W}%">`).join("")}</div>
      <div><h2>Коробка на ${onpcs(i.n)}</h2><p>${inside(i.balls).map(([t, n]) => `${esc(t)}: ${n}`).join("<br>")}</p><button class="quiet" type="button" data-k="${k}" data-do="del">Прибрати</button></div>
      <div class="qty"><button type="button" data-k="${k}" data-do="-1" aria-label="Зменшити кількість"${i.qty < 2 ? " disabled" : ""}>−</button><b>${i.qty}</b><button type="button" data-k="${k}" data-do="1" aria-label="Збільшити кількість"${i.qty > 98 ? " disabled" : ""}>+</button></div><b class="sumi">${price(i)} грн</b></li>`; }).join("");
    pics($("cartItems")); $("cartItems").querySelectorAll(".mbox").forEach((im, k) => V.put(im, V.box(l[k].n)));
    $("cartTotal").textContent = l.reduce((a, i) => a + price(i), 0) + " грн"; $("msg").textContent = "";
    return l;
  };
  let list = render();
  $("cartItems").onclick = e => { const b = e.target.closest("[data-do]"); if (!b) return; const {k, do:d} = b.dataset; if (d === "del") list.splice(+k, 1); else list[k].qty += +d; Cart.save(list); list = render(); if (d !== "del") $("cartItems").querySelector(`[data-k="${k}"][data-do="${d}"]:enabled`)?.focus(); };
  addEventListener("storage", () => list = render());
  $("send").onclick = async () => {
    const sum = i => SIZES.find(s => s.n === i.n).price * i.qty;
    const text = `${T.nabir.hello}\n\n` + list.map((i, k) => `${k + 1}. Коробка на ${onpcs(i.n)}${i.qty > 1 ? ` × ${i.qty}` : ""}, ${sum(i)} грн\n` + inside(i.balls).map(([t, n]) => `• ${t}: ${n} шт.`).join("\n")).join("\n\n") + `\n\nРазом: ${list.reduce((a, i) => a + sum(i), 0)} грн`;
    const link = `<a href="https://ig.me/m/${INSTAGRAM}" target="_blank" rel="noopener">${esc(T.nabir.chat)}</a>`;
    try { await navigator.clipboard.writeText(text); $("msg").innerHTML = `${esc(T.nabir.copied)} ${link} ${esc(T.nabir.paste)}`; }
    catch { $("msg").innerHTML = `${link} ${esc(T.nabir.send)}<br><br>${esc(text).replace(/\n/g, "<br>")}`; }
  };
}

/* Відео грають, лише коли їх видно; без анімацій лишаються кадри */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(l => l.forEach(({target:v, isIntersecting:on}) => on ? v.play().catch(() => {}) : v.pause()), {rootMargin:"120px"});
  document.querySelectorAll("video").forEach(v => io.observe(v));
}
