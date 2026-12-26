(() => {
// Содержимое, которое чаще всего меняется: цвета, работы, оборудование, города, ставки.
const COLORS = [['терракотовый', '#a93824'], ['зелёный', '#1a6b4e'], ['синий', '#1d4a8f'], ['жёлтый', '#cf9a2c'], ['оранжевый', '#d9601f'], ['коричневый', '#5a3526'], ['серый', '#7d8486'], ['чёрный', '#1e2022']];
const RATE = { s: 1500, r: 950 }, PER_DAY = 350;      // ₽/м² и м² в день
const WORKS = [
  ['Спорт', [['engels', 'Дворовая площадка, Энгельс'], ['green', 'Зелёная спортивная площадка'], ['basket', 'Баскетбольная площадка'], ['gauso', 'Мини-футбольная площадка спортшколы, Саратов, 2022'], ['lyceum', 'Лицей №4, Саратов, 2020'], ['stadium', 'Беговые дорожки стадиона лётного училища, 2021'], ['private', 'Частная спортивная площадка, 2022'], ['dubki', 'Площадка компании «Катрен», п. Дубки, 2016'], ['track-samoylovka', 'Беговая дорожка школы №1, р. п. Самойловка, 2019']]],
  ['Дети', [['play1', 'Детская площадка с цветным рисунком'], ['play2', 'Детская площадка во дворе'], ['ladybird', 'Рисунок из цветной крошки вокруг песочницы']]],
  ['Двор и сад', [['pool', 'Площадка вокруг бассейна'], ['path', 'Садовая дорожка']]],
  ['Входы', [['samgups', 'Филиал СамГУПС, Саратов, 2018'], ['station', 'Аэропорт «Гагарин», 2019'], ['embank', 'Новая набережная, Саратов, 2021']]],
  ['Кровли', [['roof1', 'Эксплуатируемая кровля'], ['roof2', 'Эксплуатируемая кровля']]],
  ['Палубы', [['deck', 'Палуба катера'], ['deck2', 'Палуба, чёрная крошка']]],
  ['Цеха', [['shop', 'Производственный цех'], ['stable', 'Конюшня']]],
];
const UNITS = [
  { n: 'Миксер 40 кг', p: 112000, i: 'mixer40', bg: '#eef0f0', fit: 'contain', ph: '#fefefe', a: 'Миксер на 40 килограммов, коричневый бак на стойках', t: 'Для работы у частных заказчиков: сеть 220 В, помещается в «Газель» и даже в «Ниву».',
    k: [['220 В', 'сеть'], ['4–5 м²', 'за один замес'], ['до 600 м²', 'в смену']],
    s: ['Загрузка до 40 кг: клей, крошка, пигмент. Объём можно увеличить по заказу', 'Замес 3–5 минут', 'Двигатель 2,2 кВт, лопасти 46,7 об/мин', 'Масса 90 кг', 'Загрузка сверху'] },
  { n: 'Миксер 80 кг', p: 118000, i: 'mixer80', bg: '#ffffff', fit: 'contain', ph: '#fefefe', a: 'Миксер на 80 килограммов, чёрный бак с синим двигателем', t: 'Готовит вдвое больше смеси за тот же замес. Подходит и для небольших входных групп, и для больших площадок.',
    k: [['380 В', 'сеть'], ['8,5 м²', 'за один замес'], ['до 500 м²', 'в смену']],
    s: ['Загрузка до 80 кг: клей, крошка, пигмент', 'Замес 3–5 минут', 'Двигатель 3 кВт, лопасти до 30 об/мин', 'Червячный мотор-редуктор NMRV', 'Масса до 130 кг, помещается в «Газель»'] },
  { n: 'Тележка', p: 23000, i: 'cart', bg: '#cfd6d8', fit: 'contain', ph: '#fefefe', a: 'Чёрная тележка для укладки покрытия, вид сзади', t: 'Равномерно распределяет готовую смесь по основанию. Толщину слоя задаёт регулируемая рейка.',
    k: [['800 мм', 'ширина'], ['до 25 кг', 'масса'], ['5–7 дней', 'изготовление']],
    s: ['Ширину можно изменить под заказ', 'Не нужна розетка', 'Легко очищается от остатков смеси', 'Работать можно без специального обучения', 'Бесплатная доставка до терминала'] },
  { n: 'Каток с нагревом', p: 33000, i: 'roller', bg: '#ffc91f', fit: 'contain', ph: '#fefefe', heat: 1, a: 'Электрический вал с регулятором температуры', t: 'Уплотняет покрытие горячим валом. Крошка не липнет, а скипидар и газовые горелки не нужны.',
    k: [['600 мм', 'ширина вала'], ['15 кг', 'масса'], ['5–10 мин', 'нагрев']],
    s: ['Сеть 220 В, до 2 кВт, два нагревательных элемента', 'Диаметр трубы 100 мм', 'Регулировка температуры, рабочая 220–230 °C', 'Скруглённые торцы не оставляют полос', 'Торец разбирается, чтобы заменить нагреватели', 'Изготовление 5–14 дней, бесплатная доставка до терминала'] },
];
const CITIES = 'Москва, Нижний Новгород, Таганрог, Улан-Удэ, Краснодар, Тверь, Сочи, Челябинск, Пермь, Иркутск, Белгород, Петропавловск-Камчатский, Ульяновск, Самара, Евпатория, Киров, Чебоксары, Курск, Омск, Стерлитамак, Набережные Челны, Обнинск, Липецк, Екатеринбург, Новосибирск, Владивосток, Благовещенск, Оренбург, Астана'.split(', ');

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- разметка из данных ----------
$('#units').innerHTML = UNITS.map((u) => `<article class="unit" style="--bg:${u.bg}"><div class="ph" style="background:${u.ph || '#eef0f0'}"><img src="img/${u.i}.jpg" alt="${u.a}" loading="lazy" ${u.fit ? 'style="object-fit:contain"' : ''}>${u.heat ? '<div class="heat" style="bottom:auto;top:0"><span data-n="200">200</span> °C<small>в центре вала</small></div>' : ''}</div><div class="b"><h3>${u.n}</h3><p>${u.t}</p><div class="price">${fmt(u.p)} <small class="rub">₽</small></div><dl class="key">${u.k.map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('')}</dl><details><summary>Все характеристики</summary><ul>${u.s.map((s) => `<li>${s}</li>`).join('')}</ul></details><div><button class="btn${u.heat ? ' dark' : ''}" type="button" data-ask="unit" data-unit="${u.n}">Заказать</button></div></div></article>`).join('');
$('#std8').innerHTML = COLORS.map(([, c]) => `<li style="background:${c}"></li>`).join('');
$('#mar').innerHTML = (CITIES.map((c) => `<span>${c}</span>`).join('')).repeat(2);
$('#mar').querySelectorAll(`span:nth-child(n+${CITIES.length + 1})`).forEach((e) => e.setAttribute('aria-hidden', 'true'));

// ---------- 3D-сцена ----------
const steps = $$('.step'), stage = $('.stage'), view = $('.view'), root = document.documentElement;
const BG = [['#cfd6d8', '#ffffff99'], ['#cfd6d8', '#ffffff99'], ['#cfd6d8', '#ffffff99'], ['#cfd6d8', '#ffffff99'], ['#121416', '#5a2410aa'], ['#ffc91f', '#ffe48a99'], ['#cfd6d8', '#ffffff99']];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let api, pick = [0, 1], painted = false, object = '';
const storyT = () => {
  const y = scrollY - stage.offsetTop;
  for (let i = steps.length - 1; i >= 0; i--) if (y >= steps[i].offsetTop || !i) return i + clamp((y - steps[i].offsetTop) / steps[i].offsetHeight, 0, 1);
};
const labels = $$('.labels li');
let labelsOn = true;
function paint(t, e, pts) {
  // фон меняется чуть раньше, чем приходит следующий текст
  const u = Math.max(0, t + 0.3), i = Math.min(6, Math.floor(u)), k = clamp((u - i) / 0.22, 0, 1), a = rgb(BG[Math.max(0, i - 1)][0]), b = rgb(BG[i][0]);
  view.style.setProperty('--sbg', `rgb(${a.map((x, n) => Math.round(x + (b[n] - x) * k))})`);
  view.style.setProperty('--glow', BG[k > 0.5 ? i : Math.max(0, i - 1)][1]);
  root.style.setProperty('--fg', (k > 0.5 ? i : i - 1) === 4 ? '#fff' : '#15181a');
  $('.top').classList.toggle('on-dark', (k > 0.5 ? i : i - 1) === 4);
  $('.top').classList.toggle('on-sun', (k > 0.5 ? i : i - 1) === 5);
  $('.h1wrap').style.transform = `translateY(${-clamp((t - 0.02) / 0.5, 0, 1) * 105}%)`;
  const m = innerWidth < 760;
  if (e < 0.01 && !labelsOn) return; labelsOn = e >= 0.01;
  let last = -99;
  pts.forEach(([x, y], n) => {
    const l = labels[n]; l.style.opacity = e > 0.75 ? 1 : 0;
    if (m) { x = 14; y -= 14; }
    y = Math.max(y - 12, last + (m ? 34 : 66)); last = y;
    l.style.transform = `translate(${Math.min(x, innerWidth - (m ? 0 : l.offsetWidth + 8))}px,${y}px)`;
  });
}
(async () => {
  try {
    const { createScene } = await import('./scene.js');
    try { await Promise.race([document.fonts.load('900 58px "Sofia Sans Extra Condensed"'), new Promise((r) => setTimeout(r, 1200))]); } catch {}
    api = createScene($('#gl'), { logo: ['m', 'h', 'w1', 'w2'].map((n) => $('#lg-' + n).getAttribute('d')), calm, onFrame: paint });
    api.setColors(COLORS[0][1], COLORS[1][1]);
    root.classList.add('ready');
    let vis = true, last = performance.now(), seen = 0, slow = 0, more = true;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(stage);
    if (new URLSearchParams(location.search).has('test')) { window.__step = (t, n = 1, dt = 0.05) => { for (let i = 0; i < n; i++) api.frame(t, dt); }; return; }
    const loop = (now) => { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!vis || document.hidden) { seen = 0; return; }
      api.frame(storyT(), dt);
      if (++seen > 20) { slow += dt > 0.03 ? 1 : 0; if (seen === 80) { if (more && slow > 35) more = api.lower(); seen = slow = 0; } } };
    requestAnimationFrame(loop);
  } catch (err) { console.warn('3D недоступно, показываем фото', err); root.classList.add('no3d'); }
})();
const swatches = (box, z) => { $(box).innerHTML = COLORS.map(([n, c], i) => `<button type="button" class="sw" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${i === pick[z]}"></button>`).join('');
  $(box).addEventListener('click', (e) => { const b = e.target.closest('.sw'); if (!b) return; const all = [...b.parentNode.children]; pick[z] = all.indexOf(b); all.forEach((x) => x.setAttribute('aria-pressed', x === b)); api?.setColors(COLORS[pick[0]][1], COLORS[pick[1]][1]); painted = true; names(); plan(); }); };
const names = () => { $('.palname').textContent = `Поле: ${COLORS[pick[0]][0]}, зоны: ${COLORS[pick[1]][0]}`; };
swatches('#pa', 0); swatches('#pb', 1); names();

// ---------- работы: новое фото «насыпается» гранулами ----------
{
  const c = $('#wc'), x = c.getContext('2d'), cache = {};
  let cat = 0, idx = 0, cur = null, run = 0;
  const grains = Array.from({ length: 1500 }, (_, i) => [((i * 0.618034) % 1), ((i * 0.754878) % 1), Math.random()]);
  const load = (n) => cache[n] ??= new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = `img/${n}.jpg`; });
  const cover = (im) => { const s = Math.max(c.width / im.width, c.height / im.height); x.drawImage(im, (c.width - im.width * s) / 2, (c.height - im.height * s) / 2, im.width * s, im.height * s); };
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); c.width = c.clientWidth * d; c.height = c.clientHeight * d; if (cur) cover(cur); };
  async function show(wipe = true) {
    const [n, cap] = WORKS[cat][1][idx], id = ++run, im = await load(n); if (id !== run) return;
    $('#wcap').textContent = cap; object = cap; c.setAttribute('aria-label', cap);
    $$('#cats button').forEach((b, i) => b.setAttribute('aria-pressed', i === cat));
    load(WORKS[cat][1][(idx + 1) % WORKS[cat][1].length][0]);
    const old = cur; cur = im;
    if (!old || !wipe || calm) return cover(im);
    const t0 = performance.now(), R = Math.max(c.width / 38, c.height / 22) * 1.9;
    const tick = (now) => {
      if (id !== run) return; const t = (now - t0) / 900;
      cover(old); x.save(); x.beginPath();
      for (const [gx, gy, r] of grains) { const k = clamp((t * 1.5 - gx - r * 0.12) * 3.4, 0, 1); if (k > 0) { const X = gx * c.width, Y = gy * c.height - (1 - k) * 40; x.moveTo(X + R * k, Y); x.arc(X, Y, R * k * (0.7 + r * 0.5), 0, 6.3); } }
      x.clip(); cover(im); x.restore(); t < 1.05 ? requestAnimationFrame(tick) : cover(im);
    }; requestAnimationFrame(tick);
  }
  $('#cats').innerHTML = WORKS.map(([n]) => `<li><button type="button">${n}</button></li>`).join('');
  $('#cats').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cat = $$('#cats button').indexOf(b); idx = 0; show(); } });
  const go = (d) => { idx += d; if (idx < 0) { cat = (cat + WORKS.length - 1) % WORKS.length; idx = WORKS[cat][1].length - 1; } else if (idx >= WORKS[cat][1].length) { cat = (cat + 1) % WORKS.length; idx = 0; } show(); };
  $('#wn').onclick = () => go(1); $('#wp').onclick = () => go(-1);
  new ResizeObserver(size).observe(c); size(); show(false);
}

// ---------- расчёт ----------
let shown = 0, want = 0, summary = '', touched = false;
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
function calc() {
  const v = clamp(+$('#arean').value || 0, 0, 20000), reg = $('input[name=reg]:checked').value, base = $('input[name=base]:checked').value, days = Math.max(1, Math.ceil(v / PER_DAY));
  want = v * RATE[reg]; const s = Math.sqrt(v * 2);
  $('#suml').innerHTML = [`Ставка от ${fmt(RATE[reg])} ₽ за м²${reg === 'r' ? ' на готовое основание' : ''}`, `Это примерно ${Math.max(1, Math.round(s))} × ${Math.max(1, Math.round(s / 2))} м`, `Укладка от ${days} ${plural(days, 'дня', 'дней', 'дней')}`,
    base === 'грунт' ? 'Сначала сделаем твёрдое основание, его считаем отдельно' : '', reg === 'r' && v < 300 ? 'В регионы выезжаем от 300 м²' : ''].filter(Boolean).map((t) => `<li>${t}</li>`).join('');
  summary = `${fmt(v)} м², ${reg === 's' ? 'Саратов и область' : 'другой регион'}, сейчас ${base}`;
  if (touched) $('#lsum').textContent = `В заявке: ${summary}`;
  plan(); roll();
}
let rolling = 0;
function roll() { if (calm) { shown = want; $('#sumv').textContent = fmt(want); return; } const id = ++rolling, from = shown, t0 = performance.now();
  const f = (now) => { if (id !== rolling) return; const k = clamp((now - t0) / 500, 0, 1); shown = from + (want - from) * (1 - (1 - k) ** 3); $('#sumv').textContent = fmt(shown); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
const track = () => { const r = $('#area'); r.style.setProperty('--p', `${(r.value - r.min) / (r.max - r.min) * 100}%`); };
$('#area').addEventListener('input', (e) => { $('#arean').value = e.target.value; track(); touched = true; calc(); });
$('#arean').addEventListener('input', (e) => { $('#area').value = e.target.value; track(); touched = true; calc(); });
$('#cf').addEventListener('change', () => { touched = true; calc(); });
track(); calc();

// ---------- план площадки: машина 4,5 × 1,8 м и человек для масштаба ----------
function plan() {
  const v = clamp(+$('#arean').value || 0, 1, 20000), W = Math.sqrt(v * 2), H = W / 2;
  const k = Math.min(22, 540 / (W + 8), 250 / Math.max(H, 2)), w = W * k, h = H * k, base = 290, x0 = 8;
  const field = COLORS[pick[0]][1], zone = COLORS[pick[1]][1], car = 4.5 * k, cw = 1.8 * k, px = x0 + w + 1.2 * k;
  $('#plan').innerHTML = `<rect x="${x0}" y="${base - h}" width="${w}" height="${h}" fill="${field}" stroke="#fff" stroke-width="4"/>
    <circle cx="${x0 + w / 2}" cy="${base - h / 2}" r="${h * 0.2}" fill="${zone}" stroke="#fff" stroke-width="3"/><path d="M${x0 + w / 2} ${base - h}v${h}" stroke="#fff" stroke-width="3"/>
    <g transform="translate(${px} ${base - cw})" fill="#fff"><rect width="${car}" height="${cw}" rx="${cw * 0.32}"/><rect x="${car * 0.24}" y="${cw * 0.14}" width="${car * 0.5}" height="${cw * 0.72}" rx="${cw * 0.18}" fill="#15181a" opacity=".55"/></g>
    <g transform="translate(${Math.min(628, px + car / 2)} ${base - cw - 0.5 * k}) scale(${k * 1.75 / 40})" fill="#fff" stroke="#fff" stroke-width="5" stroke-linecap="round"><circle cy="-35" r="5" stroke="none"/><path d="M0-27V-14L-7 0M0-14L7 0M-8-20L0-25L8-20" fill="none"/></g>
    <text x="${x0}" y="${base + 28}" fill="#fff" font-size="24" font-weight="600">${Math.max(1, Math.round(W))} × ${Math.max(1, Math.round(H))} м</text>`;
}

// ---------- заявка ----------
// ПОКА ЗАЯВКА НИКУДА НЕ ОТПРАВЛЯЕТСЯ САМА: посетителю предлагают СМС, письмо или звонок.
// Отправку через сервер подключать здесь, в bindForm.
const PHONE = '+79061541639', MAIL = 'spsar64@yandex.ru';
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function bindForm(form, phone, agree, perr, aerr, box, done, context) {
  $(form).addEventListener('submit', (e) => {
    e.preventDefault();
    const p = $(phone).value.trim(), good = p.replace(/\D/g, '').length >= 10, ok = $(agree).checked;
    $(perr).textContent = good ? '' : 'Введите номер полностью, не меньше 10 цифр'; $(aerr).textContent = ok ? '' : 'Без согласия мы не можем принять номер';
    $(phone).setAttribute('aria-invalid', !good);
    if (!good) return $(phone).focus(); if (!ok) return $(agree).focus();
    const text = `Телефон ${p}. ${context()}`, sms = matchMedia('(pointer: coarse)').matches, q = encodeURIComponent(text), d = $(done);
    d.innerHTML = `<h3>Заявка готова, осталось отправить</h3><p>${esc(text)}</p><div class="row2">${sms ? `<a class="btn" href="sms:${PHONE}?&body=${q}">Отправить СМС</a>` : ''}<a class="btn${sms ? ' line' : ''}" href="mailto:${MAIL}?subject=${encodeURIComponent('Заявка с сайта')}&body=${q}">Отправить письмом</a><button class="btn line" type="button">Скопировать текст</button><a class="btn line" href="tel:+79061541639">Позвонить 8 (906) 154-16-39</a></div>`;
    d.querySelector('button').onclick = async (ev) => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = 'Скопировано'; } catch { getSelection().selectAllChildren(d.querySelector('p')); b.textContent = 'Текст выделен, скопируйте'; } };
    $(box).hidden = true; $(box).style.display = 'none'; d.hidden = false; d.focus();
  });
}
const colorsText = () => `Цвета: поле ${COLORS[pick[0]][0]}, зоны ${COLORS[pick[1]][0]}`;
bindForm('#lead', '#phone', '#agree', '#perr', '#aerr', '#lf', '#ldone', () => [touched && `Укладка: ${summary}.`, painted && `${colorsText()}.`].filter(Boolean).join(' ') || 'Нужна консультация.');

// ---------- комплект оборудования ----------
const picked = () => $$('#kitg input').map((c, i) => c.checked && UNITS[i]).filter(Boolean);
const total = () => picked().reduce((a, u) => a + u.p, 0);
$('#kitg').innerHTML = UNITS.map((u, i) => `<label><input type="checkbox" id="kit${i}" ${i === 1 ? '' : 'checked'}><img src="img/${u.i}.jpg" alt="" loading="lazy" ${u.fit ? 'style="object-fit:contain;background:#fefefe"' : ''}><span>${u.n}<b>${fmt(u.p)} <small class="rub">₽</small></b></span></label>`).join('');
function kit() {
  const list = picked(), mix = list.some((u) => u.n.startsWith('Миксер')), rest = list.some((u) => !u.n.startsWith('Миксер'));
  $('#kits').innerHTML = `${fmt(total())} <small class="rub">₽</small>`;
  $('#kitn').textContent = list.length ? [rest && 'Каток и тележку бесплатно довезём до терминала транспортной компании.', mix && 'Миксеры отправляем в любую точку России.'].filter(Boolean).join(' ') : 'Отметьте хотя бы одну машину.';
  $('#kit .ks .btn').disabled = !list.length;
  const on = $$('#kitg input').map((c, i) => c.checked ? i : '').filter((i) => i !== '').join();
  $$('[data-kit]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kit === on));
}
$('#kitg').addEventListener('change', kit);
$$('[data-kit]').forEach((b) => { b.onclick = () => { const want = b.dataset.kit.split(',').map(Number); $$('#kitg input').forEach((c, i) => { c.checked = want.includes(i); }); kit(); }; });
kit();

// ---------- окно заявки: знает, откуда его открыли ----------
const dlg = $('#ask'); let ctx = [], opener = null;
function ask(kind, unit) {
  const est = `Площадка ${summary}. Ориентир от ${fmt(want)} ₽.`;
  const u = UNITS.find((x) => x.n === unit);
  const [title, lines] = {
    any: ['Перезвоним и посчитаем', [touched && est, painted && colorsText()]],
    colors: ['Такая площадка, как вы выбрали', [colorsText(), touched && est]],
    calc: ['Точный расчёт вашей площадки', [est, painted && colorsText()]],
    work: ['Сделаем вам так же', [`Пример: ${object}`]],
    unit: [`Заказ: ${unit}`, [u && `Цена ${fmt(u.p)} ₽`]],
    kit: ['Заказ комплекта', [picked().map((x) => x.n).join(', '), `Итого ${fmt(total())} ₽`]],
    rent: ['Аренда оборудования', ['Узнать цену и условия аренды']],
  }[kind];
  ctx = [title, ...lines.filter(Boolean)];
  $('#ah').textContent = title; $('#awhat').innerHTML = lines.filter(Boolean).map((t) => `<li>${esc(t)}</li>`).join('');
  const f = dlg.querySelector('.f'); f.hidden = false; f.style.display = 'grid'; dlg.querySelector('.done').hidden = true;
  $('#aperr').textContent = $('#aaerr').textContent = '';
  opener = document.activeElement; dlg.showModal(); $('#ah').tabIndex = -1; $('#ah').focus();
}
bindForm('#askf', '#aphone', '#aagree', '#aperr', '#aaerr', '#askf .f', '#askf .done', () => ctx.map((t) => t.replace(/\.$/, '')).join('. ') + '.');
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask, b.dataset.unit); });
dlg.querySelector('.x').onclick = () => dlg.close();
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => opener?.focus({ preventScroll: true }));

// ---------- панель на телефоне: кнопка меняется вместе с разделом ----------
const bar = $('#bar'), barb = $('#barb'); let barDo = () => {};
barb.onclick = () => barDo();
function dock() {
  const mid = innerHeight * 0.55, at = (el) => { const r = el.getBoundingClientRect(); return r.top < mid && r.bottom > mid; };
  let label = 'Оставить заявку', act = () => ask('any');
  if (at(steps[steps.length - 1])) { label = 'Хочу такую площадку'; act = () => ask('colors'); }
  else if (at(stage)) { label = 'Рассчитать цену'; act = () => $('#calc').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  else if (at($('#works'))) { label = 'Хочу так же'; act = () => ask('work'); }
  else if (at($('#calc'))) { label = 'Получить расчёт'; act = () => ask('calc'); }
  else if (at($('#kit'))) { label = 'Заказать комплект'; act = () => ask('kit'); }
  else if (at($('#units'))) { const u = $$('.unit').findIndex(at); if (u >= 0) { label = `Заказать: ${UNITS[u].n.toLowerCase()}`; act = () => ask('unit', UNITS[u].n); } }
  if (barb.textContent !== label) barb.textContent = label; barDo = act;
  bar.classList.toggle('on', scrollY > stage.offsetTop + innerHeight * 0.5 && $('#contacts').getBoundingClientRect().top > innerHeight * 0.6);
}

// ---------- мяч скачет по шагам заказа ----------
const trackEl = $('#track'), ball = $('#ball'), lis = $$('#track li');
let bp = 0, bq = 0, bouncing = false;
function placeBall() {
  const t = trackEl.getBoundingClientRect(), r = lis.map((l) => l.getBoundingClientRect()), col = innerWidth <= 980;
  const n = lis.length - 1, i = Math.min(n - 1, Math.floor(bp * n)), f = bp * n - i, up = Math.sin(f * Math.PI);
  const sq = Math.abs(bq - bp) < 0.004 ? 1 : 1 - 0.24 * Math.max(0, 1 - up * 6);
  if (col) { const y0 = r[i].top - t.top, y1 = r[i + 1].top - t.top; ball.style.transform = `translate(${-up * 13}px,${y0 + (y1 - y0) * f}px) rotate(${bp * 540}deg)`; }
  else { const x0 = r[i].left - t.left, x1 = r[i + 1].left - t.left; ball.style.transform = `translate(${x0 + (x1 - x0) * f}px,${-up * 78}px) scale(${2 - sq},${sq})`; }
  lis.forEach((l, k) => l.classList.toggle('on', calm || bp >= k / n - 0.03));
}
function roll2() { bp += (bq - bp) * 0.14; placeBall(); if (Math.abs(bq - bp) > 0.001) requestAnimationFrame(roll2); else { bp = bq; placeBall(); bouncing = false; } }
function aim() {
  const r = trackEl.getBoundingClientRect(), col = innerWidth <= 980;
  bq = calm ? 1 : clamp((innerHeight * (col ? 0.6 : 0.95) - r.top) / (col ? r.height * 0.85 : innerHeight * 0.6), 0, 1);
  if (!bouncing) { bouncing = true; requestAnimationFrame(roll2); }
}
if (calm) ball.style.display = 'none';

// ---------- движение страницы ----------
const see = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; see.unobserve(e.target); e.target.classList.add('on');
  const n = +e.target.dataset.n; if (n && !calm) { const node = e.target.firstChild, from = +(e.target.dataset.from || 0), t0 = performance.now(); const f = (now) => { const k = clamp((now - t0) / 1300, 0, 1); node.nodeValue = Math.round(from + (n - from) * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } }), { threshold: 0.35 });
// заголовок обрезан до появления, поэтому следим за ним с нулевым порогом
const seeRoll = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seeRoll.unobserve(e.target.firstElementChild ?? e.target); e.target.querySelector(':scope > .roll, .roll')?.classList.add('on'); } }), { rootMargin: '0px 0px -18% 0px' });
$$('.roll').forEach((r) => seeRoll.observe(r.parentElement)); $$('[data-n]').forEach((r) => see.observe(r));

const lines = $$('.court path'), calcS = $('#calc'), mar = $('#mar'), top = $('.top');
lines.forEach((l) => { l.style.strokeDasharray = 1; });
let py = scrollY, mx = 0, vel = 0;
const onScroll = () => {
  const y = scrollY, d = y - py; vel += d; py = y;
  const past = y > stage.offsetTop + stage.offsetHeight - 170;
  top.classList.toggle('solid', past); if (Math.abs(d) > 3) top.classList.toggle('hide', past && d > 0 && innerWidth <= 760);
  dock(); aim();
  const r = calcS.getBoundingClientRect(), k = calm ? 1 : clamp((innerHeight - r.top) / (innerHeight * 1.05), 0, 1);
  lines.forEach((l, i) => { l.style.strokeDashoffset = 1 - clamp(k * 1.5 - i * 0.12, 0, 1); });
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
if (!calm) { let on = false; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(mar.parentElement);
  const f = () => { requestAnimationFrame(f); vel *= 0.9; if (!on) return; mx -= 1.1 + Math.min(18, Math.abs(vel) * 0.09); const h = mar.scrollWidth / 2; if (-mx > h) mx += h; mar.style.transform = `translate3d(${mx}px,0,0)`; }; f(); }
const rail = $('#rail'), slide = (d) => rail.scrollBy({ left: d * (rail.firstElementChild.offsetWidth + 24), behavior: calm ? 'auto' : 'smooth' });
$('#ln').onclick = () => slide(1); $('#lp').onclick = () => slide(-1);
rail.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); slide(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1); } });
})();
