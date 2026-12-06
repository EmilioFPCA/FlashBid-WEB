import{r as T,a as m,s as B,b as C,c as p,d as P,i as U,F as _,e as v}from"./footer-CNgvdtx5.js";import"./bootstrap.bundle.min-CXFAmCGV.js";import{a as g,w as L}from"./wsService-DuTITw7F.js";import{g as A}from"./auctionCard-DbtGYxSg.js";import{f as c,c as y,a as x}from"./formatters-BUT5mZr9.js";import"./api-B4EbARWc.js";const M="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",a={auction:null,bids:[],timerId:null,wsClient:null};function H(){return new URLSearchParams(window.location.search).get("id")}function D(){document.getElementById("app-header").innerHTML=P({activePage:"catalog"}),U({activePage:"catalog",onAuthChange:()=>{a.auction&&N()}})}D();document.getElementById("app-footer").innerHTML=T();async function f(){const t=H();if(!t){E("Falta el identificador de la subasta en la URL (?id=...).");return}try{const[e,n]=await Promise.all([g.getAuctionById(t),g.getBidsByAuction(t)]);a.auction=e,a.bids=n,document.getElementById("auction-status-box").classList.add("d-none"),document.getElementById("auction-detail-content").classList.remove("d-none"),h(),w(),j(),F(),k(e.id)}catch(e){E(e.message),p("No se pudo cargar la subasta",e.message)}}function E(t){var n;const e=document.getElementById("auction-status-box");e.className="card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center",e.innerHTML=`
    <div class="text-danger fs-2 mb-2"><i class="bi bi-exclamation-triangle"></i></div>
    <h1 class="h5 fw-bold mb-1">Subasta no disponible</h1>
    <p class="small text-secondary mb-3">${t}</p>
    <div class="d-flex justify-content-center gap-2">
      <a href="/index.html" class="btn btn-outline-primary btn-sm">Volver al catálogo</a>
      <button type="button" class="btn btn-primary btn-sm" id="btn-retry-detail">Reintentar</button>
    </div>`,(n=document.getElementById("btn-retry-detail"))==null||n.addEventListener("click",f)}function h(){const t=a.auction,e=Number(t.currentPrice??t.startingPrice??0),n=Number(t.startingPrice??0),s=y(n),r=Number(t.minNextBid??e+s),d=t.sellerUsername||"vendedor";document.title=`FlashBid — ${t.title}`,document.getElementById("breadcrumb-category").textContent=t.categoryName||"Subasta",document.getElementById("breadcrumb-title").textContent=t.title,document.getElementById("detail-image").src=t.imageUrl||M,document.getElementById("detail-image").alt=t.title,document.getElementById("detail-lot-badge").textContent=`LOT #${String(t.id).padStart(3,"0")}`;const i=Array.isArray(t.secondaryCategoryNames)?t.secondaryCategoryNames.map(o=>`<span class="badge bg-light text-secondary border fw-normal">${o}</span>`).join(""):"";document.getElementById("detail-categories").innerHTML=`
    <span class="badge bg-primary bg-opacity-10 text-primary-brand fw-semibold text-uppercase">
      ${t.categoryName||"General"}
    </span>
    ${i}`,document.getElementById("detail-title").textContent=t.title,document.getElementById("detail-subtitle").textContent=t.subtitle||"",document.getElementById("detail-seller-avatar").textContent=d.charAt(0).toUpperCase(),document.getElementById("detail-seller-name").textContent=`@${d}`,document.getElementById("detail-bid-count-badge").textContent=`${t.bidCount??0} pujas`,document.getElementById("detail-starting-price").textContent=`Salida: ${c(n)}`,document.getElementById("detail-current-price").textContent=c(e),document.getElementById("detail-winner").innerHTML=t.winnerUsername?`<i class="bi bi-trophy-fill me-1"></i>@${t.winnerUsername}`:'<i class="bi bi-trophy me-1"></i>Sin pujas todavía',document.getElementById("detail-min-next-bid").textContent=c(r),document.getElementById("detail-description").textContent=t.description||"El vendedor no ha añadido una descripción adicional.",S(),N()}function N(){var l,b;const t=a.auction,e=document.getElementById("detail-bid-controls"),n=A(t),s=t.status==="ENDED"||n<=0,r=m.isLoggedIn&&Number(t.sellerId)===Number((l=m.user)==null?void 0:l.id);if(s){e.innerHTML=`
      <div class="alert alert-secondary mb-0 small">
        <i class="bi bi-flag-fill me-1"></i>Esta subasta ha finalizado.
        ${t.winnerUsername?`Ganador: <strong>@${t.winnerUsername}</strong>`:"Cerrada sin pujas."}
      </div>`;return}if(t.status!=="ACTIVE"){e.innerHTML=`
      <div class="alert alert-info mb-0 small">
        <i class="bi bi-clock-history me-1"></i>Esta subasta está en estado <strong>${t.status}</strong> y aún no admite pujas.
      </div>`;return}if(!m.isLoggedIn){e.innerHTML=`
      <div class="d-grid gap-2">
        <a href="/src/pages/auth/index.html" class="btn btn-primary btn-ebay-bid fw-semibold">
          <i class="bi bi-box-arrow-in-right me-1"></i>Inicia sesión para pujar
        </a>
      </div>`;return}if(r){e.innerHTML=`
      <div class="alert alert-warning mb-0 small">
        <i class="bi bi-shield-exclamation me-1"></i>Eres el vendedor de esta subasta: no puedes pujar en tus propios artículos.
      </div>`;return}const d=Number(t.currentPrice??t.startingPrice??0),i=y(Number(t.startingPrice??0)),o=Number(t.minNextBid??d+i),u=t.winnerUsername&&t.winnerUsername===((b=m.user)==null?void 0:b.username);e.innerHTML=`
    ${u?`
      <div class="alert alert-success py-2 px-3 small mb-2">
        <i class="bi bi-trophy-fill me-1"></i><strong>¡Vas ganando!</strong> Tu puja es la más alta ahora mismo.
      </div>`:""}

    <div class="row g-2 mb-2">
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-quick-bid="${o.toFixed(2)}">
          +${c(i)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-quick-bid="${(d+i*2).toFixed(2)}">
          +${c(i*2)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
          data-detail-quick-bid="${(d+i*5).toFixed(2)}">
          +${c(i*5)}
        </button>
      </div>
    </div>

    <form id="detail-bid-form" class="d-grid gap-2">
      <div class="input-group">
        <input
          type="number"
          id="detail-custom-bid-input"
          class="form-control font-mono-tabular fw-bold"
          step="0.01"
          min="${o.toFixed(2)}"
          value="${o.toFixed(2)}"
          required
        />
        <span class="input-group-text">€</span>
      </div>
      <button type="submit" class="btn btn-primary btn-ebay-bid fw-bold">
        <i class="bi bi-hammer me-1"></i>Pujar ahora
      </button>
    </form>`}function w(){const t=document.getElementById("detail-bids-history");if(!a.bids.length){t.innerHTML='<p class="small text-secondary mb-0">Todavía no hay pujas en esta subasta. ¡Sé el primero!</p>';return}const e=a.bids.map((n,s)=>{const r=n.createdAt?new Date(n.createdAt).toLocaleString("es-ES"):"—",d=s===0?'<span class="badge bg-success bg-opacity-10 text-success ms-2">Líder</span>':"";return`
        <tr>
          <td class="fw-semibold">@${n.bidderUsername}${d}</td>
          <td class="font-mono-tabular fw-bold text-primary-brand">${c(Number(n.amount))}</td>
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
    </div>`}function j(){const t=a.auction,e=y(Number(t.startingPrice??0)),n=t.startsAt?new Date(t.startsAt).toLocaleString("es-ES"):"—",s=t.endsAt?new Date(t.endsAt).toLocaleString("es-ES"):"—";document.getElementById("detail-specs-table").innerHTML=`
    <div class="table-responsive">
      <table class="table table-sm mb-0">
        <tbody>
          <tr><th class="text-secondary small" style="width: 220px;">Estado</th><td>${t.status}</td></tr>
          <tr><th class="text-secondary small">Precio de salida</th><td class="font-mono-tabular">${c(Number(t.startingPrice))}</td></tr>
          <tr><th class="text-secondary small">Incremento mínimo (1 %)</th><td class="font-mono-tabular">${c(e)}</td></tr>
          <tr><th class="text-secondary small">Duración base</th><td>${Math.round((t.durationSeconds||900)/60)} minutos</td></tr>
          <tr><th class="text-secondary small">Inicio</th><td class="small">${n}</td></tr>
          <tr><th class="text-secondary small">Cierre previsto</th><td class="small">${s}</td></tr>
        </tbody>
      </table>
    </div>`}function S(){const t=a.auction;if(!t)return;const e=A(t),n=t.durationSeconds||900,s=t.status==="ENDED"||e<=0,r=!s&&e<=30,d=document.getElementById("detail-live-banner"),i=document.getElementById("detail-countdown"),o=document.getElementById("detail-banner-label"),u=document.getElementById("detail-progress-bar"),l=document.getElementById("detail-status-pill");if(d.classList.toggle("is-critical",r),d.classList.toggle("is-ended",s),s)i.textContent="00:00",o.textContent="SUBASTA FINALIZADA",u.style.width="0%",l.className="badge bg-secondary font-mono-tabular px-3 py-2 shadow-sm",l.textContent="FINALIZADA";else{i.textContent=x(e),o.textContent=r?"¡ÚLTIMOS SEGUNDOS! (+10s ANTI-SNIPING)":"SUBASTA EN DIRECTO";const b=Math.min(100,Math.max(4,Math.round(e/n*100)));u.style.width=`${b}%`,r?(l.className="badge bg-danger animate__animated animate__pulse animate__infinite font-mono-tabular px-3 py-2 shadow-sm",l.textContent=`¡QUEDAN ${x(e)}!`):(l.className="badge bg-danger font-mono-tabular px-3 py-2 shadow-sm",l.textContent="EN VIVO")}}function F(){a.timerId&&clearInterval(a.timerId),a.timerId=setInterval(()=>{S()},1e3)}async function $(t){var s;if(!m.isLoggedIn){B();return}const e=a.auction;if(!(e.winnerUsername&&e.winnerUsername===((s=m.user)==null?void 0:s.username)&&!(await _.fire({icon:"warning",title:"Ya vas ganando esta subasta",text:`¿Seguro que quieres subir tu propia puja a ${c(t)}?`,showCancelButton:!0,confirmButtonText:"Sí, pujar",cancelButtonText:"Cancelar"})).isConfirmed))try{await g.placeBid(e.id,{bidderId:m.user.id,amount:t}),C(`Puja de ${c(t)} registrada`),await function(d){a.wsClient||(a.wsClient=L.subscribeToAuction(d,i=>{if(!a.auction)return;a.auction={...a.auction,currentPrice:i.currentPrice,minNextBid:i.minNextBid,bidCount:i.bidCount,winnerUsername:i.winnerUsername,endsAt:i.endsAt,status:i.status},i.latestBid&&(a.bids.some(l=>l.id===i.latestBid.id)||(a.bids=[i.latestBid,...a.bids])),h(),w();const o=document.getElementById("detail-current-price");o&&(o.classList.remove("animate__animated","animate__flash"),o.offsetWidth,o.classList.add("animate__animated","animate__flash")),i.extendedAntiSniping&&v("¡Anti-sniping activado! +10 segundos añadidos")}),window.addEventListener("beforeunload",()=>{var i;(i=a.wsClient)==null||i.deactivate()}))},f()}catch(r){p("No se pudo realizar la puja",r.message)}}document.getElementById("detail-bid-controls").addEventListener("click",t=>{const e=t.target.closest("[data-detail-quick-bid]");e&&$(Number(e.dataset.detailQuickBid))});document.getElementById("detail-bid-controls").addEventListener("submit",t=>{if(t.target.id!=="detail-bid-form")return;t.preventDefault();const e=document.getElementById("detail-custom-bid-input");$(Number(e.value))});var I;(I=document.getElementById("btn-detail-watchlist"))==null||I.addEventListener("click",async t=>{if(!m.isLoggedIn){B();return}const e=t.currentTarget;try{await g.addToWatchlist(m.user.id,a.auction.id),e.classList.replace("btn-light","btn-danger"),e.innerHTML='<i class="bi bi-heart-fill me-1"></i>Guardada',C("Añadida a tu Watchlist")}catch(n){p("Error en Watchlist",n.message)}});function k(t){a.wsClient||(a.wsClient=L.subscribeToAuction(t,e=>{if(!a.auction)return;a.auction={...a.auction,currentPrice:e.currentPrice,minNextBid:e.minNextBid,bidCount:e.bidCount,winnerUsername:e.winnerUsername,endsAt:e.endsAt,status:e.status},e.latestBid&&(a.bids.some(r=>r.id===e.latestBid.id)||(a.bids=[e.latestBid,...a.bids])),h(),w();const n=document.getElementById("detail-current-price");n&&(n.classList.remove("animate__animated","animate__flash"),n.offsetWidth,n.classList.add("animate__animated","animate__flash")),e.extendedAntiSniping&&v("¡Anti-sniping activado! +10 segundos añadidos")}),window.addEventListener("beforeunload",()=>{var e;(e=a.wsClient)==null||e.deactivate()}))}f();
