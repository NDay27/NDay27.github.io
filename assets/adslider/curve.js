// Price curve for "ads per month" sliders. This file holds no prices: the page
// passes its own approved base price and the curve numbers, so each page keeps
// one place where its dollar amounts live.
//
// A curve is { base, baseCount, rate, power, roundTo }:
//   base       the approved price at baseCount ads (never changed by the curve)
//   rate/power each ad past baseCount adds rate * extra^power, so with power < 1
//              the price per extra ad falls as the count grows
//   roundTo    the added amount is rounded to this, so the base's ending is kept
// Below baseCount the price falls in a straight line to 0 (used when 0 is allowed).
export function curvePrice(curve, count) {
  const { base, baseCount, rate, power, roundTo = 1 } = curve;
  if (count <= baseCount) return baseCount > 0 ? Math.round((base * count) / baseCount) : base;
  return base + Math.round((rate * (count - baseCount) ** power) / roundTo) * roundTo;
}

export const perAd = (curve, count) => (count > 0 ? curvePrice(curve, count) / count : 0);
