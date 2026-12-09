import{r as w,c as I,i as v,d as c,s as N}from"./footer-DpClEfZ1.js";import"./bootstrap.bundle.min-CXFAmCGV.js";import{a as y,g as B}from"./auctionCard-COr4_QcN.js";import{f as g}from"./formatters-BUT5mZr9.js";const E="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80",i={rows:[],filter:"ALL"};function L(){document.getElementById("app-header").innerHTML=I({activePage:"my-bids"}),v({activePage:"my-bids",onAuthChange:()=>u()})}L();document.getElementById("app-footer").innerHTML=w();async function u(){var d,o;const s=document.getElementById("my-bids-status"),r=document.getElementById("my-bids-table-wrap");if(!c.isLoggedIn||!((d=c.user)!=null&&d.id)){r.classList.add("d-none"),s.className="card border shadow-sm rounded-3 p-5 text-center",s.innerHTML=`
      <div class="text-primary-brand fs-2 mb-2"><i class="bi bi-hammer"></i></div>
      <h2 class="h5 fw-bold mb-1">Inicia sesión para ver tus pujas</h2>
      <p class="small text-secondary mb-3">Consulta tu historial de pujas y compras en FlashBid.</p>
      <div><a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a></div>`;return}try{const[n,l]=await Promise.all([y.getBidsByUser(c.user.id),y.getAuctions({status:""})]),e=new Map(l.map(a=>[Number(a.id),a])),x=Number(c.user.id);i.rows=n.map(a=>{const t=e.get(Number(a.auctionId));let m="OUTBID";if(t){const b=t.status==="ENDED"||B(t)<=0,p=Number(t.winnerId)===x;b&&p?m="WON":!b&&p&&(m="WINNING")}return{auctionId:a.auctionId,title:(t==null?void 0:t.title)||a.auctionTitle||`Subasta #${a.auctionId}`,category:(t==null?void 0:t.categoryName)||"General",imageUrl:(t==null?void 0:t.imageUrl)||E,myBid:Number(a.amount),currentPrice:Number((t==null?void 0:t.currentPrice)??a.amount),createdAt:a.createdAt?new Date(a.createdAt).toLocaleString("es-ES"):"—",status:m}}),h()}catch(n){r.classList.add("d-none"),s.className="card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center",s.innerHTML=`
      <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
      <h2 class="h5 fw-bold mb-1">No se pudieron cargar tus pujas</h2>
      <p class="small text-secondary mb-3">${n.message}</p>
      <div><button type="button" class="btn btn-primary btn-sm" id="btn-retry-my-bids">Reintentar</button></div>`,(o=document.getElementById("btn-retry-my-bids"))==null||o.addEventListener("click",u),N("Error al cargar tus pujas",n.message)}}function h(){const s=document.getElementById("my-bids-status"),r=document.getElementById("my-bids-table-wrap"),d=document.getElementById("my-bids-tbody"),o=document.getElementById("my-bids-count"),n=i.filter==="ALL"?i.rows:i.rows.filter(e=>e.status===i.filter);if(o.textContent=`${n.length} pujas`,!n.length){r.classList.add("d-none"),s.className="card border shadow-sm rounded-3 p-5 text-center",s.innerHTML=`
      <div class="text-secondary fs-2 mb-2"><i class="bi bi-hammer"></i></div>
      <h2 class="h6 fw-bold mb-1">No hay pujas en esta categoría</h2>
      <p class="small text-secondary mb-0">Entra en una subasta activa del catálogo para participar.</p>`;return}s.classList.add("d-none"),r.classList.remove("d-none");const l={WINNING:'<span class="badge bg-success bg-opacity-10 text-success">Vas ganando</span>',OUTBID:'<span class="badge bg-danger bg-opacity-10 text-danger">Superada</span>',WON:'<span class="badge bg-primary bg-opacity-10 text-primary-brand">Ganada</span>'};d.innerHTML=n.map(e=>`
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${e.imageUrl}" alt="${e.title}" class="rounded border flex-shrink-0" style="width: 42px; height: 42px; object-fit: cover;" />
            <div class="min-w-0">
              <div class="fw-semibold text-truncate" style="max-width: 240px;">${e.title}</div>
              <div class="small text-secondary">${e.category}</div>
            </div>
          </div>
        </td>
        <td class="font-mono-tabular fw-bold text-primary-brand text-nowrap">${g(e.myBid)}</td>
        <td class="font-mono-tabular text-nowrap">${g(e.currentPrice)}</td>
        <td class="small text-secondary text-nowrap">${e.createdAt}</td>
        <td>${l[e.status]||e.status}</td>
        <td class="text-end text-nowrap">
          <a href="/auction.html?id=${e.auctionId}" class="btn btn-outline-primary btn-sm">Ver sala</a>
        </td>
      </tr>`).join("")}var f;(f=document.getElementById("my-bids-filters"))==null||f.addEventListener("click",s=>{const r=s.target.closest("[data-bid-filter]");r&&(i.filter=r.dataset.bidFilter,document.querySelectorAll("[data-bid-filter]").forEach(d=>{d.className=d===r?"btn btn-primary":"btn btn-outline-primary"}),h())});u();
