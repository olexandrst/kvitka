/* Бібліотека: каталог, видача, обране */
(function (K) {
  'use strict';
  const LIMIT = 5;
  let tab = 'catalog', cat = 'all', sort = 'rating', q = '';

  const cover = (b, big) => {
    const h = K.hashColor(b.id) % 360;
    return `<div class="cover ${big ? 'big' : ''}" style="--h:${h}">
      <span class="cover-cat">${K.esc(b.cat)}</span>
      <strong>${K.esc(b.title)}</strong>
      <small>${K.esc(b.author.split(',')[0])}</small>
    </div>`;
  };
  const available = (b) => b.copies - (K.state.loans.some((l) => l.bookId === b.id) ? 1 : 0);
  const onLoan = (id) => K.state.loans.find((l) => l.bookId === id);

  const borrow = (b) => {
    const s = K.state;
    if (onLoan(b.id)) return K.toast('Ця книга вже у тебе', 'warn');
    if (s.loans.length >= LIMIT) return K.toast(`Ліміт — ${LIMIT} книг одночасно`, 'danger');
    if (b.copies <= 0) {
      if (s.reservations.includes(b.id)) return K.toast('Книгу вже заброньовано', 'warn');
      s.reservations.push(b.id); K.save();
      return K.toast(`«${K.esc(b.title)}» заброньовано — повідомимо, коли звільниться 🔔`);
    }
    s.loans.push({ bookId: b.id, taken: K.todayIso(), due: K.rel(21), extended: false });
    s.reservations = s.reservations.filter((x) => x !== b.id);
    K.save();
    K.toast(`Книгу видано до ${K.fmt(K.rel(21))}. Забери на абонементі, вікно №2 📚`);
  };

  const details = (b) => {
    const loan = onLoan(b.id), fav = K.state.favorites.includes(b.id), res = K.state.reservations.includes(b.id);
    const m = K.modal({
      title: 'Картка книги',
      wide: true,
      body: `<div class="book-detail">
          ${cover(b, true)}
          <div>
            <h2>${K.esc(b.title)}</h2>
            <p class="muted">${K.esc(b.author)} · ${b.year}</p>
            <div class="kv">
              <div><span>Розділ</span><strong>${K.esc(b.cat)}</strong></div>
              <div><span>Сторінок</span><strong>${b.pages}</strong></div>
              <div><span>Рейтинг читачів</span><strong>★ ${b.rating.toFixed(1)}</strong></div>
              <div><span>Шифр</span><strong>${b.cat.slice(0, 2).toUpperCase()}-${(K.hashColor(b.title) % 9000) + 1000}</strong></div>
              <div><span>Наявність</span><strong>${b.copies > 0 ? `${available(b)} з ${b.copies} прим.` : 'усі примірники на руках'}</strong></div>
              <div><span>Електронна версія</span><strong>${b.year > 1990 ? 'доступна в читальній залі' : 'відсканована, PDF'}</strong></div>
            </div>
            <div class="btn-row">
              ${loan ? `<span class="chip chip-primary">У тебе до ${K.fmt(loan.due)}</span>`
                : `<button type="button" class="btn btn-primary" data-borrow>${b.copies > 0 ? 'Взяти на 21 день' : res ? 'Заброньовано' : 'Забронювати'}</button>`}
              <button type="button" class="btn btn-soft" data-fav>${K.icon('heart', 16)} ${fav ? 'В обраному' : 'В обране'}</button>
            </div>
          </div>
        </div>`,
    });
    m.el.addEventListener('click', (e) => {
      if (e.target.closest('[data-borrow]')) { borrow(b); m.close(); K.rerender(); }
      if (e.target.closest('[data-fav]')) { toggleFav(b.id); m.close(); K.rerender(); }
    });
  };
  const toggleFav = (id) => {
    const f = K.state.favorites;
    const i = f.indexOf(id);
    if (i >= 0) { f.splice(i, 1); K.toast('Прибрано з обраного'); } else { f.push(id); K.toast('Додано в обране ❤️'); }
    K.save();
  };

  K.views.library = {
    sub: () => 'Наукова бібліотека «Квітки» · пн–сб 08:00–20:00',
    render(el) {
      const s = K.state, t = K.todayIso();
      const qp = K.query();
      if (qp.get('q') != null) { q = qp.get('q'); tab = 'catalog'; cat = 'all'; }
      if (qp.get('tab')) tab = qp.get('tab');
      if ([...qp.keys()].length) history.replaceState(null, '', '#/library');

      const norm = q.toLowerCase().trim();
      let books = K.DATA.books.filter((b) => (cat === 'all' || b.cat === cat) && (!norm || (b.title + ' ' + b.author).toLowerCase().includes(norm)));
      if (tab === 'favorites') books = K.DATA.books.filter((b) => s.favorites.includes(b.id));
      books.sort((a, b) => (sort === 'rating' ? b.rating - a.rating : sort === 'year' ? b.year - a.year : a.title.localeCompare(b.title, 'uk')));
      const seats = 40 + (new Date().getHours() * 7 + new Date().getDate()) % 60;

      el.innerHTML = `
        <section class="stats">
          <div class="stat card"><span class="stat-ico" style="--c:#0ea5a4">${K.icon('book')}</span><div><small>На руках</small><strong>${s.loans.length} / ${LIMIT}</strong><em>ліміт абонемента</em></div></div>
          <div class="stat card"><span class="stat-ico" style="--c:#5b4ee6">${K.icon('trophy')}</span><div><small>Прочитано цього року</small><strong>${s.readCount}</strong><em>мета — 15 книг</em></div></div>
          <div class="stat card"><span class="stat-ico" style="--c:#ec4899">${K.icon('heart')}</span><div><small>Обране</small><strong>${s.favorites.length}</strong><em>${s.reservations.length} бронювань</em></div></div>
          <div class="stat card"><span class="stat-ico" style="--c:#f59e0b">${K.icon('pin')}</span><div><small>Вільних місць у залі</small><strong>${seats}</strong><em>читальна зала №2, 3 поверх</em></div></div>
        </section>

        <div class="tabs">
          <button class="tab ${tab === 'catalog' ? 'active' : ''}" data-tab="catalog">Каталог <span class="count">${K.DATA.books.length}</span></button>
          <button class="tab ${tab === 'loans' ? 'active' : ''}" data-tab="loans">Мої книги <span class="count">${s.loans.length}</span></button>
          <button class="tab ${tab === 'favorites' ? 'active' : ''}" data-tab="favorites">Обране <span class="count">${s.favorites.length}</span></button>
        </div>

        ${tab === 'loans' ? `
          <section class="card">
            ${s.loans.length ? `<ul class="loan-list">${s.loans.map((l) => {
              const b = K.DATA.books.find((x) => x.id === l.bookId), d = K.diffDays(l.due, t);
              const pct = Math.max(0, Math.min(100, (K.diffDays(t, l.taken) / Math.max(1, K.diffDays(l.due, l.taken))) * 100));
              return `<li>
                <button class="mini-cover" data-open="${b.id}" style="--h:${K.hashColor(b.id) % 360}" aria-label="${K.esc(b.title)}"></button>
                <div class="loan-info">
                  <strong>${K.esc(b.title)}</strong><small>${K.esc(b.author)}</small>
                  ${K.progress(pct, d < 0 ? 'danger' : d <= 2 ? 'warn' : '')}
                  <small class="${d < 0 ? 'due-over' : d <= 2 ? 'due-soon' : 'muted'}">Взято ${K.fmt(l.taken)} · повернути до ${K.fmt(l.due)} (${K.relLabel(l.due)})</small>
                </div>
                <div class="btn-col">
                  <button class="btn btn-soft sm" data-extend="${b.id}" ${l.extended ? 'disabled' : ''}>${l.extended ? 'Продовжено' : '+14 днів'}</button>
                  <button class="btn btn-ghost sm" data-return="${b.id}">Повернути</button>
                </div>
              </li>`; }).join('')}</ul>` : K.empty('Книг на руках немає. Загляни в каталог!', 'book')}
          </section>
          ${s.reservations.length ? `<section class="card"><div class="card-head"><h3>Бронювання</h3></div><ul class="plain">${s.reservations.map((id) => { const b = K.DATA.books.find((x) => x.id === id); return `<li class="res-item"><span>🔖 ${K.esc(b.title)} <small class="muted">— черга: 1</small></span><button class="btn btn-ghost sm" data-unres="${id}">Скасувати</button></li>`; }).join('')}</ul></section>` : ''}
        ` : `
          ${tab === 'catalog' ? `<div class="toolbar wrap">
            <input class="input grow" type="search" placeholder="Назва або автор…" value="${K.esc(q)}" data-q>
            <select class="input" data-sort aria-label="Сортування">
              <option value="rating" ${sort === 'rating' ? 'selected' : ''}>За рейтингом</option>
              <option value="year" ${sort === 'year' ? 'selected' : ''}>Новіші</option>
              <option value="title" ${sort === 'title' ? 'selected' : ''}>За назвою</option>
            </select>
          </div>
          <div class="chips">
            <button class="chip-btn ${cat === 'all' ? 'active' : ''}" data-cat="all">Усі розділи</button>
            ${K.DATA.bookCats.map((c) => `<button class="chip-btn ${cat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
          </div>` : ''}
          <div class="book-grid">
            ${books.map((b) => `<article class="book" data-open="${b.id}" tabindex="0">
                ${cover(b)}
                <button class="fav ${s.favorites.includes(b.id) ? 'on' : ''}" data-fav="${b.id}" aria-label="Обране">${K.icon('heart', 16)}</button>
                <div class="book-meta">
                  <strong>${K.esc(b.title)}</strong>
                  <small>${K.esc(b.author)} · ${b.year}</small>
                  <span class="book-foot"><span class="rating">★ ${b.rating.toFixed(1)}</span>
                  ${onLoan(b.id) ? '<span class="chip chip-primary">У тебе</span>' : b.copies > 0 ? `<span class="chip chip-ok">${available(b)} в наявності</span>` : '<span class="chip chip-warn">Немає</span>'}</span>
                </div>
              </article>`).join('') || K.empty(tab === 'favorites' ? 'Обране порожнє — тисни ♥ на книгах' : 'Нічого не знайдено', 'search')}
          </div>`}`;

      el.addEventListener('click', (e) => {
        const tb = e.target.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; return K.rerender(); }
        const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; return K.rerender(); }
        const f = e.target.closest('[data-fav]'); if (f) { e.stopPropagation(); toggleFav(f.dataset.fav); return K.rerender(); }
        const ex = e.target.closest('[data-extend]');
        if (ex) { const l = onLoan(ex.dataset.extend); l.due = K.iso(K.addDays(K.parse(l.due), 14)); l.extended = true; K.save(); K.toast(`Продовжено до ${K.fmt(l.due)}`); return K.rerender(); }
        const rt = e.target.closest('[data-return]');
        if (rt) { s.loans = s.loans.filter((l) => l.bookId !== rt.dataset.return); s.readCount++; K.save(); K.toast('Книгу повернуто. +1 до прочитаних 📖'); return K.rerender(); }
        const ur = e.target.closest('[data-unres]');
        if (ur) { s.reservations = s.reservations.filter((x) => x !== ur.dataset.unres); K.save(); K.toast('Бронювання скасовано', 'warn'); return K.rerender(); }
        const o = e.target.closest('[data-open]');
        if (o) details(K.DATA.books.find((b) => b.id === o.dataset.open));
      });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.book')) details(K.DATA.books.find((b) => b.id === e.target.dataset.open)); });
      const qi = K.$('[data-q]', el);
      if (qi) qi.addEventListener('input', () => { q = qi.value; K.rerender(); const n = K.$('[data-q]'); n.focus(); n.setSelectionRange(q.length, q.length); });
      const so = K.$('[data-sort]', el);
      if (so) so.addEventListener('change', () => { sort = so.value; K.rerender(); });
    },
  };
})(window.K);
