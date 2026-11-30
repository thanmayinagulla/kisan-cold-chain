// Test crops dataset and category completeness
const fs = require('fs');

global.window = global;
const dataCode = fs.readFileSync('./data.js', 'utf8');
eval(dataCode);

console.log('Total CROPS in data.js:', CROPS.length);

const vegetables = CROPS.filter(c => c.category === 'vegetables');
const fruits = CROPS.filter(c => c.category === 'fruits');
const grains = CROPS.filter(c => c.category === 'grains');
const spices = CROPS.filter(c => c.category === 'spices');

console.log(`Vegetables (${vegetables.length}):`, vegetables.map(c => c.name).join(', '));
console.log(`Fruits (${fruits.length}):`, fruits.map(c => c.name).join(', '));
console.log(`Grains & Millets (${grains.length}):`, grains.map(c => c.name).join(', '));
console.log(`Spices & Cash Crops (${spices.length}):`, spices.map(c => c.name).join(', '));

if (CROPS.length === 59 && vegetables.length === 15 && fruits.length === 15 && grains.length === 13 && spices.length === 16) {
  console.log('✅ ALL 59 CROPS AND CATEGORIES ARE 100% COMPLETE & VERIFIED!');
} else {
  console.error('❌ CROP COUNT MISMATCH:', { total: CROPS.length, veg: vegetables.length, fruit: fruits.length, grains: grains.length, spices: spices.length });
  process.exit(1);
}

// Load i18n.js
const i18nCode = fs.readFileSync('./i18n.js', 'utf8');
global.window = global;
global.document = { documentElement: { lang: 'en' }, querySelectorAll: () => [], getElementById: () => null };
global.localStorage = {
  _store: {},
  getItem(k) { return this._store[k] || null; },
  setItem(k, v) { this._store[k] = v; }
};
eval(i18nCode);

console.log('Languages count:', LANGUAGES.length);
['en', 'hi', 'te', 'ta', 'kn', 'ml', 'mr', 'gu', 'bn', 'pa', 'or', 'as', 'ur', 'ne'].forEach(l => {
  setLanguage(l);
  console.log(`Language [${l}] -> app_name: "${t('app_name')}", nav_find: "${t('nav_find')}", crop_potato: "${t('crop_potato')}"`);
});

// Test persistence
setLanguage('te');
if (localStorage.getItem('kisansheetl_lang') === 'te') {
  console.log('✅ LocalStorage language persistence verified!');
} else {
  console.error('❌ LocalStorage persistence failed');
  process.exit(1);
}
