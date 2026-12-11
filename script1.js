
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
