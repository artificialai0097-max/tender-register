
(function(){
  let last="";
  setInterval(function(){
    if(!window.TenderRegisterSecure || !window.TenderRegisterSecure.isUnlocked())return;
    try{
      const now=localStorage.getItem(APP_KEY)||"[]";
      if(now!==last){
        last=now;
        document.dispatchEvent(new Event("dataChanged"));
      }
    }catch(e){}
  },1000);
})();
