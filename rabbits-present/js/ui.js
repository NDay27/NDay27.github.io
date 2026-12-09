// Shared pieces of the presentation: number formats, bound text that counts up,
// press ripples, layered dialogs, the ad carousel, the video player and the
// walk-in film on the phone. Nothing here holds a price; values come from store.js.

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  || new URLSearchParams(location.search).has('rm');

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// visibility:hidden keeps an element's boxes but makes it unfocusable, so it counts as not shown.
const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
const swapIcon = (btn, id) => btn.querySelector('use')?.setAttribute('href', id);

/* ---------- Formats ---------- */
const int = (n) => Math.round(n).toLocaleString('en-US');
const k = (n) => (n < 1000 ? int(n) : `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}K`);

export const FMT = {
  int,
  money: (n) => `$${int(n)}`,
  range: ([a, b]) => `${int(a)}–${int(b)}`,
  krange: ([a, b]) => `${k(a)}–${k(b)}`,
  mrange: ([a, b]) => `$${int(a)}–$${int(b)}`,
  day: (n) => `$${int(n)} a day`,
  cents: (n) => `$${n.toFixed(2)}`,
  pct: (v) => `${+(v * 100).toFixed(2)}%`,
  text: (v) => String(v ?? ''),
};
// Formats whose values are numbers, so a change can count up instead of jumping.
export const COUNTS = new Set(['int', 'money', 'range', 'krange', 'mrange']);

const same = (a, b) => (Array.isArray(a)
  ? Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i])
  : a === b);
const lerp = (a, b, t) => (Array.isArray(b)
  ? b.map((x, i) => { const s = Array.isArray(a) ? a[i] : a; return s + (x - s) * t; })
  : a + (b - a) * t);

// Writes one bound value. Counting values tween from what is on screen now, so a
// quick second change never jumps back; `from` forces a count-in (from zero).
export function setBound(el, v, fmt = 'text', { animate = false, from, delay = 0 } = {}) {
  const f = FMT[fmt] || FMT.text;
  if (from === undefined && el._painted && same(el._v, v)) return;
  el._painted = true;
  el._v = v;
  el._t?.kill();
  el._t = null;
  const can = animate && COUNTS.has(fmt) && !reduced && !!window.gsap;
  const cur = el._cur !== undefined && Array.isArray(el._cur) === Array.isArray(v) ? el._cur : v;
  const start = from ?? cur;
  if (!can || (from === undefined && same(start, v))) { el._cur = v; el.textContent = f(v); return; }
  const p = { t: 0 };
  el._cur = lerp(start, v, 0);
  el.textContent = f(el._cur);
  el._t = gsap.to(p, {
    t: 1, duration: 0.9, delay, ease: 'power3.out',
    onUpdate: () => { el._cur = lerp(start, v, p.t); el.textContent = f(el._cur); },
    onComplete: () => { el._cur = v; el.textContent = f(v); el._t = null; },
  });
}

// Paints the filled part of a range track.
export function fill(r) {
  const min = +r.min || 0;
  const max = r.max === '' ? 100 : +r.max;
  r.style.setProperty('--p', `${max > min ? ((+r.value - min) / (max - min)) * 100 : 0}%`);
}

/* ---------- Press ripple and toast ---------- */
const RIPPLE = '.btn:not(.btn-begin),.chip,.btn-icon,.btn-hud,.pill,.preset,.pn,.seg button,.step-b,.qa-b,.btn-round';

export function ripple(e) {
  if (reduced) return;
  const host = e.target.closest?.(RIPPLE);
  if (!host || host.disabled) return;
  const r = host.getBoundingClientRect();
  const d = Math.max(r.width, r.height) * 2.2;
  const s = document.createElement('span');
  s.className = 'rip';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  host.appendChild(s);
  const a = s.animate(
    [{ transform: 'scale(0)', opacity: 0.28 }, { transform: 'scale(1)', opacity: 0 }],
    { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
  const done = () => s.remove();
  a.onfinish = done;
  a.oncancel = done;
}

let toastT = 0;
export function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('is-on'), 2200);
}

/* ---------- Layers (sheets, lightbox, player, checkout) ---------- */
const DEEP = new Set(['sh-ad', 'sh-video', 'sh-checkout']);
const FOCUSABLE = 'button,input,select,textarea,a[href],[tabindex]';

function focusables(el) {
  return [...el.querySelectorAll(FOCUSABLE)].filter((b) => !b.disabled && b.tabIndex >= 0 && !b.closest('[hidden]') && visible(b));
}

export function createLayers({ scrim, inertEls = [], onChange, onClose } = {}) {
  const stack = [];
  const top = () => stack[stack.length - 1] || null;
  let scrimT = 0;

  function sync() {
    stack.forEach((el, i) => { el.style.zIndex = String(41 + 2 * i); el.inert = i !== stack.length - 1; });
    inertEls.forEach((el) => { el.inert = stack.length > 0; });
    clearTimeout(scrimT);
    if (stack.length) {
      scrim.hidden = false;
      scrim.style.zIndex = String(40 + 2 * (stack.length - 1));
      scrim.classList.toggle('is-deep', DEEP.has(top().id));
      void scrim.offsetWidth;
      scrim.classList.add('is-on');
    } else {
      scrim.classList.remove('is-on');
      scrimT = setTimeout(() => { if (!stack.length) { scrim.hidden = true; scrim.classList.remove('is-deep'); } }, 350);
    }
    onChange?.(top());
  }

  function focusFirst(el) {
    const close = el.querySelector('[data-act=close]');
    const f = close && !close.closest('[hidden]') && visible(close) ? close : focusables(el)[0];
    (f || el).focus?.({ preventScroll: true });
  }

  function open(el) {
    if (!el) return;
    if (stack.includes(el)) { focusFirst(el); return; }
    el._ret = document.activeElement;
    el._anim?.cancel();
    el._anim = null;
    el._closing = false;
    stack.push(el);
    el.hidden = false;
    el.inert = false;
    sync();
    if (!reduced) {
      el._anim = el.animate(
        [{ opacity: 0, transform: 'translateY(28px) scale(.985)' }, { opacity: 1, transform: 'none' }],
        { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    }
    focusFirst(el);
  }

  function close(el = top()) {
    if (!el) return;
    const i = stack.indexOf(el);
    if (i < 0) return;
    stack.splice(i, 1);
    el._closing = true;
    el.inert = true;
    sync();
    onClose?.(el);
    el._anim?.cancel();
    const done = () => {
      if (!el._closing) return;
      el._closing = false;
      el.hidden = true;
      el.inert = false;
      el.style.zIndex = '';
      el._anim?.cancel();
      el._anim = null;
    };
    if (reduced) done();
    else {
      el._anim = el.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }],
        { duration: 250, easing: 'ease-in', fill: 'forwards' },
      );
      el._anim.onfinish = done;
    }
    const r = el._ret;
    el._ret = null;
    const t = top();
    const back = r && r.isConnected && !r.closest('[hidden],[inert]') && visible(r);
    if (back && (!t || t.contains(r))) r.focus?.({ preventScroll: true });
    else if (t) focusFirst(t);
  }

  function closeAll() { while (stack.length) close(); }

  // Keeps Tab inside the top layer.
  function trap(e) {
    const t = top();
    if (!t) return false;
    const f = focusables(t);
    e.preventDefault();
    if (!f.length) return true;
    const a = document.activeElement;
    const i = f.indexOf(a);
    let n;
    if (i >= 0) n = (i + (e.shiftKey ? -1 : 1) + f.length) % f.length;
    else if (a && t.contains(a)) {
      // Focus is on something outside the tab order, such as a step heading: Tab moves to its neighbour.
      const after = f.findIndex((x) => a.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING);
      n = e.shiftKey ? (after < 0 ? f.length : after) - 1 : Math.max(after, 0);
      if (n < 0) n = f.length - 1;
    } else n = e.shiftKey ? f.length - 1 : 0;
    f[n].focus();
    return true;
  }

  // Where focus lands when an open layer closes, for layers that move their opener.
  function returnTo(el, target) { if (stack.includes(el) && target) el._ret = target; }

  return { open, close, closeAll, trap, top, returnTo, isOpen: (el) => stack.includes(el) };
}

/* ---------- Confetti (once, on the saved-picks screen) ---------- */
export function confetti(canvas) {
  if (reduced || !canvas) return;
  cancelAnimationFrame(canvas._raf);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (!W || !H) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const C = ['#c8202a', '#e8f53a', '#f3ede2', '#de2f39'];
  const ps = Array.from({ length: 140 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * 0.3 * W, y: H * 0.42,
    vx: (Math.random() - 0.5) * 18, vy: -6 - Math.random() * 16,
    w: 6 + Math.random() * 8, h: 4 + Math.random() * 6,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    c: C[Math.floor(Math.random() * C.length)],
  }));
  const t0 = performance.now();
  let last = t0;
  const step = (now) => {
    const p = (now - t0) / 1600;
    const kk = Math.min(3, (now - last) / 16.7);
    last = now;
    ctx.clearRect(0, 0, W, H);
    if (p >= 1) { canvas._raf = 0; return; }
    ctx.globalAlpha = 1 - p * p;
    for (const q of ps) {
      q.vy += 0.45 * kk;
      q.vx *= 0.99 ** kk;
      q.x += q.vx * kk;
      q.y += q.vy * kk;
      q.r += q.vr * kk;
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.r);
      ctx.fillStyle = q.c;
      ctx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h);
      ctx.restore();
    }
    canvas._raf = requestAnimationFrame(step);
  };
  canvas._raf = requestAnimationFrame(step);
}

/* ---------- Ad carousel: a 3D cover flow you can drag or tap ---------- */
export function createFlow(root, { onChange, onOpen } = {}) {
  const track = root.querySelector('.flow-track');
  let items = [];
  let aspect = 0.8;
  let w = 0;
  let pos = 0;
  let cur = 0;
  let tw = null;
  let drag = null;
  let dragged = 0;

  function layout() {
    items.forEach((el, i) => {
      const d = i - pos;
      const a = Math.abs(d);
      const s = Math.sign(d);
      const x = s * (Math.min(a, 1) * w * 0.74 + Math.max(a - 1, 0) * w * 0.44);
      const z = -Math.min(a, 4) * 170;
      const ry = -s * Math.min(a, 1) * 34;
      const o = a > 3.4 ? 0 : a > 2.4 ? 3.4 - a : 1;
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      el.style.opacity = String(o);
      el.style.visibility = o > 0 ? 'visible' : 'hidden';
      el.style.zIndex = String(100 - Math.round(a * 10));
      const c = a < 0.5;
      el.classList.toggle('is-c', c);
      el.tabIndex = c ? 0 : -1;
    });
  }

  function measure() {
    const W = root.clientWidth;
    const H = root.clientHeight;
    if (!W || !H) return false;
    let h = H * 0.92;
    w = h * aspect;
    if (w > W * 0.62) { w = W * 0.62; h = w / aspect; }
    items.forEach((el) => {
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.marginLeft = `${-w / 2}px`;
      el.style.marginTop = `${-h / 2}px`;
    });
    layout();
    return true;
  }

  function go(i, { instant = false } = {}) {
    if (!items.length) return;
    const t = clamp(Math.round(i), 0, items.length - 1);
    if (t !== cur) { cur = t; onChange?.(cur); }
    tw?.kill();
    tw = null;
    if (instant || reduced || !window.gsap || !w) { pos = t; layout(); return; }
    const o = { p: pos };
    tw = gsap.to(o, {
      p: t, duration: Math.min(1.1, 0.45 + 0.1 * Math.abs(t - pos)), ease: 'power3.out',
      onUpdate: () => { pos = o.p; layout(); },
      onComplete: () => { tw = null; },
    });
  }

  const step = (d) => { if (items.length) go((cur + d + items.length) % items.length); };

  root.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || !items.length) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, lx: e.clientX, lt: e.timeStamp, v: 0, x0: 0, p0: 0 };
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 8) return;
      drag.on = true;
      tw?.kill();
      tw = null;
      drag.x0 = e.clientX;
      drag.p0 = pos;
      drag.lx = e.clientX;
      drag.lt = e.timeStamp;
      try { root.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
      root.classList.add('is-drag');
    }
    const spacing = w * 0.74 || 1;
    pos = clamp(drag.p0 - (e.clientX - drag.x0) / spacing, -0.4, items.length - 0.6);
    const dt = e.timeStamp - drag.lt;
    if (dt > 0) drag.v = (e.clientX - drag.lx) / dt;
    drag.lx = e.clientX;
    drag.lt = e.timeStamp;
    layout();
    const r = clamp(Math.round(pos), 0, items.length - 1);
    if (r !== cur) { cur = r; onChange?.(cur); }
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.on) return;
    root.classList.remove('is-drag');
    dragged = performance.now();
    const v = e.timeStamp - d.lt > 80 ? 0 : d.v;
    const spacing = w * 0.74 || 1;
    go(clamp(pos - ((v * 1000) / spacing) * 0.25, 0, items.length - 1));
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);

  // A tap on the centre item opens it; a tap on a side item brings it to the centre.
  track.addEventListener('click', (e) => {
    const b = e.target.closest('.fi');
    if (!b) return;
    if (performance.now() - dragged < 350 && e.detail !== 0) return;
    const i = items.indexOf(b);
    if (i < 0) return;
    // A key press on the item already chosen opens it even while the cards are still sliding.
    if ((i === cur && e.detail === 0) || Math.abs(i - pos) < 0.5) onOpen?.(i);
    else go(i);
  });

  function set(list, a) {
    tw?.kill();
    tw = null;
    drag = null;
    root.classList.remove('is-drag');
    aspect = a;
    track.textContent = '';
    items = list.map((it) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fi';
      b.setAttribute('aria-label', it.label);
      const img = document.createElement('img');
      img.src = it.src;
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      b.appendChild(img);
      if (it.play) {
        const p = document.createElement('span');
        p.className = 'fi-play';
        p.innerHTML = '<svg class="i"><use href="#i-play"/></svg>';
        b.appendChild(p);
      }
      if (it.tag) {
        const t = document.createElement('span');
        t.className = 'fi-tag';
        t.textContent = it.tag;
        if (it.small) {
          const s = document.createElement('small');
          s.textContent = it.small;
          t.appendChild(s);
        }
        b.appendChild(t);
      }
      track.appendChild(b);
      return b;
    });
    cur = 0;
    pos = 0;
    const ok = measure();
    onChange?.(0);
    if (!ok || reduced || !window.gsap) { layout(); return; }
    pos = 2.5;
    layout();
    go(0);
  }

  // Called when the ads scene comes on screen: size the cards, then sweep them in.
  function enter() {
    if (!measure() || reduced || !window.gsap) return;
    pos = cur + 2.5;
    layout();
    go(cur);
  }

  return { set, go, step, measure, enter, focus: () => items[cur]?.focus({ preventScroll: true }), index: () => cur, count: () => items.length };
}

/* ---------- Video player (sound starts off) ---------- */
export function createPlayer(root) {
  const v = root.querySelector('.pl-video');
  const seek = root.querySelector('.pl-seek');
  const vol = root.querySelector('.pl-vol');
  const time = root.querySelector('.pl-time');
  const pp = root.querySelector('.pl-pp');
  const big = root.querySelector('.pl-big');
  const muteB = root.querySelector('.pl-mute');
  const fullB = root.querySelector('.pl-full');
  const title = root.querySelector('.pl-t');
  const line = root.querySelector('.pl-line');
  let seeking = false;
  let raf = 0;
  const mmss = (s) => {
    const n = Number.isFinite(s) && s > 0 ? Math.floor(s) : 0;
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  };

  function tick() {
    const d = v.duration;
    if (!seeking) {
      seek.value = String(Number.isFinite(d) && d > 0 ? Math.round((v.currentTime / d) * 1000) : 0);
      fill(seek);
    }
    time.textContent = `${mmss(v.currentTime)} / ${mmss(d)}`;
  }
  function loop() {
    tick();
    raf = v.paused || v.ended ? 0 : requestAnimationFrame(loop);
  }
  function state() {
    const on = !v.paused && !v.ended;
    root.classList.toggle('is-playing', on);
    swapIcon(pp, on ? '#i-pause' : '#i-play');
    const l = on ? 'Pause' : 'Play';
    pp.setAttribute('aria-label', l);
    big.setAttribute('aria-label', l);
    // The big button hides while the video plays. It leaves the Tab order at once, not when its .3s fade ends,
    // and focus on it moves to the Pause control.
    big.tabIndex = on ? -1 : 0;
    if (on && document.activeElement === big) pp.focus({ preventScroll: true });
    cancelAnimationFrame(raf);
    raf = 0;
    if (on) raf = requestAnimationFrame(loop);
    else tick();
  }
  ['play', 'pause', 'ended', 'playing', 'waiting', 'loadedmetadata', 'emptied'].forEach((ev) => v.addEventListener(ev, state));
  v.addEventListener('timeupdate', () => { if (v.paused) tick(); });

  seek.addEventListener('input', () => {
    seeking = true;
    fill(seek);
    const d = v.duration;
    if (Number.isFinite(d) && d > 0) v.currentTime = (seek.value / 1000) * d;
    time.textContent = `${mmss(v.currentTime)} / ${mmss(d)}`;
  });
  seek.addEventListener('change', () => { seeking = false; tick(); });
  vol.addEventListener('input', () => {
    fill(vol);
    v.volume = vol.value / 100;
    v.muted = +vol.value === 0;
  });

  function soundUI() {
    const m = v.muted || v.volume === 0;
    muteB.setAttribute('aria-pressed', String(m));
    muteB.setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off');
    swapIcon(muteB, m ? '#i-mute' : '#i-vol');
    vol.value = String(m ? 0 : Math.round(v.volume * 100));
    fill(vol);
  }
  v.addEventListener('volumechange', soundUI);

  const hasSrc = () => !!v.getAttribute('src');
  // play() and pause() change v.paused at once, but their events arrive a moment later. The controls
  // follow the press itself, so a quick Tab cannot reach the big button as a video starts.
  // A refused or interrupted play is caught, and the controls are drawn again from the video's own state.
  function start() {
    v.play().catch(state);
    state();
  }
  function toggle() {
    if (!hasSrc()) return;
    if (v.paused || v.ended) start();
    else {
      v.pause();
      state();
    }
  }
  function mute() {
    if (v.muted || v.volume === 0) {
      if (v.volume === 0) v.volume = 0.7;
      v.muted = false;
    } else v.muted = true;
  }
  function replay() {
    if (!hasSrc()) return;
    v.currentTime = 0;
    start();
  }
  function setFull(on) {
    root.classList.toggle('is-full', on);
    fullB.setAttribute('aria-pressed', String(on));
    fullB.setAttribute('aria-label', on ? 'Shrink the video' : 'Fill the screen');
    swapIcon(fullB, on ? '#i-shrink' : '#i-expand');
  }
  const full = () => setFull(!root.classList.contains('is-full'));

  function open(item) {
    title.textContent = item.name;
    line.textContent = `${item.len}. ${item.line}`;
    v.poster = item.poster;
    v.src = item.src;
    v.volume = 0.7;
    v.muted = true;
    setFull(false);
    soundUI();
    seeking = false;
    seek.value = '0';
    fill(seek);
    tick();
    start();
  }
  function stop() {
    v.pause();
    v.removeAttribute('src');
    v.removeAttribute('poster');
    v.load();
    root.classList.remove('is-playing');
    setFull(false);
    cancelAnimationFrame(raf);
    raf = 0;
  }
  return { open, stop, toggle, mute, replay, full, video: v };
}

/* ---------- Walk-in film on the phone: drag, scrub or play ---------- */
export function createFilm(root, FILM, { range, playBtn } = {}) {
  const N = FILM.frames;
  const canvas = root.querySelector('canvas.film');
  const ctx = canvas.getContext('2d');
  const poster = root.querySelector('.film-poster');
  const hint = root.querySelector('.drag-hint');
  const capT = root.querySelector('.stop-t');
  const capL = root.querySelector('.stop-l');
  const dotsEl = root.querySelector('.ph-dots');
  const imgs = new Array(N);
  const ok = new Array(N).fill(false);
  const bad = new Array(N).fill(false);
  let frame = 0;
  let drawn = false;
  let started = false;
  let nextI = 0;
  let inflight = 0;
  let tw = null;
  let drag = null;
  let playing = false;
  let raf = 0;
  let lastT = 0;

  const bounds = [];
  let acc = 0;
  FILM.stops.forEach((s) => { bounds.push([acc, acc + s.n - 1]); acc += s.n; });
  dotsEl.innerHTML = FILM.stops.map(() => '<i></i>').join('');
  const dots = [...dotsEl.children];
  let stopI = -1;
  function caption(f) {
    const i = Math.max(0, bounds.findIndex(([a, b]) => f >= a && f <= b));
    if (i === stopI) return;
    stopI = i;
    capT.textContent = FILM.stops[i].t;
    capL.textContent = FILM.stops[i].l;
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
  }
  caption(0);

  function nearest(f) {
    let best = -1;
    let bd = Infinity;
    for (let i = 0; i < N; i += 1) {
      if (!ok[i]) continue;
      const d = Math.abs(i - f);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  function draw() {
    const fl = Math.floor(frame);
    const fc = Math.min(N - 1, Math.ceil(frame));
    const t = frame - fl;
    caption(Math.round(frame));
    const base = ok[fl] ? fl : nearest(frame);
    if (base < 0) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.globalAlpha = 1;
    ctx.drawImage(imgs[base], 0, 0, W, H);
    if (base === fl && t > 0.01 && fc !== fl && ok[fc]) {
      ctx.globalAlpha = t;
      ctx.drawImage(imgs[fc], 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    if (!drawn) { drawn = true; poster?.classList.add('is-off'); }
  }

  // Frames load in order, six at a time, starting when the website scene opens.
  function pump() {
    while (inflight < 6 && nextI < N) {
      const i = nextI;
      nextI += 1;
      inflight += 1;
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        inflight -= 1;
        ok[i] = true;
        imgs[i] = im;
        if (!drawn || Math.abs(i - frame) <= 1.5) draw();
        pump();
      };
      im.onerror = () => { inflight -= 1; bad[i] = true; pump(); };
      im.src = FILM.src(i);
    }
  }
  function load() {
    if (started) return;
    started = true;
    pump();
  }

  function set(f, src) {
    frame = clamp(f, 0, N - 1);
    if (range && src !== 'range') range.value = String(Math.round(frame));
    if (range) fill(range);
    draw();
  }

  function setPlayUI() {
    if (!playBtn) return;
    swapIcon(playBtn, playing ? '#i-pause' : '#i-play');
    playBtn.setAttribute('aria-label', playing ? 'Pause the walk-in' : 'Play the walk-in');
  }
  function pause() {
    playing = false;
    cancelAnimationFrame(raf);
    raf = 0;
    setPlayUI();
  }
  function play() {
    load();
    tw?.kill();
    tw = null;
    if (frame >= N - 1) set(0);
    playing = true;
    setPlayUI();
    hint?.classList.add('is-off');
    lastT = 0;
    cancelAnimationFrame(raf);
    const stepF = (now) => {
      if (!playing) return;
      const dt = lastT ? Math.min(50, now - lastT) : 0;
      lastT = now;
      const nf = Math.min(N - 1, frame + dt * 0.012);
      const ni = Math.min(N - 1, Math.ceil(nf));
      if (ok[ni] || bad[ni]) set(nf);
      if (frame >= N - 1) { pause(); return; }
      raf = requestAnimationFrame(stepF);
    };
    raf = requestAnimationFrame(stepF);
  }
  const toggle = () => (playing ? pause() : play());

  root.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    pause();
    tw?.kill();
    tw = null;
    load();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, f0: frame, lt: e.timeStamp, lf: frame, v: 0 };
    try { root.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    root.classList.add('is-drag');
    hint?.classList.add('is-off');
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    const f = clamp(drag.f0 + ((-dy - dx) / (root.clientHeight * 1.6 || 1)) * (N - 1), 0, N - 1);
    const dt = e.timeStamp - drag.lt;
    if (dt > 0) drag.v = (f - drag.lf) / dt;
    drag.lf = f;
    drag.lt = e.timeStamp;
    set(f);
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    root.classList.remove('is-drag');
    const v = e.timeStamp - d.lt > 80 ? 0 : d.v;
    if (!v || reduced || !window.gsap) return;
    const o = { f: frame };
    tw = gsap.to(o, {
      f: clamp(frame + v * 250, 0, N - 1), duration: 0.6, ease: 'power2.out',
      onUpdate: () => set(o.f),
      onComplete: () => { tw = null; },
    });
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);

  range?.addEventListener('input', () => {
    pause();
    tw?.kill();
    tw = null;
    load();
    set(+range.value, 'range');
  });
  if (range) fill(range);

  return { load, play, pause, toggle, set, frame: () => frame, playing: () => playing, loaded: () => ok.filter(Boolean).length };
}
