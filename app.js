/**
 * app.js — Main Application Logic
 * SPA Router + Form Handler + Optimization Orchestrator + Booking System
 */

// ─────────────────────────────────────────────
// APP STATE
// ─────────────────────────────────────────────
const AppState = {
  currentPage: 'home',
  farmerData: null,
  farmerCoords: null,
  suitableStorages: [],
  optimizationResult: null,
  selectedStorage: null,
  language: 'en',
  customWeights: null,
  lastDurationDays: 30,
};

// ─────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────
function initApp() {
  DB.init();
  const savedLang = (typeof getCurrentLang === 'function') ? getCurrentLang() : 'en';
  AppState.language = savedLang;
  
  renderLanguageSelector();
  populateStateSelect();
  populateCropSelect('all');
  setupEventListeners();
  navigateTo('home');
  KisanMap.init('map');
  window.renderLanguage = renderLanguage;
  
  // Voice Assistant — handleVoiceInput is exported globally by voice.js
  if (window.Voice) Voice.init();
  // Initialize sensitivity analysis slider defaults
  initSensitivitySliders();

  // Apply saved language immediately
  if (typeof setLanguage === 'function') {
    setLanguage(savedLang);
  }
}

// ─────────────────────────────────────────────
// LANGUAGE
// ─────────────────────────────────────────────
function renderLanguageSelector() {
  const sel = document.getElementById('lang-selector');
  if (!sel) return;
  const current = (typeof getCurrentLang === 'function') ? getCurrentLang() : 'en';
  sel.innerHTML = (window.LANGUAGES || []).map(l =>
    `<option value="${l.code}" ${l.code === current ? 'selected' : ''}>${l.nativeName}</option>`
  ).join('');
}

function renderLanguage() {
  // Update all elements with data-i18n attribute
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = t(el.getAttribute('data-i18n-title'));
  });
  // Re-render app name
  const appName = document.querySelector('.app-name');
  if (appName) appName.textContent = t('app_name');

  // Sync selectors
  renderLanguageSelector();
  populateStateSelect();
  populateCropSelect(AppState.selectedCropCategory || 'all');

  // Sync voice assistant language display
  const langDisplay = document.getElementById('voice-lang-display');
  if (langDisplay) {
    const code = (typeof getCurrentLang === 'function') ? getCurrentLang() : 'en';
    const found = (window.LANGUAGES || []).find(l => l.code === code);
    if (found) langDisplay.textContent = found.nativeName + ' (' + found.name + ')';
  }

  // Re-render dynamic sections if they exist
  if (AppState.optimizationResult && AppState.optimizationResult.classicalResult) {
    const qty = parseFloat(document.getElementById('quantity')?.value) || 0;
    const crop = window.CROPS.find(c => c.id === document.getElementById('crop-select')?.value);
    
    renderClassicalResult(AppState.optimizationResult.classicalResult, crop, qty);
    
    if (AppState.supplyChainResult && AppState.supplyChainResult.finalRecommendation) {
      renderRecommendation(
        AppState.supplyChainResult.finalRecommendation,
        AppState.optimizationResult,
        crop,
        AppState.supplyChainResult
      );
    }

    if (AppState.sellVsStore) {
      renderSellVsStore(AppState.sellVsStore, qty);
    }
    
    if (AppState.supplyChainResult && AppState.supplyChainResult.finalRecommendation) {
      const currentPriceInput = parseFloat(document.getElementById('current-price')?.value) || 0;
      const currentPrice = currentPriceInput > 0 ? currentPriceInput : (crop?.basePricePerKg || 25);
      renderProfitCalculator(AppState.supplyChainResult.finalRecommendation, crop, qty, currentPrice);
    }
    
    if (AppState.selectedStorage && AppState.farmerCoords && AppState.selectedMarket) {
      const durations = Optimizer.analyzeStorageDurations(
        crop, qty, AppState.selectedStorage, AppState.farmerCoords, AppState.selectedMarket
      );
      renderStorageDurationComparison(durations);
    }
  }
}

// ─────────────────────────────────────────────
// NAVIGATION / ROUTER
// ─────────────────────────────────────────────
function navigateTo(page) {
  AppState.currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');
  const navEl = document.querySelector(`.nav-link[data-page="${page}"]`);
  if (navEl) navEl.classList.add('active');

  // Page-specific actions
  if (page === 'dashboard') {
    setTimeout(() => Dashboard.render(), 100);
  }
  if (page === 'bookings') {
    renderBookingsPage();
  }
  if (page === 'find') {
    // Ensure crops and states are populated
    populateCropSelect(AppState.selectedCropCategory || 'all');
    populateStateSelect();
    setTimeout(() => {
      if (!KisanMap.instance) KisanMap.init('map');
      else KisanMap.instance.invalidateSize();
    }, 200);
  }
}

// ─────────────────────────────────────────────
// POPULATE SELECTS
// ─────────────────────────────────────────────
function populateStateSelect() {
  const stateSelect = document.getElementById('state-select');
  if (!stateSelect) return;
  const currentVal = stateSelect.value;
  stateSelect.innerHTML = `<option value="">${t('form_placeholder_state')}</option>`;
  Object.keys(STATES_DISTRICTS).sort().forEach(state => {
    stateSelect.innerHTML += `<option value="${state}" ${state === currentVal ? 'selected' : ''}>${state}</option>`;
  });
}

function populateDistrictSelect(state) {
  const distSelect = document.getElementById('district-select');
  if (!distSelect) return;

  distSelect.innerHTML = `<option value="">${t('form_placeholder_district')}</option>`;
  const stateData = STATES_DISTRICTS[state];
  if (!stateData) {
    distSelect.disabled = true;
    return;
  }

  stateData.districts.sort().forEach(d => {
    distSelect.innerHTML += `<option value="${d}">${d}</option>`;
  });
  distSelect.disabled = false;
}

function getCropDisplayName(cropOrId) {
  if (!cropOrId) return '';
  const cropObj = typeof cropOrId === 'string' ? (window.CROPS || []).find(c => c.id === cropOrId) : cropOrId;
  if (!cropObj) return typeof cropOrId === 'string' ? cropOrId : '';
  const key = 'crop_' + cropObj.id;
  const translated = t(key);
  return (translated && translated !== key) ? translated : cropObj.name;
}

const CROP_CATEGORIES = {
  vegetables: ['potato', 'tomato', 'onion', 'carrot', 'cabbage', 'cauliflower', 'brinjal', 'okra', 'green_peas', 'spinach', 'capsicum', 'cucumber', 'bitter_gourd', 'bottle_gourd', 'pumpkin'],
  fruits: ['apple', 'banana', 'mango', 'orange', 'grapes', 'pomegranate', 'papaya', 'guava', 'watermelon', 'muskmelon', 'pineapple', 'strawberry', 'sapota', 'litchi', 'jackfruit'],
  grains: ['rice', 'wheat', 'maize', 'sorghum', 'pearl_millet', 'finger_millet', 'barley', 'oats', 'foxtail_millet', 'little_millet', 'kodo_millet', 'barnyard_millet', 'proso_millet'],
  spices: ['chilli', 'turmeric', 'ginger', 'garlic', 'pepper', 'cardamom', 'coriander', 'cumin', 'groundnut', 'cotton', 'sugarcane', 'tobacco', 'coconut', 'arecanut', 'sesame', 'sunflower']
};

function populateCropSelect(category = 'all') {
  const cropSel = document.getElementById('crop-select');
  if (!cropSel) return;
  const currentVal = cropSel.value;
  cropSel.innerHTML = `<option value="">${t('form_placeholder_crop')}</option>`;

  let list = window.CROPS || [];
  if (category && category !== 'all') {
    list = list.filter(c => c.category === category || (CROP_CATEGORIES[category] && CROP_CATEGORIES[category].includes(c.id)));
  }

  const badge = document.getElementById('crop-count-badge');
  if (badge) badge.textContent = `${list.length} crops`;

  list.forEach(c => {
    cropSel.innerHTML += `<option value="${c.id}" ${c.id === currentVal ? 'selected' : ''}>${getCropDisplayName(c)}</option>`;
  });
}

// ─────────────────────────────────────────────
// EVENT LISTENERS
// ─────────────────────────────────────────────
function setupEventListeners() {
  // In-form language pills
  document.querySelectorAll('.lang-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.lang;
      if (!code) return;
      setLanguage(code);
      AppState.language = code;
      if (window.Voice) Voice.updateLang(code);
    });
  });

  // Crop category filter chips
  document.querySelectorAll('.crop-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.category || 'all';
      AppState.selectedCropCategory = cat;
      document.querySelectorAll('.crop-chip').forEach(c => c.classList.toggle('active', c.dataset.category === cat));
      populateCropSelect(cat);
    });
  });

  // Top navbar language selector
  document.getElementById('lang-selector')?.addEventListener('change', e => {
    const code = e.target.value;
    setLanguage(code);
    AppState.language = code;
    if (window.Voice) Voice.updateLang(code);
  });

  // Nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(link.dataset.page);
    });
  });

  // Mobile hamburger
  document.getElementById('nav-hamburger')?.addEventListener('click', () => {
    document.getElementById('nav-menu')?.classList.toggle('open');
  });

  // State select
  document.getElementById('state-select')?.addEventListener('change', e => {
    const state = e.target.value;
    if (state) {
      populateDistrictSelect(state);
      // Show state on map
      const stateData = STATES_DISTRICTS[state];
      if (stateData && KisanMap.instance) {
        KisanMap.instance.setView([stateData.lat, stateData.lng], 7, { animate: true });
      }
    } else {
      document.getElementById('district-select').innerHTML =
        `<option value="">${t('form_placeholder_district')}</option>`;
      document.getElementById('district-select').disabled = true;
    }
  });

  // District select — show on map
  document.getElementById('district-select')?.addEventListener('change', e => {
    const district = e.target.value;
    const state = document.getElementById('state-select')?.value;
    if (district && state) {
      const coords = getDistrictCoords(state, district);
      if (KisanMap.instance) {
        KisanMap.instance.setView([coords.lat, coords.lng], 9, { animate: true });
      }
    }
  });

  // Main form submit
  document.getElementById('farmer-form')?.addEventListener('submit', handleFormSubmit);

  // Book button
  document.getElementById('book-btn')?.addEventListener('click', openBookingModal);

  // Confirm booking
  document.getElementById('confirm-booking-btn')?.addEventListener('click', handleBookingConfirm);

  // Cancel booking
  document.getElementById('cancel-booking-btn')?.addEventListener('click', closeBookingModal);
  document.getElementById('modal-overlay')?.addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) closeBookingModal();
  });

  // Reset DB button
  document.getElementById('reset-db-btn')?.addEventListener('click', () => {
    if (confirm('Reset all data? This will restore all storage capacities.')) {
      DB.reset();
      alert('Database reset successfully!');
      navigateTo('dashboard');
    }
  });

  // Hero CTA
  document.getElementById('hero-cta')?.addEventListener('click', () => navigateTo('find'));

  // Populate crops
  populateCropSelect();
}

// ─────────────────────────────────────────────
// FORM SUBMIT — MAIN FLOW
// ─────────────────────────────────────────────
async function handleFormSubmit(e) {
  e.preventDefault();

  const cropId   = document.getElementById('crop-select').value;
  const qtyRaw   = document.getElementById('qty-input').value;
  const state    = document.getElementById('state-select').value;
  const district = document.getElementById('district-select').value;

  // Validate — reject non-numeric, zero, and negative
  if (!cropId || !state || !district) {
    showNotification('Please fill all fields.', 'error');
    return;
  }
  if (!qtyRaw || qtyRaw.trim() === '' || isNaN(Number(qtyRaw))) {
    showNotification('Please enter a valid numeric quantity.', 'error');
    return;
  }
  const qty = parseInt(qtyRaw, 10);
  if (qty <= 0) {
    showNotification('Quantity must be greater than 0 kg.', 'error');
    return;
  }
  if (qty > 10000000) {
    showNotification('Please enter a valid quantity (1 – 10,000,000 kg).', 'error');
    return;
  }

  // Collect weight overrides from sensitivity sliders (if available)
  const weights = readSensitivityWeights();
  AppState.customWeights = weights;
  const durationDays = parseInt(document.getElementById('booking-duration')?.value || '30', 10) || 30;
  AppState.lastDurationDays = durationDays;

  // Get coordinates
  const coords = getDistrictCoords(state, district);
  AppState.farmerCoords = coords;
  AppState.farmerData = { cropId, qty, state, district, coords };

  // Show farmer on map
  KisanMap.showFarmerLocation(coords.lat, coords.lng, district, state);

  // Update farmer input display
  const crop = CROPS.find(c => c.id === cropId);
  setInnerText('farmer-crop', getCropDisplayName(crop || cropId));
  setInnerText('farmer-qty', qty.toLocaleString('en-IN') + ' kg');
  setInnerText('farmer-district', district);
  setInnerText('farmer-state', state);
  showSection('farmer-input-display');

  // Step 1: Run Classical Optimization (filtering + ranking)
  setStep(2);
  showLoader('loader-suitable', t('loading'));
  await delay(400);

  // Use ClassicalOptimizer to get full filtered + ranked result
  const classicalOptResult = window.ClassicalOptimizer.optimize_storage(
    crop, qty, state, district,
    DB.getStorages(), durationDays, weights
  );

  const eligible = classicalOptResult.eligible_storages;
  const excluded = classicalOptResult.excluded_storages;
  const compatibleMarkets = window.MARKETS.filter(m => m.cropsSupported.includes(cropId));
  AppState.suitableStorages = eligible;
  AppState.compatibleMarkets = compatibleMarkets;
  hideLoader('loader-suitable');

  // Always render exclusion table
  renderExcludedStorages(excluded);

  if (eligible.length === 0) {
    const allStorages = DB.getStorages();
    const totalCap = allStorages.reduce((sum, s) => sum + s.availableCapacity, 0);
    if (totalCap < qty) {
      showNotification('The requested quantity cannot currently be accommodated.', 'error');
    } else {
      showNotification('No suitable cold storage is currently available for this requirement.', 'warning');
    }
    hideSection('results-section');
    return;
  }

  // Display suitable storages & markets
  renderSuitableStoragesTable(eligible, crop);
  renderSuitableMarketsTable(compatibleMarkets, crop, qty);
  showSection('results-section');

  // Show on map
  KisanMap.clearStorageMarkers();
  KisanMap.showStorageMarkers(eligible);
  KisanMap.showMarketMarkers(compatibleMarkets);
  KisanMap.fitAllMarkers();

  // Step 2: Classical Optimization + End-to-End Supply Chain
  setStep(3);
  showLoader('loader-classical', t('optimizing_classical'));
  await delay(800);

  // Read optional price inputs
  const currentPriceInput = parseFloat(document.getElementById('current-price')?.value) || 0;
  const expectedPriceInput = parseFloat(document.getElementById('expected-price')?.value) || 0;
  const currentPrice = currentPriceInput > 0 ? currentPriceInput : (crop.basePricePerKg || 25);
  const expectedPrice = expectedPriceInput > 0 ? expectedPriceInput : 0; // 0 = auto

  const optResult = Optimizer.runFullOptimization(cropId, qty, state, district, 8, weights, durationDays);
  const scResult  = Optimizer.runSupplyChainOptimization(coords, cropId, qty, state, district, 8, weights, durationDays);
  AppState.optimizationResult = optResult;
  AppState.supplyChainResult  = scResult;
  hideLoader('loader-classical');

  if (optResult.error) {
    showNotification(optResult.error, 'error');
    return;
  }
  if (scResult.error) {
    showNotification(scResult.error, 'error');
  }

  // Render Post-Harvest Loss Prediction
  if (scResult.finalRecommendation) renderLossPrediction(scResult.finalRecommendation, crop, qty);

  // Render Supply Chain Combinations
  if (scResult.combinations) renderSupplyChainCombinations(scResult.combinations);

  // Render classical result with ranking table
  renderClassicalResult(optResult.classicalResult, crop, qty);

  // Final recommendation
  const bestStorage = optResult.classicalResult.bestStorage;
  AppState.selectedStorage = (scResult.finalRecommendation && scResult.finalRecommendation.storage) || bestStorage;
  AppState.selectedMarket  = scResult.finalRecommendation ? scResult.finalRecommendation.market : (window.MARKETS ? window.MARKETS[0] : null);
  AppState.selectedCombination = scResult.finalRecommendation || null;

  renderRecommendation(
    scResult.finalRecommendation || { storage: bestStorage },
    optResult,
    crop,
    scResult
  );

  // ── NEW: Sell Now vs Store Decision ──
  if (scResult.finalRecommendation) {
    const rec = scResult.finalRecommendation;
    const svs = Optimizer.analyzeSellVsStore(
      crop, qty,
      currentPrice,
      expectedPrice,
      rec.sc,          // storage cost
      Math.round(0.003 * (rec.d1 || bestStorage.distance) * qty), // transport now
      rec.tc_total,    // transport later (full route)
      durationDays,
      rec.spoil_total
    );
    AppState.sellVsStore = svs;
    renderSellVsStore(svs, qty);
  }

  // ── NEW: Profit Calculator ──
  if (scResult.finalRecommendation) {
    renderProfitCalculator(scResult.finalRecommendation, crop, qty, currentPrice);
  }

  // ── NEW: Storage Duration Comparison ──
  const selectedStorage = AppState.selectedStorage;
  if (selectedStorage) {
    const durations = Optimizer.analyzeStorageDurations(
      crop, qty, selectedStorage, coords, AppState.selectedMarket
    );
    renderStorageDurationComparison(durations);
  }

  // Voice readout
  if (window.Voice) Voice.speakResult(AppState.selectedStorage);

  // Update map
  KisanMap.clearStorageMarkers();
  const highlightId = AppState.selectedStorage ? AppState.selectedStorage.id : null;
  KisanMap.showStorageMarkers(eligible, highlightId);
  if (AppState.selectedMarket) KisanMap.showMarketMarkers(compatibleMarkets, AppState.selectedMarket.id);

  if (scResult.finalRecommendation && scResult.finalRecommendation.storage && scResult.finalRecommendation.market) {
    KisanMap.drawSupplyChainRoute(
      coords,
      { lat: scResult.finalRecommendation.storage.lat, lng: scResult.finalRecommendation.storage.lng },
      { lat: scResult.finalRecommendation.market.lat, lng: scResult.finalRecommendation.market.lng },
      scResult.finalRecommendation.storage.name,
      scResult.finalRecommendation.market.name,
      scResult.finalRecommendation.d1,
      scResult.finalRecommendation.d2
    );
  }

  // Update route info card
  if (scResult.finalRecommendation) {
    const riCard = document.getElementById('route-info-card');
    if (riCard) {
      riCard.style.display = '';
      const rec = scResult.finalRecommendation;
      const tMin = Math.round(rec.t_total * 60);
      const tStr = tMin > 60 ? Math.floor(tMin/60)+'h '+tMin%60+'m' : tMin+' min';
      setInnerText('route-distance', rec.d_total + ' km');
      setInnerText('route-time', tStr);
      setInnerText('route-cost', '₹' + rec.tc_total.toLocaleString('en-IN'));
      setInnerText('route-storage', rec.market.name.split(',')[0]);
    }
  }

  setStep(4);
  showSection('recommendation-section');
  scrollTo('recommendation-section');
  if (scResult.finalRecommendation) {
    showNotification(`✅ Optimized route: Farmer ➔ ${scResult.finalRecommendation.storage.name} ➔ ${scResult.finalRecommendation.market.name}`, 'success');
  } else {
    showNotification(`✅ Best cold storage identified: ${bestStorage.name}`, 'success');
  }
}

// ─────────────────────────────────────────────
// RENDER: Suitable Storages Table
// ─────────────────────────────────────────────
function renderSuitableStoragesTable(storages, crop) {
  const tbody = document.getElementById('suitable-tbody');
  if (!tbody) return;

  document.getElementById('suitable-count').textContent = storages.length;

  tbody.innerHTML = storages.map((s, i) => `
    <tr class="${i < 3 ? 'top-row' : ''}">
      <td><span class="storage-id-badge">${s.id}</span></td>
      <td class="storage-name-cell">${s.name}</td>
      <td>${s.state}</td>
      <td>${s.district}</td>
      <td class="capacity-cell">${s.availableCapacity.toLocaleString('en-IN')}</td>
      <td>₹${s.storageCostPerKg}</td>
      <td class="${s.distance < 200 ? 'good' : s.distance < 500 ? 'medium' : 'bad'}">${s.distance} km</td>
      <td>₹${(s.transportCost || 0).toLocaleString('en-IN')}</td>
      <td class="total-cost-cell">₹${(s.totalCost || 0).toLocaleString('en-IN')}</td>
      <td>${Optimizer.spoilageLabel(s.spoilageRiskFactor || 0)}</td>
    </tr>
  `).join('');

  showSection('suitable-section');
}

// ─────────────────────────────────────────────
// RENDER: Suitable Markets Table
// ─────────────────────────────────────────────
function renderSuitableMarketsTable(markets, crop, qty) {
  const tbody = document.getElementById('suitable-markets-tbody');
  if (!tbody) return;

  const countEl = document.getElementById('markets-count');
  if (countEl) countEl.textContent = markets.length;

  const basePrice = crop.basePricePerKg || 25;

  tbody.innerHTML = markets.map((m, i) => {
    const estPrice = Math.round(basePrice * m.priceMultiplier);
    return `
      <tr class="${i === 0 ? 'top-row' : ''}">
        <td><span class="storage-id-badge">${m.id}</span></td>
        <td class="storage-name-cell">${m.name}</td>
        <td>${m.state}</td>
        <td><strong style="color:var(--accent-purple);">${Math.round(m.demandFactor * 100)}%</strong></td>
        <td style="color:#22c55e;font-weight:700;">₹${estPrice}/kg (+${Math.round((m.priceMultiplier-1)*100)}%)</td>
        <td>${(m.marketFeePct * 100).toFixed(1)}%</td>
      </tr>
    `;
  }).join('');

  showSection('suitable-markets-section');
}

// ─────────────────────────────────────────────
// RENDER: Post-Harvest Loss Prediction
// ─────────────────────────────────────────────
function renderLossPrediction(rec, crop, qty) {
  const container = document.getElementById('loss-prediction-content');
  if (!container || !rec) return;

  const pct = Math.round(rec.spoil_total * 100);
  const qtyAtRisk = rec.qty_at_risk.toLocaleString('en-IN');
  const valueAtRisk = Math.round(rec.qty_at_risk * (crop.basePricePerKg || 25)).toLocaleString('en-IN');

  container.innerHTML = `
    <div class="loss-prediction-card">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <span style="font-weight:700;font-size:0.9rem;color:#f87171;">Spoilage Risk Assessment</span>
        <span class="status-badge" style="background:rgba(239,68,68,0.2);color:#fca5a5;">${rec.spoilageLevel} (${pct}%)</span>
      </div>

      <div class="loss-grid">
        <div class="loss-item">
          <span>Crop Type</span>
          <strong>${getCropDisplayName(crop)}</strong>
        </div>
        <div class="loss-item">
          <span>Required Temp</span>
          <strong>${crop.minTemp}°C - ${crop.maxTemp}°C</strong>
        </div>
        <div class="loss-item">
          <span>Qty at Spoilage Risk</span>
          <strong style="color:#f87171;">${qtyAtRisk} kg</strong>
        </div>
        <div class="loss-item">
          <span>Estimated Financial Risk</span>
          <strong style="color:#fbbf24;">₹${valueAtRisk}</strong>
        </div>
      </div>

      <div class="loss-action">
        <strong>💡 Recommended Loss Mitigation Action:</strong> ${rec.recommendedAction}
      </div>
    </div>
  `;

  showSection('loss-prediction-section');
}

// ─────────────────────────────────────────────
// RENDER: Supply Chain Combinations Ranking
// ─────────────────────────────────────────────
function renderSupplyChainCombinations(combinations) {
  const tbody = document.getElementById('combinations-tbody');
  if (!tbody || !combinations) return;

  const countEl = document.getElementById('combinations-count');
  if (countEl) countEl.textContent = combinations.length;

  tbody.innerHTML = combinations.slice(0, 10).map((c, i) => `
    <tr class="${i === 0 ? 'top-row' : ''}">
      <td>${i === 0 ? '🥇 #1' : `#${i+1}`}</td>
      <td class="storage-name-cell">${c.storage.name}</td>
      <td style="color:#c084fc;font-weight:600;">${c.market.name.split(',')[0]}</td>
      <td>${c.d_total} km</td>
      <td class="cost-badge">₹${c.cost_total.toLocaleString('en-IN')}</td>
      <td>₹${c.revenue.toLocaleString('en-IN')}</td>
      <td class="profit-badge">₹${c.profit.toLocaleString('en-IN')}</td>
      <td>${c.spoilageLevel}</td>
    </tr>
  `).join('');

  showSection('supply-chain-combinations-section');
}

// ─────────────────────────────────────────────
// RENDER: Classical Result
// ─────────────────────────────────────────────
function renderClassicalResult(classicalResult, crop, qty) {
  const best = classicalResult.bestStorage;
  const el = document.getElementById('classical-result');
  if (!el || !best) return;

  // Use reasons from optimizer if available, otherwise fall back
  const reasons = classicalResult.recommendationReasons || [
    '✓ Sufficient storage capacity',
    '✓ Compatible with ' + getCropDisplayName(crop || 'selected crop'),
    '✓ Lowest overall classical optimization score',
  ];

  const spoilEst = classicalResult.spoilageEstimate;
  const costBrk  = classicalResult.costBreakdown;

  el.innerHTML = `
    <div class="result-card classical-card">
      <div class="result-card-header">
        <span class="result-icon">🔵</span>
        <span>${t('classical_best')}</span>
        <span class="exec-time">${classicalResult.execTimeMs} ms</span>
      </div>
      <div class="result-card-body">
        <div class="result-storage-name">${best.name}</div>
        <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:0.75rem;">Storage ID: ${best.id} · ${best.district}, ${best.state}</div>
        <div class="result-grid">
          <div class="result-item"><span>📦 ${t('available_capacity')}</span><strong>${best.availableCapacity.toLocaleString('en-IN')} kg</strong></div>
          <div class="result-item"><span>🛣️ ${t('distance')}</span><strong>${best.distance} km</strong></div>
          <div class="result-item"><span>🚛 Transport Cost</span><strong>₹${(costBrk ? costBrk.transportCost : best.transportCost || 0).toLocaleString('en-IN')}</strong></div>
          <div class="result-item"><span>🏭 Storage Cost</span><strong>₹${(costBrk ? costBrk.storageCost : best.storageCost || 0).toLocaleString('en-IN')}</strong></div>
          <div class="result-item"><span>💵 Estimated Total</span><strong>₹${(costBrk ? costBrk.totalCost : best.totalCost || 0).toLocaleString('en-IN')}</strong></div>
          <div class="result-item"><span>⚠️ Spoilage Risk (est.)</span><strong>${spoilEst ? spoilEst.riskPercent + '%' : Optimizer.spoilageLabel(best.spoilageRiskFactor || 0)}</strong></div>
          <div class="result-item"><span>⏱️ Supply-chain Delay</span><strong>${best.supplyChainDelayDays} day(s)</strong></div>
          <div class="result-item"><span>📊 Classical Score</span><strong style="color:var(--accent-green-l)">${best.classicalScore}</strong></div>
        </div>
        ${spoilEst ? `<div style="font-size:0.65rem;color:var(--text-muted);margin-top:0.25rem;padding:0.3rem 0.5rem;background:rgba(239,68,68,0.07);border-radius:4px;">
          ⚠️ ${spoilEst.description}
        </div>` : ''}
        <div class="score-bar-container">
          <div class="score-bar" style="width:${Math.max(5, Math.round((1-best.classicalScore)*100))}%"></div>
          <span>Optimization Score: ${Math.round((1-best.classicalScore)*100)}%</span>
        </div>
        <div class="why-section" style="margin-top:1rem;">
          <div class="why-title">Why this storage was selected:</div>
          <div class="why-reasons">
            ${reasons.map(r => `<div class="why-reason">${r}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>
    <!-- Classical Ranking Table -->
    ${renderClassicalRankingTableHTML(classicalResult.ranked, qty)}
  `;

  showSection('classical-section');
}

// ─────────────────────────────────────────────
// RENDER: Final Optimized Supply Chain Recommendation
// ─────────────────────────────────────────────
function renderRecommendation(comb, optResult, crop, scResult) {
  const el = document.getElementById('recommendation-card');
  if (!el || !comb) return;

  const storage = comb.storage || comb;
  const market = comb.market || (window.MARKETS && window.MARKETS[0]);
  const farmer = AppState.farmerData;

  const travelHours = comb.t_total || (storage.distance / 40);
  const travelMin = Math.round(travelHours * 60);
  const travelStr = travelMin > 60
    ? `${Math.floor(travelMin/60)}h ${travelMin%60}m`
    : `${travelMin} min`;

  // Use dynamically generated reasons from ClassicalOptimizer if available
  const classicalReasons = optResult && optResult.classicalResult && optResult.classicalResult.recommendationReasons;
  const reasons = classicalReasons || [
    '✓ Sufficient storage capacity verified: ' + storage.availableCapacity.toLocaleString('en-IN') + ' kg',
    '✓ Compatible with ' + getCropDisplayName(crop || 'selected crop'),
    '✓ Lower transportation cost: ₹' + (comb.tc_total || storage.transportCost || 0).toLocaleString('en-IN'),
    '✓ Shorter logistics route: ' + (comb.d_total || storage.distance) + ' km',
    '✓ Reduced post-harvest spoilage loss (' + (comb.spoilageLevel || '🟢 Low') + ')',
    '✓ Storage facility is currently available',
    '✓ Lowest overall classical optimization score',
  ];

  el.innerHTML = `
    <div class="recommendation-card">
      <div class="rec-header">
        <div class="rec-trophy">🏆</div>
        <div class="rec-title">OPTIMIZED SUPPLY-CHAIN RECOMMENDATION</div>
        <div class="rec-subtitle" style="background:rgba(34,197,94,0.12);color:var(--accent-green-l);">✓ End-to-End Verified</div>
      </div>

      <!-- Pipeline Journey Flow -->
      <div class="supply-chain-flow">
        <div class="chain-node">
          <div class="chain-node-icon">🧑‍🌾</div>
          <div class="chain-node-title">Farmer Origin</div>
          <div class="chain-node-name">${farmer?.district || 'Origin'}, ${farmer?.state || ''}</div>
        </div>
        <div class="chain-arrow">
          ➔
          <span class="chain-arrow-dist">${comb.d1 || storage.distance} km</span>
        </div>
        <div class="chain-node">
          <div class="chain-node-icon">🏭</div>
          <div class="chain-node-title">Cold Storage</div>
          <div class="chain-node-name">${storage.name}</div>
        </div>
        <div class="chain-arrow">
          ➔
          <span class="chain-arrow-dist">${comb.d2 || 120} km</span>
        </div>
        <div class="chain-node">
          <div class="chain-node-icon">🏛️</div>
          <div class="chain-node-title">Wholesale Mandi</div>
          <div class="chain-node-name">${market.name}</div>
        </div>
      </div>

      <div class="rec-details-grid">
        <div class="rec-detail-card">
          <div class="rec-detail-icon">🛣️</div>
          <div class="rec-detail-label">Total Distance</div>
          <div class="rec-detail-value">${comb.d_total || storage.distance} km</div>
        </div>
        <div class="rec-detail-card">
          <div class="rec-detail-icon">⏱️</div>
          <div class="rec-detail-label">Total Travel Time</div>
          <div class="rec-detail-value">${travelStr}</div>
        </div>
        <div class="rec-detail-card">
          <div class="rec-detail-icon">🚛</div>
          <div class="rec-detail-label">Transportation Cost</div>
          <div class="rec-detail-value">₹${(comb.tc_total || storage.transportCost).toLocaleString('en-IN')}</div>
        </div>
        <div class="rec-detail-card">
          <div class="rec-detail-icon">🏭</div>
          <div class="rec-detail-label">Cold Storage Cost</div>
          <div class="rec-detail-value">₹${(comb.sc || storage.totalCost).toLocaleString('en-IN')}</div>
        </div>
        <div class="rec-detail-card highlight" style="border-color:rgba(245,158,11,0.3);">
          <div class="rec-detail-icon">💵</div>
          <div class="rec-detail-label">Total Estimated Cost</div>
          <div class="rec-detail-value cost-badge">₹${(comb.cost_total || storage.totalCost).toLocaleString('en-IN')}</div>
        </div>
        <div class="rec-detail-card">
          <div class="rec-detail-icon">📈</div>
          <div class="rec-detail-label">Est. Market Revenue</div>
          <div class="rec-detail-value">₹${(comb.revenue || 0).toLocaleString('en-IN')}</div>
        </div>
        <div class="rec-detail-card highlight" style="background:rgba(34,197,94,0.12);border-color:var(--border-green);">
          <div class="rec-detail-icon">💰</div>
          <div class="rec-detail-label">Expected Net Profit</div>
          <div class="rec-detail-value profit-badge" style="font-size:1.15rem;">₹${(comb.profit || 0).toLocaleString('en-IN')}</div>
        </div>
        <div class="rec-detail-card">
          <div class="rec-detail-icon">⚠️</div>
          <div class="rec-detail-label">Spoilage Risk Level</div>
          <div class="rec-detail-value">${comb.spoilageLevel || Optimizer.spoilageLabel(storage.spoilageRiskFactor)}</div>
        </div>
        <div class="rec-detail-card">
          <div class="rec-detail-icon">🔵</div>
          <div class="rec-detail-label">Classical Score</div>
          <div class="rec-detail-value">${comb.classicalScore || storage.classicalScore}</div>
        </div>
      </div>

      <div class="why-section">
        <div class="why-title">Why this supply chain was selected:</div>
        <div class="why-reasons">
          ${reasons.map(r => `<div class="why-reason">${r}</div>`).join('')}
        </div>
      </div>

      <button class="book-btn" id="book-btn" onclick="openBookingModal()">
        🗓️ Book This Supply Chain & Storage
      </button>
    </div>
  `;
}

// ─────────────────────────────────────────────
// RENDER: Excluded Storages
// ─────────────────────────────────────────────
function renderExcludedStorages(excluded) {
  const section = document.getElementById('excluded-section');
  const tbody   = document.getElementById('excluded-tbody');
  if (!section || !tbody) return;

  if (!excluded || excluded.length === 0) {
    section.style.display = 'none';
    return;
  }

  tbody.innerHTML = excluded.map(e => `
    <tr>
      <td><span class="storage-id-badge" style="background:rgba(239,68,68,0.15);color:#f87171;">${e.storage.id}</span></td>
      <td class="storage-name-cell">${e.storage.name}</td>
      <td>${e.storage.state}</td>
      <td>${e.storage.district}</td>
      <td>${e.storage.availableCapacity.toLocaleString('en-IN')} kg</td>
      <td style="max-width:340px;">${e.reasons.map(r => `<div style="font-size:0.75rem;color:#f87171;margin-bottom:2px;">${r}</div>`).join('')}</td>
    </tr>
  `).join('');

  const countEl = document.getElementById('excluded-count');
  if (countEl) countEl.textContent = excluded.length;
  section.style.display = '';
}

// ─────────────────────────────────────────────
// RENDER: Classical Ranking Table (HTML string)
// ─────────────────────────────────────────────
function renderClassicalRankingTableHTML(ranked, qty) {
  if (!ranked || ranked.length === 0) return '';

  const rows = ranked.map((s, i) => {
    const spoilPct = typeof s.spoilageRisk === 'number' ? (s.spoilageRisk * 100).toFixed(1) + '%' : Optimizer.spoilageLabel(s.spoilageRiskFactor || 0);
    return `
      <tr class="${i === 0 ? 'top-row' : ''}">
        <td><strong style="color:${i === 0 ? 'var(--accent-green-l)' : 'var(--text-secondary)'}">#${i + 1}</strong></td>
        <td><span class="storage-id-badge ${i === 0 ? '' : ''}">${s.id}</span></td>
        <td class="storage-name-cell">${s.name}${i === 0 ? ' <span style="font-size:0.65rem;color:var(--accent-green-l);font-weight:700;">★ BEST</span>' : ''}</td>
        <td>${s.distance} km</td>
        <td>₹${(s.transportCost || 0).toLocaleString('en-IN')}</td>
        <td>₹${(s.storageCost || 0).toLocaleString('en-IN')}</td>
        <td>${spoilPct}</td>
        <td class="total-cost-cell">₹${(s.totalCost || 0).toLocaleString('en-IN')}</td>
        <td class="score-cell" style="color:${i === 0 ? 'var(--accent-green-l)' : ''}">${s.classicalScore}</td>
      </tr>
    `;
  }).join('');

  return `
    <div style="margin-top:1.25rem;">
      <div class="section-header" style="margin-bottom:0.5rem;">
        <div class="section-title" style="font-size:0.85rem;">📊 Optimization Ranking (All Eligible Storages)</div>
      </div>
      <div class="table-wrapper">
        <table aria-label="Classical optimization ranking of all eligible storages">
          <thead><tr>
            <th>Rank</th><th>ID</th><th>Storage</th><th>Distance</th>
            <th>Transport ₹</th><th>Storage ₹</th><th>Spoilage</th><th>Total ₹</th><th>Score ↑</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div style="font-size:0.65rem;color:var(--text-muted);margin-top:0.35rem;">Lower score = better. Tie-breaking: total cost → distance → spoilage → available capacity.</div>
    </div>
  `;
}

// ─────────────────────────────────────────────
// SENSITIVITY ANALYSIS — Read / Apply Weights
// ─────────────────────────────────────────────
function readSensitivityWeights() {
  const ids = ['w-transport','w-storage','w-distance','w-spoilage','w-delay','w-duration','w-availability','w-suitability'];
  const keys = ['transportCost','storageCost','distance','spoilageRisk','supplyChainDelay','storageDuration','availability','cropSuitability'];
  const vals = ids.map(id => {
    const el = document.getElementById(id);
    return el ? parseFloat(el.value) || 0 : null;
  });
  if (vals.every(v => v === null)) return null; // sliders not present in DOM

  const sum = vals.reduce((a, b) => a + (b || 0), 0);
  if (sum <= 0) return null;

  // Normalise so weights sum to 1.0
  const weights = {};
  keys.forEach((k, i) => { weights[k] = Math.round((vals[i] / sum) * 1000) / 1000; });
  return weights;
}

function applySensitivityWeights() {
  const farmer = AppState.farmerData;
  if (!farmer) {
    showNotification('Please submit a search first before adjusting weights.', 'warning');
    return;
  }
  // Re-run classical optimization with new weights
  document.getElementById('farmer-form').dispatchEvent(new Event('submit'));
}

// Initialize sensitivity slider display values
function initSensitivitySliders() {
  const defaults = window.ClassicalOptimizer ? window.ClassicalOptimizer.DEFAULT_WEIGHTS : {
    transportCost: 0.25, storageCost: 0.15, distance: 0.15, spoilageRisk: 0.15,
    supplyChainDelay: 0.10, storageDuration: 0.05, availability: 0.10, cropSuitability: 0.05
  };
  const map = {
    'w-transport': defaults.transportCost, 'w-storage': defaults.storageCost,
    'w-distance': defaults.distance, 'w-spoilage': defaults.spoilageRisk,
    'w-delay': defaults.supplyChainDelay, 'w-duration': defaults.storageDuration,
    'w-availability': defaults.availability, 'w-suitability': defaults.cropSuitability
  };
  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) {
      el.value = Math.round(val * 100);
      const display = document.getElementById(id + '-val');
      if (display) display.textContent = Math.round(val * 100);
    }
  });
}

// ─────────────────────────────────────────────
// BOOKING MODAL
// ─────────────────────────────────────────────
function openBookingModal() {
  const storage = AppState.selectedStorage;
  const farmer  = AppState.farmerData;
  if (!storage || !farmer) return;

  const crop = CROPS.find(c => c.id === farmer.cropId);
  const today = new Date().toISOString().split('T')[0];

  document.getElementById('modal-crop').textContent  = getCropDisplayName(crop || farmer.cropId);
  document.getElementById('modal-qty').textContent   = farmer.qty.toLocaleString('en-IN') + ' kg';
  document.getElementById('modal-storage').textContent = storage.name;
  document.getElementById('modal-district').textContent = storage.district + ', ' + storage.state;
  document.getElementById('booking-date').value = today;
  document.getElementById('booking-duration').value = crop ? crop.durationDays : 30;

  document.getElementById('modal-overlay').classList.add('active');
  document.getElementById('booking-modal').classList.add('active');
}

function closeBookingModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.getElementById('booking-modal').classList.remove('active');
}

function handleBookingConfirm() {
  const storage = AppState.selectedStorage;
  const farmer  = AppState.farmerData;
  if (!storage || !farmer) return;

  const crop = CROPS.find(c => c.id === farmer.cropId);
  const duration = parseInt(document.getElementById('booking-duration').value, 10) || 30;
  const bookingDate = document.getElementById('booking-date').value;

  const comb = AppState.selectedCombination;

  const booking = {
    storageId:     storage.id,
    storageName:   storage.name,
    marketId:      comb?.market?.id || 'M001',
    marketName:    comb?.market?.name || 'Wholesale Mandi',
    cropId:        farmer.cropId,
    cropName:      getCropDisplayName(crop || farmer.cropId),
    quantity:      farmer.qty,
    farmerState:   farmer.state,
    farmerDistrict:farmer.district,
    farmerName:    'Farmer_' + farmer.district,
    bookingDate,
    durationDays:  duration,
    totalCost:     comb?.cost_total || storage.totalCost,
    expectedProfit:comb?.profit || 0,
  };

  const result = DB.saveBooking(booking);

  closeBookingModal();

  if (result.success) {
    showBookingSuccess(result.booking, storage, comb?.market);
    // Update the recommendation display capacity
    document.querySelectorAll('.capacity-cell').forEach(el => {
      if (el.closest('tr') && el.textContent.replace(/,/g,'') >= booking.quantity) {
        el.textContent = result.booking.newStorageCapacity.toLocaleString('en-IN');
      }
    });
    showNotification(`✅ ${t('booking_success')} ${result.booking.id}`, 'success');
    AppState.selectedStorage.availableCapacity = result.booking.newStorageCapacity;
  } else {
    showNotification(`❌ Booking failed: ${result.message}`, 'error');
  }
}

function showBookingSuccess(booking, storage, market) {
  const el = document.getElementById('booking-success');
  if (!el) return;

  el.innerHTML = `
    <div class="booking-success-card">
      <div class="success-icon">✅</div>
      <div class="success-title">Supply Chain & Storage Booking Confirmed!</div>
      <div class="success-id">${t('booking_id')}: <strong>${booking.id}</strong></div>
      <div class="success-details">
        <div>🌾 <strong>Crop:</strong> ${booking.cropName} — ${booking.quantity.toLocaleString('en-IN')} kg</div>
        <div>🏭 <strong>Cold Storage:</strong> ${storage.name} (${storage.district})</div>
        <div>🏛️ <strong>Target Market:</strong> ${market ? market.name : 'Wholesale Mandi'}</div>
        <div>📅 <strong>Schedule:</strong> ${booking.bookingDate} (${booking.durationDays} days storage)</div>
        <div>💵 <strong>Estimated Logistics Cost:</strong> ₹${booking.totalCost.toLocaleString('en-IN')}</div>
        <div>💰 <strong>Expected Farmer Profit:</strong> <span class="profit-badge">₹${(booking.expectedProfit || 0).toLocaleString('en-IN')}</span></div>
        <div>📦 ${t('booking_note')} New storage capacity: ${booking.newStorageCapacity.toLocaleString('en-IN')} kg</div>
      </div>
      <div style="margin-top:1rem;">
        <button class="btn-secondary" onclick="navigateTo('bookings')">${t('nav_bookings')}</button>
      </div>
    </div>
  `;

  showSection('booking-success-section');
  scrollTo('booking-success-section');
}

// ─────────────────────────────────────────────
// BOOKINGS PAGE
// ─────────────────────────────────────────────
function renderBookingsPage() {
  const bookings = DB.getBookings();
  const container = document.getElementById('bookings-list');
  if (!container) return;

  if (bookings.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('no_bookings')}</div>`;
    return;
  }

  container.innerHTML = bookings.slice().reverse().map(b => `
    <div class="booking-card">
      <div class="booking-card-header">
        <span class="booking-card-id">${b.id}</span>
        <span class="status-badge confirmed">${t('confirmed')}</span>
      </div>
      <div class="booking-card-body">
        <div class="booking-info-row">🌾 <strong>${t('confirm_crop')}:</strong> ${b.cropName}</div>
        <div class="booking-info-row">📦 <strong>${t('confirm_qty')}:</strong> ${b.quantity.toLocaleString('en-IN')} kg</div>
        <div class="booking-info-row">🏭 <strong>${t('confirm_storage')}:</strong> ${b.storageName}</div>
        <div class="booking-info-row">📍 <strong>${t('col_district')}:</strong> ${b.farmerDistrict}, ${b.farmerState}</div>
        <div class="booking-info-row">📅 <strong>${t('booking_date')}:</strong> ${new Date(b.timestamp).toLocaleDateString('en-IN')}</div>
        <div class="booking-info-row">⏱️ <strong>${t('confirm_duration')}:</strong> ${b.durationDays} ${t('days')}</div>
        <div class="booking-info-row">💵 <strong>${t('total_cost_label')}:</strong> ₹${b.totalCost.toLocaleString('en-IN')}</div>
      </div>
    </div>
  `).join('');
}

// ─────────────────────────────────────────────
// UTILITY
// ─────────────────────────────────────────────
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function setStep(n) {
  document.querySelectorAll('.step-item').forEach((el, i) => {
    el.classList.remove('active', 'completed');
    if (i < n) el.classList.add('active');
    if (i < n - 1) el.classList.add('completed');
  });
}

function showSection(id) {
  const el = document.getElementById(id);
  if (el) {
    el.style.display = '';
    el.classList.add('fade-in');
  }
}

function hideSection(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function setInnerText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function showLoader(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = `<div class="loader-spinner"></div><span>${msg}</span>`;
  el.style.display = 'flex';
}

function hideLoader(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showNotification(msg, type = 'info') {
  const container = document.getElementById('notifications');
  if (!container) return;

  const n = document.createElement('div');
  n.className = `notification notification-${type}`;
  n.innerHTML = `<span>${msg}</span><button onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(n);

  setTimeout(() => n.remove(), 6000);
}

// ─────────────────────────────────────────────
// NEW RENDER: Sell Now vs Store Decision
// ─────────────────────────────────────────────
function renderSellVsStore(data, qty) {
  const el = document.getElementById('sell-vs-store-content');
  if (!el || !data) return;

  el.innerHTML = `
    <div class="decision-grid">
      <!-- Option A: Sell Now -->
      <div class="decision-card sell-now">
        <div class="decision-card-header">
          <span class="rec-icon">🚜</span>
          ${t('opt_sell_now')}
        </div>
        <div class="decision-row">
          <span>${t('form_current_price').replace(' (₹/kg)','')}</span>
          <strong>₹${data.sellNow.price}/kg</strong>
        </div>
        <div class="decision-row">
          <span>${t('gross_revenue')} (${qty} kg)</span>
          <strong>₹${data.sellNow.grossRevenue.toLocaleString('en-IN')}</strong>
        </div>
        <div class="decision-row">
          <span>${t('transport_immediate')}</span>
          <strong style="color:#f87171">- ₹${data.sellNow.transportCost.toLocaleString('en-IN')}</strong>
        </div>
        <div class="decision-net sell-now">
          <span>${t('est_net')}</span>
          <span>₹${data.sellNow.netRevenue.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <!-- Option B: Store & Sell Later -->
      <div class="decision-card store-sell">
        <div class="decision-card-header">
          <span class="rec-icon">❄️</span>
          ${t('opt_store_later').replace('{days}', data.durationDays)}
        </div>
        <div class="decision-row">
          <span>${t('expected_price_after').replace('{days}', data.durationDays)}</span>
          <strong>₹${data.storeAndSell.expectedPrice}/kg</strong>
        </div>
        <div class="decision-row">
          <span>${t('spoilage_risk_pct')}</span>
          <strong>${data.storeAndSell.spoilPct}% loss</strong>
        </div>
        <div class="decision-row">
          <span>${t('gross_revenue')} (${data.storeAndSell.remainingQty} kg)</span>
          <strong>₹${data.storeAndSell.grossRevenue.toLocaleString('en-IN')}</strong>
        </div>
        <div class="decision-row">
          <span>${t('storage_transport_cost')}</span>
          <strong style="color:#f87171">- ₹${(data.storeAndSell.storageCost + data.storeAndSell.transportCost).toLocaleString('en-IN')}</strong>
        </div>
        <div class="decision-net store-sell">
          <span>${t('est_net')}</span>
          <span>₹${data.storeAndSell.netProfit.toLocaleString('en-IN')}</span>
        </div>
      </div>
    </div>
    
    <div class="decision-recommendation ${data.recommendStore ? 'rec-store' : 'rec-sell'}">
      <span class="rec-icon">${data.recommendStore ? '💡' : '⚠️'}</span>
      <div>
        <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.15rem;">${t('rec_title')}</div>
        <strong>${data.recommendation}</strong>
      </div>
    </div>
  `;

  showSection('sell-vs-store-section');
}

// ─────────────────────────────────────────────
// NEW RENDER: Profit Calculator
// ─────────────────────────────────────────────
function renderProfitCalculator(rec, crop, qty, currentPrice) {
  const el = document.getElementById('profit-calculator-content');
  if (!el || !rec) return;

  const duration = AppState.optimizationResult?.durationDays || 30;
  
  el.innerHTML = `
    <div class="profit-calc-grid">
      <div class="profit-calc-item">
        <span class="pci-label">${t('expected_revenue')}</span>
        <span class="pci-value">₹${rec.revenue.toLocaleString('en-IN')}</span>
        <div style="font-size:0.7rem;color:var(--text-muted);margin-top:0.2rem;">${t('at_price').replace('{price}', rec.marketPrice)}</div>
      </div>
      <div class="profit-calc-item pci-deduct">
        <span class="pci-label">${t('storage_cost_days').replace('{days}', duration)}</span>
        <span class="pci-value">- ₹${rec.sc.toLocaleString('en-IN')}</span>
      </div>
      <div class="profit-calc-item pci-deduct">
        <span class="pci-label">${t('transport_cost')}</span>
        <span class="pci-value">- ₹${rec.tc_total.toLocaleString('en-IN')}</span>
      </div>
      <div class="profit-calc-item pci-deduct">
        <span class="pci-label">${t('market_fees')}</span>
        <span class="pci-value">- ₹${rec.marketFee.toLocaleString('en-IN')}</span>
      </div>
      <div class="profit-calc-item pci-result">
        <span class="pci-label">${t('net_profit_est')}</span>
        <span class="pci-value">₹${rec.profit.toLocaleString('en-IN')}</span>
      </div>
    </div>
  `;

  showSection('profit-calculator-section');
}

// ─────────────────────────────────────────────
// NEW RENDER: Storage Duration Comparison
// ─────────────────────────────────────────────
function renderStorageDurationComparison(durations) {
  const el = document.getElementById('storage-duration-content');
  if (!el || !durations || durations.length === 0) return;

  const bestNet = Math.max(...durations.map(d => d.netRevenue));

  const rows = durations.map((d) => {
    const isBest = d.netRevenue === bestNet;
    return `
      <tr class="${isBest ? 'duration-best-row' : ''}">
        <td><strong>${d.days} ${t('days')}</strong> ${isBest ? '<span class="best-duration-badge">' + t('optimal') + '</span>' : ''}</td>
        <td>₹${d.expectedPrice} / kg</td>
        <td>₹${d.storageCost.toLocaleString('en-IN')}</td>
        <td><span style="color:${d.spoilagePct > 15 ? '#f87171' : 'var(--text-primary)'}">${d.spoilagePct}%</span></td>
        <td><strong>₹${d.netRevenue.toLocaleString('en-IN')}</strong></td>
      </tr>
    `;
  }).join('');

  el.innerHTML = `
    <div class="duration-table-wrap">
      <table>
        <thead>
          <tr>
            <th>${t('duration_col')}</th>
            <th>${t('est_market_price_col')}</th>
            <th>${t('storage_cost')}</th>
            <th>${t('spoilage_est_col')}</th>
            <th>${t('est_net_revenue_col')}</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;

  showSection('storage-duration-section');
}

// ─────────────────────────────────────────────
// START
// ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', initApp);
