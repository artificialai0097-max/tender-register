
(function(){
  function apply(){
    if(document.getElementById("cosmic-runtime-style-v55"))return;
    const s=document.createElement("style");
    s.id="cosmic-runtime-style-v55";
    s.textContent=`
body.theme-cosmic table,
body.theme-cosmic .dashboard-table,
body.theme-cosmic .tender-register-table,
body.theme-cosmic .ageing-table{background:rgba(5,12,29,.96)!important;color:#edf4ff!important}
body.theme-cosmic table th,
body.theme-cosmic .dashboard-table th,
body.theme-cosmic .tender-register-table th{background:#0b142b!important;color:#fff!important}
body.theme-cosmic table td,
body.theme-cosmic .dashboard-table td,
body.theme-cosmic .tender-register-table td,
body.theme-cosmic .ageing-table td{background:rgba(7,15,34,.92)!important;color:#eaf2ff!important;border-bottom-color:rgba(139,174,255,.16)!important;text-shadow:none!important}
body.theme-cosmic table tbody tr:nth-child(even) td{background:rgba(10,20,43,.96)!important}
body.theme-cosmic table tbody tr:hover td{background:rgba(54,84,155,.28)!important;color:#fff!important}
body.theme-cosmic .project-group-row td{background:rgba(7,15,34,.98)!important;color:#e7efff!important}
body.theme-cosmic .project-group-title{color:#e7efff!important}
body.theme-cosmic .muted,body.theme-cosmic .asof-note,body.theme-cosmic .last-updated-badge{color:#b8c7e0!important}
body.theme-cosmic .metric,body.theme-cosmic .card,body.theme-cosmic .panel,body.theme-cosmic .tablewrap{color:#edf4ff!important}
body.theme-cosmic .metric b{color:#fff!important}
`;
    document.head.appendChild(s);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply,{once:true});else apply();
})();
