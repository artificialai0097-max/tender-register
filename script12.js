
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
