// The one place the ads prices are written. Every page that shows an ads price
// (the Rabbit's deck, /shopads/, any later pricing page or deck) imports this file,
// so the slider, the plan cards and the rate card cannot disagree.
//
// APPROVED holds prices Nolan has said yes to. Change one only when he says so.
// DRAFT holds the slider curves. They price only what is past an approved plan,
// so at the start of every slider the page shows an APPROVED price unchanged.

export const APPROVED = Object.freeze({
  // We make the ads and run them. The shop pays Meta for the ad money itself.
  managed: Object.freeze({
    // List prices, Nolan Dec 11 2026, 2:24 PM CT ("Higher + founding rate"): Starter $449,
    // Growth $749, Ultra $1,150. The first 3 new ad clients pay FOUNDING prices instead.
    // Starter is 8 photo ads (Nolan, Dec 11 2026, 2:27 PM CT; was "8 to 10"). The slider sells more.
    starter: Object.freeze({ name: 'Ads Starter', monthly: 449, photoAds: 8, photoAdsTop: 8 }),
    // Growth is 12 photo ads and 3 videos, 15 ads, so $749 / 15 = $49.93 an ad.
    growth: Object.freeze({ name: 'Ads Growth', monthly: 749, photoAds: 12, videos: 3, ads: 15, perAd: 49.93 }),
    // Nolan, Dec 9 2026: the top plan. It buys 12 photo ads, 3 video ads and 3 motion videos,
    // 18 ads. A video ad is a short clip of the product in action or a quick demo. A motion video
    // is designed and animated: animated text, moving logos, graphics sliding in, the 3D feel.
    ultra: Object.freeze({ name: 'Ultra', monthly: 1150, photoAds: 12, videoAds: 3, motionVideos: 3, ads: 18 }),
  }),
  // We make the ads and hand over the files.
  packs: Object.freeze({
    // Nolan, Dec 11 2026, 2:30 PM CT: Image Pack $249 (was $149); its full price counts toward
    // Ads Starter if the shop signs within 30 days. The Video Ad Pack is retired: the AI video
    // credits go to the monthly plans.
    image: Object.freeze({ name: 'Image Ad Pack', price: 249, days: 2, creditTowardStarterDays: 30 }),
    edit: Object.freeze({ name: 'Edit Pack', price: 249, days: 3 }),
    kit: Object.freeze({ name: 'Campaign Kit', price: 697, days: 5 }),
  }),
});

// Founding rate (Nolan, Dec 11 2026, 2:24 PM CT): the first 3 new ad clients pay the old prices,
// locked for 6 months, then move to the list price. Rabbit's keeps its signed $299 Starter.
// Each extra ad on the slider costs the founding plan's own price per ad.
export const FOUNDING = Object.freeze({
  clients: 3,
  months: 6,
  starter: Object.freeze({ monthly: 299 }),
  growth: Object.freeze({ monthly: 499, perAd: 33.27 }), // $499 / 15
  ultra: Object.freeze({ monthly: 750, perExtraAd: 41.67 }), // $750 / 18
});

// Prepay (Nolan, Dec 11 2026, 2:28 PM CT): pay 3 months up front, save 10%. One discount per
// sale, so it does not stack with the founding rate.
export const PREPAY = Object.freeze({ months: 3, off: 0.1 });
export const prepayPrice = (monthly) => Math.round(monthly * PREPAY.months * (1 - PREPAY.off));

// The plans a customer is shown, in order.
export const RUNGS = Object.freeze([
  Object.freeze({ id: 'sample', name: 'Sample', price: 'Free, once' }),
  Object.freeze({ id: 'starter', name: APPROVED.managed.starter.name, monthly: APPROVED.managed.starter.monthly }),
  Object.freeze({ id: 'growth', name: APPROVED.managed.growth.name, monthly: APPROVED.managed.growth.monthly }),
  Object.freeze({ id: 'ultra', name: APPROVED.managed.ultra.name, monthly: APPROVED.managed.ultra.monthly }),
  Object.freeze({ id: 'custom', name: 'Custom', price: 'Quoted' }),
]);

// Ultra slider numbers. Nolan set the rule by card on Dec 9 2026, 11:09 PM CT: each ad past the 18
// costs the plan's price / 18, slider to 60 ads, then a custom quote. At the Dec 11 list price
// that is $1,150 / 18 = $63.89. A null here would hide
// the slider again, so fill these only with numbers Nolan has given.
export const TBD = Object.freeze({
  ultra: Object.freeze({
    perExtraAd: 63.89, // dollars for each ad past the 18
    maxAds: 60,        // where the slider stops and the custom quote starts
  }),
});
export const ultraSliderSet = () => Object.values(TBD.ultra).every((v) => v !== null);

// Curve shape is explained in ../adslider/curve.js.
export const DRAFT = Object.freeze({
  // Extra photo ads on Ads Starter, past the 8 it starts with.
  // Nolan APPROVED this curve by card on Dec 9 2026, 11:07 PM CT ("Yes, use the draft prices"):
  // 15 ads $379, 20 $449, 30 $579, 60 $939 (on the $299 Starter, counted past 10). Same rate and shape,
  // now counted past the 8 Starter includes. Do not change the rate or shape without him.
  starterPhotos: Object.freeze({
    min: APPROVED.managed.starter.photoAdsTop, max: 60,
    extra: Object.freeze({ base: 0, baseCount: APPROVED.managed.starter.photoAdsTop, rate: 18.88, power: 0.9, roundTo: 10 }),
  }),
  // Extra ads on Ads Growth, past its 15. Each one costs the plan's own price per ad, to the dollar.
  growthAds: Object.freeze({
    min: APPROVED.managed.growth.ads, max: 60,
    extra: Object.freeze({ base: 0, baseCount: APPROVED.managed.growth.ads, rate: APPROVED.managed.growth.perAd, power: 1, roundTo: 1 }),
  }),
});

// What a plan's ads are made of at a given count. Nolan, Dec 11 2026: extra ads keep the plan's
// own mix, not photo ads only. Growth is 12 photo + 3 video (4 to 1), so every 5th extra ad is a
// video. Ultra is 12 photo + 3 video + 3 motion (4 to 1 to 1), so each 6 extra ads are 4 photo,
// 1 video and 1 motion, spaced out (photo, photo, video, photo, photo, motion). A photo-only plan
// (Starter) adds photo ads only. The price per extra ad does not change with its kind.
export function planMix(plan, count) {
  const base = {
    photo: typeof plan.photoAds === 'string' ? plan.photoAdsTop : plan.photoAds,
    video: plan.videoAds ?? plan.videos ?? 0,
    motion: plan.motionVideos ?? 0,
  };
  const start = base.photo + base.video + base.motion;
  const extra = Math.max(0, count - start);
  const kinds = ['video', 'motion'].filter((k) => base[k] > 0);
  const mix = { ...base };
  kinds.forEach((k, i) => {
    const offset = (kinds.length - 1 - i) / kinds.length; // staggers video and motion apart
    mix[k] += Math.floor((extra * base[k]) / start + offset);
  });
  mix.photo = count - mix.video - mix.motion;
  return mix;
}
