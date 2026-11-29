/* Профіль: студентський квиток, досягнення, налаштування */
(function (K) {
  'use strict';

  // Декоративний «QR» — детермінований візерунок (не справжній код)
  const pseudoQr = (seed, n = 21) => {
    let x = K.hashColor(seed) || 1;
    const rnd = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1000) / 1000; };
    const corners = [[0, 0], [0, n - 7], [n - 7, 0]];
    // Повертає null поза «шукачами», інакше — чи зафарбована клітинка
    const finder = (r, c) => {
      for (const [r0, c0] of corners) {
        const rr = r - r0, cc = c - c0;
        if (rr >= -1 && rr <= 7 && cc >= -1 && cc <= 7) {
          if (rr < 0 || rr > 6 || cc < 0 || cc > 6) return false;
          return rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4);
        }
      }
      return null;
    };
    let rects = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const f = finder(r, c);
      const on = f === null ? rnd() > 0.52 : f;
      if (on) rects += `<rect x="${c}" y="${r}" width="1" height="1"/>`;
    }
    return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" class="qr" aria-label="Код пропуску">${rects}</svg>`;
  };

  K.views.profile = {
    sub: () => `${K.STUDENT.group} · ${K.STUDENT.course} курс`,
    render(el) {
      const st = K.STUDENT, s = K.state;
      const doneTasks = s.tasks.filter((x) => x.status === 'done').length;
      const focusTotal = s.focusLog.reduce((a, f) => a + f.minutes, 0);
      const ach = [
        { e: '🏆', t: 'Відмінник', d: 'Середній бал за семестр 90+', ok: K.DATA.history.some((h) => h.subjects.reduce((a, x) => a + x.score, 0) / h.subjects.length >= 90) },
        { e: '📚', t: 'Книгоман', d: 'Прочитано 5+ книг за рік', ok: s.readCount >= 5 },
        { e: '🍅', t: 'Фокус-майстер', d: '10 годин у режимі фокусу', ok: focusTotal >= 600 },
        { e: '✅', t: 'Виконавець', d: 'Закрито 5 завдань', ok: doneTasks >= 5 },
        { e: '📔', t: 'Рефлексія', d: '7 днів настрою поспіль', ok: Array.from({ length: 7 }, (_, i) => s.moodLog[K.rel(-i - 1)]).every(Boolean) },
        { e: '⚽', t: 'Командний гравець', d: 'Збірна факультету з футзалу', ok: true },
        { e: '💡', t: 'Хакатонщик', d: 'Участь у KvitkaHack', ok: false },
        { e: '🌍', t: 'Erasmus+', d: 'Семестр за кордоном', ok: false },
      ];

      el.innerHTML = `
        <div class="profile-layout">
          <section class="id-card">
            <div class="id-top">
              <img src="assets/logo.svg" alt="" width="40" height="40">
              <div><strong>${K.UNI.name}</strong><small>Студентський квиток</small></div>
            </div>
            <div class="id-main">
              <div class="id-photo">${st.initials}</div>
              <div class="id-info">
                <h2>${st.last} ${st.first}<br><span>${st.middle}</span></h2>
                <dl>
                  <div><dt>№ квитка</dt><dd>${st.id}</dd></div>
                  <div><dt>Група</dt><dd>${st.group}</dd></div>
                  <div><dt>Форма</dt><dd>${st.form}</dd></div>
                  <div><dt>Дійсний до</dt><dd>30.06.${st.graduate}</dd></div>
                </dl>
              </div>
              <div class="id-qr">${pseudoQr(st.id)}<small>Пропуск у корпуси</small></div>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><h3>Особисті дані</h3></div>
            <div class="kv">
              <div><span>Факультет</span><strong>${st.faculty}</strong></div>
              <div><span>Спеціальність</span><strong>${st.specialty}</strong></div>
              <div><span>Освітня програма</span><strong>${st.program}</strong></div>
              <div><span>Курс / семестр</span><strong>${st.course} курс, ${st.semester} семестр (${st.enrolled}–${st.graduate})</strong></div>
              <div><span>Куратор</span><strong>${st.curator}</strong></div>
              <div><span>Дата народження</span><strong>${st.birthday}</strong></div>
              <div><span>Поселення</span><strong>${st.dorm}</strong></div>
              <div><span>Пошта</span><strong>${st.email}</strong></div>
              <div><span>Телефон</span><strong>${st.phone}</strong></div>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><h3>Фінанси</h3></div>
            <div class="fin">
              <div><small>Академічна стипендія</small><strong>${K.money(st.stipend)}</strong><em>наступна виплата — ${K.fmt(K.iso(new Date(K.today().getFullYear(), K.today().getMonth() + 1, 1)))}</em></div>
              <div><small>Харчова картка</small><strong>${K.money(s.balance)}</strong><em><a class="link" href="#/food">поповнити</a></em></div>
              <div><small>Гуртожиток</small><strong>Оплачено ✓</strong><em>до 31 грудня</em></div>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><h3>Досягнення</h3><span class="muted">${ach.filter((a) => a.ok).length} / ${ach.length}</span></div>
            <div class="ach-grid">${ach.map((a) => `<div class="ach ${a.ok ? 'ok' : ''}" title="${a.d}"><span>${a.e}</span><strong>${a.t}</strong><small>${a.d}</small></div>`).join('')}</div>
          </section>

          <section class="card">
            <div class="card-head"><h3>Налаштування</h3></div>
            <div class="settings">
              <div class="set-row"><span><strong>Тема оформлення</strong><small>Світла або темна</small></span>
                <div class="seg sm"><button class="seg-btn" data-theme-set="light">☀️ Світла</button><button class="seg-btn" data-theme-set="dark">🌙 Темна</button></div></div>
              <div class="set-row"><span><strong>Демо-дані</strong><small>Повернути всі завдання, замовлення, записи до початкового стану</small></span>
                <button class="btn btn-danger-ghost" data-reset>${K.icon('reset', 16)} Скинути</button></div>
              <div class="set-row"><span><strong>Обліковий запис</strong><small>Увійшли як <code>student</code></small></span>
                <button class="btn btn-ghost" data-logout>${K.icon('logout', 16)} Вийти</button></div>
              <div class="set-row"><span><strong>Про кабінет</strong><small>Дані зберігаються лише у вашому браузері (localStorage). Університет і студент вигадані.</small></span></div>
            </div>
          </section>
        </div>`;

      const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      K.$$('[data-theme-set]', el).forEach((b) => b.classList.toggle('active', b.dataset.themeSet === cur));
      el.addEventListener('click', (e) => {
        const th = e.target.closest('[data-theme-set]');
        if (th) { K.setTheme(th.dataset.themeSet); return K.rerender(); }
        if (e.target.closest('[data-logout]')) return K.logout();
        if (e.target.closest('[data-reset]') && confirm('Скинути всі демо-дані до початкових?')) { K.resetState(); K.toast('Дані скинуто ↺'); K.rerender(); }
      });
    },
  };
})(window.K);
