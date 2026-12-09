function t(s,a="Cargando datos..."){s.className="card border shadow-sm rounded-3 p-5 text-center text-secondary mb-3",s.innerHTML=`
    <div class="spinner-border text-primary-brand mx-auto mb-2" role="status">
      <span class="visually-hidden">Cargando...</span>
    </div>
    <div class="small">${a}</div>`}function i(s,{title:a="Error de conexión",message:d="",onRetry:r}={}){var e;s.className="card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center mb-3",s.innerHTML=`
    <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
    <h2 class="h6 fw-bold mb-1">${a}</h2>
    <p class="small text-secondary mb-3">${d}</p>
    ${r?'<div><button type="button" class="btn btn-primary btn-sm" data-status-retry><i class="bi bi-arrow-clockwise me-1"></i>Reintentar</button></div>':""}`,r&&((e=s.querySelector("[data-status-retry]"))==null||e.addEventListener("click",r))}function n(s,{icon:a="bi-search",title:d="Sin resultados",message:r="",actionHtml:e=""}={}){s.className="card border shadow-sm rounded-3 p-5 text-center mb-3",s.innerHTML=`
    <div class="text-secondary fs-2 mb-2"><i class="bi ${a}"></i></div>
    <h2 class="h6 fw-bold mb-1">${d}</h2>
    <p class="small text-secondary ${e?"mb-3":"mb-0"}">${r}</p>
    ${e?`<div>${e}</div>`:""}`}function o(s,{icon:a="bi-person-lock",title:d="Inicia sesión para continuar",message:r=""}={}){s.className="card border shadow-sm rounded-3 p-5 text-center",s.innerHTML=`
    <div class="text-primary-brand fs-2 mb-2"><i class="bi ${a}"></i></div>
    <h2 class="h5 fw-bold mb-1">${d}</h2>
    <p class="small text-secondary mb-3">${r}</p>
    <div><a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a></div>`}export{i as a,n as b,t as c,o as s};
