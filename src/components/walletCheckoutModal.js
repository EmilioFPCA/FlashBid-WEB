import * as bootstrap from 'bootstrap';
import { formatCurrency } from '../utils/formatters.js';

const MODAL_ID = 'walletCheckoutModal';

function ensureModalInDom() {
  let existing = document.getElementById(MODAL_ID);
  if (existing) return existing;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="modal fade" id="${MODAL_ID}" tabindex="-1" aria-labelledby="walletCheckoutTitle" aria-hidden="true" data-bs-backdrop="static">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content stripe-modal border-0 shadow-lg overflow-hidden">
          <div class="stripe-modal-header p-4 text-white">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div class="d-flex align-items-center gap-2">
                <span class="stripe-brand-pill">
                  <i class="bi bi-shield-lock-fill me-1"></i>FlashBid Pay
                </span>
              </div>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar" id="wc-btn-close"></button>
            </div>
            <div class="small text-white-50" id="wc-subtitle">Recarga de saldo en cartera</div>
            <div class="d-flex align-items-baseline justify-content-between mt-1">
              <h2 class="h4 fw-bold mb-0" id="walletCheckoutTitle">Ingresar saldo</h2>
              <div class="fs-3 fw-bold font-mono-tabular" id="wc-amount-display">0,00 €</div>
            </div>
          </div>

          <div class="modal-body p-4 bg-white">
            <!-- Estado normal: formulario -->
            <form id="wc-form" novalidate>
              <!-- Selector de método (solo en depósito) -->
              <div id="wc-method-tabs" class="btn-group w-100 mb-3" role="group" aria-label="Método de pago">
                <input type="radio" class="btn-check" name="wc-method" id="wc-method-card" value="card" checked />
                <label class="btn btn-outline-secondary btn-sm fw-semibold py-2" for="wc-method-card">
                  <i class="bi bi-credit-card-2-front me-1"></i>Tarjeta
                </label>
                <input type="radio" class="btn-check" name="wc-method" id="wc-method-bizum" value="bizum" />
                <label class="btn btn-outline-secondary btn-sm fw-semibold py-2" for="wc-method-bizum">
                  <i class="bi bi-phone me-1"></i>Bizum
                </label>
              </div>

              <!-- Bloque Tarjeta (estilo Stripe Elements) -->
              <div id="wc-card-section">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label for="wc-card-number" class="form-label small fw-semibold mb-0">Datos de la tarjeta</label>
                  <button type="button" id="wc-fill-test-card" class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size: 0.75rem;">
                    <i class="bi bi-magic me-1"></i>Usar tarjeta de prueba
                  </button>
                </div>

                <div class="stripe-input-group mb-3">
                  <div class="position-relative">
                    <input
                      type="text"
                      id="wc-card-number"
                      class="form-control stripe-input stripe-input-top font-mono-tabular pe-5"
                      placeholder="1234 5678 9012 3456"
                      inputmode="numeric"
                      maxlength="19"
                      autocomplete="cc-number"
                    />
                    <span id="wc-card-brand" class="stripe-card-brand badge bg-light text-secondary border">CARD</span>
                  </div>
                  <div class="row g-0">
                    <div class="col-6">
                      <input
                        type="text"
                        id="wc-card-expiry"
                        class="form-control stripe-input stripe-input-bl font-mono-tabular"
                        placeholder="MM / AA"
                        inputmode="numeric"
                        maxlength="7"
                        autocomplete="cc-exp"
                      />
                    </div>
                    <div class="col-6">
                      <input
                        type="text"
                        id="wc-card-cvc"
                        class="form-control stripe-input stripe-input-br font-mono-tabular"
                        placeholder="CVC"
                        inputmode="numeric"
                        maxlength="4"
                        autocomplete="cc-csc"
                      />
                    </div>
                  </div>
                </div>

                <div class="mb-3">
                  <label for="wc-card-holder" class="form-label small fw-semibold mb-1">Titular de la tarjeta</label>
                  <input
                    type="text"
                    id="wc-card-holder"
                    class="form-control stripe-input"
                    placeholder="Nombre y apellidos"
                    autocomplete="cc-name"
                  />
                </div>
              </div>

              <!-- Bloque Bizum -->
              <div id="wc-bizum-section" class="d-none">
                <div class="mb-3">
                  <label for="wc-bizum-phone" class="form-label small fw-semibold mb-1">Teléfono asociado a Bizum</label>
                  <div class="input-group">
                    <span class="input-group-text bg-light font-mono-tabular small">+34</span>
                    <input
                      type="tel"
                      id="wc-bizum-phone"
                      class="form-control font-mono-tabular"
                      placeholder="600 123 456"
                      maxlength="11"
                    />
                  </div>
                  <div class="form-text">Recibirás la confirmación instantánea en tu app bancaria.</div>
                </div>
              </div>

              <!-- Bloque Retirada IBAN -->
              <div id="wc-iban-section" class="d-none">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label for="wc-iban-input" class="form-label small fw-semibold mb-0">IBAN de destino (SEPA)</label>
                  <button type="button" id="wc-fill-test-iban" class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size: 0.75rem;">
                    <i class="bi bi-magic me-1"></i>Usar IBAN de prueba
                  </button>
                </div>
                <input
                  type="text"
                  id="wc-iban-input"
                  class="form-control stripe-input font-mono-tabular text-uppercase mb-3"
                  placeholder="ES91 2100 0418 4502 0005 1332"
                  maxlength="29"
                />
                <div class="mb-3">
                  <label for="wc-iban-holder" class="form-label small fw-semibold mb-1">Titular de la cuenta</label>
                  <input
                    type="text"
                    id="wc-iban-holder"
                    class="form-control stripe-input"
                    placeholder="Nombre completo"
                  />
                </div>
              </div>

              <!-- Mensaje de error de validación -->
              <div id="wc-error-box" class="alert alert-danger py-2 px-3 small d-none mb-3" role="alert"></div>

              <button type="submit" id="wc-submit-btn" class="btn btn-stripe w-100 py-2 fw-bold">
                <i class="bi bi-lock-fill me-1"></i><span id="wc-submit-label">Pagar 0,00 €</span>
              </button>

              <div class="text-center text-secondary mt-3" style="font-size: 0.72rem;">
                <i class="bi bi-shield-check text-success me-1"></i>
                Pago cifrado SSL · Protegido por FlashBid Pay.
              </div>
            </form>

            <!-- Estado procesando / éxito -->
            <div id="wc-processing-view" class="d-none text-center py-4">
              <div id="wc-spinner-wrap">
                <div class="spinner-border text-primary-brand mb-3" style="width: 2.75rem; height: 2.75rem;" role="status"></div>
                <div class="fw-bold mb-1" id="wc-processing-title">Procesando pago seguro...</div>
                <div class="small text-secondary" id="wc-processing-sub">Validando operación con la entidad bancaria</div>
              </div>
              <div id="wc-success-wrap" class="d-none">
                <div class="text-success mb-2" style="font-size: 3rem; line-height: 1;">
                  <i class="bi bi-check-circle-fill"></i>
                </div>
                <div class="fw-bold fs-5 mb-1" id="wc-success-title">¡Operación completada!</div>
                <div class="small text-secondary" id="wc-success-sub">Tu cartera FlashBid se ha actualizado.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(wrapper.firstElementChild);
  return document.getElementById(MODAL_ID);
}

function formatCardNumber(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function detectCardBrand(digits) {
  if (/^4/.test(digits)) return { label: 'VISA', cls: 'bg-primary text-white border-0' };
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return { label: 'MASTERCARD', cls: 'bg-danger text-white border-0' };
  if (/^3[47]/.test(digits)) return { label: 'AMEX', cls: 'bg-info text-dark border-0' };
  return { label: 'CARD', cls: 'bg-light text-secondary border' };
}

function formatExpiry(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
  }
  return digits;
}

function formatIban(raw) {
  const clean = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 24);
  return clean.replace(/(.{4})(?=.)/g, '$1 ');
}

function showInlineError(msg) {
  const box = document.getElementById('wc-error-box');
  if (!box) return;
  if (!msg) {
    box.classList.add('d-none');
    box.textContent = '';
  } else {
    box.textContent = msg;
    box.classList.remove('d-none');
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let activeConfirmHandler = null;
let currentMode = 'deposit';
let modalInstance = null;
let listenersBound = false;

function bindListeners(modalEl) {
  if (listenersBound) return;
  listenersBound = true;

  const cardNumberEl = modalEl.querySelector('#wc-card-number');
  const cardBrandEl = modalEl.querySelector('#wc-card-brand');
  const cardExpiryEl = modalEl.querySelector('#wc-card-expiry');
  const cardCvcEl = modalEl.querySelector('#wc-card-cvc');
  const ibanEl = modalEl.querySelector('#wc-iban-input');
  const bizumEl = modalEl.querySelector('#wc-bizum-phone');

  cardNumberEl?.addEventListener('input', () => {
    cardNumberEl.value = formatCardNumber(cardNumberEl.value);
    const digits = cardNumberEl.value.replace(/\D/g, '');
    const brand = detectCardBrand(digits);
    cardBrandEl.textContent = brand.label;
    cardBrandEl.className = `stripe-card-brand badge ${brand.cls}`;
  });

  cardExpiryEl?.addEventListener('input', () => {
    cardExpiryEl.value = formatExpiry(cardExpiryEl.value);
  });

  cardCvcEl?.addEventListener('input', () => {
    cardCvcEl.value = cardCvcEl.value.replace(/\D/g, '').slice(0, 4);
  });

  ibanEl?.addEventListener('input', () => {
    ibanEl.value = formatIban(ibanEl.value);
  });

  bizumEl?.addEventListener('input', () => {
    const digits = bizumEl.value.replace(/\D/g, '').slice(0, 9);
    bizumEl.value = digits.replace(/(\d{3})(?=\d)/g, '$1 ');
  });

  modalEl.querySelectorAll('input[name="wc-method"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      showInlineError('');
      const isCard = radio.value === 'card';
      modalEl.querySelector('#wc-card-section').classList.toggle('d-none', !isCard);
      modalEl.querySelector('#wc-bizum-section').classList.toggle('d-none', isCard);
    });
  });

  modalEl.querySelector('#wc-fill-test-card')?.addEventListener('click', () => {
    cardNumberEl.value = '4242 4242 4242 4242';
    cardNumberEl.dispatchEvent(new Event('input'));
    cardExpiryEl.value = '12 / 29';
    cardCvcEl.value = '424';
    const holder = modalEl.querySelector('#wc-card-holder');
    if (holder && !holder.value.trim()) holder.value = 'Usuario FlashBid';
    showInlineError('');
  });

  modalEl.querySelector('#wc-fill-test-iban')?.addEventListener('click', () => {
    ibanEl.value = 'ES91 2100 0418 4502 0005 1332';
    const holder = modalEl.querySelector('#wc-iban-holder');
    if (holder && !holder.value.trim()) holder.value = 'Usuario FlashBid';
    showInlineError('');
  });

  modalEl.querySelector('#wc-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showInlineError('');

    if (currentMode === 'deposit') {
      const method = modalEl.querySelector('input[name="wc-method"]:checked')?.value || 'card';
      if (method === 'card') {
        const digits = cardNumberEl.value.replace(/\D/g, '');
        if (digits.length < 15) {
          showInlineError('Introduce un número de tarjeta válido (16 dígitos).');
          return;
        }
        const expMatch = cardExpiryEl.value.match(/^(\d{2})\s*\/\s*(\d{2})$/);
        if (!expMatch) {
          showInlineError('Introduce una fecha de caducidad válida (MM / AA).');
          return;
        }
        const month = Number(expMatch[1]);
        if (month < 1 || month > 12) {
          showInlineError('El mes de caducidad debe estar entre 01 y 12.');
          return;
        }
        if (cardCvcEl.value.trim().length < 3) {
          showInlineError('Introduce un código CVC de 3 o 4 dígitos.');
          return;
        }
        if (!modalEl.querySelector('#wc-card-holder').value.trim()) {
          showInlineError('Introduce el nombre del titular de la tarjeta.');
          return;
        }
      } else {
        const phoneDigits = bizumEl.value.replace(/\D/g, '');
        if (phoneDigits.length !== 9) {
          showInlineError('Introduce un número de teléfono móvil válido de 9 dígitos.');
          return;
        }
      }
    } else {
      const ibanClean = ibanEl.value.replace(/\s+/g, '');
      if (!/^[A-Z]{2}\d{2}[A-Z0-9]{12,20}$/.test(ibanClean)) {
        showInlineError('Introduce un IBAN válido (ej. ES91 2100 0418 4502 0005 1332).');
        return;
      }
      if (!modalEl.querySelector('#wc-iban-holder').value.trim()) {
        showInlineError('Introduce el titular de la cuenta bancaria.');
        return;
      }
    }

    const formEl = modalEl.querySelector('#wc-form');
    const procEl = modalEl.querySelector('#wc-processing-view');
    const spinnerWrap = modalEl.querySelector('#wc-spinner-wrap');
    const successWrap = modalEl.querySelector('#wc-success-wrap');
    const closeBtn = modalEl.querySelector('#wc-btn-close');

    formEl.classList.add('d-none');
    procEl.classList.remove('d-none');
    spinnerWrap.classList.remove('d-none');
    successWrap.classList.add('d-none');
    if (closeBtn) closeBtn.disabled = true;

    try {
      await wait(850);
      if (typeof activeConfirmHandler === 'function') {
        await activeConfirmHandler();
      }
      spinnerWrap.classList.add('d-none');
      successWrap.classList.remove('d-none');
      await wait(750);
      modalInstance?.hide();
    } catch (err) {
      procEl.classList.add('d-none');
      formEl.classList.remove('d-none');
      showInlineError(err?.message || 'No se pudo completar la operación.');
    } finally {
      if (closeBtn) closeBtn.disabled = false;
    }
  });
}

/**
 * Abre la pasarela simulada estilo Stripe para ingresar o retirar saldo.
 * @param {object} opts
 * @param {'deposit'|'withdraw'} opts.mode
 * @param {number} opts.amount
 * @param {string} [opts.holderName]
 * @param {() => Promise<void>} opts.onConfirm
 */
export function openWalletCheckoutModal({ mode, amount, holderName = '', onConfirm }) {
  const modalEl = ensureModalInDom();
  bindListeners(modalEl);

  currentMode = mode;
  activeConfirmHandler = onConfirm;

  const isDeposit = mode === 'deposit';
  const formattedAmount = formatCurrency(amount);

  modalEl.querySelector('#wc-form').reset();
  modalEl.querySelector('#wc-form').classList.remove('d-none');
  modalEl.querySelector('#wc-processing-view').classList.add('d-none');
  showInlineError('');

  modalEl.querySelector('#walletCheckoutTitle').textContent = isDeposit ? 'Ingresar saldo' : 'Retirar saldo';
  modalEl.querySelector('#wc-subtitle').textContent = isDeposit
    ? 'Recarga inmediata en tu cartera FlashBid'
    : 'Transferencia bancaria SEPA desde tu cartera';
  modalEl.querySelector('#wc-amount-display').textContent = formattedAmount;
  modalEl.querySelector('#wc-submit-label').textContent = isDeposit
    ? `Pagar ${formattedAmount}`
    : `Transferir ${formattedAmount}`;

  modalEl.querySelector('#wc-processing-title').textContent = isDeposit
    ? 'Procesando pago seguro...'
    : 'Tramitando transferencia SEPA...';
  modalEl.querySelector('#wc-success-title').textContent = isDeposit
    ? '¡Pago aprobado!'
    : '¡Retirada confirmada!';

  modalEl.querySelector('#wc-method-tabs').classList.toggle('d-none', !isDeposit);
  modalEl.querySelector('#wc-card-section').classList.toggle('d-none', !isDeposit);
  modalEl.querySelector('#wc-bizum-section').classList.add('d-none');
  modalEl.querySelector('#wc-iban-section').classList.toggle('d-none', isDeposit);

  const cardBrandEl = modalEl.querySelector('#wc-card-brand');
  cardBrandEl.textContent = 'CARD';
  cardBrandEl.className = 'stripe-card-brand badge bg-light text-secondary border';

  if (holderName) {
    modalEl.querySelector('#wc-card-holder').value = holderName;
    modalEl.querySelector('#wc-iban-holder').value = holderName;
  }

  modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
  modalInstance.show();
}
