import{r as X,s as h,c as Q,i as Y,d as w,f as ee,a as S}from"./footer-BsNoKp7-.js";import"./bootstrap.bundle.min-CXFAmCGV.js";import{u as I}from"./userService-DLsEK8b0.js";import{u as G}from"./uploadService-e8c3xkry.js";import{w as te}from"./wsService-C9gU_j4M.js";import{s as ae,a as ne}from"./statusBox-B-H2pGBn.js";import{M as re}from"./bootstrap.esm-Bq8kBiXw.js";import{f}from"./formatters-BUT5mZr9.js";const L="walletCheckoutModal";function ie(){let e=document.getElementById(L);if(e)return e;const t=document.createElement("div");return t.innerHTML=`
    <div class="modal fade" id="${L}" tabindex="-1" aria-labelledby="walletCheckoutTitle" aria-hidden="true" data-bs-backdrop="static">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content stripe-modal border-0 shadow-lg overflow-hidden">
          <div class="stripe-modal-header p-4 text-white">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div class="d-flex align-items-center gap-2">
                <span class="stripe-brand-pill">
                  <i class="bi bi-shield-lock-fill me-1"></i>FlashBid Pay
                </span>
              </div>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar" id="wc-btn-close"></button>
            </div>
            <div class="small text-white-50" id="wc-subtitle">Recarga de saldo en cartera</div>
            <div class="d-flex align-items-baseline justify-content-between mt-1">
              <h2 class="h4 fw-bold mb-0" id="walletCheckoutTitle">Ingresar saldo</h2>
              <div class="fs-3 fw-bold font-mono-tabular" id="wc-amount-display">0,00 €</div>
            </div>
          </div>

          <div class="modal-body p-4 bg-white">
            <!-- Estado normal: formulario -->
            <form id="wc-form" novalidate>
              <!-- Selector de método (solo en depósito) -->
              <div id="wc-method-tabs" class="btn-group w-100 mb-3" role="group" aria-label="Método de pago">
                <input type="radio" class="btn-check" name="wc-method" id="wc-method-card" value="card" checked />
                <label class="btn btn-outline-secondary btn-sm fw-semibold py-2" for="wc-method-card">
                  <i class="bi bi-credit-card-2-front me-1"></i>Tarjeta
                </label>
                <input type="radio" class="btn-check" name="wc-method" id="wc-method-bizum" value="bizum" />
                <label class="btn btn-outline-secondary btn-sm fw-semibold py-2" for="wc-method-bizum">
                  <i class="bi bi-phone me-1"></i>Bizum
                </label>
              </div>

              <!-- Bloque Tarjeta (estilo Stripe Elements) -->
              <div id="wc-card-section">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label for="wc-card-number" class="form-label small fw-semibold mb-0">Datos de la tarjeta</label>
                  <button type="button" id="wc-fill-test-card" class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size: 0.75rem;">
                    <i class="bi bi-magic me-1"></i>Usar tarjeta de prueba
                  </button>
                </div>

                <div class="stripe-input-group mb-3">
                  <div class="position-relative">
                    <input
                      type="text"
                      id="wc-card-number"
                      class="form-control stripe-input stripe-input-top font-mono-tabular pe-5"
                      placeholder="1234 5678 9012 3456"
                      inputmode="numeric"
                      maxlength="19"
                      autocomplete="cc-number"
                    />
                    <span id="wc-card-brand" class="stripe-card-brand badge bg-light text-secondary border">CARD</span>
                  </div>
                  <div class="row g-0">
                    <div class="col-6">
                      <input
                        type="text"
                        id="wc-card-expiry"
                        class="form-control stripe-input stripe-input-bl font-mono-tabular"
                        placeholder="MM / AA"
                        inputmode="numeric"
                        maxlength="7"
                        autocomplete="cc-exp"
                      />
                    </div>
                    <div class="col-6">
                      <input
                        type="text"
                        id="wc-card-cvc"
                        class="form-control stripe-input stripe-input-br font-mono-tabular"
                        placeholder="CVC"
                        inputmode="numeric"
                        maxlength="4"
                        autocomplete="cc-csc"
                      />
                    </div>
                  </div>
                </div>

                <div class="mb-3">
                  <label for="wc-card-holder" class="form-label small fw-semibold mb-1">Titular de la tarjeta</label>
                  <input
                    type="text"
                    id="wc-card-holder"
                    class="form-control stripe-input"
                    placeholder="Nombre y apellidos"
                    autocomplete="cc-name"
                  />
                </div>
              </div>

              <!-- Bloque Bizum -->
              <div id="wc-bizum-section" class="d-none">
                <div class="mb-3">
                  <label for="wc-bizum-phone" class="form-label small fw-semibold mb-1">Teléfono asociado a Bizum</label>
                  <div class="input-group">
                    <span class="input-group-text bg-light font-mono-tabular small">+34</span>
                    <input
                      type="tel"
                      id="wc-bizum-phone"
                      class="form-control font-mono-tabular"
                      placeholder="600 123 456"
                      maxlength="11"
                    />
                  </div>
                  <div class="form-text">Recibirás la confirmación instantánea en tu app bancaria.</div>
                </div>
              </div>

              <!-- Bloque Retirada IBAN -->
              <div id="wc-iban-section" class="d-none">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label for="wc-iban-input" class="form-label small fw-semibold mb-0">IBAN de destino (SEPA)</label>
                  <button type="button" id="wc-fill-test-iban" class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size: 0.75rem;">
                    <i class="bi bi-magic me-1"></i>Usar IBAN de prueba
                  </button>
                </div>
                <input
                  type="text"
                  id="wc-iban-input"
                  class="form-control stripe-input font-mono-tabular text-uppercase mb-3"
                  placeholder="ES91 2100 0418 4502 0005 1332"
                  maxlength="29"
                />
                <div class="mb-3">
                  <label for="wc-iban-holder" class="form-label small fw-semibold mb-1">Titular de la cuenta</label>
                  <input
                    type="text"
                    id="wc-iban-holder"
                    class="form-control stripe-input"
                    placeholder="Nombre completo"
                  />
                </div>
              </div>

              <!-- Mensaje de error de validación -->
              <div id="wc-error-box" class="alert alert-danger py-2 px-3 small d-none mb-3" role="alert"></div>

              <button type="submit" id="wc-submit-btn" class="btn btn-stripe w-100 py-2 fw-bold">
                <i class="bi bi-lock-fill me-1"></i><span id="wc-submit-label">Pagar 0,00 €</span>
              </button>

              <div class="text-center text-secondary mt-3" style="font-size: 0.72rem;">
                <i class="bi bi-shield-check text-success me-1"></i>
                Pago cifrado SSL · Protegido por FlashBid Pay.
              </div>
            </form>

            <!-- Estado procesando / éxito -->
            <div id="wc-processing-view" class="d-none text-center py-4">
              <div id="wc-spinner-wrap">
                <div class="spinner-border text-primary-brand mb-3" style="width: 2.75rem; height: 2.75rem;" role="status"></div>
                <div class="fw-bold mb-1" id="wc-processing-title">Procesando pago seguro...</div>
                <div class="small text-secondary" id="wc-processing-sub">Validando operación con la entidad bancaria</div>
              </div>
              <div id="wc-success-wrap" class="d-none">
                <div class="text-success mb-2" style="font-size: 3rem; line-height: 1;">
                  <i class="bi bi-check-circle-fill"></i>
                </div>
                <div class="fw-bold fs-5 mb-1" id="wc-success-title">¡Operación completada!</div>
                <div class="small text-secondary" id="wc-success-sub">Tu cartera FlashBid se ha actualizado.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,document.body.appendChild(t.firstElementChild),document.getElementById(L)}function le(e){return e.replace(/\D/g,"").slice(0,16).replace(/(\d{4})(?=\d)/g,"$1 ")}function oe(e){return/^4/.test(e)?{label:"VISA",cls:"bg-primary text-white border-0"}:/^5[1-5]/.test(e)||/^2[2-7]/.test(e)?{label:"MASTERCARD",cls:"bg-danger text-white border-0"}:/^3[47]/.test(e)?{label:"AMEX",cls:"bg-info text-dark border-0"}:{label:"CARD",cls:"bg-light text-secondary border"}}function se(e){const t=e.replace(/\D/g,"").slice(0,4);return t.length>=3?`${t.slice(0,2)} / ${t.slice(2)}`:t}function ce(e){return e.replace(/[^a-zA-Z0-9]/g,"").toUpperCase().slice(0,24).replace(/(.{4})(?=.)/g,"$1 ")}function c(e){const t=document.getElementById("wc-error-box");t&&(e?(t.textContent=e,t.classList.remove("d-none")):(t.classList.add("d-none"),t.textContent=""))}function U(e){return new Promise(t=>setTimeout(t,e))}let C=null,V="deposit",y=null,$=!1;function de(e){var g,k,M;if($)return;$=!0;const t=e.querySelector("#wc-card-number"),l=e.querySelector("#wc-card-brand"),r=e.querySelector("#wc-card-expiry"),a=e.querySelector("#wc-card-cvc"),i=e.querySelector("#wc-iban-input"),s=e.querySelector("#wc-bizum-phone");t==null||t.addEventListener("input",()=>{t.value=le(t.value);const o=t.value.replace(/\D/g,""),d=oe(o);l.textContent=d.label,l.className=`stripe-card-brand badge ${d.cls}`}),r==null||r.addEventListener("input",()=>{r.value=se(r.value)}),a==null||a.addEventListener("input",()=>{a.value=a.value.replace(/\D/g,"").slice(0,4)}),i==null||i.addEventListener("input",()=>{i.value=ce(i.value)}),s==null||s.addEventListener("input",()=>{const o=s.value.replace(/\D/g,"").slice(0,9);s.value=o.replace(/(\d{3})(?=\d)/g,"$1 ")}),e.querySelectorAll('input[name="wc-method"]').forEach(o=>{o.addEventListener("change",()=>{c("");const d=o.value==="card";e.querySelector("#wc-card-section").classList.toggle("d-none",!d),e.querySelector("#wc-bizum-section").classList.toggle("d-none",d)})}),(g=e.querySelector("#wc-fill-test-card"))==null||g.addEventListener("click",()=>{t.value="4242 4242 4242 4242",t.dispatchEvent(new Event("input")),r.value="12 / 29",a.value="424";const o=e.querySelector("#wc-card-holder");o&&!o.value.trim()&&(o.value="Usuario FlashBid"),c("")}),(k=e.querySelector("#wc-fill-test-iban"))==null||k.addEventListener("click",()=>{i.value="ES91 2100 0418 4502 0005 1332";const o=e.querySelector("#wc-iban-holder");o&&!o.value.trim()&&(o.value="Usuario FlashBid"),c("")}),(M=e.querySelector("#wc-form"))==null||M.addEventListener("submit",async o=>{var N;if(o.preventDefault(),c(""),V==="deposit"){if((((N=e.querySelector('input[name="wc-method"]:checked'))==null?void 0:N.value)||"card")==="card"){if(t.value.replace(/\D/g,"").length<15){c("Introduce un número de tarjeta válido (16 dígitos).");return}const z=r.value.match(/^(\d{2})\s*\/\s*(\d{2})$/);if(!z){c("Introduce una fecha de caducidad válida (MM / AA).");return}const R=Number(z[1]);if(R<1||R>12){c("El mes de caducidad debe estar entre 01 y 12.");return}if(a.value.trim().length<3){c("Introduce un código CVC de 3 o 4 dígitos.");return}if(!e.querySelector("#wc-card-holder").value.trim()){c("Introduce el nombre del titular de la tarjeta.");return}}else if(s.value.replace(/\D/g,"").length!==9){c("Introduce un número de teléfono móvil válido de 9 dígitos.");return}}else{const v=i.value.replace(/\s+/g,"");if(!/^[A-Z]{2}\d{2}[A-Z0-9]{12,20}$/.test(v)){c("Introduce un IBAN válido (ej. ES91 2100 0418 4502 0005 1332).");return}if(!e.querySelector("#wc-iban-holder").value.trim()){c("Introduce el titular de la cuenta bancaria.");return}}const d=e.querySelector("#wc-form"),T=e.querySelector("#wc-processing-view"),D=e.querySelector("#wc-spinner-wrap"),P=e.querySelector("#wc-success-wrap"),x=e.querySelector("#wc-btn-close");d.classList.add("d-none"),T.classList.remove("d-none"),D.classList.remove("d-none"),P.classList.add("d-none"),x&&(x.disabled=!0);try{await U(850),typeof C=="function"&&await C(),D.classList.add("d-none"),P.classList.remove("d-none"),await U(750),y==null||y.hide()}catch(v){T.classList.add("d-none"),d.classList.remove("d-none"),c((v==null?void 0:v.message)||"No se pudo completar la operación.")}finally{x&&(x.disabled=!1)}})}function Z({mode:e,amount:t,holderName:l="",onConfirm:r}){const a=ie();de(a),V=e,C=r;const i=e==="deposit",s=f(t);a.querySelector("#wc-form").reset(),a.querySelector("#wc-form").classList.remove("d-none"),a.querySelector("#wc-processing-view").classList.add("d-none"),c(""),a.querySelector("#walletCheckoutTitle").textContent=i?"Ingresar saldo":"Retirar saldo",a.querySelector("#wc-subtitle").textContent=i?"Recarga inmediata en tu cartera FlashBid":"Transferencia bancaria SEPA desde tu cartera",a.querySelector("#wc-amount-display").textContent=s,a.querySelector("#wc-submit-label").textContent=i?`Pagar ${s}`:`Transferir ${s}`,a.querySelector("#wc-processing-title").textContent=i?"Procesando pago seguro...":"Tramitando transferencia SEPA...",a.querySelector("#wc-success-title").textContent=i?"¡Pago aprobado!":"¡Retirada confirmada!",a.querySelector("#wc-method-tabs").classList.toggle("d-none",!i),a.querySelector("#wc-card-section").classList.toggle("d-none",!i),a.querySelector("#wc-bizum-section").classList.add("d-none"),a.querySelector("#wc-iban-section").classList.toggle("d-none",i);const g=a.querySelector("#wc-card-brand");g.textContent="CARD",g.className="stripe-card-brand badge bg-light text-secondary border",l&&(a.querySelector("#wc-card-holder").value=l,a.querySelector("#wc-iban-holder").value=l),y=re.getOrCreateInstance(a),y.show()}let n=null,m=null,u=null,B=null,p=null;function _(){document.getElementById("app-header").innerHTML=Q({activePage:"profile"}),Y({activePage:"profile",onAuthChange:()=>{q()}})}_();document.getElementById("app-footer").innerHTML=X();async function q(){var l;const e=document.getElementById("profile-status-box"),t=document.getElementById("profile-content");if(!w.isLoggedIn||!((l=w.user)!=null&&l.id)){t.classList.add("d-none"),ae(e,{icon:"bi-person-lock",title:"Inicia sesión para ver tu perfil",message:"Necesitas una cuenta activa para gestionar tu saldo y tus datos."});return}try{n=await I.getById(w.user.id),e.classList.add("d-none"),t.classList.remove("d-none"),E(n),ue(n.id)}catch(r){t.classList.add("d-none"),ne(e,{title:"No se pudo cargar tu perfil",message:r.message,onRetry:q}),h("Error al cargar perfil",r.message)}}function ue(e){m&&(m.deactivate(),m=null),m=te.subscribeToWallet(e,t=>{n&&(n={...n,balance:t.balance,reservedBalance:t.reservedBalance},document.getElementById("wallet-balance").textContent=f(Number(t.balance??0)),document.getElementById("wallet-reserved").textContent=f(Number(t.reservedBalance??0)),t.reason==="OUTBID_REFUND"?ee("Te han superado en una subasta: saldo devuelto a disponible"):t.reason==="AUCTION_SOLD"&&S("¡Subasta vendida! Ingreso añadido a tu saldo"))}),window.addEventListener("beforeunload",()=>{m==null||m.deactivate()})}function A(e){const t=p||B,l=(e||"U").charAt(0).toUpperCase();["profile-avatar-box","profile-avatar-preview"].forEach(i=>{const s=document.getElementById(i);s&&(t?s.innerHTML=`<img src="${t}" alt="${e}" class="rounded-circle w-100 h-100" style="object-fit: cover;" />`:s.textContent=l)});const r=document.getElementById("btn-remove-avatar"),a=document.getElementById("profile-avatar-hint");if(r&&r.classList.toggle("d-none",!t),a)if(u){const i=Math.max(1,Math.round(u.size/1024));a.textContent=`Nueva imagen: ${u.name} (${i} KB) — pulsa Guardar cambios`}else B?a.textContent="Foto de perfil actual · Sube otra imagen para cambiarla":a.textContent="JPG, PNG, WEBP o GIF · Máximo 5 MB"}function K(e=null){p&&(URL.revokeObjectURL(p),p=null),u=null,B=e||null;const t=document.getElementById("profile-avatar-file");t&&(t.value="")}function E(e){K(e.avatarUrl||null),A(e.username),document.getElementById("profile-username-title").textContent=`@${e.username}`,document.getElementById("profile-role-badge").textContent=e.role||"USER",document.getElementById("profile-email-text").textContent=e.email||"",document.getElementById("profile-created-text").textContent=e.createdAt?`Miembro desde ${new Date(e.createdAt).toLocaleDateString("es-ES")}`:"",document.getElementById("wallet-balance").textContent=f(Number(e.balance??0)),document.getElementById("wallet-reserved").textContent=f(Number(e.reservedBalance??0)),document.getElementById("profile-username").value=e.username||"",document.getElementById("profile-email").value=e.email||"",document.getElementById("profile-bio").value=e.bio||"",document.getElementById("profile-password").value=""}document.querySelectorAll("[data-wallet-preset]").forEach(e=>{e.addEventListener("click",()=>{document.getElementById("wallet-amount-input").value=e.dataset.walletPreset})});var j;(j=document.getElementById("btn-wallet-deposit"))==null||j.addEventListener("click",()=>{if(!n)return;const e=Number(document.getElementById("wallet-amount-input").value);if(!e||e<=0){h("Importe no válido","Introduce una cantidad mayor que 0 €.");return}Z({mode:"deposit",amount:e,holderName:n.username||"",onConfirm:async()=>{n=await I.deposit(n.id,e),E(n),S(`Has ingresado ${f(e)} en tu saldo`)}})});var H;(H=document.getElementById("btn-wallet-withdraw"))==null||H.addEventListener("click",()=>{if(!n)return;const e=Number(document.getElementById("wallet-amount-input").value);if(!e||e<=0){h("Importe no válido","Introduce una cantidad mayor que 0 €.");return}Z({mode:"withdraw",amount:e,holderName:n.username||"",onConfirm:async()=>{n=await I.withdraw(n.id,e),E(n),S(`Has retirado ${f(e)} de tu saldo`)}})});const b=document.getElementById("profile-avatar-file");var F;(F=document.getElementById("btn-select-avatar"))==null||F.addEventListener("click",()=>{b==null||b.click()});b==null||b.addEventListener("change",e=>{var l;const t=(l=e.target.files)==null?void 0:l[0];if(t){try{G.validateImage(t)}catch(r){h("Imagen no válida",r.message),b.value="";return}p&&URL.revokeObjectURL(p),u=t,p=URL.createObjectURL(t),A(n==null?void 0:n.username)}});var O;(O=document.getElementById("btn-remove-avatar"))==null||O.addEventListener("click",()=>{K(null),A(n==null?void 0:n.username)});var W;(W=document.getElementById("profile-edit-form"))==null||W.addEventListener("submit",async e=>{if(e.preventDefault(),!n)return;const t=e.target.querySelector('button[type="submit"]'),l=t?t.innerHTML:"";try{t&&(t.disabled=!0,t.innerHTML=u?'<span class="spinner-border spinner-border-sm me-2" role="status"></span>Subiendo foto...':'<span class="spinner-border spinner-border-sm me-2" role="status"></span>Guardando...');let r=B;u&&(r=(await G.uploadImage(u)).url);const a={username:document.getElementById("profile-username").value.trim(),email:document.getElementById("profile-email").value.trim(),bio:document.getElementById("profile-bio").value.trim()||null,avatarUrl:r||null,password:document.getElementById("profile-password").value||null};n=await I.updateProfile(n.id,a),w.setSession({token:w.token,user:{id:n.id,username:n.username,email:n.email,role:n.role}}),_(),E(n),S("Perfil actualizado correctamente")}catch(r){h("No se pudo actualizar el perfil",r.message)}finally{t&&(t.disabled=!1,t.innerHTML=l)}});q();
