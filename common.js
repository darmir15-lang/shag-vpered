// Общее для всех страниц: согласие на cookie + Яндекс Метрика и кнопка мессенджеров.
(() => {
  const METRIKA = 53047807, KEY = 'sv-consent', VERSION = '2026-12-22', YEAR = 365 * 24 * 3600 * 1000;
  const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && c.v === VERSION && Date.now() - c.t < YEAR ? c : null; } catch { return null; } };
  const save = (yes) => { try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, yes, t: Date.now() })); } catch {} };

  let counting = false;
  function metrika() {
    // на своём компьютере статистику не считаем
    if (counting || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])|\.github\.io$/.test(location.hostname)) return;
    counting = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const s = document.createElement('script'); s.async = true; s.src = 'https://mc.yandex.ru/metrika/tag.js'; document.head.append(s);
    window.ym(METRIKA, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }

  function forget() {
    const host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n.startsWith('_ym')).forEach((n) => {
      for (const d of ['', `;domain=${host}`, `;domain=.${host}`]) document.cookie = `${n}=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT${d}`;
    });
    try { Object.keys(localStorage).filter((n) => n.startsWith('_ym')).forEach((n) => localStorage.removeItem(n)); } catch {}
  }

  let box = null;
  function banner() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'ck'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Файлы cookie');
    box.innerHTML = '<b>Файлы cookie</b><p>Мы используем файлы cookie и Яндекс Метрику с Вебвизором, чтобы понимать, как посетители пользуются сайтом. Нажимая «Принять», вы даёте согласие на веб-аналитику на условиях <a href="cookies.html">Политики использования файлов cookie</a>. Можно отказаться — сайт и форма заявки продолжат работать.</p><div><button type="button" data-ck="yes">Принять</button><button type="button" data-ck="no">Отклонить</button></div>';
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ck]'); if (!b) return;
      const yes = b.dataset.ck === 'yes', was = read()?.yes;
      save(yes); box.remove(); box = null;
      if (yes) metrika(); else { forget(); if (was) location.reload(); }
    });
    document.body.append(box);
  }

  document.addEventListener('click', (e) => { if (e.target.closest('a[href="#opencookiebanner"]')) { e.preventDefault(); banner(); } });
  const c = read(); if (!c) banner(); else if (c.yes) metrika();

  // Кнопка мессенджеров в правом нижнем углу: её код лежит в messenger.html.
  fetch('messenger.html').then((r) => (r.ok ? r.text() : '')).then((html) => {
    const wrap = document.createElement('div'); wrap.innerHTML = html;
    wrap.querySelectorAll('script').forEach((old) => { const n = document.createElement('script'); [...old.attributes].forEach((a) => n.setAttribute(a.name, a.value)); n.textContent = old.textContent; old.replaceWith(n); });
    if (wrap.firstElementChild) document.body.append(wrap);
  }).catch(() => {});
})();
