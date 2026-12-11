
(function(){
  function install(){
    if(document.getElementById("cosmic-v56-runtime-style")) return;
    const s=document.createElement("style");
    s.id="cosmic-v56-runtime-style";
    s.textContent=`
      body.theme-cosmic .selected-row,
      body.theme-cosmic .active-row,
      body.theme-cosmic .highlight-row,
      body.theme-cosmic .row-selected,
      body.theme-cosmic .cell-highlight{
        background:transparent!important;
        box-shadow:none!important;
        outline:none!important;
      }
      body.theme-cosmic table tbody tr.selected td,
      body.theme-cosmic table tbody tr.active td,
      body.theme-cosmic table tbody tr.highlight td,
      body.theme-cosmic table tbody tr.is-selected td{
        background:rgba(7,15,34,.92)!important;
        box-shadow:none!important;
      }
    `;
    document.head.appendChild(s);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",install,{once:true});
  else install();
})();
