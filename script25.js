
(function(){
  "use strict";
  const CFG_KEY="TR_CLOUD_PORTAL_CONFIG_V1";
  const $=id=>document.getElementById(id);
  let client=null, user=null, cloudRevision=0, cloudReady=false, cloudPayload=null;
  let cloudSaveTimer=null, cloudSaving=false, cloudQueued=false, applyingCloud=false;

  function status(message,kind){
    const el=$("trCloudStatus"); if(!el)return;
    el.textContent=message; el.className=kind||"warn";
  }
  function setButtons(connected,ready){
    ["trCloudLoad","trCloudUpload","trCloudBackup","trCloudDownload"].forEach(id=>{if($(id))$(id).disabled=!connected;});
    if($("trCloudSignOut"))$("trCloudSignOut").disabled=!connected;
    if($("trCloudUpload"))$("trCloudUpload").disabled=!connected;
    if($("trCloudBackup"))$("trCloudBackup").disabled=!connected||!ready;
    // A cloud backup can be downloaded as soon as the owner is signed in and
    // a cloud payload has been found. It must NOT depend on loading that data
    // into this browser first (which was disabling the button on fresh mobile sessions).
    if($("trCloudDownload"))$("trCloudDownload").disabled=!connected||!cloudPayload;
    if($("trCloudLoad"))$("trCloudLoad").disabled=!connected||!cloudPayload;
  }
  function config(){
    try{return JSON.parse(localStorage.getItem(CFG_KEY)||"{}")}catch(e){return {}}
  }
  function saveConfig(){
    const c={url:$("trCloudUrl").value.trim().replace(/\/+$/,""),key:$("trCloudAnon").value.trim()};
    if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(c.url))throw new Error("Enter a valid Supabase project URL.");
    if(!c.key)throw new Error("Enter the Supabase publishable/anon key.");
    localStorage.setItem(CFG_KEY,JSON.stringify(c));
    return c;
  }
  function loadSdk(){
    if(window.supabase?.createClient)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const existing=document.querySelector('script[data-tr-supabase-sdk]');
      if(existing){existing.addEventListener("load",resolve,{once:true});existing.addEventListener("error",()=>reject(new Error("Supabase SDK could not load.")),{once:true});return;}
      const s=document.createElement("script");
      s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.async=true;s.dataset.trSupabaseSdk="1";
      s.onload=resolve;s.onerror=()=>reject(new Error("Supabase SDK could not load. Check internet access."));
      document.head.appendChild(s);
    });
  }
  function currentSnapshot(){
    const safeClone=x=>JSON.parse(JSON.stringify(x??[]));
    return {
      schema:"TenderRegisterReliability-3",
      exportedAt:new Date().toISOString(),
      tenders:safeClone(typeof tenders!=="undefined"?tenders:[]),
      externalEMDRegister:safeClone(typeof externalEMDRegister!=="undefined"?externalEMDRegister:[]),
      externalPBGRegister:safeClone(typeof externalPBGRegister!=="undefined"?externalPBGRegister:[]),
      todos:safeClone(typeof todos!=="undefined"?todos:[]),
      deletedProtection:[],
      reliabilityAudit:[]
    };
  }
  function openExistingDb(name){
    return new Promise((resolve,reject)=>{
      if(!window.indexedDB){resolve(null);return;}
      const req=indexedDB.open(name);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error||new Error("Could not open local recovery database."));
    });
  }
  async function readStore(name,store){
    let db;
    try{
      db=await openExistingDb(name);
      if(!db||!db.objectStoreNames.contains(store))return [];
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction(store,"readonly"),rq=tx.objectStore(store).getAll();
        rq.onsuccess=()=>resolve(rq.result||[]);rq.onerror=()=>reject(rq.error);
      });
    }catch(e){return []}finally{try{db?.close()}catch(e){}}
  }
  async function fullSnapshot(){
    const p=currentSnapshot();
    p.deletedProtection=await readStore("TenderRegisterReliabilityDB-v3","deleted");
    p.reliabilityAudit=await readStore("TenderRegisterReliabilityDB-v3","audit");
    p.backupManifest={
      version:1,complete:true,
      sections:{
        tenders:p.tenders.length,externalEMDRegister:p.externalEMDRegister.length,
        externalPBGRegister:p.externalPBGRegister.length,todos:p.todos.length,
        deletedProtection:p.deletedProtection.length,reliabilityAudit:p.reliabilityAudit.length
      },
      includesTenderBidders:true,includesTenderStageData:true,includesTenderAuditHistory:true,
      includesStandaloneEMD:true,includesStandalonePBG:true,includesTodos:true,
      includesDeletedProtection:true,includesReliabilityAudit:true
    };
    return p;
  }
  async function savePreRestoreSafetyCopy(existingPayload){
    // Independent safety store: do not depend on the optional Reliability Centre DB.
    const payload=existingPayload||await fullSnapshot();
    const hasRecoverableData=["tenders","externalEMDRegister","externalPBGRegister","todos","deletedProtection","reliabilityAudit"].some(k=>Array.isArray(payload[k])&&payload[k].length>0);
    if(!hasRecoverableData)throw new Error("There is no existing browser data to protect.");
    const db=await new Promise((resolve,reject)=>{
      if(!window.indexedDB){reject(new Error("IndexedDB is unavailable."));return;}
      const req=indexedDB.open("TenderRegisterCloudSafetyDB-v1",1);
      req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains("snapshots"))d.createObjectStore("snapshots",{keyPath:"id"});};
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error("Could not open local safety-copy database."));
      req.onblocked=()=>reject(new Error("Local safety-copy database is blocked by another open app tab."));
    });
    try{
      const id="pre-restore-"+Date.now();
      await new Promise((resolve,reject)=>{
        const tx=db.transaction("snapshots","readwrite");
        tx.objectStore("snapshots").put({id,createdAt:new Date().toISOString(),label:"Automatic copy before cloud/JSON restore",payload});
        tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error("Safety-copy write failed."));tx.onabort=()=>reject(tx.error||new Error("Safety-copy write was aborted."));
      });
      return {id,method:"IndexedDB"};
    }finally{try{db.close()}catch(e){}}
  }
  function downloadPreRestoreSafetyCopy(payload,label){
    const complete={...payload,backupType:"Pre-restore safety copy",backupLabel:label||"Before restore",exportedAt:new Date().toISOString()};
    const blob=new Blob([JSON.stringify(complete,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="tender-register-PRE-RESTORE-SAFETY-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";
    a.style.display="none";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
    return true;
  }
  async function createPreRestoreSafetyCopy(label){
    const payload=await fullSnapshot();
    const hasRecoverableData=["tenders","externalEMDRegister","externalPBGRegister","todos","deletedProtection","reliabilityAudit"].some(k=>Array.isArray(payload[k])&&payload[k].length>0);
    // A first-time installation has nothing to back up. Permit restore without a
    // pre-restore snapshot only when every local data collection is empty.
    if(!hasRecoverableData)return {id:null,method:"empty-first-install"};
    try{return await savePreRestoreSafetyCopy(payload)}
    catch(storageError){
      // Browser storage failure must not silently disable recovery. Create a
      // portable file and require explicit user confirmation before proceeding.
      downloadPreRestoreSafetyCopy(payload,label);
      const confirmed=confirm("The browser could not store an internal safety copy ("+(storageError.message||storageError)+"). A separate PRE-RESTORE SAFETY JSON file has now been downloaded. Confirm only after you can see that file in Downloads. Continue with restore?");
      if(!confirmed)throw new Error("Restore cancelled. Your current register has not been replaced. Keep the downloaded safety file and retry later.");
      return {id:null,method:"download"};
    }
  }
  window.__createPreRestoreSafetyCopy=createPreRestoreSafetyCopy;
  async function replaceLocalStore(name,store,rows,keyPath){
    let db;
    try{
      db=await openExistingDb(name);
      if(!db||!db.objectStoreNames.contains(store))return;
      await new Promise((resolve,reject)=>{
        const tx=db.transaction(store,"readwrite"),os=tx.objectStore(store);
        os.clear();
        (rows||[]).forEach(row=>{const copy={...row};if(keyPath==="id"&&copy.id==null)delete copy.id;os.put(copy)});
        tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
      });
    }finally{try{db?.close()}catch(e){}}
  }
  async function applySnapshot(payload){
    if(!payload||!Array.isArray(payload.tenders))throw new Error("Cloud/backup data does not contain a valid tender array.");
    if(!payload.tenders.length)throw new Error("Refusing to load an EMPTY cloud register. Your local data has not been replaced. Restore the original JSON backup instead.");
    // Preserve the current browser copy before replacing it with cloud/import data.
    const rollback={
      tenders:JSON.parse(JSON.stringify(tenders||[])),
      externalEMDRegister:JSON.parse(JSON.stringify(externalEMDRegister||[])),
      externalPBGRegister:JSON.parse(JSON.stringify(externalPBGRegister||[])),
      todos:JSON.parse(JSON.stringify(todos||[]))
    };
    await createPreRestoreSafetyCopy("Before cloud restore");
    applyingCloud=true;
    try{
      tenders=normaliseTenderData(payload.tenders.map(x=>({...x})));
      externalEMDRegister=Array.isArray(payload.externalEMDRegister)?payload.externalEMDRegister.map(x=>({...x})):[];
      externalPBGRegister=Array.isArray(payload.externalPBGRegister)?payload.externalPBGRegister.map(x=>({...x})):[];
      todos=Array.isArray(payload.todos)?payload.todos.map(x=>({...x})):[];
      try{saveLocal()}catch(e){}
      try{saveExternalSecurityStore()}catch(e){}
      try{saveTodos()}catch(e){}
      if(Array.isArray(payload.deletedProtection))
        await replaceLocalStore("TenderRegisterReliabilityDB-v3","deleted",payload.deletedProtection,"key");
      if(Array.isArray(payload.reliabilityAudit))
        await replaceLocalStore("TenderRegisterReliabilityDB-v3","audit",payload.reliabilityAudit,"id");
      // Commit the restored live register to the authoritative Lock/Login store
      // before reporting success. saveLocal() alone only queues this IndexedDB write.
      if(typeof saveCurrentPersistStore==="function"){
        const persisted=await saveCurrentPersistStore();
        if(!persisted)throw new Error("Cloud data was loaded in memory but could not be saved to the local Lock/Login store. Keep this page open and export a JSON backup.");
      }
      if(tenders.length!==payload.tenders.length)throw new Error("Tender count verification failed after cloud restore.");
      if(typeof render==="function")render();
      cloudPayload=payload;
    }catch(applyError){
      // Restore the exact pre-load working copy if any commit step fails.
      tenders=normaliseTenderData(rollback.tenders.map(x=>({...x})));
      externalEMDRegister=rollback.externalEMDRegister.map(x=>({...x}));
      externalPBGRegister=rollback.externalPBGRegister.map(x=>({...x}));
      todos=rollback.todos.map(x=>({...x}));
      try{saveExternalSecurityStore()}catch(e){}
      try{saveTodos()}catch(e){}
      try{saveLocal()}catch(e){}
      try{if(typeof saveCurrentPersistStore==="function")await saveCurrentPersistStore()}catch(e){}
      if(typeof render==="function")render();
      throw applyError;
    }finally{applyingCloud=false}
  }
  async function fetchCloud(){
    if(!client||!user)throw new Error("Sign in to the cloud account first.");
    const {data,error}=await client.from("tender_register_state")
      .select("payload,revision").eq("user_id",user.id).maybeSingle();
    if(error)throw error;
    if(!data){cloudPayload=null;cloudRevision=0;cloudReady=false;setButtons(true,false);status("Signed in. No cloud register exists yet. Import your JSON backup or upload the current register.", "warn");return null;}
    cloudPayload=data.payload;cloudRevision=Number(data.revision)||0;cloudReady=false;
    setButtons(true,false);
    status("Cloud register found · revision "+cloudRevision+". Choose Load Cloud Register or Upload Current Register.", "good");
    return data;
  }
  async function pushSnapshot(snapshot){
    if(!client||!user)throw new Error("Not signed in.");
    const incomingCount=Array.isArray(snapshot?.tenders)?snapshot.tenders.length:0;
    const existingCount=Array.isArray(cloudPayload?.tenders)?cloudPayload.tenders.length:0;
    if(incomingCount===0 && existingCount>0)throw new Error("Safety stop: refusing to replace a populated cloud register with an empty local register.");
    const {data,error}=await client.rpc("save_tender_register",{
      p_payload:snapshot,p_expected_revision:cloudRevision
    });
    if(error)throw error;
    cloudRevision=Number(data)||cloudRevision+1;
    cloudPayload=snapshot;cloudReady=true;setButtons(true,true);
    status("Connected and synced · cloud revision "+cloudRevision, "good");
  }
  async function flushCloud(){
    if(!cloudReady||!client||!user||applyingCloud)return;
    if(cloudSaving){cloudQueued=true;return;}
    cloudSaving=true;
    try{
      do{
        cloudQueued=false;
        const snap=await fullSnapshot();
        await pushSnapshot(snap);
      }while(cloudQueued&&cloudReady);
    }catch(e){
      cloudReady=false;setButtons(!!user,false);
      const msg=String(e?.message||e);
      status(msg.includes("REVISION_CONFLICT")
        ?"Cloud save conflict: another session changed the register. Load Cloud Register before editing further."
        :"Cloud save failed: "+msg, "bad");
    }finally{cloudSaving=false}
  }
  function queueCloudSave(){
    if(!cloudReady||applyingCloud)return;
    // Never allow an empty/cleared local working array to erase a populated cloud
    // register. The Lock routine clears in-memory arrays after persisting them.
    const liveCount=Array.isArray(tenders)?tenders.length:0;
    const cloudCount=Array.isArray(cloudPayload?.tenders)?cloudPayload.tenders.length:0;
    if(liveCount===0 && cloudCount>0){
      clearTimeout(cloudSaveTimer);
      status("Automatic cloud sync paused: local register is empty while cloud contains records. Load cloud data or restore a backup.","bad");
      return;
    }
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer=setTimeout(()=>flushCloud(),900);
  }
  async function connect(){
    try{
      const c=saveConfig();
      status("Connecting to Supabase…","warn");
      await loadSdk();
      client=window.supabase.createClient(c.url,c.key,{
        auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
      });
      const email=$("trCloudEmail").value.trim(),password=$("trCloudPassword").value;
      if(!email||!password)throw new Error("Enter the owner email and password.");
      const {data,error}=await client.auth.signInWithPassword({email,password});
      if(error)throw error;
      user=data.user;
      $("trCloudPassword").value="";
      await fetchCloud();
      if(cloudPayload){
        status("Signed in as "+(user.email||"owner")+". Cloud data is available; choose whether to load it or replace it.", "good");
        $("trCloudLoad").disabled=false;
        $("trCloudUpload").disabled=false;
      }
    }catch(e){user=null;cloudReady=false;setButtons(false,false);status("Connection failed: "+(e.message||e),"bad");}
  }
  async function loadCloud(){
    try{
      const row=await fetchCloud();
      if(!row){alert("No cloud register exists yet. Import your JSON backup first.");return;}
      const cloudCount=Array.isArray(row.payload?.tenders)?row.payload.tenders.length:0;
      if(cloudCount===0){
        status("SAFETY STOP: Cloud revision "+(Number(row.revision)||0)+" contains zero tenders. Nothing was loaded or overwritten. Import your original JSON backup to recover.","bad");
        alert("The cloud row is empty. Your local data has NOT been replaced. Do not upload the empty local register. Restore the original JSON backup using Import JSON Backup to Cloud.");
        return;
      }
      if(!confirm("Load "+cloudCount+" tenders from cloud and replace this browser's current working copy? Your cloud copy will remain unchanged."))return;
      await applySnapshot(row.payload);
      cloudRevision=Number(row.revision)||0;cloudPayload=row.payload;cloudReady=true;setButtons(true,true);
      status("Cloud register loaded and locally saved · "+tenders.length+" tenders · revision "+cloudRevision+(" · previous local copy protected"), "good");
    }catch(e){status("Load failed: "+(e.message||e),"bad");}
  }
  async function uploadCurrent(){
    try{
      if(!user)throw new Error("Sign in first.");
      if(cloudPayload&&!confirm("Replace the cloud register with this browser's current register? A cloud backup will be created first."))return;
      if(cloudPayload){const b=await client.rpc("create_tender_register_backup",{p_label:"Before browser-to-cloud replacement"});if(b.error)throw b.error;}
      const snap=await fullSnapshot();
      await pushSnapshot(snap);
      alert("Current register uploaded to the private cloud.");
    }catch(e){cloudReady=false;setButtons(!!user,false);status("Upload failed: "+(e.message||e),"bad");}
  }
  async function importBackupFile(file){
    try{
      const raw=JSON.parse(await file.text());
      if(!raw||!Array.isArray(raw.tenders))throw new Error("The selected JSON does not contain a tender register.");
      if(cloudPayload&&!confirm("This will replace the current cloud register with the selected JSON backup. A cloud snapshot will be created first. Continue?"))return;
      if(cloudPayload){const b=await client.rpc("create_tender_register_backup",{p_label:"Before JSON backup import"});if(b.error)throw b.error;}
      if(!raw.tenders.length)throw new Error("The selected backup contains zero tenders. Import cancelled.");
      await applySnapshot(raw);
      const snap=await fullSnapshot();
      if(snap.tenders.length!==raw.tenders.length)throw new Error("Tender count verification failed. Cloud upload cancelled.");
      await pushSnapshot(snap);
      alert("JSON backup imported and uploaded to the private cloud · "+snap.tenders.length+" tenders.");
    }catch(e){status("Backup import failed: "+(e.message||e),"bad");}
  }
  async function syncLatestLocalBeforeBackup(){
    if(!client||!user)throw new Error("Sign in to the cloud account first.");
    if(!cloudReady)throw new Error("The local register is not confirmed as connected to the cloud. Load the cloud register or complete a successful sync first.");
    clearTimeout(cloudSaveTimer);cloudSaveTimer=null;
    // Wait for any autosave already in flight so we never race its revision update.
    while(cloudSaving)await new Promise(resolve=>setTimeout(resolve,50));
    const snap=await fullSnapshot();
    if(!Array.isArray(snap.tenders)||snap.tenders.length===0)
      throw new Error("Safety stop: the current local register is empty. No cloud backup was created.");
    // Always push the latest in-memory register immediately before creating the
    // manual backup. Do not rely on the 900 ms debounced autosync timer.
    await pushSnapshot(snap);
    if(!cloudReady||!Array.isArray(cloudPayload?.tenders)||cloudPayload.tenders.length!==snap.tenders.length)
      throw new Error("Cloud sync verification failed. Backup was not created.");
    return snap;
  }
  async function createCloudBackup(){
    try{
      status("Synchronising current local register before backup…","warn");
      const snap=await syncLatestLocalBeforeBackup();
      const {data,error}=await client.rpc("create_tender_register_backup",{p_label:"Manual cloud backup after verified sync"});
      if(error)throw error;
      status("Cloud backup created from synced register · "+snap.tenders.length+" tenders · revision "+cloudRevision,"good");
      alert("Cloud backup created successfully. Current local register was synchronised first ("+snap.tenders.length+" tenders, revision "+cloudRevision+").");
    }catch(e){status("Cloud backup cancelled: "+(e.message||e),"bad");}
  }
  let cloudDownloadObjectUrl=null;
  async function downloadCloud(){
    try{
      status("Preparing your cloud backup file…","warn");
      const row=await fetchCloud();
      if(!row)throw new Error("No cloud data to download.");
      const blob=new Blob(["\ufeff",JSON.stringify(row.payload,null,2)],{type:"application/json;charset=utf-8"});
      if(cloudDownloadObjectUrl){try{URL.revokeObjectURL(cloudDownloadObjectUrl)}catch(e){}}
      cloudDownloadObjectUrl=URL.createObjectURL(blob);
      const filename="tender-register-cloud-backup-"+new Date().toISOString().slice(0,10)+".json";
      const holder=$("trCloudDownloadReady");
      if(!holder)throw new Error("Download link area is unavailable. Please refresh the portal and try again.");
      holder.hidden=false;
      holder.innerHTML="Cloud backup is ready ("+((blob.size/1024).toFixed(0))+" KB). On mobile, tap the button below to save the file.";
      const link=document.createElement("a");
      link.href=cloudDownloadObjectUrl;link.download=filename;link.textContent="Save Cloud Backup JSON";
      link.setAttribute("role","button");link.setAttribute("aria-label","Save Cloud Backup JSON");
      holder.appendChild(document.createElement("br"));holder.appendChild(link);
      holder.scrollIntoView({behavior:"smooth",block:"nearest"});
      // Desktop browsers generally download immediately. Mobile browsers often
      // discard programmatic downloads after the asynchronous cloud fetch, so
      // leave a visible link for a fresh, direct user tap instead.
      const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||"")||((navigator.maxTouchPoints||0)>1);
      if(!isMobile){const a=document.createElement("a");a.href=cloudDownloadObjectUrl;a.download=filename;a.style.display="none";document.body.appendChild(a);a.click();a.remove();}
      cloudPayload=row.payload;cloudRevision=Number(row.revision)||0;cloudReady=true;setButtons(true,true);
      status(isMobile?"Cloud backup prepared. Tap ‘Save Cloud Backup JSON’ below to download it.":"Cloud backup prepared; your browser download should begin. A backup link is also available below.","good");
    }catch(e){status("Download failed: "+(e.message||e),"bad");}
  }
  async function signOut(){
    try{
      if(client&&user&&cloudReady){
        status("Synchronising current register before cloud sign-out…","warn");
        await syncLatestLocalBeforeBackup();
      }
      if(client)await client.auth.signOut();
      user=null;cloudReady=false;cloudPayload=null;cloudRevision=0;setButtons(false,false);
      status("Signed out of the cloud account. Local register and local backup remain available.","warn");
    }catch(e){
      status("Sign-out paused because the latest local data could not be synced: "+(e.message||e)+". Your cloud session is still active; resolve the sync issue before signing out.","bad");
    }
  }
  function openPanel(){
    const c=config();$("trCloudUrl").value=c.url||"";$("trCloudAnon").value=c.key||"";
    $("trCloudBackdrop").style.display="flex";
  }
  function closePanel(){$("trCloudBackdrop").style.display="none";}
  let bound=false;
  function bind(){
    if(bound)return;bound=true;
    $("openCloudPortal")?.addEventListener("click",openPanel);
    $("trCloudClose")?.addEventListener("click",closePanel);
    $("trCloudBackdrop")?.addEventListener("click",e=>{if(e.target===$("trCloudBackdrop"))closePanel()});
    $("trCloudConnect")?.addEventListener("click",connect);
    $("trCloudLoad")?.addEventListener("click",loadCloud);
    $("trCloudUpload")?.addEventListener("click",uploadCurrent);
    $("trCloudBackup")?.addEventListener("click",createCloudBackup);
    $("trCloudDownload")?.addEventListener("click",downloadCloud);
    $("trCloudSignOut")?.addEventListener("click",signOut);
    $("trCloudImport")?.addEventListener("click",()=>{if(!user){status("Sign in before importing a backup.","warn");return;}$("trCloudImportFile").click()});
    $("trCloudImportFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(f)importBackupFile(f);e.target.value=""});
    const oldSave=window.saveLocal;
    if(typeof oldSave==="function")window.saveLocal=function(){const result=oldSave.apply(this,arguments);queueCloudSave();return result;};
    const oldExternal=window.saveExternalSecurityStore;
    if(typeof oldExternal==="function")window.saveExternalSecurityStore=function(){const result=oldExternal.apply(this,arguments);queueCloudSave();return result;};
    const oldTodos=window.saveTodos;
    if(typeof oldTodos==="function")window.saveTodos=function(){const result=oldTodos.apply(this,arguments);queueCloudSave();return result;};
    // Lock saves the complete register to TenderRegisterCurrentDataDB-v1 and then
    // clears the in-memory `tenders` array. Cancel delayed autosync at lock time;
    // the persisted snapshot is uploaded instead, never the cleared array.
    document.addEventListener("secureLoginLocked",async()=>{
      clearTimeout(cloudSaveTimer);cloudSaveTimer=null;
      if(!client||!user||!cloudReady)return;
      try{
        const rows=await readStore("TenderRegisterCurrentDataDB-v1","current");
        const saved=rows.find(x=>x&&x.id==="current"&&Array.isArray(x.tenders));
        if(!saved||!saved.tenders.length){
          status("Lock completed. Automatic sync skipped because no non-empty persisted local snapshot was found; cloud data was protected.","warn");
          return;
        }
        const snap={schema:"TenderRegisterReliability-3",exportedAt:new Date().toISOString(),
          tenders:saved.tenders,externalEMDRegister:saved.externalEMDRegister||[],
          externalPBGRegister:saved.externalPBGRegister||[],todos:saved.todos||[],
          deletedProtection:await readStore("TenderRegisterReliabilityDB-v3","deleted"),
          reliabilityAudit:await readStore("TenderRegisterReliabilityDB-v3","audit")};
        snap.backupManifest={version:1,complete:true,sections:{tenders:snap.tenders.length,externalEMDRegister:snap.externalEMDRegister.length,externalPBGRegister:snap.externalPBGRegister.length,todos:snap.todos.length,deletedProtection:snap.deletedProtection.length,reliabilityAudit:snap.reliabilityAudit.length},includesTenderBidders:true,includesTenderStageData:true,includesTenderAuditHistory:true,includesStandaloneEMD:true,includesStandalonePBG:true,includesTodos:true,includesDeletedProtection:true,includesReliabilityAudit:true};
        await pushSnapshot(snap);
      }catch(e){status("Lock-time cloud sync skipped safely: "+(e.message||e),"warn");}
    });
  }
  document.addEventListener("DOMContentLoaded",bind,{once:true});
  if(document.readyState!=="loading")bind();
  function requireFileSession(){
    if(!client||!user)throw new Error("Sign in through Cloud Portal before using file storage.");
    return {client,user};
  }
  async function uploadFile({file,tender,category,notes}){
    const {client,user}=requireFileSession();
    if(!file||!tender?.id)throw new Error("A file and tender are required.");
    if(file.size>25*1024*1024)throw new Error("File exceeds the 25 MB limit.");
    const clean=(file.name||"document").normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"_").replace(/^\.+/,"").slice(-120)||"document";
    const token=(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2));
    const path=user.id+"/"+tender.id+"/"+token+"_"+clean;
    const up=await client.storage.from("tender-files").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type||"application/octet-stream"});
    if(up.error)throw up.error;
    const row={user_id:user.id,tender_id:tender.id,tender_ref:tender.bidRef||"",tender_name:tender.tenderName||"",category:String(category||"Other"),original_name:file.name||clean,storage_path:path,mime_type:file.type||"application/octet-stream",size_bytes:file.size,notes:String(notes||"").slice(0,500)};
    const ins=await client.from("tender_documents").insert(row).select("id").single();
    if(ins.error){
      await client.storage.from("tender-files").remove([path]);
      throw ins.error;
    }
    return ins.data;
  }
  async function listFiles(tenderId){
    const {client}=requireFileSession();
    const {data,error}=await client.from("tender_documents").select("id,tender_id,category,original_name,storage_path,mime_type,size_bytes,notes,created_at").eq("tender_id",tenderId).order("created_at",{ascending:false});
    if(error)throw error;return data||[];
  }
  async function fileUrl(fileId){
    const {client}=requireFileSession();
    const {data,error}=await client.from("tender_documents").select("storage_path").eq("id",fileId).single();
    if(error)throw error;
    const signed=await client.storage.from("tender-files").createSignedUrl(data.storage_path,300);
    if(signed.error)throw signed.error;return signed.data.signedUrl;
  }
  async function deleteFile(fileId){
    const {client}=requireFileSession();
    const {data,error}=await client.from("tender_documents").select("storage_path").eq("id",fileId).single();
    if(error)throw error;
    const removed=await client.storage.from("tender-files").remove([data.storage_path]);
    if(removed.error)throw removed.error;
    const deleted=await client.from("tender_documents").delete().eq("id",fileId);
    if(deleted.error)throw deleted.error;return true;
  }
  window.TenderRegisterCloud={
    open:openPanel,queueSave:queueCloudSave,
    getStatus:()=>({connected:!!user,ready:cloudReady,revision:cloudRevision}),
    uploadFile,listFiles,fileUrl,deleteFile
  };
})();
