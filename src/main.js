import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import './styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from './components/layout/header.js';
import { renderFooter } from './components/layout/footer.js';

// Inyección de layout
document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'catalog' });
document.getElementById('app-footer').innerHTML = renderFooter();

initHeader({ activePage: 'catalog' });

