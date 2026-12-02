import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import './auth.css';
import * as bootstrap from 'bootstrap';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { showInfoToast } from '../../utils/alerts.js';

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

// Placeholder sin lógica de backend aún definida
document.getElementById('login-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showInfoToast('Login pendiente de conectar con la API Spring Boot');
});

document.getElementById('register-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showInfoToast('Registro pendiente de conectar con la API Spring Boot');
});
