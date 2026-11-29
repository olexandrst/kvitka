/* Календар: місячна сітка, події, дедлайни */
(function (K) {
  'use strict';
  const TYPES = {
    exam: { label: 'Екзамен / залік', color: '#ef4444' },
    deadline: { label: 'Дедлайн', color: '#f59e0b' },
    event: { label: 'Подія університету', color: '#5b4ee6' },
    personal: { label: 'Особисте', color: '#22c55e' },
    task: { label: 'Завдання', color: '#ec4899' },
  };
  let view = null; // {y, m}
  let selected = null;

  const eventsOn = (iso) => {
    const ev = K.state.events.filter((e) => e.date === iso).map((e) => ({ ...e, editable: true }));
    const tasks = K.state.tasks.filter((x) => x.due === iso && x.status !== 'done').map((x) => ({ id: x.id, date: iso, time: '23:59', title: x.title, type: 'task' }));
    return [...ev, ...tasks].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  };

  const addForm = (date) => K.modal({
    title: 'Нова подія',
    submitText: 'Додати',
    body: `
      <label class="field"><span>Назва</span><input name="title" required maxlength="100" placeholder="Напр.: Консультація з ML"></label>
      <div class="row">
        <label class="field"><span>Дата</span><input type="date" name="date" required value="${date}"></label>
        <label class="field"><span>Час</span><input type="time" name="time" value="12:00"></label>
      </div>
      <label class="field"><span>Тип</span><select name="type">${Object.entries(TYPES).filter(([k]) => k !== 'task').map(([k, v]) => `<option value="${k}" ${k === 'personal' ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>`,
    onSubmit(d) {
      K.state.events.push({ id: K.uid(), ...d });
      K.save(); selected = d.date;
      const dd = K.parse(d.date); view = { y: dd.getFullYear(), m: dd.getMonth() };
      K.toast('Подію додано 📅'); K.rerender();
    },
  });

  K.views.calendar = {
    sub: () => 'Події, дедлайни та сесія',
    render(el) {
      const t = K.todayIso();
      const qd = K.query().get('d');
      if (qd) { selected = qd; const d = K.parse(qd); view = { y: d.getFullYear(), m: d.getMonth() }; history.replaceState(null, '', '#/calendar'); }
      if (!view) { const d = K.today(); view = { y: d.getFullYear(), m: d.getMonth() }; }
      if (!selected) selected = t;
      const first = new Date(view.y, view.m, 1);
      const start = K.mondayOf(first);
      const cells = Array.from({ length: 42 }, (_, i) => K.addDays(start, i));
      const dayEv = eventsOn(selected);
      const upcoming = K.state.events.filter((e) => e.date >= t).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
      const exams = K.state.events.filter((e) => e.type === 'exam' && e.date >= t).sort((a, b) => a.date.localeCompare(b.date));

      el.innerHTML = `
        <div class="cal-layout">
          <section class="card cal-card">
            <div class="toolbar">
              <div class="btn-group">
                <button class="btn btn-ghost" data-m="-1" aria-label="Попередній місяць">${K.icon('left')}</button>
                <button class="btn btn-ghost" data-m="0">Сьогодні</button>
                <button class="btn btn-ghost" data-m="1" aria-label="Наступний місяць">${K.icon('right')}</button>
              </div>
              <div class="toolbar-title"><strong class="cal-month">${K.MONTHS[view.m]} ${view.y}</strong></div>
              <button class="btn btn-primary" data-add>${K.icon('plus', 18)} Подія</button>
            </div>
            <div class="cal-grid">
              ${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((d) => `<div class="cal-wd">${d}</div>`).join('')}
              ${cells.map((d) => {
                const iso = K.iso(d), ev = eventsOn(iso), out = d.getMonth() !== view.m;
                const cls = K.classesOn(d).length;
                return `<button class="cal-cell ${out ? 'out' : ''} ${iso === t ? 'today' : ''} ${iso === selected ? 'sel' : ''}" data-d="${iso}">
                  <span class="cal-num">${d.getDate()}</span>
                  ${cls && !out ? `<span class="cal-cls" title="${cls} пар">${cls}</span>` : ''}
                  <span class="cal-evs">${ev.slice(0, 3).map((e) => `<i class="cal-ev" style="--c:${TYPES[e.type].color}"><b>${K.esc(e.title)}</b></i>`).join('')}${ev.length > 3 ? `<i class="cal-more">+${ev.length - 3}</i>` : ''}</span>
                </button>`;
              }).join('')}
            </div>
            <div class="legend">${Object.values(TYPES).map((v) => `<span><i class="sw" style="background:${v.color}"></i>${v.label}</span>`).join('')}<span><i class="cal-cls static">3</i>кількість пар</span></div>
          </section>

          <aside class="cal-side">
            <section class="card">
              <div class="card-head"><h3>${K.fmt(selected, true)}</h3><button class="icon-btn" data-add aria-label="Додати подію">${K.icon('plus')}</button></div>
              ${K.classesOn(K.parse(selected)).length ? `<p class="muted">${K.classesOn(K.parse(selected)).length} пар(и) за розкладом · <a class="link" href="#/schedule">розклад</a></p>` : ''}
              <ul class="day-events">
                ${dayEv.map((e) => `<li style="--c:${TYPES[e.type].color}"><span class="de-time">${e.time || 'весь день'}</span><span class="de-title">${K.esc(e.title)}<small>${TYPES[e.type].label}</small></span>${e.editable ? `<button class="icon-btn sm" data-del="${e.id}" aria-label="Видалити">${K.icon('trash', 16)}</button>` : ''}</li>`).join('') || `<li class="none">${K.empty('Нічого не заплановано', 'calendar')}</li>`}
              </ul>
            </section>
            ${exams.length ? `<section class="card session-card">
              <div class="card-head"><h3>🎓 Зимова сесія</h3></div>
              <p>Перший іспит ${K.relLabel(exams[0].date)} — <b>${K.esc(exams[0].title.replace(/^.*?:\s*/, ''))}</b></p>
              ${K.progress(Math.max(4, 100 - (K.diffDays(exams[0].date, t) / 45) * 100))}
              <small class="muted">${exams.length} ${K.plural(exams.length, 'контроль', 'контролі', 'контролів')} попереду</small>
            </section>` : ''}
            <section class="card">
              <div class="card-head"><h3>Незабаром</h3></div>
              <ul class="event-list">${upcoming.map((e) => { const d = K.parse(e.date); return `<li><button class="ev ev-${e.type}" data-d="${e.date}"><span class="ev-date"><strong>${d.getDate()}</strong><small>${K.MONTHS_GEN[d.getMonth()].slice(0, 3)}</small></span><span><span class="ev-title">${K.esc(e.title)}</span><small>${K.relLabel(e.date)}</small></span></button></li>`; }).join('')}</ul>
            </section>
          </aside>
        </div>`;

      el.addEventListener('click', (e) => {
        const m = e.target.closest('[data-m]');
        if (m) {
          const v = Number(m.dataset.m);
          if (v === 0) { const d = K.today(); view = { y: d.getFullYear(), m: d.getMonth() }; selected = t; }
          else { const d = new Date(view.y, view.m + v, 1); view = { y: d.getFullYear(), m: d.getMonth() }; }
          return K.rerender();
        }
        if (e.target.closest('[data-add]')) return addForm(selected);
        const del = e.target.closest('[data-del]');
        if (del) { K.state.events = K.state.events.filter((x) => x.id !== del.dataset.del); K.save(); K.toast('Подію видалено', 'warn'); return K.rerender(); }
        const c = e.target.closest('[data-d]');
        if (c) {
          selected = c.dataset.d; const d = K.parse(selected);
          view = { y: d.getFullYear(), m: d.getMonth() };
          K.rerender();
          if (window.innerWidth < 900) K.$('.cal-side').scrollIntoView({ behavior: 'smooth' });
        }
      });
      el.addEventListener('dblclick', (e) => { const c = e.target.closest('.cal-cell'); if (c) addForm(c.dataset.d); });
    },
  };
})(window.K);
