/* R.W. Stoneworks, Pro plan sample. Nolan Day Studio build standard v1.
   One small script: reveals, sketch-to-stone slider, build scene, lightbox, quote builder.
   Everything degrades: without JS the page reads top to bottom with nothing hidden. */
(()=>{
const d=document, root=d.documentElement;
root.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* split headline words for the mask reveal */
d.querySelectorAll('.words').forEach(el=>{
  let i=0;
  const walk=node=>{
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const frag=d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part=>{
          if(!part) return;
          if(/^\s+$/.test(part)){frag.append(part);return}
          const w=d.createElement('span');w.className='w';
          const s=d.createElement('span');s.textContent=part;s.style.setProperty('--i',i++);
          w.append(s);frag.append(w);
        });
        n.replaceWith(frag);
      }else if(n.nodeType===1){walk(n)}
    });
  };
  walk(el);
});

/* draw lengths for line illustrations */
d.querySelectorAll('.ink .d').forEach((p,i)=>{
  try{const len=Math.ceil(p.getTotalLength());p.style.setProperty('--len',len)}catch(e){}
  if(!p.style.getPropertyValue('--i')) p.style.setProperty('--i',i%8);
});

/* reveal on scroll */
const targets=d.querySelectorAll('.rv,.mask,.words,.ink,.steps,[data-count]');
if(reduce||!('IntersectionObserver' in window)){
  targets.forEach(t=>t.classList.add('in'));
}else{
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return;
    e.target.classList.add('in');
    if(e.target.dataset.count) countUp(e.target);
    io.unobserve(e.target);
  }),{rootMargin:'0px 0px -12% 0px',threshold:.12});
  targets.forEach(t=>io.observe(t));
}
function countUp(el){
  const end=parseFloat(el.dataset.count), dec=(el.dataset.count.split('.')[1]||'').length, t0=performance.now(), dur=1200;
  const tick=t=>{const k=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-k,3);el.textContent=(end*e).toFixed(dec);if(k<1)requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
}

/* sketch-to-stone compare: the sketch sweeps away once, then the reader drives it */
d.querySelectorAll('.compare').forEach(c=>{
  const knob=c.querySelector('.knob');
  let pos=100, dragging=false;
  const set=p=>{pos=Math.max(0,Math.min(100,p));c.style.setProperty('--pos',pos+'%');knob&&knob.setAttribute('aria-valuenow',Math.round(pos))};
  const fromEvent=e=>{const r=c.getBoundingClientRect();return (e.clientX-r.left)/r.width*100};
  const ready=()=>{c.classList.add('ready')};
  const sweep=()=>{
    if(reduce){set(50);ready();return}
    const t0=performance.now(), dur=2400, from=100, to=48;
    const step=t=>{if(dragging) return;const k=Math.min(1,(t-t0)/dur), e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;set(from+(to-from)*e);if(k<1)requestAnimationFrame(step);else ready()};
    requestAnimationFrame(step);
  };
  set(100);
  const sk=c.querySelector('.sketch img');
  const go=()=>{
    if(!('IntersectionObserver' in window)){sweep();return}
    const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();setTimeout(sweep,500)}},{threshold:.45});
    o.observe(c);
  };
  if(sk&&!sk.complete){sk.addEventListener('load',go,{once:true});sk.addEventListener('error',()=>{set(0);ready()},{once:true})}else go();
  c.addEventListener('pointerdown',e=>{dragging=true;ready();c.setPointerCapture(e.pointerId);set(fromEvent(e))});
  c.addEventListener('pointermove',e=>{if(dragging)set(fromEvent(e))});
  ['pointerup','pointercancel'].forEach(t=>c.addEventListener(t,()=>{dragging=false}));
  knob&&knob.addEventListener('keydown',e=>{
    const k={ArrowLeft:-5,ArrowRight:5,Home:-100,End:100}[e.key];
    if(k!==undefined){e.preventDefault();dragging=true;ready();set(pos+k)}
  });
});

/* layered build scene (patios page) */
const steps=[...d.querySelectorAll('.layer-step')], layers=[...d.querySelectorAll('.xsec .ly')];
if(steps.length&&layers.length){
  const show=n=>{
    steps.forEach((s,i)=>s.classList.toggle('on',i===n));
    layers.forEach(l=>l.classList.toggle('on',+l.dataset.n<=n));
  };
  if(reduce||!('IntersectionObserver' in window)){steps.forEach(s=>s.classList.add('on'));layers.forEach(l=>l.classList.add('on'))}
  else{
    show(0);
    const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)show(steps.indexOf(e.target))}),{rootMargin:'-45% 0px -45% 0px'});
    steps.forEach(s=>so.observe(s));
  }
}

/* lightbox */
const lb=d.querySelector('.lb');
if(lb){
  const img=lb.querySelector('img'), cap=lb.querySelector('p'), close=lb.querySelector('button');
  let last=null;
  const shut=()=>{lb.classList.remove('on');d.body.style.overflow='';last&&last.focus()};
  d.querySelectorAll('[data-full]').forEach(b=>b.addEventListener('click',()=>{
    last=b;img.src=b.dataset.full;img.alt=b.querySelector('img')?.alt||'';cap.textContent=b.dataset.cap||'';
    lb.classList.add('on');d.body.style.overflow='hidden';close.focus();
  }));
  close.addEventListener('click',shut);
  lb.addEventListener('click',e=>{if(e.target===lb)shut()});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&lb.classList.contains('on'))shut()});
}

/* quote builder: composes a text to R.W. Stoneworks, nothing is sent from the page */
const qb=d.querySelector('#qb');
if(qb){
  const bubble=d.querySelector('.bubble'), send=d.querySelector('#send'), phone=qb.dataset.phone;
  const val=n=>[...qb.querySelectorAll(`[name="${n}"]:checked`)].map(i=>i.value);
  const build=()=>{
    const type=val('type')[0], size=val('size')[0], when=val('when')[0], extras=val('extra');
    const name=qb.querySelector('#nm').value.trim(), town=qb.querySelector('#town').value.trim(), note=qb.querySelector('#note').value.trim();
    let m='Hi R.W. Stoneworks';
    m+=name?`, this is ${name}.`:'.';
    m+=type?` I'm looking for ${type.toLowerCase()}`:' I have a project in mind';
    if(size&&size!=='Not sure yet') m+=`, ${size.toLowerCase()} size`;
    m+='.';
    if(extras.length) m+=` I'd like to add ${extras.join(', ').replace(/, ([^,]*)$/,' and $1').toLowerCase()}.`;
    if(when) m+=` Timing: ${when.toLowerCase()}.`;
    if(town) m+=` I'm in ${town}.`;
    if(note) m+=` ${note}`;
    m+=' Could we set up a time to look at it?';
    bubble.textContent=m;
    if(!reduce){bubble.classList.add('pop');setTimeout(()=>bubble.classList.remove('pop'),180)}
    const ios=/iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);
    send.href=`sms:${phone}${ios?'&':'?'}body=${encodeURIComponent(m)}`;
  };
  qb.addEventListener('input',build);qb.addEventListener('change',build);
  qb.addEventListener('submit',e=>{e.preventDefault();location.href=send.href});
  build();
}
})();
