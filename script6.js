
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
