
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
