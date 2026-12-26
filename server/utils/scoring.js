// Part 2 - Database Models, Middleware & Scoring Utilities
/**
 * Supplier Bid Scoring Algorithm
 * Weights:
 * - Price: 40% (lower is better)
 * - Delivery: 20% (fewer days is better)
 * - Rating: 20% (higher rating out of 5 is better)
 * - Reliability: 10% (higher reliability percentage is better)
 * - Distance: 10% (closer distance in km is better)
 */
const scoreBids = (bids = []) => {
  if (!bids.length) return [];

  const prices = bids.map((b) => Number(b.pricePerUnit) || 1);
  const deliveries = bids.map((b) => Number(b.deliveryDays) || 1);
  const distances = bids.map((b) => Number(b.supplierId?.distanceKm) || 15);

  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const minDelivery = Math.min(...deliveries);
  const maxDelivery = Math.max(...deliveries);
  const minDistance = Math.min(...distances);
  const maxDistance = Math.max(...distances);

  const normalizeInverse = (val, min, max) => {
    if (max === min) return 1;
    return (max - val) / (max - min);
  };

  const scored = bids.map((bidObj) => {
    const bid = typeof bidObj.toObject === 'function' ? bidObj.toObject() : { ...bidObj };
    const supplier = bid.supplierId || {};

    const priceFactor =
      maxPrice === minPrice ? 1 : normalizeInverse(bid.pricePerUnit, minPrice, maxPrice);
    // Keep baseline 0.55 so competitive bids don't collapse to 0 on relative spread
    const priceScore = (0.55 + 0.45 * priceFactor) * 40;

    const deliveryFactor =
      maxDelivery === minDelivery ? 1 : normalizeInverse(bid.deliveryDays, minDelivery, maxDelivery);
    const deliveryScore = (0.5 + 0.5 * deliveryFactor) * 20;

    const ratingVal = Math.min(5, Math.max(0, Number(supplier.rating) || 4.2));
    const ratingScore = (ratingVal / 5) * 20;

    const reliabilityVal = Math.min(100, Math.max(0, Number(supplier.reliabilityScore) || 90));
    const reliabilityScore = (reliabilityVal / 100) * 10;

    const distVal = Number(supplier.distanceKm) || 15;
    const distFactor =
      maxDistance === minDistance ? 1 : normalizeInverse(distVal, minDistance, maxDistance);
    const distanceScore = (0.4 + 0.6 * distFactor) * 10;

    const totalScore = Math.round(
      priceScore + deliveryScore + ratingScore + reliabilityScore + distanceScore
    );

    return {
      ...bid,
      score: Math.min(100, Math.max(1, totalScore)),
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
  if (scored.length > 0) {
    scored[0].isBestOverall = true;
  }

  return scored;
};

module.exports = { scoreBids };
