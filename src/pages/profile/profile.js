import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { auth } from '../../state/auth.js';
import { userService } from '../../services/userService.js';
import { uploadService } from '../../services/uploadService.js';
import { wsService } from '../../services/wsService.js';
import { showAuthRequiredBox, showErrorBox } from '../../components/statusBox.js';
import { openWalletCheckoutModal } from '../../components/walletCheckoutModal.js';
import { formatCurrency } from '../../utils/formatters.js';
import { showErrorAlert, showInfoToast, showSuccessToast } from '../../utils/alerts.js';

let currentUser = null;
let walletWsClient = null;
let selectedAvatarFile = null;
let currentAvatarUrl = null;
let avatarPreviewObjectUrl = null;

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
    showAuthRequiredBox(statusBox, {
      icon: 'bi-person-lock',
      title: 'Inicia sesión para ver tu perfil',
      message: 'Necesitas una cuenta activa para gestionar tu saldo y tus datos.',
    });
    return;
  }

  try {
    currentUser = await userService.getById(auth.user.id);
    statusBox.classList.add('d-none');
    contentBox.classList.remove('d-none');
    renderProfile(currentUser);
    connectWalletWebSocket(currentUser.id);
  } catch (err) {
    contentBox.classList.add('d-none');
    showErrorBox(statusBox, {
      title: 'No se pudo cargar tu perfil',
      message: err.message,
      onRetry: loadProfile,
    });
    showErrorAlert('Error al cargar perfil', err.message);
  }
}

function connectWalletWebSocket(userId) {
  if (walletWsClient) {
    walletWsClient.deactivate();
    walletWsClient = null;
  }

  walletWsClient = wsService.subscribeToWallet(userId, (event) => {
    if (!currentUser) return;
    currentUser = {
      ...currentUser,
      balance: event.balance,
      reservedBalance: event.reservedBalance,
    };
    document.getElementById('wallet-balance').textContent = formatCurrency(Number(event.balance ?? 0));
    document.getElementById('wallet-reserved').textContent = formatCurrency(Number(event.reservedBalance ?? 0));

    if (event.reason === 'OUTBID_REFUND') {
      showInfoToast('Te han superado en una subasta: saldo devuelto a disponible');
    } else if (event.reason === 'AUCTION_SOLD') {
      showSuccessToast('¡Subasta vendida! Ingreso añadido a tu saldo');
    }
  });

  window.addEventListener('beforeunload', () => {
    walletWsClient?.deactivate();
  });
}

function renderAvatarPreview(username) {
  const previewSrc = avatarPreviewObjectUrl || currentAvatarUrl;
  const initial = (username || 'U').charAt(0).toUpperCase();

  ['profile-avatar-box', 'profile-avatar-preview'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (previewSrc) {
      el.innerHTML = `<img src="${previewSrc}" alt="${username}" class="rounded-circle w-100 h-100" style="object-fit: cover;" />`;
    } else {
      el.textContent = initial;
    }
  });

  const removeBtn = document.getElementById('btn-remove-avatar');
  const hintEl = document.getElementById('profile-avatar-hint');
  if (removeBtn) {
    removeBtn.classList.toggle('d-none', !previewSrc);
  }
  if (hintEl) {
    if (selectedAvatarFile) {
      const sizeKb = Math.max(1, Math.round(selectedAvatarFile.size / 1024));
      hintEl.textContent = `Nueva imagen: ${selectedAvatarFile.name} (${sizeKb} KB) — pulsa Guardar cambios`;
    } else if (currentAvatarUrl) {
      hintEl.textContent = 'Foto de perfil actual · Sube otra imagen para cambiarla';
    } else {
      hintEl.textContent = 'JPG, PNG, WEBP o GIF · Máximo 5 MB';
    }
  }
}

function resetAvatarState(existingUrl = null) {
  if (avatarPreviewObjectUrl) {
    URL.revokeObjectURL(avatarPreviewObjectUrl);
    avatarPreviewObjectUrl = null;
  }
  selectedAvatarFile = null;
  currentAvatarUrl = existingUrl || null;
  const input = document.getElementById('profile-avatar-file');
  if (input) input.value = '';
}

function renderProfile(user) {
  resetAvatarState(user.avatarUrl || null);
  renderAvatarPreview(user.username);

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
  document.getElementById('profile-bio').value = user.bio || '';
  document.getElementById('profile-password').value = '';
}

// ─── PRESETS Y BOTONES DE SALDO ──────────────────────────────────────────────

document.querySelectorAll('[data-wallet-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('wallet-amount-input').value = btn.dataset.walletPreset;
  });
});

document.getElementById('btn-wallet-deposit')?.addEventListener('click', () => {
  if (!currentUser) return;
  const amount = Number(document.getElementById('wallet-amount-input').value);
  if (!amount || amount <= 0) {
    showErrorAlert('Importe no válido', 'Introduce una cantidad mayor que 0 €.');
    return;
  }

  openWalletCheckoutModal({
    mode: 'deposit',
    amount,
    holderName: currentUser.username || '',
    onConfirm: async () => {
      currentUser = await userService.deposit(currentUser.id, amount);
      renderProfile(currentUser);
      showSuccessToast(`Has ingresado ${formatCurrency(amount)} en tu saldo`);
    },
  });
});

document.getElementById('btn-wallet-withdraw')?.addEventListener('click', () => {
  if (!currentUser) return;
  const amount = Number(document.getElementById('wallet-amount-input').value);
  if (!amount || amount <= 0) {
    showErrorAlert('Importe no válido', 'Introduce una cantidad mayor que 0 €.');
    return;
  }

  openWalletCheckoutModal({
    mode: 'withdraw',
    amount,
    holderName: currentUser.username || '',
    onConfirm: async () => {
      currentUser = await userService.withdraw(currentUser.id, amount);
      renderProfile(currentUser);
      showSuccessToast(`Has retirado ${formatCurrency(amount)} de tu saldo`);
    },
  });
});

// ─── SUBIDA DE AVATAR ────────────────────────────────────────────────────────

const avatarInput = document.getElementById('profile-avatar-file');

document.getElementById('btn-select-avatar')?.addEventListener('click', () => {
  avatarInput?.click();
});

avatarInput?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    uploadService.validateImage(file);
  } catch (err) {
    showErrorAlert('Imagen no válida', err.message);
    avatarInput.value = '';
    return;
  }
  if (avatarPreviewObjectUrl) {
    URL.revokeObjectURL(avatarPreviewObjectUrl);
  }
  selectedAvatarFile = file;
  avatarPreviewObjectUrl = URL.createObjectURL(file);
  renderAvatarPreview(currentUser?.username);
});

document.getElementById('btn-remove-avatar')?.addEventListener('click', () => {
  resetAvatarState(null);
  renderAvatarPreview(currentUser?.username);
});

// ─── GUARDAR PERFIL ──────────────────────────────────────────────────────────

document.getElementById('profile-edit-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

  try {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = selectedAvatarFile
        ? '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Subiendo foto...'
        : '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Guardando...';
    }

    let finalAvatarUrl = currentAvatarUrl;
    if (selectedAvatarFile) {
      const uploaded = await uploadService.uploadImage(selectedAvatarFile);
      finalAvatarUrl = uploaded.url;
    }

    const payload = {
      username: document.getElementById('profile-username').value.trim(),
      email: document.getElementById('profile-email').value.trim(),
      bio: document.getElementById('profile-bio').value.trim() || null,
      avatarUrl: finalAvatarUrl || null,
      password: document.getElementById('profile-password').value || null,
    };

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
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
});

loadProfile();
