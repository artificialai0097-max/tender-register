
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
// Explicit bridge for the isolated secure-login IIFE (script3.js).
// Keep the implementation in this module's scope while exposing a safe callable entry point.
window.TenderRegisterSaveLocal = function(){ return saveLocal(); };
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
function render(){document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===view));({dashboard:renderDashboard,tenders:renderTenders,reports:renderReports,contractorders:renderContractOrders,payments:renderPaymentManagement,emd:renderEMD,pbg:renderPBG,bidderparticipation:renderBidderParticipation,variance:renderVariance,calendar:renderCalendar,notifications:renderNotifications,todo:renderTodo,monthcalendar:renderMonthCalendar,actions:renderActions,documents:renderDocuments,financial:renderFinancial,compare:renderCompare,history:renderHistory}[view]||renderDashboard)()}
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
 renderPostAwardWorkspace(t);
}

function renderPostAwardWorkspace(t){
  t.postAward=t.postAward||{installation:{},deliveries:[],payments:[],warranty:{},documents:[],notes:[]};
  const pa=t.postAward; pa.installation=pa.installation||{};pa.deliveries=pa.deliveries||[];pa.payments=pa.payments||[];pa.warranty=pa.warranty||{};pa.documents=pa.documents||[];pa.notes=pa.notes||[];
  const co=t.stageData?.contract_order||{},pbg=t.stageData?.pbg_payment||{},del=t.stageData?.delivery||{};
  const bidder=co.l1Bidder||finalizedTenderBidder(t)||((t.bidders||[]).find(b=>b.priceRank==='L-1')?.name)||'';
  const paid=pa.payments.reduce((a,x)=>a+num(x.paidAmount),0), invoices=pa.payments.reduce((a,x)=>a+num(x.invoiceAmount),0), deductions=pa.payments.reduce((a,x)=>a+num(x.deductions),0), netPayable=Math.max(0,invoices-deductions), outstanding=Math.max(0,netPayable-paid);
  const field=(label,key,val,type='text')=>`<div class="field"><label>${label}</label><input data-pa="${key}" type="${type}" value="${esc(val||'')}" /></div>`;
  const select=(label,key,val,opts)=>`<div class="field"><label>${label}</label><select data-pa="${key}">${opts.map(x=>`<option ${x===val?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`;
  const auto=`<div class="card"><h3>📑 Tender Information — automatically linked</h3><div class="grid2"><div><b>Tender</b><div>${esc(t.tenderName||'—')}</div></div><div><b>Reference</b><div>${esc(t.bidRef||'—')}</div></div><div><b>Project / Site</b><div>${esc(t.projectName||'—')}</div></div><div><b>Department</b><div>${esc(t.indentingDept||'—')}</div></div><div><b>Selected Vendor</b><div>${esc(bidder||'—')}</div></div><div><b>Contract Order</b><div>${esc(co.orderRef||'—')}</div></div><div><b>Order Date</b><div>${displayDateEsc(co.orderDate||'')}</div></div><div><b>Order Value</b><div>${money(co.orderValue||0)}</div></div><div><b>Items</b><div>${(t.items||t.boQItems||[]).length||'—'} item record(s) (where available in source record)</div></div></div></div>`;
  const installation=`<div class="card pa-compact"><h3>🏗️ Installation</h3><div class="grid2">${field('Installation Done On','installation.completionDate',pa.installation.completionDate,'date')}${select('Status','installation.status',pa.installation.status||'Pending',['Pending','In Progress','Completed','Not Required'])}${field('Remarks','installation.remarks',pa.installation.remarks)}</div></div>`;
  const deliveryRows=pa.deliveries.map((x,i)=>`<tr><td><input data-array="deliveries" data-i="${i}" data-k="item" value="${esc(x.item||'')}" placeholder="Item"/></td><td><input data-array="deliveries" data-i="${i}" data-k="orderedQty" type="number" value="${esc(x.orderedQty||'')}"/></td><td><input data-array="deliveries" data-i="${i}" data-k="receivedQty" type="number" value="${esc(x.receivedQty||'')}"/></td><td><input data-array="deliveries" data-i="${i}" data-k="date" type="date" value="${esc(x.date||'')}"/></td><td><select data-array="deliveries" data-i="${i}" data-k="status"><option>Pending</option><option ${x.status==='Partial'?'selected':''}>Partial</option><option ${x.status==='Received'?'selected':''}>Received</option></select></td><td><button class="btn danger" data-del-array="deliveries" data-i="${i}">Remove</button></td></tr>`).join('');
  const deliveries=`<div class="card"><h3>📦 Item-wise Delivery</h3><div class="tablewrap"><table><thead><tr><th>Item</th><th>Ordered Qty</th><th>Received Qty</th><th>Delivery Date</th><th>Status</th><th></th></tr></thead><tbody>${deliveryRows||'<tr><td colspan="6">No delivery line records added.</td></tr>'}</tbody></table></div><button class="btn" data-add-array="deliveries">＋ Add delivery item</button><p class="muted">Existing tender item data is not overwritten by this tracker; these rows record delivery progress.</p></div>`;
  const paymentRows=pa.payments.map((x,i)=>`<tr><td><input data-array="payments" data-i="${i}" data-k="invoiceNo" value="${esc(x.invoiceNo||'')}"/></td><td><input data-array="payments" data-i="${i}" data-k="invoiceDate" type="date" value="${esc(x.invoiceDate||'')}"/></td><td><input data-array="payments" data-i="${i}" data-k="invoiceAmount" type="number" value="${esc(x.invoiceAmount||'')}"/></td><td><input data-array="payments" data-i="${i}" data-k="dueDate" type="date" value="${esc(x.dueDate||'')}"/></td><td><input data-array="payments" data-i="${i}" data-k="paidAmount" type="number" value="${esc(x.paidAmount||'')}"/></td><td><input data-array="payments" data-i="${i}" data-k="paymentDate" type="date" value="${esc(x.paymentDate||'')}"/></td><td><input data-array="payments" data-i="${i}" data-k="voucher" value="${esc(x.voucher||'')}"/></td><td><input data-array="payments" data-i="${i}" data-k="deductions" type="number" value="${esc(x.deductions||'')}"/></td><td><button class="btn danger" data-del-array="payments" data-i="${i}">Remove</button></td></tr>`).join('');
  const payment=`<div class="card pa-compact"><h3>💰 Invoices & Payment Tracking</h3><div class="muted">Invoices entered here are the same records shown in the central Payment Management section.</div><div class="kpirow"><div class="metric"><span>Invoice Total</span><b>${money(invoices)}</b></div><div class="metric"><span>Deductions</span><b>${money(deductions)}</b></div><div class="metric"><span>Net Payable</span><b>${money(netPayable)}</b></div><div class="metric"><span>Total Paid</span><b>${money(paid)}</b></div><div class="metric"><span>Outstanding</span><b>${money(outstanding)}</b></div></div><div class="tablewrap"><table><thead><tr><th>Invoice No.</th><th>Invoice Date</th><th>Invoice Amount</th><th>Due Date</th><th>Paid Amount</th><th>Payment Date</th><th>Voucher / Ref.</th><th>Deductions</th><th></th></tr></thead><tbody>${paymentRows||'<tr><td colspan="9">No payment records added.</td></tr>'}</tbody></table></div><button class="btn" data-add-array="payments">＋ Add invoice / payment</button><p class="muted">Payment status is derived from invoice totals and amounts paid.</p></div>`;
  const warranty=`<div class="card"><h3>🛡️ Security, Warranty & AMC</h3><div class="muted">Existing PBG data is linked from the tender's PBG section.</div><div class="grid2">${field('Warranty Start','warranty.start',pa.warranty.start,'date')}${field('Warranty End','warranty.end',pa.warranty.end,'date')}${field('AMC Start','warranty.amcStart',pa.warranty.amcStart,'date')}${field('AMC End','warranty.amcEnd',pa.warranty.amcEnd,'date')}${field('Service Contact','warranty.contact',pa.warranty.contact)}${field('Service / Warranty Notes','warranty.notes',pa.warranty.notes)}</div><div><b>Linked PBG:</b> ${esc(pbg.pbgNo||'—')} · <b>Valid To:</b> ${displayDateEsc(pbg.validTo||'')} · <b>Release:</b> ${esc(pbg.released||'—')}</div></div>`;
  const docs=pa.documents.map((x,i)=>`<tr><td><input data-array="documents" data-i="${i}" data-k="name" value="${esc(x.name||'')}" placeholder="Document name"/></td><td><input data-array="documents" data-i="${i}" data-k="ref" value="${esc(x.ref||'')}" placeholder="File / link / reference"/></td><td><input data-array="documents" data-i="${i}" data-k="date" type="date" value="${esc(x.date||'')}"/></td><td><button class="btn danger" data-del-array="documents" data-i="${i}">Remove</button></td></tr>`).join('');
  const documentCard=`<div class="card"><h3>📄 Documents & References</h3><div class="tablewrap"><table><thead><tr><th>Document</th><th>File / Link / Reference</th><th>Date</th><th></th></tr></thead><tbody>${docs||'<tr><td colspan="4">No document references added.</td></tr>'}</tbody></table></div><button class="btn" data-add-array="documents">＋ Add document reference</button></div>`;
  const noteRows=pa.notes.map((x,i)=>`<tr><td><input data-array="notes" data-i="${i}" data-k="date" type="date" value="${esc(x.date||'')}"/></td><td><input data-array="notes" data-i="${i}" data-k="note" value="${esc(x.note||'')}"/></td><td><button class="btn danger" data-del-array="notes" data-i="${i}">Remove</button></td></tr>`).join('');
  const notes=`<div class="card"><h3>📝 Follow-ups & Notes</h3><div class="tablewrap"><table><thead><tr><th>Date</th><th>Note / Follow-up</th><th></th></tr></thead><tbody>${noteRows||'<tr><td colspan="3">No follow-ups recorded.</td></tr>'}</tbody></table></div><button class="btn" data-add-array="notes">＋ Add note</button></div>`;
  const html=`<section class="card" id="postAwardWorkspace"><div class="toolbar"><div><h2>Post-Award Tender Workspace</h2><div class="muted">Linked directly to this tender record. Shared tender/order/vendor information is displayed from the original record.</div></div><button class="btn good" id="savePostAward">✓ Save Workspace</button></div>${auto}${installation}${deliveries}${payment}${warranty}${documentCard}${notes}</section>`;
  const editor=document.getElementById('editor');if(editor)editor.insertAdjacentHTML('beforeend',html);
  const root=document.getElementById('postAwardWorkspace');if(!root)return;
  root.querySelectorAll('[data-pa]').forEach(el=>el.addEventListener('change',()=>{const path=el.dataset.pa.split('.');let obj=pa;path.slice(0,-1).forEach(k=>obj=obj[k]||(obj[k]={}));obj[path.at(-1)]=el.value;saveLocal();}));
  root.querySelectorAll('[data-array]').forEach(el=>el.addEventListener('change',()=>{pa[el.dataset.array][Number(el.dataset.i)][el.dataset.k]=el.value;saveLocal();}));
  root.querySelectorAll('[data-add-array]').forEach(b=>b.onclick=()=>{const a=b.dataset.addArray;pa[a].push(a==='payments'?{invoiceNo:'',invoiceDate:'',invoiceAmount:'',dueDate:'',paidAmount:'',paymentDate:'',voucher:'',deductions:''}:a==='deliveries'?{item:'',orderedQty:'',receivedQty:'',date:'',status:'Pending'}:a==='documents'?{name:'',ref:'',date:''}:{date:today(),note:''});saveLocal();openTender()});
  root.querySelectorAll('[data-del-array]').forEach(b=>b.onclick=()=>{pa[b.dataset.delArray].splice(Number(b.dataset.i),1);saveLocal();openTender()});
  $('#savePostAward').onclick=()=>{t.updatedAt=Date.now();recordAudit(t,'Post-award workspace saved');saveLocal();flash('Post-award workspace saved')};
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
  printHtml(`<h1>EMD Register — Dashboard</h1><div class="meta">Received / paid EMD records, including scrapped tenders and external/manual records | Printed on ${printDateTime()}</div><div class="grid"><div class="card"><b>Total EMD</b><br><strong>${money(total)}</strong></div><div class="card"><b>Held / Received</b><br><strong>${money(emdHeld)}</strong></div><div class="card"><b>Released / Refunded</b><br><strong>${money(emdRefunded)}</strong></div><div class="card"><b>Forfeited</b><br><strong>${money(emdForfeited)}</strong></div><div class="card"><b>Encashed / Realised</b><br><strong>${money(emdEncashed)}</strong></div><div class="card"><b>Records</b><br><strong>${rs.length}</strong></div><div class="card"><b>External / Manual</b><br><strong>${external.length}</strong></div></div><h2>EMD Register</h2><table class="dashboard-print-table security-table"><thead><tr><th>GeM Bid No.</th><th>Bidder / Party</th><th>Amount</th><th>Received Date</th><th>Instrument</th><th>Slip / Source</th><th>Disposition</th><th>Reference Type</th></tr></thead><tbody>${rows||'<tr><td colspan="8">No received / paid EMD records available.</td></tr>'}</tbody></table>`,`EMD Register — Dashboard`);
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
  printHtml(`<h1>PBG Register — Dashboard</h1><div class="meta">Finalized / Contract Order tenders plus external/manual PBG records | Printed on ${printDateTime()}</div><div class="grid"><div class="card"><b>Total PBG</b><br><strong>${money(total)}</strong></div><div class="card"><b>Held / Received</b><br><strong>${money(pbgHeld)}</strong></div><div class="card"><b>Released / Returned</b><br><strong>${money(pbgReleased)}</strong></div><div class="card"><b>Claimed / Invoked</b><br><strong>${money(pbgClaimed)}</strong></div><div class="card"><b>Claim Realised</b><br><strong>${money(pbgRealised)}</strong></div><div class="card"><b>Records</b><br><strong>${rs.length}</strong></div><div class="card"><b>External / Manual</b><br><strong>${external.length}</strong></div></div><h2>PBG Register</h2><table class="dashboard-print-table security-table"><thead><tr><th>Contract Order</th><th>Contractor / L-1</th><th>Amount</th><th>Submission Mode</th><th>Received Date</th><th>Reference No.</th><th>Bank / Issuer</th><th>Valid To</th><th>Status</th></tr></thead><tbody>${rows||'<tr><td colspan="9">No PBG records are available.</td></tr>'}</tbody></table>`,`PBG Register — Dashboard`);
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
  const comparable=eligible.map(t=>{recalcRanks(t);const l=(t.bidders||[]).find(b=>b.priceRank==="L-1");const est=num(t.estimateAmount),price=num(l?.priceQuoted);return price>0?{est,price,saving:est-price}:null}).filter(Boolean);
  const totalEstimate=comparable.reduce((s,x)=>s+x.est,0),totalL1=comparable.reduce((s,x)=>s+x.price,0),netSaving=totalEstimate-totalL1,positiveSaving=comparable.reduce((s,x)=>s+Math.max(0,x.saving),0);
  $("#app").innerHTML=`<div class="title">L-1 vs Estimate</div><div class="muted" style="margin-bottom:16px">Only tenders at/after Price Bid Opening with an entered bidder rate are shown.</div><div class="card"><div class="kpirow"><div class="metric">Total Estimate<b>${money(totalEstimate)}</b></div><div class="metric">Total L-1 Price<b>${money(totalL1)}</b></div><div class="metric">Net Saving / (Overrun)<b>${money(netSaving)}</b></div><div class="metric">Savings on Below-Estimate Tenders<b>${money(positiveSaving)}</b></div></div><div class="tablewrap"><table><thead><tr><th>Tender No. / Bid Ref</th><th>Tender / Item</th><th>L-1 Bidder</th><th>L-1 Price</th><th>Estimate</th><th>± Amount</th><th>± %</th></tr></thead><tbody>${rows||'<tr><td colspan="7">No price-bid rates available for comparison.</td></tr>'}</tbody><tfoot><tr><th colspan="3">TOTAL</th><th>${money(totalL1)}</th><th>${money(totalEstimate)}</th><th>${money(netSaving)}</th><th>—</th></tr></tfoot></table></div></div>`;bindOpenRows()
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
let pmSelectedTenderId='';
function renderPaymentManagement(){
  const eligible=tenders.filter(t=>!t.scrapped);
  eligible.forEach(t=>{t.postAward=t.postAward||{};t.postAward.payments=t.postAward.payments||[];});
  const all=[];let invoiceTotal=0,paidTotal=0,deductionTotal=0,outstandingTotal=0,overdueTotal=0;
  eligible.forEach(t=>(t.postAward.payments||[]).forEach((x,i)=>{
    const inv=num(x.invoiceAmount),paid=num(x.paidAmount),ded=num(x.deductions),net=Math.max(0,inv-ded),bal=Math.max(0,net-paid),overpay=Math.max(0,paid-net);
    invoiceTotal+=inv;paidTotal+=paid;deductionTotal+=ded;outstandingTotal+=bal;
    const status=overpay>0?'Overpaid / Adjustment':bal<=0&&net>0?'Fully Paid':(x.dueDate&&x.dueDate<today()?'Overdue':paid>0?'Partially Paid':'Pending');
    if(status==='Overdue')overdueTotal+=bal;
    all.push({t,x,i,inv,paid,ded,net,bal,overpay,status});
  }));
  const escPM=v=>esc(v??'');
  const vendor=t=>t.stageData?.contract_order?.l1Bidder||finalizedTenderBidder(t)||((t.bidders||[]).find(b=>b.priceRank==='L-1')?.name)||'—';
  const fyOf=d=>d?financialYearForDate(d):'—';
  const fySet=[...new Set(all.map(r=>fyOf(r.x.invoiceDate)).filter(x=>x&&x!=='—'))].sort().reverse();
  const sites=[...new Set(all.map(r=>r.t.projectName||'—'))].sort();
  const vendors=[...new Set(all.map(r=>vendor(r.t)).filter(x=>x&&x!=='—'))].sort();
  const selId=pmSelectedTenderId&&eligible.some(t=>String(t.id)===String(pmSelectedTenderId))?pmSelectedTenderId:'';
  pmSelectedTenderId=selId;
  const selected=eligible.find(t=>String(t.id)===String(selId));
  const selRows=all.filter(r=>selected&&String(r.t.id)===String(selected.id));
  const selInv=selRows.reduce((a,r)=>a+r.inv,0),selPaid=selRows.reduce((a,r)=>a+r.paid,0),selDed=selRows.reduce((a,r)=>a+r.ded,0),selNet=selRows.reduce((a,r)=>a+r.net,0),selBal=selRows.reduce((a,r)=>a+r.bal,0),selExcess=selRows.reduce((a,r)=>a+r.overpay,0);
  const lifecycle=t=>t.scrapped?'Scrapped':t.completed?'Completed':'Active';
  const listCards=eligible.map(t=>{const rr=all.filter(r=>String(r.t.id)===String(t.id));const total=rr.reduce((a,r)=>a+r.inv,0),bal=rr.reduce((a,r)=>a+r.bal,0),paid=rr.reduce((a,r)=>a+r.paid,0);const stat=rr.length?(bal>0?(paid>0?'Partially Paid':rr.some(r=>r.status==='Overdue')?'Overdue':'Pending'):'Fully Paid'):'No invoices';const billstatus=!rr.length?'Bill Pending':bal>0?'Payment Pending':'Fully Paid';return `<button class="pm-item ${String(t.id)===String(selId)?'selected':''}" data-pm-select="${escPM(t.id)}" data-tendername="${escPM(t.tenderName||'Tender')}" data-lifecycle="${escPM(lifecycle(t))}" data-billstatus="${escPM(billstatus)}" data-bid="${escPM(t.nitNo||'')}" data-order="${escPM(t.stageData?.contract_order?.orderRef||'')}"><div class="pm-item-head"><strong>${escPM(t.tenderName||'Tender')}</strong><b>${money(total)}</b></div><div class="pm-item-vendor">${escPM(vendor(t))}</div><div class="pm-item-meta">${escPM(lifecycle(t))} · Order: ${escPM(t.stageData?.contract_order?.orderRef||'—')} · ${rr.length?rr.length+' invoice(s)':'No invoices yet'}</div><div class="pm-item-foot"><span class="badge ${stat==='Fully Paid'?'good':stat==='Overdue'?'bad':'warn'}">${escPM(stat)}</span><small>${rr.length?(bal>0?'Balance '+money(bal):'Settled'):'Click to select and add invoice'}</small></div></button>`}).join('');
  const invoiceRows=selRows.map(r=>`<tr><td>${r.i+1}</td><td><input data-pm="invoiceNo" data-tid="${escPM(r.t.id)}" data-i="${r.i}" value="${escPM(r.x.invoiceNo)}" placeholder="Invoice no."/></td><td><input type="date" data-pm="invoiceDate" data-tid="${escPM(r.t.id)}" data-i="${r.i}" value="${escPM(r.x.invoiceDate)}"/></td><td>${money(r.inv)}</td><td>${money(r.ded)}</td><td><strong>${money(r.net)}</strong></td><td><input data-pm="paymentDetails" data-tid="${escPM(r.t.id)}" data-i="${r.i}" value="${escPM(r.x.paymentDetails||((r.x.paymentDate||r.x.paidAmount)?`${r.x.paymentDate||''} · ${r.x.paidAmount||''}`:''))}" placeholder="Date / amount / details"/></td><td>${money(r.paid)}</td><td>${money(r.bal)}</td><td><span class="badge ${r.status==='Fully Paid'?'good':r.status==='Overdue'||r.status==='Overpaid / Adjustment'?'bad':'warn'}">${escPM(r.status)}</span>${(!r.x.invoiceNo||!r.x.invoiceDate||!r.x.dueDate)?'<small class="pm-missing">Missing details</small>':''}</td><td><button class="btn small" data-pm-edit="${r.t.id}" data-i="${r.i}">Edit</button> <button class="btn danger small" data-pm-delete="${r.t.id}" data-i="${r.i}">×</button></td></tr>`).join('');
  const order=selected?.stageData?.contract_order||{};
  const detailsHTML=selected?`<div class="pm-selected-head"><div><h2>${escPM(selected.tenderName||'Tender')}</h2><div class="pm-meta-line"><span><b>Vendor:</b> ${escPM(vendor(selected))}</span><span><b>Order No.:</b> ${escPM(order.orderRef||'—')}</span><span><b>Order Date:</b> ${escPM(order.orderDate||'—')}</span><span><b>Site:</b> ${escPM(selected.projectName||'—')}</span></div></div><span class="badge ${selBal===0&&selNet>0?'good':'warn'}">${selBal===0&&selNet>0?'Fully Settled':selRows.length?'Payment records':'No invoices'}</span></div><div class="pm-tabs"><button class="active" data-pm-tab="payment">▣ Payment Details</button><button data-pm-tab="order">▦ Tender & Order</button><button data-pm-tab="delivery">▣ Delivery</button><button data-pm-tab="installation">⚒ Installation</button><button data-pm-tab="warranty">◇ Warranty / AMC</button><button data-pm-tab="documents">▤ Documents</button></div><div id="pmTabPanel"><div class="pm-kpis"><div><small>Invoice Amount</small><b>${money(selInv)}</b></div><div><small>Deductions</small><b>${money(selDed)}</b></div><div><small>Net Payable</small><b>${money(selNet)}</b></div><div><small>Total Paid</small><b>${money(selPaid)}</b></div><div><small>Outstanding</small><b>${money(selBal)}</b></div><div><small>Excess / Adjustment</small><b>${money(selExcess)}</b></div></div><div class="pm-records-title"><h3>Invoice & Payment Records</h3><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="btn" for="pmInvoicePdf">📄 Auto-fill from GeM Invoice PDF</label><input id="pmInvoicePdf" type="file" accept="application/pdf,.pdf" style="display:none"><button class="btn primary" id="pmAddSelected">＋ Add Invoice</button></div></div><div id="pmPdfStatus" class="muted" style="padding:0 14px 8px">Upload a GeM invoice PDF to extract invoice number, dates, seller, order reference and total amount. Review extracted fields before saving.</div><div class="tablewrap"><table class="pm-detail-table"><thead><tr><th>#</th><th>Invoice No.</th><th>Invoice Date</th><th>Invoice Amount</th><th>Deductions</th><th>Net Payable</th><th>Payment Details</th><th>Total Paid</th><th>Outstanding</th><th>Status</th><th>Actions</th></tr></thead><tbody>${invoiceRows||'<tr><td colspan="11" class="pm-empty">No invoices for this tender. Add an invoice to begin.</td></tr>'}</tbody></table></div></div>`:`<div class="pm-empty">No tender selected.</div>`;
  $('#app').innerHTML=`<div class="pm-page"><div class="pm-heading"><div><div class="title">Payment Management</div><div class="muted">Central invoice and payment register across tenders</div></div><div><button class="btn primary" id="pmQuickAdd">＋ Add Invoice / Payment</button><button class="btn" id="pmExport">Export to Excel</button></div></div><div class="pm-top-kpis"><div><small>Total Invoiced</small><b>${money(invoiceTotal)}</b></div><div><small>Total Paid</small><b>${money(paidTotal)}</b></div><div><small>Total Deductions</small><b>${money(deductionTotal)}</b></div><div><small>Outstanding</small><b>${money(outstandingTotal)}</b></div><div><small>Overdue Outstanding</small><b>${money(overdueTotal)}</b></div></div><div class="pm-filterbar"><select id="pmFY"><option value="">All Financial Years</option>${fySet.map(f=>`<option>${escPM(f)}</option>`).join('')}</select><select id="pmSite"><option value="">All Sites</option>${sites.map(v=>`<option>${escPM(v)}</option>`).join('')}</select><select id="pmVendor"><option value="">All Vendors</option>${vendors.map(v=>`<option>${escPM(v)}</option>`).join('')}</select><select id="pmStatus"><option value="">All Status</option><option>Pending</option><option>Partially Paid</option><option>Fully Paid</option><option>Overdue</option><option>Overpaid / Adjustment</option></select><input id="pmSearch" placeholder="Search tender / order / invoice / vendor"/><button class="btn" id="pmReset">Reset</button></div><div class="pm-split"><section class="pm-list-panel"><div class="pm-list-title">Tender Selection <span>${eligible.length}</span></div><div class="pm-tender-picker"><select id="pmTenderPicker"><option value="">— Select Tender —</option>${eligible.map(t=>`<option value="${escPM(t.id)}" ${String(t.id)===String(selId)?'selected':''}>${escPM(t.tenderName||'Tender')} · ${escPM(t.nitNo||t.stageData?.contract_order?.orderRef||'No reference')}</option>`).join('')}</select><select id="pmLifecycleFilter"><option value="">All Tender Statuses</option><option>Active</option><option>Completed</option><option>Scrapped</option></select><select id="pmBillFilter"><option value="">All Bill / Payment Statuses</option><option value="Bill Pending">Bill Pending</option><option value="Bill Entered">Bill Entered</option><option value="Payment Pending">Payment Pending</option><option value="Fully Paid">Fully Paid</option></select><input id="pmTenderSearch" placeholder="Search tender name / bid / order" /></div><div id="pmList">${listCards||'<div class="pm-empty">No eligible tenders available.</div>'}</div></section><section class="pm-detail-panel" id="pmDetail">${detailsHTML}</section></div></div>`;
  const addInvoice=t=>{if(!t)return;t.postAward=t.postAward||{};t.postAward.payments=t.postAward.payments||[];t.postAward.payments.push({invoiceNo:'',invoiceDate:'',invoiceAmount:'',dueDate:'',paidAmount:'',paymentDate:'',voucher:'',deductions:'',paymentDetails:''});pmSelectedTenderId=t.id;saveLocal();renderPaymentManagement();};
  document.querySelectorAll('[data-pm-select]').forEach(b=>b.onclick=()=>{pmSelectedTenderId=b.dataset.pmSelect;renderPaymentManagement();});
  $('#pmTenderPicker')?.addEventListener('change',e=>{pmSelectedTenderId=e.target.value||'';renderPaymentManagement();});
  const applyTenderListFilters=()=>{const q=($('#pmTenderSearch')?.value||'').trim().toLowerCase(),st=$('#pmLifecycleFilter')?.value||'',bs=$('#pmBillFilter')?.value||'';document.querySelectorAll('[data-pm-select]').forEach(b=>{const text=[b.dataset.tendername,b.dataset.bid,b.dataset.order,b.dataset.lifecycle].join(' ').toLowerCase();let status=b.dataset.lifecycle||'';if(st==='Active')status=/completed|scrapped/i.test(status)?'':'Active';else if(st==='Completed')status=/completed/i.test(status)?'Completed':'';else if(st==='Scrapped')status=/scrapped/i.test(status)?'Scrapped':'';const bill=b.dataset.billstatus||'';const billMatch=!bs||(bs==='Bill Entered'&&bill!=='Bill Pending')||bill===bs;b.style.display=(!q||text.includes(q))&&(!st||status===st)&&billMatch?'':'none';});};
  $('#pmTenderSearch')?.addEventListener('input',applyFilters);$('#pmLifecycleFilter')?.addEventListener('change',applyFilters);$('#pmBillFilter')?.addEventListener('change',applyFilters);
  $('#pmAddSelected')?.addEventListener('click',()=>addInvoice(selected));
  $('#pmInvoicePdf')?.addEventListener('change',async ev=>{
    const file=ev.target.files?.[0];if(!file||!selected)return;
    const status=$('#pmPdfStatus');status.textContent='Reading PDF…';
    try{
      if(!window.pdfjsLib){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';sc.onload=resolve;sc.onerror=reject;document.head.appendChild(sc)});}
      if(!window.pdfjsLib)throw new Error('PDF reader could not be loaded');
      pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const buf=await file.arrayBuffer(),pdf=await pdfjsLib.getDocument({data:buf}).promise;let text='';
      for(let pg=1;pg<=pdf.numPages;pg++){const page=await pdf.getPage(pg),tc=await page.getTextContent();text+=tc.items.map(i=>i.str).join(' ')+'\n';}
      const grab=(re)=>{const m=text.match(re);return m?m[1].trim():''};
      const dateISO=(v)=>{if(!v)return '';let m=v.match(/(\d{1,2})[-\s]([A-Za-z]{3})[-\s](\d{4})/);if(m){const months={jan:'01',feb:'02',mar:'03',apr:'04',may:'05',jun:'06',jul:'07',aug:'08',sep:'09',oct:'10',nov:'11',dec:'12'};return `${m[3]}-${months[m[2].toLowerCase()]||'01'}-${m[1].padStart(2,'0')}`;}m=v.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);return m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:'';};
      const geMInv=grab(/GeM Invoice No\s*:\s*([A-Z0-9-]+)/i),geMDate=grab(/GeM Invoice Date\s*:\s*([0-9]{1,2}[-\s][A-Za-z]{3}[-\s][0-9]{4})/i),orderRef=grab(/Order No\s*:\s*([A-Z0-9-]+)/i),grand=grab(/Grand Total\s*Rs\.?\s*([0-9,.]+)/i),seller=grab(/SELLER DETAILS\s*:?\s*Address\s*:\s*([A-Z][A-Z0-9 &.-]+(?:LIMITED|LTD|ENTERPRISES|COMPANY)?)/i);
      const invoiceDate=dateISO(geMDate),amount=grand?Number(grand.replace(/,/g,'')):0;
      const normOrder=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
      const matched=tenders.find(t=>normOrder(t.stageData?.contract_order?.orderRef)===normOrder(orderRef));
      if(!matched){status.textContent=`Invoice order reference ${orderRef||'(not detected)'} could not be matched to an existing Contract Order. No invoice record was saved. Verify the order reference and try again.`;return;}
      matched.postAward=matched.postAward||{};matched.postAward.payments=matched.postAward.payments||[];
      let target={invoiceNo:'',invoiceDate:'',invoiceAmount:'',dueDate:'',paidAmount:'',paymentDate:'',voucher:'',deductions:'',paymentDetails:''};matched.postAward.payments.push(target);
      if(geMInv)target.invoiceNo=geMInv;if(invoiceDate)target.invoiceDate=invoiceDate;if(amount)target.invoiceAmount=amount;
      target.invoicePdfName=file.name;target.invoiceExtractedSeller=seller;target.invoiceExtractedOrder=orderRef;target.invoiceExtractedSellerInvoiceNo=grab(/Seller GST Tax Invoice Number\s+([A-Z0-9/.-]+)/i);target.invoiceExtractedSellerInvoiceDate=dateISO(grab(/Seller GST Tax Invoice Date\s+([0-9]{1,2}[-\s][A-Za-z]{3}[-\s][0-9]{4})/i));
      pmSelectedTenderId=matched.id;saveLocal();renderPaymentManagement();
      const st=document.getElementById('pmPdfStatus');if(st)st.textContent=`Matched tender: ${matched.tenderName||'Tender'} | Order ${orderRef} | GeM Invoice ${geMInv||'—'} | Date ${invoiceDate||'—'} | Amount ${amount?money(amount):'—'}. New invoice record created for the matched tender; verify before proceeding. PDF file name: ${file.name}`;
    }catch(err){status.textContent='PDF extraction failed: '+(err?.message||err)+'. You can still enter invoice details manually.';}
  });
  $('#pmQuickAdd')?.addEventListener('click',()=>{const t=selected;if(t)addInvoice(t);else alert('Please select a tender from the left panel before adding an invoice/payment record.');});
  $('#pmExport')?.addEventListener('click',()=>{const cols=['Tender','Site','Vendor','Order','Invoice','InvoiceDate','InvoiceAmount','Deductions','NetPayable','Paid','Outstanding','Excess','Status'];const data=all.map(r=>[r.t.tenderName,r.t.projectName,vendor(r.t),r.t.stageData?.contract_order?.orderRef,r.x.invoiceNo,r.x.invoiceDate,r.inv,r.ded,r.net,r.paid,r.bal,r.overpay,r.status]);const csv=[cols,...data].map(row=>row.map(v=>'\"'+String(v??'').replace(/\"/g,'\"\"')+'\"').join(',')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Payment_Management.csv';a.click();URL.revokeObjectURL(a.href);});
  document.querySelectorAll('[data-pm]').forEach(el=>el.addEventListener('change',()=>{const t=tenders.find(x=>String(x.id)===el.dataset.tid);if(!t)return;const x=t.postAward?.payments?.[Number(el.dataset.i)];if(!x)return;x[el.dataset.pm]=el.value;saveLocal();renderPaymentManagement();}));
  document.querySelectorAll('[data-pm-delete]').forEach(b=>b.onclick=()=>{const t=tenders.find(x=>String(x.id)===b.dataset.pmDelete);if(t?.postAward?.payments&&confirm('Remove this invoice record?')){t.postAward.payments.splice(Number(b.dataset.i),1);saveLocal();renderPaymentManagement();}});
  document.querySelectorAll('[data-pm-edit]').forEach(b=>b.onclick=()=>{const t=tenders.find(x=>String(x.id)===b.dataset.pmEdit);const i=Number(b.dataset.i),x=t?.postAward?.payments?.[i];if(!t||!x)return;const dlg=document.createElement('div');dlg.className='modal-overlay';dlg.style.cssText='position:fixed;inset:0;background:#0008;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';dlg.innerHTML=`<div style='background:var(--card,#fff);color:var(--text,#111);padding:22px;border-radius:14px;width:min(760px,96vw);max-height:90vh;overflow:auto'><h2>Edit Invoice / Payment</h2><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px'><label>Invoice Number<input id='pme-no' value='${escPM(x.invoiceNo||'')}'></label><label>Invoice Date<input id='pme-date' type='date' value='${escPM(x.invoiceDate||'')}'></label><label>Invoice Amount<input id='pme-amount' type='number' step='0.01' value='${escPM(x.invoiceAmount||0)}'></label><label>Due Date<input id='pme-due' type='date' value='${escPM(x.dueDate||'')}'></label><label>Deductions<input id='pme-ded' type='number' step='0.01' value='${escPM(x.deductions||0)}'></label><label>Total Paid<input id='pme-paid' type='number' step='0.01' value='${escPM(x.paidAmount||0)}'></label><label>Payment Date<input id='pme-pdate' type='date' value='${escPM(x.paymentDate||'')}'></label><label>Voucher / Transaction Reference<input id='pme-voucher' value='${escPM(x.voucher||'')}'></label><label style='grid-column:1/-1'>Payment Details / Remarks<textarea id='pme-details' rows='3'>${escPM(x.paymentDetails||'')}</textarea></label></div><div style='display:flex;gap:10px;justify-content:flex-end;margin-top:18px'><button class='btn' id='pme-cancel'>Cancel</button><button class='btn primary' id='pme-save'>Save Changes</button></div></div>`;document.body.appendChild(dlg);dlg.querySelector('#pme-cancel').onclick=()=>dlg.remove();dlg.querySelector('#pme-save').onclick=()=>{x.invoiceNo=dlg.querySelector('#pme-no').value;x.invoiceDate=dlg.querySelector('#pme-date').value;x.invoiceAmount=dlg.querySelector('#pme-amount').value;x.dueDate=dlg.querySelector('#pme-due').value;x.deductions=dlg.querySelector('#pme-ded').value;x.paidAmount=dlg.querySelector('#pme-paid').value;x.paymentDate=dlg.querySelector('#pme-pdate').value;x.voucher=dlg.querySelector('#pme-voucher').value;x.paymentDetails=dlg.querySelector('#pme-details').value;pmSelectedTenderId=t.id;saveLocal();dlg.remove();renderPaymentManagement();};});
  document.querySelectorAll('[data-pm-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-pm-tab]').forEach(x=>x.classList.toggle('active',x===b));const panel=$('#pmTabPanel');if(!panel||!selected)return;const tab=b.dataset.pmTab;if(tab==='payment'){renderPaymentManagement();return;}let content='';if(tab==='order')content=`<div class="pm-info-grid"><div><small>Order Reference</small><b>${escPM(order.orderRef||'—')}</b></div><div><small>Order Date</small><b>${escPM(order.orderDate||'—')}</b></div><div><small>Order Value</small><b>${money(num(order.orderValue))}</b></div><div><small>Vendor</small><b>${escPM(vendor(selected))}</b></div><div><small>Project Site</small><b>${escPM(selected.projectName||'—')}</b></div></div>`;else if(tab==='delivery')content=`<div class="pm-empty">Delivery records are managed in the selected tender's Post-Award workspace.</div>`;else if(tab==='installation')content=`<div class="pm-info-grid"><div><small>Installation Date</small><b>${escPM(selected.postAward?.installation?.date||selected.postAward?.installationDate||'—')}</b></div><div><small>Status</small><b>${escPM(selected.postAward?.installation?.status||'—')}</b></div><div><small>Remarks</small><b>${escPM(selected.postAward?.installation?.remarks||'—')}</b></div></div>`;else if(tab==='warranty')content=`<div class="pm-info-grid"><div><small>Warranty Start</small><b>${escPM(selected.postAward?.warrantyStart||'—')}</b></div><div><small>Warranty End</small><b>${escPM(selected.postAward?.warrantyEnd||'—')}</b></div><div><small>AMC Start</small><b>${escPM(selected.postAward?.amcStart||'—')}</b></div><div><small>AMC End</small><b>${escPM(selected.postAward?.amcEnd||'—')}</b></div></div>`;else content=`<div class="pm-empty">Documents and correspondence are managed in the selected tender's workspace.</div>`;panel.innerHTML=content;});
  const applyFilters=()=>{const q=$('#pmSearch').value.toLowerCase(),fy=$('#pmFY').value,site=$('#pmSite').value,v=$('#pmVendor').value,st=$('#pmStatus').value;
    const filtered=all.filter(r=>{const text=`${r.t.tenderName||''} ${r.t.projectName||''} ${vendor(r.t)} ${r.t.stageData?.contract_order?.orderRef||''} ${r.x.invoiceNo||''}`.toLowerCase();return (!q||text.includes(q))&&(!fy||fyOf(r.x.invoiceDate)===fy)&&(!site||r.t.projectName===site)&&(!v||vendor(r.t)===v)&&(!st||r.status===st);});
    const agg={inv:0,paid:0,ded:0,net:0,bal:0,overdue:0};filtered.forEach(r=>{agg.inv+=r.inv;agg.paid+=r.paid;agg.ded+=r.ded;agg.net+=r.net;agg.bal+=r.bal;if(r.status==='Overdue')agg.overdue+=r.bal;});
    const right=$('#pmDetail');if(right)right.innerHTML=`<div class="pm-selected-head"><div><h2>Filtered Payment Dashboard</h2><div class="pm-meta-line">${filtered.length} matching invoice record(s)</div></div></div><div class="pm-kpis"><div><small>Total Invoiced</small><b>${money(agg.inv)}</b></div><div><small>Deductions</small><b>${money(agg.ded)}</b></div><div><small>Net Payable</small><b>${money(agg.net)}</b></div><div><small>Total Paid</small><b>${money(agg.paid)}</b></div><div><small>Outstanding</small><b>${money(agg.bal)}</b></div><div><small>Overdue</small><b>${money(agg.overdue)}</b></div></div><h3 style="margin:16px 12px">Filtered Invoice Records</h3><div class="tablewrap"><table class="pm-detail-table"><thead><tr><th>Tender</th><th>Order Ref.</th><th>Vendor</th><th>Invoice No.</th><th>Date</th><th>Amount</th><th>Paid</th><th>Outstanding</th><th>Status</th></tr></thead><tbody>${filtered.map(r=>`<tr><td>${escPM(r.t.tenderName||'—')}</td><td>${escPM(r.t.stageData?.contract_order?.orderRef||'—')}</td><td>${escPM(vendor(r.t))}</td><td>${escPM(r.x.invoiceNo||'—')}</td><td>${escPM(r.x.invoiceDate||'—')}</td><td>${money(r.inv)}</td><td>${money(r.paid)}</td><td>${money(r.bal)}</td><td>${escPM(r.status)}</td></tr>`).join('')||'<tr><td colspan="9">No invoice records match the selected filters.</td></tr>'}</tbody></table></div>`;
    const leftQ=($('#pmTenderSearch')?.value||'').trim().toLowerCase(),lifecycle=$('#pmLifecycleFilter')?.value||'',billStatus=$('#pmBillFilter')?.value||'';document.querySelectorAll('[data-pm-select]').forEach(b=>{const txt=[b.dataset.tendername,b.dataset.bid,b.dataset.order,b.dataset.lifecycle].join(' ').toLowerCase(),life=b.dataset.lifecycle||'',bill=b.dataset.billstatus||'';const lm=!lifecycle||(lifecycle==='Active'&&life==='Active')||(lifecycle==='Completed'&&life==='Completed')||(lifecycle==='Scrapped'&&life==='Scrapped');const bm=!billStatus||(billStatus==='Bill Entered'&&bill!=='Bill Pending')||bill===billStatus;b.style.display=(!leftQ||txt.includes(leftQ))&&lm&&bm?'':'none';});};document.querySelectorAll('[data-pm-select]').forEach(b=>{const t=eligible.find(x=>String(x.id)===b.dataset.pmSelect),rr=all.filter(x=>String(x.t.id)===b.dataset.pmSelect);const tenderMatch=!!t&&(!q||`${t.tenderName} ${t.projectName} ${vendor(t)} ${t.stageData?.contract_order?.orderRef} ${rr.map(x=>x.x.invoiceNo).join(' ')}`.toLowerCase().includes(q))&&(!site||t.projectName===site)&&(!v||vendor(t)===v);const invoiceMatch=!rr.length?(!fy&&!st):rr.some(x=>(!fy||fyOf(x.x.invoiceDate)===fy)&&(!st||x.status===st));b.style.display=tenderMatch&&invoiceMatch?'':'none';});};
  ['pmSearch','pmFY','pmSite','pmVendor','pmStatus'].forEach(id=>$('#'+id).addEventListener(id==='pmSearch'?'input':'change',applyFilters));$('#pmReset').onclick=()=>{['pmSearch','pmFY','pmSite','pmVendor','pmStatus'].forEach(id=>$('#'+id).value='');applyFilters();};applyFilters();
}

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
 <div class="card"><h2>Rate vs Estimate</h2><div class="muted" style="margin-bottom:8px">${rateCaption}. Tenders with contract order values remain visible even when a comparison rate is unavailable.</div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0"><input id="financialSearch" type="search" placeholder="Search tender no., tender, bidder, project…" style="padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;min-width:280px;max-width:100%"><span class="muted" id="financialSearchCount">${rows.length} records</span></div><div class="tablewrap"><table><thead><tr><th>Tender No.</th><th>Tender</th><th>L-1 Bidder</th><th>Estimate</th><th>Rate Used for Comparison</th><th>Difference</th><th>Difference %</th><th>Contract Order Value</th></tr></thead><tbody>${rows.join('')||'<tr><td colspan="8">No financial records available.</td></tr>'}<tr class="financial-total-row"><td colspan="3"><b>TOTAL</b></td><td><b>${money(Etotal)}</b></td><td><b>${money(Rtotal)}</b></td><td><b>${money(Rtotal-Etotal)}</b></td><td>—</td><td><b>${money(Ototal)}</b></td></tr></tbody></table><div class="card financial-savings-summary" style="margin-top:10px"><h3>Overall Savings Summary</h3><div class="grid"><div class="field"><div class="label">Total Comparable Estimate</div><div class="value"><b>${money(Etotal)}</b></div></div><div class="field"><div class="label">Total Comparison Rate</div><div class="value"><b>${money(Rtotal)}</b></div></div><div class="field"><div class="label">Net Savings / (Overrun)</div><div class="value"><b>${money(Etotal-Rtotal)}</b></div></div><div class="field"><div class="label">Savings — below estimate only</div><div class="value"><b>${money(savings)}</b></div></div><div class="field"><div class="label">Total Contract Order Value</div><div class="value"><b>${money(Ototal)}</b></div></div></div></div></div>`;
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
  // Universal print options: user chooses orientation and date/time stamp.
  const orientationChoice=window.prompt("Choose print orientation for this report:\n\n1 = Portrait\n2 = Landscape\n\nEnter 1 or 2", "1");
  if(orientationChoice===null)return;
  const printOrientation=orientationChoice.trim()==="2"?"landscape":"portrait";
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
    @page{size:A4 ${printOrientation};margin:8mm}body{font-family:Arial,"Segoe UI",sans-serif;color:#111;margin:0;line-height:1.18;font-size:9pt}
    h1{font-size:16pt;margin:0 0 3px}.report-main-title{display:block;width:100%;font-size:16pt;font-weight:700;line-height:1.15;white-space:nowrap;overflow:visible;margin:0 0 3px;padding:0}.report-main-title::after{content:"";display:block;clear:both}h2{font-size:11.5pt;margin:5px 0 3px;border-bottom:1px solid #999;padding-bottom:2px}
    h3{font-size:10pt;margin:5px 0 3px}.muted{color:#555}.meta{margin-bottom:5px;font-size:8.5pt}.print-project-heading{margin:8px 0 4px;padding:4px 0;border-bottom:2px solid #222;break-after:avoid}.print-project-heading h2{margin:0;border:0;font-size:12pt}.print-project-heading .muted{font-size:8pt}
    
    .card{border:1px solid #aaa;padding:5px;margin:0 0 5px;break-inside:auto}
    .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.field{border-bottom:1px solid #ddd;padding:2px 0;min-width:0}
    .label{text-transform:uppercase;color:#666;font-weight:bold;font-size:7.5pt}.value{margin-top:1px;word-break:break-word}
    table{border-collapse:collapse;width:100%;margin-top:3px;font-size:8pt}th{background:#222;color:#fff;text-align:left}
    th,td{border:1px solid #aaa;padding:2.5px 3px;vertical-align:top;line-height:1.15}thead{display:table-header-group}
    tr{break-inside:auto;page-break-inside:auto}.stage-record{table-layout:fixed}.stage-record th,.stage-record td{font-size:7.8pt}.stage-record .num{text-align:center}.stage-record .stage-name{font-weight:600}.stage-record .stage-details{overflow-wrap:anywhere}.stage-record .sep{color:#777;padding:0 2px}.bidder-record{table-layout:fixed;font-size:7.2pt;width:100%}.bidder-record th,.bidder-record td{padding:2px 2.5px;overflow-wrap:normal;word-break:normal;line-height:1.1}.bidder-record .col-mse{overflow-wrap:anywhere}.bidder-record .col-bidder{overflow-wrap:break-word}.bidder-record .col-no{width:3%}.bidder-record .col-bidder{width:25%}.bidder-record .col-mse{width:20%}.bidder-record .col-emd-status{width:9%}.bidder-record .col-emd-amt{width:8%}.bidder-record .col-emd-date{width:10%}.bidder-record .col-qual{width:10%}.bidder-record .col-quote{width:10%}.bidder-record .col-rank{width:5%}.comparison-box{margin-top:4px;padding:4px 5px;border:1px solid #bbb;background:#f7f7f7;font-size:8pt}
    .badge{display:inline-block;border:1px solid #999;border-radius:10px;padding:1px 5px}
    .dashboard-print-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:5px 0 7px}
    .dashboard-print-summary .card{min-width:0;margin:0;padding:6px;overflow-wrap:anywhere;break-inside:avoid;page-break-inside:avoid}
    .dashboard-print-summary .card strong{display:inline-block;max-width:100%;font-size:10pt;overflow-wrap:anywhere}
    .dashboard-print-table{table-layout:fixed;width:100%}.dashboard-print-table.security-table{font-size:7.2pt}.dashboard-print-table.security-table th,.dashboard-print-table.security-table td{padding:3px;overflow-wrap:anywhere}
    .dashboard-print-table th,.dashboard-print-table td{overflow-wrap:anywhere;word-break:normal}
    /* v7.0.18 security-register print correction */
    .dashboard-print-table.security-table{table-layout:fixed!important;width:100%!important;font-size:7.2pt!important}
    .dashboard-print-table.security-table th,.dashboard-print-table.security-table td{white-space:normal!important;overflow-wrap:break-word!important;word-break:normal!important;vertical-align:top!important;padding:3px 4px!important}
    .dashboard-print-table.security-table tr{break-inside:avoid!important;page-break-inside:avoid!important}
    /* EMD: bid/tender column wider, numeric and dates compact */
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(1){width:23%!important}
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(2){width:17%!important}
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(3){width:9%!important}
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(4){width:9%!important}
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(5){width:13%!important}
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(6){width:11%!important}
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(7){width:10%!important}
    .dashboard-print-table.security-table:has(th:nth-child(8)) th:nth-child(8){width:8%!important}
    /* PBG nine-column register */
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(1){width:18%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(2){width:17%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(3){width:8%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(4){width:10%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(5){width:9%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(6){width:12%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(7){width:10%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(8){width:8%!important}
    .dashboard-print-table.security-table:has(th:nth-child(9)) th:nth-child(9){width:8%!important}
    
    .dashboard-print-table th:nth-child(1){width:4%}.dashboard-print-table th:nth-child(2){width:17%}.dashboard-print-table th:nth-child(3){width:17%}
    .dashboard-print-table th:nth-child(4){width:8%}.dashboard-print-table th:nth-child(5){width:8%}.dashboard-print-table th:nth-child(6){width:10%}
    .dashboard-print-table th:nth-child(7){width:10%}.dashboard-print-table th:nth-child(8){width:11%}.dashboard-print-table th:nth-child(9){width:15%}
    .dashboard-print-table tr.project-group-row{break-after:avoid;page-break-after:avoid}
    @media print{.dashboard-print-summary{grid-template-columns:repeat(4,minmax(0,1fr))}.dashboard-print-summary .card{break-inside:avoid}}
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
    <div class="dashboard-print-summary">
      <div class="card"><b>Selected Tenders</b><br><strong>${selected.length}</strong></div>
      <div class="card"><b>Active (Register Total)</b><br><strong>${active}</strong></div>
      <div class="card"><b>Completed (Register Total)</b><br><strong>${completed}</strong></div>
      <div class="card"><b>Scrapped (Register Total)</b><br><strong>${scrapped}</strong></div>
      <div class="card"><b>Delivery / Complete in Selection</b><br><strong>${deliveryComplete}</strong></div>
      <div class="card"><b>${pf==="active"?"Active":pf==="completed"?"Completed":pf==="scrapped"?"Scrapped":"Selected"} Tender Estimate</b><br><strong>${money(selectedEstimate)}</strong></div>
      <div class="card"><b>Order Value in Selection</b><br><strong>${money(selected.reduce((sum,t)=>sum+num(t.stageData?.contract_order?.orderValue),0))}</strong></div>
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
