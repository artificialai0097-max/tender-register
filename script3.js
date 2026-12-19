
/* Tender Register v138: non-blocking login + Reliability backup recovery */
(function(){
  "use strict";
  const AUTH_KEY="TR_SECURE_AUTH_V2";
  const DATA_KEY="TR_SECURE_DATA_V2";
  const MANUAL_RESTORE_KEY="TR_MANUAL_RESTORE_AUTHORITATIVE_V1";
  const APP_KEY="tender-register-v5";
  const LOCK_MINUTES=15;
  let sessionKey=null, lastActivity=Date.now(), busy=false;

  function b64(buf){
    const bytes=new Uint8Array(buf); let str="";
    for(let i=0;i<bytes.length;i++) str+=String.fromCharCode(bytes[i]);
    return btoa(str);
  }
  function ub64(str){
    const bin=atob(str), out=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) out[i]=bin.charCodeAt(i);
    return out;
  }
  function rand(n){ return crypto.getRandomValues(new Uint8Array(n)); }
  function hasCrypto(){ return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues); }
  function getAuth(){ try{return JSON.parse(localStorage.getItem(AUTH_KEY)||"null")}catch(e){return null} }
  function showError(msg){
    const e=document.getElementById("secureLoginError");
    if(e){e.textContent=msg;e.style.display="block";}
  }
  function hideError(){
    const e=document.getElementById("secureLoginError");
    if(e){e.style.display="none";e.textContent="";}
  }
  function setBusy(flag,text){
    busy=flag;
    const b=document.getElementById("secureLoginPrimary");
    if(b){b.disabled=flag;b.style.opacity=flag?".65":"1";b.textContent=text||(getAuth()?"Login":"Create Secure Account");}
  }
  function safeAppData(){
    const sources=[];
    const add=(x)=>{if(Array.isArray(x)) x.forEach(v=>{if(v && typeof v==="object") sources.push(v)})};
    const read=(key)=>{
      try{const raw=localStorage.getItem(key); if(raw){const parsed=JSON.parse(raw); add(parsed)}}catch(e){}
    };
    read(APP_KEY);
    read("tender-register-v4");
    read("tender-register-backup-v4");
    try{if(typeof tenders!=="undefined") add(tenders)}catch(e){}
    try{if(Array.isArray(window.tenders)) add(window.tenders)}catch(e){}
    try{if(Array.isArray(window.EMBEDDED_TENDERS)) add(window.EMBEDDED_TENDERS)}catch(e){}
    // De-duplicate safely. Never let an older embedded/legacy copy overwrite
    // newer tender fields, nested stage data, bidders, items or audit history.
    return window.mergeTenderListsSafe(sources,[]).map(x=>{try{window.recoverNITDatesFromAudit(x)}catch(e){}return x});
  }
  function storageAvailable(){
    try{const k="__tr_test__";localStorage.setItem(k,"1");localStorage.removeItem(k);return true}catch(e){return false}
  }

  async function derive(password,salt){
    if(!hasCrypto()) throw new Error("WEBCRYPTO_UNAVAILABLE");
    const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits","deriveKey"]);
    return crypto.subtle.deriveKey(
      {name:"PBKDF2",salt:salt,iterations:250000,hash:"SHA-256"},
      base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]
    );
  }
  async function verifier(password,salt){
    const key=await derive(password,salt);
    const probe=await crypto.subtle.encrypt({name:"AES-GCM",iv:new Uint8Array(12)},key,new TextEncoder().encode("TenderRegisterVerifier"));
    return b64(probe);
  }
  async function encrypt(obj,password,salt){
    const key=await derive(password,salt), iv=rand(12);
    const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,new TextEncoder().encode(JSON.stringify(obj)));
    return {v:2,salt:b64(salt),iv:b64(iv),ct:b64(ct)};
  }
  async function decrypt(blob,password){
    const salt=ub64(blob.salt),iv=ub64(blob.iv),key=await derive(password,salt);
    const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:iv},key,ub64(blob.ct));
    return JSON.parse(new TextDecoder().decode(raw));
  }
  function saveManualRestoreAuthoritative(){
    try{
      const payload={v:1,updatedAt:Date.now(),tenders:(Array.isArray(tenders)?tenders:[]).map(x=>ensure({...x})),
        externalEMDRegister:Array.isArray(externalEMDRegister)?externalEMDRegister.map(x=>({...x})):[],
        externalPBGRegister:Array.isArray(externalPBGRegister)?externalPBGRegister.map(x=>({...x})):[],
        todos:Array.isArray(todos)?todos.map(x=>({...x})):[]};
      localStorage.setItem(MANUAL_RESTORE_KEY,JSON.stringify(payload));
      return true;
    }catch(e){ console.error("Manual restore snapshot save failed",e); return false; }
  }
  function loadManualRestoreAuthoritative(){
    try{
      const raw=localStorage.getItem(MANUAL_RESTORE_KEY);
      if(!raw)return false;
      const d=JSON.parse(raw);
      if(!d || !Array.isArray(d.tenders) || !d.tenders.length)return false;
      tenders=normaliseTenderData(d.tenders.map(x=>ensure({...x})));
      if(Array.isArray(d.externalEMDRegister)) externalEMDRegister=d.externalEMDRegister.map(x=>({...x}));
      if(Array.isArray(d.externalPBGRegister)) externalPBGRegister=d.externalPBGRegister.map(x=>({...x}));
      if(Array.isArray(d.todos)) todos=d.todos.map(x=>({...x}));
      tenders.forEach(recoverNITDatesFromAudit);
      try{localStorage.setItem(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}
      return true;
    }catch(e){ console.warn("Manual restore authoritative load skipped",e); return false; }
  }

  function restoreAppData(data){
    const list=Array.isArray(data)?data:(data&&Array.isArray(data.tenders)?data.tenders:[]);
    try{localStorage.setItem(APP_KEY,JSON.stringify(list))}catch(e){}
    try{window.tenders=list.map(x=>x)}catch(e){}
    try{if(typeof loadLocal==="function")loadLocal()}catch(e){}
    try{if(typeof render==="function")render()}catch(e){}
    return list;
  }

  async function persistEncrypted(){
    if(!sessionKey)return;
    const a=getAuth();
    if(!a)return;
    // CRITICAL PERSISTENCE RULE: encrypt ONLY the current live register.
    // Never merge embedded HTML seed / legacy copies here. A manual Restore may
    // legitimately contain records whose updatedAt is older than the HTML seed,
    // and merging them could silently resurrect the old embedded version after Lock/Login.
    const current=Array.isArray(tenders) ? tenders.map(x=>ensure({...x})) : [];
    const salt=ub64(a.salt);
    const blob=await encrypt({tenders:current,savedAt:Date.now()},sessionKey,salt);
    localStorage.setItem(DATA_KEY,JSON.stringify(blob));
    // Keep the security-question recovery copy synchronized with the latest tender data.
    try{
      const sq=getSecurityQuestions(), secret=await unwrapSecurityQuestionSecret(sessionKey);
      if(sq && secret){
        const qBlob=await encrypt({tenders:safeAppData(),userId:a.userId||"",updatedAt:Date.now()},secret,rand(32));
        localStorage.setItem(SECURITY_Q_DATA_KEY,JSON.stringify(qBlob));
      }
    }catch(e){console.warn("Security-question recovery copy refresh skipped",e)}
    // Keep an independently encrypted legacy recovery copy synchronized without storing the recovery code in plaintext.
    try{
      if(getRecovery()){
        const recoveryCode=await unwrapRecoveryCode(sessionKey);
        if(recoveryCode) await createRecoveryRecord(recoveryCode,safeAppData(),sessionKey);
      }
    }catch(e){console.warn("Recovery copy refresh skipped",e)}
    // Keep legacy backup intact as a recovery source.
  }

  const RECOVERY_KEY="TR_SECURE_RECOVERY_V1";
  const RECOVERY_DATA_KEY="TR_SECURE_RECOVERY_DATA_V1";
  const RECOVERY_WRAP_KEY="TR_SECURE_RECOVERY_WRAP_V1";
  const SECURITY_Q_KEY="TR_SECURE_SECURITY_Q_V1";
  const SECURITY_Q_DATA_KEY="TR_SECURE_SECURITY_Q_DATA_V1";
  const SECURITY_Q_WRAP_KEY="TR_SECURE_SECURITY_Q_WRAP_V1";
  function getRecovery(){ try{return JSON.parse(localStorage.getItem(RECOVERY_KEY)||"null")}catch(e){return null} }
  function getSecurityQuestions(){ try{return JSON.parse(localStorage.getItem(SECURITY_Q_KEY)||"null")}catch(e){return null} }
  function normalizeRecoveryAnswer(v){ return String(v||"").trim().replace(/\s+/g," ").toLocaleLowerCase(); }
  function recoveryQuestionSecret(answers){
    return answers.map(normalizeRecoveryAnswer).join("\u001f") + "|TenderRegister-SecurityQuestions-v1";
  }
  function securityQuestionInputs(){
    return [1,2,3].map(i=>({
      question:String(document.getElementById("secureQ"+i)?.value||"").trim(),
      answer:String(document.getElementById("secureA"+i)?.value||"").trim()
    }));
  }
  async function wrapSecurityQuestionSecret(secret,password){
    if(!password)return;
    const salt=rand(32);
    const blob=await encrypt({secret:secret,wrappedAt:Date.now()},password,salt);
    localStorage.setItem(SECURITY_Q_WRAP_KEY,JSON.stringify({v:1,salt:b64(salt),blob:blob}));
  }
  async function unwrapSecurityQuestionSecret(password){
    const w=(()=>{try{return JSON.parse(localStorage.getItem(SECURITY_Q_WRAP_KEY)||"null")}catch(e){return null}})();
    if(!w||!w.blob)return null;
    try{return (await decrypt(w.blob,password)).secret||null}catch(e){return null}
  }
  async function createSecurityQuestionsRecord(questions,tendersData,passwordForWrap){
    const qs=Array.isArray(questions)?questions:[];
    if(qs.length!==3 || qs.some(x=>!String(x.question||"").trim() || !String(x.answer||"").trim())) throw new Error("INVALID_SECURITY_QUESTIONS");
    const answers=qs.map(x=>x.answer);
    const secret=recoveryQuestionSecret(answers);
    const verifierSalt=rand(32), dataSalt=rand(32);
    const v=await verifier(secret,verifierSalt);
    const blob=await encrypt({tenders:Array.isArray(tendersData)?tendersData:[],userId:getAuth()?.userId||"",updatedAt:Date.now()},secret,dataSalt);
    localStorage.setItem(SECURITY_Q_KEY,JSON.stringify({v:1,questions:qs.map(x=>x.question),salt:b64(verifierSalt),verifier:v,dataSalt:b64(dataSalt),updatedAt:Date.now()}));
    localStorage.setItem(SECURITY_Q_DATA_KEY,JSON.stringify(blob));
    await wrapSecurityQuestionSecret(secret,passwordForWrap||sessionKey);
  }
  function randomRecoveryCode(){
    const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes=rand(20); let raw="";
    for(let i=0;i<bytes.length;i++) raw+=alphabet[bytes[i]%alphabet.length];
    return raw.match(/.{1,5}/g).join("-");
  }
  async function wrapRecoveryCode(code,password){
    const salt=rand(32);
    const blob=await encrypt({code:code,wrappedAt:Date.now()},password,salt);
    localStorage.setItem(RECOVERY_WRAP_KEY,JSON.stringify({v:1,salt:b64(salt),blob:blob}));
  }
  async function unwrapRecoveryCode(password){
    const w=(()=>{try{return JSON.parse(localStorage.getItem(RECOVERY_WRAP_KEY)||"null")}catch(e){return null}})();
    if(!w||!w.salt||!w.blob)return null;
    try{return (await decrypt(w.blob,password)).code||null}catch(e){return null}
  }
  async function createRecoveryRecord(code,tendersData,passwordForWrap){
    const normalized=code.trim().toUpperCase();
    const salt=rand(32), v=await verifier(normalized,salt);
    const blob=await encrypt({tenders:tendersData,userId:getAuth()?.userId||"",createdAt:Date.now()},normalized,salt);
    localStorage.setItem(RECOVERY_KEY,JSON.stringify({v:1,salt:b64(salt),verifier:v,createdAt:Date.now()}));
    localStorage.setItem(RECOVERY_DATA_KEY,JSON.stringify(blob));
    if(passwordForWrap) await wrapRecoveryCode(normalized,passwordForWrap);
  }

  async function setupRecovery(){
    if(!sessionKey){alert("Unlock the Tender Register first.");return}
    try{
      const current=getSecurityQuestions();
      const currentQuestions=Array.isArray(current?.questions)?current.questions:[
        "What was the name of your first school?",
        "What is your favourite colour?",
        "What was the name of your first job?"
      ];
      const q=[];
      for(let i=0;i<3;i++){
        const question=prompt("RECOVERY QUESTION "+(i+1)+" OF 3\n\nEnter the question you want the register to ask you.\n\nCurrent question: "+currentQuestions[i],currentQuestions[i]);
        if(question===null)return;
        const answer=prompt("ANSWER "+(i+1)+" OF 3\n\nQuestion: "+question+"\n\nEnter the answer. The answer is case-insensitive but spacing is normalized.");
        if(answer===null)return;
        q.push({question:String(question).trim(),answer:String(answer).trim()});
      }
      if(q.some(x=>!x.question||!x.answer)){alert("All three questions and answers are required. Nothing was changed.");return}
      if(new Set(q.map(x=>normalizeRecoveryAnswer(x.question))).size!==3){alert("Please use three different recovery questions. Nothing was changed.");return}
      await createSecurityQuestionsRecord(q,safeAppData(),sessionKey);
      // Keep the legacy recovery code available as a secondary emergency route.
      const code=randomRecoveryCode();
      await createRecoveryRecord(code,safeAppData(),sessionKey);
      alert("Recovery setup saved successfully.\n\nForgot Password will now ask all three questions.\n\nA new emergency Recovery Code was also generated; save it somewhere safe as a secondary recovery method.");
    }catch(e){console.error("Recovery setup failed",e);alert("Could not save the recovery questions. Your existing password and tender data remain unchanged.")}
  }

  async function recoverAccount(){
    if(busy)return;
    hideError();
    if(!storageAvailable()||!hasCrypto()){showError("Secure recovery is unavailable in this browser. Please use current Microsoft Edge or Chrome.");return}
    const sq=getSecurityQuestions();
    const panel=document.getElementById("secureRecoveryPanel"),form=document.getElementById("secureRecoveryQuestionsForm");
    const submit=document.getElementById("secureRecoverySubmit"),cancel=document.getElementById("secureRecoveryCancel"),box=document.getElementById("secureRecoveryPasswordBox");
    if(!panel||!form||!submit||!cancel||!box){showError("Recovery interface could not be loaded. Please reopen the Tender Register.");return}
    panel.style.display="block";box.style.display="none";
    if(sq&&Array.isArray(sq.questions)&&sq.questions.length===3&&localStorage.getItem(SECURITY_Q_DATA_KEY)){
      form.innerHTML=sq.questions.map((q,i)=>`<label style="display:block;margin:7px 0 3px;font-size:11px;font-weight:600">Question ${i+1}: ${dedicatedEsc(String(q||""))}</label><input id="secureRecoveryAnswer${i+1}" type="text" autocomplete="off">`).join("");
      submit.textContent="Verify Answers";submit.style.display="inline-block";cancel.style.display="inline-block";
      const cleanup=()=>{panel.style.display="none";form.innerHTML="";submit.style.display="none";cancel.style.display="none";box.style.display="none";};
      cancel.onclick=cleanup;
      submit.onclick=async()=>{
        if(busy)return;
        const answers=[1,2,3].map(i=>String(document.getElementById("secureRecoveryAnswer"+i)?.value||"").trim());
        if(answers.some(x=>!x)){showError("Please answer all three questions.");return}
        try{
          const secret=recoveryQuestionSecret(answers),meta= getSecurityQuestions();
          if(await verifier(secret,ub64(meta.salt))!==meta.verifier){showError("One or more recovery answers are incorrect. Nothing was changed.");return}
          const raw=localStorage.getItem(SECURITY_Q_DATA_KEY);if(!raw)throw new Error("NO_SECURITY_Q_DATA");
          const data=await decrypt(JSON.parse(raw),secret),list=Array.isArray(data?.tenders)?data.tenders:[];
          if(!list.length)throw new Error("NO_RECOVERED_TENDERS");
          form.dataset.verified="1";form.dataset.secret=secret;
          box.style.display="block";submit.style.display="none";
          document.getElementById("secureRecoveryNewPassword").focus();
        }catch(e){console.error(e);showError("Recovery verification failed. Check all three answers.")}
      };
      document.getElementById("secureRecoveryReset").onclick=async()=>{
        if(busy||form.dataset.verified!=="1")return;
        const next=document.getElementById("secureRecoveryNewPassword").value,again=document.getElementById("secureRecoveryNewPassword2").value;
        if(next.length<12){showError("New password must contain at least 12 characters.");return}
        if(next!==again){showError("Passwords do not match.");return}
        try{
          setBusy(true,"Resetting password…");
          const secret=form.dataset.secret, data=await decrypt(JSON.parse(localStorage.getItem(SECURITY_Q_DATA_KEY)),secret),list=Array.isArray(data?.tenders)?data.tenders:[];
          const a=getAuth(),newSalt=rand(32),newVerifier=await verifier(next,newSalt),newBlob=await encrypt({tenders:list,changedAt:Date.now(),recoveredAt:Date.now()},next,newSalt);
          if(!Array.isArray((await decrypt(newBlob,next))?.tenders))throw new Error("RESET_VERIFY_FAILED");
          const wrapSalt=rand(32),wrapBlob=await encrypt({secret:secret,wrappedAt:Date.now()},next,wrapSalt);
          const newAuth={v:2,userId:String(data?.userId||a?.userId||"").trim(),salt:b64(newSalt),verifier:newVerifier,createdAt:a?.createdAt||Date.now(),passwordChangedAt:Date.now(),recoveredAt:Date.now()};
          localStorage.setItem(DATA_KEY,JSON.stringify(newBlob));
          localStorage.setItem(AUTH_KEY,JSON.stringify(newAuth));
          localStorage.setItem(SECURITY_Q_WRAP_KEY,JSON.stringify({v:1,salt:b64(wrapSalt),blob:wrapBlob}));
          sessionKey=next;restoreAppData(list);setBusy(false,"Login");cleanup();
          alert("Password reset successful. Your tender data has been restored.");
          unlock();
        }catch(e){setBusy(false,"Login");console.error(e);showError("Password reset failed. No intentional reset was committed.")}
      };
      return;
    }
    // Legacy recovery-code fallback.
    const r=getRecovery();
    if(!r){showError("No recovery questions or legacy recovery code were found. Import an existing Tender Register backup to recover the data.");return}
    form.innerHTML='<label style="display:block;font-size:11px;font-weight:600;margin:7px 0 3px">Recovery Code</label><input id="secureLegacyRecoveryCode" type="text" autocomplete="off"><div class="muted" style="font-size:10px;margin-top:5px">Use the recovery code generated when the secure account was created.</div>';
    submit.textContent="Verify Recovery Code";submit.style.display="inline-block";cancel.style.display="inline-block";
    const cleanup=()=>{panel.style.display="none";form.innerHTML="";submit.style.display="none";cancel.style.display="none";box.style.display="none"};
    cancel.onclick=cleanup;
    submit.onclick=async()=>{
      const code=String(document.getElementById("secureLegacyRecoveryCode")?.value||"").trim().toUpperCase();
      if(!code){showError("Enter the Recovery Code.");return}
      try{
        if(await verifier(code,ub64(r.salt))!==r.verifier){showError("Invalid Recovery Code.");return}
        const raw=localStorage.getItem(RECOVERY_DATA_KEY);if(!raw)throw new Error("NO_RECOVERY_DATA");
        const data=await decrypt(JSON.parse(raw),code),list=Array.isArray(data?.tenders)?data.tenders:[];
        if(!list.length)throw new Error("NO_RECOVERED_TENDERS");
        form.dataset.legacy="1";form.dataset.code=code;box.style.display="block";submit.style.display="none";
      }catch(e){console.error(e);showError("Recovery code verification failed.")}
    };
    document.getElementById("secureRecoveryReset").onclick=async()=>{
      if(form.dataset.legacy!=="1")return;
      const next=document.getElementById("secureRecoveryNewPassword").value,again=document.getElementById("secureRecoveryNewPassword2").value;
      if(next.length<12){showError("New password must contain at least 12 characters.");return}
      if(next!==again){showError("Passwords do not match.");return}
      try{
        setBusy(true,"Resetting password…");
        const code=form.dataset.code,data=await decrypt(JSON.parse(localStorage.getItem(RECOVERY_DATA_KEY)),code),list=Array.isArray(data?.tenders)?data.tenders:[];
        const a=getAuth(),salt=rand(32),ver=await verifier(next,salt),blob=await encrypt({tenders:list,changedAt:Date.now(),recoveredAt:Date.now()},next,salt);
        await decrypt(blob,next);
        localStorage.setItem(DATA_KEY,JSON.stringify(blob));
        localStorage.setItem(AUTH_KEY,JSON.stringify({v:2,userId:String(data?.userId||a?.userId||"").trim(),salt:b64(salt),verifier:ver,createdAt:a?.createdAt||Date.now(),passwordChangedAt:Date.now(),recoveredAt:Date.now()}));
        sessionKey=next;restoreAppData(list);setBusy(false,"Login");cleanup();alert("Password reset successful. Your tender data has been restored.");unlock();
      }catch(e){setBusy(false,"Login");showError("Password reset failed. Your existing account was not intentionally changed.")}
    };
  }

  async function setup(){
    if(busy)return;
    hideError();
    if(!storageAvailable()){showError("Browser storage is blocked. Please allow local storage for this HTML file in Microsoft Edge.");return}
    if(!hasCrypto()){showError("Secure encryption is unavailable in this browser/file mode. Please open this HTML in the latest Microsoft Edge or Chrome with JavaScript and Web Crypto enabled.");return}
    const u=document.getElementById("secureSetupUser").value.trim();
    const p=document.getElementById("secureSetupPass").value;
    const p2=document.getElementById("secureSetupPass2").value;
    const recoveryQuestions=securityQuestionInputs();
    if(!u){showError("Please enter a User ID.");return}
    if(p.length<12){showError("Password must contain at least 12 characters.");return}
    if(p!==p2){showError("Passwords do not match.");return}
    if(recoveryQuestions.some(x=>!x.question||!x.answer)){showError("Please complete all three recovery questions and answers.");return}
    if(new Set(recoveryQuestions.map(x=>normalizeRecoveryAnswer(x.question))).size!==3){showError("Please use three different recovery questions.");return}
    setBusy(true,"Creating secure register…");
    try{
      const existing=safeAppData();
      const imported=Array.isArray(recoveryData)?recoveryData:[];
      const existingMerged=window.mergeTenderListsSafe(existing,imported);
      existingMerged.forEach(window.recoverNITDatesFromAudit);
      const salt=rand(32);
      const v=await verifier(p,salt);
      const blob=await encrypt({tenders:existingMerged,createdAt:Date.now()},p,salt);
      // Commit only after encryption succeeds, preventing a half-created account.
      localStorage.setItem(DATA_KEY,JSON.stringify(blob));
      localStorage.setItem(AUTH_KEY,JSON.stringify({v:2,userId:u,salt:b64(salt),verifier:v,createdAt:Date.now()}));
      sessionKey=p;
      restoreAppData(existingMerged);
      // Restore companion registers from the imported backup when they are present.
      // Omitted companion fields are deliberately left untouched.
      try{
        const env=recoveryEnvelope||window.__tenderRecoveryEnvelope||null;
        if(env?.externalEMDRegister!==null && Array.isArray(env?.externalEMDRegister))
          externalEMDRegister=env.externalEMDRegister.map(x=>({...x}));
        if(env?.externalPBGRegister!==null && Array.isArray(env?.externalPBGRegister))
          externalPBGRegister=env.externalPBGRegister.map(x=>({...x}));
        if(env?.todos!==null && Array.isArray(env?.todos))
          todos=env.todos.map(x=>({...x}));
        if(typeof saveExternalSecurityStore==="function")saveExternalSecurityStore();
        if(typeof saveTodos==="function")saveTodos();
      }catch(companionError){console.warn("Companion backup restore skipped",companionError)}
      const recoveryCode=randomRecoveryCode();
      await createRecoveryRecord(recoveryCode,existingMerged,p);
      await createSecurityQuestionsRecord(recoveryQuestions,existingMerged,p);
      alert("Secure account created.\n\nUSER ID: "+u+"\n\nThree password-recovery questions have been secured.\n\nA legacy Recovery Code has also been generated as an emergency backup. Save it somewhere safe.\n\nForgot Password will normally use the three recovery questions.");
      unlock();
    }catch(e){
      console.error("Tender Register setup failed",e);
      const detail=e?.name==="QuotaExceededError"||/quota|storage/i.test(String(e?.message||""))
        ?"Browser storage is full. The imported backup has not been safely committed. Do not clear browser data; export or preserve your original JSON backup and contact support."
        :e?.message==="WEBCRYPTO_UNAVAILABLE"
          ?"Secure encryption is unavailable in this browser/file mode."
          :"Secure account setup could not complete ("+(e?.message||e?.name||"unknown error")+"). Your original JSON backup remains unchanged."; 
      showError(detail);
      try{localStorage.removeItem(AUTH_KEY)}catch(_e){}
      try{localStorage.removeItem(DATA_KEY)}catch(_e){}
    }finally{setBusy(false)}
  }

  async function repairEncryptedRegister(){
    if(busy)return;
    const a=getAuth(),password=document.getElementById("secureLoginPass")?.value||"";
    if(!a){showError("No secure account was found.");return}
    if(!password){showError("Enter your existing password first.");return}
    try{
      if((await verifier(password,ub64(a.salt)))!==a.verifier){showError("The entered password is not correct.");return}
      let list=[];
      try{
        const raw=localStorage.getItem(APP_KEY),parsed=raw?JSON.parse(raw):null;
        list=Array.isArray(parsed)?parsed:(parsed&&Array.isArray(parsed.tenders)?parsed.tenders:[]);
      }catch(e){}
      if(!list.length && Array.isArray(window.tenders)&&window.tenders.length)list=window.tenders;
      if(!list.length && Array.isArray(window.EMBEDDED_TENDERS)&&window.EMBEDDED_TENDERS.length)list=window.EMBEDDED_TENDERS;
      if(!list.length && Array.isArray(window.recoveryData))list=window.recoveryData;
      if(!list.length){showError("No recoverable tender data is available. Import your Tender Register backup first.");return}
      setBusy(true,"Verifying repair…");
      const blob=await encrypt({tenders:list,repairedAt:Date.now()},password,ub64(a.salt));
      const check=await decrypt(blob,password);
      if(!Array.isArray(check?.tenders))throw new Error("REPAIR_VERIFY_FAILED");
      localStorage.setItem(DATA_KEY,JSON.stringify(blob));
      restoreAppData(list);sessionKey=password;
      setBusy(false,"Login");
      alert("Encrypted register repaired successfully. Your password was not changed.");
      unlock();
    }catch(e){setBusy(false,"Login");console.error(e);showError("Repair failed. Your existing account was not intentionally changed.")}
  }

  async function login(){
    if(busy)return;
    hideError();
    if(!storageAvailable()){showError("Browser storage is blocked. Please allow local storage for this HTML file in Microsoft Edge.");return}
    if(!hasCrypto()){showError("Secure encryption is unavailable in this browser/file mode.");return}
    const a=getAuth();
    const u=document.getElementById("secureLoginUser").value.trim();
    const p=document.getElementById("secureLoginPass").value;
    if(!a){showError("No secure account exists. Please create the account first.");return}
    if(!u){showError("Please enter your User ID.");return}
    if(!p){showError("Please enter your password.");return}
    if(u!==a.userId){showError("Invalid User ID or password.");return}
    setBusy(true,"Unlocking register…");
    try{
      const salt=ub64(a.salt),v=await verifier(p,salt);
      if(v!==a.verifier)throw new Error("BAD_PASSWORD");

      // EXPLICIT BACKUP-RECOVERY PATH (v7.0.4): the selected JSON backup is
      // authoritative for this recovery operation. Do not merge it with stale
      // local/embedded records, and do not route through restoreAppData/loadLocal
      // because those legacy helpers can re-read an empty or stale browser copy.
      if(Array.isArray(recoveryData) && recoveryData.length){
        setBusy(true,"Restoring imported backup…");
        // The secure-login script is an isolated IIFE; main-app helpers such as
        // normaliseTenderData are intentionally not in its lexical scope.
        // Preserve the complete imported record objects without calling an
        // inaccessible outer helper.
        const restored=recoveryData.map(x=>({...x}));
        if(!restored.length)throw new Error("IMPORTED_BACKUP_EMPTY");
        

        // Stage all imported sections in memory first. The original JSON file is
        // never modified; the browser receives a new encrypted copy.
        tenders=restored.map(x=>({...x}));
        try{window.tenders=tenders.map(x=>({...x}))}catch(e){}
        const env=recoveryEnvelope||window.__tenderRecoveryEnvelope||null;
        if(Array.isArray(env?.externalEMDRegister))externalEMDRegister=env.externalEMDRegister.map(x=>({...x}));
        if(Array.isArray(env?.externalPBGRegister))externalPBGRegister=env.externalPBGRegister.map(x=>({...x}));
        if(Array.isArray(env?.todos))todos=env.todos.map(x=>({...x}));

        const blob=await encrypt({tenders:restored,restoredAt:Date.now(),restoreSource:"JSON backup"},p,salt);
        const verify=await decrypt(blob,p);
        if(!Array.isArray(verify?.tenders)||verify.tenders.length!==restored.length)
          throw new Error("RESTORE_VERIFY_FAILED");

        // Commit the verified encrypted register, then write ordinary app and
        // authoritative recovery snapshots. Each secondary write is isolated.
        localStorage.setItem(DATA_KEY,JSON.stringify(blob));
        try{window.TenderRegisterSaveLocal())}catch(e){console.warn("Restored app-data save skipped",e)}
        try{saveManualRestoreAuthoritative()}catch(e){console.warn("Restored authoritative snapshot save skipped",e)}
        try{if(typeof saveExternalSecurityStore==="function")saveExternalSecurityStore()}catch(e){console.warn("External register save skipped",e)}
        try{if(typeof saveTodos==="function")saveTodos()}catch(e){console.warn("To-do save skipped",e)}

        // Update the dedicated IndexedDB working copy as well. Normal login
        // reads this store before localStorage; leaving an older copy here
        // would make the imported backup appear to revert after the next lock.
        if(typeof saveCurrentPersistStore==="function"){
          const persisted=await saveCurrentPersistStore();
          if(!persisted)throw new Error("RESTORE_INDEXEDDB_SAVE_FAILED");
        }

        sessionKey=p;
        // Re-encrypt from the normalized in-memory register and verify the
        // exact committed copy before the recovery file is detached from UI state.
        await persistEncrypted();
        const committedRaw=localStorage.getItem(DATA_KEY);
        const committed=committedRaw?await decrypt(JSON.parse(committedRaw),p):null;
        if(!Array.isArray(committed?.tenders)||committed.tenders.length!==restored.length)
          throw new Error("RESTORE_COMMIT_VERIFY_FAILED");
        safeSet(DATA_MIGRATION_KEY,"1");
        recoveryData=null;recoveryEnvelope=null;
        window.recoveryData=null;window.__tenderRecoveryEnvelope=null;
        try{render()}catch(e){console.warn("Post-restore render skipped",e)}
        setBusy(false,"Login");
        unlock();
        try{flash("Backup restored successfully: "+restored.length+" tender record(s)")}catch(e){}
        return;
      }

      // CRITICAL LOGIN FAST-PATH: persisted browser data must be reloaded AFTER
      // Lock/Logout because lock intentionally clears the in-memory `tenders`
      // array. Never fall back to the embedded HTML seed while persisted data
      // exists, otherwise an older embedded version can resurrect after logout.
      let decrypted=null;
      let decryptError=null;
      // AUTHORITATIVE CURRENT REGISTER: load the complete register from the
      // dedicated IndexedDB store first. This avoids Edge localStorage quota
      // limits and prevents older HTML/legacy copies from returning after Lock.
      try{
        if(await loadCurrentPersistStore()){
          decrypted=tenders.map(x=>({...x}));
          sessionKey=p;
          try{render()}catch(e){}
          Promise.resolve().then(()=>persistEncrypted().catch(e=>console.warn("Background encrypted repair skipped",e)));
          unlock();
          try{flash("Register unlocked successfully") }catch(e){}
          return;
        }
      }catch(e){console.warn("Authoritative IndexedDB login reload skipped",e)}
      // MANUAL RESTORE IS AUTHORITATIVE: if the user restored a JSON backup,
      // never resurrect the older HTML seed or an older encrypted copy after Lock/Login.
      try{
        if(loadManualRestoreAuthoritative()){
          decrypted=tenders.map(x=>({...x}));
          sessionKey=p;
          try{await persistEncrypted();}catch(e){console.warn("Authoritative restore encrypted refresh skipped",e)}
        }
      }catch(e){console.warn("Authoritative manual restore reload skipped",e)}
      try{if(!decrypted && typeof loadLocal==="function")loadLocal()}catch(e){console.warn("Persisted register reload skipped",e)}
      try{
        // IMPORTANT: `tenders` is declared with `let`, so read it directly.
        // `loadLocal()` above repopulates it from the user's latest browser copy.
        const live=(typeof tenders!=="undefined"&&Array.isArray(tenders)&&tenders.length)
          ? tenders
          : (Array.isArray(window.tenders)&&window.tenders.length?window.tenders:[]);
        if(live.length){
          decrypted=live.map(x=>({...x}));
          decrypted=decrypted.map(x=>({...x}));
          
          tenders=decrypted.map(x=>({...x}));
          try{window.tenders=tenders.map(x=>({...x}))}catch(e){}
          sessionKey=p;
          try{render()}catch(e){}
          // Persist the repaired encrypted copy in the background. Login must
          // never wait for this write or for any recovery subsystem.
          Promise.resolve().then(()=>persistEncrypted().catch(e=>console.warn("Background encrypted repair skipped",e)));
          safeSet(DATA_MIGRATION_KEY,"1");
          window.__loginRecoveredFromMemory="verified-live-register";
          unlock();
          try{flash("Register unlocked successfully") }catch(e){}
          return;
        }
      }catch(e){
        console.warn("Live-register login recovery skipped",e);
      }

      // Never block secure login on Reliability Centre initialization.
      // A damaged/locked IndexedDB must not prevent access to the register.
      try{
        if(window.__reliabilityReadyPromise){
          await Promise.race([
            window.__reliabilityReadyPromise,
            new Promise(resolve=>setTimeout(resolve,1500))
          ]);
        }
      }catch(e){}
      const pendingUpgrade=window.__pendingReliabilityUpgrade;
      if(pendingUpgrade&&pendingUpgrade.data&&safeGet('TR_LATEST_INTERNAL_BACKUP_RESTORE_V136')!=='1'){
        const d=pendingUpgrade.data;
        const blocked=new Set((Array.isArray(d.deletedProtection)?d.deletedProtection:[]).map(x=>String(x.key||'')));
        decrypted=(Array.isArray(d.tenders)?d.tenders:[]).map(x=>({...x})).filter(x=>x&&!blocked.has(String(x.id||'')));
        if(Array.isArray(d.externalEMDRegister))externalEMDRegister=d.externalEMDRegister.map(x=>({...x}));
        if(Array.isArray(d.externalPBGRegister))externalPBGRegister=d.externalPBGRegister.map(x=>({...x}));
      }
      const raw=localStorage.getItem(DATA_KEY);
      if(!decrypted && raw){
        try{
          const data=await decrypt(JSON.parse(raw),p);
          if(Array.isArray(data?.tenders)) decrypted=data.tenders;
        }catch(e){ decryptError=e; }
      }

      // v137 recovery fix:
      // If the encrypted register cannot be opened, read the latest valid
      // Reliability Centre backup directly from IndexedDB. This is deliberately
      // done here rather than depending on the embedded CURRENT_REGISTER_SEED,
      // because the embedded seed may be unavailable/empty after an upgrade.
      if(!decrypted || !Array.isArray(decrypted) || !decrypted.length){
        try{
          const latestBackup=await Promise.race([
            (async function(){
              if(!window.indexedDB) return null;
            const db=await new Promise((resolve,reject)=>{
              const req=indexedDB.open('TenderRegisterReliabilityDB-v3',3);
              req.onupgradeneeded=()=>{}; // Never create/alter application data here.
              req.onsuccess=()=>resolve(req.result);
              req.onerror=()=>reject(req.error||new Error('Reliability DB unavailable'));
            });
            try{
              const rows=await new Promise((resolve,reject)=>{
                const tx=db.transaction('backups','readonly');
                const rq=tx.objectStore('backups').getAll();
                rq.onsuccess=()=>resolve(rq.result||[]);
                rq.onerror=()=>reject(rq.error||new Error('Backup read failed'));
              });
              const valid=rows.filter(r=>r&&r.data&&Array.isArray(r.data.tenders))
                .sort((a,b)=>(Number(b.version||0)-Number(a.version||0)) ||
                  String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
              return valid[0]||null;
            }finally{try{db.close()}catch(e){}}
            })(),
            new Promise(resolve=>setTimeout(()=>resolve(null),2500))
          ]);

          if(latestBackup && latestBackup.data){
            const d=latestBackup.data;
            const blocked=new Set((Array.isArray(d.deletedProtection)?d.deletedProtection:[]).map(x=>String(x.key||'')));
            const recovered=(Array.isArray(d.tenders)?d.tenders:[])
              .map(x=>({...x}))
              .filter(x=>x && !blocked.has(String(x.id||'')));
            if(recovered.length){
              decrypted=recovered;
              if(Array.isArray(d.externalEMDRegister))
                externalEMDRegister=d.externalEMDRegister.map(x=>({...x}));
              if(Array.isArray(d.externalPBGRegister))
                externalPBGRegister=d.externalPBGRegister.map(x=>({...x}));
              window.__loginRecoveredFromReliabilityBackup=latestBackup.version;
            }
          }
        }catch(recoveryErr){
          console.warn("Direct Reliability backup recovery skipped",recoveryErr);
        }
      }

      // FINAL FALLBACK: the register is already loaded in memory before the
      // login overlay appears.  This is the safest recovery source for a local
      // HTML file because it does not depend on localStorage or IndexedDB.
      // In this build the visible dashboard is populated from EMBEDDED_TENDERS.
      if(!Array.isArray(decrypted) || !decrypted.length){
        const candidates=[];
        try{if(Array.isArray(window.tenders)&&window.tenders.length)candidates.push({list:window.tenders,source:"in-memory register"})}catch(e){}
        try{if(Array.isArray(window.EMBEDDED_TENDERS)&&window.EMBEDDED_TENDERS.length)candidates.push({list:window.EMBEDDED_TENDERS,source:"embedded register"})}catch(e){}
        try{if(Array.isArray(CURRENT_REGISTER_SEED?.tenders)&&CURRENT_REGISTER_SEED.tenders.length)candidates.push({list:CURRENT_REGISTER_SEED.tenders,source:"current-data seed"})}catch(e){}
        try{if(Array.isArray(window.recoveryData)&&window.recoveryData.length)candidates.push({list:window.recoveryData,source:"recovery backup"})}catch(e){}
        if(candidates.length){
          const chosen=candidates[0];
          decrypted=chosen.list.map(v=>({...v}));
          
          // Keep the standalone EMD/PBG registers from the current seed when available.
          try{
            if(Array.isArray(CURRENT_REGISTER_SEED?.externalEMDRegister))
              externalEMDRegister=CURRENT_REGISTER_SEED.externalEMDRegister.map(v=>({...v}));
            if(Array.isArray(CURRENT_REGISTER_SEED?.externalPBGRegister))
              externalPBGRegister=CURRENT_REGISTER_SEED.externalPBGRegister.map(v=>({...v}));
          }catch(e){}
          restoreAppData(decrypted);
          sessionKey=p;
          try{await persistEncrypted();}catch(saveErr){console.warn("Encrypted data repair save skipped",saveErr)}
          safeSet(DATA_MIGRATION_KEY,"1");
          window.__loginRecoveredFromMemory=chosen.source;
          unlock();
          try{flash("Register opened from "+chosen.source)}catch(e){}
          return;
        }
        if(decryptError)throw decryptError;
        throw new Error("NO_DATA");
      }

      // Never merge the embedded seed into an already existing live register.
      // The live encrypted register is authoritative after the first successful login.
      decrypted=decrypted.map(x=>({...x}));
      
      restoreAppData(decrypted);
      if(pendingUpgrade&&pendingUpgrade.data&&safeGet(REL_UPGRADE_RESTORE_KEY)!=='1'){
        tenders=decrypted.map(x=>({...x})).filter(Boolean);
        saveExternalSecurityStore();
        window.TenderRegisterSaveLocal());
      }
      sessionKey=p;
      if(pendingUpgrade&&pendingUpgrade.data&&safeGet(REL_UPGRADE_RESTORE_KEY)!=='1'){
        try{await persistEncrypted();}catch(e){console.warn('Upgrade backup encrypted save skipped',e);}
        safeSet(REL_UPGRADE_RESTORE_KEY,'1');
        window.__pendingReliabilityUpgrade=null;
      }else{
        try{ await persistEncrypted(); }catch(e){ console.warn("Encrypted save skipped",e); }
      }
      window.TenderRegisterSaveLocal());
      safeSet(DATA_MIGRATION_KEY,"1");
      unlock();
    }catch(e){
      console.error("Tender Register login failed",e);
      if(e&&e.message==="BAD_PASSWORD") showError("Invalid User ID or password.");
      else {
        const rb=document.getElementById("secureRepairButton");
        if(rb)rb.style.display="block";
        showError("Login/recovery failed: "+String(e?.message||e||"Unknown error")+". Your selected backup file was not changed.");
      }
    }finally{setBusy(false)}
  }

  function unlock(){
    const err=document.getElementById("secureLoginError"); if(err){err.style.color="";err.style.background="";err.style.borderColor="";}
    const o=document.getElementById("secureLoginOverlay");
    if(o)o.style.display="none";
    lastActivity=Date.now();
    document.dispatchEvent(new CustomEvent("secureLoginComplete"));
    if(window.__loginRecoveredFromReliabilityBackup){
      const v=window.__loginRecoveredFromReliabilityBackup;
      window.__loginRecoveredFromReliabilityBackup=null;
      setTimeout(()=>{try{flash("Register recovered from internal Backup #"+v+".")}catch(e){}},250);
    }
  }
  async function lock(){
    // Persist both browser copies BEFORE clearing the live register. This is
    // essential after a manual Restore: the restored version must survive Lock.
    try{window.TenderRegisterSaveLocal())}catch(e){console.error("Local register save before lock failed",e)}
    try{saveManualRestoreAuthoritative()}catch(e){console.error("Legacy authoritative register save before lock failed",e)}
    try{await saveCurrentPersistStore()}catch(e){console.error("IndexedDB register save before lock failed",e)}
    try{await persistEncrypted()}catch(e){console.error("Encrypted register save before lock failed",e)}
    sessionKey=null;
    try{localStorage.removeItem(APP_KEY)}catch(e){}
    try{if(typeof tenders!=="undefined")tenders=[]}catch(e){}
    const app=document.getElementById("app");
    if(app)app.innerHTML="";
    const o=document.getElementById("secureLoginOverlay");if(o)o.style.display="flex";    document.dispatchEvent(new Event("secureLoginLocked"));
    const a=getAuth();
    document.getElementById("secureSetupFields").style.display="none";
    document.getElementById("secureLoginFields").style.display="block";
    document.getElementById("secureLoginPrimary").textContent="Login";
    document.getElementById("secureLoginSecondary").style.display="block";
    document.getElementById("secureLoginUser").value=a?a.userId:"";
    document.getElementById("secureLoginPass").value="";
    hideError();
  }

  async function changePassword(){
    if(!sessionKey){alert("Unlock the register before changing the password.");return}
    const a=getAuth();
    const currentPrompt=prompt("Enter your current Tender Register password:");
    if(currentPrompt===null)return;
    try{
      const salt=ub64(a.salt),v=await verifier(currentPrompt,salt);
      if(v!==a.verifier){alert("Current password is incorrect.");return}
      const next=prompt("Enter your new password (minimum 12 characters):");
      if(next===null)return;
      const again=prompt("Confirm your new password:");
      if(next!==again||next.length<12){alert("Passwords do not match or are shorter than 12 characters.");return}
      const recoveryCode=await unwrapRecoveryCode(currentPrompt);
      const newSalt=rand(32),newVerifier=await verifier(next,newSalt);
      const blob=await encrypt({tenders:safeAppData(),changedAt:Date.now()},next,newSalt);
      localStorage.setItem(DATA_KEY,JSON.stringify(blob));
      localStorage.setItem(AUTH_KEY,JSON.stringify({v:2,userId:a.userId,salt:b64(newSalt),verifier:newVerifier,createdAt:a.createdAt,passwordChangedAt:Date.now()}));
      sessionKey=next;
      if(recoveryCode) await createRecoveryRecord(recoveryCode,safeAppData(),next);
      const sqSecret=await unwrapSecurityQuestionSecret(currentPrompt);
      if(sqSecret) await wrapSecurityQuestionSecret(sqSecret,next);
      alert("Tender Register password changed successfully.");
    }catch(e){alert("Password change failed. Your existing password remains active.")}
  }

  let secureSaveTimer=null;
  function queueSave(){
    if(!sessionKey)return;
    clearTimeout(secureSaveTimer);
    secureSaveTimer=setTimeout(()=>{persistEncrypted().catch(e=>console.error("Encrypted save failed",e))},180);
  }
  window.TenderRegisterSecure={lock:lock,saveEncrypted:persistEncrypted,queueSave:queueSave,changePassword:changePassword,setupRecovery:setupRecovery,recoverAccount:recoverAccount,repairEncryptedRegister:repairEncryptedRegister,isUnlocked:()=>!!sessionKey};

  let recoveryData=null;
  let recoveryEnvelope=null;
  document.addEventListener("DOMContentLoaded",function(){
    const recoveryButton=document.getElementById("secureRecoveryButton");
    const recoveryInput=document.getElementById("secureRecoveryInput");
    if(recoveryButton && recoveryInput){
      recoveryButton.onclick=()=>recoveryInput.click();
      recoveryInput.onchange=async function(){
        const file=this.files&&this.files[0];
        if(!file)return;
        try{
          const text=await file.text();
          const parsed=JSON.parse(text);
          const candidates=[
            parsed, parsed?.tenders, parsed?.data?.tenders,
            parsed?.register?.tenders, parsed?.payload?.tenders,
            parsed?.backup?.tenders, parsed?.records,
            parsed?.data?.records, parsed?.payload?.records
          ];
          const list=candidates.find(Array.isArray);
          if(!Array.isArray(list)||!list.length) throw new Error("NO_TENDER_RECORDS");
          recoveryData=list;
          recoveryEnvelope={
            externalEMDRegister:Array.isArray(parsed?.externalEMDRegister)?parsed.externalEMDRegister:
              (Array.isArray(parsed?.data?.externalEMDRegister)?parsed.data.externalEMDRegister:null),
            externalPBGRegister:Array.isArray(parsed?.externalPBGRegister)?parsed.externalPBGRegister:
              (Array.isArray(parsed?.data?.externalPBGRegister)?parsed.data.externalPBGRegister:null),
            todos:Array.isArray(parsed?.todos)?parsed.todos:
              (Array.isArray(parsed?.data?.todos)?parsed.data.todos:null)
          };
          window.recoveryData=list;
          window.__tenderRecoveryEnvelope=recoveryEnvelope;
          const msg=document.getElementById("secureLoginError");
          showError("Backup loaded successfully: "+list.length+" tender record(s). Enter your existing password and click Login to restore this backup.");
          if(msg){msg.style.color="#166534";msg.style.background="#f0fdf4";msg.style.borderColor="#bbf7d0";}
        }catch(e){
          console.error("Secure backup import failed",e);
          showError(e?.message==="NO_TENDER_RECORDS"
            ?"This JSON file does not contain a recognised Tender Register tender list."
            :"The selected file could not be read as valid JSON. Your existing data was not changed.");
        }finally{this.value="";}
      };
    }
    const a=getAuth(),setupFields=document.getElementById("secureSetupFields"),loginFields=document.getElementById("secureLoginFields");
    const primary=document.getElementById("secureLoginPrimary"),secondary=document.getElementById("secureLoginSecondary");
    if(!hasCrypto()) showError("This browser does not expose Web Crypto for this local file. Please use the latest Microsoft Edge or Chrome.");
    if(a){
      setupFields.style.display="none";loginFields.style.display="block";
      primary.textContent="Login";secondary.style.display="block";secondary.type="button";primary.onclick=login;
    }else{
      setupFields.style.display="block";loginFields.style.display="none";
      primary.textContent="Create Secure Account";secondary.style.display="none";primary.onclick=setup;
    }
    ["secureSetupUser","secureSetupPass","secureSetupPass2"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("keydown",e=>{if(e.key==="Enter")setup()})});
    ["secureLoginUser","secureLoginPass"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("keydown",e=>{if(e.key==="Enter")login()})});
    secondary.onclick=()=>recoverAccount();
    const repair=document.getElementById("secureRepairButton");
    if(repair) repair.onclick=()=>repairEncryptedRegister();
  });

  ["click","keydown","mousemove","touchstart"].forEach(ev=>document.addEventListener(ev,()=>{lastActivity=Date.now()},{passive:true}));
  setInterval(()=>{if(sessionKey&&Date.now()-lastActivity>LOCK_MINUTES*60000)lock()},30000);
})();
