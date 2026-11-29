/* Новини університету */
(function (K) {
  'use strict';
  let cat = 'all';
  const open = new Set();
  const CAT_COLORS = { 'Університет': '#5b4ee6', 'Наука': '#0ea5a4', 'Спорт': '#ef4444', "Кар'єра": '#f59e0b', 'Студрада': '#ec4899' };

  K.views.news = {
    sub: () => 'Офіційні оголошення та життя кампусу',
    render(el) {
      const s = K.state;
      const all = K.NEWS(K.rel);
      const cats = [...new Set(all.map((n) => n.cat))];
      const list = all.filter((n) => cat === 'all' || n.cat === cat).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date));

      el.innerHTML = `
        <div class="toolbar wrap">
          <div class="chips">
            <button class="chip-btn ${cat === 'all' ? 'active' : ''}" data-cat="all">Усі</button>
            ${cats.map((c) => `<button class="chip-btn ${cat === c ? 'active' : ''}" data-cat="${c}"><i class="sw" style="background:${CAT_COLORS[c]}"></i>${c}</button>`).join('')}
          </div>
          <button class="btn btn-ghost sm" data-readall>Позначити все прочитаним</button>
        </div>
        <div class="news-grid">
          ${list.map((n) => {
            const liked = s.news.liked.includes(n.id), read = s.news.read.includes(n.id), isOpen = open.has(n.id);
            const likes = 20 + (K.hashColor(n.id) % 180) + (liked ? 1 : 0);
            return `<article class="card news ${n.pinned ? 'pinned' : ''} ${read ? '' : 'unread'}" style="--c:${CAT_COLORS[n.cat]}">
              <div class="news-banner" style="--h:${K.hashColor(n.title) % 360}"><span>${n.cat}</span>${n.pinned ? '<span class="pin">📌 Закріплено</span>' : ''}</div>
              <div class="news-body">
                <small class="muted">${K.fmt(n.date)} · ${K.relLabel(n.date)}${read ? '' : ' · <b class="new-dot">нове</b>'}</small>
                <h3>${K.esc(n.title)}</h3>
                <p class="${isOpen ? '' : 'clamp'}">${K.esc(n.text)}</p>
                <div class="news-foot">
                  <button class="link" data-open="${n.id}">${isOpen ? 'Згорнути' : 'Читати далі'}</button>
                  <button class="like ${liked ? 'on' : ''}" data-like="${n.id}" aria-label="Подобається">${K.icon('heart', 16)} ${likes}</button>
                </div>
              </div>
            </article>`;
          }).join('')}
        </div>`;

      el.addEventListener('click', (e) => {
        const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; return K.rerender(); }
        const o = e.target.closest('[data-open]');
        if (o) { const id = o.dataset.open; open.has(id) ? open.delete(id) : open.add(id); if (!s.news.read.includes(id)) s.news.read.push(id); K.save(); return K.rerender(); }
        const l = e.target.closest('[data-like]');
        if (l) { const id = l.dataset.like, i = s.news.liked.indexOf(id); i >= 0 ? s.news.liked.splice(i, 1) : s.news.liked.push(id); K.save(); return K.rerender(); }
        if (e.target.closest('[data-readall]')) { s.news.read = all.map((n) => n.id); K.save(); K.toast('Усі новини прочитано ✓'); K.rerender(); }
      });
    },
  };
})(window.K);
