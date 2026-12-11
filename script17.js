
(function(){
 if(window.__v214EMDSummaryClicks)return;window.__v214EMDSummaryClicks=true;
 const n=v=>{const x=Number(String(v??'').replace(/,/g,''));return Number.isFinite(x)?x:0};
 const normStatus=b=>typeof emdDisposition==='function'?emdDisposition(b):'';
 document.addEventListener('click',function(e){
   const card=e.target.closest('.security-summary-combined [data-security-summary="emd"]');
   if(!card)return;
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   const filter=card.dataset.securityFilter||'EMD Records';
   const rows=[];
   const scrapped=t=>typeof tenderIsScrapped==='function'?tenderIsScrapped(t):!!t.scrapped;
   const add=(ref,tender,party,amount,status,date,authority)=>rows.push({ref:ref||'—',tender:tender||'—',party:party||'—',amount:n(amount),status:status||'—',date:date||'',authority:authority||''});
   if(filter!=='External / Manual EMD'){
     (typeof tenders!="undefined"?tenders:[]).forEach(t=>(t.bidders||[]).forEach(b=>{
       const d=normStatus(b);const amount=n(b.emdAmount);
       if(!d||amount<=0)return;
       if(filter==='Scrapped Tenders with EMD'&&!scrapped(t))return;
       if(filter==='Released / Refunded'&&d!=='Released / Refunded')return;
       if(filter==='Forfeited'&&d!=='Forfeited')return;
       if(filter==='Encashed / Realised'&&d!=='Encashed / Realised')return;
       if(filter==='Held / Received'&&d!=='Held / Received')return;
       add(t.bidRef||t.tenderNo,t.tenderName,b.name, d==='Encashed / Realised'&&n(b.emdEncashAmount)>0?b.emdEncashAmount:amount,d,d==='Forfeited'?b.emdForfeitureDate:(d==='Encashed / Realised'?b.emdEncashDate:b.emdReleaseDate),d==='Forfeited'?b.emdForfeitureRef:(d==='Encashed / Realised'?b.emdEncashRef:b.emdReleaseRef));
     }));
   }
   if(filter==='External / Manual EMD'||filter==='All Recorded'||filter==='EMD Records'||['Released / Refunded','Forfeited','Encashed / Realised','Held / Received'].includes(filter)){
     (typeof externalEMDRegister!="undefined"?externalEMDRegister:[]).forEach(x=>{
       const raw=String(x.emdStatus||'');
       const d=raw==='Received / Held'?'Held / Received':raw==='Released / Refunded'?'Released / Refunded':raw==='Forfeited'?'Forfeited':raw==='Encashment Realised'?'Encashed / Realised':'';
       if(!d||n(x.emdAmount)<=0)return;
       if(filter!=='External / Manual EMD'&&filter!=='All Recorded'&&filter!=='EMD Records'&&d!==filter)return;
       add(x.gemBidNo||x.tenderNo,x.tenderName||x.description,x.bidderName,d==='Encashed / Realised'&&n(x.emdEncashAmount)>0?x.emdEncashAmount:x.emdAmount,d,d==='Forfeited'?x.emdForfeitureDate:(d==='Encashed / Realised'?x.emdEncashDate:x.emdReleaseDate),d==='Forfeited'?x.emdForfeitureRef:(d==='Encashed / Realised'?x.emdEncashRef:x.emdReleaseRef));
     });
   }
   const total=rows.reduce((a,r)=>a+n(r.amount),0);
   const title=filter==='All Recorded'?'EMD — All Recorded':`EMD — ${filter}`;
   if(typeof securitySummaryModal==='function')securitySummaryModal(title,rows,'Total Amount',total,false);
   else alert(`${title}: ${rows.length} matching record(s)`);
 },true);
})();
