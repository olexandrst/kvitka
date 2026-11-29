/* Щоденник: записи, трекер настрою */
(function (K) {
  'use strict';
  let q = '', moodFilter = 0, draftMood = 4;

  const moodChart = () => {
    const days = 30, w = 640, h = 160, pad = 24;
    const pts = [];
    for (let i = 0; i < days; i++) { const d = K.rel(i - days + 1); const m = K.state.moodLog[d]; if (m) pts.push({ i, m, d }); }
    if (pts.length < 2) return K.empty('Додай кілька записів, щоб побачити графік', 'chart');
    const x = (i) => pad + (i / (days - 1)) * (w - pad * 2);
    const y = (m) => h - pad - ((m - 1) / 4) * (h - pad * 2);
    const line = pts.map((p, k) => `${k ? 'L' : 'M'}${x(p.i).toFixed(1)},${y(p.m).toFixed(1)}`).join(' ');
    const area = `${line} L${x(pts[pts.length - 1].i).toFixed(1)},${h - pad} L${x(pts[0].i).toFixed(1)},${h - pad} Z`;
    return `<svg class="line-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Настрій за 30 днів">
      ${[1, 2, 3, 4, 5].map((m) => `<line x1="${pad}" x2="${w - pad}" y1="${y(m)}" y2="${y(m)}" class="grid-line"/><text x="${pad - 18}" y="${y(m) + 5}" class="emoji-axis">${K.MOODS[m - 1]}</text>`).join('')}
      <path d="${area}" class="area"/>
      <path d="${line}" class="line"/>
      ${pts.map((p) => `<circle cx="${x(p.i)}" cy="${y(p.m)}" r="4" class="pt"><title>${K.fmt(p.d)}: ${K.MOODS[p.m - 1]}</title></circle>`).join('')}
    </svg>`;
  };

  const streak = () => { let n = 0; for (let i = 0; i < 365; i++) { if (K.state.moodLog[K.rel(-i)]) n++; else if (i > 0) break; } return n; };

  K.views.diary = {
    sub: () => 'Особистий простір — бачиш лише ти 🔒',
    render(el) {
      const s = K.state, t = K.todayIso();
      const vals = Object.entries(s.moodLog).filter(([d]) => K.diffDays(t, d) < 30).map(([, m]) => m);
      const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
      const prompt = K.DATA.diaryPrompts[(K.today().getDate() + K.today().getMonth()) % K.DATA.diaryPrompts.length];
      const norm = q.toLowerCase();
      const list = s.diary.filter((d) => (!moodFilter || d.mood === moodFilter) && (!norm || (d.title + ' ' + d.text + ' ' + d.tags.join(' ')).toLowerCase().includes(norm))).sort((a, b) => b.date.localeCompare(a.date));

      el.innerHTML = `
        <div class="diary-layout">
          <section class="card diary-form">
            <div class="card-head"><h3>Новий запис · ${K.fmt(t)}</h3></div>
            <p class="prompt">💭 ${prompt}</p>
            <form data-form>
              <div class="mood-pick">${K.MOODS.map((m, i) => `<button type="button" class="mood-btn ${draftMood === i + 1 ? 'active' : ''}" data-m="${i + 1}" aria-label="Настрій ${i + 1}">${m}</button>`).join('')}</div>
              <label class="field"><span>Заголовок</span><input name="title" maxlength="80" placeholder="Коротко про день" required></label>
              <label class="field"><span>Текст</span><textarea name="text" rows="6" placeholder="${K.esc(prompt)}" required></textarea></label>
              <label class="field"><span>Теги (через кому)</span><input name="tags" placeholder="навчання, друзі, спорт"></label>
              <button class="btn btn-primary block">${K.icon('pen', 16)} Зберегти запис</button>
            </form>
          </section>

          <div class="diary-right">
            <section class="card">
              <div class="card-head"><h3>Настрій за 30 днів</h3>
                <div class="mood-stats"><span>Середній: <b>${avg ? K.MOODS[Math.round(avg) - 1] + ' ' + avg.toFixed(1) : '—'}</b></span><span>${K.icon('flame', 16)} Серія: <b>${streak()} дн.</b></span></div>
              </div>
              ${moodChart()}
            </section>

            <div class="toolbar wrap">
              <input class="input grow" type="search" placeholder="Пошук у щоденнику…" value="${K.esc(q)}" data-q>
              <div class="chips">
                <button class="chip-btn ${!moodFilter ? 'active' : ''}" data-mf="0">Усі</button>
                ${K.MOODS.map((m, i) => `<button class="chip-btn ${moodFilter === i + 1 ? 'active' : ''}" data-mf="${i + 1}">${m}</button>`).join('')}
              </div>
            </div>

            <div class="entries">
              ${list.map((d) => `<article class="card entry mood-${d.mood}">
                <div class="entry-head">
                  <span class="entry-mood">${K.MOODS[d.mood - 1]}</span>
                  <div><h4>${K.esc(d.title)}</h4><small class="muted">${K.fmt(d.date, true)} · ${K.relLabel(d.date)}</small></div>
                  <button class="icon-btn sm" data-del="${d.id}" aria-label="Видалити запис">${K.icon('trash', 16)}</button>
                </div>
                <p>${K.esc(d.text).replace(/\n/g, '<br>')}</p>
                ${d.tags.length ? `<div class="tags">${d.tags.map((tg) => `<button class="tag" data-tag="${K.esc(tg)}">#${K.esc(tg)}</button>`).join('')}</div>` : ''}
              </article>`).join('') || K.empty('Записів не знайдено', 'pen')}
            </div>
          </div>
        </div>`;

      el.addEventListener('click', (e) => {
        const m = e.target.closest('[data-m]');
        if (m) { draftMood = Number(m.dataset.m); K.$$('[data-m]', el).forEach((b) => b.classList.toggle('active', b === m)); return; }
        const mf = e.target.closest('[data-mf]'); if (mf) { moodFilter = Number(mf.dataset.mf); return K.rerender(); }
        const tg = e.target.closest('[data-tag]'); if (tg) { q = tg.dataset.tag; return K.rerender(); }
        const del = e.target.closest('[data-del]');
        if (del && confirm('Видалити цей запис?')) { s.diary = s.diary.filter((x) => x.id !== del.dataset.del); K.save(); K.toast('Запис видалено', 'warn'); K.rerender(); }
      });
      K.$('[data-form]', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        if (!d.title.trim() || !d.text.trim()) { K.toast('Заповни заголовок і текст', 'warn'); return; }
        s.diary.push({ id: K.uid(), date: t, mood: draftMood, title: d.title.trim(), text: d.text.trim(), tags: d.tags.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean) });
        s.moodLog[t] = draftMood; K.save();
        K.toast('Запис збережено 📔'); q = ''; moodFilter = 0; K.rerender();
      });
      const qi = K.$('[data-q]', el);
      qi.addEventListener('input', () => { q = qi.value; K.rerender(); const n = K.$('[data-q]'); n.focus(); n.setSelectionRange(q.length, q.length); });
    },
  };
})(window.K);
