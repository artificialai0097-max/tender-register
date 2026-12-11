
(function(){
  function install(){
    if(document.getElementById("cosmic-v58-runtime-style")) return;
    const s=document.createElement("style");
    s.id="cosmic-v58-runtime-style";
    s.textContent=`
      body.theme-cosmic #secureLoginCard{background:linear-gradient(145deg,#fff,#f7faff)!important;color:#182230!important}
      body.theme-cosmic #secureLoginCard h1{color:#172033!important}
      body.theme-cosmic #secureLoginCard label{color:#334155!important}
      body.theme-cosmic #secureLoginCard p,
      body.theme-cosmic #secureLoginCard #secureLoginInfo,
      body.theme-cosmic #secureLoginCard .secure-recovery-question-help{color:#64748b!important}
      body.theme-cosmic #secureLoginCard input,
      body.theme-cosmic #secureLoginCard select,
      body.theme-cosmic #secureLoginCard textarea{background:#fff!important;color:#172033!important;border-color:#cbd5e1!important}
      body.theme-cosmic .security-bidder-block,
      body.theme-cosmic .security-record,
      body.theme-cosmic .security-accordion{background:linear-gradient(145deg,rgba(8,20,45,.97),rgba(3,11,28,.96))!important;color:#edf4ff!important}
      body.theme-cosmic .security-accordion summary{background:rgba(7,18,41,.94)!important;color:#edf4ff!important}
      body.theme-cosmic .month-grid{background:#061127!important}
      body.theme-cosmic .weekday{background:#09152d!important;color:#fff!important}
      body.theme-cosmic .cal-day{background:rgba(4,12,29,.96)!important;color:#eaf2ff!important}
      body.theme-cosmic table tbody tr:hover td,
      body.theme-cosmic table tbody tr.selected td,
      body.theme-cosmic table tbody tr.active td,
      body.theme-cosmic table tbody tr.highlight td{background:inherit!important;box-shadow:none!important}
    `;
    document.head.appendChild(s);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
})();
