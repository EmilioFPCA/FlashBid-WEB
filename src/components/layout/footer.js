/**
 * Componente Footer principal de FlashBid.
 * @returns {string} HTML del footer listo para inyectar con innerHTML.
 */
export function renderFooter() {
  const year = new Date().getFullYear();

  return `
    <footer class="bg-white border-top py-4 mt-auto">
      <div class="container">
        <div class="row align-items-center g-3">

          <!-- Brand + tagline -->
          <div class="col-12 col-sm-auto me-sm-auto">
            <span class="fw-bold" style="color: #306575;">
              <i class="bi bi-lightning-charge-fill text-warning me-1"></i>FlashBid
            </span>
            <span class="text-secondary small ms-2">Subastas Flash en Tiempo Real</span>
          </div>

          <!-- Links secundarios -->
          <div class="col-12 col-sm-auto">
            <div class="d-flex flex-wrap gap-3 small text-secondary justify-content-center justify-content-sm-end">
              <a href="#" class="text-secondary text-decoration-none">Términos de uso</a>
              <a href="#" class="text-secondary text-decoration-none">Privacidad</a>
              <a href="#" class="text-secondary text-decoration-none">Contacto</a>
            </div>
          </div>

        </div>

        <!-- Stack técnico + copyright -->
        <div class="border-top mt-3 pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-1 small text-secondary">
          <span>Bootstrap 5 · WebSockets STOMP · Spring Boot API</span>
          <span>© ${year} FlashBid</span>
        </div>
      </div>
    </footer>`;
}
