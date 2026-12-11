
(function(){
  if(window.__v215OptionalDuesPrintInstalled) return;
  window.__v215OptionalDuesPrintInstalled=true;
  const esc215=(v)=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const cash215=(v)=>{try{return typeof money==='function'?money(Number(v)||0):'₹'+(Number(v)||0).toLocaleString('en-IN');}catch(_){return '₹'+(Number(v)||0).toLocaleString('en-IN');}};
  function dueRows215(kind){
    const out=[];
    if(kind==='emd'){
      const ns=(Array.isArray(window.emdReleaseNotifications))?window.emdReleaseNotifications:((typeof emdReleaseNotifications!=='undefined' && Array.isArray(emdReleaseNotifications))?emdReleaseNotifications:[]);
      ns.forEach(n=>out.push({
        ref:(n.t&&(n.t.bidRef||n.t.tenderNo))||'—',
        tender:(n.t&&n.t.tenderName)||'Tender',
        party:(n.b&&n.b.name)||'—',
        amount:n.b&&n.b.emdAmount,
        status:(n.b&&(n.b.emdStatus||n.b.emdReleased))||'Pending release',
        reason:n.reason||n.title||'EMD action pending'
      }));
    } else {
      const seen=new Set();
      const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
      const dayDiff=(date)=>{const v=String(date||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;const a=new Date(todayISO()+'T00:00:00'),b=new Date(v+'T00:00:00');if(Number.isNaN(b.getTime()))return null;return Math.floor((b-a)/86400000)};
      const isReleased=(p)=>String(p?.released||'').toLowerCase()==='yes'||/released|returned|claimed|invoked|realised|realized/i.test(String(p?.status||''));
      const isNotRequired=(p)=>String(p?.required||p?.pbgRequired||'').toLowerCase()==='no'||String(p?.status||'').toLowerCase()==='not required';
      const isReceived=(p)=>String(p?.paid||'').toLowerCase()==='yes'||/^(received|paid|paid \/ received|held \/ received)$/i.test(String(p?.status||''));
      const add=(key,row)=>{if(seen.has(key))return;seen.add(key);out.push(row)};
      const ts=(typeof tenders!=='undefined'&&Array.isArray(tenders))?tenders:[];
      ts.forEach(t=>{
        const co=t.stageData&&t.stageData.contract_order||{},p=t.stageData&&t.stageData.pbg_payment||{};
        const scrapped=!!t.scrapped||/scrapped/i.test(String(t.currentStatus||''));
        const finalized=!!(String(co.orderRef||'').trim()||String(co.orderDate||'').trim());
        if(scrapped||!finalized||isNotRequired(p))return;
        const status=String(p.status||'').trim();
        const pending=!isReceived(p)&&!isReleased(p);
        const expiryDiff=dayDiff(p.validTo);
        const expiryAction=expiryDiff!==null&&expiryDiff<=30&&!isReleased(p);
        if(!pending&&!expiryAction)return;
        const reasons=[];
        if(pending)reasons.push('PBG submission/receipt pending after Contract Order'+(p.dueDate?` (due ${p.dueDate})`:''));
        if(expiryAction)reasons.push(expiryDiff<0?`PBG expired on ${p.validTo}; review release/extension action`:expiryDiff===0?`PBG expires today (${p.validTo})`: `PBG expires on ${p.validTo} (${expiryDiff} days remaining)`);
        add('t:'+t.id,{ref:t.bidRef||t.tenderNo||co.orderRef||'—',tender:t.tenderName||'Tender',party:co.l1Bidder||'—',amount:p.pbgAmount||co.orderValue,status:status||(pending?'Submission pending':'Held / Received'),reason:reasons.join('; ')});
      });
      const ext=(typeof externalPBGRegister!=='undefined'&&Array.isArray(externalPBGRegister))?externalPBGRegister:[];
      ext.forEach(x=>{
        const status=String(x.status||'').trim(),released=/released|returned|claimed|invoked|realised|realized/i.test(status)||String(x.released||'').toLowerCase()==='yes';
        if(released)return;
        const expiryDiff=dayDiff(x.validTo);
        const pending=/pending|not received|awaiting/i.test(status);
        const expiryAction=expiryDiff!==null&&expiryDiff<=30;
        if(!pending&&!expiryAction)return;
        const reasons=[];
        if(pending)reasons.push('External/manual PBG is recorded as pending');
        if(expiryAction)reasons.push(expiryDiff<0?`PBG expired on ${x.validTo}; review release/extension action`:expiryDiff===0?`PBG expires today (${x.validTo})`:`PBG expires on ${x.validTo} (${expiryDiff} days remaining)`);
        add('x:'+x.id,{ref:x.reference||x.refNo||x.contractOrderRef||x.tenderNo||'—',tender:x.tenderName||x.itemName||'External / Manual PBG',party:x.contractorName||x.beneficiary||x.supplier||'—',amount:x.pbgAmount,status:status||'Held / Received',reason:reasons.join('; ')});
      });
    }
    return out;
  }
  function duesHtml215(kind){
    const rows=dueRows215(kind);
    const title=kind==='emd'?'EMD dues / release actions':'PBG dues / submission and expiry actions';
    const body=rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc215(r.ref)}</td><td>${esc215(r.tender)}</td><td>${esc215(r.party)}</td><td>${esc215(r.status)}</td><td>${esc215(cash215(r.amount))}</td><td>${esc215(r.reason)}</td></tr>`).join('');
    return `<section class="v215-dues-print" style="margin-top:18px;break-inside:auto;page-break-inside:auto"><h2 style="font-size:14pt;border-bottom:1px solid #64748b;padding-bottom:5px">${title}</h2><p>Included separately at print time • Printed ${esc215(new Date().toLocaleString('en-IN'))} • ${rows.length} record(s)</p><table style="width:100%;border-collapse:collapse;font-size:8.5pt"><thead><tr>${['#','Reference','Tender / Item','Bidder / Party','Status','Amount','Action due'].map(x=>`<th style="border:1px solid #9ca3af;background:#e2e8f0;padding:5px;text-align:left">${x}</th>`).join('')}</tr></thead><tbody>${body||'<tr><td colspan="7" style="border:1px solid #9ca3af;padding:8px">No outstanding dues or release/expiry actions identified.</td></tr>'}</tbody></table></section>`;
  }
  if(typeof printHtml==='function'){
    const prior=printHtml;
    printHtml=function(content,title){
      const t=String(title||'');
      const emd=/EMD/i.test(t) && !/Pending EMD Release \/ Disposition/i.test(t);
      const pbg=/PBG/i.test(t) && !/Pending PBG Release \/ Disposition/i.test(t);
      if(emd||pbg){
        const include=window.confirm(`Include ${emd?'EMD':'PBG'} dues/actions as a separate section in this print?\n\nOK = Include dues\nCancel = Print main report only`);
        if(include) content+=duesHtml215(emd?'emd':'pbg');
      }
      return prior.call(this,content,title);
    };
  }
})();
