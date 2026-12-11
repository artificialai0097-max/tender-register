
(function(){
  if(window.__v197IntegratedChartsInstalled)return;window.__v197IntegratedChartsInstalled=true;
  const escV=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const countBy=(arr,fn)=>{const m=new Map();arr.forEach(x=>{const k=fn(x)||'Not specified';m.set(k,(m.get(k)||0)+1)});return [...m.entries()].sort((a,b)=>b[1]-a[1]);};
  function charts(){
    const host=document.getElementById('masterControlCentre');if(!host||!Array.isArray(tenders)||document.getElementById('v197IntegratedCharts'))return;
    const all=tenders.filter(t=>!(typeof tenderIsScrapped==='function'&&tenderIsScrapped(t)));
    const active=all.filter(t=>!t.completed),done=all.filter(t=>!!t.completed);
    // Keep the pipeline in the actual procurement timeline order, not by record count.
    const stageCounts=new Map();
    active.forEach(t=>{const n=Number(t.stageIndex);const idx=Number.isInteger(n)&&n>=0&&n<STAGES.length?n:0;stageCounts.set(idx,(stageCounts.get(idx)||0)+1)});
    const groups=STAGES.map((label,idx)=>[label,stageCounts.get(idx)||0,idx]).filter(x=>x[1]>0);
    const total=Math.max(1,...groups.map(x=>x[1]));
    const statuses=[['Active',active.length,'#3157d5'],['Completed',done.length,'#16845b'],['Scrapped',tenders.filter(t=>typeof tenderIsScrapped==='function'?tenderIsScrapped(t):!!t.scrapped).length,'#c7cedb']];
    const sum=statuses.reduce((a,x)=>a+x[1],0)||1;let offset=0;const circumference=2*Math.PI*48;
    const arcs=statuses.map(x=>{const len=x[1]/sum*circumference;const a=`<circle cx="60" cy="60" r="48" fill="none" stroke="${x[2]}" stroke-width="15" stroke-dasharray="${len} ${circumference-len}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>`;offset+=len;return a}).join('');
    const section=document.createElement('section');section.id='v197IntegratedCharts';section.className='v197-charts';
    section.innerHTML=`<div class="v197-chart-card"><div class="v197-chart-heading"><div><h3>Procurement pipeline</h3><div class="v197-chart-sub">Active tenders by current stage · select a stage to filter the register</div></div><span class="badge blue">${active.length} active</span></div><div class="v197-stage-bars">${groups.map(([label,n,stage])=>`<button class="v197-stage-row" type="button" data-v197-stage="${stage}" title="Show ${n} active tender(s) at ${escV(label)}"><span class="v197-stage-label">${escV(label)}</span><span class="v197-bar-track"><span class="v197-bar" style="display:block;width:${Math.max(2,n/total*100)}%"></span></span><span class="v197-stage-count">${n}</span></button>`).join('')||'<div class="muted">No active tenders to chart.</div>'}</div><div class="v197-chart-foot">Uses current tender stage data; no records are changed by viewing this chart.</div></div><div class="v197-chart-card"><div class="v197-chart-heading"><div><h3>Tender status mix</h3><div class="v197-chart-sub">All recorded tenders, excluding no categories</div></div></div><div class="v197-status-layout"><svg class="v197-donut" viewBox="0 0 120 120" role="img" aria-label="Tender status distribution">${arcs}<text x="60" y="57" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${tenders.length}</text><text x="60" y="72" text-anchor="middle" font-size="8" fill="#77849a">TENDERS</text></svg><div class="v197-legend">${statuses.map(x=>`<div class="v197-legend-row"><span class="v197-dot" style="background:${x[2]}"></span><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div></div><div class="v197-chart-foot">Counts reflect the current saved register, including scrapped tenders.</div></div>`;
    const kpi=host.querySelector('.kpirow');if(kpi)kpi.insertAdjacentElement('afterend',section);else host.appendChild(section);
    section.querySelectorAll('[data-v197-stage]').forEach(btn=>btn.addEventListener('click',()=>{
      const stage=Number(btn.dataset.v197Stage);
      const filter=document.getElementById('stageFilter');
      if(!Number.isInteger(stage)||stage<0||!Array.isArray(STAGES)||stage>=STAGES.length||!filter)return;
      // Filter the actual register and rebuild its rows; the chart is a drill-down control.
      filter.value=String(stage);
      filter.dispatchEvent(new Event('change',{bubbles:true}));
      section.querySelectorAll('[data-v197-stage]').forEach(b=>b.classList.toggle('is-selected',b===btn));
      btn.setAttribute('aria-pressed','true');
      document.getElementById('combinedTenderRegister')?.scrollIntoView({behavior:'smooth',block:'start'});
    }));
  }
  const previous=window.renderDashboard;
  if(typeof previous==='function')window.renderDashboard=function(){previous.apply(this,arguments);requestAnimationFrame(()=>{document.getElementById('v197IntegratedCharts')?.remove();charts();});};
  document.addEventListener('click',e=>{if(e.target.closest('.nav[data-view="dashboard"]'))setTimeout(()=>{document.getElementById('v197IntegratedCharts')?.remove();charts()},30)});
})();
