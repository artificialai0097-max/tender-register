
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
