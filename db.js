/**
 * db.js — localStorage Database Layer
 * Handles all persistent data: storages, bookings, farmers
 */

const DB_KEYS = {
  STORAGES: 'ks_storages',
  BOOKINGS: 'ks_bookings',
  FARMERS:  'ks_farmers',
  LAST_OPT: 'ks_last_optimization',
};

// ─────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────
function initDB() {
  const initialBookings = [
    {
      id: 'BK1724458000000',
      timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
      cropId: 'tomato',
      cropName: 'Tomato',
      quantity: 4500,
      storageId: 'CS001',
      storageName: 'Krishna Agro Cold Storage',
      farmerState: 'Andhra Pradesh',
      farmerDistrict: 'Krishna',
      farmerName: 'Ramesh Kumar',
      bookingDate: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0],
      durationDays: 30,
      totalCost: 15600,
      status: 'confirmed'
    },
    {
      id: 'BK1724458100000',
      timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
      cropId: 'potato',
      cropName: 'Potato',
      quantity: 12000,
      storageId: 'CS015',
      storageName: 'Mumbai APMC Cold Storage',
      farmerState: 'Maharashtra',
      farmerDistrict: 'Mumbai City',
      farmerName: 'Vijay Patil',
      bookingDate: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString().split('T')[0],
      durationDays: 180,
      totalCost: 48500,
      status: 'confirmed'
    },
    {
      id: 'BK1724458200000',
      timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      cropId: 'onion',
      cropName: 'Onion',
      quantity: 8500,
      storageId: 'CS017',
      storageName: 'Nashik Onion Cold Hub',
      farmerState: 'Maharashtra',
      farmerDistrict: 'Nashik',
      farmerName: 'Sanjay Shinde',
      bookingDate: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString().split('T')[0],
      durationDays: 150,
      totalCost: 22000,
      status: 'confirmed'
    },
    {
      id: 'BK1724458300000',
      timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
      cropId: 'chilli',
      cropName: 'Chilies',
      quantity: 3500,
      storageId: 'CS003',
      storageName: 'Guntur Chilli Cold Store',
      farmerState: 'Andhra Pradesh',
      farmerDistrict: 'Guntur',
      farmerName: 'K. Rao',
      bookingDate: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString().split('T')[0],
      durationDays: 60,
      totalCost: 11000,
      status: 'confirmed'
    },
    {
      id: 'BK1724458400000',
      timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
      cropId: 'apple',
      cropName: 'Apple',
      quantity: 6000,
      storageId: 'CS010',
      storageName: 'Bengaluru Agro Cold Hub',
      farmerState: 'Karnataka',
      farmerDistrict: 'Bengaluru Urban',
      farmerName: 'M. Gowda',
      bookingDate: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString().split('T')[0],
      durationDays: 180,
      totalCost: 29000,
      status: 'confirmed'
    }
  ];

  const initialFarmers = [
    { id: 'F1', name: 'Ramesh Kumar', state: 'Andhra Pradesh', district: 'Krishna', registeredAt: new Date().toISOString() },
    { id: 'F2', name: 'Vijay Patil', state: 'Maharashtra', district: 'Mumbai City', registeredAt: new Date().toISOString() },
    { id: 'F3', name: 'Sanjay Shinde', state: 'Maharashtra', district: 'Nashik', registeredAt: new Date().toISOString() },
    { id: 'F4', name: 'K. Rao', state: 'Andhra Pradesh', district: 'Guntur', registeredAt: new Date().toISOString() },
    { id: 'F5', name: 'M. Gowda', state: 'Karnataka', district: 'Bengaluru Urban', registeredAt: new Date().toISOString() }
  ];

  if (!localStorage.getItem(DB_KEYS.STORAGES)) {
    const storages = JSON.parse(JSON.stringify(window.COLD_STORAGES_INITIAL));
    initialBookings.forEach(b => {
      const idx = storages.findIndex(s => s.id === b.storageId);
      if (idx !== -1) {
        storages[idx].availableCapacity = Math.max(0, storages[idx].availableCapacity - b.quantity);
      }
    });
    localStorage.setItem(DB_KEYS.STORAGES, JSON.stringify(storages));
  }
  if (!localStorage.getItem(DB_KEYS.BOOKINGS)) {
    localStorage.setItem(DB_KEYS.BOOKINGS, JSON.stringify(initialBookings));
  }
  if (!localStorage.getItem(DB_KEYS.FARMERS)) {
    localStorage.setItem(DB_KEYS.FARMERS, JSON.stringify(initialFarmers));
  }
}

// ─────────────────────────────────────────────
// RESET (for dev/testing)
// ─────────────────────────────────────────────
function resetDB() {
  localStorage.removeItem(DB_KEYS.STORAGES);
  localStorage.removeItem(DB_KEYS.BOOKINGS);
  localStorage.removeItem(DB_KEYS.FARMERS);
  localStorage.removeItem(DB_KEYS.LAST_OPT);
  initDB();
}

// ─────────────────────────────────────────────
// STORAGES
// ─────────────────────────────────────────────
function getStorages() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEYS.STORAGES)) || [];
  } catch { return []; }
}

function getStorageById(id) {
  return getStorages().find(s => s.id === id) || null;
}

function updateStorageCapacity(storageId, quantity) {
  const storages = getStorages();
  const idx = storages.findIndex(s => s.id === storageId);
  if (idx === -1) return { success: false, message: 'Storage not found' };

  const storage = storages[idx];
  if (storage.availableCapacity < quantity) {
    return { success: false, message: 'Insufficient capacity' };
  }

  const previousCapacity = storage.availableCapacity;
  storages[idx].availableCapacity -= quantity;
  localStorage.setItem(DB_KEYS.STORAGES, JSON.stringify(storages));
  return { success: true, previousCapacity, newCapacity: storages[idx].availableCapacity };
}

function getSuitableStorages(cropId, quantityKg, farmerLat, farmerLng) {
  const storages = getStorages();
  return storages
    .filter(s => {
      const hasCapacity = s.availableCapacity >= quantityKg;
      const cropOk = s.cropsCompatible.includes(cropId) ||
                     s.cropsCompatible.includes('vegetables') ||
                     s.cropsCompatible.includes('fruits');
      return hasCapacity && cropOk;
    })
    .map(s => {
      const dist = haversineDistance(farmerLat, farmerLng, s.lat, s.lng);
      const transportCost = dist * s.transportCostPerKmKg * quantityKg;
      const crop = (window.CROPS || []).find(c => c.id === cropId);
      const durationDays = crop ? crop.durationDays : 30;
      const storageCost = s.storageCostPerKg * quantityKg * Math.min(durationDays / 30, 6);
      const totalCost = transportCost + storageCost;
      return {
        ...s,
        distance: Math.round(dist * 10) / 10,
        transportCost: Math.round(transportCost),
        storageCostTotal: Math.round(storageCost),
        totalCost: Math.round(totalCost),
        durationDays,
      };
    })
    .sort((a, b) => a.distance - b.distance);
}

// ─────────────────────────────────────────────
// BOOKINGS
// ─────────────────────────────────────────────
function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEYS.BOOKINGS)) || [];
  } catch { return []; }
}

function saveBooking(booking) {
  // First check capacity
  const checkResult = updateStorageCapacity(booking.storageId, booking.quantity);
  if (!checkResult.success) {
    return { success: false, message: checkResult.message };
  }

  const bookings = getBookings();
  const newBooking = {
    ...booking,
    id: 'BK' + Date.now(),
    timestamp: new Date().toISOString(),
    status: 'confirmed',
    previousStorageCapacity: checkResult.previousCapacity,
    newStorageCapacity: checkResult.newCapacity,
  };
  bookings.push(newBooking);
  localStorage.setItem(DB_KEYS.BOOKINGS, JSON.stringify(bookings));

  // Register farmer if not existing
  registerFarmer(booking.farmerName || 'Farmer', booking.farmerState, booking.farmerDistrict);

  // Save last optimization result
  localStorage.setItem(DB_KEYS.LAST_OPT, JSON.stringify({
    booking: newBooking,
    timestamp: new Date().toISOString(),
  }));

  return { success: true, booking: newBooking };
}

// ─────────────────────────────────────────────
// FARMERS
// ─────────────────────────────────────────────
function getFarmers() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEYS.FARMERS)) || [];
  } catch { return []; }
}

function registerFarmer(name, state, district) {
  const farmers = getFarmers();
  // Avoid duplicates by name+district
  const exists = farmers.find(f => f.name === name && f.district === district);
  if (!exists) {
    farmers.push({
      id: 'F' + Date.now(),
      name,
      state,
      district,
      registeredAt: new Date().toISOString(),
    });
    localStorage.setItem(DB_KEYS.FARMERS, JSON.stringify(farmers));
  }
}

// ─────────────────────────────────────────────
// DASHBOARD AGGREGATES
// ─────────────────────────────────────────────
function getDashboardStats() {
  const storages = getStorages();
  const bookings = getBookings();
  const farmers = getFarmers();

  const totalCapacity = storages.reduce((sum, s) => sum + s.totalCapacity, 0);
  const availableCapacity = storages.reduce((sum, s) => sum + s.availableCapacity, 0);
  const bookedCapacity = totalCapacity - availableCapacity;

  // State-wise utilization
  const stateStats = {};
  storages.forEach(s => {
    if (!stateStats[s.state]) stateStats[s.state] = { total: 0, available: 0, booked: 0 };
    stateStats[s.state].total += s.totalCapacity;
    stateStats[s.state].available += s.availableCapacity;
    stateStats[s.state].booked += (s.totalCapacity - s.availableCapacity);
  });

  // Crop distribution from bookings
  const cropStats = {};
  bookings.forEach(b => {
    cropStats[b.cropName] = (cropStats[b.cropName] || 0) + b.quantity;
  });

  // Bookings by date
  const bookingsByDate = {};
  bookings.forEach(b => {
    const date = b.timestamp.split('T')[0];
    bookingsByDate[date] = (bookingsByDate[date] || 0) + 1;
  });

  return {
    totalStorages: storages.length,
    totalCapacityTons: Math.round(totalCapacity / 1000),
    availableCapacityTons: Math.round(availableCapacity / 1000),
    bookedCapacityTons: Math.round(bookedCapacity / 1000),
    totalFarmers: farmers.length,
    totalBookings: bookings.length,
    utilizationPct: totalCapacity > 0 ? Math.round((bookedCapacity / totalCapacity) * 100) : 0,
    stateStats,
    cropStats,
    bookingsByDate,
    recentBookings: bookings.slice(-10).reverse(),
  };
}

// ─────────────────────────────────────────────
// UTILITY: Haversine Distance
// ─────────────────────────────────────────────
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────
window.DB = {
  init: initDB,
  reset: resetDB,
  getStorages,
  getStorageById,
  updateStorageCapacity,
  getSuitableStorages,
  getBookings,
  saveBooking,
  getFarmers,
  registerFarmer,
  getDashboardStats,
  haversineDistance,
};
