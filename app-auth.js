(() => {
  const tokenKey = 'prepsutra-token';
  const userKey = 'prepsutra-session';
  const localAccountsKey = 'prepsutra-demo-accounts';
  const demo = { id: 'demo-aspirant', name: 'Demo Aspirant', email: 'demo@prepsutra.app', password: 'Password@123', authSource: 'demo' };
  const isLocalServer = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  let serverAvailable = isLocalServer;
  let registerMode = false;
  const $ = (selector) => document.querySelector(selector);
  const currentUser = () => JSON.parse(localStorage.getItem(userKey) || 'null');
  const setSession = (user, token = '') => { localStorage.setItem(userKey, JSON.stringify(user)); token ? localStorage.setItem(tokenKey, token) : localStorage.removeItem(tokenKey); };
  const clearSession = () => { localStorage.removeItem(userKey); localStorage.removeItem(tokenKey); };
  const showToast = (message) => { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); window.clearTimeout(window.prepToast); window.prepToast = window.setTimeout(() => toast.classList.remove('show'), 3600); };
  const localAccounts = () => JSON.parse(localStorage.getItem(localAccountsKey) || '[]');
  const saveLocalAccounts = (accounts) => localStorage.setItem(localAccountsKey, JSON.stringify(accounts));
  const api = async (path, options = {}) => {
    const token = localStorage.getItem(tokenKey);
    const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'The secure login service is unavailable.');
    return data;
  };
  async function hashPassword(password) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((value) => value.toString(16).padStart(2, '0')).join('');
  }
  function updateAccountUI() {
    const user = currentUser(); const accountButton = $('#account-button'); const accountCta = $('#account-cta');
    if (user) { accountButton.textContent = user.name.split(' ')[0]; accountButton.classList.add('account-chip'); accountCta.textContent = 'Log out'; accountCta.dataset.action = 'logout'; }
    else { accountButton.textContent = 'Log in'; accountButton.classList.remove('account-chip'); accountCta.textContent = 'Start for free'; accountCta.dataset.action = 'open-login'; }
  }
  function setMode(isRegister) {
    registerMode = isRegister;
    $('#auth-eyebrow').textContent = isRegister ? 'CREATE YOUR FREE ACCOUNT' : 'WELCOME BACK';
    $('#auth-title').textContent = isRegister ? 'Your next attempt starts here.' : 'Sign in and start practising.';
    $('#auth-copy').textContent = isRegister ? 'Create an account to save your preparation journey in this browser.' : 'Save your tests, track results and unlock every practice exam.';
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
  async function localAuth(input) {
    const email = input.email.trim().toLowerCase(); const password = input.password;
    if (registerMode) {
      const name = input.name.trim(); if (name.length < 2 || password.length < 8) throw new Error('Use your name and a password with at least 8 characters.');
      const accounts = localAccounts(); if (email === demo.email || accounts.some((account) => account.email === email)) throw new Error('An account with this email already exists. Please sign in.');
      const user = { id: `demo-${Date.now()}`, name, email, passwordHash: await hashPassword(password), authSource: 'demo' }; accounts.push(user); saveLocalAccounts(accounts); return { user };
    }
    if (email === demo.email && password === demo.password) return { user: { id: demo.id, name: demo.name, email: demo.email, authSource: demo.authSource } };
    const passwordHash = await hashPassword(password); const user = localAccounts().find((account) => account.email === email && account.passwordHash === passwordHash);
    if (!user) throw new Error('Incorrect email or password. Use the demo account if needed.');
    return { user: { id: user.id, name: user.name, email: user.email, authSource: 'demo' } };
  }

  const grid = $('#exam-grid'); new MutationObserver(enhanceCards).observe(grid, { childList: true, subtree: true }); enhanceCards(); updateAccountUI();
  if (serverAvailable) api('/api/auth/me').then(({ user }) => { setSession(user, localStorage.getItem(tokenKey)); updateAccountUI(); }).catch(() => { serverAvailable = false; const user = currentUser(); if (!user?.authSource || user.authSource !== 'demo') clearSession(); updateAccountUI(); });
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
      const input = { name: $('#name-input').value, email: $('#email-input').value, password: $('#password-input').value };
      const data = serverAvailable ? await api(registerMode ? '/api/auth/register' : '/api/auth/login', { method: 'POST', body: JSON.stringify(input) }) : await localAuth(input);
      setSession(data.user, data.token || ''); closeLogin(); updateAccountUI(); showToast(registerMode ? `Welcome, ${data.user.name}. Your dashboard is unlocked.` : `Welcome back, ${data.user.name}.${serverAvailable ? '' : ' Demo mode is active.'}`); $('#login-form').reset();
    } catch (error) { showToast(error.message); } finally { button.disabled = false; setMode(registerMode); }
  }, true);
  window.PrepSutraAuth = { async saveResult(result) { if (!serverAvailable) return; try { await api('/api/results', { method: 'POST', body: JSON.stringify(result) }); } catch (error) { console.warn('Result could not be saved:', error.message); } }, currentUser };
})();
