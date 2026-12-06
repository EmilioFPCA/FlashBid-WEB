import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import './auth.css';
import * as bootstrap from 'bootstrap';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { authService } from '../../services/authService.js';
import { showErrorAlert, showSuccessToast } from '../../utils/alerts.js';

// Inyección de layout
document.getElementById('app-header').innerHTML = renderHeader({ activePage: '' });
document.getElementById('app-footer').innerHTML = renderFooter();
initHeader({ activePage: '' });

// Si la URL incluye ?tab=register, activar directamente la pestaña de registro
const params = new URLSearchParams(window.location.search);
if (params.get('tab') === 'register') {
  const registerTabBtn = document.getElementById('tab-register-btn');
  if (registerTabBtn) {
    new bootstrap.Tab(registerTabBtn).show();
  }
}

const REGISTER_DRAFT_KEY = 'flashbid_register_draft';

// Restaurar borrador de registro si el usuario vuelve desde términos de uso
const savedDraft = (() => {
  try {
    return JSON.parse(sessionStorage.getItem(REGISTER_DRAFT_KEY) || 'null');
  } catch {
    return null;
  }
})();

if (savedDraft) {
  const uEl = document.getElementById('register-username');
  const eEl = document.getElementById('register-email');
  const tEl = document.getElementById('register-terms');
  if (uEl && savedDraft.username) uEl.value = savedDraft.username;
  if (eEl && savedDraft.email) eEl.value = savedDraft.email;
  if (tEl && typeof savedDraft.terms === 'boolean') tEl.checked = savedDraft.terms;
}

function saveRegisterDraft() {
  sessionStorage.setItem(
    REGISTER_DRAFT_KEY,
    JSON.stringify({
      username: document.getElementById('register-username')?.value || '',
      email: document.getElementById('register-email')?.value || '',
      terms: Boolean(document.getElementById('register-terms')?.checked),
    })
  );
}

document.getElementById('register-username')?.addEventListener('input', saveRegisterDraft);
document.getElementById('register-email')?.addEventListener('input', saveRegisterDraft);
document.getElementById('register-terms')?.addEventListener('change', saveRegisterDraft);

// ── LOGIN REAL ───────────────────────────────────────────────────────────────
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    showErrorAlert('Campos incompletos', 'Introduce tu correo electrónico y contraseña.');
    return;
  }

  submitBtn.disabled = true;
  try {
    const session = await authService.login({ email, password });
    await showSuccessToast(`¡Bienvenido, @${session.user.username}!`);
    window.location.href = '/src/pages/dashboard/index.html';
  } catch (err) {
    showErrorAlert('No se pudo iniciar sesión', err.message);
  } finally {
    submitBtn.disabled = false;
  }
});

// ── REGISTRO REAL ────────────────────────────────────────────────────────────
document.getElementById('register-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
  const username = document.getElementById('register-username').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const confirm = document.getElementById('register-password-confirm').value;
  const termsAccepted = document.getElementById('register-terms').checked;

  if (!username || !email || !password || !confirm) {
    showErrorAlert('Campos incompletos', 'Rellena todos los campos para crear tu cuenta.');
    return;
  }
  if (password.length < 4) {
    showErrorAlert('Contraseña demasiado corta', 'La contraseña debe tener al menos 4 caracteres.');
    return;
  }
  if (password !== confirm) {
    showErrorAlert('Las contraseñas no coinciden', 'Comprueba que ambas contraseñas sean iguales.');
    return;
  }
  if (!termsAccepted) {
    showErrorAlert('Términos de uso', 'Debes aceptar los términos de uso para registrarte.');
    return;
  }

  submitBtn.disabled = true;
  try {
    const session = await authService.register({ username, email, password });
    sessionStorage.removeItem(REGISTER_DRAFT_KEY);
    await showSuccessToast(`Cuenta creada. ¡Bienvenido, @${session.user.username}!`);
    window.location.href = '/src/pages/dashboard/index.html';
  } catch (err) {
    showErrorAlert('No se pudo crear la cuenta', err.message);
  } finally {
    submitBtn.disabled = false;
  }
});
