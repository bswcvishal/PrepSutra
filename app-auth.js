(() => {
  const tokenKey = 'prepsutra-token';
  const userKey = 'prepsutra-session';
  const demo = { email: 'demo@prepsutra.app', password: 'Password@123' };
  let registerMode = false;
  const $ = (selector) => document.querySelector(selector);
  const currentUser = () => JSON.parse(localStorage.getItem(userKey) || 'null');
  const setSession = (user, token) => { localStorage.setItem(userKey, JSON.stringify(user)); localStorage.setItem(tokenKey, token); };
  const clearSession = () => { localStorage.removeItem(userKey); localStorage.removeItem(tokenKey); };
  const showToast = (message) => { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); window.clearTimeout(window.prepToast); window.prepToast = window.setTimeout(() => toast.classList.remove('show'), 3200); };
  const api = async (path, options = {}) => {
    const token = localStorage.getItem(tokenKey);
    const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Please try again.');
    return data;
  };

  function updateAccountUI() {
    const user = currentUser(); const accountButton = $('#account-button'); const accountCta = $('#account-cta');
    if (user) { accountButton.textContent = user.name.split(' ')[0]; accountButton.classList.add('account-chip'); accountCta.textContent = 'Log out'; accountCta.dataset.action = 'logout'; }
    else { accountButton.textContent = 'Log in'; accountButton.classList.remove('account-chip'); accountCta.textContent = 'Start for free'; accountCta.dataset.action = 'open-login'; }
  }
  function setMode(isRegister) {
    registerMode = isRegister;
    $('#auth-eyebrow').textContent = isRegister ? 'CREATE YOUR FREE ACCOUNT' : 'WELCOME BACK';
    $('#auth-title').textContent = isRegister ? 'Your next attempt starts here.' : 'Sign in and start practising.';
    $('#auth-copy').textContent = isRegister ? 'Create an account to save your preparation journey.' : 'Save your tests, track results and unlock every practice exam.';
    $('#auth-switch').textContent = isRegister ? 'Already have an account? Sign in' : 'New here? Create a free account';
    $('#login-form button').innerHTML = `${isRegister ? 'Create free account' : 'Sign in'} <span>→</span>`;
    $('#name-field').hidden = !isRegister; $('#name-input').required = isRegister; $('#name-input').disabled = !isRegister;
  }
  function showLogin() { setMode(false); $('#auth-modal').hidden = false; document.body.style.overflow = 'hidden'; }
  function closeLogin() { $('#auth-modal').hidden = true; document.body.style.overflow = ''; }
  function enhanceCards() {
    document.querySelectorAll('#exam-grid .exam-card').forEach((card) => {
      if (card.querySelector('.launch-exam')) return;
      const exam = card.querySelector('h3')?.textContent || 'Exam';
      const button = document.createElement('button'); button.className = 'launch-exam'; button.type = 'button'; button.dataset.exam = exam; button.textContent = 'Open practice →'; card.appendChild(button);
    });
  }
  function openPractice(exam) { $('.test-title b').textContent = exam; $('.test-title span').textContent = 'Foundation Practice Mock'; window.startTest(); }

  const grid = $('#exam-grid'); new MutationObserver(enhanceCards).observe(grid, { childList: true, subtree: true }); enhanceCards(); updateAccountUI();
  api('/api/auth/me').then(({ user }) => { setSession(user, localStorage.getItem(tokenKey)); updateAccountUI(); }).catch(clearSession);
  document.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action; const examButton = event.target.closest('[data-exam]');
    if (action === 'open-login') { event.stopImmediatePropagation(); showLogin(); return; }
    if (action === 'logout') { event.stopImmediatePropagation(); clearSession(); updateAccountUI(); showToast('You have been signed out.'); return; }
    if (action === 'use-demo') { event.stopImmediatePropagation(); $('#email-input').value = demo.email; $('#password-input').value = demo.password; $('#login-form').requestSubmit(); return; }
    if (action === 'start-test' || action === 'daily-challenge' || examButton) { if (!currentUser()) { event.stopImmediatePropagation(); showLogin(); showToast('Sign in first to start your practice test.'); return; } if (examButton) { event.stopImmediatePropagation(); openPractice(examButton.dataset.exam); } }
  }, true);
  $('#auth-switch').addEventListener('click', () => setMode(!registerMode));
  $('#login-form').addEventListener('submit', async (event) => {
    event.preventDefault(); event.stopImmediatePropagation(); const button = $('#login-form button'); button.disabled = true; button.textContent = 'Please wait…';
    try {
      const data = await api(registerMode ? '/api/auth/register' : '/api/auth/login', { method: 'POST', body: JSON.stringify({ name: $('#name-input').value.trim(), email: $('#email-input').value.trim(), password: $('#password-input').value }) });
      setSession(data.user, data.token); closeLogin(); updateAccountUI(); showToast(registerMode ? `Welcome, ${data.user.name}. Your dashboard is unlocked.` : `Welcome back, ${data.user.name}.`); $('#login-form').reset();
    } catch (error) { showToast(error.message); } finally { button.disabled = false; setMode(registerMode); }
  }, true);
  window.PrepSutraAuth = { async saveResult(result) { try { await api('/api/results', { method: 'POST', body: JSON.stringify(result) }); } catch (error) { console.warn('Result could not be saved:', error.message); } }, currentUser };
})();
