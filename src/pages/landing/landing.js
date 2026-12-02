import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import './landing.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';

// En la landing el usuario normalmente no está logueado → activePage vacío
document.getElementById('app-header').innerHTML = renderHeader({ activePage: '' });
document.getElementById('app-footer').innerHTML = renderFooter();

initHeader({ activePage: '' });
