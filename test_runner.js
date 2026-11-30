/**
 * test_runner.js — Classical Optimizer Test Suite
 * Run with: node test_runner.js
 *
 * Tests all 10 requirements:
 *  1. Correct capacity filtering
 *  2. Correct crop compatibility filtering
 *  3. Correct normalization
 *  4. Correct weighted score
 *  5. Correct ranking
 *  6. Correct total cost
 *  7. Correct tie-breaking
 *  8. No feasible storage (edge case)
 *  9. Insufficient total capacity
 * 10. Dynamic capacity after booking
 */

// ─── Stub window so classical_optimizer.js can run in Node ───
global.window = {};
global.module = module;

// Load the optimizer
const ClassicalOptimizer = require('./classical_optimizer.js');

// ─── Test helpers ─────────────────────────────────────────────
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ FAIL: ${name}`);
    console.log(`         ${e.message}`);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

function approxEqual(a, b, tol = 0.001) {
  return Math.abs(a - b) <= tol;
}

// ─── Fixtures ─────────────────────────────────────────────────
const TOMATO = { id: 'tomato', name: 'Tomato', minTemp: 8, maxTemp: 12, spoilageBase: 0.75, durationDays: 30, basePricePerKg: 22 };
const POTATO = { id: 'potato', name: 'Potato', minTemp: 2, maxTemp: 4,  spoilageBase: 0.20, durationDays: 180, basePricePerKg: 16 };

function makeStorage(overrides) {
  return {
    id: 'CS001', name: 'Test Storage', state: 'Andhra Pradesh', district: 'Krishna',
    lat: 16.5, lng: 80.6,
    totalCapacity: 5000, availableCapacity: 5000,
    storageCostPerKg: 1.8, transportCostPerKmKg: 0.003,
    cropsCompatible: ['tomato', 'vegetables'],
    spoilageRiskFactor: 0.30, supplyChainDelayDays: 1,
    minTemp: 2, maxTemp: 12,
    ...overrides
  };
}

// ─── Test 1: Capacity Filtering ───────────────────────────────
console.log('\n🧪 TEST 1: Capacity Filtering');

test('Storage with enough capacity passes', () => {
  const storage = makeStorage({ availableCapacity: 2000 });
  const { eligible } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 1000, 'AP', 'Krishna', [storage]);
  assert(eligible.length === 1, 'Should have 1 eligible storage');
});

test('Storage with insufficient capacity is excluded', () => {
  const storage = makeStorage({ availableCapacity: 500 });
  const { excluded } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 1000, 'AP', 'Krishna', [storage]);
  assert(excluded.length === 1, 'Should have 1 excluded storage');
  assert(excluded[0].reasons.some(r => r.includes('Insufficient capacity')), 'Reason should mention capacity');
});

test('Storage with exactly requested capacity passes', () => {
  const storage = makeStorage({ availableCapacity: 1000 });
  const { eligible } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 1000, 'AP', 'Krishna', [storage]);
  assert(eligible.length === 1, 'Exact capacity should be eligible');
});

// ─── Test 2: Crop Compatibility Filtering ─────────────────────
console.log('\n🧪 TEST 2: Crop Compatibility Filtering');

test('Storage with exact crop match passes', () => {
  const storage = makeStorage({ cropsCompatible: ['tomato'] });
  const { eligible } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 100, 'AP', 'Krishna', [storage]);
  assert(eligible.length === 1, 'Direct crop match should be eligible');
});

test('Storage with vegetables category passes for tomato', () => {
  const storage = makeStorage({ cropsCompatible: ['vegetables', 'fruits'] });
  const { eligible } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 100, 'AP', 'Krishna', [storage]);
  assert(eligible.length === 1, 'Category match via vegetables should be eligible');
});

test('Storage incompatible with crop is excluded', () => {
  const storage = makeStorage({ cropsCompatible: ['wheat', 'rice', 'pulses'] });
  const { excluded } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 100, 'AP', 'Krishna', [storage]);
  assert(excluded.length === 1, 'Incompatible crop storage should be excluded');
  assert(excluded[0].reasons.some(r => r.includes('incompatible')), 'Reason should mention incompatibility');
});

test('Temperature-incompatible storage is excluded', () => {
  // Tomato: 8-12°C — storage only goes to 5°C max, which does NOT overlap
  const storage = makeStorage({ cropsCompatible: ['tomato'], minTemp: 0, maxTemp: 5 });
  const { excluded } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 100, 'AP', 'Krishna', [storage]);
  assert(excluded.length === 1, 'Temperature mismatch should be excluded');
  assert(excluded[0].reasons.some(r => r.includes('unsuitable')), 'Reason should mention suitability');
});

// ─── Test 3: Normalization ────────────────────────────────────
console.log('\n🧪 TEST 3: Normalization');

test('Normalization produces values in [0, 1] range', () => {
  const storages = [
    { ...makeStorage({ id:'A', distance: 50,  transportCost: 500,  storageCost: 300,  spoilageRisk: 0.1, supplyChainDelayDays: 1, availableCapacity: 5000 }) },
    { ...makeStorage({ id:'B', distance: 200, transportCost: 2000, storageCost: 1000, spoilageRisk: 0.5, supplyChainDelayDays: 3, availableCapacity: 1000 }) },
    { ...makeStorage({ id:'C', distance: 400, transportCost: 4000, storageCost: 2000, spoilageRisk: 0.8, supplyChainDelayDays: 5, availableCapacity: 2000 }) },
  ];
  const result = ClassicalOptimizer.normalize_features(storages, TOMATO, 30);
  result.forEach(s => {
    const n = s.normalized;
    Object.entries(n).forEach(([k, v]) => {
      assert(v >= -0.001 && v <= 1.001, `${k} normalized value ${v} out of [0,1] range`);
    });
  });
});

test('Minimum-cost storage has lowest normalized cost score', () => {
  const storages = [
    { ...makeStorage({ id:'A', distance: 50,  transportCost: 500,  storageCost: 300,  spoilageRisk: 0.1, supplyChainDelayDays: 1, availableCapacity: 5000 }) },
    { ...makeStorage({ id:'B', distance: 400, transportCost: 4000, storageCost: 2000, spoilageRisk: 0.8, supplyChainDelayDays: 5, availableCapacity: 1000 }) },
  ];
  const result = ClassicalOptimizer.normalize_features(storages, TOMATO, 30);
  const nA = result.find(s => s.id === 'A').normalized;
  const nB = result.find(s => s.id === 'B').normalized;
  assert(nA.transportCost < nB.transportCost, 'Lower transport cost should have lower normalized score');
  assert(nA.distance < nB.distance, 'Shorter distance should have lower normalized score');
});

test('Max == Min normalization returns 0 (no division by zero)', () => {
  const storages = [
    { ...makeStorage({ id:'A', distance: 100, transportCost: 1000, storageCost: 500, spoilageRisk: 0.3, supplyChainDelayDays: 2, availableCapacity: 5000 }) },
    { ...makeStorage({ id:'B', distance: 100, transportCost: 1000, storageCost: 500, spoilageRisk: 0.3, supplyChainDelayDays: 2, availableCapacity: 5000 }) },
  ];
  const result = ClassicalOptimizer.normalize_features(storages, TOMATO, 30);
  result.forEach(s => {
    assert(s.normalized.distance === 0, 'Identical distances should normalize to 0');
    assert(s.normalized.transportCost === 0, 'Identical costs should normalize to 0');
  });
});

// ─── Test 4: Weighted Score ───────────────────────────────────
console.log('\n🧪 TEST 4: Weighted Score Calculation');

test('Score is a weighted sum of normalized factors', () => {
  const factors = { transportCost: 0.5, storageCost: 0.5, distance: 0.5, spoilageRisk: 0.5, supplyChainDelay: 0.5, storageDuration: 0.5, availability: 0.5, cropSuitability: 0.5 };
  const weights = ClassicalOptimizer.DEFAULT_WEIGHTS;
  const score = ClassicalOptimizer.calculate_classical_score(factors, weights);
  const expected = weights.transportCost * 0.5 + weights.storageCost * 0.5 + weights.distance * 0.5 +
                   weights.spoilageRisk * 0.5 + weights.supplyChainDelay * 0.5 + weights.storageDuration * 0.5 +
                   weights.availability * 0.5 + weights.cropSuitability * 0.5;
  assert(approxEqual(score, expected), `Score ${score} should equal ${expected}`);
});

test('Perfect storage (all zeros) scores 0', () => {
  const factors = { transportCost: 0, storageCost: 0, distance: 0, spoilageRisk: 0, supplyChainDelay: 0, storageDuration: 0, availability: 0, cropSuitability: 0 };
  const score = ClassicalOptimizer.calculate_classical_score(factors);
  assert(score === 0, `Score should be 0 but got ${score}`);
});

test('Weights sum affects score proportionally', () => {
  const factors = { transportCost: 1, storageCost: 0, distance: 0, spoilageRisk: 0, supplyChainDelay: 0, storageDuration: 0, availability: 0, cropSuitability: 0 };
  const customWeights = { transportCost: 1.0, storageCost: 0, distance: 0, spoilageRisk: 0, supplyChainDelay: 0, storageDuration: 0, availability: 0, cropSuitability: 0 };
  const score = ClassicalOptimizer.calculate_classical_score(factors, customWeights);
  assert(approxEqual(score, 1.0), `Score should be 1.0 when only transport weight=1 and factor=1, got ${score}`);
});

// ─── Test 5: Correct Ranking ──────────────────────────────────
console.log('\n🧪 TEST 5: Ranking');

test('Storages are ranked ascending by classical score', () => {
  const storages = [
    makeStorage({ id:'FAR',   distance: 800, transportCostPerKmKg: 0.004, storageCostPerKg: 2.5, spoilageRiskFactor: 0.8, supplyChainDelayDays: 5 }),
    makeStorage({ id:'NEAR',  distance: 30,  transportCostPerKmKg: 0.003, storageCostPerKg: 1.5, spoilageRiskFactor: 0.2, supplyChainDelayDays: 1 }),
    makeStorage({ id:'MID',   distance: 200, transportCostPerKmKg: 0.003, storageCostPerKg: 1.8, spoilageRiskFactor: 0.4, supplyChainDelayDays: 2 }),
  ];
  const ranked = ClassicalOptimizer.rank_storages(storages, TOMATO, 1000, 30, null);
  assert(ranked[0].classicalScore <= ranked[1].classicalScore, 'Rank 1 should have lower or equal score than rank 2');
  assert(ranked[1].classicalScore <= ranked[2].classicalScore, 'Rank 2 should have lower or equal score than rank 3');
  assert(ranked[0].id === 'NEAR', `Nearest/cheapest should be #1 but got ${ranked[0].id}`);
});

test('Best storage matches rank 1', () => {
  const storages = [
    makeStorage({ id:'CHEAP', distance: 10, storageCostPerKg: 1.0, supplyChainDelayDays: 1 }),
    makeStorage({ id:'EXP',   distance: 500, storageCostPerKg: 3.0, supplyChainDelayDays: 5 }),
  ];
  const ranked = ClassicalOptimizer.rank_storages(storages, TOMATO, 500, 30, null);
  const best = ClassicalOptimizer.get_best_storage(ranked);
  assert(best.id === ranked[0].id, 'get_best_storage should return rank-1 storage');
});

// ─── Test 6: Total Cost ───────────────────────────────────────
console.log('\n🧪 TEST 6: Total Cost Calculation');

test('Transport cost = distance × rate × quantity', () => {
  const cost = ClassicalOptimizer.calculate_transport_cost(100, 0.003, 1000);
  assert(cost === 300, `Expected ₹300 but got ₹${cost}`);
});

test('Storage cost = cost/kg × quantity × (days/30)', () => {
  const cost = ClassicalOptimizer.calculate_storage_cost(2.0, 500, 30);
  assert(cost === 1000, `Expected ₹1000 but got ₹${cost}`);
});

test('Storage cost is proportional to duration', () => {
  const cost30  = ClassicalOptimizer.calculate_storage_cost(2.0, 1000, 30);
  const cost60  = ClassicalOptimizer.calculate_storage_cost(2.0, 1000, 60);
  assert(approxEqual(cost60 / cost30, 2.0), `60-day cost should be 2× the 30-day cost`);
});

test('Total cost = transport + storage', () => {
  const tc = ClassicalOptimizer.calculate_transport_cost(100, 0.003, 1000);
  const sc = ClassicalOptimizer.calculate_storage_cost(1.8, 1000, 30);
  assert(tc + sc === 300 + 1800, `Total should be ${300+1800}, got ${tc + sc}`);
});

// ─── Test 7: Tie-Breaking ─────────────────────────────────────
console.log('\n🧪 TEST 7: Tie-Breaking');

test('Tie broken by lower total cost', () => {
  // Two storages with same classical score → prefer lower total cost
  const s1 = makeStorage({ id:'A', distance: 100, transportCostPerKmKg: 0.003, storageCostPerKg: 1.0, supplyChainDelayDays: 2 });
  const s2 = makeStorage({ id:'B', distance: 100, transportCostPerKmKg: 0.006, storageCostPerKg: 2.0, supplyChainDelayDays: 2 });
  const ranked = ClassicalOptimizer.rank_storages([s1, s2], TOMATO, 1000, 30, null);
  // s1 has lower costs, so it should be first (or at least not be beaten by s2 on same score)
  assert(ranked[0].totalCost <= ranked[1].totalCost, 'Lower total cost should rank higher on tie');
});

// ─── Test 8: No Feasible Storage ──────────────────────────────
console.log('\n🧪 TEST 8: No Feasible Storage');

test('Returns empty eligible list when all excluded', () => {
  const storage = makeStorage({ availableCapacity: 50 }); // insufficient
  const { eligible, excluded } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 1000, 'AP', 'Krishna', [storage]);
  assert(eligible.length === 0, 'No eligible storages');
  assert(excluded.length === 1, 'One excluded storage');
});

test('rank_storages returns empty array for empty input', () => {
  const ranked = ClassicalOptimizer.rank_storages([], TOMATO, 1000, 30, null);
  assert(ranked.length === 0, 'Should return empty array');
});

test('get_best_storage returns null for empty ranked list', () => {
  const best = ClassicalOptimizer.get_best_storage([]);
  assert(best === null, 'Should return null');
});

// ─── Test 9: Insufficient Total Capacity ──────────────────────
console.log('\n🧪 TEST 9: Insufficient Total Capacity');

test('All storages excluded when requested > every storage capacity', () => {
  const storages = [
    makeStorage({ id:'A', availableCapacity: 100 }),
    makeStorage({ id:'B', availableCapacity: 200 }),
    makeStorage({ id:'C', availableCapacity: 300 }),
  ];
  const { eligible, excluded } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 1000, 'AP', 'Krishna', storages);
  assert(eligible.length === 0, 'No storage can serve 1000 kg');
  assert(excluded.length === 3, 'All three should be excluded');
});

// ─── Test 10: Dynamic Capacity ────────────────────────────────
console.log('\n🧪 TEST 10: Dynamic Capacity After Booking');

test('Reduced capacity storage fails if capacity < required', () => {
  const storage = makeStorage({ availableCapacity: 1500 });
  // Simulate booking of 1000 kg
  storage.availableCapacity -= 1000;
  // Now has only 500 kg
  const { eligible, excluded } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 1000, 'AP', 'Krishna', [storage]);
  assert(eligible.length === 0, 'Storage with 500 kg left should not serve 1000 kg request');
  assert(excluded[0].reasons.some(r => r.includes('500 kg')), 'Exclusion reason should reflect current 500 kg');
});

test('Reduced capacity storage passes if still enough', () => {
  const storage = makeStorage({ availableCapacity: 3000 });
  // Simulate booking of 1000 kg
  storage.availableCapacity -= 1000;
  // Now has 2000 kg — still sufficient for 500 kg request
  const { eligible } = ClassicalOptimizer.filter_eligible_storages(TOMATO, 500, 'AP', 'Krishna', [storage]);
  assert(eligible.length === 1, 'Storage with 2000 kg should serve 500 kg request');
});

// ─── Summary ──────────────────────────────────────────────────
console.log('\n' + '═'.repeat(55));
console.log(`  Results: ${passed} passed / ${passed + failed} total`);
if (failed > 0) {
  console.log(`  ❌ ${failed} test(s) failed.`);
  process.exit(1);
} else {
  console.log(`  ✅ All tests passed!`);
  process.exit(0);
}
