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
  }),
  // We make the ads and hand over the files.
  packs: Object.freeze({
    image: Object.freeze({ name: 'Image Ad Pack', price: 149, days: 2 }),
    edit: Object.freeze({ name: 'Edit Pack', price: 249, days: 3 }),
    video: Object.freeze({ name: 'Video Ad Pack', price: 397, days: 4 }),
    kit: Object.freeze({ name: 'Campaign Kit', price: 697, days: 5 }),
  }),
  fresh: Object.freeze({ name: 'Fresh Ads', monthly: 397, photoAds: 8, edits: 2 }),
  freshVideo: Object.freeze({ name: 'Fresh Ads + Video', monthly: 597, videos: 2 }),
});

// DRAFT (Dec 9 2026, plan ladder v2, waiting on Nolan's yes with the $99 Starter Site): a shop that has a
// website with us gets this much off Ads Starter each month. The pages show the result, never a typed $249.
const websiteClientOff = 50;
export const WEBSITE_CLIENT = Object.freeze({
  adsStarterOff: websiteClientOff,
  adsStarterMonthly: APPROVED.managed.starter.monthly - websiteClientOff,
});

const fresh = APPROVED.fresh;
const videoStep = (APPROVED.freshVideo.monthly - fresh.monthly) / APPROVED.freshVideo.videos;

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
  // Photo ads on the Fresh Ads builder.
  freshPhotos: Object.freeze({
    min: fresh.photoAds, max: 60,
    curve: Object.freeze({ base: fresh.monthly, baseCount: fresh.photoAds, rate: 18.88, power: 0.9, roundTo: 10 }),
  }),
  // AI video ads on the Fresh Ads builder. Each video uses plan credits, so the cap stays low.
  freshVideos: Object.freeze({
    min: 0, max: 4,
    curve: Object.freeze({ base: videoStep * APPROVED.freshVideo.videos, baseCount: APPROVED.freshVideo.videos, rate: 95, power: 0.92, roundTo: 10 }),
  }),
});
