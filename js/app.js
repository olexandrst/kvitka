/* Каркас застосунку: навігація, роутер, пошук, сповіщення, тема */
(function (K) {
  'use strict';

  K.state = K.load() || K.initialState();
  K.save();

  K.ROUTES = [
    { id: 'home', title: 'Головна', icon: 'home' },
    { id: 'schedule', title: 'Розклад', icon: 'clock' },
    { id: 'grades', title: 'Оцінки', icon: 'chart' },
    { id: 'tasks', title: 'Завдання', icon: 'check' },
    { id: 'calendar', title: 'Календар', icon: 'calendar' },
    { id: 'library', title: 'Бібліотека', icon: 'book' },
    { id: 'food', title: 'Харчування', icon: 'food' },
    { id: 'diary', title: 'Щоденник', icon: 'pen' },
    { id: 'focus', title: 'Фокус', icon: 'timer' },
    { id: 'news', title: 'Новини', icon: 'news' },
    { id: 'profile', title: 'Профіль', icon: 'user' },
  ];

  /* ---------- Навігація ---------- */
  const nav = K.$('#nav');
  const navBadge = (id) => {
    const s = K.state, t = K.todayIso();
    if (id === 'tasks') { const n = s.tasks.filter((x) => x.status !== 'done' && K.diffDays(x.due, t) <= 2).length; return n ? `<span class="nav-badge">${n}</span>` : ''; }
    if (id === 'news') { const n = K.NEWS(K.rel).filter((x) => !s.news.read.includes(x.id)).length; return n ? `<span class="nav-badge soft">${n}</span>` : ''; }
    if (id === 'food') { const n = s.orders.filter((o) => o.status === 'ready').length; return n ? `<span class="nav-badge ok">${n}</span>` : ''; }
    if (id === 'library') { const n = s.loans.filter((l) => K.diffDays(l.due, t) <= 2).length; return n ? `<span class="nav-badge">${n}</span>` : ''; }
    return '';
  };
  K.renderNav = () => {
    const cur = K.routeId();
    nav.innerHTML = K.ROUTES.map((r) => `<a href="#/${r.id}" class="nav-item ${cur === r.id ? 'active' : ''}">${K.icon(r.icon)}<span>${r.title}</span>${navBadge(r.id)}</a>`).join('');
  };

  /* ---------- Роутер ---------- */
  K.views = K.views || {};
  K.routeId = () => (location.hash.replace(/^#\/?/, '').split('?')[0] || 'home');
  K.query = () => new URLSearchParams(location.hash.split('?')[1] || '');
  let cleanup = null;
  K.render = (keepScroll) => {
    const id = K.views[K.routeId()] ? K.routeId() : 'home';
    const route = K.ROUTES.find((r) => r.id === id);
    const view = K.views[id];
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* ignore */ } }
    cleanup = null;
    const y = window.scrollY;
    const el = document.createElement('div');
    el.className = `view view-${id}`;
    K.$('#main').replaceChildren(el);
    K.$('#pageTitle').textContent = route.title;
    K.$('#pageSub').textContent = view.sub ? view.sub() : '';
    document.title = `${route.title} · Кабінет студента «Квітка»`;
    cleanup = view.render(el) || null;
    K.renderNav();
    K.renderBell();
    window.scrollTo(0, keepScroll ? y : 0);
    document.body.classList.remove('nav-open');
  };
  K.rerender = () => K.render(true);
  window.addEventListener('hashchange', () => K.render(false));

  /* ---------- Тема ---------- */
  const themeBtn = K.$('#themeBtn');
  const isDark = () => {
    const t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  };
  K.setTheme = (t) => {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('kvitka-theme', t); } catch (e) { /* ignore */ }
    themeBtn.innerHTML = K.icon(t === 'dark' ? 'sun' : 'moon');
  };
  themeBtn.innerHTML = K.icon(isDark() ? 'sun' : 'moon');
  themeBtn.addEventListener('click', () => K.setTheme(isDark() ? 'light' : 'dark'));

  /* ---------- Мобільне меню ---------- */
  K.$('#menuBtn').innerHTML = K.icon('menu');
  K.$('#menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  K.$('#scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));

  /* ---------- Сповіщення ---------- */
  const bellBtn = K.$('#bellBtn'), notifs = K.$('#notifs'), bellBadge = K.$('#bellBadge');
  bellBtn.innerHTML = K.icon('bell');
  K.notifications = () => {
    const s = K.state, t = K.todayIso(), list = [];
    s.orders.filter((o) => o.status === 'ready').forEach((o) => list.push({ kind: 'ok', text: `Замовлення <b>#${o.code}</b> готове — заберіть у їдальні «Соняшник»`, href: '#/food' }));
    s.tasks.filter((x) => x.status !== 'done').forEach((x) => {
      const d = K.diffDays(x.due, t);
      if (d < 0) list.push({ kind: 'danger', text: `Прострочено: <b>${K.esc(x.title)}</b>`, href: '#/tasks' });
      else if (d <= 2) list.push({ kind: 'warn', text: `Дедлайн ${K.relLabel(x.due)}: <b>${K.esc(x.title)}</b>`, href: '#/tasks' });
    });
    s.loans.forEach((l) => {
      const b = K.DATA.books.find((x) => x.id === l.bookId); const d = K.diffDays(l.due, t);
      if (d < 0) list.push({ kind: 'danger', text: `Прострочено повернення: <b>${K.esc(b.title)}</b>`, href: '#/library?tab=loans' });
      else if (d <= 2) list.push({ kind: 'warn', text: `Поверніть ${K.relLabel(l.due)}: <b>${K.esc(b.title)}</b>`, href: '#/library?tab=loans' });
    });
    s.events.filter((e) => e.date === t).forEach((e) => list.push({ kind: 'info', text: `Сьогодні${e.time ? ' о ' + e.time : ''}: <b>${K.esc(e.title)}</b>`, href: '#/calendar' }));
    if (s.balance < 100) list.push({ kind: 'warn', text: `На харчовій картці лише <b>${K.money(s.balance)}</b>`, href: '#/food' });
    const unread = K.NEWS(K.rel).filter((n) => !s.news.read.includes(n.id)).length;
    if (unread) list.push({ kind: 'info', text: `${unread} ${K.plural(unread, 'нова новина', 'нові новини', 'нових новин')} університету`, href: '#/news' });
    return list;
  };
  K.renderBell = () => {
    const list = K.notifications();
    bellBadge.hidden = !list.length;
    bellBadge.textContent = list.length;
    notifs.innerHTML = `<div class="dropdown-head">Сповіщення <span class="muted">${list.length}</span></div>` +
      (list.length ? list.map((n) => `<a class="notif notif-${n.kind}" href="${n.href}"><span class="dot"></span><span>${n.text}</span></a>`).join('') : `<div class="notif-empty">Усе спокійно ✨</div>`);
  };
  bellBtn.addEventListener('click', (e) => { e.stopPropagation(); notifs.hidden = !notifs.hidden; });
  notifs.addEventListener('click', (e) => { if (e.target.closest('a')) notifs.hidden = true; });
  document.addEventListener('click', (e) => { if (!e.target.closest('.bell-wrap')) notifs.hidden = true; if (!e.target.closest('#search')) K.$('#searchResults').hidden = true; });

  /* ---------- Глобальний пошук ---------- */
  K.$('.search-ico').innerHTML = K.icon('search', 18);
  const sInput = K.$('#searchInput'), sRes = K.$('#searchResults');
  const norm = (s) => String(s).toLowerCase();
  const doSearch = () => {
    const q = norm(sInput.value.trim());
    if (q.length < 2) { sRes.hidden = true; return; }
    const groups = [
      ['Предмети', K.DATA.subjects.filter((s) => norm(s.name + s.teacher).includes(q)).map((s) => ({ t: s.name, d: s.teacher, href: '#/grades' }))],
      ['Завдання', K.state.tasks.filter((x) => norm(x.title).includes(q)).map((x) => ({ t: x.title, d: `${K.subj(x.subj).name} · ${K.fmt(x.due)}`, href: '#/tasks' }))],
      ['Книги', K.DATA.books.filter((b) => norm(b.title + b.author).includes(q)).map((b) => ({ t: b.title, d: b.author, href: `#/library?q=${encodeURIComponent(b.title)}` }))],
      ['Меню', K.DATA.menu.filter((m) => norm(m.name).includes(q)).map((m) => ({ t: `${m.emoji} ${m.name}`, d: K.money(m.price), href: '#/food' }))],
      ['Новини', K.NEWS(K.rel).filter((n) => norm(n.title + n.text).includes(q)).map((n) => ({ t: n.title, d: n.cat, href: '#/news' }))],
      ['Події', K.state.events.filter((e) => norm(e.title).includes(q)).map((e) => ({ t: e.title, d: K.fmt(e.date), href: `#/calendar?d=${e.date}` }))],
    ].filter((g) => g[1].length);
    sRes.innerHTML = groups.length
      ? groups.map(([name, items]) => `<div class="sr-group">${name}</div>` + items.slice(0, 4).map((i) => `<a class="sr-item" href="${i.href}"><strong>${K.esc(i.t)}</strong><small>${K.esc(i.d)}</small></a>`).join('')).join('')
      : `<div class="notif-empty">Нічого не знайдено за «${K.esc(sInput.value)}»</div>`;
    sRes.hidden = false;
  };
  sInput.addEventListener('input', doSearch);
  sInput.addEventListener('focus', doSearch);
  sRes.addEventListener('click', (e) => { if (e.target.closest('a')) { sRes.hidden = true; sInput.value = ''; } });
  sInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const a = K.$('a', sRes); if (a) { location.hash = a.getAttribute('href'); sRes.hidden = true; sInput.value = ''; } }
    if (e.key === 'Escape') { sRes.hidden = true; sInput.blur(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && (!K.isAuthed || K.isAuthed()) && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); sInput.focus(); }
  });

  /* ---------- Глобальний «пульс»: таймер фокусу та замовлення ---------- */
  setInterval(() => {
    if (K.timerTick) K.timerTick();
    if (K.ordersTick) K.ordersTick();
  }, 1000);

  K.render(false);
})(window.K);
