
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
