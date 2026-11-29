/* Розклад занять: тижневий вигляд з перемиканням тижнів */
(function (K) {
  'use strict';
  let offset = 0; // зсув тижня від поточного

  K.views.schedule = {
    sub: () => `${K.weekInfo().n}-й навчальний тиждень · ${K.weekInfo().label.toLowerCase()}`,
    render(el) {
      const mon = K.addDays(K.mondayOf(K.today()), offset * 7);
      const wk = K.weekInfo(mon);
      const fri = K.addDays(mon, 4);
      const t = K.todayIso();
      const total = [1, 2, 3, 4, 5].reduce((a, i) => a + K.classesOn(K.addDays(mon, i - 1)).length, 0);

      el.innerHTML = `
        <div class="toolbar">
          <div class="btn-group">
            <button class="btn btn-ghost" data-w="-1" aria-label="Попередній тиждень">${K.icon('left')}</button>
            <button class="btn btn-ghost" data-w="0">Поточний</button>
            <button class="btn btn-ghost" data-w="1" aria-label="Наступний тиждень">${K.icon('right')}</button>
          </div>
          <div class="toolbar-title"><strong>${mon.getDate()} ${K.MONTHS_GEN[mon.getMonth()]} — ${fri.getDate()} ${K.MONTHS_GEN[fri.getMonth()]}</strong>
            <span class="chip ${wk.parity === 'odd' ? 'chip-primary' : 'chip-accent'}">${wk.n}-й тиждень · ${wk.label}</span></div>
          <span class="muted">${total} ${K.plural(total, 'пара', 'пари', 'пар')} на тиждень</span>
        </div>

        <div class="week-grid">
          ${[1, 2, 3, 4, 5].map((i) => {
            const d = K.addDays(mon, i - 1), iso = K.iso(d), list = K.classesOn(d);
            return `<section class="card day-col ${iso === t ? 'is-today' : ''}">
              <div class="day-head"><strong>${K.WD[d.getDay()]}</strong><small>${K.fmt(iso)}${iso === t ? ' · сьогодні' : ''}</small></div>
              ${list.map((c) => {
                const s = K.subj(c.subj), slot = K.SLOTS[c.slot - 1], st = K.classStatus(c, iso);
                return `<button class="lesson status-${st}" style="--c:${s.color}" data-subj="${c.subj}" data-type="${c.type}" data-room="${K.esc(c.room)}" data-slot="${c.slot}">
                  <span class="lesson-time">${slot.from}–${slot.to}</span>
                  <strong>${K.esc(s.name)}</strong>
                  <small>${c.type} · ${K.esc(c.room)}</small>
                  ${st === 'now' ? '<span class="chip chip-live">Зараз</span>' : ''}
                </button>`;
              }).join('') || `<div class="day-free">Вільний день 🌿</div>`}
            </section>`;
          }).join('')}
        </div>

        <div class="grid grid-2">
          <section class="card">
            <div class="card-head"><h3>Розклад дзвінків</h3></div>
            <table class="table">
              <thead><tr><th>Пара</th><th>Початок</th><th>Кінець</th></tr></thead>
              <tbody>${K.SLOTS.map((s) => `<tr><td>${s.n}</td><td>${s.from}</td><td>${s.to}</td></tr>`).join('')}</tbody>
            </table>
          </section>
          <section class="card">
            <div class="card-head"><h3>Дисципліни семестру</h3></div>
            <ul class="legend-list">
              ${K.DATA.subjects.map((s) => `<li><span class="sw" style="background:${s.color}"></span><span><strong>${K.esc(s.name)}</strong><small>${K.esc(s.teacher)}${s.credits ? ` · ${s.credits} кредитів ECTS` : ''}</small></span><span class="chip">${s.control}</span></li>`).join('')}
            </ul>
          </section>
        </div>`;

      el.addEventListener('click', (e) => {
        const w = e.target.closest('[data-w]');
        if (w) { const v = Number(w.dataset.w); offset = v === 0 ? 0 : offset + v; K.rerender(); return; }
        const l = e.target.closest('.lesson');
        if (l) {
          const s = K.subj(l.dataset.subj), slot = K.SLOTS[l.dataset.slot - 1];
          const pending = K.state.tasks.filter((x) => x.subj === s.id && x.status !== 'done');
          K.modal({
            title: K.esc(s.name),
            body: `<div class="kv">
                <div><span>Тип заняття</span><strong>${l.dataset.type}</strong></div>
                <div><span>Час</span><strong>${slot.n} пара, ${slot.from}–${slot.to}</strong></div>
                <div><span>Аудиторія</span><strong>${l.dataset.room}</strong></div>
                <div><span>Викладач</span><strong>${K.esc(s.teacher)}</strong></div>
                <div><span>Контроль</span><strong>${s.control}${s.credits ? ` · ${s.credits} ECTS` : ''}</strong></div>
                ${s.parts.length ? `<div><span>Поточний бал</span><strong>${K.subjTotal(s)} з ${K.subjMaxSoFar(s)} можливих</strong></div>` : ''}
              </div>
              <h4>Завдання з предмета</h4>
              ${pending.length ? `<ul class="plain">${pending.map((x) => `<li>• ${K.esc(x.title)} <small class="muted">— ${K.relLabel(x.due)}</small></li>`).join('')}</ul>` : '<p class="muted">Немає активних завдань 🎉</p>'}`,
            extraFoot: `<a class="btn btn-soft" href="#/grades" data-close>Оцінки</a>`,
          });
        }
      });
    },
  };
})(window.K);
