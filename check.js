
/* Tender Register v191: complete corrected-data seed from user backup 2026-10-13; preserves existing Phase 7 reports and Restore Safety. */
const STAGES=["Specification Received","Tender Published","Technical Bid Opened","Preliminary","Sent to Technical Scrutiny","Technical Scrutiny Report","Demonstration","Techno-Commercial Stage","Price Bid Opened","Proposal Sent","Proposal Received","Negotiation Requested","Post Negotiation Proposal Sent","Post Negotiation Proposal Received","Contract Order","PBG Amount & Payment","Delivery"];
const CURRENT_REGISTER_SEED={"schema":"TenderRegisterReliability-3","exportedAt":"","tenders":[],"externalEMDRegister":[],"externalPBGRegister":[],"todos":[],"deletedProtection":[]};
const SEED=CURRENT_REGISTER_SEED.tenders||[];
const EMBEDDED_TENDERS=Array.isArray(SEED)?SEED.map(x=>({...x})):[];
window.EMBEDDED_TENDERS=EMBEDDED_TENDERS;
let tenders=EMBEDDED_TENDERS.map(x=>({...x})),view="dashboard",selectedId=null,searchTerm="",filterStage="all",registerProjectFilterState="all";
let externalEMDRegister=[], externalPBGRegister=[];
const CURRENT_DATA_MIGRATION_KEY="TR_MASTER_DATA_MIGRATION_2026_09_30_CURRENT_JSON";
function loadExternalSecurityStore(){try{externalEMDRegister=JSON.parse(safeGet("tender-register-external-emd")||"[]");if(!Array.isArray(externalEMDRegister))externalEMDRegister=[]}catch(e){externalEMDRegister=[]}try{externalPBGRegister=JSON.parse(safeGet("tender-register-external-pbg")||"[]");if(!Array.isArray(externalPBGRegister))externalPBGRegister=[]}catch(e){externalPBGRegister=[]}}
const IMPORTED_EMD_FROM_EXCEL=[];
const IMPORTED_PBG_FROM_EXCEL=[];
const SECURITY_IMPORT_VERSION = "v105_2026-09-25";
function applyImportedSecurityData(){
  const already=safeGet("tender-register-security-import-version");
  if(already===SECURITY_IMPORT_VERSION)return;
  const cleanName=s=>String(s||"").replace(/\\s+/g," ").trim().toLowerCase();
  const findT=(ref,name)=>{
    let t=ref?tenders.find(x=>String(x.bidRef||"")===String(ref)):null;
    if(!t&&name)t=tenders.find(x=>cleanName(x.tenderName)===cleanName(name));
    return t;
  };
  (IMPORTED_EMD_FROM_EXCEL||[]).forEach(d=>{
    const t=findT(d.tenderNo,d.tenderName);
    if(!t)return;
    const b=(t.bidders||[]).find(b=>cleanName(b.name)===cleanName(d.bidderName));
    if(!b)return;
    const st=({"Held / Received":"Received","Released / Refunded":"Refunded","Forfeited":"Forfeited","Encashed / Realised":"Encashed"}[d.disposition]||d.disposition||"Received");
    Object.assign(b,{
      emdAmount:d.emdAmount||"",emdDate:d.emdDate||"",emdInstrumentType:d.emdInstrumentType||"",emdInstrumentNo:d.emdInstrumentNo||"",
      emdInstrumentDate:d.emdInstrumentDate||"",emdReceiptNo:d.emdReceiptNo||"",emdSlipWithWhom:d.emdSlipWithWhom||"",emdStatus:st,
      emdReleased:st==="Refunded"?"Yes":"No",emdReleaseDate:d.emdReleaseDate||"",emdReleaseRef:d.emdReleaseRef||"",
      emdForfeitureDate:d.emdForfeitureDate||"",emdForfeitureRef:d.emdForfeitureRef||"",emdForfeitureReason:d.emdForfeitureReason||"",
      emdEncashed:st==="Encashed"?"Yes":"No",emdEncashDate:d.emdEncashDate||"",emdEncashAmount:d.emdEncashAmount||"",
      emdEncashRef:d.emdEncashRef||"",emdEncashBankRef:d.emdEncashBankRef||"",emdEncashReason:d.emdEncashReason||"",emdRemarks:d.emdRemarks||""
    });
  });
  (IMPORTED_PBG_FROM_EXCEL||[]).forEach(d=>{
    const t=findT(d.tenderNo,d.tenderName);
    if(!t)return;
    const q=(t.stageData=t.stageData||{}).pbg_payment=(t.stageData.pbg_payment||{});
    Object.assign(q,{
      pbgAmount:d.pbgAmount||"",status:d.status||"",submissionMode:d.submissionMode||"",pbgNo:d.pbgNo||"",bankName:d.bankName||"",
      issueDate:d.issueDate||"",receivedDate:d.receivedDate||"",validTo:d.validTo||"",releaseDate:d.releaseDate||"",releaseRef:d.releaseRef||"",
      claimDate:d.claimDate||"",claimRef:d.claimRef||"",claimRealisationAmount:d.claimRealisationAmount||"",
      claimRealisationDate:d.claimRealisationDate||"",claimRealisationRef:d.claimRealisationRef||""
    });
    if(d.status==="Received")q.paid="Yes"; else if(d.status==="Not Required")q.paid="No";
  });
  const keyOf=x=>x.id||((x.tenderNo||"")+"|"+(x.tenderName||"")+"|"+(x.bidderName||x.contractorName||"")+"|"+(x.emdAmount||x.pbgAmount||"")+"|"+(x.emdDate||x.receivedDate||""));
  const addUnique=(arr,item)=>{const key=keyOf(item);if(!arr.some(x=>keyOf(x)===key))arr.push(item);};
  (IMPORTED_EMD_FROM_EXCEL||[]).filter(d=>!findT(d.tenderNo,d.tenderName)).forEach(d=>addUnique(externalEMDRegister,d));
  (IMPORTED_PBG_FROM_EXCEL||[]).filter(d=>!findT(d.tenderNo,d.tenderName)).forEach(d=>addUnique(externalPBGRegister,d));
  saveExternalSecurityStore();
  try{safeSet("tender-register-security-import-version",SECURITY_IMPORT_VERSION);safeSet(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}
}
function saveExternalSecurityStore(){try{safeSet("tender-register-external-emd",JSON.stringify(externalEMDRegister));safeSet("tender-register-external-pbg",JSON.stringify(externalPBGRegister))}catch(e){}}
const STORAGE_KEY="tender-register-v5";
function safeGet(key){
  try{return window.localStorage.getItem(key)}catch(e){return null}
}
function safeSet(key,value){
  try{window.localStorage.setItem(key,value);return true}catch(e){return false}
}

/* AUTHORITATIVE CURRENT REGISTER PERSISTENCE
   LocalStorage is useful for small settings/authentication but the complete
   Tender Register can exceed Edge's file:// localStorage quota.  The live
   register therefore has a dedicated IndexedDB record as its authoritative
   persistence layer.  This is NOT a Backup/Recovery feature and has no UI. */
const CURRENT_PERSIST_DB='TenderRegisterCurrentDataDB-v1';
const CURRENT_PERSIST_STORE='current';
let currentPersistWriteTimer=null;
let currentPersistWritePromise=Promise.resolve();
function currentPersistSnapshot(){
  return {
    v:1,updatedAt:Date.now(),
    tenders:Array.isArray(tenders)?tenders.map(x=>ensure({...x})):[],
    externalEMDRegister:Array.isArray(externalEMDRegister)?externalEMDRegister.map(x=>({...x})):[],
    externalPBGRegister:Array.isArray(externalPBGRegister)?externalPBGRegister.map(x=>({...x})):[],
    todos:Array.isArray(todos)?todos.map(x=>({...x})):[]
  };
}
function openCurrentPersistDB(){
  return new Promise((resolve,reject)=>{
    if(!window.indexedDB)return reject(new Error('IndexedDB unavailable'));
    const req=indexedDB.open(CURRENT_PERSIST_DB,1);
    req.onupgradeneeded=()=>{try{req.result.createObjectStore(CURRENT_PERSIST_STORE,{keyPath:'id'})}catch(e){}};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error||new Error('IndexedDB open failed'));
  });
}
async function saveCurrentPersistStore(){
  try{
    const db=await openCurrentPersistDB(), payload={id:'current',...currentPersistSnapshot()};
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(CURRENT_PERSIST_STORE,'readwrite');
      tx.objectStore(CURRENT_PERSIST_STORE).put(payload);
      tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error||new Error('IndexedDB write failed')); tx.onabort=()=>reject(tx.error||new Error('IndexedDB write aborted'));
    });
    try{db.close()}catch(e){}
    return true;
  }catch(e){console.warn('Current register IndexedDB save failed',e);return false}
}
function queueCurrentPersistStore(){
  clearTimeout(currentPersistWriteTimer);
  currentPersistWriteTimer=setTimeout(()=>{
    const snapshot=currentPersistSnapshot();
    currentPersistWritePromise=currentPersistWritePromise.then(async()=>{
      try{
        const db=await openCurrentPersistDB();
        await new Promise((resolve,reject)=>{
          const tx=db.transaction(CURRENT_PERSIST_STORE,'readwrite');
          tx.objectStore(CURRENT_PERSIST_STORE).put({id:'current',...snapshot});
          tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error||new Error('IndexedDB write failed')); tx.onabort=()=>reject(tx.error||new Error('IndexedDB write aborted'));
        });
        try{db.close()}catch(e){}
      }catch(e){console.warn('Queued current register persistence failed',e)}
    });
  },120);
}
async function loadCurrentPersistStore(){
  try{
    const db=await openCurrentPersistDB();
    const d=await new Promise((resolve,reject)=>{
      const tx=db.transaction(CURRENT_PERSIST_STORE,'readonly');
      const rq=tx.objectStore(CURRENT_PERSIST_STORE).get('current');
      rq.onsuccess=()=>resolve(rq.result||null); rq.onerror=()=>reject(rq.error||new Error('IndexedDB read failed'));
    });
    try{db.close()}catch(e){}
    if(!d||!Array.isArray(d.tenders)||!d.tenders.length)return false;
    tenders=normaliseTenderData(d.tenders.map(x=>({...x})));
    if(Array.isArray(d.externalEMDRegister))externalEMDRegister=d.externalEMDRegister.map(x=>({...x}));
    if(Array.isArray(d.externalPBGRegister))externalPBGRegister=d.externalPBGRegister.map(x=>({...x}));
    if(Array.isArray(d.todos))todos=d.todos.map(x=>({...x}));
    tenders.forEach(recoverNITDatesFromAudit);
    return true;
  }catch(e){console.warn('Current register IndexedDB load failed',e);return false}
}
function normaliseTenderData(arr){
  if(!Array.isArray(arr))return [];
  return arr.map(ensure);
}

// DATA INTEGRITY: merge records without allowing an older/poorer copy to
// overwrite newer fields. This is used during recovery, login and migration.
function tenderRecordKey(t){
  return String(t?.id||t?.bidRef||t?.tenderRef||((t?.tenderName||'')+'|'+(t?.projectName||''))).trim();
}
function mergeObjectsDeep(a,b){
  if(a===undefined||a===null||a==='') return b;
  if(b===undefined||b===null||b==='') return a;
  if(Array.isArray(a)&&Array.isArray(b)){
    const map=new Map();
    a.forEach(x=>{if(x&&typeof x==='object')map.set(String(x.id||x.name||JSON.stringify(x)),x)});
    b.forEach(x=>{if(x&&typeof x==='object'){
      const k=String(x.id||x.name||JSON.stringify(x));
      map.set(k,map.has(k)?mergeObjectsDeep(map.get(k),x):x);
    }});
    return Array.from(map.values());
  }
  if(typeof a==='object'&&typeof b==='object'){
    const out={...a};
    Object.keys(b).forEach(k=>{out[k]=Object.prototype.hasOwnProperty.call(out,k)?mergeObjectsDeep(out[k],b[k]):b[k]});
    return out;
  }
  return b;
}
function mergeTenderRecords(a,b){
  const left=a||{}, right=b||{};
  const la=Number(left.updatedAt)||0, rb=Number(right.updatedAt)||0;
  // Prefer the newest complete record, then fill any blanks from the other copy.
  const newer=rb>=la?right:left;
  const older=rb>=la?left:right;
  return mergeObjectsDeep(older,newer);
}
function mergeTenderListsSafe(a,b){
  const map=new Map();
  [...(a||[]),...(b||[])].forEach(x=>{
    if(!x||typeof x!=='object')return;
    const k=tenderRecordKey(x); if(!k)return;
    map.set(k,map.has(k)?mergeTenderRecords(map.get(k),x):x);
  });
  return Array.from(map.values());
}

// Recover NIT dates if a previous save accidentally cleared the fields but the
// audit history proves that the dates had already been entered.
function recoverNITDatesFromAudit(t){
  const nit=t.stageData?.nit||(t.stageData.nit={});
  if(nit.putUpDate && nit.receivedDate)return;
  const history=Array.isArray(t.auditHistory)?t.auditHistory:[];
  for(const h of history){
    const text=String(h?.action||'');
    const m=text.match(/NIT Put Up:\s*([^;]+);\s*NIT Received On:\s*(.+)$/i);
    if(!m)continue;
    const toISO=v=>{
      const d=new Date(String(v).trim()+' 00:00:00');
      if(Number.isNaN(d.getTime()))return '';
      return d.toISOString().slice(0,10);
    };
    const put=toISO(m[1]), rec=toISO(m[2]);
    if(put && rec){nit.putUpDate ||= put; nit.receivedDate ||= rec; break;}
  }
}

// Secure-login bridge: expose the data merge/recovery helpers to the isolated login IIFE.
window.mergeTenderListsSafe = mergeTenderListsSafe;
window.recoverNITDatesFromAudit = recoverNITDatesFromAudit;

const DATA_MIGRATION_KEY=CURRENT_DATA_MIGRATION_KEY;

const $=s=>document.querySelector(s), num=v=>Number(String(v??"").replace(/,/g,""))||0;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const displayDate=v=>{if(v==null||String(v).trim()==="")return "—";const m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);if(m)return `${m[3]}/${m[2]}/${m[1]}`;const d=new Date(v);if(Number.isNaN(d.getTime()))return String(v);return d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"})};
const displayDateEsc=v=>esc(displayDate(v));
// Format stored ISO date/date-time values for every user-facing display.
// Storage remains ISO for reliable sorting, calculations and cloud sync.
const displayValue=v=>{
  if(v==null||v==="")return "";
  if(typeof v==="string" && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(v.trim()))return displayDate(v.trim());
  return String(v);
};
const printDateTime=()=>{const d=new Date();return d.toLocaleString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false})};
const money=v=>"₹"+num(v).toLocaleString("en-IN",{maximumFractionDigits:2}), pct=v=>(Number(v)||0).toFixed(2)+"%";
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}, newid=p=>p+"_"+Date.now()+"_"+Math.random().toString(36).slice(2,7);
const stageName=i=>STAGES[Math.max(0,Math.min(STAGES.length-1,Number(i)||0))], current=()=>tenders.find(t=>t.id===selectedId);
const ensure=t=>{
  t.bidders ||= [];t.items ||= [];t.stageData ||= {};t.documents ||= {};t.documentRecords ||= {};
  t.auditHistory ||= [];
  if(!t.dataQualityIgnored||typeof t.dataQualityIgnored!=="object")t.dataQualityIgnored={};
  if(t.stageIndex==null)t.stageIndex=0;
  if(t.stageSchemaVersion!==2 || t.stageData?.proposal || t.stageData?.negotiation){
    const sd=t.stageData; sd.nit ||= {}; sd.approval ||= {};
    if(sd.proposal){sd.proposal_sent ||= {}; if(!sd.proposal_sent.sentOn && sd.proposal.date)sd.proposal_sent.sentOn=sd.proposal.date; if(!sd.proposal_sent.notes && sd.proposal.notes)sd.proposal_sent.notes=sd.proposal.notes;}
    if(sd.negotiation){sd.negotiation_requested ||= {}; if(!sd.negotiation_requested.requestedOn && sd.negotiation.date)sd.negotiation_requested.requestedOn=sd.negotiation.date; if(!sd.negotiation_requested.required && sd.negotiation.required)sd.negotiation_requested.required=sd.negotiation.required; if(!sd.negotiation_requested.notes && sd.negotiation.notes)sd.negotiation_requested.notes=sd.negotiation.notes;}
    const oldIndex=Number(t.stageIndex), indexMap={10:10,11:12,12:15,13:16,14:17};
    if(Object.prototype.hasOwnProperty.call(indexMap,oldIndex))t.stageIndex=indexMap[oldIndex];
    t.stageSchemaVersion=2;
  }
  // v74: Representation & Corrigendum is no longer a separate workflow stage.
  // Preserve all representation/corrigendum data in stageData.representation,
  // but merge its former stage position into Tender Published and shift all
  // later current-stage indexes back by one. Historical audit entries are kept.
  if(!t.__trRepresentationMergedV74){
    const oldStage=Number(t.stageIndex);
    if(Number.isFinite(oldStage)){
      if(oldStage===2)t.stageIndex=1;
      else if(oldStage>=3)t.stageIndex=Math.min(STAGES.length-1,Math.max(0,oldStage-1));
    }
    if(Number.isFinite(Number(t.manualStageIndex))){
      const ms=Number(t.manualStageIndex);
      t.manualStageIndex=ms===2?1:ms>=3?Math.min(STAGES.length-1,Math.max(0,ms-1)):ms;
    }
    if(Number.isFinite(Number(t.__timelineFocusStage))){
      const fs=Number(t.__timelineFocusStage);
      t.__timelineFocusStage=fs===2?1:fs>=3?Math.min(STAGES.length-1,Math.max(0,fs-1)):fs;
    }
    t.__trRepresentationMergedV74=true;
  }
  const defaults={specification:{dateReceived:"",notes:"",revisedReceived:"No",revisedDate:"",revisedRef:"",revisedNotes:""},nit:{},published:{},representation:{},technical_opened:{},preliminary:{},sent_scrutiny:{},scrutiny_report:{},demonstration:{},techno_commercial:{},price_opened:{},proposal_sent:{},proposal_received:{},negotiation_requested:{},post_negotiation_proposal_sent:{},post_negotiation_proposal_received:{},approval:{},contract_order:{},pbg_payment:{},delivery:{},completion:{}};
  Object.entries(defaults).forEach(([k,v])=>{if(!t.stageData[k])t.stageData[k]={...v}});
  if(!t.stageData.nit.putUpDate && t.stageData.specification.nitPutUpDate)t.stageData.nit.putUpDate=t.stageData.specification.nitPutUpDate;
  if(!t.stageData.nit.receivedDate && t.stageData.specification.nitReceivedDate)t.stageData.nit.receivedDate=t.stageData.specification.nitReceivedDate;
  t.scrapped=!!t.scrapped; t.completed=!!t.completed; t.currentStatus=tenderLifecycleStatus(t);
  if(t.createdAt==null)t.createdAt=Date.now();
  const tob=t.stageData.technical_opened;
  if(tob){if(tob.validityDays==null)tob.validityDays=120; if(tob.bidExtensionDays==null)tob.bidExtensionDays=0; if(tob.bidExtensionRequestedOn==null)tob.bidExtensionRequestedOn=""; if(tob.bidExtensionStatus==null)tob.bidExtensionStatus="";}
  t.bidders.forEach(b=>{
    ["technicalQualification","commercialQualification","finalBidderStatus","disqualificationReason","evaluationRemarks","technicalDisqualificationReason","technicalEvaluationRemarks","commercialDisqualificationReason","commercialEvaluationRemarks","finalEvaluationRemarks"].forEach(k=>{if(b[k]==null)b[k]=""});
     if(!b.technicalDisqualificationReason && b.disqualificationReason)b.technicalDisqualificationReason=b.disqualificationReason;
     if(!b.technicalEvaluationRemarks && b.evaluationRemarks)b.technicalEvaluationRemarks=b.evaluationRemarks;
  });
  // Dedicated EMD/PBG records: preserve existing data and add only missing fields.
  t.bidders.forEach(b=>{
    if(b.emdStatus==null) b.emdStatus = b.emdPaid==="Yes" ? "Received" : "Pending";
    if(b.emdAmount==null) b.emdAmount=""; if(b.emdDate==null) b.emdDate="";
    ["emdInstrumentType","emdInstrumentNo","emdInstrumentDate","emdReceiptNo","emdSlipWithWhom","emdReleased","emdReleaseDate","emdReleasedToBy","emdReleaseRef","emdRemarks"].forEach(k=>{if(b[k]==null)b[k]="";});
    b.emdInstrumentType=normalizeEMDInstrumentType(b.emdInstrumentType);
  });
  t.stageData.pbg_payment ||= {};
  t.externalEMDRecords ||= [];
  t.externalPBGRecords ||= [];
  ["status","submissionMode","pbgNo","bankName","issueDate","receivedDate","validFrom","validTo","pbgWithWhom","ackNo","released","releaseDate","releasedToBy","releaseRef","claimInvoked","claimDate","claimRef","remarks"].forEach(k=>{if(t.stageData.pbg_payment[k]==null)t.stageData.pbg_payment[k]=""});
  return t;
};
function isTenderCompleted(t){return !!t.completed}
function tenderLifecycleStatus(t){if(t.scrapped)return "Tender Scrapped";if(t.completed)return "Tender Completed";return stageName(t.stageIndex)}
const DOCS=["PBG","Delivery / Completion"];
const docStatus=t=>DOCS.reduce((n,d)=>n+(t.documents?.[d]==="Available"||t.documents?.[d]==="Completed"?1:0),0);
function recordAudit(t,action){
  t.auditHistory ||= [];
  t.auditHistory.unshift({id:newid("h"),date:new Date().toISOString(),action,stage:stageName(t.stageIndex),user:"Local User"});
  t.auditHistory=t.auditHistory.slice(0,100);
}
function saveLocal(){
  const ok=safeSet(STORAGE_KEY,JSON.stringify(tenders));
  if(!ok)safeSet("tender-register-v4",JSON.stringify(tenders));
  // The authoritative working copy is updated on EVERY normal save, not only
  // after a manual restore. This prevents Lock/Login from ever reverting to an
  // older restore or embedded HTML seed.
  try{if(typeof saveManualRestoreAuthoritative==="function")saveManualRestoreAuthoritative()}catch(e){console.warn("Authoritative save skipped",e)}
  try{queueCurrentPersistStore()}catch(e){console.warn("Current persistence queue skipped",e)}
  try{if(window.TenderRegisterSecure?.isUnlocked())window.TenderRegisterSecure.queueSave?.()}catch(e){}
  return ok;
}
function loadLocal(){
  let x=null;
  try{x=JSON.parse(safeGet(STORAGE_KEY)||"null")}catch(e){x=null}
  if(!Array.isArray(x)){
    try{x=JSON.parse(safeGet("tender-register-v4")||"null")}catch(e){x=null}
  }
  // IMPORTANT: existing browser data is authoritative. Never overwrite a user's
  // current register merely because this HTML contains an older embedded seed.
  // The embedded seed is only a fallback for a genuinely empty/new browser context.
  const migrated=safeGet(DATA_MIGRATION_KEY)==='1';
  if(Array.isArray(x) && x.length>0){
    tenders=normaliseTenderData(x);
  }else{
    tenders=normaliseTenderData(EMBEDDED_TENDERS.map(v=>({...v})));
  }
  tenders.forEach(recoverNITDatesFromAudit);
  loadExternalSecurityStore();
  // Existing standalone EMD/PBG browser data is authoritative as well. Only use
  // the embedded seed when no existing external register is present.
  if(!(Array.isArray(externalEMDRegister)&&externalEMDRegister.length) && Array.isArray(CURRENT_REGISTER_SEED.externalEMDRegister))
    externalEMDRegister=CURRENT_REGISTER_SEED.externalEMDRegister.map(v=>({...v}));
  if(!(Array.isArray(externalPBGRegister)&&externalPBGRegister.length) && Array.isArray(CURRENT_REGISTER_SEED.externalPBGRegister))
    externalPBGRegister=CURRENT_REGISTER_SEED.externalPBGRegister.map(v=>({...v}));
  // Migrate any older external records from tender-linked storage into the standalone registers.
  tenders.forEach(t=>{(t.externalEMDRecords||[]).forEach(x=>{if(!externalEMDRegister.some(r=>r.id===x.id)) externalEMDRegister.push({...x,tenderId:t.id,tenderNo:t.bidRef||t.tenderRef||"",tenderName:t.tenderName||""});});(t.externalPBGRecords||[]).forEach(x=>{if(!externalPBGRegister.some(r=>r.id===x.id)) externalPBGRegister.push({...x,tenderId:t.id,tenderNo:t.bidRef||t.tenderRef||"",tenderName:t.tenderName||""});});});
  applyImportedSecurityData();
  saveExternalSecurityStore();
  try{safeSet(STORAGE_KEY,JSON.stringify(tenders));safeSet(DATA_MIGRATION_KEY,'1')}catch(e){}
}

// On every new build, prefer the user's latest Reliability Centre backup when it
// contains newer tender edits than the browser's ordinary localStorage copy.
// This prevents an older embedded HTML seed from replacing recent work.
async function refreshFromLatestReliabilityBackup(){
  try{
    // Never let an internal/legacy backup overwrite an existing browser register.
    try{const existing=JSON.parse(safeGet(STORAGE_KEY)||"null");if(Array.isArray(existing)&&existing.length)return false}catch(e){}

    if(!window.indexedDB)return false;
    const db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('TenderRegisterReliabilityDB-v3',3);
      req.onupgradeneeded=()=>{};
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error||new Error('IndexedDB unavailable'));
    });
    let rows=[];
    try{
      rows=await new Promise((resolve,reject)=>{
        const tx=db.transaction('backups','readonly');
        const rq=tx.objectStore('backups').getAll();
        rq.onsuccess=()=>resolve(rq.result||[]);
        rq.onerror=()=>reject(rq.error||new Error('Backup read failed'));
      });
    }finally{try{db.close()}catch(e){}}
    const latest=rows.filter(r=>r&&r.data&&Array.isArray(r.data.tenders))
      .sort((a,b)=>(Number(b.version||0)-Number(a.version||0))||String(b.createdAt||'').localeCompare(String(a.createdAt||'')))[0];
    if(!latest)return false;
    const backupList=normaliseTenderData(latest.data.tenders.map(v=>({...v})));
    const maxUpdated=list=>list.reduce((m,t)=>Math.max(m,Number(t?.updatedAt||t?.createdAt||0)),0);
    // Browser localStorage is the authoritative working copy. Reliability backups
    // are recovery copies, not an automatic source of truth. In particular, a
    // manually restored JSON backup must never be replaced on startup by an older
    // internal backup merely because that backup has a later backup timestamp.
    if(Array.isArray(tenders) && tenders.length) return false;
    const localMax=maxUpdated(tenders||[]), backupMax=maxUpdated(backupList);
    if(!backupList.length || backupMax<=localMax) return false;
    const blocked=new Set((Array.isArray(latest.data.deletedProtection)?latest.data.deletedProtection:[]).map(x=>String(x.key||'')));
    tenders=backupList.filter(x=>x&&!blocked.has(String(x.id||'')));
    tenders.forEach(recoverNITDatesFromAudit);
    if(Array.isArray(latest.data.externalEMDRegister))externalEMDRegister=latest.data.externalEMDRegister.map(v=>({...v}));
    if(Array.isArray(latest.data.externalPBGRegister))externalPBGRegister=latest.data.externalPBGRegister.map(v=>({...v}));
    if(Array.isArray(latest.data.todos))todos=latest.data.todos.map(v=>({...v}));
    saveExternalSecurityStore();
    try{safeSet(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}
    try{render();}catch(e){}
    window.__latestReliabilityBackupLoaded=latest.version;
    return true;
  }catch(e){console.warn('Latest Reliability backup refresh skipped',e);return false}
}

let todos=[];
function loadTodos(){
  let stored=[];
  try{const x=JSON.parse(safeGet("tender-register-todos")||"[]");stored=Array.isArray(x)?x:[]}catch(e){stored=[]}
  // Restore the two To-Do entries recovered for the 22-10-2026 v231 seed.
  // Keep all existing user To-Dos and add only recovered IDs that are missing.
  const recovered=Array.isArray(CURRENT_REGISTER_SEED?.todos)?CURRENT_REGISTER_SEED.todos:[];
  const byId=new Map();
  stored.forEach(x=>{if(x&&x.id)byId.set(String(x.id),x)});
  recovered.forEach(x=>{if(x&&x.id&&!byId.has(String(x.id)))byId.set(String(x.id),{...x})});
  todos=[...byId.values()];
  // Persist the merged To-Do list immediately so the recovered entries survive logout/reload.
  try{safeSet("tender-register-todos",JSON.stringify(todos))}catch(e){}
}
function saveTodos(){safeSet("tender-register-todos",JSON.stringify(todos))}
function todoStatusClass(x){return x.done?"done":x.priority==="High"?"high":x.priority==="Medium"?"medium":"normal"}
function hasPlacedContractOrder(t){
  if(!t || t.scrapped || /scrapped/i.test(String(t.currentStatus||''))) return false;
  const co=t.stageData&&t.stageData.contract_order||{};
  return !!(String(co.orderRef||'').trim() || String(co.orderDate||'').trim());
}
function notificationEvents(){
  const now=today(), out=[];
  tenders.filter(t=>!t.scrapped).forEach(t=>{
    const p=t.stageData?.pbg_payment||{},paid=p.paid==="Yes"||!!p.paidDate||p.status==="Paid";
    const notRequired=String(p.required||p.pbgRequired||'').toLowerCase()==='no'||String(p.status||'').toLowerCase()==='not required';
    if(hasPlacedContractOrder(t)&&p.dueDate&&!paid&&!notRequired){
      const d=new Date(p.dueDate+"T00:00:00"),n=new Date(now+"T00:00:00"),diff=Math.floor((d-n)/86400000);
      if(diff<=0)out.push({kind:diff<0?"PBG Overdue":"PBG Due Today",date:p.dueDate,title:"PBG Due",detail:t.tenderName,t});
      else if(diff<=7)out.push({kind:"PBG Upcoming",date:p.dueDate,title:"PBG Due",detail:`${t.tenderName} — due in ${diff} day(s)`,t});
    }
    const bv=tenderBidValidity(t);
    if(!bv.stopped&&bv.remaining!==null&&bv.remaining<=40&&bv.remaining>0)
      out.push({kind:"Bid Validity",date:bv.expiry,title:`Bid validity: ${bv.remaining} day(s) left`,detail:t.tenderName,t});
  });
  todos.filter(x=>!x.done&&x.dueDate).forEach(x=>{
    const d=new Date(x.dueDate+"T00:00:00"),n=new Date(now+"T00:00:00"),diff=Math.floor((d-n)/86400000);
    if(diff<=0)out.push({kind:diff<0?"To-Do Overdue":"To-Do Today",date:x.dueDate,title:todoDisplayTitle(x),detail:`${todoTenderName(x)} — ${todoStageName(x)}`,todo:x});
    else if(diff<=7)out.push({kind:"To-Do Upcoming",date:x.dueDate,title:todoDisplayTitle(x),detail:`${todoTenderName(x)} — ${todoStageName(x)} — due in ${diff} day(s)`,todo:x});
  });
  // Standalone PBG register alerts: use only explicit record status and validity date.
  (Array.isArray(externalPBGRegister)?externalPBGRegister:[]).forEach(p=>{
    const validTo=String(p.validTo||"").trim(),status=String(p.status||"").trim().toLowerCase();
    if(!validTo||status==="released")return;
    const d=new Date(validTo+"T00:00:00"),n=new Date(now+"T00:00:00");
    if(Number.isNaN(d.getTime()))return;
    const diff=Math.floor((d-n)/86400000);
    if(diff<0)out.push({kind:"PBG Expired",date:validTo,title:"Standalone PBG expired",detail:`${p.contractorName||p.tenderName||"PBG record"} — ${p.pbgNo||p.contractOrderRef||p.tenderNo||"Reference not recorded"}`,pbg:p});
    else if(diff<=30)out.push({kind:diff===0?"PBG Expires Today":"PBG Expiry Upcoming",date:validTo,title:"Standalone PBG validity",detail:`${p.contractorName||p.tenderName||"PBG record"} — ${p.pbgNo||p.contractOrderRef||p.tenderNo||"Reference not recorded"} — ${diff} day(s) remaining`,pbg:p});
  });
  // EMD release follow-up: only flag records explicitly marked Received, not released,
  // for tenders already completed or where the bidder is explicitly not selected.
  tenders.filter(t=>!t.scrapped).forEach(t=>(t.bidders||[]).forEach(b=>{
    const status=String(b.emdStatus||"").trim().toLowerCase();
    const released=String(b.emdReleased||"").trim().toLowerCase();
    const notSelected=String(b.selected||"").trim().toLowerCase()==="no";
    if(status!=="received"||released==="yes"||!((t.completed)||notSelected))return;
    out.push({kind:"EMD Release Follow-up",date:now,title:"EMD release to review",detail:`${b.name||"Bidder"} — ${t.tenderName} — ${t.bidRef||"Tender reference not recorded"}`,t});
  }));
  return out.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
}
function renderNotifications(){
  const ev=notificationEvents(),todayCount=ev.filter(x=>x.kind.includes("Today")||x.kind.includes("Overdue")||x.kind.includes("Expired")||x.kind.includes("Follow-up")).length;
  const rows=ev.map(x=>`<tr class="clickable" ${x.t?`data-open="${esc(x.t.id)}"`:""}><td>${displayDateEsc(x.date)}</td><td><span class="badge ${(x.kind.includes("Overdue")||x.kind.includes("Expired"))?"bad":(x.kind.includes("Today")||x.kind.includes("Follow-up"))?"warn":"blue"}">${esc(x.kind)}</span></td><td>${esc(x.title)}</td><td>${esc(x.detail)}</td></tr>`).join("");
  $("#app").innerHTML=`<div class="title">Notifications</div><div class="muted" style="margin-bottom:16px">Current-date dues, overdue actions, upcoming deadlines and important tender alerts.</div>
  <div class="kpirow"><div class="metric">Today / Overdue<b>${todayCount}</b></div><div class="metric">Next 7 Days<b>${ev.length}</b></div><div class="metric">Bid Validity ≤40 Days<b>${ev.filter(x=>x.kind==="Bid Validity").length}</b></div><div class="metric">PBG Expiry Alerts<b>${ev.filter(x=>x.kind.includes("PBG Expiry")||x.kind.includes("PBG Expires")||x.kind==="PBG Expired").length}</b></div><div class="metric">EMD Release Follow-ups<b>${ev.filter(x=>x.kind==="EMD Release Follow-up").length}</b></div></div>
  <div class="card"><h2>Notification Centre</h2><div class="tablewrap"><table><thead><tr><th>Date</th><th>Type</th><th>Notification</th><th>Tender / Details</th></tr></thead><tbody>${rows||'<tr><td colspan="4">No current notifications or upcoming dues.</td></tr>'}</tbody></table></div></div>`;
  bindOpenRows();
}
function todoDisplayTitle(x){
  return x.notes||x.text||x.stagePreparation||"To-Do";
}
function todoTenderName(x){
  if(x.tenderId){const t=tenders.find(t=>t.id===x.tenderId);if(t)return t.tenderName||t.nitNo||"Selected Tender"}
  return x.tenderName||"General / Personal";
}
function todoStageName(x){return x.stagePreparation||x.stage||"General / Other"}
function todoNormalise(x){
  if(!x.tenderId&&x.tenderName){const t=tenders.find(t=>t.tenderName===x.tenderName);if(t)x.tenderId=t.id}
  if(!x.notes&&x.text)x.notes=x.text;
  if(!x.stagePreparation&&x.stage)x.stagePreparation=x.stage;
  if(!x.priority)x.priority="Normal";
  return x;
}
function renderTodo(){
  todos=todos.map(todoNormalise);
  const todayStr=today(),active=todos.filter(x=>!x.done),done=todos.filter(x=>x.done);
  const tenderOptions=tenders.filter(t=>!t.scrapped).map(t=>`<option value="${esc(t.id)}">${esc(t.tenderName||t.nitNo||"Untitled Tender")}${t.nitNo?` — ${esc(t.nitNo)}`:""}</option>`).join("");
  const stageOptions=STAGES.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("");
  const rows=active.map(x=>`<div class="todo-card ${todoStatusClass(x)}">
    <div><input type="checkbox" data-todo-done="${esc(x.id)}"></div>
    <div class="todo-main">
      <div class="todo-text">${esc(todoTenderName(x))}</div>
      <div class="todo-meta"><span class="todo-chip">${esc(todoStageName(x))}</span><span class="todo-chip">${x.dueDate?`Due: ${displayDateEsc(x.dueDate)}`:"No due date"}</span><span class="todo-chip">${esc(x.priority||"Normal")}</span></div>
      <div class="todo-notes">${esc(todoDisplayTitle(x))}</div>
    </div>
    <div class="row-actions"><button class="btn small" data-todo-edit="${esc(x.id)}">✎ Edit</button><button class="btn small" data-todo-delete="${esc(x.id)}">Delete</button></div>
  </div>`).join("");
  const completed=done.map(x=>`<div class="todo-card done"><div><input type="checkbox" data-todo-done="${esc(x.id)}" checked></div><div class="todo-main"><div class="todo-text">${esc(todoTenderName(x))}</div><div class="todo-meta"><span class="todo-chip">${esc(todoStageName(x))}</span><span class="todo-chip">Completed</span></div><div class="todo-notes">${esc(todoDisplayTitle(x))}</div></div><div class="row-actions"><button class="btn small" data-todo-edit="${esc(x.id)}">✎ Edit</button><button class="btn small" data-todo-delete="${esc(x.id)}">Delete</button></div></div>`).join("");
  const selectedTender="";
  const selectedStage="";
  $("#app").innerHTML=`<div class="title">To-Do / Work Preparation</div><div class="muted" style="margin-bottom:16px">Create a clear work item against a tender, identify the stage being prepared, and record the action or notes. Due date and priority are optional.</div>
  <div class="card sticky-create"><h2>Add Work To-Do</h2><div class="grid todo-create-grid">
    <div class="field"><label>Name of Tender</label><select id="todoTender"><option value="">General / Personal</option>${tenderOptions}</select></div>
    <div class="field"><label>Stage / Preparation</label><select id="todoStage"><option value="">General / Other</option>${stageOptions}</select><div class="todo-stage-help">Select the tender stage or work being prepared.</div></div>
    <div class="field"><label>Notes / Action Required</label><textarea id="todoNotes" rows="2" placeholder="e.g. Prepare NIT draft and verify revised specification"></textarea></div>
    <div class="field"><label>Due Date</label><input id="todoDate" type="date"></div>
    <div class="field"><label>Priority</label><select id="todoPriority"><option>Normal</option><option>Medium</option><option>High</option></select></div>
  </div><button class="btn primary" id="addTodo">＋ Add To-Do</button></div>
  <div class="card"><div class="toolbar"><h2 style="margin:0">My Pending Work</h2><span class="badge blue">${active.length}</span></div>${rows||'<div class="muted">No pending To-Dos.</div>'}</div>
  <div class="card"><h2>Completed</h2>${completed||'<div class="muted">No completed items.</div>'}</div>`;
  $("#addTodo").onclick=()=>{
    const tenderId=$("#todoTender").value, stagePreparation=$("#todoStage").value, notes=$("#todoNotes").value.trim(), dueDate=$("#todoDate").value, priority=$("#todoPriority").value;
    if(!notes){alert("Enter Notes / Action Required.");return}
    const tender=tenders.find(t=>t.id===tenderId);
    todos.unshift({id:"todo_"+Date.now(),tenderId:tenderId||"",tenderName:tender?.tenderName||"",stagePreparation:stagePreparation||"",notes,text:notes,dueDate,priority,done:false,createdAt:Date.now()});
    saveTodos();renderTodo();
  };
  document.querySelectorAll("[data-todo-done]").forEach(el=>el.onchange=()=>{const x=todos.find(x=>x.id===el.dataset.todoDone);if(x){x.done=el.checked;saveTodos();renderTodo()}});
  document.querySelectorAll("[data-todo-edit]").forEach(el=>el.onclick=()=>{
    const x=todos.find(item=>String(item.id)===String(el.dataset.todoEdit)); if(!x)return;
    const tenderLabel=todoTenderName(x), stageLabel=todoStageName(x);
    const title=prompt("Edit work item / notes:",String(todoDisplayTitle(x)||"")); if(title===null)return;
    const cleanTitle=title.trim(); if(!cleanTitle){alert("Notes / Action Required cannot be blank.");return;}
    const tenderChoices=[{id:"",label:"General / Personal"},...tenders.filter(t=>!t.scrapped).map(t=>({id:String(t.id),label:String(t.tenderName||t.nitNo||"Untitled Tender")+(t.nitNo?" — "+t.nitNo:"")}))];
    const tenderMenu=tenderChoices.map((o,i)=>`${i}. ${o.label}`).join("\n");
    const currentIndex=Math.max(0,tenderChoices.findIndex(o=>o.id===String(x.tenderId||"")));
    const tenderPick=prompt("Choose tender by number (0 = General / Personal):\n"+tenderMenu,String(currentIndex)); if(tenderPick===null)return;
    let tenderIndex=Number(tenderPick); if(!Number.isInteger(tenderIndex)||tenderIndex<0||tenderIndex>=tenderChoices.length){alert("Invalid tender selection. No changes saved.");return;}
    const stageChoices=["General / Other",...STAGES];
    const stageMenu=stageChoices.map((o,i)=>`${i}. ${o}`).join("\n");
    const oldStageIndex=Math.max(0,stageChoices.findIndex(o=>o===String(x.stagePreparation||"")));
    const stagePick=prompt("Choose stage by number:\n"+stageMenu,String(oldStageIndex)); if(stagePick===null)return;
    const stageIndex=Number(stagePick); if(!Number.isInteger(stageIndex)||stageIndex<0||stageIndex>=stageChoices.length){alert("Invalid stage selection. No changes saved.");return;}
    const due=prompt("Due date (YYYY-MM-DD, blank for none):",String(x.dueDate||"")); if(due===null)return;
    if(due.trim()&&!/^\d{4}-\d{2}-\d{2}$/.test(due.trim())){alert("Use date format YYYY-MM-DD. No changes saved.");return;}
    const priority=prompt("Priority (Normal, Medium, High):",String(x.priority||"Normal")); if(priority===null)return;
    const allowedPriority=["Normal","Medium","High"];
    if(!allowedPriority.some(p=>p.toLowerCase()===priority.trim().toLowerCase())){alert("Priority must be Normal, Medium, or High. No changes saved.");return;}
    const chosen=tenderChoices[tenderIndex];
    x.notes=cleanTitle;x.text=cleanTitle;x.tenderId=chosen.id;x.tenderName=chosen.id?(tenders.find(t=>String(t.id)===chosen.id)?.tenderName||chosen.label):"";x.stagePreparation=stageIndex===0?"":stageChoices[stageIndex];x.dueDate=due.trim();x.priority=allowedPriority.find(p=>p.toLowerCase()===priority.trim().toLowerCase());x.updatedAt=Date.now();
    saveTodos();renderTodo();
  });
  document.querySelectorAll("[data-todo-delete]").forEach(el=>el.onclick=()=>{if(!confirm("Delete this work item?"))return;todos=todos.filter(x=>x.id!==el.dataset.todoDelete);saveTodos();renderTodo()});
}
function calendarEventsForMonth(year,month){
  const ev=[];
  // Include all recorded GeM bid end dates in the month, even if the technical
  // bid opening has since been recorded. This calendar is a historical/planning
  // view, not only a list of pending closing dates.
  tenders.filter(t=>!t.scrapped).forEach(t=>{
    const pub=t.stageData?.published||{};
    const date=String(pub.closingDate||t.bidEndDate||t.closingDate||"").trim();
    if(!date)return;
    const d=new Date(date+"T00:00:00");
    if(!Number.isNaN(d.getTime())&&d.getFullYear()===year&&d.getMonth()===month)
      ev.push({date,title:"Bid End Date",detail:`${t.tenderName||"Untitled Tender"} — ${t.bidRef||pub.tenderRef||"Tender reference not recorded"}`,kind:"Bid Closing",t,action:"Bid end date"});
  });
  // notificationEvents() also contains To-Do reminders. Exclude those here,
  // because the To-Do records are added separately below; otherwise each item
  // appears twice on the calendar.
  notificationEvents().filter(x=>!String(x.kind||"").startsWith("To-Do ")).forEach(x=>{
    const d=new Date(x.date+"T00:00:00");
    if(!Number.isNaN(d.getTime())&&d.getFullYear()===year&&d.getMonth()===month)ev.push(x);
  });
  todos.filter(x=>x.dueDate).forEach(x=>{
    const d=new Date(x.dueDate+"T00:00:00");
    if(!Number.isNaN(d.getTime())&&d.getFullYear()===year&&d.getMonth()===month)
      ev.push({date:x.dueDate,title:todoDisplayTitle(x),detail:`${todoTenderName(x)} — ${todoStageName(x)}`,todo:x,kind:x.done?"Completed":"To-Do"});
  });
  return ev;
}
let calendarCursor=new Date(today()+"T00:00:00");
function renderMonthCalendar(){
  const y=calendarCursor.getFullYear(),m=calendarCursor.getMonth(),first=new Date(y,m,1),last=new Date(y,m+1,0),start=(first.getDay()+6)%7,days=last.getDate(),ev=calendarEventsForMonth(y,m),todayStr=today();
  const cells=[];for(let i=0;i<start;i++)cells.push('<div class="cal-day empty"></div>');
  for(let d=1;d<=days;d++){const ds=`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`,items=ev.filter(x=>x.date===ds);cells.push(`<div class="cal-day ${ds===todayStr?"today":""}" data-cal-date="${ds}"><div class="cal-number">${d}</div>${items.slice(0,3).map(x=>`<div class="cal-event" title="${esc([x.title,x.detail].filter(Boolean).join(" — "))}">${esc(x.title)}${x.t&&x.t.tenderName?` — ${esc(x.t.tenderName)}`:x.detail?` — ${esc(x.detail)}`:""}</div>`).join("")}${items.length>3?`<div class="muted">+${items.length-3} more</div>`:""}</div>`)}
  $("#app").innerHTML=`<div class="title">Calendar</div><div class="muted" style="margin-bottom:16px">Click any day to see its current tender dues, notifications and personal To-Dos.</div>
  <div class="card"><div class="toolbar"><button class="btn" id="calPrev">‹</button><h2 id="calTitle" style="margin:0 12px">${first.toLocaleString("en-IN",{month:"long",year:"numeric"})}</h2><button class="btn" id="calNext">›</button><button class="btn primary" id="calToday" style="margin-left:auto">Today</button></div>
  <div class="month-grid"><div class="weekday">Mon</div><div class="weekday">Tue</div><div class="weekday">Wed</div><div class="weekday">Thu</div><div class="weekday">Fri</div><div class="weekday">Sat</div><div class="weekday">Sun</div>${cells.join("")}</div></div><div id="calDetails"></div>`;
  $("#calPrev").onclick=()=>{calendarCursor=new Date(y,m-1,1);renderMonthCalendar()};
  $("#calNext").onclick=()=>{calendarCursor=new Date(y,m+1,1);renderMonthCalendar()};
  $("#calToday").onclick=()=>{calendarCursor=new Date(today()+"T00:00:00");renderMonthCalendar()};
  document.querySelectorAll("[data-cal-date]").forEach(el=>el.onclick=()=>showCalendarDay(el.dataset.calDate));
  showCalendarDay(todayStr);
}
function showCalendarDay(ds){
  const items=calendarEventsForMonth(Number(ds.slice(0,4)),Number(ds.slice(5,7))-1).filter(x=>x.date===ds);
  $("#calDetails").innerHTML=`<div class="card"><h2>${displayDate(ds)}</h2>${items.map(x=>`<div class="notice" ${x.t?"data-open=\""+esc(x.t.id)+"\"":""}><b>${esc(x.title||"Calendar item")}</b><br><span class="muted">${esc(x.kind||"Event")} · ${esc(x.detail||"")}</span></div>`).join("")}${!items.length?'<div class="muted">No recorded bid end dates, dues, notifications or To-Dos for this day.</div>':""}</div>`;
  document.querySelectorAll("#calDetails [data-open]").forEach(el=>el.onclick=()=>{selectedId=el.dataset.open;openTender()});
}

function tenderMatches(t){
 const q=String(searchTerm||"").trim().toLowerCase();
 const co=t.stageData?.contract_order||{};
 const searchable=[
  t.tenderName,t.eSarkarNo,t.bidRef,t.projectName,t.projectSite,t.indentingDept,
  t.modeOfTender,t.tenderType,t.currentStatus,t.nextAction,t.nextActionDate,t.notes,
  co.l1Bidder,co.orderNo,co.orderDate,co.orderValue,co.contractOrderNo,
  ...(Array.isArray(t.items)?t.items.flatMap(x=>[x?.name,x?.itemName,x?.description,x?.quantity]):[]),
  ...(Array.isArray(t.bidders)?t.bidders.flatMap(b=>[b?.name,b?.emdStatus,b?.emdInstrumentNo,b?.emdReceiptNo,b?.emdRemarks,b?.remarks,b?.qualification,b?.priceRank,b?.priceQuoted]):[])
 ];
 const okQ=!q||searchable.some(x=>String(x??"").toLowerCase().includes(q));
 return okQ&&(filterStage==="all"||Number(t.stageIndex)===Number(filterStage));
}
function filteredActive(){return tenders.filter(t=>!t.scrapped&&!t.completed&&!t.completed&&tenderMatches(t))}
function filteredAll(){return tenders.filter(tenderMatches)}
function tenderIsScrapped(t){return !!t?.scrapped || /scrapped/i.test(String(t?.currentStatus||""));}
function filteredLifecycle(status){return tenders.filter(t=>tenderMatches(t)&&(status==="all"?true:status==="active"?(!tenderIsScrapped(t)&&!t.completed):status==="scrapped"?tenderIsScrapped(t):status==="completed"?!!t.completed&&!tenderIsScrapped(t):true))}
function render(){document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===view));({dashboard:renderDashboard,tenders:renderTenders,reports:renderReports,contractorders:renderContractOrders,emd:renderEMD,pbg:renderPBG,bidderparticipation:renderBidderParticipation,variance:renderVariance,calendar:renderCalendar,notifications:renderNotifications,todo:renderTodo,monthcalendar:renderMonthCalendar,actions:renderActions,documents:renderDocuments,financial:renderFinancial,compare:renderCompare,history:renderHistory,intelligence:window.renderProcurementIntelligence}[view]||renderDashboard)()}
function bindOpenRows(){document.querySelectorAll("[data-open]").forEach(r=>r.addEventListener("click",e=>{if(e.target.closest("button,input,select,textarea,a"))return;selectedId=r.dataset.open;openTender()}))}

function showActionDetails(title, items){
  const old=$("#actionDetailModal"); if(old) old.remove();
  const isQuality=String(title||"").toLowerCase().includes("data quality");
  const esc2=typeof esc==="function"?esc:(x=>String(x??""));
  const ignoredItems=isQuality?tenders.flatMap(t=>Object.entries(t.dataQualityIgnored||{}).filter(([,v])=>v).map(([issueKey])=>({t,issueKey,detail:({projectSite:"Project Site missing",technicalOpeningDate:"Technical Bid Opening date missing",dateSequence:"Date sequence needs review"}[issueKey]||issueKey)}))):[];
  const rows=items.map(x=>`<div class="action-detail-item" data-open="${esc2(x.t.id)}">
    <div style="display:flex;align-items:flex-start;gap:10px">
      <div style="flex:1"><b>${esc2(x.t.tenderName||"Untitled Tender")}</b>
        <div class="action-detail-meta"><strong>${esc2(x.t.bidRef||"No Tender No.")}</strong> • ${esc2(x.detail||"")}</div>
      </div>
      ${isQuality&&x.issueKey?`<button class="btn" type="button" data-ignore-quality="1" data-id="${esc2(x.t.id)}" data-issue="${esc2(x.issueKey)}" style="white-space:nowrap">Ignore</button>`:""}
    </div>
  </div>`).join("");
  const ignoredHtml=isQuality&&ignoredItems.length?`<div style="margin-top:16px;padding-top:12px;border-top:1px solid #e5e7eb"><h3 style="margin:0 0 8px">Ignored Issues</h3><div class="muted" style="margin-bottom:8px">These have been deliberately acknowledged and will not appear as active data-quality issues.</div>${ignoredItems.map(x=>`<div class="action-detail-item" style="cursor:default"><div style="display:flex;align-items:center;gap:10px"><div style="flex:1"><b>${esc2(x.t.tenderName||"Untitled Tender")}</b><div class="action-detail-meta"><strong>${esc2(x.t.bidRef||"No Tender No.")}</strong> • ${esc2(x.detail)}</div></div><button class="btn" type="button" data-restore-quality="1" data-id="${esc2(x.t.id)}" data-issue="${esc2(x.issueKey)}">Restore</button></div></div>`).join("")}</div>`:"";
  $("body").insertAdjacentHTML("beforeend",`<div class="action-detail-modal" id="actionDetailModal">
    <div class="action-detail-panel">
      <button class="action-detail-close" id="closeActionDetail">✕ Close</button>
      <h2>${esc2(title)}</h2>
      <div class="muted">${items.length} record${items.length===1?"":"s"}. Click any tender to open its complete editable record.</div>
      <div class="action-detail-list">${rows||"<div class='muted' style='padding:20px 0'>No active data-quality issues.</div>"}</div>
      ${ignoredHtml}
    </div>
  </div>`);
  $("#closeActionDetail").onclick=()=>$("#actionDetailModal")?.remove();
  $("#actionDetailModal").onclick=e=>{if(e.target.id==="actionDetailModal")$("#actionDetailModal").remove()};
  $("#actionDetailModal").querySelectorAll("[data-ignore-quality]").forEach(btn=>btn.onclick=e=>{
    e.stopPropagation(); const t=tenders.find(x=>x.id===btn.dataset.id); if(!t)return;
    t.dataQualityIgnored=t.dataQualityIgnored||{}; t.dataQualityIgnored[btn.dataset.issue]=true;
    try{saveLocal();}catch(err){}
    $("#actionDetailModal")?.remove();
    if(typeof renderDashboard==="function")renderDashboard();
  });
  $("#actionDetailModal").querySelectorAll("[data-restore-quality]").forEach(btn=>btn.onclick=e=>{
    e.stopPropagation(); const t=tenders.find(x=>x.id===btn.dataset.id); if(!t)return;
    if(t.dataQualityIgnored)delete t.dataQualityIgnored[btn.dataset.issue];
    try{saveLocal();}catch(err){}
    showActionDetails(title,items);
  });
  $("#actionDetailModal").querySelectorAll(".action-detail-item[data-open]").forEach(r=>r.onclick=e=>{if(e.target.closest("button"))return;selectedId=r.dataset.open;$("#actionDetailModal").remove();openTender()});
}

function bindMetricDetails(){
  document.querySelectorAll("[data-detail-type]").forEach(el=>el.onclick=()=>{
    const type=el.dataset.detailType, td=new Date(today()+"T00:00:00");
    let items=[];
    if(type==="bid40") items=tenders.filter(t=>!t.scrapped&&!t.completed&&tenderBidValidity(t).remaining!==null&&tenderBidValidity(t).remaining<=40&&tenderBidValidity(t).remaining>0).map(t=>({t,detail:`${tenderBidValidity(t).remaining} day(s) bid validity left`}));
    showActionDetails(el.dataset.detailTitle||"Tender Details",items);
  });
}


let dashboardTenderFilterState="all";
let dashboardProjectFilterState="all";
window.tenderStatusFilter="all";

function estimateOf(list){return (list||[]).reduce((a,t)=>a+num(t.estimateAmount),0)}

function renderDashboard(){
 const df=dashboardTenderFilterState||"all";
 window.tenderStatusFilter=df;
 const dashboardTenders=tenders.filter(t=>{
   if(df==="active") return !tenderIsScrapped(t)&&!t.completed;
   if(df==="scrapped") return tenderIsScrapped(t);
   if(df==="completed") return !!t.completed&&!tenderIsScrapped(t);
   return true;
 });
 $("#app").innerHTML=`<div class="toolbar dashboard-main-toolbar"><div style="width:100%"><div class="title">Tender Dashboard & Register</div>
<div class="master-version-status">Master v2 · Consolidated Tender Management Register · Phase 5 enhancements</div><div id="masterControlCentre"><div class="muted">MASTER CONTROL CENTRE</div></div><div class="muted">Dashboard summary followed by the complete Tender Register, organized by Project Site.</div></div></div>
 <div class="dashboard-actions" style="display:flex;align-items:center;gap:8px;margin-top:12px;margin-bottom:4px;flex-wrap:wrap"><button class="btn primary" id="printDashboardFiltered">🖨 Print Dashboard</button><span class="badge good">${dashboardTenders.length} tenders in dashboard</span></div>
 <div id="combinedTenderRegister" style="margin-top:16px"></div>`;
 $("#printDashboardFiltered").onclick=()=>printDashboard();
 bindOpenRows();bindMetricDetails();
 if(typeof renderTendersInto==="function")renderTendersInto(document.getElementById("combinedTenderRegister"),renderDashboard);
}

function currentStageDetails(t){
 const s=Number(t.stageIndex), d=t.stageData||{}, fmt=(label,val)=>val?`${label}: ${displayValue(val)}`:"";
 switch(s){
  case 0:return [fmt("Initial Received",d.specification?.dateReceived),d.specification?.revisedReceived==="Yes"?fmt("Revised Received",d.specification?.revisedDate||"Yes"):""].filter(Boolean).join(" · ")||"Specification received";
  case 1:return [fmt("Published",d.published?.publishDate),fmt("Closing",d.published?.closingDate),fmt("Representation",d.representation?.representationDate),fmt("Required",d.representation?.representationRequired),fmt("Corrigendum",d.representation?.corrigendumIssued)].filter(Boolean).join(" · ")||"Tender published";
  case 2:return [fmt("Opened",d.technical_opened?.openingDate),fmt("Bids",d.technical_opened?.notes)].filter(Boolean).join(" · ")||"Technical bid opening";
  case 3:return [fmt("Preliminary",d.preliminary?.preliminaryDate),fmt("Documents",d.preliminary?.documentsVerified)].filter(Boolean).join(" · ")||"Preliminary scrutiny";
  case 4:return [fmt("Sent",d.sent_scrutiny?.sentDate),fmt("To",d.sent_scrutiny?.sentTo)].filter(Boolean).join(" · ")||"Sent for technical scrutiny";
  case 5:return [fmt("Report",d.scrutiny_report?.reportDate),d.scrutiny_report?.notes||""].filter(Boolean).join(" · ")||"Technical scrutiny report";
  case 6:return [fmt("Demo",d.demonstration?.date),fmt("Location",d.demonstration?.location),fmt("Required",d.demonstration?.required)].filter(Boolean).join(" · ")||"Demonstration";
  case 7:return fmt("Date",d.techno_commercial?.date)||"Techno-commercial scrutiny";
  case 8:return fmt("Opened",d.price_opened?.openingDate)||"Price bid opening";
  case 9:return fmt("Proposal",d.proposal_sent?.sentOn)||"Proposal sent";
  case 10:return fmt("Received",d.proposal_received?.receivedOn)||"Proposal received";
  case 11:return [fmt("Negotiation",d.negotiation_requested?.required),fmt("Date",d.negotiation_requested?.requestedOn)].filter(Boolean).join(" · ")||"Negotiation requested";
  case 12:return fmt("Sent",d.post_negotiation_proposal_sent?.sentOn)||"Post-negotiation proposal sent";
  case 13:return fmt("Received",d.post_negotiation_proposal_received?.receivedOn)||"Post-negotiation proposal received";
  case 14:return [fmt("Order",d.contract_order?.orderDate),fmt("Ref",d.contract_order?.orderRef)].filter(Boolean).join(" · ")||"Contract order";
  case 15:return [fmt("Paid",d.pbg_payment?.paidDate),fmt("Due",d.pbg_payment?.dueDate),fmt("Status",d.pbg_payment?.paid)].filter(Boolean).join(" · ")||"PBG";
  case 16:return [fmt("Expected",d.delivery?.expectedDate),fmt("Actual",d.delivery?.actualDate),fmt("Status",d.delivery?.status)].filter(Boolean).join(" · ")||"Delivery / Completion";
  default:return "";
 }
}

function renderTenders(targetEl,rerenderFn){
 const target=targetEl||$("#app");
 const rerender=rerenderFn||renderTenders;
 const rerenderRegisterOnly=()=>renderTenders(target,rerenderRegisterOnly);
 const sf=dashboardTenderFilterState||window.tenderStatusFilter||"all";
 const baseVisible=filteredLifecycle(sf);
 const visible=registerProjectFilterState==="all"?baseVisible:baseVisible.filter(t=>String((t.projectName||"").trim()||"Project Not Specified")===registerProjectFilterState);
 target.innerHTML=`<div class="toolbar"><div><div class="title">Tender Register</div><div class="muted">Tenders are organized by Project Site. Click any tender row to open its complete editable record.</div>${registerProjectFilterState!=="all"?`<div class="notice" style="margin-top:6px">Project filter: <b>${esc(registerProjectFilterState)}</b> <button type="button" class="btn" id="clearRegisterProjectFilter" style="margin-left:8px">Show All Projects</button></div>`:""}</div>
 <input id="search" placeholder="Search tender, eSarkar file no., reference, project, department..." value="${esc(searchTerm)}" style="max-width:340px;margin-left:auto">
 <select id="stageFilter" style="max-width:220px"><option value="all">All stages</option>${STAGES.map((s,i)=>`<option value="${i}" ${String(filterStage)===String(i)?"selected":""}>${i+1}. ${esc(s)}</option>`).join("")}</select>
 <div class="row-actions" style="margin-left:auto"><button class="btn primary" id="addTender">＋ New Tender</button></div></div>
 <div class="register-counts"><span><b>Total Tenders:</b> ${visible.length}</span><span><b>Active:</b> ${visible.filter(t=>!t.scrapped&&!t.completed).length}</span><span><b>Scrapped:</b> ${visible.filter(t=>t.scrapped).length}</span><span><b>Completed:</b> ${visible.filter(t=>t.completed).length}</span></div>
 <div class="tablewrap"><table class="tender-register-table"><thead><tr><th>Tender</th><th>eSarkar File No.</th><th>Mode</th><th>Department</th><th>Project Site</th><th>Estimate</th><th>Current Stage</th><th>Current Stage Details</th></tr></thead><tbody>
 ${(()=>{
   const groups={};
   visible.forEach(t=>{const p=(t.projectName||"").trim()||"Project Site Not Specified";(groups[p]??=[]).push(t)});
   const projects=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
   return projects.map(project=>`
     <tr class="project-group-row"><td colspan="8"><div class="project-group-title">${esc(project)} <span class="muted">(${groups[project].length} tender${groups[project].length===1?"":"s"})</span></div></td></tr>
     ${groups[project].map(t=>`<tr class="clickable ${t.scrapped?"scrapped-row":""}" data-open="${esc(t.id)}"><td>${esc(t.tenderName)}<div class="muted">${esc(t.bidRef||"")}</div>${t.scrapped?'<span class="badge scrapped">SCRAPPED</span>':t.completed?'<span class="badge completed">COMPLETED</span>':""}</td><td>${esc(t.eSarkarNo||"—")}</td><td>${esc(t.modeOfTender||"")}</td><td>${esc(t.indentingDept||"")}</td><td>${esc(t.projectName||"—")}</td><td>${money(t.estimateAmount)}</td><td><span class="badge blue">${esc(tenderLifecycleStatus(t))}</span></td><td>${esc(currentStageDetails(t)||"—")}</td></tr>`).join("")}
   `).join("") || '<tr><td colspan="8">No tenders found.</td></tr>';
 })()}
 </tbody></table></div>`;
 target.querySelector("#search").oninput=e=>{searchTerm=e.target.value;rerenderRegisterOnly()};
 target.querySelector("#stageFilter").onchange=e=>{filterStage=e.target.value;rerenderRegisterOnly()};
 const clearProjectFilter=target.querySelector("#clearRegisterProjectFilter");if(clearProjectFilter)clearProjectFilter.onclick=()=>{registerProjectFilterState="all";rerenderRegisterOnly()};
 target.querySelector("#addTender").onclick=newTender;
 target.querySelectorAll("[data-open]").forEach(r=>r.addEventListener("click",e=>{if(e.target.closest("button,input,select,textarea,a"))return;selectedId=r.dataset.open;openTender()}));
}
function renderTendersInto(target,rerender){if(target)renderTenders(target,rerender);}
function printTenderRegister(){
 const sf=dashboardTenderFilterState||window.tenderStatusFilter||"all";
 const visible=filteredLifecycle(sf);
 const stageLabel=filterStage!=="all"?STAGES[Number(filterStage)]||"All stages":"All stages";
 const statusLabel=sf==="active"?"Active Tenders":sf==="scrapped"?"Scrapped Tenders":sf==="completed"?"Completed Tenders":"All Tenders";
 const searchLabel=searchTerm?esc(searchTerm):"All";
 const groups={};
 visible.forEach(t=>{const p=(t.projectName||"").trim()||"Project Site Not Specified";(groups[p]??=[]).push(t)});
 let serial=0;
 const rows=Object.keys(groups).sort((a,b)=>a.localeCompare(b)).map(project=>`<tr class="project-group-row"><td colspan="9"><b>${esc(project)}</b> <span class="muted">(${groups[project].length} tender${groups[project].length===1?"":"s"})</span></td></tr>${groups[project].map(t=>`<tr>
   <td>${++serial}</td>
   <td><b>${esc(t.tenderName||"—")}</b><div class="muted">${esc(t.bidRef||"")}</div>${t.scrapped?'<span class="badge">SCRAPPED</span>':t.completed?'<span class="badge">COMPLETED</span>':""}</td>
   <td>${esc(t.eSarkarNo||"—")}</td>
   <td>${esc(t.modeOfTender||"—")}</td>
   <td>${esc(t.indentingDept||"—")}</td>
   <td>${esc(t.projectName||"—")}</td>
   <td style="text-align:right">${money(t.estimateAmount)}</td>
   <td>${esc(tenderLifecycleStatus(t))}</td>
   <td>${esc(currentStageDetails(t)||"—")}</td>
 </tr>`).join("")}`).join("")||'<tr><td colspan="9">No tenders found.</td></tr>';
 const html=`<div class="print-section">
   <h1>Tender Register</h1>
   <div class="meta"><b>Printed:</b> ${esc(new Date().toLocaleString())} &nbsp; | &nbsp; <b>Records:</b> ${visible.length} &nbsp; | &nbsp; <b>Status:</b> ${esc(statusLabel)} &nbsp; | &nbsp; <b>Stage:</b> ${esc(stageLabel)} &nbsp; | &nbsp; <b>Search:</b> ${searchLabel}</div>
   <table><thead><tr><th>No.</th><th>Tender</th><th>eSarkar File No.</th><th>Mode</th><th>Department</th><th>Project</th><th>Estimate</th><th>Current Stage</th><th>Stage Details</th></tr></thead><tbody>${rows}</tbody></table>
 </div>`;
 printHtml(html,"Tender Register");
}
function newTender(){
 const t=ensure({id:newid("t"),createdAt:Date.now(),updatedAt:Date.now(),bidders:[],tenderName:"",modeOfTender:"GeM Portal",tenderType:"",indentingDept:"",projectName:"",eSarkarNo:"",queryAsked:"N/A",queryDetails:"",currentStatus:"Specification Received",nextAction:"",nextActionDate:"",notes:"",estimateAmount:"",stageIndex:0,stageSchemaVersion:2,stageData:{specification:{dateReceived:"",notes:""},nit:{putUpDate:"",receivedDate:""},technical_opened:{validityDays:120,bidExtensionDays:0,bidExtensionRequestedOn:"",bidExtensionStatus:""},approval:{approvalDate:""},completion:{completedDate:""}},documents:{},auditHistory:[],scrapped:false,bidRef:"",items:[]});
 tenders.unshift(t);selectedId=t.id;saveLocal();openTender();
}
function openTender(){
 const t=ensure(current());if(!t){view="dashboard";render();return}view="dashboard";
 $("#app").innerHTML=`<div class="toolbar"><button class="btn" id="backList">← Back</button><div><div class="title">${esc(t.tenderName||"New Tender")}</div><div class="muted">${esc(t.bidRef||"No reference")} • ${esc(tenderLifecycleStatus(t))}</div></div>
 <div class="row-actions" style="margin-left:auto"><button class="btn good" id="saveTender">✓ Save</button><button class="btn" id="tenderDossier">📁 Tender Dossier</button><button class="btn primary" id="nextStage">→ Next Stage</button><button class="btn warn" id="prevStage">← Previous Stage</button><button class="btn danger" id="scrapTender">${t.scrapped?"↩ Restore Tender":"✕ Scrap Tender"}</button>${t.scrapped?'<button class="btn" id="archiveScrappedTender">📦 Archive Tender</button>':""}${t.completed?'<button class="btn" id="restoreCompleted">↩ Reopen as Active</button>':'<button class="btn success" id="completeTender">✓ Mark Tender Completed</button>'}<button class="btn danger" id="permanentDeleteTender">🗑 Permanent Delete</button></div></div>
 <div class="stagebar">${STAGES.map((s,i)=>`<button class="stagepill ${i===Number(t.stageIndex)?"active":""} ${i<Number(t.stageIndex)?"done":""}" data-stage="${i}"><b>${i+1}.</b> ${esc(s)}</button>`).join("")}</div><div id="editor"></div>`;
 document.querySelectorAll("[data-stage]").forEach(b=>b.onclick=()=>{collectTender(t);delete t.__timelineFocusStage;t.stageIndex=Math.max(0,Math.min(STAGES.length-1,Number(b.dataset.stage)));t.currentStatus=stageName(t.stageIndex);recordAudit(t,"Stage changed to "+stageName(t.stageIndex));saveLocal();openTender()});
 $("#backList").onclick=()=>{selectedId=null;view="dashboard";render()};$("#saveTender").onclick=()=>{collectTender(t);recordAudit(t,"Tender record saved");saveLocal();flash("Saved");};
 $("#nextStage").onclick=()=>{collectTender(t);delete t.__timelineFocusStage;t.stageIndex=Math.min(STAGES.length-1,Number(t.stageIndex)+1);t.currentStatus=stageName(t.stageIndex);recordAudit(t,"Moved to "+stageName(t.stageIndex));saveLocal();openTender()};
 $("#prevStage").onclick=()=>{collectTender(t);delete t.__timelineFocusStage;t.stageIndex=Math.max(0,Number(t.stageIndex)-1);t.currentStatus=stageName(t.stageIndex);recordAudit(t,"Moved back to "+stageName(t.stageIndex));saveLocal();openTender()};
 $("#scrapTender").onclick=()=>{const isScrapped=!!t.scrapped;const msg=isScrapped?"Restore this tender to the active register?":"Mark this tender as SCRAPPED? It will remain counted in Total Tenders, but will be excluded from Active Work, Due Dates and Notifications.";if(confirm(msg)){t.scrapped=!isScrapped;if(t.scrapped)t.completed=false;t.updatedAt=Date.now();t.currentStatus=tenderLifecycleStatus(t);recordAudit(t,t.scrapped?"Tender scrapped":"Tender restored");saveLocal();selectedId=null;view="dashboard";render()}}; 
 if($("#completeTender"))$("#completeTender").onclick=()=>{if(confirm("Mark this tender as TENDER COMPLETED? This should be used when the item has been delivered and the tender work is complete.")){t.completed=true;t.scrapped=false;t.currentStatus="Tender Completed";t.stageIndex=Math.max(0,Math.min(STAGES.length-1,16));t.stageData=t.stageData||{};t.stageData.delivery=t.stageData.delivery||{};t.stageData.delivery.status="Completed";t.stageData.completion=t.stageData.completion||{};t.stageData.completion.completedDate=t.stageData.delivery.actualDate||today();t.completedAt=t.stageData.completion.completedDate;t.nextAction="—";t.nextActionDate="";t.updatedAt=Date.now();recordAudit(t,"Tender completed — item delivered / work completed");saveLocal();selectedId=null;view="dashboard";render()}}; 
 if($("#archiveScrappedTender"))$("#archiveScrappedTender").onclick=()=>{
   if(!t.scrapped){alert("Only a scrapped tender can be archived.");return}
   if(confirm("Archive this SCRAPPED tender? The record will remain recoverable and will not be permanently deleted.")){
      try{window.__saveReliabilityBackup?.('Before tender archive')}catch(e){}
      t.archived=true;t.updatedAt=Date.now();recordAudit(t,"Tender archived");
      saveLocal();selectedId=null;view="dashboard";render();
   }
 };
 if($("#restoreCompleted"))$("#restoreCompleted").onclick=()=>{if(confirm("Reopen this completed tender as an Active Tender?")){t.completed=false;t.currentStatus=stageName(t.stageIndex);t.updatedAt=Date.now();recordAudit(t,"Tender reopened from completed status");saveLocal();openTender()}};
 if($("#permanentDeleteTender"))$("#permanentDeleteTender").onclick=()=>{if(typeof permanentDeleteAnyTender==="function")permanentDeleteAnyTender(t)};
 renderEditor(t);
}
function updateTenderTypeVisibility(mode,t){
  // Tender Type remains available even if Mode of Tender is blank or changed.
  // Do not hide, disable, or clear the user's selected tender type.
  const wrap=document.querySelector("[data-tender-type-wrap]");
  const sel=document.querySelector('[data-k="tenderType"]');
  if(wrap)wrap.style.display="";
  if(sel)sel.disabled=false;
}

function tenderTimelineEvents(t){
  const sd=t.stageData||{}, nit=sd.nit||{}, spec=sd.specification||{}, pub=sd.published||{},
    tob=sd.technical_opened||{}, ss=sd.sent_scrutiny||{}, sr=sd.scrutiny_report||{},
    tc=sd.techno_commercial||{}, po=sd.price_opened||{}, ps=sd.proposal_sent||{},
    pr=sd.proposal_received||{}, nr=sd.negotiation_requested||sd.negotiation||{},
    pns=sd.post_negotiation_proposal_sent||{}, pnr=sd.post_negotiation_proposal_received||{},
    ap=sd.approval||{}, co=sd.contract_order||{}, pbg=sd.pbg_payment||{}, del=sd.delivery||{},
    comp=sd.completion||{};
  return [
    ["Specification Received",spec.dateReceived,"specification","dateReceived"],
    ["NIT Put Up",nit.putUpDate,"nit","putUpDate"],
    ["NIT Received On",nit.receivedDate,"nit","receivedDate"],
    ["Tender Published",pub.publishDate,"published","publishDate"],
    ["Technical Bid Opened",tob.openingDate,"technical_opened","openingDate"],
    ["Technical Scrutiny Sent On",ss.sentDate,"sent_scrutiny","sentDate"],
    ["Technical Scrutiny Received On",sr.reportDate,"scrutiny_report","reportDate"],
    ["Techno-Commercial Scrutiny Sent On",tc.sentOn,"techno_commercial","sentOn"],
    ["Techno-Commercial Scrutiny Received On",tc.receivedOn,"techno_commercial","receivedOn"],
    ["Price Bid Opened",po.openingDate,"price_opened","openingDate"],
    ["Proposal Sent",ps.sentOn || (sd.proposal||{}).date,"proposal_sent","sentOn"],
    ["Proposal Received",pr.receivedOn,"proposal_received","receivedOn"],
    ["Negotiation Requested",nr.requestedOn||nr.date,"negotiation_requested","requestedOn"],
    ["Post-Negotiation Proposal Sent",pns.sentOn,"post_negotiation_proposal_sent","sentOn"],
    ["Post-Negotiation Proposal Received",pnr.receivedOn,"post_negotiation_proposal_received","receivedOn"],
    ["Approval",ap.approvalDate,"approval","approvalDate"],
    ["Contract Order",co.orderDate,"contract_order","orderDate"],
    ["PBG",pbg.paidDate || (pbg.paid==="Yes"?pbg.dueDate:""),"pbg_payment","paidDate"],
    ["Delivery",del.actualDate,"delivery","actualDate"],
    ["Completed",comp.completedDate || (t.completed?t.completedAt:""),"completion","completedDate"]
  ];
}
function timelineDateDisplay(v){
  if(!v)return "Pending";
  const d=new Date(String(v).length===10?v+"T00:00:00":v);
  if(Number.isNaN(d.getTime()))return String(v);
  return displayDate(v);
}
function renderTenderTimeline(t){
  const events=tenderTimelineEvents(t);
  let lastDone=-1;
  events.forEach((e,i)=>{if(e[1])lastDone=i});
  const stageMap={
    "Specification Received":0,"NIT Put Up":0,"NIT Received On":0,
    "Tender Published":1,"Technical Bid Opened":2,"Technical Scrutiny sent on":4,
    "Technical Scrutiny received on":5,"Techno-Commercial Scrutiny sent on":7,
    "Techno-Commercial Scrutiny received on":7,"Price Bid Opened":8,
    "Proposal Sent":9,"Proposal Received":10,"Negotiation Requested":11,
    "Post-Negotiation Proposal Sent":12,"Post-Negotiation Proposal Received":13,
    "Approval":14,"Contract Order":14,"PBG":15,"Delivery":16,"Completed":16
  };
  const rows=events.map((e,i)=>{
    const done=!!e[1], current=!done && i===lastDone+1, target=(stageMap[e[0]] ?? (Number(t.stageIndex)||0));
    return `<div class="timeline-item ${done?"done":"missing"} ${current?"current":""}" data-timeline-stage="${target}" title="${done?"Click to view this entry":"Click to enter this missing entry"}">
      <div class="timeline-marker">${done?"✓":(i+1)}</div>
      <div class="timeline-content">
        <div class="timeline-title">${esc(e[0])}</div>
        <div class="timeline-date">${done?esc(timelineDateDisplay(e[1])):"Not recorded"}</div>
        <div class="timeline-jump-hint">${done?"Click to view / edit":"Click to enter missing date"}</div>
      </div>
    </div>`;
  }).join("");
  return `<div class="card tender-timeline-card">
    <div class="toolbar">
      <div><h2 style="margin:0">3. Tender Timeline</h2><div class="muted">Chronological record of the tender from specification through completion. Representation / corrigendum is recorded within Tender Published and is not a separate workflow stage. Click any entry to jump directly to its stage; missing entries open for editing without changing the actual current stage.</div></div>
      <span class="badge blue">${events.filter(e=>e[1]).length}/${events.length} recorded</span>
    </div>
    <div class="timeline">${rows}</div>
  </div>`;
}
function auditTimelineChanges(t,before){
  const after=tenderTimelineEvents(t);
  const changed=[];
  after.forEach(e=>{
    const old=before.find(x=>x[0]===e[0]);
    if(old && String(old[1]||"")!==String(e[1]||"")){
      changed.push(`${e[0]}: ${e[1]?timelineDateDisplay(e[1]):"cleared"}`);
    }
  });
  if(changed.length) recordAudit(t,"Timeline updated — "+changed.join("; "));
}

function bidderStageEvaluationEditor(t,s){
 const opts=(v,arr)=>arr.map(x=>`<option value="${esc(x)}" ${String(v||"")===x?"selected":""}>${esc(x||"Select")}</option>`).join("");
 const tech=["","Pending","Qualified","Disqualified","N.A."], comm=["","Pending","Qualified","Disqualified","N.A."], fin=["","L-1","L-2","L-3","Selected","Not Selected","Disqualified","N.A."];
 const rows=(t.bidders||[]).map((b,i)=>({b,i})).filter(({b})=>s!==8||String(b.commercialQualification||"").trim().toLowerCase()!=="disqualified").map(({b,i})=>{
 if(s===5) return `<tr><td>${i+1}</td><td><b>${esc(b.name||"Unnamed Bidder")}</b></td><td><select data-bi="${i}" data-bk="technicalQualification">${opts(b.technicalQualification,tech)}</select></td><td><input data-bi="${i}" data-bk="technicalDisqualificationReason" value="${esc(b.technicalDisqualificationReason||"")}" placeholder="Only if applicable"></td><td><input data-bi="${i}" data-bk="technicalEvaluationRemarks" value="${esc(b.technicalEvaluationRemarks||"")}" placeholder="Optional"></td></tr>`;
 if(s===7) return `<tr><td>${i+1}</td><td><b>${esc(b.name||"Unnamed Bidder")}</b></td><td><select data-bi="${i}" data-bk="commercialQualification">${opts(b.commercialQualification,comm)}</select></td><td><input data-bi="${i}" data-bk="commercialDisqualificationReason" value="${esc(b.commercialDisqualificationReason||"")}" placeholder="Only if applicable"></td><td><input data-bi="${i}" data-bk="commercialEvaluationRemarks" value="${esc(b.commercialEvaluationRemarks||"")}" placeholder="Optional"></td></tr>`;
  return `<tr><td>${i+1}</td><td><b>${esc(b.name||"Unnamed Bidder")}</b></td><td><input class="price-quote-input" data-bi="${i}" data-bk="priceQuoted" data-price-quote="${i}" type="number" min="0" step="0.01" value="${esc(b.priceQuoted||"")}" placeholder="Enter quoted price"></td><td><span class="badge blue price-rank-badge" data-price-rank="${i}">${esc(b.priceRank||"—")}</span></td><td><input data-bi="${i}" data-bk="finalEvaluationRemarks" value="${esc(b.finalEvaluationRemarks||"")}" placeholder="Optional"></td></tr>`;
 }).join("");
 if(!rows) return `<div class="notice">Add bidders in the Bidder Register above to record the ${s===5?"technical":s===7?"commercial":"final price-bid"} evaluation.</div>`;
 if(s===5) return `<div class="stage-evaluation"><div class="muted stage-evaluation-note">Record the bidder-wise technical scrutiny result received at this stage.</div><div class="tablewrap"><table><thead><tr><th>#</th><th>Bidder</th><th>Technical Qualification</th><th>Disqualification Reason</th><th>Evaluation Remarks</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
 if(s===7) return `<div class="stage-evaluation"><div class="muted stage-evaluation-note">Record the bidder-wise techno-commercial scrutiny result received at this stage.</div><div class="tablewrap"><table><thead><tr><th>#</th><th>Bidder</th><th>Commercial Qualification</th><th>Disqualification Reason</th><th>Evaluation Remarks</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
 return `<div class="stage-evaluation price-stage-evaluation"><div class="muted stage-evaluation-note">Enter the bidder-wise quoted price only at this stage. Rank is calculated automatically from the quoted prices (lowest valid quote = L-1).</div><div class="tablewrap"><table class="price-bid-stage-table"><thead><tr><th>#</th><th>Bidder</th><th>Price Quoted ₹</th><th>Auto Rank</th><th>Evaluation Remarks</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
function renderPhase3Reports(){
 const host=document.getElementById('phase3RecordControlHost');if(!host)return;
 const chronology=[];
 const pairs=[["Specification Received","specification","dateReceived","NIT Put Up","nit","putUpDate"],["NIT Received","nit","receivedDate","Publication","published","publishDate"],["Publication","published","publishDate","Technical Bid Opening","technical_opened","openingDate"],["Technical Scrutiny","scrutiny_report","reportDate","Price Bid Opening","price_opened","openingDate"],["Price Bid Opening","price_opened","openingDate","Proposal","proposal_sent","sentOn"],["Proposal Received","proposal_received","receivedOn","Approval","approval","approvalDate"],["Approval","approval","approvalDate","Contract Order","contract_order","orderDate"],["Contract Order","contract_order","orderDate","Delivery","delivery","actualDate"]];
 tenders.filter(t=>!t.scrapped).forEach(t=>pairs.forEach(p=>{const a=t.stageData?.[p[1]]?.[p[2]]||"",b=t.stageData?.[p[4]]?.[p[5]]||"";if(a&&b&&b<a)chronology.push({t,from:p[0],to:p[3],a,b});}));
 const chronoRows=chronology.map(x=>`<tr class="clickable" data-open="${esc(x.t.id)}"><td>${esc(x.t.bidRef||"—")}</td><td>${esc(x.t.tenderName||x.t.tenderName||"—")}</td><td>${esc(x.from)}</td><td>${esc(x.a)}</td><td>${esc(x.to)}</td><td>${esc(x.b)}</td></tr>`).join("");
 host.innerHTML=`<div class="card p3-section"><div class="toolbar"><div><h2 style="margin:0">Date Chronology Check</h2><div class="muted">Only entered dates are checked. Blank optional dates are ignored.</div></div></div><div class="tablewrap"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Earlier Event</th><th>Date</th><th>Later Event</th><th>Date</th></tr></thead><tbody>${chronoRows||'<tr><td colspan="6">No date-sequence issues found among recorded dates.</td></tr>'}</tbody></table></div></div>`;
 bindOpenRows();
}

function renderEditor(t){
 const actualStage=Number(t.stageIndex);
 const s=Number.isInteger(Number(t.__timelineFocusStage)) ? Number(t.__timelineFocusStage) : actualStage;
 $("#editor").innerHTML=`<details class="card tender-details" ${s<=2?'open':''}><summary class="tender-details-summary"><span><b>1. Tender Details</b><small>Basic tender information, eSarkar file, estimate and notes</small></span><span class="badge good">EDITABLE · Click to ${s<=2?'collapse':'expand'}</span></summary>
 <div class="tender-details-body"><div class="toolbar"><div><div class="muted">These fields are directly editable.</div></div></div>
 <div class="grid">${field("Tender Name","tenderName",t.tenderName)}${field("Mode of Tender","modeOfTender",t.modeOfTender)}${tenderTypeField(t)}${field("Indenting Department","indentingDept",t.indentingDept)}${field("Project Site","projectName",t.projectSite||t.projectName)}
 ${field("Tender Reference / Bid Ref","bidRef",t.bidRef)}${field("eSarkar File No.","eSarkarNo",t.eSarkarNo)}${field("Estimate Amount (₹)","estimateAmount",t.estimateAmount,"number")}
 <div class="field full"><label>Notes</label><textarea data-k="notes">${esc(t.notes||"")}</textarea></div></div>
 <div class="current-status-bar"><div><span class="muted">Current Status</span><strong>${esc(tenderLifecycleStatus(t))}</strong></div><div><span class="muted">Current Stage</span><strong>${actualStage+1} of ${STAGES.length}</strong></div></div></div></details>
 ${Number.isInteger(Number(t.__timelineFocusStage)) ? `<div class="timeline-edit-banner"><span>Editing timeline entry: <b>${esc(stageName(s))}</b><br><small>Actual current stage remains <b>${esc(stageName(actualStage))}</b>.</small></span><button class="btn small" id="returnCurrentStage">↩ Return to Current Stage</button></div>` : ""}<div class="card"><h2>2. ${Number.isInteger(Number(t.__timelineFocusStage))?"Timeline Entry":"Current Stage"} — ${esc(stageName(s))}</h2><div id="stageEditor">${stageForm(t,s)}</div></div>
 ${renderTenderTimeline(t)}
 <div class="card"><div class="toolbar"><h2 style="margin:0">4. Bidder Register</h2><button class="btn blue small" id="addBidder" style="margin-left:auto">＋ Add Bidder</button></div>${bidderTable(t)}</div>
 <div class="card"><h2>5. Live Summary</h2><div class="grid2"><div class="notice">${proposalComparison(t)}</div><div class="notice">${pbgLive(t)}</div></div></div>`;
 document.querySelectorAll("[data-k]").forEach(el=>["input","change"].forEach(evt=>el.addEventListener(evt,()=>{
   t[el.dataset.k]=el.value;
   t.updatedAt=Date.now();
   if(el.dataset.k==="modeOfTender") updateTenderTypeVisibility(el.value,t);
   try{safeSet(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}
 })));
 document.querySelectorAll("[data-skey]").forEach(el=>["input","change"].forEach(evt=>el.addEventListener(evt,()=>{
   const key=el.dataset.skey, dk=el.dataset.dk;
   if(dk==="__nitPutUpDate"||dk==="__nitReceivedDate"||dk==="__approvalDate")return;
   t.stageData ||= {};
   t.stageData[key] ||= {};
   t.stageData[key][dk]=el.value;
   if(key==="technical_opened" && dk==="validityDays")t.stageData[key].validityDays=Math.max(0,num(el.value)||120);
   if(key==="technical_opened" && dk==="bidExtensionDays")t.stageData[key].bidExtensionDays=Math.max(0,num(el.value));
   t.updatedAt=Date.now();
   try{safeSet(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}
 })));
 updateTenderTypeVisibility(t.modeOfTender||"",t);
 document.querySelectorAll('[data-skey="specification"][data-dk^="__nit"]').forEach(el=>["input","change"].forEach(evt=>el.addEventListener(evt,()=>{
   t.stageData.nit ||= {};
   if(el.dataset.dk==="__nitPutUpDate")t.stageData.nit.putUpDate=el.value;
   if(el.dataset.dk==="__nitReceivedDate")t.stageData.nit.receivedDate=el.value;
   t.updatedAt=Date.now();
   try{safeSet(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}
 })));
 document.querySelector('[data-skey="contract_order"][data-dk="__approvalDate"]') && ["input","change"].forEach(evt=>document.querySelector('[data-skey="contract_order"][data-dk="__approvalDate"]')?.addEventListener(evt,el=>{
   t.stageData.approval ||= {};
   t.stageData.approval.approvalDate=el.target.value;
   t.updatedAt=Date.now();
   try{safeSet(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}
 }));
 document.querySelectorAll("[data-timeline-stage]").forEach(el=>el.addEventListener("click",()=>{
   collectTender(t);
   t.__timelineFocusStage=Number(el.dataset.timelineStage);
   renderEditor(t);
   requestAnimationFrame(()=>document.getElementById("stageEditor")?.scrollIntoView({behavior:"smooth",block:"center"}));
 }));
 $("#returnCurrentStage")?.addEventListener("click",()=>{delete t.__timelineFocusStage;renderEditor(t);requestAnimationFrame(()=>document.getElementById("stageEditor")?.scrollIntoView({behavior:"smooth",block:"center"}));});
 $("#addBidder").onclick=()=>{t.bidders.push({id:newid("b"),name:"",participated:"Yes",selected:"Yes",emdStatus:"Pending",emdAmount:"",emdDate:"",emdInstrumentType:"",emdInstrumentNo:"",emdInstrumentDate:"",emdReceiptNo:"",emdSlipWithWhom:"",emdReleased:"No",emdReleaseDate:"",emdReleasedToBy:"",emdReleaseRef:"",emdEncashed:"No",emdEncashDate:"",emdEncashAmount:"",emdEncashReason:"",emdEncashRef:"",emdEncashBankRef:"",emdEncashRemarks:"",emdRemarks:"",qualification:"Pending",preliminaryStatus:"Pending",technoCommQualification:"Pending",technicalQualification:"",commercialQualification:"",finalBidderStatus:"",disqualificationReason:"",evaluationRemarks:"",technicalDisqualificationReason:"",technicalEvaluationRemarks:"",commercialDisqualificationReason:"",commercialEvaluationRemarks:"",finalEvaluationRemarks:"",priceQuoted:"",priceRank:"",remarks:""});recalcRanks(t);saveLocal();openTender()};
 bindBidderInputs(t);
}
function tenderTypeField(t){
  const opts=["Open Tender","Casual Tender","Limited Tender","Proprietary Tender","Direct Purchase","L-1 Purchase"];
  return `<div class="field tender-type-field" data-tender-type-wrap>
    <label>Tender Type</label>
    <select data-k="tenderType">
      <option value="">Select Tender Type</option>
      ${opts.map(v=>`<option value="${esc(v)}" ${t.tenderType===v?"selected":""}>${esc(v)}</option>`).join("")}
    </select>
    <div class="muted" style="margin-top:4px">Select the tender type, where applicable.</div>
  </div>`;
}
function field(label,key,value,type="text"){const hint=key==="eSarkarNo"?'<div class="muted" style="margin-top:4px">Enter the eSarkar file number for tracking and quick search.</div>':"";return `<div class="field"><label>${esc(label)}</label><input data-k="${esc(key)}" type="${type}" value="${esc(value)}">${hint}</div>`}
function stageForm(t,s){
 const hasItemWise=Array.isArray(t.itemWiseOrders)&&t.itemWiseOrders.length>0;
 const names=["specification","published","technical_opened","preliminary","sent_scrutiny","scrutiny_report","demonstration","techno_commercial","price_opened","proposal_sent","proposal_received","negotiation_requested","post_negotiation_proposal_sent","post_negotiation_proposal_received","contract_order","pbg_payment","delivery"];
 const key=names[s],sd=t.stageData;sd[key] ||= {};const d=sd[key];
 // NIT dates and approval date are stored in their dedicated stageData objects,
 // but their inputs use sentinel data-dk values because they belong to the timeline.
 // Always read those values from the same persistent source used by collectTender().
 const nit=sd.nit ||= {};
 const approval=sd.approval ||= {};
 const valueFor=(k)=> k==="__nitPutUpDate" ? nit.putUpDate : k==="__nitReceivedDate" ? nit.receivedDate : k==="__approvalDate" ? approval.approvalDate : d[k];
 const i=(l,k,type="text")=>`<div class="field"><label>${esc(l)}</label><input data-skey="${key}" data-dk="${k}" type="${type}" value="${esc(valueFor(k)||"")}"></div>`;
 const ta=(l,k)=>`<div class="field full"><label>${esc(l)}</label><textarea data-skey="${key}" data-dk="${k}">${esc(d[k]||"")}</textarea></div>`;
 let b="";
 if(s===0)b=`<div class="grid">${i("Initial Specification Received On","dateReceived","date")}${i("NIT Put Up On","__nitPutUpDate","date")}${i("NIT Received On","__nitReceivedDate","date")}</div><div class="notice" style="margin-top:12px"><b>Revised Specification (if received)</b><div class="muted" style="margin-top:4px">Use this only when a revised specification is received after the initial specification / NIT. These fields are optional and do not create a data-quality issue when left blank.</div></div><div class="grid">${i("Revised Specification Received?","revisedReceived")}${i("Revised Specification Date","revisedDate","date")}${i("Revision No. / Reference","revisedRef")}${ta("What Was Revised / Notes","revisedNotes")}${ta("General Notes","notes")}</div>`;
 if(s===1){const r=sd.representation ||= {};const ri=(l,k,type="text")=>`<div class="field"><label>${esc(l)}</label><input data-skey="representation" data-dk="${esc(k)}" type="${type}" value="${esc(r[k]||"")}"></div>`;const rta=(l,k)=>`<div class="field full"><label>${esc(l)}</label><textarea data-skey="representation" data-dk="${esc(k)}">${esc(r[k]||"")}</textarea></div>`;b=`<div class="grid">${i("Publication Date","publishDate","date")}${i("Tender Reference","tenderRef")}${i("Portal","portal")}${i("Closing Date","closingDate","date")}</div><div class="notice" style="margin-top:12px"><b>Representation / Corrigendum (part of Tender Published stage)</b><div class="muted" style="margin-top:4px">Record any representation received and/or corrigendum issued without creating a separate workflow stage.</div></div><div class="grid">${ri("Representation Date","representationDate","date")}${ri("Representation Required","representationRequired")}${ri("Corrigendum Date","corrigendumDate","date")}${ri("Corrigendum Issued","corrigendumIssued")}${rta("Representation Summary","representationSummary")}${rta("Corrigendum Content","corrigendumContent")}${rta("Notes","notes")}</div>`;}
 if(s===2)b=`<div class="grid">${i("Tender / Technical Bid Opening Date","openingDate","date")}${i("Opening Location","openingLocation")}${i("Original Bid Validity (Days)","validityDays","number")}${i("Bid Extension Asked / Granted (Days)","bidExtensionDays","number")}${i("Extension Requested On","bidExtensionRequestedOn","date")}${i("Extension Status","bidExtensionStatus")}${ta("Notes","notes")}</div><div class="notice"><b>Live Tender Bid Validity:</b> ${validityBadge(t)} <span class="muted">Original validity is 120 days from Technical Bid Opening. Extension days are added to the original validity. Example: 120 + 30 = 150 days. Countdown stops when a Contract Order is issued.</span></div>`;
 if(s===3)b=`<div class="grid">${i("Preliminary Verification Date","preliminaryDate","date")}${i("Evaluation Sheet Prepared Date","sheetPreparedDate","date")}${i("All Documents Verified?","documentsVerified")}${ta("Notes","notes")}</div>`;
 if(s===4)b=`<div class="grid">${i("Date Sent","sentDate","date")}${i("Sent To / Committee","sentTo")}${i("Assigned Officer","scrutinyAssignee")}${ta("Notes","notes")}</div>`;
 if(s===5)b=`<div class="grid">${i("Report Date","reportDate","date")}${ta("Notes","notes")}</div>${hasItemWise?"":bidderStageEvaluationEditor(t,s)}`;
 if(s===6)b=`<div class="grid">${i("Demonstration Date","date","date")}${i("Location","location")}${i("Required?","required")}${ta("Notes","notes")}</div>`;
 if(s===7)b=`<div class="grid">${i("Techno-Commercial Scrutiny Sent On","sentOn","date")}${i("Techno-Commercial Scrutiny Received On","receivedOn","date")}${i("Techno-Commercial Scrutiny Date","date","date")}${i("Scrutiny Status","status")}${ta("Notes","notes")}</div>${hasItemWise?"":bidderStageEvaluationEditor(t,s)}`;
 if(s===8)b=`<div class="grid">${i("Price Bid Opening Date","openingDate","date")}${ta("Notes","notes")}</div>${hasItemWise?"":bidderStageEvaluationEditor(t,s)}`;
 if(s===9)b=`<div class="grid">${i("Proposal Sent On","sentOn","date")}${ta("Notes","notes")}</div><div class="notice">${proposalComparison(t)}</div>`;
 if(s===10)b=`<div class="grid">${i("Proposal Received On","receivedOn","date")}${ta("Notes","notes")}</div><div class="notice">Record the date on which the proposal was received from the L-1 bidder / firm.</div>`;
 if(s===11)b=`<div class="grid">${i("Negotiation Requested On","requestedOn","date")}${i("Negotiation Required","required")}${ta("Notes","notes")}</div>`;
 if(s===12)b=`<div class="grid">${i("Post Negotiation Proposal Sent On","sentOn","date")}${i("Revised Price","revisedPrice","number")}${ta("Notes","notes")}</div>`;
 if(s===13)b=`<div class="grid">${i("Post Negotiation Proposal Received On","receivedOn","date")}${i("Final / Revised Price","revisedPrice","number")}${ta("Notes","notes")}</div><div class="notice">${proposalComparison(t)}</div>`;
 if(s===14)b=`<div class="grid">${i("Approval Date","__approvalDate","date")}${hasItemWise?"":`${i("Order Date","orderDate","date")}${i("Order Reference","orderRef")}${i("Order Value","orderValue","number")}${i("L-1 Bidder","l1Bidder")}`}</div>`;
 if(s===15)b=`<div class="grid">${i("PBG Amount","pbgAmount","number")}${i("Due Date","dueDate","date")}${i("Paid?","paid")}${i("Paid Date","paidDate","date")}</div><div class="notice">${pbgLive(t)}</div>`;
 if(s===16)b=`<div class="grid">${i("Expected Delivery Date","expectedDate","date")}${i("Actual Delivery Date","actualDate","date")}${i("Completion Status","status")}${ta("Notes","notes")}</div>`;
 return b;
}
function bidderTable(t){
 const rows=(t.bidders||[]).map((b,i)=>`<tr><td>${i+1}</td><td><input data-bi="${i}" data-bk="name" value="${esc(b.name||"")}"></td>
 <td><select data-bi="${i}" data-bk="participated"><option ${b.participated==="Yes"?"selected":""}>Yes</option><option ${b.participated==="No"?"selected":""}>No</option></select></td>
 <td><select data-bi="${i}" data-bk="mseCategory">
   ${["","MSE - Micro","MSE - Small","MSE - Medium","Non-MSE","Not Declared"].map(x=>`<option value="${esc(x)}" ${b.mseCategory===x?"selected":""}>${esc(x||"Select")}</option>`).join("")}
 </select></td>
 <td><input data-bi="${i}" data-bk="mseCertificate" placeholder="Udyam / certificate ref." value="${esc(b.mseCertificate||"")}"></td>
 <td><select data-bi="${i}" data-bk="emdStatus">${["Paid","Received","Pending","Exempted","Refunded"].map(x=>`<option ${b.emdStatus===x?"selected":""}>${x}</option>`).join("")}</select></td>
 <td><input data-bi="${i}" data-bk="emdAmount" type="number" value="${esc(b.emdAmount||"")}"></td><td><input data-bi="${i}" data-bk="emdDate" type="date" value="${esc(b.emdDate||"")}"></td>
 <td><select data-bi="${i}" data-bk="qualification">${["Pending","Qualified","Disqualified"].map(x=>`<option ${b.qualification===x?"selected":""}>${x}</option>`).join("")}</select></td>
 <td><button class="btn danger small" data-del="${i}">Remove</button></td></tr>`).join("");
 return `<div class="tablewrap"><table><thead><tr><th>#</th><th>Bidder</th><th>Participated</th><th>MSE Category</th><th>MSE / Udyam Certificate</th><th>EMD Status</th><th>EMD Submitted ₹</th><th>EMD Date</th><th>Qualification</th><th></th></tr></thead><tbody>${rows||'<tr><td colspan="10">No bidders yet.</td></tr>'}</tbody></table></div>`;
}
function refreshPriceRankBadges(t){document.querySelectorAll("[data-price-rank]").forEach(el=>{const i=Number(el.dataset.priceRank),b=t.bidders?.[i];el.textContent=b?.priceRank||"—";});}
function bindBidderInputs(t){document.querySelectorAll("[data-bi]").forEach(el=>["input","change"].forEach(evt=>el.addEventListener(evt,()=>{const b=t.bidders[Number(el.dataset.bi)];if(b){b[el.dataset.bk]=el.value;t.updatedAt=Date.now();recalcRanks(t);saveLocal();if(el.dataset.priceQuote!==undefined)refreshPriceRankBadges(t)}})));document.querySelectorAll("[data-del]").forEach(el=>el.onclick=()=>{t.bidders.splice(Number(el.dataset.del),1);recalcRanks(t);saveLocal();openTender()})}
function recalcRanks(t){const arr=(t.bidders||[]).filter(b=>String(b.commercialQualification||"").trim().toLowerCase()!=="disqualified"&&num(b.priceQuoted)>0).sort((a,b)=>num(a.priceQuoted)-num(b.priceQuoted));arr.forEach((b,i)=>b.priceRank="L-"+(i+1));const l1=arr[0];if(l1){t.stageData.contract_order ||= {};t.stageData.contract_order.l1Bidder=l1.name||""}}
function hasPriceBidOpened(t){
  const s=Number(t.stageIndex);
  const pb=t.stageData?.price_opened||{};
  return s>=9 || Object.values(pb).some(v=>v!==""&&v!=null);
}
function negotiatedRateInfo(t){
 const sd=t.stageData||{};
 const sent=sd.post_negotiation_proposal_sent||{};
 const received=sd.post_negotiation_proposal_received||{};
 const receivedPrice=num(received.revisedPrice), sentPrice=num(sent.revisedPrice);
 const price=receivedPrice||sentPrice;
 if(!price)return null;
 const source=receivedPrice?'Post Negotiation Proposal Received':'Post Negotiation Proposal Sent';
 const l1=(t.bidders||[]).find(b=>b.priceRank==='L-1');
 return {price,source,l1Name:l1?.name||'',original:num(l1?.priceQuoted)};
}
function proposalComparison(t){
 recalcRanks(t);const l1=(t.bidders||[]).find(b=>b.priceRank==='L-1'),E=num(t.estimateAmount),N=negotiatedRateInfo(t),P=N?N.price:num(l1?.priceQuoted);
 if(Number(t.stageIndex)<8||!l1||!E||!P)return 'Rate vs Estimate will appear after Price Bid Opening when a quoted rate is available.';
 const D=P-E,PP=D/E*100,rateLabel=N?'Negotiated Rate':'L-1 Rate',source=N?`<span class="muted">(${esc(N.source)})</span>`:'';
 return `<div><b>${rateLabel} vs Estimate:</b> ${esc(l1.name||'Unnamed')} &nbsp; <b>${rateLabel}:</b> ${money(P)} ${source} &nbsp; <b>Estimate:</b> ${money(E)} &nbsp; <b>Difference:</b> ${D>=0?'+':''}${money(D)} &nbsp; <b>Difference %:</b> ${D>=0?'+':''}${pct(PP)}</div>`;
}
function pbgLive(t){const co=t.stageData.contract_order||{},p=t.stageData.pbg_payment ||= {},order=num(co.orderValue),amount=order*.05,status=String(p.status||"");if(status!=="Not Required"&&!p.pbgAmount&&amount)p.pbgAmount=amount.toFixed(2);if(status!=="Not Required"&&co.orderDate&&!p.dueDate){const d=new Date(co.orderDate);d.setDate(d.getDate()+15);p.dueDate=d.toISOString().slice(0,10)}const overdue=status!=="Not Required"&&p.dueDate&&p.paid!=="Yes"&&p.status!=="Received"&&p.status!=="Released"&&new Date(p.dueDate)<new Date(today())?Math.max(0,Math.floor((new Date(today())-new Date(p.dueDate))/86400000)):0;const badge=status==="Not Required"?'<span class="badge blue">PBG Not Required</span>':(p.paid==="Yes"||status==="Received"||status==="Released")?'<span class="badge good">PBG Paid / Received</span>':overdue?`<span class="badge bad">Overdue ${overdue} day(s)</span>`:'<span class="badge warn">PBG Pending</span>';return `<b>PBG:</b> ${status==="Not Required"?"—":money(p.pbgAmount||amount)} &nbsp; <b>Due:</b> ${status==="Not Required"?"—":displayDateEsc(p.dueDate||"")} &nbsp; <b>Status:</b> ${badge}`}
function collectTender(t){
  const before=tenderTimelineEvents(t).map(x=>[...x]);
  t.stageData ||= {};
  document.querySelectorAll("[data-k]").forEach(el=>{t[el.dataset.k]=el.value});
  document.querySelectorAll("[data-skey]").forEach(el=>{
    const key=el.dataset.skey, dk=el.dataset.dk;
    if(dk==="__nitPutUpDate"||dk==="__nitReceivedDate"||dk==="__approvalDate")return;
    t.stageData[key] ||= {};
    t.stageData[key][dk]=el.value;
  });
  const nitInputs=document.querySelectorAll('[data-skey="specification"][data-dk^="__nit"]');
  t.stageData.nit ||= {};
  nitInputs.forEach(el=>{
    if(el.dataset.dk==="__nitPutUpDate")t.stageData.nit.putUpDate=el.value;
    if(el.dataset.dk==="__nitReceivedDate")t.stageData.nit.receivedDate=el.value;
  });
  const ap=document.querySelector('[data-skey="contract_order"][data-dk="__approvalDate"]');
  if(ap){t.stageData.approval ||= {};t.stageData.approval.approvalDate=ap.value}
  const tob=t.stageData.technical_opened;
  if(tob){
    tob.validityDays=Math.max(0,num(tob.validityDays)||120);
    tob.bidExtensionDays=Math.max(0,num(tob.bidExtensionDays));
  }
  document.querySelectorAll("[data-doc]").forEach(el=>{t.documents ||= {};t.documents[el.dataset.doc]=el.value});
 document.querySelectorAll("[data-drec]").forEach(el=>{["input","change"].forEach(evt=>el.addEventListener(evt,()=>{t.documentRecords ||= {};t.documentRecords[el.dataset.drec] ||= {};t.documentRecords[el.dataset.drec][el.dataset.dk]=el.value;t.updatedAt=Date.now();try{safeSet(STORAGE_KEY,JSON.stringify(tenders));}catch(e){}}))});
  recalcRanks(t);t.updatedAt=Date.now();
  auditTimelineChanges(t,before);
  return t;
}
function dedicatedEsc(v){return esc(v==null?"":String(v))}
function emdStatusOptions(v){return ["Received","Refunded","Forfeited","Encashed"].map(x=>`<option value="${dedicatedEsc(x)}" ${v===x?"selected":""}>${dedicatedEsc(x)}</option>`).join("")}
function yesNoOptions(v){return ["No","Yes"].map(x=>`<option value="${x}" ${v===x?"selected":""}>${x}</option>`).join("")}
function pbgStatusOptions(v){return ["Pending","Received","Released","Not Required","Extended","Invoked / Claimed","Claim Realised"].map(x=>`<option value="${dedicatedEsc(x)}" ${v===x?"selected":""}>${dedicatedEsc(x)}</option>`).join("")}
function pbgSubmissionModeOptions(v){return [
  ["","Select submission mode"],
  ["Bank Guarantee (BG)","Bank Guarantee (BG)"],
  ["Deduct from Payment","Deduct from Payment"],
  ["NEFT","NEFT"],
  ["RTGS","RTGS"],
  ["Demand Draft (DD)","Demand Draft (DD)"],
  ["FDR","FDR"],
  ["Other","Other"]
].map(([val,label])=>`<option value="${dedicatedEsc(val)}" ${v===val?"selected":""}>${dedicatedEsc(label)}</option>`).join("")}
function pbgSubmissionModeLabel(v){return v||"Not Specified"}
function pbgFieldLabels(mode){
  const m=String(mode||"");
  if(m==="NEFT"||m==="RTGS") return {ref:"UTR / Transaction No.",bank:"Bank",date:"Transaction Date"};
  if(m==="Demand Draft (DD)") return {ref:"DD No.",bank:"Issuing Bank",date:"DD Date"};
  if(m==="FDR") return {ref:"FDR No.",bank:"Issuing Bank",date:"Issue Date"};
  if(m==="Other") return {ref:"Instrument / Reference No.",bank:"Bank / Issuer",date:"Instrument Date"};
  if(m==="Deduct from Payment") return {ref:"Deduction Reference",bank:"Payment / Bill Ref.",date:"Deduction Date"};
  return {ref:"PBG No.",bank:"Issuing Bank",date:"Issue Date"};
}
function normalizeEMDInstrumentType(v){
  const x=String(v||"").trim();
  const map={"DD":"Demand Draft (DD)","Demand Draft":"Demand Draft (DD)","BG":"Bank Guarantee (BG)","Bank Guarantee":"Bank Guarantee (BG)","Online":"Online / GeM Payment","GeM":"Online / GeM Payment"};
  if(map[x]) return map[x];
  if(["Demand Draft (DD)","Bank Guarantee (BG)","NEFT","RTGS","Online / GeM Payment","FDR","Other"].includes(x)) return x;
  return x ? "Other" : "";
}
function emdInstrumentOptions(v){
  const n=normalizeEMDInstrumentType(v);
  return [["","Select instrument type"],["Demand Draft (DD)","Demand Draft (DD)"],["Bank Guarantee (BG)","Bank Guarantee (BG)"],["NEFT","NEFT"],["RTGS","RTGS"],["Online / GeM Payment","Online / GeM Payment"],["FDR","FDR"],["Other","Other"]]
    .map(([val,label])=>`<option value="${dedicatedEsc(val)}" ${n===val?"selected":""}>${dedicatedEsc(label)}</option>`).join("");
}
function securityPrintValue(v){return esc(v==null||v===""?"—":String(v))}
function securityExcelCell(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function downloadSecurityExcel(filename,title,columns,rows,summary){
  const head=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"><style>body{font-family:Arial,sans-serif}table{border-collapse:collapse}th,td{border:1px solid #999;padding:5px 7px;vertical-align:top}th{font-weight:bold;background:#d9e2f3}h1{font-size:16pt}.summary td{font-weight:bold}</style></head><body><h1>${securityExcelCell(title)}</h1>${summary?`<table class="summary"><tbody>${summary.map(r=>`<tr><td>${securityExcelCell(r[0])}</td><td>${securityExcelCell(r[1])}</td></tr>`).join("")}</tbody></table><br>`:""}<table><thead><tr>${columns.map(c=>`<th>${securityExcelCell(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${securityExcelCell(v)}</td>`).join("")}</tr>`).join("")}</tbody></table><!-- Phase D Management Analytics + streamlined Data Integrity notifications -->

\n\n
<style id="v240-filter-dropdown-polish">
/* Dedicated EMD/PBG filters: compact grid, consistent controls and tidy mobile wrap. */
.dedicated-filterbar{
  display:grid!important;
  grid-template-columns:minmax(190px,1.65fr) repeat(3,minmax(145px,1fr)) auto auto!important;
  align-items:center!important;
  gap:8px!important;
  padding:10px!important;
  margin:0 0 10px!important;
  border:1px solid #dbe4ee!important;
  border-radius:12px!important;
  background:linear-gradient(135deg,#f8fafc,#f1f6fb)!important;
  box-shadow:0 2px 8px rgba(15,23,42,.035)!important;
}
.dedicated-filterbar input,
.dedicated-filterbar select{
  width:100%!important;min-width:0!important;max-width:100%!important;
  height:36px!important;min-height:36px!important;
  padding:0 10px!important;
  border:1px solid #cbd5e1!important;border-radius:8px!important;
  background:#fff!important;color:#172033!important;
  font:500 13px/1.2 Inter,"Segoe UI",Arial,sans-serif!important;
  box-shadow:none!important;
}
.dedicated-filterbar:has(#pbgModeFilter){grid-template-columns:minmax(190px,1.6fr) repeat(3,minmax(135px,1fr)) minmax(145px,1fr) auto auto!important}
.dedicated-filterbar input::placeholder{color:#8793a3!important}
.dedicated-filterbar input:focus,
.dedicated-filterbar select:focus{
  outline:2px solid rgba(37,99,235,.16)!important;
  outline-offset:1px!important;border-color:#6091e8!important;
}
.dedicated-filterbar select{cursor:pointer;padding-right:26px!important}
.dedicated-filterbar button{
  min-height:36px!important;height:36px!important;
  padding:0 11px!important;border-radius:8px!important;
  font-size:12px!important;line-height:1.15!important;
  white-space:nowrap!important;
}
.dedicated-filterbar .muted{grid-column:1/-1;font-size:11px!important;margin:0 2px}
@media(max-width:1100px){
  .dedicated-filterbar{grid-template-columns:repeat(3,minmax(0,1fr))!important}
  .dedicated-filterbar input{grid-column:span 2}
}
@media(max-width:650px){
  .dedicated-filterbar{grid-template-columns:repeat(2,minmax(0,1fr))!important;padding:8px!important;gap:7px!important}
  .dedicated-filterbar input{grid-column:1/-1}
  .dedicated-filterbar button{width:100%!important;white-space:normal!important}
  .dedicated-filterbar .muted{grid-column:1/-1}
}
@media(max-width:390px){
  .dedicated-filterbar{grid-template-columns:minmax(0,1fr)!important}
  .dedicated-filterbar input{grid-column:auto}
}
</style>
</body></html>`;
  const blob=new Blob(["\ufeff",head],{type:"application/vnd.ms-excel;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function exportEMDExcel(){
  const rows=[];
  emdPrintRecords().forEach(({t,b})=>{const disp=emdDisposition(b);rows.push([t.bidRef||"",t.tenderName||"",b.name||"",b.emdAmount||"",b.emdDate||"",b.emdInstrumentType||"",b.emdInstrumentNo||"",b.emdInstrumentDate||"",b.emdReceiptNo||"",b.emdSlipWithWhom||"",disp,b.emdReleaseDate||"",b.emdReleaseRef||"",b.emdForfeitureDate||"",b.emdForfeitureRef||"",b.emdForfeitureReason||"",b.emdEncashDate||"",b.emdEncashAmount||"",b.emdEncashRef||"",b.emdEncashBankRef||"",b.emdEncashReason||"",b.emdRemarks||"","Tender Register"])});
  (externalEMDRegister||[]).filter(x=>num(x.emdAmount)>0).forEach(x=>{const disp=({"Received / Held":"Held / Received","Released / Refunded":"Released / Refunded","Forfeited":"Forfeited","Encashment Realised":"Encashed / Realised"}[x.emdStatus]||x.emdStatus||"");rows.push([x.gemBidNo||x.tenderNo||"",x.tenderName||"",x.bidderName||"",x.emdAmount||"",x.emdDate||"",x.emdInstrumentType||"",x.emdInstrumentNo||"",x.emdInstrumentDate||"",x.emdReceiptNo||"","",disp,"","",x.emdForfeitureDate||"",x.emdForfeitureRef||"",x.emdForfeitureReason||"",x.emdEncashDate||"",x.emdEncashAmount||"",x.emdEncashRef||"","","",x.emdRemarks||"","External / Manual"])});
  const total=rows.reduce((a,r)=>a+num(r[3]),0);downloadSecurityExcel(`EMD_Register_${today()}.xls`,`EMD Register`,["GeM Bid No.","Tender / Description","Bidder / Party","EMD Amount (₹)","Received Date","Instrument Type","Instrument / Reference No.","Instrument Date","Receipt / Slip No.","EMD Slip With Whom","Disposition","Release Date","Release Reference","Forfeiture Date","Forfeiture Reference / Authority","Forfeiture Reason","Encashment Date","Encashment Amount (₹)","Encashment Reference","Bank Realisation / Transaction Ref.","Encashment Reason / Authority","Remarks","Record Source"],rows,[["Total EMD Records",rows.length],["Total EMD Amount (₹)",total]]);
}
function exportPBGExcel(){
  const rows=[];
  pbgPrintRecords().forEach(({t,co,p})=>{rows.push([co.orderRef||"",t.tenderName||"",co.l1Bidder||"",pbgBaseAmount({p,co})||"",pbgDisposition(p),p.submissionMode||"",p.pbgNo||"",p.bankName||"",p.issueDate||"",p.receivedDate||"",p.validTo||"",p.pbgWithWhom||"",p.ackNo||"",p.releaseDate||"",p.releaseRef||"",p.claimDate||"",p.claimRef||"",p.claimRealisationAmount||"",p.claimRealisationDate||"",p.claimRealisationRef||"",p.sourceReference||"",p.remarks||"","Tender Register"])});
  (externalPBGRegister||[]).filter(x=>num(x.pbgAmount)>0).forEach(x=>{let disp=({"Received":"Held / Received","Released":"Released / Returned","Claim Invoked":"Claimed / Invoked","Claim Realised":"Claim Realised","Pending":"Pending","Not Required":"Not Required"}[x.status]||x.status||"");rows.push([x.contractOrderRef||x.tenderNo||"",x.tenderName||"",x.contractorName||"",x.pbgAmount||"",disp,x.submissionMode||"",x.pbgNo||"",x.bankName||"",x.issueDate||"",x.receivedDate||"",x.validTo||"",x.pbgWithWhom||"",x.ackNo||"",x.releaseDate||"",x.releaseRef||"",x.claimDate||"",x.claimRef||"",x.claimRealisationAmount||"",x.claimRealisationDate||"",x.claimRealisationRef||"",x.sourceReference||"",x.remarks||"","External / Manual"])});
  const total=rows.reduce((a,r)=>a+num(r[3]),0);downloadSecurityExcel(`PBG_Register_${today()}.xls`,`PBG Register`,["Contract Order Reference","Tender / Description","Contractor / Party","PBG Amount (₹)","Disposition","Submission Mode","PBG / Instrument No.","Bank / Issuer","Issue Date","Received Date","Valid To","PBG With Whom","Acknowledgement No.","Release Date","Release Reference","Claim Date","Claim Reference","Claim Realisation Amount (₹)","Claim Realisation Date","Claim Realisation Reference","Source / External Reference","Remarks","Record Source"],rows,[["Total PBG Records",rows.length],["Total PBG Amount (₹)",total]]);
}

function emdDisposition(b){const st=String(b?.emdStatus||"");if(st==="Forfeited")return "Forfeited";if(st==="Encashed"||String(b?.emdEncashed||"No")==="Yes")return "Encashed / Realised";if(st==="Refunded"||String(b?.emdReleased||"No")==="Yes")return "Released / Refunded";if(["Paid","Received"].includes(st))return "Held / Received";return "";}
function emdDispositionAmount(b,disp){const base=num(b?.emdAmount);return disp==="Encashed / Realised"?(num(b?.emdEncashAmount)>0?num(b.emdEncashAmount):base):base;}
function emdPrintRecords(){const out=[];tenders.forEach(t=>(t.bidders||[]).forEach(b=>{const st=String(b.emdStatus||""),a=num(b.emdAmount);if(["Paid","Received","Refunded","Forfeited","Encashed"].includes(st)&&a>0)out.push({t,b})}));return out}
function pbgIsFinalized(t){const co=t.stageData?.contract_order||{};return !t.scrapped && (Number(t.stageIndex)>=14 || !!String(co.orderRef||"").trim() || num(co.orderValue)>0)}
function pbgIsRecordedOrPending(t){if(!pbgIsFinalized(t))return false;const p=t.stageData?.pbg_payment||{};return true}
function pbgBaseAmount(x){return num(x?.p?.pbgAmount)>0?num(x.p.pbgAmount):num(x?.co?.orderValue)*.05;}
function pbgDisposition(p){const st=String(p?.status||"");if(st==="Claim Realised")return "Claim Realised";if(st==="Invoked / Claimed"||String(p?.claimInvoked||"No")==="Yes")return "Claimed / Invoked";if(st==="Released"||String(p?.released||"No")==="Yes")return "Released / Returned";if(st==="Received")return "Held / Received";if(st==="Not Required")return "Not Required";return "Pending";}
function pbgPrintRecords(){return tenders.filter(pbgIsFinalized).map(t=>({t,co:t.stageData?.contract_order||{},p:t.stageData?.pbg_payment||{}})).filter(x=>pbgIsRecordedOrPending(x.t))}
function printEMDDashboard(){
  const normal=emdPrintRecords().map(x=>({kind:"normal",t:x.t,b:x.b}));
  const external=(externalEMDRegister||[]).filter(x=>num(x.emdAmount)>0).map(x=>({kind:"external",x}));
  const rs=[...normal,...external];
  const total=rs.reduce((sum,x)=>sum+num(x.kind==="external"?x.x.emdAmount:x.b.emdAmount),0);
  const released=rs.filter(x=>x.kind==="external" ? x.x.emdStatus==="Released / Refunded" : (x.b.emdStatus==="Refunded" || x.b.emdReleased==="Yes")).reduce((sum,x)=>sum+num(x.kind==="external"?x.x.emdAmount:x.b.emdAmount),0);
  const emdHeld=rs.filter(x=>x.kind==="external" ? x.x.emdStatus==="Received / Held" : ["Paid","Received"].includes(String(x.b.emdStatus||""))).reduce((a,x)=>a+num(x.kind==="external"?x.x.emdAmount:x.b.emdAmount),0);
  const emdRefunded=rs.filter(x=>x.kind==="external" ? x.x.emdStatus==="Released / Refunded" : x.b.emdStatus==="Refunded" || x.b.emdReleased==="Yes").reduce((a,x)=>a+num(x.kind==="external"?x.x.emdAmount:x.b.emdAmount),0);
  const emdForfeited=rs.filter(x=>x.kind==="external" ? x.x.emdStatus==="Forfeited" : x.b.emdStatus==="Forfeited").reduce((a,x)=>a+num(x.kind==="external"?x.x.emdAmount:x.b.emdAmount),0);
  const emdEncashed=rs.filter(x=>x.kind==="external" ? x.x.emdStatus==="Encashment Realised" : x.b.emdStatus==="Encashed" || x.b.emdEncashed==="Yes").reduce((a,x)=>a+num(x.kind==="external"?(x.x.emdEncashAmount||x.x.emdAmount):(x.b.emdEncashAmount||x.b.emdAmount)),0);
  const rows=rs.map(x=>x.kind==="external"
    ? `<tr><td><b>${esc(x.x.gemBidNo||x.x.tenderNo||"—")}</b><br>${esc(x.x.tenderName||"External / Manual Record")}</td><td>${esc(x.x.bidderName||"—")}</td><td>${money(x.x.emdAmount)}</td><td>${displayDateEsc(x.x.emdDate)}</td><td>${securityPrintValue(x.x.emdInstrumentType)}${x.x.emdInstrumentNo?" / "+esc(x.x.emdInstrumentNo):""}</td><td>External / Manual</td><td>${securityPrintValue(x.x.emdStatus)}</td><td>External</td></tr>`
    : `<tr><td><b>${esc(x.t.bidRef||"—")}</b><br>${esc(x.t.tenderName||"Tender")}</td><td>${esc(x.b.name||"—")}</td><td>${money(x.b.emdAmount)}</td><td>${displayDateEsc(x.b.emdDate)}</td><td>${securityPrintValue(x.b.emdInstrumentType)}${x.b.emdInstrumentNo?" / "+esc(x.b.emdInstrumentNo):""}</td><td>${securityPrintValue(x.b.emdSlipWithWhom)}</td><td>${esc(emdDisposition(x.b))}</td><td>${securityPrintValue(emdDisposition(x.b)==="Forfeited"?x.b.emdForfeitureDate:(emdDisposition(x.b)==="Encashed / Realised"?x.b.emdEncashDate:x.b.emdReleaseDate))}</td></tr>`).join("");
  printHtml(`<h1>EMD Register — Dashboard</h1><div class="meta">Received / paid EMD records, including scrapped tenders and external/manual records | Printed on ${printDateTime()}</div><div class="grid"><div class="card"><b>Total EMD</b><br><strong>${money(total)}</strong></div><div class="card"><b>Held / Received</b><br><strong>${money(emdHeld)}</strong></div><div class="card"><b>Released / Refunded</b><br><strong>${money(emdRefunded)}</strong></div><div class="card"><b>Forfeited</b><br><strong>${money(emdForfeited)}</strong></div><div class="card"><b>Encashed / Realised</b><br><strong>${money(emdEncashed)}</strong></div><div class="card"><b>Records</b><br><strong>${rs.length}</strong></div><div class="card"><b>External / Manual</b><br><strong>${external.length}</strong></div></div><h2>EMD Register</h2><table class="dashboard-print-table"><thead><tr><th>GeM Bid No.</th><th>Bidder / Party</th><th>Amount</th><th>Received Date</th><th>Instrument</th><th>Slip / Source</th><th>Disposition</th><th>Reference Type</th></tr></thead><tbody>${rows||'<tr><td colspan="8">No received / paid EMD records available.</td></tr>'}</tbody></table>`,`EMD Register — Dashboard`);
}
function printEMDDetails(){
  const groups=[];
  tenders.forEach(t=>{const items=(t.bidders||[]).filter(b=>{const st=String(b.emdStatus||"");return ["Paid","Received","Refunded","Forfeited","Encashed"].includes(st)&&num(b.emdAmount)>0});if(items.length)groups.push({t,items})});
  const body=groups.map(g=>`<div class="card"><h2>${esc(g.t.bidRef||"—")} — ${esc(g.t.tenderName||"Tender")}</h2><div class="meta">${g.t.projectName?"Project: "+esc(g.t.projectName)+" | ":""}${g.items.length} EMD record${g.items.length===1?"":"s"}</div>${g.items.map((b,i)=>`<div class="card"><h3>EMD Record ${i+1} — ${esc(b.name||"Bidder")}</h3><div class="grid">${[["Status",b.emdStatus],["Amount",money(b.emdAmount)],["Received Date",b.emdDate],["Instrument Type",b.emdInstrumentType],["Instrument No.",b.emdInstrumentNo],["Instrument Date",b.emdInstrumentDate],["Receipt / Slip No.",b.emdReceiptNo],["Slip With Whom",b.emdSlipWithWhom],["Released?",b.emdReleased],["Date of Release",b.emdReleaseDate],["Released To / By",b.emdReleasedToBy],["Release Reference",b.emdReleaseRef],["Forfeiture Date",b.emdForfeitureDate],["Forfeiture Reference / Authority",b.emdForfeitureRef],["Forfeiture Reason",b.emdForfeitureReason],["Encashed?",b.emdEncashed],["Date of Encashment",b.emdEncashDate],["Encashment Amount",money(b.emdEncashAmount)],["Encashment Reference",b.emdEncashRef],["Bank Realisation / Transaction Ref.",b.emdEncashBankRef],["Reason / Authority for Encashment",b.emdEncashReason],["Encashment Remarks",b.emdEncashRemarks],["Remarks",b.emdRemarks]].map(x=>`<div class="field"${x[0]==="Remarks"?' style="grid-column:1/-1"':''}><div class="label">${esc(x[0])}</div><div class="value">${securityPrintValue(x[1])}</div></div>`).join("")}</div></div>`).join("")}</div>`).join("");
  const external=externalEMDRegister||[];
  const extBody=external.map((x,i)=>`<div class="card"><h2>${esc(x.gemBidNo||x.tenderNo||"—")} — ${esc(x.tenderName||"External / Manual Record")}</h2><div class="meta">External / Manual EMD • ${esc(x.bidderName||"Party")}</div><div class="grid">${[["Status",x.emdStatus],["Amount",money(x.emdAmount)],["Received Date",x.emdDate],["Instrument Type",x.emdInstrumentType],["Instrument / Reference No.",x.emdInstrumentNo],["Instrument Date",x.emdInstrumentDate],["Receipt / Slip No.",x.emdReceiptNo],["Source / External Reference",x.sourceReference],["Forfeiture Date",x.emdForfeitureDate],["Forfeiture Reference / Authority",x.emdForfeitureRef],["Forfeiture Reason",x.emdForfeitureReason],["Encashment Date",x.emdEncashDate],["Encashment Amount",money(x.emdEncashAmount)],["Encashment Reference",x.emdEncashRef],["Remarks",x.emdRemarks]].map(f=>`<div class="field"${f[0]==="Remarks"||f[0]==="Source / External Reference"?' style="grid-column:1/-1"':''}><div class="label">${esc(f[0])}</div><div class="value">${securityPrintValue(f[1])}</div></div>`).join("")}</div></div>`).join("");
  printHtml(`<h1>EMD Register — Detailed Records</h1><div class="meta">All received / paid EMD records, including scrapped tenders and external/manual records | Printed on ${printDateTime()}</div>${body}${extBody||(!body?'<div class="card">No received / paid EMD records available.</div>':"")}`,"EMD Register — Detailed Records");
}
function printPBGDashboard(){
  const normal=pbgPrintRecords().map(x=>({kind:"normal",...x}));
  const external=(externalPBGRegister||[]).filter(x=>num(x.pbgAmount)>0).map(x=>({kind:"external",x}));
  const rs=[...normal,...external];
  const total=rs.reduce((sum,x)=>sum+num(x.kind==="external"?x.x.pbgAmount:x.p.pbgAmount>0?x.p.pbgAmount:num(x.co.orderValue)*.05),0);
  const released=rs.filter(x=>x.kind==="external" ? String(x.x.status||"")==="Released" : x.p.status==="Released"||x.p.released==="Yes").length;
  const pbgHeld=rs.filter(x=>x.kind==="external" ? x.x.status==="Received" : x.p.status==="Received").reduce((a,x)=>a+num(x.kind==="external"?x.x.pbgAmount:(x.p.pbgAmount||num(x.co.orderValue)*.05)),0);
  const pbgReleased=rs.filter(x=>x.kind==="external" ? x.x.status==="Released" : x.p.status==="Released"||x.p.released==="Yes").reduce((a,x)=>a+num(x.kind==="external"?x.x.pbgAmount:(x.p.pbgAmount||num(x.co.orderValue)*.05)),0);
  const pbgClaimed=rs.filter(x=>x.kind==="external" ? x.x.status==="Claim Invoked" : x.p.status==="Invoked / Claimed"||x.p.claimInvoked==="Yes").reduce((a,x)=>a+num(x.kind==="external"?x.x.pbgAmount:x.p.pbgAmount),0);
  const pbgRealised=rs.filter(x=>x.kind==="external" ? x.x.status==="Claim Realised" : x.p.status==="Claim Realised").reduce((a,x)=>a+num(x.kind==="external"?(x.x.claimRealisationAmount||x.x.pbgAmount):(x.p.claimRealisationAmount||x.p.pbgAmount)),0);
  const rows=rs.map(x=>x.kind==="external"
    ? `<tr><td><b>${esc(x.x.contractOrderRef||x.x.tenderNo||"—")}</b><br>${esc(x.x.tenderName||"External / Manual Record")}</td><td>${esc(x.x.contractorName||"—")}</td><td>${money(x.x.pbgAmount)}</td><td>${securityPrintValue(pbgSubmissionModeLabel(x.x.submissionMode))}</td><td>${displayDateEsc(x.x.receivedDate)}</td><td>${securityPrintValue(x.x.pbgNo)}</td><td>${securityPrintValue(x.x.bankName)}</td><td>${securityPrintValue(x.x.validTo)}</td><td>${securityPrintValue(x.x.status||"Received")}</td></tr>`
    : `<tr><td><b>${esc(x.co.orderRef||"—")}</b><br>${esc(x.t.tenderName||"Tender")}</td><td>${esc(x.co.l1Bidder||"—")}</td><td>${x.p.status==="Not Required"?"—":money(num(x.p.pbgAmount)>0?num(x.p.pbgAmount):num(x.co.orderValue)*.05)}</td><td>${securityPrintValue(pbgSubmissionModeLabel(x.p.submissionMode))}</td><td>${displayDateEsc(x.p.receivedDate||x.p.paidDate)}</td><td>${securityPrintValue(x.p.pbgNo)}</td><td>${securityPrintValue(x.p.bankName)}</td><td>${securityPrintValue(x.p.validTo)}</td><td>${x.p.status==="Not Required"?"Not Required":(x.p.status==="Released"||x.p.released==="Yes"?"Released":(x.p.paid==="Yes"||x.p.status==="Received"?"Paid / Received":"Pending"))}</td></tr>`).join("");
  printHtml(`<h1>PBG Register — Dashboard</h1><div class="meta">Finalized / Contract Order tenders plus external/manual PBG records | Printed on ${printDateTime()}</div><div class="grid"><div class="card"><b>Total PBG</b><br><strong>${money(total)}</strong></div><div class="card"><b>Held / Received</b><br><strong>${money(pbgHeld)}</strong></div><div class="card"><b>Released / Returned</b><br><strong>${money(pbgReleased)}</strong></div><div class="card"><b>Claimed / Invoked</b><br><strong>${money(pbgClaimed)}</strong></div><div class="card"><b>Claim Realised</b><br><strong>${money(pbgRealised)}</strong></div><div class="card"><b>Records</b><br><strong>${rs.length}</strong></div><div class="card"><b>External / Manual</b><br><strong>${external.length}</strong></div></div><h2>PBG Register</h2><table class="dashboard-print-table"><thead><tr><th>Contract Order</th><th>Contractor / L-1</th><th>Amount</th><th>Submission Mode</th><th>Received Date</th><th>Reference No.</th><th>Bank / Issuer</th><th>Valid To</th><th>Status</th></tr></thead><tbody>${rows||'<tr><td colspan="9">No PBG records are available.</td></tr>'}</tbody></table>`,`PBG Register — Dashboard`);
}
function printPBGDetails(){
  const normal=pbgPrintRecords();
  const body=normal.map(x=>{const p=x.p,co=x.co;const fields=[["Contract Order",co.orderRef],["PBG Amount",money(num(p.pbgAmount)>0?num(p.pbgAmount):num(co.orderValue)*.05)],["Status",p.status||p.paid],["Submission Mode",pbgSubmissionModeLabel(p.submissionMode)],["Reference / Instrument No.",p.pbgNo],["Bank / Issuer",p.bankName],["Issue / Transaction Date",p.issueDate],["Received Date",p.receivedDate||p.paidDate],["Valid From",p.validFrom],["Valid To",p.validTo],["PBG With Whom",p.pbgWithWhom],["Acknowledgement No.",p.ackNo],["Released?",p.released],["Release Date",p.releaseDate],["Released To / By",p.releasedToBy],["Release Reference",p.releaseRef],["Claim Invoked?",p.claimInvoked],["Claim Date",p.claimDate],["Claim Reference",p.claimRef],["Claim Realisation Amount",money(p.claimRealisationAmount)],["Claim Realisation Date",p.claimRealisationDate],["Claim Realisation Reference",p.claimRealisationRef],["Remarks",p.remarks]];return `<div class="card"><h2>${esc(x.t.bidRef||"—")} — ${esc(x.t.tenderName||"Tender")}</h2><div class="meta">${x.t.projectName?"Project: "+esc(x.t.projectName)+" | ":""}</div><div class="grid">${fields.map(f=>`<div class="field"${f[0]==="Remarks"?' style="grid-column:1/-1"':''}><div class="label">${esc(f[0])}</div><div class="value">${securityPrintValue(f[1])}</div></div>`).join("")}</div></div>`}).join("");
  const ext=(externalPBGRegister||[]).map(x=>{const fields=[["Contract Order Reference",x.contractOrderRef||x.tenderNo],["Tender Name / Description",x.tenderName],["Contractor / Party",x.contractorName],["PBG Amount",money(x.pbgAmount)],["Status",x.status],["Submission Mode",pbgSubmissionModeLabel(x.submissionMode)],["Reference / Instrument No.",x.pbgNo],["Bank / Issuer",x.bankName],["Issue Date",x.issueDate],["Received Date",x.receivedDate],["Valid To",x.validTo],["PBG With Whom",x.pbgWithWhom],["Acknowledgement No.",x.ackNo],["Source / External Reference",x.sourceReference],["Remarks",x.remarks]];return `<div class="card"><h2>${esc(x.contractOrderRef||x.tenderNo||"—")} — ${esc(x.tenderName||"External / Manual Record")}</h2><div class="meta">External / Manual PBG • ${esc(x.contractorName||"Party")}</div><div class="grid">${fields.map(f=>`<div class="field"${["Source / External Reference","Remarks"].includes(f[0])?' style="grid-column:1/-1"':''}><div class="label">${esc(f[0])}</div><div class="value">${securityPrintValue(f[1])}</div></div>`).join("")}</div></div>`}).join("");
  printHtml(`<h1>PBG Register — Detailed Records</h1><div class="meta">Finalized / Contract Order tenders plus external/manual PBG records | Printed on ${printDateTime()}</div>${body}${ext||(!body?'<div class="card">No PBG records are available.</div>':"")}`,"PBG Register — Detailed Records");
}

function showEMDSaveConfirmation(message="EMD Record Saved",isError=false){
  let toast=document.getElementById("emd-save-toast");
  if(!toast){toast=document.createElement("div");toast.id="emd-save-toast";document.documentElement.appendChild(toast);}
  toast.innerHTML=`<div style="font-size:24px;line-height:1">${isError?"⚠":"✓"}</div><div><div style="font-weight:800;font-size:15px">${dedicatedEsc(message)}</div><div style="margin-top:3px;font-size:11px;opacity:.88">${isError?"Please check the record and try again.":"The changes to this EMD record have been saved."}</div></div>`;
  Object.assign(toast.style,{position:"fixed",top:"20px",right:"24px",zIndex:"2147483647",display:"flex",alignItems:"center",gap:"12px",minWidth:"310px",maxWidth:"430px",padding:"14px 18px",border:"2px solid "+(isError?"#f59e0b":"#22c55e"),borderRadius:"12px",background:isError?"#451a03":"#052e16",color:"#fff",boxShadow:"0 14px 40px rgba(0,0,0,.55)",opacity:"1",visibility:"visible",transform:"translateY(0)",pointerEvents:"none",fontFamily:"system-ui,-apple-system,Segoe UI,sans-serif",transition:"opacity .25s ease,transform .25s ease"});
  clearTimeout(window.__emdSaveToastTimer);
  window.__emdSaveToastTimer=setTimeout(()=>{toast.style.opacity="0";toast.style.transform="translateY(-8px)";setTimeout(()=>toast.remove(),300);},2600);
}

function externalEMDStatusOptions(v){return ["Received / Held","Released / Refunded","Forfeited","Encashment Initiated","Encashment Realised"].map(x=>`<option value="${dedicatedEsc(x)}" ${v===x?"selected":""}>${dedicatedEsc(x)}</option>`).join("")}
function externalPBGStatusOptions(v){return ["Pending","Received","Released","Claim Invoked","Claim Realised","Not Required"].map(x=>`<option value="${dedicatedEsc(x)}" ${v===x?"selected":""}>${dedicatedEsc(x)}</option>`).join("")}
function externalTenderOptions(){return ""}
function openExternalSecurityForm(kind){
  const old=document.getElementById("externalSecurityModal");if(old)old.remove();
  const isEMD=kind==="emd";
  const title=isEMD?"Add External / Manual EMD":"Add External / Manual PBG";
  const body=isEMD?`<div class="security-grid"><div class="security-field"><label>GeM Bid Number</label><input id="extSecTenderNo" placeholder="Enter GeM Bid Number"></div><div class="security-field"><label>Tender Name / Description</label><input id="extSecTenderName" placeholder="Enter tender name or description"> </div><div class="security-field span-2"><label>Bidder / Party</label><input id="extSecParty"></div><div class="security-field"><label>EMD Amount (₹)</label><input id="extSecAmount" type="number"></div><div class="security-field"><label>Received Date</label><input id="extSecDate" type="date"></div><div class="security-field"><label>Instrument Type</label><select id="extSecInstrument">${emdInstrumentOptions("")}</select></div><div class="security-field"><label>Instrument / Reference No.</label><input id="extSecRef"></div><div class="security-field"><label>Instrument Date</label><input id="extSecInstrumentDate" type="date"></div><div class="security-field"><label>Receipt / Slip No.</label><input id="extSecReceipt"></div><div class="security-field"><label>Status</label><select id="extSecStatus">${externalEMDStatusOptions("Received / Held")}</select></div><div class="security-field"><label>Forfeiture Date</label><input id="extSecForfeitDate" type="date"></div><div class="security-field"><label>Forfeiture Reference / Authority</label><input id="extSecForfeitRef"></div><div class="security-field span-2"><label>Forfeiture Reason</label><input id="extSecForfeitReason"></div><div class="security-field"><label>Encashment Date</label><input id="extSecEncashDate" type="date"></div><div class="security-field"><label>Encashment Amount (₹)</label><input id="extSecEncashAmount" type="number"></div><div class="security-field"><label>Encashment Reference</label><input id="extSecEncashRef"></div><div class="security-field span-2"><label>Source / External Reference</label><input id="extSecSource" placeholder="Manual receipt / letter / other source"></div><div class="security-field span-2"><label>Remarks</label><input id="extSecRemarks"></div></div>`:
  `<div class="security-grid"><div class="security-field"><label>Contract Order Reference</label><input id="extSecTenderNo" placeholder="Enter Contract Order reference"></div><div class="security-field"><label>Tender Name / Description</label><input id="extSecTenderName" placeholder="Enter tender name or description"> </div><div class="security-field span-2"><label>Contractor / Party</label><input id="extSecParty"></div><div class="security-field"><label>PBG Amount (₹)</label><input id="extSecAmount" type="number"></div><div class="security-field"><label>Status</label><select id="extSecStatus">${externalPBGStatusOptions("Received")}</select></div><div class="security-field"><label>Release Date</label><input id="extSecReleaseDate" type="date"></div><div class="security-field"><label>Release Reference</label><input id="extSecReleaseRef"></div><div class="security-field"><label>Claim Date</label><input id="extSecClaimDate" type="date"></div><div class="security-field"><label>Claim Reference</label><input id="extSecClaimRef"></div><div class="security-field"><label>Claim Realisation Amount (₹)</label><input id="extSecClaimRealisationAmount" type="number"></div><div class="security-field"><label>Claim Realisation Date</label><input id="extSecClaimRealisationDate" type="date"></div><div class="security-field span-2"><label>Claim Realisation Reference</label><input id="extSecClaimRealisationRef"></div><div class="security-field"><label>Submission Mode</label><select id="extSecMode">${pbgSubmissionModeOptions("")}</select></div><div class="security-field"><label>Reference / Instrument No.</label><input id="extSecRef"></div><div class="security-field"><label>Bank / Issuer</label><input id="extSecBank"></div><div class="security-field"><label>Issue Date</label><input id="extSecIssueDate" type="date"></div><div class="security-field"><label>Received Date</label><input id="extSecDate" type="date"></div><div class="security-field"><label>Valid To</label><input id="extSecValidTo" type="date"></div><div class="security-field"><label>PBG With Whom</label><input id="extSecWithWhom"></div><div class="security-field"><label>Acknowledgement No.</label><input id="extSecAck"></div><div class="security-field span-2"><label>Source / External Reference</label><input id="extSecSource" placeholder="Manual receipt / letter / other source"></div><div class="security-field span-2"><label>Remarks</label><input id="extSecRemarks"></div></div>`;
  document.body.insertAdjacentHTML("beforeend",`<div class="action-detail-modal" id="externalSecurityModal"><div class="action-detail-panel" style="max-width:980px"><button class="action-detail-close" id="closeExternalSecurity">✕ Close</button><h2>${title}</h2><div class="muted">Manual entry for EMD/PBG that is not present in the main Tender Register. Enter the tender reference and description exactly as required.</div>${body}<div class="security-record-foot"><button class="btn primary" id="saveExternalSecurity">Save ${isEMD?"External EMD":"External PBG"}</button></div></div></div>`);
  document.getElementById("closeExternalSecurity").onclick=()=>document.getElementById("externalSecurityModal")?.remove();
  document.getElementById("externalSecurityModal").onclick=e=>{if(e.target.id==="externalSecurityModal")e.currentTarget.remove()};
  document.getElementById("saveExternalSecurity").onclick=()=>{
    const tenderNo=document.getElementById("extSecTenderNo").value.trim(),tenderName=document.getElementById("extSecTenderName").value.trim(),amt=num(document.getElementById("extSecAmount").value);
    if(!tenderNo && !tenderName){flash("Please enter a tender number/reference or tender name/description.");return} if(!amt){flash(`Please enter the ${isEMD?"EMD":"PBG"} amount.`);return}
    if(isEMD){externalEMDRegister.push({id:newid("extemd"),tenderId:"",tenderNo,gemBidNo:tenderNo,tenderName,bidderName:document.getElementById("extSecParty").value.trim(),emdAmount:String(amt),emdDate:document.getElementById("extSecDate").value,emdInstrumentType:document.getElementById("extSecInstrument").value,emdInstrumentNo:document.getElementById("extSecRef").value.trim(),emdInstrumentDate:document.getElementById("extSecInstrumentDate").value,emdReceiptNo:document.getElementById("extSecReceipt").value.trim(),emdStatus:document.getElementById("extSecStatus").value,emdForfeitureDate:document.getElementById("extSecForfeitDate")?.value||"",emdForfeitureRef:document.getElementById("extSecForfeitRef")?.value.trim()||"",emdForfeitureReason:document.getElementById("extSecForfeitReason")?.value.trim()||"",emdEncashDate:document.getElementById("extSecEncashDate")?.value||"",emdEncashAmount:document.getElementById("extSecEncashAmount")?.value||"",emdEncashRef:document.getElementById("extSecEncashRef")?.value.trim()||"",sourceReference:document.getElementById("extSecSource").value.trim(),emdRemarks:document.getElementById("extSecRemarks").value.trim(),createdAt:Date.now()});}
    else {externalPBGRegister.push({id:newid("extpbg"),tenderId:"",tenderNo,contractOrderRef:tenderNo,tenderName,contractorName:document.getElementById("extSecParty").value.trim(),pbgAmount:String(amt),status:document.getElementById("extSecStatus").value,releaseDate:document.getElementById("extSecReleaseDate")?.value||"",releaseRef:document.getElementById("extSecReleaseRef")?.value.trim()||"",claimDate:document.getElementById("extSecClaimDate")?.value||"",claimRef:document.getElementById("extSecClaimRef")?.value.trim()||"",claimRealisationAmount:document.getElementById("extSecClaimRealisationAmount")?.value||"",claimRealisationDate:document.getElementById("extSecClaimRealisationDate")?.value||"",claimRealisationRef:document.getElementById("extSecClaimRealisationRef")?.value.trim()||"",submissionMode:document.getElementById("extSecMode").value,pbgNo:document.getElementById("extSecRef").value.trim(),bankName:document.getElementById("extSecBank").value.trim(),issueDate:document.getElementById("extSecIssueDate").value,receivedDate:document.getElementById("extSecDate").value,validTo:document.getElementById("extSecValidTo").value,pbgWithWhom:document.getElementById("extSecWithWhom").value.trim(),ackNo:document.getElementById("extSecAck").value.trim(),sourceReference:document.getElementById("extSecSource").value.trim(),remarks:document.getElementById("extSecRemarks").value.trim(),createdAt:Date.now()});}
    saveExternalSecurityStore(); saveAutoBackup(`External ${isEMD?"EMD":"PBG"} added`);document.getElementById("externalSecurityModal")?.remove();flash(`${isEMD?"External EMD":"External PBG"} record added.`);isEMD?renderEMD():renderPBG();
  };
}
function normalizeExternalSecurityReferences(){
  (externalEMDRegister||[]).forEach(x=>{if(!x.gemBidNo)x.gemBidNo=x.tenderNo||"";});
  (externalPBGRegister||[]).forEach(x=>{if(!x.contractOrderRef)x.contractOrderRef=x.tenderNo||"";});
}
normalizeExternalSecurityReferences();

function securitySummaryModal(title, rows, totalLabel, totalValue, hideAuthority=false){
  document.getElementById("securitySummaryModal")?.remove();
  const body=rows.length?rows.map(r=>`<tr>
    <td>${dedicatedEsc(r.ref||"—")}</td>
    <td>${dedicatedEsc(r.party||"—")}</td>
    <td>${dedicatedEsc(r.tender||"—")}</td>
    <td>${money(r.amount)}</td>
    <td>${dedicatedEsc(r.status||"—")}</td>
    <td>${r.date?displayDateEsc(r.date):"—"}</td>
    ${hideAuthority?"":`<td>${dedicatedEsc(r.authority||r.reference||"—")}</td>`}
  </tr>`).join(""):`<tr><td colspan="${hideAuthority?6:7}" style="text-align:center;padding:22px">No records found.</td></tr>`;
  const el=document.createElement("div");
  el.id="securitySummaryModal";
  el.innerHTML=`<div class="security-modal-backdrop" data-close-security-summary>
    <div class="security-modal-card" role="dialog" aria-modal="true">
      <div class="security-modal-head"><div><h2>${dedicatedEsc(title)}</h2><div class="muted">${dedicatedEsc(totalLabel)}: <b>${money(totalValue)}</b> • ${rows.length} record(s)</div></div><button type="button" class="btn" data-close-security-summary>✕ Close</button></div>
      <div class="tablewrap security-summary-modal-table"><table><thead><tr><th>Reference</th><th>Bidder / Party</th><th>Tender / Description</th><th>Amount</th><th>Status</th><th>Date</th>${hideAuthority?"":`<th>Authority / Reference</th>`}</tr></thead><tbody>${body}</tbody></table></div>
    </div></div>`;
  document.body.appendChild(el);
  el.querySelectorAll("[data-close-security-summary]").forEach(b=>b.onclick=e=>{
    if(e.target===el.querySelector(".security-modal-backdrop") || b.dataset.closeSecuritySummary!==undefined) el.remove();
  });
}
function installSecuritySummaryClicks(){
  document.querySelectorAll("[data-security-summary]").forEach(el=>el.onclick=()=>{
    const type=el.dataset.securitySummary, filter=el.dataset.securityFilter||"";
    if(type==="emd"){
      const rows=[];
      (tenders||[]).forEach(t=>(t.bidders||[]).forEach(b=>{
        const d=emdDisposition(b);
        if(!["Held / Received","Released / Refunded","Forfeited","Encashed / Realised"].includes(d)) return;
        if(filter && d!==filter) return;
        const amount=d==="Encashed / Realised"&&num(b.emdEncashAmount)>0?num(b.emdEncashAmount):num(b.emdAmount);
        rows.push({ref:t.bidRef,tender:t.tenderName,party:b.name,amount,status:d,
          date:d==="Forfeited"?b.emdForfeitureDate:(d==="Encashed / Realised"?b.emdEncashDate:b.emdReleaseDate),
          authority:d==="Forfeited"?b.emdForfeitureRef:(d==="Encashed / Realised"?b.emdEncashRef:b.emdReleaseRef)});
      }));
      (externalEMDRegister||[]).forEach(x=>{
        const d=x.emdStatus==="Received / Held"?"Held / Received":x.emdStatus==="Released / Refunded"?"Released / Refunded":x.emdStatus==="Forfeited"?"Forfeited":x.emdStatus==="Encashment Realised"?"Encashed / Realised":"";
        if(!d || (filter&&d!==filter)) return;
        rows.push({ref:x.gemBidNo||x.tenderNo,tender:x.tenderName||x.description,party:x.bidderName,amount:d==="Encashed / Realised"&&num(x.emdEncashAmount)>0?num(x.emdEncashAmount):num(x.emdAmount),status:d,
          date:d==="Forfeited"?x.emdForfeitureDate:(d==="Encashed / Realised"?x.emdEncashDate:x.emdReleaseDate),
          authority:d==="Forfeited"?x.emdForfeitureRef:(d==="Encashed / Realised"?x.emdEncashRef:x.emdReleaseRef)});
      });
      const ttl=rows.reduce((a,r)=>a+num(r.amount),0);
      securitySummaryModal(filter?`EMD — ${filter}`:"EMD Records",rows,"Total Amount",ttl);
      return;
    }

    const rows=[];
    const internal=(tenders||[]).filter(pbgIsFinalized).map(t=>{
      const co=t.stageData?.contract_order||{}, p=t.stageData?.pbg_payment||{};
      const status=String(p.status||"");
      const paid=p.paid==="Yes" || status==="Received" || status==="Released";
      const notRequired=status==="Not Required";
      let expectedDate=p.dueDate||"";
      if(!expectedDate && co.orderDate){
        const d=new Date(co.orderDate); if(!isNaN(d.getTime())){d.setDate(d.getDate()+15);expectedDate=d.toISOString().slice(0,10)}
      }
      const d=pbgDisposition(p);
      const pending=!paid&&!notRequired&&(status===""||status==="Pending"||d==="Pending");
      return {t,co,p,status,paid,notRequired,expectedDate,d,pending,amount:notRequired?0:(num(p.pbgAmount)>0?num(p.pbgAmount):num(co.orderValue)*.05)};
    }).filter(x=>pbgIsRecordedOrPending(x.t));

    if(filter==="Total Requirement"){
      internal.filter(x=>!x.notRequired && x.amount>0).forEach(x=>rows.push({ref:x.co.orderRef||x.t.bidRef||x.t.tenderNo||"—",tender:x.t.tenderName,party:x.co.l1Bidder,amount:x.amount,status:x.d||x.status||"Pending",date:x.p.receivedDate||x.p.dueDate||x.expectedDate,authority:x.p.pbgNo||x.co.orderRef}));
      (externalPBGRegister||[]).filter(x=>num(x.pbgAmount)>0).forEach(x=>rows.push({ref:x.contractOrderRef||x.tenderNo||"—",tender:x.tenderName||x.description,party:x.contractorName,amount:num(x.pbgAmount),status:x.status||"External / Manual",date:x.receivedDate||x.validTo,authority:x.pbgNo||x.sourceReference}));
    } else if(filter==="Finalized Tenders"){
      internal.forEach(x=>rows.push({ref:x.co.orderRef||x.t.bidRef||x.t.tenderNo||"—",tender:x.t.tenderName,party:x.co.l1Bidder,amount:x.notRequired?0:x.amount,status:x.notRequired?"Not Required":(x.d||x.status||"Pending"),date:x.p.receivedDate||x.p.dueDate||x.expectedDate,authority:x.p.pbgNo||x.co.orderRef}));
    } else if(filter==="Not Required"){
      internal.filter(x=>x.notRequired).forEach(x=>rows.push({ref:x.co.orderRef||x.t.bidRef||x.t.tenderNo||"—",tender:x.t.tenderName,party:x.co.l1Bidder,amount:0,status:"Not Required",date:"",authority:x.co.orderRef||""}));
    } else if(filter==="External / Manual PBG"){
      (externalPBGRegister||[]).forEach(x=>rows.push({ref:x.contractOrderRef||x.tenderNo||"—",tender:x.tenderName||x.description,party:x.contractorName,amount:num(x.pbgAmount),status:x.status||"External / Manual",date:x.receivedDate||x.validTo,authority:x.pbgNo||x.sourceReference}));
    } else {
      internal.forEach(x=>{
        if(filter==="Pending"){
          if(!x.co.orderRef||!x.pending)return;
          rows.push({ref:x.co.orderRef,tender:x.t.tenderName,party:x.co.l1Bidder,amount:x.amount,status:"Pending",date:x.expectedDate}); return;
        }
        if(!["Held / Received","Released / Returned","Claimed / Invoked","Claim Realised"].includes(x.d))return;
        if(filter&&x.d!==filter)return;
        const amount=x.d==="Claim Realised"&&num(x.p.claimRealisationAmount)>0?num(x.p.claimRealisationAmount):x.amount;
        rows.push({ref:x.co.orderRef||x.t.tenderNo||x.t.bidRef||"—",tender:x.t.tenderName,party:x.co.l1Bidder,amount,status:x.d,date:x.d==="Released / Returned"?x.p.releaseDate:(x.d==="Claim Realised"?x.p.claimRealisationDate:x.p.claimDate),authority:x.d==="Released / Returned"?x.p.releaseRef:(x.d==="Claim Realised"?x.p.claimRealisationRef:x.p.claimRef)});
      });
      (externalPBGRegister||[]).forEach(x=>{
        const d=x.status==="Received"?"Held / Received":x.status==="Released"?"Released / Returned":x.status==="Claim Invoked"?"Claimed / Invoked":x.status==="Claim Realised"?"Claim Realised":"";
        if(!d||(filter&&d!==filter))return;
        const amount=d==="Claim Realised"&&num(x.claimRealisationAmount)>0?num(x.claimRealisationAmount):num(x.pbgAmount);
        rows.push({ref:x.contractOrderRef||x.tenderNo,tender:x.tenderName||x.description,party:x.contractorName,amount,status:d,date:d==="Released / Returned"?x.releaseDate:(d==="Claim Realised"?x.claimRealisationDate:x.claimDate),authority:d==="Released / Returned"?x.releaseRef:(d==="Claim Realised"?x.claimRealisationRef:x.claimRef)});
      });
    }
    const ttl=rows.reduce((a,r)=>a+num(r.amount),0);
    const title=filter?`PBG — ${filter}`:"PBG Records";
    securitySummaryModal(title,rows,"Total Amount",ttl,filter==="Not Required");
  });
}



if(!window.__pendingEMDPrintDelegationInstalled){
  document.addEventListener("click",function(e){
    const btn=e.target?.closest?.("[data-print-pending-emd]");
    if(!btn)return;
    e.preventDefault();
    e.stopPropagation();
    try{ printEMDPendingRelease(); }catch(err){ console.error("Pending EMD print failed",err); alert("Unable to open Pending EMD Details for printing. Please try again."); }
  },true);
  window.__pendingEMDPrintDelegationInstalled=true;
}

function printEMDPendingRelease(){
  const items=[];
  const seen=new Set();
  const notifications=Array.isArray(window.emdReleaseNotifications)?window.emdReleaseNotifications:[];
  // Use the exact same eligible internal records as the on-screen notification list.
  notifications.forEach(n=>{
    const t=n&&n.t||{}, b=n&&n.b||{};
    const key=String(t.id||'')+'|'+String(b.id||'');
    if(seen.has(key))return;
    seen.add(key);
    items.push({
      tender:t.tenderName||'Tender',
      ref:t.bidRef||t.tenderNo||'—',
      project:t.projectName||t.projectSite||'—',
      bidder:b.name||'—',
      amount:b.emdAmount,
      type:(n.title||'EMD release / disposition required')+' — '+(n.reason||'Received EMD remains undisposed.'),
      receivedDate:b.emdDate||'—'
    });
  });
  // Also include separately maintained external/manual EMD records that are still pending disposition.
  (Array.isArray(externalEMDRegister)?externalEMDRegister:[]).forEach(x=>{
    const st=String(x.emdStatus||'').trim().toLowerCase();
    const disposed=['released / refunded','released','refunded','forfeited','encashed','encashed / realised','encashment realised','encashment realized'].includes(st);
    if(disposed||num(x.emdAmount)<=0)return;
    const key='external|'+String(x.id||'')+'|'+String(x.tenderNo||x.gemBidNo||'')+'|'+String(x.bidderName||'');
    if(seen.has(key))return;
    seen.add(key);
    items.push({tender:x.tenderName||x.description||'External / Manual EMD',ref:x.gemBidNo||x.tenderNo||'—',project:x.projectName||x.projectSite||'—',bidder:x.bidderName||'—',amount:x.emdAmount,type:'External / Manual EMD — pending disposition',receivedDate:x.emdDate||x.receivedDate||'—'});
  });
  const rows=items.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.ref)}</td><td>${esc(x.tender)}</td><td>${esc(x.project)}</td><td>${esc(x.bidder)}</td><td>${money(x.amount)}</td><td>${esc(x.type)}</td><td>${displayDateEsc(x.receivedDate)}</td></tr>`).join('');
  const html=`<h1>Pending EMD Release / Disposition</h1><div class="meta">${items.length} record${items.length===1?'':'s'} requiring release / disposal | Printed on ${printDateTime()}</div><table class="dashboard-print-table"><thead><tr><th>No.</th><th>Tender / Bid Ref</th><th>Tender</th><th>Project Site</th><th>Bidder / Party</th><th>EMD Amount</th><th>Action Required</th><th>Received Date</th></tr></thead><tbody>${rows||'<tr><td colspan="8">No pending EMD release/disposition records.</td></tr>'}</tbody></table>`;
  printHtml(html,'Pending EMD Release / Disposition');
}
function printPBGPendingRelease(){
  const items=[];
  (tenders||[]).filter(pbgIsFinalized).forEach(t=>{
    const co=t.stageData?.contract_order||{},p=t.stageData?.pbg_payment||{};
    const validTo=String(p.validTo||"");
    const status=String(p.status||"");
    const held=(status==="Received"||p.paid==="Yes") && String(p.released||"No")!=="Yes" && status!=="Released" && status!=="Claim Realised" && status!=="Invoked / Claimed";
    if(held && validTo && new Date(validTo+"T23:59:59")<new Date()) items.push({ref:co.orderRef||t.bidRef||t.tenderNo||"—",tender:t.tenderName||"Tender",project:t.projectName||"—",party:co.l1Bidder||"—",amount:pbgBaseAmount({p,co}),expiry:validTo,type:"Internal PBG — release after expiry"});
  });
  (externalPBGRegister||[]).forEach(x=>{
    const status=String(x.status||"");
    const held=["Received","Paid / Received"].includes(status) && status!=="Released" && status!=="Claim Invoked" && status!=="Claim Realised";
    const validTo=String(x.validTo||"");
    if(held && validTo && new Date(validTo+"T23:59:59")<new Date()) items.push({ref:x.contractOrderRef||x.tenderNo||"—",tender:x.tenderName||x.description||"External / Manual PBG",project:x.projectName||"—",party:x.contractorName||"—",amount:x.pbgAmount,expiry:validTo,type:"External / Manual PBG — release after expiry"});
  });
  const rows=items.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.ref)}</td><td>${esc(x.tender)}</td><td>${esc(x.project)}</td><td>${esc(x.party)}</td><td>${money(x.amount)}</td><td>${displayDateEsc(x.expiry)}</td></tr>`).join("");
  printHtml(`<h1>Pending PBG Release After Expiry</h1><div class="meta">Expired PBG records still held / received | Printed on ${printDateTime()}</div><table class="dashboard-print-table"><thead><tr><th>No.</th><th>Contract Order / Ref</th><th>Tender</th><th>Project Site</th><th>Contractor / Party</th><th>PBG Amount</th><th>Expiry Date</th></tr></thead><tbody>${rows||'<tr><td colspan="7">No pending PBG release-after-expiry records.</td></tr>'}</tbody></table>`,`Pending PBG Release After Expiry`);
}
function applySecuritySort(containerSelector, sortValue, kind){
  const container=document.querySelector(containerSelector); if(!container) return;
  const nodes=[...container.querySelectorAll(':scope > .security-accordion')];
  if(!nodes.length || !sortValue || sortValue==='default') return;
  const val=(el,selectors)=>{for(const s of selectors){const q=el.querySelector(s);const v=q?.value??q?.getAttribute('value')??'';if(String(v).trim()!=='')return String(v).trim()}return ''};
  const amount=(el)=>{const v=val(el,kind==='pbg'?['input[data-pbg="pbgAmount"]','input[data-extpbg="pbgAmount"]']:['input[data-emd="emdAmount"]','input[data-extemd="emdAmount"]']);const n=Number(String(v).replace(/[^0-9.-]/g,''));return Number.isFinite(n)?n:0};
  const title=(el)=>val(el,kind==='pbg'?['input[data-pbg="tenderName"]','input[data-extpbg="tenderName"]']:['input[data-emd="tenderName"]','input[data-extemd="tenderName"]']).toLowerCase() || String(el.querySelector('.security-record-title')?.innerText||'').replace(/^\S+\s+—\s+/,'').trim().toLowerCase();
  const site=(el)=>val(el,kind==='pbg'?['input[data-pbg="projectName"]','input[data-extpbg="projectName"]']:['input[data-emd="projectName"]','input[data-extemd="projectName"]']).toLowerCase();
  const status=(el)=>val(el,kind==='pbg'?['select[data-pbg="status"]','select[data-extpbg="status"]']:['select[data-emd="emdStatus"]','select[data-extemd="emdStatus"]']).toLowerCase() || String(el.querySelector('.security-summary-meta')?.innerText||'').toLowerCase();
  const date=(el,selectors)=>val(el,selectors);
  const cmp=(a,b)=>a.localeCompare(b,'en',{numeric:true,sensitivity:'base'});
  const cmpDate=(a,b)=>{if(!a&&!b)return 0;if(!a)return 1;if(!b)return -1;return a.localeCompare(b)};
  const receivedDates=kind==='pbg'?['input[data-pbg="receivedDate"]','input[data-extpbg="receivedDate"]']:['input[data-emd="emdDate"]','input[data-extemd="emdDate"]'];
  const expiryDates=['input[data-pbg="validTo"]','input[data-extpbg="validTo"]'];
  nodes.sort((a,b)=>{
    switch(sortValue){
      case 'nameAsc':return cmp(title(a),title(b));
      case 'nameDesc':return cmp(title(b),title(a));
      case 'siteAsc':return cmp(site(a),site(b));
      case 'amountDesc':return amount(b)-amount(a);
      case 'amountAsc':return amount(a)-amount(b);
      case 'dateDesc':case 'receivedDesc':return cmpDate(date(b,receivedDates),date(a,receivedDates));
      case 'dateAsc':case 'receivedAsc':return cmpDate(date(a,receivedDates),date(b,receivedDates));
      case 'expiryAsc':return cmpDate(date(a,expiryDates),date(b,expiryDates));
      case 'expiryDesc':return cmpDate(date(b,expiryDates),date(a,expiryDates));
      case 'statusPending':return (status(a).includes('pending')?0:1)-(status(b).includes('pending')?0:1)||cmp(title(a),title(b));
      case 'statusHeld':return ((status(a).includes('held')||status(a).includes('received'))?0:1)-((status(b).includes('held')||status(b).includes('received'))?0:1)||cmp(title(a),title(b));
      case 'statusReleased':return ((status(a).includes('released')||status(a).includes('refunded'))?0:1)-((status(b).includes('released')||status(b).includes('refunded'))?0:1)||cmp(title(a),title(b));
      default:return 0;
    }
  });
  nodes.forEach(n=>container.appendChild(n));
}
let emdSortValue='default', pbgSortValue='default';
function applyEMDSort(v){emdSortValue=v||'default';applySecuritySort('#emdRegister',emdSortValue,'emd');applySecuritySort('#emdExternalRegister',emdSortValue,'emd')}
function applyPBGSort(v){pbgSortValue=v||'default';applySecuritySort('#pbgRegister',pbgSortValue,'pbg');applySecuritySort('#pbgExternalRegister',pbgSortValue,'pbg')}

function renderEMD(){
  const records=[]; let received=0, released=0, totalReceived=0;
  const externalEMDTotal=(externalEMDRegister||[]).reduce((sum,x)=>sum+num(x.emdAmount),0);
  const externalEMDCount=(externalEMDRegister||[]).filter(x=>num(x.emdAmount)>0).length;
  const externalEMDReleased=(externalEMDRegister||[]).filter(x=>["Released / Refunded","Forfeited","Encashment Realised"].includes(String(x.emdStatus||""))).length;
  let scrappedTenderEMDCount=0;
  tenders.forEach(t=>(t.bidders||[]).forEach(b=>{
    const status=String(b.emdStatus||"");
    const amt=num(b.emdAmount);
    if(!["Paid","Received","Refunded","Forfeited","Encashed"].includes(status) || amt<=0) return;
    received++; totalReceived+=amt; if(emdDisposition(b)==="Released / Refunded") released++;
    records.push({t,b});
  }));
  scrappedTenderEMDCount=new Set(records.filter(r=>r.t.scrapped && emdDisposition(r.b)==="Held / Received" && String(r.b.emdReleased||"No").toLowerCase()!=="yes" && String(r.b.emdEncashed||"No").toLowerCase()!=="yes").map(r=>r.t.id)).size;
  const grouped=new Map();
  records.forEach(r=>{if(!grouped.has(r.t.id))grouped.set(r.t.id,{t:r.t,items:[]});grouped.get(r.t.id).items.push(r.b)});

  const bidderBlock=(t,b)=>{
    const encashed=String(b.emdStatus||"")==="Encashed" || String(b.emdEncashed||"No")==="Yes";
    return `<div class="security-bidder-block security-record" data-tid="${dedicatedEsc(t.id)}" data-bid="${dedicatedEsc(b.id)}">
    <div class="security-bidder-head"><div class="security-bidder-name">Bidder: ${dedicatedEsc(b.name||"—")}</div><div class="security-bidder-status">EMD ${dedicatedEsc(b.emdStatus||"Received")}</div></div>
    <div class="security-grid">
      <div class="security-section-label">Receipt &amp; custody</div>
      <div class="security-field"><label>EMD Amount (₹)</label><input data-emd="emdAmount" type="number" value="${dedicatedEsc(b.emdAmount||"")}"></div>
      <div class="security-field"><label>Received Date</label><input data-emd="emdDate" type="date" value="${esc(b.emdDate||"")}"></div>
      <div class="security-field"><label>Instrument Type</label><select data-emd="emdInstrumentType">${emdInstrumentOptions(b.emdInstrumentType||"")}</select></div>
      <div class="security-field"><label>Instrument No.</label><input data-emd="emdInstrumentNo" value="${dedicatedEsc(b.emdInstrumentNo||"")}"></div>
      <div class="security-field"><label>Instrument Date</label><input data-emd="emdInstrumentDate" type="date" value="${esc(b.emdInstrumentDate||"")}"></div>
      <div class="security-field"><label>Receipt / Slip No.</label><input data-emd="emdReceiptNo" value="${dedicatedEsc(b.emdReceiptNo||"")}"></div>
      <div class="security-field span-2"><label>EMD Slip With Whom</label><input data-emd="emdSlipWithWhom" value="${dedicatedEsc(b.emdSlipWithWhom||"")}" placeholder="Person / section"></div>
      <div class="security-field span-4"><label>Receipt Remarks</label><input data-emd="emdRemarks" value="${dedicatedEsc(b.emdRemarks||"")}" placeholder="Optional remarks"></div>

      <div class="security-section-label">Disposition</div>
      <div class="security-field span-2"><label>EMD Status</label><select data-emd="emdStatus">${emdStatusOptions(b.emdStatus||"Received")}</select></div>

      <div class="security-field emd-release-fields ${encashed?'hidden':''}"><label>Released?</label><select data-emd="emdReleased">${yesNoOptions(b.emdReleased||"No")}</select></div>
      <div class="security-field emd-release-fields ${encashed?'hidden':''}"><label>Date of Release</label><input data-emd="emdReleaseDate" type="date" value="${esc(b.emdReleaseDate||"")}"></div>
      <div class="security-field emd-release-fields ${encashed?'hidden':''} span-2"><label>Released To / By</label><input data-emd="emdReleasedToBy" value="${dedicatedEsc(b.emdReleasedToBy||"")}" placeholder="Person / section / officer"></div>
      <div class="security-field emd-release-fields ${encashed?'hidden':''} span-2"><label>Release Reference</label><input data-emd="emdReleaseRef" value="${dedicatedEsc(b.emdReleaseRef||"")}" placeholder="Voucher / letter / reference no."></div>
      <div class="security-section-label emd-forfeit-fields ${String(b.emdStatus||"")==="Forfeited"?'':'hidden'}">Forfeiture Record</div>
      <div class="security-field emd-forfeit-fields ${String(b.emdStatus||"")==="Forfeited"?'':'hidden'}"><label>Forfeiture Date</label><input data-emd="emdForfeitureDate" type="date" value="${esc(b.emdForfeitureDate||"")}"></div>
      <div class="security-field emd-forfeit-fields ${String(b.emdStatus||"")==="Forfeited"?'':'hidden'} span-2"><label>Forfeiture Reference / Authority</label><input data-emd="emdForfeitureRef" value="${dedicatedEsc(b.emdForfeitureRef||"")}" placeholder="Order / authority / reference"></div>
      <div class="security-field emd-forfeit-fields ${String(b.emdStatus||"")==="Forfeited"?'':'hidden'} span-2"><label>Reason / Remarks</label><input data-emd="emdForfeitureReason" value="${dedicatedEsc(b.emdForfeitureReason||"")}" placeholder="Reason for forfeiture"></div>

      <div class="security-section-label emd-encash-fields ${encashed?'':'hidden'}">EMD Encashment</div>
      <div class="security-field emd-encash-fields ${encashed?'':'hidden'}"><label>Encashed?</label><select data-emd="emdEncashed">${yesNoOptions(b.emdEncashed||(encashed?"Yes":"No"))}</select></div>
      <div class="security-field emd-encash-fields ${encashed?'':'hidden'}"><label>Date of Encashment</label><input data-emd="emdEncashDate" type="date" value="${esc(b.emdEncashDate||"")}"></div>
      <div class="security-field emd-encash-fields ${encashed?'':'hidden'}"><label>Amount Encashment (₹)</label><input data-emd="emdEncashAmount" type="number" value="${dedicatedEsc(b.emdEncashAmount||"")}" placeholder="Amount realized"></div>
      <div class="security-field emd-encash-fields ${encashed?'':'hidden'}"><label>Encashment Reference</label><input data-emd="emdEncashRef" value="${dedicatedEsc(b.emdEncashRef||"")}" placeholder="Bank / office / order reference"></div>
      <div class="security-field emd-encash-fields ${encashed?'':'hidden'} span-2"><label>Bank Realisation / Transaction Ref.</label><input data-emd="emdEncashBankRef" value="${dedicatedEsc(b.emdEncashBankRef||"")}" placeholder="Bank transaction / realization reference"></div>
      <div class="security-field emd-encash-fields ${encashed?'':'hidden'} span-2"><label>Reason / Authority for Encashment</label><input data-emd="emdEncashReason" value="${dedicatedEsc(b.emdEncashReason||"")}" placeholder="Reason and approving authority / order"></div>
      <div class="security-field emd-encash-fields ${encashed?'':'hidden'} span-4"><label>Encashment Remarks</label><input data-emd="emdEncashRemarks" value="${dedicatedEsc(b.emdEncashRemarks||"")}" placeholder="Additional encashment remarks"></div>
    </div>
    <div class="security-record-foot"><button type="button" class="btn primary" data-save-emd>Save EMD Record</button></div>
  </div>`;
  };

  const emdGroupStatus=(items)=>{
    const counts={};
    items.forEach(b=>{
      const raw=String(b?.emdStatus||"").trim().toLowerCase();
      const released=String(b?.emdReleased||"No").toLowerCase()==="yes";
      let label;
      if(["refunded","released","released / refunded"].includes(raw)||released) label="Refunded / Released";
      else if(["forfeited"].includes(raw)) label="Forfeited";
      else if(["encashed","encashed / realised","encashment realised"].includes(raw)||String(b?.emdEncashed||"No").toLowerCase()==="yes") label="Encashed / Realised";
      else if(["pending","not received","awaiting",""].includes(raw)) label="Pending";
      else label="Received / Held";
      counts[label]=(counts[label]||0)+1;
    });
    return Object.entries(counts).map(([label,count])=>`${count} ${label}`).join(" • ");
  };
  const emdScrappedGroupStatus=(items)=>{
    // Show the actual EMD outcome for scrapped tenders without changing any record data.
    const status=(b)=>String(b?.emdStatus||"").trim().toLowerCase();
    const refunded=(b)=>["refunded","released","released / refunded"].includes(status(b)) || String(b?.emdReleased||"No").toLowerCase()==="yes";
    const forfeited=(b)=>status(b)==="forfeited";
    if(items.length && items.every(forfeited)) return "SCRAPPED / FORFEIT";
    if(items.length && items.every(refunded)) return "SCRAPPED & REFUNDED";
    return "SCRAPPED / NOT REFUNDED";
  };
  const cards=[...grouped.values()].map(({t,items})=>`<details class="security-accordion" data-tid="${dedicatedEsc(t.id)}">
    <summary><div class="security-summary-main"><div class="security-record-title">${dedicatedEsc(t.bidRef||t.tenderNo||"—")} — ${dedicatedEsc(t.tenderName||"Tender / External Record")}</div><div class="security-record-sub">${t.projectName?dedicatedEsc(t.projectName)+" • ":""}${t.scrapped?"SCRAPPED TENDER • ":""}${items.length} EMD record${items.length===1?"":"s"}</div></div><div class="security-summary-meta"><span>${money(items.reduce((x,b)=>x+num(b.emdAmount),0))}</span>${t.scrapped?`<span class="badge scrapped">${dedicatedEsc(emdScrappedGroupStatus(items))}</span>`:`<span class="badge ${items.every(b=>["Refunded","Forfeited","Encashed"].includes(String(b.emdStatus||""))||String(b.emdReleased||"No").toLowerCase()==="yes")?'good':'neutral'}">${dedicatedEsc(emdGroupStatus(items))}</span>`}</div></summary>
    <div class="security-accordion-body">${items.map(b=>bidderBlock(t,b)).join("")}</div>
  </details>`).join("");

  const emdNeedsRelease=(b)=>{
    const st=String(b?.emdStatus||"").trim().toLowerCase();
    const released=String(b?.emdReleased||"No").toLowerCase()==="yes" || ["refunded","released","released / refunded","forfeited","encashed","encashed / realised","encashment realised"].includes(st) || String(b?.emdEncashed||"No").toLowerCase()==="yes";
    const received=["received","paid","held / received","received / held","submitted","received and held"].includes(st) || String(b?.emdReceived||"").toLowerCase()==="yes";
    return num(b?.emdAmount)>0 && !released && received;
  };
  const pbgReceivedForTender=(t)=>{
    const p=t?.stageData?.pbg_payment||{};
    const status=String(p.status||"").trim().toLowerCase();
    return ["received","paid","released","held / received"].includes(status) || String(p.paid||"").toLowerCase()==="yes" || !!(p.receivedDate && (p.pbgNo || num(p.pbgAmount)>0));
  };
  const bidderIsDisqualified=(b)=>[b?.qualification,b?.preliminaryStatus,b?.technoCommQualification,b?.technicalQualification,b?.commercialQualification,b?.finalBidderStatus].some(v=>String(v||"").toLowerCase().includes("disqual"));
  const bidderIsL1=(t,b)=>{
    const co=t?.stageData?.contract_order||{};
    const norm=v=>String(v||"").trim().toLowerCase().replace(/[^a-z0-9]/g,"");
    return String(b?.priceRank||"").trim().toUpperCase()==="L-1" || (!!co.l1Bidder && norm(co.l1Bidder)===norm(b?.name));
  };
  const emdReleaseNotifications=[];
  window.emdReleaseNotifications=emdReleaseNotifications;
  records.forEach(r=>{
    const t=r.t,b=r.b;
    if(!emdNeedsRelease(b)) return;
    if(t.scrapped){
      emdReleaseNotifications.push({type:"scrapped",t,b,title:"Release EMD for scrapped tender",reason:"Tender is scrapped and the received EMD is still unreleased."});
      return;
    }
    const pbgReceived=pbgReceivedForTender(t);
    const co=t?.stageData?.contract_order||{};
    const orderAwarded=!!(co.orderRef || co.orderDate || co.l1Bidder || t.completed || String(t.currentStatus||"").toLowerCase().includes("completed"));
    if(!pbgReceived || !orderAwarded) return;
    if(bidderIsL1(t,b)){
      emdReleaseNotifications.push({type:"l1",t,b,title:"Release successful L-1 bidder EMD after PBG receipt",reason:"PBG has been submitted/received for the awarded tender. The L-1 bidder's received EMD remains unreleased."});
    }else if(bidderIsDisqualified(b) || (/^L-\d+$/i.test(String(b.priceRank||"")) && String(b.priceRank).toUpperCase()!=="L-1")){
      emdReleaseNotifications.push({type:"unsuccessful",t,b,title:"Release EMD to unsuccessful bidder",reason:"PBG has been submitted/received and this participating bidder is disqualified or ranked other than L-1. The received EMD remains unreleased."});
    }
  });

  const encashedCount=records.filter(r=>String(r.b.emdStatus||"")==="Encashed" || String(r.b.emdEncashed||"No")==="Yes").length;
  $("#app").innerHTML=`<div class="toolbar"><div><div class="title">EMD Section</div><div class="muted">Maintain received EMD records for active, completed, and scrapped tenders, including release/refund and encashment details. Scrapped tenders remain here until their received EMD is appropriately disposed of.</div></div><div class="security-print-actions"><button class="btn" id="printEMDDashboard">🖨 EMD Dashboard</button><button class="btn" id="exportEMDExcel">📊 Export EMD Excel</button><button class="btn primary" id="printEMDDetails">🖨 Print All EMD Details</button></div></div>
    <div class="card" style="margin-top:12px;border-left:4px solid #b45309;background:#fffaf0">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h3 style="margin:0">🔔 EMD Notifications — Action Required</h3><button type="button" class="btn" id="printEMDPending" data-print-pending-emd="1">🖨 Print Pending EMD Details</button></div>
      ${emdReleaseNotifications.length ? `<div class="muted" style="margin:8px 0 10px">${emdReleaseNotifications.length} EMD record${emdReleaseNotifications.length===1?"":"s"} require attention.</div>${emdReleaseNotifications.map((n,i)=>`<div class="emd-notification-item" data-emd-notification-tid="${dedicatedEsc(n.t.id)}" data-emd-notification-bid="${dedicatedEsc(n.b.id)}" style="padding:10px 12px;border:1px solid #f1d7a5;border-radius:8px;background:#fff;margin:${i?"8px":"0"} 0 0;cursor:pointer"><div style="font-weight:700">${dedicatedEsc(n.title)}</div><div style="margin-top:3px"><b>${dedicatedEsc(n.t.tenderName||"Tender")}</b> • ${dedicatedEsc(n.b.name||"Bidder")} • ${money(n.b.emdAmount)}</div><div class="muted" style="margin-top:3px">${dedicatedEsc(n.reason)}</div><div class="muted" style="margin-top:5px">Click to open the exact EMD record.</div></div>`).join("")}` : `<div class="muted" style="margin-top:8px">No EMD release notifications at present.</div>`}
    </div>
    <div class="record-note"><b>Purpose:</b> Maintain the custody and release record of EMD actually received from participating bidders. Scrapped tenders with received EMD remain in this register for refund / release / forfeiture / encashment tracking.</div>
    <div class="card security-summary-combined"><h3 style="margin:0 0 10px">EMD Summary</h3>
<div class="kpirow"><div class="metric security-clickable" data-security-summary="emd" data-security-filter="All Recorded">Total EMD Recorded<b>${money(totalReceived+externalEMDTotal)}</b></div><div class="metric security-clickable" data-security-summary="emd">EMD Records<b>${received+externalEMDCount}</b></div><div class="metric security-clickable" data-security-summary="emd" data-security-filter="Released / Refunded">Released / Refunded<b>${money(records.filter(r=>emdDisposition(r.b)==="Released / Refunded").reduce((a,r)=>a+emdDispositionAmount(r.b,"Released / Refunded"),0)+(externalEMDRegister||[]).filter(x=>x.emdStatus==="Released / Refunded").reduce((a,x)=>a+num(x.emdAmount),0))}</b></div><div class="metric security-clickable" data-security-summary="emd" data-security-filter="Forfeited">Forfeited<b>${money(records.filter(r=>emdDisposition(r.b)==="Forfeited").reduce((a,r)=>a+num(r.b.emdAmount),0)+(externalEMDRegister||[]).filter(x=>x.emdStatus==="Forfeited").reduce((a,x)=>a+num(x.emdAmount),0))}</b></div><div class="metric security-clickable" data-security-summary="emd" data-security-filter="Encashed / Realised">Encashed / Realised<b>${money(records.filter(r=>emdDisposition(r.b)==="Encashed / Realised").reduce((a,r)=>a+emdDispositionAmount(r.b,"Encashed / Realised"),0)+(externalEMDRegister||[]).filter(x=>x.emdStatus==="Encashment Realised").reduce((a,x)=>a+num(x.emdEncashAmount||x.emdAmount),0))}</b></div><div class="metric security-clickable" data-security-summary="emd" data-security-filter="Scrapped Tenders with EMD">Scrapped Tenders with EMD<b>${scrappedTenderEMDCount}</b></div><div class="metric security-clickable" data-security-summary="emd" data-security-filter="External / Manual EMD">External / Manual EMD<b>${externalEMDCount}</b></div><div class="metric security-clickable" data-security-summary="emd" data-security-filter="Held / Received">Held / Received<b>${money(records.filter(r=>emdDisposition(r.b)==="Held / Received").reduce((a,r)=>a+num(r.b.emdAmount),0)+(externalEMDRegister||[]).filter(x=>x.emdStatus==="Received / Held").reduce((a,x)=>a+num(x.emdAmount),0))}</b></div></div>
    </div>
    <div class="card" style="margin-top:12px"><h3 style="margin:0 0 10px">EMD Disposition History</h3><div class="tablewrap"><table><thead><tr><th>GeM Bid No.</th><th>Bidder / Party</th><th>Amount</th><th>Disposition</th><th>Date</th><th>Reference / Authority</th></tr></thead><tbody>${[...records.filter(r=>["Released / Refunded","Forfeited","Encashed / Realised"].includes(emdDisposition(r.b))).map(r=>`<tr><td>${esc(r.t.bidRef||"—")}</td><td>${esc(r.b.name||"—")}</td><td>${money(emdDisposition(r.b)==="Encashed / Realised"&&r.b.emdEncashAmount?r.b.emdEncashAmount:r.b.emdAmount)}</td><td>${esc(r.b.emdStatus||"")}</td><td>${displayDateEsc(emdDisposition(r.b)==="Forfeited"?r.b.emdForfeitureDate:(emdDisposition(r.b)==="Encashed / Realised"?r.b.emdEncashDate:r.b.emdReleaseDate)||"")}</td><td>${esc(emdDisposition(r.b)==="Forfeited"?r.b.emdForfeitureRef:(emdDisposition(r.b)==="Encashed / Realised"?r.b.emdEncashRef:r.b.emdReleaseRef)||"")}</td></tr>`),...(externalEMDRegister||[]).filter(x=>["Released / Refunded","Forfeited","Encashment Realised"].includes(String(x.emdStatus||""))).map(x=>`<tr><td>${esc(x.gemBidNo||x.tenderNo||"—")}</td><td>${esc(x.bidderName||"—")}</td><td>${money(x.emdStatus==="Encashment Realised"&&x.emdEncashAmount?x.emdEncashAmount:x.emdAmount)}</td><td>${esc(x.emdStatus||"")}</td><td>${displayDateEsc(x.emdStatus==="Forfeited"?x.emdForfeitureDate:(x.emdStatus==="Encashment Realised"?x.emdEncashDate:x.emdReleaseDate)||"")}</td><td>${esc(x.emdStatus==="Forfeited"?x.emdForfeitureRef:(x.emdStatus==="Encashment Realised"?x.emdEncashRef:x.emdReleaseRef)||"")}</td></tr>`)].join("")||'<tr><td colspan="6">No disposed EMD records yet.</td></tr>'}</tbody></table></div></div>
    <div class="dedicated-filterbar"><input id="emdSearch" placeholder="Search tender / bidder / EMD / reference..."><select id="emdStatusFilter" aria-label="Filter EMD status"><option value="">All EMD statuses</option><option value="Held / Received">Held / Received</option><option value="Released / Refunded">Released / Refunded</option><option value="Forfeited">Forfeited</option><option value="Encashed / Realised">Encashed / Realised</option><option value="Scrapped Tender">Scrapped Tender</option></select><select id="emdProjectFilter" aria-label="Filter EMD project"><option value="">All Project Sites</option>${[...new Set([...tenders.map(t=>String(t.projectName||"").trim()),...(externalEMDRegister||[]).map(x=>String(x.projectName||"").trim())].filter(Boolean))].sort().map(site=>`<option value="${dedicatedEsc(site)}">${dedicatedEsc(site)}</option>`).join("")}</select><select id="emdSort" style="flex:0 1 250px"><option value="default">Sort: Default</option><option value="nameAsc">Tender Name A–Z</option><option value="nameDesc">Tender Name Z–A</option><option value="siteAsc">Project Site A–Z</option><option value="amountDesc">EMD Amount — Highest First</option><option value="amountAsc">EMD Amount — Lowest First</option><option value="dateDesc">EMD Received Date — Latest First</option><option value="dateAsc">EMD Received Date — Oldest First</option><option value="statusPending">Status — Pending First</option><option value="statusReleased">Status — Released First</option></select><button class="btn primary" id="addExternalEMD">＋ Add External / Manual EMD</button><button class="btn" id="printFilteredEMD">🖨 Print Filtered EMD</button></div>
    <div class="dedicated-register" id="emdRegister">${cards||'<div class="card dedicated-empty">No paid/received EMD records are currently available, including for scrapped tenders.</div>'}</div>
    <div class="record-note" style="margin-top:14px"><b>External / Manual EMD:</b> Use the button above for EMD received through manual receipt, bank/office records or any source outside the normal bidder entry. These records are standalone external-security entries and are tracked separately from the main Tender Register.</div>
    <div class="dedicated-register" id="emdExternalRegister">${externalEMDRegister.map(x=>({t:null,x})).map(({t,x})=>`<details class="security-accordion" data-ext-emd-id="${dedicatedEsc(x.id)}"><summary><div class="security-summary-main"><div class="security-record-title">${dedicatedEsc(x.tenderNo||"—")} — ${dedicatedEsc(x.tenderName||"Tender / External Record")}</div><div class="security-record-sub">External / Manual EMD • ${dedicatedEsc(x.bidderName||"Party")}${x.tenderId?"":" • EXTERNAL TENDER"}</div></div><div class="security-summary-meta"><span>${money(x.emdAmount)}</span><span class="badge blue">${dedicatedEsc(x.emdStatus||"Received / Held")}</span></div></summary><div class="security-accordion-body"><div class="security-record"><div class="security-grid"><div class="security-field"><label>GeM Bid Number</label><input data-extemd="tenderNo" value="${dedicatedEsc(x.tenderNo||"")}"></div><div class="security-field"><label>Tender Name / Description</label><input data-extemd="tenderName" value="${dedicatedEsc(x.tenderName||"")}"></div><div class="security-field"><label>Project / Site</label><input data-extemd="projectName" value="${dedicatedEsc(x.projectName||"")}"></div><div class="security-field"><label>Bidder / Party</label><input data-extemd="bidderName" value="${dedicatedEsc(x.bidderName||"")}"></div><div class="security-field"><label>Amount (₹)</label><input data-extemd="emdAmount" type="number" value="${dedicatedEsc(x.emdAmount||"")}"></div><div class="security-field"><label>Received Date</label><input data-extemd="emdDate" type="date" value="${esc(x.emdDate||"")}"></div><div class="security-field"><label>Instrument Type</label><select data-extemd="emdInstrumentType">${emdInstrumentOptions(x.emdInstrumentType||"")}</select></div><div class="security-field"><label>Instrument / Ref.</label><input data-extemd="emdInstrumentNo" value="${dedicatedEsc(x.emdInstrumentNo||"")}"></div><div class="security-field"><label>Status</label><select data-extemd="emdStatus">${externalEMDStatusOptions(x.emdStatus||"Received / Held")}</select></div><div class="security-field"><label>Forfeiture Date</label><input data-extemd="emdForfeitureDate" type="date" value="${esc(x.emdForfeitureDate||"")}"></div><div class="security-field"><label>Forfeiture Reference / Authority</label><input data-extemd="emdForfeitureRef" value="${dedicatedEsc(x.emdForfeitureRef||"")}"></div><div class="security-field span-2"><label>Forfeiture Reason</label><input data-extemd="emdForfeitureReason" value="${dedicatedEsc(x.emdForfeitureReason||"")}"></div><div class="security-field"><label>Encashment Date</label><input data-extemd="emdEncashDate" type="date" value="${esc(x.emdEncashDate||"")}"></div><div class="security-field"><label>Encashment Amount (₹)</label><input data-extemd="emdEncashAmount" type="number" value="${dedicatedEsc(x.emdEncashAmount||"")}"></div><div class="security-field"><label>Encashment Reference</label><input data-extemd="emdEncashRef" value="${dedicatedEsc(x.emdEncashRef||"")}"></div><div class="security-field span-2"><label>Source / External Reference</label><input data-extemd="sourceReference" value="${dedicatedEsc(x.sourceReference||"")}"></div><div class="security-field span-2"><label>Remarks</label><input data-extemd="emdRemarks" value="${dedicatedEsc(x.emdRemarks||"")}"></div></div><div class="security-record-foot"><button class="btn primary" data-save-extemd="${dedicatedEsc(x.id)}">Save</button><button class="btn danger" data-delete-extemd="${dedicatedEsc(x.id)}">Delete</button></div></div></div></details>`).join("")}</div>`;

  const syncEMDDisposition=(row)=>{
    const status=row.querySelector('[data-emd="emdStatus"]')?.value||"Received";
    const encashed=status==="Encashed" || row.querySelector('[data-emd="emdEncashed"]')?.value==="Yes";
    const forfeited=status==="Forfeited";
    const refunded=status==="Refunded";
    row.querySelectorAll(".emd-release-fields").forEach(el=>el.classList.toggle("hidden",encashed||forfeited));
    row.querySelectorAll(".emd-encash-fields").forEach(el=>el.classList.toggle("hidden",!encashed));
    row.querySelectorAll(".emd-forfeit-fields").forEach(el=>el.classList.toggle("hidden",!forfeited));
    const encSel=row.querySelector('[data-emd="emdEncashed"]');
    if(encSel && status==="Encashed") encSel.value="Yes";
    const relSel=row.querySelector('[data-emd="emdReleased"]');
    if(relSel){ if(status==="Refunded") relSel.value="Yes"; if(status==="Forfeited") relSel.value="No"; }
  };
  document.querySelectorAll(".security-record[data-bid]").forEach(row=>{
    syncEMDDisposition(row);
    row.querySelector('[data-emd="emdStatus"]')?.addEventListener("change",()=>{
      const status=row.querySelector('[data-emd="emdStatus"]')?.value;
      if(status==="Encashed"){
        const e=row.querySelector('[data-emd="emdEncashed"]'); if(e)e.value="Yes";
      }
      syncEMDDisposition(row);
    });
    row.querySelector('[data-emd="emdEncashed"]')?.addEventListener("change",()=>{
      const e=row.querySelector('[data-emd="emdEncashed"]');
      if(e?.value==="Yes"){
        const s=row.querySelector('[data-emd="emdStatus"]'); if(s)s.value="Encashed";
      }
      syncEMDDisposition(row);
    });
  });

  function saveEMDRecordFromButton(btn){
    const row=btn?.closest(".security-record[data-bid]"),t=row?tenders.find(x=>x.id===row.dataset.tid):null,b=row&&t?t.bidders?.find(x=>x.id===row.dataset.bid):null;
    if(!row||!t||!b){
      showEMDSaveConfirmation("Unable to save EMD record",true);
      return;
    }
    row.querySelectorAll("[data-emd]").forEach(el=>{b[el.dataset.emd]=el.value;});
    // Preserve the actual disposition selected by the user. Never convert Forfeited/Refunded back to Received.
    if(num(b.emdAmount)>0 && !["Received","Refunded","Forfeited","Encashed"].includes(b.emdStatus)){
      b.emdStatus="Received";
    }
    if(b.emdStatus==="Forfeited"){
      b.emdReleased="No";
      b.emdReleaseDate="";
      b.emdReleasedToBy="";
      b.emdReleaseRef="";
      b.emdEncashed="No";
      b.emdEncashDate="";
      b.emdEncashAmount="";
      b.emdEncashRef="";
    }else if(b.emdStatus==="Refunded"){
      b.emdReleased="Yes";
      b.emdEncashed="No";
    }else if(b.emdEncashed==="Yes" || b.emdStatus==="Encashed"){
      b.emdEncashed="Yes";
      b.emdStatus="Encashed";
      if(!b.emdEncashAmount) b.emdEncashAmount=b.emdAmount||"";
      b.emdReleased="No";
    }else{
      b.emdReleased=b.emdReleased||"No";
    }
    t.updatedAt=Date.now();
    recordAudit(t,"EMD register updated");
    const saved=saveLocal();
    saveAutoBackup("EMD update");
    if(!saved){
      showEMDSaveConfirmation("EMD record could not be saved",true);
      return;
    }
    flash("EMD record saved.");
    showEMDSaveConfirmation("EMD Record Saved",false);
    renderEMD();
    document.querySelector(`details[data-tid="${CSS.escape(t.id)}"]`)?.setAttribute("open","");
  }

  // Delegated handler: survives every EMD re-render and works for changes to existing records.
  if(!window.__emdSaveDelegationInstalled){
    document.addEventListener("click",function(e){
      const btn=e.target?.closest?.("[data-save-emd]");
      if(!btn)return;
      e.preventDefault();
      e.stopPropagation();
      saveEMDRecordFromButton(btn);
    },true);
    window.__emdSaveDelegationInstalled=true;
  }
  document.querySelectorAll(".emd-notification-item").forEach(el=>el.addEventListener("click",()=>{
    const tid=el.dataset.emdNotificationTid,bid=el.dataset.emdNotificationBid;
    const card=document.querySelector(`#emdRegister details[data-tid="${CSS.escape(tid)}"]`);
    if(card){ card.open=true; card.scrollIntoView({behavior:"smooth",block:"center"}); setTimeout(()=>{ const row=card.querySelector(`.security-record[data-bid="${CSS.escape(bid)}"]`); if(row){ row.style.outline="2px solid #b45309"; row.scrollIntoView({behavior:"smooth",block:"center"}); setTimeout(()=>row.style.outline="",2500); } },100); }
  }));
  const emdSortEl=document.getElementById("emdSort"); if(emdSortEl) emdSortEl.value=emdSortValue; applyEMDSort(emdSortValue);
  document.getElementById("emdSearch")?.addEventListener("input",()=>{const q=document.getElementById("emdSearch").value.toLowerCase();document.querySelectorAll("#emdRegister .security-accordion,#emdExternalRegister .security-accordion").forEach(r=>r.style.display=!q||r.innerText.toLowerCase().includes(q)?"":"none");applyEMDSort(document.getElementById("emdSort")?.value||"default")});document.getElementById("emdSort")?.addEventListener("change",e=>applyEMDSort(e.target.value));$("#printEMDPending")?.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();printEMDPendingRelease()});$("#printEMDDashboard")?.addEventListener("click",printEMDDashboard);$("#exportEMDExcel")?.addEventListener("click",exportEMDExcel);$("#printEMDDetails")?.addEventListener("click",printEMDDetails);
  $("#addExternalEMD")?.addEventListener("click",()=>openExternalSecurityForm("emd"));
  document.querySelectorAll("[data-save-extemd]").forEach(btn=>btn.onclick=()=>{const id=btn.dataset.saveExtemd,x=externalEMDRegister.find(r=>r.id===id);if(!x)return;btn.closest(".security-record").querySelectorAll("[data-extemd]").forEach(el=>x[el.dataset.extemd]=el.value);x.gemBidNo=x.tenderNo||x.gemBidNo||"";saveExternalSecurityStore();saveAutoBackup("External EMD update");flash("External EMD record saved.");renderEMD()});
  document.querySelectorAll("[data-delete-extemd]").forEach(btn=>btn.onclick=()=>{const id=btn.dataset.deleteExtemd;externalEMDRegister=externalEMDRegister.filter(x=>x.id!==id);saveExternalSecurityStore();saveAutoBackup("External EMD deletion");renderEMD()});
  installSecuritySummaryClicks();
}
function renderPBG(){
  const records=tenders.filter(pbgIsFinalized).map(t=>{const co=t.stageData?.contract_order||{},p=t.stageData?.pbg_payment||{};return {t,co,p}}).filter(({t})=>pbgIsRecordedOrPending(t));
  const isPaid=({p})=>p.paid==="Yes"||p.status==="Received"||p.status==="Released";
  const isNotRequired=({p})=>p.status==="Not Required";
  const received=records.length, paidReceived=records.filter(isPaid).length, pending=records.filter(x=>!isPaid(x)&&!isNotRequired(x)).length, notRequired=records.filter(isNotRequired).length;
  const total=records.reduce((s,{co,p})=>s+(isNotRequired({p})?0:(num(p.pbgAmount)>0?num(p.pbgAmount):num(co.orderValue)*.05)),0);
  const externalPBGTotal=(externalPBGRegister||[]).reduce((sum,x)=>sum+num(x.pbgAmount),0);
  const externalPBGCount=(externalPBGRegister||[]).filter(x=>num(x.pbgAmount)>0).length;
  const externalPBGReleased=(externalPBGRegister||[]).filter(x=>String(x.status||"")==="Released").length;
  const released=records.filter(({p})=>p.status==="Released"||p.released==="Yes").length;
  const localTodayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
  const isPBGExpired=(date)=>{const v=String(date||"").trim();return /^\d{4}-\d{2}-\d{2}$/.test(v) && v < localTodayISO()};
  const pbgExpiryNotifications=[];
  records.forEach(({t,co,p})=>{
    const disp=pbgDisposition(p);
    const receivedPBG=(p.status==="Received" || p.paid==="Yes") && disp==="Held / Received";
    if(receivedPBG && isPBGExpired(p.validTo)){
      pbgExpiryNotifications.push({type:"internal",t,co,p,title:"Release PBG after expiry",reason:`PBG validity expired on ${p.validTo}. PBG is still held/received and has not been released.`});
    }
  });
  (externalPBGRegister||[]).forEach(x=>{
    const st=String(x.status||"");
    const receivedPBG=["Received","Paid / Received"].includes(st);
    if(receivedPBG && isPBGExpired(x.validTo)){
      pbgExpiryNotifications.push({type:"external",x,title:"Release PBG after expiry",reason:`PBG validity expired on ${x.validTo}. External/manual PBG is still held/received and has not been released.`});
    }
  });
  const cards=records.map(({t,co,p})=>{
    const paid=isPaid({p}), notRequired=isNotRequired({p}), expected=notRequired?0:(num(p.pbgAmount)>0?num(p.pbgAmount):num(co.orderValue)*.05);
    return `<details class="security-accordion" data-tid="${dedicatedEsc(t.id)}">
    <summary><div class="security-summary-main"><div class="security-record-title">${dedicatedEsc(t.bidRef||t.tenderNo||"—")} — ${dedicatedEsc(t.tenderName||"Tender / External Record")}</div><div class="security-record-sub">Contract Order: ${dedicatedEsc(co.orderRef||"—")}${co.l1Bidder?" • Contractor: "+dedicatedEsc(co.l1Bidder):""}${t.projectName?" • "+dedicatedEsc(t.projectName):""}</div></div><div class="security-summary-meta"><span>${notRequired?"—":money(expected)}</span><span class="badge ${paid?"good":notRequired?"blue":"warn"}">${paid?"PBG Paid / Received":notRequired?"PBG Not Required":"PBG Pending"}</span>${!notRequired?`<span class="badge blue pbg-mode-badge">${dedicatedEsc(pbgSubmissionModeLabel(p.submissionMode))}</span>`:""}</div></summary>
    <div class="security-accordion-body">
    <div class="security-record" data-tid="${dedicatedEsc(t.id)}">
    <div class="security-grid">
      <div class="security-section-label">PBG Details</div>
      <div class="security-field"><label>PBG Amount (₹)</label><input data-pbg="pbgAmount" type="number" value="${dedicatedEsc(notRequired?"":(p.pbgAmount||expected||""))}" placeholder="Amount"></div>
      <div class="security-field"><label>Status</label><select data-pbg="status">${pbgStatusOptions(p.status||"Pending")}</select></div>
      <div class="security-field"><label>Submission Mode</label><select data-pbg="submissionMode">${pbgSubmissionModeOptions(p.submissionMode||"")}</select></div>
      <div class="pbg-mode-help" data-pbg-mode-help></div>
      <div class="security-field pbg-mode-deduct pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-mode-neft pbg-mode-rtgs pbg-gated"><label data-pbg-label="pbgNo">PBG No.</label><input data-pbg="pbgNo" value="${dedicatedEsc(p.pbgNo||"")}" placeholder="PBG / transaction / instrument reference"></div>
      <div class="security-field pbg-mode-deduct pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-mode-neft pbg-mode-rtgs pbg-gated span-2"><label data-pbg-label="bankName">Issuing Bank</label><input data-pbg="bankName" value="${dedicatedEsc(p.bankName||"")}" placeholder="Bank / issuer"></div>
      <div class="security-field pbg-mode-deduct pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-mode-neft pbg-mode-rtgs pbg-gated"><label data-pbg-label="issueDate">Issue Date</label><input data-pbg="issueDate" type="date" value="${esc(p.issueDate||"")}"></div>
      <div class="security-field pbg-mode-deduct pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-mode-neft pbg-mode-rtgs pbg-gated"><label>Received Date</label><input data-pbg="receivedDate" type="date" value="${esc(p.receivedDate||p.paidDate||"")}"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-fdr pbg-mode-other pbg-gated"><label>Valid From</label><input data-pbg="validFrom" type="date" value="${dedicatedEsc(p.validFrom||"")}"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-fdr pbg-mode-other pbg-gated"><label>Valid To</label><input data-pbg="validTo" type="date" value="${dedicatedEsc(p.validTo||"")}"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated span-2"><label>PBG With Whom</label><input data-pbg="pbgWithWhom" value="${dedicatedEsc(p.pbgWithWhom||"")}" placeholder="Person / section"></div>
      <div class="security-field pbg-mode-deduct pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-mode-neft pbg-mode-rtgs pbg-gated span-2"><label>Acknowledgement No.</label><input data-pbg="ackNo" value="${dedicatedEsc(p.ackNo||"")}" placeholder="Acknowledgement / receipt reference"></div>
      <div class="security-section-label pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other">Release / claim</div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Released?</label><select data-pbg="released">${yesNoOptions(p.released||"No")}</select></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Release Date</label><input data-pbg="releaseDate" type="date" value="${esc(p.releaseDate||"")}"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Claim Invoked?</label><select data-pbg="claimInvoked">${yesNoOptions(p.claimInvoked||"No")}</select></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Claim Date</label><input data-pbg="claimDate" type="date" value="${esc(p.claimDate||"")}"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated span-2"><label>Released To / By</label><input data-pbg="releasedToBy" value="${dedicatedEsc(p.releasedToBy||"")}" placeholder="Person / section / officer"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Release Reference</label><input data-pbg="releaseRef" value="${dedicatedEsc(p.releaseRef||"")}" placeholder="Voucher / ref."></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Claim Reference</label><input data-pbg="claimRef" value="${dedicatedEsc(p.claimRef||"")}" placeholder="Claim reference"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Claim Realisation Amount (₹)</label><input data-pbg="claimRealisationAmount" type="number" value="${dedicatedEsc(p.claimRealisationAmount||"")}" placeholder="Amount realised"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated"><label>Claim Realisation Date</label><input data-pbg="claimRealisationDate" type="date" value="${esc(p.claimRealisationDate||"")}"></div>
      <div class="security-field pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-gated span-2"><label>Claim Realisation Reference</label><input data-pbg="claimRealisationRef" value="${dedicatedEsc(p.claimRealisationRef||"")}" placeholder="Bank / authority / transaction reference"></div>
      <div class="security-field pbg-mode-deduct pbg-gated pbg-mode-bg pbg-mode-dd pbg-mode-fdr pbg-mode-other pbg-mode-neft pbg-mode-rtgs pbg-gated span-4"><label>Remarks</label><input data-pbg="remarks" value="${dedicatedEsc(p.remarks||"")}" placeholder="Optional remarks"></div>
    </div>
    <div class="security-record-foot"><button class="btn primary" data-save-pbg>Save PBG Record</button></div>
    </div></div>
  </details>`;
  }).join("");

  $("#app").innerHTML=`<div class="toolbar"><div><div class="title">PBG Section</div><div class="muted">All finalized / Contract Order tenders are shown here. A tender remains listed whether its PBG is paid/received or still pending. Click a tender to open or collapse its PBG record.</div></div><div class="security-print-actions"><button class="btn" id="printPBGDashboard">🖨 PBG Dashboard</button><button class="btn" id="exportPBGExcel">📊 Export PBG Excel</button><button class="btn primary" id="printPBGDetails">🖨 Print All PBG Details</button></div></div>
    <div class="record-note"><b>Purpose:</b> Track PBG requirement after Contract Order, including whether it has been received, its custody, validity, release and claim details.</div>
    <div class="card" style="margin-top:12px;border-left:4px solid #b45309;background:#fffaf0">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h3 style="margin:0">🔔 PBG Notifications — Action Required</h3><button class="btn" id="printPBGPending">🖨 Print Pending PBG Details</button></div>
      ${pbgExpiryNotifications.length ? `<div class="muted" style="margin:8px 0 10px">${pbgExpiryNotifications.length} PBG record${pbgExpiryNotifications.length===1?"":"s"} require attention.</div>${pbgExpiryNotifications.map((n,i)=>n.type==="internal" ? `<div class="pbg-notification-item" data-pbg-notification-tid="${dedicatedEsc(n.t.id)}" style="padding:10px 12px;border:1px solid #f1d7a5;border-radius:8px;background:#fff;margin:${i?"8px":"0"}"><div style="font-weight:700">${dedicatedEsc(n.title)}</div><div style="margin-top:3px"><b>${dedicatedEsc(n.t.tenderName||"Tender")}</b> • ${dedicatedEsc(n.co.l1Bidder||"Contractor")} • ${money(pbgBaseAmount({p:n.p,co:n.co}))}</div><div class="muted" style="margin-top:3px">${dedicatedEsc(n.reason)}</div><div class="muted" style="margin-top:5px">Review the PBG record below and update its release status when action is completed.</div></div>` : `<div class="pbg-notification-item" data-pbg-notification-external="${dedicatedEsc(n.x.id)}" style="padding:10px 12px;border:1px solid #f1d7a5;border-radius:8px;background:#fff;margin:${i?"8px":"0"}"><div style="font-weight:700">${dedicatedEsc(n.title)}</div><div style="margin-top:3px"><b>${dedicatedEsc(n.x.tenderName||n.x.tenderNo||"External PBG")}</b> • ${dedicatedEsc(n.x.contractorName||"Party")} • ${money(n.x.pbgAmount)}</div><div class="muted" style="margin-top:3px">${dedicatedEsc(n.reason)}</div><div class="muted" style="margin-top:5px">Review the PBG record below and update its release status when action is completed.</div></div>`).join("")}` : `<div class="muted" style="margin-top:8px">No PBG expiry release notifications at present.</div>`}
    </div>

    <div class="card security-summary-combined"><h3 style="margin:0 0 10px">PBG Summary</h3>
<div class="kpirow"><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Total Requirement">Total PBG Requirement<b>${money(total+externalPBGTotal)}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Finalized Tenders">Finalized Tenders<b>${received}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Held / Received">Received Records<b>${paidReceived+((externalPBGRegister||[]).filter(x=>["Received","Paid / Received","Released"].includes(String(x.status||""))).length)}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Pending">Pending<b>${pending+((externalPBGRegister||[]).filter(x=>String(x.status||"")==="Pending").length)}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Not Required">Not Required<b>${notRequired}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Released / Returned">Released / Returned<b>${money(records.filter(({p})=>pbgDisposition(p)==="Released / Returned").reduce((a,{p})=>a+pbgBaseAmount(p),0)+(externalPBGRegister||[]).filter(x=>x.status==="Released").reduce((a,x)=>a+num(x.pbgAmount),0))}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="External / Manual PBG">External / Manual PBG<b>${externalPBGCount}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Held / Received">Held / Received<b>${money(records.filter(x=>pbgDisposition(x.p)==="Held / Received").reduce((a,x)=>a+pbgBaseAmount(x),0)+(externalPBGRegister||[]).filter(x=>x.status==="Received").reduce((a,x)=>a+num(x.pbgAmount),0))}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Claimed / Invoked">Claimed / Invoked<b>${money(records.filter(x=>pbgDisposition(x.p)==="Claimed / Invoked").reduce((a,x)=>a+pbgBaseAmount(x),0)+(externalPBGRegister||[]).filter(x=>x.status==="Claim Invoked").reduce((a,x)=>a+num(x.pbgAmount),0))}</b></div><div class="metric security-clickable" data-security-summary="pbg" data-security-filter="Claim Realised">Claim Realised<b>${money(records.filter(x=>pbgDisposition(x.p)==="Claim Realised").reduce((a,x)=>a+(num(x.p.claimRealisationAmount)>0?num(x.p.claimRealisationAmount):pbgBaseAmount(x)),0)+(externalPBGRegister||[]).filter(x=>x.status==="Claim Realised").reduce((a,x)=>a+(num(x.claimRealisationAmount)>0?num(x.claimRealisationAmount):num(x.pbgAmount)),0))}</b></div></div>
    </div>
    <div class="card" style="margin-top:12px"><h3 style="margin:0 0 10px">PBG Disposition History</h3><div class="tablewrap"><table><thead><tr><th>Contract Order</th><th>Contractor / Party</th><th>Amount</th><th>Disposition</th><th>Date</th><th>Reference</th></tr></thead><tbody>${[...records.filter(x=>["Released","Invoked / Claimed","Claim Realised"].includes(String(x.p.status||""))||x.p.released==="Yes"||x.p.claimInvoked==="Yes").map(x=>{const d=x.p.status==="Released"?x.p.releaseDate:(x.p.status==="Claim Realised"?x.p.claimRealisationDate:x.p.claimDate);const ref=x.p.status==="Released"?x.p.releaseRef:(x.p.status==="Claim Realised"?x.p.claimRealisationRef:x.p.claimRef);const amt=x.p.status==="Claim Realised"&&x.p.claimRealisationAmount?x.p.claimRealisationAmount:x.p.pbgAmount;return `<tr><td>${esc(x.co.orderRef||"—")}</td><td>${esc(x.co.l1Bidder||"—")}</td><td>${money(amt)}</td><td>${esc(x.p.status||"")}</td><td>${esc(d||"")}</td><td>${esc(ref||"")}</td></tr>`}),...(externalPBGRegister||[]).filter(x=>["Released","Claim Invoked","Claim Realised"].includes(String(x.status||""))).map(x=>{const d=x.status==="Released"?x.releaseDate:(x.status==="Claim Realised"?x.claimRealisationDate:x.claimDate);const ref=x.status==="Released"?x.releaseRef:(x.status==="Claim Realised"?x.claimRealisationRef:x.claimRef);const amt=x.status==="Claim Realised"&&x.claimRealisationAmount?x.claimRealisationAmount:x.pbgAmount;return `<tr><td>${esc(x.contractOrderRef||x.tenderNo||"—")}</td><td>${esc(x.contractorName||"—")}</td><td>${money(amt)}</td><td>${esc(x.status||"")}</td><td>${esc(d||"")}</td><td>${esc(ref||"")}</td></tr>`})].join("")||'<tr><td colspan="6">No disposed PBG records yet.</td></tr>'}</tbody></table></div></div>
    <div class="dedicated-filterbar"><input id="pbgSearch" placeholder="Search tender / order / contractor / PBG no. / bank / reference..."><select id="pbgStatusFilter" aria-label="Filter PBG status"><option value="">All PBG statuses</option><option value="Pending">Pending</option><option value="Held / Received">Held / Received</option><option value="Released / Returned">Released / Returned</option><option value="Claimed / Invoked">Claimed / Invoked</option><option value="Claim Realised">Claim Realised</option><option value="Not Required">Not Required</option></select><select id="pbgProjectFilter" aria-label="Filter PBG project"><option value="">All Project Sites</option>${[...new Set([...tenders.map(t=>String(t.projectName||"").trim()),...(externalPBGRegister||[]).map(x=>String(x.projectName||"").trim())].filter(Boolean))].sort().map(site=>`<option value="${dedicatedEsc(site)}">${dedicatedEsc(site)}</option>`).join("")}</select><select id="pbgSort" style="flex:0 1 250px"><option value="default">Sort: Default</option><option value="nameAsc">Tender Name A–Z</option><option value="nameDesc">Tender Name Z–A</option><option value="siteAsc">Project Site A–Z</option><option value="amountDesc">PBG Amount — Highest First</option><option value="amountAsc">PBG Amount — Lowest First</option><option value="receivedDesc">PBG Received Date — Latest First</option><option value="receivedAsc">PBG Received Date — Oldest First</option><option value="expiryAsc">PBG Expiry — Earliest First</option><option value="expiryDesc">PBG Expiry — Latest First</option><option value="statusPending">Status — Pending First</option><option value="statusHeld">Status — Held / Received First</option><option value="statusReleased">Status — Released First</option></select><button class="btn primary" id="addExternalPBG">＋ Add External / Manual PBG</button><select id="pbgModeFilter" style="flex:0 1 240px"><option value="">All Submission Modes</option><option value="Bank Guarantee (BG)">Bank Guarantee (BG)</option><option value="Deduct from Payment">Deduct from Payment</option><option value="NEFT">NEFT</option><option value="RTGS">RTGS</option><option value="Demand Draft (DD)">Demand Draft (DD)</option><option value="FDR">FDR</option><option value="Other">Other</option><option value="__blank">Not Specified</option></select><button class="btn" id="printFilteredPBG">🖨 Print Filtered PBG</button></div>
    <div class="dedicated-register" id="pbgRegister">${cards||'<div class="card dedicated-empty">No finalized tenders requiring PBG are currently available.</div>'}</div>
    <div class="record-note" style="margin-top:14px"><b>External / Manual PBG:</b> Use the button above for PBG received or recorded through an external/manual source. These records are tracked separately from the normal Contract Order PBG entry.</div>
    <div class="dedicated-register" id="pbgExternalRegister">${externalPBGRegister.map(x=>({t:null,x})).map(({t,x})=>`<details class="security-accordion" data-ext-pbg-id="${dedicatedEsc(x.id)}"><summary><div class="security-summary-main"><div class="security-record-title">${dedicatedEsc(x.tenderNo||"—")} — ${dedicatedEsc(x.tenderName||"Tender / External Record")}</div><div class="security-record-sub">External / Manual PBG • ${dedicatedEsc(x.contractorName||"Party")}</div></div><div class="security-summary-meta"><span>${money(x.pbgAmount)}</span><span class="badge blue">${dedicatedEsc(x.status||"Received")}</span></div></summary><div class="security-accordion-body"><div class="security-record"><div class="security-grid"><div class="security-field"><label>Contract Order Reference</label><input data-extpbg="tenderNo" value="${dedicatedEsc(x.contractOrderRef||x.tenderNo||"")}"></div><div class="security-field"><label>Tender Name / Description</label><input data-extpbg="tenderName" value="${dedicatedEsc(x.tenderName||"")}"></div><div class="security-field"><label>Project / Site</label><input data-extpbg="projectName" value="${dedicatedEsc(x.projectName||"")}"></div><div class="security-field"><label>Contractor / Party</label><input data-extpbg="contractorName" value="${dedicatedEsc(x.contractorName||"")}"></div><div class="security-field"><label>Amount (₹)</label><input data-extpbg="pbgAmount" type="number" value="${dedicatedEsc(x.pbgAmount||"")}"></div><div class="security-field"><label>Status</label><select data-extpbg="status">${externalPBGStatusOptions(x.status||"Received")}</select></div><div class="security-field"><label>Release Date</label><input data-extpbg="releaseDate" type="date" value="${esc(x.releaseDate||"")}"></div><div class="security-field"><label>Release Reference</label><input data-extpbg="releaseRef" value="${dedicatedEsc(x.releaseRef||"")}"></div><div class="security-field"><label>Claim Date</label><input data-extpbg="claimDate" type="date" value="${esc(x.claimDate||"")}"></div><div class="security-field"><label>Claim Reference</label><input data-extpbg="claimRef" value="${dedicatedEsc(x.claimRef||"")}"></div><div class="security-field"><label>Claim Realisation Amount (₹)</label><input data-extpbg="claimRealisationAmount" type="number" value="${dedicatedEsc(x.claimRealisationAmount||"")}"></div><div class="security-field"><label>Claim Realisation Date</label><input data-extpbg="claimRealisationDate" type="date" value="${esc(x.claimRealisationDate||"")}"></div><div class="security-field span-2"><label>Claim Realisation Reference</label><input data-extpbg="claimRealisationRef" value="${dedicatedEsc(x.claimRealisationRef||"")}"></div><div class="security-field"><label>Submission Mode</label><select data-extpbg="submissionMode">${pbgSubmissionModeOptions(x.submissionMode||"")}</select></div><div class="security-field"><label>Reference / Instrument No.</label><input data-extpbg="pbgNo" value="${dedicatedEsc(x.pbgNo||"")}"></div><div class="security-field"><label>Bank / Issuer</label><input data-extpbg="bankName" value="${dedicatedEsc(x.bankName||"")}"></div><div class="security-field"><label>Received Date</label><input data-extpbg="receivedDate" type="date" value="${esc(x.receivedDate||"")}"></div><div class="security-field"><label>Valid To</label><input data-extpbg="validTo" type="date" value="${dedicatedEsc(x.validTo||"")}"></div><div class="security-field span-2"><label>Source / External Reference</label><input data-extpbg="sourceReference" value="${dedicatedEsc(x.sourceReference||"")}"></div><div class="security-field span-2"><label>Remarks</label><input data-extpbg="remarks" value="${dedicatedEsc(x.remarks||"")}"></div></div><div class="security-record-foot"><button class="btn primary" data-save-extpbg="${dedicatedEsc(x.id)}">Save</button><button class="btn danger" data-delete-extpbg="${dedicatedEsc(x.id)}">Delete</button></div></div></div></details>`).join("")}</div>`;

  const updatePBGFieldLabels=(row)=>{const mode=row.querySelector('[data-pbg="submissionMode"]')?.value||"";const labels=pbgFieldLabels(mode);const l1=row.querySelector('[data-pbg-label="pbgNo"]');const l2=row.querySelector('[data-pbg-label="bankName"]');const l3=row.querySelector('[data-pbg-label="issueDate"]');if(l1)l1.textContent=labels.ref;if(l2)l2.textContent=labels.bank;if(l3)l3.textContent=labels.date;const badge=row.closest('.security-accordion')?.querySelector('.pbg-mode-badge');if(badge)badge.textContent=pbgSubmissionModeLabel(mode);};
  const applyPBGModeUI=(row)=>{const modeEl=row.querySelector('[data-pbg="submissionMode"]');if(!modeEl)return;const nr=row.querySelector('[data-pbg="status"]')?.value==="Not Required";const mode=modeEl.value||"";const key={"Bank Guarantee (BG)":"bg","Deduct from Payment":"deduct","NEFT":"neft","RTGS":"rtgs","Demand Draft (DD)":"dd","FDR":"fdr","Other":"other"}[mode]||"";row.classList.toggle('pbg-mode-selected',!!key&&!nr);row.querySelectorAll('.pbg-gated').forEach(el=>{const visible=!!key&&el.classList.contains('pbg-mode-'+key)&&!nr;el.classList.toggle('pbg-mode-hidden',!visible);el.querySelectorAll('[data-pbg]').forEach(input=>{input.disabled=!visible;});});updatePBGFieldLabels(row);};
  const applyPBGStatusUI=(row)=>{const sel=row.querySelector('[data-pbg="status"]');if(!sel)return;const nr=sel.value==="Not Required";row.querySelectorAll('[data-pbg]').forEach(el=>{if(el===sel||el.dataset.pbg==="remarks")return;el.disabled=nr;el.closest('.security-field')?.classList.toggle('pbg-disabled',nr);if(nr && el.type!=="select")el.value="";});if(nr){const amt=row.querySelector('[data-pbg="pbgAmount"]');if(amt)amt.value="";const mode=row.querySelector('[data-pbg="submissionMode"]');if(mode)mode.value="";row.querySelector('[data-pbg="released"]')?.setAttribute('disabled','disabled');row.querySelector('[data-pbg="claimInvoked"]')?.setAttribute('disabled','disabled');}applyPBGModeUI(row)}
  document.querySelectorAll('.security-record [data-pbg="status"]').forEach(sel=>{sel.addEventListener('change',()=>applyPBGStatusUI(sel.closest('.security-record')));applyPBGStatusUI(sel.closest('.security-record'))});
  document.querySelectorAll('.security-record [data-pbg="submissionMode"]').forEach(sel=>{sel.addEventListener('change',()=>applyPBGModeUI(sel.closest('.security-record')));applyPBGModeUI(sel.closest('.security-record'));});
  document.querySelectorAll("[data-save-pbg]").forEach(btn=>btn.onclick=()=>{
    const row=btn.closest(".security-record"),t=tenders.find(x=>x.id===row.dataset.tid);if(!t)return;const p=t.stageData.pbg_payment||{};t.stageData.pbg_payment=p;
    const statusEl=row.querySelector('[data-pbg="status"]');
    row.querySelectorAll("[data-pbg]").forEach(el=>{if(el.disabled&&el!==statusEl)return;p[el.dataset.pbg]=el.value});
    if(!p.status)p.status="Pending";
    // Keep release status and release flag synchronized in both directions.
    if(p.status==="Released"){
      p.released="Yes";
    }else if(p.released==="Yes" && p.status!=="Not Required"){
      p.status="Released";
    }else if(p.status==="Invoked / Claimed"){
      p.claimInvoked="Yes";
    }else if(p.status==="Claim Realised"){
      p.claimInvoked="Yes";
      if(!p.claimRealisationAmount) p.claimRealisationAmount=p.pbgAmount||"";
    }
    if(p.status==="Not Required"){p.pbgAmount="";p.submissionMode="";p.pbgNo="";p.bankName="";p.issueDate="";p.receivedDate="";p.validFrom="";p.validTo="";p.pbgWithWhom="";p.ackNo="";p.released="No";p.releaseDate="";p.releasedToBy="";p.releaseRef="";p.claimInvoked="No";p.claimDate="";p.claimRef="";p.dueDate="";p.paid="";p.paidDate="";}
    t.updatedAt=Date.now();recordAudit(t,"PBG register updated");saveLocal();saveAutoBackup("PBG update");flash(p.status==="Not Required"?"PBG marked Not Required and saved.":"PBG record saved.");renderPBG();
    document.querySelector(`details[data-tid="${CSS.escape(t.id)}"]`)?.setAttribute("open","");
  });
  // PBG expiry notification navigation: open and scroll to the exact internal or external PBG record.
  document.querySelectorAll(".pbg-notification-item").forEach(el=>el.addEventListener("click",()=>{
    const tid=el.dataset.pbgNotificationTid;
    const extId=el.dataset.pbgNotificationExternal;
    if(tid){
      const card=document.querySelector(`#pbgRegister details[data-tid="${CSS.escape(tid)}"]`);
      if(card){
        card.open=true;
        card.scrollIntoView({behavior:"smooth",block:"center"});
        const row=card.querySelector(`.security-record[data-tid="${CSS.escape(tid)}"]`);
        if(row){
          row.style.outline="2px solid #b45309";
          row.style.outlineOffset="2px";
          row.scrollIntoView({behavior:"smooth",block:"center"});
          setTimeout(()=>row.style.outline="",3000);
        }
      }
      return;
    }
    if(extId){
      const card=document.querySelector(`details[data-ext-pbg-id="${CSS.escape(extId)}"]`);
      if(card){
        card.open=true;
        card.scrollIntoView({behavior:"smooth",block:"center"});
        const row=card.querySelector(".security-record");
        if(row){
          row.style.outline="2px solid #b45309";
          row.style.outlineOffset="2px";
          row.scrollIntoView({behavior:"smooth",block:"center"});
          setTimeout(()=>row.style.outline="",3000);
        }
      }
    }
  }));
  const pbgSortEl=document.getElementById("pbgSort"); if(pbgSortEl) pbgSortEl.value=pbgSortValue; applyPBGSort(pbgSortValue);
  const applyPBGRegisterFilters=()=>{const q=(document.getElementById("pbgSearch")?.value||"").toLowerCase(),mode=document.getElementById("pbgModeFilter")?.value||"";document.querySelectorAll("#pbgRegister .security-accordion").forEach(r=>{const matchesText=!q||r.innerText.toLowerCase().includes(q);const row=r.querySelector(".security-record");const m=row?.querySelector('[data-pbg="submissionMode"]')?.value||"";const matchesMode=!mode||(mode==="__blank"?!m:m===mode);r.style.display=matchesText&&matchesMode?"":"none"});applyPBGSort(document.getElementById("pbgSort")?.value||"default");};
  document.getElementById("pbgSearch")?.addEventListener("input",applyPBGRegisterFilters);document.getElementById("pbgModeFilter")?.addEventListener("change",applyPBGRegisterFilters);document.getElementById("pbgSort")?.addEventListener("change",e=>applyPBGSort(e.target.value));$("#printPBGDashboard")?.addEventListener("click",printPBGDashboard);$("#exportPBGExcel")?.addEventListener("click",exportPBGExcel);$("#printPBGDetails")?.addEventListener("click",printPBGDetails);$("#printPBGPending")?.addEventListener("click",e=>{e.stopPropagation();printPBGPendingRelease()});
  $("#addExternalPBG")?.addEventListener("click",()=>openExternalSecurityForm("pbg"));
  document.querySelectorAll("[data-save-extpbg]").forEach(btn=>btn.onclick=()=>{const id=btn.dataset.saveExtpbg,x=externalPBGRegister.find(r=>r.id===id);if(!x)return;btn.closest(".security-record").querySelectorAll("[data-extpbg]").forEach(el=>x[el.dataset.extpbg]=el.value);x.contractOrderRef=x.tenderNo||x.contractOrderRef||"";if(x.status==="Released")x.released="Yes";if(x.status==="Claim Invoked")x.claimInvoked="Yes";if(x.status==="Claim Realised"){x.claimInvoked="Yes";if(!x.claimRealisationAmount)x.claimRealisationAmount=x.pbgAmount||"";}saveExternalSecurityStore();saveAutoBackup("External PBG update");flash("External PBG record saved.");renderPBG()});
  document.querySelectorAll("[data-delete-extpbg]").forEach(btn=>btn.onclick=()=>{const id=btn.dataset.deleteExtpbg;externalPBGRegister=externalPBGRegister.filter(x=>x.id!==id);saveExternalSecurityStore();saveAutoBackup("External PBG deletion");renderPBG()});
  installSecuritySummaryClicks();
}

function renderVariance(){
  const eligible=tenders.filter(t=>!t.scrapped&&!t.completed&&hasPriceBidOpened(t));
  const rows=eligible.map(t=>{
    recalcRanks(t);
    const l1=(t.bidders||[]).find(b=>b.priceRank==="L-1"),est=num(t.estimateAmount),price=num(l1?.priceQuoted);
    if(!price) return "";
    const diff=price-est,p=est?diff/est*100:0;
    return `<tr class="clickable" data-open="${esc(t.id)}"><td>${esc(t.bidRef||"—")}</td><td>${esc(t.tenderName)}</td><td>${esc(l1?.name||"—")}</td><td>${money(price)}</td><td>${money(est)}</td><td>${(diff>=0?"+":"")+money(diff)}</td><td>${(diff>=0?"+":"")+pct(p)}</td></tr>`;
  }).join("");
  $("#app").innerHTML=`<div class="title">L-1 vs Estimate</div><div class="muted" style="margin-bottom:16px">Only tenders at/after Price Bid Opening with an entered bidder rate are shown.</div><div class="card"><div class="tablewrap"><table><thead><tr><th>Tender No. / Bid Ref</th><th>Tender / Item</th><th>L-1 Bidder</th><th>L-1 Price</th><th>Estimate</th><th>± Amount</th><th>± %</th></tr></thead><tbody>${rows||'<tr><td colspan="7">No price-bid rates available for comparison.</td></tr>'}</tbody></table></div></div>`;bindOpenRows()
}
function financialYearForDate(dateValue){
 const d=new Date(String(dateValue||'')+'T00:00:00');
 if(Number.isNaN(d.getTime()))return '';
 const y=d.getFullYear(),m=d.getMonth()+1;
 return `${m>=4?y:y-1}-${String(m>=4?(y+1)%100: y%100).padStart(2,'0')}`;
}
function financialYearStartEnd(fy){
 const m=String(fy||'').match(/^(\d{4})-(\d{2})$/);if(!m)return null;
 const y=Number(m[1]);return {start:new Date(`${y}-04-01T00:00:00`),end:new Date(`${y+1}-04-01T00:00:00`)};
}
function tenderFinalizationDate(t){
 const co=t.stageData?.contract_order||{};
 return String(co.orderDate||'').trim();
}
function isTenderFinalized(t){
 return !t.scrapped && !!tenderFinalizationDate(t);
}
function finalizedTenderBidder(t){
 const co=t.stageData?.contract_order||{};
 if(String(co.l1Bidder||'').trim())return co.l1Bidder;
 recalcRanks(t);const l=(t.bidders||[]).find(b=>b.priceRank==='L-1');
 return l?.name||'';
}
function finalizedAwardBidder(t){
 const co=t.stageData?.contract_order||{};
 const name=String(co.l1Bidder||'').trim();
 if(name){
   const exact=(t.bidders||[]).find(b=>String(b.name||'').trim().toLowerCase()===name.toLowerCase());
   if(exact)return exact;
   const partial=(t.bidders||[]).find(b=>{const bn=String(b.name||'').trim().toLowerCase();return bn&& (bn.includes(name.toLowerCase())||name.toLowerCase().includes(bn));});
   if(partial)return partial;
 }
 recalcRanks(t);
 return (t.bidders||[]).find(b=>b.priceRank==='L-1')||null;
}
function finalizedAwardCategory(t){
 const b=finalizedAwardBidder(t);
 const c=String(b?.mseCategory||'').trim().toLowerCase();
 if(c.startsWith('mse'))return 'MSE';
 if(c==='non-mse')return 'Non-MSE';
 return 'Not Declared';
}
function showFinalizationTenderList(title,items){
 const old=$('#actionDetailModal');if(old)old.remove();
 const rows=items.map(t=>{
   const cat=finalizedAwardCategory(t);
   return `<div class="action-detail-item" data-open="${esc(t.id)}">
     <div><b>${esc(t.tenderName||'Untitled Tender')}</b>
       <div class="action-detail-meta"><strong>${esc(t.bidRef||'No Tender No.')}</strong>${t.indentingDept?` • ${esc(t.indentingDept)}`:''}${t.projectName?` • ${esc(t.projectName)}`:''}</div>
       <div class="action-detail-meta">Finalization: <strong>${displayDateEsc(tenderFinalizationDate(t)||'')}</strong> • Bidder: <strong>${esc(finalizedTenderBidder(t)||'—')}</strong> • <span class="badge ${cat==='MSE'?'good':cat==='Non-MSE'?'blue':'warn'}">${cat}</span> • Order Value: <strong>${money(t.stageData?.contract_order?.orderValue)}</strong></div>
       <div class="action-detail-meta">Estimate: <strong>${money(t.estimateAmount)}</strong>${t.modeOfTender?` • Mode: <strong>${esc(t.modeOfTender)}</strong>`:''}</div>
     </div>
   </div>`;
 }).join('');
 $('body').insertAdjacentHTML('beforeend',`<div class="action-detail-modal" id="actionDetailModal">
   <div class="action-detail-panel">
     <button class="action-detail-close" id="closeActionDetail">✕ Close</button>
     <h2>${esc(title)}</h2>
     <div class="muted">${items.length} tender${items.length===1?'':'s'}. Click any tender to open its complete editable record.</div>
     <div class="action-detail-list">${rows||"<div class='muted' style='padding:20px 0'>No tenders match this selection.</div>"}</div>
   </div>
 </div>`);
 $('#closeActionDetail').onclick=()=>$('#actionDetailModal')?.remove();
 $('#actionDetailModal').onclick=e=>{if(e.target.id==='actionDetailModal')$('#actionDetailModal').remove()};
 $('#actionDetailModal').querySelectorAll('.action-detail-item[data-open]').forEach(r=>r.onclick=()=>{selectedId=r.dataset.open;$('#actionDetailModal').remove();openTender()});
}
function showStageTenderList(stageIndex){
 const stage=stageName(stageIndex);
 const items=tenders.filter(t=>!t.scrapped&&!t.completed&&Number(t.stageIndex)===Number(stageIndex));
 const old=$('#actionDetailModal');if(old)old.remove();
 const rows=items.map(t=>`<div class="action-detail-item" data-open="${esc(t.id)}">
   <div style="display:flex;align-items:flex-start;gap:10px">
     <div style="flex:1"><b>${esc(t.tenderName||'Untitled Tender')}</b>
       <div class="action-detail-meta"><strong>${esc(t.bidRef||'No Tender No.')}</strong>${t.indentingDept?` • ${esc(t.indentingDept)}`:''}${t.projectName?` • ${esc(t.projectName)}`:''}</div>
       <div class="action-detail-meta">Estimate: <strong>${money(t.estimateAmount)}</strong></div>
     </div>
   </div>
 </div>`).join('');
 $('body').insertAdjacentHTML('beforeend',`<div class="action-detail-modal" id="actionDetailModal">
   <div class="action-detail-panel">
     <button class="action-detail-close" id="closeActionDetail">✕ Close</button>
     <h2>${esc(stage)}</h2>
     <div class="muted">${items.length} active tender${items.length===1?'':'s'} currently in this stage. Click any tender to open its complete editable record.</div>
     <div class="action-detail-list">${rows||"<div class='muted' style='padding:20px 0'>No active tenders are currently in this stage.</div>"}</div>
   </div>
 </div>`);
 $('#closeActionDetail').onclick=()=>$('#actionDetailModal')?.remove();
 $('#actionDetailModal').onclick=e=>{if(e.target.id==='actionDetailModal')$('#actionDetailModal').remove()};
 $('#actionDetailModal').querySelectorAll('.action-detail-item[data-open]').forEach(r=>r.onclick=()=>{selectedId=r.dataset.open;$('#actionDetailModal').remove();openTender()});
}
let contractOrderFYState='';
function contractOrderFY(date){return date?financialYearForDate(date):'';}
function renderContractOrders(){
  const orders=tenders.filter(t=>{const c=t.stageData?.contract_order||{};return !!(c.orderRef||c.orderDate||num(c.orderValue)>0);});
  const fySet=new Set(orders.map(t=>contractOrderFY(t.stageData?.contract_order?.orderDate)).filter(Boolean));
  const now=new Date();
  const currentFY=financialYearForDate(`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`);
  if(currentFY)fySet.add(currentFY);
  const fys=[...fySet].sort((a,b)=>b.localeCompare(a));
  if(!contractOrderFYState || (contractOrderFYState!=='all'&&!fySet.has(contractOrderFYState))) contractOrderFYState=currentFY&&fySet.has(currentFY)?currentFY:'all';
  const selected=contractOrderFYState;
  const selectedOrders=orders.filter(t=>selected==='all'||contractOrderFY(t.stageData?.contract_order?.orderDate)===selected);
  const totalValue=selectedOrders.reduce((s,t)=>s+num(t.stageData?.contract_order?.orderValue),0);
  const rows=selectedOrders.sort((a,b)=>String(b.stageData?.contract_order?.orderDate||'').localeCompare(String(a.stageData?.contract_order?.orderDate||''))).map((t,i)=>{
    const c=t.stageData?.contract_order||{}, p=t.stageData?.pbg_payment||{};
    const bidder=c.l1Bidder||finalizedTenderBidder(t)||((t.bidders||[]).find(b=>b.priceRank==='L-1')?.name)||'—';
    return `<tr class="clickable" data-open="${esc(t.id)}" title="Click to open complete tender record">
      <td>${i+1}</td><td>${esc(t.bidRef||'—')}</td><td>${esc(t.tenderName||'—')}</td><td>${displayDateEsc(c.orderDate)}</td><td>${esc(c.orderRef||'—')}</td><td>${esc(bidder)}</td><td>${esc(t.indentingDept||'—')}</td><td>${esc(t.projectName||'—')}</td><td>${money(c.orderValue)}</td><td>${esc(c.deliveryPeriodDays||'—')}</td><td>${esc(p.status||p.paid||'Pending')}</td><td>${esc(p.validTo||'—')}</td>
    </tr>`;
  }).join('');
  const fyOptions=`<option value="all" ${selected==='all'?'selected':''}>All Financial Years</option>`+fys.map(fy=>`<option value="${esc(fy)}" ${fy===selected?'selected':''}>${esc(fy)}</option>`).join('');
  $('#app').innerHTML=`<div class="report-page">
    <div class="toolbar"><div><div class="title">Contract Order Register</div><div class="muted">All contract orders issued, grouped by Financial Year based on Contract Order Date.</div></div><div style="margin-left:auto;display:flex;gap:8px"><button class="btn primary" id="contractOrderPrint">🖨 Print Contract Orders</button><button class="btn" id="contractOrderRefresh">↻ Refresh</button></div></div>
    <div class="card"><div class="toolbar" style="align-items:end"><div class="field" style="max-width:300px"><label>Financial Year</label><select id="contractOrderFY">${fyOptions}</select></div><div class="muted" style="margin-left:auto">${selected==='all'?'All years':esc(selected)}</div></div></div>
    <div class="kpirow"><div class="metric"><span>Contract Orders Issued</span><b>${selectedOrders.length}</b></div><div class="metric"><span>Total Contract Order Value</span><b>${money(totalValue)}</b></div></div>
    <div class="card"><div class="toolbar" style="margin-bottom:8px"><div><h2 style="margin:0">Contract Orders — ${selected==='all'?'All Financial Years':esc(selected)}</h2><div class="muted">Click any row to open the complete editable tender record.</div></div></div>
      <div class="tablewrap"><table><thead><tr><th>No.</th><th>Tender No.</th><th>Tender</th><th>Order Date</th><th>Contract Order Ref.</th><th>Bidder / Contractor</th><th>Department</th><th>Project / Site</th><th>Order Value</th><th>Delivery Period (Days)</th><th>PBG Status</th><th>PBG Valid To</th></tr></thead><tbody>${rows||'<tr><td colspan="12">No Contract Orders found for the selected financial year.</td></tr>'}</tbody></table></div>
    </div>
  </div>`;
  $('#contractOrderFY').onchange=()=>{contractOrderFYState=$('#contractOrderFY').value;renderContractOrders()};
  $('#contractOrderRefresh').onclick=renderContractOrders;
  $('#contractOrderPrint').onclick=()=>{const clone=document.getElementById('app').cloneNode(true);clone.querySelectorAll('button,select,input,textarea').forEach(el=>el.remove());printHtml(clone.innerHTML,`Contract Order Register — ${selected==='all'?'All Financial Years':selected}`)};
  bindOpenRows();
}
let finalizationFYReportState='';

function openReportsPrintSelector(){
  const existing=document.getElementById('reportsPrintSelector');
  if(existing) existing.remove();
  const options=[
    {id:'finalization',label:'Finalization of Tender — Financial Year',el:[...document.querySelectorAll('#app .report-page > .card')].find(c=>(c.querySelector('h2')?.textContent||'').includes('Finalization of Tender'))},
    {id:'summary',label:'Management Summary / Key Financial Figures',el:null},
    {id:'stageDistribution',label:'Stage Distribution',el:[...document.querySelectorAll('#app .report-page > .card')].find(c=>(c.querySelector('h2')?.textContent||'').trim()==='Stage Distribution')},
    {id:'tenderAgeing',label:'Tender Ageing',el:[...document.querySelectorAll('#app .report-page > .card')].find(c=>(c.querySelector('h2')?.textContent||'').trim()==='Tender Ageing')},
    {id:'l1Estimate',label:'L-1 vs Estimate — Financial Analysis',el:[...document.querySelectorAll('#app .report-page > .card')].find(c=>(c.querySelector('h2')?.textContent||'').includes('L-1 vs Estimate'))},
    {id:'procurementCycle',label:'Procurement Cycle-Time',el:document.querySelector('#phase2ManagementHost > .p2-section:nth-child(1)')},
    {id:'cycle120',label:'120-Day Tender Cycle Control & Stage Ageing',el:document.querySelector('#phase2ManagementHost > .p2-section:nth-child(2)')},
    {id:'chronology',label:'Date Chronology Check',el:document.getElementById('phase3RecordControlHost')}
  ];
  const available=options.filter(o=>o.id==='summary'||o.el);
  const rows=available.map(o=>`<label style="display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid #d8e0ec;border-radius:8px;cursor:pointer"><input type="checkbox" data-print-report-section="${o.id}" checked style="width:17px;height:17px"><span>${esc(o.label)}</span></label>`).join('');
  document.body.insertAdjacentHTML('beforeend',`<div id="reportsPrintSelector" class="action-detail-modal" style="z-index:10050"><div class="action-detail-panel" style="max-width:650px;width:94vw;padding:20px"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2 style="margin:0">Print Reports & Analytics</h2><button type="button" class="action-detail-close" id="closeReportsPrintSelector">✕ Close</button></div><div class="muted" style="margin:6px 0 14px">Tick only the report sections you want to print. You can print one section, several sections, or all sections.</div><div style="display:grid;gap:8px">${rows}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:8px;flex-wrap:wrap"><div style="display:flex;gap:8px"><button type="button" class="btn small" id="selectAllReportPrint">✓ Select All</button><button type="button" class="btn small" id="clearAllReportPrint">Clear All</button></div><div style="display:flex;gap:8px"><button type="button" class="btn" id="cancelReportsPrint">Cancel</button><button type="button" class="btn primary" id="confirmReportsPrint">🖨 Print Selected</button></div></div></div></div>`);
  const modal=document.getElementById('reportsPrintSelector');
  const boxes=()=>[...modal.querySelectorAll('[data-print-report-section]')];
  document.getElementById('closeReportsPrintSelector').onclick=()=>modal.remove();
  document.getElementById('cancelReportsPrint').onclick=()=>modal.remove();
  document.getElementById('selectAllReportPrint').onclick=()=>boxes().forEach(b=>b.checked=true);
  document.getElementById('clearAllReportPrint').onclick=()=>boxes().forEach(b=>b.checked=false);
  modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  document.getElementById('confirmReportsPrint').onclick=()=>{
    const selected=new Set(boxes().filter(b=>b.checked).map(b=>b.dataset.printReportSection));
    if(!selected.size){alert('Please select at least one report section to print.');return;}
    const clone=document.getElementById('app').cloneNode(true);
    clone.querySelectorAll('button,select,input,textarea').forEach(el=>el.remove());
    const reportPage=clone.querySelector('.report-page');
    if(!reportPage){modal.remove();return;}
    const findCard=title=>[...reportPage.children].find(el=>el.classList?.contains('card') && (el.querySelector('h2')?.textContent||'').includes(title));
    const filterCard=findCard('Filters');
    if(filterCard) filterCard.remove();
    const finalizationCard=findCard('Finalization of Tender');
    const stageCard=findCard('Stage Distribution');
    const ageingCard=findCard('Tender Ageing');
    const l1Card=findCard('L-1 vs Estimate');
    if(finalizationCard && !selected.has('finalization')) finalizationCard.remove();
    if(stageCard && !selected.has('stageDistribution')) stageCard.remove();
    if(ageingCard && !selected.has('tenderAgeing')) ageingCard.remove();
    if(l1Card && !selected.has('l1Estimate')) l1Card.remove();
    const summaryParts=[...reportPage.children].filter(el=>el.classList?.contains('kpirow')||el.classList?.contains('notice'));
    if(!selected.has('summary')) summaryParts.forEach(el=>el.remove());
    const phase2=clone.querySelector('#phase2ManagementHost');
    if(phase2){
      const procurementCard=phase2.children[0];
      const cycle120Card=phase2.children[1];
      if(!selected.has('procurementCycle') && procurementCard) procurementCard.remove();
      if(!selected.has('cycle120') && cycle120Card) cycle120Card.remove();
      if(!phase2.children.length) phase2.remove();
    }
    const phase3=clone.querySelector('#phase3RecordControlHost');
    if(phase3 && !selected.has('chronology')) phase3.remove();
    clone.querySelectorAll('#reportStage,#reportHealth,#finalizationFY,#applyFinalizationFY,#reportRefresh,#reportPrint').forEach(el=>el.remove());
    const emptyNote=document.createElement('div');
    emptyNote.className='muted';
    emptyNote.style.margin='12px 0';
    if(!selected.has('summary') && !selected.has('finalization') && !selected.has('stageDistribution') && !selected.has('tenderAgeing') && !selected.has('l1Estimate') && !selected.has('procurementCycle') && !selected.has('cycle120') && !selected.has('chronology')){return;}
    modal.remove();
    printHtml(clone.innerHTML,'Reports & Analytics — Selected Sections');
  };
}

function renderReports(){
 const active=tenders.filter(t=>!t.scrapped&&!t.completed), td=new Date(today());
 const activeEst=active.reduce((s,t)=>s+num(t.estimateAmount),0);
 const completedEst=tenders.filter(t=>t.completed).reduce((s,t)=>s+num(t.estimateAmount),0);
 const scrappedEst=tenders.filter(t=>t.scrapped).reduce((s,t)=>s+num(t.estimateAmount),0);
 const historicalEst=activeEst+completedEst+scrappedEst;
 const ord=active.reduce((s,t)=>s+num(t.stageData?.contract_order?.orderValue),0);

 const stages=STAGES.map((x,i)=>({x,n:active.filter(t=>Number(t.stageIndex)===i).length,i})).filter(x=>x.n);
 const stageRows=stages.map(x=>`<tr class="clickable report-stage-row" data-report-stage="${x.i}" title="Click to view tenders in ${esc(x.x)}"><td>${esc(x.x)}</td><td><b>${x.n}</b></td><td><div style="background:#e5e7eb;border-radius:6px;height:8px"><div style="background:var(--blue);width:${Math.round(x.n/Math.max(1,active.length)*100)}%;height:8px;border-radius:6px"></div></div></td></tr>`).join('');
 const finRows=active.map(t=>{
   if(Number(t.stageIndex)<9)return '';
   recalcRanks(t);const l=(t.bidders||[]).find(b=>b.priceRank==='L-1'), E=num(t.estimateAmount),P=num(l?.priceQuoted),D=P-E;
   if(!E||!P)return '';
   return `<tr class="clickable" data-open="${esc(t.id)}"><td>${esc(t.bidRef||'—')}</td><td>${esc(t.tenderName)}</td><td>${money(E)}</td><td>${money(P)}</td><td>${D>=0?'+':''}${money(D)}</td><td>${D>=0?'+':''}${pct(D/E*100)}</td><td>${money(t.stageData?.contract_order?.orderValue)}</td></tr>`;
 }).join('');

 const finalised=tenders.filter(isTenderFinalized).sort((a,b)=>String(tenderFinalizationDate(b)).localeCompare(String(tenderFinalizationDate(a))));
 const fySet=new Set(finalised.map(t=>financialYearForDate(tenderFinalizationDate(t))).filter(Boolean));
 const now=new Date();
 const currentFY=financialYearForDate(`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`);
 if(currentFY)fySet.add(currentFY);
 if(!finalizationFYReportState || !fySet.has(finalizationFYReportState))finalizationFYReportState=currentFY || (finalised.length?financialYearForDate(tenderFinalizationDate(finalised[0])):'');
 const selectedFY=finalizationFYReportState;
 const fyOptions=[...fySet].sort((a,b)=>b.localeCompare(a)).map(fy=>`<option value="${esc(fy)}" ${fy===selectedFY?'selected':''}>${esc(fy)}</option>`).join('');
 const fyRange=financialYearStartEnd(selectedFY);
 const finalizedForFY=fyRange?finalised.filter(t=>{const d=new Date(tenderFinalizationDate(t)+'T00:00:00');return d>=fyRange.start&&d<fyRange.end}):[];
 const finalizedValue=finalizedForFY.reduce((s,t)=>s+num(t.stageData?.contract_order?.orderValue),0);
 const mseFinalizedValue=finalizedForFY.filter(t=>finalizedAwardCategory(t)==='MSE').reduce((s,t)=>s+num(t.stageData?.contract_order?.orderValue),0);
 const nonMseFinalizedValue=finalizedForFY.filter(t=>finalizedAwardCategory(t)==='Non-MSE').reduce((s,t)=>s+num(t.stageData?.contract_order?.orderValue),0);
 const notDeclaredFinalizedValue=finalizedForFY.filter(t=>finalizedAwardCategory(t)==='Not Declared').reduce((s,t)=>s+num(t.stageData?.contract_order?.orderValue),0);
 const mseFinalizedPct=finalizedValue>0?mseFinalizedValue/finalizedValue*100:0;
 const nonMseFinalizedPct=finalizedValue>0?nonMseFinalizedValue/finalizedValue*100:0;
 const notDeclaredFinalizedPct=finalizedValue>0?notDeclaredFinalizedValue/finalizedValue*100:0;
 const mseShareWidth=Math.max(0,Math.min(100,mseFinalizedPct));
 const nonMseShareWidth=Math.max(0,Math.min(100,nonMseFinalizedPct));
 const finalizedRows=finalizedForFY.map(t=>{const b=finalizedAwardBidder(t),cat=finalizedAwardCategory(t);return `<tr class="clickable" data-open="${esc(t.id)}"><td>${esc(t.bidRef||'—')}</td><td>${esc(t.tenderName||'—')}</td><td>${esc(t.indentingDept||'—')}</td><td>${esc(t.projectName||'—')}</td><td>${displayDateEsc(tenderFinalizationDate(t))}</td><td>${esc(finalizedTenderBidder(t)||'—')}</td><td><span class="badge ${cat==='MSE'?'good':cat==='Non-MSE'?'blue':'warn'}">${cat}</span></td><td>${money(t.stageData?.contract_order?.orderValue)}</td></tr>`}).join('');

 const reportHTML=`<div class="report-page">
 <div class="toolbar"><div><div class="title">Reports & Analytics</div><div class="muted">Operational, financial and finalization reports.</div></div><div style="margin-left:auto;display:flex;gap:8px"><button class="btn primary" id="reportPrint">🖨 Print Report</button><button class="btn" id="reportRefresh">↻ Refresh</button></div></div>

 <div class="card"><div class="toolbar"><h2 style="margin:0">Filters</h2><select id="reportStage" style="max-width:240px"><option value="all">All stages</option>${STAGES.map((x,i)=>`<option value="${i}">${i+1}. ${esc(x)}</option>`).join('')}</select><select id="reportHealth" style="max-width:210px"><option value="all">All</option><option value="order">Contract order issued</option></select></div></div>

 <div class="card"><div class="toolbar" style="margin-bottom:8px"><div><h2 style="margin:0">Finalization of Tender — Financial Year</h2><div class="muted">Finalization is based on the Contract Order Date. Select a financial year (April–March) to obtain the finalized tender data for that year.</div></div></div>
   <div class="toolbar" style="align-items:end"><div class="field" style="max-width:280px"><label>Financial Year</label><select id="finalizationFY">${fyOptions||`<option value="${esc(currentFY)}">${esc(currentFY)}</option>`}</select></div><button class="btn primary" id="applyFinalizationFY">Apply</button></div>
   <div class="kpirow" style="margin:10px 0 14px"><div class="metric clickable-metric" data-finalization-detail="all" data-detail-title="Tenders Finalized in ${esc(selectedFY)}" title="Click to view finalized tenders"><span>Tenders Finalized in ${esc(selectedFY)}</span><b>${finalizedForFY.length}</b></div><div class="metric clickable-metric" data-finalization-detail="all" data-detail-title="All Tenders Finalized in ${esc(selectedFY)}" title="Click to view finalized tenders"><span>Total Finalized Value</span><b>${money(finalizedValue)}</b></div><div class="metric clickable-metric" data-finalization-detail="MSE" data-detail-title="Tenders Finalized to MSE Bidders — ${esc(selectedFY)}" title="Click to view MSE awarded tenders"><span>Finalized Contract Order Value — MSE</span><b>${money(mseFinalizedValue)}</b></div><div class="metric clickable-metric" data-finalization-detail="Non-MSE" data-detail-title="Tenders Finalized to Non-MSE Bidders — ${esc(selectedFY)}" title="Click to view Non-MSE awarded tenders"><span>Finalized Contract Order Value — Non-MSE</span><b>${money(nonMseFinalizedValue)}</b></div></div>
   <div class="fy-mse-share" style="border:1px solid var(--line,#d8e0ec);border-radius:12px;padding:16px;margin:0 0 14px;break-inside:avoid;page-break-inside:avoid">
    <h3 style="margin:0 0 5px">Contract Orders Awarded — MSE vs Non-MSE</h3>
    <div class="muted" style="margin-bottom:14px">Share is calculated against the total finalized Contract Order value for ${esc(selectedFY)}. Click either row to view the corresponding finalized tenders.</div>
    <div class="clickable-metric" data-finalization-detail="MSE" data-detail-title="MSE Contract Orders — ${esc(selectedFY)}" style="display:grid;grid-template-columns:minmax(90px,130px) minmax(100px,1fr) minmax(120px,180px);gap:12px;align-items:center;padding:9px 0;cursor:pointer"><b>MSE</b><div style="height:14px;background:#e8edf5;border-radius:99px;overflow:hidden"><div style="height:100%;width:${mseShareWidth}%;background:#15966a;border-radius:99px"></div></div><div style="text-align:right"><b>${money(mseFinalizedValue)}</b><div class="muted">${pct(mseFinalizedPct)}</div></div></div>
    <div class="clickable-metric" data-finalization-detail="Non-MSE" data-detail-title="Non-MSE Contract Orders — ${esc(selectedFY)}" style="display:grid;grid-template-columns:minmax(90px,130px) minmax(100px,1fr) minmax(120px,180px);gap:12px;align-items:center;padding:9px 0;cursor:pointer"><b>Non-MSE</b><div style="height:14px;background:#e8edf5;border-radius:99px;overflow:hidden"><div style="height:100%;width:${nonMseShareWidth}%;background:#3974dc;border-radius:99px"></div></div><div style="text-align:right"><b>${money(nonMseFinalizedValue)}</b><div class="muted">${pct(nonMseFinalizedPct)}</div></div></div>
    ${notDeclaredFinalizedValue>0?`<div class="muted" style="margin-top:8px">Not declared / unclassified: <b>${money(notDeclaredFinalizedValue)}</b> (${pct(notDeclaredFinalizedPct)})</div>`:''}
    <div style="display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--line,#d8e0ec);padding-top:10px;margin-top:8px"><span><b>Total finalized Contract Order value</b></span><b>${money(finalizedValue)} · 100%</b></div>
   </div>
   ${notDeclaredFinalizedValue>0?`<div class="notice" style="margin-bottom:12px">${money(notDeclaredFinalizedValue)} of finalized order value could not be classified as MSE / Non-MSE because the awarded bidder's MSE category is not declared or could not be matched with the Contract Order bidder.</div>`:''}
   <div class="tablewrap"><table class="finalization-table"><thead><tr><th>Tender No.</th><th>Tender</th><th>Indenting Dept.</th><th>Project / Site</th><th>Finalization Date</th><th>Bidder / Contractor</th><th>MSE Category</th><th>Contract Order Value</th></tr></thead><tbody>${finalizedRows||'<tr><td colspan="8">No tenders were finalized in the selected financial year.</td></tr>'}</tbody></table></div>
 </div>


 <div class="kpirow">
   <div class="metric"><span>Active Tenders</span><b>${active.length}</b></div>
   <div class="metric"><span>Active Tender Estimate</span><b>${money(activeEst)}</b></div>
   <div class="metric"><span>All-Tender Historical Estimate</span><b>${money(historicalEst)}</b></div>
   <div class="metric"><span>Active Contract Order Value</span><b>${money(ord)}</b></div>
 </div>
 <div class="notice" style="margin-top:8px">Definitions: <b>Active Contract Order Value</b> includes contract order values only for active (non-completed, non-scrapped) tenders. <b>Finalized Contract Order Value</b> in the Financial Year report includes all tenders finalized in the selected financial year, including tenders that are now completed.</div>

 <div class="card"><div class="toolbar" style="margin-bottom:8px"><div><h2 style="margin:0">Stage Distribution</h2><div class="muted">Click any stage to view the active tenders currently lying in that stage.</div></div></div><div class="tablewrap"><table><thead><tr><th>Stage</th><th>Count</th><th>Share</th></tr></thead><tbody>${stageRows||"<tr><td colspan=3>No data</td></tr>"}</tbody></table></div></div>




 <div class="card"><h2>Tender Ageing</h2>
   <div class="muted">Time elapsed from the Technical Bid Opening Date. Bid validity uses the recorded original validity (default 120 days) plus any approved extension, and stops when Contract Order is issued.</div>
   <div class="tablewrap" style="margin-top:7px"><table class="ageing-table"><thead><tr><th>Tender No.</th><th>Tender</th><th>Opening Date</th><th>Stage</th><th>Age</th><th>Bid Validity Left</th></tr></thead><tbody>
   ${active.map(t=>{const days=tenderAgeDays(t);return `<tr class="clickable" data-open="${esc(t.id)}"><td>${esc(t.bidRef||'—')}</td><td>${esc(t.tenderName)}</td><td>${displayDateEsc(tenderOpeningDate(t)||'')}</td><td>${esc(tenderLifecycleStatus(t))}</td><td>${days==null?'—':days}</td><td>${validityBadge(t)}</td></tr>`}).join('')||'<tr><td colspan="6">No active tenders.</td></tr>'}
   </tbody></table></div>
 </div>

 <div class="card"><h2>L-1 vs Estimate — Financial Analysis</h2><div class="muted">Only Price Bid Opening or later, with an actual quoted rate. Difference = Estimate − L-1 quoted rate.</div><div class="tablewrap" style="margin-top:7px"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Total Estimate</th><th>Quoted L-1</th><th>Difference</th><th>Difference %</th><th>Contract Order Value</th></tr></thead><tbody>${finRows||"<tr><td colspan=7>No post-price-bid quoted rates available.</td></tr>"}</tbody></table></div></div>
 </div>`;
 $('#app').innerHTML=reportHTML;
 $('#reportRefresh').onclick=renderReports; $('#reportPrint').onclick=openReportsPrintSelector;
 $('#reportStage').onchange=filterReports;
 $('#reportHealth').onchange=filterReports;
 $('#applyFinalizationFY').onclick=()=>{
   finalizationFYReportState=$('#finalizationFY').value;
   renderReports();
 };
 document.querySelectorAll('.report-stage-row').forEach(r=>r.onclick=()=>showStageTenderList(Number(r.dataset.reportStage)));
 document.querySelectorAll('[data-finalization-detail]').forEach(el=>el.onclick=()=>{
   const type=el.dataset.finalizationDetail;
   const items=finalizedForFY.filter(t=>type==='all'||finalizedAwardCategory(t)===type);
   showFinalizationTenderList(el.dataset.detailTitle||'Finalized Tender Details',items);
 });
 bindOpenRows();bindMetricDetails();
 function filterReports(){const s=$('#reportStage').value,h=$('#reportHealth').value;document.querySelectorAll('#app tbody tr[data-open]').forEach(r=>{const t=tenders.find(x=>x.id===r.dataset.open);if(!t)return;let a=s==='all'||Number(t.stageIndex)===Number(s),b=true;if(h==='order'){const c=t.stageData?.contract_order||{};b=!!(c.orderRef||c.orderDate||num(c.orderValue));}r.style.display=a&&b?'':'none'})}
}
function formatBidderDisplayName(value){
 const raw=String(value||'').trim();
 if(!raw)return '';
 return raw.toLocaleLowerCase().replace(/(^|[\s\-\/&.(])([a-z])/g,(_,sep,ch)=>sep+ch.toLocaleUpperCase());
}
function renderBidderParticipation(){
 const bidderMap=new Map();
 tenders.filter(t=>!t.scrapped).forEach(t=>{
  (t.bidders||[]).forEach(b=>{
   const name=String(b.name||b.bidderName||'').trim(); if(!name)return;
   const key=name.normalize('NFKC').toLocaleLowerCase().replace(/[.,;:'’“”"()\[\]{}]/g,' ').replace(/&/g,' and ').replace(/\b(private|pvt)\b/g,'private').replace(/\b(limited|ltd)\b/g,'limited').replace(/\s+/g,' ').trim();
   if(!bidderMap.has(key))bidderMap.set(key,{name,items:[],cats:new Set()});
   const rec=bidderMap.get(key);
   if(!rec.items.some(x=>x.id===String(t.id)))rec.items.push({id:String(t.id),ref:t.bidRef||t.tenderNo||'—',name:t.tenderName||'—',equipment:t.tenderName||'',project:t.projectName||t.projectSite||'Not Specified'});
   const cat=String(b.mseCategory||b.mse||'').trim(); if(cat)rec.cats.add(cat);
  });
 });
 const allBidders=[...bidderMap.values()];
 const mseOptions=[...new Set(allBidders.flatMap(b=>[...b.cats].map(c=>c.trim())).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 const siteOptions=[...new Set(allBidders.flatMap(b=>b.items.map(x=>String(x.project||'').trim())).filter(x=>x&&x!=='Not Specified'))].sort((a,b)=>a.localeCompare(b));
 const equipmentOptions=[...new Set(allBidders.flatMap(b=>b.items.map(x=>String(x.equipment||x.name||'').trim())).filter(x=>x&&x!=='—'))].sort((a,b)=>a.localeCompare(b));
 const normalizeCat=c=>String(c||'').trim().toLocaleLowerCase();
 const getFiltered=()=>{
  const q=String($('#bidderParticipationSearch')?.value||'').trim().toLocaleLowerCase();
  const mse=$('#bidderParticipationMSE')?.value||'All';
  const part=$('#bidderParticipationRange')?.value||'All';
  const site=$('#bidderParticipationSite')?.value||'All';
  const equipment=$('#bidderParticipationEquipment')?.value||'All';
  const sort=$('#bidderParticipationSort')?.value||'A-Z';
  let list=allBidders.filter(b=>{
   const display=formatBidderDisplayName(b.name);
   const searchMatch=!q||[b.name,display,...b.items.flatMap(x=>[x.ref,x.name,x.project])].some(v=>String(v||'').toLocaleLowerCase().includes(q));
   const catMatch=mse==='All'||(mse==='Not Specified'?(b.cats.size===0||[...b.cats].some(c=>normalizeCat(c)==='not specified')):[...b.cats].some(c=>normalizeCat(c)===normalizeCat(mse)));
   const n=b.items.length;
   const partMatch=part==='All'||(part==='1'&&n===1)||(part==='2-3'&&n>=2&&n<=3)||(part==='4-5'&&n>=4&&n<=5)||(part==='5+'&&n>5);
   const siteMatch=site==='All'||b.items.some(x=>String(x.project||'').trim()===site);
   const equipmentMatch=equipment==='All'||b.items.some(x=>String(x.equipment||x.name||'').trim()===equipment);
   return searchMatch&&catMatch&&partMatch&&siteMatch&&equipmentMatch;
  });
  list.sort((a,b)=>{
   if(sort==='Z-A')return b.name.localeCompare(a.name);
   if(sort==='Most')return b.items.length-a.items.length||a.name.localeCompare(b.name);
   if(sort==='Fewest')return a.items.length-b.items.length||a.name.localeCompare(b.name);
   if(sort==='MSE')return ([...a.cats].join(', ')||'Not Specified').localeCompare([...b.cats].join(', '))||a.name.localeCompare(b.name);
   return a.name.localeCompare(b.name);
  });
  return list;
 };
 const renderRows=list=>list.map((b,i)=>{
  const tendersHtml=b.items.filter(x=>((($('#bidderParticipationSite')?.value||'All')==='All'||String(x.project||'').trim()===$('#bidderParticipationSite').value))&&((($('#bidderParticipationEquipment')?.value||'All')==='All'||String(x.equipment||x.name||'').trim()===$('#bidderParticipationEquipment').value))).map(x=>`<button type="button" class="btn btn-sm bidder-tender-link" data-bidder-open="${esc(x.id)}" title="Open tender">${esc(x.ref)} — ${esc(x.name)}</button>`).join(' ');
  return `<tr><td>${i+1}</td><td><b>${esc(formatBidderDisplayName(b.name))}</b></td><td>${b.items.filter(x=>($('#bidderParticipationSite')?.value||'All')==='All'||String(x.project||'').trim()===$('#bidderParticipationSite').value).length}</td><td>${esc([...b.cats].join(', ')||'Not Specified')}</td><td class="bidder-participation-list">${tendersHtml||'—'}</td></tr>`;
 }).join('');
 $('#app').innerHTML=`<div class="report-page"><div class="toolbar"><div><div class="title">Bidder Participation Register</div><div class="muted">Find every tender in which a bidder has participated. Search by bidder, tender or GeM Bid No. Click any tender reference to open its complete tender record.</div></div><div class="security-print-actions"><button class="btn" id="bidderParticipationPrint">🖨 Print Bidder Register</button><button class="btn" id="bidderParticipationExcel">📊 Export Excel</button></div></div><div class="card" id="bidderParticipationSection"><div class="toolbar" style="margin-bottom:8px"><div><h2 style="margin:0">Bidder Participation Register</h2><div class="muted">One bidder can appear against multiple tenders. Scrapped tenders are excluded.</div></div></div><div class="bidder-filter-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:10px 0 14px"><input id="bidderParticipationSearch" type="search" placeholder="Search bidder / tender / GeM Bid No." aria-label="Search bidder, tender or GeM Bid No." style="min-width:0;width:100%;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px"><select id="bidderParticipationMSE" aria-label="Filter by MSE category" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px"><option value="All">All MSE categories</option>${mseOptions.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}<option value="Not Specified">Not Specified</option></select><select id="bidderParticipationRange" aria-label="Filter by number of tenders participated" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px"><option value="All">All participation counts</option><option value="1">1 tender</option><option value="2-3">2–3 tenders</option><option value="4-5">4–5 tenders</option><option value="5+">More than 5 tenders</option></select><select id="bidderParticipationSite" aria-label="Filter by project site" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px"><option value="All">All project sites</option>${siteOptions.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select><select id="bidderParticipationEquipment" aria-label="Filter by equipment name" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px"><option value="All">All Equipment</option>${equipmentOptions.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select><select id="bidderParticipationSort" aria-label="Sort bidder register" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px"><option value="A-Z">Bidder name (A–Z)</option><option value="Z-A">Bidder name (Z–A)</option><option value="Most">Most tenders participated</option><option value="Fewest">Fewest tenders participated</option><option value="MSE">MSE category</option></select><button type="button" class="btn" id="bidderParticipationClear" style="white-space:nowrap">✕ Clear Filters</button></div><div id="bidderParticipationCount" class="muted" style="margin:0 0 8px"></div><div class="tablewrap"><table id="bidderParticipationTable" class="bidder-participation-table"><thead><tr><th>#</th><th>BIDDER / PARTY</th><th>TENDERS PARTICIPATED</th><th>MSE CATEGORY</th><th>PARTICIPATED TENDERS</th></tr></thead><tbody></tbody></table></div></div></div>`;
 const refresh=()=>{
  const list=getFiltered();
  $('#bidderParticipationTable tbody').innerHTML=renderRows(list)||'<tr><td colspan="5">No bidder participation records match the selected filters.</td></tr>';
  const count=list.reduce((sum,b)=>sum+b.items.filter(x=>((($('#bidderParticipationSite')?.value||'All')==='All'||String(x.project||'').trim()===$('#bidderParticipationSite').value))&&((($('#bidderParticipationEquipment')?.value||'All')==='All'||String(x.equipment||x.name||'').trim()===$('#bidderParticipationEquipment').value))).length,0);
  $('#bidderParticipationCount').textContent=`${list.length} bidder${list.length===1?'':'s'} · ${count} tender participation record${count===1?'':'s'}`;
  document.querySelectorAll('[data-bidder-open]').forEach(btn=>btn.onclick=()=>{selectedId=btn.dataset.bidderOpen;openTender()});
 };
 ['bidderParticipationSearch','bidderParticipationMSE','bidderParticipationRange','bidderParticipationSite','bidderParticipationEquipment','bidderParticipationSort'].forEach(id=>$('#'+id).addEventListener(id==='bidderParticipationSearch'?'input':'change',refresh));
 $('#bidderParticipationClear').onclick=()=>{ $('#bidderParticipationSearch').value='';$('#bidderParticipationMSE').value='All';$('#bidderParticipationRange').value='All';$('#bidderParticipationSite').value='All';$('#bidderParticipationEquipment').value='All';$('#bidderParticipationSort').value='A-Z';refresh();};
 refresh();
 $('#bidderParticipationPrint').onclick=()=>{
  const list=getFiltered();
  const printRows=list.map((b,i)=>{const visibleItems=b.items.filter(x=>((($('#bidderParticipationSite')?.value||'All')==='All'||String(x.project||'').trim()===$('#bidderParticipationSite').value))&&((($('#bidderParticipationEquipment')?.value||'All')==='All'||String(x.equipment||x.name||'').trim()===$('#bidderParticipationEquipment').value)));const tenderHtml=visibleItems.map(x=>`<div style="margin:2px 0"><b>${esc(x.ref)}</b> — ${esc(x.name)} <span>(${esc(x.project||'Not Specified')})</span></div>`).join('');return `<tr><td>${i+1}</td><td><b>${esc(formatBidderDisplayName(b.name))}</b></td><td>${visibleItems.length}</td><td>${esc([...b.cats].join(', ')||'Not Specified')}</td><td>${tenderHtml||'—'}</td></tr>`;}).join('');
  const html=`<div class="report-page"><div class="title">Bidder Participation Register</div><div class="muted">Filtered register · ${list.length} bidders · Scrapped tenders excluded.</div><div class="tablewrap"><table class="bidder-participation-table"><thead><tr><th>#</th><th>BIDDER / PARTY</th><th>TENDERS<br>PARTICIPATED</th><th>MSE CATEGORY</th><th>PARTICIPATED TENDERS</th></tr></thead><tbody>${printRows||'<tr><td colspan="5">No bidder participation records match the selected filters.</td></tr>'}</tbody></table></div></div>`;
  printHtml(html,'Bidder Participation Register');
 };
 $('#bidderParticipationExcel').onclick=()=>{
  const list=getFiltered();
  const rows=list.flatMap(b=>b.items.filter(x=>((($('#bidderParticipationSite')?.value||'All')==='All'||String(x.project||'').trim()===$('#bidderParticipationSite').value))&&((($('#bidderParticipationEquipment')?.value||'All')==='All'||String(x.equipment||x.name||'').trim()===$('#bidderParticipationEquipment').value))).map(x=>[x.ref,x.name,formatBidderDisplayName(b.name),[...b.cats].join(', ')||'Not Specified',x.project||'Not Specified']));
  downloadSecurityExcel(`Bidder_Participation_${today()}.xls`,'Bidder Participation Register',['GeM Bid No.','Tender / Description','Bidder / Party','MSE Category','Project / Site'],rows,[['Unique Bidders',list.length],['Participation Records',rows.length]]);
 };
}

// Smart suggestions are advisory only: selecting a suggestion fills the input,
// while users remain free to enter any new value. Existing records are never rewritten.
(function installTenderSmartSuggestions(){
 if(window.__tenderSmartSuggestionsInstalled)return;
 window.__tenderSmartSuggestionsInstalled=true;
 const norm=v=>String(v||'').trim();
 const unique=arr=>[...new Set(arr.map(norm).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 const optionsFor=kind=>{
  const ts=Array.isArray(tenders)?tenders:[];
  if(kind==='equipment')return unique(ts.map(t=>t.tenderName||t.name));
  if(kind==='project')return unique([...ts.map(t=>t.projectName||t.projectSite),...(externalEMDRegister||[]).map(x=>x.projectName),...(externalPBGRegister||[]).map(x=>x.projectName)]);
  if(kind==='bidder')return unique(ts.flatMap(t=>(t.bidders||[]).map(b=>b.name||b.bidderName)));
  if(kind==='contractor')return unique(ts.map(t=>t.contractorName||t.contractor));
  if(kind==='department')return unique(ts.map(t=>t.department));
  if(kind==='mode')return unique(ts.map(t=>t.mode));
  if(kind==='brand')return unique(ts.flatMap(t=>[t.manufacturer,t.brand]));
  return [];
 };
 const getKind=input=>{
  if(!input||!['text','search',''].includes(String(input.type||'text').toLowerCase()))return '';
  if(input.closest('[contenteditable="true"]')||input.disabled||input.readOnly)return '';
  const label=input.closest('.security-field,.field,.form-group,.form-field')?.querySelector('label')?.textContent||'';
  const meta=[input.id,input.name,input.placeholder,input.getAttribute('aria-label'),label].join(' ').toLowerCase();
  if(/bidder|participating party/.test(meta))return 'bidder';
  if(/contractor|vendor|supplier/.test(meta))return 'contractor';
  if(/project|site/.test(meta))return 'project';
  if(/department/.test(meta))return 'department';
  if(/mode/.test(meta))return 'mode';
  if(/manufacturer|brand/.test(meta))return 'brand';
  if(/equipment|tender name|description/.test(meta))return 'equipment';
  return '';
 };
 document.addEventListener('focusin',e=>{
  const input=e.target,kind=getKind(input);if(!kind)return;
  const values=optionsFor(kind);if(!values.length)return;
  const id='tr-smart-'+kind;let dl=document.getElementById(id);
  if(!dl){dl=document.createElement('datalist');dl.id=id;document.body.appendChild(dl);}
  dl.innerHTML=values.map(v=>`<option value="${String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}"></option>`).join('');
  input.setAttribute('list',id);
 });
})();

function renderCalendar(){
 const td=new Date(today()+"T00:00:00"), events=[];
 tenders.filter(t=>!t.scrapped).forEach(t=>{
   // Bid Closing is shown until the technical bid opening is recorded.
   // This keeps the published closing date visible in Due Dates so it is not missed.
   const pub=t.stageData?.published||{};
   const opening=t.stageData?.technical_opened||{};
   const bidClosed=!!(opening.openingDate||t.technicalBidOpenedOn);
   if(pub.closingDate && !bidClosed)events.push({date:pub.closingDate,type:"Bid Closing",t,action:"Bid closing / monitor tender"});

   // PBG Due is shown ONLY when PBG is still pending.
   const p=t.stageData?.pbg_payment||{};
   const pbgPaid=(p.paid==="Yes" || !!p.paidDate || p.status==="Paid");
   const notRequired=String(p.required||p.pbgRequired||'').toLowerCase()==='no'||String(p.status||'').toLowerCase()==='not required';
   if(hasPlacedContractOrder(t)&&p.dueDate&&!pbgPaid&&!notRequired)events.push({date:p.dueDate,type:"PBG Due",t,action:"Submit / Track PBG"});

   // Delivery is shown ONLY when an expected delivery date exists and
   // actual delivery has not yet been recorded.
   const del=t.stageData?.delivery||{};
   const expected=del.expectedDate||del.deliveryDate||del.date||"";
   const actual=del.actualDate||"";
   const completed=String(del.status||"").toLowerCase().includes("complete") ||
                   String(del.status||"").toLowerCase().includes("delivered") ||
                   !!actual;
   if(expected && !completed)events.push({date:expected,type:"Delivery Due",t,action:"Delivery / Completion"});
 });
 events.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const statusFor=e=>{
   const d=new Date(e.date+"T00:00:00"),diff=Math.floor((d-td)/86400000);
   if(diff<0)return {label:`${Math.abs(diff)} day(s) overdue`,cls:"bad"};
   if(diff===0)return {label:"Due Today",cls:"warn"};
   if(diff===1)return {label:"Due Tomorrow",cls:"warn"};
   return {label:`Due in ${diff} day(s)`,cls:diff<=7?"warn":"good"};
 };
 const rows=events.map(e=>{const s=statusFor(e);return `<tr class="clickable" data-open="${esc(e.t.id)}"><td>${displayDateEsc(e.date)}</td><td><span class="badge ${s.cls}">${s.label}</span></td><td>${esc(e.type)}</td><td>${esc(e.t.bidRef||"—")}</td><td>${esc(e.t.tenderName)}</td><td>${esc(e.action)}</td><td>${esc(stageName(e.t.stageIndex))}</td></tr>`}).join("");
 $("#app").innerHTML=`<div class="title">Tender Due Dates & Key Actions</div><div class="muted" style="margin-bottom:16px">Pending Bid Closing, PBG and Delivery actions are shown. Bid Closing remains until the technical bid opening is recorded. Paid PBGs and completed/delivered items are excluded from the due-date list.</div>
 <div class="card"><div class="tablewrap"><table class="calendar-table"><thead><tr><th>Date</th><th>Due Status</th><th>Event</th><th>Tender No.</th><th>Tender</th><th>Action</th><th>Stage</th></tr></thead><tbody>${rows||'<tr><td colspan="7">No pending due dates or key actions.</td></tr>'}</tbody></table></div></div>`;
 bindOpenRows();
}

function tenderOpeningDate(t){
  return t.stageData?.technical_opened?.openingDate
      || t.stageData?.technical_opened?.date
      || t.technicalBidOpenedOn
      || "";
}
function tenderAgeDays(t){
  const d=tenderOpeningDate(t);
  if(!d)return null;
  return Math.max(0,Math.floor((new Date(today())-new Date(d))/86400000));
}
function tenderBidValidity(t){
  const d=tenderOpeningDate(t);
  if(!d)return {opening:"",elapsed:null,remaining:null,expiry:"",status:"Opening date not recorded",stopped:false,baseDays:120,extensionDays:0,totalDays:120};
  const tob=t.stageData?.technical_opened||{};
  const baseDays=Math.max(0,num(tob.validityDays)||120);
  const extensionDays=Math.max(0,num(tob.bidExtensionDays));
  const totalDays=baseDays+extensionDays;
  const start=new Date(d+"T00:00:00");
  const expiry=new Date(start.getTime()+totalDays*86400000);
  const now=new Date(today()+"T00:00:00");
  const elapsed=Math.max(0,Math.floor((now-start)/86400000));
  const co=t.stageData?.contract_order||{};
  const orderIssued=!!(co.orderRef||co.orderDate||num(co.orderValue)>0);
  if(orderIssued){
    const orderDate=co.orderDate||"";
    return {opening:d,elapsed,remaining:null,expiry:expiry.toISOString().slice(0,10),status:"Stopped — Contract Order issued",stopped:true,orderDate,baseDays,extensionDays,totalDays};
  }
  const remaining=Math.ceil((expiry-now)/86400000);
  return {opening:d,elapsed,remaining,expiry:expiry.toISOString().slice(0,10),status:remaining>0?"Valid":"Expired",stopped:false,baseDays,extensionDays,totalDays};
}
function validityBadge(t){
  const v=tenderBidValidity(t);
  if(!v.opening)return "—";
  if(v.stopped)return "—";
  const ext=Math.max(0,num(v.extensionDays));
  return v.remaining>0 ? `${v.remaining}${ext>0?` <span class="muted">(+${ext})</span>`:""}` : "0";
}
function actionItems(){
  const td=new Date(today()),out=[];
  tenders.filter(t=>!t.scrapped).forEach(t=>{
    const bv=tenderBidValidity(t);
    if(!bv.stopped && bv.remaining!==null && bv.remaining<=40 && bv.remaining>0) out.push({t,kind:"Bid Validity ≤40 Days",p:1,detail:`${bv.remaining} bid-validity day(s) remaining; expires ${bv.expiry}`});
    const co=t.stageData?.contract_order||{},p=t.stageData?.pbg_payment||{};
    const pbgPaid=p.paid==="Yes"||!!p.paidDate||p.status==="Paid"||p.status==="Received"||p.status==="Released"||p.released==="Yes";
    const pbgNotRequired=p.status==="Not Required"||String(p.required||p.pbgRequired||"").toLowerCase()==="no";
    // Only show a PBG payment-pending action after a Contract Order reference/date is recorded.
    if(hasPlacedContractOrder(t)&&!pbgNotRequired&&!pbgPaid)
      out.push({t,kind:"PBG Payment Pending",p:0,detail:"Contract Order provided; PBG payment/submission pending"});
  });
  return out.sort((a,b)=>a.p-b.p||String(a.t.nextActionDate||"9999").localeCompare(String(b.t.nextActionDate||"9999")));
}
function renderActions(){
  const a=actionItems(),rows=a.map(x=>`<tr class="clickable" data-open="${esc(x.t.id)}"><td><span class="badge ${x.p===0?"bad":x.p<=2?"warn":"blue"}">${esc(x.kind)}</span></td><td>${esc(x.t.bidRef||"—")}</td><td>${esc(x.t.tenderName)}</td><td>${esc(x.detail)}</td></tr>`).join("");
  const c=(k)=>a.filter(x=>x.kind===k).length;
  $("#app").innerHTML=`<div class="title">Action Centre</div><div class="muted" style="margin-bottom:16px">Daily tender work queue — click any row to open the tender. PBG payment-pending items appear only after a Contract Order reference/date is recorded. Next Action Date is optional; tenders without a date are not treated as missing data.</div>
  <div class="kpirow"><div class="metric">Overdue<b>${c("Overdue")}</b></div><div class="metric">Due Today<b>${c("Due Today")}</b></div><div class="metric">Due in 3 Days<b>${c("Due Soon")}</b></div><div class="metric">PBG Pending<b>${c("PBG Pending")}</b></div><div class="metric">Validity ≤40 Days<b>${c("Bid Validity ≤40 Days")}</b></div></div>
  <div class="card"><h2>Priority Work Queue</h2><div class="tablewrap"><table><thead><tr><th>Type</th><th>Tender No.</th><th>Tender</th><th>Reason</th></tr></thead><tbody>${rows||'<tr><td colspan="6">No pending actions.</td></tr>'}</tbody></table></div></div>`;
  host.innerHTML=`<div class="card p3-section"><div class="toolbar"><div><h2 style="margin:0">Date Chronology Check</h2><div class="muted">Only entered dates are checked. Blank optional dates are ignored.</div></div></div><div class="tablewrap"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Earlier Event</th><th>Date</th><th>Later Event</th><th>Date</th></tr></thead><tbody>${chronoRows||'<tr><td colspan="6">No date-sequence issues found among recorded dates.</td></tr>'}</tbody></table></div></div>`;
  bindOpenRows();
}

function renderDocuments(){
  const rows=tenders.filter(t=>!t.scrapped).map(t=>{const n=docStatus(t),q=Math.round(n/DOCS.length*100);return `<tr class="clickable" data-open="${esc(t.id)}"><td>${esc(t.bidRef||"—")}</td><td>${esc(t.tenderName)}</td><td>${esc(tenderLifecycleStatus(t))}</td><td>${n}/${DOCS.length}</td><td><div style="background:#e5e7eb;border-radius:6px;height:8px"><div style="background:var(--blue);width:${q}%;height:8px;border-radius:6px"></div></div></td><td><span class="badge ${q>=80?"good":q>=50?"warn":"bad"}">${q}%</span></td></tr>`}).join("");
  const options=tenders.filter(t=>!t.scrapped).map(t=>`<option value="${esc(t.id)}">${esc(t.bidRef||"No tender ref")} — ${esc(t.tenderName)}</option>`).join("");
  $("#app").innerHTML=`<div class="title">Document Checklist & File Library</div><div class="muted" style="margin-bottom:16px">Track checklist completion and securely attach actual tender files to the selected tender. Files are stored in your private Supabase Storage bucket, not in browser storage. Actual file contents are separate from your JSON tender backup.</div>
  <div class="card"><h2>Secure Tender File Library</h2>
    <div class="notice">Sign in through Cloud Portal first. File uploads require the private <b>tender-files</b> storage bucket and the accompanying SQL setup. Maximum file size: 25 MB per file.</div>
    <div class="grid" style="margin-top:12px">
      <div class="field"><label for="trFileTender">Select Tender</label><select id="trFileTender">${options||'<option value="">No tenders available</option>'}</select></div>
      <div class="field"><label for="trFileCategory">Document Category</label><select id="trFileCategory"><option>NIT / Tender Document</option><option>Corrigendum / Amendment</option><option>Technical Bid</option><option>Financial Bid</option><option>Technical Scrutiny</option><option>Comparative Statement</option><option>Approval / Sanction</option><option>Proposal / Correspondence</option><option>Contract Order / LOA</option><option>EMD</option><option>PBG</option><option>Delivery / Completion</option><option>Other</option></select></div>
      <div class="field"><label for="trFileNotes">Description / Version notes (optional)</label><input id="trFileNotes" type="text" maxlength="500" placeholder="e.g. Corrigendum No. 2 dated 13/11/2026"></div>
      <div class="field"><label for="trFileInput">Choose file</label><input id="trFileInput" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png,.txt"></div>
    </div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px"><button class="btn primary" id="trUploadFile">Upload to Secure Storage</button><button class="btn" id="trRefreshFiles">Refresh File List</button><span class="muted" id="trFileStatus" role="status">Not connected to file storage yet.</span></div>
    <div class="tablewrap" style="margin-top:14px"><table><thead><tr><th>Document</th><th>Category</th><th>Size</th><th>Uploaded</th><th>Notes</th><th>Actions</th></tr></thead><tbody id="trFileRows"><tr><td colspan="6">Select a tender and sign in to view its files.</td></tr></tbody></table></div>
  </div>
  <div class="card"><h2>Document Checklist</h2><div class="muted" style="margin-bottom:12px">Open a tender to update its existing document checklist. This checklist remains separate from the actual uploaded files.</div><div class="tablewrap"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Stage</th><th>Documents</th><th>Progress</th><th>Complete</th></tr></thead><tbody>${rows||'<tr><td colspan="6">No tenders.</td></tr>'}</tbody></table></div></div>`;
  bindOpenRows();
  const statusEl=$("#trFileStatus"),body=$("#trFileRows"),tenderSel=$("#trFileTender");
  const say=(m,bad=false)=>{if(statusEl){statusEl.textContent=m;statusEl.style.color=bad?"#b42318":"#087f5b"}};
  const loadFiles=async()=>{
    const tid=tenderSel?.value;if(!tid){body.innerHTML='<tr><td colspan="6">No tender selected.</td></tr>';return}
    if(!window.TenderRegisterCloud?.listFiles){say("Sign in through Cloud Portal to access private file storage.",true);body.innerHTML='<tr><td colspan="6">Cloud sign-in required.</td></tr>';return}
    try{
      say("Loading files…");const files=await window.TenderRegisterCloud.listFiles(tid);
      body.innerHTML=files.length?files.map(f=>`<tr><td><b>${esc(f.original_name)}</b><div class="muted">${esc(f.mime_type||"File")}</div></td><td>${esc(f.category)}</td><td>${(Number(f.size_bytes)/1024/1024).toFixed(2)} MB</td><td>${esc(new Date(f.created_at).toLocaleString())}</td><td>${esc(f.notes||"—")}</td><td><button class="btn" data-file-open="${esc(f.id)}">View / Download</button> <button class="btn danger" data-file-delete="${esc(f.id)}">Delete</button></td></tr>`).join(""):'<tr><td colspan="6">No files uploaded for this tender yet.</td></tr>';
      say(files.length+" file(s) available in private storage.");
      body.querySelectorAll("[data-file-open]").forEach(b=>b.addEventListener("click",async()=>{try{const f=files.find(x=>x.id===b.dataset.fileOpen);const url=await window.TenderRegisterCloud.fileUrl(f.id);window.open(url,"_blank","noopener")}catch(e){say("Could not open file: "+(e.message||e),true)}}));
      body.querySelectorAll("[data-file-delete]").forEach(b=>b.addEventListener("click",async()=>{const f=files.find(x=>x.id===b.dataset.fileDelete);if(!f||!confirm("Permanently delete "+f.original_name+" from private storage?"))return;try{b.disabled=true;await window.TenderRegisterCloud.deleteFile(f.id);await loadFiles()}catch(e){b.disabled=false;say("Delete failed: "+(e.message||e),true)}}));
    }catch(e){say("File list failed: "+(e.message||e),true);body.innerHTML='<tr><td colspan="6">Unable to load files. Check Cloud Portal sign-in and Storage SQL setup.</td></tr>'}
  };
  $("#trRefreshFiles")?.addEventListener("click",loadFiles);
  tenderSel?.addEventListener("change",loadFiles);
  $("#trUploadFile")?.addEventListener("click",async()=>{
    const file=$("#trFileInput")?.files?.[0],tid=tenderSel?.value,t=tenders.find(x=>x.id===tid);
    if(!file){say("Choose a file first.",true);return}
    if(!t){say("Select a valid tender.",true);return}
    if(file.size>25*1024*1024){say("File exceeds the 25 MB limit.",true);return}
    const ext=(file.name.split(".").pop()||"").toLowerCase();
    if(!["pdf","doc","docx","xls","xlsx","csv","jpg","jpeg","png","txt"].includes(ext)){say("This file type is not allowed.",true);return}
    if(!window.TenderRegisterCloud?.uploadFile){say("Sign in through Cloud Portal before uploading.",true);return}
    const btn=$("#trUploadFile");btn.disabled=true;
    try{say("Uploading securely…");await window.TenderRegisterCloud.uploadFile({file,tender:t,category:$("#trFileCategory").value,notes:$("#trFileNotes").value.trim()});$("#trFileInput").value="";$("#trFileNotes").value="";say("Upload completed successfully.");await loadFiles()}
    catch(e){say("Upload failed: "+(e.message||e),true)}
    finally{btn.disabled=false}
  });
  loadFiles();
}
function renderFinancial(){
 const rows=[];let Etotal=0,Rtotal=0,savings=0,excess=0,Ototal=0;
 // Financial analysis covers every non-scrapped tender, including completed
 // tenders. Do not gate financial records by workflow stage or completed flag.
 tenders.filter(t=>!t.scrapped&&!/scrapped/i.test(String(t.currentStatus||''))).forEach(t=>{
   recalcRanks(t);
   const b=(t.bidders||[]).find(x=>x.priceRank==='L-1'),E=num(t.estimateAmount),N=negotiatedRateInfo(t),R=N?N.price:num(b?.priceQuoted),O=num(t.stageData?.contract_order?.orderValue);
   // Order value is independent of price-bid availability, so always count it.
   Ototal+=O;
   const hasComparison=E>0&&R>0;
   if(hasComparison){Etotal+=E;Rtotal+=R;const d=R-E;if(d<0)savings+=-d;else excess+=d;}
   // Keep order-bearing records visible even if a comparison rate is missing.
   if(!hasComparison&&O<=0)return;
   const d=hasComparison?R-E:null;
   const rowSearch=[t.bidRef,t.tenderName,b?.name,t.projectName,t.projectSite,t.indentingDept].join(' ').toLowerCase();
   rows.push(`<tr class="clickable financial-row" data-search="${esc(rowSearch)}" data-open="${esc(t.id)}"><td>${esc(t.bidRef||'—')}</td><td>${esc(t.tenderName)}</td><td>${esc(b?.name||N?.l1Name||'—')}</td><td>${E>0?money(E):'—'}</td><td>${R>0?money(R):'—'}</td><td>${d===null?'—':(d>=0?'+':'')+money(d)}</td><td>${d===null?'—':(d>=0?'+':'')+pct(d/E*100)}</td><td>${O>0?money(O):'—'}</td></tr>`);
 });
 const rateCaption='Negotiated Rate where available; otherwise L-1 Rate';
 $("#app").innerHTML=`<div class="title">Financial & Savings Analysis</div><div class="muted" style="margin-bottom:16px">Comparison against the estimate uses the negotiated rate wherever a negotiated/revised rate has been recorded. If no negotiated rate is available, the L-1 quoted rate is used. Completed tenders are included; scrapped tenders are excluded. Estimate, comparison-rate, savings and excess totals include records with both an estimate and a usable comparison rate. Contract Order Value includes every non-scrapped tender with an order value.</div>
 <div class="kpirow"><div class="metric">Comparable Estimate<b>${money(Etotal)}</b></div><div class="metric">Comparison Rate<b>${money(Rtotal)}</b></div><div class="metric">Potential Savings<b>${money(savings)}</b></div><div class="metric">Excess<b>${money(excess)}</b></div><div class="metric"><span>Contract Order Value</span><b>${money(Ototal)}</b></div></div>
 <div class="card"><h2>Rate vs Estimate</h2><div class="muted" style="margin-bottom:8px">${rateCaption}. Tenders with contract order values remain visible even when a comparison rate is unavailable.</div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0"><input id="financialSearch" type="search" placeholder="Search tender no., tender, bidder, project…" style="padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;min-width:280px;max-width:100%"><span class="muted" id="financialSearchCount">${rows.length} records</span></div><div class="tablewrap"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>L-1 Bidder</th><th>Estimate</th><th>Rate Used for Comparison</th><th>Difference</th><th>Difference %</th><th>Contract Order Value</th></tr></thead><tbody>${rows.join('')||'<tr><td colspan="8">No financial records available.</td></tr>'}</tbody></table></div></div>`;
 const financialSearch=document.getElementById('financialSearch');
 if(financialSearch)financialSearch.addEventListener('input',()=>{
   const q=financialSearch.value.trim().toLowerCase();let shown=0;
   document.querySelectorAll('#app .financial-row').forEach(row=>{const match=!q||String(row.dataset.search||'').includes(q);row.style.display=match?'':'none';if(match)shown++;});
   const counter=document.getElementById('financialSearchCount');if(counter)counter.textContent=`${shown} of ${rows.length} records`;
 });
 bindOpenRows();
}
function renderCompare(){
  const active=tenders.filter(t=>!t.scrapped);
  $("#app").innerHTML=`<div class="title">Compare Tenders</div><div class="muted" style="margin-bottom:16px">Select 2–5 tenders for side-by-side comparison.</div><div class="card"><div class="tablewrap"><table><thead><tr><th>Select</th><th>Tender No.</th><th>Tender</th><th>Stage</th><th>Estimate</th></tr></thead><tbody>${active.map(t=>`<tr><td><input type="checkbox" class="comparePick" value="${esc(t.id)}"></td><td>${esc(t.bidRef||"—")}</td><td>${esc(t.tenderName)}</td><td>${esc(tenderLifecycleStatus(t))}</td><td>${money(t.estimateAmount)}</td></tr>`).join("")}</tbody></table></div><button class="btn primary" id="doCompare" style="margin-top:12px">Compare Selected</button></div><div id="compareResult"></div>`;
  $("#doCompare").onclick=()=>{
    const ids=[...document.querySelectorAll(".comparePick:checked")].map(x=>x.value);if(ids.length<2||ids.length>5){alert("Select 2 to 5 tenders.");return}
    const ts=ids.map(id=>tenders.find(t=>t.id===id));
    const row=(label,fn)=>`<tr><td><b>${label}</b></td>${ts.map(t=>`<td>${fn(t)}</td>`).join("")}</tr>`;
    $("#compareResult").innerHTML=`<div class="card"><h2>Comparison</h2><div class="tablewrap"><table><thead><tr><th>Metric</th>${ts.map(t=>`<th>${esc(t.bidRef||"—")}</th>`).join("")}</tr></thead><tbody>
    ${row("Tender",t=>esc(t.tenderName))}${row("Stage",t=>esc(stageName(t.stageIndex)))}${row("Tender Opening Date",t=>esc(tenderBidValidity(t).opening||"—"))}${row("Tender Age",t=>tenderAgeDays(t)==null?"—":tenderAgeDays(t)+" days")}${row("Bid Validity",t=>{const v=tenderBidValidity(t);return v.remaining==null?"—":v.remaining+" days left"})}${row("Estimate",t=>money(t.estimateAmount))}
    ${row("L-1 Quoted",t=>{recalcRanks(t);const b=(t.bidders||[]).find(x=>x.priceRank==="L-1");return b?money(b.priceQuoted):"—"})}
    ${row("Order Value",t=>money(t.stageData?.contract_order?.orderValue))}${row("Next Action",t=>esc(t.nextAction||"—"))}${row("Documents",t=>`${docStatus(t)}/${DOCS.length}`)}
    </tbody></table></div></div>`;
  };
}
function renderOfficeNotes(){
  const active=tenders.filter(t=>!t.scrapped),t=current();
  $("#app").innerHTML=`<div class="title">Office Note Generator</div><div class="muted" style="margin-bottom:16px">Upload your sample office-note format first. The selected tender's data will then be inserted into the same structure, wording style and sequence as the sample.</div>
  <div class="card"><h2>1. Upload Sample Format</h2><div class="notice">Please upload the sample <b>Word (.docx), PDF, TXT or HTML</b> office-note format that you want me to follow. The artifact will use the uploaded sample as the basis instead of using a generic office-note format.</div><div class="field" style="margin-top:10px"><label>Sample Office Note</label><input type="file" id="officeSample" accept=".docx,.pdf,.txt,.html,.htm"></div><div id="sampleStatus" class="muted" style="margin-top:6px">No sample uploaded.</div></div>
  <div class="card"><h2>2. Select Tender & Note Type</h2><div class="grid"><div class="field"><label>Tender</label><select id="noteTender">${active.map(x=>`<option value="${esc(x.id)}" ${t&&x.id===t.id?"selected":""}>${esc(x.bidRef||"—")} — ${esc(x.tenderName)}</option>`).join("")}</select></div><div class="field"><label>Note Type</label><select id="noteType"><option value="scrutiny">Technical Scrutiny Forwarding</option><option value="proposal">Proposal for Approval</option><option value="pbg">PBG Reminder</option><option value="cancellation">Tender Cancellation</option><option value="price">Price Bid / L-1 Note</option><option value="general">General Status Note</option></select></div></div><button class="btn primary" id="generateNote">Generate Using Sample Format</button></div><div id="noteOutput"></div>`;
  $("#officeSample").onchange=e=>{const f=e.target.files?.[0];$("#sampleStatus").textContent=f?`Sample selected: ${f.name}`:"No sample uploaded.";};
  $("#generateNote").onclick=()=>{
    const sample=$("#officeSample").files?.[0];
    if(!sample){alert("Please upload the sample office-note format first. The generated note will be prepared to match that sample.");return;}
    const x=tenders.find(z=>z.id===$("#noteTender").value);if(!x)return;recalcRanks(x);const l=(x.bidders||[]).find(b=>b.priceRank==="L-1"),co=x.stageData?.contract_order||{},p=x.stageData?.pbg_payment||{},type=$("#noteType").value;
    const head=`OFFICE NOTE\n\nTender No./Bid Ref: ${x.bidRef||"—"}\nTender: ${x.tenderName||"—"}\nDepartment: ${x.indentingDept||"—"}\nEstimate: ${money(x.estimateAmount)}\nCurrent Stage: ${stageName(x.stageIndex)}\n\n`;
    let body="";
    if(type==="scrutiny")body="The technical bid has been opened and the case is placed for technical scrutiny. The available bidder documents and technical compliance may kindly be examined and the scrutiny report furnished for further necessary action.";
    if(type==="proposal")body=`The tender has reached the proposal stage and is submitted for consideration and approval for further necessary action.\nL-1 Bidder: ${l?.name||"—"}\nL-1 Quoted Amount: ${l?money(l.priceQuoted):"—"}`;
    if(type==="pbg")body=`Contract Order: ${co.orderRef||"—"}\nOrder Value: ${money(co.orderValue)}\nPBG Amount: ${money(p.pbgAmount||num(co.orderValue)*.05)}\nPBG Due Date: ${p.dueDate||"—"}\nPBG Status: ${p.paid||"Pending"}\n\nNecessary action may kindly be taken for submission of PBG.`;
    if(type==="cancellation")body=`The tender is presently at ${stageName(x.stageIndex)} stage. The case may be considered for cancellation/re-tendering subject to recorded facts, approvals and applicable procurement provisions.`;
    if(type==="price")body=`Price bid position: L-1 Bidder ${l?.name||"—"}; L-1 Quoted ${l?money(l.priceQuoted):"—"}; Estimate ${money(x.estimateAmount)}.`;
    if(type==="general")body=`The tender is presently at ${stageName(x.stageIndex)} stage. Next action: ${x.nextAction||"—"}; Due date: ${displayDateEsc(x.nextActionDate||"")}.`;
    const text=`SAMPLE FORMAT SELECTED: ${sample.name}

The office note below is a working data draft for the selected tender. The uploaded sample should be used as the formatting/wording reference when preparing the final note.

${head}${body}

Submitted for kind consideration and further necessary action.`;
    $("#noteOutput").innerHTML=`<div class="card"><div class="notice" style="margin-bottom:8px">The uploaded sample is the required reference format. If the sample is a Word/PDF file, use its exact structure when preparing the final office note.</div><div class="toolbar"><h2 style="margin:0">Generated Draft</h2><div style="margin-left:auto"><button class="btn" id="copyNote">Copy</button><button class="btn" id="downloadNote">Download TXT</button></div></div><textarea id="noteText" style="min-height:340px;width:100%"></textarea></div>`;
    $("#noteText").value=text;
    $("#copyNote").onclick=async()=>{try{await navigator.clipboard.writeText($("#noteText").value);flash("Draft copied")}catch(e){alert("Copy is not available; select and copy the text manually.")}};
    $("#downloadNote").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("#noteText").value],{type:"text/plain;charset=utf-8"}));a.download=(x.bidRef||"tender")+"_office_note.txt";a.click()};
  };
}
function renderHistory(){
  const rows=tenders.filter(t=>!t.scrapped).flatMap(t=>(t.auditHistory||[]).map(h=>({t,h}))).sort((a,b)=>String(b.h.date).localeCompare(String(a.h.date))).slice(0,250).map(x=>`<tr class="clickable" data-open="${esc(x.t.id)}"><td>${new Date(x.h.date).toLocaleString("en-IN")}</td><td>${esc(x.t.bidRef||"—")}</td><td>${esc(x.t.tenderName)}</td><td>${esc(x.h.action)}</td><td>${esc(x.h.stage||"—")}</td></tr>`).join("");
  $("#app").innerHTML=`<div class="title">Audit History</div><div class="muted" style="margin-bottom:16px">Local history of saved records and stage movements.</div><div class="card"><div class="tablewrap"><table><thead><tr><th>Date / Time</th><th>Tender No.</th><th>Tender</th><th>Action</th><th>Stage</th></tr></thead><tbody>${rows||'<tr><td colspan="5">No history yet. New saves and stage changes will appear here.</td></tr>'}</tbody></table></div></div>`;
  bindOpenRows();
}

function flash(msg){const x=document.createElement("div");x.textContent=msg;x.style="position:fixed;right:18px;bottom:18px;background:#111827;color:#fff;padding:12px 16px;border-radius:9px;z-index:99";document.body.appendChild(x);setTimeout(()=>x.remove(),1800)}
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>{view=b.dataset.view;selectedId=null;render()});
$("#newTender").onclick=newTender;
$("#backupBtn").onclick=()=>{
  // Export a complete portable backup, not just the tender-linked records.
  // Standalone EMD/PBG and To-do registers must travel with the tender register.
  const payload={
    format:"TenderRegisterBackup",
    schemaVersion:2,
    exportedAt:new Date().toISOString(),
    tenders:(Array.isArray(tenders)?tenders:[]).map(t=>({...t})),
    externalEMDRegister:(Array.isArray(externalEMDRegister)?externalEMDRegister:[]).map(x=>({...x})),
    externalPBGRegister:(Array.isArray(externalPBGRegister)?externalPBGRegister:[]).map(x=>({...x})),
    todos:(Array.isArray(todos)?todos:[]).map(x=>({...x}))
  };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="tender-register-backup-"+today()+".json";a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$("#restoreBtn").onclick=()=>$("#restoreInput").click();
$("#resetEmbeddedBtn").onclick=()=>{if(!confirm("⚠ WARNING: This will REPLACE all your current tender data with the latest 21-10-2026 current-data backup and cannot be easily undone.\n\nUse this ONLY if your data is missing.\n\nClick OK to proceed."))return;if(!confirm("This will replace your current register. Are you absolutely sure?"))return;tenders=EMBEDDED_TENDERS.map(x=>ensure({...x}));externalEMDRegister=Array.isArray(CURRENT_REGISTER_SEED.externalEMDRegister)?CURRENT_REGISTER_SEED.externalEMDRegister.map(x=>({...x})):[];externalPBGRegister=Array.isArray(CURRENT_REGISTER_SEED.externalPBGRegister)?CURRENT_REGISTER_SEED.externalPBGRegister.map(x=>({...x})):[];todos=Array.isArray(CURRENT_REGISTER_SEED.todos)?CURRENT_REGISTER_SEED.todos.map(x=>({...x})):[];saveTodos();saveExternalSecurityStore();saveLocal();safeSet(DATA_MIGRATION_KEY,"1");selectedId=null;view="dashboard";render();flash("Current data seed restored")};
$("#restoreInput").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{let rollbackState=null;try{
  const raw=JSON.parse(r.result);
  // Accept the known Tender Register backup formats, including legacy arrays.
  const candidates=[
    raw,
    raw?.tenders,
    raw?.data?.tenders,
    raw?.register?.tenders,
    raw?.payload?.tenders,
    raw?.backup?.tenders,
    raw?.records
  ];
  const list=candidates.find(v=>Array.isArray(v));
  if(!Array.isArray(list)||!list.length)throw Error("No tender records were found in this JSON backup.");
  const restored=list.map(x=>ensure({...x})).filter(Boolean);
  if(!restored.length)throw Error("The JSON contained no usable tender records.");

  // Read optional companion registers without requiring them.
  const extEMD=Array.isArray(raw?.externalEMDRegister)?raw.externalEMDRegister:
    (Array.isArray(raw?.data?.externalEMDRegister)?raw.data.externalEMDRegister:null);
  const extPBG=Array.isArray(raw?.externalPBGRegister)?raw.externalPBGRegister:
    (Array.isArray(raw?.data?.externalPBGRegister)?raw.data.externalPBGRegister:null);
  const td=Array.isArray(raw?.todos)?raw.todos:(Array.isArray(raw?.data?.todos)?raw.data.todos:null);

  // Show a data-impact preview before the user authorises an overwrite.
  const incomingEMDCount=extEMD===null?(externalEMDRegister||[]).length:extEMD.length;
  const incomingPBGCount=extPBG===null?(externalPBGRegister||[]).length:extPBG.length;
  const incomingTodoCount=td===null?(todos||[]).length:td.length;
  const preview=[
    `Backup file: ${f.name}`,
    `Tender records to restore: ${restored.length}`,
    `Standalone EMD records: ${incomingEMDCount}${extEMD===null?' (kept from current register)':''}`,
    `Standalone PBG records: ${incomingPBGCount}${extPBG===null?' (kept from current register)':''}`,
    `To-do records: ${incomingTodoCount}${td===null?' (kept from current register)':''}`,
    '',
    `Current tender records that will be replaced: ${(tenders||[]).length}`,
    'An internal recovery snapshot will be created before replacement.',
    '',
    'Continue with restore?'
  ].join('\n');
  if(!confirm(preview))return;

  // Capture the complete live state first. Do not rely on the optional
  // Reliability Centre database: its failure was blocking valid restores.
  rollbackState={
    tenders:JSON.parse(JSON.stringify(tenders||[])),
    externalEMDRegister:JSON.parse(JSON.stringify(externalEMDRegister||[])),
    externalPBGRegister:JSON.parse(JSON.stringify(externalPBGRegister||[])),
    todos:JSON.parse(JSON.stringify(todos||[]))
  };
  await window.__createPreRestoreSafetyCopy('Before JSON restore');

  // Only now, after a verified internal copy or user-confirmed downloaded
  // safety file, begin the replacement.
  tenders=normaliseTenderData(restored);
  if(tenders.length!==restored.length)throw Error("Tender validation count mismatch. No partial restore was accepted.");
  tenders.forEach(recoverNITDatesFromAudit);
  // A v2 backup's empty companion list is meaningful and must clear stale data.
  // Older tender-only array backups have no companion fields, so retain existing
  // standalone registers rather than accidentally erasing them.
  if(extEMD!==null)externalEMDRegister=extEMD.map(v=>({...v}));
  if(extPBG!==null)externalPBGRegister=extPBG.map(v=>({...v}));
  if(td!==null)todos=td.map(v=>({...v}));
  saveExternalSecurityStore();
  try{if(typeof saveTodos==="function")saveTodos()}catch(e){console.warn("To-do restore persistence skipped",e)}

  // Save the restored register to the normal browser store AND the single
  // authoritative persistence copy used by Lock/Login.
  const savedLocal=safeSet(STORAGE_KEY,JSON.stringify(tenders));
  const savedIdb=await saveCurrentPersistStore();
  // IndexedDB is authoritative; localStorage is a compatibility mirror.
  if(!savedLocal && !savedIdb)throw Error("The restored register could not be committed to browser storage.");
  try{if(typeof saveManualRestoreAuthoritative==="function")saveManualRestoreAuthoritative()}catch(e){console.warn("Legacy localStorage restore copy skipped",e)}

  // If currently unlocked, refresh the encrypted register too. This is optional;
  // failure here must not make an otherwise valid JSON restore fail.
  try{if(window.TenderRegisterSecure?.isUnlocked())await window.TenderRegisterSecure.saveEncrypted()}catch(saveErr){console.warn("Encrypted refresh after restore skipped",saveErr)}

  selectedId=null;view="dashboard";render();
  try{await window.__saveReliabilityBackup?.('After JSON restore')}catch(e){console.warn('Post-restore recovery snapshot skipped',e)}
  flash(`Backup restored successfully — ${restored.length} tender record(s)`);
}catch(err){
  console.error("JSON restore failed",err);
  // If replacement had begun and persistence failed, restore the exact
  // in-memory pre-import state and persist that rollback before showing error.
  if(typeof rollbackState!=="undefined" && rollbackState){
    try{
      tenders=normaliseTenderData(rollbackState.tenders.map(x=>({...x})));
      externalEMDRegister=rollbackState.externalEMDRegister.map(x=>({...x}));
      externalPBGRegister=rollbackState.externalPBGRegister.map(x=>({...x}));
      todos=rollbackState.todos.map(x=>({...x}));
      try{saveExternalSecurityStore()}catch(e){}
      try{saveTodos()}catch(e){}
      try{safeSet(STORAGE_KEY,JSON.stringify(tenders))}catch(e){}
      try{await saveCurrentPersistStore()}catch(e){}
      try{if(typeof saveManualRestoreAuthoritative==="function")saveManualRestoreAuthoritative()}catch(e){}
      selectedId=null;view="dashboard";render();
    }catch(rollbackError){console.error("Pre-restore rollback persistence failed",rollbackError)}
  }
  alert("Could not restore backup: "+(err?.message||"Unknown error")+"\n\nThe app attempted to preserve the pre-restore register. Do not clear browser data.");
}};r.readAsText(f)};
function excelXmlEscape(v){return String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");}
function excelCell(v,kind="String"){return `<Cell><Data ss:Type="${kind}">${excelXmlEscape(v)}</Data></Cell>`;}
function excelSheet(name,headers,rows,widths){const cols=widths.map(w=>`<Column ss:AutoFitWidth="0" ss:Width="${w}"/>`).join("");const head=`<Row ss:StyleID="Header">${headers.map(h=>excelCell(h)).join("")}</Row>`;const body=rows.map(r=>`<Row>${r.map(v=>excelCell(v)).join("")}</Row>`).join("");return `<Worksheet ss:Name="${excelXmlEscape(name)}"><Table>${cols}${head}${body}</Table><WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><FreezePanes/><FrozenNoSplit/><SplitHorizontal>1</SplitHorizontal><TopRowBottomPane>1</TopRowBottomPane></WorksheetOptions></Worksheet>`;}
function exportRegisterExcel(){
  const tendersRows=[];
  tenders.forEach(t=>{recalcRanks(t);const l1=(t.bidders||[]).find(b=>b.priceRank==="L-1");const co=t.stageData?.contract_order||{};const pbg=t.stageData?.pbg_payment||{};tendersRows.push([t.tenderName||"",t.bidRef||"",t.indentingDept||"",t.projectName||"",t.estimateAmount||"",stageName(t.stageIndex)||"",co.l1Bidder||l1?.name||"",l1?.priceQuoted||"",pbg.pbgAmount||"",t.scrapped?"Scrapped":(t.completed?"Completed":"Active")]);});
  const bidderRows=[];tenders.forEach(t=>(t.bidders||[]).forEach((b,i)=>{bidderRows.push([t.bidRef||"",t.tenderName||"",String(i+1),b.name||"",b.mseCategory||"",b.emdStatus||"",b.emdAmount||"",b.emdDate||"",b.technicalQualification||"",b.commercialQualification||"",b.priceQuoted||"",b.priceRank||""]);}));
  const emdRows=[];
  emdPrintRecords().forEach(({t,b})=>{const disp=emdDisposition(b);emdRows.push([t.bidRef||"",t.tenderName||"",b.name||"",b.emdAmount||"",b.emdDate||"",b.emdInstrumentType||"",b.emdInstrumentNo||"",b.emdInstrumentDate||"",b.emdReceiptNo||"",b.emdSlipWithWhom||"",disp,b.emdReleaseDate||"",b.emdReleaseRef||"",b.emdForfeitureDate||"",b.emdForfeitureRef||"",b.emdForfeitureReason||"",b.emdEncashDate||"",b.emdEncashAmount||"",b.emdEncashRef||"",b.emdEncashBankRef||"",b.emdEncashReason||"",b.emdRemarks||"","Tender-linked"])});
  (externalEMDRegister||[]).filter(x=>num(x.emdAmount)>0).forEach(x=>{const disp=({"Received / Held":"Held / Received","Released / Refunded":"Released / Refunded","Forfeited":"Forfeited","Encashment Realised":"Encashed / Realised"}[x.emdStatus]||x.emdStatus||"");emdRows.push([x.gemBidNo||x.tenderNo||"",x.tenderName||"",x.bidderName||"",x.emdAmount||"",x.emdDate||"",x.emdInstrumentType||"",x.emdInstrumentNo||"",x.emdInstrumentDate||"",x.emdReceiptNo||"","",disp,"","",x.emdForfeitureDate||"",x.emdForfeitureRef||"",x.emdForfeitureReason||"",x.emdEncashDate||"",x.emdEncashAmount||"",x.emdEncashRef||"","","",x.emdRemarks||"","External / Manual"])});
  const pbgRows=[];tenders.forEach(t=>{const p=t.stageData?.pbg_payment||{};if(num(p.pbgAmount)>0||p.status){pbgRows.push([p.contractOrderRef||t.bidRef||"",t.tenderName||"",p.l1Bidder||"",p.pbgAmount||"",p.status||"",p.submissionMode||"",p.pbgNo||"",p.bankName||"",p.issueDate||"",p.receivedDate||"",p.validTo||"",p.releaseDate||"",p.releaseRef||"",p.claimDate||"",p.claimRef||"",p.claimRealisationAmount||"",p.claimRealisationDate||"",p.claimRealisationRef||"Tender-linked"]);}});
  (externalPBGRegister||[]).forEach(x=>pbgRows.push([x.contractOrderRef||x.tenderNo||"",x.tenderName||"",x.contractorName||"",x.pbgAmount||"",x.status||"",x.submissionMode||"",x.pbgNo||"",x.bankName||"",x.issueDate||"",x.receivedDate||"",x.validTo||"",x.releaseDate||"",x.releaseRef||"",x.claimDate||"",x.claimRef||"",x.claimRealisationAmount||"",x.claimRealisationDate||"",x.claimRealisationRef||"External / Manual"]));
  const xml=`<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Calibri" ss:Size="11"/></Style><Style ss:ID="Header"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#162033" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style></Styles>${excelSheet("Tender Register",["Tender","GeM Bid No.","Department","Project","Estimate","Current Stage","L-1 Bidder","L-1 Price","PBG Amount","Status"],tendersRows,[220,145,150,160,100,160,220,100,100,90])}${excelSheet("Bidder Register",["GeM Bid No.","Tender","#","Bidder","MSE Category","EMD Status","EMD Amount","EMD Date","Technical","Commercial","Price Quoted","Rank"],bidderRows,[145,210,35,230,110,100,100,90,100,100,100,70])}${excelSheet("EMD Register",["GeM Bid No.","Tender / Description","Bidder / Party","EMD Amount (₹)","Received Date","Instrument Type","Instrument / Reference No.","Instrument Date","Receipt / Slip No.","EMD Slip With Whom","Disposition","Release Date","Release Reference","Forfeiture Date","Forfeiture Reference / Authority","Forfeiture Reason","Encashment Date","Encashment Amount (₹)","Encashment Reference","Bank Realisation / Transaction Ref.","Encashment Reason / Authority","Remarks","Record Source"],emdRows,[145,210,220,110,95,120,190,95,140,150,125,95,150,105,190,220,105,130,170,210,220,220,120])}${excelSheet("PBG Register",["Contract Order Reference","Tender / Description","Contractor / Party","PBG Amount","Status","Submission Mode","PBG / Instrument No.","Bank / Issuer","Issue Date","Received Date","Valid To","Release Date","Release Reference","Claim Date","Claim Reference","Claim Realisation Amount","Claim Realisation Date","Claim Realisation Reference","Source"],pbgRows,[180,210,220,100,110,120,180,150,90,90,90,90,150,90,150,120,100,170,110])}</Workbook>`;
  const blob=new Blob([xml],{type:"application/vnd.ms-excel"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="Tender_Register_Excel_"+today()+".xls";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
$("#excelBtn").onclick=exportRegisterExcel;

function printHtml(content, title){
  // Universal print option: every print action asks whether the generated
  // report should carry the current date/time stamp.
  const includePrintStamp=window.confirm("Include Date & Time stamp in the printed report?\n\nOK = Yes, include date & time\nCancel = No, do not include date & time");
  if(!includePrintStamp){
    // Remove generated print timestamps while preserving all other report data.
    content=String(content||"")
      .replace(/\s*\|\s*Printed\s+on\s+[^<]*/gi,"")
      .replace(/\s*Printed\s+on\s+[^<]*/gi,"")
      .replace(/\s*Printed\s*:\s*[^<]*/gi,"");
  }
  const w=window.open("","_blank");
  const writeAndPrint=(doc,win)=>{
    doc.write(`<!doctype html><html><head><title>${esc(title)}</title>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
    @page{size:A4;margin:7mm 8mm}body{font-family:Arial,"Segoe UI",sans-serif;color:#111;margin:0;line-height:1.18;font-size:9pt}
    h1{font-size:16pt;margin:0 0 3px}.report-main-title{display:block;width:100%;font-size:16pt;font-weight:700;line-height:1.15;white-space:nowrap;overflow:visible;margin:0 0 3px;padding:0}.report-main-title::after{content:"";display:block;clear:both}h2{font-size:11.5pt;margin:5px 0 3px;border-bottom:1px solid #999;padding-bottom:2px}
    h3{font-size:10pt;margin:5px 0 3px}.muted{color:#555}.meta{margin-bottom:5px;font-size:8.5pt}.print-project-heading{margin:8px 0 4px;padding:4px 0;border-bottom:2px solid #222;break-after:avoid}.print-project-heading h2{margin:0;border:0;font-size:12pt}.print-project-heading .muted{font-size:8pt}
    
    .card{border:1px solid #aaa;padding:5px;margin:0 0 5px;break-inside:auto}
    .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.field{border-bottom:1px solid #ddd;padding:2px 0;min-width:0}
    .label{text-transform:uppercase;color:#666;font-weight:bold;font-size:7.5pt}.value{margin-top:1px;word-break:break-word}
    table{border-collapse:collapse;width:100%;margin-top:3px;font-size:8pt}th{background:#222;color:#fff;text-align:left}
    th,td{border:1px solid #aaa;padding:2.5px 3px;vertical-align:top;line-height:1.15}thead{display:table-header-group}
    tr{break-inside:auto;page-break-inside:auto}.stage-record{table-layout:fixed}.stage-record th,.stage-record td{font-size:7.8pt}.stage-record .num{text-align:center}.stage-record .stage-name{font-weight:600}.stage-record .stage-details{overflow-wrap:anywhere}.stage-record .sep{color:#777;padding:0 2px}.bidder-record{table-layout:fixed;font-size:7.2pt;width:100%}.bidder-record th,.bidder-record td{padding:2px 2.5px;overflow-wrap:normal;word-break:normal;line-height:1.1}.bidder-record .col-mse{overflow-wrap:anywhere}.bidder-record .col-bidder{overflow-wrap:break-word}.bidder-record .col-no{width:3%}.bidder-record .col-bidder{width:25%}.bidder-record .col-mse{width:20%}.bidder-record .col-emd-status{width:9%}.bidder-record .col-emd-amt{width:8%}.bidder-record .col-emd-date{width:10%}.bidder-record .col-qual{width:10%}.bidder-record .col-quote{width:10%}.bidder-record .col-rank{width:5%}.comparison-box{margin-top:4px;padding:4px 5px;border:1px solid #bbb;background:#f7f7f7;font-size:8pt}
    .badge{display:inline-block;border:1px solid #999;border-radius:10px;padding:1px 5px}
    .pagebreak{break-before:page;page-break-before:always}.tender-print:first-child{break-before:auto;page-break-before:auto}
    .print-section{break-inside:auto}
    .stage-card{break-inside:auto}.bidder-card,.financial-card{break-inside:auto}
    </style><style id="mse-bidder-v10-css">#editor .tablewrap{max-width:100%;overflow-x:auto}#editor table{min-width:1100px}#editor th,#editor td{white-space:nowrap}#editor input,#editor select{box-sizing:border-box;max-width:180px}</style>
    </head><body>${content}<!-- PRINT_DASHBOARD_TENDER_LIST_ONLY_V7 -->
</body></html>`);
    doc.close();
    try{win?.focus();}catch(e){}
    setTimeout(()=>{try{win?.print();}catch(e){}},350);
  };
  if(w){writeAndPrint(w.document,w);return;}
  // Popup-blocked fallback: print through a temporary hidden iframe.
  const frame=document.createElement("iframe");
  frame.style.position="fixed";frame.style.right="0";frame.style.bottom="0";frame.style.width="1px";frame.style.height="1px";frame.style.border="0";frame.style.opacity="0";
  document.body.appendChild(frame);
  const d=frame.contentDocument;
  writeAndPrint(d,frame.contentWindow);
  setTimeout(()=>{try{frame.remove();}catch(e){}},1800);
}

function printDashboard(){
  // Print from the filters currently shown in the dashboard UI.
  // Do not reuse stale in-memory drill-down values left by an earlier project/KPI click.
  const statusControl=document.getElementById("dashboardStatusFilter");
  const projectControl=document.getElementById("dashboardProjectFilter");
  const pf=statusControl ? (statusControl.value||"all") : "all";
  const selectedBase=filteredLifecycle(pf);
  const pp=projectControl ? (projectControl.value||"all") : "all";
  const selected=pp==="all"?selectedBase:selectedBase.filter(t=>((t.projectSite||t.projectName)||"").trim()===pp);
  const active=tenders.filter(t=>!tenderIsScrapped(t)&&!t.completed).length;
  const scrapped=tenders.filter(t=>tenderIsScrapped(t)).length;
  const completed=tenders.filter(t=>!!t.completed&&!tenderIsScrapped(t)).length;
  const deliveryComplete=selected.filter(t=>!tenderIsScrapped(t)&&Number(t.stageIndex)>=STAGES.length-1).length;
  const selectedEstimate=selected.filter(t=>!tenderIsScrapped(t)).reduce((sum,t)=>sum+num(t.estimateAmount),0);
  const groups={};
  selected.forEach(t=>{const project=(t.projectSite||t.projectName||"").trim()||"Project Site Not Specified";(groups[project]??=[]).push(t)});
  let serial=0;
  const rows=Object.keys(groups).sort((a,b)=>a.localeCompare(b)).map(project=>`
    <tr class="project-group-row"><td colspan="9"><b>${esc(project)}</b> <span class="muted">(${groups[project].length} tender${groups[project].length===1?"":"s"})</span></td></tr>
    ${groups[project].map(t=>`<tr>
      <td>${++serial}</td>
      <td><b>${esc(t.tenderName||"—")}</b><div class="muted">${esc(t.bidRef||"")}</div>${t.scrapped?'<span class="badge">SCRAPPED</span>':t.completed?'<span class="badge">COMPLETED</span>':""}</td>
      <td>${esc(t.eSarkarNo||"—")}</td>
      <td>${esc(t.modeOfTender||"—")}</td>
      <td>${esc(t.indentingDept||"—")}</td>
      <td>${esc(t.projectName||"—")}</td>
      <td style="text-align:right">${money(t.estimateAmount)}</td>
      <td>${esc(tenderLifecycleStatus(t))}</td>
      <td>${esc(currentStageDetails(t)||"—")}</td>
    </tr>`).join("")}`).join("") || '<tr><td colspan="9">No tenders available for the selected dashboard filter.</td></tr>';
  const filterLabel=pf==="all"?"All Tenders":pf==="active"?"Active Tenders":pf==="scrapped"?"Scrapped Tenders":"Completed Tenders";
  const projectLabel=pp!=="all"?` | Project: ${esc(pp)}`:"";
  printHtml(`
    <h1>Tender Dashboard & Register</h1>
    <div class="meta">${esc(filterLabel)}${projectLabel} | Printed on ${printDateTime()}</div>
    <div class="grid">
      <div class="card"><b>Total Selected</b><br><strong>${selected.length}</strong></div>
      <div class="card"><b>Active (Register Total)</b><br><strong>${active}</strong></div>
      <div class="card"><b>Completed (Register Total)</b><br><strong>${completed}</strong></div>
      <div class="card"><b>Scrapped (Register Total)</b><br><strong>${scrapped}</strong></div>
      <div class="card"><b>Delivery / Complete</b><br><strong>${deliveryComplete}</strong></div>
      <div class="card"><b>Total Estimate</b><br><strong>${money(selectedEstimate)}</strong></div>
      <div class="card"><b>Total Order Value</b><br><strong>${money(selected.reduce((sum,t)=>sum+num(t.stageData?.contract_order?.orderValue),0))}</strong></div>
    </div>
    <h2>Procurement Estimate</h2>
    <div class="grid">
      <div class="card"><b>Active Tender Estimate</b><br><strong>${money(estimateOf(selected.filter(t=>!tenderIsScrapped(t)&&!t.completed)))}</strong></div>
      <div class="card"><b>Total Estimate (Selected)</b><br><strong>${money(selectedEstimate)}</strong></div>
    </div>
    <h2>Tender Register</h2>
    <div class="meta">${selected.length} tender${selected.length===1?"":"s"}, organized by Project Site</div>
    <table class="dashboard-print-table"><thead><tr><th>No.</th><th>Tender</th><th>eSarkar File No.</th><th>Mode</th><th>Department</th><th>Project Site</th><th>Estimate</th><th>Current Stage</th><th>Current Stage Details</th></tr></thead>
    <tbody>${rows}</tbody></table>
  `,"Tender Dashboard & Register");
}
function tenderPrintHtml(t,index,projectHeading=""){
  recalcRanks(t);
  const sd=t.stageData||{};
  const keys=["specification","published","representation","technical_opened","preliminary","sent_scrutiny","scrutiny_report","demonstration","techno_commercial","price_opened","proposal_sent","proposal_received","negotiation_requested","post_negotiation_proposal_sent","post_negotiation_proposal_received","contract_order","pbg_payment","delivery"];
  const prettyKey=k=>String(k||"").replace(/([a-z])([A-Z])/g,"$1 $2").replace(/[_-]+/g," ").replace(/\s+/g," ").trim().replace(/^./,c=>c.toUpperCase());
  const prettyValue=v=>{
    if(v===null||v===undefined||v==="") return "";
    if(typeof v==='object'){try{return Object.entries(v).map(([k,x])=>`${prettyKey(k)}: ${x==null?'':displayValue(x)}`).join("; ")}catch(e){return String(v)}}
    return displayValue(v);
  };
  const stageRows=STAGES.map((name,i)=>{
    const d=sd[keys[i]]||{};
    const vals=Object.entries(d).filter(([k,v])=>v!==""&&v!=null).map(([k,v])=>`<b>${esc(prettyKey(k))}:</b> ${esc(prettyValue(v))}`).join(" <span class=\"sep\">•</span> ");
    return `<tr><td class="num">${i+1}</td><td class="stage-name">${esc(name)}</td><td class="stage-status">${i===Number(t.stageIndex)?'<b>CURRENT</b>':i<Number(t.stageIndex)?'Completed':'Pending'}</td><td class="stage-details">${vals||"—"}</td></tr>`;
  }).join("");
  const bidders=(t.bidders||[]).map((b,i)=>`<tr><td class="col-no">${i+1}</td><td class="col-bidder">${esc(b.name)}</td><td class="col-mse">${esc([b.mseCategory||"Not Declared",b.mseCertificate||""].filter(Boolean).join(" / "))}</td><td class="col-emd-status">${esc(b.emdStatus||"")}</td><td class="col-emd-amt">${money(b.emdAmount)}</td><td class="col-emd-date">${displayDateEsc(b.emdDate||"")}</td><td class="col-qual">${esc(b.qualification||"")}</td></tr>`).join("");
  const co=sd.contract_order||{}, p=sd.pbg_payment||{};
  const comparison=hasPriceBidOpened(t)?proposalComparison(t):"";
  return `
    <div class="pagebreak tender-print">
      ${projectHeading}
      <h1>Tender — ${esc(t.tenderName||"Unnamed Tender")}</h1>
      <div class="meta">Tender No./Ref: <b>${esc(t.bidRef||"—")}</b> <span class="sep">•</span> Current Stage: <b>${esc(tenderLifecycleStatus(t))}</b> <span class="sep">•</span> Printed: ${printDateTime()}</div>
      <div class="card"><h2>Tender Details</h2><div class="grid">
        ${[['Mode',t.modeOfTender],['Tender Type',t.tenderType||'—'],['Department',t.indentingDept],['Project Site',t.projectSite||t.projectName],['Estimate',money(t.estimateAmount)],['Status',t.currentStatus],['Query',t.queryAsked]].map(x=>`<div class="field"><div class="label">${esc(x[0])}</div><div class="value">${esc(x[1]||"—")}</div></div>`).join("")}
      </div></div>
      <div class="card stage-card"><h2>Stage-wise Work Record</h2><table class="stage-record"><colgroup><col style="width:4%"><col style="width:18%"><col style="width:10%"><col style="width:68%"></colgroup><thead><tr><th>#</th><th>Stage</th><th>Status</th><th>Recorded Details</th></tr></thead><tbody>${stageRows}</tbody></table></div>
      <div class="card bidder-card"><h2>Bidder / EMD Details</h2><table class="bidder-record"><colgroup><col class="col-no"><col class="col-bidder"><col class="col-mse"><col class="col-emd-status"><col class="col-emd-amt"><col class="col-emd-date"><col class="col-qual"></colgroup><thead><tr><th>#</th><th>Bidder</th><th>MSE / Udyam</th><th>EMD Status</th><th>EMD ₹</th><th>EMD Date</th><th>Qualification</th></tr></thead><tbody>${bidders||'<tr><td colspan="7">No bidders recorded.</td></tr>'}</tbody></table></div>
      <div class="card financial-card"><h2>Financial / Proposal / PBG</h2><div class="grid">
        <div class="field"><div class="label">L-1 Bidder</div><div class="value">${esc(co.l1Bidder||"—")}</div></div>
        <div class="field"><div class="label">Contract Order Ref</div><div class="value">${esc(co.orderRef||"—")}</div></div>
        <div class="field"><div class="label">Order Date</div><div class="value">${displayDateEsc(co.orderDate||"")}</div></div>
        <div class="field"><div class="label">Order Value</div><div class="value">${money(co.orderValue)}</div></div>
        ${((p.paid==="Yes"||p.status==="Received"||p.status==="Paid"||p.status==="Released")&&num(p.pbgAmount)>0)?`<div class="field"><div class="label">PBG Amount</div><div class="value">${money(p.pbgAmount)}</div></div><div class="field"><div class="label">PBG Due Date</div><div class="value">${displayDateEsc(p.dueDate||"")}</div></div><div class="field"><div class="label">PBG Paid?</div><div class="value">Yes</div></div><div class="field"><div class="label">PBG Paid Date</div><div class="value">${displayDateEsc(p.paidDate||p.receivedDate||"")}</div></div>`:""}
      </div>${comparison?`<div class="comparison-box">${comparison}</div>`:""}</div>
    </div>`;
}

function printAllTenders(){
  const pf=dashboardTenderFilterState||"all";
  const selected=filteredLifecycle(pf);
  if(!selected.length){alert("No tenders available to print for the selected filter.");return;}

  const active=selected.filter(t=>!t.scrapped);
  const activeCount=active.filter(t=>Number(t.stageIndex)<STAGES.length-1).length;
  const completedCount=active.filter(t=>Number(t.stageIndex)>=STAGES.length-1).length;
  const emdTotal=selected.flatMap(t=>t.bidders||[]).reduce((s,b)=>s+num(b.emdAmount),0);
  const orderTotal=selected.reduce((s,t)=>s+num(t.stageData?.contract_order?.orderValue),0);
  const filterLabel=pf==="all"?"All Tenders":pf==="active"?"Active Tenders":pf==="scrapped"?"Scrapped Tenders":"Completed Tenders";

  // Keep Print All in the exact same project-wise chronology as Print Dashboard.
  const projectGroups={};
  selected.forEach(t=>{
    const project=(t.projectSite||t.projectName||"").trim()||"Project Site Not Specified";
    (projectGroups[project] ||= []).push(t);
  });
  const orderedProjects=Object.keys(projectGroups).sort((a,b)=>a.localeCompare(b));
  const dashboardRows=orderedProjects.map(project=>`
    <tr class="project-group-row"><td colspan="5"><b>${esc(project)}</b> <span class="muted">(${projectGroups[project].length} tender${projectGroups[project].length===1?"":"s"})</span></td></tr>
    ${projectGroups[project].map(t=>`
    <tr>
      <td><b>${esc(t.tenderName||"")}</b><br>${esc(t.bidRef||"")}${t.scrapped?'<br><b>SCRAPPED</b>':""}</td>
      <td>${esc(project)}</td>
      <td>${esc(t.indentingDept||"")}</td>
      <td>${money(t.estimateAmount)}</td>
      <td>${esc(tenderLifecycleStatus(t))}</td>
    </tr>`).join("")}`).join("");

  const dashboard = `
    <div>
      <div class="report-main-title">TENDER REGISTER — COMPLETE PRINT REPORT</div>
      <div class="meta">
        ${esc(filterLabel)} | Dashboard + detailed tender records | Total selected: ${selected.length}
        | Printed: ${printDateTime()}
      </div>
      <div class="grid">
        <div class="card"><b>Total Selected</b><br><strong>${selected.length}</strong></div>
        <div class="card"><b>Active</b><br><strong>${activeCount}</strong></div>
        <div class="card"><b>Scrapped</b><br><strong>${selected.filter(t=>t.scrapped).length}</strong></div>
        <div class="card"><b>Completed</b><br><strong>${selected.filter(t=>t.completed).length}</strong></div>
        <div class="card"><b>Delivery / Complete</b><br><strong>${completedCount}</strong></div>
        <div class="card"><b>EMD Submitted</b><br><strong>${money(emdTotal)}</strong></div>
        <div class="card"><b>Total Order Value</b><br><strong>${money(orderTotal)}</strong></div>
      </div>

      <div class="card">
        <h2>Dashboard — Complete Tender Status</h2>
        <table><thead><tr><th>Tender</th><th>Project Site</th><th>Department</th><th>Estimate</th><th>Current Stage</th></tr></thead>
        <tbody>${dashboardRows}</tbody></table>
      </div>

      <div class="card">
        <h2>EMD Summary</h2>
        <table><thead><tr><th>Tender</th><th>Bidder</th><th>EMD Status</th><th>Submitted Amount</th><th>Date</th></tr></thead>
        <tbody>${selected.flatMap(t=>(t.bidders||[]).filter(b=>num(b.emdAmount)>0).map(b=>`<tr><td>${esc(t.tenderName)}</td><td>${esc(b.name)}</td><td>${esc(b.emdStatus||"")}</td><td>${money(b.emdAmount)}</td><td>${displayDateEsc(b.emdDate||"")}</td></tr>`)).join("")||'<tr><td colspan="5">No submitted EMD amounts.</td></tr>'}</tbody></table>
      </div>

      <div class="card">
        <h2>PBG Summary</h2>
        <table><thead><tr><th>Tender</th><th>Order Ref</th><th>PBG Amount</th><th>Due Date</th><th>Status</th></tr></thead>
        <tbody>${selected.filter(t=>{
          const co=t.stageData?.contract_order||{};
          const hasContractOrder=Number(t.stageIndex)>=14 || !!String(co.orderRef||"").trim() || num(co.orderValue)>0;
          return hasContractOrder;
        }).map(t=>{
          const co=t.stageData?.contract_order||{}, p=t.stageData?.pbg_payment||{};
          const amt=num(p.pbgAmount)>0?num(p.pbgAmount):num(co.orderValue)*.05;
          const overdue=p.dueDate&&p.paid!=="Yes"&&new Date(p.dueDate)<new Date(today())?Math.max(0,Math.floor((new Date(today())-new Date(p.dueDate))/86400000)):0;
          return `<tr><td>${esc(t.tenderName)}</td><td>${esc(co.orderRef||"—")}</td><td>${money(amt)}</td><td>${displayDateEsc(p.dueDate||"")}</td><td>${p.paid==="Yes"?"Paid":overdue?"Overdue "+overdue+" day(s)":"Pending"}</td></tr>`;
        }).join("")||'<tr><td colspan="5">No finalized tenders requiring PBG are recorded.</td></tr>'}</tbody></table>
      </div>

    </div>`;

  const details=orderedProjects.map(project=>projectGroups[project].map((t,i)=>tenderPrintHtml(t,i,i===0?`<div class="print-project-heading"><h2>${esc(project)}</h2><div class="muted">${projectGroups[project].length} tender${projectGroups[project].length===1?"":"s"}</div></div>`:"")).join("")).join("");
  printHtml(dashboard+details,"Tender Register — "+filterLabel);
}

function printWorkReport(){
  const t=current();
  if(!t){alert("Open a tender first, then use “Work Report (1–2 Pages)”.");return;}
  recalcRanks(t);
  const sd=t.stageData||{}, co=sd.contract_order||{}, p=sd.pbg_payment||{};
  const keys=["specification","published","technical_opened","preliminary","sent_scrutiny","scrutiny_report","demonstration","techno_commercial","price_opened","proposal_sent","proposal_received","negotiation_requested","post_negotiation_proposal_sent","post_negotiation_proposal_received","contract_order","pbg_payment","delivery"];
  const completed=STAGES.map((s,i)=>({s,i,d:sd[keys[i]]||{}})).filter(x=>x.i<=Number(t.stageIndex));
  const stageList=completed.map(x=>{
    const extra=x.i===1?Object.entries(sd.representation||{}).filter(([k,v])=>v!==""&&v!=null).map(([k,v])=>`${esc(k)}: ${esc(v)}`):[];
    const vals=[...Object.entries(x.d).filter(([k,v])=>v!==""&&v!=null).map(([k,v])=>`${esc(k)}: ${esc(v)}`),...extra].join(" • ");
    return `<tr><td>${x.i+1}</td><td>${esc(x.s)}</td><td>${vals||"Completed / no additional entry"}</td></tr>`;
  }).join("");
  const bidders=(t.bidders||[]).map((b,i)=>`<tr><td>${i+1}</td><td>${esc(b.name||"")}</td><td>${esc(b.emdStatus||"")}</td><td>${money(b.emdAmount)}</td><td>${esc(b.qualification||"")}</td><td>${money(b.priceQuoted)}</td><td>${esc(b.priceRank||"")}</td></tr>`).join("");
  const l1=(t.bidders||[]).find(b=>b.priceRank==="L-1");
  const report=`
  <style>
    .work{}.work h1{margin:0 0 2px}.work h2{margin:7px 0 4px}
    .work .meta{margin-bottom:6px}.work table{}.work th,.work td{padding:3px}
    .work .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.work .card{padding:6px;margin-bottom:5px}
    .work .label{}.work .value{}
  </style>
  <div class="work">
    <h1>TECHNICAL / COMMERCIAL TENDER WORK REPORT</h1>
    <div class="meta"><b>${esc(t.tenderName||"Unnamed Tender")}</b> | Ref: ${esc(t.bidRef||"—")} | Current Stage: <b>${esc(tenderLifecycleStatus(t))}</b> | Printed: ${printDateTime()}</div>
    <div class="card"><h2>A. Tender Particulars</h2><div class="grid">
      
    </div></div>
    <div class="card"><h2>B. Work Progress / Stage History</h2><table><thead><tr><th>#</th><th>Stage</th><th>Recorded Work / Date / Remarks</th></tr></thead><tbody>${stageList||'<tr><td colspan="3">No stage work recorded.</td></tr>'}</tbody></table></div>
    <div class="card"><h2>C. Bidder, EMD & Technical/Commercial Position</h2><table><thead><tr><th>#</th><th>Bidder</th><th>EMD</th><th>EMD ₹</th><th>Qualification</th><th>Quoted ₹</th><th>Rank</th></tr></thead><tbody>${bidders||'<tr><td colspan="7">No bidders recorded.</td></tr>'}</tbody></table></div>
    <div class="card"><h2>D. Proposal, Contract & PBG</h2><div class="grid">
      <div class="field"><div class="label">L-1 Bidder</div><div class="value">${esc(co.l1Bidder||l1?.name||"—")}</div></div>
      <div class="field"><div class="label">Rate Used for Comparison</div><div class="value">${money(negotiatedRateInfo(t)?.price || l1?.priceQuoted)}</div></div>
      <div class="field"><div class="label">Estimate</div><div class="value">${money(t.estimateAmount)}</div></div>
      <div class="field"><div class="label">Order Value</div><div class="value">${money(co.orderValue)}</div></div>
      <div class="field"><div class="label">Order Ref</div><div class="value">${esc(co.orderRef||"—")}</div></div>
      <div class="field"><div class="label">PBG</div><div class="value">${money(p.pbgAmount||num(co.orderValue)*.05)}</div></div>
      <div class="field"><div class="label">PBG Due</div><div class="value">${displayDateEsc(p.dueDate||"")}</div></div>
      <div class="field"><div class="label">PBG Status</div><div class="value">${esc(p.paid||"Pending")}</div></div>
    </div><div style="margin-top:5px">${proposalComparison(t)}</div></div>
  </div>`;
  printHtml(report,"Tender Work Report — "+(t.tenderName||"Tender"));
}

function printTimelineRows(t){
  return tenderTimelineEvents(t).map((e,i)=>`<tr><td>${i+1}</td><td>${esc(e[0])}</td><td>${esc(e[1]?timelineDateDisplay(e[1]):"Pending")}</td></tr>`).join("");
}
function printTenderDossier(){
  const t=current();
  if(!t){alert("Open a tender first.");return;}
  recalcRanks(t);
  const sd=t.stageData||{}, co=sd.contract_order||{}, p=sd.pbg_payment||{}, d=sd.delivery||{};
  const bidders=Array.isArray(t.bidders)?t.bidders:[];
  const items=Array.isArray(t.itemWiseOrders)&&t.itemWiseOrders.length?t.itemWiseOrders:(Array.isArray(t.items)?t.items:[]);
  const itemRows=items.map((it,i)=>{
    const evals=Array.isArray(it.bidderEvaluations)?it.bidderEvaluations:[];
    const qualified=evals.filter(b=>String(b.technicalQualification||b.technicalStatus||'').toLowerCase()==='qualified' && String(b.commercialQualification||b.commercialStatus||'').toLowerCase()==='qualified');
    const l1=it.l1Bidder||it.autoL1Bidder||'';
    return `<tr><td>${i+1}</td><td>${esc(it.itemName||it.name||'—')}</td><td>${esc(it.qty||'—')}</td><td>${esc(it.unit||'—')}</td><td>${money(it.estimatedValue||it.estimatedItemValue)}</td><td>${esc(l1||'—')}</td><td>${money(it.orderValue)}</td><td>${esc(it.orderRef||'—')}</td></tr>`;
  }).join('');
  const bidderRows=bidders.map((b,i)=>`<tr><td>${i+1}</td><td>${esc(b.name||'—')}</td><td>${esc(b.mseCategory||'—')}</td><td>${esc(b.emdStatus||'—')}</td><td>${money(b.emdAmount)}</td><td>${esc(b.technicalQualification||b.qualification||'—')}</td><td>${esc(b.commercialQualification||'—')}</td><td>${money(b.priceQuoted)}</td><td>${esc(b.priceRank||'—')}</td></tr>`).join('');
  const stageKeys=["specification","published","technical_opened","preliminary","sent_scrutiny","scrutiny_report","demonstration","techno_commercial","price_opened","proposal_sent","proposal_received","negotiation_requested","post_negotiation_proposal_sent","post_negotiation_proposal_received","contract_order","pbg_payment","delivery"];
  const stageRows=STAGES.map((name,i)=>{const x=sd[stageKeys[i]]||{};const vals=Object.entries(x).filter(([k,v])=>v!==''&&v!=null).map(([k,v])=>`<b>${esc(String(k).replace(/[_-]+/g,' '))}:</b> ${esc(typeof v==='object'?JSON.stringify(v):String(v))}`).join(' • ');return `<tr><td>${i+1}</td><td>${esc(name)}</td><td>${i===Number(t.stageIndex)?'CURRENT':i<Number(t.stageIndex)?'Completed':'Pending'}</td><td>${vals||'—'}</td></tr>`}).join('');
  const dossier=`<style>
    .dossier h1{margin:0 0 4px}.dossier h2{margin:10px 0 5px}.dossier .meta{margin-bottom:8px}.dossier .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.dossier .card{padding:7px;margin-bottom:7px}.dossier .field{padding:5px;border:1px solid #dbe3ef;border-radius:6px}.dossier .label{font-size:10px;color:#64748b}.dossier .value{font-weight:700;margin-top:2px;word-break:break-word}.dossier table{font-size:10px}.dossier th,.dossier td{padding:4px;vertical-align:top}.dossier .small{font-size:10px;color:#64748b}@media print{.dossier .pagebreak{break-before:page}}
  </style><div class="dossier pagebreak">
    <h1>TENDER DOSSIER</h1>
    <div class="meta"><b>${esc(t.tenderName||'Unnamed Tender')}</b> | ${esc(t.bidRef||'—')} | Printed: ${new Date().toLocaleString('en-IN')}</div>
    <div class="card"><h2>1. Tender Particulars</h2><div class="grid">
      ${[['Tender No./Ref',t.bidRef],['Mode',t.modeOfTender],['Tender Type',t.tenderType],['Indenting Department',t.indentingDept],['Project / Site',t.projectSite||t.projectName],['eSarkar File',t.eSarkarNo],['Estimate',money(t.estimateAmount)],['Current Status',tenderLifecycleStatus(t)],['Current Stage',stageName(t.stageIndex)],['Query',t.queryAsked],['Created',t.createdAt?displayDate(new Date(t.createdAt)):'—'],['Last Updated',t.updatedAt?displayDate(new Date(t.updatedAt)):'—']].map(x=>`<div class="field"><div class="label">${esc(x[0])}</div><div class="value">${esc(x[1]||'—')}</div></div>`).join('')}
    </div></div>
    <div class="card"><h2>2. Tender Timeline / Stage Record</h2><table><thead><tr><th>#</th><th>Stage</th><th>Status</th><th>Recorded Details</th></tr></thead><tbody>${stageRows}</tbody></table></div>
    <div class="card"><h2>3. Tender Items / Item-wise Procurement</h2><table><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Unit</th><th>Estimate ₹</th><th>L-1</th><th>Order ₹</th><th>Order Ref</th></tr></thead><tbody>${itemRows||'<tr><td colspan="8">No item-wise records.</td></tr>'}</tbody></table></div>
    <div class="card"><h2>4. Bidder / EMD / Evaluation</h2><table><thead><tr><th>#</th><th>Bidder</th><th>MSE</th><th>EMD Status</th><th>EMD ₹</th><th>Technical</th><th>Commercial</th><th>Quoted ₹</th><th>Rank</th></tr></thead><tbody>${bidderRows||'<tr><td colspan="9">No bidder records.</td></tr>'}</tbody></table></div>
    <div class="card"><h2>5. Contract Order / PBG / Delivery</h2><div class="grid">
      ${[['L-1 / Ordered Bidder',co.l1Bidder],['Contract Order Ref',co.orderRef],['Contract Order Date',displayDateEsc(co.orderDate||'')],['Order Value',money(co.orderValue)],['PBG Amount',money(p.pbgAmount||num(co.orderValue)*.05)],['PBG Status',p.status||p.paid||'Pending'],['PBG Due Date',displayDateEsc(p.dueDate||'')],['PBG No.',p.pbgNo],['PBG Bank',p.bankName],['PBG Received Date',displayDateEsc(p.receivedDate||p.paidDate||'')],['PBG Valid To',displayDateEsc(p.validTo||'')],['Delivery Expected',displayDateEsc(d.expectedDate||'')],['Delivery Actual',displayDateEsc(d.actualDate||'')],['Delivery Status',d.status],['Inspection',d.inspectionStatus],['Payment',d.paymentStatus]].map(x=>`<div class="field"><div class="label">${esc(x[0])}</div><div class="value">${esc(x[1]||'—')}</div></div>`).join('')}
    </div></div>
  </div>`;
  printHtml(dossier,'Tender Dossier — '+(t.tenderName||'Tender'));
}
function printCurrentTender(){
  const t=current();
  if(!t){alert("Open a tender first, then use “Current Tender”.");return;}
  printHtml(tenderPrintHtml(t,0),"Tender — "+(t.tenderName||"Detailed Report"));
}
$("#printAll").onclick=printAllTenders;
$("#printTender").onclick=printCurrentTender;
document.addEventListener("click",e=>{if(e.target&&e.target.id==="tenderDossier")printTenderDossier();});



const THEMES=["classic","slate","emerald","royal","plum","teal","amber","rose","midnight","ocean","graphite","lavender","coral","forest","cosmic"];
function applyTheme(theme){
  theme=THEMES.includes(theme)?theme:"classic";
  Array.from(document.body.classList).filter(c=>/^theme-\S+$/.test(c)).forEach(c=>document.body.classList.remove(c));
  if(theme!=="classic") document.body.classList.add("theme-"+theme);
  safeSet("tender-register-theme",theme);
  setThemePicker(theme);
}

const THEME_LABELS={classic:"Classic Navy",slate:"Slate",emerald:"Emerald",royal:"Royal Blue",plum:"Plum",teal:"Teal",amber:"Amber",rose:"Rose",midnight:"Midnight",ocean:"Ocean",graphite:"Graphite",lavender:"Lavender",coral:"Coral",forest:"Forest",cosmic:"Cosmic Space"};
function setThemePicker(theme){
  const label=$("#themePickerLabel"); if(label) label.textContent=THEME_LABELS[theme]||THEME_LABELS.classic;
  document.querySelectorAll("#themeMenu [data-theme]").forEach(b=>b.classList.toggle("active",b.dataset.theme===theme));
}
function closeThemePicker(){const m=$("#themeMenu"),b=$("#themePickerBtn"); if(m)m.classList.remove("open"); if(b)b.setAttribute("aria-expanded","false");}
$("#themePickerBtn").onclick=e=>{e.stopPropagation();const m=$("#themeMenu"),b=$("#themePickerBtn"); if(!m)return; const open=!m.classList.contains("open");m.classList.toggle("open",open);b.setAttribute("aria-expanded",String(open));};
document.querySelectorAll("#themeMenu [data-theme]").forEach(b=>b.onclick=e=>{e.stopPropagation();applyTheme(b.dataset.theme);setThemePicker(b.dataset.theme);closeThemePicker();});
document.addEventListener("click",e=>{if(!e.target.closest("#themePicker"))closeThemePicker();});

loadTodos();
// Refresh from the latest internal backup without blocking startup/login.
setTimeout(()=>{void refreshFromLatestReliabilityBackup()},50);
tenders=tenders.map(ensure);
try{applyTheme(safeGet("tender-register-theme")||"classic")}catch(e){applyTheme("classic")}
// Secure gate: do not render tender data until the independent Tender Register login succeeds.
window.TenderRegisterDashboardState=()=>({tenderFilter:dashboardTenderFilterState,projectFilter:dashboardProjectFilterState});


(function(){
  function allTenderRecords(){
    try{
      if(typeof tenders!=="undefined" && Array.isArray(tenders)) return tenders;
    }catch(e){}
    try{
      if(Array.isArray(window.tenders)) return window.tenders;
    }catch(e){}
    return [];
  }
  function htmlEsc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;",'\'':"&#39;"}[c]})}
  function projectName(t){return (t.projectName||"").trim()||"Project Not Specified";}
  function isScrapped(t){return !!t.scrapped || /scrapped/i.test(t.currentStatus||"");}
  function isCompleted(t){return !!t.completed || /completed/i.test(t.currentStatus||"");}
  function isActive(t){return !isScrapped(t)&&!isCompleted(t);}
  function moneySafe(v){
    if(v===null||v===undefined||v==="") return "—";
    const n=Number(String(v).replace(/,/g,""));
    if(!Number.isFinite(n)) return "—";
    return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
  }
  function diffPct(t){
    const est=Number(t.estimateAmount), l1=Number(t.l1Amount);
    if(!Number.isFinite(est)||!Number.isFinite(l1)||!est) return null;
    return {diff:est-l1,pct:(est-l1)/est*100};
  }
  function currentStageLabel(t){
    try{
      if(typeof tenderLifecycleStatus==="function") return tenderLifecycleStatus(t);
    }catch(e){}
    return t.currentStage||t.currentStatus||"Not recorded";
  }
  function openTenderSafe(id){
    try{
      if(typeof openTender==="function"){selectedId=id;openTender();return;}
    }catch(e){}
    try{
      const row=document.querySelector('[data-open="' + String(id).replace(/"/g, '\\"') + '"]');
      if(row) row.click();
    }catch(e){}
  }
  function renderMasterControlCentre(){
    const host=document.getElementById("masterControlCentre");
    if(!host) return;
    const selectedFilter=dashboardTenderFilterState||"all";
    const ts=tenders.filter(t=>{
      if(selectedFilter==="active") return !tenderIsScrapped(t)&&!t.completed;
      if(selectedFilter==="scrapped") return tenderIsScrapped(t);
      if(selectedFilter==="completed") return !!t.completed&&!tenderIsScrapped(t);
      return true;
    });
    window.tenderStatusFilter=selectedFilter;
    const active=ts.filter(t=>!tenderIsScrapped(t)&&!t.completed), scrapped=ts.filter(t=>tenderIsScrapped(t)), completed=ts.filter(t=>t.completed&&!tenderIsScrapped(t));
    const bidValidity=ts.filter(t=>{
      if(tenderIsScrapped(t)||t.completed) return false;
      const v=tenderBidValidity(t);
      return !v.stopped && v.remaining!==null && v.remaining<=40 && v.remaining>0;
    });
    const projects={};
    ts.forEach(t=>{(projects[projectName(t)]??=[]).push(t)});
    const projectHtml=Object.keys(projects).sort((a,b)=>a.localeCompare(b)).map(p=>
      `<button class="project-chip" data-master-project="${htmlEsc(p)}" title="Click to show all tenders for ${htmlEsc(p)}">${htmlEsc(p)} · ${projects[p].length}</button>`
    ).join("");

    const contributing=ts.filter(t=>!tenderIsScrapped(t));
    const totalEstimate=contributing.reduce((a,t)=>a+Number(t.estimateAmount||0),0);
    // Dashboard EMD means money still held by GETCO, not the historical amount ever submitted.
    // Include only explicitly received/paid EMD and exclude refunded/released, forfeited or encashed records.
    const emdIsHeldByOffice=(b)=>{
      const st=String(b?.emdStatus||"").trim().toLowerCase();
      const released=String(b?.emdReleased||"No").trim().toLowerCase()==="yes" ||
        ["refunded","released","released / refunded"].includes(st);
      const forfeited=st==="forfeited";
      const encashed=String(b?.emdEncashed||"No").trim().toLowerCase()==="yes" ||
        ["encashed","encashed / realised","encashment realised"].includes(st);
      const received=["paid","received","held / received","received / held","submitted","received and held"].includes(st) ||
        String(b?.emdReceived||"").trim().toLowerCase()==="yes";
      return Number(b?.emdAmount||0)>0 && received && !released && !forfeited && !encashed;
    };
    const emdItems=ts.map(t=>{
      const heldBidders=(t.bidders||[]).filter(emdIsHeldByOffice);
      const total=heldBidders.reduce((a,b)=>a+Number(b.emdAmount||0),0);
      return total>0?{t,detail:`EMD still held: ${moneySafe(total)} · ${heldBidders.length} bidder(s): ${heldBidders.map(b=>b.name||"Unnamed bidder").join(", ")}`,heldAmount:total,heldBidders}:null;
    }).filter(Boolean);
    const emdHeldTotal=emdItems.reduce((a,x)=>a+x.heldAmount,0);
    const orderPlacedItems=active.map(t=>{
      const co=t.stageData?.contract_order||{};
      const hasOrder=!!(String(co.orderRef||"").trim()||String(co.orderDate||"").trim()||Number(co.orderValue||0)>0);
      return hasOrder?{t,detail:`Order placed${co.orderRef?` · Ref: ${co.orderRef}`:""}${co.orderDate?` · Date: ${co.orderDate}`:""}${Number(co.orderValue||0)>0?` · Value: ${moneySafe(co.orderValue)}`:""} · Work not yet marked completed`}:null;
    }).filter(Boolean);
    const orderItems=ts.map(t=>{
      const value=Number(t.stageData?.contract_order?.orderValue||0);
      return value>0?{t,detail:`Contract Order Value: ${moneySafe(value)}${t.stageData?.contract_order?.orderRef?` · Ref: ${t.stageData.contract_order.orderRef}`:""}`}:null;
    }).filter(Boolean);
    const filterLabel=selectedFilter==="active"?"Active Tenders":selectedFilter==="scrapped"?"Scrapped Tenders":selectedFilter==="completed"?"Completed Tenders":"All Tenders";
    const registerSummary=selectedFilter==="all"?`${ts.length} tenders · ${active.length} Active · ${completed.length} Completed · ${scrapped.length} Scrapped`:`${ts.length} ${filterLabel.toLowerCase()}`;

    host.innerHTML=`
      <div class="master-control-centre">
        <div class="master-filter-bar" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap">
          <div><b>Dashboard View</b><div class="muted">${htmlEsc(registerSummary)}</div></div>
          <select id="dashboardStatusFilter" style="min-width:190px;max-width:220px"><option value="all" ${selectedFilter==="all"?"selected":""}>All Tenders</option><option value="active" ${selectedFilter==="active"?"selected":""}>Active Tenders</option><option value="scrapped" ${selectedFilter==="scrapped"?"selected":""}>Scrapped Tenders</option><option value="completed" ${selectedFilter==="completed"?"selected":""}>Completed Tenders</option></select>
        </div>
        <div class="master-grid">
          <div class="master-card" data-master-detail="all" title="Click to view tenders in this dashboard view"><div class="mc-label">TOTAL TENDERS</div><div class="mc-value">${ts.length}</div><div class="mc-note">${filterLabel} · Click for details</div></div>
          <div class="master-card" data-master-detail="active" title="Click to view active tenders"><div class="mc-label">ACTIVE TENDERS</div><div class="mc-value">${active.length}</div><div class="mc-note">Includes orders placed but work not yet completed · Click for details</div></div>
          <div class="master-card" data-master-detail="orderPlaced" title="Click to view tenders with contract orders placed but not completed"><div class="mc-label">ORDER PLACED</div><div class="mc-value">${orderPlacedItems.length}</div><div class="mc-note">Contract orders issued; work still active · Click for details</div></div>
          <div class="master-card" data-master-detail="bidvalidity" title="Click to view tenders with bid validity ≤40 days"><div class="mc-label">BID VALIDITY ≤40 DAYS</div><div class="mc-value">${bidValidity.length}</div><div class="mc-note">Live validity cycle · Click for details</div></div>
          <div class="master-card" data-master-detail="completed" title="Click to view completed tenders"><div class="mc-label">COMPLETED</div><div class="mc-value">${completed.length}</div><div class="mc-note">Closed tenders · Click for details</div></div>
          <div class="master-card" data-master-detail="scrapped" title="Click to view scrapped tenders"><div class="mc-label">SCRAPPED</div><div class="mc-value">${scrapped.length}</div><div class="mc-note">Shown for audit; excluded from tender estimate · Click for details</div></div>
          <div class="master-card" data-master-detail="totalEstimate" title="Click to see every tender included in Total Estimate"><div class="mc-label">TENDER ESTIMATE</div><div class="mc-value">${moneySafe(totalEstimate)}</div><div class="mc-note">Active + Completed; scrapped excluded · Click for details</div></div>
          <div class="master-card" data-master-detail="emd" title="Click to see EMD amounts still held by GETCO"><div class="mc-label">EMD WITH US</div><div class="mc-value">${moneySafe(emdHeldTotal)}</div><div class="mc-note">Only paid / received EMD still held; excludes refunded, forfeited and encashed amounts · Click for details</div></div>
          <div class="master-card" data-master-detail="order" title="Click to see contract order value details"><div class="mc-label">CONTRACT ORDER VALUE</div><div class="mc-value">${moneySafe(orderItems.reduce((a,x)=>a+Number(x.t.stageData?.contract_order?.orderValue||0),0))}</div><div class="mc-note">Recorded contract orders in selected view; not tender estimates · Click for details</div></div>
        </div>
        <div class="master-section">
          <h3>Projects</h3>
          <div class="project-chip-row">${projectHtml||'<div class="master-empty">No project names recorded.</div>'}</div>
        </div>
      </div>`;

    const detailMap={
      all:{title:`${filterLabel} — Complete Register`,items:ts.map(t=>({t,detail:`Stage: ${(STAGES[Number(t.stageIndex)]||("Stage "+(Number(t.stageIndex)+1)))} · Project Site: ${projectName(t)}`}))},
      active:{title:"Active Tenders — Includes Orders Placed",items:active.map(t=>({t,detail:`Estimate: ${moneySafe(t.estimateAmount)} · Stage: ${(STAGES[Number(t.stageIndex)]||("Stage "+(Number(t.stageIndex)+1)))} · Project Site: ${projectName(t)}`}))},
      orderPlaced:{title:"Order Placed — Active Tenders Not Yet Completed",items:orderPlacedItems},
      completed:{title:"Completed Tenders",items:completed.map(t=>({t,detail:`Estimate: ${moneySafe(t.estimateAmount)} · Completed · Project Site: ${projectName(t)}`}))},
      scrapped:{title:"Scrapped Tenders",items:scrapped.map(t=>({t,detail:`Estimate: ${moneySafe(t.estimateAmount)} · Scrapped · Project Site: ${projectName(t)}`}))},
      bidvalidity:{title:"Bid Validity ≤40 Days",items:bidValidity.map(t=>({t,detail:`${tenderBidValidity(t).remaining} day(s) remaining · Project Site: ${projectName(t)}`}))},
      totalEstimate:{title:"Total Estimate — Active + Completed (Scrapped Excluded)",items:contributing.map(t=>({t,detail:`Estimate: ${moneySafe(t.estimateAmount)} · ${isCompleted(t)?"Completed":"Active"} · Project Site: ${projectName(t)}`}))},
      emd:{title:"EMD Still Held by GETCO — Selected Dashboard View",items:emdItems},
      order:{title:"Contract Order Value — Selected Dashboard View",items:orderItems}
    };
    host.querySelectorAll("[data-master-detail]").forEach(el=>el.onclick=()=>{
      const key=el.dataset.masterDetail, d=detailMap[key];
      if(d&&typeof showActionDetails==="function") showActionDetails(d.title,d.items);
    });
    const filter=host.querySelector("#dashboardStatusFilter");
    if(filter) filter.onchange=e=>{
      dashboardTenderFilterState=e.target.value||"all";
      window.tenderStatusFilter=dashboardTenderFilterState;
      try{if(typeof renderDashboard==="function")renderDashboard();}catch(err){console.warn("Dashboard filter refresh failed",err)}
    };
    host.querySelectorAll("[data-master-project]").forEach(el=>el.onclick=()=>{
      const project=el.dataset.masterProject||"all";
      dashboardProjectFilterState=project;
      registerProjectFilterState=project;
      // Keep the dashboard visible, like the Procurement Pipeline drill-down,
      // while filtering the register below to the selected project.
      // Preserve the current stage filter so project and stage filters can work together.
      view="dashboard";
      try{render();}catch(e){}
      setTimeout(()=>{
        const table=document.querySelector(".tender-register-table");
        if(table)table.scrollIntoView({behavior:"smooth",block:"start"});
      },120);
    });
  }
  window.renderMasterControlCentre=renderMasterControlCentre;
  /* Dashboard rendering now refreshes the centre directly. Do not refresh it
     from filter clicks: doing so caused the centre to appear/reflow exactly
     when a native dropdown was being opened. */
})();


(function(){function refresh(){try{if(typeof window.renderMasterControlCentre==="function")window.renderMasterControlCentre()}catch(e){}}["tenderSaved","tenderUpdated","tenderDeleted","dataChanged"].forEach(function(e){document.addEventListener(e,refresh)});window.addEventListener("storage",refresh);})();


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
        try{saveLocal()}catch(e){console.warn("Restored app-data save skipped",e)}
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
        saveLocal();
      }
      sessionKey=p;
      if(pendingUpgrade&&pendingUpgrade.data&&safeGet(REL_UPGRADE_RESTORE_KEY)!=='1'){
        try{await persistEncrypted();}catch(e){console.warn('Upgrade backup encrypted save skipped',e);}
        safeSet(REL_UPGRADE_RESTORE_KEY,'1');
        window.__pendingReliabilityUpgrade=null;
      }else{
        try{ await persistEncrypted(); }catch(e){ console.warn("Encrypted save skipped",e); }
      }
      saveLocal();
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
    try{saveLocal()}catch(e){console.error("Local register save before lock failed",e)}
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


(function(){
  "use strict";

  const AUTO_BACKUP_KEY="TR_AUTO_BACKUPS_V2";
  const UNDO_KEY="TR_UNDO_SNAPSHOT_V2";
  const AUTO_BACKUP_LIMIT=5;
  let undoReady=false;
  let lastAutoBackupAt=0;

  function clone(x){try{return JSON.parse(JSON.stringify(x))}catch(e){return null}}
  function projectSite(t){return String((t&&t.projectSite)|| (t&&t.projectName)|| "").trim()}
  function displayLastUpdated(t){
    if(!t) return "Not yet saved";
    const ms=Number(t.updatedAt||t.createdAt||0);
    if(!ms) return "Not yet saved";
    const d=new Date(ms);
    return d.toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
  }
  function selectedDashboardTenders(){
    const pf=dashboardTenderFilterState||"all";
    const base=filteredLifecycle(pf);
    const pp=dashboardProjectFilterState||"all";
    return pp==="all"?base:base.filter(t=>projectSite(t)===pp);
  }
  let dashboardTenderFilterState="all";
let dashboardProjectFilterState="all";
window.tenderStatusFilter="all";

function estimateOf(list){return (list||[]).reduce((a,t)=>a+num(t.estimateAmount),0)}

  function saveAutoBackup(reason){
    try{
      if(!Array.isArray(tenders)) return;
      const now=Date.now();
      if(now-lastAutoBackupAt<1500 && reason!=="manual") return;
      lastAutoBackupAt=now;
      const old=JSON.parse(safeGet(AUTO_BACKUP_KEY)||"[]");
      const arr=Array.isArray(old)?old:[];
      arr.unshift({date:new Date(now).toISOString(),reason:reason||"automatic",tenders:clone(tenders)||[]});
      const trimmed=arr.slice(0,AUTO_BACKUP_LIMIT);
      safeSet(AUTO_BACKUP_KEY,JSON.stringify(trimmed));
    }catch(e){}
  }

  function captureUndo(){
    if(undoReady) return;
    try{
      safeSet(UNDO_KEY,JSON.stringify({date:new Date().toISOString(),tenders:clone(tenders)||[]}));
      undoReady=true;
      const b=document.getElementById("undoLastChange");
      if(b)b.disabled=false;
    }catch(e){}
  }
  function commitUndo(){
    undoReady=false;
    try{safeSet(UNDO_KEY,"")}catch(e){}
  }

  function restoreUndo(){
    try{
      const raw=safeGet(UNDO_KEY);
      if(!raw){flash("No previous change available to undo.");return}
      const snap=JSON.parse(raw);
      if(!snap||!Array.isArray(snap.tenders)){flash("No previous change available to undo.");return}
      if(!confirm("Undo the last saved tender change? This will restore the previous register state."))return;
      tenders=snap.tenders.map(x=>ensure(x));
      tenders.forEach(recoverNITDatesFromAudit);
      saveLocal();
      commitUndo();
      selectedId=null;
      render();
      flash("Last change undone.");
    }catch(e){alert("Undo could not be completed.")}
  }

  /* Capture a transaction baseline before existing input/change handlers mutate records. */
  document.addEventListener("input",function(e){
    const el=e.target;
    if(el && (el.matches("[data-k],[data-skey],[data-bi]"))) captureUndo();
  },true);
  document.addEventListener("change",function(e){
    const el=e.target;
    if(el && (el.matches("[data-k],[data-skey],[data-bi]"))) captureUndo();
  },true);

  /* Add auto-backups around the existing persistence function without changing its
     encryption behavior. */
  const baseSaveLocal=saveLocal;
  saveLocal=function(){
    saveAutoBackup("automatic");
    return baseSaveLocal.apply(this,arguments);
  };

  /* Date/data integrity checks. They warn rather than silently rewriting dates. */
  function parseDate(v){
    if(!v) return null;
    const d=new Date(String(v).length===10?String(v)+"T00:00:00":v);
    return Number.isNaN(d.getTime())?null:d;
  }
  function validateDateOrder(t){
    const ev=tenderTimelineEvents(t).filter(e=>e[1]).map(e=>({name:e[0],date:parseDate(e[1])})).filter(e=>e.date);
    const problems=[];
    for(let i=1;i<ev.length;i++){
      if(ev[i].date < ev[i-1].date){
        problems.push(`${ev[i].name} (${timelineDateDisplay(ev[i].date.toISOString().slice(0,10))}) is earlier than ${ev[i-1].name}.`);
      }
    }
    const d=t.stageData||{};
    const tob=d.technical_opened||{};
    if(tob.bidExtensionDays && !tob.bidExtensionRequestedOn){
      problems.push("Bid extension days are entered but the extension request date is missing.");
    }
    if(Number(t.stageIndex)>=8 && !tenderOpeningDate(t)){
      problems.push("This tender is at/after Price Bid Opening but the Technical Bid Opening date is missing.");
    }
    return problems;
  }

  function stageCompletion(t,s){
    const d=t.stageData||{};
    const x=(o,k)=>String(o&&o[k]||"").trim()!=="";
    switch(Number(s)){
      case 0:return x(d.specification,"dateReceived");
      case 1:return x(d.published,"publishDate") && (x(d.published,"tenderRef") || x(t,"bidRef"));
      case 2:return x(d.technical_opened,"openingDate");
      case 3:return x(d.preliminary,"preliminaryDate");
      case 4:return x(d.sent_scrutiny,"sentDate");
      case 5:return x(d.scrutiny_report,"reportDate");
      case 6:return (d.demonstration?.required==="No" || d.demonstration?.required==="no") || x(d.demonstration,"date");
      case 7:return x(d.techno_commercial,"sentOn") && x(d.techno_commercial,"receivedOn");
      case 8:return x(d.price_opened,"openingDate");
      case 9:return x(d.proposal_sent,"sentOn");
      case 10:return x(d.proposal_received,"receivedOn");
      case 11:return x(d.negotiation_requested,"requestedOn") || d.negotiation_requested?.required==="No" || d.negotiation_requested?.required==="no";
      case 12:return x(d.post_negotiation_proposal_sent,"sentOn");
      case 13:return x(d.post_negotiation_proposal_received,"receivedOn");
      case 14:return x(d.contract_order,"orderDate") && (x(d.contract_order,"orderRef") || num(d.contract_order?.orderValue)>0);
      case 15:return x(d.pbg_payment,"paidDate") || d.pbg_payment?.paid==="Yes";
      case 16:return x(d.delivery,"actualDate");
      default:return false;
    }
  }

  function stageChecklistHtml(t,s){
    const names=[
      ["Date Received","specification","dateReceived"],
      ["Publication Date + Tender Reference + Representation / Corrigendum","published","publishDate"],
      ["Technical Bid Opening Date","technical_opened","openingDate"],
      ["Preliminary Verification Date","preliminary","preliminaryDate"],
      ["Technical Scrutiny Sent On","sent_scrutiny","sentDate"],
      ["Technical Scrutiny Received / Report Date","scrutiny_report","reportDate"],
      ["Demonstration Date / Not Required","demonstration","date"],
      ["Techno-Commercial Sent + Received","techno_commercial","receivedOn"],
      ["Price Bid Opening Date","price_opened","openingDate"],
      ["Proposal Sent On","proposal_sent","sentOn"],
      ["Proposal Received On","proposal_received","receivedOn"],
      ["Negotiation Requested / Not Required","negotiation_requested","requestedOn"],
      ["Post-Negotiation Proposal Sent On","post_negotiation_proposal_sent","sentOn"],
      ["Post-Negotiation Proposal Received On","post_negotiation_proposal_received","receivedOn"],
      ["Approval / Contract Order","contract_order","orderDate"],
      ["PBG Paid / Recorded","pbg_payment","paidDate"],
      ["Actual Delivery Date","delivery","actualDate"]
    ];
    const label=names[s]?.[0]||stageName(s);
    const ok=stageCompletion(t,s);
    const current=s===Number(t.stageIndex);
    return `<div class="stage-checklist">
      <h4>${current?"✓ Current Stage Completion Checklist":"Timeline Entry Checklist"}</h4>
      <div class="stage-checklist-row"><span class="stage-check ${ok?"ok":"missing"}">${ok?"✓":"!"}</span><div><b>${esc(label)}</b><div class="muted">${ok?"Required completion information is present.":"Required completion information is still missing."}</div></div></div>
      ${current && ok && Number(s)<STAGES.length-1?`<div class="stage-integrity ok">✓ This stage is complete. On Save, the stage will remain unchanged. Use Next Stage / Previous Stage manually.</div>`:""}
      ${current && !ok?`<div class="stage-integrity">Complete the required information above before you manually change the stage.</div>`:""}
    </div>`;
  }

  const baseStageForm=stageForm;
  stageForm=function(t,s){
    return baseStageForm(t,s)+stageChecklistHtml(t,s);
  };

  /* Bid-validity panel: original validity + every extension + effective validity. */
  function extensionHistory(t){
    const tob=t.stageData?.technical_opened||{};
    const base=Math.max(0,num(tob.validityDays)||120);
    const ext=Math.max(0,num(tob.bidExtensionDays));
    return {base,ext,total:base+ext,requestedOn:tob.bidExtensionRequestedOn||"",status:tob.bidExtensionStatus||""};
  }
  function bidValidityPanel(t){
    const v=tenderBidValidity(t), h=extensionHistory(t);
    return `<div class="bid-validity-panel">
      <div class="bv-box"><div class="bv-label">Original Validity</div><div class="bv-value">${h.base} days</div></div>
      <div class="bv-box"><div class="bv-label">Extension</div><div class="bv-value">+ ${h.ext} days</div></div>
      <div class="bv-box"><div class="bv-label">Effective Validity</div><div class="bv-value">${h.total} days</div></div>
      <div class="bv-box"><div class="bv-label">${v.stopped?"Stopped":"Expiry"}</div><div class="bv-value">${v.stopped?"Contract Order":esc(v.expiry||"—")}</div></div>
    </div>`;
  }
  const baseValidityBadge=validityBadge;
  validityBadge=function(t){
    const v=tenderBidValidity(t);
    if(!v.opening || v.stopped)return "—";
    const ext=Math.max(0,num(v.extensionDays));
    return v.remaining>0 ? `${v.remaining}${ext>0?` <span class="muted">(+${ext})</span>`:""}` : "0";
  };

  /* Keep project-site terminology consistent while preserving legacy projectName data. */
  const baseCollectTender=collectTender;
  collectTender=function(t){
    const r=baseCollectTender.apply(this,arguments);
    t.projectSite=String(t.projectSite||t.projectName||"").trim();
    if(t.projectSite) t.projectName=t.projectSite;
    return r;
  };

  /* Refresh only the visible tender editor after a successful save.
     This keeps the user on the same tender/stage while immediately updating
     timeline dates, live summaries, status labels and stage indicators. */
  function refreshTenderEditorLive(t){
    const scrollY=window.scrollY||0;
    const editor=document.getElementById("editor");
    if(editor && typeof renderEditor==="function") renderEditor(t);
    document.querySelectorAll("[data-stage]").forEach(b=>{
      const n=Number(b.dataset.stage);
      b.classList.toggle("active",n===Number(t.stageIndex));
      b.classList.toggle("done",n<Number(t.stageIndex));
    });
    const title=document.querySelector("#app .toolbar .title");
    if(title) title.textContent=t.tenderName||"New Tender";
    const meta=document.querySelector("#app .toolbar .muted");
    if(meta) meta.textContent=(t.bidRef||"No reference")+" • "+tenderLifecycleStatus(t);
    let badge=document.querySelector(".last-updated-badge");
    if(!badge && title){badge=document.createElement("div");badge.className="last-updated-badge";title.parentElement?.appendChild(badge)}
    if(badge)badge.textContent="Last Updated: "+displayLastUpdated(t);
    requestAnimationFrame(()=>window.scrollTo({top:scrollY,behavior:"auto"}));
    document.dispatchEvent(new CustomEvent("tenderLiveRefreshed",{detail:{tenderId:t.id,stageIndex:Number(t.stageIndex)}}));
  }

  /* Transactional save helper for the main Save button. */
  function guardedSave(t,reason){
    const before=clone(t);
    collectTender(t);
    const problems=validateDateOrder(t);
    if(problems.length){
      const msg="Data-quality warning:\n\n• "+problems.join("\n• ")+"\n\nDo you want to save anyway?";
      if(!confirm(msg)){
        Object.assign(t,before);
        openTender();
        return false;
      }
    }
    t.updatedAt=Date.now();
    recordAudit(t,reason||"Tender record saved");
    const saved=saveLocal();
    if(!saved){
      Object.assign(t,before);
      alert("The browser did not confirm the save. Your previous values have been retained. Please check browser storage before continuing.");
      return false;
    }
    try{saveAutoBackup("major save")}catch(e){console.warn("Optional auto-backup skipped",e)}
    refreshTenderEditorLive(t);
    document.dispatchEvent(new Event("tenderUpdated"));
    document.dispatchEvent(new Event("dataChanged"));
    return true;
  }

  /* Smart automatic next-stage selection. */
  function autoAdvanceAfterSave(t){ return false; }

  /* Wrap the existing Tender editor so Save performs validation + automatic advance,
     and the destructive delete action requires a typed confirmation. */
  const baseOpenTender=openTender;
  openTender=function(){
    baseOpenTender.apply(this,arguments);
    const t=current();
    if(!t) return;

    const saveBtn=document.getElementById("saveTender");
    if(saveBtn){
      saveBtn.onclick=()=>{
        if(guardedSave(t,"Tender record saved")){
          commitUndo();
          flash("Saved. Stage unchanged — use Next Stage / Previous Stage manually.");
          /* Stay on the current tender editor; refreshTenderEditorLive updates
             only its content and visible indicators without a full-page reload. */
        }
      };
    }

    /* Last updated display */
    const titleHost=document.querySelector("#app .toolbar .title");
    if(titleHost){
      const d=document.createElement("div");
      d.className="last-updated-badge";
      d.textContent="Last Updated: "+displayLastUpdated(t);
      titleHost.parentElement?.appendChild(d);
    }

    /* Replace validity notice with the richer calculation panel. */
    const notices=document.querySelectorAll("#stageEditor .notice");
    notices.forEach(n=>{
      if(n.textContent.includes("Live Tender Bid Validity")){
        n.insertAdjacentHTML("beforeend",bidValidityPanel(t));
      }
    });
  };

  /* Enhanced dashboard: filtered KPIs, project-site grouping, total estimate, tender type,
     clickable KPI details and an as-on-date indicator. */
  const baseRenderDashboard=renderDashboard;
  renderDashboard=function(){
    baseRenderDashboard.apply(this,arguments);

    try {
    const list=selectedDashboardTenders();
    const df=dashboardTenderFilterState||"all";
    const pp=dashboardProjectFilterState||"all";
    const projectSel=document.getElementById("dashboardProjectFilter");
    if(projectSel){
      const projects=[...new Set(filteredLifecycle(df).map(projectSite).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
      projectSel.innerHTML=`<option value="all">All Project Sites</option>`+
        projects.map(p=>`<option value="${esc(p)}" ${pp===p?"selected":""}>${esc(p)}</option>`).join("");
      projectSel.value=pp;
      projectSel.onchange=e=>{dashboardProjectFilterState=e.target.value||"all";renderDashboard()};
    }

    const kpiRow=document.querySelector("#app .kpirow");
    if(kpiRow){
      const existing=[...kpiRow.querySelectorAll(".metric")];
      const total=filteredLifecycle(df);
      const active=total.filter(t=>!tenderIsScrapped(t)&&!t.completed);
      const scrapped=total.filter(t=>tenderIsScrapped(t));
      const completed=total.filter(t=>t.completed&&!tenderIsScrapped(t));
      // Total Estimate is a procurement figure: Active + Completed only.
      // Scrapped tenders must never inflate this value.
      const estimate=estimateOf(list.filter(t=>!tenderIsScrapped(t)));
      const values={
        "Total Tenders":{n:list.length,items:list},
        "Active":{n:list.filter(t=>!tenderIsScrapped(t)&&!t.completed).length,items:list.filter(t=>!tenderIsScrapped(t)&&!t.completed)},
        "Scrapped":{n:list.filter(t=>tenderIsScrapped(t)).length,items:list.filter(t=>tenderIsScrapped(t))},
        "Completed":{n:list.filter(t=>t.completed&&!tenderIsScrapped(t)).length,items:list.filter(t=>t.completed&&!tenderIsScrapped(t))},
        "Total Estimate":{n:estimate,items:list},
        "EMD Submitted":{n:list.flatMap(t=>t.bidders||[]).reduce((a,b)=>a+num(b.emdAmount),0),items:list},
        "Order Value":{n:list.reduce((a,t)=>a+num(t.stageData?.contract_order?.orderValue),0),items:list}
      };
      existing.forEach(m=>{
        const label=(m.querySelector("span")?.textContent||m.textContent||"").trim().replace(/\s+/g," ");
        const key=Object.keys(values).find(k=>label.startsWith(k));
        if(!key)return;
        m.classList.add("dashboard-kpi-clickable");
        m.title="Click to see the tenders included in this figure";
        m.onclick=()=>showActionDetails(`${key} — selected dashboard set`,(key==="Total Estimate"?values[key].items.filter(t=>!tenderIsScrapped(t)):values[key].items).map(t=>({t,detail:key==="Total Estimate"?money(t.estimateAmount):key})));
      });
      if(!document.getElementById("dashboardTotalEstimateKpi")){
        const card=document.createElement("div");
        card.className="metric dashboard-kpi-clickable";
        card.id="dashboardTotalEstimateKpi";
        card.innerHTML=`<span>Total Estimate</span><b>${money(estimate)}</b><div class="muted">Selected dashboard set</div>`;
        card.title="Click to see the tenders included in this total estimate";
        card.onclick=()=>showActionDetails("Total Estimate — selected dashboard set",list.filter(t=>!tenderIsScrapped(t)).map(t=>({t,detail:money(t.estimateAmount)})));
        kpiRow.insertBefore(card,kpiRow.firstChild);
      }else{
        const card=document.getElementById("dashboardTotalEstimateKpi");
        card.querySelector("b").textContent=money(estimate);
      }
    }

    const heading=document.querySelector("#app .title");
    if(heading){
      let as=heading.parentElement.querySelector(".asof-note");
      if(!as){as=document.createElement("div");as.className="asof-note";heading.parentElement.appendChild(as)}
      as.textContent=`As on ${displayDate(new Date())} · ${list.length} tender(s) in current filter`;
    }

    /* Dashboard Data Quality panel intentionally removed from the master dashboard. */

    /* Show Tender Type without adding another bulky dashboard column. */
    document.querySelectorAll("#app .dashboard-table tr.clickable").forEach(row=>{
      const id=row.dataset.open,t=tenders.find(x=>x.id===id);
      if(!t)return;
      const cell=row.querySelector("td");
      if(cell&&!cell.querySelector(".tender-type-inline")){
        const type=document.createElement("div");type.className="muted tender-type-inline";type.textContent="Tender Type: "+(t.tenderType||"—");cell.appendChild(type);
      }
    });

    /* Replace Project Name wording with Project Site in the dashboard table. */
    document.querySelectorAll("#app .dashboard-table .project-group-title").forEach(el=>{
      el.title="Project Site";
    });

    /* Ensure project-site filter survives re-render and current-work rows show the site. */
    document.querySelectorAll("#app .dashboard-table tr.clickable").forEach(row=>{
      const id=row.dataset.open, t=tenders.find(x=>x.id===id);
      if(!t)return;
      const cell=row.querySelector("td");
      if(cell && !cell.querySelector(".project-site-inline")){
        const site=document.createElement("div");
        site.className="muted project-site-inline";
        site.textContent="Project Site: "+(projectSite(t)||"Not specified");
        cell.appendChild(site);
      }
    });
    } catch(err) {
      console.warn("Dashboard enhancement skipped safely:", err);
    }

    /* Keep the Master Control Centre synchronized with every dashboard render.
       Previously it was populated only by a delayed timer or by clicking a
       dashboard filter, so it could be missing on the idle dashboard and then
       suddenly appear when a dropdown was clicked. */
    try{
      if(typeof window.renderMasterControlCentre === "function") window.renderMasterControlCentre();
    }catch(err){
      console.warn("Master Control Centre refresh skipped safely:", err);
    }
  };

  /* Make stage buttons respect data integrity and create an audit trail. */
  document.addEventListener("click",function(e){
    const b=e.target.closest("[data-stage]");
    if(!b)return;
    const t=current();
    if(!t)return;
    const target=Number(b.dataset.stage), before=Number(t.stageIndex);
    if(target!==before){
      const problems=validateDateOrder(t);
      if(problems.length && !confirm("Date/data-quality warnings exist:\n\n• "+problems.join("\n• ")+"\n\nChange stage anyway?")) e.preventDefault();
    }
  },true);

  /* Header Undo button */
  function bindUndo(){
    const b=document.getElementById("undoLastChange");
    if(!b)return;
    b.onclick=restoreUndo;
    b.disabled=!undoReady;
    b.title="Undo the last saved tender edit";
  }

  /* Rebind undo after secure login and render. */
  document.addEventListener("secureLoginComplete",function(){
    setTimeout(bindUndo,50);
    setTimeout(()=>{try{render()}catch(e){}},80);
  });
  document.addEventListener("secureLoginLocked",function(){undoReady=false;bindUndo()});
  document.addEventListener("tenderUpdated",bindUndo);
  document.addEventListener("tenderDeleted",bindUndo);
  document.addEventListener("dataChanged",bindUndo);

  document.addEventListener("DOMContentLoaded",function(){
    setTimeout(bindUndo,80);
  });

  /* Expose a safe manual backup trigger and keep the existing Backup button intact. */
  const backupBtn=document.getElementById("backupBtn");
  if(backupBtn){
    const old=backupBtn.onclick;
    backupBtn.onclick=function(){
      saveAutoBackup("manual");
      if(old) old.call(this);
      flash("Backup created.");
    };
  }

  /* When the dashboard is the current view, re-render it after data updates so the
     live Total Estimate and filtered counts stay current. */
  document.addEventListener("tenderUpdated",function(){
    /* The Tender Editor intentionally keeps the legacy dashboard view state.
       Do not let the dashboard refresh listener replace the editor after Save. */
    if(typeof view!=="undefined" && view==="dashboard" && !document.getElementById("saveTender")) setTimeout(()=>renderDashboard(),20);
  });

})();


(function(){
  const canvas=document.getElementById("cosmicCanvas"),ctx=canvas&&canvas.getContext("2d");
  if(!canvas||!ctx)return;
  let stars=[],raf=0,lastStage=null,lastScroll=-1,reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cols=["#7b8cff","#66d9ff","#a68cff","#7cf2d0","#ffd36a","#8bb8ff","#b8a1ff","#6fe7ff","#ff9fda","#ffd166","#8ff0c5","#9eb8ff"];
  function resize(){
    const d=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.floor(innerWidth*d);canvas.height=Math.floor(innerHeight*d);
    canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";ctx.setTransform(d,0,0,d,0,0);
    const n=Math.min(240,Math.max(90,Math.floor(innerWidth*innerHeight/6800)));
    stars=Array.from({length:n},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,z:.15+Math.random()*.85,r:.35+Math.random()*1.25,a:.22+Math.random()*.7,p:Math.random()*6.28}));
  }
  function stage(){
    const active=document.querySelector(".stagepill.active");
    return active?String(active.textContent||"").replace(/^\\s*\\d+\\.\\s*/,"").trim():"";
  }
  function colorFor(name){
    if(!name)return cols[0];
    let n=0;for(const c of name)n=(n*31+c.charCodeAt(0))>>>0;
    return cols[n%cols.length];
  }
  function setScrollVars(){
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight),p=Math.max(0,Math.min(1,scrollY/max));
    document.body.style.setProperty("--cosmic-scroll-y",Math.round(p*140)+"px");
    document.body.style.setProperty("--cosmic-scroll-x",Math.round(Math.sin(p*Math.PI*2)*90)+"px");
    return p;
  }
  function draw(ts){
    if(!document.body.classList.contains("theme-cosmic")){
      ctx.clearRect(0,0,innerWidth,innerHeight);return;
    }
    const p=setScrollVars(),name=stage(),col=colorFor(name);
    ctx.clearRect(0,0,innerWidth,innerHeight);
    const cx=innerWidth*(.50+Math.sin(p*Math.PI*2)*.08),cy=innerHeight*(.20+p*.22);
    const bg=ctx.createRadialGradient(cx,cy,0,innerWidth*.5,innerHeight*.52,Math.max(innerWidth,innerHeight)*.9);
    bg.addColorStop(0,"rgba(65,88,190,.20)");bg.addColorStop(.42,"rgba(19,31,82,.09)");bg.addColorStop(1,"rgba(1,4,15,.84)");
    ctx.fillStyle=bg;ctx.fillRect(0,0,innerWidth,innerHeight);
    // Moving nebula ribbons.
    for(let k=0;k<2;k++){
      ctx.save();ctx.translate(innerWidth*(.58-p*.18),innerHeight*(.48+k*.15));ctx.rotate(-.16+p*.28);
      const ng=ctx.createRadialGradient(0,0,0,0,0,Math.max(innerWidth,innerHeight)*(.38+k*.07));
      ng.addColorStop(0,col+"18");ng.addColorStop(.48,col+"08");ng.addColorStop(1,"transparent");
      ctx.fillStyle=ng;ctx.beginPath();ctx.ellipse(0,0,Math.max(innerWidth,innerHeight)*(.58),Math.max(innerWidth,innerHeight)*(.075),0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    stars.forEach(st=>{
      const drift=scrollY*st.z*.045,yy=(st.y-drift+innerHeight*2)%innerHeight;
      const x=(st.x+p*innerWidth*st.z*.18)%innerWidth;
      const tw=.72+.28*Math.sin(ts*.0014+st.p);
      ctx.globalAlpha=st.a*tw;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,yy,st.r*(.5+st.z),0,Math.PI*2);ctx.fill();
      if(st.z>.82){ctx.globalAlpha*=.18;ctx.fillRect(x-3,yy,x+3,yy)}
    });
    ctx.globalAlpha=1;
    if(name!==lastStage){
      const pulse=document.getElementById("cosmicStagePulse");
      if(pulse){
        pulse.style.background="radial-gradient(circle at 50% 27%,"+col+"66,transparent 43%)";
        if(!reduced)pulse.animate([{opacity:0},{opacity:.60},{opacity:.10}],{duration:900,easing:"ease-out"});
      }
      lastStage=name;
    }
    lastScroll=scrollY;
    if(!reduced)raf=requestAnimationFrame(draw);
  }
  function start(){
    if(raf)cancelAnimationFrame(raf);raf=0;resize();
    if(reduced)draw(0);else raf=requestAnimationFrame(draw);
  }
  addEventListener("resize",resize,{passive:true});
  addEventListener("scroll",()=>{if(reduced)draw(0)},{passive:true});
  const mo=new MutationObserver(()=>start());
  mo.observe(document.body,{attributes:true,attributeFilter:["class"]});
  // Watch stage changes without touching application state.
  const stageMo=new MutationObserver(()=>{if(document.body.classList.contains("theme-cosmic")&&!reduced)draw(performance.now())});
  stageMo.observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]});
  start();
})();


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


(function(){
  "use strict";
  function escV(v){return typeof esc==='function'?esc(v==null?'':String(v)):String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function nV(v){return typeof num==='function'?num(v):(Number(v)||0)}
  function moneyV(v){return typeof money==='function'?money(v):('₹'+nV(v).toLocaleString('en-IN'))}
  function dateDiffV(a,b){if(!a)return null;const x=new Date(a+'T00:00:00'),y=new Date((b||today())+'T00:00:00');return Math.floor((x-y)/86400000)}
  function selectV(label,key,value,options){
    return `<div class="field"><label>${escV(label)}</label><select data-skey="${escV(key.split('.')[0])}" data-dk="${escV(key.split('.').slice(1).join('.'))}">${options.map(o=>`<option value="${escV(o)}" ${String(value||'')===o?'selected':''}>${escV(o||'Select')}</option>`).join('')}</select></div>`;
  }
  function inputV(label,key,value,type='text',placeholder=''){
    const [sk,dk]=key.split('.');
    return `<div class="field"><label>${escV(label)}</label><input data-skey="${escV(sk)}" data-dk="${escV(dk)}" type="${type}" value="${escV(value||'')}"${placeholder?` placeholder="${escV(placeholder)}"`:''}></div>`;
  }
  function taV(label,key,value,placeholder=''){
    const [sk,dk]=key.split('.');
    return `<div class="field full"><label>${escV(label)}</label><textarea data-skey="${escV(sk)}" data-dk="${escV(dk)}"${placeholder?` placeholder="${escV(placeholder)}"`:''}>${escV(value||'')}</textarea></div>`;
  }
  function orderEnhancement(t){
    const co=t.stageData?.contract_order||{};
    const l1=(t.bidders||[]).find(b=>b.priceRank==='L-1');
    const N=typeof negotiatedRateInfo==='function'?negotiatedRateInfo(t):null;
    const estimate=nV(t.estimateAmount), initialL1=nV(l1?.priceQuoted), negotiated=nV(N?.price), order=nV(co.orderValue);
    const rate=negotiated||initialL1||order;
    const save=estimate&&rate?estimate-rate:0, pct=estimate&&rate?(save/estimate*100):0;
    return `<div class="v64-section"><h3>Order / Contract Administration</h3>
      <div class="v64-help">Record only what is applicable. Blank fields and “Not Required” are acceptable where the procurement does not require them.</div>
      <div class="grid">
        ${inputV('Delivery Period (Days)','contract_order.deliveryPeriodDays',co.deliveryPeriodDays,'number')}
        ${inputV('Warranty Period (Months)','contract_order.warrantyMonths',co.warrantyMonths,'number')}
        ${inputV('Payment Terms','contract_order.paymentTerms',co.paymentTerms,'text','As per order / contract')}
        ${taV('Order / Contract Remarks','contract_order.orderRemarks',co.orderRemarks,'Optional remarks')}
      </div>
      <div class="v64-computed">
        <div class="v64-stat"><span>Estimate</span><b>${estimate?moneyV(estimate):'—'}</b></div>
        <div class="v64-stat"><span>Initial L-1</span><b>${initialL1?moneyV(initialL1):'—'}</b></div>
        <div class="v64-stat"><span>Negotiated / Revised</span><b>${negotiated?moneyV(negotiated):'—'}</b></div>
        <div class="v64-stat"><span>Final Order Value</span><b>${order?moneyV(order):'—'}</b></div>
        <div class="v64-stat"><span>Saving vs Estimate</span><b>${estimate&&rate?moneyV(save):'—'}${estimate&&rate?' ('+pct.toFixed(2)+'%)':''}</b></div>
      </div>
    </div>`;
  }
  function deliveryEnhancement(t){
    const d=t.stageData?.delivery||{}, c=t.stageData?.completion||{};
    const co=t.stageData?.contract_order||{};
    const status=d.status||'';
    const inspectionOpts=['','Not Required','Pending','Completed','Accepted with Remarks'];
    const invoiceOpts=['','Not Required','Pending','Received'];
    const paymentOpts=['','Not Required','Pending','Partly Paid','Paid'];
    const closeOpts=['','Not Required','Pending','Completed'];
    return `<div class="v64-section"><h3>Delivery, Inspection &amp; Payment</h3>
      <div class="v64-help">These controls are optional. Use “Not Required” where an item does not apply; do not leave a false “missing data” impression.</div>
      <div class="grid">
        ${inputV('Quantity Ordered','delivery.quantityOrdered',d.quantityOrdered,'number')}
        ${inputV('Quantity Received','delivery.quantityReceived',d.quantityReceived,'number')}
        ${selectV('Inspection Required / Status','delivery.inspectionStatus',d.inspectionStatus||'',inspectionOpts)}
        ${inputV('Inspection Date','delivery.inspectionDate',d.inspectionDate,'date')}
        ${inputV('Inspection Report / Ref.','delivery.inspectionRef',d.inspectionRef,'text','Report / reference')}
        ${selectV('Invoice Status','delivery.invoiceStatus',d.invoiceStatus||'',invoiceOpts)}
        ${inputV('Invoice Date','delivery.invoiceDate',d.invoiceDate,'date')}
        ${inputV('Invoice Reference','delivery.invoiceRef',d.invoiceRef,'text','Invoice no.')}
        ${inputV('Invoice Amount (₹)','delivery.invoiceAmount',d.invoiceAmount,'number')}
        ${selectV('Payment Status','delivery.paymentStatus',d.paymentStatus||'',paymentOpts)}
        ${inputV('Payment Date','delivery.paymentDate',d.paymentDate,'date')}
        ${inputV('Payment Reference','delivery.paymentRef',d.paymentRef,'text','Transaction / voucher ref.')}
      </div>
      <div class="v64-section"><h3>Warranty / AMC</h3>
        <div class="grid">
          ${selectV('Warranty','delivery.warrantyApplicable',d.warrantyApplicable||'', ['','Not Required','Yes'])}
          ${inputV('Warranty Start','delivery.warrantyStart',d.warrantyStart,'date')}
          ${inputV('Warranty End','delivery.warrantyEnd',d.warrantyEnd,'date')}
          ${selectV('AMC','delivery.amcApplicable',d.amcApplicable||'', ['','Not Required','Yes'])}
          ${inputV('AMC Start','delivery.amcStart',d.amcStart,'date')}
          ${inputV('AMC End','delivery.amcEnd',d.amcEnd,'date')}
          ${inputV('AMC Value (₹)','delivery.amcValue',d.amcValue,'number')}
          ${inputV('Vendor / Service Contact','delivery.serviceContact',d.serviceContact,'text','Phone / email / contact person')}
        </div>
      </div>
      <div class="v64-section"><h3>Tender Close-Out</h3>
        <div class="grid">
          ${selectV('Order / Contract Completed','completion.orderCompleted',c.orderCompleted||'',closeOpts)}
          ${selectV('Supply / Work Completed','completion.supplyCompleted',c.supplyCompleted||'',closeOpts)}
          ${selectV('Inspection Completed','completion.inspectionCompleted',c.inspectionCompleted||'',closeOpts)}
          ${selectV('Invoice / Payment Closed','completion.paymentClosed',c.paymentClosed||'',closeOpts)}
          ${selectV('PBG Closed / N.A.','completion.pbgClosed',c.pbgClosed||'',closeOpts)}
          ${selectV('Warranty / AMC Recorded','completion.warrantyRecorded',c.warrantyRecorded||'',closeOpts)}
          ${selectV('Final Documents Filed','completion.documentsFiled',c.documentsFiled||'',closeOpts)}
          ${inputV('Close-Out Date','completion.closedDate',c.closedDate,'date')}
          ${taV('Close-Out Remarks','completion.closeoutRemarks',c.closeoutRemarks,'Optional final remarks')}
        </div>
        <div class="v64-help" style="margin-top:8px">Tender completion remains a deliberate action. This checklist records whether post-order work is actually closed.</div>
      </div>
    </div>`;
  }
  const previousStageForm=stageForm;
  stageForm=function(t,s){
    let html=previousStageForm(t,s);
    if(Number(s)===15) html+=orderEnhancement(t);
    if(Number(s)===17) html+=deliveryEnhancement(t);
    return html;
  };

  // Extend Action Centre with post-order operational items, without treating blanks as errors.
  const previousActionItems=actionItems;
  actionItems=function(){
    const out=previousActionItems();
    tenders.filter(t=>!t.scrapped&&!t.completed).forEach(t=>{
      const d=t.stageData?.delivery||{}, c=t.stageData?.completion||{};
      const co=t.stageData?.contract_order||{};
      const orderExists=!!(co.orderRef||co.orderDate||nV(co.orderValue)>0);
      if(!orderExists)return;
      if(d.expectedDate){
        const diff=dateDiffV(d.expectedDate);
        if(diff<0 && d.status!=='Completed') out.push({t,kind:'Delivery Overdue',p:0,detail:`${Math.abs(diff)} day(s) overdue`});
      }
      if(d.invoiceStatus==='Received' && d.paymentStatus==='Pending') out.push({t,kind:'Payment Pending',p:1,detail:'Invoice received; payment status pending'});
      if(d.inspectionStatus==='Pending') out.push({t,kind:'Inspection Pending',p:1,detail:'Inspection status is pending'});
      [['Warranty',d.warrantyEnd],['AMC',d.amcEnd]].forEach(([kind,end])=>{
        if(!end)return;
        const diff=dateDiffV(end);
        if(diff>=0 && diff<=30)out.push({t,kind:kind+' Expiring',p:2,detail:`${diff} day(s) remaining; expiry ${end}`});
        else if(diff<0)out.push({t,kind:kind+' Expired',p:1,detail:`Expired ${Math.abs(diff)} day(s) ago`});
      });
      const closeFields=['orderCompleted','supplyCompleted','inspectionCompleted','paymentClosed','pbgClosed','warrantyRecorded','documentsFiled'];
      const applicable=closeFields.filter(k=>String(c[k]||'')!=='Not Required');
      if(Number(t.stageIndex)>=16 && applicable.some(k=>String(c[k]||'')==='Pending')) out.push({t,kind:'Close-Out Pending',p:1,detail:'Post-order close-out checklist has pending items'});
    });
    return out.sort((a,b)=>a.p-b.p||String(a.t.nextActionDate||'9999').localeCompare(String(b.t.nextActionDate||'9999')));
  };

  const previousRenderActions=renderActions;
  renderActions=function(){
    const a=actionItems();
    const c=k=>a.filter(x=>x.kind===k).length;
    const rows=a.map(x=>`<tr class="clickable" data-open="${escV(x.t.id)}"><td><span class="badge ${x.p===0?'bad':x.p<=2?'warn':'blue'}">${escV(x.kind)}</span></td><td>${escV(x.t.bidRef||'—')}</td><td>${escV(x.t.tenderName||'')}</td><td>${escV(x.detail)}</td></tr>`).join('');
    document.getElementById('app').innerHTML=`<div class="title">Action Centre</div><div class="muted" style="margin-bottom:16px">Daily tender work queue — Next Action Date is optional; post-order controls are shown only when applicable.</div>
      <div class="kpirow"><div class="metric">Overdue<b>${c('Overdue')}</b></div><div class="metric">Due Today<b>${c('Due Today')}</b></div><div class="metric">Due in 3 Days<b>${c('Due Soon')}</b></div><div class="metric">PBG Pending<b>${c('PBG Pending')}</b></div><div class="metric">Validity ≤40 Days<b>${c('Bid Validity ≤40 Days')}</b></div><div class="metric">Delivery Overdue<b>${c('Delivery Overdue')}</b></div><div class="metric">Payment Pending<b>${c('Payment Pending')}</b></div><div class="metric">Close-Out Pending<b>${c('Close-Out Pending')}</b></div></div>
      <div class="card"><h2>Priority Work Queue</h2><div class="tablewrap"><table><thead><tr><th>Type</th><th>Tender No.</th><th>Tender</th><th>Reason</th></tr></thead><tbody>${rows||'<tr><td colspan="6">No pending actions.</td></tr>'}</tbody></table></div></div>`;
    bindOpenRows();
  };

  // Re-rendering after the delegated save path will retain the new fields because collectTender
  // already persists every data-skey/data-dk pair. No mandatory-date validation is introduced.
})();


(function(){
 const e2=s=>typeof esc==='function'?esc(s):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const n2=v=>typeof num==='function'?num(v):Number(String(v??'').replace(/,/g,''))||0;
 const m2=v=>typeof money==='function'?money(v):'₹'+n2(v).toLocaleString('en-IN',{maximumFractionDigits:2});
 const date2=v=>{const s=String(v||'').trim();if(!s)return null;const d=new Date(s+'T00:00:00');return Number.isNaN(d.getTime())?null:d};
 const diff2=(a,b)=>{const x=date2(a),y=date2(b);return x&&y?Math.round((y-x)/86400000):null};
 const active2=()=>tenders.filter(t=>!t.scrapped);
 const stageDate2=(t,key)=>{const sd=t.stageData||{}, map={specification:['dateReceived'],published:['publishDate'],technical_opened:['openingDate'],preliminary:['preliminaryDate'],sent_scrutiny:['sentDate'],scrutiny_report:['reportDate'],demonstration:['date'],techno_commercial:['receivedOn','date','sentOn'],price_opened:['openingDate'],proposal_sent:['sentOn'],proposal_received:['receivedOn'],negotiation_requested:['requestedOn'],post_negotiation_proposal_sent:['sentOn'],post_negotiation_proposal_received:['receivedOn'],contract_order:['orderDate'],delivery:['actualDate']};const o=sd[key]||{};for(const k of map[key]||[])if(String(o[k]||'').trim())return String(o[k]).trim();return ''};
 const pairs=[['Publication → Technical Bid Opening','published','technical_opened'],['Technical Bid Opening → Technical Scrutiny','technical_opened','techno_commercial'],['Technical Scrutiny → Price Bid Opening','techno_commercial','price_opened'],['Price Bid Opening → Proposal Received','price_opened','proposal_received'],['Proposal Received → Negotiation Requested','proposal_received','negotiation_requested'],['Negotiation → Final Proposal','negotiation_requested','post_negotiation_proposal_received'],['Final Proposal → Contract Order','post_negotiation_proposal_received','contract_order'],['Contract Order → Delivery','contract_order','delivery']];
 function snapshot2(t){if(!t)return '<div class="p2-empty">Select a tender to view its management snapshot.</div>';recalcRanks(t);const co=t.stageData?.contract_order||{},d=t.stageData?.delivery||{},c=t.stageData?.completion||{},l1=(t.bidders||[]).find(b=>b.priceRank==='L-1'),N=typeof negotiatedRateInfo==='function'?negotiatedRateInfo(t):null,E=n2(t.estimateAmount),I=n2(l1?.priceQuoted),R=n2(N?.price),O=n2(co.orderValue),sv=E&&O?E-O:null,p=t.stageData?.pbg_payment||{};const items=[['Tender',t.tenderName||'—'],['Tender / Bid Ref',t.bidRef||'—'],['eSarkar File',t.eSarkarNo||'—'],['Department',t.indentingDept||'—'],['Project / Site',t.projectName||'—'],['Current Stage',stageName(t.stageIndex)],['Estimate',E?m2(E):'—'],['Initial L-1',I?m2(I):'—'],['Negotiated / Revised',R?m2(R):'—'],['Final Order Value',O?m2(O):'—'],['Saving vs Estimate',sv==null?'—':m2(sv)+' ('+(E?(sv/E*100).toFixed(2):'0.00')+'%)'],['Awarded Bidder',co.l1Bidder||l1?.name||'—'],['Contract Order',co.orderRef||'—'],['Order Date',co.orderDate||'—'],['Delivery Expected',d.expectedDate||'—'],['Delivery Actual',d.actualDate||'—'],['Delivery Status',d.status||'—'],['Inspection',d.inspectionStatus||'—'],['Payment',d.paymentStatus||'—'],['PBG',p.status||p.paid||'—'],['Close-Out',t.completed?'Tender Completed':(c.closedDate?'Closed '+c.closedDate:'In Progress')]];return '<div class="p2-snapshot">'+items.map(x=>'<div class="p2-item"><div class="lbl">'+e2(x[0])+'</div><div class="val">'+e2(x[1])+'</div></div>').join('')+'</div>'}

 const fmtB=v=>typeof displayDate==='function'?displayDate(v):(v||'—');
 const isoToday=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
 const dateObjB=v=>{const s=String(v||'').trim();if(!s)return null;const d=new Date(s+'T00:00:00');return Number.isNaN(d.getTime())?null:d};
 const daysFromTodayB=d=>{const x=dateObjB(d);return x==null?null:Math.round((isoToday()-x)/86400000)};
 const stageEntryDateB=t=>{const idx=Number(t?.manualStageIndex??t?.stageIndex)||0;const sd=t?.stageData||{};/* Stage ageing uses the actual date recorded in the current stage fields only. Audit-history timestamps are deliberately ignored. */const actual={0:sd.specification?.dateReceived,1:sd.published?.publishDate,2:sd.technical_opened?.openingDate,3:sd.preliminary?.preliminaryDate||sd.preliminary?.sheetPreparedDate,4:sd.sent_scrutiny?.sentDate,5:sd.scrutiny_report?.reportDate,6:sd.demonstration?.date,7:sd.techno_commercial?.sentOn||sd.techno_commercial?.date,8:sd.price_opened?.openingDate,9:sd.proposal_sent?.sentOn,10:sd.proposal_received?.receivedOn,11:sd.negotiation_requested?.requestedOn,12:sd.post_negotiation_proposal_sent?.sentOn,13:sd.post_negotiation_proposal_received?.receivedOn,14:sd.contract_order?.orderDate,15:sd.pbg_payment?.receivedDate||sd.pbg_payment?.paidDate||sd.pbg_payment?.issueDate,16:sd.delivery?.actualDate||sd.delivery?.expectedDate};return String(actual[idx]||'').slice(0,10)};
 const slaInfoB=t=>{const open=stageDate2(t,'technical_opened');if(!open)return {eligible:false,status:'No Technical Bid Opening',elapsed:null,remaining:null,pct:null,orderDate:'',opening:''};const co=t.stageData?.contract_order||{};const order=String(co.orderDate||'').trim();const end=order||(()=>{const d=isoToday();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})();const elapsed=diff2(open,end);const remaining=120-elapsed;const pct=elapsed==null?null:(elapsed/120)*100;let status=order?'Completed':'On Track';if(!order){if(remaining<=0)status='Over 120 Days';else if(remaining<=30)status='At Risk'}return {eligible:elapsed!=null,status,elapsed,remaining,pct,orderDate:order,opening:open};};
 const phaseBRows=ts=>ts.filter(t=>!t.scrapped).map(t=>{const s=slaInfoB(t);const stage=stageName(t.stageIndex);const age=daysFromTodayB(stageEntryDateB(t));return {t,s,stage,age}});
 const renderSlaB=rows=>{const eligible=rows.filter(x=>x.s.eligible);const active=eligible.filter(x=>!x.s.orderDate);const completed=eligible.filter(x=>!!x.s.orderDate);const on=active.filter(x=>x.s.remaining>30).length, risk=active.filter(x=>x.s.remaining>0&&x.s.remaining<=30).length, over=active.filter(x=>x.s.remaining<=0).length;const missing=rows.filter(x=>!x.s.eligible).length;const stageAge=rows.filter(x=>!x.s.orderDate&&x.age!=null).sort((a,b)=>(b.age||0)-(a.age||0));const stalled=stageAge.filter(x=>x.age>=14);const rowsHtml=eligible.slice().sort((a,b)=>{const ar=a.s.orderDate?99999:(a.s.remaining??99999),br=b.s.orderDate?99999:(b.s.remaining??99999);return ar-br}).map(x=>{const cls=x.s.status==='Over 120 Days'?'bad':x.s.status==='At Risk'?'warn':x.s.status==='Completed'?'neutral':'good';const rem=x.s.orderDate?'Stopped at Order':(x.s.remaining<0?Math.abs(x.s.remaining)+' days overdue':x.s.remaining+' days left');return `<tr class="clickable" data-open="${e2(x.t.id)}"><td>${e2(x.t.bidRef||'—')}</td><td>${e2(x.t.tenderName||'')}</td><td>${fmtB(x.s.opening)}</td><td>${e2(x.stage)}</td><td>${e2(x.s.orderDate?fmtB(x.s.orderDate):'—')}</td><td>${e2(x.s.elapsed+' days')}</td><td>${e2(rem)}</td><td><span class="phaseb-pill ${cls}">${e2(x.s.status)}</span></td></tr>`}).join('');const stallHtml=stalled.map(x=>`<tr class="clickable" data-open="${e2(x.t.id)}"><td>${e2(x.t.bidRef||'—')}</td><td>${e2(x.t.tenderName||'')}</td><td>${e2(x.stage)}</td><td>${e2(fmtB(stageEntryDateB(x.t)))}</td><td>${e2(x.age+' days')}</td></tr>`).join('');return `<div class="card p2-section"><div class="toolbar"><div><h2 style="margin:0">120-Day Tender Cycle Control</h2><div class="muted">Cycle starts at Technical Bid Opening and stops when Contract Order is issued.</div></div></div><div class="phaseb-grid"><button type="button" class="phaseb-stat phaseb-stat-btn" data-phaseb-filter="on"><span>On Track</span><b class="phaseb-good">${on}</b></button><button type="button" class="phaseb-stat phaseb-stat-btn" data-phaseb-filter="risk"><span>At Risk</span><b class="phaseb-warn">${risk}</b></button><button type="button" class="phaseb-stat phaseb-stat-btn" data-phaseb-filter="over"><span>Over 120 Days</span><b class="phaseb-bad">${over}</b></button><button type="button" class="phaseb-stat phaseb-stat-btn" data-phaseb-filter="completed"><span>Contract Order Issued</span><b>${completed.length}</b></button><button type="button" class="phaseb-stat phaseb-stat-btn" data-phaseb-filter="missing"><span>Opening Date Missing</span><b class="phaseb-blue">${missing}</b></button></div><div class="tablewrap"><table class="phaseb-table"><thead><tr><th>Tender No.</th><th>Tender</th><th>Technical Opening</th><th>Current Stage</th><th>Contract Order</th><th>Cycle Used</th><th>Time Position</th><th>Status</th></tr></thead><tbody>${rowsHtml||'<tr><td colspan="8">No eligible tenders.</td></tr>'}</tbody></table></div><div class="phaseb-note">At Risk = 30 days or less remaining. Over 120 Days = cycle has exceeded 120 days. Contract Order stops the 120-day clock.</div><div style="margin-top:18px"><h3 style="margin:0 0 8px">Stage Ageing / Stalled Tenders</h3><div class="muted" style="margin-bottom:8px">Current-stage age is calculated from the actual date recorded for that stage. Audit-history timestamps are not used. 14+ days in the current stage is flagged as stalled for review. All non-scrapped active tenders are included, including tenders before Technical Bid Opening.</div><div class="tablewrap"><table class="phaseb-table"><thead><tr><th>Tender No.</th><th>Tender</th><th>Current Stage</th><th>Stage Since</th><th>Age</th></tr></thead><tbody>${stallHtml||'<tr><td colspan="5">No stalled active tenders.</td></tr>'}</tbody></table></div></div></div>`};
 function showPhaseBDetails(filter,rows){
   const labels={on:'On Track',risk:'At Risk',over:'Over 120 Days',completed:'Contract Order Issued',missing:'Opening Date Missing'};
   const title=labels[filter]||'120-Day Tender Cycle Details';
   const items=rows.filter(x=>{
     if(filter==='on') return x.s.eligible&&!x.s.orderDate&&x.s.remaining>30;
     if(filter==='risk') return x.s.eligible&&!x.s.orderDate&&x.s.remaining>0&&x.s.remaining<=30;
     if(filter==='over') return x.s.eligible&&!x.s.orderDate&&x.s.remaining<=0;
     if(filter==='completed') return x.s.eligible&&!!x.s.orderDate;
     if(filter==='missing') return !x.s.eligible;
     return false;
   });
   const body=items.map(x=>{const rem=x.s.orderDate?'Stopped at Order':(x.s.remaining==null?'—':x.s.remaining<0?Math.abs(x.s.remaining)+' days overdue':x.s.remaining+' days left');const status=x.s.status||'—';return `<tr class="phaseb-detail-row" data-phaseb-open="${e2(x.t.id)}"><td>${e2(x.t.bidRef||'—')}</td><td>${e2(x.t.tenderName||'—')}</td><td>${e2(x.s.opening?fmtB(x.s.opening):'Missing')}</td><td>${e2(x.stage||'—')}</td><td>${e2(x.s.orderDate?fmtB(x.s.orderDate):'—')}</td><td>${e2(x.s.elapsed==null?'—':x.s.elapsed+' days')}</td><td>${e2(rem)}</td><td>${e2(status)}</td></tr>`}).join('');
   document.body.insertAdjacentHTML('beforeend',`<div class="action-detail-modal phaseb-detail-modal" id="phaseBDetailModal"><div class="action-detail-panel" style="max-width:1180px;width:96vw"><button type="button" class="action-detail-close" id="closePhaseBDetail">✕ Close</button><h2>${e2(title)}</h2><div class="muted" style="margin-bottom:12px">${items.length} tender(s). Click a row to open the complete tender record.</div><div class="tablewrap"><table class="phaseb-table"><thead><tr><th>Tender No.</th><th>Tender</th><th>Technical Opening</th><th>Current Stage</th><th>Contract Order</th><th>Cycle Used</th><th>Time Position</th><th>Status</th></tr></thead><tbody>${body||'<tr><td colspan="8">No tenders in this category.</td></tr>'}</tbody></table></div></div></div>`);
   const modal=document.getElementById('phaseBDetailModal');
   document.getElementById('closePhaseBDetail')?.addEventListener('click',()=>modal.remove());
   modal?.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
   modal?.querySelectorAll('[data-phaseb-open]').forEach(r=>r.addEventListener('click',()=>{const id=r.dataset.phasebOpen;modal.remove();selectedId=id;openTender()}));
 }
 let phaseBClickBound=false;
 function bindPhaseBStats(){
   if(phaseBClickBound)return;
   phaseBClickBound=true;
   document.addEventListener('click',e=>{
     const btn=e.target.closest('[data-phaseb-filter]');
     if(!btn)return;
     const host=document.getElementById('phase2ManagementHost');
     if(!host)return;
     const rows=phaseBRows(active2());
     showPhaseBDetails(btn.dataset.phasebFilter,rows);
   });
 }
 bindPhaseBStats();

 function renderPhase2(){const host=document.getElementById('phase2ManagementHost');if(!host)return;const ts=active2();const cycles=pairs.map(x=>{const v=ts.map(t=>diff2(stageDate2(t,x[1]),stageDate2(t,x[2]))).filter(n=>n!=null&&n>=0);return {label:x[0],count:v.length,avg:v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null,max:v.length?Math.max(...v):null}});const totalAvg=cycles.slice(1,-1).filter(x=>x.avg!=null).reduce((a,b)=>a+b.avg,0);const cycleRows=cycles.map(x=>'<tr><td>'+e2(x.label)+'</td><td>'+x.count+'</td><td>'+(x.avg==null?'—':x.avg+' days')+'</td><td>'+(x.max==null?'—':x.max+' days')+'</td></tr>').join('');const totalRow='<tr><th colspan="2" style="text-align:right">TOTAL OF AVERAGE DAYS (TECHNICAL BID OPENING → CONTRACT ORDER)</th><th>'+totalAvg+' DAYS</th><th>—</th></tr>';host.innerHTML='<div class="card p2-section"><div class="toolbar"><div><h2 style="margin:0">Procurement Cycle-Time</h2><div class="muted">Calculated only where both milestone dates are recorded. Blank optional dates are ignored. The standard 120-day cycle runs from Technical Bid Opening to Contract Order; Contract Order → Delivery is tracked separately and excluded from the 120-day total.</div></div></div><div class="tablewrap"><table><thead><tr><th>Milestone Pair</th><th>Records</th><th>Average Days</th><th>Longest Recorded</th></tr></thead><tbody>'+cycleRows+totalRow+'</tbody></table></div></div>'+renderSlaB(phaseBRows(ts));}


 const baseReports=renderReports;
 window.renderReports=renderReports=function(){
   const app=document.getElementById('app');
   if(!app)return;
   try{
     baseReports();
   }catch(err){
     console.error('Reports & Analytics render error:',err);
     const active=(typeof tenders!=='undefined'?tenders:[]).filter(t=>!t.scrapped&&!t.completed);
     const completed=(typeof tenders!=='undefined'?tenders:[]).filter(t=>!t.scrapped&&t.stageData?.technical_opened?.openingDate&&t.stageData?.contract_order?.orderDate).map(t=>{const a=diff2(t.stageData.technical_opened.openingDate,t.stageData.contract_order.orderDate);return {t,days:a};}).filter(x=>x.days!=null&&x.days>=0);
     const vals=completed.map(x=>x.days).sort((a,b)=>a-b);
     const avg=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0;
     const med=vals.length?(vals.length%2?vals[(vals.length-1)/2]:Math.round((vals[vals.length/2-1]+vals[vals.length/2])/2)):0;
     const within=completed.filter(x=>x.days<=120).length, over=completed.filter(x=>x.days>120).length;
     const stageRows=STAGES.map((x,i)=>({x,n:active.filter(t=>Number(t.stageIndex)===i).length})).filter(x=>x.n).map(x=>`<tr class="clickable" data-report-stage="${x.i}"><td>${esc(x.x)}</td><td>${x.n}</td></tr>`).join('');
     app.innerHTML=`<div class="report-page"><div class="toolbar"><div><div class="title">Reports & Analytics</div><div class="muted">Management and procurement performance.</div></div><div style="margin-left:auto"><button class="btn" id="reportRefreshSafe">↻ Refresh</button></div></div><div class="card"><h2>Management Performance</h2><div class="kpirow"><div class="metric"><span>Completed Cycles</span><b>${completed.length}</b></div><div class="metric"><span>Average Cycle</span><b>${avg} days</b></div><div class="metric"><span>Median Cycle</span><b>${med} days</b></div><div class="metric"><span>Within 120 Days</span><b>${within} (${completed.length?Math.round(within/completed.length*100):0}%)</b></div><div class="metric"><span>Over 120 Days</span><b>${over}</b></div></div></div><div class="card"><h2>Stage Distribution</h2><div class="tablewrap"><table><thead><tr><th>Stage</th><th>Active Tenders</th></tr></thead><tbody>${stageRows||'<tr><td colspan="2">No active tender data.</td></tr>'}</tbody></table></div></div><div class="card"><h2>Procurement Cycle-Time</h2><div class="muted">120-day cycle is measured from Technical Bid Opening to Contract Order.</div><div class="tablewrap" style="margin-top:8px"><table><thead><tr><th>Measure</th><th>Value</th></tr></thead><tbody><tr><td>Average</td><td>${avg} days</td></tr><tr><td>Median</td><td>${med} days</td></tr><tr><td>Longest</td><td>${vals.length?vals[vals.length-1]:0} days</td></tr><tr><td>Within 120 Days</td><td>${within}</td></tr><tr><td>Over 120 Days</td><td>${over}</td></tr></tbody></table></div></div></div>`;
     $('#reportRefreshSafe').onclick=renderReports;
     return;
   }
   document.getElementById('phase2ManagementHost')?.remove();
   document.getElementById('phase3RecordControlHost')?.remove();
   const host=document.createElement('div');host.id='phase2ManagementHost';app.appendChild(host);renderPhase2();
   const p3=document.createElement('div');p3.id='phase3RecordControlHost';app.appendChild(p3);renderPhase3Reports();
 };

})();


(function(){
  const REL_DB='TenderRegisterReliabilityDB-v3', REL_STORE='backups', REL_AUDIT='audit', REL_DELETED='deleted', REL_LIMIT=15;
  const REL_UPGRADE_RESTORE_KEY='TR_LATEST_INTERNAL_BACKUP_RESTORE_V136';
  const REL_SCHEMA='TenderRegisterReliability-3';
  const escR=s=>typeof esc==='function'?esc(s):String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nR=v=>typeof num==='function'?num(v):Number(String(v??'').replace(/,/g,''))||0;
  const cloneR=o=>{try{return JSON.parse(JSON.stringify(o))}catch(e){return null}};
  const fmtDateR=iso=>{if(!iso)return '—';try{return new Date(iso).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}catch(e){return String(iso)}};
  const nonblank=v=>String(v??'').trim()!=='';
  let relCache=[],relAuditCache=[],deletedCache=[],relInitPromise=null;
  function openRelDB(){
    if(relInitPromise)return relInitPromise;
    relInitPromise=new Promise((resolve,reject)=>{
      if(!window.indexedDB){reject(new Error('IndexedDB unavailable'));return}
      const req=indexedDB.open(REL_DB,3);
      req.onupgradeneeded=()=>{const db=req.result;
        if(!db.objectStoreNames.contains(REL_STORE)){const st=db.createObjectStore(REL_STORE,{keyPath:'id',autoIncrement:true});st.createIndex('createdAt','createdAt');st.createIndex('version','version')}
        if(!db.objectStoreNames.contains(REL_AUDIT)){const st=db.createObjectStore(REL_AUDIT,{keyPath:'id',autoIncrement:true});st.createIndex('createdAt','createdAt')}
        if(!db.objectStoreNames.contains(REL_DELETED)){const st=db.createObjectStore(REL_DELETED,{keyPath:'key'});st.createIndex('deletedAt','deletedAt')}
      };
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('IndexedDB open failed'));
    });
    return relInitPromise;
  }
  async function dbAll(store){const db=await openRelDB();return await new Promise((resolve,reject)=>{const tx=db.transaction(store,'readonly'),st=tx.objectStore(store),rq=st.getAll();rq.onsuccess=()=>resolve(rq.result||[]);rq.onerror=()=>reject(rq.error)})}
  async function dbPut(store,obj){const db=await openRelDB();return await new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite'),rq=tx.objectStore(store).put(obj);rq.onsuccess=()=>resolve(rq.result);rq.onerror=()=>reject(rq.error)})}
  async function dbDelete(store,key){const db=await openRelDB();return await new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite'),rq=tx.objectStore(store).delete(key);rq.onsuccess=()=>resolve(true);rq.onerror=()=>reject(rq.error)})}
  async function loadRelState(){
    try{relCache=(await dbAll(REL_STORE)).sort((a,b)=>(Number(b.version||0)-Number(a.version||0))||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));relAuditCache=(await dbAll(REL_AUDIT)).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));deletedCache=await dbAll(REL_DELETED);return true}catch(e){console.warn('Reliability DB unavailable',e);return false}
  }
  function relBackups(){return relCache.slice()}
  function relSnapshot(){return {schema:REL_SCHEMA,exportedAt:new Date().toISOString(),tenders:cloneR(tenders||[]),externalEMDRegister:cloneR(externalEMDRegister||[]),externalPBGRegister:cloneR(externalPBGRegister||[]),todos:cloneR(typeof todos!=="undefined"?todos:(window.todos||[])),deletedProtection:cloneR(deletedCache||[])};}
  async function audit(action,details='',t){const row={createdAt:new Date().toISOString(),action,details,tenderId:t?.id||'',tenderNo:t?.bidRef||t?.tenderRef||'',tenderName:t?.tenderName||''};try{await dbPut(REL_AUDIT,row);relAuditCache.unshift(row);relAuditCache=relAuditCache.slice(0,100)}catch(e){}}
  async function saveRelBackup(reason){
    const ok=await loadRelState();
    if(!ok)return null;
    const next=(relCache[0]?.version||0)+1;
    const rec={version:next,createdAt:new Date().toISOString(),reason:reason||'Automatic backup',tenderCount:(tenders||[]).length,emdCount:typeof emdPrintRecords==='function'?emdPrintRecords().length:0,pbgCount:(tenders||[]).filter(t=>typeof pbgIsRecordedOrPending==='function'&&pbgIsRecordedOrPending(t)).length,externalEMDCount:(externalEMDRegister||[]).length,externalPBGCount:(externalPBGRegister||[]).length,data:relSnapshot()};
    try{rec.id=await dbPut(REL_STORE,rec);const rows=(await dbAll(REL_STORE)).sort((a,b)=>Number(b.version||0)-Number(a.version||0));for(const x of rows.slice(REL_LIMIT)){if(x.id!=null)await dbDelete(REL_STORE,x.id)}await loadRelState();await audit('Backup created',reason||'Manual backup');return rec}catch(e){console.error(e);return null}
  }
  window.__saveReliabilityBackup=saveRelBackup;
  async function addDeletedProtection(t){const key=String(t?.id||'').trim();if(!key)return;const rec={key,deletedAt:new Date().toISOString(),tenderNo:t.bidRef||t.tenderRef||'',tenderName:t.tenderName||''};try{await dbPut(REL_DELETED,rec);await loadRelState()}catch(e){} }
  async function exportCompleteJSON(){const payload=relSnapshot();payload.backupManifest={version:1,complete:true,sections:{tenders:(payload.tenders||[]).length,externalEMDRegister:(payload.externalEMDRegister||[]).length,externalPBGRegister:(payload.externalPBGRegister||[]).length,todos:(payload.todos||[]).length,deletedProtection:(payload.deletedProtection||[]).length},includesTenderBidders:true,includesTenderStageData:true,includesTenderAuditHistory:true,includesStandaloneEMD:true,includesStandalonePBG:true,includesTodos:true,includesDeletedProtection:true};payload.tenderCount=(tenders||[]).length;payload.emdCount=typeof emdPrintRecords==='function'?emdPrintRecords().length:0;payload.pbgCount=(tenders||[]).filter(t=>typeof pbgIsRecordedOrPending==='function'&&pbgIsRecordedOrPending(t)).length;const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='tender-register-complete-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);await audit('JSON export','Complete register exported');flash('Complete JSON exported.');}
  function downloadComputerBackup(){
    const payload=relSnapshot();
    // Complete-backup manifest: expose every primary record collection and its count.
    payload.backupManifest={version:1,complete:true,sections:{tenders:(payload.tenders||[]).length,externalEMDRegister:(payload.externalEMDRegister||[]).length,externalPBGRegister:(payload.externalPBGRegister||[]).length,todos:(payload.todos||[]).length,deletedProtection:(payload.deletedProtection||[]).length},includesTenderBidders:true,includesTenderStageData:true,includesTenderAuditHistory:true,includesStandaloneEMD:true,includesStandalonePBG:true,includesTodos:true,includesDeletedProtection:true};
    payload.tenderCount=(tenders||[]).length;
    payload.emdCount=typeof emdPrintRecords==='function'?emdPrintRecords().length:0;
    payload.pbgCount=(tenders||[]).filter(t=>typeof pbgIsRecordedOrPending==='function'&&pbgIsRecordedOrPending(t)).length;
    payload.backupType='Computer backup';
    payload.exportedAt=new Date().toISOString();
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='tender-register-backup-'+today()+'.json';a.style.display='none';a.setAttribute('rel','noopener');
    document.body.appendChild(a);
    try{a.click();}catch(e){console.warn('Native download click failed; opening backup URL as fallback.',e);window.open(url,'_blank','noopener');}
    setTimeout(()=>{try{a.remove()}catch(e){}try{URL.revokeObjectURL(url)}catch(e){}},10000);
    void audit('Computer backup','Complete register backup downloaded to computer');
    flash('Full data backup prepared. If no file appears, check Edge downloads and allow downloads for this local file.');
  }
  function printReliabilityReport(){
    const issues=integrityCheck(),crit=issues.filter(x=>x.severity==='Critical').length,warn=issues.filter(x=>x.severity==='Warning').length;
    const arch=(tenders||[]).filter(t=>t.archived),deleted=(deletedCache||[]);
    const backupRows=(relCache||[]).map(x=>`<tr><td>Backup #${x.version}</td><td>${escR(fmtDateR(x.createdAt))}</td><td>${escR(x.reason||'')}</td><td>${x.tenderCount||0}</td><td>${x.emdCount||0}</td><td>${x.pbgCount||0}</td></tr>`).join('')||'<tr><td colspan="6">No internal recovery backups.</td></tr>';
    const issueRows=issues.map(x=>`<tr><td>${escR(x.severity)}</td><td>${escR(x.t?.bidRef||x.t?.tenderRef||'—')}</td><td>${escR(x.t?.tenderName||'—')}</td><td>${escR(displayDate(x.orderDate||''))}</td><td>${escR(displayDate(x.pbgExpectedDate||''))}</td><td>${escR(x.issue)}</td></tr>`).join('')||'<tr><td colspan="6">No integrity issues detected.</td></tr>';
    const deletedRows=deleted.map(x=>`<tr><td>${escR(x.tenderNo||'—')}</td><td>${escR(x.tenderName||'—')}</td><td>${escR(fmtDateR(x.deletedAt))}</td></tr>`).join('')||'<tr><td colspan="3">No protected deletions.</td></tr>';
    const archivedRows=arch.map(t=>`<tr><td>${escR(t.bidRef||'—')}</td><td>${escR(t.tenderName||'—')}</td><td>${escR(t.projectName||'—')}</td></tr>`).join('')||'<tr><td colspan="3">No archived tenders.</td></tr>';
    const auditRows=(relAuditCache||[]).slice(0,200).map(x=>`<tr><td>${escR(fmtDateR(x.createdAt))}</td><td>${escR(x.action||'')}</td><td>${escR(x.tenderNo||x.tenderName||'')}</td><td>${escR(x.details||'')}</td></tr>`).join('')||'<tr><td colspan="4">No reliability audit entries.</td></tr>';
    const html=`<div class="work"><h1>DATA &amp; RELIABILITY REPORT</h1><div class="meta">Printed: ${escR(new Date().toLocaleString('en-IN'))}</div>
      <div class="card"><h2>Backup Status</h2><div class="grid"><div class="field"><div class="label">Latest Backup</div><div class="value">${relCache[0]?'Backup #'+relCache[0].version:'—'}</div></div><div class="field"><div class="label">Tenders</div><div class="value">${(tenders||[]).length}</div></div><div class="field"><div class="label">EMD Records</div><div class="value">${typeof emdPrintRecords==='function'?emdPrintRecords().length:0}</div></div><div class="field"><div class="label">PBG Records</div><div class="value">${(externalPBGRegister||[]).length}</div></div><div class="field"><div class="label">Integrity</div><div class="value">${crit} Critical · ${warn} Warnings</div></div><div class="field"><div class="label">Archived</div><div class="value">${arch.length}</div></div></div></div>
      <div class="card"><h2>Internal Recovery Backups</h2><table><thead><tr><th>Backup</th><th>Date</th><th>Reason</th><th>Tenders</th><th>EMD</th><th>PBG</th></tr></thead><tbody>${backupRows}</tbody></table></div>
      <div class="card"><h2>Data Integrity Checker</h2><table><thead><tr><th>Severity</th><th>Tender No.</th><th>Tender</th><th>Contract Order Date</th><th>PBG Expected Date</th><th>Issue</th></tr></thead><tbody>${issueRows}</tbody></table></div>
      <div class="card"><h2>Deleted Protection</h2><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Deleted</th></tr></thead><tbody>${deletedRows}</tbody></table></div>
      <div class="card"><h2>Archived Tender Records</h2><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Project</th></tr></thead><tbody>${archivedRows}</tbody></table></div>
      <div class="card"><h2>Reliability Audit</h2><table><thead><tr><th>Date</th><th>Action</th><th>Tender</th><th>Details</th></tr></thead><tbody>${auditRows}</tbody></table></div></div>`;
    printHtml(html,'Data & Reliability Report');
  }
  function importCompleteJSON(){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=()=>{const f=input.files?.[0];if(!f)return;const r=new FileReader();r.onload=async()=>{try{const raw=JSON.parse(r.result),list=Array.isArray(raw)?raw:raw?.tenders;if(!Array.isArray(list))throw new Error('Invalid tender register JSON.');if(!confirm('Import this JSON and replace the current register?'))return;await saveRelBackup('Before JSON import');const blocked=new Set((deletedCache||[]).map(x=>String(x.key||'')));tenders=list.map(x=>ensure({...x})).filter(x=>!blocked.has(String(x.id||'')));if(Array.isArray(raw.externalEMDRegister))externalEMDRegister=raw.externalEMDRegister.map(x=>({...x}));if(Array.isArray(raw.externalPBGRegister))externalPBGRegister=raw.externalPBGRegister.map(x=>({...x}));if(Array.isArray(raw.todos))todos=raw.todos.map(x=>({...x}));saveExternalSecurityStore();saveLocal();await saveRelBackup('After JSON import');await audit('JSON import','Complete register imported');selectedId=null;view='reliability';await loadRelState();render();flash('Complete register imported.');}catch(e){alert('Import failed: '+e.message)}};r.readAsText(f)};input.click();}
  async function archiveRestore(t){if(!t)return;if(!confirm('Restore this archived tender?'))return;await saveRelBackup('Before archive restore');t.archived=false;t.updatedAt=Date.now();recordAudit(t,'Tender restored from archive');saveLocal();await audit('Archive restored','Tender restored',t);renderReliability();}
  async function permanentDeleteAnyTender(t){if(!t)return;const ref=t.bidRef||t.tenderRef||t.id;if(!confirm('Permanently delete this tender?'))return;const typed=prompt('Type the Tender No. / GeM Bid No. exactly:\n'+ref);if(String(typed||'').trim()!==String(ref).trim()){alert('Tender number did not match.');return}await saveRelBackup('Before permanent tender deletion');await addDeletedProtection(t);tenders=tenders.filter(x=>x.id!==t.id);saveLocal();await audit('Permanent delete','Tender permanently deleted',t);renderReliability();flash('Tender permanently deleted.');}
  window.permanentDeleteAnyTender=permanentDeleteAnyTender;
  function parseAnyDate(v){const s=String(v||'').trim();if(!s)return null;if(/^\d{4}-\d{2}-\d{2}$/.test(s)){const d=new Date(s+'T00:00:00');return Number.isNaN(d.getTime())?null:d}const m=s.match(/^(\d{2})-(\d{2})-(\d{4})$/);if(m){const d=new Date(+m[3],+m[2]-1,+m[1]);return Number.isNaN(d.getTime())?null:d}return null}
  function plus15(v){const d=parseAnyDate(v);if(!d)return '';d.setDate(d.getDate()+15);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
  function integrityCheck(){
    const out=[],ts=Array.isArray(tenders)?tenders.filter(Boolean):[],ids=new Map(),bids=new Map();
    const add=(severity,t,issue,extra={})=>out.push({severity,t,issue,...extra});
    const missingIdentifier=v=>{const x=String(v??'').trim().toLowerCase();return !x||['n/a','na','n.a.','not available','not applicable','—','-','nil','none'].includes(x)};
    const isDirectPurchase=t=>String(t?.modeOfTender||'').trim().toLowerCase()==='direct purchase';
    ts.forEach(t=>{
      const id=String(t.id||'').trim(),bid=String(t.bidRef||t.tenderRef||'').trim();
      if(!id)add('Critical',t,'Missing Tender ID');else if(ids.has(id))add('Critical',t,'Duplicate Tender ID');else ids.set(id,t);
      // Direct Purchase legitimately has no Tender/GeM Bid number. N/A-like placeholders are never identifiers.
      if(!isDirectPurchase(t)){
        if(missingIdentifier(bid))add('Critical',t,'Missing GeM Bid No.');
        else if(bids.has(bid.toLowerCase()))add('Critical',t,'Duplicate GeM Bid No.');
        else bids.set(bid.toLowerCase(),t);
      }else if(!missingIdentifier(bid)){
        // If a Direct Purchase record happens to contain a real reference, it may be displayed but is not
        // treated as a GeM Bid number for duplicate validation.
      }
      if(!nonblank(t.tenderName))add('Warning',t,'Missing tender name');
      if(!nonblank(t.projectName))add('Warning',t,'Missing project / site');
      const bs=Array.isArray(t.bidders)?t.bidders:[];bs.forEach(b=>{if(!nonblank(b.name))add('Warning',t,'Bidder name missing');});
      const d=t.stageData||{},co=d.contract_order||{},p=d.pbg_payment||{},si=Number(t.stageIndex||0);
      const orderIssued=nonblank(co.orderRef)||nonblank(co.orderDate)||nR(co.orderValue)>0;
      const expected=co.orderDate?plus15(co.orderDate):'';
      if(orderIssued&&!nonblank(co.orderRef))add('Warning',t,'Contract Order reference missing',{orderDate:co.orderDate||'',pbgExpectedDate:expected});
      if(orderIssued&&!nonblank(co.orderDate))add('Warning',t,'Contract Order date missing',{orderDate:'',pbgExpectedDate:''});
      if(orderIssued && String(p.status||p.paid||'').trim()==='')add('Warning',t,'PBG submission due date / status',{orderDate:co.orderDate||'',pbgExpectedDate:expected});
      if(orderIssued && p.status && expected && p.receivedDate && parseAnyDate(p.receivedDate) && parseAnyDate(p.receivedDate)<parseAnyDate(co.orderDate))add('Warning',t,'PBG received date before Contract Order date',{orderDate:co.orderDate||'',pbgExpectedDate:expected});
      const ps=String(p.status||'').trim();
      if(['Received','Paid','Released'].includes(ps)||String(p.paid||'').toLowerCase()==='yes'){if(!(nR(p.pbgAmount)>0))add('Warning',t,'PBG amount missing');if(!nonblank(p.submissionMode))add('Warning',t,'PBG submission mode missing');if(!nonblank(p.receivedDate||p.paidDate))add('Warning',t,'PBG received / paid date missing');if(p.submissionMode&&p.submissionMode!=='Deduct from Payment'&&!nonblank(p.pbgNo))add('Warning',t,'PBG reference / instrument number missing');}
      if(['Released','Returned'].includes(ps)&&!nonblank(p.releaseDate))add('Warning',t,'PBG release date missing',{orderDate:co.orderDate||'',pbgExpectedDate:expected});
      if(['Claimed / Invoked','Claimed','Invoked'].includes(ps)||String(p.claimInvoked||'').toLowerCase()==='yes'){if(!nonblank(p.claimDate))add('Warning',t,'PBG claim date missing');if(!nonblank(p.claimRef))add('Warning',t,'PBG claim reference missing');}
      /* Workflow-stage dates are optional and are handled by the relevant stage/control screens.
         Do not flood Data & Reliability with notifications for legitimately unused stage fields. */
      bs.forEach(b=>{const st=String(b.emdStatus||'');if(['Released','Refunded'].includes(st)||String(b.emdReleased||'').toLowerCase()==='yes')if(!nonblank(b.emdReleaseDate))add('Warning',t,'EMD refund / release date missing');if(st.toLowerCase().includes('forfeit')&&!nonblank(b.emdForfeitureDate))add('Warning',t,'EMD forfeiture date missing')});
    });
    (Array.isArray(externalPBGRegister)?externalPBGRegister:[]).forEach(x=>{const t={id:x.id||'',bidRef:x.contractOrderRef||x.tenderNo||'',tenderName:x.tenderName||'External / Manual PBG'};if(!nonblank(x.tenderName))add('Warning',t,'External PBG tender / description missing');if(!(nR(x.pbgAmount)>0))add('Warning',t,'External PBG amount missing');if(!nonblank(x.status))add('Warning',t,'External PBG status missing');});
    return out;
  }
  function compareBackups(a,b){const A=a?.data?.tenders||[],B=b?.data?.tenders||[],ma=new Map(A.map(x=>[String(x.id||x.bidRef||''),x])),mb=new Map(B.map(x=>[String(x.id||x.bidRef||''),x]));let added=0,removed=0,changed=0;for(const [k,v] of mb){if(!ma.has(k))added++;else if(JSON.stringify(ma.get(k))!==JSON.stringify(v))changed++;}for(const k of ma)if(!mb.has(k))removed++;return {added,removed,changed,totalA:A.length,totalB:B.length};}
  function renderReliability(){
    const issues=integrityCheck(),crit=issues.filter(x=>x.severity==='Critical').length,warn=issues.filter(x=>x.severity==='Warning').length,arch=(tenders||[]).filter(t=>t.archived);
    const archivedRows=arch.map(t=>`<tr><td>${escR(t.bidRef||t.tenderRef||t.id)}</td><td>${escR(t.tenderName||'')}</td><td>${escR(t.projectName||'—')}</td><td><button class="btn" data-rel-restore="${escR(t.id)}">Restore</button> <button class="btn danger" data-rel-delete="${escR(t.id)}">Permanent Delete</button></td></tr>`).join('');
    const issueRows=issues.slice(0,200).map(x=>`<tr><td class="${x.severity==='Critical'?'rel-critical':'rel-warning'}">${x.severity}</td><td>${escR(x.t?.bidRef||x.t?.id||'—')}</td><td>${escR(x.t?.tenderName||'')}</td><td>${escR(displayDate(x.orderDate||''))}</td><td>${escR(displayDate(x.pbgExpectedDate||''))}</td><td>${escR(x.issue)}</td><td><button class="btn" data-rel-open="${escR(x.t?.id||'')}">Open Tender</button></td></tr>`).join('');
    const deletedRows=deletedCache.map(x=>`<tr><td>${escR(x.tenderNo||x.key)}</td><td>${escR(x.tenderName||'')}</td><td>${escR(fmtDateR(x.deletedAt))}</td></tr>`).join('');
    const auditRows=relAuditCache.slice(0,100).map(x=>`<tr><td>${escR(fmtDateR(x.createdAt))}</td><td>${escR(x.action)}</td><td>${escR(x.tenderNo||'—')}</td><td>${escR(x.details||'')}</td></tr>`).join('');
    document.getElementById('app').innerHTML=`<div class="toolbar"><div><div class="title">Data & Reliability Centre</div></div><div style="margin-left:auto"><button class="btn primary" id="relRun">Run Integrity Check</button></div></div>
    <div class="reliability-grid"><div class="reliability-card"><h3>Register Records</h3><div class="big">${(tenders||[]).length}</div><div class="muted">Tenders · ${typeof emdPrintRecords==='function'?emdPrintRecords().length:0} EMD · ${(externalPBGRegister||[]).length} external PBG</div></div><div class="reliability-card"><h3>Integrity</h3><div class="big">${crit} critical · ${warn} warnings</div></div><div class="reliability-card"><h3>Archived</h3><div class="big">${arch.length}</div></div></div>
    <div class="card"><h2>Data Integrity Checker</h2><div class="muted" style="margin-bottom:8px">Direct Purchase does not require a Tender / GeM Bid No. Blank or N/A-like values are not treated as identifiers and cannot create duplicate GeM Bid No. alerts.</div><div class="tablewrap"><table class="reliability-table compact"><thead><tr><th>Severity</th><th>Tender No.</th><th>Tender</th><th>Contract Order Date</th><th>PBG Expected Date</th><th>Issue</th><th>Action</th></tr></thead><tbody>${issueRows||'<tr><td colspan="7" class="rel-pass">✓ No integrity issues detected.</td></tr>'}</tbody></table></div></div>
    <div class="card"><h2>Deleted Protection</h2><div class="tablewrap"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Deleted</th></tr></thead><tbody>${deletedRows||'<tr><td colspan="3" class="rel-muted">No protected deletions.</td></tr>'}</tbody></table></div></div>
    <div class="card"><h2>Archived Tender Records</h2><div class="tablewrap"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>Project</th><th>Action</th></tr></thead><tbody>${archivedRows||'<tr><td colspan="4" class="rel-muted">No archived tenders.</td></tr>'}</tbody></table></div></div>
    <div class="card"><h2>Reliability Audit</h2><div class="tablewrap"><table><thead><tr><th>Date</th><th>Action</th><th>Tender</th><th>Details</th></tr></thead><tbody>${auditRows||'<tr><td colspan="4" class="rel-muted">No reliability audit entries.</td></tr>'}</tbody></table></div></div>`;
    document.getElementById('relRun').onclick=async()=>{await loadRelState();renderReliability();flash('Integrity check completed.')};
    document.querySelectorAll('[data-rel-open]').forEach(b=>b.onclick=()=>{if(!b.dataset.relOpen)return;selectedId=b.dataset.relOpen;openTender()});
    document.querySelectorAll('[data-rel-restore]').forEach(b=>b.onclick=()=>archiveRestore(tenders.find(t=>t.id===b.dataset.relRestore)));
    document.querySelectorAll('[data-rel-delete]').forEach(b=>b.onclick=()=>permanentDeleteAnyTender(tenders.find(t=>t.id===b.dataset.relDelete)));
  }
  const baseRender=render;window.render=function(){if(typeof view!=='undefined'&&view==='reliability'){document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.view===view));renderReliability();return}return baseRender()};
  const topBackup=document.getElementById('backupBtn');if(topBackup)topBackup.onclick=()=>downloadComputerBackup();
  document.addEventListener('dataChanged',()=>{void saveRelBackup('Data change snapshot')});document.addEventListener('tenderDeleted',()=>{void saveRelBackup('Before/after tender deletion')});
  window.__reliabilityReadyPromise=loadRelState().then(()=>{const blocked=new Set((deletedCache||[]).map(x=>String(x.key||'')));if(blocked.size){const before=(tenders||[]).length;tenders=(tenders||[]).filter(x=>!blocked.has(String(x.id||'')));if(tenders.length!==before)saveLocal()}if(typeof view!=='undefined'&&view==='reliability')renderReliability();const done=safeGet(REL_UPGRADE_RESTORE_KEY)==='1';if(!done&&relCache[0]?.data){window.__pendingReliabilityUpgrade=relCache[0];}});
})();


(function(){
 const E=v=>typeof esc==='function'?esc(v??''):String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const N=v=>{const n=parseFloat(String(v??'').replace(/,/g,''));return Number.isFinite(n)?n:0};
 const uid=()=>`item_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
 function ensureIW(t){
   if(!Array.isArray(t.itemWiseOrders))t.itemWiseOrders=[];
   if(!t.itemWiseOrders.length && Array.isArray(t.items) && t.items.length){
     t.itemWiseOrders=t.items.map((x,i)=>({
       id:x.id||uid(),itemNo:String(x.itemNo||i+1),itemName:x.itemName||x.name||'',quantity:x.quantity||x.qty||'',unit:x.unit||'',estimatedValue:x.estimatedValue||x.estimateAmount||'',remarks:x.remarks||'',
       technicalStatus:x.technicalStatus||'',technicalRemarks:x.technicalRemarks||'',commercialStatus:x.commercialStatus||'',commercialRemarks:x.commercialRemarks||'',priceBidOpeningDate:x.priceBidOpeningDate||'',
       orderRef:x.orderRef||'',orderDate:x.orderDate||'',orderValue:x.orderValue||'',orderStatus:x.orderStatus||'',l1Bidder:x.l1Bidder||'',autoL1Bidder:x.autoL1Bidder||'',autoL1Price:x.autoL1Price||'',
       pbgStatus:x.pbgStatus||'',pbgAmount:x.pbgAmount||'',pbgSubmissionMode:x.pbgSubmissionMode||'',pbgNo:x.pbgNo||'',pbgBankName:x.pbgBankName||'',pbgIssueDate:x.pbgIssueDate||'',pbgReceivedDate:x.pbgReceivedDate||'',pbgDueDate:x.pbgDueDate||'',pbgValidFrom:x.pbgValidFrom||'',pbgValidTo:x.pbgValidTo||'',pbgReleaseDate:x.pbgReleaseDate||'',pbgClaimDate:x.pbgClaimDate||'',pbgClaimRef:x.pbgClaimRef||'',
       deliveryExpectedDate:x.deliveryExpectedDate||'',deliveryActualDate:x.deliveryActualDate||'',deliveryStatus:x.deliveryStatus||'',deliveryRemarks:x.deliveryRemarks||'',
       bidderEvaluations:Array.isArray(x.bidderEvaluations)?x.bidderEvaluations:[]
     }));
   }
   t.itemWiseOrders.forEach((it,i)=>{
     if(!it.id)it.id=uid(); it.itemNo=String(it.itemNo||i+1); if(!Array.isArray(it.bidderEvaluations))it.bidderEvaluations=[];
     ['pbgStatus','pbgAmount','pbgSubmissionMode','pbgNo','pbgBankName','pbgIssueDate','pbgReceivedDate','pbgDueDate','pbgValidFrom','pbgValidTo','pbgReleaseDate','pbgClaimDate','pbgClaimRef','deliveryExpectedDate','deliveryActualDate','deliveryStatus','deliveryRemarks'].forEach(k=>{if(it[k]==null)it[k]=''});
   });
   t.items=t.itemWiseOrders; return t;
 }
 function syncIW(t){
   ensureIW(t); const bs=t.bidders||[];
   t.itemWiseOrders.forEach(it=>{
     const old=it.bidderEvaluations||[];
     it.bidderEvaluations=bs.map((b,i)=>{const f=old.find(x=>x.bidderId===(b.id||String(i))||x.bidderName===b.name);return f?{...f,bidderId:b.id||String(i),bidderName:b.name||f.bidderName||''}:{bidderId:b.id||String(i),bidderName:b.name||'',technicalStatus:'',technicalRemarks:'',commercialStatus:'',commercialRemarks:'',quotedPrice:'',rank:'',priceRemarks:''}});
     rankIW(it);
   });
 }
 function eligibleForPrice(b){return String(b.technicalStatus||'').toLowerCase()==='qualified'&&String(b.commercialStatus||'').toLowerCase()==='qualified'}
 function rankIW(it){
   const a=(it.bidderEvaluations||[]).filter(x=>eligibleForPrice(x)&&N(x.quotedPrice)>0).sort((x,y)=>N(x.quotedPrice)-N(y.quotedPrice));
   (it.bidderEvaluations||[]).forEach(x=>x.rank=''); a.forEach((x,i)=>x.rank='L-'+(i+1));
   it.autoL1Bidder=a[0]?.bidderName||''; it.autoL1Price=a[0]?.quotedPrice||'';
 }
 function addIW(t){
   ensureIW(t);t.itemWiseOrders.push({id:uid(),itemNo:String(t.itemWiseOrders.length+1),itemName:'',quantity:'',unit:'',estimatedValue:'',remarks:'',technicalStatus:'',technicalRemarks:'',commercialStatus:'',commercialRemarks:'',priceBidOpeningDate:'',orderRef:'',orderDate:'',orderValue:'',orderStatus:'',l1Bidder:'',autoL1Bidder:'',autoL1Price:'',pbgStatus:'',pbgAmount:'',pbgSubmissionMode:'',pbgNo:'',pbgBankName:'',pbgIssueDate:'',pbgReceivedDate:'',pbgDueDate:'',pbgValidFrom:'',pbgValidTo:'',pbgReleaseDate:'',pbgClaimDate:'',pbgClaimRef:'',deliveryExpectedDate:'',deliveryActualDate:'',deliveryStatus:'',deliveryRemarks:'',bidderEvaluations:[]});
   syncIW(t);t.updatedAt=Date.now();saveLocal();renderEditor(t);
 }
 function removeIW(t,i){const it=t.itemWiseOrders?.[i];if(!it)return;if(!confirm('Remove this item from the tender? The parent tender and bidder records will not be deleted.'))return;t.itemWiseOrders.splice(i,1);t.itemWiseOrders.forEach((x,j)=>x.itemNo=String(j+1));t.items=t.itemWiseOrders;t.updatedAt=Date.now();saveLocal();renderEditor(t)}
 function manager(t){
   syncIW(t);
   const rows=t.itemWiseOrders.map((it,i)=>`<tr><td><b>${E(it.itemNo||i+1)}</b></td><td><input data-iwm="${i}" data-iwf="itemName" value="${E(it.itemName)}" placeholder="Item name"></td><td><input data-iwm="${i}" data-iwf="quantity" value="${E(it.quantity)}" placeholder="Qty"></td><td><input data-iwm="${i}" data-iwf="unit" value="${E(it.unit)}" placeholder="Unit"></td><td><input data-iwm="${i}" data-iwf="estimatedValue" type="number" min="0" step="0.01" value="${E(it.estimatedValue)}" placeholder="₹"></td><td><input data-iwm="${i}" data-iwf="remarks" value="${E(it.remarks)}" placeholder="Optional"></td><td><button class="btn danger small" data-iwr="${i}">Remove</button></td></tr>`).join('');
   return `<div class="card itemwise-card" id="itemwise-manager"><div class="toolbar"><div><h2 style="margin:0">4A. Tender Items / Item-wise Procurement</h2></div><button class="btn blue small" id="addItemWise">＋ Add Item</button></div><div class="tablewrap"><table><thead><tr><th>#</th><th>ITEM NAME</th><th>QTY</th><th>UNIT</th><th>EST. ITEM VALUE ₹</th><th>REMARKS</th><th></th></tr></thead><tbody>${rows||'<tr><td colspan="7">No items added.</td></tr>'}</tbody></table></div></div>`;
 }
 function stageIW(t,s){
   syncIW(t); if(!t.itemWiseOrders.length)return '';
   const opts=a=>(v)=>a.map(x=>`<option value="${E(x)}" ${String(v||'')===x?'selected':''}>${E(x||'Select')}</option>`).join('');
   const tech=opts(['','Pending','Qualified','Disqualified','N.A.']),comm=opts(['','Pending','Qualified','Disqualified','N.A.']);
   let blocks='';
   t.itemWiseOrders.forEach((it,ii)=>{
     const bs=it.bidderEvaluations||[]; let body='';
     if(s===5)body=`<div class="tablewrap"><table class="itemwise-stage-table"><thead><tr><th>#</th><th>Bidder</th><th>Technical Qualification</th><th>Remarks</th></tr></thead><tbody>${bs.map((b,bi)=>`<tr><td>${bi+1}</td><td><b>${E(b.bidderName||'Unnamed Bidder')}</b></td><td><select data-iwe="${ii}" data-iwbi="${bi}" data-iwf="technicalStatus">${tech(b.technicalStatus)}</select></td><td><input data-iwe="${ii}" data-iwbi="${bi}" data-iwf="technicalRemarks" value="${E(b.technicalRemarks)}" placeholder="Optional"></td></tr>`).join('')||'<tr><td colspan="4">No bidders.</td></tr>'}</tbody></table></div>`;
     if(s===7)body=`<div class="tablewrap"><table class="itemwise-stage-table"><thead><tr><th>#</th><th>Bidder</th><th>Commercial Qualification</th><th>Remarks</th></tr></thead><tbody>${bs.map((b,bi)=>`<tr><td>${bi+1}</td><td><b>${E(b.bidderName||'Unnamed Bidder')}</b></td><td><select data-iwe="${ii}" data-iwbi="${bi}" data-iwf="commercialStatus">${comm(b.commercialStatus)}</select></td><td><input data-iwe="${ii}" data-iwbi="${bi}" data-iwf="commercialRemarks" value="${E(b.commercialRemarks)}" placeholder="Optional"></td></tr>`).join('')||'<tr><td colspan="4">No bidders.</td></tr>'}</tbody></table></div>`;
     if(s===8)body=`<div class="grid"><div class="field"><label>Price Bid Opening Date</label><input data-iwi="${ii}" data-iwf="priceBidOpeningDate" type="date" value="${esc(it.priceBidOpeningDate)}"></div><div class="field"><label>Auto L-1 Bidder</label><input value="${E(it.autoL1Bidder)}" readonly></div><div class="field"><label>Auto L-1 Price (₹)</label><input value="${E(it.autoL1Price)}" readonly></div></div><div class="tablewrap"><table class="itemwise-stage-table"><thead><tr><th>#</th><th>Bidder</th><th>Technical</th><th>Commercial</th><th>Price ₹</th><th>Rank</th><th>Remarks</th></tr></thead><tbody>${bs.map((b,bi)=>`<tr><td>${bi+1}</td><td><b>${E(b.bidderName||'Unnamed Bidder')}</b></td><td>${E(b.technicalStatus||'—')}</td><td>${E(b.commercialStatus||'—')}</td><td><input type="number" min="0" step="0.01" data-iwe="${ii}" data-iwbi="${bi}" data-iwf="quotedPrice" value="${E(b.quotedPrice)}" placeholder="Price"></td><td><span class="badge blue">${E(b.rank||'—')}</span></td><td><input data-iwe="${ii}" data-iwbi="${bi}" data-iwf="priceRemarks" value="${E(b.priceRemarks)}" placeholder="Optional"></td></tr>`).join('')||'<tr><td colspan="7">No bidders.</td></tr>'}</tbody></table></div>`;
     if(s===14)body=`<div class="grid"><div class="field"><label>Contract Order Reference</label><input data-iwi="${ii}" data-iwf="orderRef" value="${E(it.orderRef)}"></div><div class="field"><label>Contract Order Date</label><input data-iwi="${ii}" data-iwf="orderDate" type="date" value="${esc(it.orderDate)}"></div><div class="field"><label>Contract Order Value ₹</label><input data-iwi="${ii}" data-iwf="orderValue" type="number" min="0" step="0.01" value="${E(it.orderValue)}"></div><div class="field"><label>Order Status</label><select data-iwi="${ii}" data-iwf="orderStatus"><option value="">Select</option><option ${it.orderStatus==='Issued'?'selected':''}>Issued</option><option ${it.orderStatus==='Pending'?'selected':''}>Pending</option><option ${it.orderStatus==='Cancelled'?'selected':''}>Cancelled</option></select></div><div class="field full"><label>L-1 / Ordered Bidder</label><input data-iwi="${ii}" data-iwf="l1Bidder" value="${E(it.l1Bidder||it.autoL1Bidder)}"></div></div>`;
     if(s===15)body=`<div class="grid"><div class="field"><label>PBG Status</label><select data-iwi="${ii}" data-iwf="pbgStatus"><option value="">Select</option><option ${it.pbgStatus==='Pending'?'selected':''}>Pending</option><option ${it.pbgStatus==='Received'?'selected':''}>Received</option><option ${it.pbgStatus==='Not Required'?'selected':''}>Not Required</option><option ${it.pbgStatus==='Released'?'selected':''}>Released</option><option ${it.pbgStatus==='Claimed'?'selected':''}>Claimed</option><option ${it.pbgStatus==='Claim Realised'?'selected':''}>Claim Realised</option></select></div><div class="field"><label>PBG Amount ₹</label><input data-iwi="${ii}" data-iwf="pbgAmount" type="number" min="0" step="0.01" value="${E(it.pbgAmount)}"></div><div class="field"><label>Submission Mode</label><input data-iwi="${ii}" data-iwf="pbgSubmissionMode" value="${E(it.pbgSubmissionMode)}"></div><div class="field"><label>PBG No.</label><input data-iwi="${ii}" data-iwf="pbgNo" value="${E(it.pbgNo)}"></div><div class="field"><label>Bank</label><input data-iwi="${ii}" data-iwf="pbgBankName" value="${E(it.pbgBankName)}"></div><div class="field"><label>Issue Date</label><input data-iwi="${ii}" data-iwf="pbgIssueDate" type="date" value="${esc(it.pbgIssueDate)}"></div><div class="field"><label>Expected Date</label><input data-iwi="${ii}" data-iwf="pbgDueDate" type="date" value="${esc(it.pbgDueDate)}"></div><div class="field"><label>Received Date</label><input data-iwi="${ii}" data-iwf="pbgReceivedDate" type="date" value="${esc(it.pbgReceivedDate)}"></div><div class="field"><label>Valid From</label><input data-iwi="${ii}" data-iwf="pbgValidFrom" type="date" value="${esc(it.pbgValidFrom)}"></div><div class="field"><label>Valid To</label><input data-iwi="${ii}" data-iwf="pbgValidTo" type="date" value="${esc(it.pbgValidTo)}"></div><div class="field"><label>Release Date</label><input data-iwi="${ii}" data-iwf="pbgReleaseDate" type="date" value="${esc(it.pbgReleaseDate)}"></div><div class="field"><label>Claim Date</label><input data-iwi="${ii}" data-iwf="pbgClaimDate" type="date" value="${esc(it.pbgClaimDate)}"></div><div class="field"><label>Claim Reference</label><input data-iwi="${ii}" data-iwf="pbgClaimRef" value="${E(it.pbgClaimRef)}"></div></div>`;
     if(s===16)body=`<div class="grid"><div class="field"><label>Expected Delivery Date</label><input data-iwi="${ii}" data-iwf="deliveryExpectedDate" type="date" value="${esc(it.deliveryExpectedDate)}"></div><div class="field"><label>Actual Delivery Date</label><input data-iwi="${ii}" data-iwf="deliveryActualDate" type="date" value="${esc(it.deliveryActualDate)}"></div><div class="field"><label>Delivery Status</label><select data-iwi="${ii}" data-iwf="deliveryStatus"><option value="">Select</option><option ${it.deliveryStatus==='Pending'?'selected':''}>Pending</option><option ${it.deliveryStatus==='Completed'?'selected':''}>Completed</option><option ${it.deliveryStatus==='Cancelled'?'selected':''}>Cancelled</option></select></div><div class="field full"><label>Remarks</label><input data-iwi="${ii}" data-iwf="deliveryRemarks" value="${E(it.deliveryRemarks)}"></div></div>`;
     blocks+=`<div class="itemwise-stage-block"><div class="itemwise-stage-title"><b>Item ${E(it.itemNo||ii+1)} — ${E(it.itemName||'Unnamed Item')}</b></div>${body}</div>`;
   });
   const title=s===5?'Item-wise Technical Evaluation':s===7?'Item-wise Commercial Evaluation':s===8?'Item-wise Price Bid & Ranking':s===14?'Item-wise Contract Orders':s===15?'Item-wise PBG': 'Item-wise Delivery';
   return `<div class="itemwise-stage-editor"><h3>${title}</h3>${blocks}</div>`;
 }
 function bind(t){
   syncIW(t);
   document.querySelectorAll('[data-iwm]').forEach(e=>e.oninput=()=>{const it=t.itemWiseOrders[+e.dataset.iwm];if(it){it[e.dataset.iwf]=e.value;t.items=t.itemWiseOrders;t.updatedAt=Date.now();saveLocal()}});
   document.querySelectorAll('[data-iwi]').forEach(e=>{const f=()=>{const it=t.itemWiseOrders[+e.dataset.iwi];if(it){it[e.dataset.iwf]=e.value;if(e.dataset.iwf==='orderDate'&&it.orderDate&&!it.pbgDueDate){const d=new Date(it.orderDate+'T00:00:00');d.setDate(d.getDate()+15);it.pbgDueDate=d.toISOString().slice(0,10)}if(e.dataset.iwf==='l1Bidder'&&e.value==='')it.l1Bidder=it.autoL1Bidder;t.items=t.itemWiseOrders;t.updatedAt=Date.now();saveLocal()}};e.oninput=f;e.onchange=f});
   document.querySelectorAll('[data-iwe]').forEach(e=>{const f=()=>{const it=t.itemWiseOrders[+e.dataset.iwe],b=it?.bidderEvaluations?.[+e.dataset.iwbi];if(b){b[e.dataset.iwf]=e.value;if(e.dataset.iwf==='quotedPrice')rankIW(it);t.items=t.itemWiseOrders;t.updatedAt=Date.now();saveLocal()}};e.oninput=f;e.onchange=f});
   const a=document.getElementById('addItemWise');if(a)a.onclick=()=>addIW(t);document.querySelectorAll('[data-iwr]').forEach(b=>b.onclick=()=>removeIW(t,+b.dataset.iwr));
 }
 const oldEnsure=window.ensure;if(typeof oldEnsure==='function')window.ensure=function(t){return ensureIW(oldEnsure(t))};
 const oldRE=window.renderEditor;if(typeof oldRE==='function')window.renderEditor=function(t){ensureIW(t);oldRE(t);ensureIW(t);const ed=document.getElementById('editor');if(ed){ed.querySelector('#itemwise-manager')?.remove();const target=[...ed.querySelectorAll('.card')].find(c=>c.querySelector('h2')?.textContent.includes('Bidder Register'));if(target)target.insertAdjacentHTML('afterend',manager(t));else ed.insertAdjacentHTML('beforeend',manager(t))}bind(t)};
 const oldSF=window.stageForm;if(typeof oldSF==='function')window.stageForm=function(t,s){const b=oldSF(t,s);return [5,7,8,14,15,16].includes(+s)?b+stageIW(t,+s):b};
 const css=document.createElement('style');css.id='itemwise-order-control-css-v130';css.textContent='.itemwise-card{border:1px solid #cbd5e1}.itemwise-stage-editor{margin-top:14px;padding:14px;border:1px solid #cbd5e1;border-radius:10px;background:rgba(255,255,255,.55)}.itemwise-stage-block{margin-top:12px;border:1px solid #d6dce5;border-radius:9px;padding:12px;background:#fff}.itemwise-stage-title{margin-bottom:10px}.itemwise-stage-table th,.itemwise-stage-table td{vertical-align:middle}.itemwise-stage-editor h3{margin:0 0 10px}.itemwise-stage-editor .field label{display:block;font-weight:600;margin-bottom:4px}@media(max-width:1100px){.itemwise-card .tablewrap{overflow-x:auto}}';document.head.appendChild(css);
})();


(function(){
 if(window.__v199SecurityBoards)return;window.__v199SecurityBoards=true;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const n=x=>{const v=Number(String(x??'').replace(/,/g,''));return Number.isFinite(v)?v:0};
 const fmt=x=>'₹'+n(x).toLocaleString('en-IN',{maximumFractionDigits:2});
 const countBy=(arr,fn)=>{const m=new Map();arr.forEach(x=>{const k=fn(x)||'Not specified';m.set(k,(m.get(k)||0)+1)});return [...m.entries()].sort((a,b)=>b[1]-a[1]);};
 const barColors={'Held / Received':'#3974d8','Released / Refunded':'#15966a','Forfeited':'#d97706','Encashed / Realised':'#7c3aed','Pending':'#d97706','Released / Returned':'#15966a','Claimed / Invoked':'#dc4b4b','Claim Realised':'#7c3aed','Not Required':'#94a3b8','Expired':'#dc4b4b','Expiring in 30 days':'#d97706','Valid beyond 30 days':'#15966a'};
 function panel(title,sub,rows,totalCount,totalAmount,secondaryTitle,secondaryValue,note){
  const max=Math.max(1,...rows.map(x=>x[1]));
  const bars=rows.map(([label,count,amount])=>`<button type="button" class="v200-security-barrow" data-v200-filter="${esc(label)}" title="Click to filter the register by ${esc(label)}"><span>${esc(label)}</span><span class="v199-security-track"><span class="v199-security-fill" style="display:block;width:${Math.max(1,count/max*100)}%;background:${barColors[label]||'#5273bb'}"></span></span><b class="v199-security-amount" title="${fmt(amount||0)}">${count}</b></button>`).join('')||'<div class="v199-security-sub">No records to summarize.</div>';
  return `<section class="v199-security-board"><div class="v199-security-panel"><div class="v199-security-head"><div><h3>${esc(title)}</h3><div class="v199-security-sub">${esc(sub)}</div></div><span class="badge blue">${totalCount} records</span></div><div class="v199-security-bars">${bars}</div><div class="v199-security-note">Bars show record counts. Amount total: <b>${fmt(totalAmount)}</b>. ${esc(note)}</div></div><div class="v199-security-panel"><div class="v199-security-head"><div><h3>At a glance</h3><div class="v199-security-sub">Calculated from current register records</div></div></div><div class="v199-security-mini-kpis"><div class="v199-security-mini"><span>Total records</span><strong>${totalCount}</strong></div><div class="v199-security-mini"><span>Total recorded amount</span><strong>${fmt(totalAmount)}</strong></div><div class="v199-security-mini"><span>${esc(secondaryTitle)}</span><strong>${esc(secondaryValue)}</strong></div><div class="v199-security-mini"><span>Status categories</span><strong>${rows.length}</strong></div></div><div class="v199-security-note">This visual summary does not alter or replace the detailed register below.</div></div></section>`;
 }
 function emdData(){
  const a=[];
  (Array.isArray(tenders)?tenders:[]).forEach(t=>(Array.isArray(t.bidders)?t.bidders:[]).forEach(b=>{const d=typeof emdDisposition==='function'?emdDisposition(b):'';if(d)a.push({d,amount:n(b.emdAmount),source:'tender'})}));
  (Array.isArray(externalEMDRegister)?externalEMDRegister:[]).forEach(x=>{const st=String(x.emdStatus||'Received / Held');let d=st;if(['Paid','Received','Received / Held','Held / Received'].includes(st))d='Held / Received';else if(['Refunded','Released','Released / Refunded'].includes(st))d='Released / Refunded';else if(st==='Encashment Realised'||st==='Encashed')d='Encashed / Realised';if(['Held / Received','Released / Refunded','Forfeited','Encashed / Realised'].includes(d))a.push({d,amount:n(x.emdAmount),source:'external'})});
  return a;
 }
 function pbgData(){
  const a=[];
  (Array.isArray(tenders)?tenders:[]).filter(t=>typeof pbgIsFinalized==='function'?pbgIsFinalized(t):false).forEach(t=>{const p=t.stageData?.pbg_payment||{};if(String(p.status||'')==='Not Required')return;const d=typeof pbgDisposition==='function'?pbgDisposition(p):'Pending';a.push({d,amount:typeof pbgBaseAmount==='function'?pbgBaseAmount({t,co:t.stageData?.contract_order||{},p}):n(p.pbgAmount)})});
  (Array.isArray(externalPBGRegister)?externalPBGRegister:[]).forEach(x=>{let d=String(x.status||'Received');if(['Received','Held / Received'].includes(d))d='Held / Received';else if(['Released','Released / Returned'].includes(d))d='Released / Returned';else if(['Invoked / Claimed','Claimed / Invoked'].includes(d))d='Claimed / Invoked';else if(d==='Claim Realised')d='Claim Realised';else if(!['Not Required','Pending'].includes(d))d='Held / Received';if(d!=='Not Required')a.push({d,amount:n(x.pbgAmount)})});
  const today=new Date();today.setHours(0,0,0,0);let expired=0,soon=0,later=0;
  a.forEach((r,i)=>{let rec=null;if(i<(Array.isArray(tenders)?tenders:[]).filter(t=>typeof pbgIsFinalized==='function'?pbgIsFinalized(t):false).filter(t=>String(t.stageData?.pbg_payment?.status||'')!=='Not Required').length){/* validity is evaluated separately below */}});
  // Expiry profile is actionable only for guarantees currently held/received.
  // Released/returned/refunded, claimed/invoked, realised, pending and not-required records
  // remain in the historical/status register but must not inflate expiry counts.
  const dates=[];
  (Array.isArray(tenders)?tenders:[]).filter(t=>typeof pbgIsFinalized==='function'?pbgIsFinalized(t):false).forEach(t=>{const p=t.stageData?.pbg_payment||{};const d=typeof pbgDisposition==='function'?pbgDisposition(p):'Pending';if(d==='Held / Received'&&p.validTo)dates.push(p.validTo)});
  (Array.isArray(externalPBGRegister)?externalPBGRegister:[]).forEach(x=>{const st=String(x.status||'Received');if(['Received','Held / Received'].includes(st)&&x.validTo)dates.push(x.validTo)});
  dates.forEach(s=>{const d=new Date(s+'T00:00:00');if(Number.isNaN(d.getTime()))return;const days=Math.ceil((d-today)/86400000);if(days<0)expired++;else if(days<=30)soon++;else later++});
  return {a,expiry:{expired,soon,later}};
 }
 function renderBoard(kind){
  const app=document.getElementById('app');if(!app)return;
  app.querySelector(`#v199-${kind}-board`)?.remove();
  let html='';
  if(kind==='emd'){
   const arr=emdData();const groups=countBy(arr,x=>x.d).map(([label,count])=>[label,count,arr.filter(x=>x.d===label).reduce((s,x)=>s+x.amount,0)]);const total=arr.reduce((s,x)=>s+x.amount,0);const ext=arr.filter(x=>x.source==='external').length;
   html=panel('EMD status overview','Received EMD across tender-linked and external/manual records',groups,arr.length,total,'External / manual',String(ext),'Scrapped-tender EMD remains included where received.');
  } else {
   const data=pbgData(),arr=data.a;const groups=countBy(arr,x=>x.d).map(([label,count])=>[label,count,arr.filter(x=>x.d===label).reduce((s,x)=>s+x.amount,0)]);const total=arr.reduce((s,x)=>s+x.amount,0);
   html=panel('PBG status overview','Contract-order-linked and external/manual PBG records',groups,arr.length,total,'Expiring in 30 days',String(data.expiry.soon),'Expiry counts use only records with an explicit valid-to date.');
   if(data.expiry.expired||data.expiry.soon||data.expiry.later){const expiryRows=[['Expired',data.expiry.expired],['Expiring in 30 days',data.expiry.soon],['Valid beyond 30 days',data.expiry.later]].map(([label,count])=>[label,count,0]);html+=panel('PBG validity overview','Expiry profile based on explicit Valid To dates',expiryRows,expiryRows.reduce((s,x)=>s+x[1],0),0,'Expired',String(data.expiry.expired),'Records without a valid-to date are excluded from this expiry profile.');}
  }
  const wrap=document.createElement('div');wrap.id=`v199-${kind}-board`;wrap.innerHTML=html;
  const toolbar=app.querySelector('.toolbar');if(toolbar)toolbar.insertAdjacentElement('afterend',wrap);else app.prepend(wrap);
 }
 function hook(name,kind){const old=window[name];if(typeof old!=='function'||old.__v199Wrapped)return;const wrapped=function(){const result=old.apply(this,arguments);requestAnimationFrame(()=>renderBoard(kind));return result};wrapped.__v199Wrapped=true;window[name]=wrapped;}
 hook('renderEMD','emd');hook('renderPBG','pbg');
 document.addEventListener('click',e=>{
  const nav=e.target.closest('.nav[data-view]');if(nav?.dataset.view==='emd')setTimeout(()=>renderBoard('emd'),60);if(nav?.dataset.view==='pbg')setTimeout(()=>renderBoard('pbg'),60);
  const bar=e.target.closest('[data-v200-filter]');
  if(bar){
   const kind=bar.closest('#v199-emd-board')?'emd':'pbg';const label=bar.dataset.v200Filter;
   const board=bar.closest('.v199-security-board');const was=bar.getAttribute('aria-pressed')==='true';
   board?.querySelectorAll('[data-v200-filter]').forEach(b=>b.setAttribute('aria-pressed','false'));
   const ids=kind==='emd'?['#emdRegister .security-accordion','#emdExternalRegister .security-accordion']:['#pbgRegister .security-accordion','#pbgExternalRegister .security-accordion'];
   const aliases={ 'Held / Received':['held / received','received','paid','held'], 'Released / Refunded':['released / refunded','refunded','released'], 'Encashed / Realised':['encashed / realised','encashed','encashment realised'], 'Released / Returned':['released / returned','released'], 'Claimed / Invoked':['claimed / invoked','invoked / claimed','claim invoked'], 'Expiring in 30 days':['expiring in 30 days'] };
   const terms=(aliases[label]||[label]).map(x=>x.toLowerCase());
   ids.forEach(sel=>document.querySelectorAll(sel).forEach(card=>{card.style.display=was||terms.some(term=>card.innerText.toLowerCase().includes(term))?'':'none'}));
   if(!was)bar.setAttribute('aria-pressed','true');
   const clearId=kind==='emd'?'emdSearch':'pbgSearch';const input=document.getElementById(clearId);if(input&&input.value){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}
  }
});
 function printBoard(kind,withCharts){
  const board=document.getElementById(`v199-${kind}-board`);if(!board)return;
  const clone=board.cloneNode(true);clone.querySelector('.v200-printbar')?.remove();if(!withCharts)clone.querySelectorAll('.v199-security-board').forEach(x=>{x.querySelectorAll('.v199-security-panel:first-child').forEach(panel=>panel.remove());x.style.gridTemplateColumns='1fr'});
  const title=kind==='emd'?'EMD Register — Visual Summary':'PBG Register — Visual Summary';
  const w=window.open('','_blank');if(!w){alert('Please allow pop-ups to print this report.');return;}
  const style=[...document.querySelectorAll('style')].map(x=>x.innerHTML).join('\n');
  w.document.write(`<!doctype html><html><head><title>${title}</title><style>${style}body{font:14px Arial,sans-serif;padding:20px;color:#172033}.v199-security-board{display:grid;grid-template-columns:1.4fr 1fr;gap:14px;margin:12px 0}.v199-security-panel{border:1px solid #cbd5e1;border-radius:10px;padding:14px;break-inside:avoid}.v199-security-mini-kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px}.v199-security-mini{border:1px solid #cbd5e1;padding:10px;border-radius:8px}.v199-security-barrow{display:grid;grid-template-columns:150px 1fr 30px;gap:10px;padding:5px}.v199-security-track{background:#e2e8f0;height:10px;border-radius:9px;overflow:hidden}.v199-security-fill{height:100%;border-radius:9px}.v199-security-note{font-size:11px;margin-top:10px}.badge{border:1px solid #cbd5e1;padding:3px 8px;border-radius:20px}.blue{background:#eff6ff}h1{font-size:21px} .v199-security-sub{font-size:12px;color:#475569}</style></head><body><h1>${title}</h1><p>Printed on ${new Date().toLocaleString()}</p>${clone.innerHTML}<script>window.onload=()=>window.print()<\/script>
</body></html>`);w.document.close();
 }
// Integrate chart inclusion into existing EMD/PBG Dashboard print buttons.
 const originalPrintHtml=printHtml;
 printHtml=function(content,title){
   const isEMD=/EMD Register — Dashboard/.test(String(title||''));
   const isPBG=/PBG Register — Dashboard/.test(String(title||''));
   if((isEMD||isPBG)&&window.__securityBoardPrintWithCharts){
     const kind=isEMD?'emd':'pbg';const board=document.getElementById(`v199-${kind}-board`);
     if(board){const cloned=board.cloneNode(true);cloned.querySelectorAll('[data-v200-filter]').forEach(b=>{b.removeAttribute('title');b.removeAttribute('aria-pressed')});cloned.querySelectorAll('button').forEach(b=>{const span=document.createElement('span');span.innerHTML=b.innerHTML;b.replaceWith(span)});content+=`<h2>Visual Summary</h2>${cloned.innerHTML}`;}
   }
   if(isEMD||isPBG){
     /* printHtml uses its own isolated stylesheet, so explicitly include the board styles in the printed document */
     const boardPrintCss=`<style id="v203-security-board-print-css">
     .v199-security-board{display:grid!important;grid-template-columns:minmax(0,1.25fr) minmax(220px,.75fr)!important;gap:10px!important;margin:10px 0!important;break-inside:avoid}
     .v199-security-panel{display:block!important;border:1px solid #aeb9c8!important;border-radius:8px!important;padding:10px!important;margin:0 0 8px!important;break-inside:avoid;background:#fff!important;color:#111!important;min-width:0!important}
     .v199-security-head{display:flex!important;justify-content:space-between!important;gap:8px!important;margin-bottom:8px!important}.v199-security-head h3{font-size:10pt!important;margin:0 0 3px!important}
     .v199-security-sub,.v199-security-note{font-size:8pt!important;color:#444!important}.v199-security-bars{display:grid!important;gap:6px!important}
     .v199-security-barrow,.v200-security-barrow{display:grid!important;grid-template-columns:minmax(95px,130px) minmax(50px,1fr) 28px!important;align-items:center!important;gap:7px!important;width:100%!important;padding:3px 0!important;border:0!important;background:transparent!important;color:#111!important;font-size:8pt!important}
     .v199-security-track{display:block!important;height:9px!important;background:#e5e7eb!important;border-radius:8px!important;overflow:hidden!important;min-width:30px!important}.v199-security-fill{display:block!important;height:100%!important;border-radius:8px!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}
     .v199-security-mini-kpis{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}.v199-security-mini{display:block!important;border:1px solid #cbd5e1!important;padding:8px!important;border-radius:6px!important;background:#f8fafc!important;break-inside:avoid}.v199-security-mini span{display:block!important;font-size:7.5pt!important;color:#444!important}.v199-security-mini strong{display:block!important;font-size:11pt!important;margin-top:3px!important}
     .v199-security-board *{box-sizing:border-box!important;overflow-wrap:anywhere!important}.v199-security-board button{color:#111!important;font:inherit!important}.v199-security-board .badge{display:inline-block!important;border:1px solid #cbd5e1!important;padding:2px 6px!important;border-radius:12px!important;font-size:8pt!important}
     @media print{.v199-security-board{break-inside:avoid!important}.v199-security-panel{break-inside:avoid!important}}
     </style>`;
     content=boardPrintCss+content;
   }
   window.__securityBoardPrintWithCharts=false;
   return originalPrintHtml(content,title);
 };
 document.addEventListener('click',function(e){
   const btn=e.target.closest('#printEMDDashboard,#printPBGDashboard');if(!btn)return;
   window.__securityBoardPrintWithCharts=window.confirm('Include the visual charts in this Dashboard print?\n\nOK = Print with charts\nCancel = Print without charts');
 },true);
})();


(function(){
 if(window.__v214EMDSummaryClicks)return;window.__v214EMDSummaryClicks=true;
 const n=v=>{const x=Number(String(v??'').replace(/,/g,''));return Number.isFinite(x)?x:0};
 const normStatus=b=>typeof emdDisposition==='function'?emdDisposition(b):'';
 document.addEventListener('click',function(e){
   const card=e.target.closest('.security-summary-combined [data-security-summary="emd"]');
   if(!card)return;
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   const filter=card.dataset.securityFilter||'EMD Records';
   const rows=[];
   const scrapped=t=>typeof tenderIsScrapped==='function'?tenderIsScrapped(t):!!t.scrapped;
   const add=(ref,tender,party,amount,status,date,authority)=>rows.push({ref:ref||'—',tender:tender||'—',party:party||'—',amount:n(amount),status:status||'—',date:date||'',authority:authority||''});
   if(filter!=='External / Manual EMD'){
     (typeof tenders!="undefined"?tenders:[]).forEach(t=>(t.bidders||[]).forEach(b=>{
       const d=normStatus(b);const amount=n(b.emdAmount);
       if(!d||amount<=0)return;
       if(filter==='Scrapped Tenders with EMD'&&!scrapped(t))return;
       if(filter==='Released / Refunded'&&d!=='Released / Refunded')return;
       if(filter==='Forfeited'&&d!=='Forfeited')return;
       if(filter==='Encashed / Realised'&&d!=='Encashed / Realised')return;
       if(filter==='Held / Received'&&d!=='Held / Received')return;
       add(t.bidRef||t.tenderNo,t.tenderName,b.name, d==='Encashed / Realised'&&n(b.emdEncashAmount)>0?b.emdEncashAmount:amount,d,d==='Forfeited'?b.emdForfeitureDate:(d==='Encashed / Realised'?b.emdEncashDate:b.emdReleaseDate),d==='Forfeited'?b.emdForfeitureRef:(d==='Encashed / Realised'?b.emdEncashRef:b.emdReleaseRef));
     }));
   }
   if(filter==='External / Manual EMD'||filter==='All Recorded'||filter==='EMD Records'||['Released / Refunded','Forfeited','Encashed / Realised','Held / Received'].includes(filter)){
     (typeof externalEMDRegister!="undefined"?externalEMDRegister:[]).forEach(x=>{
       const raw=String(x.emdStatus||'');
       const d=raw==='Received / Held'?'Held / Received':raw==='Released / Refunded'?'Released / Refunded':raw==='Forfeited'?'Forfeited':raw==='Encashment Realised'?'Encashed / Realised':'';
       if(!d||n(x.emdAmount)<=0)return;
       if(filter!=='External / Manual EMD'&&filter!=='All Recorded'&&filter!=='EMD Records'&&d!==filter)return;
       add(x.gemBidNo||x.tenderNo,x.tenderName||x.description,x.bidderName,d==='Encashed / Realised'&&n(x.emdEncashAmount)>0?x.emdEncashAmount:x.emdAmount,d,d==='Forfeited'?x.emdForfeitureDate:(d==='Encashed / Realised'?x.emdEncashDate:x.emdReleaseDate),d==='Forfeited'?x.emdForfeitureRef:(d==='Encashed / Realised'?x.emdEncashRef:x.emdReleaseRef));
     });
   }
   const total=rows.reduce((a,r)=>a+n(r.amount),0);
   const title=filter==='All Recorded'?'EMD — All Recorded':`EMD — ${filter}`;
   if(typeof securitySummaryModal==='function')securitySummaryModal(title,rows,'Total Amount',total,false);
   else alert(`${title}: ${rows.length} matching record(s)`);
 },true);
})();


(function(){
 if(window.__v207KpiDrilldownInstalled)return;window.__v207KpiDrilldownInstalled=true;
 const esc207=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money207=x=>{try{return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(x)||0)}catch(e){return '₹'+(Number(x)||0)}};
 function rowsFor(label){
  const all=Array.isArray(tenders)?tenders:[];
  const active=all.filter(t=>!tenderIsScrapped(t)&&!t.completed);
  if(label==='Active Tenders')return active;
  if(label==='Active Tender Estimate')return active.filter(t=>num(t.estimateAmount)>0);
  if(label==='All-Tender Historical Estimate')return all.filter(t=>num(t.estimateAmount)>0);
  if(label==='Active Contract Order Value')return active.filter(t=>num(t.stageData?.contract_order?.orderValue)>0);
  return [];
 }
 function openDetails(label){
  const list=rowsFor(label);
  const existing=document.getElementById('v207KpiDetailModal');existing?.remove();
  const tr=list.map(t=>`<tr class="clickable" data-open="${esc207(t.id)}"><td>${esc207(t.tenderName||t.nitNo||'Untitled Tender')}</td><td>${esc207(t.nitNo||t.bidRef||'—')}</td><td>${esc207(STAGES[Number(t.stageIndex)]||'—')}</td><td>${money207(label==='Active Contract Order Value'?t.stageData?.contract_order?.orderValue:t.estimateAmount)}</td></tr>`).join('');
  const modal=document.createElement('div');modal.id='v207KpiDetailModal';modal.className='modal-backdrop';modal.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px';
  modal.innerHTML=`<div role="dialog" aria-modal="true" style="background:var(--card,#fff);color:var(--text,#172033);border-radius:14px;padding:20px;max-width:1000px;width:100%;max-height:85vh;overflow:auto;box-shadow:0 20px 70px #0004"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2 style="margin:0">${esc207(label)} — Details</h2><button type="button" class="btn" data-v207-close>Close</button></div><p class="muted">${list.length} matching tender record(s). Select a row to open its tender record.</p><div class="tablewrap"><table><thead><tr><th>Tender</th><th>Tender / Bid Reference</th><th>Current Stage</th><th>${label.includes('Order Value')?'Contract Order Value':'Estimate'}</th></tr></thead><tbody>${tr||'<tr><td colspan="4">No matching records.</td></tr>'}</tbody></table></div></div>`;
  document.body.appendChild(modal);modal.querySelector('[data-v207-close]').onclick=()=>modal.remove();modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  modal.querySelectorAll('tr[data-open]').forEach(row=>row.addEventListener('click',()=>{const id=row.dataset.open;modal.remove();if(typeof openTender==='function')openTender(id);else {const target=document.querySelector(`[data-open="${CSS.escape(id)}"]`);target?.click()}}));
 }
 document.addEventListener('click',e=>{
  const metric=e.target.closest('.kpirow .metric');if(!metric)return;
  const label=(metric.querySelector('span')?.textContent||metric.textContent||'').trim();
  if(['Active Tenders','Active Tender Estimate','All-Tender Historical Estimate','Active Contract Order Value'].includes(label)){e.preventDefault();openDetails(label)}
 });
 const css=document.createElement('style');css.textContent='.kpirow .metric{cursor:pointer;transition:box-shadow .15s,transform .15s}.kpirow .metric:hover,.kpirow .metric:focus-visible{box-shadow:0 0 0 2px var(--accent,#4777e8);transform:translateY(-1px)}';document.head.appendChild(css);
})();


(function(){
  if(window.__v197IntegratedChartsInstalled)return;window.__v197IntegratedChartsInstalled=true;
  const escV=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const countBy=(arr,fn)=>{const m=new Map();arr.forEach(x=>{const k=fn(x)||'Not specified';m.set(k,(m.get(k)||0)+1)});return [...m.entries()].sort((a,b)=>b[1]-a[1]);};
  function charts(){
    const host=document.getElementById('masterControlCentre');if(!host||!Array.isArray(tenders)||document.getElementById('v197IntegratedCharts'))return;
    const all=tenders.filter(t=>!(typeof tenderIsScrapped==='function'&&tenderIsScrapped(t)));
    const active=all.filter(t=>!t.completed),done=all.filter(t=>!!t.completed);
    // Keep the pipeline in the actual procurement timeline order, not by record count.
    const stageCounts=new Map();
    active.forEach(t=>{const n=Number(t.stageIndex);const idx=Number.isInteger(n)&&n>=0&&n<STAGES.length?n:0;stageCounts.set(idx,(stageCounts.get(idx)||0)+1)});
    const groups=STAGES.map((label,idx)=>[label,stageCounts.get(idx)||0,idx]).filter(x=>x[1]>0);
    const total=Math.max(1,...groups.map(x=>x[1]));
    const statuses=[['Active',active.length,'#3157d5'],['Completed',done.length,'#16845b'],['Scrapped',tenders.filter(t=>typeof tenderIsScrapped==='function'?tenderIsScrapped(t):!!t.scrapped).length,'#c7cedb']];
    const sum=statuses.reduce((a,x)=>a+x[1],0)||1;let offset=0;const circumference=2*Math.PI*48;
    const arcs=statuses.map(x=>{const len=x[1]/sum*circumference;const a=`<circle cx="60" cy="60" r="48" fill="none" stroke="${x[2]}" stroke-width="15" stroke-dasharray="${len} ${circumference-len}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>`;offset+=len;return a}).join('');
    const section=document.createElement('section');section.id='v197IntegratedCharts';section.className='v197-charts';
    section.innerHTML=`<div class="v197-chart-card"><div class="v197-chart-heading"><div><h3>Procurement pipeline</h3><div class="v197-chart-sub">Active tenders by current stage · select a stage to filter the register</div></div><span class="badge blue">${active.length} active</span></div><div class="v197-stage-bars">${groups.map(([label,n,stage])=>`<button class="v197-stage-row" type="button" data-v197-stage="${stage}" title="Show ${n} active tender(s) at ${escV(label)}"><span class="v197-stage-label">${escV(label)}</span><span class="v197-bar-track"><span class="v197-bar" style="display:block;width:${Math.max(2,n/total*100)}%"></span></span><span class="v197-stage-count">${n}</span></button>`).join('')||'<div class="muted">No active tenders to chart.</div>'}</div><div class="v197-chart-foot">Uses current tender stage data; no records are changed by viewing this chart.</div></div><div class="v197-chart-card"><div class="v197-chart-heading"><div><h3>Tender status mix</h3><div class="v197-chart-sub">All recorded tenders, excluding no categories</div></div></div><div class="v197-status-layout"><svg class="v197-donut" viewBox="0 0 120 120" role="img" aria-label="Tender status distribution">${arcs}<text x="60" y="57" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${tenders.length}</text><text x="60" y="72" text-anchor="middle" font-size="8" fill="#77849a">TENDERS</text></svg><div class="v197-legend">${statuses.map(x=>`<div class="v197-legend-row"><span class="v197-dot" style="background:${x[2]}"></span><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div></div><div class="v197-chart-foot">Counts reflect the current saved register, including scrapped tenders.</div></div>`;
    const kpi=host.querySelector('.kpirow');if(kpi)kpi.insertAdjacentElement('afterend',section);else host.appendChild(section);
    section.querySelectorAll('[data-v197-stage]').forEach(btn=>btn.addEventListener('click',()=>{
      const stage=Number(btn.dataset.v197Stage);
      const filter=document.getElementById('stageFilter');
      if(!Number.isInteger(stage)||stage<0||!Array.isArray(STAGES)||stage>=STAGES.length||!filter)return;
      // Filter the actual register and rebuild its rows; the chart is a drill-down control.
      filter.value=String(stage);
      filter.dispatchEvent(new Event('change',{bubbles:true}));
      section.querySelectorAll('[data-v197-stage]').forEach(b=>b.classList.toggle('is-selected',b===btn));
      btn.setAttribute('aria-pressed','true');
      document.getElementById('combinedTenderRegister')?.scrollIntoView({behavior:'smooth',block:'start'});
    }));
  }
  const previous=window.renderDashboard;
  if(typeof previous==='function')window.renderDashboard=function(){previous.apply(this,arguments);requestAnimationFrame(()=>{document.getElementById('v197IntegratedCharts')?.remove();charts();});};
  document.addEventListener('click',e=>{if(e.target.closest('.nav[data-view="dashboard"]'))setTimeout(()=>{document.getElementById('v197IntegratedCharts')?.remove();charts()},30)});
})();


(function(){
 if(window.__v212SecurityChartPopup)return;window.__v212SecurityChartPopup=true;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=x=>{const n=Number(String(x??'').replace(/,/g,''))||0;return '₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});};
 function statusOf(node,kind){
  const get=(sel)=>node.querySelector(sel)?.value||'';
  if(kind==='emd'){
   const st=get('[data-emd="emdStatus"],[data-extemd="emdStatus"]');
   const released=get('[data-emd="emdReleased"]')==='Yes';
   const encashed=get('[data-emd="emdEncashed"]')==='Yes'||st==='Encashed';
   if(st==='Forfeited')return 'Forfeited';
   if(encashed)return 'Encashed / Realised';
   if(['Refunded','Released','Released / Refunded'].includes(st)||released)return 'Released / Refunded';
   if(['Paid','Received','Received / Held','Held / Received'].includes(st))return 'Held / Received';
   return st||node.querySelector('.security-summary-meta .badge')?.textContent?.trim()||'';
  }
  const st=get('[data-pbg="status"],[data-extpbg="status"]')||node.querySelector('.security-summary-meta .badge')?.textContent?.trim()||'';
  if(['Received','Held / Received'].includes(st))return 'Held / Received';
  if(['Released','Released / Returned','Returned'].includes(st))return 'Released / Returned';
  if(['Invoked / Claimed','Claimed / Invoked'].includes(st))return 'Claimed / Invoked';
  return st;
 }
 function validToOf(node,kind){return node.querySelector(kind==='emd'?'[data-emd="validTo"],[data-extemd="validTo"]':'[data-pbg="validTo"],[data-extpbg="validTo"]')?.value||'';}
 function matches(label,node,kind){
  const st=statusOf(node,kind).toLowerCase();
  if(label==='Expired'||label==='Expiring in 30 days'||label==='Valid beyond 30 days'){
   if(kind==='pbg'&&st!=='held / received')return false;
   const v=validToOf(node,kind);if(!v)return false;const d=new Date(v+'T00:00:00');if(Number.isNaN(d.getTime()))return false;const now=new Date();now.setHours(0,0,0,0);const days=Math.ceil((d-now)/86400000);return label==='Expired'?days<0:label==='Expiring in 30 days'?days>=0&&days<=30:days>30;
  }
  const aliases={'Held / Received':['held / received','received','paid','held'],'Released / Refunded':['released / refunded','refunded','released'],'Encashed / Realised':['encashed / realised','encashed','encashment realised'],'Forfeited':['forfeited'],'Pending':['pending'],'Released / Returned':['released / returned','released','returned'],'Claimed / Invoked':['claimed / invoked','invoked / claimed','claim invoked'],'Claim Realised':['claim realised','claim realized'],'Not Required':['not required']};
  return (aliases[label]||[label.toLowerCase()]).some(a=>st.includes(a));
 }
 function openPopup(bar){
  const kind=bar.closest('#v199-emd-board')?'emd':'pbg';const label=bar.dataset.v200Filter;
  let records=[];
  if(kind==='emd'){
   document.querySelectorAll('#emdRegister .security-bidder-block').forEach(node=>{if(matches(label,node,'emd'))records.push({node,card:node.closest('details.security-accordion'),kind:'emd'})});
   document.querySelectorAll('#emdExternalRegister details.security-accordion').forEach(card=>{const node=card.querySelector('.security-record')||card;if(matches(label,node,'emd'))records.push({node,card,kind:'emd'})});
  }else{
   ['#pbgRegister details.security-accordion','#pbgExternalRegister details.security-accordion'].forEach(sel=>document.querySelectorAll(sel).forEach(card=>{if(matches(label,card,'pbg'))records.push({node:card,card,kind:'pbg'})}));
  }
  document.getElementById('v212ChartDetailsModal')?.remove();
  const rows=records.map((r,i)=>{
   const {node,card}=r;const title=kind==='emd'&&node.classList.contains('security-bidder-block')?((node.querySelector('.security-bidder-name')?.textContent||'Bidder').replace(/^Bidder:\s*/,'')):card?.querySelector('.security-record-title')?.textContent?.trim()||card?.querySelector('summary')?.innerText?.trim().split('\n')[0]||'Register record';
   const sub=kind==='emd'&&node.classList.contains('security-bidder-block')?(card?.querySelector('.security-record-title')?.textContent?.trim()||'Tender-linked EMD'):card?.querySelector('.security-record-sub')?.textContent?.trim()||'';
   const amt=node.querySelector('[data-emd="emdAmount"],[data-extemd="emdAmount"],[data-pbg="pbgAmount"],[data-extpbg="pbgAmount"]')?.value||'';
   const expiry=validToOf(node,kind);
   const expiryDisplay=/^\d{4}-\d{2}-\d{2}$/.test(expiry)?expiry.slice(8,10)+'-'+expiry.slice(5,7)+'-'+expiry.slice(0,4):(expiry||'—');
   return `<tr><td>${i+1}</td><td><b>${esc(title)}</b><div class="v212-sub">${esc(sub)}</div></td><td>${esc(statusOf(node,kind)||label)}</td><td>${esc(expiryDisplay)}</td><td>${amt!==''?money(amt):'—'}</td><td><button type="button" class="btn primary" data-v212-open="${i}">Open record</button></td></tr>`;
  }).join('');
  const modal=document.createElement('div');modal.id='v212ChartDetailsModal';modal.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.58);z-index:100000;display:flex;align-items:center;justify-content:center;padding:18px';
  modal.innerHTML=`<section style="background:var(--card,#fff);color:var(--text,#172033);width:min(1000px,96vw);max-height:86vh;overflow:auto;border-radius:14px;box-shadow:0 24px 70px #0004;padding:18px"><header style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div><h2 style="margin:0 0 5px">${esc(kind.toUpperCase())} — ${esc(label)}</h2><div>${records.length} matching record(s)</div></div><button type="button" class="btn" data-v212-close>Close</button></header><div style="overflow:auto;margin-top:14px"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left;padding:9px;border-bottom:1px solid #cbd5e1">#</th><th style="text-align:left;padding:9px;border-bottom:1px solid #cbd5e1">Record</th><th style="text-align:left;padding:9px;border-bottom:1px solid #cbd5e1">Status</th><th style="text-align:left;padding:9px;border-bottom:1px solid #cbd5e1">Expiry / Valid To</th><th style="text-align:left;padding:9px;border-bottom:1px solid #cbd5e1">Amount</th><th style="padding:9px;border-bottom:1px solid #cbd5e1">Action</th></tr></thead><tbody>${rows||'<tr><td colspan="6" style="padding:18px;text-align:center">No matching records were found for this status.</td></tr>'}</tbody></table></div><p style="font-size:12px;color:#64748b;margin-bottom:0">Open record expands and highlights the exact EMD bidder entry or PBG record.</p></section>`;
  document.body.appendChild(modal);
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-v212-close]')){modal.remove();return;}const btn=e.target.closest('[data-v212-open]');if(!btn)return;const r=records[Number(btn.dataset.v212Open)];modal.remove();if(!r)return;if(r.card){r.card.style.display='';r.card.open=true;r.card.scrollIntoView({behavior:'smooth',block:'center'});}r.node.style.outline='3px solid #2563eb';r.node.style.outlineOffset='2px';r.node.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>r.node.style.outline='',3500);});
 }
 document.addEventListener('click',function(e){const bar=e.target.closest('[data-v200-filter]');if(!bar)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();openPopup(bar);},true);
 const css=document.createElement('style');css.textContent='#v212ChartDetailsModal table td{padding:9px;border-bottom:1px solid #e2e8f0;vertical-align:top}#v212ChartDetailsModal th{background:#f1f5f9;color:#172033}.v212-sub{font-size:12px;color:#64748b;margin-top:3px}#v212ChartDetailsModal .btn{white-space:nowrap}';document.head.appendChild(css);
})();


(function(){
  if(window.__v215OptionalDuesPrintInstalled) return;
  window.__v215OptionalDuesPrintInstalled=true;
  const esc215=(v)=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const cash215=(v)=>{try{return typeof money==='function'?money(Number(v)||0):'₹'+(Number(v)||0).toLocaleString('en-IN');}catch(_){return '₹'+(Number(v)||0).toLocaleString('en-IN');}};
  function dueRows215(kind){
    const out=[];
    if(kind==='emd'){
      const ns=(Array.isArray(window.emdReleaseNotifications))?window.emdReleaseNotifications:((typeof emdReleaseNotifications!=='undefined' && Array.isArray(emdReleaseNotifications))?emdReleaseNotifications:[]);
      ns.forEach(n=>out.push({
        ref:(n.t&&(n.t.bidRef||n.t.tenderNo))||'—',
        tender:(n.t&&n.t.tenderName)||'Tender',
        party:(n.b&&n.b.name)||'—',
        amount:n.b&&n.b.emdAmount,
        status:(n.b&&(n.b.emdStatus||n.b.emdReleased))||'Pending release',
        reason:n.reason||n.title||'EMD action pending'
      }));
    } else {
      const seen=new Set();
      const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
      const dayDiff=(date)=>{const v=String(date||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;const a=new Date(todayISO()+'T00:00:00'),b=new Date(v+'T00:00:00');if(Number.isNaN(b.getTime()))return null;return Math.floor((b-a)/86400000)};
      const isReleased=(p)=>String(p?.released||'').toLowerCase()==='yes'||/released|returned|claimed|invoked|realised|realized/i.test(String(p?.status||''));
      const isNotRequired=(p)=>String(p?.required||p?.pbgRequired||'').toLowerCase()==='no'||String(p?.status||'').toLowerCase()==='not required';
      const isReceived=(p)=>String(p?.paid||'').toLowerCase()==='yes'||/^(received|paid|paid \/ received|held \/ received)$/i.test(String(p?.status||''));
      const add=(key,row)=>{if(seen.has(key))return;seen.add(key);out.push(row)};
      const ts=(typeof tenders!=='undefined'&&Array.isArray(tenders))?tenders:[];
      ts.forEach(t=>{
        const co=t.stageData&&t.stageData.contract_order||{},p=t.stageData&&t.stageData.pbg_payment||{};
        const scrapped=!!t.scrapped||/scrapped/i.test(String(t.currentStatus||''));
        const finalized=!!(String(co.orderRef||'').trim()||String(co.orderDate||'').trim());
        if(scrapped||!finalized||isNotRequired(p))return;
        const status=String(p.status||'').trim();
        const pending=!isReceived(p)&&!isReleased(p);
        const expiryDiff=dayDiff(p.validTo);
        const expiryAction=expiryDiff!==null&&expiryDiff<=30&&!isReleased(p);
        if(!pending&&!expiryAction)return;
        const reasons=[];
        if(pending)reasons.push('PBG submission/receipt pending after Contract Order'+(p.dueDate?` (due ${p.dueDate})`:''));
        if(expiryAction)reasons.push(expiryDiff<0?`PBG expired on ${p.validTo}; review release/extension action`:expiryDiff===0?`PBG expires today (${p.validTo})`: `PBG expires on ${p.validTo} (${expiryDiff} days remaining)`);
        add('t:'+t.id,{ref:t.bidRef||t.tenderNo||co.orderRef||'—',tender:t.tenderName||'Tender',party:co.l1Bidder||'—',amount:p.pbgAmount||co.orderValue,status:status||(pending?'Submission pending':'Held / Received'),reason:reasons.join('; ')});
      });
      const ext=(typeof externalPBGRegister!=='undefined'&&Array.isArray(externalPBGRegister))?externalPBGRegister:[];
      ext.forEach(x=>{
        const status=String(x.status||'').trim(),released=/released|returned|claimed|invoked|realised|realized/i.test(status)||String(x.released||'').toLowerCase()==='yes';
        if(released)return;
        const expiryDiff=dayDiff(x.validTo);
        const pending=/pending|not received|awaiting/i.test(status);
        const expiryAction=expiryDiff!==null&&expiryDiff<=30;
        if(!pending&&!expiryAction)return;
        const reasons=[];
        if(pending)reasons.push('External/manual PBG is recorded as pending');
        if(expiryAction)reasons.push(expiryDiff<0?`PBG expired on ${x.validTo}; review release/extension action`:expiryDiff===0?`PBG expires today (${x.validTo})`:`PBG expires on ${x.validTo} (${expiryDiff} days remaining)`);
        add('x:'+x.id,{ref:x.reference||x.refNo||x.contractOrderRef||x.tenderNo||'—',tender:x.tenderName||x.itemName||'External / Manual PBG',party:x.contractorName||x.beneficiary||x.supplier||'—',amount:x.pbgAmount,status:status||'Held / Received',reason:reasons.join('; ')});
      });
    }
    return out;
  }
  function duesHtml215(kind){
    const rows=dueRows215(kind);
    const title=kind==='emd'?'EMD dues / release actions':'PBG dues / submission and expiry actions';
    const body=rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc215(r.ref)}</td><td>${esc215(r.tender)}</td><td>${esc215(r.party)}</td><td>${esc215(r.status)}</td><td>${esc215(cash215(r.amount))}</td><td>${esc215(r.reason)}</td></tr>`).join('');
    return `<section class="v215-dues-print" style="margin-top:18px;break-inside:auto;page-break-inside:auto"><h2 style="font-size:14pt;border-bottom:1px solid #64748b;padding-bottom:5px">${title}</h2><p>Included separately at print time • Printed ${esc215(new Date().toLocaleString('en-IN'))} • ${rows.length} record(s)</p><table style="width:100%;border-collapse:collapse;font-size:8.5pt"><thead><tr>${['#','Reference','Tender / Item','Bidder / Party','Status','Amount','Action due'].map(x=>`<th style="border:1px solid #9ca3af;background:#e2e8f0;padding:5px;text-align:left">${x}</th>`).join('')}</tr></thead><tbody>${body||'<tr><td colspan="7" style="border:1px solid #9ca3af;padding:8px">No outstanding dues or release/expiry actions identified.</td></tr>'}</tbody></table></section>`;
  }
  if(typeof printHtml==='function'){
    const prior=printHtml;
    printHtml=function(content,title){
      const t=String(title||'');
      const emd=/EMD/i.test(t) && !/Pending EMD Release \/ Disposition/i.test(t);
      const pbg=/PBG/i.test(t) && !/Pending PBG Release \/ Disposition/i.test(t);
      if(emd||pbg){
        const include=window.confirm(`Include ${emd?'EMD':'PBG'} dues/actions as a separate section in this print?\n\nOK = Include dues\nCancel = Print main report only`);
        if(include) content+=duesHtml215(emd?'emd':'pbg');
      }
      return prior.call(this,content,title);
    };
  }
})();


(function(){
  if(window.__v237SecuritySummaryDetailsInstalled)return;
  window.__v237SecuritySummaryDetailsInstalled=true;
  const n=v=>{const x=Number(String(v??'').replace(/,/g,''));return Number.isFinite(x)?x:0};
  const norm=x=>String(x??'').trim().toLowerCase();
  const moneyStatus=(v)=>typeof money==='function'?money(v):'₹'+n(v).toLocaleString('en-IN');
  function emdRows(){
    const rows=[];
    (Array.isArray(tenders)?tenders:[]).forEach(t=>(Array.isArray(t.bidders)?t.bidders:[]).forEach(b=>{
      const d=typeof emdDisposition==='function'?emdDisposition(b):'';
      if(!d||n(b.emdAmount)<=0)return;
      rows.push({ref:t.bidRef||t.tenderNo||'—',tender:t.tenderName||'—',party:b.name||'—',
        amount:d==='Encashed / Realised'&&n(b.emdEncashAmount)>0?n(b.emdEncashAmount):n(b.emdAmount),
        status:d,date:d==='Forfeited'?b.emdForfeitureDate:(d==='Encashed / Realised'?b.emdEncashDate:b.emdReleaseDate),
        authority:d==='Forfeited'?b.emdForfeitureRef:(d==='Encashed / Realised'?b.emdEncashRef:b.emdReleaseRef)});
    }));
    (Array.isArray(externalEMDRegister)?externalEMDRegister:[]).forEach(x=>{
      const raw=String(x.emdStatus||'Received / Held');
      const d=['Paid','Received','Received / Held','Held / Received'].includes(raw)?'Held / Received':
        ['Refunded','Released','Released / Refunded'].includes(raw)?'Released / Refunded':
        raw==='Forfeited'?'Forfeited':['Encashment Realised','Encashed'].includes(raw)?'Encashed / Realised':'';
      if(!d||n(x.emdAmount)<=0)return;
      rows.push({ref:x.gemBidNo||x.tenderNo||'—',tender:x.tenderName||x.description||'—',party:x.bidderName||'—',
        amount:d==='Encashed / Realised'&&n(x.emdEncashAmount)>0?n(x.emdEncashAmount):n(x.emdAmount),status:d,
        date:d==='Forfeited'?x.emdForfeitureDate:(d==='Encashed / Realised'?x.emdEncashDate:x.emdReleaseDate),
        authority:d==='Forfeited'?x.emdForfeitureRef:(d==='Encashed / Realised'?x.emdEncashRef:x.emdReleaseRef)});
    });
    return rows;
  }
  function pbgRows(){
    const rows=[];
    (Array.isArray(tenders)?tenders:[]).filter(t=>typeof pbgIsFinalized==='function'?pbgIsFinalized(t):false).forEach(t=>{
      const co=t.stageData?.contract_order||{},p=t.stageData?.pbg_payment||{};
      if(String(p.status||'')==='Not Required')return;
      const status=typeof pbgDisposition==='function'?pbgDisposition(p):(p.status||'Pending');
      const amount=typeof pbgBaseAmount==='function'?pbgBaseAmount({t,co,p}):n(p.pbgAmount);
      if(!(amount>0)&&!['Pending','Not Required'].includes(status))return;
      rows.push({ref:co.orderRef||t.bidRef||t.tenderNo||'—',tender:t.tenderName||'—',party:co.l1Bidder||'—',amount,
        status:status||'Pending',date:p.validTo||p.receivedDate||p.dueDate||'',authority:p.pbgNo||co.orderRef||''});
    });
    (Array.isArray(externalPBGRegister)?externalPBGRegister:[]).forEach(x=>{
      const raw=String(x.status||'Received');
      const status=['Received','Paid / Received','Held / Received'].includes(raw)?'Held / Received':
        ['Released','Released / Returned'].includes(raw)?'Released / Returned':
        ['Claim Invoked','Invoked / Claimed','Claimed / Invoked'].includes(raw)?'Claimed / Invoked':raw;
      rows.push({ref:x.contractOrderRef||x.tenderNo||'—',tender:x.tenderName||x.description||'—',party:x.contractorName||'—',
        amount:n(x.claimRealisationAmount)>0&&status==='Claim Realised'?n(x.claimRealisationAmount):n(x.pbgAmount),status,
        date:x.validTo||x.receivedDate||'',authority:x.pbgNo||x.sourceReference||''});
    });
    return rows;
  }
  function openRows(title,rows){
    const total=rows.reduce((a,r)=>a+n(r.amount),0);
    if(typeof securitySummaryModal==='function')securitySummaryModal(title,rows,'Total Amount',total,false);
    else alert(title+': '+rows.length+' record(s), '+moneyStatus(total));
  }
  function statusFilter(e){
    const bar=e.target.closest('.v199-security-board [data-v200-filter]');
    if(!bar)return false;
    const kind=bar.closest('#v199-emd-board')?'emd':'pbg';
    const label=bar.dataset.v200Filter||'';
    const all=kind==='emd'?emdRows():pbgRows();
    const matches=all.filter(r=>norm(r.status)===norm(label) ||
      (label==='Held / Received'&&['received','paid / received','received / held'].includes(norm(r.status))) ||
      (label==='Released / Refunded'&&['refunded','released'].includes(norm(r.status))) ||
      (label==='Released / Returned'&&['released / refunded','refunded'].includes(norm(r.status))) ||
      (label==='Claimed / Invoked'&&['claim invoked','invoked / claimed'].includes(norm(r.status))));
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    openRows((kind==='emd'?'EMD':'PBG')+' — '+label,matches);
    return true;
  }
  document.addEventListener('click',function(e){
    if(statusFilter(e))return;
    const mini=e.target.closest('.v199-security-mini');
    if(!mini)return;
    const board=mini.closest('#v199-emd-board,#v199-pbg-board');
    if(!board)return;
    const kind=board.id.includes('emd')?'emd':'pbg';
    const label=mini.querySelector('span')?.textContent?.trim()||'';
    const all=kind==='emd'?emdRows():pbgRows();
    let rows=all,title=(kind==='emd'?'EMD':'PBG')+' — '+label;
    if(label==='External / manual'){
      rows=kind==='emd'?(Array.isArray(externalEMDRegister)?externalEMDRegister:[]).map(x=>({ref:x.gemBidNo||x.tenderNo||'—',tender:x.tenderName||x.description||'—',party:x.bidderName||'—',amount:n(x.emdAmount),status:x.emdStatus||'—',date:x.emdDate||'',authority:x.sourceReference||x.emdReceiptNo||''})):
        (Array.isArray(externalPBGRegister)?externalPBGRegister:[]).map(x=>({ref:x.contractOrderRef||x.tenderNo||'—',tender:x.tenderName||x.description||'—',party:x.contractorName||'—',amount:n(x.pbgAmount),status:x.status||'—',date:x.validTo||x.receivedDate||'',authority:x.pbgNo||x.sourceReference||''}));
    } else if(label==='Status categories'){
      const grouped=new Map();all.forEach(r=>{const k=r.status||'Not specified';const cur=grouped.get(k)||{ref:'—',tender:k,party:'Status summary',amount:0,status:k,date:'',authority:''};cur.amount+=n(r.amount);cur.ref=String(all.filter(x=>x.status===k).length)+' record(s)';grouped.set(k,cur)});rows=[...grouped.values()];
    }
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    openRows(title,rows);
  },true);
  const css=document.createElement('style');
  css.textContent='.v199-security-barrow,.v199-security-mini{cursor:pointer}.v199-security-barrow:focus-visible,.v199-security-mini:focus-visible{outline:2px solid #2563eb;outline-offset:2px}.v199-security-mini:hover{box-shadow:0 0 0 2px #bfdbfe}';
  document.head.appendChild(css);
})();


(function(){
  if(window.__v238SecurityFiltersInstalled)return;
  window.__v238SecurityFiltersInstalled=true;
  const norm=v=>String(v??"").trim().toLowerCase();
  const get=id=>document.getElementById(id);
  function apply(kind){
    const emd=kind==="emd", prefix=emd?"emd":"pbg";
    const q=norm(get(prefix+"Search")?.value), status=norm(get(prefix+"StatusFilter")?.value),
      project=norm(get(prefix+"ProjectFilter")?.value), mode=norm(get("pbgModeFilter")?.value);
    const roots=emd?["emdRegister","emdExternalRegister"]:["pbgRegister","pbgExternalRegister"];
    let visibleCount=0;
    const statusMatches=(raw,disp,rawReleased,rawEncashed,scrapped)=>{
      const st=norm(raw), d=norm(disp);
      if(!status)return true;
      if(status==="scrapped tender")return !!scrapped && (d==="held / received" || (!d && ["paid","received","held / received","received / held"].includes(st)));
      if(status==="held / received")return ["held / received","received / held","paid","received","submitted","received and held"].includes(d)||["held / received","received / held","paid","received","submitted","received and held"].includes(st);
      if(status==="released / refunded")return ["released / refunded","refunded","released"].includes(d)||["released / refunded","refunded","released"].includes(st);
      if(status==="encashed / realised")return ["encashed / realised","encashed","encashment realised"].includes(d)||["encashed / realised","encashed","encashment realised"].includes(st);
      if(status==="forfeited")return d==="forfeited"||st==="forfeited";
      if(status==="pending")return ["pending","awaiting","not received"].includes(st)||(!st&&d==="pending");
      if(status==="released / returned")return ["released / returned","released","returned"].includes(st)||["released / returned","released","returned"].includes(d);
      if(status==="claimed / invoked")return ["claimed / invoked","claim invoked","invoked / claimed"].includes(st)||["claimed / invoked","claim invoked","invoked / claimed"].includes(d);
      if(status==="claim realised")return ["claim realised","realised"].includes(st)||["claim realised","realised"].includes(d);
      if(status==="not required")return st==="not required"||d==="not required";
      return d===status||st===status||st.includes(status)||d.includes(status);
    };
    roots.forEach(id=>{
      const root=get(id); if(!root)return;
      root.querySelectorAll("details.security-accordion").forEach(card=>{
        const isExternal=card.hasAttribute("data-ext-emd-id")||card.hasAttribute("data-ext-pbg-id")||id.includes("External");
        const tid=card.getAttribute("data-tid")||card.querySelector("[data-tid]")?.getAttribute("data-tid");
        const t=Array.isArray(tenders)?tenders.find(x=>String(x.id)===String(tid)):null;
        const extId=emd?card.getAttribute("data-ext-emd-id"):card.getAttribute("data-ext-pbg-id");
        const externalRecord=emd
          ?(Array.isArray(externalEMDRegister)?externalEMDRegister.find(x=>String(x.id)===String(extId)):null)
          :(Array.isArray(externalPBGRegister)?externalPBGRegister.find(x=>String(x.id)===String(extId)):null);
        const projectName=String((isExternal?externalRecord?.projectName:t?.projectName)||"").trim();
        const groupBlocks=emd&&!isExternal?[...card.querySelectorAll(".security-bidder-block")]:[];
        let statusMatch=true;
        if(emd&&groupBlocks.length){
          let matching=0;
          groupBlocks.forEach(block=>{
            const bid=block.getAttribute("data-bid");
            const b=t&&(t.bidders||[]).find(x=>String(x.id)===String(bid));
            const disp=b&&typeof emdDisposition==="function"?emdDisposition(b):(block.querySelector('[data-emd="emdStatus"]')?.value||"");
            const raw=b?.emdStatus||block.querySelector('[data-emd="emdStatus"]')?.value||"";
            const matches=statusMatches(raw,disp,b?.emdReleased,b?.emdEncashed,!!t?.scrapped);
            block.style.display=matches?"":"none";
            if(matches)matching++;
          });
          statusMatch=matching>0;
          const all=groupBlocks.length, shown=groupBlocks.filter(b=>b.style.display!=="none").length;
          const summary=card.querySelector(".security-record-sub");
          if(summary&&status){summary.dataset.filterOriginal ||= summary.textContent; summary.textContent=summary.dataset.filterOriginal+" · "+shown+" matching bidder record(s)";}
          else if(summary&&summary.dataset.filterOriginal){summary.textContent=summary.dataset.filterOriginal;delete summary.dataset.filterOriginal;}
        } else if(emd&&isExternal){
          const raw=externalRecord?.emdStatus||card.querySelector(".security-summary-meta .badge")?.textContent||"";
          const d=raw==="Paid"||raw==="Received"?"Held / Received":raw;
          statusMatch=statusMatches(raw,d,"No","No",false);
        } else if(!emd){
          const p=card.querySelector('[data-pbg="status"]');
          const raw=p?.value||card.querySelector(".security-summary-meta .badge")?.textContent||"";
          const isNotReq=norm(raw)==="not required";
          const disp=["paid","received","paid / received","held / received"].includes(norm(raw))?"Held / Received":raw;
          statusMatch=statusMatches(raw,disp,"No","No",false);
          if(status && isNotReq && status!=="not required")statusMatch=false;
        }
        const txt=norm(card.innerText);
        const queryMatch=!q||txt.includes(q);
        // Project filtering is an exact source-field match, not a substring
        // search against all card text (e.g. Site 1 must not include Site 10).
        const projectMatch=!project||norm(projectName)===project;
        let modeMatch=true;
        if(!emd&&mode){
          const input=card.querySelector('[data-pbg="submissionMode"],[data-extpbg="submissionMode"]');
          const val=norm(input?.value||card.querySelector(".pbg-mode-badge")?.textContent||"");
          modeMatch=mode==="__blank"?!val:val===mode;
        }
        const show=queryMatch&&projectMatch&&statusMatch&&modeMatch;
        card.style.display=show?"":"none";
        if(show)visibleCount++;
      });
    });
    let count=get(prefix+"FilterCount");
    if(!count){
      const bar=get(prefix+"Search")?.closest(".dedicated-filterbar");
      if(bar){count=document.createElement("span");count.id=prefix+"FilterCount";count.className="muted";count.style.alignSelf="center";bar.appendChild(count);}
    }
    if(count)count.textContent=`${visibleCount} matching record group(s)`;
  }
  function printFiltered(kind){
    const emd=kind==="emd",prefix=emd?"emd":"pbg";
    const roots=emd?["emdRegister","emdExternalRegister"]:["pbgRegister","pbgExternalRegister"];
    const cards=roots.flatMap(id=>get(id)?[...get(id).querySelectorAll("details.security-accordion")].filter(x=>x.style.display!=="none").map(x=>{const c=x.cloneNode(true);c.open=true;c.style.display="";c.querySelectorAll(".security-bidder-block[style*=\"display: none\"]").forEach(el=>el.remove());c.querySelectorAll("input,select,textarea,button").forEach(el=>{const v=el.value??el.innerText??"";const span=document.createElement("span");span.textContent=v;el.replaceWith(span)});return c.outerHTML;}):[]);
    if(!cards.length){alert("No records match the current filters. Nothing to print.");return;}
    const title=emd?"Filtered EMD Register":"Filtered PBG Register";
    const w=window.open("","_blank");
    if(!w){alert("The browser blocked the print window. Allow pop-ups for this local Tender Register file and try again.");return;}
    w.document.open();w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>
      body{font:12px Arial,sans-serif;color:#172033;margin:18px}h1{font-size:20px;margin:0 0 4px}p{color:#526176;margin:0 0 16px}.security-accordion,details{display:block!important;border:1px solid #bccbd8;border-radius:6px;margin:0 0 10px;padding:8px;break-inside:avoid}.security-accordion summary{font-weight:bold;display:block!important}.security-accordion summary::-webkit-details-marker{display:none}.security-accordion .security-accordion-body{display:block!important}.security-record{border-top:1px solid #ddd;padding:8px 0}.security-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.security-field{border:1px solid #e1e6eb;padding:5px;overflow-wrap:anywhere}.security-field label,.security-field .label{display:block;font-size:10px;color:#526176}.security-field input,.security-field select,.security-field textarea{border:0;background:transparent;width:100%;font:inherit;padding:2px}.security-record-foot,.btn{display:none!important}@page{size:A4;margin:12mm}</style></head><body><h1>${title}</h1><p>Printed ${new Date().toLocaleString()} · Filtered records only · ${cards.length} matching group(s)</p>${cards.join("")}<script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close();
  }
  document.addEventListener("click",function(e){
    const metric=e.target.closest('[data-security-summary="emd"][data-security-filter="Scrapped Tenders with EMD"]');
    if(!metric)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    const rows=[];
    (Array.isArray(tenders)?tenders:[]).filter(t=>t.scrapped).forEach(t=>(Array.isArray(t.bidders)?t.bidders:[]).forEach(b=>{
      if(!(Number(b.emdAmount)>0))return;
      const disp=typeof emdDisposition==="function"?emdDisposition(b):String(b.emdStatus||"");
      const held=disp==="Held / Received" &&
        String(b.emdReleased||"No").toLowerCase()!=="yes" &&
        String(b.emdEncashed||"No").toLowerCase()!=="yes";
      if(!held)return;
      rows.push({ref:t.bidRef||t.tenderNo||"—",party:b.name||"—",tender:t.tenderName||"—",
        amount:Number(b.emdAmount)||0,status:"Held / Received",
        date:b.emdDate||"",authority:b.emdReceiptNo||b.emdSlipWithWhom||"—"});
    }));
    if(typeof securitySummaryModal==="function")
      securitySummaryModal("Scrapped Tenders — EMD Still Held (Forfeited / Refunded / Encashed Excluded)",rows,"Pending EMD Amount",rows.reduce((a,r)=>a+r.amount,0),false);
    else alert("Scrapped tenders with EMD still held: "+rows.length+" record(s).");
  },true);
  document.addEventListener("input",e=>{if(e.target?.id==="emdSearch")apply("emd");if(e.target?.id==="pbgSearch")apply("pbg");});
  document.addEventListener("change",e=>{
    if(["emdStatusFilter","emdProjectFilter","emdSort"].includes(e.target?.id))apply("emd");
    if(["pbgStatusFilter","pbgProjectFilter","pbgModeFilter","pbgSort"].includes(e.target?.id))apply("pbg");
  });
  document.addEventListener("click",e=>{
    if(e.target.closest("#printFilteredEMD")){e.preventDefault();printFiltered("emd");}
    if(e.target.closest("#printFilteredPBG")){e.preventDefault();printFiltered("pbg");}
  });
  document.addEventListener("click",e=>{
    if(e.target.closest('[data-view="emd"]'))setTimeout(()=>apply("emd"),80);
    if(e.target.closest('[data-view="pbg"]'))setTimeout(()=>apply("pbg"),80);
  });
  // Filter controls should apply after each render when the section is opened.
  const originalRender=window.render;
  if(typeof originalRender==="function"){
    window.render=function(){originalRender.apply(this,arguments);setTimeout(()=>{if(document.getElementById("emdRegister"))apply("emd");if(document.getElementById("pbgRegister"))apply("pbg");},0);};
  }
})();


// Register only when served from a secure origin (Cloudflare HTTPS).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js', {scope: './'})
      .catch(err => console.warn('Tender Register offline setup failed:', err));
  });
}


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


(function(){
 'use strict';
 const escPI=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const numPI=v=>{const n=Number(String(v??'').replace(/[₹,\s]/g,''));return Number.isFinite(n)?n:0};
 const datePI=v=>{if(!v)return null;const s=String(v).trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3]);m=s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(m)return new Date(+m[3],+m[2]-1,+m[1]);const d=new Date(s);return Number.isNaN(d.getTime())?null:new Date(d.getFullYear(),d.getMonth(),d.getDate())};
 const fmtPI=d=>d?d.toLocaleDateString('en-GB'):'—';
 const fyPI=d=>{if(!d)return 'Undated';const y=d.getFullYear(),m=d.getMonth();return m>=3?`FY ${y}-${String(y+1).slice(-2)}`:`FY ${y-1}-${String(y).slice(-2)}`};
 const moneyPI=n=>'₹'+(Number(n)||0).toLocaleString('en-IN',{maximumFractionDigits:0});
 const moneyCompactPI=n=>{n=Number(n)||0;const a=Math.abs(n);if(a>=1e7)return '₹'+(n/1e7).toLocaleString('en-IN',{maximumFractionDigits:2})+' Cr';if(a>=1e5)return '₹'+(n/1e5).toLocaleString('en-IN',{maximumFractionDigits:2})+' L';return moneyPI(n)};
 const tendersPI=()=>Array.isArray(window.tenders)?window.tenders:(typeof tenders!=='undefined'?tenders:[]);
 const openPI=id=>{try{selectedId=id;if(typeof openTender==='function'){openTender();return;}view='dashboard';render()}catch(e){console.warn('Open tender failed',e)}};
 function buildPI(){
  const ts=tendersPI();const active=ts.filter(t=>!t.scrapped&&!t.completed&&!/scrapped/i.test(String(t.currentStatus||'')));const completed=ts.filter(t=>!!t.completed&&!t.scrapped);const scrapped=ts.filter(t=>!!t.scrapped||/scrapped/i.test(String(t.currentStatus||'')));
  const orders=[];const vendors=new Map();const alerts=[];let totalEstimate=0,awardedValue=0,emdHeld=0,pbgExposure=0,bidderCount=0;
  const today=new Date();today.setHours(0,0,0,0);const soon=new Date(today);soon.setDate(soon.getDate()+30);
  ts.forEach(t=>{
   if(!t.scrapped)totalEstimate+=numPI(t.estimateAmount);
   (t.bidders||[]).forEach(b=>{bidderCount++;const name=String(b.name||'').trim();if(!name)return;let v=vendors.get(name.toLowerCase());if(!v){v={name,participations:0,selected:0,qualified:0,quoted:0,quoteTotal:0,records:[]};vendors.set(name.toLowerCase(),v)}v.participations++;v.records.push({t,detail:`Bidder participation · ${t.bidRef||t.currentStatus||'Tender record'}`});if(String(b.selected||'').toLowerCase()==='yes')v.selected++;if(/qualified/i.test(String(b.qualification||b.technicalQualification||'')))v.qualified++;const q=numPI(b.priceQuoted);if(q>0){v.quoted++;v.quoteTotal+=q}if(numPI(b.emdAmount)>0&&['paid','received','submitted','held / received','received / held'].includes(String(b.emdStatus||'').toLowerCase())&&String(b.emdReleased||'no').toLowerCase()!=='yes'&&!/forfeit|encash|refund|release/i.test(String(b.emdStatus||'')))emdHeld+=numPI(b.emdAmount)});
   const base=t.itemWiseOrders||[];const list=base.length?base:[];
   list.forEach((it,i)=>{const val=numPI(it.orderValue);if(val>0)awardedValue+=val;const due=datePI(it.deliveryExpectedDate);const done=/delivered|completed|received|installed/i.test(String(it.deliveryStatus||it.orderStatus||''));orders.push({t,it,i,val,due,done});if(due&&!done&&due<today)alerts.push({level:'high',type:'Overdue delivery',t,detail:`${it.itemName||it.itemNo||'Item'} · due ${fmtPI(due)}`});else if(due&&!done&&due<=soon)alerts.push({level:'medium',type:'Delivery due soon',t,detail:`${it.itemName||it.itemNo||'Item'} · due ${fmtPI(due)}`});const exp=datePI(it.pbgValidTo);if(exp&&exp<=soon&&exp>=today)alerts.push({level:'medium',type:'PBG expiry within 30 days',t,detail:`${it.itemName||it.itemNo||'Item'} · valid to ${fmtPI(exp)}`});});
   const co=t.stageData?.contract_order||{};if(!list.length&&numPI(co.orderValue)>0)awardedValue+=numPI(co.orderValue);
   const pbg=(t.externalPBGRecords||[]);pbg.forEach(x=>{const exp=datePI(x.validTo||x.pbgValidTo);if(numPI(x.pbgAmount||x.amount)>0&&String(x.released||'').toLowerCase()!=='yes'&&!/released|returned|cancelled/i.test(String(x.status||'')))pbgExposure+=numPI(x.pbgAmount||x.amount);if(exp&&exp<=soon&&exp>=today)alerts.push({level:'medium',type:'External PBG expiry within 30 days',t,detail:`${x.partyName||x.party||'Party'} · ${fmtPI(exp)}`})});
   (t.bidders||[]).forEach(b=>{const st=String(b.emdStatus||'').toLowerCase();if(numPI(b.emdAmount)>0&&['paid','received','submitted','held / received','received / held'].includes(st)&&String(b.emdReleased||'no').toLowerCase()!=='yes'&&!/forfeit|encash|refund|release/.test(st)){} });
   if(!t.projectName&&!t.projectSite)alerts.push({level:'low',type:'Missing project/site',t,detail:'Project or site is not recorded'});
   if(!t.tenderName)alerts.push({level:'high',type:'Missing tender name',t,detail:'Tender title is blank'});
  });
  const externalPBG=Array.isArray(window.externalPBGRegister)?window.externalPBGRegister:(typeof externalPBGRegister!=='undefined'?externalPBGRegister:[]);externalPBG.forEach(x=>{const exp=datePI(x.validTo||x.pbgValidTo);if(numPI(x.pbgAmount||x.amount)>0&&String(x.released||'').toLowerCase()!=='yes'&&!/released|returned|cancelled/i.test(String(x.status||'')))pbgExposure+=numPI(x.pbgAmount||x.amount);if(exp&&exp<=soon&&exp>=today)alerts.push({level:'medium',type:'Standalone PBG expiry within 30 days',t:null,detail:`${x.partyName||x.party||'Party'} · ${fmtPI(exp)}`})});
  const years=[...new Set(orders.map(o=>fyPI(datePI(o.it.orderDate))).filter(x=>x!=='Undated'))].sort().reverse();
  return {ts,active,completed,scrapped,orders,vendors:[...vendors.values()].sort((a,b)=>b.participations-a.participations),alerts,totalEstimate,awardedValue,emdHeld,pbgExposure,bidderCount,years};
 }
 function renderProcurementIntelligence(){
  const host=document.getElementById('app');if(!host)return;const d=buildPI();const chosen=document.getElementById('piFY')?.value||'all';const orders=d.orders.filter(o=>chosen==='all'||fyPI(datePI(o.it.orderDate))===chosen);const annual=orders.reduce((a,o)=>a+o.val,0);const pending=orders.filter(o=>!o.done);const overdue=d.alerts.filter(a=>a.level==='high').length;const top=d.vendors.slice(0,8);const alertRows=d.alerts.slice(0,30);
  const row=(a)=>`<tr><td><span class="pi-pill ${a.level==='high'?'pi-warn':''}">${escPI(a.type)}</span></td><td>${a.t?`<a href="#" data-pi-open="${escPI(a.t.id)}">${escPI(a.t.tenderName||'Untitled')}</a>`:'Standalone register'}</td><td>${escPI(a.detail)}</td></tr>`;
  host.innerHTML=`<div class="pi-wrap"><div class="pi-head"><div><h2 style="margin:0">Procurement Intelligence</h2><div class="muted">Decision support from your existing register data · refreshed ${fmtPI(new Date())}</div></div><div class="pi-actions"><button class="pi-btn" id="piRefresh">↻ Refresh</button><button class="pi-btn" id="piExport">⇩ Export CSV</button><button class="pi-btn" id="piPrint">🖨 Print</button></div></div>
  <div class="pi-grid"><div class="pi-kpi" data-pi-kpi="active" role="button" tabindex="0" title="View active tender records"><small>ACTIVE TENDERS</small><strong>${d.active.length}</strong><span>Excludes completed and scrapped</span></div><div class="pi-kpi" data-pi-kpi="completed" role="button" tabindex="0" title="View completed tender records"><small>COMPLETED</small><strong>${d.completed.length}</strong><span>Closed procurement records</span></div><div class="pi-kpi" data-pi-kpi="estimate" role="button" tabindex="0" title="View tenders included in estimate"><small>TENDER ESTIMATE</small><strong title="${moneyPI(d.totalEstimate)}">${moneyCompactPI(d.totalEstimate)}</strong><span>Scrapped tenders excluded</span></div><div class="pi-kpi" data-pi-kpi="orders" role="button" tabindex="0" title="View item-wise and contract orders"><small>RECORDED ORDER VALUE</small><strong title="${moneyPI(d.awardedValue)}">${moneyCompactPI(d.awardedValue)}</strong><span>Item-wise + contract-order records</span></div><div class="pi-kpi" data-pi-kpi="emd" role="button" tabindex="0" title="View held EMD details"><small>EMD HELD</small><strong title="${moneyPI(d.emdHeld)}">${moneyCompactPI(d.emdHeld)}</strong><span>Bidder records · held, not released</span></div><div class="pi-kpi" data-pi-kpi="pbg" role="button" tabindex="0" title="View PBG exposure details"><small>PBG EXPOSURE</small><strong title="${moneyPI(d.pbgExposure)}">${moneyCompactPI(d.pbgExposure)}</strong><span>External PBGs not released</span></div><div class="pi-kpi" data-pi-kpi="items" role="button" tabindex="0" title="View item-wise orders"><small>ITEM-WISE ORDERS</small><strong>${d.orders.length}</strong><span>${pending.length} not marked delivered/completed</span></div><div class="pi-kpi" data-pi-kpi="alerts" role="button" tabindex="0" title="View current alerts"><small>ALERTS</small><strong>${d.alerts.length}</strong><span>${overdue} high-priority / overdue or missing critical data</span></div></div>
  <div class="pi-two"><section class="pi-panel"><div class="pi-head"><h3>Financial year performance</h3><select id="piFY" class="pi-filter"><option value="all">All financial years</option>${d.years.map(y=>`<option value="${escPI(y)}" ${chosen===y?'selected':''}>${escPI(y)}</option>`).join('')}</select></div><div class="pi-grid"><div class="pi-fy-stat"><small class="pi-muted">Recorded order value</small><strong title="${moneyPI(annual)}">${moneyCompactPI(annual)}</strong></div><div class="pi-fy-stat"><small class="pi-muted">Orders in selected FY</small><strong>${orders.length}</strong></div><div class="pi-fy-stat"><small class="pi-muted">Pending item deliveries</small><strong>${orders.filter(o=>!o.done).length}</strong></div></div><div class="pi-fy-note">${orders.filter(o=>datePI(o.it.orderDate)).length} of ${orders.length} item-wise orders have a usable order date for FY allocation. ${orders.length && !orders.some(o=>datePI(o.it.orderDate)) ? 'No item-wise order dates are currently recorded, so the FY total is ₹0; this does not change the all-time recorded order value.' : 'Only orders with recorded order dates are assigned to a financial year.'} Legacy contract-order totals without item-wise order dates remain included in all-time totals only.</div></section>
  <section class="pi-panel"><div class="pi-section-head"><h3>Vendor / bidder intelligence</h3><span class="pi-muted">${d.vendors.length} distinct bidder names</span></div><div class="pi-table-wrap"><table class="pi-table"><thead><tr><th>Vendor</th><th>Participation</th><th>Selected</th><th>Qualified</th><th>Quotes recorded</th></tr></thead><tbody>${top.map(v=>`<tr class="pi-vendor-row" data-pi-vendor="${escPI(v.name)}" tabindex="0" role="button" title="View ${escPI(v.name)} participation details"><td><a href="#" data-pi-vendor-link="${escPI(v.name)}">${escPI(v.name)}</a></td><td>${v.participations}</td><td>${v.selected}</td><td>${v.qualified}</td><td>${v.quoted}</td></tr>`).join('')||'<tr><td colspan="5">No bidder records found.</td></tr>'}</tbody></table></div><p class="pi-muted" style="font-size:11px">Vendor counts are derived from bidder names across tenders. Selection/qualification reflect saved fields, not an independent performance rating.</p></section></div>
  <section class="pi-panel"><div class="pi-section-head"><h3>Item-wise delivery monitor</h3><span class="pi-muted">${pending.length} pending of ${d.orders.length} items</span></div><div class="pi-table-wrap"><table class="pi-table"><thead><tr><th>Tender</th><th>Item</th><th>Order ref</th><th>Expected delivery</th><th>Actual delivery</th><th>Status</th><th>Order value</th></tr></thead><tbody>${orders.slice(0,100).map((o,oi)=>`<tr class="pi-order-row" data-pi-order="${oi}"><td><a href="#" data-pi-open="${escPI(o.t.id)}">${escPI(o.t.tenderName||'Untitled')}</a></td><td>${escPI(o.it.itemName||o.it.itemNo||'—')}</td><td>${escPI(o.it.orderRef||'—')}</td><td>${fmtPI(o.due)}</td><td>${fmtPI(datePI(o.it.deliveryActualDate))}</td><td>${escPI(o.it.deliveryStatus||o.it.orderStatus||'Not updated')}</td><td>${moneyPI(o.val)}</td></tr>`).join('')||'<tr><td colspan="7">No item-wise order records found. Existing contract-order records remain available in Contract Orders.</td></tr>'}</tbody></table></div></section>
  <section class="pi-panel"><div class="pi-section-head"><h3>Priority alerts & follow-up</h3><span class="pi-muted">${d.alerts.length} current alerts</span></div><div class="pi-table-wrap"><table class="pi-table"><thead><tr><th>Alert</th><th>Record</th><th>Details</th></tr></thead><tbody>${alertRows.map(row).join('')||'<tr><td colspan="3"><div class="pi-alert-zero">✓ No current alerts from the available dates and status fields.</div></td></tr>'}</tbody></table></div><p class="pi-muted" style="font-size:11px">Alerts are calculated from dates and fields already recorded. Missing dates are not assumed. Add a follow-up in the existing To-Do / Action Centre.</p></section>
  <section class="pi-panel"><h3>Data integrity snapshot</h3><div class="pi-grid"><div><small class="pi-muted">Tenders without project/site</small><h2>${d.ts.filter(t=>!t.projectName&&!t.projectSite).length}</h2></div><div><small class="pi-muted">Tenders without bidders</small><h2>${d.ts.filter(t=>!(t.bidders||[]).length).length}</h2></div><div><small class="pi-muted">Tenders without audit history</small><h2>${d.ts.filter(t=>!(t.auditHistory||[]).length).length}</h2></div><div><small class="pi-muted">Records with blank title</small><h2>${d.ts.filter(t=>!String(t.tenderName||'').trim()).length}</h2></div></div><p class="pi-muted" style="font-size:11px">This is a non-destructive snapshot. It does not modify, merge, rename or delete any records. Use Data & Reliability for backup/restore and recovery controls.</p></section></div>`;
  host.querySelector('#piRefresh')?.addEventListener('click',renderProcurementIntelligence);host.querySelector('#piFY')?.addEventListener('change',renderProcurementIntelligence);host.querySelector('#piPrint')?.addEventListener('click',()=>window.print());host.querySelector('#piExport')?.addEventListener('click',()=>{const rows=[['Tender','Item','Order Ref','Order Date','Expected Delivery','Actual Delivery','Delivery Status','Order Value','Financial Year'],...d.orders.map(o=>[o.t.tenderName,o.it.itemName||o.it.itemNo,o.it.orderRef,o.it.orderDate,o.it.deliveryExpectedDate,o.it.deliveryActualDate,o.it.deliveryStatus||o.it.orderStatus,o.val,fyPI(datePI(o.it.orderDate))])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Procurement_Intelligence_Delivery_FY_Report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)});host.querySelectorAll('[data-pi-open]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openPI(a.dataset.piOpen)}));
  const openVendor=name=>{const v=d.vendors.find(x=>x.name.toLowerCase()===String(name).toLowerCase());if(!v)return;const items=v.records||[];if(typeof showActionDetails==='function'){showActionDetails(`Vendor / Bidder: ${v.name}`,items);return;}showPIDetail(`Vendor / Bidder: ${v.name}`,`<p>Participation: ${v.participations} · Selected: ${v.selected} · Qualified: ${v.qualified} · Quotes recorded: ${v.quoted}</p>`)};
  host.querySelectorAll('[data-pi-vendor]').forEach(r=>{r.addEventListener('click',e=>{if(e.target.closest('a'))return;openVendor(r.dataset.piVendor)});r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openVendor(r.dataset.piVendor)}})});
  host.querySelectorAll('[data-pi-vendor-link]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openVendor(a.dataset.piVendorLink)}));
  const metricRecords={active:d.active.map(t=>({t,detail:t.currentStatus||'Active tender'})),completed:d.completed.map(t=>({t,detail:'Completed tender'})),estimate:d.ts.filter(t=>!t.scrapped).map(t=>({t,detail:`Tender estimate · ${moneyPI(numPI(t.estimateAmount))}`})),orders:d.ts.filter(t=>(t.itemWiseOrders||[]).length||numPI(t.stageData?.contract_order?.orderValue)>0).map(t=>({t,detail:'Recorded order value'})),items:d.orders.map(o=>({t:o.t,detail:`${o.it.itemName||o.it.itemNo||'Item'} · ${o.it.deliveryStatus||'Not updated'} · ${moneyPI(o.val)}`})),alerts:d.alerts.filter(a=>a.t).map(a=>({t:a.t,detail:`${a.type} · ${a.detail}`}))};
  const metricTitles={active:'Active tenders',completed:'Completed tenders',estimate:'Tenders included in estimate',orders:'Tenders with recorded order value',items:'Item-wise delivery records',alerts:'Current alerts'};
  const emdDetails=d.ts.flatMap(t=>(t.bidders||[]).filter(b=>numPI(b.emdAmount)>0&&['paid','received','submitted','held / received','received / held'].includes(String(b.emdStatus||'').toLowerCase())&&String(b.emdReleased||'no').toLowerCase()!=='yes'&&!/forfeit|encash|refund|release/i.test(String(b.emdStatus||''))).map(b=>({t,b}))); 
  const pbgDetails=[...d.ts.flatMap(t=>(t.externalPBGRecords||[]).map(x=>({t,x}))),...(Array.isArray(window.externalPBGRegister)?window.externalPBGRegister:[]).map(x=>({t:null,x}))];
  const showFinancialDetail=(kind)=>{const list=kind==='emd'?emdDetails:pbgDetails;const title=kind==='emd'?'Held EMD details':'PBG register details';const rows=list.map(z=>kind==='emd'?`<tr><td>${escPI(z.t.tenderName||'Untitled')}</td><td>${escPI(z.b.name||'—')}</td><td>${escPI(z.b.emdStatus||'—')}</td><td>${moneyPI(numPI(z.b.emdAmount))}</td></tr>`:`<tr><td>${escPI(z.t?.tenderName||'Standalone PBG')}</td><td>${escPI(z.x.partyName||z.x.party||z.x.contractorName||'—')}</td><td>${escPI(z.x.status||'—')}</td><td>${moneyPI(numPI(z.x.pbgAmount||z.x.amount))}</td><td>${fmtPI(datePI(z.x.validTo||z.x.pbgValidTo))}</td></tr>`).join('');showPIDetail(title,`<div class="pi-table-wrap"><table class="pi-table"><thead><tr>${kind==='emd'?'<th>Tender</th><th>Bidder</th><th>Status</th><th>Amount</th>':'<th>Register</th><th>Party</th><th>Status</th><th>Amount</th><th>Valid to</th>'}</tr></thead><tbody>${rows||`<tr><td colspan="${kind==='emd'?4:5}">No matching records found in the current register.</td></tr>`}</tbody></table></div>`)};
  host.querySelectorAll('[data-pi-kpi]').forEach(card=>{const act=()=>{const k=card.dataset.piKpi;if(k==='emd'||k==='pbg'){showFinancialDetail(k);return;}const items=(metricRecords[k]||[]).map(x=>x.t?({t:x.t,detail:x.detail||x.currentStatus||'Tender record'}):x);if(typeof showActionDetails==='function')showActionDetails(metricTitles[k]||'Details',items);else showPIDetail(metricTitles[k]||'Details',`${items.length} records`)};card.addEventListener('click',act);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}})});
  host.querySelectorAll('[data-pi-order]').forEach(r=>r.addEventListener('click',e=>{if(e.target.closest('a'))return;const o=orders[Number(r.dataset.piOrder)];if(!o)return;showPIDetail('Item-wise delivery details',`<dl class="pi-detail-grid"><dt>Tender</dt><dd>${escPI(o.t.tenderName)}</dd><dt>Item</dt><dd>${escPI(o.it.itemName||o.it.itemNo||'—')}</dd><dt>Order reference</dt><dd>${escPI(o.it.orderRef||'—')}</dd><dt>Order date</dt><dd>${fmtPI(datePI(o.it.orderDate))}</dd><dt>Expected delivery</dt><dd>${fmtPI(o.due)}</dd><dt>Actual delivery</dt><dd>${fmtPI(datePI(o.it.deliveryActualDate))}</dd><dt>Status</dt><dd>${escPI(o.it.deliveryStatus||o.it.orderStatus||'Not updated')}</dd><dt>Order value</dt><dd>${moneyPI(o.val)}</dd></dl><button class="pi-btn primary" id="piOpenTenderFromDetail">Open tender record</button>`,()=>openPI(o.t.id))}));
  function showPIDetail(title,body,onOpen){document.getElementById('piDetailModal')?.remove();const m=document.createElement('div');m.id='piDetailModal';m.className='pi-detail-backdrop';m.innerHTML=`<section class="pi-detail-dialog" role="dialog" aria-modal="true" aria-label="${escPI(title)}"><button type="button" class="pi-detail-close" aria-label="Close">✕</button><h3>${escPI(title)}</h3><div class="pi-detail-content">${body}</div></section>`;document.body.appendChild(m);const close=()=>m.remove();m.querySelector('.pi-detail-close').onclick=close;m.addEventListener('click',e=>{if(e.target===m)close()});const ob=m.querySelector('#piOpenTenderFromDetail');if(ob&&onOpen)ob.onclick=()=>{close();onOpen()}}

 }
 window.renderProcurementIntelligence=renderProcurementIntelligence;
})();
