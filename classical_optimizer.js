/**
 * classical_optimizer.js
 * Classical cold-storage optimization and ranking algorithm.
 */

(function () {
  const DEFAULT_WEIGHTS = {
    transportCost: 0.25,
    storageCost: 0.15,
    distance: 0.15,
    spoilageRisk: 0.15,
    supplyChainDelay: 0.10,
    storageDuration: 0.05,
    availability: 0.10,
    cropSuitability: 0.05
  };

  /**
   * Hard filtering of candidate storages.
   */
  function filter_eligible_storages(crop, quantity, state, district, storage_data) {
    const eligible = [];
    const excluded = [];

    const vegetables = ['potato', 'tomato', 'onion', 'carrot', 'cabbage', 'cauliflower', 'brinjal', 'okra', 'green_peas', 'spinach', 'capsicum', 'cucumber', 'bitter_gourd', 'bottle_gourd', 'pumpkin', 'vegetables'];
    const fruits = ['apple', 'banana', 'mango', 'orange', 'grapes', 'pomegranate', 'papaya', 'guava', 'watermelon', 'muskmelon', 'pineapple', 'strawberry', 'sapota', 'litchi', 'jackfruit', 'fruits'];
    const grains = ['rice', 'wheat', 'maize', 'sorghum', 'pearl_millet', 'finger_millet', 'barley', 'oats', 'foxtail_millet', 'little_millet', 'kodo_millet', 'barnyard_millet', 'proso_millet', 'pulses', 'soybean', 'mustard'];
    const spices = ['chilli', 'turmeric', 'ginger', 'garlic', 'pepper', 'cardamom', 'coriander', 'cumin', 'groundnut', 'cotton', 'sugarcane', 'tobacco', 'coconut', 'arecanut', 'sesame', 'sunflower', 'spices'];

    storage_data.forEach(s => {
      const reasons = [];

      // 1. Capacity Constraint
      if (s.availableCapacity < quantity) {
        reasons.push(`❌ Insufficient capacity (Required: ${quantity} kg, Available: ${s.availableCapacity} kg)`);
      }

      // 2. Storage Availability
      if (s.isAvailable === false || s.availableCapacity <= 0) {
        reasons.push(`❌ Storage is currently unavailable or empty`);
      }

      // 3. Crop Compatibility
      const isCropCompatible = s.cropsCompatible.includes(crop.id) ||
        (vegetables.includes(crop.id) && (s.cropsCompatible.includes('vegetables') || s.cropsCompatible.includes('potato') || s.cropsCompatible.includes('onion') || s.cropsCompatible.includes('tomato'))) ||
        (fruits.includes(crop.id) && (s.cropsCompatible.includes('fruits') || s.cropsCompatible.includes('apple') || s.cropsCompatible.includes('mango') || s.cropsCompatible.includes('banana'))) ||
        (grains.includes(crop.id) && (s.cropsCompatible.includes('rice') || s.cropsCompatible.includes('wheat') || s.cropsCompatible.includes('grains') || s.cropsCompatible.includes('pulses') || s.cropsCompatible.includes('maize'))) ||
        (spices.includes(crop.id) && (s.cropsCompatible.includes('chilli') || s.cropsCompatible.includes('turmeric') || s.cropsCompatible.includes('spices') || s.cropsCompatible.includes('groundnut') || s.cropsCompatible.includes('cotton')));
      if (!isCropCompatible) {
        reasons.push(`❌ Crop is incompatible: ${crop.name} is not supported by this facility`);
      }

      // 4. Storage Conditions (Temperature range suitability)
      const hasMinTemp = typeof s.minTemp === 'number';
      const hasMaxTemp = typeof s.maxTemp === 'number';
      const tempSuitable = (hasMinTemp && hasMaxTemp) ? (s.minTemp <= crop.maxTemp && s.maxTemp >= crop.minTemp) : true;
      if (!tempSuitable) {
        reasons.push(`❌ Storage conditions are unsuitable: Temp range (${s.minTemp}°C to ${s.maxTemp}°C) does not overlap with ${crop.name} required range (${crop.minTemp}°C to ${crop.maxTemp}°C)`);
      }

      if (reasons.length === 0) {
        eligible.push(s);
      } else {
        excluded.push({
          storage: s,
          reasons: reasons
        });
      }
    });

    return { eligible, excluded };
  }

  /**
   * Calculate Transportation Cost
   */
  function calculate_transport_cost(distance, transport_cost_per_km_kg, quantity) {
    return Math.round(distance * transport_cost_per_km_kg * quantity);
  }

  /**
   * Calculate Storage Cost
   */
  function calculate_storage_cost(storage_cost_per_kg, quantity, duration_days) {
    return Math.round(storage_cost_per_kg * quantity * (duration_days / 30));
  }

  /**
   * Calculate Spoilage Risk
   */
  function calculate_spoilage_risk(distance, duration_days, crop, storage) {
    const travelTimeHours = distance / 40;
    const cropSensitivity = crop.spoilageBase || 0.5;

    const transportRisk = (travelTimeHours * 0.02) * cropSensitivity;
    const storageRisk = (duration_days * 0.005) * cropSensitivity;
    const delayRisk = (storage.supplyChainDelayDays * 0.05) * cropSensitivity;

    return Math.min(0.95, transportRisk + storageRisk + delayRisk);
  }

  /**
   * Normalize features using Min-Max Normalization
   */
  function normalize_features(eligible_storages, crop, duration_days) {
    if (eligible_storages.length === 0) return [];

    const distances = eligible_storages.map(s => s.distance);
    const transCosts = eligible_storages.map(s => s.transportCost);
    const storageCosts = eligible_storages.map(s => s.storageCost);
    const spoilageRisks = eligible_storages.map(s => s.spoilageRisk);
    const delays = eligible_storages.map(s => s.supplyChainDelayDays);
    const capacities = eligible_storages.map(s => s.availableCapacity);

    // Compute Crop Suitability Score
    const vegetables = ['tomato', 'potato', 'onion', 'chilli', 'maize', 'vegetables', 'cauliflower'];
    const fruits = ['mango', 'banana', 'apple', 'grapes', 'fruits'];
    
    const suitabilities = eligible_storages.map(s => {
      const directMatch = s.cropsCompatible.includes(crop.id);
      const categoryMatch = (vegetables.includes(crop.id) && s.cropsCompatible.includes('vegetables')) ||
                            (fruits.includes(crop.id) && s.cropsCompatible.includes('fruits'));
      
      let baseSuit = directMatch ? 1.0 : (categoryMatch ? 0.7 : 0.1);
      
      // Temperature alignment
      const idealTemp = (crop.minTemp + crop.maxTemp) / 2;
      const storageTemp = (s.minTemp + s.maxTemp) / 2;
      const tempDiff = Math.abs(storageTemp - idealTemp);
      const tempSuit = 1 / (1 + tempDiff);
      
      return baseSuit * 0.7 + tempSuit * 0.3;
    });

    const maxDist = Math.max(...distances);
    const minDist = Math.min(...distances);
    const maxTrans = Math.max(...transCosts);
    const minTrans = Math.min(...transCosts);
    const maxStor = Math.max(...storageCosts);
    const minStor = Math.min(...storageCosts);
    const maxSpoilage = Math.max(...spoilageRisks);
    const minSpoilage = Math.min(...spoilageRisks);
    const maxDelay = Math.max(...delays);
    const minDelay = Math.min(...delays);
    const maxCap = Math.max(...capacities);
    const minCap = Math.min(...capacities);
    const maxSuit = Math.max(...suitabilities);
    const minSuit = Math.min(...suitabilities);

    function normCost(val, min, max) {
      if (max === min) return 0;
      return (val - min) / (max - min);
    }

    function normBenefit(val, min, max) {
      if (max === min) return 0;
      return (max - val) / (max - min);
    }

    return eligible_storages.map((s, idx) => {
      return {
        ...s,
        suitabilityValue: suitabilities[idx],
        normalized: {
          distance: normCost(s.distance, minDist, maxDist),
          transportCost: normCost(s.transportCost, minTrans, maxTrans),
          storageCost: normCost(s.storageCost, minStor, maxStor),
          spoilageRisk: normCost(s.spoilageRisk, minSpoilage, maxSpoilage),
          supplyChainDelay: normCost(s.supplyChainDelayDays, minDelay, maxDelay),
          storageDuration: 0.0, // Constant
          availability: normBenefit(s.availableCapacity, minCap, maxCap),
          cropSuitability: normBenefit(suitabilities[idx], minSuit, maxSuit)
        }
      };
    });
  }

  /**
   * Calculate Classical Weighted Score
   */
  function calculate_classical_score(normalized_factors, weights) {
    const w = weights || DEFAULT_WEIGHTS;
    return (
      w.transportCost * (normalized_factors.transportCost || 0) +
      w.storageCost * (normalized_factors.storageCost || 0) +
      w.distance * (normalized_factors.distance || 0) +
      w.spoilageRisk * (normalized_factors.spoilageRisk || 0) +
      w.supplyChainDelay * (normalized_factors.supplyChainDelay || 0) +
      w.storageDuration * (normalized_factors.storageDuration || 0) +
      w.availability * (normalized_factors.availability || 0) +
      w.cropSuitability * (normalized_factors.cropSuitability || 0)
    );
  }

  /**
   * Rank Eligible Cold Storages
   */
  function rank_storages(eligible_storages, crop, quantity, duration_days, weights) {
    const processed = eligible_storages.map(s => {
      const transCost = calculate_transport_cost(s.distance, s.transportCostPerKmKg, quantity);
      const storCost = calculate_storage_cost(s.storageCostPerKg, quantity, duration_days);
      const spoil = calculate_spoilage_risk(s.distance, duration_days, crop, s);
      const totalCost = transCost + storCost;
      return {
        ...s,
        transportCost: transCost,
        storageCost: storCost,
        spoilageRisk: spoil,
        totalCost: totalCost
      };
    });

    const normalized = normalize_features(processed, crop, duration_days);

    const scored = normalized.map(s => {
      const score = calculate_classical_score(s.normalized, weights);
      return {
        ...s,
        classicalScore: Math.round(score * 1000) / 1000
      };
    });

    // Sort with tie-breaking
    scored.sort((a, b) => {
      if (Math.abs(a.classicalScore - b.classicalScore) < 1e-9) {
        if (a.totalCost !== b.totalCost) {
          return a.totalCost - b.totalCost;
        }
        if (a.distance !== b.distance) {
          return a.distance - b.distance;
        }
        if (a.spoilageRisk !== b.spoilageRisk) {
          return a.spoilageRisk - b.spoilageRisk;
        }
        return b.availableCapacity - a.availableCapacity;
      }
      return a.classicalScore - b.classicalScore;
    });

    return scored;
  }

  /**
   * Get Best Storage
   */
  function get_best_storage(ranked_storages) {
    return ranked_storages.length > 0 ? ranked_storages[0] : null;
  }

  /**
   * Generate Explanation Reasons
   */
  function generate_recommendation_reasons(storage, crop, quantity, average_values) {
    const reasons = [];

    reasons.push(`✓ Sufficient storage capacity (${storage.availableCapacity.toLocaleString('en-IN')} kg available)`);

    const directMatch = storage.cropsCompatible.includes(crop.id);
    if (directMatch) {
      reasons.push(`✓ Fully compatible with ${crop.name}`);
    } else {
      reasons.push(`✓ Compatible with ${crop.name} via vegetable/fruit suitability`);
    }

    if (storage.transportCost < average_values.transportCost) {
      reasons.push(`✓ Lower transportation cost than average candidates (₹${storage.transportCost.toLocaleString('en-IN')} vs avg ₹${Math.round(average_values.transportCost).toLocaleString('en-IN')})`);
    } else {
      reasons.push(`✓ Acceptable transportation cost of ₹${storage.transportCost.toLocaleString('en-IN')}`);
    }

    if (storage.distance < average_values.distance) {
      reasons.push(`✓ Shorter distance from farmer (${storage.distance} km vs avg ${Math.round(average_values.distance)} km)`);
    } else {
      reasons.push(`✓ Reachable distance of ${storage.distance} km`);
    }

    if (storage.spoilageRisk < average_values.spoilageRisk) {
      reasons.push(`✓ Lower estimated spoilage risk (model output: ${(storage.spoilageRisk * 100).toFixed(1)}% vs avg ${(average_values.spoilageRisk * 100).toFixed(1)}%)`);
    } else {
      reasons.push(`✓ Acceptable estimated spoilage risk level`);
    }

    if (storage.supplyChainDelayDays <= average_values.delay) {
      reasons.push(`✓ Shorter supply-chain delay (delay: ${storage.supplyChainDelayDays} day(s) vs avg ${average_values.delay.toFixed(1)} days)`);
    } else {
      reasons.push(`✓ Acceptable delivery time`);
    }

    reasons.push(`✓ Storage facility is currently available`);
    reasons.push(`✓ Lowest overall classical optimization score (${storage.classicalScore})`);

    return reasons;
  }

  /**
   * Run full optimization pipeline
   */
  function optimize_storage(crop, quantity, state, district, storage_data, duration_days = 30, weights = null) {
    const { eligible, excluded } = filter_eligible_storages(crop, quantity, state, district, storage_data);

    if (eligible.length === 0) {
      return {
        eligible_storages: [],
        excluded_storages: excluded,
        ranked_storages: [],
        best_storage: null,
        score: null,
        cost_breakdown: null,
        spoilage_estimate: null,
        recommendation_reasons: []
      };
    }

    // Calculate distance for eligible storages
    const farmerCoords = window.getDistrictCoords(state, district);
    const eligibleWithDist = eligible.map(s => {
      const dist = window.DB.haversineDistance(farmerCoords.lat, farmerCoords.lng, s.lat, s.lng);
      return {
        ...s,
        distance: Math.round(dist * 10) / 10
      };
    });

    const ranked = rank_storages(eligibleWithDist, crop, quantity, duration_days, weights);
    const best = ranked[0];

    const totalCount = ranked.length;
    const avgDistance = ranked.reduce((sum, s) => sum + s.distance, 0) / totalCount;
    const avgTransCost = ranked.reduce((sum, s) => sum + s.transportCost, 0) / totalCount;
    const avgStorageCost = ranked.reduce((sum, s) => sum + s.storageCost, 0) / totalCount;
    const avgSpoilage = ranked.reduce((sum, s) => sum + s.spoilageRisk, 0) / totalCount;
    const avgDelay = ranked.reduce((sum, s) => sum + s.supplyChainDelayDays, 0) / totalCount;

    const average_values = {
      distance: avgDistance,
      transportCost: avgTransCost,
      storageCost: avgStorageCost,
      spoilageRisk: avgSpoilage,
      delay: avgDelay
    };

    const reasons = generate_recommendation_reasons(best, crop, quantity, average_values);

    return {
      eligible_storages: eligibleWithDist,
      excluded_storages: excluded,
      ranked_storages: ranked,
      best_storage: best,
      score: best.classicalScore,
      cost_breakdown: {
        transportCost: best.transportCost,
        storageCost: best.storageCost,
        totalCost: best.totalCost
      },
      spoilage_estimate: {
        riskPercent: Math.round(best.spoilageRisk * 100),
        riskFactor: best.spoilageRisk,
        description: "Estimated spoilage risk — simulation/model output, not a measured real-world value."
      },
      recommendation_reasons: reasons
    };
  }

  const ClassicalOptimizer = {
    DEFAULT_WEIGHTS,
    filter_eligible_storages,
    calculate_transport_cost,
    calculate_storage_cost,
    calculate_spoilage_risk,
    normalize_features,
    calculate_classical_score,
    rank_storages,
    get_best_storage,
    generate_recommendation_reasons,
    optimize_storage
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ClassicalOptimizer;
  } else {
    window.ClassicalOptimizer = ClassicalOptimizer;
  }
})();
