// Part 5 (Shashank) - Supplier Bidding & Scoring Algorithm
/**
 * Supplier Bid Scoring Algorithm (Total = 100 points)
 * Price: 40% | Delivery: 20% | Rating: 20% | Reliability: 10% | Distance: 10%
 */
const scoreLowerIsBetter = (val, allValues, baseline, weight) => {
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const ratio = max === min ? 1 : (max - val) / (max - min);
  return (baseline + (1 - baseline) * ratio) * weight;
};

const scoreBids = (bids = []) => {
  if (!bids.length) return [];

  const prices = bids.map((b) => Number(b.pricePerUnit) || 1);
  const days = bids.map((b) => Number(b.deliveryDays) || 1);
  const distances = bids.map((b) => Number(b.supplierId?.distanceKm) || 15);

  const scored = bids.map((bidObj) => {
    const bid = typeof bidObj.toObject === 'function' ? bidObj.toObject() : { ...bidObj };
    const supplier = bid.supplierId || {};

    const priceScore = scoreLowerIsBetter(bid.pricePerUnit, prices, 0.55, 40);
    const deliveryScore = scoreLowerIsBetter(bid.deliveryDays, days, 0.5, 20);
    const ratingScore = (Math.min(5, Number(supplier.rating) || 4.2) / 5) * 20;
    const reliabilityScore = (Math.min(100, Number(supplier.reliabilityScore) || 90) / 100) * 10;
    const distanceScore = scoreLowerIsBetter(Number(supplier.distanceKm) || 15, distances, 0.4, 10);

    const total = Math.round(priceScore + deliveryScore + ratingScore + reliabilityScore + distanceScore);

    return {
      ...bid,
      score: Math.min(100, Math.max(1, total)),
      scoreBreakdown: {
        price: Math.round(priceScore),
        delivery: Math.round(deliveryScore),
        rating: Math.round(ratingScore),
        reliability: Math.round(reliabilityScore),
        distance: Math.round(distanceScore),
      },
      isBestOverall: false,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  scored[0].isBestOverall = true;
  return scored;
};

module.exports = { scoreBids };
