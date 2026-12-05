// Build your box: order request from the bakery's listed prices (preview, nothing is sent)
(function(){
  var PIES=["Apple","Apples and Cream","Apple Blueberry","Apple Blackberry","Caramel Apple","Apricot","Blackberry Sour Cream","Blueberry","Cherry","Cherry Raspberry","Peach","Peach Blackberry","Peaches and Cream","Rhubarb","Blueberry Rhubarb","Strawberry Rhubarb","Tripleberry","Banana","Butterscotch","Chocolate","Creme de Menthe","Coconut","Florida Key Lime","Lemon","Turtle","Peanut Butter","Raisin"];
  var SEAS=["Strawberry","Pumpkin","Pecan","Mince","Pumpkin Pecan"];
  var COOK=["Chocolate Chip","Crispy Sugar","Peanut Butter","Oatmeal Raisin","Oatmeal Pecan Chocolate Chip","Pumpkin Chocolate Chip","Thumbprints","Sour Cream Chocolate Chip","Double Chocolate Chip","Snickerdoodle"];
  var CC=["Cinnamon","Pecan","Streusel","Raisin","Walnut","Raisin and Walnut Combo"];
  var GROUPS=[
    {t:"Pies",i:[{id:"pie",n:"Pie, full size",p:18.75,f:PIES,s:SEAS},{id:"mini",n:"Mini pie",p:8.9,f:PIES,s:SEAS}]},
    {t:"Cookies",i:[{id:"ck",n:"Cookies, one dozen",p:11.4,f:COOK},{id:"ic6",n:"Iced sugar cookies, half dozen",p:11.4},{id:"ic12",n:"Iced sugar cookies, one dozen",p:22.8}]},
    {t:"Coffeecakes",i:[{id:"cc",n:"Coffeecake",p:15.75,f:CC},{id:"ind",n:"Individual coffeecakes, one dozen",p:22.5,f:["Cinnamon","Fruit filled"]},{id:"pind",n:"Pecan individual coffeecake",p:2.45}]},
    {t:"Cupcakes",i:[{id:"cu6",n:"Cupcakes, half dozen",p:12},{id:"cu12",n:"Cupcakes, one dozen",p:24}]}
  ];
  var H={2:[6,17],3:[6,17],4:[6,17],5:[6,17],6:[6,15]},DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var $=function(s,r){return(r||document).querySelector(s)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
  var money=function(n){return"$"+n.toFixed(2)},hr=function(h){return(h>12?h-12:h)+(h>=12?" pm":" am")};
  var tabs=$("#tabs"),items=$("#items"),lines=$("#lines"),tot=$("#tot"),empty=$("#empty"),form=$("#boxf"),done=$("#done"),days=$("#days"),time=$("#time");
  if(!tabs)return;
  var box=[],dockA=$(".dock a"),dockTxt=dockA?dockA.textContent:"",dockHref=dockA?dockA.getAttribute("href"):"";
  function find(id){for(var g=0;g<GROUPS.length;g++)for(var k=0;k<GROUPS[g].i.length;k++)if(GROUPS[g].i[k].id===id)return GROUPS[g].i[k]}
  function showGroup(gi){
    Array.prototype.forEach.call(tabs.children,function(b,i){b.setAttribute("aria-selected",i===gi?"true":"false")});
    items.innerHTML=GROUPS[gi].i.map(function(it){
      var sel=it.f?'<select aria-label="Flavor for '+esc(it.n)+'">'+it.f.map(function(o){return"<option>"+esc(o)+"</option>"}).join("")+(it.s?'<optgroup label="Seasonal, ask what is baking">'+it.s.map(function(o){return"<option>"+esc(o)+"</option>"}).join("")+"</optgroup>":"")+"</select>":"";
      return'<div class="it'+(it.f?"":" nof")+'"><div class="itn"><b>'+esc(it.n)+'</b><span>'+(it.f?it.f.length+(it.s?it.s.length:0)+" flavors":"Ready to box")+'</span></div><span class="pz">'+money(it.p)+"</span>"+sel+'<button type="button" class="add" data-id="'+it.id+'">Add to box</button></div>';
    }).join("");
  }
  GROUPS.forEach(function(g,i){var b=document.createElement("button");b.type="button";b.setAttribute("role","tab");b.textContent=g.t;b.addEventListener("click",function(){showGroup(i)});tabs.appendChild(b)});
  showGroup(0);
  function add(id,fl,q){var it=find(id);if(!it)return;var key=id+"|"+(fl||"");for(var i=0;i<box.length;i++)if(box[i].k===key){box[i].q+=q||1;return render()}box.push({k:key,id:id,n:it.n,fl:fl||"",p:it.p,q:q||1});render()}
  items.addEventListener("click",function(e){var b=e.target.closest(".add");if(!b)return;var s=$("select",b.parentNode);add(b.dataset.id,s?s.value:"");b.textContent="Added";b.classList.add("ok");setTimeout(function(){b.textContent="Add to box";b.classList.remove("ok")},900)});
  lines.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var i=+b.dataset.i;box[i].q+=b.dataset.d==="+"?1:-1;if(box[i].q<1)box.splice(i,1);render()});
  function total(){return box.reduce(function(a,l){return a+l.p*l.q},0)}
  function count(){return box.reduce(function(a,l){return a+l.q},0)}
  function render(){
    lines.innerHTML=box.map(function(l,i){return"<li><div><b>"+esc(l.fl?l.fl:l.n)+"</b>"+(l.fl?"<small>"+esc(l.n)+"</small>":"")+'</div><span class="qty"><button type="button" data-i="'+i+'" data-d="-" aria-label="One less">−</button><span>'+l.q+'</span><button type="button" data-i="'+i+'" data-d="+" aria-label="One more">+</button></span><span class="lp">'+money(l.p*l.q)+"</span></li>"}).join("");
    empty.hidden=box.length>0;tot.textContent=money(total());tot.classList.remove("bump");void tot.offsetWidth;tot.classList.add("bump");
    if(dockA){if(box.length){dockA.textContent="Your box · "+money(total());dockA.setAttribute("href","#sum");dockA.classList.add("has")}else{dockA.textContent=dockTxt;dockA.setAttribute("href",dockHref);dockA.classList.remove("has")}}
    form.hidden=false;done.hidden=true;form.querySelector(".sent").textContent="";
    if(window.NDS_BOX_CHANGE)window.NDS_BOX_CHANGE(box,total());
  }
  // next five open days, in the bakery's time zone
  var p={};new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date()).forEach(function(x){p[x.type]=+x.value});
  var base=Date.UTC(p.year,p.month-1,p.day,12),opts=[];
  for(var i=1;opts.length<5&&i<15;i++){var d=new Date(base+i*864e5);if(H[d.getUTCDay()])opts.push(d)}
  days.innerHTML=opts.map(function(d,i){return'<label><input type="radio" name="day" value="'+d.toISOString().slice(0,10)+'"'+(i===0?" checked":"")+"><span>"+DN[d.getUTCDay()]+"<b>"+d.getUTCDate()+"</b>"+MN[d.getUTCMonth()]+"</span></label>"}).join("");
  function fillTimes(){var v=form.elements.day.value,d=new Date(v+"T12:00:00Z"),h=H[d.getUTCDay()],o="";for(var t=h[0];t<h[1];t++)o+='<option value="'+t+'"'+(t===10?" selected":"")+">"+hr(t)+"</option>";time.innerHTML=o}
  days.addEventListener("change",fillTimes);fillTimes();
  function pickup(){var v=form.elements.day.value,d=new Date(v+"T12:00:00Z");return{iso:v,h:+time.value,label:DN[d.getUTCDay()]+", "+MN[d.getUTCMonth()]+" "+d.getUTCDate()+" at "+hr(+time.value)}}
  form.addEventListener("submit",function(e){
    e.preventDefault();var m=form.querySelector(".sent"),n=form.elements.name.value.trim(),ph=form.elements.phone.value.trim();
    if(!box.length){m.textContent="Add something to your box first.";return}
    if(!n||ph.replace(/\D/g,"").length<7){m.textContent="Add your name and a phone number so the bakery can confirm.";return}
    var pk=pickup(),order={name:n,phone:ph,pickup:pk,lines:box.map(function(l){return{n:l.n,fl:l.fl,q:l.q,p:l.p,id:l.id}}),total:total(),count:count()};
    done.innerHTML="<h4>Request ready, "+esc(n.split(" ")[0])+".</h4><p><b>Pickup "+esc(pk.label)+"</b> at 131 S. Plum Ave.</p><ul>"+order.lines.map(function(l){return"<li>"+l.q+" × "+esc(l.fl?l.fl+" ("+l.n.toLowerCase()+")":l.n)+"</li>"}).join("")+"</ul><p>Estimated total <b>"+money(order.total)+"</b>. On the live site this lands on the bakery's phone and they call you to confirm. This is a preview, so nothing was sent.</p><div class=\"row\"><button type=\"button\" class=\"btn dark\" id=\"ics\">Add pickup to calendar</button><button type=\"button\" class=\"btn line\" id=\"again\">Change my box</button></div>";
    form.hidden=true;done.hidden=false;done.scrollIntoView({block:"nearest",behavior:"smooth"});
    $("#again").addEventListener("click",function(){form.hidden=false;done.hidden=true});
    $("#ics").addEventListener("click",function(){
      var z=function(x){return(x<10?"0":"")+x},dt=pk.iso.replace(/-/g,""),ics="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//The Confectionery//Pickup//EN\r\nBEGIN:VEVENT\r\nUID:"+Date.now()+"@theconfectionery\r\nDTSTART:"+dt+"T"+z(pk.h)+"0000\r\nDTEND:"+dt+"T"+z(pk.h)+"3000\r\nSUMMARY:Pick up bakery order at The Confectionery\r\nLOCATION:131 S. Plum Ave\\, Morton\\, IL 61550\r\nDESCRIPTION:"+order.lines.map(function(l){return l.q+" x "+(l.fl?l.fl+" ":"")+l.n}).join("\\n")+"\\n(309) 263-8702\r\nEND:VEVENT\r\nEND:VCALENDAR";
      var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="bakery-pickup.ics";document.body.appendChild(a);a.click();a.remove();
    });
    if(window.NDS_BOX_DONE)window.NDS_BOX_DONE(order);
  });
  window.NDS_BOX={add:add,clear:function(){box=[];render()},get:function(){return box}};
})();
