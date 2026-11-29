/* Завдання: канбан-дошка з перетягуванням */
(function (K) {
  'use strict';
  const COLS = [
    { id: 'todo', title: 'До виконання', emoji: '📋' },
    { id: 'progress', title: 'В процесі', emoji: '⚡' },
    { id: 'done', title: 'Готово', emoji: '✅' },
  ];
  const PRI = { high: 'Високий', medium: 'Середній', low: 'Низький' };
  let filter = 'all', q = '';

  const subjOptions = (sel) => [...K.DATA.subjects, { id: 'personal', name: 'Особисте' }]
    .map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${K.esc(s.name)}</option>`).join('');

  K.taskForm = (task, onDone) => {
    const isNew = !task;
    task = task || { title: '', subj: 'ml', due: K.rel(3), priority: 'medium', status: 'todo', note: '' };
    const m = K.modal({
      title: isNew ? 'Нове завдання' : 'Редагувати завдання',
      submitText: isNew ? 'Додати' : 'Зберегти',
      body: `
        <label class="field"><span>Назва</span><input name="title" required maxlength="120" value="${K.esc(task.title)}" placeholder="Напр.: Лабораторна №7"></label>
        <div class="row">
          <label class="field"><span>Предмет</span><select name="subj">${subjOptions(task.subj)}</select></label>
          <label class="field"><span>Дедлайн</span><input type="date" name="due" required value="${task.due}"></label>
        </div>
        <div class="row">
          <label class="field"><span>Пріоритет</span><select name="priority">${Object.entries(PRI).map(([k, v]) => `<option value="${k}" ${k === task.priority ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <label class="field"><span>Статус</span><select name="status">${COLS.map((c) => `<option value="${c.id}" ${c.id === task.status ? 'selected' : ''}>${c.title}</option>`).join('')}</select></label>
        </div>
        <label class="field"><span>Нотатки</span><textarea name="note" rows="3" placeholder="Деталі, посилання, критерії…">${K.esc(task.note)}</textarea></label>`,
      extraFoot: isNew ? '' : `<button type="button" class="btn btn-danger-ghost" data-del="${task.id}">${K.icon('trash', 16)} Видалити</button>`,
      onSubmit(d) {
        if (isNew) { K.state.tasks.push({ id: K.uid(), ...d }); K.toast('Завдання додано 📝'); }
        else { Object.assign(task, d); K.toast('Зміни збережено'); }
        K.save(); onDone && onDone();
      },
    });
    m.el.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del]');
      if (!del) return;
      K.state.tasks = K.state.tasks.filter((x) => x.id !== del.dataset.del);
      K.save(); K.toast('Завдання видалено', 'warn');
      m.close();
      onDone && onDone();
    });
  };

  K.views.tasks = {
    sub: () => { const a = K.state.tasks.filter((x) => x.status !== 'done').length; return `${a} ${K.plural(a, 'активне завдання', 'активні завдання', 'активних завдань')}`; },
    render(el) {
      const s = K.state, t = K.todayIso();
      const all = s.tasks;
      const done = all.filter((x) => x.status === 'done').length;
      const pct = all.length ? Math.round((done / all.length) * 100) : 0;
      const list = all.filter((x) => (filter === 'all' || x.subj === filter) && (!q || x.title.toLowerCase().includes(q.toLowerCase())));
      const usedSubj = [...new Set(all.map((x) => x.subj))];

      el.innerHTML = `
        <div class="tasks-top">
          <section class="card tasks-summary">
            ${K.ring(pct, 96, 9, pct + '%', 'виконано')}
            <div>
              <h3>${done} з ${all.length} завдань готово</h3>
              <p class="muted">${all.filter((x) => x.status !== 'done' && K.diffDays(x.due, t) < 0).length ? '⚠️ Є прострочені завдання!' : all.filter((x) => x.status !== 'done' && K.diffDays(x.due, t) <= 2).length + ' дедлайн(и) протягом 2 днів'}</p>
              <button class="btn btn-primary" data-new>${K.icon('plus', 18)} Нове завдання</button>
            </div>
          </section>
          <div class="filters">
            <input class="input" type="search" placeholder="Фільтр за назвою…" value="${K.esc(q)}" data-q>
            <div class="chips">
              <button class="chip-btn ${filter === 'all' ? 'active' : ''}" data-f="all">Усі</button>
              ${usedSubj.map((id) => `<button class="chip-btn ${filter === id ? 'active' : ''}" data-f="${id}" style="--c:${K.subj(id).color}"><i class="sw" style="background:${K.subj(id).color}"></i>${K.esc(K.subj(id).short || K.subj(id).name)}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="kanban">
          ${COLS.map((c) => {
            const items = list.filter((x) => x.status === c.id).sort((a, b) => a.due.localeCompare(b.due));
            return `<section class="kcol" data-col="${c.id}">
              <div class="kcol-head"><span>${c.emoji} ${c.title}</span><span class="count">${items.length}</span></div>
              <div class="kcol-body">
                ${items.map((x) => { const d = K.diffDays(x.due, t), sj = K.subj(x.subj); return `
                  <article class="kcard pri-${x.priority}" draggable="true" data-id="${x.id}" style="--c:${sj.color}">
                    <div class="kcard-top"><span class="tag" style="--c:${sj.color}">${K.esc(sj.short || sj.name)}</span><span class="pri" title="Пріоритет: ${PRI[x.priority]}"></span></div>
                    <h4>${K.esc(x.title)}</h4>
                    ${x.note ? `<p>${K.esc(x.note)}</p>` : ''}
                    <div class="kcard-foot">
                      <span class="due ${x.status !== 'done' && d < 0 ? 'due-over' : x.status !== 'done' && d <= 2 ? 'due-soon' : ''}">${K.icon('calendar', 14)} ${K.fmt(x.due)} · ${K.relLabel(x.due)}</span>
                      <span class="kcard-move">
                        ${c.id !== 'todo' ? `<button class="icon-btn sm" data-move="-1" aria-label="Назад">${K.icon('left', 16)}</button>` : ''}
                        ${c.id !== 'done' ? `<button class="icon-btn sm" data-move="1" aria-label="Вперед">${K.icon('right', 16)}</button>` : ''}
                      </span>
                    </div>
                  </article>`; }).join('') || `<div class="kempty">Перетягни сюди картку</div>`}
              </div>
            </section>`;
          }).join('')}
        </div>`;

      const order = COLS.map((c) => c.id);
      const setStatus = (id, status) => {
        const task = s.tasks.find((x) => x.id === id);
        if (!task || task.status === status) return;
        task.status = status; K.save();
        if (status === 'done') K.toast(`Чудово! «${K.esc(task.title)}» виконано 🎉`);
        K.rerender();
      };

      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-new]')) return K.taskForm(null, K.rerender);
        const f = e.target.closest('[data-f]');
        if (f) { filter = f.dataset.f; return K.rerender(); }
        const mv = e.target.closest('[data-move]');
        const card = e.target.closest('.kcard');
        if (mv && card) {
          const task = s.tasks.find((x) => x.id === card.dataset.id);
          return setStatus(task.id, order[order.indexOf(task.status) + Number(mv.dataset.move)]);
        }
        if (card) K.taskForm(s.tasks.find((x) => x.id === card.dataset.id), K.rerender);
      });
      const qi = K.$('[data-q]', el);
      qi.addEventListener('input', () => { q = qi.value; K.rerender(); const n = K.$('[data-q]'); n.focus(); n.setSelectionRange(q.length, q.length); });

      // Drag & drop
      el.addEventListener('dragstart', (e) => { const c = e.target.closest('.kcard'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.id); c.classList.add('dragging'); });
      el.addEventListener('dragend', (e) => { const c = e.target.closest('.kcard'); if (c) c.classList.remove('dragging'); });
      K.$$('.kcol', el).forEach((col) => {
        col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('over'); });
        col.addEventListener('dragleave', (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('over'); });
        col.addEventListener('drop', (e) => { e.preventDefault(); col.classList.remove('over'); setStatus(e.dataTransfer.getData('text/plain'), col.dataset.col); });
      });

      if (K.query().get('new')) { history.replaceState(null, '', '#/tasks'); K.taskForm(null, K.rerender); }
    },
  };
})(window.K);
