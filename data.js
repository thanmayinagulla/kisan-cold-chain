/**
 * data.js — Master Dataset for Smart Crop-to-Cold-Storage Platform
 * NOTE: Cold storage data is SIMULATED/DEMO DATA for demonstration purposes.
 * In production, replace with verified government/NHM cold storage registry data.
 */

// ─────────────────────────────────────────────
// CROP DATA
// ─────────────────────────────────────────────
const CROPS = [
  // ── Vegetables (15) ──
  { id: 'potato',       name: 'Potato',          category: 'vegetables', minTemp: 2,  maxTemp: 4,  spoilageBase: 0.20, durationDays: 180, basePricePerKg: 16 },
  { id: 'tomato',       name: 'Tomato',          category: 'vegetables', minTemp: 8,  maxTemp: 12, spoilageBase: 0.75, durationDays: 30,  basePricePerKg: 22 },
  { id: 'onion',        name: 'Onion',           category: 'vegetables', minTemp: 0,  maxTemp: 4,  spoilageBase: 0.25, durationDays: 150, basePricePerKg: 20 },
  { id: 'carrot',       name: 'Carrot',          category: 'vegetables', minTemp: 0,  maxTemp: 1,  spoilageBase: 0.45, durationDays: 45,  basePricePerKg: 25 },
  { id: 'cabbage',      name: 'Cabbage',         category: 'vegetables', minTemp: 0,  maxTemp: 2,  spoilageBase: 0.50, durationDays: 30,  basePricePerKg: 15 },
  { id: 'cauliflower',  name: 'Cauliflower',     category: 'vegetables', minTemp: 0,  maxTemp: 4,  spoilageBase: 0.65, durationDays: 28,  basePricePerKg: 28 },
  { id: 'brinjal',      name: 'Brinjal',         category: 'vegetables', minTemp: 8,  maxTemp: 12, spoilageBase: 0.65, durationDays: 14,  basePricePerKg: 25 },
  { id: 'okra',         name: 'Okra',            category: 'vegetables', minTemp: 7,  maxTemp: 10, spoilageBase: 0.70, durationDays: 10,  basePricePerKg: 35 },
  { id: 'green_peas',   name: 'Green Peas',      category: 'vegetables', minTemp: 0,  maxTemp: 2,  spoilageBase: 0.55, durationDays: 21,  basePricePerKg: 45 },
  { id: 'spinach',      name: 'Spinach',         category: 'vegetables', minTemp: 0,  maxTemp: 4,  spoilageBase: 0.85, durationDays: 7,   basePricePerKg: 20 },
  { id: 'capsicum',     name: 'Capsicum',        category: 'vegetables', minTemp: 7,  maxTemp: 10, spoilageBase: 0.50, durationDays: 21,  basePricePerKg: 50 },
  { id: 'cucumber',     name: 'Cucumber',        category: 'vegetables', minTemp: 10, maxTemp: 13, spoilageBase: 0.60, durationDays: 14,  basePricePerKg: 22 },
  { id: 'bitter_gourd', name: 'Bitter Gourd',    category: 'vegetables', minTemp: 10, maxTemp: 13, spoilageBase: 0.60, durationDays: 14,  basePricePerKg: 30 },
  { id: 'bottle_gourd', name: 'Bottle Gourd',    category: 'vegetables', minTemp: 10, maxTemp: 13, spoilageBase: 0.55, durationDays: 21,  basePricePerKg: 20 },
  { id: 'pumpkin',      name: 'Pumpkin',         category: 'vegetables', minTemp: 10, maxTemp: 13, spoilageBase: 0.30, durationDays: 90,  basePricePerKg: 18 },

  // ── Fruits (15) ──
  { id: 'apple',        name: 'Apple',           category: 'fruits',     minTemp: 0,  maxTemp: 4,  spoilageBase: 0.30, durationDays: 180, basePricePerKg: 110 },
  { id: 'banana',       name: 'Banana',          category: 'fruits',     minTemp: 13, maxTemp: 15, spoilageBase: 0.85, durationDays: 14,  basePricePerKg: 25 },
  { id: 'mango',        name: 'Mango',           category: 'fruits',     minTemp: 8,  maxTemp: 13, spoilageBase: 0.80, durationDays: 21,  basePricePerKg: 75 },
  { id: 'orange',       name: 'Orange',          category: 'fruits',     minTemp: 3,  maxTemp: 8,  spoilageBase: 0.40, durationDays: 60,  basePricePerKg: 45 },
  { id: 'grapes',       name: 'Grapes',          category: 'fruits',     minTemp: 0,  maxTemp: 2,  spoilageBase: 0.60, durationDays: 60,  basePricePerKg: 80 },
  { id: 'pomegranate',  name: 'Pomegranate',     category: 'fruits',     minTemp: 5,  maxTemp: 8,  spoilageBase: 0.35, durationDays: 60,  basePricePerKg: 95 },
  { id: 'papaya',       name: 'Papaya',          category: 'fruits',     minTemp: 10, maxTemp: 13, spoilageBase: 0.70, durationDays: 14,  basePricePerKg: 30 },
  { id: 'guava',        name: 'Guava',           category: 'fruits',     minTemp: 8,  maxTemp: 10, spoilageBase: 0.60, durationDays: 15,  basePricePerKg: 40 },
  { id: 'watermelon',   name: 'Watermelon',      category: 'fruits',     minTemp: 10, maxTemp: 15, spoilageBase: 0.50, durationDays: 21,  basePricePerKg: 18 },
  { id: 'muskmelon',    name: 'Muskmelon',       category: 'fruits',     minTemp: 10, maxTemp: 15, spoilageBase: 0.55, durationDays: 15,  basePricePerKg: 25 },
  { id: 'pineapple',    name: 'Pineapple',       category: 'fruits',     minTemp: 7,  maxTemp: 10, spoilageBase: 0.50, durationDays: 21,  basePricePerKg: 50 },
  { id: 'strawberry',   name: 'Strawberry',      category: 'fruits',     minTemp: 0,  maxTemp: 2,  spoilageBase: 0.90, durationDays: 7,   basePricePerKg: 180 },
  { id: 'sapota',       name: 'Sapota (Chiku)',  category: 'fruits',     minTemp: 12, maxTemp: 15, spoilageBase: 0.70, durationDays: 14,  basePricePerKg: 35 },
  { id: 'litchi',       name: 'Litchi',          category: 'fruits',     minTemp: 2,  maxTemp: 5,  spoilageBase: 0.80, durationDays: 14,  basePricePerKg: 110 },
  { id: 'jackfruit',    name: 'Jackfruit',       category: 'fruits',     minTemp: 11, maxTemp: 13, spoilageBase: 0.65, durationDays: 14,  basePricePerKg: 30 },

  // ── Grains & Millets (13) ──
  { id: 'rice',             name: 'Rice',              category: 'grains', minTemp: 10, maxTemp: 15, spoilageBase: 0.15, durationDays: 365, basePricePerKg: 32 },
  { id: 'wheat',            name: 'Wheat',             category: 'grains', minTemp: 5,  maxTemp: 15, spoilageBase: 0.10, durationDays: 365, basePricePerKg: 26 },
  { id: 'maize',            name: 'Maize',             category: 'grains', minTemp: 5,  maxTemp: 10, spoilageBase: 0.20, durationDays: 180, basePricePerKg: 18 },
  { id: 'sorghum',          name: 'Sorghum (Jowar)',   category: 'grains', minTemp: 5,  maxTemp: 15, spoilageBase: 0.12, durationDays: 365, basePricePerKg: 28 },
  { id: 'pearl_millet',     name: 'Pearl Millet (Bajra)',category: 'grains',minTemp: 5, maxTemp: 15, spoilageBase: 0.12, durationDays: 365, basePricePerKg: 24 },
  { id: 'finger_millet',    name: 'Finger Millet (Ragi)',category: 'grains',minTemp: 5, maxTemp: 15, spoilageBase: 0.10, durationDays: 365, basePricePerKg: 35 },
  { id: 'barley',           name: 'Barley',            category: 'grains', minTemp: 5,  maxTemp: 15, spoilageBase: 0.12, durationDays: 365, basePricePerKg: 20 },
  { id: 'oats',             name: 'Oats',              category: 'grains', minTemp: 5,  maxTemp: 15, spoilageBase: 0.10, durationDays: 365, basePricePerKg: 45 },
  { id: 'foxtail_millet',   name: 'Foxtail Millet (Kangni)',category: 'grains',minTemp: 5,maxTemp: 15,spoilageBase: 0.10, durationDays: 365, basePricePerKg: 50 },
  { id: 'little_millet',    name: 'Little Millet (Kutki)',category: 'grains',minTemp: 5, maxTemp: 15,spoilageBase: 0.10, durationDays: 365, basePricePerKg: 55 },
  { id: 'kodo_millet',      name: 'Kodo Millet (Kodra)',category: 'grains',minTemp: 5, maxTemp: 15,  spoilageBase: 0.10, durationDays: 365, basePricePerKg: 60 },
  { id: 'barnyard_millet',  name: 'Barnyard Millet (Sanwa)',category: 'grains',minTemp: 5,maxTemp: 15,spoilageBase: 0.10, durationDays: 365, basePricePerKg: 65 },
  { id: 'proso_millet',     name: 'Proso Millet (Chena)',category: 'grains',minTemp: 5, maxTemp: 15,  spoilageBase: 0.10, durationDays: 365, basePricePerKg: 55 },

  // ── Spices & Cash Crops (16) ──
  { id: 'chilli',       name: 'Chilli',          category: 'spices', minTemp: 7,  maxTemp: 10, spoilageBase: 0.40, durationDays: 60,  basePricePerKg: 140 },
  { id: 'turmeric',     name: 'Turmeric',        category: 'spices', minTemp: 10, maxTemp: 15, spoilageBase: 0.15, durationDays: 270, basePricePerKg: 90 },
  { id: 'ginger',       name: 'Ginger',          category: 'spices', minTemp: 12, maxTemp: 14, spoilageBase: 0.25, durationDays: 120, basePricePerKg: 120 },
  { id: 'garlic',       name: 'Garlic',          category: 'spices', minTemp: 0,  maxTemp: 2,  spoilageBase: 0.20, durationDays: 240, basePricePerKg: 80 },
  { id: 'pepper',       name: 'Black Pepper',    category: 'spices', minTemp: 10, maxTemp: 15, spoilageBase: 0.05, durationDays: 365, basePricePerKg: 500 },
  { id: 'cardamom',     name: 'Cardamom',        category: 'spices', minTemp: 10, maxTemp: 13, spoilageBase: 0.08, durationDays: 365, basePricePerKg: 1200 },
  { id: 'coriander',    name: 'Coriander',       category: 'spices', minTemp: 5,  maxTemp: 10, spoilageBase: 0.30, durationDays: 90,  basePricePerKg: 75 },
  { id: 'cumin',        name: 'Cumin',           category: 'spices', minTemp: 5,  maxTemp: 10, spoilageBase: 0.10, durationDays: 365, basePricePerKg: 250 },
  { id: 'groundnut',    name: 'Groundnut',       category: 'spices', minTemp: 5,  maxTemp: 15, spoilageBase: 0.15, durationDays: 180, basePricePerKg: 70 },
  { id: 'cotton',       name: 'Cotton',          category: 'spices', minTemp: 10, maxTemp: 20, spoilageBase: 0.05, durationDays: 365, basePricePerKg: 60 },
  { id: 'sugarcane',    name: 'Sugarcane',       category: 'spices', minTemp: 10, maxTemp: 20, spoilageBase: 0.70, durationDays: 7,   basePricePerKg: 3.5 },
  { id: 'tobacco',      name: 'Tobacco',         category: 'spices', minTemp: 15, maxTemp: 22, spoilageBase: 0.08, durationDays: 365, basePricePerKg: 130 },
  { id: 'coconut',      name: 'Coconut',         category: 'spices', minTemp: 15, maxTemp: 20, spoilageBase: 0.10, durationDays: 120, basePricePerKg: 30 },
  { id: 'arecanut',     name: 'Arecanut (Supari)',category: 'spices',minTemp: 15, maxTemp: 20, spoilageBase: 0.08, durationDays: 365, basePricePerKg: 350 },
  { id: 'sesame',       name: 'Sesame',          category: 'spices', minTemp: 10, maxTemp: 18, spoilageBase: 0.08, durationDays: 365, basePricePerKg: 140 },
  { id: 'sunflower',    name: 'Sunflower Seeds', category: 'spices', minTemp: 10, maxTemp: 18, spoilageBase: 0.10, durationDays: 365, basePricePerKg: 55 },
];

// ─────────────────────────────────────────────
// INDIAN STATES & UNION TERRITORIES WITH DISTRICTS
// ─────────────────────────────────────────────
const STATES_DISTRICTS = {
  "Andhra Pradesh": {
    lat: 15.9129, lng: 79.7400,
    districts: ["Anantapur","Chittoor","East Godavari","Guntur","Krishna","Kurnool","Nellore","Prakasam","Srikakulam","Visakhapatnam","Vizianagaram","West Godavari","Kadapa","Alluri Sitharama Raju","Anakapalli","Bapatla","Eluru","Kakinada","Konaseema","Manyam","NTR","Palnadu","Sri Sathya Sai","Tirupati"]
  },
  "Telangana": {
    lat: 18.1124, lng: 79.0193,
    districts: ["Adilabad","Bhadradri Kothagudem","Hyderabad","Jagtial","Jangaon","Jayashankar Bhupalpally","Jogulamba Gadwal","Kamareddy","Karimnagar","Khammam","Kumuram Bheem","Mahabubabad","Mahabubnagar","Mancherial","Medak","Medchal-Malkajgiri","Mulugu","Nagarkurnool","Nalgonda","Narayanpet","Nirmal","Nizamabad","Peddapalli","Rajanna Sircilla","Rangareddy","Sangareddy","Siddipet","Suryapet","Vikarabad","Wanaparthy","Warangal Rural","Warangal Urban","Yadadri Bhuvanagiri"]
  },
  "Tamil Nadu": {
    lat: 11.1271, lng: 78.6569,
    districts: ["Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri","Dindigul","Erode","Kallakurichi","Kancheepuram","Kanyakumari","Karur","Krishnagiri","Madurai","Mayiladuthurai","Nagapattinam","Namakkal","Nilgiris","Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem","Sivaganga","Tenkasi","Thanjavur","Theni","Thoothukudi","Tiruchirappalli","Tirunelveli","Tirupathur","Tiruppur","Tiruvallur","Tiruvannamalai","Tiruvarur","Vellore","Viluppuram","Virudhunagar"]
  },
  "Karnataka": {
    lat: 15.3173, lng: 75.7139,
    districts: ["Bagalkot","Ballari","Belagavi","Bengaluru Rural","Bengaluru Urban","Bidar","Chamarajanagar","Chikkaballapur","Chikkamagaluru","Chitradurga","Dakshina Kannada","Davanagere","Dharwad","Gadag","Hassan","Haveri","Kalaburagi","Kodagu","Kolar","Koppal","Mandya","Mysuru","Raichur","Ramanagara","Shivamogga","Tumakuru","Udupi","Uttara Kannada","Vijayapura","Yadgir"]
  },
  "Kerala": {
    lat: 10.8505, lng: 76.2711,
    districts: ["Alappuzha","Ernakulam","Idukki","Kannur","Kasaragod","Kollam","Kottayam","Kozhikode","Malappuram","Palakkad","Pathanamthitta","Thiruvananthapuram","Thrissur","Wayanad"]
  },
  "Maharashtra": {
    lat: 19.7515, lng: 75.7139,
    districts: ["Ahmednagar","Akola","Amravati","Aurangabad","Beed","Bhandara","Buldhana","Chandrapur","Dhule","Gadchiroli","Gondia","Hingoli","Jalgaon","Jalna","Kolhapur","Latur","Mumbai City","Mumbai Suburban","Nagpur","Nanded","Nandurbar","Nashik","Osmanabad","Palghar","Parbhani","Pune","Raigad","Ratnagiri","Sangli","Satara","Sindhudurg","Solapur","Thane","Wardha","Washim","Yavatmal"]
  },
  "Gujarat": {
    lat: 22.2587, lng: 71.1924,
    districts: ["Ahmedabad","Amreli","Anand","Aravalli","Banaskantha","Bharuch","Bhavnagar","Botad","Chhota Udaipur","Dahod","Dang","Devbhoomi Dwarka","Gandhinagar","Gir Somnath","Jamnagar","Junagadh","Kheda","Kutch","Mahisagar","Mehsana","Morbi","Narmada","Navsari","Panchmahal","Patan","Porbandar","Rajkot","Sabarkantha","Surat","Surendranagar","Tapi","Vadodara","Valsad"]
  },
  "Rajasthan": {
    lat: 27.0238, lng: 74.2179,
    districts: ["Ajmer","Alwar","Banswara","Baran","Barmer","Bharatpur","Bhilwara","Bikaner","Bundi","Chittorgarh","Churu","Dausa","Dholpur","Dungarpur","Hanumangarh","Jaipur","Jaisalmer","Jalore","Jhalawar","Jhunjhunu","Jodhpur","Karauli","Kota","Nagaur","Pali","Pratapgarh","Rajsamand","Sawai Madhopur","Sikar","Sirohi","Sri Ganganagar","Tonk","Udaipur"]
  },
  "Madhya Pradesh": {
    lat: 22.9734, lng: 78.6569,
    districts: ["Agar Malwa","Alirajpur","Anuppur","Ashoknagar","Balaghat","Barwani","Betul","Bhind","Bhopal","Burhanpur","Chhatarpur","Chhindwara","Damoh","Datia","Dewas","Dhar","Dindori","Guna","Gwalior","Harda","Hoshangabad","Indore","Jabalpur","Jhabua","Katni","Khandwa","Khargone","Mandla","Mandsaur","Morena","Narsinghpur","Neemuch","Niwari","Panna","Raisen","Rajgarh","Ratlam","Rewa","Sagar","Satna","Sehore","Seoni","Shahdol","Shajapur","Sheopur","Shivpuri","Sidhi","Singrauli","Tikamgarh","Ujjain","Umaria","Vidisha"]
  },
  "Uttar Pradesh": {
    lat: 26.8467, lng: 80.9462,
    districts: ["Agra","Aligarh","Ambedkar Nagar","Amethi","Amroha","Auraiya","Ayodhya","Azamgarh","Baghpat","Bahraich","Ballia","Balrampur","Banda","Barabanki","Bareilly","Basti","Bhadohi","Bijnor","Budaun","Bulandshahr","Chandauli","Chitrakoot","Deoria","Etah","Etawah","Farrukhabad","Fatehpur","Firozabad","Gautam Buddha Nagar","Ghaziabad","Ghazipur","Gonda","Gorakhpur","Hamirpur","Hapur","Hardoi","Hathras","Jalaun","Jaunpur","Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj","Kaushambi","Lakhimpur Kheri","Lalitpur","Lucknow","Maharajganj","Mahoba","Mainpuri","Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit","Pratapgarh","Prayagraj","Rae Bareli","Rampur","Saharanpur","Sambhal","Sant Kabir Nagar","Shahjahanpur","Shamli","Shravasti","Siddharthnagar","Sitapur","Sonbhadra","Sultanpur","Unnao","Varanasi"]
  },
  "Bihar": {
    lat: 25.0961, lng: 85.3131,
    districts: ["Araria","Arwal","Aurangabad","Banka","Begusarai","Bhagalpur","Bhojpur","Buxar","Darbhanga","East Champaran","Gaya","Gopalganj","Jamui","Jehanabad","Kaimur","Katihar","Khagaria","Kishanganj","Lakhisarai","Madhepura","Madhubani","Munger","Muzaffarpur","Nalanda","Nawada","Patna","Purnia","Rohtas","Saharsa","Samastipur","Saran","Sheikhpura","Sheohar","Sitamarhi","Siwan","Supaul","Vaishali","West Champaran"]
  },
  "West Bengal": {
    lat: 22.9868, lng: 87.8550,
    districts: ["Alipurduar","Bankura","Birbhum","Cooch Behar","Dakshin Dinajpur","Darjeeling","Hooghly","Howrah","Jalpaiguri","Jhargram","Kalimpong","Kolkata","Malda","Murshidabad","Nadia","North 24 Parganas","Paschim Bardhaman","Paschim Medinipur","Purba Bardhaman","Purba Medinipur","Purulia","South 24 Parganas","Uttar Dinajpur"]
  },
  "Odisha": {
    lat: 20.9517, lng: 85.0985,
    districts: ["Angul","Balangir","Balasore","Bargarh","Bhadrak","Boudh","Cuttack","Deogarh","Dhenkanal","Gajapati","Ganjam","Jagatsinghpur","Jajpur","Jharsuguda","Kalahandi","Kandhamal","Kendrapara","Kendujhar","Khordha","Koraput","Malkangiri","Mayurbhanj","Nabarangpur","Nayagarh","Nuapada","Puri","Rayagada","Sambalpur","Subarnapur","Sundargarh"]
  },
  "Punjab": {
    lat: 31.1471, lng: 75.3412,
    districts: ["Amritsar","Barnala","Bathinda","Faridkot","Fatehgarh Sahib","Fazilka","Ferozepur","Gurdaspur","Hoshiarpur","Jalandhar","Kapurthala","Ludhiana","Malerkotla","Mansa","Moga","Mohali","Muktsar","Pathankot","Patiala","Rupnagar","Sangrur","Shaheed Bhagat Singh Nagar","Tarn Taran"]
  },
  "Haryana": {
    lat: 29.0588, lng: 76.0856,
    districts: ["Ambala","Bhiwani","Charkhi Dadri","Faridabad","Fatehabad","Gurugram","Hisar","Jhajjar","Jind","Kaithal","Karnal","Kurukshetra","Mahendragarh","Nuh","Palwal","Panchkula","Panipat","Rewari","Rohtak","Sirsa","Sonipat","Yamunanagar"]
  },
  "Himachal Pradesh": {
    lat: 31.1048, lng: 77.1734,
    districts: ["Bilaspur","Chamba","Hamirpur","Kangra","Kinnaur","Kullu","Lahaul and Spiti","Mandi","Shimla","Sirmaur","Solan","Una"]
  },
  "Uttarakhand": {
    lat: 30.0668, lng: 79.0193,
    districts: ["Almora","Bageshwar","Chamoli","Champawat","Dehradun","Haridwar","Nainital","Pauri Garhwal","Pithoragarh","Rudraprayag","Tehri Garhwal","Udham Singh Nagar","Uttarkashi"]
  },
  "Jharkhand": {
    lat: 23.6102, lng: 85.2799,
    districts: ["Bokaro","Chatra","Deoghar","Dhanbad","Dumka","East Singhbhum","Garhwa","Giridih","Godda","Gumla","Hazaribagh","Jamtara","Khunti","Koderma","Latehar","Lohardaga","Pakur","Palamu","Ramgarh","Ranchi","Sahebganj","Seraikela Kharsawan","Simdega","West Singhbhum"]
  },
  "Chhattisgarh": {
    lat: 21.2787, lng: 81.8661,
    districts: ["Balod","Baloda Bazar","Balrampur","Bastar","Bemetara","Bijapur","Bilaspur","Dantewada","Dhamtari","Durg","Gariaband","Gaurela-Pendra-Marwahi","Janjgir-Champa","Jashpur","Kabirdham","Kanker","Kondagaon","Korba","Koriya","Mahasamund","Mungeli","Narayanpur","Raigarh","Raipur","Rajnandgaon","Sukma","Surajpur","Surguja"]
  },
  "Assam": {
    lat: 26.2006, lng: 92.9376,
    districts: ["Bajali","Baksa","Barpeta","Biswanath","Bongaigaon","Cachar","Charaideo","Chirang","Darrang","Dhemaji","Dhubri","Dibrugarh","Dima Hasao","Goalpara","Golaghat","Hailakandi","Hojai","Jorhat","Kamrup","Kamrup Metropolitan","Karbi Anglong","Karimganj","Kokrajhar","Lakhimpur","Majuli","Morigaon","Nagaon","Nalbari","Sivasagar","Sonitpur","South Salmara-Mankachar","Tinsukia","Udalguri","West Karbi Anglong"]
  },
  "Arunachal Pradesh": {
    lat: 28.2180, lng: 94.7278,
    districts: ["Anjaw","Changlang","Dibang Valley","East Kameng","East Siang","Itanagar Capital Complex","Kamle","Kra Daadi","Kurung Kumey","Lepa Rada","Lohit","Longding","Lower Dibang Valley","Lower Siang","Lower Subansiri","Namsai","Pakke-Kessang","Papum Pare","Shi Yomi","Siang","Tawang","Tirap","Upper Dibang Valley","Upper Siang","Upper Subansiri","West Kameng","West Siang"]
  },
  "Manipur": {
    lat: 24.6637, lng: 93.9063,
    districts: ["Bishnupur","Chandel","Churachandpur","Imphal East","Imphal West","Jiribam","Kakching","Kamjong","Kangpokpi","Noney","Pherzawl","Senapati","Tamenglong","Tengnoupal","Thoubal","Ukhrul"]
  },
  "Meghalaya": {
    lat: 25.4670, lng: 91.3662,
    districts: ["East Garo Hills","East Jaintia Hills","East Khasi Hills","Eastern West Khasi Hills","North Garo Hills","Ri Bhoi","South Garo Hills","South West Garo Hills","South West Khasi Hills","West Garo Hills","West Jaintia Hills","West Khasi Hills"]
  },
  "Mizoram": {
    lat: 23.1645, lng: 92.9376,
    districts: ["Aizawl","Champhai","Hnahthial","Khawzawl","Kolasib","Lawngtlai","Lunglei","Mamit","Saiha","Saitual","Serchhip"]
  },
  "Nagaland": {
    lat: 26.1584, lng: 94.5624,
    districts: ["Chumoukedima","Dimapur","Kiphire","Kohima","Longleng","Mokokchung","Mon","Niuland","Noklak","Peren","Phek","Shamator","Tseminyu","Tuensang","Wokha","Zunheboto"]
  },
  "Tripura": {
    lat: 23.9408, lng: 91.9882,
    districts: ["Dhalai","Gomati","Khowai","North Tripura","Sepahijala","Sipahijala","South Tripura","Unakoti","West Tripura"]
  },
  "Goa": {
    lat: 15.2993, lng: 74.1240,
    districts: ["North Goa","South Goa"]
  },
  "Sikkim": {
    lat: 27.5330, lng: 88.5122,
    districts: ["East Sikkim","North Sikkim","Pakyong","Soreng","South Sikkim","West Sikkim"]
  },
  // Union Territories
  "Delhi": {
    lat: 28.7041, lng: 77.1025,
    districts: ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","North West Delhi","Shahdara","South Delhi","South East Delhi","South West Delhi","West Delhi"]
  },
  "Jammu and Kashmir": {
    lat: 33.7782, lng: 76.5762,
    districts: ["Anantnag","Bandipora","Baramulla","Budgam","Doda","Ganderbal","Jammu","Kathua","Kishtwar","Kulgam","Kupwara","Poonch","Pulwama","Rajouri","Ramban","Reasi","Samba","Shopian","Srinagar","Udhampur"]
  },
  "Ladakh": {
    lat: 34.2268, lng: 77.5619,
    districts: ["Kargil","Leh"]
  },
  "Chandigarh": {
    lat: 30.7333, lng: 76.7794,
    districts: ["Chandigarh"]
  },
  "Puducherry": {
    lat: 11.9416, lng: 79.8083,
    districts: ["Karaikal","Mahe","Puducherry","Yanam"]
  },
  "Andaman and Nicobar Islands": {
    lat: 11.7401, lng: 92.6586,
    districts: ["Nicobar","North and Middle Andaman","South Andaman"]
  },
  "Lakshadweep": {
    lat: 10.5667, lng: 72.6417,
    districts: ["Lakshadweep"]
  },
  "Dadra and Nagar Haveli and Daman and Diu": {
    lat: 20.1809, lng: 73.0169,
    districts: ["Dadra and Nagar Haveli","Daman","Diu"]
  }
};

// ─────────────────────────────────────────────
// COLD STORAGE DATASET (DEMO/SIMULATED DATA)
// ─────────────────────────────────────────────
const COLD_STORAGES_INITIAL = [
  // ── Andhra Pradesh ──
  { id:'CS001', name:'Krishna Agro Cold Storage', state:'Andhra Pradesh', district:'Krishna', lat:16.5062, lng:80.6480, totalCapacity:50000, availableCapacity:50000, storageCostPerKg:1.8, transportCostPerKmKg:0.003, cropsCompatible:['tomato','chilli','vegetables','fruits','onion','rice'], spoilageRiskFactor:0.30, supplyChainDelayDays:1, minTemp:2, maxTemp:12 },
  { id:'CS002', name:'Visakha Cold Chain Hub', state:'Andhra Pradesh', district:'Visakhapatnam', lat:17.6868, lng:83.2185, totalCapacity:80000, availableCapacity:80000, storageCostPerKg:2.0, transportCostPerKmKg:0.0025, cropsCompatible:['rice','fish','vegetables','fruits','banana','mango'], spoilageRiskFactor:0.25, supplyChainDelayDays:2, minTemp:0, maxTemp:15 },
  { id:'CS003', name:'Guntur Chilli Cold Store', state:'Andhra Pradesh', district:'Guntur', lat:16.2993, lng:80.4571, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:1.5, transportCostPerKmKg:0.0028, cropsCompatible:['chilli','tomato','onion','vegetables'], spoilageRiskFactor:0.28, supplyChainDelayDays:1, minTemp:5, maxTemp:12 },

  // ── Telangana ──
  { id:'CS004', name:'Hyderabad Modern Cold Store', state:'Telangana', district:'Hyderabad', lat:17.3850, lng:78.4867, totalCapacity:100000, availableCapacity:100000, storageCostPerKg:2.2, transportCostPerKmKg:0.0022, cropsCompatible:['tomato','potato','onion','rice','wheat','vegetables','fruits','mango'], spoilageRiskFactor:0.20, supplyChainDelayDays:1, minTemp:0, maxTemp:15 },
  { id:'CS005', name:'Warangal Agricultural Cold Hub', state:'Telangana', district:'Warangal Urban', lat:17.9784, lng:79.5941, totalCapacity:35000, availableCapacity:35000, storageCostPerKg:1.6, transportCostPerKmKg:0.003, cropsCompatible:['rice','maize','cotton','pulses','vegetables'], spoilageRiskFactor:0.32, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },
  { id:'CS006', name:'Nizamabad Turmeric Store', state:'Telangana', district:'Nizamabad', lat:18.6726, lng:78.0941, totalCapacity:25000, availableCapacity:25000, storageCostPerKg:1.4, transportCostPerKmKg:0.0033, cropsCompatible:['chilli','turmeric','maize','vegetables'], spoilageRiskFactor:0.35, supplyChainDelayDays:2, minTemp:8, maxTemp:20 },

  // ── Tamil Nadu ──
  { id:'CS007', name:'Chennai Harbour Cold Chain', state:'Tamil Nadu', district:'Chennai', lat:13.0827, lng:80.2707, totalCapacity:120000, availableCapacity:120000, storageCostPerKg:2.4, transportCostPerKmKg:0.002, cropsCompatible:['fish','vegetables','fruits','rice','banana','mango','tomato'], spoilageRiskFactor:0.18, supplyChainDelayDays:1, minTemp:0, maxTemp:15 },
  { id:'CS008', name:'Coimbatore Agri Cold Store', state:'Tamil Nadu', district:'Coimbatore', lat:11.0168, lng:76.9558, totalCapacity:60000, availableCapacity:60000, storageCostPerKg:1.9, transportCostPerKmKg:0.0025, cropsCompatible:['banana','vegetables','fruits','grapes','tomato','cauliflower'], spoilageRiskFactor:0.22, supplyChainDelayDays:1, minTemp:2, maxTemp:12 },
  { id:'CS009', name:'Thanjavur Rice Cold Store', state:'Tamil Nadu', district:'Thanjavur', lat:10.7867, lng:79.1378, totalCapacity:45000, availableCapacity:45000, storageCostPerKg:1.5, transportCostPerKmKg:0.003, cropsCompatible:['rice','pulses','maize','vegetables'], spoilageRiskFactor:0.25, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },

  // ── Karnataka ──
  { id:'CS010', name:'Bengaluru Agro Cold Hub', state:'Karnataka', district:'Bengaluru Urban', lat:12.9716, lng:77.5946, totalCapacity:150000, availableCapacity:150000, storageCostPerKg:2.3, transportCostPerKmKg:0.002, cropsCompatible:['tomato','potato','onion','apple','grapes','vegetables','fruits','mango'], spoilageRiskFactor:0.18, supplyChainDelayDays:1, minTemp:0, maxTemp:12 },
  { id:'CS011', name:'Mysuru Cold Storage Complex', state:'Karnataka', district:'Mysuru', lat:12.2958, lng:76.6394, totalCapacity:55000, availableCapacity:55000, storageCostPerKg:1.8, transportCostPerKmKg:0.0027, cropsCompatible:['vegetables','fruits','tomato','banana','grapes'], spoilageRiskFactor:0.24, supplyChainDelayDays:1, minTemp:2, maxTemp:12 },
  { id:'CS012', name:'Dharwad Groundnut Cold Store', state:'Karnataka', district:'Dharwad', lat:15.4589, lng:75.0078, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.4, transportCostPerKmKg:0.0032, cropsCompatible:['groundnut','pulses','maize','cotton','soybean'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:5, maxTemp:20 },

  // ── Kerala ──
  { id:'CS013', name:'Kochi Marine Cold Store', state:'Kerala', district:'Ernakulam', lat:9.9312, lng:76.2673, totalCapacity:70000, availableCapacity:70000, storageCostPerKg:2.5, transportCostPerKmKg:0.0022, cropsCompatible:['fish','banana','vegetables','fruits','coconut','mango'], spoilageRiskFactor:0.20, supplyChainDelayDays:1, minTemp:0, maxTemp:12 },
  { id:'CS014', name:'Palakkad Agricultural Cold Hub', state:'Kerala', district:'Palakkad', lat:10.7867, lng:76.6548, totalCapacity:35000, availableCapacity:35000, storageCostPerKg:2.0, transportCostPerKmKg:0.003, cropsCompatible:['rice','vegetables','fruits','banana','vegetables'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:15 },

  // ── Maharashtra ──
  { id:'CS015', name:'Mumbai APMC Cold Storage', state:'Maharashtra', district:'Mumbai City', lat:19.0760, lng:72.8777, totalCapacity:200000, availableCapacity:200000, storageCostPerKg:2.8, transportCostPerKmKg:0.0018, cropsCompatible:['onion','potato','tomato','grapes','mango','banana','vegetables','fruits','wheat','rice'], spoilageRiskFactor:0.15, supplyChainDelayDays:1, minTemp:0, maxTemp:15 },
  { id:'CS016', name:'Pune Grape Cold Store', state:'Maharashtra', district:'Pune', lat:18.5204, lng:73.8567, totalCapacity:80000, availableCapacity:80000, storageCostPerKg:2.2, transportCostPerKmKg:0.0022, cropsCompatible:['grapes','onion','tomato','vegetables','fruits'], spoilageRiskFactor:0.20, supplyChainDelayDays:1, minTemp:0, maxTemp:8 },
  { id:'CS017', name:'Nashik Onion Cold Hub', state:'Maharashtra', district:'Nashik', lat:20.0105, lng:73.7898, totalCapacity:90000, availableCapacity:90000, storageCostPerKg:1.7, transportCostPerKmKg:0.0025, cropsCompatible:['onion','tomato','grapes','vegetables'], spoilageRiskFactor:0.22, supplyChainDelayDays:1, minTemp:2, maxTemp:10 },
  { id:'CS018', name:'Nagpur Orange Cold Store', state:'Maharashtra', district:'Nagpur', lat:21.1458, lng:79.0882, totalCapacity:45000, availableCapacity:45000, storageCostPerKg:1.9, transportCostPerKmKg:0.0028, cropsCompatible:['orange','vegetables','fruits','pulses','soybean'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:12 },

  // ── Gujarat ──
  { id:'CS019', name:'Ahmedabad Cold Chain Centre', state:'Gujarat', district:'Ahmedabad', lat:23.0225, lng:72.5714, totalCapacity:110000, availableCapacity:110000, storageCostPerKg:2.0, transportCostPerKmKg:0.002, cropsCompatible:['potato','onion','wheat','groundnut','vegetables','fruits','cotton'], spoilageRiskFactor:0.20, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },
  { id:'CS020', name:'Surat Mango Cold Storage', state:'Gujarat', district:'Surat', lat:21.1702, lng:72.8311, totalCapacity:60000, availableCapacity:60000, storageCostPerKg:2.1, transportCostPerKmKg:0.0025, cropsCompatible:['mango','banana','vegetables','fruits','sugarcane'], spoilageRiskFactor:0.25, supplyChainDelayDays:1, minTemp:5, maxTemp:15 },
  { id:'CS021', name:'Rajkot Groundnut Store', state:'Gujarat', district:'Rajkot', lat:22.3039, lng:70.8022, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:1.5, transportCostPerKmKg:0.003, cropsCompatible:['groundnut','cotton','wheat','pulses','sesame'], spoilageRiskFactor:0.25, supplyChainDelayDays:2, minTemp:5, maxTemp:20 },

  // ── Rajasthan ──
  { id:'CS022', name:'Jaipur Agri Cold Hub', state:'Rajasthan', district:'Jaipur', lat:26.9124, lng:75.7873, totalCapacity:70000, availableCapacity:70000, storageCostPerKg:1.8, transportCostPerKmKg:0.0028, cropsCompatible:['potato','onion','wheat','mustard','vegetables','fruits'], spoilageRiskFactor:0.28, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },
  { id:'CS023', name:'Kota Soybean Cold Store', state:'Rajasthan', district:'Kota', lat:25.2138, lng:75.8648, totalCapacity:35000, availableCapacity:35000, storageCostPerKg:1.5, transportCostPerKmKg:0.003, cropsCompatible:['soybean','pulses','maize','wheat'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },
  { id:'CS024', name:'Bikaner Cold Storage', state:'Rajasthan', district:'Bikaner', lat:28.0229, lng:73.3119, totalCapacity:25000, availableCapacity:25000, storageCostPerKg:1.4, transportCostPerKmKg:0.0033, cropsCompatible:['wheat','mustard','pulses','groundnut'], spoilageRiskFactor:0.32, supplyChainDelayDays:3, minTemp:5, maxTemp:20 },

  // ── Madhya Pradesh ──
  { id:'CS025', name:'Indore Soybean Cold Hub', state:'Madhya Pradesh', district:'Indore', lat:22.7196, lng:75.8577, totalCapacity:80000, availableCapacity:80000, storageCostPerKg:1.7, transportCostPerKmKg:0.0025, cropsCompatible:['soybean','wheat','maize','vegetables','onion','potato'], spoilageRiskFactor:0.25, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },
  { id:'CS026', name:'Bhopal Central Cold Store', state:'Madhya Pradesh', district:'Bhopal', lat:23.2599, lng:77.4126, totalCapacity:55000, availableCapacity:55000, storageCostPerKg:1.8, transportCostPerKmKg:0.0027, cropsCompatible:['wheat','pulses','vegetables','fruits','potato'], spoilageRiskFactor:0.27, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },
  { id:'CS027', name:'Jabalpur Cold Storage', state:'Madhya Pradesh', district:'Jabalpur', lat:23.1815, lng:79.9864, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.5, transportCostPerKmKg:0.003, cropsCompatible:['wheat','rice','pulses','vegetables'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },

  // ── Uttar Pradesh ──
  { id:'CS028', name:'Lucknow Modern Cold Store', state:'Uttar Pradesh', district:'Lucknow', lat:26.8467, lng:80.9462, totalCapacity:90000, availableCapacity:90000, storageCostPerKg:1.8, transportCostPerKmKg:0.0025, cropsCompatible:['potato','onion','wheat','rice','mango','vegetables','fruits'], spoilageRiskFactor:0.22, supplyChainDelayDays:1, minTemp:0, maxTemp:15 },
  { id:'CS029', name:'Agra Potato Cold Hub', state:'Uttar Pradesh', district:'Agra', lat:27.1767, lng:78.0081, totalCapacity:75000, availableCapacity:75000, storageCostPerKg:1.5, transportCostPerKmKg:0.0027, cropsCompatible:['potato','onion','tomato','vegetables'], spoilageRiskFactor:0.25, supplyChainDelayDays:1, minTemp:2, maxTemp:10 },
  { id:'CS030', name:'Varanasi Cold Store', state:'Uttar Pradesh', district:'Varanasi', lat:25.3176, lng:82.9739, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:1.6, transportCostPerKmKg:0.003, cropsCompatible:['rice','wheat','vegetables','fruits','mustard'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:15 },
  { id:'CS031', name:'Gorakhpur Rice Cold Store', state:'Uttar Pradesh', district:'Gorakhpur', lat:26.7606, lng:83.3732, totalCapacity:35000, availableCapacity:35000, storageCostPerKg:1.5, transportCostPerKmKg:0.0032, cropsCompatible:['rice','wheat','pulses','maize'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },

  // ── Bihar ──
  { id:'CS032', name:'Patna Cold Storage Complex', state:'Bihar', district:'Patna', lat:25.5941, lng:85.1376, totalCapacity:65000, availableCapacity:65000, storageCostPerKg:1.6, transportCostPerKmKg:0.003, cropsCompatible:['wheat','rice','vegetables','fruits','potato','onion','mango'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:0, maxTemp:15 },
  { id:'CS033', name:'Muzaffarpur Litchi Store', state:'Bihar', district:'Muzaffarpur', lat:26.1209, lng:85.3647, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.8, transportCostPerKmKg:0.0033, cropsCompatible:['fruits','vegetables','banana','mango','litchi'], spoilageRiskFactor:0.35, supplyChainDelayDays:2, minTemp:2, maxTemp:10 },

  // ── West Bengal ──
  { id:'CS034', name:'Kolkata Cold Chain Hub', state:'West Bengal', district:'Kolkata', lat:22.5726, lng:88.3639, totalCapacity:130000, availableCapacity:130000, storageCostPerKg:2.2, transportCostPerKmKg:0.002, cropsCompatible:['fish','rice','potato','vegetables','fruits','banana','mango'], spoilageRiskFactor:0.20, supplyChainDelayDays:1, minTemp:0, maxTemp:15 },
  { id:'CS035', name:'Siliguri Cold Storage', state:'West Bengal', district:'Jalpaiguri', lat:26.7271, lng:88.3953, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:1.8, transportCostPerKmKg:0.003, cropsCompatible:['tea','vegetables','fruits','potato','ginger'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:0, maxTemp:12 },

  // ── Punjab ──
  { id:'CS036', name:'Ludhiana Grain Cold Store', state:'Punjab', district:'Ludhiana', lat:30.9010, lng:75.8573, totalCapacity:85000, availableCapacity:85000, storageCostPerKg:1.7, transportCostPerKmKg:0.0025, cropsCompatible:['wheat','rice','potato','vegetables','maize'], spoilageRiskFactor:0.22, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },
  { id:'CS037', name:'Amritsar Cold Hub', state:'Punjab', district:'Amritsar', lat:31.6340, lng:74.8723, totalCapacity:55000, availableCapacity:55000, storageCostPerKg:1.8, transportCostPerKmKg:0.0028, cropsCompatible:['wheat','potato','vegetables','fruits'], spoilageRiskFactor:0.25, supplyChainDelayDays:1, minTemp:2, maxTemp:12 },

  // ── Haryana ──
  { id:'CS038', name:'Karnal Paddy Cold Store', state:'Haryana', district:'Karnal', lat:29.6857, lng:76.9905, totalCapacity:70000, availableCapacity:70000, storageCostPerKg:1.7, transportCostPerKmKg:0.0027, cropsCompatible:['wheat','rice','potato','vegetables','mustard'], spoilageRiskFactor:0.22, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },
  { id:'CS039', name:'Gurugram Cold Chain Centre', state:'Haryana', district:'Gurugram', lat:28.4595, lng:77.0266, totalCapacity:90000, availableCapacity:90000, storageCostPerKg:2.3, transportCostPerKmKg:0.002, cropsCompatible:['vegetables','fruits','potato','onion','wheat'], spoilageRiskFactor:0.18, supplyChainDelayDays:1, minTemp:0, maxTemp:15 },

  // ── Himachal Pradesh ──
  { id:'CS040', name:'Shimla Apple Cold Store', state:'Himachal Pradesh', district:'Shimla', lat:31.1048, lng:77.1734, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:2.0, transportCostPerKmKg:0.0035, cropsCompatible:['apple','vegetables','potato','pear'], spoilageRiskFactor:0.25, supplyChainDelayDays:3, minTemp:0, maxTemp:4 },
  { id:'CS041', name:'Kullu Cold Storage', state:'Himachal Pradesh', district:'Kullu', lat:31.9591, lng:77.1089, totalCapacity:25000, availableCapacity:25000, storageCostPerKg:2.2, transportCostPerKmKg:0.004, cropsCompatible:['apple','fruits','vegetables'], spoilageRiskFactor:0.28, supplyChainDelayDays:3, minTemp:0, maxTemp:4 },

  // ── Uttarakhand ──
  { id:'CS042', name:'Dehradun Cold Hub', state:'Uttarakhand', district:'Dehradun', lat:30.3165, lng:78.0322, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.9, transportCostPerKmKg:0.0033, cropsCompatible:['apple','vegetables','fruits','rice'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:0, maxTemp:12 },

  // ── Odisha ──
  { id:'CS043', name:'Bhubaneswar Cold Storage', state:'Odisha', district:'Khordha', lat:20.2961, lng:85.8245, totalCapacity:50000, availableCapacity:50000, storageCostPerKg:1.7, transportCostPerKmKg:0.003, cropsCompatible:['rice','vegetables','fruits','tomato','potato'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:15 },

  // ── Jharkhand ──
  { id:'CS044', name:'Ranchi Cold Store', state:'Jharkhand', district:'Ranchi', lat:23.3441, lng:85.3096, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.6, transportCostPerKmKg:0.003, cropsCompatible:['vegetables','fruits','rice','potato'], spoilageRiskFactor:0.32, supplyChainDelayDays:2, minTemp:2, maxTemp:15 },

  // ── Chhattisgarh ──
  { id:'CS045', name:'Raipur Rice Cold Store', state:'Chhattisgarh', district:'Raipur', lat:21.2514, lng:81.6296, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:1.5, transportCostPerKmKg:0.003, cropsCompatible:['rice','vegetables','pulses','maize'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },

  // ── Assam ──
  { id:'CS046', name:'Guwahati Cold Chain Hub', state:'Assam', district:'Kamrup Metropolitan', lat:26.1445, lng:91.7362, totalCapacity:45000, availableCapacity:45000, storageCostPerKg:1.9, transportCostPerKmKg:0.003, cropsCompatible:['rice','tea','vegetables','fruits','banana','ginger'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:15 },

  // ── Manipur ──
  { id:'CS047', name:'Imphal Cold Store', state:'Manipur', district:'Imphal West', lat:24.8170, lng:93.9368, totalCapacity:15000, availableCapacity:15000, storageCostPerKg:2.1, transportCostPerKmKg:0.0045, cropsCompatible:['vegetables','fruits','rice','ginger'], spoilageRiskFactor:0.38, supplyChainDelayDays:4, minTemp:2, maxTemp:15 },

  // ── Goa ──
  { id:'CS048', name:'Panaji Cold Storage', state:'Goa', district:'North Goa', lat:15.4989, lng:73.8278, totalCapacity:20000, availableCapacity:20000, storageCostPerKg:2.4, transportCostPerKmKg:0.003, cropsCompatible:['fish','vegetables','fruits','coconut','cashew'], spoilageRiskFactor:0.25, supplyChainDelayDays:2, minTemp:0, maxTemp:12 },

  // ── Delhi ──
  { id:'CS049', name:'Delhi Azadpur Cold Hub', state:'Delhi', district:'North Delhi', lat:28.7192, lng:77.1693, totalCapacity:160000, availableCapacity:160000, storageCostPerKg:2.5, transportCostPerKmKg:0.0018, cropsCompatible:['potato','onion','tomato','vegetables','fruits','wheat','rice','mango'], spoilageRiskFactor:0.18, supplyChainDelayDays:1, minTemp:0, maxTemp:15 },

  // ── Kerala more ──
  { id:'CS050', name:'Thiruvananthapuram Cold Store', state:'Kerala', district:'Thiruvananthapuram', lat:8.5241, lng:76.9366, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:2.2, transportCostPerKmKg:0.003, cropsCompatible:['fish','vegetables','fruits','banana','coconut'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:0, maxTemp:12 },

  // ── Tamil Nadu more ──
  { id:'CS051', name:'Madurai Cold Chain Store', state:'Tamil Nadu', district:'Madurai', lat:9.9252, lng:78.1198, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:1.8, transportCostPerKmKg:0.0028, cropsCompatible:['banana','vegetables','fruits','rice','jasmine'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:12 },
  { id:'CS052', name:'Salem Vegetables Cold Store', state:'Tamil Nadu', district:'Salem', lat:11.6643, lng:78.1460, totalCapacity:35000, availableCapacity:35000, storageCostPerKg:1.6, transportCostPerKmKg:0.003, cropsCompatible:['tomato','onion','vegetables','banana','rice'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:4, maxTemp:15 },

  // ── Karnataka more ──
  { id:'CS053', name:'Mangaluru Port Cold Store', state:'Karnataka', district:'Dakshina Kannada', lat:12.9141, lng:74.8560, totalCapacity:50000, availableCapacity:50000, storageCostPerKg:2.1, transportCostPerKmKg:0.0027, cropsCompatible:['fish','coconut','vegetables','fruits','banana'], spoilageRiskFactor:0.25, supplyChainDelayDays:2, minTemp:0, maxTemp:12 },
  { id:'CS054', name:'Hubli Cold Storage', state:'Karnataka', district:'Dharwad', lat:15.3647, lng:75.1240, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.6, transportCostPerKmKg:0.0032, cropsCompatible:['groundnut','pulses','onion','tomato','vegetables'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },

  // ── Gujarat more ──
  { id:'CS055', name:'Vadodara Cold Hub', state:'Gujarat', district:'Vadodara', lat:22.3072, lng:73.1812, totalCapacity:55000, availableCapacity:55000, storageCostPerKg:1.9, transportCostPerKmKg:0.0025, cropsCompatible:['vegetables','fruits','potato','onion','wheat','cotton'], spoilageRiskFactor:0.25, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },

  // ── Rajasthan more ──
  { id:'CS056', name:'Jodhpur Cold Storage', state:'Rajasthan', district:'Jodhpur', lat:26.2389, lng:73.0243, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.5, transportCostPerKmKg:0.0033, cropsCompatible:['wheat','mustard','pulses','vegetables','onion'], spoilageRiskFactor:0.32, supplyChainDelayDays:2, minTemp:5, maxTemp:20 },

  // ── Punjab more ──
  { id:'CS057', name:'Patiala Cold Store', state:'Punjab', district:'Patiala', lat:30.3398, lng:76.3869, totalCapacity:45000, availableCapacity:45000, storageCostPerKg:1.7, transportCostPerKmKg:0.0027, cropsCompatible:['wheat','rice','potato','maize','vegetables'], spoilageRiskFactor:0.25, supplyChainDelayDays:1, minTemp:2, maxTemp:15 },

  // ── West Bengal more ──
  { id:'CS058', name:'Hooghly Cold Chain Store', state:'West Bengal', district:'Hooghly', lat:22.8955, lng:88.3926, totalCapacity:40000, availableCapacity:40000, storageCostPerKg:1.9, transportCostPerKmKg:0.0027, cropsCompatible:['potato','rice','vegetables','fruits','mustard'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:15 },

  // ── Andhra Pradesh more ──
  { id:'CS059', name:'Kurnool Cold Storage', state:'Andhra Pradesh', district:'Kurnool', lat:15.8281, lng:78.0373, totalCapacity:30000, availableCapacity:30000, storageCostPerKg:1.5, transportCostPerKmKg:0.003, cropsCompatible:['onion','chilli','tomato','vegetables','groundnut'], spoilageRiskFactor:0.30, supplyChainDelayDays:2, minTemp:5, maxTemp:15 },
  { id:'CS060', name:'Nellore Aqua Cold Store', state:'Andhra Pradesh', district:'Nellore', lat:14.4426, lng:79.9865, totalCapacity:35000, availableCapacity:35000, storageCostPerKg:1.8, transportCostPerKmKg:0.003, cropsCompatible:['fish','prawn','rice','vegetables'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:0, maxTemp:8 },

  // ── Uttarakhand more ──
  { id:'CS061', name:'Haridwar Cold Storage', state:'Uttarakhand', district:'Haridwar', lat:29.9457, lng:78.1642, totalCapacity:25000, availableCapacity:25000, storageCostPerKg:1.8, transportCostPerKmKg:0.003, cropsCompatible:['vegetables','fruits','wheat','rice'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:2, maxTemp:15 },

  // ── Madhya Pradesh more ──
  { id:'CS062', name:'Ujjain Soybean Store', state:'Madhya Pradesh', district:'Ujjain', lat:23.1765, lng:75.7885, totalCapacity:35000, availableCapacity:35000, storageCostPerKg:1.5, transportCostPerKmKg:0.003, cropsCompatible:['soybean','wheat','maize','pulses'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:5, maxTemp:18 },

  // ── Chhattisgarh more ──
  { id:'CS063', name:'Bilaspur Cold Store', state:'Chhattisgarh', district:'Bilaspur', lat:22.0796, lng:82.1391, totalCapacity:25000, availableCapacity:25000, storageCostPerKg:1.5, transportCostPerKmKg:0.0033, cropsCompatible:['rice','vegetables','pulses'], spoilageRiskFactor:0.32, supplyChainDelayDays:3, minTemp:5, maxTemp:20 },

  // ── Sikkim ──
  { id:'CS064', name:'Gangtok Cold Storage', state:'Sikkim', district:'East Sikkim', lat:27.3314, lng:88.6138, totalCapacity:10000, availableCapacity:10000, storageCostPerKg:2.5, transportCostPerKmKg:0.005, cropsCompatible:['vegetables','fruits','ginger','potato'], spoilageRiskFactor:0.35, supplyChainDelayDays:4, minTemp:0, maxTemp:10 },

  // ── Puducherry ──
  { id:'CS065', name:'Puducherry Cold Store', state:'Puducherry', district:'Puducherry', lat:11.9416, lng:79.8083, totalCapacity:18000, availableCapacity:18000, storageCostPerKg:2.0, transportCostPerKmKg:0.0028, cropsCompatible:['fish','vegetables','fruits','rice'], spoilageRiskFactor:0.28, supplyChainDelayDays:2, minTemp:0, maxTemp:12 },
];

// ─────────────────────────────────────────────
// DISTRICT COORDINATES (for major districts)
// ─────────────────────────────────────────────
const DISTRICT_COORDS = {
  // Andhra Pradesh
  'Krishna': { lat: 16.5062, lng: 80.6480 },
  'Visakhapatnam': { lat: 17.6868, lng: 83.2185 },
  'Guntur': { lat: 16.2993, lng: 80.4571 },
  'Anantapur': { lat: 14.6819, lng: 77.6006 },
  'Chittoor': { lat: 13.2173, lng: 79.1003 },
  'East Godavari': { lat: 16.9891, lng: 82.2378 },
  'West Godavari': { lat: 16.7667, lng: 81.0996 },
  'Kurnool': { lat: 15.8281, lng: 78.0373 },
  'Nellore': { lat: 14.4426, lng: 79.9865 },
  'Prakasam': { lat: 15.3433, lng: 79.5755 },
  'Srikakulam': { lat: 18.2949, lng: 83.8935 },
  'Vizianagaram': { lat: 18.1166, lng: 83.4115 },
  'Kadapa': { lat: 14.4673, lng: 78.8241 },
  'Tirupati': { lat: 13.6288, lng: 79.4192 },
  // Telangana
  'Hyderabad': { lat: 17.3850, lng: 78.4867 },
  'Warangal Urban': { lat: 17.9784, lng: 79.5941 },
  'Nizamabad': { lat: 18.6726, lng: 78.0941 },
  'Khammam': { lat: 17.2473, lng: 80.1514 },
  'Karimnagar': { lat: 18.4386, lng: 79.1288 },
  'Nalgonda': { lat: 17.0575, lng: 79.2667 },
  'Adilabad': { lat: 19.6641, lng: 78.5320 },
  'Rangareddy': { lat: 17.3009, lng: 78.3294 },
  'Medak': { lat: 18.0464, lng: 78.2621 },
  'Mahbubnagar': { lat: 16.7378, lng: 77.9982 },
  'Mahabubnagar': { lat: 16.7378, lng: 77.9982 },
  // Tamil Nadu
  'Chennai': { lat: 13.0827, lng: 80.2707 },
  'Coimbatore': { lat: 11.0168, lng: 76.9558 },
  'Thanjavur': { lat: 10.7867, lng: 79.1378 },
  'Madurai': { lat: 9.9252, lng: 78.1198 },
  'Salem': { lat: 11.6643, lng: 78.1460 },
  'Tirupur': { lat: 11.1085, lng: 77.3411 },
  'Tiruchirappalli': { lat: 10.7905, lng: 78.7047 },
  'Vellore': { lat: 12.9165, lng: 79.1325 },
  'Erode': { lat: 11.3410, lng: 77.7172 },
  'Tirunelveli': { lat: 8.7139, lng: 77.7567 },
  // Karnataka
  'Bengaluru Urban': { lat: 12.9716, lng: 77.5946 },
  'Mysuru': { lat: 12.2958, lng: 76.6394 },
  'Dharwad': { lat: 15.4589, lng: 75.0078 },
  'Belagavi': { lat: 15.8497, lng: 74.4977 },
  'Dakshina Kannada': { lat: 12.9141, lng: 74.8560 },
  'Shimoga': { lat: 13.9299, lng: 75.5681 },
  'Tumakuru': { lat: 13.3409, lng: 77.1007 },
  // Kerala
  'Ernakulam': { lat: 9.9816, lng: 76.2999 },
  'Thiruvananthapuram': { lat: 8.5241, lng: 76.9366 },
  'Kozhikode': { lat: 11.2588, lng: 75.7804 },
  'Palakkad': { lat: 10.7867, lng: 76.6548 },
  'Thrissur': { lat: 10.5276, lng: 76.2144 },
  // Maharashtra
  'Mumbai City': { lat: 18.9388, lng: 72.8354 },
  'Pune': { lat: 18.5204, lng: 73.8567 },
  'Nashik': { lat: 20.0105, lng: 73.7898 },
  'Nagpur': { lat: 21.1458, lng: 79.0882 },
  'Aurangabad': { lat: 19.8762, lng: 75.3433 },
  'Solapur': { lat: 17.6599, lng: 75.9064 },
  'Kolhapur': { lat: 16.7050, lng: 74.2433 },
  // Gujarat
  'Ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'Surat': { lat: 21.1702, lng: 72.8311 },
  'Vadodara': { lat: 22.3072, lng: 73.1812 },
  'Rajkot': { lat: 22.3039, lng: 70.8022 },
  'Gandhinagar': { lat: 23.2156, lng: 72.6369 },
  // Rajasthan
  'Jaipur': { lat: 26.9124, lng: 75.7873 },
  'Jodhpur': { lat: 26.2389, lng: 73.0243 },
  'Kota': { lat: 25.2138, lng: 75.8648 },
  'Bikaner': { lat: 28.0229, lng: 73.3119 },
  'Udaipur': { lat: 24.5854, lng: 73.7125 },
  // Madhya Pradesh
  'Indore': { lat: 22.7196, lng: 75.8577 },
  'Bhopal': { lat: 23.2599, lng: 77.4126 },
  'Jabalpur': { lat: 23.1815, lng: 79.9864 },
  'Ujjain': { lat: 23.1765, lng: 75.7885 },
  'Gwalior': { lat: 26.2183, lng: 78.1828 },
  // Uttar Pradesh
  'Lucknow': { lat: 26.8467, lng: 80.9462 },
  'Agra': { lat: 27.1767, lng: 78.0081 },
  'Varanasi': { lat: 25.3176, lng: 82.9739 },
  'Gorakhpur': { lat: 26.7606, lng: 83.3732 },
  'Kanpur Nagar': { lat: 26.4499, lng: 80.3319 },
  'Prayagraj': { lat: 25.4358, lng: 81.8463 },
  'Meerut': { lat: 28.9845, lng: 77.7064 },
  'Noida': { lat: 28.5355, lng: 77.3910 },
  // Bihar
  'Patna': { lat: 25.5941, lng: 85.1376 },
  'Muzaffarpur': { lat: 26.1209, lng: 85.3647 },
  'Gaya': { lat: 24.7914, lng: 85.0002 },
  'Bhagalpur': { lat: 25.2425, lng: 86.9842 },
  // West Bengal
  'Kolkata': { lat: 22.5726, lng: 88.3639 },
  'Hooghly': { lat: 22.8955, lng: 88.3926 },
  'Jalpaiguri': { lat: 26.5454, lng: 88.7218 },
  'Murshidabad': { lat: 24.1788, lng: 88.2780 },
  // Odisha
  'Khordha': { lat: 20.2961, lng: 85.8245 },
  'Cuttack': { lat: 20.4625, lng: 85.8830 },
  'Ganjam': { lat: 19.3867, lng: 84.7968 },
  // Punjab
  'Ludhiana': { lat: 30.9010, lng: 75.8573 },
  'Amritsar': { lat: 31.6340, lng: 74.8723 },
  'Patiala': { lat: 30.3398, lng: 76.3869 },
  'Jalandhar': { lat: 31.3260, lng: 75.5762 },
  // Haryana
  'Karnal': { lat: 29.6857, lng: 76.9905 },
  'Gurugram': { lat: 28.4595, lng: 77.0266 },
  'Faridabad': { lat: 28.4089, lng: 77.3178 },
  'Ambala': { lat: 30.3782, lng: 76.7767 },
  'Hisar': { lat: 29.1492, lng: 75.7217 },
  // Himachal Pradesh
  'Shimla': { lat: 31.1048, lng: 77.1734 },
  'Kullu': { lat: 31.9591, lng: 77.1089 },
  'Mandi': { lat: 31.7081, lng: 76.9318 },
  'Kangra': { lat: 32.0998, lng: 76.2691 },
  // Uttarakhand
  'Dehradun': { lat: 30.3165, lng: 78.0322 },
  'Haridwar': { lat: 29.9457, lng: 78.1642 },
  'Nainital': { lat: 29.3804, lng: 79.4636 },
  // Jharkhand
  'Ranchi': { lat: 23.3441, lng: 85.3096 },
  'Dhanbad': { lat: 23.7957, lng: 86.4304 },
  // Chhattisgarh
  'Raipur': { lat: 21.2514, lng: 81.6296 },
  'Bilaspur': { lat: 22.0796, lng: 82.1391 },
  'Durg': { lat: 21.1905, lng: 81.2849 },
  // Assam
  'Kamrup Metropolitan': { lat: 26.1445, lng: 91.7362 },
  'Dibrugarh': { lat: 27.4728, lng: 94.9120 },
  'Jorhat': { lat: 26.7465, lng: 94.2026 },
  'Nagaon': { lat: 26.3467, lng: 92.6921 },
  // NE States
  'Imphal West': { lat: 24.8170, lng: 93.9368 },
  'East Sikkim': { lat: 27.3314, lng: 88.6138 },
  // Delhi
  'New Delhi': { lat: 28.6139, lng: 77.2090 },
  'North Delhi': { lat: 28.7192, lng: 77.1693 },
  'South Delhi': { lat: 28.5272, lng: 77.1760 },
  // Goa
  'North Goa': { lat: 15.4989, lng: 73.8278 },
  'South Goa': { lat: 15.1300, lng: 74.0177 },
  // JK
  'Srinagar': { lat: 34.0837, lng: 74.7973 },
  'Jammu': { lat: 32.7266, lng: 74.8570 },
  // Puducherry
  'Puducherry': { lat: 11.9416, lng: 79.8083 },
};

// ─────────────────────────────────────────────
// HELPER: Get district coordinates (fallback to state center)
// ─────────────────────────────────────────────
function getDistrictCoords(state, district) {
  if (DISTRICT_COORDS[district]) return DISTRICT_COORDS[district];
  const st = STATES_DISTRICTS[state];
  if (st) return { lat: st.lat, lng: st.lng };
  return { lat: 20.5937, lng: 78.9629 }; // India center
}

// ─────────────────────────────────────────────
// MARKET (MANDI) DATASET
// ─────────────────────────────────────────────
const MARKETS = [
  { id: 'M001', name: 'Azadpur APMC Mandi, Delhi', state: 'Delhi', district: 'North Delhi', lat: 28.7159, lng: 77.1654, demandFactor: 0.95, priceMultiplier: 1.25, cropsSupported: ['tomato','potato','onion','apple','grapes','vegetables','fruits','mango','chilli','pulses','mustard','cauliflower'], marketFeePct: 0.015 },
  { id: 'M002', name: 'Vashi APMC Mandi, Mumbai', state: 'Maharashtra', district: 'Mumbai Suburban', lat: 19.0734, lng: 73.0078, demandFactor: 0.98, priceMultiplier: 1.30, cropsSupported: ['tomato','potato','onion','mango','banana','apple','grapes','vegetables','fruits','rice','wheat','cauliflower'], marketFeePct: 0.020 },
  { id: 'M003', name: 'Yeshwanthpur APMC Mandi, Bengaluru', state: 'Karnataka', district: 'Bengaluru Urban', lat: 13.0287, lng: 77.5401, demandFactor: 0.92, priceMultiplier: 1.20, cropsSupported: ['tomato','potato','onion','vegetables','fruits','rice','ragi','banana','grapes','mango','pulses'], marketFeePct: 0.015 },
  { id: 'M004', name: 'Koyambedu Wholesale Market, Chennai', state: 'Tamil Nadu', district: 'Chennai', lat: 13.0691, lng: 80.1914, demandFactor: 0.90, priceMultiplier: 1.18, cropsSupported: ['tomato','onion','vegetables','fruits','banana','mango','potato','cauliflower'], marketFeePct: 0.018 },
  { id: 'M005', name: 'Guntur Chilli Market Yard', state: 'Andhra Pradesh', district: 'Guntur', lat: 16.2905, lng: 80.4632, demandFactor: 0.99, priceMultiplier: 1.28, cropsSupported: ['chilli','cotton','pulses','maize'], marketFeePct: 0.010 },
  { id: 'M006', name: 'Sardar Patel APMC, Ahmedabad', state: 'Gujarat', district: 'Ahmedabad', lat: 23.0032, lng: 72.5901, demandFactor: 0.88, priceMultiplier: 1.15, cropsSupported: ['potato','onion','wheat','groundnut','cotton','vegetables','fruits','cauliflower'], marketFeePct: 0.012 },
  { id: 'M007', name: 'Maharana Pratap APMC, Jaipur', state: 'Rajasthan', district: 'Jaipur', lat: 26.8905, lng: 75.8201, demandFactor: 0.85, priceMultiplier: 1.12, cropsSupported: ['potato','onion','mustard','wheat','pulses','vegetables','fruits'], marketFeePct: 0.015 },
  { id: 'M008', name: 'Koley Wholesale Market, Kolkata', state: 'West Bengal', district: 'Kolkata', lat: 22.5694, lng: 88.3712, demandFactor: 0.94, priceMultiplier: 1.22, cropsSupported: ['potato','onion','rice','vegetables','fruits','banana','mango','cauliflower'], marketFeePct: 0.020 },
  { id: 'M009', name: 'Choithram APMC Mandi, Indore', state: 'Madhya Pradesh', district: 'Indore', lat: 22.6958, lng: 75.8702, demandFactor: 0.86, priceMultiplier: 1.14, cropsSupported: ['soybean','wheat','onion','potato','tomato','garlic','vegetables','fruits'], marketFeePct: 0.012 },
  { id: 'M010', name: 'Patna Grain & Fruit APMC', state: 'Bihar', district: 'Patna', lat: 25.6012, lng: 85.1204, demandFactor: 0.82, priceMultiplier: 1.10, cropsSupported: ['potato','onion','rice','wheat','vegetables','fruits','banana','mango'], marketFeePct: 0.015 }
];

// ─────────────────────────────────────────────
// REAL DATASET: NHB State-wise Cold Storage Stats
// Source: National Horticulture Board (NHB) —
//         Integrated Cold Chain Availability Platform (ICAP)
// As of: November 20, 2023
// URL:   https://nhb.gov.in
// ─────────────────────────────────────────────
const NHB_COLD_STORAGE_STATS = [
  { state: 'Andaman & Nicobar Islands', units: 4,     capacityMT: 2210 },
  { state: 'Andhra Pradesh',            units: 267,   capacityMT: 1083071 },
  { state: 'Arunachal Pradesh',         units: 2,     capacityMT: 6000 },
  { state: 'Assam',                     units: 45,    capacityMT: 216388 },
  { state: 'Bihar',                     units: 313,   capacityMT: 1476557 },
  { state: 'Chandigarh',               units: 7,     capacityMT: 12462 },
  { state: 'Chhattisgarh',             units: 120,   capacityMT: 553832 },
  { state: 'Delhi',                     units: 97,    capacityMT: 129857 },
  { state: 'Goa',                       units: 29,    capacityMT: 7705 },
  { state: 'Gujarat',                   units: 1014,  capacityMT: 3974593 },
  { state: 'Haryana',                   units: 382,   capacityMT: 867884 },
  { state: 'Himachal Pradesh',          units: 38,    capacityMT: 96312 },
  { state: 'Jammu & Kashmir',           units: 52,    capacityMT: 131407 },
  { state: 'Jharkhand',                 units: 40,    capacityMT: 132890 },
  { state: 'Karnataka',                 units: 250,   capacityMT: 838940 },
  { state: 'Kerala',                    units: 63,    capacityMT: 64523 },
  { state: 'Ladakh',                    units: 3,     capacityMT: 4500 },
  { state: 'Lakshadweep',              units: 1,     capacityMT: 500 },
  { state: 'Madhya Pradesh',            units: 315,   capacityMT: 1364003 },
  { state: 'Maharashtra',               units: 656,   capacityMT: 1176499 },
  { state: 'Manipur',                   units: 8,     capacityMT: 18240 },
  { state: 'Meghalaya',                 units: 6,     capacityMT: 14500 },
  { state: 'Mizoram',                   units: 4,     capacityMT: 9800 },
  { state: 'Nagaland',                  units: 3,     capacityMT: 7500 },
  { state: 'Odisha',                    units: 87,    capacityMT: 268432 },
  { state: 'Puducherry',               units: 12,    capacityMT: 18320 },
  { state: 'Punjab',                    units: 761,   capacityMT: 2588686 },
  { state: 'Rajasthan',                 units: 191,   capacityMT: 652879 },
  { state: 'Sikkim',                    units: 5,     capacityMT: 11200 },
  { state: 'Tamil Nadu',                units: 188,   capacityMT: 399690 },
  { state: 'Telangana',                 units: 200,   capacityMT: 810000 },
  { state: 'Tripura',                   units: 10,    capacityMT: 22400 },
  { state: 'Uttar Pradesh',             units: 2472,  capacityMT: 15045874 },
  { state: 'Uttarakhand',               units: 58,    capacityMT: 143267 },
  { state: 'West Bengal',               units: 515,   capacityMT: 5948316 },
  { state: 'Dadra & Nagar Haveli',      units: 2,     capacityMT: 3800 },
  { state: 'Daman & Diu',               units: 1,     capacityMT: 1500 },
];

// National totals (official NHB, Nov 2023)
const NHB_NATIONAL_TOTAL = {
  totalUnits:      8653,
  totalCapacityMT: 39417231,
  dataAsOf:        'November 20, 2023',
  source:          'National Horticulture Board (NHB) — ICAP',
  sourceUrl:       'https://nhb.gov.in',
};

// ─────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────
window.CROPS = CROPS;
window.STATES_DISTRICTS = STATES_DISTRICTS;
window.COLD_STORAGES_INITIAL = COLD_STORAGES_INITIAL;
window.MARKETS = MARKETS;
window.DISTRICT_COORDS = DISTRICT_COORDS;
window.getDistrictCoords = getDistrictCoords;
window.NHB_COLD_STORAGE_STATS = NHB_COLD_STORAGE_STATS;
window.NHB_NATIONAL_TOTAL = NHB_NATIONAL_TOTAL;
