{{inc:t750.js}}
(function(){
  var rm=matchMedia("(prefers-reduced-motion:reduce)").matches,$=function(s,r){return(r||document).querySelector(s)};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})},money=function(n){return"$"+n.toFixed(2)};
  // the walk-in: each real photo pushes toward its doorway, then the next room fades in
  var w=$("#walk"),sb=$(".sbar");
  if(w){
    var st=$(".stage",w),imgs=w.querySelectorAll(".frame img"),caps=w.querySelectorAll(".cap"),rail=$(".rail b",w),cue=$(".cue",w),n=imgs.length,sbh=0,last=-1;
    imgs.forEach(function(im){im.style.transformOrigin=im.dataset.o});
    var cl=function(x){return x<0?0:x>1?1:x};
    function size(){sbh=sb?sb.offsetHeight:0;document.documentElement.style.setProperty("--sb",sbh+"px")}
    function upd(){
      var r=w.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      var span=r.height-st.offsetHeight,p=cl((sbh-r.top)/span)*n;
      for(var i=0;i<n;i++){var l=p-i;imgs[i].style.opacity=i===0?1:cl((l+.3)/.3);if(!rm)imgs[i].style.transform="scale("+(1+.26*cl((l+.3)/1.3)).toFixed(4)+")"}
      var a=Math.min(n-1,Math.floor(p+.16));if(a!==last){caps.forEach(function(c,i){c.classList.toggle("on",i===a)});last=a}
      rail.style.width=(p/n*100).toFixed(2)+"%";cue.classList.toggle("off",p>.25);
    }
    var tk=false;addEventListener("scroll",function(){if(tk)return;tk=true;requestAnimationFrame(function(){tk=false;upd()})},{passive:true});
    addEventListener("resize",function(){size();upd()});size();upd();
  }
  // tappable dots on the real case photo
  var mp=$(".mphoto"),cats=document.querySelectorAll("#cats details.cat");
  if(mp&&cats.length){
    var lab=$("span",mp);if(lab)lab.textContent="Tap a dot";
    [[24,30,"Coffeecakes",2,""],[73,22,"Streusel",2,"Streusel"],[64,66,"In the case today",4,""]].forEach(function(h){
      var b=document.createElement("button");b.type="button";b.className="hs";b.style.left=h[0]+"%";b.style.top=h[1]+"%";b.innerHTML="<span>"+h[2]+"</span>";
      b.addEventListener("click",function(){var d=cats[h[3]];d.open=true;d.scrollIntoView({block:"center",behavior:rm?"auto":"smooth"});
        if(h[4])d.querySelectorAll(".chips li").forEach(function(li){if(li.textContent===h[4]){li.classList.remove("flash");void li.offsetWidth;li.classList.add("flash")}})});
      mp.appendChild(b);
    });
  }
  // what the bakery sees: the phone follows the box live
  var note=$("#note"),pc=$("#pcount");
  function draw(lines,total,who){
    if(!note)return;var sample=!lines.length;
    if(sample){lines=[{q:2,n:"Pie, full size",fl:"Cherry",p:18.75},{q:1,n:"Coffeecake",fl:"Streusel",p:15.75}];total=53.25}
    note.innerHTML="<h4>"+(who?esc(who.name):"New order request")+"</h4><p class=\"when\">"+(who?"Pickup "+esc(who.pickup.label)+" · "+esc(who.phone):sample?"Sample. Add to the box above to see yours.":"Customer is still building their box")+"</p><ul>"+lines.map(function(l){return"<li><span>"+l.q+" × "+esc(l.fl?l.fl+" "+l.n.toLowerCase().replace(", full size",""):l.n)+"</span><span>"+money(l.p*l.q)+"</span></li>"}).join("")+"</ul><p class=\"t\"><span>Estimated total</span><span>"+money(total)+"</span></p>"+(who?"<div class=\"acts\"><span>Call "+esc(who.name.split(" ")[0])+"</span><span>Mark confirmed</span></div>":"");
    pc.textContent=who?"New":sample?"Sample":"Live";note.classList.remove("pop");void note.offsetWidth;note.classList.add("pop");
  }
  draw([],0);
  window.NDS_BOX_CHANGE=function(box,total){draw(box,total)};
  window.NDS_BOX_DONE=function(o){draw(o.lines,o.total,o);try{localStorage.setItem("conf_usual",JSON.stringify(o.lines.map(function(l){return{id:l.id,fl:l.fl,q:l.q,n:l.n}})))}catch(e){}};
  // my usual: one tap to reorder what you sent last time
  try{var u=JSON.parse(localStorage.getItem("conf_usual")||"null"),tabs=$("#tabs");
    if(u&&u.length&&tabs&&window.NDS_BOX){var d=document.createElement("div");d.className="usual";
      d.innerHTML="<div><b>Welcome back.</b> Your usual: "+u.map(function(l){return l.q+" × "+esc(l.fl||l.n)}).join(", ")+"</div><button type=\"button\">Add my usual</button>";
      tabs.parentNode.insertBefore(d,tabs);$("button",d).addEventListener("click",function(){u.forEach(function(l){window.NDS_BOX.add(l.id,l.fl,l.q)});d.remove();$("#sum").scrollIntoView({block:"nearest",behavior:rm?"auto":"smooth"})})}
  }catch(e){}
})();
