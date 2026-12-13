import{g as e,d as c}from"./footer-BsNoKp7-.js";import{c as S,f as o,a as C}from"./formatters-BUT5mZr9.js";const O={async getAuctions({status:t="ACTIVE",categoryId:a="",search:r=""}={}){const s=new URLSearchParams;t&&s.set("status",t),a&&s.set("categoryId",a),r&&r.trim()&&s.set("search",r.trim());const n=s.toString(),i=await e(`/auctions${n?`?${n}`:""}`);return Array.isArray(i)?i:(i==null?void 0:i.content)??[]},async getAuctionById(t){return e(`/auctions/${t}`)},async getBidsByAuction(t){const a=await e(`/auctions/${t}/bids`);return Array.isArray(a)?a:(a==null?void 0:a.content)??[]},async getCategories(){const t=await e("/categories");return Array.isArray(t)?t:(t==null?void 0:t.content)??[]},async createCategory(t){return e("/categories",{method:"POST",body:JSON.stringify(t)})},async updateCategory(t,a){return e(`/categories/${t}`,{method:"PUT",body:JSON.stringify(a)})},async deleteCategory(t){return e(`/categories/${t}`,{method:"DELETE"})},async createAuction(t){return e("/auctions",{method:"POST",body:JSON.stringify(t)})},async updateAuction(t,a){return e(`/auctions/${t}`,{method:"PUT",body:JSON.stringify(a)})},async deleteAuction(t){return e(`/auctions/${t}`,{method:"DELETE"})},async publishAuction(t){return e(`/auctions/${t}/publish`,{method:"PATCH"})},async cancelAuction(t){return e(`/auctions/${t}/cancel`,{method:"PATCH"})},async placeBid(t,{bidderId:a,amount:r}){return e(`/auctions/${t}/bids`,{method:"POST",body:JSON.stringify({bidderId:a,amount:r})})},async getBidsByUser(t){const a=await e(`/users/${t}/bids`);return Array.isArray(a)?a:(a==null?void 0:a.content)??[]},async getAuctionsBySeller(t,a=""){const r=a?`?status=${encodeURIComponent(a)}`:"",s=await e(`/users/${t}/auctions${r}`);return Array.isArray(s)?s:(s==null?void 0:s.content)??[]},async getWatchlist(t){const a=await e(`/users/${t}/watchlist`);return Array.isArray(a)?a:(a==null?void 0:a.content)??[]},async addToWatchlist(t,a){return e(`/users/${t}/watchlist/${a}`,{method:"POST"})},async removeFromWatchlist(t,a){return e(`/users/${t}/watchlist/${a}`,{method:"DELETE"})}},P="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";function E(t){if(typeof t.remainingSeconds=="number")return Math.max(0,t.remainingSeconds);if(t.endsAt){const a=new Date(t.endsAt).getTime()-Date.now();return Math.max(0,Math.floor(a/1e3))}return 0}function L(t){return`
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
                ${o(t.startingPrice)}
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
  `}function D(t){var m;const a=E(t),r=t.totalSeconds||t.durationSeconds||900,s=Number(t.startingPrice??0),n=Number(t.currentPrice??s),i=S(s),u=Number(t.minNextBid??n+i),p=t.categoryName||t.category||"General",y=t.winnerUsername?`@${t.winnerUsername}`:t.leaderUsername||"Sin pujas",g=t.imageUrl||P,f=t.subtitle||t.description||"Subasta flash en directo",d=t.status==="ENDED"||a<=0,l=!d&&a<=30,v=d?0:Math.min(100,Math.max(4,Math.round(a/r*100))),$=d?"bg-secondary":l?"bg-danger animate__animated animate__pulse animate__infinite":"bg-dark bg-opacity-75",h=d?"bg-secondary":l?"bg-danger":"bg-primary",b=c.isLoggedIn&&t.sellerId!=null&&Number(t.sellerId)===Number((m=c.user)==null?void 0:m.id),x=c.isLoggedIn&&!b&&!d?`<div class="row g-2 pt-1">
         <div class="col-4">
           <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
             data-quick-bid data-auction-id="${t.id}" data-bid-amount="${u.toFixed(2)}">
             +${o(i)}
           </button>
         </div>
         <div class="col-4">
           <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
             data-quick-bid data-auction-id="${t.id}" data-bid-amount="${(n+i*2).toFixed(2)}">
             +${o(i*2)}
           </button>
         </div>
         <div class="col-4">
           <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
             data-quick-bid data-auction-id="${t.id}" data-bid-amount="${(n+i*5).toFixed(2)}">
             +${o(i*5)}
           </button>
         </div>
       </div>`:"",w=Array.isArray(t.secondaryCategoryNames)&&t.secondaryCategoryNames.length?`<div class="d-flex flex-wrap gap-1">${t.secondaryCategoryNames.map(A=>`<span class="badge bg-light text-secondary border fw-normal">${A}</span>`).join("")}</div>`:"";return`
    <div class="col">
      <article class="card auction-card h-100 bg-white" data-auction-id="${t.id}" data-ends-at="${t.endsAt??""}" data-total-seconds="${r}">
        <div class="auction-media">
          <img src="${g}" alt="${t.title}" loading="lazy">
          <div class="auction-badges-top">
            <span class="badge ${$} font-mono-tabular px-2 py-1" data-timer>
              <i class="bi bi-stopwatch me-1"></i>${d?"FINALIZADA":C(a)}
            </span>
            <span class="badge bg-white text-primary-brand font-mono-tabular shadow-sm">
              LOT #${String(t.id).padStart(3,"0")}
            </span>
          </div>
        </div>

        <div class="progress auction-progress" role="progressbar" aria-label="Tiempo restante">
          <div class="progress-bar ${h}" style="width: ${v}%"></div>
        </div>

        <div class="card-body d-flex flex-column gap-2 p-3">
          <div class="d-flex justify-content-between align-items-center small">
            <span class="text-uppercase fw-bold text-primary-brand">${p}</span>
            <span class="text-secondary">
              <i class="bi bi-hammer me-1"></i><span data-bid-count>${t.bidCount??0}</span> pujas
            </span>
          </div>
          ${w}

          <h2 class="h6 fw-bold mb-0 text-truncate" title="${t.title}">${t.title}</h2>
          <p class="small text-secondary mb-1 text-truncate">${f}</p>

          <div class="auction-price-box p-2 d-flex justify-content-between align-items-center mt-auto">
            <div>
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Puja actual</div>
              <div class="fs-5 fw-bold text-primary-brand font-mono-tabular" data-price>
                ${o(n)}
              </div>
            </div>
            <div class="text-end">
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Último postor</div>
              <div class="small fw-semibold text-leader-crown text-truncate" style="max-width: 115px;">
                <i class="bi bi-trophy-fill me-1"></i>${y}
              </div>
            </div>
          </div>

          ${x}
        </div>

        <div class="card-footer bg-white border-top-0 pt-0 pb-3 px-3 d-flex justify-content-between align-items-center">
          <a href="/auction.html?id=${t.id}" class="btn btn-primary btn-sm flex-grow-1 me-2">
            <i class="bi bi-broadcast me-1"></i>${b?"Tu subasta · Ver sala":"Entrar a sala"}
          </a>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-watchlist-btn data-auction-id="${t.id}" aria-label="Guardar en favoritos">
            <i class="bi bi-heart"></i>
          </button>
        </div>
      </article>
    </div>
  `}export{O as a,L as b,E as g,D as r};
