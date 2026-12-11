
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
