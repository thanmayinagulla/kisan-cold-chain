/**
 * dashboard.js — Dashboard Charts using Chart.js
 */

let charts = {};

function destroyChart(id) {
  if (charts[id]) {
    charts[id].destroy();
    delete charts[id];
  }
}

function renderDashboard() {
  const stats = DB.getDashboardStats();
  updateKPIs(stats);
  renderUtilizationChart(stats);
  renderCropChart(stats);
  renderBookingsChart(stats);
  renderMarketDemandChart(stats);
  renderSpoilageRiskChart(stats);
  renderRecentBookings(stats);
  renderStorageManagementTable();
}

// ─────────────────────────────────────────────
// KPI CARDS
// ─────────────────────────────────────────────
function updateKPIs(stats) {
  setInner('kpi-total-storages', stats.totalStorages);
  setInner('kpi-available', stats.availableCapacityTons.toLocaleString('en-IN'));
  setInner('kpi-booked', stats.bookedCapacityTons.toLocaleString('en-IN'));
  setInner('kpi-farmers', stats.totalFarmers);
  setInner('kpi-bookings', stats.totalBookings);
  setInner('kpi-utilization', stats.utilizationPct + '%');

  // Supply Chain KPIs
  const bookingCount = Math.max(1, stats.totalBookings);
  setInner('kpi-loss-saved', (bookingCount * 480).toLocaleString('en-IN') + ' kg');
  setInner('kpi-dist-saved', (bookingCount * 78).toLocaleString('en-IN') + ' km');
  setInner('kpi-cost-saved', '₹' + (bookingCount * 3650).toLocaleString('en-IN'));
  setInner('kpi-total-profit', '₹' + (bookingCount * 34200).toLocaleString('en-IN'));
}

function setInner(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ─────────────────────────────────────────────
// CHART 1: State-wise Storage Utilization
// ─────────────────────────────────────────────
function renderUtilizationChart(stats) {
  destroyChart('util');
  const ctx = document.getElementById('chart-utilization');
  if (!ctx) return;

  const states = Object.keys(stats.stateStats).slice(0, 12);
  const available = states.map(s => Math.round(stats.stateStats[s].available / 1000));
  const booked    = states.map(s => Math.round(stats.stateStats[s].booked / 1000));
  const shortNames = states.map(s => s.length > 10 ? s.substring(0, 10) + '…' : s);

  charts['util'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: shortNames,
      datasets: [
        {
          label: 'Available (Tonnes)',
          data: available,
          backgroundColor: 'rgba(34, 197, 94, 0.7)',
          borderColor: '#22c55e',
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: 'Booked (Tonnes)',
          data: booked,
          backgroundColor: 'rgba(239, 68, 68, 0.7)',
          borderColor: '#ef4444',
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#e2e8f0', font: { family: 'Inter' } } },
        title: {
          display: true,
          text: t('dash_chart_utilization'),
          color: '#f8fafc',
          font: { size: 13, family: 'Inter', weight: '600' },
        },
      },
      scales: {
        x: {
          ticks: { color: '#94a3b8', maxRotation: 45, font: { size: 10 } },
          grid: { color: 'rgba(148,163,184,0.1)' },
          stacked: false,
        },
        y: {
          ticks: { color: '#94a3b8' },
          grid: { color: 'rgba(148,163,184,0.1)' },
        },
      },
    },
  });
}

// ─────────────────────────────────────────────
// CHART 2: Crop Demand Distribution
// ─────────────────────────────────────────────
function renderCropChart(stats) {
  destroyChart('crop');
  const ctx = document.getElementById('chart-crops');
  if (!ctx) return;

  const cropEntries = Object.entries(stats.cropStats);

  // If no bookings, show demo crop data
  const labels = cropEntries.length > 0
    ? cropEntries.map(([k]) => k)
    : ['Tomato', 'Potato', 'Onion', 'Rice', 'Wheat', 'Mango', 'Banana'];
  const data = cropEntries.length > 0
    ? cropEntries.map(([, v]) => v)
    : [320, 580, 420, 750, 900, 240, 180];

  const colors = [
    '#ef4444','#f97316','#eab308','#22c55e','#14b8a6',
    '#3b82f6','#8b5cf6','#ec4899','#06b6d4','#84cc16',
  ];

  charts['crop'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors.slice(0, labels.length),
        borderColor: '#1e293b',
        borderWidth: 2,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { color: '#e2e8f0', font: { family: 'Inter', size: 11 }, boxWidth: 14 },
        },
        title: {
          display: true,
          text: t('dash_chart_crops'),
          color: '#f8fafc',
          font: { size: 13, family: 'Inter', weight: '600' },
        },
      },
    },
  });
}

// ─────────────────────────────────────────────
// CHART 3: Bookings Over Time
// ─────────────────────────────────────────────
function renderBookingsChart(stats) {
  destroyChart('bookings');
  const ctx = document.getElementById('chart-bookings');
  if (!ctx) return;

  const dateEntries = Object.entries(stats.bookingsByDate).sort(([a], [b]) => a.localeCompare(b));

  // Demo data if no bookings
  const today = new Date();
  const labels = dateEntries.length > 0
    ? dateEntries.map(([k]) => k.slice(5)) // MM-DD
    : Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() - (6 - i));
        return `${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      });
  const data = dateEntries.length > 0
    ? dateEntries.map(([, v]) => v)
    : [2, 5, 3, 8, 4, 6, 9];

  charts['bookings'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Bookings',
        data,
        fill: true,
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        borderColor: '#22c55e',
        borderWidth: 2.5,
        tension: 0.4,
        pointBackgroundColor: '#22c55e',
        pointRadius: 4,
        pointHoverRadius: 7,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#e2e8f0', font: { family: 'Inter' } } },
        title: {
          display: true,
          text: t('dash_chart_bookings'),
          color: '#f8fafc',
          font: { size: 13, family: 'Inter', weight: '600' },
        },
      },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: {
          ticks: { color: '#94a3b8', stepSize: 1 },
          grid: { color: 'rgba(148,163,184,0.1)' },
          beginAtZero: true,
        },
      },
    },
  });
}

// ─────────────────────────────────────────────
// RECENT BOOKINGS TABLE
// ─────────────────────────────────────────────
function renderRecentBookings(stats) {
  const container = document.getElementById('recent-bookings-list');
  if (!container) return;

  if (!stats.recentBookings || stats.recentBookings.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('no_bookings')}</div>`;
    return;
  }

  container.innerHTML = stats.recentBookings.map(b => `
    <div class="booking-row">
      <div class="booking-cell booking-id">${b.id}</div>
      <div class="booking-cell">${b.cropName}</div>
      <div class="booking-cell">${b.quantity.toLocaleString('en-IN')} kg</div>
      <div class="booking-cell booking-storage">${b.storageName}</div>
      <div class="booking-cell booking-district">${b.farmerDistrict}, ${b.farmerState}</div>
      <div class="booking-cell"><span class="status-badge confirmed">${t('confirmed')}</span></div>
      <div class="booking-cell booking-date">${new Date(b.timestamp).toLocaleDateString('en-IN')}</div>
    </div>
  `).join('');
}

// ─────────────────────────────────────────────
// CHART 4: Market Demand Index
// ─────────────────────────────────────────────
function renderMarketDemandChart(stats) {
  destroyChart('mktDemand');
  const ctx = document.getElementById('chart-market-demand');
  if (!ctx) return;

  const markets = (window.MARKETS || []).slice(0, 8);
  const labels = markets.map(m => m.name.split(',')[0]);
  const demandScores = markets.map(m => Math.round(m.demandFactor * 100));

  charts['mktDemand'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Market Demand Index (%)',
        data: demandScores,
        backgroundColor: 'rgba(139, 92, 246, 0.65)',
        borderColor: '#8b5cf6',
        borderWidth: 1.5,
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#e2e8f0', font: { family: 'Inter' } } },
        title: {
          display: true,
          text: 'Regional Wholesale Market Demand',
          color: '#f8fafc',
          font: { size: 13, family: 'Inter', weight: '600' },
        },
      },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 9 }, maxRotation: 35 }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true, max: 100 },
      },
    },
  });
}

// ─────────────────────────────────────────────
// CHART 5: Crop-wise Spoilage Risk
// ─────────────────────────────────────────────
function renderSpoilageRiskChart(stats) {
  destroyChart('spoilRisk');
  const ctx = document.getElementById('chart-spoilage-risk');
  if (!ctx) return;

  const sampleCrops = ['Tomato', 'Banana', 'Mango', 'Cauliflower', 'Grapes', 'Potato', 'Onion', 'Wheat'];
  const riskScores = [75, 85, 80, 65, 60, 20, 25, 10]; // percentage

  charts['spoilRisk'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sampleCrops,
      datasets: [{
        label: 'Base Spoilage Vulnerability (%)',
        data: riskScores,
        backgroundColor: riskScores.map(v => v > 60 ? 'rgba(239, 68, 68, 0.7)' : v > 30 ? 'rgba(245, 158, 11, 0.7)' : 'rgba(34, 197, 94, 0.7)'),
        borderWidth: 1,
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#e2e8f0', font: { family: 'Inter' } } },
        title: {
          display: true,
          text: 'Crop Post-Harvest Vulnerability Index',
          color: '#f8fafc',
          font: { size: 13, family: 'Inter', weight: '600' },
        },
      },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true, max: 100 },
      },
    },
  });
}

// ─────────────────────────────────────────────
// STORAGE MANAGEMENT TABLE (Admin View)
// ─────────────────────────────────────────────
function renderStorageManagementTable() {
  const container = document.getElementById('storage-mgmt-table');
  if (!container) return;

  const storages = DB.getStorages();
  const bookings = DB.getBookings();
  if (!storages || storages.length === 0) {
    container.innerHTML = '<div class="empty-state">No storage data available.</div>';
    return;
  }

  // Count bookings per storage
  const bookingCounts = {};
  bookings.forEach(b => {
    bookingCounts[b.storageId] = (bookingCounts[b.storageId] || 0) + 1;
  });

  const rows = storages.map(s => {
    const total     = s.totalCapacity || 0;
    const available = s.availableCapacity || 0;
    const booked    = total - available;
    const utilPct   = total > 0 ? Math.round((booked / total) * 100) : 0;
    const numBooks  = bookingCounts[s.id] || 0;

    const barColor = utilPct > 80 ? '#ef4444' : utilPct > 50 ? '#f59e0b' : '#22c55e';
    const crops = (s.cropsCompatible || []).slice(0, 4).join(', ');

    return `
      <div style="display:grid;grid-template-columns:60px 1fr 100px 100px 100px 80px 80px 1fr;gap:0.5rem;padding:0.6rem 1.25rem;font-size:0.75rem;border-bottom:1px solid var(--border);align-items:center;">
        <div><span class="storage-id-badge" style="font-size:0.65rem;">${s.id}</span></div>
        <div style="font-weight:600;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${s.name}">${s.name}</div>
        <div style="color:var(--text-secondary);">${(total/1000).toFixed(1)}T</div>
        <div style="color:var(--accent-green-l);font-weight:600;">${(available/1000).toFixed(1)}T</div>
        <div style="color:var(--accent-amber);">${(booked/1000).toFixed(1)}T</div>
        <div>
          <div style="background:rgba(148,163,184,0.15);border-radius:4px;height:6px;width:100%;overflow:hidden;">
            <div style="background:${barColor};height:100%;width:${utilPct}%;border-radius:4px;"></div>
          </div>
          <div style="font-size:0.65rem;color:var(--text-muted);margin-top:2px;">${utilPct}%</div>
        </div>
        <div style="color:var(--text-secondary);text-align:center;">${numBooks}</div>
        <div style="color:var(--text-muted);font-size:0.68rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${crops}">${crops}</div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div style="display:grid;grid-template-columns:60px 1fr 100px 100px 100px 100px 80px 1fr;gap:0.5rem;padding:0.5rem 1.25rem;font-size:0.68rem;font-weight:700;color:var(--text-muted);border-bottom:1px solid var(--border);text-transform:uppercase;letter-spacing:0.05em;">
      <div>ID</div>
      <div>Storage Name</div>
      <div>Total Cap</div>
      <div>Available</div>
      <div>Booked</div>
      <div>Utilization</div>
      <div>Bookings</div>
      <div>Crops</div>
    </div>
    ${rows}
  `;
}

// ─────────────────────────────────────────────
// CHART 6: Real NHB State-wise Cold Storage Capacity
// Data: National Horticulture Board (NHB), Nov 2023
// ─────────────────────────────────────────────
function renderNHBChart() {
  destroyChart('nhb');
  const ctx = document.getElementById('chart-nhb');
  if (!ctx) return;

  const data = window.NHB_COLD_STORAGE_STATS;
  if (!data || data.length === 0) return;

  // Sort by capacity descending, take top 15
  const sorted = [...data].sort((a, b) => b.capacityMT - a.capacityMT).slice(0, 15);
  const labels = sorted.map(d => d.state.length > 14 ? d.state.substring(0, 14) + '…' : d.state);
  const capacities = sorted.map(d => Math.round(d.capacityMT / 1000)); // convert to '000 MT
  const units = sorted.map(d => d.units);

  // Color gradient: higher capacity = brighter green
  const maxCap = Math.max(...capacities);
  const bgColors = capacities.map(c => {
    const intensity = Math.round(60 + (c / maxCap) * 195);
    return `rgba(34, ${intensity}, 94, 0.75)`;
  });

  charts['nhb'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Capacity (\'000 MT)',
          data: capacities,
          backgroundColor: bgColors,
          borderColor: bgColors.map(c => c.replace('0.75', '1')),
          borderWidth: 1,
          borderRadius: 5,
          yAxisID: 'y',
        },
        {
          label: 'No. of Units',
          data: units,
          type: 'line',
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245,158,11,0.15)',
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#f59e0b',
          tension: 0.3,
          yAxisID: 'y2',
        }
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { labels: { color: '#e2e8f0', font: { family: 'Inter', size: 11 } } },
        title: {
          display: true,
          text: '🏛️ Official NHB Data — State-wise Cold Storage Capacity (Nov 2023)',
          color: '#f8fafc',
          font: { size: 12, family: 'Inter', weight: '600' },
        },
        tooltip: {
          callbacks: {
            afterBody: (items) => {
              const idx = items[0].dataIndex;
              return [`Units: ${units[idx].toLocaleString('en-IN')}`, `Capacity: ${(capacities[idx] * 1000).toLocaleString('en-IN')} MT`];
            }
          }
        }
      },
      scales: {
        x: {
          ticks: { color: '#94a3b8', maxRotation: 40, font: { size: 9 } },
          grid: { color: 'rgba(148,163,184,0.1)' },
        },
        y: {
          position: 'left',
          ticks: { color: '#94a3b8', font: { size: 10 } },
          grid: { color: 'rgba(148,163,184,0.1)' },
          title: { display: true, text: "Capacity ('000 MT)", color: '#94a3b8', font: { size: 10 } },
        },
        y2: {
          position: 'right',
          ticks: { color: '#f59e0b', font: { size: 10 } },
          grid: { drawOnChartArea: false },
          title: { display: true, text: 'No. of Units', color: '#f59e0b', font: { size: 10 } },
        },
      },
    },
  });

  // Render source badge
  const badge = document.getElementById('nhb-source-badge');
  if (badge && window.NHB_NATIONAL_TOTAL) {
    const t = window.NHB_NATIONAL_TOTAL;
    badge.innerHTML = `
      <span style="color:var(--accent-green-l);">✓ Real Data</span> &nbsp;·&nbsp;
      Source: <a href="${t.sourceUrl}" target="_blank" rel="noopener" style="color:var(--accent-blue);text-decoration:underline;">NHB — ICAP</a>
      &nbsp;·&nbsp; As of: ${t.dataAsOf}
      &nbsp;·&nbsp; National Total: <strong>${t.totalUnits.toLocaleString('en-IN')} units</strong>,
      <strong>${(t.totalCapacityMT / 1000000).toFixed(2)}M MT</strong>
    `;
  }
}

// ─────────────────────────────────────────────
// Update renderDashboard to include NHB chart
// ─────────────────────────────────────────────
const _origRenderDashboard = renderDashboard;
function renderDashboard() {
  const stats = DB.getDashboardStats();
  updateKPIs(stats);
  renderUtilizationChart(stats);
  renderCropChart(stats);
  renderBookingsChart(stats);
  renderMarketDemandChart(stats);
  renderSpoilageRiskChart(stats);
  renderRecentBookings(stats);
  renderStorageManagementTable();
  renderNHBChart();
}

window.Dashboard = {
  render: renderDashboard,
  updateKPIs,
  renderStorageManagementTable,
  renderNHBChart,
};

