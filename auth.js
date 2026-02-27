/**
 * NexAuth — Authentication JavaScript
 * Handles: form tabs, validation, login, register, sessions, toasts
 */

'use strict';

/* ─────────────────────────────────────────
   DEMO USER DATABASE (localStorage-backed)
───────────────────────────────────────── */
const DB_KEY = 'nexauth_users';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(DB_KEY) || '[]'); } catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(DB_KEY, JSON.stringify(users));
}
function findUser(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}
function addUser(user) {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}

/* Seed a demo user */
if (!findUser('demo@nexauth.com')) {
  addUser({ email: 'demo@nexauth.com', password: 'Demo@123', name: 'Demo User', createdAt: Date.now() });
}

/* ─────────────────────────────────────────
   UTILITIES
───────────────────────────────────────── */
const delay = (ms) => new Promise(r => setTimeout(r, ms));

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function hashPassword(pw) {
  // Simple hash for demo (production would use bcrypt server-side)
  let hash = 0;
  for (let i = 0; i < pw.length; i++) {
    hash = ((hash << 5) - hash) + pw.charCodeAt(i);
    hash |= 0;
  }
  return 'h_' + Math.abs(hash).toString(36) + '_' + pw.length;
}

function showFieldError(input, msg) {
  const wrap = input.closest('.input-wrap') || input.parentElement;
  const field = input.closest('.field');
  const errorEl = field ? field.querySelector('.field-error') : null;
  input.classList.add('error-state');
  input.classList.remove('valid-state');
  wrap.classList.remove('is-valid');
  if (errorEl) errorEl.textContent = msg;
}

function clearFieldError(input) {
  const wrap = input.closest('.input-wrap') || input.parentElement;
  const field = input.closest('.field');
  const errorEl = field ? field.querySelector('.field-error') : null;
  input.classList.remove('error-state');
  if (errorEl) errorEl.textContent = '';
}

function markValid(input) {
  const wrap = input.closest('.input-wrap');
  if (!wrap) return;
  input.classList.add('valid-state');
  input.classList.remove('error-state');
  wrap.classList.add('is-valid');
}

function setLoading(btn, loading) {
  const text = btn.querySelector('.btn-text');
  const spinner = btn.querySelector('.btn-spinner');
  const arrow = btn.querySelector('.btn-arrow');
  btn.disabled = loading;
  if (loading) {
    text && (text.style.opacity = '0.6');
    spinner && spinner.classList.remove('hidden');
    arrow && arrow.classList.add('hidden');
  } else {
    text && (text.style.opacity = '1');
    spinner && spinner.classList.add('hidden');
    arrow && arrow.classList.remove('hidden');
  }
}

function showAlert(id, msg, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = `alert alert-${type}`;
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 5000);
}

let toastTimer;
function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className = `toast toast-${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ─────────────────────────────────────────
   TABS
───────────────────────────────────────── */
function initTabs() {
  const tabs = document.querySelectorAll('.tab');
  const indicator = document.querySelector('.tab-indicator');
  const tabContainer = document.querySelector('.tabs');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      tabContainer.dataset.active = targetId;

      const forms = document.querySelectorAll('.auth-form');
      forms.forEach(f => f.classList.remove('active'));
      const target = document.getElementById(`${targetId}Form`);
      if (target) target.classList.add('active');

      // Reset forms
      forms.forEach(f => {
        f.reset?.();
        f.querySelectorAll('.field-error').forEach(e => e.textContent = '');
        f.querySelectorAll('input').forEach(i => i.classList.remove('error-state', 'valid-state'));
        f.querySelectorAll('.input-wrap').forEach(w => w.classList.remove('is-valid'));
      });
    });
  });
}

/* ─────────────────────────────────────────
   PASSWORD TOGGLE
───────────────────────────────────────── */
function initPasswordToggles() {
  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.input-wrap').querySelector('input');
      const eyeOpen = btn.querySelector('.eye-open');
      const eyeClosed = btn.querySelector('.eye-closed');
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      eyeOpen?.classList.toggle('hidden', !isPassword);
      eyeClosed?.classList.toggle('hidden', isPassword);
    });
  });
}

/* ─────────────────────────────────────────
   PASSWORD STRENGTH
───────────────────────────────────────── */
function checkStrength(password) {
  const rules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(rules).filter(Boolean).length;
  return { rules, score };
}

function initStrengthMeter() {
  const input = document.getElementById('regPassword');
  if (!input) return;

  input.addEventListener('input', () => {
    const { rules, score } = checkStrength(input.value);
    const fill = document.querySelector('.strength-fill');
    const label = document.querySelector('.strength-label');
    const ruleItems = document.querySelectorAll('.pw-rules li[data-rule]');

    // Update rules
    ruleItems.forEach(li => {
      const rule = li.dataset.rule;
      li.classList.toggle('met', !!rules[rule]);
    });

    // Update bar
    const pct = (score / 4) * 100;
    const colors = ['', '#e25c5c', '#e2a45c', '#63cab7', '#4caf8a'];
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    if (fill) {
      fill.style.width = pct + '%';
      fill.style.backgroundColor = colors[score] || 'transparent';
    }
    if (label) label.textContent = labels[score] || 'Password strength';
  });
}

/* ─────────────────────────────────────────
   INLINE VALIDATION
───────────────────────────────────────── */
function initInlineValidation() {
  // Email fields
  document.querySelectorAll('input[type="email"]').forEach(input => {
    input.addEventListener('blur', () => {
      if (!input.value) return;
      if (!validateEmail(input.value)) {
        showFieldError(input, 'Please enter a valid email address');
      } else {
        clearFieldError(input);
        markValid(input);
      }
    });
    input.addEventListener('input', () => {
      if (input.classList.contains('error-state') && validateEmail(input.value)) {
        clearFieldError(input);
        markValid(input);
      }
    });
  });

  // Name fields
  ['regFirst', 'regLast'].forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => {
      if (!input.value.trim()) { showFieldError(input, 'This field is required'); return; }
      if (input.value.trim().length < 2) { showFieldError(input, 'Too short'); return; }
      clearFieldError(input); markValid(input);
    });
  });

  // Confirm password
  const regPw = document.getElementById('regPassword');
  const regConfirm = document.getElementById('regConfirm');
  if (regConfirm && regPw) {
    regConfirm.addEventListener('blur', () => {
      if (!regConfirm.value) return;
      if (regConfirm.value !== regPw.value) {
        showFieldError(regConfirm, 'Passwords do not match');
      } else {
        clearFieldError(regConfirm); markValid(regConfirm);
      }
    });
  }
}

/* ─────────────────────────────────────────
   LOGIN
───────────────────────────────────────── */
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  let attempts = parseInt(sessionStorage.getItem('login_attempts') || '0');
  let lockUntil = parseInt(sessionStorage.getItem('login_lock') || '0');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('loginEmail');
    const passwordEl = document.getElementById('loginPassword');
    let valid = true;

    // Check lockout
    if (Date.now() < lockUntil) {
      const secs = Math.ceil((lockUntil - Date.now()) / 1000);
      showAlert('loginAlert', `Too many attempts. Try again in ${secs}s.`, 'error');
      return;
    }

    // Validate
    if (!emailEl.value.trim()) { showFieldError(emailEl, 'Email is required'); valid = false; }
    else if (!validateEmail(emailEl.value)) { showFieldError(emailEl, 'Enter a valid email'); valid = false; }
    if (!passwordEl.value) { showFieldError(passwordEl, 'Password is required'); valid = false; }
    if (!valid) return;

    const btn = form.querySelector('.btn-primary');
    setLoading(btn, true);
    await delay(1200 + Math.random() * 400); // Simulated API call

    // Authenticate
    const user = findUser(emailEl.value);
    const remember = document.getElementById('rememberMe')?.checked;

    if (!user || user.password !== passwordEl.value) {
      attempts++;
      sessionStorage.setItem('login_attempts', attempts);
      if (attempts >= 5) {
        lockUntil = Date.now() + 30000;
        sessionStorage.setItem('login_lock', lockUntil);
        showAlert('loginAlert', 'Account temporarily locked. Try again in 30 seconds.', 'error');
      } else {
        showAlert('loginAlert', `Invalid credentials. ${5 - attempts} attempt(s) remaining.`, 'error');
        // Shake animation
        form.closest('.auth-card').style.animation = 'none';
        setTimeout(() => {
          form.closest('.auth-card').style.animation = 'shake 0.5s ease';
        }, 10);
      }
      setLoading(btn, false);
      return;
    }

    // Success
    sessionStorage.removeItem('login_attempts');
    sessionStorage.removeItem('login_lock');
    const sessionData = { email: user.email, name: user.name, loginAt: Date.now() };
    sessionStorage.setItem('nexauth_user', JSON.stringify(sessionData));
    if (remember) localStorage.setItem('nexauth_remember', JSON.stringify(sessionData));

    showToast('Welcome back! Redirecting…', 'success');
    setLoading(btn, false);
    btn.querySelector('.btn-text').textContent = '✓ Authenticated';
    btn.style.background = 'var(--success)';
    await delay(1000);
    window.location.href = 'dashboard.html';
  });
}

/* ─────────────────────────────────────────
   REGISTER
───────────────────────────────────────── */
function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const firstName = document.getElementById('regFirst');
    const lastName = document.getElementById('regLast');
    const email = document.getElementById('regEmail');
    const password = document.getElementById('regPassword');
    const confirm = document.getElementById('regConfirm');
    const terms = document.getElementById('termsCheck');
    let valid = true;

    // Validate all fields
    if (!firstName?.value.trim()) { showFieldError(firstName, 'First name is required'); valid = false; }
    if (!lastName?.value.trim()) { showFieldError(lastName, 'Last name is required'); valid = false; }
    if (!email?.value || !validateEmail(email.value)) { showFieldError(email, 'Valid email required'); valid = false; }
    if (!password?.value || password.value.length < 8) { showFieldError(password, 'Password must be at least 8 characters'); valid = false; }
    else {
      const { score } = checkStrength(password.value);
      if (score < 2) { showFieldError(password, 'Password is too weak'); valid = false; }
    }
    if (confirm?.value !== password?.value) { showFieldError(confirm, 'Passwords do not match'); valid = false; }
    if (!terms?.checked) {
      showToast('Please accept the terms to continue', 'error');
      valid = false;
    }
    if (!valid) return;

    // Check if email exists
    if (findUser(email.value)) {
      showFieldError(email, 'An account with this email already exists');
      return;
    }

    const btn = form.querySelector('.btn-primary');
    setLoading(btn, true);
    await delay(1500);

    // Create user
    const newUser = {
      email: email.value.trim().toLowerCase(),
      password: password.value,
      name: `${firstName.value.trim()} ${lastName.value.trim()}`,
      createdAt: Date.now(),
    };
    addUser(newUser);

    sessionStorage.setItem('nexauth_user', JSON.stringify({ email: newUser.email, name: newUser.name, loginAt: Date.now() }));

    setLoading(btn, false);
    btn.querySelector('.btn-text').textContent = '✓ Account Created!';
    btn.style.background = 'var(--success)';
    showToast('Account created! Welcome aboard 🎉', 'success');
    await delay(1000);
    window.location.href = 'dashboard.html';
  });
}

/* ─────────────────────────────────────────
   SOCIAL BUTTONS
───────────────────────────────────────── */
function initSocialButtons() {
  document.querySelectorAll('.btn-social').forEach(btn => {
    btn.addEventListener('click', () => {
      const provider = btn.getAttribute('aria-label');
      showToast(`${provider} OAuth is not connected in this demo.`, 'info');
    });
  });
}

/* ─────────────────────────────────────────
   SHAKE ANIMATION (CSS injection)
───────────────────────────────────────── */
function injectShakeKeyframes() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      15% { transform: translateX(-8px); }
      30% { transform: translateX(8px); }
      45% { transform: translateX(-5px); }
      60% { transform: translateX(5px); }
      75% { transform: translateX(-2px); }
    }
  `;
  document.head.appendChild(style);
}

/* ─────────────────────────────────────────
   AUTO-FILL REMEMBERED USER
───────────────────────────────────────── */
function checkRemembered() {
  const remembered = JSON.parse(localStorage.getItem('nexauth_remember') || 'null');
  if (remembered && document.getElementById('loginEmail')) {
    document.getElementById('loginEmail').value = remembered.email;
    const rememberCheck = document.getElementById('rememberMe');
    if (rememberCheck) rememberCheck.checked = true;
  }
}

/* ─────────────────────────────────────────
   INIT
───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  injectShakeKeyframes();
  initTabs();
  initPasswordToggles();
  initStrengthMeter();
  initInlineValidation();
  initLoginForm();
  initRegisterForm();
  initSocialButtons();
  checkRemembered();

  // Redirect if already logged in (on auth pages)
  const onAuthPage = document.getElementById('loginForm') || document.getElementById('forgotForm');
  if (onAuthPage) {
    const user = JSON.parse(sessionStorage.getItem('nexauth_user') || 'null');
    if (user) {
      window.location.href = 'dashboard.html';
    }
  }
});
