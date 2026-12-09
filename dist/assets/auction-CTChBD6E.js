import{r as T,s as f,d as u,e as N,a as v,c as P,i as M,F as U,f as L}from"./footer-DpClEfZ1.js";import"./bootstrap.bundle.min-CXFAmCGV.js";import{a as p,g as C}from"./auctionCard-COr4_QcN.js";import{w as A}from"./wsService-DwqMzEgN.js";import{c as b,f as o,a as w}from"./formatters-BUT5mZr9.js";const D="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",a={auction:null,bids:[],timerId:null,wsClient:null};function _(){return new URLSearchParams(window.location.search).get("id")}function H(){document.getElementById("app-header").innerHTML=P({activePage:"catalog"}),M({activePage:"catalog",onAuthChange:()=>{a.auction&&$()}})}H();document.getElementById("app-footer").innerHTML=T();async function y(){const t=_();if(!t){I("Falta el identificador de la subasta en la URL (?id=...).");return}try{const[e,n]=await Promise.all([p.getAuctionById(t),p.getBidsByAuction(t)]);a.auction=e,a.bids=n,document.getElementById("auction-status-box").classList.add("d-none"),document.getElementById("auction-detail-content").classList.remove("d-none"),h(),E(),j(),F(),V(e.id)}catch(e){I(e.message),f("No se pudo cargar la subasta",e.message)}}function I(t){var n;const e=document.getElementById("auction-status-box");e.className="card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center",e.innerHTML=`
    <div class="text-danger fs-2 mb-2"><i class="bi bi-exclamation-triangle"></i></div>
    <h1 class="h5 fw-bold mb-1">Subasta no disponible</h1>
    <p class="small text-secondary mb-3">${t}</p>
    <div class="d-flex justify-content-center gap-2">
      <a href="/index.html" class="btn btn-outline-primary btn-sm">Volver al catálogo</a>
      <button type="button" class="btn btn-primary btn-sm" id="btn-retry-detail">Reintentar</button>
    </div>`,(n=document.getElementById("btn-retry-detail"))==null||n.addEventListener("click",y)}function h(){const t=a.auction,e=Number(t.currentPrice??t.startingPrice??0),n=Number(t.startingPrice??0),s=b(n),r=Number(t.minNextBid??e+s),d=t.sellerUsername||"vendedor";document.title=`FlashBid — ${t.title}`,document.getElementById("breadcrumb-category").textContent=t.categoryName||"Subasta",document.getElementById("breadcrumb-title").textContent=t.title,document.getElementById("detail-image").src=t.imageUrl||D,document.getElementById("detail-image").alt=t.title,document.getElementById("detail-lot-badge").textContent=`LOT #${String(t.id).padStart(3,"0")}`;const i=Array.isArray(t.secondaryCategoryNames)?t.secondaryCategoryNames.map(c=>`<span class="badge bg-light text-secondary border fw-normal">${c}</span>`).join(""):"";document.getElementById("detail-categories").innerHTML=`
    <span class="badge bg-primary bg-opacity-10 text-primary-brand fw-semibold text-uppercase">
      ${t.categoryName||"General"}
    </span>
    ${i}`,document.getElementById("detail-title").textContent=t.title,document.getElementById("detail-subtitle").textContent=t.subtitle||"",document.getElementById("detail-seller-avatar").textContent=d.charAt(0).toUpperCase(),document.getElementById("detail-seller-name").textContent=`@${d}`,document.getElementById("detail-bid-count-badge").textContent=`${t.bidCount??0} pujas`,document.getElementById("detail-starting-price").textContent=`Salida: ${o(n)}`,document.getElementById("detail-current-price").textContent=o(e),document.getElementById("detail-winner").innerHTML=t.winnerUsername?`<i class="bi bi-trophy-fill me-1"></i>@${t.winnerUsername}`:'<i class="bi bi-trophy me-1"></i>Sin pujas todavía',document.getElementById("detail-min-next-bid").textContent=o(r),document.getElementById("detail-description").textContent=t.description||"El vendedor no ha añadido una descripción adicional.",S(),$()}function $(){var l,g;const t=a.auction,e=document.getElementById("detail-bid-controls"),n=C(t),s=t.status==="ENDED"||n<=0,r=u.isLoggedIn&&Number(t.sellerId)===Number((l=u.user)==null?void 0:l.id);if(s){e.innerHTML=`
      <div class="alert alert-secondary mb-0 small">
        <i class="bi bi-flag-fill me-1"></i>Esta subasta ha finalizado.
        ${t.winnerUsername?`Ganador: <strong>@${t.winnerUsername}</strong>`:"Cerrada sin pujas."}
      </div>`;return}if(t.status!=="ACTIVE"){e.innerHTML=`
      <div class="alert alert-info mb-0 small">
        <i class="bi bi-clock-history me-1"></i>Esta subasta está en estado <strong>${t.status}</strong> y aún no admite pujas.
      </div>`;return}if(!u.isLoggedIn){e.innerHTML=`
      <div class="d-grid gap-2">
        <a href="/src/pages/auth/index.html" class="btn btn-primary btn-ebay-bid fw-semibold">
          <i class="bi bi-box-arrow-in-right me-1"></i>Inicia sesión para pujar
        </a>
      </div>`;return}if(r){e.innerHTML=`
      <div class="alert alert-warning mb-0 small">
        <i class="bi bi-shield-exclamation me-1"></i>Eres el vendedor de esta subasta: no puedes pujar en tus propios artículos.
      </div>`;return}const d=Number(t.currentPrice??t.startingPrice??0),i=b(Number(t.startingPrice??0)),c=Number(t.minNextBid??d+i),m=t.winnerUsername&&t.winnerUsername===((g=u.user)==null?void 0:g.username);e.innerHTML=`
    ${m?`
      <div class="alert alert-success py-2 px-3 small mb-2">
        <i class="bi bi-trophy-fill me-1"></i><strong>¡Vas ganando!</strong> Tu puja es la más alta ahora mismo.
      </div>`:""}

    <div class="small text-secondary mb-1">Sumar rápidamente a tu puja:</div>
    <div class="row g-2 mb-2">
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-add-inc="${i.toFixed(2)}">
          +${o(i)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-add-inc="${(i*2).toFixed(2)}">
          +${o(i*2)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
          data-detail-add-inc="${(i*5).toFixed(2)}">
          +${o(i*5)}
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
          value="${c.toFixed(2)}"
        />
        <span class="input-group-text">€</span>
      </div>

      <!-- Desglose en vivo: precio actual + incremento = total -->
      <div id="detail-bid-breakdown" class="bg-light border rounded-2 px-3 py-2 small d-flex flex-wrap justify-content-between align-items-center gap-1"></div>

      <button type="submit" class="btn btn-primary btn-ebay-bid fw-bold">
        <i class="bi bi-hammer me-1"></i>Pujar ahora
      </button>
    </form>`,x()}function x(){const t=a.auction,e=document.getElementById("detail-custom-bid-input"),n=document.getElementById("detail-bid-breakdown");if(!t||!e||!n)return;const s=Number(t.currentPrice??t.startingPrice??0),r=b(Number(t.startingPrice??0)),d=Number(t.minNextBid??s+r),i=Number(e.value);if(Number.isNaN(i)||i<=0){n.innerHTML=`<span class="text-danger"><i class="bi bi-exclamation-circle me-1"></i>Introduce un importe válido (mín. ${o(d)})</span>`;return}const c=i-s;if(!(i>=d)){n.innerHTML=`
      <span class="text-danger">
        <i class="bi bi-exclamation-circle me-1"></i>Mínimo permitido: <strong class="font-mono-tabular">${o(d)}</strong>
      </span>`;return}n.innerHTML=`
    <span class="text-secondary">Actual: <strong class="font-mono-tabular text-dark">${o(s)}</strong></span>
    <span class="text-success fw-semibold font-mono-tabular">+${o(Math.max(0,c))}</span>
    <span class="text-primary-brand fw-bold font-mono-tabular">= ${o(i)}</span>`}function E(){const t=document.getElementById("detail-bids-history");if(!a.bids.length){t.innerHTML='<p class="small text-secondary mb-0">Todavía no hay pujas en esta subasta. ¡Sé el primero!</p>';return}const e=a.bids.map((n,s)=>{const r=n.createdAt?new Date(n.createdAt).toLocaleString("es-ES"):"—",d=s===0?'<span class="badge bg-success bg-opacity-10 text-success ms-2">Líder</span>':"";return`
        <tr>
          <td class="fw-semibold">@${n.bidderUsername}${d}</td>
          <td class="font-mono-tabular fw-bold text-primary-brand">${o(Number(n.amount))}</td>
          <td class="small text-secondary">${r}</td>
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
    </div>`}function j(){const t=a.auction,e=b(Number(t.startingPrice??0)),n=t.startsAt?new Date(t.startsAt).toLocaleString("es-ES"):"—",s=t.endsAt?new Date(t.endsAt).toLocaleString("es-ES"):"—";document.getElementById("detail-specs-table").innerHTML=`
    <div class="table-responsive">
      <table class="table table-sm mb-0">
        <tbody>
          <tr><th class="text-secondary small" style="width: 220px;">Estado</th><td>${t.status}</td></tr>
          <tr><th class="text-secondary small">Precio de salida</th><td class="font-mono-tabular">${o(Number(t.startingPrice))}</td></tr>
          <tr><th class="text-secondary small">Incremento mínimo (1 %)</th><td class="font-mono-tabular">${o(e)}</td></tr>
          <tr><th class="text-secondary small">Duración base</th><td>${Math.round((t.durationSeconds||900)/60)} minutos</td></tr>
          <tr><th class="text-secondary small">Inicio</th><td class="small">${n}</td></tr>
          <tr><th class="text-secondary small">Cierre previsto</th><td class="small">${s}</td></tr>
        </tbody>
      </table>
    </div>`}function S(){const t=a.auction;if(!t)return;const e=C(t),n=t.durationSeconds||900,s=t.status==="ENDED"||e<=0,r=!s&&e<=30,d=document.getElementById("detail-live-banner"),i=document.getElementById("detail-countdown"),c=document.getElementById("detail-banner-label"),m=document.getElementById("detail-progress-bar"),l=document.getElementById("detail-status-pill");if(d.classList.toggle("is-critical",r),d.classList.toggle("is-ended",s),s)i.textContent="00:00",c.textContent="SUBASTA FINALIZADA",m.style.width="0%",l.className="badge bg-secondary font-mono-tabular px-3 py-2 shadow-sm",l.textContent="FINALIZADA";else{i.textContent=w(e),c.textContent=r?"¡ÚLTIMOS SEGUNDOS!":"SUBASTA EN DIRECTO";const g=Math.min(100,Math.max(4,Math.round(e/n*100)));m.style.width=`${g}%`,r?(l.className="badge bg-danger animate__animated animate__pulse animate__infinite font-mono-tabular px-3 py-2 shadow-sm",l.textContent=`¡QUEDAN ${w(e)}!`):(l.className="badge bg-danger font-mono-tabular px-3 py-2 shadow-sm",l.textContent="EN VIVO")}}function F(){a.timerId&&clearInterval(a.timerId),a.timerId=setInterval(()=>{S()},1e3)}async function k(t){var s;if(!u.isLoggedIn){N();return}const e=a.auction;if(!(e.winnerUsername&&e.winnerUsername===((s=u.user)==null?void 0:s.username)&&!(await U.fire({icon:"warning",title:"Ya vas ganando esta subasta",text:`¿Seguro que quieres subir tu propia puja a ${o(t)}?`,showCancelButton:!0,confirmButtonText:"Sí, pujar",cancelButtonText:"Cancelar"})).isConfirmed))try{await p.placeBid(e.id,{bidderId:u.user.id,amount:t}),v(`Puja de ${o(t)} registrada`),await function(d){a.wsClient||(a.wsClient=A.subscribeToAuction(d,i=>{if(!a.auction)return;a.auction={...a.auction,currentPrice:i.currentPrice,minNextBid:i.minNextBid,bidCount:i.bidCount,winnerUsername:i.winnerUsername,endsAt:i.endsAt,status:i.status},i.latestBid&&(a.bids.some(l=>l.id===i.latestBid.id)||(a.bids=[i.latestBid,...a.bids])),h(),E();const c=document.getElementById("detail-current-price");c&&(c.classList.remove("animate__animated","animate__flash"),c.offsetWidth,c.classList.add("animate__animated","animate__flash")),i.extendedAntiSniping&&L("¡Anti-sniping activado! +10 segundos añadidos")}),window.addEventListener("beforeunload",()=>{var i;(i=a.wsClient)==null||i.deactivate()}))},y()}catch(r){f("No se pudo realizar la puja",r.message)}}document.getElementById("detail-bid-controls").addEventListener("click",t=>{const e=t.target.closest("[data-detail-add-inc]");if(!e||!a.auction)return;const n=Number(e.dataset.detailAddInc),s=Number(a.auction.currentPrice??a.auction.startingPrice??0),r=document.getElementById("detail-custom-bid-input");r&&(r.value=(s+n).toFixed(2),x())});document.getElementById("detail-bid-controls").addEventListener("input",t=>{t.target.id==="detail-custom-bid-input"&&x()});document.getElementById("detail-bid-controls").addEventListener("submit",t=>{if(t.target.id!=="detail-bid-form")return;t.preventDefault();const e=document.getElementById("detail-custom-bid-input"),n=Number(e.value),s=a.auction,r=Number(s.currentPrice??s.startingPrice??0),d=b(Number(s.startingPrice??0)),i=Number(s.minNextBid??r+d);if(Number.isNaN(n)||n<i){f("Importe insuficiente",`Tu puja debe ser de al menos ${o(i)} (actual: ${o(r)} + incremento mínimo: ${o(d)}).`);return}k(n)});var B;(B=document.getElementById("btn-detail-watchlist"))==null||B.addEventListener("click",async t=>{if(!u.isLoggedIn){N();return}const e=t.currentTarget;try{await p.addToWatchlist(u.user.id,a.auction.id),e.classList.replace("btn-light","btn-danger"),e.innerHTML='<i class="bi bi-heart-fill me-1"></i>Guardada',v("Añadida a tu Watchlist")}catch(n){const s=(n==null?void 0:n.message)||"",r=/SCHEDULED|ACTIVE|DRAFT|ENDED/i.test(s)?"Esta subasta ya ha finalizado o no está disponible para seguirla.":s||"No se pudo guardar esta subasta en tu lista de seguimiento.";f("No se pudo añadir a tu Watchlist",r)}});function V(t){a.wsClient||(a.wsClient=A.subscribeToAuction(t,e=>{if(!a.auction)return;a.auction={...a.auction,currentPrice:e.currentPrice,minNextBid:e.minNextBid,bidCount:e.bidCount,winnerUsername:e.winnerUsername,endsAt:e.endsAt,status:e.status},e.latestBid&&(a.bids.some(r=>r.id===e.latestBid.id)||(a.bids=[e.latestBid,...a.bids])),h(),E();const n=document.getElementById("detail-current-price");n&&(n.classList.remove("animate__animated","animate__flash"),n.offsetWidth,n.classList.add("animate__animated","animate__flash")),e.extendedAntiSniping&&L("¡Anti-sniping activado! +10 segundos añadidos")}),window.addEventListener("beforeunload",()=>{var e;(e=a.wsClient)==null||e.deactivate()}))}y();
