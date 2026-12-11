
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
