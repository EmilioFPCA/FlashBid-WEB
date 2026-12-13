import{r as A,s as y,d as c,e as I,a as B,c as S,i as T,F as P,f as M}from"./footer-BsNoKp7-.js";import"./bootstrap.bundle.min-CXFAmCGV.js";import{a as p,g as v}from"./auctionCard-CuwscZjI.js";import{w as U}from"./wsService-C9gU_j4M.js";import{c as b,f as o,a as x}from"./formatters-BUT5mZr9.js";const D="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",s={auction:null,bids:[],timerId:null,wsClient:null};function H(){return new URLSearchParams(window.location.search).get("id")}function j(){document.getElementById("app-header").innerHTML=S({activePage:"catalog"}),T({activePage:"catalog",onAuthChange:()=>{s.auction&&L()}})}j();document.getElementById("app-footer").innerHTML=A();async function f(){const t=H();if(!t){E("Falta el identificador de la subasta en la URL (?id=...).");return}try{const[e,n]=await Promise.all([p.getAuctionById(t),p.getBidsByAuction(t)]);s.auction=e,s.bids=n,document.getElementById("auction-status-box").classList.add("d-none"),document.getElementById("auction-detail-content").classList.remove("d-none"),N(),C(),F(),_(),V(e.id)}catch(e){E(e.message),y("No se pudo cargar la subasta",e.message)}}function E(t){var n;const e=document.getElementById("auction-status-box");e.className="card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center",e.innerHTML=`
    <div class="text-danger fs-2 mb-2"><i class="bi bi-exclamation-triangle"></i></div>
    <h1 class="h5 fw-bold mb-1">Subasta no disponible</h1>
    <p class="small text-secondary mb-3">${t}</p>
    <div class="d-flex justify-content-center gap-2">
      <a href="/index.html" class="btn btn-outline-primary btn-sm">Volver al catálogo</a>
      <button type="button" class="btn btn-primary btn-sm" id="btn-retry-detail">Reintentar</button>
    </div>`,(n=document.getElementById("btn-retry-detail"))==null||n.addEventListener("click",f)}function N(){const t=s.auction,e=Number(t.currentPrice??t.startingPrice??0),n=Number(t.startingPrice??0),a=b(n),i=Number(t.minNextBid??e+a),d=t.sellerUsername||"vendedor";document.title=`FlashBid — ${t.title}`,document.getElementById("breadcrumb-category").textContent=t.categoryName||"Subasta",document.getElementById("breadcrumb-title").textContent=t.title,document.getElementById("detail-image").src=t.imageUrl||D,document.getElementById("detail-image").alt=t.title,document.getElementById("detail-lot-badge").textContent=`LOT #${String(t.id).padStart(3,"0")}`;const r=Array.isArray(t.secondaryCategoryNames)?t.secondaryCategoryNames.map(m=>`<span class="badge bg-light text-secondary border fw-normal">${m}</span>`).join(""):"";document.getElementById("detail-categories").innerHTML=`
    <span class="badge bg-primary bg-opacity-10 text-primary-brand fw-semibold text-uppercase">
      ${t.categoryName||"General"}
    </span>
    ${r}`,document.getElementById("detail-title").textContent=t.title,document.getElementById("detail-subtitle").textContent=t.subtitle||"",document.getElementById("detail-seller-avatar").textContent=d.charAt(0).toUpperCase(),document.getElementById("detail-seller-name").textContent=`@${d}`,document.getElementById("detail-bid-count-badge").textContent=`${t.bidCount??0} pujas`,document.getElementById("detail-starting-price").textContent=`Salida: ${o(n)}`,document.getElementById("detail-current-price").textContent=o(e),document.getElementById("detail-winner").innerHTML=t.winnerUsername?`<i class="bi bi-trophy-fill me-1"></i>@${t.winnerUsername}`:'<i class="bi bi-trophy me-1"></i>Sin pujas todavía',document.getElementById("detail-min-next-bid").textContent=o(i),document.getElementById("detail-description").textContent=t.description||"El vendedor no ha añadido una descripción adicional.",$(),L()}function L(){var l,g;const t=s.auction,e=document.getElementById("detail-bid-controls"),n=v(t),a=t.status==="ENDED"||n<=0,i=c.isLoggedIn&&Number(t.sellerId)===Number((l=c.user)==null?void 0:l.id);if(a){e.innerHTML=`
      <div class="alert alert-secondary mb-0 small">
        <i class="bi bi-flag-fill me-1"></i>Esta subasta ha finalizado.
        ${t.winnerUsername?`Ganador: <strong>@${t.winnerUsername}</strong>`:"Cerrada sin pujas."}
      </div>`;return}if(t.status!=="ACTIVE"){e.innerHTML=`
      <div class="alert alert-info mb-0 small">
        <i class="bi bi-clock-history me-1"></i>Esta subasta está en estado <strong>${t.status}</strong> y aún no admite pujas.
      </div>`;return}if(!c.isLoggedIn){e.innerHTML=`
      <div class="d-grid gap-2">
        <a href="/src/pages/auth/index.html" class="btn btn-primary btn-ebay-bid fw-semibold">
          <i class="bi bi-box-arrow-in-right me-1"></i>Inicia sesión para pujar
        </a>
      </div>`;return}if(i){e.innerHTML=`
      <div class="alert alert-warning mb-0 small">
        <i class="bi bi-shield-exclamation me-1"></i>Eres el vendedor de esta subasta: no puedes pujar en tus propios artículos.
      </div>`;return}const d=Number(t.currentPrice??t.startingPrice??0),r=b(Number(t.startingPrice??0)),m=Number(t.minNextBid??d+r),u=t.winnerUsername&&t.winnerUsername===((g=c.user)==null?void 0:g.username);e.innerHTML=`
    ${u?`
      <div class="alert alert-success py-2 px-3 small mb-2">
        <i class="bi bi-trophy-fill me-1"></i><strong>¡Vas ganando!</strong> Tu puja es la más alta ahora mismo.
      </div>`:""}

    <div class="small text-secondary mb-1">Sumar rápidamente a tu puja:</div>
    <div class="row g-2 mb-2">
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-add-inc="${r.toFixed(2)}">
          +${o(r)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-add-inc="${(r*2).toFixed(2)}">
          +${o(r*2)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
          data-detail-add-inc="${(r*5).toFixed(2)}">
          +${o(r*5)}
        </button>
      </div>
    </div>

    <form id="detail-bid-form" class="d-grid gap-2" novalidate>
      <div class="input-group">
        <input
          type="number"
          id="detail-custom-bid-input"
          class="form-control font-mono-tabular fw-bold"
          step="0.01"
          value="${m.toFixed(2)}"
        />
        <span class="input-group-text">€</span>
      </div>

      <!-- Desglose en vivo: precio actual + incremento = total -->
      <div id="detail-bid-breakdown" class="bg-light border rounded-2 px-3 py-2 small d-flex flex-wrap justify-content-between align-items-center gap-1"></div>

      <button type="submit" class="btn btn-primary btn-ebay-bid fw-bold">
        <i class="bi bi-hammer me-1"></i>Pujar ahora
      </button>
    </form>`,h()}function h(){const t=s.auction,e=document.getElementById("detail-custom-bid-input"),n=document.getElementById("detail-bid-breakdown");if(!t||!e||!n)return;const a=Number(t.currentPrice??t.startingPrice??0),i=b(Number(t.startingPrice??0)),d=Number(t.minNextBid??a+i),r=Number(e.value);if(Number.isNaN(r)||r<=0){n.innerHTML=`<span class="text-danger"><i class="bi bi-exclamation-circle me-1"></i>Introduce un importe válido (mín. ${o(d)})</span>`;return}const m=r-a;if(!(r>=d)){n.innerHTML=`
      <span class="text-danger">
        <i class="bi bi-exclamation-circle me-1"></i>Mínimo permitido: <strong class="font-mono-tabular">${o(d)}</strong>
      </span>`;return}n.innerHTML=`
    <span class="text-secondary">Actual: <strong class="font-mono-tabular text-dark">${o(a)}</strong></span>
    <span class="text-success fw-semibold font-mono-tabular">+${o(Math.max(0,m))}</span>
    <span class="text-primary-brand fw-bold font-mono-tabular">= ${o(r)}</span>`}function C(){const t=document.getElementById("detail-bids-history");if(!s.bids.length){t.innerHTML='<p class="small text-secondary mb-0">Todavía no hay pujas en esta subasta. ¡Sé el primero!</p>';return}const e=s.bids.map((n,a)=>{const i=n.createdAt?new Date(n.createdAt).toLocaleString("es-ES"):"—",d=a===0?'<span class="badge bg-success bg-opacity-10 text-success ms-2">Líder</span>':"";return`
        <tr>
          <td class="fw-semibold">@${n.bidderUsername}${d}</td>
          <td class="font-mono-tabular fw-bold text-primary-brand">${o(Number(n.amount))}</td>
          <td class="small text-secondary">${i}</td>
        </tr>`}).join("");t.innerHTML=`
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-light">
          <tr class="small text-secondary">
            <th>Postor</th>
            <th>Importe</th>
            <th>Fecha y hora</th>
          </tr>
        </thead>
        <tbody>${e}</tbody>
      </table>
    </div>`}function F(){const t=s.auction,e=b(Number(t.startingPrice??0)),n=t.startsAt?new Date(t.startsAt).toLocaleString("es-ES"):"—",a=t.endsAt?new Date(t.endsAt).toLocaleString("es-ES"):"—";document.getElementById("detail-specs-table").innerHTML=`
    <div class="table-responsive">
      <table class="table table-sm mb-0">
        <tbody>
          <tr><th class="text-secondary small" style="width: 220px;">Estado</th><td>${t.status}</td></tr>
          <tr><th class="text-secondary small">Precio de salida</th><td class="font-mono-tabular">${o(Number(t.startingPrice))}</td></tr>
          <tr><th class="text-secondary small">Incremento mínimo (1 %)</th><td class="font-mono-tabular">${o(e)}</td></tr>
          <tr><th class="text-secondary small">Duración base</th><td>${Math.round((t.durationSeconds||900)/60)} minutos</td></tr>
          <tr><th class="text-secondary small">Inicio</th><td class="small">${n}</td></tr>
          <tr><th class="text-secondary small">Cierre previsto</th><td class="small">${a}</td></tr>
        </tbody>
      </table>
    </div>`}function $(){const t=s.auction;if(!t)return;const e=v(t),n=t.durationSeconds||900,a=t.status==="ENDED"||e<=0,i=!a&&e<=30,d=document.getElementById("detail-live-banner"),r=document.getElementById("detail-countdown"),m=document.getElementById("detail-banner-label"),u=document.getElementById("detail-progress-bar"),l=document.getElementById("detail-status-pill");if(d.classList.toggle("is-critical",i),d.classList.toggle("is-ended",a),a)r.textContent="00:00",m.textContent="SUBASTA FINALIZADA",u.style.width="0%",l.className="badge bg-secondary font-mono-tabular px-3 py-2 shadow-sm",l.textContent="FINALIZADA";else{r.textContent=x(e),m.textContent=i?"¡ÚLTIMOS SEGUNDOS!":"SUBASTA EN DIRECTO";const g=Math.min(100,Math.max(4,Math.round(e/n*100)));u.style.width=`${g}%`,i?(l.className="badge bg-danger animate__animated animate__pulse animate__infinite font-mono-tabular px-3 py-2 shadow-sm",l.textContent=`¡QUEDAN ${x(e)}!`):(l.className="badge bg-danger font-mono-tabular px-3 py-2 shadow-sm",l.textContent="EN VIVO")}}function _(){s.timerId&&clearInterval(s.timerId),s.timerId=setInterval(()=>{$()},1e3)}async function k(t){var a;if(!c.isLoggedIn){I();return}const e=s.auction;if(!(e.winnerUsername&&e.winnerUsername===((a=c.user)==null?void 0:a.username)&&!(await P.fire({icon:"warning",title:"Ya vas ganando esta subasta",text:`¿Seguro que quieres subir tu propia puja a ${o(t)}?`,showCancelButton:!0,confirmButtonText:"Sí, pujar",cancelButtonText:"Cancelar"})).isConfirmed))try{await p.placeBid(e.id,{bidderId:c.user.id,amount:t}),B(`Puja de ${o(t)} registrada`),await f()}catch(i){y("No se pudo realizar la puja",i.message)}}document.getElementById("detail-bid-controls").addEventListener("click",t=>{const e=t.target.closest("[data-detail-add-inc]");if(!e||!s.auction)return;const n=Number(e.dataset.detailAddInc),a=Number(s.auction.currentPrice??s.auction.startingPrice??0),i=document.getElementById("detail-custom-bid-input");i&&(i.value=(a+n).toFixed(2),h())});document.getElementById("detail-bid-controls").addEventListener("input",t=>{t.target.id==="detail-custom-bid-input"&&h()});document.getElementById("detail-bid-controls").addEventListener("submit",t=>{if(t.target.id!=="detail-bid-form")return;t.preventDefault();const e=document.getElementById("detail-custom-bid-input"),n=Number(e.value),a=s.auction,i=Number(a.currentPrice??a.startingPrice??0),d=b(Number(a.startingPrice??0)),r=Number(a.minNextBid??i+d);if(Number.isNaN(n)||n<r){y("Importe insuficiente",`Tu puja debe ser de al menos ${o(r)} (actual: ${o(i)} + incremento mínimo: ${o(d)}).`);return}k(n)});var w;(w=document.getElementById("btn-detail-watchlist"))==null||w.addEventListener("click",async t=>{if(!c.isLoggedIn){I();return}const e=t.currentTarget;try{await p.addToWatchlist(c.user.id,s.auction.id),e.classList.replace("btn-light","btn-danger"),e.innerHTML='<i class="bi bi-heart-fill me-1"></i>Guardada',B("Añadida a tu Watchlist")}catch(n){const a=(n==null?void 0:n.message)||"",i=/SCHEDULED|ACTIVE|DRAFT|ENDED/i.test(a)?"Esta subasta ya ha finalizado o no está disponible para seguirla.":a||"No se pudo guardar esta subasta en tu lista de seguimiento.";y("No se pudo añadir a tu Watchlist",i)}});function V(t){s.wsClient||(s.wsClient=U.subscribeToAuction(t,e=>{var a,i;if(!s.auction)return;s.auction={...s.auction,currentPrice:e.currentPrice,minNextBid:e.minNextBid,bidCount:e.bidCount,winnerUsername:e.winnerUsername,winnerId:e.winnerUsername===((a=c.user)==null?void 0:a.username)?(i=c.user)==null?void 0:i.id:null,endsAt:e.endsAt,status:e.status},e.latestBid&&(s.bids.some(r=>r.id===e.latestBid.id)||(s.bids=[e.latestBid,...s.bids])),N(),C();const n=document.getElementById("detail-current-price");n&&(n.classList.remove("animate__animated","animate__flash"),n.offsetWidth,n.classList.add("animate__animated","animate__flash")),e.extendedAntiSniping&&M("¡Anti-sniping activado! +10 segundos añadidos")}),window.addEventListener("beforeunload",()=>{var e;(e=s.wsClient)==null||e.deactivate()}))}f();
