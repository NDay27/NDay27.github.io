(function(){
  var rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  // photo strip: the centered photo comes forward, dots follow
  var strip=document.querySelector(".strip"),figs=strip?strip.querySelectorAll("figure"):[];
  if(strip&&figs.length){
    var dots=document.createElement("div");dots.className="dots";dots.setAttribute("aria-hidden","true");
    figs.forEach(function(){dots.appendChild(document.createElement("i"))});strip.parentNode.insertBefore(dots,strip.nextSibling);
    var so=new IntersectionObserver(function(es){es.forEach(function(e){var i=Array.prototype.indexOf.call(figs,e.target);e.target.classList.toggle("on",e.isIntersecting);dots.children[i].classList.toggle("on",e.isIntersecting)})},{root:strip,threshold:.6});
    figs.forEach(function(f){so.observe(f)});
  }
  // menu photo drifts as you scroll
  var mp=document.querySelector(".mphoto img");
  if(mp&&!rm&&document.documentElement.classList.contains("t750")){var tick=false;addEventListener("scroll",function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;var r=mp.parentNode.getBoundingClientRect(),v=(r.top+r.height/2-innerHeight/2)/innerHeight;if(v>-1.2&&v<1.2)mp.style.transform="scale(1.14) translateY("+(v*-5).toFixed(2)+"%)"})},{passive:true})}
  // flavor finder across the whole menu
  var cats=document.getElementById("cats"),first=cats&&cats.querySelector("details");
  if(first){
    var f=document.createElement("div");f.className="find";
    f.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" id="q" placeholder="Find a flavor, like cherry" aria-label="Find a flavor" autocomplete="off"><output for="q" aria-live="polite"></output>';
    cats.insertBefore(f,first);
    var q=f.querySelector("input"),out=f.querySelector("output"),ds=cats.querySelectorAll("details.cat"),was=[];
    ds.forEach(function(d){was.push(d.open)});
    q.addEventListener("input",function(){
      var v=q.value.trim().toLowerCase(),n=0;
      ds.forEach(function(d,i){var hit=0;d.querySelectorAll(".chips li").forEach(function(li){var m=v&&li.textContent.toLowerCase().indexOf(v)>-1;li.classList.toggle("hit",!!m);li.classList.toggle("miss",!!v&&!m);if(m)hit++});
        n+=hit;d.classList.toggle("none",!!v&&!hit);d.open=v?hit>0:was[i]});
      out.textContent=!v?"":n?n+(n===1?" match":" matches")+" for “"+q.value.trim()+"”":"No match. Call (309) 263-8702 and ask.";
    });
  }
  // custom cake day must be an open day
  var cd=document.getElementById("cakeday"),dh=document.getElementById("dhint");
  if(cd){var t=new Date();t.setDate(t.getDate()+1);cd.min=t.toISOString().slice(0,10);
    cd.addEventListener("change",function(){if(!cd.value)return;var w=new Date(cd.value+"T12:00:00Z").getUTCDay(),bad=w===0||w===1;dh.textContent=bad?"Closed Sundays and Mondays. Pick Tuesday to Saturday.":"Open that day.";dh.classList.toggle("bad",bad)})}
})();
{{inc:box.js}}
