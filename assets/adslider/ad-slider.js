// <ad-slider>: one slider for "how many ads a month", used on every pricing page.
// It holds no prices. The page listens for "adslider" and sets .price back, and the
// count and the price glide to their new values instead of jumping.
//
//   <ad-slider min="10" max="60" value="10" label="Photo ads a month"
//              unit="photo ads a month" min-label="8 to 10"
//              cap-note="More than 60 a month? We'll quote it."></ad-slider>
//
// Theme with CSS custom properties on the element: --ads-accent, --ads-ink, --ads-mute,
// --ads-track, --ads-thumb, --ads-surface, --ads-num-font. Add the "reduced" attribute
// (or let prefers-reduced-motion do it) to make every change instant.

const CSS = `
:host{display:block;color:var(--ads-ink,inherit);font:inherit;--_a:var(--ads-accent,#E8481C);--_m:var(--ads-mute,currentColor);
  --_t:var(--ads-track,rgba(128,128,128,.28));--_th:var(--ads-thumb,#fff);--_s:var(--ads-surface,transparent);-webkit-tap-highlight-color:transparent}
:host([hidden]){display:none}
.box{display:grid;gap:.55rem;background:var(--_s)}
.top{display:flex;align-items:baseline;justify-content:space-between;gap:.5rem 1.25rem;flex-wrap:wrap}
.count,.price{display:flex;align-items:baseline;gap:.45em;min-width:0}
.count b,.price b{font-family:var(--ads-num-font,inherit);font-weight:var(--ads-num-weight,800);font-size:var(--ads-num-size,2.1em);line-height:1;
  font-variant-numeric:tabular-nums;letter-spacing:var(--ads-num-track,-.02em);white-space:nowrap}
.count span,.price span{font-size:.95em;font-weight:600;color:var(--_m);opacity:var(--ads-mute-opacity,.72)}
.price{margin-left:auto;text-align:right}
.price b{color:var(--ads-price,inherit)}
.row{display:flex;align-items:center;gap:.6rem}
button{flex:none;appearance:none;width:3rem;height:3rem;min-width:48px;min-height:48px;border-radius:50%;border:1.5px solid var(--_t);background:transparent;color:inherit;
  font:600 1.45rem/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;touch-action:manipulation;transition:transform .15s ease,border-color .15s ease,opacity .15s ease}
button:hover{border-color:currentColor}
button:active{transform:scale(.92)}
button:disabled{opacity:.32;cursor:default;transform:none;border-color:var(--_t)}
input{flex:1;min-width:0;-webkit-appearance:none;appearance:none;height:3rem;min-height:48px;margin:0;background:transparent;cursor:pointer;touch-action:pan-y;--p:0%}
input::-webkit-slider-runnable-track{height:.5rem;border-radius:99px;background:linear-gradient(90deg,var(--_a) 0 var(--p),var(--_t) var(--p) 100%)}
input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:2rem;height:2rem;margin-top:-.75rem;border-radius:50%;border:0;background:var(--_th);
  box-shadow:0 0 0 .3rem color-mix(in srgb,var(--_a) 34%,transparent),0 6px 16px rgba(0,0,0,.35);transition:transform .18s ease,box-shadow .18s ease}
input:active::-webkit-slider-thumb{transform:scale(1.16);box-shadow:0 0 0 .5rem color-mix(in srgb,var(--_a) 30%,transparent),0 8px 20px rgba(0,0,0,.4)}
input::-moz-range-track{height:.5rem;border-radius:99px;background:var(--_t)}
input::-moz-range-progress{height:.5rem;border-radius:99px;background:var(--_a)}
input::-moz-range-thumb{width:2rem;height:2rem;border-radius:50%;border:0;background:var(--_th);box-shadow:0 0 0 .3rem color-mix(in srgb,var(--_a) 34%,transparent),0 6px 16px rgba(0,0,0,.35)}
input:focus-visible,button:focus-visible{outline:3px solid var(--_a);outline-offset:3px;border-radius:99px}
.ends{display:flex;justify-content:space-between;font-size:.8em;font-weight:600;color:var(--_m);opacity:var(--ads-mute-opacity,.72);padding:0 3.6rem;margin-top:-.35rem}
.cap{margin:0;font-size:.9em;color:var(--_m);opacity:var(--ads-mute-opacity,.72);transition:opacity .25s ease}
.cap.on{opacity:1;color:inherit;font-weight:600}
@media (max-width:420px){.price{margin-left:0}.ends{padding:0 3.4rem}}
@media (prefers-reduced-motion:reduce){button,input::-webkit-slider-thumb,.cap{transition:none}}
:host([reduced]) button,:host([reduced]) input::-webkit-slider-thumb,:host([reduced]) .cap{transition:none}
@media (forced-colors:active){input::-webkit-slider-runnable-track{background:CanvasText}input::-webkit-slider-thumb{background:Highlight}}
`;

const HTML = `<div class="box" part="box">
  <div class="top"><div class="count" part="count"><b id="n"></b><span id="u"></span></div><div class="price" part="price" hidden><b id="p"></b><span id="ps"></span></div></div>
  <div class="row"><button type="button" id="less" aria-hidden="true" tabindex="-1">&minus;</button><input id="r" type="range"><button type="button" id="more" aria-hidden="true" tabindex="-1">+</button></div>
  <div class="ends" aria-hidden="true"><span id="lo"></span><span id="hi"></span></div>
  <p class="cap" id="cap" part="cap" hidden></p>
</div>`;

const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const num = (v, fb) => (v === null || v === '' || !Number.isFinite(+v) ? fb : +v);

class AdSlider extends HTMLElement {
  static observedAttributes = ['min', 'max', 'value', 'unit', 'unit-one', 'min-label', 'label', 'cap-note', 'price-suffix', 'big', 'reduced'];

  #v = 0;          // the whole number the page works with
  #price = null;   // set by the page, tweened here
  #shown = { n: 0, p: 0, x: 0 };
  #raf = 0;
  #last = 0;
  #drag = false;
  #ready = false;
  #mq = matchMedia('(prefers-reduced-motion: reduce)');
  #el = {};

  connectedCallback() {
    if (this.#ready) return;
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML = `<style>${CSS}</style>${HTML}`;
    for (const id of ['n', 'u', 'p', 'ps', 'r', 'less', 'more', 'lo', 'hi', 'cap']) this.#el[id] = root.getElementById(id);
    const { r, less, more } = this.#el;
    this.#v = clamp(Math.round(num(this.getAttribute('value'), this.min)), this.min, this.max);
    this.#shown = { n: this.#v, p: this.#price ?? 0, x: this.#v };
    r.addEventListener('input', () => { this.#set(Math.round(+r.value), 'drag'); this.#fill(+r.value); });
    let before = this.#v;
    r.addEventListener('pointerdown', () => { this.#drag = true; before = this.#v; });
    const drop = () => { if (!this.#drag) return; this.#drag = false; this.#kick(); };
    r.addEventListener('pointerup', drop);
    // The browser cancels the touch when it turns into a page scroll: put back what the stray touch changed.
    r.addEventListener('pointercancel', () => { drop(); this.#set(before, 'cancel'); });
    r.addEventListener('change', drop);
    r.addEventListener('keydown', (e) => {
      const big = Math.max(1, Math.round(num(this.getAttribute('big'), 5)));
      const to = { ArrowRight: this.#v + 1, ArrowUp: this.#v + 1, ArrowLeft: this.#v - 1, ArrowDown: this.#v - 1,
        PageUp: this.#v + big, PageDown: this.#v - big, Home: this.min, End: this.max }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      this.#set(to, 'key');
    });
    less.addEventListener('click', () => this.#set(this.#v - 1, 'step'));
    more.addEventListener('click', () => this.#set(this.#v + 1, 'step'));
    this.#ready = true;
    this.#layout();
    this.#paint(true);
  }

  disconnectedCallback() { cancelAnimationFrame(this.#raf); this.#raf = 0; }
  attributeChangedCallback(name, _old, val) {
    if (!this.#ready) return;
    if (name === 'value') { this.#set(num(val, this.#v), 'attr', false); return; }
    this.#v = clamp(this.#v, this.min, this.max);
    this.#layout();
    this.#paint(true);
  }

  get min() { return num(this.getAttribute('min'), 0); }
  get max() { return Math.max(this.min, num(this.getAttribute('max'), 100)); }
  get reducedMotion() { return this.hasAttribute('reduced') || this.#mq.matches; }
  get atCap() { return this.#v >= this.max; }
  get value() { return this.#v; }
  set value(v) { this.#set(num(v, this.#v), 'prop', false); }
  get price() { return this.#price; }
  set price(v) {
    const first = this.#price === null;
    this.#price = v === null || v === undefined ? null : +v;
    if (!this.#ready) return;
    if (first && this.#price !== null) this.#shown.p = this.#price;
    this.#el.p.parentElement.hidden = this.#price === null;
    this.#aria();
    this.#kick();
  }

  #set(v, why, emit = true) {
    const next = clamp(Math.round(v), this.min, this.max);
    if (next === this.#v) { if (why !== 'drag') this.#kick(); return; }
    this.#v = next;
    this.#layout();
    this.#kick();
    if (emit) this.dispatchEvent(new CustomEvent('adslider', { bubbles: true, composed: true, detail: { value: next, atCap: this.atCap, source: why } }));
    this.#aria();
  }

  #countText(n) {
    const minLabel = this.getAttribute('min-label');
    return minLabel && n <= this.min ? minLabel : String(n);
  }
  #unit(n) { return n === 1 && !(this.getAttribute('min-label') && n <= this.min) ? (this.getAttribute('unit-one') ?? this.getAttribute('unit') ?? '') : (this.getAttribute('unit') ?? ''); }
  #valueText() {
    const price = this.#price === null ? '' : `, ${money(this.#price)} ${this.getAttribute('price-suffix') ?? ''}`.trimEnd();
    return `${this.#countText(this.#v)} ${this.#unit(this.#v)}${price}`.trim();
  }
  #aria() { this.#el.r.setAttribute('aria-valuetext', this.#valueText()); }

  // Everything that does not animate: limits, labels, the buttons' state.
  #layout() {
    const { r, less, more, lo, hi, cap, ps } = this.#el;
    r.min = String(this.min);
    r.max = String(this.max);
    // A continuous track while dragging keeps the thumb under the finger; the value is still a whole number.
    r.step = this.reducedMotion ? '1' : 'any';
    r.setAttribute('aria-label', this.getAttribute('label') ?? this.getAttribute('unit') ?? 'Amount');
    less.disabled = this.#v <= this.min;
    more.disabled = this.#v >= this.max;
    lo.textContent = this.#countText(this.min);
    hi.textContent = `${this.max}${this.hasAttribute('cap-note') ? '+' : ''}`;
    ps.textContent = this.getAttribute('price-suffix') ?? '';
    const note = this.getAttribute('cap-note');
    cap.hidden = !note;
    cap.textContent = note ?? '';
    cap.classList.toggle('on', !!note && this.atCap);
    this.#aria();
  }

  #kick() {
    if (this.reducedMotion) { this.#paint(true); return; }
    if (!this.#raf) { this.#last = 0; this.#raf = requestAnimationFrame((t) => this.#tick(t)); }
  }

  #tick(t) {
    const dt = this.#last ? Math.min(64, t - this.#last) : 16;
    this.#last = t;
    const s = this.#shown;
    const ease = (cur, to, tau) => cur + (to - cur) * (1 - Math.exp(-dt / tau));
    s.n = ease(s.n, this.#v, 70);
    if (this.#price !== null) s.p = ease(s.p, this.#price, 110);
    // The thumb follows the finger while dragging and settles on the whole number after.
    s.x = this.#drag ? +this.#el.r.value : ease(s.x, this.#v, 60);
    const done = Math.abs(s.n - this.#v) < 0.02 && (this.#price === null || Math.abs(s.p - this.#price) < 0.4) && (this.#drag || Math.abs(s.x - this.#v) < 0.004);
    this.#paint(done && !this.#drag);
    this.#raf = done && !this.#drag ? 0 : requestAnimationFrame((u) => this.#tick(u));
    if (done && this.#drag) this.#raf = 0;
  }

  #paint(snap) {
    const s = this.#shown;
    const { n, u, p, r } = this.#el;
    if (snap) { s.n = this.#v; s.x = this.#v; if (this.#price !== null) s.p = this.#price; }
    const whole = Math.round(s.n);
    n.textContent = this.#countText(whole);
    u.textContent = this.#unit(whole);
    if (this.#price !== null) p.textContent = money(s.p);
    if (!this.#drag) r.value = String(s.x);
    this.#fill(this.#drag ? +r.value : s.x);
  }

  #fill(x) {
    const span = this.max - this.min;
    this.#el.r.style.setProperty('--p', `${span > 0 ? ((clamp(x, this.min, this.max) - this.min) / span) * 100 : 0}%`);
  }
}

if (!customElements.get('ad-slider')) customElements.define('ad-slider', AdSlider);
export { AdSlider };
