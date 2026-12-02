import Swal from 'sweetalert2';

const FLASH_COLORS = {
  primary: '#306575',
  accent: '#F59E0B',
  danger: '#DC2626',
  success: '#16A34A',
  secondary: '#64748B',
};

/**
 * Instancia base de SweetAlert2 con la identidad visual de FlashBid.
 */
export const FlashSwal = Swal.mixin({
  confirmButtonColor: FLASH_COLORS.primary,
  cancelButtonColor: FLASH_COLORS.secondary,
  buttonsStyling: true,
});

/**
 * Mixin para notificaciones tipo toast (esquina superior derecha).
 */
const FlashToast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  },
});

/**
 * Muestra una notificación toast de éxito.
 * @param {string} title
 */
export function showSuccessToast(title) {
  return FlashToast.fire({
    icon: 'success',
    title,
    iconColor: FLASH_COLORS.success,
  });
}

/**
 * Muestra una notificación toast informativa.
 * @param {string} title
 */
export function showInfoToast(title) {
  return FlashToast.fire({
    icon: 'info',
    title,
    iconColor: FLASH_COLORS.primary,
  });
}

/**
 * Muestra una notificación toast de advertencia.
 * @param {string} title
 */
export function showWarningToast(title) {
  return FlashToast.fire({
    icon: 'warning',
    title,
    iconColor: FLASH_COLORS.accent,
  });
}

/**
 * Muestra una alerta modal de error (ej. 409 Conflict en puja simultánea).
 * @param {string} title
 * @param {string} [text='']
 */
export function showErrorAlert(title, text = '') {
  return FlashSwal.fire({
    icon: 'error',
    title,
    text,
    iconColor: FLASH_COLORS.danger,
    confirmButtonText: 'Entendido',
  });
}

/**
 * Muestra una alerta de confirmación (ej. anti-misclick o borrado de borrador).
 * @param {Object} options
 * @param {string} options.title
 * @param {string} [options.text='']
 * @param {string} [options.confirmButtonText='Confirmar']
 * @param {string} [options.cancelButtonText='Cancelar']
 * @param {'warning'|'question'|'info'} [options.icon='warning']
 */
export function showConfirmAlert({
  title,
  text = '',
  confirmButtonText = 'Confirmar',
  cancelButtonText = 'Cancelar',
  icon = 'warning',
}) {
  return FlashSwal.fire({
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
  });
}

/**
 * Muestra la alerta de acceso restringido cuando un usuario no autenticado
 * intenta navegar a una sección protegida, ofreciendo ir a login o registro.
 */
export async function showAuthRequiredAlert() {
  const result = await FlashSwal.fire({
    icon: 'lock',
    iconColor: FLASH_COLORS.primary,
    title: 'Acceso restringido',
    text: 'Necesitas una cuenta para pujar en tiempo real, seguir tus subastas favoritas y publicar tus artículos.',
    showDenyButton: true,
    showCancelButton: true,
    confirmButtonText: 'Crear cuenta gratis',
    confirmButtonColor: FLASH_COLORS.accent,
    denyButtonText: 'Iniciar sesión',
    denyButtonColor: FLASH_COLORS.primary,
    cancelButtonText: 'Cancelar',
    cancelButtonColor: FLASH_COLORS.secondary,
  });

  if (result.isConfirmed) {
    window.location.href = '/src/pages/auth/index.html?tab=register';
  } else if (result.isDenied) {
    window.location.href = '/src/pages/auth/index.html';
  }
}
