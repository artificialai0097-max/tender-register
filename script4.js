
(function(){
  function mount(){
    const host=document.getElementById("secureHeaderActions");
    if(!host || !window.TenderRegisterSecure || !window.TenderRegisterSecure.isUnlocked()) return;
    host.innerHTML="";
    host.classList.add("is-unlocked");
    const cp=document.createElement("button");
    cp.id="secureChangePasswordButton";
    cp.className="topbtn";
    cp.type="button";
    cp.textContent="⚙ Change Password";
    cp.title="Change Tender Register password";
    cp.onclick=()=>window.TenderRegisterSecure.changePassword();
    const ar=document.createElement("button");
    ar.id="secureRecoverySetupButton";
    ar.className="topbtn";
    ar.type="button";
    ar.textContent="🔑 Recovery Questions";
    ar.title="Create or replace the three password-recovery questions";
    ar.onclick=()=>window.TenderRegisterSecure.setupRecovery();
    const b=document.createElement("button");
    b.id="secureAppLockButton";
    b.className="topbtn";
    b.type="button";
    b.textContent="🔒 Lock";
    b.title="Lock Tender Register";
    b.onclick=()=>window.TenderRegisterSecure.lock();
    host.append(cp,ar,b);
  }
  function unmount(){
    const host=document.getElementById("secureHeaderActions");
    if(host){host.innerHTML="";host.classList.remove("is-unlocked");host.style.display="none";}
  }
  document.addEventListener("secureLoginComplete",mount);
  document.addEventListener("secureLoginLocked",unmount);
  document.addEventListener("DOMContentLoaded",()=>setTimeout(mount,50));
})();
