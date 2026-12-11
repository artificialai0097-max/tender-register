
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
