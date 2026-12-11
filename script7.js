
(function(){
  const canvas=document.getElementById("cosmicCanvas"),ctx=canvas&&canvas.getContext("2d");
  if(!canvas||!ctx)return;
  let stars=[],raf=0,lastStage=null,lastScroll=-1,reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cols=["#7b8cff","#66d9ff","#a68cff","#7cf2d0","#ffd36a","#8bb8ff","#b8a1ff","#6fe7ff","#ff9fda","#ffd166","#8ff0c5","#9eb8ff"];
  function resize(){
    const d=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.floor(innerWidth*d);canvas.height=Math.floor(innerHeight*d);
    canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";ctx.setTransform(d,0,0,d,0,0);
    const n=Math.min(240,Math.max(90,Math.floor(innerWidth*innerHeight/6800)));
    stars=Array.from({length:n},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,z:.15+Math.random()*.85,r:.35+Math.random()*1.25,a:.22+Math.random()*.7,p:Math.random()*6.28}));
  }
  function stage(){
    const active=document.querySelector(".stagepill.active");
    return active?String(active.textContent||"").replace(/^\\s*\\d+\\.\\s*/,"").trim():"";
  }
  function colorFor(name){
    if(!name)return cols[0];
    let n=0;for(const c of name)n=(n*31+c.charCodeAt(0))>>>0;
    return cols[n%cols.length];
  }
  function setScrollVars(){
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight),p=Math.max(0,Math.min(1,scrollY/max));
    document.body.style.setProperty("--cosmic-scroll-y",Math.round(p*140)+"px");
    document.body.style.setProperty("--cosmic-scroll-x",Math.round(Math.sin(p*Math.PI*2)*90)+"px");
    return p;
  }
  function draw(ts){
    if(!document.body.classList.contains("theme-cosmic")){
      ctx.clearRect(0,0,innerWidth,innerHeight);return;
    }
    const p=setScrollVars(),name=stage(),col=colorFor(name);
    ctx.clearRect(0,0,innerWidth,innerHeight);
    const cx=innerWidth*(.50+Math.sin(p*Math.PI*2)*.08),cy=innerHeight*(.20+p*.22);
    const bg=ctx.createRadialGradient(cx,cy,0,innerWidth*.5,innerHeight*.52,Math.max(innerWidth,innerHeight)*.9);
    bg.addColorStop(0,"rgba(65,88,190,.20)");bg.addColorStop(.42,"rgba(19,31,82,.09)");bg.addColorStop(1,"rgba(1,4,15,.84)");
    ctx.fillStyle=bg;ctx.fillRect(0,0,innerWidth,innerHeight);
    // Moving nebula ribbons.
    for(let k=0;k<2;k++){
      ctx.save();ctx.translate(innerWidth*(.58-p*.18),innerHeight*(.48+k*.15));ctx.rotate(-.16+p*.28);
      const ng=ctx.createRadialGradient(0,0,0,0,0,Math.max(innerWidth,innerHeight)*(.38+k*.07));
      ng.addColorStop(0,col+"18");ng.addColorStop(.48,col+"08");ng.addColorStop(1,"transparent");
      ctx.fillStyle=ng;ctx.beginPath();ctx.ellipse(0,0,Math.max(innerWidth,innerHeight)*(.58),Math.max(innerWidth,innerHeight)*(.075),0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    stars.forEach(st=>{
      const drift=scrollY*st.z*.045,yy=(st.y-drift+innerHeight*2)%innerHeight;
      const x=(st.x+p*innerWidth*st.z*.18)%innerWidth;
      const tw=.72+.28*Math.sin(ts*.0014+st.p);
      ctx.globalAlpha=st.a*tw;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,yy,st.r*(.5+st.z),0,Math.PI*2);ctx.fill();
      if(st.z>.82){ctx.globalAlpha*=.18;ctx.fillRect(x-3,yy,x+3,yy)}
    });
    ctx.globalAlpha=1;
    if(name!==lastStage){
      const pulse=document.getElementById("cosmicStagePulse");
      if(pulse){
        pulse.style.background="radial-gradient(circle at 50% 27%,"+col+"66,transparent 43%)";
        if(!reduced)pulse.animate([{opacity:0},{opacity:.60},{opacity:.10}],{duration:900,easing:"ease-out"});
      }
      lastStage=name;
    }
    lastScroll=scrollY;
    if(!reduced)raf=requestAnimationFrame(draw);
  }
  function start(){
    if(raf)cancelAnimationFrame(raf);raf=0;resize();
    if(reduced)draw(0);else raf=requestAnimationFrame(draw);
  }
  addEventListener("resize",resize,{passive:true});
  addEventListener("scroll",()=>{if(reduced)draw(0)},{passive:true});
  const mo=new MutationObserver(()=>start());
  mo.observe(document.body,{attributes:true,attributeFilter:["class"]});
  // Watch stage changes without touching application state.
  const stageMo=new MutationObserver(()=>{if(document.body.classList.contains("theme-cosmic")&&!reduced)draw(performance.now())});
  stageMo.observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]});
  start();
})();
