/* Вхід до кабінету: логін «student», пароль — будь-який непорожній (демо) */
(function (K) {
  'use strict';
  const KEY = 'kvitka-session';
  const LOGIN = 'student';
  const root = document.documentElement;
  const form = K.$('#loginForm');
  const user = K.$('#loginUser');
  const pass = K.$('#loginPass');
  const err = K.$('#loginError');

  const store = (remember) => { try { return remember ? localStorage : sessionStorage; } catch (e) { return null; } };
  const clearSession = () => {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  };
  const showError = (msg, field) => {
    err.className = 'login-error';
    err.textContent = msg;
    err.hidden = false;
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
    field.classList.add('invalid');
    field.focus();
  };

  K.isAuthed = () => root.classList.contains('authed');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    [user, pass].forEach((i) => i.classList.remove('invalid'));
    err.hidden = true;
    const login = user.value.trim().toLowerCase();
    if (!login) return showError('Введіть логін.', user);
    if (login !== LOGIN) return showError('Невірний логін. Підказка: student 😉', user);
    if (!pass.value) return showError('Введіть пароль (підійде будь-який).', pass);

    const s = store(K.$('#loginRemember').checked);
    try { if (s) s.setItem(KEY, JSON.stringify({ user: LOGIN, at: Date.now() })); } catch (e2) { /* без збереження сесії */ }
    pass.value = '';
    root.classList.add('authed');
    if (!location.hash || location.hash === '#/') location.hash = '#/home';
    K.render(false);
    K.toast(`Вітаємо, ${K.STUDENT.first}! Вхід виконано 🌸`);
  });

  form.addEventListener('input', (e) => { e.target.classList.remove('invalid'); err.hidden = true; });

  K.$('#pwToggle').addEventListener('click', () => {
    const show = pass.type === 'password';
    pass.type = show ? 'text' : 'password';
    K.$('#pwToggle').setAttribute('aria-label', show ? 'Сховати пароль' : 'Показати пароль');
    K.$('#pwToggle').textContent = show ? '🙈' : '👁';
    pass.focus();
  });

  K.$('#forgotBtn').addEventListener('click', () => {
    err.hidden = false;
    err.className = 'login-error info';
    err.textContent = 'Це демо: логін student, а пароль — будь-який. Деканат не турбуйте 🙂';
  });

  K.logout = () => {
    clearSession();
    if (K.timer) K.timer.running = false;
    K.$('#miniTimer').hidden = true;
    root.classList.remove('authed');
    document.body.classList.remove('nav-open');
    K.$$('.modal-backdrop').forEach((m) => m.remove());
    history.replaceState(null, '', '#/home');
    document.title = 'Вхід · Кабінет студента «Квітка»';
    user.value = '';
    setTimeout(() => user.focus(), 50);
  };

  const logoutBtn = K.$('#logoutBtn');
  logoutBtn.innerHTML = `${K.icon('logout', 18)}<span>Вийти</span>`;
  logoutBtn.addEventListener('click', K.logout);

  if (!K.isAuthed()) {
    document.title = 'Вхід · Кабінет студента «Квітка»';
    setTimeout(() => user.focus(), 50);
  }
})(window.K);
