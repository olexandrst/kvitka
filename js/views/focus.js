/* Фокус: таймер Pomodoro зі статистикою (працює й на інших сторінках) */
(function (K) {
  'use strict';
  const MODES = {
    focus: { label: 'Фокус', min: 25, color: '#5b4ee6' },
    short: { label: 'Коротка перерва', min: 5, color: '#22c55e' },
    long: { label: 'Довга перерва', min: 15, color: '#0ea5a4' },
  };
  K.timer = { mode: 'focus', left: MODES.focus.min * 60, running: false, endAt: 0, subj: 'ml', cycles: 0 };

  const beep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((d) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.15, ctx.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.2);
        o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.22);
      });
    } catch (e) { /* без звуку */ }
  };
  const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const setMode = (m) => { K.timer.mode = m; K.timer.left = MODES[m].min * 60; K.timer.running = false; };

  const mini = K.$('#miniTimer');
  const paintMini = () => {
    const tm = K.timer;
    mini.hidden = !tm.running;
    if (tm.running) mini.innerHTML = `<a href="#/focus">${K.icon('timer', 16)} ${MODES[tm.mode].label}: <b>${fmt(tm.left)}</b></a>`;
  };

  K.timerTick = () => {
    const tm = K.timer;
    if (!tm.running) return;
    tm.left = Math.max(0, Math.round((tm.endAt - Date.now()) / 1000));
    if (tm.left === 0) {
      tm.running = false; beep();
      document.title = 'Кабінет студента «Квітка»';
      if (tm.mode === 'focus') {
        K.state.focusLog.push({ date: K.todayIso(), subj: tm.subj, minutes: MODES.focus.min }); K.save();
        tm.cycles++;
        K.toast(`🍅 Сесію завершено! +${MODES.focus.min} хв до «${K.esc(K.subj(tm.subj).name)}». Час перепочити.`);
        setMode(tm.cycles % 4 === 0 ? 'long' : 'short');
      } else { K.toast('Перерва скінчилась — повертаємось до роботи 💪'); setMode('focus'); }
      if (K.routeId() === 'focus') K.rerender();
    }
    paintMini();
    if (K.routeId() === 'focus') paintFace();
    if (tm.running) document.title = `${fmt(tm.left)} · ${MODES[tm.mode].label}`;
  };

  const paintFace = () => {
    const tm = K.timer, total = MODES[tm.mode].min * 60;
    const face = K.$('[data-face]');
    if (!face) return;
    const pct = ((total - tm.left) / total) * 100;
    face.innerHTML = K.ring(pct, 260, 14, fmt(tm.left), MODES[tm.mode].label);
    face.style.setProperty('--ring', MODES[tm.mode].color);
  };

  K.views.focus = {
    sub: () => 'Техніка Pomodoro: 25 хв роботи + 5 хв перерви',
    render(el) {
      const s = K.state, tm = K.timer, t = K.todayIso();
      const today = s.focusLog.filter((f) => f.date === t);
      const todayMin = today.reduce((a, f) => a + f.minutes, 0);
      const days = Array.from({ length: 7 }, (_, i) => { const d = K.rel(i - 6); return { d, min: s.focusLog.filter((f) => f.date === d).reduce((a, f) => a + f.minutes, 0) }; });
      const maxMin = Math.max(60, ...days.map((x) => x.min));
      const bySubj = {};
      s.focusLog.forEach((f) => { bySubj[f.subj] = (bySubj[f.subj] || 0) + f.minutes; });
      const subjTotal = Object.values(bySubj).reduce((a, b) => a + b, 0) || 1;

      el.innerHTML = `
        <div class="focus-layout">
          <section class="card focus-card">
            <div class="seg">${Object.entries(MODES).map(([k, v]) => `<button class="seg-btn ${tm.mode === k ? 'active' : ''}" data-mode="${k}">${v.label}</button>`).join('')}</div>
            <div class="focus-face" data-face></div>
            <label class="field inline"><span>Предмет:</span>
              <select data-subj ${tm.running ? 'disabled' : ''}>${K.DATA.subjects.filter((x) => x.parts.length).map((x) => `<option value="${x.id}" ${x.id === tm.subj ? 'selected' : ''}>${K.esc(x.name)}</option>`).join('')}</select>
            </label>
            <div class="focus-ctrl">
              <button class="btn btn-ghost round" data-reset aria-label="Скинути">${K.icon('reset')}</button>
              <button class="btn btn-primary big round" data-toggle aria-label="${tm.running ? 'Пауза' : 'Старт'}">${K.icon(tm.running ? 'pause' : 'play', 28)}</button>
              <button class="btn btn-ghost round" data-skip aria-label="Пропустити">${K.icon('right')}</button>
            </div>
            <div class="cycles">${[1, 2, 3, 4].map((i) => `<span class="${i <= (tm.cycles % 4 || (tm.cycles ? 4 : 0)) ? 'on' : ''}">🍅</span>`).join('')}</div>
            <small class="muted">Таймер працює, навіть якщо перейдеш в інший розділ</small>
          </section>

          <div class="focus-side">
            <section class="stats two">
              <div class="stat card"><span class="stat-ico" style="--c:#5b4ee6">${K.icon('timer')}</span><div><small>Сьогодні</small><strong>${todayMin} хв</strong><em>${today.length} ${K.plural(today.length, 'сесія', 'сесії', 'сесій')}</em></div></div>
              <div class="stat card"><span class="stat-ico" style="--c:#22c55e">${K.icon('flame')}</span><div><small>За 7 днів</small><strong>${(days.reduce((a, x) => a + x.min, 0) / 60).toFixed(1)} год</strong><em>мета — 10 год</em></div></div>
            </section>
            <section class="card">
              <div class="card-head"><h3>Останні 7 днів</h3></div>
              <div class="week-bars">${days.map((x) => `<div class="wb"><span class="wb-val">${x.min || ''}</span><span class="wb-bar" style="height:${(x.min / maxMin) * 100}%"></span><small>${K.WD_SHORT[K.parse(x.d).getDay()]}</small></div>`).join('')}</div>
            </section>
            <section class="card">
              <div class="card-head"><h3>Розподіл за предметами</h3></div>
              <ul class="subj-bars">${Object.entries(bySubj).sort((a, b) => b[1] - a[1]).map(([id, m]) => `<li><span>${K.esc(K.subj(id).name)}</span><span class="sb"><i style="width:${(m / subjTotal) * 100}%;background:${K.subj(id).color}"></i></span><b>${m} хв</b></li>`).join('')}</ul>
            </section>
          </div>
        </div>`;
      paintFace();

      el.addEventListener('click', (e) => {
        const m = e.target.closest('[data-mode]');
        if (m) { setMode(m.dataset.mode); paintMini(); return K.rerender(); }
        if (e.target.closest('[data-toggle]')) {
          if (tm.running) { tm.running = false; } else { tm.running = true; tm.endAt = Date.now() + tm.left * 1000; }
          paintMini(); return K.rerender();
        }
        if (e.target.closest('[data-reset]')) { setMode(tm.mode); paintMini(); return K.rerender(); }
        if (e.target.closest('[data-skip]')) { setMode(tm.mode === 'focus' ? 'short' : 'focus'); paintMini(); return K.rerender(); }
      });
      el.addEventListener('change', (e) => { if (e.target.matches('[data-subj]')) tm.subj = e.target.value; });
    },
  };
})(window.K);
