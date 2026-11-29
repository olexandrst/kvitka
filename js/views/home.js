/* Головна: огляд дня */
(function (K) {
  'use strict';
  const MOODS = ['😫', '😕', '😐', '🙂', '😄'];
  K.MOODS = MOODS;

  K.classStatus = (c, dateIso) => {
    const slot = K.SLOTS[c.slot - 1];
    if (dateIso !== K.todayIso()) return 'next';
    const now = K.nowMinutes();
    if (now >= K.toMin(slot.to)) return 'past';
    if (now >= K.toMin(slot.from)) return 'now';
    return 'next';
  };

  K.classItem = (c, dateIso) => {
    const s = K.subj(c.subj), slot = K.SLOTS[c.slot - 1], st = K.classStatus(c, dateIso);
    return `<div class="class-item status-${st}" style="--c:${s.color}">
      <div class="class-time"><strong>${slot.from}</strong><small>${slot.to}</small></div>
      <div class="class-body">
        <div class="class-name">${K.esc(s.name)}</div>
        <div class="class-meta">${c.type} · ${K.esc(c.room)} · ${K.esc(s.teacher)}</div>
      </div>
      ${st === 'now' ? '<span class="chip chip-live">Зараз</span>' : st === 'past' ? '<span class="chip">Завершено</span>' : `<span class="chip">${c.slot} пара</span>`}
    </div>`;
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 5) return 'Доброї ночі';
    if (h < 12) return 'Доброго ранку';
    if (h < 18) return 'Доброго дня';
    return 'Доброго вечора';
  };

  K.views.home = {
    sub: () => K.fmt(K.todayIso(), true),
    render(el) {
      const s = K.state, t = K.todayIso(), wk = K.weekInfo();
      // Наступний навчальний день
      let day = K.today(), classes = K.classesOn(day), dayLabel = 'Сьогодні';
      const allPast = classes.length && classes.every((c) => K.classStatus(c, t) === 'past');
      if (!classes.length || allPast) {
        for (let i = 1; i < 8; i++) { const d = K.addDays(K.today(), i); const c = K.classesOn(d); if (c.length) { day = d; classes = c; dayLabel = i === 1 ? 'Завтра' : K.WD[d.getDay()]; break; } }
      }
      const dayIso = K.iso(day);
      const active = s.tasks.filter((x) => x.status !== 'done').sort((a, b) => a.due.localeCompare(b.due));
      const upcoming = s.events.filter((e) => e.date >= t).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);
      const quote = K.DATA.quotes[K.today().getDate() % K.DATA.quotes.length];
      const weekStart = K.iso(K.mondayOf(K.today()));
      const focusWeek = s.focusLog.filter((f) => f.date >= weekStart).reduce((a, f) => a + f.minutes, 0);
      const todayMood = s.moodLog[t];
      const news = K.NEWS(K.rel).slice(0, 3);
      const exam = s.events.filter((e) => e.type === 'exam' && e.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];

      el.innerHTML = `
        <section class="hero card">
          <div class="hero-text">
            <span class="eyebrow">${K.UNI.name} · ${wk.n}-й тиждень · ${wk.label}</span>
            <h2>${greeting()}, ${K.STUDENT.first === 'Остап' ? 'Остапе' : K.STUDENT.first}! 👋</h2>
            <p>${!K.classesOn(K.today()).length ? `Сьогодні пар немає. ${dayLabel} — ${classes.length} ${K.plural(classes.length, 'пара', 'пари', 'пар')}.` : allPast ? `Сьогодні пар більше немає. ${dayLabel} — ${classes.length} ${K.plural(classes.length, 'пара', 'пари', 'пар')}.` : `Сьогодні у тебе ${classes.length} ${K.plural(classes.length, 'пара', 'пари', 'пар')}, перша о ${K.SLOTS[classes[0].slot - 1].from}.`}
              ${active.length ? `Активних завдань: <b>${active.length}</b>.` : ''}
              ${exam ? `До сесії — <b>${K.diffDays(exam.date, t)} ${K.plural(K.diffDays(exam.date, t), 'день', 'дні', 'днів')}</b>.` : ''}</p>
            <blockquote>«${quote[0]}» <cite>— ${quote[1]}</cite></blockquote>
          </div>
          <div class="hero-art" aria-hidden="true">
            ${[0, 72, 144, 216, 288].map((r) => `<span class="petal" style="--r:${r}deg"></span>`).join('')}<span class="petal-core"></span>
          </div>
        </section>

        <section class="stats">
          <a class="stat card" href="#/grades"><span class="stat-ico" style="--c:#5b4ee6">${K.icon('chart')}</span><div><small>Поточний бал</small><strong>${K.currentAvg()}</strong><em>${K.STUDENT.rank}-й у групі з ${K.STUDENT.groupSize}</em></div></a>
          <a class="stat card" href="#/tasks"><span class="stat-ico" style="--c:#ec4899">${K.icon('check')}</span><div><small>Активні завдання</small><strong>${active.length}</strong><em>${active.filter((x) => K.diffDays(x.due, t) <= 2).length} горять</em></div></a>
          <a class="stat card" href="#/food"><span class="stat-ico" style="--c:#f59e0b">${K.icon('wallet')}</span><div><small>Харчова картка</small><strong>${K.money(s.balance)}</strong><em>Їдальня «Соняшник»</em></div></a>
          <a class="stat card" href="#/library?tab=loans"><span class="stat-ico" style="--c:#0ea5a4">${K.icon('book')}</span><div><small>Книги на руках</small><strong>${s.loans.length} / 5</strong><em>${s.loans.length ? 'найближче: ' + K.relLabel(s.loans.map((l) => l.due).sort()[0]) : 'бери нову!'}</em></div></a>
          <a class="stat card" href="#/focus"><span class="stat-ico" style="--c:#22c55e">${K.icon('timer')}</span><div><small>Фокус за тиждень</small><strong>${Math.floor(focusWeek / 60)} год ${focusWeek % 60} хв</strong><em>мета — 10 год</em></div></a>
        </section>

        <div class="grid grid-home">
          <section class="card">
            <div class="card-head"><h3>${dayLabel === 'Сьогодні' ? 'Пари сьогодні' : `Пари: ${dayLabel.toLowerCase()}, ${K.fmt(dayIso)}`}</h3><a class="link" href="#/schedule">Весь розклад ${K.icon('arrow', 16)}</a></div>
            <div class="class-list">${classes.map((c) => K.classItem(c, dayIso)).join('') || K.empty('Пар немає — відпочивай!')}</div>
          </section>

          <section class="card">
            <div class="card-head"><h3>Найближчі дедлайни</h3><a class="link" href="#/tasks">Усі ${K.icon('arrow', 16)}</a></div>
            <ul class="todo-mini">
              ${active.slice(0, 5).map((x) => { const d = K.diffDays(x.due, t); return `
                <li>
                  <label class="check"><input type="checkbox" data-done="${x.id}"><span></span></label>
                  <div><div class="tm-title">${K.esc(x.title)}</div><small style="color:${K.subj(x.subj).color}">${K.esc(K.subj(x.subj).name)}</small></div>
                  <span class="due ${d < 0 ? 'due-over' : d <= 2 ? 'due-soon' : ''}">${K.relLabel(x.due)}</span>
                </li>`; }).join('') || `<li>${K.empty('Усе зроблено! 🎉')}</li>`}
            </ul>
          </section>

          <div class="stack">
          <section class="card">
            <div class="card-head"><h3>Як настрій сьогодні?</h3><a class="link" href="#/diary">Щоденник ${K.icon('arrow', 16)}</a></div>
            <div class="mood-pick">${MOODS.map((m, i) => `<button class="mood-btn ${todayMood === i + 1 ? 'active' : ''}" data-mood="${i + 1}" aria-label="Настрій ${i + 1}">${m}</button>`).join('')}</div>
            <div class="mood-strip">
              ${Array.from({ length: 14 }, (_, i) => { const d = K.rel(i - 13); const m = s.moodLog[d]; return `<span title="${K.fmt(d)}${m ? ': ' + MOODS[m - 1] : ''}" class="ms ms-${m || 0}"></span>`; }).join('')}
            </div>
            <small class="muted">Останні 14 днів</small>
          </section>

          <section class="card quick">
            <div class="card-head"><h3>Швидкі дії</h3></div>
            <div class="quick-grid">
              <a href="#/food" class="qa"><span>☕</span>Замовити каву</a>
              <a href="#/tasks?new=1" class="qa"><span>📝</span>Нове завдання</a>
              <a href="#/focus" class="qa"><span>🍅</span>Почати фокус</a>
              <a href="#/diary" class="qa"><span>📔</span>Запис у щоденник</a>
              <a href="#/library" class="qa"><span>📚</span>Знайти книгу</a>
              <a href="#/profile" class="qa"><span>🪪</span>Студентський</a>
            </div>
          </section>
          </div>

          <section class="card">
            <div class="card-head"><h3>Найближчі події</h3><a class="link" href="#/calendar">Календар ${K.icon('arrow', 16)}</a></div>
            <ul class="event-list">
              ${upcoming.map((e) => { const d = K.parse(e.date); return `<li><a href="#/calendar?d=${e.date}" class="ev ev-${e.type}"><span class="ev-date"><strong>${d.getDate()}</strong><small>${K.MONTHS_GEN[d.getMonth()].slice(0, 3)}</small></span><span><span class="ev-title">${K.esc(e.title)}</span><small>${K.relLabel(e.date)}${e.time ? ' · ' + e.time : ''}</small></span></a></li>`; }).join('') || K.empty('Подій немає')}
            </ul>
          </section>

          <section class="card">
            <div class="card-head"><h3>Новини університету</h3><a class="link" href="#/news">Усі ${K.icon('arrow', 16)}</a></div>
            <ul class="news-mini">
              ${news.map((n) => `<li><a href="#/news"><span class="tag">${n.cat}</span><strong>${K.esc(n.title)}</strong><small>${K.relLabel(n.date)}</small></a></li>`).join('')}
            </ul>
          </section>

        </div>`;

      el.addEventListener('change', (e) => {
        const id = e.target.dataset.done;
        if (!id) return;
        const task = s.tasks.find((x) => x.id === id);
        task.status = 'done'; K.save();
        K.toast(`Виконано: «${K.esc(task.title)}» 🎉`);
        setTimeout(K.rerender, 350);
      });
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mood]');
        if (!b) return;
        s.moodLog[t] = Number(b.dataset.mood); K.save();
        K.toast(`Настрій збережено ${MOODS[b.dataset.mood - 1]}`);
        K.rerender();
      });
    },
  };
})(window.K);
