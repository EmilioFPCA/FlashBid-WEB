import{r as C,a as c,s as E,b as w,c as p,d as $,i as S,F as A}from"./footer-DEM-iwp7.js";import"./bootstrap.bundle.min-CXFAmCGV.js";import{a as g}from"./auctionService-85Pw-7Dq.js";import{g as v}from"./auctionCard-BiKsvqEu.js";import{f as d,c as y,a as f}from"./formatters-BUT5mZr9.js";import"./api-Cnjdy5Vb.js";const T="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",s={auction:null,bids:[],timerId:null};function M(){return new URLSearchParams(window.location.search).get("id")}function P(){document.getElementById("app-header").innerHTML=$({activePage:"catalog"}),S({activePage:"catalog",onAuthChange:()=>{s.auction&&B()}})}P();document.getElementById("app-footer").innerHTML=C();async function h(){const t=M();if(!t){I("Falta el identificador de la subasta en la URL (?id=...).");return}try{const[e,a]=await Promise.all([g.getAuctionById(t),g.getBidsByAuction(t)]);s.auction=e,s.bids=a,document.getElementById("auction-status-box").classList.add("d-none"),document.getElementById("auction-detail-content").classList.remove("d-none"),U(),H(),D(),j()}catch(e){I(e.message),p("No se pudo cargar la subasta",e.message)}}function I(t){var a;const e=document.getElementById("auction-status-box");e.className="card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center",e.innerHTML=`
    <div class="text-danger fs-2 mb-2"><i class="bi bi-exclamation-triangle"></i></div>
    <h1 class="h5 fw-bold mb-1">Subasta no disponible</h1>
    <p class="small text-secondary mb-3">${t}</p>
    <div class="d-flex justify-content-center gap-2">
      <a href="/index.html" class="btn btn-outline-primary btn-sm">Volver al catálogo</a>
      <button type="button" class="btn btn-primary btn-sm" id="btn-retry-detail">Reintentar</button>
    </div>`,(a=document.getElementById("btn-retry-detail"))==null||a.addEventListener("click",h)}function U(){const t=s.auction,e=Number(t.currentPrice??t.startingPrice??0),a=Number(t.startingPrice??0),n=y(a),i=Number(t.minNextBid??e+n),r=t.sellerUsername||"vendedor";document.title=`FlashBid — ${t.title}`,document.getElementById("breadcrumb-category").textContent=t.categoryName||"Subasta",document.getElementById("breadcrumb-title").textContent=t.title,document.getElementById("detail-image").src=t.imageUrl||T,document.getElementById("detail-image").alt=t.title,document.getElementById("detail-lot-badge").textContent=`LOT #${String(t.id).padStart(3,"0")}`;const o=Array.isArray(t.secondaryCategoryNames)?t.secondaryCategoryNames.map(m=>`<span class="badge bg-light text-secondary border fw-normal">${m}</span>`).join(""):"";document.getElementById("detail-categories").innerHTML=`
    <span class="badge bg-primary bg-opacity-10 text-primary-brand fw-semibold text-uppercase">
      ${t.categoryName||"General"}
    </span>
    ${o}`,document.getElementById("detail-title").textContent=t.title,document.getElementById("detail-subtitle").textContent=t.subtitle||"",document.getElementById("detail-seller-avatar").textContent=r.charAt(0).toUpperCase(),document.getElementById("detail-seller-name").textContent=`@${r}`,document.getElementById("detail-bid-count-badge").textContent=`${t.bidCount??0} pujas`,document.getElementById("detail-starting-price").textContent=`Salida: ${d(a)}`,document.getElementById("detail-current-price").textContent=d(e),document.getElementById("detail-winner").innerHTML=t.winnerUsername?`<i class="bi bi-trophy-fill me-1"></i>@${t.winnerUsername}`:'<i class="bi bi-trophy me-1"></i>Sin pujas todavía',document.getElementById("detail-min-next-bid").textContent=d(i),document.getElementById("detail-description").textContent=t.description||"El vendedor no ha añadido una descripción adicional.",L(),B()}function B(){var l,b;const t=s.auction,e=document.getElementById("detail-bid-controls"),a=v(t),n=t.status==="ENDED"||a<=0,i=c.isLoggedIn&&Number(t.sellerId)===Number((l=c.user)==null?void 0:l.id);if(n){e.innerHTML=`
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
      </div>`;return}const r=Number(t.currentPrice??t.startingPrice??0),o=y(Number(t.startingPrice??0)),m=Number(t.minNextBid??r+o),u=t.winnerUsername&&t.winnerUsername===((b=c.user)==null?void 0:b.username);e.innerHTML=`
    ${u?`
      <div class="alert alert-success py-2 px-3 small mb-2">
        <i class="bi bi-trophy-fill me-1"></i><strong>¡Vas ganando!</strong> Tu puja es la más alta ahora mismo.
      </div>`:""}

    <div class="row g-2 mb-2">
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-quick-bid="${m.toFixed(2)}">
          +${d(o)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-quick-bid="${(r+o*2).toFixed(2)}">
          +${d(o*2)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
          data-detail-quick-bid="${(r+o*5).toFixed(2)}">
          +${d(o*5)}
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
          min="${m.toFixed(2)}"
          value="${m.toFixed(2)}"
          required
        />
        <span class="input-group-text">€</span>
      </div>
      <button type="submit" class="btn btn-primary btn-ebay-bid fw-bold">
        <i class="bi bi-hammer me-1"></i>Pujar ahora
      </button>
    </form>`}function H(){const t=document.getElementById("detail-bids-history");if(!s.bids.length){t.innerHTML='<p class="small text-secondary mb-0">Todavía no hay pujas en esta subasta. ¡Sé el primero!</p>';return}const e=s.bids.map((a,n)=>{const i=a.createdAt?new Date(a.createdAt).toLocaleString("es-ES"):"—",r=n===0?'<span class="badge bg-success bg-opacity-10 text-success ms-2">Líder</span>':"";return`
        <tr>
          <td class="fw-semibold">@${a.bidderUsername}${r}</td>
          <td class="font-mono-tabular fw-bold text-primary-brand">${d(Number(a.amount))}</td>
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
    </div>`}function D(){const t=s.auction,e=y(Number(t.startingPrice??0)),a=t.startsAt?new Date(t.startsAt).toLocaleString("es-ES"):"—",n=t.endsAt?new Date(t.endsAt).toLocaleString("es-ES"):"—";document.getElementById("detail-specs-table").innerHTML=`
    <div class="table-responsive">
      <table class="table table-sm mb-0">
        <tbody>
          <tr><th class="text-secondary small" style="width: 220px;">Estado</th><td>${t.status}</td></tr>
          <tr><th class="text-secondary small">Precio de salida</th><td class="font-mono-tabular">${d(Number(t.startingPrice))}</td></tr>
          <tr><th class="text-secondary small">Incremento mínimo (1 %)</th><td class="font-mono-tabular">${d(e)}</td></tr>
          <tr><th class="text-secondary small">Duración base</th><td>${Math.round((t.durationSeconds||900)/60)} minutos</td></tr>
          <tr><th class="text-secondary small">Inicio</th><td class="small">${a}</td></tr>
          <tr><th class="text-secondary small">Cierre previsto</th><td class="small">${n}</td></tr>
        </tbody>
      </table>
    </div>`}function L(){const t=s.auction;if(!t)return;const e=v(t),a=t.durationSeconds||900,n=t.status==="ENDED"||e<=0,i=!n&&e<=30,r=document.getElementById("detail-live-banner"),o=document.getElementById("detail-countdown"),m=document.getElementById("detail-banner-label"),u=document.getElementById("detail-progress-bar"),l=document.getElementById("detail-status-pill");if(r.classList.toggle("is-critical",i),r.classList.toggle("is-ended",n),n)o.textContent="00:00",m.textContent="SUBASTA FINALIZADA",u.style.width="0%",l.className="badge bg-secondary font-mono-tabular px-3 py-2 shadow-sm",l.textContent="FINALIZADA";else{o.textContent=f(e),m.textContent=i?"¡ÚLTIMOS SEGUNDOS! (+10s ANTI-SNIPING)":"SUBASTA EN DIRECTO";const b=Math.min(100,Math.max(4,Math.round(e/a*100)));u.style.width=`${b}%`,i?(l.className="badge bg-danger animate__animated animate__pulse animate__infinite font-mono-tabular px-3 py-2 shadow-sm",l.textContent=`¡QUEDAN ${f(e)}!`):(l.className="badge bg-danger font-mono-tabular px-3 py-2 shadow-sm",l.textContent="EN VIVO")}}function j(){s.timerId&&clearInterval(s.timerId),s.timerId=setInterval(()=>{L()},1e3)}async function N(t){var n;if(!c.isLoggedIn){E();return}const e=s.auction;if(!(e.winnerUsername&&e.winnerUsername===((n=c.user)==null?void 0:n.username)&&!(await A.fire({icon:"warning",title:"Ya vas ganando esta subasta",text:`¿Seguro que quieres subir tu propia puja a ${d(t)}?`,showCancelButton:!0,confirmButtonText:"Sí, pujar",cancelButtonText:"Cancelar"})).isConfirmed))try{await g.placeBid(e.id,{bidderId:c.user.id,amount:t}),w(`Puja de ${d(t)} registrada`),await h()}catch(i){p("No se pudo realizar la puja",i.message)}}document.getElementById("detail-bid-controls").addEventListener("click",t=>{const e=t.target.closest("[data-detail-quick-bid]");e&&N(Number(e.dataset.detailQuickBid))});document.getElementById("detail-bid-controls").addEventListener("submit",t=>{if(t.target.id!=="detail-bid-form")return;t.preventDefault();const e=document.getElementById("detail-custom-bid-input");N(Number(e.value))});var x;(x=document.getElementById("btn-detail-watchlist"))==null||x.addEventListener("click",async t=>{if(!c.isLoggedIn){E();return}const e=t.currentTarget;try{await g.addToWatchlist(c.user.id,s.auction.id),e.classList.replace("btn-light","btn-danger"),e.innerHTML='<i class="bi bi-heart-fill me-1"></i>Guardada',w("Añadida a tu Watchlist")}catch(a){p("Error en Watchlist",a.message)}});h();
