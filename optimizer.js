/**
 * optimizer.js — Classical Multi-Factor Optimization
 *
 * Classical Optimization:
 *   Weighted multi-factor scoring using normalized factors.
 *   Factors: distance, transport cost, storage cost, spoilage risk,
 *   supply-chain delay, capacity availability, crop suitability.
 *
 * Supply Chain Optimization:
 *   Evaluates all (Storage × Market) combinations and ranks by
 *   expected farmer net profit using multi-factor scoring.
 */

// ─────────────────────────────────────────────
// WEIGHTS for Classical Optimization
// ─────────────────────────────────────────────
const WEIGHTS = {
  distance:         0.20,
  transportCost:    0.25,
  storageCost:      0.20,
  spoilageRisk:     0.15,
  supplyChainDelay: 0.10,
  capacityRatio:    0.10,  // higher capacity → lower score (negative weight applied)
};

// ─────────────────────────────────────────────
// 1. CLASSICAL OPTIMIZATION
// ─────────────────────────────────────────────
function classicalOptimize(storages, requiredQty) {
  if (!storages || storages.length === 0) return [];

  const t0 = performance.now();

  // ── Compute normalization bounds ──
  const maxDist   = Math.max(...storages.map(s => s.distance), 1);
  const minDist   = Math.min(...storages.map(s => s.distance), 0);
  const maxTrans  = Math.max(...storages.map(s => s.transportCost), 1);
  const minTrans  = Math.min(...storages.map(s => s.transportCost), 0);
  const maxStor   = Math.max(...storages.map(s => s.storageCostPerKg), 1);
  const minStor   = Math.min(...storages.map(s => s.storageCostPerKg), 0);
  const maxDelay  = Math.max(...storages.map(s => s.supplyChainDelayDays), 1);
  const minDelay  = Math.min(...storages.map(s => s.supplyChainDelayDays), 0);
  const maxCap    = Math.max(...storages.map(s => s.availableCapacity), 1);
  const minCap    = Math.min(...storages.map(s => s.availableCapacity), 0);

  function normalize(val, min, max) {
    if (max === min) return 0;
    return (val - min) / (max - min);
  }

  // ── Score each storage ──
  const scored = storages.map(s => {
    const nDist    = normalize(s.distance, minDist, maxDist);
    const nTrans   = normalize(s.transportCost, minTrans, maxTrans);
    const nStor    = normalize(s.storageCostPerKg, minStor, maxStor);
    const nSpoi    = s.spoilageRiskFactor;           // already 0–1
    const nDelay   = normalize(s.supplyChainDelayDays, minDelay, maxDelay);
    const nCap     = normalize(s.availableCapacity, minCap, maxCap);

    // Lower score = better
    const score =
      WEIGHTS.distance         * nDist +
      WEIGHTS.transportCost    * nTrans +
      WEIGHTS.storageCost      * nStor +
      WEIGHTS.spoilageRisk     * nSpoi +
      WEIGHTS.supplyChainDelay * nDelay -
      WEIGHTS.capacityRatio    * nCap;  // subtract: more capacity → better

    return {
      ...s,
      classicalScore: Math.round(score * 1000) / 1000,
      normalizedFactors: { nDist, nTrans, nStor, nSpoi, nDelay, nCap },
    };
  });

  // Sort ascending (lower = better)
  scored.sort((a, b) => a.classicalScore - b.classicalScore);

  const execTime = Math.round(performance.now() - t0);
  return { ranked: scored, execTimeMs: execTime };
}

// ─────────────────────────────────────────────
// 2. FULL STORAGE OPTIMIZATION PIPELINE
// ─────────────────────────────────────────────
function runFullOptimization(cropId, requiredQty, state, district, maxCandidates = 8, customWeights = null, durationDays = 30) {
  const crop = window.CROPS.find(c => c.id === cropId);
  const allStorages = window.DB.getStorages();

  const t0 = performance.now();
  const optimizeResult = window.ClassicalOptimizer.optimize_storage(
    crop,
    requiredQty,
    state,
    district,
    allStorages,
    durationDays,
    customWeights
  );
  const execTime = Math.round(performance.now() - t0);

  const rankedStorages = optimizeResult.ranked_storages;
  const classicalBest = optimizeResult.best_storage;

  return {
    classicalResult: {
      ranked: rankedStorages,
      bestStorage: classicalBest,
      execTimeMs: execTime,
      eligibleStorages: optimizeResult.eligible_storages,
      excludedStorages: optimizeResult.excluded_storages,
      recommendationReasons: optimizeResult.recommendation_reasons,
      spoilageEstimate: optimizeResult.spoilage_estimate,
      costBreakdown: optimizeResult.cost_breakdown
    },
    finalRecommendation: classicalBest,
    error: rankedStorages.length === 0 ? 'No suitable cold storage is currently available for this requirement.' : null
  };
}

// ─────────────────────────────────────────────
// 3. END-TO-END SUPPLY CHAIN OPTIMIZATION
// ─────────────────────────────────────────────
function calculateSupplyChainCombination(farmerCoords, storage, market, crop, qty) {
  const d1 = haversineDistance(farmerCoords.lat, farmerCoords.lng, storage.lat, storage.lng);
  const d2 = haversineDistance(storage.lat, storage.lng, market.lat, market.lng);
  const d_total = d1 + d2;

  const t1 = d1 / 40; // in hours
  const t2 = d2 / 40;
  const t_total = t1 + t2;

  const tc1 = d1 * storage.transportCostPerKmKg * qty;
  const tc2 = d2 * 0.0028 * qty; // standard mandi transport rate
  const tc_total = tc1 + tc2;

  const durationDays = crop.durationDays || 30;
  const sc = storage.storageCostPerKg * qty * Math.min(durationDays / 30, 6);
  const cost_total = tc_total + sc;

  // Spoilage risk prediction model
  const spoil_transport = (d_total / 2000) * crop.spoilageBase;
  const spoil_storage = (durationDays / (crop.durationDays * 12)) * crop.spoilageBase;
  const spoil_total = Math.min(0.95, spoil_transport + spoil_storage + (storage.supplyChainDelayDays * 0.04));

  let spoilageLevel = '🟢 Low';
  let recommendedAction = 'Maintain standard cold-chain logistics.';
  if (spoil_total > 0.25 && spoil_total <= 0.50) {
    spoilageLevel = '🟡 Medium';
    recommendedAction = 'Pre-cool crops before dispatching. Ensure temperature matches range: ' + crop.minTemp + '°C to ' + crop.maxTemp + '°C.';
  } else if (spoil_total > 0.50) {
    spoilageLevel = '🔴 High';
    recommendedAction = 'Urgent shipment needed. Minimize storage time and utilize refrigerated reefers only.';
  }

  const qty_at_risk = Math.round(qty * spoil_total);

  // Market economics
  const marketPrice = crop.basePricePerKg * market.priceMultiplier * (1 - spoil_total * 0.4);
  const revenue = marketPrice * qty;
  const marketFee = revenue * market.marketFeePct;
  const profit = revenue - cost_total - marketFee;

  return {
    storage,
    market,
    d1: Math.round(d1 * 10) / 10,
    d2: Math.round(d2 * 10) / 10,
    d_total: Math.round(d_total * 10) / 10,
    t1: Math.round(t1 * 10) / 10,
    t2: Math.round(t2 * 10) / 10,
    t_total: Math.round(t_total * 10) / 10,
    tc1: Math.round(tc1),
    tc2: Math.round(tc2),
    tc_total: Math.round(tc_total),
    sc: Math.round(sc),
    cost_total: Math.round(cost_total),
    spoil_total: Math.round(spoil_total * 1000) / 1000,
    spoilageLevel,
    qty_at_risk,
    recommendedAction,
    marketPrice: Math.round(marketPrice * 10) / 10,
    revenue: Math.round(revenue),
    marketFee: Math.round(marketFee),
    profit: Math.round(profit)
  };
}

function runSupplyChainOptimization(farmerCoords, cropId, quantity, state, district, maxCandidates = 8, customWeights = null, durationDays = 30) {
  const crop = window.CROPS.find(c => c.id === cropId);
  if (!crop) return { error: 'Invalid crop' };

  // 1. Get compatible storages and markets
  const allStorages = window.DB.getStorages();
  const { eligible } = window.ClassicalOptimizer.filter_eligible_storages(crop, quantity, state, district, allStorages);

  // Calculate distance & transport cost for each storage
  const suitableStorages = eligible.map(s => {
    const dist = haversineDistance(farmerCoords.lat, farmerCoords.lng, s.lat, s.lng);
    const transportCost = window.ClassicalOptimizer.calculate_transport_cost(dist, s.transportCostPerKmKg, quantity);
    const storageCost = window.ClassicalOptimizer.calculate_storage_cost(s.storageCostPerKg, quantity, durationDays);
    const totalCost = transportCost + storageCost;
    return {
      ...s,
      distance: Math.round(dist * 10) / 10,
      transportCost: Math.round(transportCost),
      storageCostTotal: Math.round(storageCost),
      totalCost: Math.round(totalCost),
      durationDays
    };
  });

  const compatibleMarkets = window.MARKETS.filter(m => m.cropsSupported.includes(cropId));

  if (suitableStorages.length === 0 || compatibleMarkets.length === 0) {
    return { error: 'No suitable storages or compatible markets found for this crop.' };
  }

  // 2. Generate all combinations
  const combinations = [];
  suitableStorages.forEach(s => {
    compatibleMarkets.forEach(m => {
      combinations.push(calculateSupplyChainCombination(farmerCoords, s, m, crop, quantity));
    });
  });

  // 3. Classical Multi-factor scoring
  const maxProfit = Math.max(...combinations.map(c => c.profit));
  const minProfit = Math.min(...combinations.map(c => c.profit));
  const maxCost = Math.max(...combinations.map(c => c.cost_total));
  const minCost = Math.min(...combinations.map(c => c.cost_total));
  const maxSpoil = Math.max(...combinations.map(c => c.spoil_total));
  const minSpoil = Math.min(...combinations.map(c => c.spoil_total));
  const maxTime = Math.max(...combinations.map(c => c.t_total));
  const minTime = Math.min(...combinations.map(c => c.t_total));

  function norm(v, min, max, invert = false) {
    if (max === min) return 0;
    const r = (v - min) / (max - min);
    return invert ? 1 - r : r;
  }

  const scoredCombinations = combinations.map(c => {
    // Score components: lower is better
    const nProfit = norm(c.profit, minProfit, maxProfit, true); // lower score for higher profit
    const nCost = norm(c.cost_total, minCost, maxCost);
    const nSpoilage = norm(c.spoil_total, minSpoil, maxSpoil);
    const nTime = norm(c.t_total, minTime, maxTime);

    const score = 0.4 * nProfit + 0.3 * nCost + 0.2 * nSpoilage + 0.1 * nTime;
    return {
      ...c,
      classicalScore: Math.round(score * 1000) / 1000
    };
  }).sort((a, b) => a.classicalScore - b.classicalScore);

  const finalRecommendation = scoredCombinations[0];

  return {
    combinations: scoredCombinations,
    finalRecommendation,
    error: null
  };
}

// ─────────────────────────────────────────────
// 4. SELL NOW vs STORE DECISION ANALYSIS
// ─────────────────────────────────────────────
/**
 * Compares immediate selling vs storing and selling later.
 * Returns structured data for the decision card.
 */
function analyzeSellVsStore(crop, qty, currentPricePerKg, expectedPricePerKg, storageCostTotal, transportCostNow, transportCostLater, durationDays, spoilTotal) {
  const currentPrice = currentPricePerKg || crop.basePricePerKg || 25;
  const expectedPrice = expectedPricePerKg || (currentPrice * 1.15); // default: 15% increase

  // Option A: Sell Now
  const grossNow = currentPrice * qty;
  const netNow = grossNow - transportCostNow;

  // Option B: Store and Sell Later
  const remainingQty = Math.round(qty * (1 - spoilTotal));
  const grossLater = expectedPrice * remainingQty;
  const spoilageLoss = Math.round((qty - remainingQty) * currentPrice);
  const netLater = grossLater - storageCostTotal - transportCostLater - spoilageLoss;

  const profitDiff = netLater - netNow;
  const recommendation = profitDiff > 0
    ? `Store for ${durationDays} days — estimated additional benefit of ₹${Math.abs(profitDiff).toLocaleString('en-IN')}`
    : `Sell now — storage cost and expected spoilage may reduce profit by ₹${Math.abs(profitDiff).toLocaleString('en-IN')}`;

  return {
    sellNow: {
      price: currentPrice,
      grossRevenue: grossNow,
      transportCost: transportCostNow,
      netRevenue: netNow,
    },
    storeAndSell: {
      storageCost: storageCostTotal,
      transportCost: transportCostLater,
      spoilageLoss,
      remainingQty,
      expectedPrice,
      grossRevenue: grossLater,
      netProfit: netLater,
      spoilPct: Math.round(spoilTotal * 100),
    },
    profitDiff,
    recommendStore: profitDiff > 0,
    recommendation,
    durationDays,
  };
}

// ─────────────────────────────────────────────
// 5. STORAGE DURATION COMPARISON
// ─────────────────────────────────────────────
/**
 * Compares estimated net revenue across different storage durations.
 */
function analyzeStorageDurations(crop, qty, storage, farmerCoords, market, durations = [7, 15, 30]) {
  return durations.map(days => {
    const storageCost = window.ClassicalOptimizer.calculate_storage_cost(
      storage.storageCostPerKg, qty, days
    );
    const dist1 = haversineDistance(farmerCoords.lat, farmerCoords.lng, storage.lat, storage.lng);
    const dist2 = market ? haversineDistance(storage.lat, storage.lng, market.lat, market.lng) : 120;
    const transportCost = Math.round(dist1 * storage.transportCostPerKmKg * qty + dist2 * 0.0028 * qty);

    // Spoilage increases with duration
    const spoilFactor = Math.min(0.95, (crop.spoilageBase || 0.3) * (days / 30) * 0.5);
    const remainingQty = Math.round(qty * (1 - spoilFactor));
    const spoilagePct = Math.round(spoilFactor * 100);

    // Expected price grows with duration (up to a point)
    const priceGrowth = 1 + Math.min(0.25, days * 0.008); // ~0.8%/day, max 25%
    const expectedPrice = Math.round(crop.basePricePerKg * priceGrowth * 10) / 10;
    const revenue = expectedPrice * remainingQty;
    const marketFee = market ? revenue * market.marketFeePct : revenue * 0.02;
    const netRevenue = Math.round(revenue - storageCost - transportCost - marketFee);

    return {
      days,
      storageCost: Math.round(storageCost),
      expectedPrice,
      spoilagePct,
      remainingQty,
      netRevenue,
    };
  });
}

// ─────────────────────────────────────────────
// 6. UTILITY: Haversine Distance (km)
// ─────────────────────────────────────────────
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ─────────────────────────────────────────────
// 7. UTILITY: Spoilage Risk Label
// ─────────────────────────────────────────────
function spoilageLabel(factor) {
  if (factor < 0.25) return '🟢 Low';
  if (factor < 0.50) return '🟡 Medium';
  if (factor < 0.70) return '🟠 High';
  return '🔴 Very High';
}

function formatCost(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}

// ─────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────
window.Optimizer = {
  classicalOptimize,
  runFullOptimization,
  runSupplyChainOptimization,
  analyzeSellVsStore,
  analyzeStorageDurations,
  spoilageLabel,
  formatCost,
  WEIGHTS,
};
