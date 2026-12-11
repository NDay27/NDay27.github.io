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
    starter: Object.freeze({ name: 'Ads Starter', monthly: 299, photoAds: '8 to 10', photoAdsTop: 10 }),
    // Nolan, Dec 8 2026: $499 buys 12 photo ads and 3 videos, 15 ads, so $33.27 an ad.
    growth: Object.freeze({ name: 'Ads Growth', monthly: 499, photoAds: 12, videos: 3, ads: 15, perAd: 33.27 }),
    // Nolan, Dec 9 2026: the top plan. $750 buys 12 photo ads, 3 video ads and 3 motion videos,
    // 18 ads. A video ad is a short clip of the product in action or a quick demo. A motion video
    // is designed and animated: animated text, moving logos, graphics sliding in, the 3D feel.
    ultra: Object.freeze({ name: 'Ultra', monthly: 750, photoAds: 12, videoAds: 3, motionVideos: 3, ads: 18 }),
  }),
  // We make the ads and hand over the files.
  packs: Object.freeze({
    image: Object.freeze({ name: 'Image Ad Pack', price: 149, days: 2 }),
    edit: Object.freeze({ name: 'Edit Pack', price: 249, days: 3 }),
    video: Object.freeze({ name: 'Video Ad Pack', price: 397, days: 4 }),
    kit: Object.freeze({ name: 'Campaign Kit', price: 697, days: 5 }),
  }),
});

// The plans a customer is shown, in order.
export const RUNGS = Object.freeze([
  Object.freeze({ id: 'sample', name: 'Sample', price: 'Free, once' }),
  Object.freeze({ id: 'starter', name: APPROVED.managed.starter.name, monthly: APPROVED.managed.starter.monthly }),
  Object.freeze({ id: 'growth', name: APPROVED.managed.growth.name, monthly: APPROVED.managed.growth.monthly }),
  Object.freeze({ id: 'ultra', name: APPROVED.managed.ultra.name, monthly: APPROVED.managed.ultra.monthly }),
  Object.freeze({ id: 'custom', name: 'Custom', price: 'Quoted' }),
]);

// Ultra slider numbers. Nolan set both by card on Dec 9 2026, 11:09 PM CT: $41.67 for each
// ad past the 18 ($750 / 18), slider to 60 ads, then a custom quote. A null here would hide
// the slider again, so fill these only with numbers Nolan has given.
export const TBD = Object.freeze({
  ultra: Object.freeze({
    perExtraAd: 41.67, // dollars for each ad past the 18
    maxAds: 60,        // where the slider stops and the custom quote starts
  }),
});
export const ultraSliderSet = () => Object.values(TBD.ultra).every((v) => v !== null);

// Curve shape is explained in ../adslider/curve.js.
export const DRAFT = Object.freeze({
  // Extra photo ads on Ads Starter, past the 8 to 10 it starts with.
  // Nolan APPROVED this curve by card on Dec 9 2026, 11:07 PM CT ("Yes, use the draft prices"):
  // 15 ads $379, 20 $449, 30 $579, 60 $939. Do not change it without him.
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
    photo: plan.photoAds === '8 to 10' ? plan.photoAdsTop : plan.photoAds,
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
