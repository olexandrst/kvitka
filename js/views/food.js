/* Харчування: меню їдальні, кошик, замовлення, харчова картка */
(function (K) {
  'use strict';
  let cat = 'all', veganOnly = false;
  const COOK_MS = 20000;
  const SLOTS = ['Якнайшвидше', '11:25 (після 2-ї пари)', '13:00 (обідня перерва)', '14:50 (після 4-ї пари)'];

  const item = (id) => K.DATA.menu.find((m) => m.id === id);
  const special = () => K.DATA.menu.filter((m) => m.cat === 'Основні')[K.today().getDay() % 7];
  const priceOf = (m) => (special().id === m.id ? Math.round(m.price * 0.85) : m.price);
  const cartList = () => Object.entries(K.state.cart).filter(([, q]) => q > 0).map(([id, q]) => ({ m: item(id), q }));
  const cartTotal = () => cartList().reduce((a, { m, q }) => a + priceOf(m) * q, 0);

  // Симуляція кухні: замовлення готуються ~20 секунд
  K.ordersTick = () => {
    let changed = false;
    K.state.orders.forEach((o) => {
      if (o.status === 'cooking' && Date.now() - o.createdAt > COOK_MS) {
        o.status = 'ready'; changed = true;
        K.toast(`🔔 Замовлення #${o.code} готове! Забери на видачі`, 'ok');
      }
    });
    if (changed) { K.save(); K.renderBell(); K.renderNav(); if (K.routeId() === 'food') K.rerender(); }
  };

  const topUp = () => {
    const m = K.modal({
      title: 'Поповнення харчової картки',
      submitText: 'Поповнити',
      body: `<p class="muted">Демо-режим: гроші не списуються 🙂</p>
        <div class="amounts">${[100, 200, 500, 1000].map((a) => `<button type="button" class="chip-btn" data-amt="${a}">${a} ₴</button>`).join('')}</div>
        <label class="field"><span>Сума, ₴</span><input type="number" name="amount" min="10" max="5000" step="10" value="200" required></label>`,
      onSubmit(d) {
        const a = Number(d.amount);
        if (!(a >= 10 && a <= 5000)) { K.toast('Сума від 10 до 5000 ₴', 'danger'); return false; }
        K.state.balance = Math.round((K.state.balance + a) * 100) / 100; K.save();
        K.toast(`Картку поповнено на ${K.money(a)} 💳`); K.rerender();
      },
    });
    m.el.addEventListener('click', (e) => { const b = e.target.closest('[data-amt]'); if (b) K.$('[name=amount]', m.el).value = b.dataset.amt; });
  };

  K.views.food = {
    sub: () => 'Їдальня «Соняшник» (корпус 1) · кав’ярня «Квітка Coffee»',
    render(el) {
      const s = K.state, t = K.todayIso(), sp = special();
      const menu = K.DATA.menu.filter((m) => (cat === 'all' || m.cat === cat) && (!veganOnly || m.tags.includes('веган')));
      const cl = cartList(), total = cartTotal();
      const todayOrders = s.orders.filter((o) => o.date === t);
      const kcal = todayOrders.reduce((a, o) => a + o.kcal, 0);
      const spent = todayOrders.reduce((a, o) => a + o.total, 0);
      const active = s.orders.filter((o) => o.status !== 'done');

      el.innerHTML = `
        <div class="food-top">
          <section class="card meal-card">
            <div class="mc-chip"></div>
            <small>Харчова картка студента</small>
            <strong class="mc-balance">${K.money(s.balance)}</strong>
            <span class="mc-num">•••• 3117 · ${K.esc(K.STUDENT.last.toUpperCase())}</span>
            <button class="btn btn-light sm" data-topup>${K.icon('plus', 16)} Поповнити</button>
          </section>
          <section class="card today-food">
            <div class="tf-row"><span>Сьогодні витрачено</span><strong>${K.money(spent)}</strong></div>
            <div class="tf-row"><span>Калорії сьогодні</span><strong>${kcal} / 2500 ккал</strong></div>
            ${K.progress((kcal / 2500) * 100, kcal > 2500 ? 'danger' : '')}
            <div class="tf-row"><span>Пільга</span><strong>−15% на страву дня</strong></div>
          </section>
          <section class="card special" data-add="${sp.id}" role="button" tabindex="0">
            <span class="special-emoji">${sp.emoji}</span>
            <div><span class="eyebrow">Страва дня · −15%</span><h3>${K.esc(sp.name)}</h3><p><s>${sp.price} ₴</s> <b>${priceOf(sp)} ₴</b> · ${sp.kcal} ккал</p></div>
            <span class="btn btn-primary sm">${K.icon('plus', 16)} У кошик</span>
          </section>
        </div>

        ${active.length ? `<section class="card orders-live">
          <div class="card-head"><h3>Активні замовлення</h3></div>
          ${active.map((o) => `<div class="order-live status-${o.status}">
            <span class="order-code">#${o.code}</span>
            <span class="grow">${o.items.map(([id, q]) => `${item(id).emoji} ${K.esc(item(id).name)}${q > 1 ? ' ×' + q : ''}`).join(', ')}<small>${K.esc(o.slot || '')}</small></span>
            ${o.status === 'cooking' ? `<span class="chip chip-warn"><i class="spinner"></i> Готується</span>` : `<button class="btn btn-primary sm" data-pick="${o.id}">Забрав ✓</button>`}
          </div>`).join('')}
        </section>` : ''}

        <div class="food-layout">
          <div>
            <div class="toolbar wrap">
              <div class="chips">
                <button class="chip-btn ${cat === 'all' ? 'active' : ''}" data-cat="all">Усе меню</button>
                ${K.DATA.menuCats.map((c) => `<button class="chip-btn ${cat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
              </div>
              <label class="switch"><input type="checkbox" data-vegan ${veganOnly ? 'checked' : ''}><span></span>🌱 Лише веган</label>
            </div>
            <div class="menu-grid">
              ${menu.map((m) => { const q = s.cart[m.id] || 0; return `<article class="dish ${q ? 'in-cart' : ''}">
                <span class="dish-emoji">${m.emoji}</span>
                <div class="dish-body">
                  <strong>${K.esc(m.name)}</strong>
                  <small>${m.kcal} ккал${m.tags.map((tg) => ` · <span class="dtag dtag-${tg === 'веган' ? 'v' : tg === 'хіт' ? 'h' : 's'}">${tg}</span>`).join('')}</small>
                </div>
                <div class="dish-foot">
                  <span class="price">${priceOf(m) !== m.price ? `<s>${m.price}</s> ` : ''}${priceOf(m)} ₴</span>
                  ${q ? `<span class="qty"><button class="icon-btn sm" data-dec="${m.id}" aria-label="Менше">${K.icon('minus', 14)}</button><b>${q}</b><button class="icon-btn sm" data-add="${m.id}" aria-label="Більше">${K.icon('plus', 14)}</button></span>`
                    : `<button class="btn btn-soft sm" data-add="${m.id}">${K.icon('plus', 14)} Додати</button>`}
                </div>
              </article>`; }).join('') || K.empty('Нічого не знайдено', 'food')}
            </div>
          </div>

          <aside class="card cart">
            <div class="card-head"><h3>${K.icon('cart')} Кошик</h3>${cl.length ? '<button class="link" data-clear>Очистити</button>' : ''}</div>
            ${cl.length ? `
              <ul class="cart-list">${cl.map(({ m, q }) => `<li><span>${m.emoji} ${K.esc(m.name)} <small>×${q}</small></span><b>${priceOf(m) * q} ₴</b></li>`).join('')}</ul>
              <div class="cart-total"><span>Разом</span><strong>${K.money(total)}</strong></div>
              <small class="muted">${cl.reduce((a, { m, q }) => a + m.kcal * q, 0)} ккал</small>
              <label class="field"><span>Час видачі</span><select data-slot>${SLOTS.map((x) => `<option>${x}</option>`).join('')}</select></label>
              <button class="btn btn-primary block" data-order ${total > s.balance ? 'disabled' : ''}>Замовити й оплатити карткою</button>
              ${total > s.balance ? `<p class="due-over">Недостатньо коштів — <button class="link" data-topup>поповни картку</button></p>` : ''}
            ` : K.empty('Кошик порожній. Обери щось смачне!', 'cart')}
            <div class="card-head mt"><h3>Історія</h3></div>
            <ul class="order-hist">
              ${s.orders.filter((o) => o.status === 'done').slice(-5).reverse().map((o) => `<li><span>#${o.code} · ${K.fmt(o.date)}<small>${o.items.map(([id]) => item(id).emoji).join(' ')}</small></span><b>−${o.total} ₴</b></li>`).join('') || '<li class="muted">Ще немає замовлень</li>'}
            </ul>
          </aside>
        </div>`;

      el.addEventListener('click', (e) => {
        const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; return K.rerender(); }
        if (e.target.closest('[data-topup]')) return topUp();
        const a = e.target.closest('[data-add]');
        if (a) { s.cart[a.dataset.add] = (s.cart[a.dataset.add] || 0) + 1; K.save(); if (a.classList.contains('special')) K.toast('Страву дня додано в кошик 🛒'); return K.rerender(); }
        const d = e.target.closest('[data-dec]');
        if (d) { s.cart[d.dataset.dec] = Math.max(0, (s.cart[d.dataset.dec] || 0) - 1); if (!s.cart[d.dataset.dec]) delete s.cart[d.dataset.dec]; K.save(); return K.rerender(); }
        if (e.target.closest('[data-clear]')) { s.cart = {}; K.save(); return K.rerender(); }
        const p = e.target.closest('[data-pick]');
        if (p) { const o = s.orders.find((x) => x.id === p.dataset.pick); o.status = 'done'; K.save(); K.toast('Смачного! 😋'); K.renderBell(); return K.rerender(); }
        if (e.target.closest('[data-order]')) {
          const list = cartList(), tot = cartTotal();
          if (!list.length || tot > s.balance) return;
          const code = 100 + Math.floor(Math.random() * 900);
          s.orders.push({ id: K.uid(), code, items: list.map(({ m, q }) => [m.id, q]), total: tot, kcal: list.reduce((x, { m, q }) => x + m.kcal * q, 0), date: t, status: 'cooking', createdAt: Date.now(), slot: K.$('[data-slot]', el).value });
          s.balance = Math.round((s.balance - tot) * 100) / 100;
          s.cart = {}; K.save();
          K.toast(`Замовлення #${code} прийнято! Списано ${K.money(tot)} 🍽️`);
          K.renderBell();
          return K.rerender();
        }
      });
      el.addEventListener('change', (e) => { if (e.target.matches('[data-vegan]')) { veganOnly = e.target.checked; K.rerender(); } });
    },
  };
})(window.K);
