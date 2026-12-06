import{c as A,f as i,a as N}from"./formatters-BUT5mZr9.js";import{a as d}from"./footer-DEM-iwp7.js";const C="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";function P(t){if(typeof t.remainingSeconds=="number")return Math.max(0,t.remainingSeconds);if(t.endsAt){const a=new Date(t.endsAt).getTime()-Date.now();return Math.max(0,Math.floor(a/1e3))}return 0}function B(t){return`
    <div class="col">
      <article class="card auction-card h-100 bg-white" data-auction-id="${t.id}">
        <div class="auction-media">
          <img src="${t.imageUrl}" alt="${t.title}" loading="lazy">
          <div class="auction-badges-top">
            <span class="badge bg-secondary bg-opacity-75 font-mono-tabular px-2 py-1">
              <i class="bi bi-file-earmark-text me-1"></i>BORRADOR
            </span>
            <span class="badge bg-white text-primary-brand font-mono-tabular shadow-sm">
              LOT #${String(t.id).padStart(3,"0")}
            </span>
          </div>
        </div>

        <div class="card-body d-flex flex-column gap-2 p-3">
          <div class="d-flex justify-content-between align-items-center small">
            <span class="text-uppercase fw-bold text-primary-brand">${t.category}</span>
            <span class="badge bg-warning bg-opacity-25 text-dark">Pendiente de publicar</span>
          </div>

          <h2 class="h6 fw-bold mb-0 text-truncate" title="${t.title}">${t.title}</h2>
          <p class="small text-secondary mb-1 text-truncate">${t.subtitle}</p>

          <div class="auction-price-box p-2 d-flex justify-content-between align-items-center mt-auto">
            <div>
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Precio de salida</div>
              <div class="fs-5 fw-bold text-primary-brand font-mono-tabular">
                ${i(t.startingPrice)}
              </div>
            </div>
            <div class="text-end">
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Estado</div>
              <div class="small fw-semibold text-secondary">
                <i class="bi bi-clock-history me-1"></i>Sin publicar
              </div>
            </div>
          </div>
        </div>

        <div class="card-footer bg-white border-top-0 pt-0 pb-3 px-3 d-flex gap-2">
          <button type="button" class="btn btn-flash btn-sm flex-grow-1">
            <i class="bi bi-broadcast me-1"></i>Publicar ahora
          </button>
          <button type="button" class="btn btn-outline-secondary btn-sm" aria-label="Editar borrador">
            <i class="bi bi-pencil"></i>
          </button>
        </div>
      </article>
    </div>
  `}function D(t){var b;const a=P(t),l=t.totalSeconds||t.durationSeconds||900,o=Number(t.startingPrice??0),n=Number(t.currentPrice??o),e=A(o),m=Number(t.minNextBid??n+e),p=t.categoryName||t.category||"General",g=t.winnerUsername?`@${t.winnerUsername}`:t.leaderUsername||"Sin pujas",u=t.imageUrl||C,f=t.subtitle||t.description||"Subasta flash en directo",s=t.status==="ENDED"||a<=0,r=!s&&a<=30,v=s?0:Math.min(100,Math.max(4,Math.round(a/l*100))),y=s?"bg-secondary":r?"bg-danger animate__animated animate__pulse animate__infinite":"bg-dark bg-opacity-75",x=s?"bg-secondary":r?"bg-danger":"bg-primary",w=r?`<span class="badge auction-sniping-pill">
         <i class="bi bi-shield-fill-check text-warning me-1"></i>Anti-sniping +10s activo
       </span>`:"",c=d.isLoggedIn&&t.sellerId!=null&&Number(t.sellerId)===Number((b=d.user)==null?void 0:b.id),h=d.isLoggedIn&&!c&&!s?`<div class="row g-2 pt-1">
         <div class="col-4">
           <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
             data-quick-bid data-auction-id="${t.id}" data-bid-amount="${m.toFixed(2)}">
             +${i(e)}
           </button>
         </div>
         <div class="col-4">
           <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
             data-quick-bid data-auction-id="${t.id}" data-bid-amount="${(n+e*2).toFixed(2)}">
             +${i(e*2)}
           </button>
         </div>
         <div class="col-4">
           <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
             data-quick-bid data-auction-id="${t.id}" data-bid-amount="${(n+e*5).toFixed(2)}">
             +${i(e*5)}
           </button>
         </div>
       </div>`:"",$=Array.isArray(t.secondaryCategoryNames)&&t.secondaryCategoryNames.length?`<div class="d-flex flex-wrap gap-1">${t.secondaryCategoryNames.map(S=>`<span class="badge bg-light text-secondary border fw-normal">${S}</span>`).join("")}</div>`:"";return`
    <div class="col">
      <article class="card auction-card h-100 bg-white" data-auction-id="${t.id}" data-ends-at="${t.endsAt??""}" data-total-seconds="${l}">
        <div class="auction-media">
          <img src="${u}" alt="${t.title}" loading="lazy">
          <div class="auction-badges-top">
            <span class="badge ${y} font-mono-tabular px-2 py-1" data-timer>
              <i class="bi bi-stopwatch me-1"></i>${s?"FINALIZADA":N(a)}
            </span>
            <span class="badge bg-white text-primary-brand font-mono-tabular shadow-sm">
              LOT #${String(t.id).padStart(3,"0")}
            </span>
          </div>
          ${w}
        </div>

        <div class="progress auction-progress" role="progressbar" aria-label="Tiempo restante">
          <div class="progress-bar ${x}" style="width: ${v}%"></div>
        </div>

        <div class="card-body d-flex flex-column gap-2 p-3">
          <div class="d-flex justify-content-between align-items-center small">
            <span class="text-uppercase fw-bold text-primary-brand">${p}</span>
            <span class="text-secondary">
              <i class="bi bi-hammer me-1"></i><span data-bid-count>${t.bidCount??0}</span> pujas
            </span>
          </div>
          ${$}

          <h2 class="h6 fw-bold mb-0 text-truncate" title="${t.title}">${t.title}</h2>
          <p class="small text-secondary mb-1 text-truncate">${f}</p>

          <div class="auction-price-box p-2 d-flex justify-content-between align-items-center mt-auto">
            <div>
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Puja actual</div>
              <div class="fs-5 fw-bold text-primary-brand font-mono-tabular" data-price>
                ${i(n)}
              </div>
            </div>
            <div class="text-end">
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Último postor</div>
              <div class="small fw-semibold text-leader-crown text-truncate" style="max-width: 115px;">
                <i class="bi bi-trophy-fill me-1"></i>${g}
              </div>
            </div>
          </div>

          ${h}
        </div>

        <div class="card-footer bg-white border-top-0 pt-0 pb-3 px-3 d-flex justify-content-between align-items-center">
          <a href="/auction.html?id=${t.id}" class="btn btn-primary btn-sm flex-grow-1 me-2">
            <i class="bi bi-broadcast me-1"></i>${c?"Tu subasta · Ver sala":"Entrar a sala"}
          </a>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-watchlist-btn data-auction-id="${t.id}" aria-label="Guardar en favoritos">
            <i class="bi bi-heart"></i>
          </button>
        </div>
      </article>
    </div>
  `}export{B as a,P as g,D as r};
