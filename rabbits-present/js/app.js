// The presentation: scenes, navigation, the owner's picks and the touch controls.
// Every price and total comes from store.js through view() and quote(); this file
// never adds money up itself.
import { PLANS, WEBSITE, BUDGET, AD_COUNT, BENCH, SALE, get, set, reset as resetPicks, subscribe, view, defaults, quote, estimate } from './store.js';
import '../../assets/adslider/ad-slider.js';
import { ADS, VIDEOS, FILM, FAQ, CARDS, FLIPS, STEPS, YOU_DO, WE_DO, VISUALS_LINE, META_RULES, NEXT_STEPS, SITE_FACTS, GIVEAWAY_LINE } from './content.js';
import { reduced, $, $$, FMT, COUNTS, setBound, fill, ripple, toast, createLayers, confetti, createFlow, createPlayer, createFilm } from './ui.js';

const ORDER = ['open', 'hello', 'today', 'how', 'ads', 'site', 'budget', 'plan', 'proposal'];
const NAMES = { open: 'Welcome', hello: 'Hello', today: 'Where you are', how: 'How it works', ads: 'The ads', site: 'Your website', budget: 'Your budget', plan: 'Your plan', proposal: 'Your price' };
const BG = { open: 'open', how: 'how', budget: 'budget', proposal: 'proposal' };
const ASPECT = { feed: 0.8, story: 0.5625, video: 0.5625 };
const POP = '.flips > .flip, .steps > .step, .presets > .preset, .plans .pn';
const COUNT_IN = { proposal: 'always', budget: 'first', plan: 'first' };
const DEEP = new Set(['sh-ad', 'sh-video', 'sh-checkout']);
const NAV_GAP = 320; // ms: a double tap on Continue moves one scene, not two
const CO_GAP = 600; // ms: a double tap in the recap counts once, so it can't skip a step or close it
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
let EASE = 'expo.out'; let scene = 'open'; let tab = 'feed'; let lbAt = 0; let presenting = false;
let wake = null; let wakeAsk = false; let layers; let flow; let player; let film; let world = null;
let tl = null; let deep = false; let swipeAt = 0; let receiptKey = ''; let flipTimers = [];
let coAt = 1; let coT = 0; let resetTo = null; let navAt = 0; let bumpT = 0; let liveT = 0; let rzT = 0;
const visited = new Set(); const bgTimers = new Map();
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
const resolve = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const sceneEl = (n) => $(`.scene[data-scene="${n}"]`);
const icon = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const dens = (day) => 0.18 + 0.82 * ((day - BUDGET.min) / (BUDGET.max - BUDGET.min));
const shown = (el) => !!el && el.getClientRects().length > 0;
function fullView() { const v = view(); return { ...v, ql: Object.fromEntries(v.q.lines.map((l) => [l.id, l])) }; }

/* ---------- Setup ---------- */
function setupGsap() {
  const g = window.gsap;
  if (!g) return;
  const plugins = [window.SplitText, window.CustomEase].filter(Boolean);
  if (plugins.length) g.registerPlugin(...plugins);
  try { window.CustomEase.create('cine', '.16,1,.3,1'); EASE = 'cine'; } catch { /* no CustomEase: expo.out stays */ }
}

function renderAll() {
  const R = (k, html) => { const el = $(`[data-render="${k}"]`); if (el) el.innerHTML = html; };
  // Counts and the stepper amount come from content.js and store.js, so the markup can't drift from them.
  const tabN = { feed: ADS.length, story: ADS.length, video: VIDEOS.length };
  $$('[data-tab]').forEach((b) => { const n = $('.seg-n', b); if (n) n.textContent = String(tabN[b.dataset.tab] ?? ''); });
  $$('[data-act="dayStep"]').forEach((b) => b.setAttribute('aria-label', `${FMT.money(BUDGET.step)} a day ${+b.dataset.arg < 0 ? 'less' : 'more'}`));
  const flipOf = $('.flip-of');
  if (flipOf) flipOf.textContent = String(FLIPS.length);
  R('agenda', ORDER.slice(2).map((n) => `<button type="button" class="chip" data-act="go" data-arg="${n}"><small>${ORDER.indexOf(n)}</small>${esc(NAMES[n])}</button>`).join(''));
  R('flips', FLIPS.map((f, i) => {
    const n = String(i + 1).padStart(2, '0');
    return '<button type="button" class="flip" aria-pressed="false"><span class="flip-in">'
      + `<span class="flip-f"><span class="flip-k">Today</span><span class="flip-t">${esc(f.today)}</span><span class="flip-no" aria-hidden="true">${n}</span><span class="flip-hint" aria-hidden="true">${icon('i-turn')}Tap</span></span>`
      + `<span class="flip-b" aria-hidden="true"><span class="flip-k">With us</span><span class="flip-t">${esc(f.with)}</span><span class="flip-no" aria-hidden="true">${n}</span></span>`
      + '</span></button>';
  }).join(''));
  R('steps', STEPS.map((s, i) => `<li class="step${i ? '' : ' is-on'}"><button type="button" class="step-b" aria-expanded="${!i}" aria-controls="step-p${i}"><span class="step-n" aria-hidden="true">${i + 1}</span><span class="step-t">${esc(s.t)}</span>${icon('i-plus', 'i step-i')}</button><div class="step-p" id="step-p${i}" aria-hidden="${!!i}"><div><p>${esc(s.l)}</p></div></div></li>`).join(''));
  const ticks = (list) => list.map((t) => `<li>${icon('i-check')}<span>${esc(t)}</span></li>`).join('');
  R('youdo', ticks(YOU_DO));
  R('wedo', ticks(WE_DO));
  const pairs = (list) => list.map((x) => `<li><b>${esc(x.t)}</b><span>${esc(x.l)}</span></li>`).join('');
  R('sitefacts', pairs(SITE_FACTS));
  R('nextsteps', pairs(NEXT_STEPS));
  R('faq', FAQ.map((f, i) => `<div class="qa"><button type="button" class="qa-b" aria-expanded="false" aria-controls="qa-p${i}"><span>${esc(f.q)}</span>${icon('i-plus')}</button><div class="qa-p" id="qa-p${i}" aria-hidden="true"><div><p>${esc(f.a)}</p></div></div></div>`).join(''));
  R('dots', ORDER.slice(1).map((n, j) => `<button type="button" class="dot" data-act="go" data-arg="${n}" aria-label="${j + 1}. ${esc(NAMES[n])}"><span></span></button>`).join(''));
  R('presets', BUDGET.presets.map((p) => `<button type="button" class="preset" role="radio" aria-checked="false" data-day="${p.day}"><span class="pr-day"><b>${FMT.money(p.day)}</b><small>a day</small></span><span class="pr-name">${esc(p.name)}</span><span class="pr-line">${esc(p.line)}</span><span class="pr-mo">${FMT.money(estimate(p.day).adMonthly)} a month to Meta</span><span class="pr-tick" aria-hidden="true">${icon('i-check')}</span></button>`).join(''));
  const feats = (list) => `<span class="pn-feat">${list.map((t) => `<span>${icon('i-check')}<span>${esc(t)}</span></span>`).join('')}</span>`;
  // The price and the first line follow the photo-ads slider, so they are bound instead of printed once.
  const planFeats = (p) => `<span class="pn-feat">${p.features.map((t, i) => `<span>${icon('i-check')}<span${i ? '' : ` data-bind="plans.${p.id}.features.0"`}>${esc(t)}</span></span>`).join('')}</span>`;
  const planBtn = (p) => `<button type="button" class="pn" role="radio" aria-checked="false" data-plan="${p.id}"><span class="pn-badge" hidden>Fits your budget</span><span class="pn-name">${esc(p.name)}</span><span class="pn-price"><b data-bind="plans.${p.id}.monthly|money">${FMT.money(p.monthly)}</b><small>a month</small></span><span class="pn-fit">${esc(p.fit)}</span>${planFeats(p)}<span class="pn-tick" aria-hidden="true">${icon('i-check')}</span></button>`;
  R('plans', `<div class="pn-group" role="radiogroup" aria-label="Ads plan">${Object.values(PLANS).map(planBtn).join('')}</div>`
    + `<button type="button" class="pn pn-web" role="switch" aria-checked="false"><span class="sw" aria-hidden="true"></span><span class="sw-l" aria-hidden="true">Not added</span><span class="pn-name">${esc(WEBSITE.name)}</span><span class="pn-price"><b>${FMT.money(WEBSITE.price)}</b><small>one time</small></span><span class="pn-fit">Tap to add or remove it.</span>${feats(WEBSITE.features)}</button>`);
}

function texts() {
  const cents = (n) => `${Math.round(n * 100)}¢`;
  const pct = (n) => `${+(n * 100).toFixed(1)}%`;
  const per100 = (n) => Math.round(n * 100);
  const T = {
    bench: `Based on ${BENCH.source} (${cents(BENCH.cpcLow)} to ${cents(BENCH.cpcHigh)} a click, ${pct(BENCH.ctrLow)} to ${pct(BENCH.ctrHigh)} click rate), assuming ${per100(BENCH.inLow)} to ${per100(BENCH.inHigh)} of every 100 people who tap come in.`,
    visuals: VISUALS_LINE,
    rules: META_RULES,
    defaults: `${view(defaults()).pill}, a ${FMT.money(defaults().sale)} example sale and no giveaway for now`,
    giveaway: GIVEAWAY_LINE,
  };
  $$('[data-text]').forEach((el) => { el.textContent = T[el.dataset.text] ?? ''; });
}

function split() {
  if (reduced || !window.gsap || !window.SplitText) return;
  $$('[data-split]').forEach((el) => {
    try { window.SplitText.create(el, { type: 'words', wordsClass: 'w', mask: 'words', tag: 'span' }); } catch { /* the heading stays whole */ }
  });
}

/* ---------- Painting the picks ---------- */
function paint(animate) {
  const v = fullView();
  renderReceipt(v.q);
  $$('[data-bind]').forEach((el) => {
    const [path, fmt = 'text'] = el.dataset.bind.split('|');
    setBound(el, resolve(v, path), fmt, { animate: animate && !el.closest('[hidden]') });
  });
  $$('[data-show]').forEach((el) => {
    const raw = el.dataset.show;
    const neg = raw.startsWith('!');
    const on = !!resolve(v, neg ? raw.slice(1) : raw);
    el.hidden = neg ? on : !on;
  });
  const r = $('[data-model=day]');
  if (r) {
    r.min = String(BUDGET.min);
    r.max = String(BUDGET.max);
    r.step = String(BUDGET.step);
    if (+r.value !== v.s.day) r.value = String(v.s.day);
    r.setAttribute('aria-valuetext', FMT.day(v.s.day));
    fill(r);
  }
  const ads = $('[data-model=ads]');
  if (ads) {
    // The slider belongs to the picked plan, so its range, words and price follow the pick.
    const c = AD_COUNT[v.s.plan];
    const attrs = { min: c.min, max: c.max, 'min-label': c.minLabel, unit: c.unit, label: `Ads a month on ${v.q.plan.name}`,
      'price-suffix': `a month on ${c.short}`, 'cap-note': `More than ${c.max} a month? That is a custom quote.` };
    for (const [k, val] of Object.entries(attrs)) if (ads.getAttribute(k) !== String(val)) ads.setAttribute(k, String(val));
    ads.toggleAttribute('reduced', reduced);
    ads.value = v.s[c.key];
    ads.price = v.q.plan.monthly;
  }
  $('.pill')?.setAttribute('aria-label', `See your price: ${FMT.money(v.q.firstMonth)} the first month`);
  pickUI(v.s);
}

function renderReceipt(q) {
  const key = q.lines.map((l) => l.id).join('|');
  if (key === receiptKey) return;
  receiptKey = key;
  const body = $('[data-render="receipt"]');
  if (!body) return;
  body.innerHTML = q.lines.map((l) => {
    const note = l.payee === 'meta' ? 'Monthly, to Meta on your card' : l.when === 'once' ? 'One time, to Nolan Day Studio' : 'Monthly, to Nolan Day Studio';
    return `<tr><th scope="row"><span data-bind="ql.${l.id}.label"></span><span class="r-s">${note}</span></th><td data-bind="ql.${l.id}.first|money"></td><td data-bind="ql.${l.id}.after|money"></td></tr>`;
  }).join('');
}

// The plan whose suggested budget is nearest the owner's; a tie goes to the bigger plan.
function fitPlan(day) {
  let best = null;
  let bd = Infinity;
  Object.values(PLANS).forEach((p) => {
    const d = Math.abs(p.fitDay - day);
    if (d <= bd) { bd = d; best = p.id; }
  });
  return best;
}

function pickUI(s) {
  $$('.preset').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.day === s.day)));
  const fit = fitPlan(s.day);
  $$('.pn[data-plan]').forEach((b) => {
    b.setAttribute('aria-checked', String(b.dataset.plan === s.plan));
    const badge = $('.pn-badge', b);
    if (badge) badge.hidden = b.dataset.plan !== fit;
  });
  const web = $('.pn-web');
  if (web) {
    web.setAttribute('aria-checked', String(s.website));
    $('.sw-l', web).textContent = s.website ? 'Added' : 'Not added';
  }
  $$('[data-pick]').forEach((b) => {
    const [k, val] = b.dataset.pick.split(':');
    b.setAttribute('aria-checked', String(s[k] === val));
  });
  roving();
  $$('[data-act="dayStep"]').forEach((b) => setOff(b, +b.dataset.arg < 0 ? s.day <= BUDGET.min : s.day >= BUDGET.max));
  $$('[data-act="saleStep"]').forEach((b) => setOff(b, +b.dataset.arg < 0 ? s.sale <= SALE.min : s.sale >= SALE.max));
}

// Disables a stepper; if it held focus, its partner takes it so focus is never lost.
function setOff(b, off) {
  if (b.disabled === off) return;
  if (off && document.activeElement === b) {
    $$(`[data-act="${b.dataset.act}"]`).find((x) => x !== b && !x.disabled)?.focus({ preventScroll: true });
  }
  b.disabled = off;
}

function roving() {
  $$('.presets, .pn-group, .give').forEach((g) => {
    const rs = $$('[role=radio]', g);
    const on = rs.find((x) => x.getAttribute('aria-checked') === 'true') || rs[0];
    rs.forEach((x) => { x.tabIndex = x === on ? 0 : -1; });
  });
}

/* ---------- Scenes ---------- */
function nav(d) {
  const now = performance.now();
  if (now - navAt < NAV_GAP) return;
  navAt = now;
  if (scene === 'open') { if (d > 0) begin(); return; }
  const i = ORDER.indexOf(scene) + d;
  if (i >= 0 && i < ORDER.length) go(ORDER[i]);
}

function go(name, { force = false, instant = false } = {}) {
  if (!ORDER.includes(name) || (name === scene && !force)) return;
  layers.closeAll();
  tl?.progress(1).kill();
  tl = null;
  const prev = scene;
  const from = sceneEl(prev);
  const to = sceneEl(name);
  const fwd = ORDER.indexOf(name) >= ORDER.indexOf(prev);
  const first = !visited.has(name);
  visited.add(name);
  const ae = document.activeElement;
  // Read before `inert` below blurs it: was focus in the scene that is leaving?
  const focusIn = from !== to && (!ae || ae === document.body || from.contains(ae));
  if (prev !== name) leave(prev);
  scene = name;
  document.documentElement.dataset.scene = name;
  hud();
  bg(name);
  world?.setScene(name);
  to.hidden = false;
  to.inert = false;
  to.scrollTop = 0;
  $$('.scene.is-on').forEach((s) => { if (s !== to) s.classList.remove('is-on'); });
  to.classList.add('is-on');
  enter(name);
  countIn(name, first);
  const done = () => {
    after(name);
    const a = document.activeElement;
    // On the title scene the bars are hidden, so focus left on one of them moves to the scene.
    const lost = !a || a === document.body || !shown(a) || (name === 'open' && !!a.closest('.hud-top,.hud-bot'));
    if (scene === name && (focusIn || lost)) {
      to.tabIndex = -1;
      to.focus({ preventScroll: true });
    }
  };
  const animate = from !== to && !reduced && !!window.gsap && !instant;
  if (!animate) {
    $$('.scene').forEach((s) => { if (s !== to) { s.hidden = true; s.inert = false; } });
    done();
  } else {
    $$('.scene').forEach((s) => { if (s !== to && s !== from) s.hidden = true; });
    from.inert = true;
    tl = gsap.timeline({ onComplete: () => { tl = null; done(); } });
    tl.to(from, {
      autoAlpha: 0, scale: fwd ? 0.96 : 1.04, duration: 0.45, ease: 'power2.in',
      onComplete: () => { from.hidden = true; from.inert = false; gsap.set(from, { clearProps: 'opacity,visibility,transform' }); },
    }, 0);
    tl.fromTo(to, { autoAlpha: 0, scale: fwd ? 1.04 : 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'power3.out', clearProps: 'opacity,visibility,transform' }, 0.15);
  }
  reveal(to, animate ? 0.2 : 0);
}

function reveal(sc, delay) {
  if (reduced || !window.gsap || !sc) return;
  sc._rv?.progress(1).kill();
  const t = gsap.timeline({ delay });
  const words = $$('.w', sc);
  const rv = $$('[data-rv]', sc).filter(shown);
  const pop = $$(POP, sc).filter(shown);
  if (words.length) t.fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 0.95, ease: EASE, stagger: 0.045, clearProps: 'transform' }, 0);
  if (rv.length) t.fromTo(rv, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.07, clearProps: 'opacity,visibility,transform' }, 0.12);
  if (pop.length) t.fromTo(pop, { autoAlpha: 0, y: 34, scale: 0.96, transition: 'none' }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: EASE, stagger: 0.06, clearProps: 'opacity,visibility,transform,transition' }, 0.18);
  sc._rv = t;
}

function countIn(name, first) {
  const mode = COUNT_IN[name];
  if (!mode || (mode === 'first' && !first) || reduced || !window.gsap) return;
  const v = fullView();
  $$('[data-bind]', sceneEl(name)).forEach((el) => {
    const [path, fmt = 'text'] = el.dataset.bind.split('|');
    if (!COUNTS.has(fmt) || el.closest('[hidden]')) return;
    setBound(el, resolve(v, path), fmt, { animate: true, from: 0, delay: 0.35 });
  });
}

function enter(n) { if (n === 'ads') flow.enter(); else if (n === 'site') film.load(); }
function leave(n) { if (n === 'site') film.pause(); }
function after(n) { if (n === 'ads') flow.measure(); world?.layout(); }

function hud() {
  const i = ORDER.indexOf(scene);
  const last = ORDER.length - 1;
  $('.ht-name').textContent = i > 0 ? NAMES[scene] : '';
  $('.ht-n').textContent = i > 0 ? `${i} of ${last}` : '';
  $$('.dot').forEach((d, j) => {
    if (j + 1 === i) d.setAttribute('aria-current', 'step');
    else d.removeAttribute('aria-current');
    d.classList.toggle('is-done', j + 1 < i);
  });
  const back = $('.nav-back');
  const next = $('.nav-next');
  const hadNext = document.activeElement === next;
  back.disabled = i <= 0;
  next.disabled = i >= last;
  $('.bn-s', back).textContent = i > 0 ? NAMES[ORDER[i - 1]] : '';
  $('.bn-s', next).textContent = i < last ? NAMES[ORDER[i + 1]] : '';
  if (hadNext && next.disabled) back.focus({ preventScroll: true });
}

function bg(name) {
  const key = BG[name];
  $$('.bgv').forEach((v) => {
    clearTimeout(bgTimers.get(v));
    const on = !!key && v.dataset.bg === key;
    v.classList.toggle('is-on', on);
    if (on) {
      if (v.preload !== 'auto') v.preload = 'auto';
      if (!reduced && !deep) v.play().catch(() => {});
    } else if (!v.paused) {
      // Keep it playing while it fades out (1.1s in the CSS), then rest it.
      bgTimers.set(v, setTimeout(() => v.pause(), 1100));
    }
  });
  const nextKey = ORDER.slice(ORDER.indexOf(name) + 1).map((n) => BG[n]).find(Boolean);
  const nv = nextKey && $(`.bgv[data-bg="${nextKey}"]`);
  if (nv && nv.preload === 'none') { nv.preload = 'auto'; nv.load(); }
}

// A full-screen layer (ad close-up, video, checkout) rests the moving background.
function onLayer(top) {
  const d = !!top && DEEP.has(top.id);
  if (d === deep) return;
  deep = d;
  $('.bgs')?.classList.toggle('is-dim', d);
  if (d) {
    $$('.bgv').forEach((v) => v.pause());
    world?.pause();
  } else {
    const v = $('.bgv.is-on');
    if (v && !reduced) v.play().catch(() => {});
    world?.resume();
  }
}

/* ---------- Presentation mode ---------- */
function holdPage(e) { e.preventDefault(); e.returnValue = ''; }

function begin() {
  if (!presenting) {
    presenting = true;
    enterFs();
    lockWake();
    try { history.pushState({ rp: 1 }, ''); } catch { /* a sandboxed frame has no history to guard */ }
    addEventListener('beforeunload', holdPage);
  }
  go('hello');
}

// The browser's back gesture steps back a scene instead of leaving the page.
function onPop() {
  if (!presenting) return;
  if (layers.top()) layers.close();
  else if (scene === 'open') layers.open($('#sh-exit'));
  else nav(-1);
  try { history.pushState({ rp: 1 }, ''); } catch { /* no history here */ }
}

function leaveDeck() {
  layers.closeAll();
  if (presenting) {
    presenting = false;
    removeEventListener('beforeunload', holdPage);
    exitFs();
    releaseWake();
    if (history.state?.rp) { try { history.back(); } catch { /* no history here */ } }
  }
  go('open');
}

const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function enterFs() {
  const el = document.documentElement;
  try {
    const p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen?.();
    p?.catch?.(() => {});
  } catch { /* full screen refused: the deck still works in the window */ }
}
function exitFs() {
  if (!fsEl()) return;
  try {
    const p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen?.();
    p?.catch?.(() => {});
  } catch { /* already out */ }
}
const toggleFs = () => (fsEl() ? exitFs() : enterFs());
function fsUI() {
  const b = $('[data-act="fs"]');
  if (!b) return;
  const on = !!fsEl();
  $('.fs-l', b).textContent = on ? 'Exit full screen' : 'Full screen';
  b.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
  $('.i-fs use', b)?.setAttribute('href', on ? '#i-shrink' : '#i-expand');
  b.hidden = !document.fullscreenEnabled && !document.webkitFullscreenEnabled;
}

// Keeps the screen awake while presenting, where the browser allows it.
async function lockWake() {
  if (wake || wakeAsk || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  wakeAsk = true;
  try {
    const w = await navigator.wakeLock.request('screen');
    if (!presenting) { w.release().catch(() => {}); return; }
    wake = w;
    w.addEventListener('release', () => { if (wake === w) wake = null; });
  } catch { /* the browser said no: the screen may dim, nothing else changes */ } finally { wakeAsk = false; }
}
function releaseWake() {
  const w = wake;
  wake = null;
  if (w) Promise.resolve().then(() => w.release()).catch(() => {});
}

/* ---------- Scene controls ---------- */
function flipOne(b, on = !b.classList.contains('is-on')) {
  b.classList.toggle('is-on', on);
  b.setAttribute('aria-pressed', String(on));
  $('.flip-f', b).setAttribute('aria-hidden', String(on));
  $('.flip-b', b).setAttribute('aria-hidden', String(!on));
}
function flipCount() {
  const all = $$('.flip');
  const n = all.filter((b) => b.classList.contains('is-on')).length;
  $('.flip-n').textContent = String(n);
  $('.flip-all-l').textContent = n === all.length ? 'Flip them back' : `Flip all ${WORD[all.length] ?? all.length}`;
}
function flipAll() {
  flipTimers.forEach(clearTimeout);
  flipTimers = [];
  const all = $$('.flip');
  const on = !all.every((b) => b.classList.contains('is-on'));
  if (reduced) { all.forEach((b) => flipOne(b, on)); flipCount(); return; }
  all.forEach((b, i) => flipTimers.push(setTimeout(() => { flipOne(b, on); flipCount(); }, i * 110)));
}

function lap(i) {
  const n = +i;
  $$('.lap-shot').forEach((im, j) => im.classList.toggle('is-on', j === n));
  $$('[data-act="lap"]').forEach((b) => {
    const on = +b.dataset.arg === n;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

// One panel open at a time; tapping the open one closes it.
function accordion(btn, item, group) {
  const it = btn.closest(item);
  const open = !it.classList.contains('is-on');
  $$(item, btn.closest(group)).forEach((x) => {
    const on = x === it && open;
    x.classList.toggle('is-on', on);
    const b = $('[aria-controls]', x);
    b.setAttribute('aria-expanded', String(on));
    $(`#${b.getAttribute('aria-controls')}`)?.setAttribute('aria-hidden', String(!on));
  });
}

function setTab(t) {
  if (!ASPECT[t]) return;
  tab = t;
  $$('[data-tab]').forEach((b) => {
    const on = b.dataset.tab === t;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  const items = t === 'video'
    ? VIDEOS.map((v) => ({ src: v.poster, play: true, tag: v.name, small: v.len, label: `Play video: ${v.name}, ${v.len}` }))
    : ADS.map((a, i) => ({ src: `a/ads/${a.id}-${t}.webp`, label: `Ad ${i + 1} of ${ADS.length}: ${a.kind}` }));
  flow.set(items, ASPECT[t]);
}
function caption(i) {
  if (tab === 'video') {
    const v = VIDEOS[i];
    $('.cap-k').textContent = v.name;
    $('.cap-w').textContent = `${v.len}. ${v.line}`;
  } else {
    const a = ADS[i];
    $('.cap-k').textContent = a.kind;
    $('.cap-w').textContent = a.why;
  }
}
function openItem(i) {
  if (tab === 'video') { layers.open($('#sh-video')); player.open(VIDEOS[i]); return; }
  lbAt = i;
  paintLb();
  layers.open($('#sh-ad'));
}
function paintLb() {
  const a = ADS[lbAt];
  const img = $('.lb-img');
  img.src = `a/ads/${a.id}-${tab}.webp`;
  img.alt = `Sample ${tab === 'story' ? 'story' : 'feed'} ad: ${a.kind}`;
  $('.lb-k').textContent = a.kind;
  $('.lb-t').textContent = a.text;
  $('.lb-w').textContent = a.why;
  $('.lb-n').textContent = `${lbAt + 1} of ${ADS.length}`;
}
function adStep(d) {
  lbAt = (lbAt + d + ADS.length) % ADS.length;
  paintLb();
  flow.go(lbAt, { instant: true });
  layers.returnTo($('#sh-ad'), $('.flow .fi.is-c'));
}

function coStep(n) {
  coT = performance.now();
  coAt = n === 'done' ? 4 : n;
  const co = $('#sh-checkout');
  $$('.co-step', co).forEach((s) => { s.hidden = s.dataset.co !== String(n); });
  $$('.co-steps li', co).forEach((li) => {
    const c = +li.dataset.cs;
    li.classList.toggle('is-on', c === coAt);
    li.classList.toggle('is-done', c < coAt);
    if (c === coAt) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  const done = coAt === 4;
  $('.co-back', co).hidden = done;
  $('.co-next', co).hidden = done;
  $('.co-again', co).hidden = !done;
  $('.co-home', co).hidden = !done;
  if (!done) $('.co-next', co).textContent = ['Looks right', 'Next', 'Save my picks'][coAt - 1];
  $('.co-body', co).scrollTop = 0;
  if (!layers.isOpen(co)) return;
  if (done) {
    confetti($('.confetti', co));
    $('.co-home', co).focus({ preventScroll: true });
    live('Picks saved.');
  } else {
    const h = $(`.co-step[data-co="${coAt}"] .co-t`, co);
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
}

const ACT = {
  begin: () => begin(),
  next: () => nav(1),
  back: () => nav(-1),
  go: (a) => go(a),
  sheet: (a) => layers.open($(`#sh-${a}`)),
  close: () => layers.close(),
  fs: () => toggleFs(),
  askExit: () => layers.open($('#sh-exit')),
  leave: () => leaveDeck(),
  askReset: () => { resetTo = null; layers.open($('#sh-reset')); },
  reset: () => {
    const to = resetTo;
    resetTo = null;
    if (to) layers.closeAll(); else layers.close();
    resetPicks();
    toast(`Back to ${view(defaults()).pill}.`);
    if (to) go(to);
  },
  flipAll: () => flipAll(),
  flowStep: (a) => flow.step(+a),
  adStep: (a) => adStep(+a),
  lap: (a) => lap(a),
  filmPlay: () => film.toggle(),
  dayStep: (a) => set({ day: get().day + +a * BUDGET.step }, 'step'),
  saleStep: (a) => set({ sale: get().sale + +a * SALE.step }, 'sale'),
  checkout: () => { coStep(1); layers.open($('#sh-checkout')); },
  coBack: () => (coAt === 1 ? layers.close() : coStep(coAt - 1)),
  coNext: () => coStep(coAt === 3 ? 'done' : coAt + 1),
  coEdit: (a) => { layers.closeAll(); go(a); },
  // Asks first, over the recap, so one stray tap can't wipe the owner's picks.
  startOver: () => { resetTo = 'budget'; layers.open($('#sh-reset')); },
  vPlay: () => player.toggle(),
  vMute: () => player.mute(),
  vReplay: () => player.replay(),
  vFull: () => player.full(),
};

/* ---------- Input ---------- */
function onClick(e) {
  const t = e.target;
  if (!t.closest) return;
  if (performance.now() - coT < CO_GAP && t.closest('#sh-checkout')) return;
  const act = t.closest('[data-act]');
  if (act) { if (!act.disabled) ACT[act.dataset.act]?.(act.dataset.arg); return; }
  const preset = t.closest('.preset');
  if (preset) { set({ day: +preset.dataset.day }, 'preset'); return; }
  const pn = t.closest('.pn[data-plan]');
  if (pn) { set({ plan: pn.dataset.plan }, 'plan'); return; }
  if (t.closest('.pn-web')) { set({ website: !get().website }, 'website'); return; }
  const pick = t.closest('[data-pick]');
  if (pick) { const [k, val] = pick.dataset.pick.split(':'); set({ [k]: val }, 'pick'); return; }
  const sb = t.closest('.step-b');
  if (sb) { accordion(sb, '.step', '.steps'); return; }
  const qb = t.closest('.qa-b');
  if (qb) { accordion(qb, '.qa', '.faq'); return; }
  const fl = t.closest('.flip');
  if (fl) { flipTimers.forEach(clearTimeout); flipTimers = []; flipOne(fl); flipCount(); return; }
  const tb = t.closest('[data-tab]');
  if (tb) { setTab(tb.dataset.tab); return; }
  if (t.id === 'scrim' || t.id === 'sh-video') { layers.close(); return; }
  if ((t.id === 'sh-ad' || t.classList.contains('lb-fig')) && performance.now() - swipeAt > 300) { layers.close(); return; }
  if (t.closest('.pl-video')) player.toggle();
}

function arrowPick(t, k) {
  const role = t.getAttribute('role');
  const group = t.closest(role === 'tab' ? '[role=tablist]' : '[role=radiogroup]');
  if (!group) return;
  const items = $$(`[role=${role}]`, group).filter((x) => !x.disabled && shown(x));
  const i = items.indexOf(t);
  if (i < 0) return;
  const d = k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1;
  const n = items[(i + d + items.length) % items.length];
  n.focus();
  n.click();
}

function onKey(e) {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key;
  const t = e.target;
  const top = layers.top();
  if (k === 'Tab') { if (top) layers.trap(e); return; }
  if (k === 'Escape') {
    if (top) { e.preventDefault(); layers.close(); } else if (scene !== 'open') { e.preventDefault(); layers.open($('#sh-exit')); }
    return;
  }
  const role = t.getAttribute?.('role');
  if ((role === 'radio' || role === 'tab') && k.startsWith('Arrow')) { e.preventDefault(); arrowPick(t, k); return; }
  if (top) {
    if (top.id === 'sh-ad' && (k === 'ArrowLeft' || k === 'ArrowRight')) { e.preventDefault(); adStep(k === 'ArrowLeft' ? -1 : 1); } else if (top.id === 'sh-video' && k === ' ' && !t.closest('button,input')) { e.preventDefault(); player.toggle(); }
    return;
  }
  if (t.closest?.('input,textarea,select')) return;
  if (k === 'f' || k === 'F') { toggleFs(); return; }
  if (t.closest?.('.flow') && (k === 'ArrowLeft' || k === 'ArrowRight')) {
    e.preventDefault();
    flow.step(k === 'ArrowLeft' ? -1 : 1);
    if (t.classList.contains('fi')) flow.focus();
    return;
  }
  if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); nav(1); return; }
  if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); nav(-1); return; }
  if ((k === ' ' || k === 'Enter') && !t.closest?.('button,a,input,[role]')) { e.preventDefault(); nav(1); return; }
  if (k === 'Home') { e.preventDefault(); if (scene === 'open') begin(); else go('hello'); return; }
  if (k === 'End') { e.preventDefault(); if (scene === 'open') begin(); go('proposal'); }
}

// A sideways finger swipe on a scene moves a scene; anything marked data-nodrag keeps its own drag.
function sceneSwipe(root) {
  let s = null;
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || layers.top() || scene === 'open' || e.target.closest('[data-nodrag],button,input,a,select,textarea')) { s = null; return; }
    s = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
  }, { passive: true });
  root.addEventListener('pointercancel', () => { s = null; });
  root.addEventListener('pointerup', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const dt = Math.max(1, e.timeStamp - s.t);
    s = null;
    const ax = Math.abs(dx);
    if (ax < 1.5 * Math.abs(dy)) return;
    if ((ax > 70 && dt < 700) || (ax / dt > 0.3 && ax > 40)) nav(dx < 0 ? 1 : -1);
  });
}

function lbSwipe(root) {
  let s = null;
  root.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || e.target.closest('button')) { s = null; return; }
    s = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
  }, { passive: true });
  root.addEventListener('pointercancel', () => { s = null; });
  root.addEventListener('pointerup', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const dt = e.timeStamp - s.t;
    s = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy) && dt < 800) { swipeAt = performance.now(); adStep(dx < 0 ? 1 : -1); }
  });
}

// Drag the 3D slab to turn it; a quick tap spins it once.
function slabPointer(el) {
  let d = null;
  el.addEventListener('pointerdown', (e) => {
    if (!world || e.button > 0) return;
    d = { id: e.pointerId, x0: e.clientX, lx: e.clientX, lt: e.timeStamp, t0: e.timeStamp, v: 0, moved: false };
    try { el.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    el.classList.add('is-drag');
    world.slabGrab();
  });
  el.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id || !world) return;
    const dx = e.clientX - d.lx;
    const dt = e.timeStamp - d.lt;
    if (dt > 0) d.v = dx / dt;
    d.lx = e.clientX;
    d.lt = e.timeStamp;
    if (Math.abs(e.clientX - d.x0) > 6) d.moved = true;
    world.slabDrag(dx);
  });
  const end = (e) => {
    if (!d || e.pointerId !== d.id) return;
    const s = d;
    d = null;
    el.classList.remove('is-drag');
    if (!world) return;
    if (!s.moved && e.type === 'pointerup' && e.timeStamp - s.t0 < 300) world.slabSpin();
    else world.slabRelease(e.timeStamp - s.lt > 80 ? 0 : s.v);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

function bindEvents() {
  document.addEventListener('pointerdown', ripple, { passive: true });
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  const r = $('[data-model=day]');
  r?.addEventListener('input', () => set({ day: +r.value }, 'slider'));
  $('[data-model=ads]')?.addEventListener('adslider', (e) => set({ [AD_COUNT[get().plan].key]: e.detail.value }, 'ads'));
  sceneSwipe($('#scenes'));
  lbSwipe($('#sh-ad'));
  const hit = $('.slab-hit');
  if (hit) slabPointer(hit);
  addEventListener('resize', () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => { world?.resize(); if (scene === 'ads') flow.measure(); }, 150);
  });
  sceneEl('proposal')?.addEventListener('scroll', () => world?.layout(), { passive: true });
  // Portrait scenes scroll up and down; a focus jump must never leave one pushed sideways.
  $$('.scene').forEach((s) => s.addEventListener('scroll', () => { if (s.scrollLeft) s.scrollLeft = 0; }, { passive: true }));
  addEventListener('popstate', onPop);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && presenting) lockWake(); });
  document.addEventListener('fullscreenchange', fsUI);
  document.addEventListener('webkitfullscreenchange', fsUI);
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest?.('input,textarea')) e.preventDefault(); });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  subscribe(onPicks);
}

/* ---------- When a pick changes ---------- */
function onPicks(s, prev, changed) {
  paint(true);
  if (changed.includes('day')) world?.setDensity(dens(s.day));
  if (changed.some((k) => k === 'day' || k === 'plan' || k === 'website')) slab();
  const a = quote(prev);
  const b = quote(s);
  if (a.firstMonth !== b.firstMonth || a.monthlyAfter !== b.monthlyAfter) bump(b);
}

function slab() {
  if (!world) return;
  const v = view();
  world.updateSlab({ planLine: v.planLine, day: FMT.day(v.s.day), first: FMT.money(v.q.firstMonth), after: FMT.money(v.q.monthlyAfter) });
}

function bump(q) {
  const p = $('.pill');
  if (p) {
    if (!reduced) p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    p.classList.add('is-bump');
    clearTimeout(bumpT);
    bumpT = setTimeout(() => p.classList.remove('is-bump'), 700);
  }
  clearTimeout(liveT);
  liveT = setTimeout(() => live(`Your price: ${FMT.money(q.firstMonth)} the first month, then ${FMT.money(q.monthlyAfter)} a month.`), 600);
}

function live(msg) {
  const el = $('#live');
  if (!el) return;
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = msg; });
}

/* ---------- 3D layer and start-up ---------- */
async function initWorld() {
  if (new URLSearchParams(location.search).has('no3d')) { noGL(); return; }
  try {
    const { createWorld } = await import('./fx3d.js');
    world = createWorld($('#world'), { cards: CARDS, reduced, onLost: noGL });
    if (!world) { noGL(); return; }
    world.setScene(scene);
    world.setDensity(dens(get().day));
    slab();
    world.resize();
    if (deep) world.pause();
  } catch (err) {
    console.warn('3D layer off:', err);
    noGL();
  }
}
function noGL() {
  document.documentElement.classList.add('no-webgl');
  const c = $('#world');
  if (c) c.hidden = true;
  world = null;
}

function intro() {
  if (reduced || !window.gsap) return;
  const sc = sceneEl('open');
  sc._rv?.progress(1).kill();
  const t = gsap.timeline();
  t.fromTo($$('.lbx', sc), { scaleY: 4.6 }, { scaleY: 1, duration: 1.6, ease: EASE }, 0);
  t.fromTo($$('[data-rv]', sc), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE, stagger: 0.14, clearProps: 'opacity,visibility,transform' }, 0.5);
  t.fromTo($('.wordmark', sc), { letterSpacing: '0.12em' }, { letterSpacing: '0em', duration: 1.8, ease: EASE, clearProps: 'letterSpacing' }, 0.5);
  sc._rv = t;
}

function boot() {
  const html = document.documentElement;
  if (reduced) html.classList.add('rm');
  setupGsap();
  renderAll();
  texts();
  layers = createLayers({
    scrim: $('#scrim'),
    inertEls: [$('#scenes'), $('#hudTop'), $('#hudBot')],
    onChange: onLayer,
    onClose: (el) => { if (el.id === 'sh-video') player.stop(); },
  });
  flow = createFlow($('.flow'), { onChange: caption, onOpen: openItem });
  player = createPlayer($('#sh-video'));
  film = createFilm($('.phone'), FILM, { range: $('.film-range'), playBtn: $('[data-act="filmPlay"]') });
  paint(false);
  setTab('feed');
  flipCount();
  bindEvents();
  fsUI();
  const q = new URLSearchParams(location.search).get('s');
  const deepLink = !!q && ORDER.includes(q) && q !== 'open';
  if (deepLink) go(q, { force: true, instant: true });
  else { visited.add('open'); html.dataset.scene = 'open'; hud(); bg('open'); }
  // Headings are split into words only once their fonts are in, so the words measure right.
  const fontsReady = document.fonts
    ? Promise.all(['1em Anton', '1em Inter', '1em Yellowtail'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready).catch(() => {})
    : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => { setTimeout(r, 1200); })]).then(() => {
    split();
    html.classList.remove('boot');
    if (!deepLink) intro();
  });
  initWorld();
  window.__present = {
    go, next: () => nav(1), back: () => nav(-1), set, reset: resetPicks,
    scene: () => scene, state: () => get(), view: () => view(), quote: () => quote(get()),
    world: () => world, layers: () => layers.top()?.id || null,
  };
}

boot();
