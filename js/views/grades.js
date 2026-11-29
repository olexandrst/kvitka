/* Оцінки: поточний семестр, прогноз, історія */
(function (K) {
  'use strict';
  let tab = 'current';
  const forecast = {}; // subjId -> {partIdx: value}

  const chart = (data) => {
    const w = 640, h = 220, pad = 30, bw = 56;
    const min = 60, max = 100;
    const step = (w - pad * 2) / data.length;
    const y = (v) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);
    return `<svg class="bar-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Середній бал за семестрами">
      ${[60, 70, 80, 90, 100].map((v) => `<line x1="${pad}" x2="${w - 8}" y1="${y(v)}" y2="${y(v)}" class="grid-line"/><text x="${pad - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${v}</text>`).join('')}
      ${data.map((d, i) => { const x = pad + step * i + (step - bw) / 2; return `
        <g class="bar ${d.forecast ? 'bar-forecast' : ''}">
          <rect x="${x}" y="${y(d.v)}" width="${bw}" height="${h - pad - y(d.v)}" rx="8"/>
          <text x="${x + bw / 2}" y="${y(d.v) - 8}" text-anchor="middle" class="val">${d.v}</text>
          <text x="${x + bw / 2}" y="${h - 10}" text-anchor="middle" class="axis">${d.label}</text>
        </g>`; }).join('')}
    </svg>`;
  };

  const semAvg = (sem) => { let s = 0, c = 0; sem.subjects.forEach((x) => { s += x.score * x.credits; c += x.credits; }); return Math.round((s / c) * 10) / 10; };

  const predicted = (s) => s.parts.reduce((a, p, i) => a + (p.score != null ? p.score : Number(forecast[s.id]?.[i] ?? Math.round(p.max * 0.85))), 0);

  K.views.grades = {
    sub: () => `${K.STUDENT.semester}-й семестр · ${K.STUDENT.group}`,
    render(el) {
      const subs = K.DATA.subjects.filter((s) => s.parts.length);
      const hist = K.DATA.history.map((h) => ({ label: h.label.replace(' семестр', ' сем'), v: semAvg(h) }));
      const forecastAvg = Math.round((subs.reduce((a, s) => a + predicted(s), 0) / subs.length) * 10) / 10;
      hist.push({ label: '5 сем*', v: forecastAvg, forecast: true });
      const scholarship = forecastAvg >= 82;

      el.innerHTML = `
        <section class="stats">
          <div class="stat card"><span class="stat-ico" style="--c:#5b4ee6">${K.icon('chart')}</span><div><small>Поточний бал</small><strong>${K.currentAvg()}</strong><em>за виставленими оцінками</em></div></div>
          <div class="stat card"><span class="stat-ico" style="--c:#ec4899">${K.icon('star')}</span><div><small>Середній за весь час</small><strong>${K.totalAvg()}</strong><em>зважений за кредитами</em></div></div>
          <div class="stat card"><span class="stat-ico" style="--c:#f59e0b">${K.icon('trophy')}</span><div><small>Рейтинг у групі</small><strong>${K.STUDENT.rank} / ${K.STUDENT.groupSize}</strong><em>топ-${Math.round((K.STUDENT.rank / K.STUDENT.groupSize) * 100)}%</em></div></div>
          <div class="stat card"><span class="stat-ico" style="--c:#22c55e">${K.icon('wallet')}</span><div><small>Прогноз стипендії</small><strong>${scholarship ? 'Так ✓' : 'Під загрозою'}</strong><em>прохідний — 82 бали</em></div></div>
        </section>

        <div class="tabs" role="tablist">
          <button class="tab ${tab === 'current' ? 'active' : ''}" data-tab="current">Поточний семестр</button>
          <button class="tab ${tab === 'history' ? 'active' : ''}" data-tab="history">Попередні семестри</button>
          <button class="tab ${tab === 'scale' ? 'active' : ''}" data-tab="scale">Шкала оцінювання</button>
        </div>

        ${tab === 'current' ? `
          <p class="hint">${K.icon('sparkle', 16)} Посувай повзунки для невиставлених оцінок — побачиш прогноз підсумкового балу та оцінки ECTS.</p>
          <div class="grade-list">
            ${K.DATA.subjects.map((s) => {
              if (!s.parts.length) return `<section class="card grade-card" style="--c:${s.color}"><div class="gc-head"><div><h3>${s.name}</h3><small>${s.teacher}</small></div><span class="grade-pill g-a">Зараховано</span></div><p class="muted">Відвідуваність 94% · залік автоматом 💪</p></section>`;
              const cur = K.subjTotal(s), pr = predicted(s), maxSoFar = K.subjMaxSoFar(s);
              return `<section class="card grade-card" style="--c:${s.color}">
                <div class="gc-head">
                  <div><h3>${s.name}</h3><small>${s.teacher} · ${s.control} · ${s.credits} ECTS</small></div>
                  <div class="gc-score"><span class="grade-pill ${K.gradeClass(pr)}" data-pred="${s.id}">${pr} · ${K.ects(pr)}</span><small>зараз ${cur}/${maxSoFar}</small></div>
                </div>
                <div class="stack-bar">${s.parts.map((p) => `<span style="flex:${p.max}" class="${p.score == null ? 'pending' : ''}"><i style="width:${p.score == null ? 0 : (p.score / p.max) * 100}%"></i></span>`).join('')}</div>
                <div class="parts">
                  ${s.parts.map((p, i) => p.score != null
                    ? `<div class="part"><span>${p.name}</span><strong>${p.score}<small>/${p.max}</small></strong></div>`
                    : `<div class="part part-pending"><span>${p.name} <em>прогноз</em></span><input type="range" min="0" max="${p.max}" value="${forecast[s.id]?.[i] ?? Math.round(p.max * 0.85)}" data-s="${s.id}" data-i="${i}"><strong data-out="${s.id}-${i}">${forecast[s.id]?.[i] ?? Math.round(p.max * 0.85)}<small>/${p.max}</small></strong></div>`).join('')}
                </div>
              </section>`;
            }).join('')}
          </div>` : ''}

        ${tab === 'history' ? `
          <section class="card">
            <div class="card-head"><h3>Динаміка середнього балу</h3><small class="muted">* прогноз на основі повзунків</small></div>
            ${chart(hist)}
          </section>
          <div class="grid grid-2">
            ${K.DATA.history.slice().reverse().map((h) => `
              <section class="card">
                <div class="card-head"><h3>${h.label}</h3><span class="grade-pill ${K.gradeClass(semAvg(h))}">${semAvg(h)}</span></div>
                <table class="table">
                  <thead><tr><th>Дисципліна</th><th>ECTS</th><th>Бал</th><th></th></tr></thead>
                  <tbody>${h.subjects.map((x) => `<tr><td>${x.name}</td><td>${x.credits}</td><td><strong>${x.score}</strong></td><td><span class="grade-pill sm ${K.gradeClass(x.score)}">${K.ects(x.score)}</span></td></tr>`).join('')}</tbody>
                </table>
              </section>`).join('')}
          </div>` : ''}

        ${tab === 'scale' ? `
          <section class="card">
            <div class="card-head"><h3>Шкала ECTS</h3></div>
            <table class="table">
              <thead><tr><th>Бали</th><th>ECTS</th><th>Національна шкала</th></tr></thead>
              <tbody>
                ${[['90–100', 'A', 'Відмінно'], ['82–89', 'B', 'Добре'], ['74–81', 'C', 'Добре'], ['64–73', 'D', 'Задовільно'], ['60–63', 'E', 'Задовільно'], ['35–59', 'FX', 'Незадовільно (з можливістю перескладання)'], ['0–34', 'F', 'Незадовільно (повторне вивчення)']]
                  .map(([b, e, n]) => `<tr><td>${b}</td><td><span class="grade-pill sm ${K.gradeClass(parseInt(b, 10))}">${e}</span></td><td>${n}</td></tr>`).join('')}
              </tbody>
            </table>
            <p class="muted">Академічна стипендія призначається за рейтингом: 45% найкращих студентів курсу з балом не нижче 82.</p>
          </section>` : ''}`;

      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (b) { tab = b.dataset.tab; K.rerender(); }
      });
      el.addEventListener('input', (e) => {
        const r = e.target;
        if (!r.dataset.s) return;
        (forecast[r.dataset.s] = forecast[r.dataset.s] || {})[r.dataset.i] = Number(r.value);
        const s = K.subj(r.dataset.s);
        K.$(`[data-out="${r.dataset.s}-${r.dataset.i}"]`, el).innerHTML = `${r.value}<small>/${r.max}</small>`;
        const pr = predicted(s), pill = K.$(`[data-pred="${s.id}"]`, el);
        pill.textContent = `${pr} · ${K.ects(pr)}`;
        pill.className = `grade-pill ${K.gradeClass(pr)}`;
      });
    },
  };
})(window.K);
