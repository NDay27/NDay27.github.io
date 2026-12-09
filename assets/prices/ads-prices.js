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
    // Nolan, Dec 9 2026: the top plan. $750 buys 3 motion videos (3D motion, made with Higgsfield
    // and MakeUGC) plus photo ads and video ads. How many photo and video ads is in TBD.ultra.
    ultra: Object.freeze({ name: 'Ultra', monthly: 750, motionVideos: 3 }),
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

// NOT SET. Nolan decides these. Every null is a placeholder, never a number to show a customer.
// While any of them is null, pages show Ultra's price and its 3 motion videos only: no photo
// or video ad count and no slider. Fill them in only with numbers Nolan has given.
export const TBD = Object.freeze({
  ultra: Object.freeze({
    photoAds: null,    // TBD: photo ads a month in Ultra
    videoAds: null,    // TBD: regular video ads a month in Ultra
    perExtraAd: null,  // TBD: dollars for each ad past the start, for the slider
    maxAds: null,      // TBD: where the slider stops and the custom quote starts
  }),
});
export const ultraCountsSet = () => Object.values(TBD.ultra).every((v) => v !== null);

// Curve shape is explained in ../adslider/curve.js.
export const DRAFT = Object.freeze({
  // Extra photo ads on Ads Starter, past the 8 to 10 it starts with.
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
