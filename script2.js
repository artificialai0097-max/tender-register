
(function(){function refresh(){try{if(typeof window.renderMasterControlCentre==="function")window.renderMasterControlCentre()}catch(e){}}["tenderSaved","tenderUpdated","tenderDeleted","dataChanged"].forEach(function(e){document.addEventListener(e,refresh)});window.addEventListener("storage",refresh);})();
