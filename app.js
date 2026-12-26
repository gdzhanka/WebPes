/* ===== ТУТ МІНЯЮТЬСЯ ДАНІ МАГАЗИНУ ===== */
const INSTAGRAM = "your.pes";
const COLORS = [
  {id:"red",    name:"Червона", img:"img/bomb-red.webp"},
  {id:"yellow", name:"Жовта",   img:"img/bomb-yellow.webp"},
  {id:"blue",   name:"Синя",    img:"img/bomb-blue.webp"}
];
/* Впишіть справжні назви смаків і короткий опис */
const FLAVORS = [
  {name:"Смак 1", note:"назву додамо"},
  {name:"Смак 2", note:"назву додамо"}
];
/* price: ціна набору в гривнях, null = ще не вказана */
const SIZES = [
  {n:4, cols:2, price:null},
  {n:6, cols:3, price:null},
  {n:9, cols:3, price:null}
];
const FORTUNES = [
  "Люди не зустрічаються випадково. Випадковостей в житті немає, так само як і чудес.",
  "Ти можеш все і навіть більше!"
];

const $ = id => document.getElementById(id);
const pcs = n => n + (n < 5 ? " бомбочки" : " бомбочок");

/* Коробки на головній */
document.querySelectorAll("[data-box]").forEach(el => {
  const s = SIZES.find(s => s.n === +el.dataset.box);
  el.style.setProperty("--cols", s.cols);
  el.innerHTML = Array.from({length:s.n}, (_, i) => `<span class="slot full"><img src="${COLORS[(i + (s.cols > 2 ? Math.floor(i / 3) : 0)) % 3].img}" alt=""></span>`).join("");
});

/* Передбачення */
if ($("roll")) {
  let k = -1;
  $("unroll").onclick = () => {
    const open = $("roll").classList.toggle("open");
    if (open) { k = (k + 1) % FORTUNES.length; $("fortune").textContent = FORTUNES[k]; }
    $("unroll").textContent = open ? "Згорнути" : "Розгорнути ще одне";
  };
}

/* Конструктор набору */
if ($("build")) {
  const wanted = +new URLSearchParams(location.search).get("size");
  let size = SIZES.find(s => s.n === wanted) || SIZES[1], flavor = 0, balls = [];

  const button = (attrs, html) => `<button type="button" class="opt" ${attrs}>${html}</button>`;
  $("sizes").innerHTML = SIZES.map(s => button(`data-size="${s.n}"`, `${s.n}<small>${s.price == null ? (s.n < 5 ? "бомбочки" : "бомбочок") : s.price + " грн"}</small>`)).join("");
  $("flavors").innerHTML = FLAVORS.map((f, i) => button(`data-flavor="${i}"`, `${f.name}<small>${f.note}</small>`)).join("");
  $("colors").innerHTML = COLORS.map((c, i) => button(`data-color="${i}"`, `<img src="${c.img}" alt="" width="120">${c.name}`)).join("");

  const groups = () => {
    const m = new Map();
    balls.forEach(b => { const k = `${COLORS[b.c].name}, ${FLAVORS[b.f].name}`; m.set(k, (m.get(k) || 0) + 1); });
    return [...m];
  };
  const draw = () => {
    const left = size.n - balls.length;
    document.querySelectorAll("[data-size]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.size === size.n));
    document.querySelectorAll("[data-flavor]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.flavor === flavor));
    document.querySelectorAll("[data-color]").forEach(b => b.disabled = !left);
    $("box").style.setProperty("--cols", size.cols);
    $("box").innerHTML = Array.from({length:size.n}, (_, i) => {
      const b = balls[i];
      return b ? `<button type="button" class="slot full" data-remove="${i}" aria-label="Прибрати: ${COLORS[b.c].name}, ${FLAVORS[b.f].name}" title="Натисніть, щоб прибрати"><img src="${COLORS[b.c].img}" alt=""><b>${b.f + 1}</b></button>`
               : `<button type="button" class="slot" disabled aria-label="Порожнє місце"></button>`;
    }).join("");
    $("state").textContent = $("left").textContent = left ? `У коробці ${balls.length} з ${size.n}` : "Набір зібрано!";
    $("sum").innerHTML = groups().map(([k, n]) => `<li><span>${k}</span><b>${n} шт.</b></li>`).join("")
      + `<li><span>Передбачення</span><b>${size.n} шт.</b></li>`
      + `<li><span>Ціна</span><b>${size.price == null ? "підтвердимо в чаті" : size.price + " грн"}</b></li>`;
    $("fill").disabled = !left; $("clear").disabled = !balls.length;
    $("send").disabled = !!left;
    $("msg").textContent = "";
  };
  $("build").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.size) { size = SIZES.find(s => s.n === +d.size); balls = balls.slice(0, size.n); }
    else if (d.flavor) flavor = +d.flavor;
    else if (d.color) { if (balls.length < size.n) balls.push({c:+d.color, f:flavor}); }
    else if (d.remove) balls.splice(+d.remove, 1);
    else if (b.id === "fill") while (balls.length < size.n) {
      const count = COLORS.map((_, c) => balls.filter(x => x.c === c).length);
      balls.push({c:count.indexOf(Math.min(...count)), f:flavor});
    }
    else if (b.id === "clear") balls = [];
    else return;
    draw();
  });
  $("send").onclick = async () => {
    const text = `Вітаю! Хочу замовити набір, ${pcs(size.n)}:\n` + groups().map(([k, n]) => `• ${k}: ${n} шт.`).join("\n");
    const link = `<a href="https://ig.me/m/${INSTAGRAM}" target="_blank" rel="noopener">Відкрийте чат в Instagram</a>`;
    try { await navigator.clipboard.writeText(text); $("msg").innerHTML = `Скопійовано! ${link} і вставте замовлення в повідомлення.`; }
    catch { $("msg").innerHTML = `${link} і надішліть нам цей текст:<br><br>${text.replace(/\n/g, "<br>")}`; }
  };
  draw();
}
