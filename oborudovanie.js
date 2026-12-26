(() => {
const DATA = {"units": {"val": ["tila6338-6337-4263-b035-333966666231/roller-new.jpg", "tild6531-6535-4432-b939-616264626139/IMG_8304.JPG", "tild6536-3362-4431-b835-316538343831/IMG_5293.JPG", "tild6530-6666-4262-b032-383930393630/IMG_5292.JPG", "tild6330-6561-4233-a366-363638613964/_psd__1266.jpg", "tild3635-3365-4365-a266-396434323362/IMG_8302.JPG", "tild3765-6130-4431-b532-343439303534/IMG_8307.JPG", "tild3138-6433-4663-a436-323262376536/IMG_8308.JPG"], "telezhka": ["tila6236-3934-4962-a534-616564373465/cart-new.jpg", "tild6130-6665-4162-b533-353832363165/_________-_Google_Ch.jpg", "tild3038-6663-4133-a134-643463396530/IMG_5297.JPG", "tild3431-3636-4730-b937-326331386634/IMG_2217.JPG", "tild3437-3064-4834-b432-653031393930/IM.jpg", "tild6439-6361-4735-a230-353563326433/IMG_5298.JPG", "tild6635-3036-4463-a133-643635366238/5656.jpg", "tild6665-3864-4034-a566-336566333565/IMG_6087.JPG"], "mikser80": ["tila3332-3337-4233-a634-613535343264/mixer80-new.jpg", "tild3266-3830-4636-a263-613962376132/IMG_8887.JPG", "tild6564-3133-4236-b765-353062653133/IMG_2022.JPG", "tild3731-6537-4362-b732-633339393064/IMG_2023.JPG", "tild6561-3833-4161-b266-313835613562/IMG_2029.JPG", "tild3133-6638-4566-b733-366632383666/IMG_2337.JPG", "tild3166-3533-4431-a562-313262666531/IMG_2338.JPG", "tild6633-6666-4436-b338-376530623339/IMG_2341.JPG"], "mikser40": ["tila3533-6632-4636-a132-313664303735/mixer40-new.jpg", "tild6565-3734-4439-a662-326365626639/IMG_8260.JPG", "tild3931-3236-4839-a261-323837636433/_psd__100_RGB3266.jpg"]}, "reviews": [["tild3537-6139-4333-b066-343430396661/4.jpg", ""], ["tild3965-3361-4533-b233-616234396363/1.jpg", ""], ["tild3437-6436-4133-b331-346235643437/2.jpg", ""], ["tild6662-3134-4435-b434-303938303765/image1.jpeg", ""], ["tild6435-3564-4163-b564-636238346233/__.jpg", ""], ["tild3865-3733-4562-a235-383036313631/__.jpg", ""], ["tild3961-6233-4165-b333-613838303437/__.jpg", ""], ["tild6634-6466-4733-b233-656235313465/__.jpg", ""], ["tild6437-3433-4134-a162-356534343436/__.jpg", ""]], "cities": ["Москва", "Нижний Новгород", "Таганрог", "Улан-Удэ", "Краснодар", "Тверь", "Сочи", "Челябинск", "Пермь", "Иркутск", "Белгород", "Петропавловск-Камчатский", "Ульяновск", "Самара", "Евпатория", "Киров", "Чебоксары", "Курск", "Омск", "Стерлитамак", "Набережные Челны", "Обнинск", "Липецк", "Екатеринбург", "Новосибирск", "Владивосток", "Благовещенск", "Оренбург", "Астана"], "bar": ["Оставить заявку", "Оставьте телефон, перезвоним"], "leadText": "Нужна консультация по оборудованию."};
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const thb = (p, w) => { const [d, n] = p.split('/'); return window.PHOTOS_LOCAL
  ? `img/cdn/${d}/${w <= 640 ? 640 : 1600}/${n}.webp`
  : `https://thb.tildacdn.com/${d}/-/resize/${w}x/-/format/webp/${n}`; };
const back = (p) => `onerror="this.onerror=null;this.src='https://static.tildacdn.com/${p}'"`;
const setImg = (im, p, w) => { im.onerror = () => { im.onerror = null; im.src = `https://static.tildacdn.com/${p}`; }; im.src = thb(p, w); };

// ---------- просмотр фото ----------
const lb = $('#lb'); let set = [], k = 0, lbFrom = null;
function lbShow() {
  const [p, cap] = set[k], im = lb.querySelector('img');
  setImg(im, p, 1600); im.alt = cap || 'Фото';
  lb.querySelector('p').textContent = `${cap ? cap + ' · ' : ''}${k + 1} из ${set.length}`;
}
const lbGo = (d) => { k = (k + d + set.length) % set.length; lbShow(); };
function lbOpen(s, i) { set = s; k = i; lbFrom = document.activeElement; lbShow(); lb.showModal(); }
lb.querySelector('.x').onclick = () => lb.close();
lb.querySelector('.pv').onclick = () => lbGo(-1); lb.querySelector('.nx').onclick = () => lbGo(1);
lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') lbGo(1); if (e.key === 'ArrowLeft') lbGo(-1); });
lb.addEventListener('close', () => lbFrom?.focus({ preventScroll: true }));
let tx = null;
lb.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', (e) => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) lbGo(d < 0 ? 1 : -1); tx = null; });

// ---------- галерея работ ----------
if ($('#grid')) {
  let cat = 0, shown = 9;
  const render = (from = 0) => {
    const list = DATA.cats[cat][1], g = $('#grid');
    const html = list.slice(from, shown).map(([p, c], i) => `<button type="button" class="shot" data-i="${from + i}" aria-label="${esc(c || DATA.cats[cat][0] + ', фото ' + (from + i + 1))}"><img src="${thb(p, from + i ? 640 : 1200)}" ${back(p)} alt="" loading="lazy">${c ? `<span>${esc(c)}</span>` : ''}</button>`).join('');
    if (from) g.insertAdjacentHTML('beforeend', html); else g.innerHTML = html;
    const rest = list.length - shown; $('#more').hidden = rest <= 0; $('#more').textContent = `Показать ещё ${Math.min(8, rest)} фото`;
    $$('.tabs button').forEach((b, i) => b.setAttribute('aria-pressed', i === cat));
  };
  $('#tabs').innerHTML = DATA.cats.map(([n, l]) => `<button type="button">${n}<sup>${l.length}</sup></button>`).join('');
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; cat = $$('.tabs button').indexOf(b); shown = 9; render(); });
  $('#more').onclick = () => { const from = shown; shown += 8; render(from); };
  $('#grid').addEventListener('click', (e) => { const b = e.target.closest('.shot'); if (b) lbOpen(DATA.cats[cat][1], +b.dataset.i); });
  render();
}
$$('[data-pal]').forEach((b) => { b.onclick = () => lbOpen(DATA.pal[b.dataset.pal], 0); });

// ---------- оборудование: фото в карточке ----------
$$('.eq').forEach((u) => {
  const id = u.dataset.u, list = DATA.units[id].map((p) => [p, u.dataset.name]), main = u.querySelector('.main'); let cur = 0;
  u.querySelector('.th').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.i;
    setImg(main.querySelector('img'), list[cur][0], 1200);
    u.querySelectorAll('.th button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  });
  main.onclick = () => lbOpen(list, cur);
});
if ($('#rail')) {
  $('#rail').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) lbOpen(DATA.reviews, +b.dataset.i); });
  const rail = $('#rail'), slide = (d) => rail.scrollBy({ left: d * (rail.firstElementChild.offsetWidth + 24), behavior: calm ? 'auto' : 'smooth' });
  $('#ln').onclick = () => slide(1); $('#lp').onclick = () => slide(-1);
}

// ---------- заявка: как на главной тестовой странице ----------
const PHONE = '+79061541639', MAIL = 'spsar64@yandex.ru';
function bindForm(form, phone, agree, perr, aerr, box, done, context) {
  if (!$(form)) return;
  $(form).addEventListener('submit', (e) => {
    e.preventDefault();
    const p = $(phone).value.trim(), good = p.replace(/\D/g, '').length >= 10, ok = $(agree).checked;
    $(perr).textContent = good ? '' : 'Введите номер полностью, не меньше 10 цифр'; $(aerr).textContent = ok ? '' : 'Без согласия мы не можем принять номер';
    $(phone).setAttribute('aria-invalid', !good);
    if (!good) return $(phone).focus(); if (!ok) return $(agree).focus();
    const text = `Телефон ${p}. ${context()}`, sms = matchMedia('(pointer: coarse)').matches, q = encodeURIComponent(text), d = $(done);
    d.innerHTML = `<h3>Заявка готова, осталось отправить</h3><p>${esc(text)}</p><div class="row2">${sms ? `<a class="btn" href="sms:${PHONE}?&body=${q}">Отправить СМС</a>` : ''}<a class="btn${sms ? ' line' : ''}" href="mailto:${MAIL}?subject=${encodeURIComponent('Заявка с сайта')}&body=${q}">Отправить письмом</a><button class="btn line" type="button">Скопировать текст</button><a class="btn line" href="tel:${PHONE}">Позвонить 8 (906) 154-16-39</a></div>`;
    d.querySelector('button').onclick = async (ev) => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = 'Скопировано'; } catch { getSelection().selectAllChildren(d.querySelector('p')); b.textContent = 'Текст выделен, скопируйте'; } };
    $(box).hidden = true; $(box).style.display = 'none'; d.hidden = false; d.focus();
  });
}
bindForm('#lead', '#phone', '#agree', '#perr', '#aerr', '#lf', '#ldone', () => DATA.leadText);
bindForm('#qf', '#qphone', '#qagree', '#qperr', '#qaerr', '#qbox', '#qdone', () => {
  const a = $('#arean').value, o = $('#obj').value.trim(), b = $('input[name=base]:checked').value;
  return `Укладка: ${a} м². ${o ? `Объект: ${o}. ` : ''}Основание: ${b}.`;
});
if ($('#area')) {
  const r = $('#area'), n = $('#arean'), track = () => r.style.setProperty('--p', `${(r.value - r.min) / (r.max - r.min) * 100}%`);
  r.addEventListener('input', () => { n.value = r.value; track(); }); n.addEventListener('input', () => { r.value = n.value; track(); }); track();
}

// ---------- окно заявки ----------
const dlg = $('#ask'); let ctx = [], opener = null;
function ask(title, line) {
  ctx = [title, line].filter(Boolean);
  $('#ah').textContent = title; $('#awhat').innerHTML = line ? `<li>${esc(line)}</li>` : '';
  const f = dlg.querySelector('.f'); f.hidden = false; f.style.display = 'grid'; dlg.querySelector('.done').hidden = true;
  $('#aperr').textContent = $('#aaerr').textContent = '';
  opener = document.activeElement; dlg.showModal(); $('#ah').tabIndex = -1; $('#ah').focus();
}
bindForm('#askf', '#aphone', '#aagree', '#aperr', '#aaerr', '#askf .f', '#askf .done', () => ctx.map((t) => t.replace(/\.$/, '')).join('. ') + '.');
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask, b.dataset.line); });
dlg.querySelector('.x').onclick = () => dlg.close();
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => opener?.focus({ preventScroll: true }));

// ---------- панель на телефоне ----------
const bar = $('#bar'), barb = $('#barb'); let barDo = () => {};
barb.onclick = () => barDo();
function dock() {
  const mid = innerHeight * 0.55, at = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < mid && r.bottom > mid; };
  let label = DATA.bar[0], act = () => ask(DATA.bar[1]);
  const u = $$('.eq').find(at);
  if (u) { label = `Заказать ${u.dataset.acc}`; act = () => ask(`Заказ: ${u.dataset.name}`, `Цена ${u.dataset.price} ₽`); }
  else if (at($('#works'))) { label = 'Хочу так же'; act = () => ask('Сделаем вам так же'); }
  else if (at($('#quiz'))) { label = 'К расчёту'; act = () => $('#qf').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  if (barb.textContent !== label) barb.textContent = label; barDo = act;
  bar.classList.toggle('on', scrollY > innerHeight * 0.5 && $('#contacts').getBoundingClientRect().top > innerHeight * 0.6);
}

// ---------- движение страницы ----------
const see = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { see.unobserve(e.target); e.target.querySelectorAll('.roll').forEach((r) => r.classList.add('on')); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.roll').forEach((r) => see.observe(r.parentElement));
const top_ = $('.top'), mar = $('#mar');
if (mar) {
  mar.innerHTML = DATA.cities.map((c) => `<span>${c}</span>`).join('') + DATA.cities.map((c) => `<span aria-hidden="true">${c}</span>`).join('');
}
let py = scrollY, mx = 0, vel = 0;
const onScroll = () => {
  const y = scrollY, d = y - py; vel += d; py = y;
  if (Math.abs(d) > 3) top_.classList.toggle('hide', d > 0 && y > 300 && innerWidth <= 760);
  dock();
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
if (mar && !calm) { let on = false; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(mar.parentElement);
  const f = () => { requestAnimationFrame(f); vel *= 0.9; if (!on) return; mx -= 1.1 + Math.min(18, Math.abs(vel) * 0.09); const h = mar.scrollWidth / 2; if (-mx > h) mx += h; mar.style.transform = `translate3d(${mx}px,0,0)`; }; f(); }
})();
