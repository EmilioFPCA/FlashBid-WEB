import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { auth } from '../../state/auth.js';
import { userService } from '../../services/userService.js';
import { formatCurrency } from '../../utils/formatters.js';
import { showErrorAlert, showSuccessToast } from '../../utils/alerts.js';

let currentUser = null;

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'profile' });
  initHeader({
    activePage: 'profile',
    onAuthChange: () => {
      loadProfile();
    },
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

async function loadProfile() {
  const statusBox = document.getElementById('profile-status-box');
  const contentBox = document.getElementById('profile-content');

  if (!auth.isLoggedIn || !auth.user?.id) {
    contentBox.classList.add('d-none');
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-primary-brand fs-2 mb-2"><i class="bi bi-person-lock"></i></div>
      <h1 class="h5 fw-bold mb-1">Inicia sesión para ver tu perfil</h1>
      <p class="small text-secondary mb-3">Necesitas una cuenta activa para gestionar tu saldo y tus datos.</p>
      <div>
        <a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a>
      </div>`;
    return;
  }

  try {
    currentUser = await userService.getById(auth.user.id);
    statusBox.classList.add('d-none');
    contentBox.classList.remove('d-none');
    renderProfile(currentUser);
  } catch (err) {
    contentBox.classList.add('d-none');
    statusBox.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
      <h1 class="h5 fw-bold mb-1">No se pudo cargar tu perfil</h1>
      <p class="small text-secondary mb-3">${err.message}</p>
      <div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-retry-profile">Reintentar</button>
      </div>`;
    document.getElementById('btn-retry-profile')?.addEventListener('click', loadProfile);
    showErrorAlert('Error al cargar perfil', err.message);
  }
}

function renderProfile(user) {
  const avatarBox = document.getElementById('profile-avatar-box');
  if (user.avatarUrl) {
    avatarBox.innerHTML = `<img src="${user.avatarUrl}" alt="${user.username}" class="rounded-circle w-100 h-100" style="object-fit: cover;" />`;
  } else {
    avatarBox.textContent = (user.username || 'U').charAt(0).toUpperCase();
  }

  document.getElementById('profile-username-title').textContent = `@${user.username}`;
  document.getElementById('profile-role-badge').textContent = user.role || 'USER';
  document.getElementById('profile-email-text').textContent = user.email || '';
  document.getElementById('profile-created-text').textContent = user.createdAt
    ? `Miembro desde ${new Date(user.createdAt).toLocaleDateString('es-ES')}`
    : '';

  document.getElementById('wallet-balance').textContent = formatCurrency(Number(user.balance ?? 0));
  document.getElementById('wallet-reserved').textContent = formatCurrency(Number(user.reservedBalance ?? 0));

  document.getElementById('profile-username').value = user.username || '';
  document.getElementById('profile-email').value = user.email || '';
  document.getElementById('profile-avatar-url').value = user.avatarUrl || '';
  document.getElementById('profile-bio').value = user.bio || '';
  document.getElementById('profile-password').value = '';
}

// ─── PRESETS Y BOTONES DE SALDO ──────────────────────────────────────────────

document.querySelectorAll('[data-wallet-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('wallet-amount-input').value = btn.dataset.walletPreset;
  });
});

document.getElementById('btn-wallet-deposit')?.addEventListener('click', async () => {
  const amount = Number(document.getElementById('wallet-amount-input').value);
  if (!amount || amount <= 0) {
    showErrorAlert('Importe no válido', 'Introduce una cantidad mayor que 0 €.');
    return;
  }

  try {
    currentUser = await userService.deposit(currentUser.id, amount);
    renderProfile(currentUser);
    showSuccessToast(`Has ingresado ${formatCurrency(amount)} en tu saldo`);
  } catch (err) {
    showErrorAlert('No se pudo ingresar saldo', err.message);
  }
});

document.getElementById('btn-wallet-withdraw')?.addEventListener('click', async () => {
  const amount = Number(document.getElementById('wallet-amount-input').value);
  if (!amount || amount <= 0) {
    showErrorAlert('Importe no válido', 'Introduce una cantidad mayor que 0 €.');
    return;
  }

  try {
    currentUser = await userService.withdraw(currentUser.id, amount);
    renderProfile(currentUser);
    showSuccessToast(`Has retirado ${formatCurrency(amount)} de tu saldo`);
  } catch (err) {
    showErrorAlert('No se pudo retirar saldo', err.message);
  }
});

// ─── GUARDAR PERFIL ──────────────────────────────────────────────────────────

document.getElementById('profile-edit-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const payload = {
    username: document.getElementById('profile-username').value.trim(),
    email: document.getElementById('profile-email').value.trim(),
    bio: document.getElementById('profile-bio').value.trim() || null,
    avatarUrl: document.getElementById('profile-avatar-url').value.trim() || null,
    password: document.getElementById('profile-password').value || null,
  };

  try {
    currentUser = await userService.updateProfile(currentUser.id, payload);
    auth.setSession({
      token: auth.token,
      user: {
        id: currentUser.id,
        username: currentUser.username,
        email: currentUser.email,
        role: currentUser.role,
      },
    });
    mountHeader();
    renderProfile(currentUser);
    showSuccessToast('Perfil actualizado correctamente');
  } catch (err) {
    showErrorAlert('No se pudo actualizar el perfil', err.message);
  }
});

loadProfile();
