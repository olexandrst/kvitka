/* Ядро: утиліти, дати, стан, модальні вікна, сповіщення, іконки */
window.K = window.K || {};
(function (K) {
  'use strict';

  K.views = K.views || {};

  /* ---------- DOM ---------- */
  K.$ = (s, r = document) => r.querySelector(s);
  K.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  K.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  K.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  /* ---------- Дати ---------- */
  K.MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
  K.MONTHS_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  K.WD = ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', "П'ятниця", 'Субота'];
  K.WD_SHORT = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

  K.today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  K.iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  K.parse = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  K.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  K.rel = (n) => K.iso(K.addDays(K.today(), n));
  K.todayIso = () => K.iso(K.today());
  K.diffDays = (a, b) => Math.round((K.parse(a) - K.parse(b)) / 86400000);
  K.fmt = (iso, withWd) => {
    const d = K.parse(iso);
    const s = `${d.getDate()} ${K.MONTHS_GEN[d.getMonth()]}`;
    return withWd ? `${K.WD[d.getDay()]}, ${s}` : s;
  };
  K.plural = (n, one, few, many) => {
    n = Math.abs(n) % 100; const n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  };
  K.relLabel = (iso) => {
    const n = K.diffDays(iso, K.todayIso());
    if (n === 0) return 'сьогодні';
    if (n === 1) return 'завтра';
    if (n === -1) return 'вчора';
    if (n > 1) return `через ${n} ${K.plural(n, 'день', 'дні', 'днів')}`;
    return `${-n} ${K.plural(-n, 'день', 'дні', 'днів')} тому`;
  };
  K.mondayOf = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  K.money = (n) => Number(n).toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₴';
  K.nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  K.toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  /* ---------- Семестр і розклад ---------- */
  K.SLOTS = [
    { n: 1, from: '08:30', to: '09:50' },
    { n: 2, from: '10:05', to: '11:25' },
    { n: 3, from: '11:40', to: '13:00' },
    { n: 4, from: '13:30', to: '14:50' },
    { n: 5, from: '15:05', to: '16:25' },
  ];
  K.semesterStart = (date = K.today()) => {
    const y = date.getFullYear(), m = date.getMonth();
    if (m >= 8) return new Date(y, 8, 1);
    if (m === 0) return new Date(y - 1, 8, 1);
    return new Date(y, 1, 2);
  };
  K.weekInfo = (date = K.today()) => {
    const ws = K.mondayOf(K.semesterStart(date));
    const n = Math.max(1, Math.floor((K.mondayOf(date) - ws) / (7 * 86400000)) + 1);
    const odd = n % 2 === 1;
    return { n, parity: odd ? 'odd' : 'even', label: odd ? 'Чисельник' : 'Знаменник' };
  };
  K.classesOn = (date) => {
    const wd = date.getDay();
    if (wd === 0 || wd === 6) return [];
    const p = K.weekInfo(date).parity;
    return K.DATA.schedule.filter((c) => c.day === wd && (c.week === 'all' || c.week === p)).sort((a, b) => a.slot - b.slot);
  };
  K.subj = (id) => K.DATA.subjects.find((s) => s.id === id) || { id: 'personal', name: 'Особисте', short: 'Особисте', color: '#8a8fa3' };

  /* ---------- Оцінки ---------- */
  K.ects = (n) => (n >= 90 ? 'A' : n >= 82 ? 'B' : n >= 74 ? 'C' : n >= 64 ? 'D' : n >= 60 ? 'E' : n >= 35 ? 'FX' : 'F');
  K.national = (n) => (n >= 90 ? 'Відмінно' : n >= 74 ? 'Добре' : n >= 60 ? 'Задовільно' : 'Незадовільно');
  K.gradeClass = (n) => (n >= 90 ? 'g-a' : n >= 74 ? 'g-b' : n >= 60 ? 'g-c' : 'g-f');
  K.subjTotal = (s) => s.parts.reduce((a, p) => a + (p.score ?? 0), 0);
  K.subjMaxSoFar = (s) => s.parts.filter((p) => p.score != null).reduce((a, p) => a + p.max, 0);
  K.subjPercent = (s) => { const m = K.subjMaxSoFar(s); return m ? Math.round((K.subjTotal(s) / m) * 1000) / 10 : 0; };
  K.currentAvg = () => {
    const list = K.DATA.subjects.filter((s) => s.parts.length);
    const v = list.reduce((a, s) => a + K.subjPercent(s), 0) / list.length;
    return Math.round(v * 10) / 10;
  };
  K.totalAvg = () => {
    let sum = 0, cr = 0;
    K.DATA.history.forEach((sem) => sem.subjects.forEach((s) => { sum += s.score * s.credits; cr += s.credits; }));
    return Math.round((sum / cr) * 10) / 10;
  };

  /* ---------- Стан ---------- */
  const LS_KEY = 'kvitka-cabinet-v1';
  K.load = () => { try { const raw = localStorage.getItem(LS_KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) return s; } } catch (e) { /* немає сховища */ } return null; };
  K.save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(K.state)); } catch (e) { /* ігноруємо */ } };
  K.resetState = () => { try { localStorage.removeItem(LS_KEY); } catch (e) { /* ігноруємо */ } K.state = K.initialState(); K.save(); };

  /* ---------- Іконки ---------- */
  const P = {
    home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
    clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 7v5l3 2',
    chart: 'M3 21h18 M6 17v-6 M11 17V6 M16 17v-4 M21 17V9',
    check: 'M4 4h16v16H4z M8 12l3 3 5-6',
    calendar: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4',
    book: 'M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z',
    food: 'M7 3v8 M4 3v5a3 3 0 0 0 6 0V3 M7 11v10 M18 3c-2 2-3 5-3 8h3v10',
    pen: 'M4 20h4L19 9l-4-4L4 16z M14 6l4 4',
    timer: 'M12 9v4l2.5 2 M9 2h6 M12 5a8 8 0 1 0 0 16a8 8 0 1 0 0-16z',
    news: 'M4 5h13v14H6a2 2 0 0 1-2-2z M17 9h3v8a2 2 0 0 1-2 2 M8 9h5 M8 13h5',
    user: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8z M4 21a8 8 0 0 1 16 0',
    bell: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z M10 21h4',
    search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M20 20l-4-4',
    sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
    moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
    menu: 'M4 6h16 M4 12h16 M4 18h16',
    plus: 'M12 5v14 M5 12h14',
    minus: 'M5 12h14',
    x: 'M6 6l12 12 M18 6L6 18',
    trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    cart: 'M3 4h2l2.4 11h11L21 7H6 M9 20h.01 M18 20h.01',
    wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3z M3 7l12-4v4 M16 13h2',
    play: 'M7 4l13 8-13 8z',
    pause: 'M7 4h3v16H7z M14 4h3v16h-3z',
    reset: 'M4 12a8 8 0 1 0 3-6.2 M4 4v4h4',
    pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z M12 7a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
    edit: 'M4 20h4L19 9l-4-4L4 16z',
    arrow: 'M5 12h14 M13 6l6 6-6 6',
    flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 3s1-3 0-6z',
    trophy: 'M8 4h8v5a4 4 0 0 1-8 0z M8 6H4v1a4 4 0 0 0 4 4 M16 6h4v1a4 4 0 0 1-4 4 M12 13v4 M8 21h8 M9 17h6v4H9z',
    mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
    phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15 M5 19l7-7',
    info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 11v6 M12 7.5v.5',
    logout: 'M10 4H5v16h5 M15 8l4 4-4 4 M19 12H9',
  };
  const FILLED = { play: 1, pause: 1 };
  K.icon = (name, size = 20) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${FILLED[name] ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${FILLED[name] ? 0 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${P[name] || P.info}"/></svg>`;

  /* ---------- Тости ---------- */
  K.toast = (msg, kind = 'ok') => {
    const box = K.$('#toasts');
    const el = document.createElement('div');
    el.className = `toast toast-${kind}`;
    el.innerHTML = `<span class="toast-dot"></span><span>${msg}</span>`;
    box.append(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3200);
  };

  /* ---------- Модальні вікна ---------- */
  K.modal = ({ title, body, submitText = 'Зберегти', onSubmit, wide, extraFoot = '' }) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `
      <div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${K.esc(title)}">
        <div class="modal-head"><h3>${title}</h3><button type="button" class="icon-btn" data-close aria-label="Закрити">${K.icon('x')}</button></div>
        <form class="modal-body" novalidate>
          ${body}
          ${onSubmit || extraFoot ? `<div class="modal-actions">${extraFoot}<span class="grow"></span><button type="button" class="btn btn-ghost" data-close>Скасувати</button>${onSubmit ? `<button class="btn btn-primary" type="submit">${submitText}</button>` : ''}</div>` : ''}
        </form>
      </div>`;
    const close = () => { wrap.classList.remove('show'); document.removeEventListener('keydown', onKey); setTimeout(() => wrap.remove(), 200); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) close(); });
    wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
    const form = K.$('form', wrap);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!onSubmit) return;
      const req = K.$$('[required]', form).find((i) => !String(i.value).trim());
      if (req) { req.classList.add('invalid'); req.focus(); return; }
      const data = Object.fromEntries(new FormData(form));
      if (onSubmit(data, form) !== false) close();
    });
    document.addEventListener('keydown', onKey);
    document.body.append(wrap);
    requestAnimationFrame(() => { wrap.classList.add('show'); const f = K.$('input:not([type=hidden]),textarea,select', wrap); if (f) f.focus(); });
    return { close, el: wrap };
  };

  /* ---------- Дрібні компоненти ---------- */
  K.progress = (pct, cls = '') => `<div class="progress ${cls}"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`;
  K.ring = (pct, size = 120, stroke = 10, label = '', sub = '') => {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring-bg"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      </svg>
      <div class="ring-label"><strong>${label}</strong>${sub ? `<small>${sub}</small>` : ''}</div>
    </div>`;
  };
  K.empty = (text, ico = 'sparkle') => `<div class="empty">${K.icon(ico, 28)}<p>${text}</p></div>`;
  K.hashColor = (str) => { let h = 0; for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
})(window.K);
