/**
 * map.js — Leaflet.js Map Integration
 * Handles all map rendering, markers, routes, popups
 */

let mapInstance = null;
let farmerMarker = null;
let storageMarkers = [];
let marketMarkers = [];
let recommendedMarker = null;
let recommendedMarketMarker = null;
let routeLine = null;
let routeLine1 = null;
let routeLine2 = null;
let distancePopup = null;
let distancePopup2 = null;

// ─────────────────────────────────────────────
// CUSTOM ICONS
// ─────────────────────────────────────────────
function createFarmerIcon() {
  return L.divIcon({
    html: `<div class="map-marker farmer-marker">
      <div class="marker-inner">🧑‍🌾</div>
      <div class="marker-label">Farmer</div>
    </div>`,
    className: '',
    iconSize: [60, 60],
    iconAnchor: [30, 55],
    popupAnchor: [0, -55],
  });
}

function createStorageIcon(isRecommended = false) {
  if (isRecommended) {
    return L.divIcon({
      html: `<div class="map-marker storage-marker recommended-marker">
        <div class="marker-inner">⭐</div>
        <div class="marker-label">Best Store</div>
      </div>`,
      className: '',
      iconSize: [64, 64],
      iconAnchor: [32, 58],
      popupAnchor: [0, -58],
    });
  }
  return L.divIcon({
    html: `<div class="map-marker storage-marker">
      <div class="marker-inner">🏭</div>
    </div>`,
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 40],
    popupAnchor: [0, -40],
  });
}

function createMarketIcon(isRecommended = false) {
  if (isRecommended) {
    return L.divIcon({
      html: `<div class="map-marker market-marker recommended-market-marker">
        <div class="marker-inner">🏛️</div>
        <div class="marker-label">Best Mandi</div>
      </div>`,
      className: '',
      iconSize: [64, 64],
      iconAnchor: [32, 58],
      popupAnchor: [0, -58],
    });
  }
  return L.divIcon({
    html: `<div class="map-marker market-marker">
      <div class="marker-inner">🏪</div>
    </div>`,
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 40],
    popupAnchor: [0, -40],
  });
}

// ─────────────────────────────────────────────
// INIT MAP
// ─────────────────────────────────────────────
function initMap(containerId = 'map') {
  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }

  mapInstance = L.map(containerId, {
    center: [20.5937, 78.9629], // India center
    zoom: 5,
    zoomControl: true,
    scrollWheelZoom: true,
  });

  // OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | KisanSheetl Demo',
    maxZoom: 18,
    minZoom: 4,
  }).addTo(mapInstance);

  mapInstance.setMaxBounds([[6.0, 68.0], [38.0, 98.0]]);

  return mapInstance;
}

// ─────────────────────────────────────────────
// SHOW FARMER LOCATION
// ─────────────────────────────────────────────
function showFarmerLocation(lat, lng, districtName, stateName) {
  if (!mapInstance) return;

  if (farmerMarker) {
    farmerMarker.remove();
  }

  farmerMarker = L.marker([lat, lng], { icon: createFarmerIcon(), zIndexOffset: 1000 })
    .addTo(mapInstance)
    .bindPopup(`
      <div class="map-popup farmer-popup">
        <div class="popup-header">🧑‍🌾 ${t('farmer_location')}</div>
        <div class="popup-body">
          <strong>${districtName}</strong><br>
          <span class="popup-state">${stateName}</span>
        </div>
      </div>
    `, { maxWidth: 220 });

  mapInstance.setView([lat, lng], 8, { animate: true });
  farmerMarker.openPopup();
}

// ─────────────────────────────────────────────
// SHOW STORAGE MARKERS
// ─────────────────────────────────────────────
function showStorageMarkers(storages, recommendedId = null) {
  if (!mapInstance) return;

  storageMarkers.forEach(m => m.remove());
  storageMarkers = [];
  if (recommendedMarker) { recommendedMarker.remove(); recommendedMarker = null; }

  storages.forEach(s => {
    const isRec = s.id === recommendedId;
    const icon = createStorageIcon(isRec);

    const marker = L.marker([s.lat, s.lng], { icon, zIndexOffset: isRec ? 900 : 100 })
      .addTo(mapInstance)
      .bindPopup(`
        <div class="map-popup storage-popup ${isRec ? 'recommended-popup' : ''}">
          <div class="popup-header">${isRec ? '⭐ ' : '🏭 '}${s.name}</div>
          <div class="popup-body">
            <div class="popup-row"><span>📍 ${t('col_district')}:</span><strong>${s.district}, ${s.state}</strong></div>
            <div class="popup-row"><span>📦 ${t('available_capacity')}:</span><strong>${s.availableCapacity.toLocaleString('en-IN')} ${t('kg')}</strong></div>
            <div class="popup-row"><span>💰 ${t('storage_cost')}:</span><strong>₹${s.storageCostPerKg}/kg</strong></div>
            ${s.distance !== undefined ? `<div class="popup-row"><span>🛣️ ${t('distance')}:</span><strong>${s.distance} ${t('km')}</strong></div>` : ''}
            ${s.transportCost !== undefined ? `<div class="popup-row"><span>🚛 ${t('transport_cost')}:</span><strong>₹${s.transportCost.toLocaleString('en-IN')}</strong></div>` : ''}
            ${s.totalCost !== undefined ? `<div class="popup-row"><span>💵 ${t('total_cost_label')}:</span><strong>₹${s.totalCost.toLocaleString('en-IN')}</strong></div>` : ''}
            <div class="popup-row"><span>⚠️ ${t('spoilage')}:</span><strong>${Optimizer.spoilageLabel(s.spoilageRiskFactor)}</strong></div>
            ${s.id === recommendedId ? '<div class="popup-recommended">✅ Recommended by AI</div>' : ''}
          </div>
        </div>
      `, { maxWidth: 280 });

    storageMarkers.push(marker);
    if (isRec) recommendedMarker = marker;
  });
}

// ─────────────────────────────────────────────
// SHOW MARKET MARKERS
// ─────────────────────────────────────────────
function showMarketMarkers(markets, recommendedId = null) {
  if (!mapInstance) return;

  marketMarkers.forEach(m => m.remove());
  marketMarkers = [];
  if (recommendedMarketMarker) { recommendedMarketMarker.remove(); recommendedMarketMarker = null; }

  markets.forEach(m => {
    const isRec = m.id === recommendedId;
    const icon = createMarketIcon(isRec);

    const marker = L.marker([m.lat, m.lng], { icon, zIndexOffset: isRec ? 850 : 90 })
      .addTo(mapInstance)
      .bindPopup(`
        <div class="map-popup market-popup ${isRec ? 'recommended-popup' : ''}">
          <div class="popup-header">${isRec ? '🏛️ ' : '🏪 '}${m.name}</div>
          <div class="popup-body">
            <div class="popup-row"><span>📍 Location:</span><strong>${m.district}, ${m.state}</strong></div>
            <div class="popup-row"><span>📈 Demand Index:</span><strong>${Math.round(m.demandFactor * 100)}%</strong></div>
            <div class="popup-row"><span>💰 Price Premium:</span><strong>+${Math.round((m.priceMultiplier - 1.0) * 100)}%</strong></div>
            <div class="popup-row"><span>🏷️ Market Fee:</span><strong>${(m.marketFeePct * 100).toFixed(1)}%</strong></div>
            ${isRec ? '<div class="popup-recommended" style="background: rgba(139,92,246,0.12); color: var(--accent-purple);">✅ Best Market Opportunity</div>' : ''}
          </div>
        </div>
      `, { maxWidth: 280 });

    marketMarkers.push(marker);
    if (isRec) recommendedMarketMarker = marker;
  });
}

// ─────────────────────────────────────────────
// DRAW ROUTE (Single-segment)
// ─────────────────────────────────────────────
function drawRoute(farmerCoords, storageCoords, distanceKm, storageName) {
  if (!mapInstance) return;

  if (routeLine) { routeLine.remove(); routeLine = null; }
  if (routeLine1) { routeLine1.remove(); routeLine1 = null; }
  if (routeLine2) { routeLine2.remove(); routeLine2 = null; }
  if (distancePopup) { distancePopup.remove(); distancePopup = null; }
  if (distancePopup2) { distancePopup2.remove(); distancePopup2 = null; }

  const latlngs = [
    [farmerCoords.lat, farmerCoords.lng],
    [storageCoords.lat, storageCoords.lng],
  ];

  routeLine = L.polyline(latlngs, {
    color: '#22c55e',
    weight: 3.5,
    opacity: 0.85,
    dashArray: '10, 8',
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(mapInstance);

  const midLat = (farmerCoords.lat + storageCoords.lat) / 2;
  const midLng = (farmerCoords.lng + storageCoords.lng) / 2;
  const travelTimeMin = Math.round(distanceKm / 40 * 60);
  const travelTimeStr = travelTimeMin > 60
    ? `${Math.floor(travelTimeMin / 60)}h ${travelTimeMin % 60}m`
    : `${travelTimeMin} min`;

  distancePopup = L.popup({
    closeButton: false,
    className: 'distance-popup',
    offset: [0, 0],
  })
    .setLatLng([midLat, midLng])
    .setContent(`
      <div class="route-popup">
        <div>🛣️ <strong>${distanceKm} km</strong></div>
        <div>⏱️ ${travelTimeStr}</div>
        <div>→ ${storageName}</div>
      </div>
    `)
    .openOn(mapInstance);

  mapInstance.fitBounds(routeLine.getBounds(), { padding: [60, 60], animate: true });
}

// ─────────────────────────────────────────────
// DRAW SUPPLY CHAIN ROUTE (Farmer -> Storage -> Market)
// ─────────────────────────────────────────────
function drawSupplyChainRoute(farmerCoords, storageCoords, marketCoords, storageName, marketName, d1, d2) {
  if (!mapInstance) return;

  if (routeLine) { routeLine.remove(); routeLine = null; }
  if (routeLine1) { routeLine1.remove(); routeLine1 = null; }
  if (routeLine2) { routeLine2.remove(); routeLine2 = null; }
  if (distancePopup) { distancePopup.remove(); distancePopup = null; }
  if (distancePopup2) { distancePopup2.remove(); distancePopup2 = null; }

  // Segment 1: Farmer -> Cold Storage (Green)
  routeLine1 = L.polyline([[farmerCoords.lat, farmerCoords.lng], [storageCoords.lat, storageCoords.lng]], {
    color: '#22c55e',
    weight: 4,
    opacity: 0.9,
    dashArray: '8, 8',
  }).addTo(mapInstance);

  // Segment 2: Cold Storage -> Mandi (Purple)
  routeLine2 = L.polyline([[storageCoords.lat, storageCoords.lng], [marketCoords.lat, marketCoords.lng]], {
    color: '#8b5cf6',
    weight: 4,
    opacity: 0.9,
    dashArray: '4, 6',
  }).addTo(mapInstance);

  // Segment 1 Popup
  const midLat1 = (farmerCoords.lat + storageCoords.lat) / 2;
  const midLng1 = (farmerCoords.lng + storageCoords.lng) / 2;
  const t1 = Math.round(d1 / 40 * 60);
  const t1Str = t1 > 60 ? `${Math.floor(t1 / 60)}h ${t1 % 60}m` : `${t1}m`;

  distancePopup = L.popup({ closeButton: false, className: 'distance-popup' })
    .setLatLng([midLat1, midLng1])
    .setContent(`
      <div class="route-popup" style="border-left: 3px solid #22c55e;">
        <div style="color: #86efac; font-size: 0.65rem;">Leg 1: Farmer to Storage</div>
        <div>🛣️ <strong>${d1} km</strong> | ⏱️ ${t1Str}</div>
      </div>
    `);

  // Segment 2 Popup
  const midLat2 = (storageCoords.lat + marketCoords.lat) / 2;
  const midLng2 = (storageCoords.lng + marketCoords.lng) / 2;
  const t2 = Math.round(d2 / 40 * 60);
  const t2Str = t2 > 60 ? `${Math.floor(t2 / 60)}h ${t2 % 60}m` : `${t2}m`;

  distancePopup2 = L.popup({ closeButton: false, className: 'distance-popup2' })
    .setLatLng([midLat2, midLng2])
    .setContent(`
      <div class="route-popup" style="border-left: 3px solid #8b5cf6;">
        <div style="color: #c084fc; font-size: 0.65rem;">Leg 2: Storage to Mandi</div>
        <div>🛣️ <strong>${d2} km</strong> | ⏱️ ${t2Str}</div>
      </div>
    `);

  // Open both popups on the map
  distancePopup.addTo(mapInstance);
  distancePopup2.addTo(mapInstance);

  // Fit bounds to show the entire chain
  const group = L.featureGroup([farmerMarker, recommendedMarker, recommendedMarketMarker].filter(Boolean));
  mapInstance.fitBounds(group.getBounds(), { padding: [50, 50], animate: true });
}

// ─────────────────────────────────────────────
// CLEAR MAP
// ─────────────────────────────────────────────
function clearStorageMarkers() {
  storageMarkers.forEach(m => m.remove());
  storageMarkers = [];
  marketMarkers.forEach(m => m.remove());
  marketMarkers = [];
  if (recommendedMarker) { recommendedMarker.remove(); recommendedMarker = null; }
  if (recommendedMarketMarker) { recommendedMarketMarker.remove(); recommendedMarketMarker = null; }
  if (routeLine) { routeLine.remove(); routeLine = null; }
  if (routeLine1) { routeLine1.remove(); routeLine1 = null; }
  if (routeLine2) { routeLine2.remove(); routeLine2 = null; }
  if (distancePopup) { distancePopup.remove(); distancePopup = null; }
  if (distancePopup2) { distancePopup2.remove(); distancePopup2 = null; }
}

function clearAll() {
  clearStorageMarkers();
  if (farmerMarker) { farmerMarker.remove(); farmerMarker = null; }
  if (mapInstance) mapInstance.setView([20.5937, 78.9629], 5, { animate: true });
}

// ─────────────────────────────────────────────
// FIT BOUNDS TO ALL MARKERS
// ─────────────────────────────────────────────
function fitAllMarkers() {
  if (!mapInstance) return;
  const allMarkers = [farmerMarker, ...storageMarkers, ...marketMarkers, recommendedMarker, recommendedMarketMarker].filter(Boolean);
  if (allMarkers.length === 0) return;

  const group = L.featureGroup(allMarkers);
  mapInstance.fitBounds(group.getBounds(), { padding: [40, 40], animate: true });
}

// ─────────────────────────────────────────────
// HIGHLIGHT RECOMMENDED
// ─────────────────────────────────────────────
function highlightRecommended(storage, farmerCoords) {
  if (!mapInstance || !storage) return;

  if (recommendedMarker) {
    recommendedMarker.openPopup();
  }

  if (farmerCoords) {
    drawRoute(
      farmerCoords,
      { lat: storage.lat, lng: storage.lng },
      storage.distance,
      storage.name
    );
  }
}

// ─────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────
window.KisanMap = {
  init: initMap,
  showFarmerLocation,
  showStorageMarkers,
  showMarketMarkers,
  drawRoute,
  drawSupplyChainRoute,
  clearStorageMarkers,
  clearAll,
  fitAllMarkers,
  highlightRecommended,
  get instance() { return mapInstance; },
};
