# FlashBid — Frontend Web

Aplicación web de **subastas flash en tiempo real (máximo 15 minutos)** construida con **HTML5, CSS3, JavaScript modular (ES Modules)** y **Vite**, conectada a la API RESTful y WebSockets (STOMP) de `FlashBid-API`.

---

## 1. Requisitos e Instalación

- **Node.js** 18+ y **npm**
- Backend `FlashBid-API` arrancado en `http://localhost:8080` (configurable mediante `VITE_API_URL` y `VITE_WS_URL`).

```bash
# 1. Instalar dependencias
npm install

# 2. Arrancar entorno de desarrollo (http://localhost:5173)
npm run dev

# 3. Generar build de producción en dist/
npm run build
```

---

## 2. Librerías NPM integradas (6 librerías)

- **`bootstrap` (v5.3)** — Sistema de grid responsive, componentes (modales, pestañas, alertas, paginación, formularios).
- **`bootstrap-icons`** — Iconografía uniforme en toda la interfaz.
- **`sweetalert2`** — Centralizada en `src/utils/alerts.js` para todas las alertas de error, confirmaciones (incluyendo anti-misclick al pujar si ya vas ganando) y toasts.
- **`chart.js`** — Gráficos interactivos en el Dashboard (distribución por categoría, ingresos de los últimos 7 días y estado de subastas).
- **`animate.css`** — Animaciones de pulso crítico en los últimos 30 segundos y destello al entrar nuevas pujas en directo.
- **`@stomp/stompjs`** — Cliente STOMP sobre WebSocket nativo conectado a `ws://localhost:8080/ws`.

---

## 3. Arquitectura del Frontend

```text
FlashBid/
├── index.html                   # Catálogo de subastas (búsqueda, multicategoría, filtros, paginación)
├── auction.html                 # Sala de subasta en vivo (diseño estilo eBay + pujas + WebSocket)
├── my-auctions.html             # Gestión de vendedor (crear/editar borradores con vista previa, publicar, borrar)
├── my-bids.html                 # Historial completo de pujas del comprador
├── watchlist.html               # Favoritos con seguimiento en directo
├── profile.html                 # Perfil de usuario y cartera (ingresar/retirar saldo + WS en vivo)
├── admin.html                   # Panel de administración (CRUD categorías + gestión de usuarios)
├── terms.html                   # Términos de uso
├── vite.config.js               # Configuración multi-página de Vite
└── src/
    ├── components/              # Componentes reutilizables
    │   ├── layout/              # header.js, footer.js
    │   ├── auctionCard.js       # Tarjeta de subasta activa y de borrador
    │   ├── auctionGrid.js       # Cronómetros en vivo, pujas rápidas y Watchlist reutilizables
    │   ├── pagination.js        # Paginación Bootstrap reutilizable
    │   └── statusBox.js         # Estados de carga, error, vacío y acceso restringido
    ├── pages/                   # Controladores de vista por página (auth, landing, dashboard, auction, etc.)
    ├── services/                # Capa de comunicación con la API y WebSockets
    │   ├── api.js               # Cliente fetch centralizado con manejo de errores y cabecera Bearer
    │   ├── auctionService.js    # Endpoints de subastas, pujas, categorías y watchlist
    │   ├── authService.js       # Login y registro
    │   ├── userService.js       # Perfil, estado de usuario y cartera (deposit/withdraw)
    │   └── wsService.js         # Suscripciones STOMP (/topic/auctions, /topic/auctions/{id}, /topic/users/{id}/wallet)
    ├── state/                   # auth.js (gestión de sesión en localStorage)
    ├── styles/                  # custom.css (tokens de marca #306575, tipografías Plus Jakarta Sans y JetBrains Mono)
    └── utils/                   # alerts.js, formatters.js
```

---

## 4. Endpoints consumidos

- **Peticiones sin body (`GET` / `DELETE` — 12 endpoints):**
  `GET /auctions`, `GET /auctions/{id}`, `GET /auctions/{id}/bids`, `GET /categories`, `GET /users/{id}/bids`, `GET /users/{id}/auctions`, `GET /users/{id}/watchlist`, `GET /users/{id}`, `GET /users`, `DELETE /users/{id}/watchlist/{auctionId}`, `DELETE /auctions/{id}`, `DELETE /categories/{id}`.
- **Peticiones con body (`POST` / `PUT` / `PATCH` — 12 endpoints):**
  `POST /auth/login`, `POST /auth/register`, `POST /auctions`, `PUT /auctions/{id}`, `PATCH /auctions/{id}/publish`, `POST /auctions/{id}/bids`, `POST /categories`, `PUT /categories/{id}`, `PUT /users/{id}`, `PATCH /users/{id}/status`, `POST /users/{id}/deposit`, `POST /users/{id}/withdraw`.
- **WebSockets STOMP (`ws://localhost:8080/ws`):**
  Suscripción a `/topic/auctions` (catálogo y watchlist), `/topic/auctions/{id}` (sala en vivo) y `/topic/users/{id}/wallet` (actualización del saldo en tiempo real).
