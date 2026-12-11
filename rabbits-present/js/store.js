// The one source of truth for every price, budget and estimate on the page. The ads plan
// prices themselves come from /assets/prices/ads-prices.js, shared with every pricing page.
// Nothing else in the presentation may hold a dollar amount: markup reads these
// values through data-bind, and the scenes write only through set(). The one exception
// is the shop's own ad copy (the "$20" ad in content.js): it is also printed in the ad
// pictures and the walk-in reel, so it can't come from here.

import { curvePrice } from '../../assets/adslider/curve.js';
import { APPROVED, DRAFT, FOUNDING, planMix } from '../../assets/prices/ads-prices.js';

// Rabbit's signed Ads Starter at $299 and is a founding client, so this deck shows the founding
// prices (Nolan, Dec 11 2026), not the list prices.
// Its Starter also keeps the signed "8 to 10" photo ads, so its slider starts past 10.
const { growth } = APPROVED.managed;
const starter = Object.freeze({ ...APPROVED.managed.starter, photoAds: '8 to 10', photoAdsTop: 10 });
const starterPhotos = Object.freeze({ ...DRAFT.starterPhotos, min: starter.photoAdsTop,
  extra: Object.freeze({ ...DRAFT.starterPhotos.extra, baseCount: starter.photoAdsTop }) });
export const PRICES = Object.freeze({ starter: FOUNDING.starter.monthly, growth: FOUNDING.growth.monthly, website: 800 });

// Ads a month on each plan, past what it starts with. At `min` the price is the approved one.
// Starter is photo ads only. Growth starts at 12 photo ads and 3 videos; its extra ads keep that
// 4 to 1 mix (planMix), so every 5th extra ad is a video.
// `key` is where the owner's pick for that plan is saved.
export const AD_COUNT = Object.freeze({
  starter: Object.freeze({ ...starterPhotos, key: 'ads', minLabel: starter.photoAds, unit: 'photo ads a month', short: 'Starter',
    line: (n) => `${n} new photo ads a month`, tag: (n) => `${n} photo ads` }),
  growth: Object.freeze({ ...DRAFT.growthAds, extra: Object.freeze({ ...DRAFT.growthAds.extra, rate: FOUNDING.growth.perAd }), key: 'gads', minLabel: String(growth.ads), unit: 'ads a month', short: 'Growth',
    line: (n) => { const m = planMix(growth, n); return `${m.photo} photo ads and ${m.video} video ads a month`; }, tag: (n) => `${n} ads` }),
});
const adsOf = (s, id) => s[AD_COUNT[id].key];

// The fit line is written from fitDay, so the badge and the sentence can't disagree.
const plan = (p) => Object.freeze({ ...p, fit: `Good with about $${p.fitDay} a day of ad money.`, features: Object.freeze(p.features) });

export const PLANS = Object.freeze({
  starter: plan({
    id: 'starter', name: 'Ads Starter', monthly: PRICES.starter, fitDay: 10,
    features: [`${starter.photoAds} new photo ads a month`, 'One campaign, set up and tuned', 'Weekly text with the numbers'],
  }),
  growth: plan({
    id: 'growth', name: 'Ads Growth', monthly: PRICES.growth, fitDay: 20,
    features: [AD_COUNT.growth.line(growth.ads), 'Giveaway and comment-game posts run for you',
      'We answer comments and messages', 'Weekly text plus a monthly check-in'],
  }),
});

export const WEBSITE = Object.freeze({
  name: 'Website add-on', price: PRICES.website,
  features: Object.freeze(['The custom Rabbit\'s site you just saw', 'Set up on your own address',
    'Hooked to your Google listing', 'Ready about a week after you send photos and hours']),
});

// $10 is the default Nolan asked for. Each preset says what it means, and every
// sentence is true of the linear estimate below (reach scales with money).
export const BUDGET = Object.freeze({
  min: 5, max: 50, step: 1, daysPerMonth: 30, fallback: 10,
  presets: Object.freeze([
    Object.freeze({ day: 10, name: 'Steady start', line: 'Enough to learn what works around Morton.' }),
    Object.freeze({ day: 15, name: 'Stronger push', line: 'Half again the reach of $10 a day.' }),
    Object.freeze({ day: 25, name: 'Full push', line: 'Two and a half times the reach of $10 a day.' }),
  ]),
});

// WordStream 2025 Facebook ad averages, the same figures the original deck uses.
export const BENCH = Object.freeze({
  cpcLow: 0.34, cpcHigh: 0.70, ctrLow: 0.0171, ctrHigh: 0.0413, inLow: 0.02, inHigh: 0.05,
  source: 'WordStream 2025 Facebook ad averages',
});

export const SALE = Object.freeze({ fallback: 30, min: 5, max: 200, step: 5 });

// Yearly domain cost range, paid by the owner to the domain company. Shown, never added to totals.
export const DOMAIN = Object.freeze({ low: 12, high: 25 });

const DEFAULTS = Object.freeze({ day: 10, plan: 'growth', website: true, sale: 30, giveaway: 'later', ads: AD_COUNT.starter.min, gads: AD_COUNT.growth.min });
const KEY = 'rabbits-present:v1';

// A missing or blank value falls back to the default instead of becoming 0 and clamping to the minimum.
const clampInt = (n, lo, hi, fb) => {
  if (n === null || n === undefined || n === '' || typeof n === 'boolean') return fb;
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fb;
};
const toStep = (n, step) => Math.round(n / step) * step;

function clean(s) {
  return {
    day: clampInt(s.day, BUDGET.min, BUDGET.max, BUDGET.fallback),
    plan: Object.hasOwn(PLANS, s.plan) ? s.plan : DEFAULTS.plan,
    website: typeof s.website === 'boolean' ? s.website : DEFAULTS.website,
    sale: toStep(clampInt(s.sale, SALE.min, SALE.max, SALE.fallback), SALE.step),
    giveaway: s.giveaway === 'yes' ? 'yes' : 'later',
    ads: clampInt(s.ads, AD_COUNT.starter.min, AD_COUNT.starter.max, AD_COUNT.starter.min),
    gads: clampInt(s.gads, AD_COUNT.growth.min, AD_COUNT.growth.max, AD_COUNT.growth.min),
  };
}

function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? clean({ ...DEFAULTS, ...JSON.parse(raw) }) : { ...DEFAULTS };
  } catch { return { ...DEFAULTS }; }
}

let state = Object.freeze(load());
const subs = new Set();

export const get = () => state;
export const defaults = () => DEFAULTS;

export function set(patch, why = 'set') {
  const next = Object.freeze(clean({ ...state, ...patch }));
  const changed = Object.keys(next).filter((k) => next[k] !== state[k]);
  if (!changed.length) return state;
  const prev = state;
  state = next;
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: state still lives in memory */ }
  subs.forEach((fn) => fn(state, prev, changed, why));
  return state;
}

export const reset = () => set({ ...DEFAULTS }, 'reset');

export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function estimate(day, sale = SALE.fallback) {
  const adMonthly = day * BUDGET.daysPerMonth;
  const tapsLo = adMonthly / BENCH.cpcHigh;
  const tapsHi = adMonthly / BENCH.cpcLow;
  const viewsA = tapsHi / BENCH.ctrHigh;
  const viewsB = tapsLo / BENCH.ctrLow;
  const inLo = tapsLo * BENCH.inLow;
  const inHi = tapsHi * BENCH.inHigh;
  return Object.freeze({
    adMonthly,
    views: [Math.min(viewsA, viewsB), Math.max(viewsA, viewsB)],
    taps: [tapsLo, tapsHi],
    walkIns: [inLo, inHi],
    sales: [inLo * sale, inHi * sale],
    year: [inLo * 12, inHi * 12],
  });
}

// A plan as it is sold at this many ads a month. At the plan's `min` it is the plan exactly as approved.
export function planAt(id, ads = AD_COUNT[id].min) {
  const base = PLANS[id];
  const c = AD_COUNT[id];
  if (ads <= c.min) return base;
  return Object.freeze({ ...base, monthly: base.monthly + curvePrice(c.extra, ads), features: Object.freeze([c.line(ads), ...base.features.slice(1)]) });
}

// Every total on the page is a sum of these lines, so nothing is counted twice:
// a line is either paid to Nolan Day Studio or to Meta, and either once or monthly.
export function quote(s = state) {
  const n = adsOf(s, s.plan);
  const plan = planAt(s.plan, n);
  const adMonthly = s.day * BUDGET.daysPerMonth;
  const lines = [
    { id: 'plan', payee: 'studio', label: n > AD_COUNT[s.plan].min ? `${plan.name}, ${AD_COUNT[s.plan].tag(n)}` : plan.name, when: 'monthly', first: plan.monthly, after: plan.monthly },
    ...(s.website ? [{ id: 'site', payee: 'studio', label: 'Website', when: 'once', first: WEBSITE.price, after: 0 }] : []),
    { id: 'ads', payee: 'meta', label: `Ad money, $${s.day} a day`, when: 'monthly', first: adMonthly, after: adMonthly },
  ];
  const sum = (key, payee) => lines.filter((l) => !payee || l.payee === payee).reduce((t, l) => t + l[key], 0);
  return Object.freeze({
    plan, day: s.day, website: s.website, ads: n, lines, adMonthly,
    oneTime: s.website ? WEBSITE.price : 0,
    studioFirst: sum('first', 'studio'), studioAfter: sum('after', 'studio'),
    metaFirst: sum('first', 'meta'), metaAfter: sum('after', 'meta'),
    firstMonth: sum('first'), monthlyAfter: sum('after'),
  });
}

// What the markup binds to: data-bind="q.firstMonth|money" reads view().q.firstMonth.
export function view(s = state) {
  const preset = BUDGET.presets.find((p) => p.day === s.day);
  const planLine = `${PLANS[s.plan].name}${s.website ? ' + website' : ''}`;
  return {
    s, q: quote(s), e: estimate(s.day, s.sale), web: WEBSITE, domain: DOMAIN,
    plans: Object.fromEntries(Object.keys(PLANS).map((id) => [id, planAt(id, adsOf(s, id))])),
    adsAsk: `More ads on ${AD_COUNT[s.plan].short}?`,
    budgetName: preset ? preset.name : 'Your own amount',
    planLine,
    // Non-breaking spaces keep "$10 a day" together when the price pill wraps.
    pill: `${planLine}, $${s.day}\u00a0a\u00a0day`,
    giveawayYes: s.giveaway === 'yes',
  };
}
