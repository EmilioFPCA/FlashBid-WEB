import{r as S,s as d,a as m,b,c as D,i as T,d as g}from"./footer-BsNoKp7-.js";import"./bootstrap.bundle.min-CXFAmCGV.js";import{a as l,g as H}from"./auctionCard-CuwscZjI.js";import{u as $}from"./userService-DLsEK8b0.js";import{f as w}from"./formatters-BUT5mZr9.js";const M="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80",r={categories:[],users:[],auctions:[],auctionStatusFilter:"",auctionSearch:""};function k(){document.getElementById("app-header").innerHTML=D({activePage:"admin"}),T({activePage:"admin",onAuthChange:()=>c()})}k();document.getElementById("app-footer").innerHTML=S();async function c(){var s;const a=document.getElementById("admin-status-box"),t=document.getElementById("admin-content");if(!g.isLoggedIn||!g.isAdmin){t.classList.add("d-none"),a.className="card border shadow-sm rounded-3 p-5 text-center",a.innerHTML=`
      <div class="text-danger fs-2 mb-2"><i class="bi bi-shield-lock"></i></div>
      <h2 class="h5 fw-bold mb-1">Acceso restringido a administradores</h2>
      <p class="small text-secondary mb-3">Inicia sesión con una cuenta de rol ADMIN para gestionar categorías y usuarios.</p>
      <div><a href="/index.html" class="btn btn-primary btn-sm px-4">Volver al catálogo</a></div>`;return}try{const[n,i,e]=await Promise.all([l.getCategories(),$.getAll(),l.getAuctions({status:""})]);r.categories=n,r.users=i,r.auctions=e,document.getElementById("admin-tab-cat-count").textContent=String(n.length),document.getElementById("admin-tab-users-count").textContent=String(i.length),document.getElementById("admin-tab-auctions-count").textContent=String(e.length),a.classList.add("d-none"),t.classList.remove("d-none"),F(),R(),y()}catch(n){t.classList.add("d-none"),a.className="card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center",a.innerHTML=`
      <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
      <h2 class="h5 fw-bold mb-1">No se pudo cargar el panel de administración</h2>
      <p class="small text-secondary mb-3">${n.message}</p>
      <div><button type="button" class="btn btn-primary btn-sm" id="btn-retry-admin">Reintentar</button></div>`,(s=document.getElementById("btn-retry-admin"))==null||s.addEventListener("click",c),d("Error en panel de administración",n.message)}}function F(){const a=document.getElementById("admin-categories-tbody");a.innerHTML=r.categories.map(t=>`
      <tr>
        <td class="font-mono-tabular small text-secondary">#${t.id}</td>
        <td class="fw-semibold">${t.name}</td>
        <td class="small text-secondary">${t.description||"—"}</td>
        <td class="text-end text-nowrap">
          <div class="d-inline-flex gap-1">
            <button type="button" class="btn btn-outline-primary btn-sm" data-edit-cat="${t.id}" title="Editar">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-outline-danger btn-sm" data-delete-cat="${t.id}" title="Eliminar">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>`).join("")}function R(){const a=document.getElementById("admin-users-tbody");a.innerHTML=r.users.map(t=>{var e;const s=Number(t.id)===Number((e=g.user)==null?void 0:e.id),n=t.active?'<span class="badge bg-success bg-opacity-10 text-success">Activa</span>':'<span class="badge bg-secondary bg-opacity-10 text-secondary">Desactivada</span>',i=s?'<span class="small text-secondary">Tu cuenta</span>':`<button type="button" class="btn ${t.active?"btn-outline-danger":"btn-outline-success"} btn-sm" data-toggle-user="${t.id}" data-next-active="${!t.active}">
             ${t.active?"Desactivar":"Activar"}
           </button>`;return`
        <tr>
          <td class="font-mono-tabular small text-secondary">#${t.id}</td>
          <td class="fw-semibold">@${t.username}</td>
          <td class="small text-secondary">${t.email}</td>
          <td><span class="badge ${t.role==="ADMIN"?"bg-danger bg-opacity-10 text-danger":"bg-primary bg-opacity-10 text-primary-brand"}">${t.role}</span></td>
          <td class="font-mono-tabular small">${w(Number(t.balance??0))}</td>
          <td>${n}</td>
          <td class="text-end text-nowrap">${i}</td>
        </tr>`}).join("")}function p(a){return a.status==="ACTIVE"&&H(a)<=0?"ENDED":a.status}function y(){const a=document.getElementById("admin-auctions-tbody"),t=document.getElementById("admin-auctions-count");if(!a)return;const s=r.auctionSearch.trim().toLowerCase(),n=r.auctions.filter(e=>{const o=p(e);return!(r.auctionStatusFilter&&o!==r.auctionStatusFilter||s&&!`${e.title||""} ${e.sellerUsername||""} ${e.categoryName||""}`.toLowerCase().includes(s))});if(t&&(t.textContent=`${n.length} subastas`),!n.length){a.innerHTML=`
      <tr>
        <td colspan="7" class="text-center text-secondary small py-4">
          No hay subastas que coincidan con el filtro actual.
        </td>
      </tr>`;return}const i={DRAFT:'<span class="badge bg-warning bg-opacity-25 text-dark">BORRADOR</span>',ACTIVE:'<span class="badge bg-danger bg-opacity-10 text-danger">EN VIVO</span>',SCHEDULED:'<span class="badge bg-info bg-opacity-10 text-info">PROGRAMADA</span>',ENDED:'<span class="badge bg-secondary bg-opacity-10 text-secondary">FINALIZADA</span>',CANCELLED:'<span class="badge bg-dark bg-opacity-10 text-dark">CANCELADA</span>'};a.innerHTML=n.map(e=>{const o=p(e),u=e.imageUrl||M,A=o==="ACTIVE"||o==="SCHEDULED"?`<button type="button" class="btn btn-outline-danger btn-sm" data-admin-cancel-auction="${e.id}" title="Cancelar subasta y devolver pujas">
             <i class="bi bi-x-octagon me-1"></i>Cancelar
           </button>`:"",L=o==="DRAFT"?`<button type="button" class="btn btn-outline-danger btn-sm" data-admin-delete-auction="${e.id}" title="Eliminar borrador">
               <i class="bi bi-trash"></i>
             </button>`:"",N=o!=="DRAFT"?`<a href="/auction.html?id=${e.id}" class="btn btn-outline-primary btn-sm" title="Ver sala">
               <i class="bi bi-eye me-1"></i>Ver
             </a>`:"";return`
        <tr>
          <td class="font-mono-tabular small text-secondary">#${e.id}</td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <img src="${u}" alt="${e.title}" class="rounded border flex-shrink-0" style="width: 40px; height: 40px; object-fit: cover;" />
              <div class="min-w-0">
                <div class="fw-semibold text-truncate" style="max-width: 240px;">${e.title}</div>
                <div class="small text-secondary">${e.categoryName||"General"}</div>
              </div>
            </div>
          </td>
          <td class="small">@${e.sellerUsername||`user_${e.sellerId}`}</td>
          <td class="font-mono-tabular fw-bold text-nowrap">${w(Number(e.currentPrice??e.startingPrice??0))}</td>
          <td class="small">${e.bidCount??0}</td>
          <td>${i[o]||o}</td>
          <td class="text-end text-nowrap">
            <div class="d-inline-flex gap-1">${N}${A}${L}</div>
          </td>
        </tr>`}).join("")}function C(){document.getElementById("cat-form-title").textContent="Nueva categoría",document.getElementById("cat-edit-id").value="",document.getElementById("cat-name").value="",document.getElementById("cat-description").value="",document.getElementById("btn-cat-cancel").classList.add("d-none")}var f;(f=document.getElementById("btn-cat-cancel"))==null||f.addEventListener("click",C);var v;(v=document.getElementById("admin-category-form"))==null||v.addEventListener("submit",async a=>{a.preventDefault();const t=document.getElementById("cat-edit-id").value,s=document.getElementById("cat-name").value.trim(),n=document.getElementById("cat-description").value.trim()||null;if(!s){d("Nombre obligatorio","Introduce un nombre para la categoría.");return}try{t?(await l.updateCategory(Number(t),{name:s,description:n}),m("Categoría actualizada")):(await l.createCategory({name:s,description:n}),m("Categoría creada")),C(),await c()}catch(i){d("No se pudo guardar la categoría",i.message)}});var E;(E=document.getElementById("admin-categories-tbody"))==null||E.addEventListener("click",async a=>{const t=a.target.closest("[data-edit-cat]");if(t){const n=r.categories.find(i=>Number(i.id)===Number(t.dataset.editCat));if(!n)return;document.getElementById("cat-form-title").textContent=`Editar categoría #${n.id}`,document.getElementById("cat-edit-id").value=String(n.id),document.getElementById("cat-name").value=n.name,document.getElementById("cat-description").value=n.description||"",document.getElementById("btn-cat-cancel").classList.remove("d-none");return}const s=a.target.closest("[data-delete-cat]");if(s){const n=Number(s.dataset.deleteCat);if(!(await b({title:"¿Eliminar categoría?",text:"Solo se puede eliminar si no tiene subastas asociadas.",confirmButtonText:"Sí, eliminar",icon:"warning"})).isConfirmed)return;try{await l.deleteCategory(n),m("Categoría eliminada"),await c()}catch(e){d("No se pudo eliminar la categoría",e.message)}}});var x;(x=document.getElementById("admin-users-tbody"))==null||x.addEventListener("click",async a=>{const t=a.target.closest("[data-toggle-user]");if(!t)return;const s=Number(t.dataset.toggleUser),n=t.dataset.nextActive==="true";try{await $.updateStatus(s,n),m(n?"Usuario activado":"Usuario desactivado"),await c()}catch(i){d("No se pudo cambiar el estado del usuario",i.message)}});var h;(h=document.getElementById("admin-auctions-filters"))==null||h.addEventListener("click",a=>{const t=a.target.closest("[data-admin-auction-status]");t&&(r.auctionStatusFilter=t.dataset.adminAuctionStatus,document.querySelectorAll("[data-admin-auction-status]").forEach(s=>{s.className=s===t?"btn btn-primary btn-sm":"btn btn-outline-primary btn-sm"}),y())});var B;(B=document.getElementById("admin-auctions-search"))==null||B.addEventListener("input",a=>{r.auctionSearch=a.target.value,y()});var I;(I=document.getElementById("admin-auctions-tbody"))==null||I.addEventListener("click",async a=>{const t=a.target.closest("[data-admin-cancel-auction]");if(t){const e=Number(t.dataset.adminCancelAuction);if(!(await b({title:`¿Cancelar la subasta #${e}?`,text:"La subasta se cerrará inmediatamente y se devolverá el saldo retenido al líder actual si hubiera pujas.",confirmButtonText:"Sí, cancelar subasta",icon:"warning"})).isConfirmed)return;try{await l.cancelAuction(e),m(`Subasta #${e} cancelada y pujas devueltas`),await c()}catch(u){d("No se pudo cancelar la subasta",u.message)}return}const s=a.target.closest("[data-admin-delete-auction]");if(!s)return;const n=Number(s.dataset.adminDeleteAuction);if((await b({title:`¿Eliminar borrador #${n}?`,text:"Esta acción eliminará el borrador de forma permanente.",confirmButtonText:"Sí, eliminar",icon:"warning"})).isConfirmed)try{await l.deleteAuction(n),m(`Borrador #${n} eliminado`),await c()}catch(e){d("No se pudo eliminar la subasta",e.message)}});c();
