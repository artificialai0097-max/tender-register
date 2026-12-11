
(function(){
  function install(){
    if(document.getElementById("cosmic-v57-runtime-style")) return;
    const s=document.createElement("style");
    s.id="cosmic-v57-runtime-style";
    s.textContent=`
      body.theme-cosmic .login-card *,
      body.theme-cosmic .auth-card *,
      body.theme-cosmic .security-card *,
      body.theme-cosmic .login-modal *,
      body.theme-cosmic .auth-modal *{text-shadow:none!important}
      body.theme-cosmic .login-card h1,
      body.theme-cosmic .login-card h2,
      body.theme-cosmic .auth-card h1,
      body.theme-cosmic .auth-card h2,
      body.theme-cosmic .security-card h1,
      body.theme-cosmic .security-card h2{color:#172033!important}
      body.theme-cosmic .login-card label,
      body.theme-cosmic .auth-card label,
      body.theme-cosmic .security-card label{color:#334155!important}
      body.theme-cosmic .login-card p,
      body.theme-cosmic .auth-card p,
      body.theme-cosmic .security-card p,
      body.theme-cosmic .login-card small,
      body.theme-cosmic .auth-card small,
      body.theme-cosmic .security-card small{color:#64748b!important}
      body.theme-cosmic .login-card input,
      body.theme-cosmic .auth-card input,
      body.theme-cosmic .security-card input{color:#172033!important;background:#fff!important;border-color:#cbd5e1!important}
      body.theme-cosmic table tbody tr:hover td,
      body.theme-cosmic table tbody tr.selected td,
      body.theme-cosmic table tbody tr.active td,
      body.theme-cosmic table tbody tr.highlight td,
      body.theme-cosmic table tbody tr.is-selected td{background:rgba(7,15,34,.92)!important;box-shadow:none!important}
    `;
    document.head.appendChild(s);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",install,{once:true});
  else install();
})();
