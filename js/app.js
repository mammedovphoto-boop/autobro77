(function () {
  const $ = i => document.getElementById(i), C = window.CFG, M = window.MAP, K = window.CARS, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const root = document.documentElement; let live = root.classList.contains("live"); const nf = n => Math.round(n).toLocaleString("ru-RU"), rub = n => nf(n) + " ₽", num = s => +String(s).replace(/[^\d.,]/g, "").replace(",", ".") || 0;
  const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c, k1 = n => Math.round(n / 1000) * 1000;
  const MON = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"], MIN = ["январе", "феврале", "марте", "апреле", "мае", "июне", "июле", "августе", "сентябре", "октябре", "ноябре", "декабре"], cap = s => s[0].toUpperCase() + s.slice(1);
  const WA = !C.api && !!C.contacts.whatsapp, SEND = WA ? "Отправить в WhatsApp" : "Получить точный расчёт";
  let goal = () => { };
  const LARS = 235, now = new Date(), rates = Object.assign({}, C.rates), GRP = { "Кроссовер": "suv", "Внедорожник": "suv", "Седан": "sedan", "Хэтчбек": "hatch", "Универсал": "hatch", "Минивэн": "van" };
  const cities = Object.keys(M.pts).filter(n => M.pts[n].km >= 0).sort((a, b) => a === "Москва" ? -1 : b === "Москва" ? 1 : a.localeCompare(b, "ru"));
  const store = { get() { try { return JSON.parse(localStorage.getItem("bro77v2") || "{}"); } catch { return {}; } }, set(v) { try { localStorage.setItem("bro77v2", JSON.stringify(v)); } catch { } } };
  const opt = (sel, v, t) => { const o = document.createElement("option"); o.value = v; o.textContent = t == null ? v : t; sel.appendChild(o); };
  const burger = $("burger"), menu = o => { document.body.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); document.body.style.overflow = o ? "hidden" : ""; };
  burger.onclick = () => menu(!document.body.classList.contains("open")); $("sheet").onclick = e => { if (e.target.closest("a")) menu(false); }; addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
  const go = id => $(id).scrollIntoView({ behavior: live ? "smooth" : "auto", block: "start" });

  /* ---------- живые фото ---------- */
  const still = () => { live = false; root.classList.remove("live"); }, film = $("path"), arts = [...film.querySelectorAll("article")], rail = [...document.querySelectorAll("#rail li")];
  const SEG = [["h", .7], ["m", 1], ["h", .7], ["m", 1], ["h", .7], ["m", 1], ["h", .8]], SUM = SEG.reduce((a, s) => a + s[1], 0), ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, holds = []; { let p = 0; SEG.forEach(s => { if (s[0] === "h") holds.push([p, p + s[1]]); p += s[1]; }); }
  let hero = live && DEPTH($("heroview"), ["market"], { market: { d: [.5, .54], m: [.5, .3] } }); if (live && !hero) still(); if (hero) hero.onfail = still;
  let fv = null, seenHero = true, seenFilm = false, u = 0, last = performance.now(), on = -1, slow = .016, calm = 4000, q = 1;
  if (live) {
    const make = () => { if (fv) return; fv = DEPTH($("filmview"), ["check", "load", "lars", "city"], { lars: { d: [.5, .6], m: [.5, .6] }, check: { d: [.5, .6], m: [.5, .42] }, load: { d: [.5, .58], m: [.5, .5] }, city: { d: [.5, .56], m: [.5, .5] } }); if (!fv) still(); else fv.onfail = still; };
    new IntersectionObserver(e => { if (e[0].isIntersecting) make(); }, { rootMargin: "140% 0px" }).observe(film); new IntersectionObserver(e => seenFilm = e[0].isIntersecting).observe(film); new IntersectionObserver(e => seenHero = e[0].isIntersecting).observe($("top"));
    const bar = () => $("bar").offsetHeight, span = () => film.offsetHeight - (innerHeight - bar()), yOf = i => film.offsetTop - bar() + (holds[i][0] + holds[i][1]) / 2 / SUM * span();
    const snaps = holds.map(() => { const d = document.createElement("i"); d.className = "snap"; film.appendChild(d); return d; }), place = () => snaps.forEach((d, i) => { d.style.top = yOf(i) - film.offsetTop + bar() + "px"; });
    place(); addEventListener("resize", place); rail.forEach((l, i) => l.firstChild.onclick = () => scrollTo({ top: yOf(i), behavior: "smooth" }));
    const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
    const frame = ts => {
      if (!live) return; const dt = Math.min(.05, (ts - last) / 1000), t = ts / 1000; last = ts; requestAnimationFrame(frame);
      /* слабое устройство: снижаем чёткость картинки, а не плавность */ slow = slow * .95 + dt * .05; if (slow > .03 && ts > calm && hero && seenHero) { hero = null; $("heroview").classList.remove("on"); calm = ts + 1500; slow = .016; } else if (slow > .03 && ts > calm && q > .65) { q -= .2; calm = ts + 1500; slow = .016; [hero, fv].forEach(v => v && v.size(q)); }
      if (seenHero && hero) { const y = cl(scrollY / innerHeight); hero.draw(0, 0, 0, .1 + .035 * Math.sin(t * .16 - 1.2) + y * .22, 0, t); }
      if (!seenFilm) return; const r = film.getBoundingClientRect(), target = cl((bar() - r.top) / Math.max(1, span())) * SUM; u += (target - u) * (1 - Math.exp(-dt * 7)); if (Math.abs(target - u) < .0004) u = target;
      let p = 0, i = 0, k = 0, hold = 0; for (const [ty, l] of SEG) { if (u <= p + l || p + l >= SUM - .001) { if (ty === "m") { i--; k = ease(cl((u - p) / l)); } else hold = cl((u - p) / l); break; } if (ty === "h") i++; p += l; } i = cl(i, 0, 3); const j = Math.min(3, i + 1);
      if (fv) fv.draw(i, j, k, k ? .1 + k * .55 : .03 + hold * .07, k ? .03 * k : 0, t);
      arts.forEach((a, n) => { const [x, y] = holds[n], o = (n ? sm(x - .16, x + .06, u) : 1) * (n === 3 ? 1 : 1 - sm(y - .04, y + .16, u)); a.style.visibility = o < .02 ? "hidden" : "visible"; [...a.children].slice(1).forEach((e, q) => { const w = cl(o * 1.4 - q * .3); e.style.opacity = w; e.style.transform = `translateY(${(1 - w) * 26}px)`; }); });
      $("rail-i").style.transform = `scaleX(${cl((i + k + hold * .25 + (k ? .25 * (1 - k) : 0) + .02) / 3.25)})`; const s = Math.round(i + k); if (s !== on) { on = s; rail.forEach((l, n) => l.classList.toggle("on", n === s)); }
    }; requestAnimationFrame(frame);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".order h2,.head>*,.safe-g>div,.safe ol li,.law>div,.r-more>*,.faq h2,.faq details,.tr-top>*,.t-res,.big,.f-row>*").forEach(e => { e.classList.add("rise"); e.style.setProperty("--d", Math.min(.4, [...e.parentNode.children].indexOf(e) * .07) + "s"); io.observe(e); });
  }

  /* ---------- поля и шаги ---------- */
  const F = { name: $("i-name"), month: $("i-month"), year: $("i-year"), cc: $("i-cc"), hp: $("i-hp"), price: $("i-price"), from: $("i-from"), city: $("i-city"), when: $("i-when"), second: $("i-second") }, radio = n => document.querySelector(`[name=${n}]:checked`).value, fuel = () => radio("fuel"), citizen = () => radio("cit") === "other" ? "other" : "ru";
  MON.forEach((m, i) => opt(F.month, i, cap(m))); for (let y = now.getFullYear(); y > now.getFullYear() - 16; y--) opt(F.year, y);
  for (let i = 0; i < 7; i++) { const d = new Date(now.getFullYear(), now.getMonth() + i, 1); opt(F.when, d.getFullYear() + "-" + d.getMonth(), cap(MON[d.getMonth()]) + " " + d.getFullYear()); } F.when.selectedIndex = 1;
  cities.forEach(c => { opt(F.city, c); opt($("q-city"), c); }); K.forEach(c => opt($("q-car"), c.i, c.name)); opt($("q-car"), "", "Другая модель");
  const saved = store.get(); let car = K[saved.car] || K[3], res = null, chk = null, cur = 0;
  /* список моделей: не больше шести строк, выбранная видна всегда */
  const linkMode = () => radio("mode") === "link", linkOk = () => /^https?:\/\/[^\s/]+\.[^\s]{2,}$/i.test($("i-link").value.trim()); let keep = null, need = "";
  let org = "", wide = false; const inGrp = () => K.filter(c => GRP[c.body] === radio("grp"));
  const customs = c => { if (!res) return ""; const r = CALC.calc(Object.assign({}, res.q, { cc: c.cc, hp: c.hp, fuel: "ice" })); return r.ets == null || r.util == null || r.fee == null ? "уточним" : "~" + rub(k1(r.ets + r.util + r.fee)); };
  const models = () => {
    const max = innerWidth < 621 ? 4 : 6, all = inGrp(), O = [...new Set(all.map(c => c.origin))]; if (!O.includes(org)) org = "";
    $("orgs").hidden = O.length < 2; $("orgs").innerHTML = ["", ...O].map(o => `<button type="button" data-o="${o}" aria-pressed="${o === org}">${o || "Все"}</button>`).join("");
    const L = all.filter(c => !org || c.origin === org), cut = !wide && L.length > max + 1, V = cut ? L.slice(0, max) : L; if (cut && car && L.includes(car) && !V.includes(car)) V[max - 1] = car;
    $("models").innerHTML = V.map(c => `<button type="button" data-i="${c.i}" aria-pressed="${c === car}"><span>${c.name}</span><span>${c.hp} л.с.</span><span>${customs(c)}</span></button>`).join("") + `<div class="rows-f">${cut ? `<button type="button" data-more>Ещё ${L.length - max} ${plural(L.length - max, "модель", "модели", "моделей")}</button>` : ""}<button type="button" data-i="" aria-pressed="${!car}">Вписать свою</button></div>`; $("own").hidden = !!car || linkMode();
  };
  $("orgs").onclick = e => { const b = e.target.closest("button"); if (!b) return; org = b.dataset.o; wide = false; models(); $("orgs").querySelector("[aria-pressed=true]").focus({ preventScroll: true }); };
  const pick = c => { car = c; if (c) { if (org && c.origin !== org) org = ""; if (c.price) F.price.value = nf(c.price); F.name.value = c.name; F.cc.value = c.cc; F.hp.value = c.hp; document.querySelector("[name=fuel][value=ice]").checked = true; document.querySelector(`[name=grp][value=${GRP[c.body]}]`).checked = true; } else F.name.value = ""; $("q-car").value = c ? c.i : ""; models(); };
  pick(car); F.month.value = now.getMonth(); F.year.value = now.getFullYear() - 4; F.price.value = nf(saved.price || 15000); F.city.value = cities.includes(saved.city) ? saved.city : "Москва";
  $("bodies").addEventListener("change", () => { org = ""; wide = false; pick(inGrp()[0]); sync(); });
  $("models").onclick = e => { const b = e.target.closest("button"); if (!b) return; if ("more" in b.dataset) { const n = $("models").children.length - 1; wide = true; models(); $("models").children[n].focus({ preventScroll: true }); return; } pick(b.dataset.i === "" ? null : K[+b.dataset.i]); sync(); if (!car) { $("more").open = true; F.name.focus(); } else { const n = $("models").querySelector("[aria-pressed=true]"); n && n.focus({ preventScroll: true }); } };
  ["Москва", "Санкт-Петербург", "Краснодар", "Ростов-на-Дону", "Казань", "Екатеринбург", "Новосибирск", "Самара", "Владивосток"].forEach(c => { const b = document.createElement("button"); b.type = "button"; b.textContent = c; b.onclick = () => { F.city.value = c; sync(); }; $("pop").appendChild(b); });
  const setMode = m => {
    document.querySelector(`[name=mode][value=${m}]`).checked = true; const l = m === "link"; $("linkbox").hidden = !l; $("bodies").hidden = $("picker").hidden = l; $("price-l").textContent = l ? "Цена в объявлении, $" : "Бюджет на машину, $";
    if (l && !keep) { keep = [car, F.price.value, F.cc.value, F.hp.value]; F.price.value = F.cc.value = F.hp.value = ""; $("more").open = true; } else if (!l && keep) { [car, F.price.value, F.cc.value, F.hp.value] = keep; keep = null; $("more").open = false; } $("err0").textContent = ""; models(); sync();
  };
  document.querySelectorAll("[name=mode]").forEach(r => r.addEventListener("change", () => setMode(r.value))); $("q-link").onclick = () => { setMode("link"); step(0, true); go("order"); setTimeout(() => $("i-link").focus({ preventScroll: true }), live ? 700 : 0); };
  /* первый шаг не пропускаем с пустой ценой, двигателем или ссылкой */
  const ready = () => { document.querySelectorAll('[data-step="0"] [aria-invalid]').forEach(e => e.removeAttribute("aria-invalid")); const f = linkMode() ? (linkOk() ? "" : "link") : need, T = { link: ["Вставьте ссылку на объявление целиком, она начинается с https://", "i-link"], price: ["Укажите бюджет на машину, не меньше 500 $.", "i-price"], cc: ["Укажите объём двигателя в см³, например 1598.", "i-cc"], hp: ["Укажите мощность в л.с.", "i-hp"] }[f]; $("err0").textContent = T ? T[0] : ""; if (!T) return true; step(0, true); if (f === "cc" || f === "hp") $("more").open = true; $(T[1]).setAttribute("aria-invalid", "true"); $(T[1]).focus(); return false; };
  const paintExp = () => { if (!chk) return; const x = $("exp"), stop = chk.s === "stop", ru = cur === 1 && citizen() === "ru"; x.hidden = !stop && !(cur === 0 || ru); x.className = "exp " + (stop || cur === 0 ? chk.s : ""); x.innerHTML = !stop && ru ? "<b>Кто оформит вывоз, подтвердим письменно до оплаты</b><p>С 15 мая 2025 года граждане России и Беларуси не могут вывезти машину из Грузии на своё имя. Если законного варианта нет, машину не берём.</p>" : `<b>${chk.t}</b><p>${chk.d}</p>`; };
  const steps = [...document.querySelectorAll(".step")], tabs = [...$("tabs").querySelectorAll("button")];
  function step(n, quiet) { if (n && !cur && !quiet && !ready()) return; cur = n; paintExp(); if (!quiet && n) goal("step" + (n + 1)); steps.forEach((s, i) => s.classList.toggle("cur", i === n)); tabs.forEach((b, i) => i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); $("back").hidden = !n; $("next").hidden = n === 2; $("send").hidden = n !== 2; $("next").textContent = n ? "Дальше: заявка" : "Дальше: маршрут"; if (!quiet) { const y = $("tabs").getBoundingClientRect().top - $("bar").offsetHeight - 12; if (y < 0 || y > innerHeight * .5) scrollBy({ top: y, behavior: live ? "smooth" : "auto" }); } }
  $("tabs").onclick = e => { const b = e.target.closest("button"); if (b) step(+b.dataset.s); }; $("next").onclick = () => step(cur + 1); $("back").onclick = () => step(cur - 1); step(0, true);

  /* ---------- карта ---------- */
  const map = $("map"), NS = "http://www.w3.org/2000/svg", el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (p || map).appendChild(e); return e; };
  el("path", { d: M.land, class: "land" }); const r0 = el("path", { class: "rt0" }), r1 = el("path", { class: "rt" }), dots = {};
  for (const n in M.pts) { const p = M.pts[n]; if (p.km < 0 && !["Грузия", "Верхний Ларс"].includes(n)) continue; const g = el("g", { class: p.km < 0 ? "fix" : "c" }); el("circle", { cx: p.x, cy: p.y }, g); const t = el("text", {}, g); t.textContent = n; dots[n] = { g, c: g.firstChild, t, p }; if (p.km >= 0) g.onclick = () => { F.city.value = n; sync(); if (cur === 0) step(1, true); }; }
  const van = el("g", {}); el("circle", { r: 1, fill: "#c9340c", opacity: .22 }, van); el("circle", { r: .52, fill: "#c9340c" }, van);
  let vb = [0, 0, 1000, 600], vt = null, len = 1, drawn = 0, mt = 0, mapOn = false;
  function route(city) {
    const pts = ["Грузия", "Тбилиси", "Верхний Ларс", "Владикавказ", ...M.pts[city].via, ...(city === "Владикавказ" ? [] : [city])].map(n => M.pts[n]); let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c, q = .13; d += `C${b.x + (c.x - a.x) * q},${b.y + (c.y - a.y) * q} ${c.x - (e.x - b.x) * q},${c.y - (e.y - b.y) * q} ${c.x},${c.y}`; }
    r0.setAttribute("d", d); r1.setAttribute("d", d); len = r1.getTotalLength(); drawn = live ? 0 : 1;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y), b = map.getBoundingClientRect(), asp = b.width / b.height || 1.9; let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max((x1 - x0) * 1.6, (y1 - y0) * 1.5 * asp, 58); w = Math.min(w, 994); vt = [(x0 + x1) / 2 - w * .5, (y0 + y1) / 2 - w / asp * .58, w, w / asp]; vt[0] = Math.min(997 - w, Math.max(3, vt[0]));
    if (!live || !mapOn) { vb = vt.slice(); paintMap(); }
    for (const n in dots) dots[n].g.classList.toggle("on", n === city); if (!live) paintMap();
  }
  function paintMap() {
    const w = vb[2], mob = map.clientWidth < 520, k = w / (map.clientWidth || 700); map.setAttribute("viewBox", vb.join(" ")); r0.setAttribute("stroke-width", 4 * k); r1.setAttribute("stroke-width", 4.5 * k); r1.style.strokeDasharray = `${len * drawn} ${len}`;
    for (const n in dots) { const d = dots[n], big = d.g.classList.contains("on") || n === "Грузия"; d.c.setAttribute("r", (big ? 7 : n === "Верхний Ларс" ? 5 : 4) * k); d.t.setAttribute("font-size", (mob ? 14 : 16) * k); d.t.setAttribute("stroke-width", 4 * k); const left = d.p.x > vb[0] + w * .7; d.t.setAttribute("text-anchor", left ? "end" : "start"); d.t.setAttribute("x", d.p.x + (left ? -12 : 12) * k); d.t.setAttribute("y", d.p.y + (n === "Грузия" ? 14 : 5) * k); if (n === "Верхний Ларс") d.t.style.display = M.pts[F.city.value].km > 300 && w > 90 ? "none" : ""; }
    const q = r1.getPointAtLength(len * (live ? (mt * .09 % 1) * drawn : 1)); van.setAttribute("transform", `translate(${q.x} ${q.y}) scale(${11 * k})`);
  }
  let ml = 0; const mapLoop = ts => { if (!mapOn) return; const dt = Math.min(.05, (ts - ml) / 1000); ml = ts; mt += dt; drawn = cl(drawn + dt * .8); vb = vb.map((v, i) => v + (vt[i] - v) * (1 - Math.exp(-dt * 5))); paintMap(); requestAnimationFrame(mapLoop); };
  if (live) new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !mapOn) { mapOn = true; ml = performance.now(); requestAnimationFrame(mapLoop); } mapOn = v; }).observe(map);

  /* ---------- пересчёт ---------- */
  let shown = 0, tw = 0, lastCity = "";
  function count(to, pre) { cancelAnimationFrame(tw); if (to == null) { $("b-total").textContent = $("q-total").textContent = $("nav-t").textContent = pre; return; } const from = shown, t0 = performance.now(), f = n => { const k = live ? cl((n - t0) / 450) : 1, v = from + (to - from) * (1 - Math.pow(1 - k, 3)), s = pre + rub(k1(v)); shown = v; $("b-total").textContent = $("q-total").textContent = $("nav-t").textContent = s; if (k < 1) tw = requestAnimationFrame(f); }; f(t0); }
  /* сравнение с ценой в городе клиента: показываем и невыгодный результат */
  function compare(name, city, year) {
    const v = num($("i-local").value), box = $("cmp").parentNode, d = v - res.total, fee = C.serviceFee == null ? " Наша работа сюда не входит." : ""; $("cmp-a").href = "https://yandex.ru/search/?text=" + encodeURIComponent(`купить ${name} ${year} ${city} цена`); $("cmp-a").hidden = linkMode() || !car;
    const good = d > v * .03, bad = d < -v * .03; box.className = "w2 cmp" + (v < 100000 || need ? "" : good ? " good" : bad ? " bad" : "");
    $("cmp").innerHTML = need ? "Сначала укажите бюджет и двигатель." : v < 100000 ? "Впишите цену, и мы покажем, есть ли выгода." : good ? `<b>Из Грузии дешевле на ~${rub(k1(d))}</b>Сравнили с расчётом ~${rub(k1(res.total))}.${fee}` : bad ? `<b>У вас дешевле на ~${rub(k1(-d))}</b>Эту машину выгоднее искать на месте. Попробуйте другую модель или возраст 3–5 лет.` : `<b>Почти одинаково</b>Разница меньше 3%, а ждать ${res.days[0]}–${res.days[1]} дней. Решайте по состоянию машины.`;
  }
  function sync() {
    const [iy, im] = F.when.value.split("-").map(Number), city = F.city.value, km = M.pts[city].km, price = num(F.price.value), dd = d => `${d[0]}–${d[1]} ${plural(d[1], "день", "дня", "дней")}`;
    const q = { year: +F.year.value, month: +F.month.value, importY: iy, importM: im, cc: num(F.cc.value), hp: num(F.hp.value), fuel: fuel(), priceUsd: price, usd: rates.usd, eur: rates.eur, km, second: F.second.checked, serviceFee: C.serviceFee, costs: C.costs, days: C.days };
    res = CALC.calc(q); res.q = q; chk = CALC.exportCheck({ from: F.from.value, cc: q.cc, fuel: q.fuel, citizen: citizen() }); need = price < 500 ? "price" : q.fuel !== "ev" && q.cc < 300 ? "cc" : q.hp < 20 ? "hp" : ""; const lnk = linkMode(), name = lnk ? "Машина по ссылке" : F.name.value.trim() || "Ваша машина", pre = res.partial ? "от " : "~";
    $("i-range").value = price || 15000; $("price-rub").textContent = price ? "~" + rub(res.priceRub) : ""; const FU = { ice: "бензин или дизель", hybrid: "гибрид", ev: "электро" }; $("more-t").textContent = [q.cc ? nf(q.cc) + " см³" : "", q.hp ? `${q.hp} л.с. (${(q.hp * .7355).toFixed(1).replace(".", ",")} кВт)` : "", FU[q.fuel]].filter(Boolean).join(", ");
    paintExp();
    const y = Math.floor(res.age / 12), mo = res.age % 12, age = res.band === "bad" ? "дата выпуска позже оформления" : [y ? y + " " + plural(y, "год", "года", "лет") : "", mo ? mo + " мес." : ""].filter(Boolean).join(" ") || "новая";
    $("b-car").textContent = `${name}, ${age}${{ pass: ", проходная", new: ", ещё не проходная", old: ", уже не проходная" }[res.band] || ""}`; $("t0").textContent = `${name}, ${q.year}`; $("t1").textContent = `${city}, ~${nf(LARS + km)} км`; count(need ? null : res.total, need ? (lnk ? "Посчитаем" : need === "price" ? "Укажите бюджет" : "Укажите двигатель") : pre); $("b-days").textContent = dd(res.days) + " после покупки"; $("q-days").textContent = `~${nf(LARS + km)} км, ${dd(res.days)}`;
    if (need) { if (price < 500) res.priceRub = res.fee = null; if (price < 500 || need === "cc") res.ets = null; if (need === "cc" || q.hp < 20) res.util = null; if (res.ets == null) res.etsNote = ""; if (res.util == null) res.utilNote = ""; }
    const usd = String(rates.usd.toFixed(2)).replace(".", ","), T = [["Пошлина", res.etsNote, res.ets, "#c9340c"], ["Утильсбор", res.utilNote, res.util, "#e08a2c"], ["Таможенный сбор", "", res.fee, "#8a5a32"], ["Учёт в ГИБДД", "номера и СТС", res.gibdd, "#d9b48a"]], S = [["Вывоз из Грузии", `реэкспорт, ${nf(C.costs.reexportUsd)} $`, res.georgia, "#4f5f4b"], ["Грузия → Владикавказ", `~${LARS} км`, res.border, "#6f7f69"], ["Брокер и склад таможни", "", res.broker, "#8f9c88"], ["СБКТС и ЭПТС", "лаборатория и паспорт", res.lab, "#adb8a6"]]; if (km) S.push([`Владикавказ → ${city}`, `~${nf(km)} км`, res.carrier, "#c9d1c3"]);
    const car0 = ["Машина", price < 500 ? "" : `${nf(price)} $ × ${usd} ₽`, res.priceRub, "#17140f"], L = [car0, ...T, ...S], sum = A => A.some(l => l[2] == null) ? "от " + rub(k1(A.reduce((x, l) => x + (l[2] || 0), 0))) : rub(k1(A.reduce((x, l) => x + l[2], 0))), li = l => `<div style="--c:${l[3]}"><dt>${l[0]}${l[1] ? `<small>${l[1]}</small>` : ""}</dt><dd class="num">${l[2] == null ? "уточним" : rub(l[2])}</dd></div>`, hd = (t, A) => `<div class="hd"><dt>${t}</dt><dd class="num">${sum(A)}</dd></div>`;
    $("b-lines").innerHTML = li(car0) + hd("Государству", T) + T.map(li).join("") + hd("Вывоз, оформление, дорога", S) + S.map(li).join("") + `<div class="hd"><dt>Наша работа</dt><dd class="num">${C.serviceFee == null ? "по договору" : rub(C.serviceFee)}</dd></div>`; $("share").innerHTML = L.filter(l => l[2]).map(l => `<i style="--v:${l[2]};--c:${l[3]}"></i>`).join("");
    const pass = new Date(q.year, q.month + 36, 1); $("b-note").textContent = [res.band === "bad" ? "Проверьте дату выпуска и месяц оформления." : "", res.band === "new" ? `Дешевле станет в ${MIN[pass.getMonth()]} ${pass.getFullYear()} года, когда машине исполнится 3 года.` : "", ...res.notes, C.serviceFee == null ? "Наша работа в сумму не входит." : "", `Курс ЦБ на ${rates.date}: € ${String(rates.eur.toFixed(2)).replace(".", ",")}. Вывоз, брокер, лаборатория и дорога указаны по рыночным ценам. ОСАГО не входит.`].filter(Boolean).join(" ");
    const D = C.days; $("legs").innerHTML = [[`Грузия → Верхний Ларс → Владикавказ`, `~${LARS} км`, `Граница, ${dd([1 + D.border[0], 1 + D.border[1]])}`], ["Таможня и документы", dd([D.customs[0] + D.docs[0], D.customs[1] + D.docs[1]]), "Пошлина, утильсбор, брокер, лаборатория, электронный паспорт"], ...(km ? [[`Владикавказ → ${city}`, `~${nf(km)} км`, `Автовоз, ${dd(res.road)}`]] : [])].map(l => `<li><b>${l[0]}</b><b class="num">${l[1]}</b><span class="num">${l[2]}</span></li>`).join("");
    $("m-km").textContent = `~${nf(LARS + km)} км`; $("m-to").textContent = `Грузия → ${city}`; if (city !== lastCity) { lastCity = city; route(city); document.querySelectorAll("[data-city]").forEach(e => e.textContent = city);[...$("pop").children].forEach(b => b.setAttribute("aria-pressed", b.textContent === city)); }
    compare(name, city, q.year); $("q-city").value = city; if (document.activeElement !== $("q-price")) $("q-price").value = nf(price);
    $("send").disabled = chk.s === "stop"; $("send").textContent = chk.s === "stop" ? "Эту машину заказать нельзя" : SEND; if (!lnk && price >= 500) store.set({ car: car ? car.i : null, city, price }); models();
  }
  $("form").addEventListener("input", e => { if (e.target === $("i-range")) F.price.value = nf(+e.target.value); if (["grp", "mode"].includes(e.target.name) || e.target.closest('[data-step="2"]')) return; sync(); });
  F.price.addEventListener("blur", () => { const n = num(F.price.value); F.price.value = n ? nf(n) : ""; }); $("i-link").addEventListener("input", () => { $("err0").textContent = ""; $("i-link").removeAttribute("aria-invalid"); });
  /* состав суммы на телефоне */ $("sum").onclick = () => { $("d-t").textContent = $("b-total").textContent; $("d-c").textContent = $("b-car").textContent + ", " + $("b-days").textContent; $("d-l").innerHTML = $("b-lines").innerHTML; $("d-n").textContent = $("b-note").textContent; $("dlg").showModal(); }; $("d-x").onclick = () => $("dlg").close(); $("dlg").onclick = e => { if (e.target === $("dlg")) $("dlg").close(); };
  $("quick").addEventListener("submit", e => { e.preventDefault(); go("order"); });
  $("q-city").addEventListener("change", e => { F.city.value = e.target.value; sync(); }); $("q-car").addEventListener("change", e => { if (linkMode()) setMode("pick"); pick(e.target.value === "" ? null : K[+e.target.value]); sync(); if (!car) { $("more").open = true; go("order"); } }); $("q-price").addEventListener("input", e => { if (linkMode()) setMode("pick"); const n = num(e.target.value); F.price.value = n ? nf(n) : ""; sync(); });

  /* ---------- заявка ---------- */
  const post = async (url, body) => { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000); try { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal }); const j = await r.json(); if (!r.ok || !j.ok) throw Object.assign(new Error(j.error || "server"), { user: !!j.error }); return j; } finally { clearTimeout(t); } };
  $("form").addEventListener("submit", async e => {
    e.preventDefault(); if (cur < 2) return step(cur + 1); if (!ready()) return; const err = $("err"), who = $("i-who").value.trim(), tel = $("i-tel").value.trim(), dg = tel.replace(/\D/g, ""); const bad = (m, i) => { err.textContent = m; if (i === "i-from") { step(0); $("more").open = true; } $(i).focus(); };
    if (who.length < 2) return bad("Напишите имя.", "i-who"); if (!WA && (dg.length < 10 || dg.length > 15)) return bad("Проверьте телефон: нужен номер с кодом страны.", "i-tel"); if (!$("i-ok").checked) return bad("Без согласия на обработку данных мы не можем принять заявку.", "i-ok"); if (chk.s === "stop") return bad(chk.d, "i-from"); err.textContent = "";
    const q = res.q, o = { name: who, phone: tel, via: document.querySelector("[name=via]:checked").value, note: $("i-note").value.trim(), site: $("i-site").value, consent: true, car: linkMode() ? "Машина по ссылке" : F.name.value.trim(), link: linkMode() ? $("i-link").value.trim() : "", made: `${String(q.month + 1).padStart(2, "0")}.${q.year}`, cc: q.cc, hp: q.hp, fuel: q.fuel, origin: F.from.value, citizen: citizen(), price_usd: q.priceUsd, city: F.city.value, import_month: F.when.value, total: need ? 0 : Math.round(res.total), partial: res.partial, export: chk.s };
    const btn = $("send"), done = $("done");
    if (WA) {
      const t = ["Здравствуйте! Нужен точный расчёт.", `Имя: ${o.name}`, o.link || `Машина: ${o.car}, выпуск ${o.made}, ${o.cc} см³, ${o.hp} л.с.`, `Куда: ${o.city}`, o.price_usd ? `Бюджет на машину: ${nf(o.price_usd)} $` : "", `Гражданство: ${{ ru: "Россия", by: "Беларусь", other: "другая страна" }[radio("cit")]}`, `Расчёт на сайте: ${$("b-total").textContent}`, o.note].filter(Boolean).join("\n"), url = `https://wa.me/${C.contacts.whatsapp}?text=${encodeURIComponent(t)}`;
      window.open(url, "_blank", "noopener"); goal("order"); err.textContent = ""; done.className = "done"; done.innerHTML = `<h3>Остался один шаг</h3><p>В WhatsApp открылся готовый текст. Нажмите там «Отправить», и мы ответим.</p><p>Не открывается? Позвоните или пришлите этот же текст в СМС.</p><pre></pre><a class="btn" target="_blank" rel="noopener">Открыть WhatsApp</a><a class="btn line" href="tel:+${C.contacts.whatsapp}">Позвонить</a><a class="btn line" data-sms>СМС</a><button class="btn line" type="button">Скопировать текст</button>`; done.querySelector("pre").textContent = t; done.querySelector("a").href = url; done.querySelector("[data-sms]").href = `sms:+${C.contacts.whatsapp}?body=${encodeURIComponent(t)}`;
      done.querySelector("button").onclick = async ev => { try { await navigator.clipboard.writeText(t); ev.target.textContent = "Скопировано"; } catch { getSelection().selectAllChildren(done.querySelector("pre")); } };
      done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: "center", behavior: "auto" }); return;
    }
    btn.disabled = true; btn.textContent = "Отправляем…";
    const text = [`Заявка AUTO BRO77`, `${o.name}, ${o.phone}, ответить: ${o.via}`, o.link || `${o.car}, выпуск ${o.made}, ${o.cc} см³, ${o.hp} л.с.`, `Грузия → ${o.city}` + (o.price_usd ? `, бюджет ${nf(o.price_usd)} $` : ""), `Расчёт: ${$("b-total").textContent}`, o.note].filter(Boolean).join("\n");
    try { const j = await post(C.api, o); goal("order"); done.className = "done"; done.innerHTML = `<h3>Заявка <span style="white-space:nowrap">${j.number}</span> принята</h3><ol class="next"><li>Ответим вам сразу: ${o.via}</li><li>Пришлём подходящие машины и точный расчёт</li><li>Вы спокойно решаете. Платить пока ничего не нужно</li></ol><p>Сохраните номер. По нему и последним четырём цифрам телефона видно, где машина.</p><button class="btn" type="button" id="d-tr">Открыть мой заказ</button>`; $("d-tr").onclick = () => { $("t-no").value = j.number; $("t-tel").value = dg.slice(-4); go("track"); $("tform").requestSubmit(); }; $("form").classList.add("sent"); document.querySelector(".step.cur").hidden = $("snav").hidden = $("exp").hidden = $("tabs").hidden = true; }
    catch (x) {
      if (x.user) { err.textContent = x.message; btn.disabled = false; btn.textContent = SEND; return; }
      done.className = "done fail"; done.innerHTML = `<h3>Заявка не отправлена</h3><p>Сервер не ответил. Скопируйте текст и пришлите его нам в мессенджер.</p><pre></pre><button class="btn" type="button" id="d-cp">Скопировать</button>`; done.querySelector("pre").textContent = text;
      $("d-cp").onclick = async ev => { try { await navigator.clipboard.writeText(text); ev.target.textContent = "Скопировано"; } catch { getSelection().selectAllChildren(done.querySelector("pre")); } };
      if (C.contacts.whatsapp) { const a = document.createElement("a"); a.className = "btn"; a.href = `https://wa.me/${C.contacts.whatsapp}?text=${encodeURIComponent(text)}`; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Отправить в WhatsApp"; done.appendChild(a); }
      btn.disabled = false; btn.textContent = "Отправить ещё раз";
    }
    done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: "center", behavior: "auto" });
  });

  /* ---------- где машина ---------- */
  const ST = ["Заявка принята", "Подбор и проверка", "Договор и вывоз", "Граница и таможня", "В пути по России", "Передана вам"]; let tn = -1;
  const setT = (n, note) => { tn = n; $("tsteps").innerHTML = ST.map((s, i) => `<li class="${i <= n ? "on" : ""}"${i === n ? ' aria-current="step"' : ""}>${s}</li>`).join(""); $("tinfo").textContent = note; const im = $("t-car"), w = im.parentNode.clientWidth; im.style.transform = `translateX(${Math.max(0, Math.min(w - im.clientWidth, (Math.max(0, n) + .5) / 6 * w - im.clientWidth / 2))}px)`; };
  $("tform").addEventListener("submit", async e => { e.preventDefault(); const n = $("t-no").value.trim().toUpperCase(), p = $("t-tel").value.trim(); $("terr").textContent = ""; if (!/^AB-?\d{6}$/.test(n) || !/^\d{4}$/.test(p)) { $("terr").textContent = "Введите номер вида AB-123456 и 4 цифры телефона."; return; } try { const j = await post(C.api.replace("order.php", "track.php"), { number: n.replace(/^AB-?/, "AB-"), last4: p }); if (j.status < 0) { setT(-1, `${j.car}: заказ отменён. ${j.note || ""}`); return; } setT(j.status, `${j.car} → ${j.city}. Обновлено ${j.updated}.${j.note ? " " + j.note : ""}`); } catch (x) { $("terr").textContent = x.user ? x.message : "Сервер не ответил. Попробуйте позже или напишите нам."; } });


  /* ---------- подвал, курсы, запуск ---------- */
  if (C.video) { $("s-video").src = C.video; $("s-video").hidden = false; }
  const mk = (t, s, p) => { const e = document.createElement(t); if (s) e.textContent = s; p && p.appendChild(e); return e; };
  (C.team || []).forEach(m => { const li = mk("li", "", $("s-team")); if (m.photo) { const i = mk("img", "", li); i.src = m.photo; i.alt = m.name; i.loading = "lazy"; } const p = mk("p", "", li); mk("b", m.name, p); mk("span", m.role, p); $("s-team").hidden = false; });
  (C.terms || []).forEach(t => { const d = mk("div", "", $("s-terms")); mk("dt", t[0], d); mk("dd", t[1], d); $("s-terms").hidden = false; });
  /* Метрика включается только после согласия посетителя */
  if (/^\d+$/.test(C.metrika || "")) {
    const id = +C.metrika, say = { get() { try { return localStorage.getItem("bro77c"); } catch { return null; } }, set(v) { try { localStorage.setItem("bro77c", v); } catch { } } };
    const run = () => { window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); }; window.ym.l = Date.now(); const s = document.createElement("script"); s.async = true; s.src = "https://mc.yandex.ru/metrika/tag.js"; document.head.appendChild(s); window.ym(id, "init", { clickmap: false, webvisor: false, trackLinks: true, accurateTrackBounce: true }); goal = n => window.ym(id, "reachGoal", n); };
    if (say.get() === "1") run(); else if (say.get() !== "0") $("ask-c").hidden = false;
    $("ask-c").onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; say.set(b.dataset.c); $("ask-c").hidden = true; if (b.dataset.c === "1") run(); };
  }
  $("i-local").addEventListener("blur", () => { const n = num($("i-local").value); $("i-local").value = n ? nf(n) : ""; if (n) goal("compare"); });
  $("help").onclick = () => { step(2, true); const n = $("i-note"); if (!n.value) n.value = "Помогите выбрать машину. Мой город: " + F.city.value + ", бюджет: " + (F.price.value || "не решил") + " $"; $("tabs").scrollIntoView({ behavior: "auto" }); $("i-who").focus({ preventScroll: true }); };
  const ct = C.contacts, parts = [ct.place, ct.hours].filter(Boolean).map(s => { const d = document.createElement("span"); d.textContent = s; return d.outerHTML; }); if (ct.whatsapp) parts.push(`<a href="https://wa.me/${ct.whatsapp}">WhatsApp +${ct.whatsapp}</a>`, `<a href="tel:+${ct.whatsapp}">Позвонить</a>`); if (ct.telegram) parts.push(`<a href="https://t.me/${ct.telegram}">Telegram @${ct.telegram}</a>`); $("f-contact").innerHTML = parts.join("<br>"); $("f-op").textContent = C.operator; if (ct.whatsapp) { const a = document.createElement("a"); a.className = "btn wa"; a.href = "https://wa.me/" + ct.whatsapp; a.textContent = "WhatsApp"; a.target = "_blank"; a.rel = "noopener"; $("burger").before(a); }
  sync(); setT(-1, "Номер приходит сразу после отправки заявки.");
  if (!C.api) { $("track").hidden = true; document.querySelectorAll('a[href="#track"]').forEach(a => a.hidden = true); }
  if (WA) { $("l-tel").hidden = $("l-via").hidden = true; $("i-who").parentNode.classList.add("w2"); }
  if (C.api) fetch(C.api.replace("order.php", "rates.php")).then(r => r.ok ? r.json() : null).then(j => { if (j && j.usd > 20 && j.eur > 20) { Object.assign(rates, j); sync(); } }).catch(() => { });
  let rw = innerWidth, rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { hero && hero.size(q); fv && fv.size(q); if (innerWidth !== rw) { rw = innerWidth; route(F.city.value); setT(tn, $("tinfo").textContent); } }, 120); });
})();
