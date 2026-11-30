/**
 * voice.js — KisanSheetl Voice Assistant
 * Uses Web Speech API (SpeechRecognition + SpeechSynthesis)
 * Supports 24 Indian languages with guided voice flow
 */

// ─────────────────────────────────────────────
// LANGUAGE → BCP-47 MAP for Web Speech API
// ─────────────────────────────────────────────
const VOICE_LANG_MAP = {
  en:  'en-IN',
  hi:  'hi-IN',
  te:  'te-IN',
  ta:  'ta-IN',
  kn:  'kn-IN',
  ml:  'ml-IN',
  mr:  'mr-IN',
  gu:  'gu-IN',
  bn:  'bn-IN',
  pa:  'pa-IN',
  or:  'or-IN',
  as:  'as-IN',
  ur:  'ur-IN',
  ne:  'ne-NP',
  kok: 'kok-IN',
  mni: 'mni-IN',
  ks:  'ks-IN',
  sa:  'sa-IN',
  mai: 'mai-IN',
  sd:  'sd-IN',
  brx: 'brx-IN',
  doi: 'doi-IN',
  sat: 'sat-IN',
  ks2: 'ks-IN',
};

// ─────────────────────────────────────────────
// VOICE PROMPTS per language (for TTS output)
// ─────────────────────────────────────────────
const VOICE_PROMPTS = {
  en: {
    welcome:        'Welcome to KisanSheetl. I am your voice assistant. Say "Find Storage" to start, or "Help" for commands.',
    askCrop:        'Please say the name of your crop. For example: Tomato, Potato, Onion, Rice, Wheat, Mango.',
    askQty:         'How many kilograms do you need to store? Please say a number.',
    askState:       'Which state are you from? Please say your state name.',
    askDistrict:    'Which district are you from? Please say your district name.',
    searching:      'Searching for suitable cold storages. Please wait.',
    optimizing:     'Running data-driven optimization. Please wait.',
    result:         'I found the best cold storage for you.',
    booking:        'Opening the booking confirmation. Please confirm your booking.',
    booked:         'Your booking is confirmed. Thank you for using KisanSheetl.',
    noStorage:      'No suitable cold storage found. Please try a different crop or district.',
    notUnderstood:  'I did not understand. Please try again.',
    help:           'Available commands: Find Storage, Go to Dashboard, Go to Bookings, Go to Home, Book Storage, Help.',
    listening:      'Listening...',
    dashboard:      'Opening the Dashboard.',
    home:           'Going to the Home page.',
    bookings:       'Opening My Bookings.',
    language:       'Please select your language from the dropdown at the top of the page.',
    cropSet:        'Crop set to',
    qtySet:         'Quantity set to',
    stateSet:       'State set to',
    districtSet:    'District set to',
    readResult:     (name, dist, cost) => `The recommended storage is ${name}, located ${dist} kilometers away, with an estimated total cost of Rupees ${cost}.`,
  },
  hi: {
    welcome:        'किसानशीतल में आपका स्वागत है। मैं आपका वॉयस असिस्टेंट हूँ। "स्टोरेज खोजें" कहें या "मदद" कहें।',
    askCrop:        'कृपया अपनी फसल का नाम बोलें। जैसे: टमाटर, आलू, प्याज, चावल, गेहूँ।',
    askQty:         'आपको कितने किलोग्राम स्टोर करने हैं? कृपया संख्या बोलें।',
    askState:       'आप किस राज्य से हैं? कृपया अपना राज्य बोलें।',
    askDistrict:    'आप किस जिले से हैं? कृपया अपना जिला बोलें।',
    searching:      'उपयुक्त कोल्ड स्टोरेज खोजा जा रहा है। कृपया प्रतीक्षा करें।',
    optimizing:     'शास्त्रीय और क्वांटम अनुकूलन चल रहा है।',
    result:         'आपके लिए सबसे अच्छा कोल्ड स्टोरेज मिल गया है।',
    booking:        'बुकिंग की पुष्टि खुल रही है।',
    booked:         'आपकी बुकिंग हो गई है। किसानशीतल का उपयोग करने के लिए धन्यवाद।',
    noStorage:      'कोई उपयुक्त स्टोरेज नहीं मिला। कृपया दूसरी फसल या जिला आज़माएं।',
    notUnderstood:  'मैं समझ नहीं पाया। कृपया फिर से बोलें।',
    help:           'उपलब्ध आदेश: स्टोरेज खोजें, डैशबोर्ड खोलें, बुकिंग देखें, होम जाएं, बुकिंग करें, मदद।',
    listening:      'सुन रहा हूँ...',
    dashboard:      'डैशबोर्ड खुल रहा है।',
    home:           'होम पेज पर जा रहे हैं।',
    bookings:       'मेरी बुकिंग खुल रही है।',
    language:       'कृपया ऊपर दिए ड्रॉपडाउन से भाषा चुनें।',
    cropSet:        'फसल सेट हो गई:',
    qtySet:         'मात्रा सेट हो गई:',
    stateSet:       'राज्य सेट हो गया:',
    districtSet:    'जिला सेट हो गया:',
    readResult:     (name, dist, cost) => `अनुशंसित स्टोरेज ${name} है, जो ${dist} किलोमीटर दूर है, और अनुमानित कुल लागत ₹${cost} है।`,
  },
  te: {
    welcome:        'కిసాన్‌శీతల్‌కు స్వాగతం. నేను మీ వాయిస్ అసిస్టెంట్. "నిల్వ కనుగొనండి" అని చెప్పండి లేదా "సహాయం" అని చెప్పండి.',
    askCrop:        'దయచేసి మీ పంట పేరు చెప్పండి. ఉదాహరణకు: టమాటో, బంగాళాదుంప, ఉల్లిపాయ, వరి, గోధుమ.',
    askQty:         'మీరు ఎన్ని కిలోలు నిల్వ చేయాలి? దయచేసి సంఖ్య చెప్పండి.',
    askState:       'మీరు ఏ రాష్ట్రం నుండి వచ్చారు? దయచేసి మీ రాష్ట్రం చెప్పండి.',
    askDistrict:    'మీరు ఏ జిల్లాకు చెందినవారు? దయచేసి మీ జిల్లా చెప్పండి.',
    searching:      'తగిన శీతల నిల్వలను వెతుకుతున్నాము. దయచేసి వేచి ఉండండి.',
    optimizing:     'క్లాసికల్ మరియు క్వాంటమ్ ఆప్టిమైజేషన్ నడుస్తోంది.',
    result:         'మీకు అత్యుత్తమ శీతల నిల్వ కనుగొనబడింది.',
    booking:        'బుకింగ్ నిర్ధారణ తెరుచుకుంటోంది.',
    booked:         'మీ బుకింగ్ నిర్ధారించబడింది. కిసాన్‌శీతల్ ఉపయోగించినందుకు ధన్యవాదాలు.',
    noStorage:      'తగిన శీతల నిల్వ కనుగొనబడలేదు. దయచేసి వేరే పంట లేదా జిల్లా ప్రయత్నించండి.',
    notUnderstood:  'అర్థం కాలేదు. దయచేసి మళ్ళీ చెప్పండి.',
    help:           'అందుబాటులో ఉన్న ఆదేశాలు: నిల్వ కనుగొనండి, డాష్‌బోర్డ్, బుకింగులు, హోమ్, బుక్ చేయండి.',
    listening:      'వింటున్నాను...',
    dashboard:      'డాష్‌బోర్డ్ తెరుచుకుంటోంది.',
    home:           'హోమ్ పేజ్‌కు వెళ్తున్నాము.',
    bookings:       'నా బుకింగులు తెరుచుకుంటున్నాయి.',
    language:       'దయచేసి పైన ఉన్న డ్రాప్‌డౌన్ నుండి భాష ఎంచుకోండి.',
    cropSet:        'పంట సెట్ అయింది:',
    qtySet:         'పరిమాణం సెట్ అయింది:',
    stateSet:       'రాష్ట్రం సెట్ అయింది:',
    districtSet:    'జిల్లా సెట్ అయింది:',
    readResult:     (name, dist, cost) => `సిఫారసు చేయబడిన నిల్వ ${name}, ${dist} కిలోమీటర్లు దూరంలో ఉంది, మొత్తం వ్యయం ₹${cost}.`,
  },
  ta: {
    welcome:        'கிசான்சீதல்-க்கு வரவேற்கிறோம். நான் உங்கள் குரல் உதவியாளர். "சேமிப்பு கண்டுபிடி" என்று சொல்லுங்கள்.',
    askCrop:        'தயவுசெய்து உங்கள் பயிரின் பெயரை சொல்லுங்கள். உதாரணம்: தக்காளி, உருளைக்கிழங்கு, வெங்காயம், அரிசி.',
    askQty:         'நீங்கள் எத்தனை கிலோ சேமிக்க வேண்டும்? தயவுசெய்து எண்ணை சொல்லுங்கள்.',
    askState:       'நீங்கள் எந்த மாநிலத்திலிருந்து வருகிறீர்கள்? மாநிலத்தின் பெயரை சொல்லுங்கள்.',
    askDistrict:    'நீங்கள் எந்த மாவட்டத்தைச் சேர்ந்தவர்? மாவட்டத்தின் பெயரை சொல்லுங்கள்.',
    searching:      'பொருத்தமான குளிர் சேமிப்புகளை தேடுகிறோம். காத்திருங்கள்.',
    optimizing:     'கிளாசிக்கல் மற்றும் குவாண்டம் மேம்படுத்தல் இயங்குகிறது.',
    result:         'உங்களுக்கான சிறந்த குளிர் சேமிப்பு கண்டுபிடிக்கப்பட்டது.',
    booking:        'முன்பதிவு உறுதிப்படுத்தல் திறக்கப்படுகிறது.',
    booked:         'உங்கள் முன்பதிவு உறுதிப்படுத்தப்பட்டது. நன்றி.',
    noStorage:      'பொருத்தமான குளிர் சேமிப்பு கண்டுபிடிக்கப்படவில்லை.',
    notUnderstood:  'புரியவில்லை. மீண்டும் சொல்லுங்கள்.',
    help:           'கட்டளைகள்: சேமிப்பு கண்டுபிடி, டாஷ்போர்டு, முன்பதிவுகள், முகப்பு.',
    listening:      'கேட்கிறேன்...',
    dashboard:      'டாஷ்போர்டு திறக்கப்படுகிறது.',
    home:           'முகப்பு பக்கம் செல்கிறோம்.',
    bookings:       'என் முன்பதிவுகள் திறக்கப்படுகின்றன.',
    language:       'மேலே உள்ள மொழி தேர்வியில் இருந்து தேர்ந்தெடுக்கவும்.',
    cropSet:        'பயிர் அமைக்கப்பட்டது:',
    qtySet:         'அளவு அமைக்கப்பட்டது:',
    stateSet:       'மாநிலம் அமைக்கப்பட்டது:',
    districtSet:    'மாவட்டம் அமைக்கப்பட்டது:',
    readResult:     (name, dist, cost) => `பரிந்துரைக்கப்பட்ட சேமிப்பு ${name}, ${dist} கிலோமீட்டர் தூரத்தில் உள்ளது, மொத்த செலவு ₹${cost}.`,
  },
  kn: {
    welcome:        'ರೈತರ ಶೀತಲಕ್ಕೆ ಸ್ವಾಗತ. ನಾನು ನಿಮ್ಮ ಧ್ವನಿ ಸಹಾಯಕ. "ಶೇಖರಣೆ ಹುಡುಕಿ" ಎಂದು ಹೇಳಿ.',
    askCrop:        'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಬೆಳೆಯ ಹೆಸರು ಹೇಳಿ. ಉದಾಹರಣೆ: ಟೊಮೆಟೊ, ಆಲೂಗೆಡ್ಡೆ, ಈರುಳ್ಳಿ, ಅಕ್ಕಿ.',
    askQty:         'ನೀವು ಎಷ್ಟು ಕಿಲೋಗ್ರಾಂ ಸಂಗ್ರಹಿಸಬೇಕು? ಸಂಖ್ಯೆ ಹೇಳಿ.',
    askState:       'ನೀವು ಯಾವ ರಾಜ್ಯದಿಂದ ಬಂದಿದ್ದೀರಿ? ರಾಜ್ಯದ ಹೆಸರು ಹೇಳಿ.',
    askDistrict:    'ನೀವು ಯಾವ ಜಿಲ್ಲೆಯಿಂದ? ಜಿಲ್ಲೆಯ ಹೆಸರು ಹೇಳಿ.',
    searching:      'ಸೂಕ್ತ ಶೀತಲ ಶೇಖರಣೆಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ.',
    optimizing:     'ಶಾಸ್ತ್ರೀಯ ಮತ್ತು ಕ್ವಾಂಟಮ್ ಆಪ್ಟಿಮೈಸೇಶನ್ ಚಾಲನೆಯಲ್ಲಿದೆ.',
    result:         'ನಿಮಗೆ ಅತ್ಯುತ್ತಮ ಶೀತಲ ಶೇಖರಣೆ ಸಿಕ್ಕಿದೆ.',
    booking:        'ಬುಕಿಂಗ್ ದೃಢೀಕರಣ ತೆರೆಯಲಾಗುತ್ತಿದೆ.',
    booked:         'ನಿಮ್ಮ ಬುಕಿಂಗ್ ದೃಢೀಕರಿಸಲಾಗಿದೆ. ಧನ್ಯವಾದ.',
    noStorage:      'ಸೂಕ್ತ ಶೀತಲ ಶೇಖರಣೆ ಕಂಡುಬಂದಿಲ್ಲ.',
    notUnderstood:  'ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
    help:           'ಆದೇಶಗಳು: ಶೇಖರಣೆ ಹುಡುಕಿ, ಡ್ಯಾಶ್‌ಬೋರ್ಡ್, ಬುಕಿಂಗ್‌ಗಳು, ಹೋಮ್.',
    listening:      'ಕೇಳುತ್ತಿದ್ದೇನೆ...',
    dashboard:      'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯಲಾಗುತ್ತಿದೆ.',
    home:           'ಹೋಮ್ ಪೇಜ್‌ಗೆ ಹೋಗಲಾಗುತ್ತಿದೆ.',
    bookings:       'ನನ್ನ ಬುಕಿಂಗ್‌ಗಳು ತೆರೆಯಲಾಗುತ್ತಿದೆ.',
    language:       'ದಯವಿಟ್ಟು ಮೇಲಿನ ಡ್ರಾಪ್‌ಡೌನ್‌ನಿಂದ ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ.',
    cropSet:        'ಬೆಳೆ ಸೆಟ್ ಆಗಿದೆ:',
    qtySet:         'ಪ್ರಮಾಣ ಸೆಟ್ ಆಗಿದೆ:',
    stateSet:       'ರಾಜ್ಯ ಸೆಟ್ ಆಗಿದೆ:',
    districtSet:    'ಜಿಲ್ಲೆ ಸೆಟ್ ಆಗಿದೆ:',
    readResult:     (name, dist, cost) => `ಶಿಫಾರಸು ಮಾಡಲಾದ ಶೇಖರಣೆ ${name}, ${dist} ಕಿ.ಮೀ ದೂರ, ಒಟ್ಟು ₹${cost}.`,
  },
  ml: {
    welcome:        'കിസാൻ ശീതൽ-ലേക്ക് സ്വാഗതം. ഞാൻ നിങ്ങളുടെ വോയ്‌സ് അസിസ്റ്റന്റ് ആണ്. "സ്റ്റോറേജ് കണ്ടെത്തുക" എന്ന് പറയൂ.',
    askCrop:        'ദയവായി നിങ്ങളുടെ വിളയുടെ പേര് പറയൂ. ഉദാ: തക്കാളി, ഉരുളക്കിഴങ്ങ്, ഉള്ളി, അരി.',
    askQty:         'നിങ്ങൾക്ക് എത്ര കിലോ സംഭരിക്കണം? ദയവായി ഒരു സംഖ്യ പറയൂ.',
    askState:       'നിങ്ങൾ ഏത് സംസ്ഥാനത്ത് നിന്നാണ്? സംസ്ഥാനത്തിന്റെ പേര് പറയൂ.',
    askDistrict:    'ഏത് ജില്ലയിൽ നിന്നാണ്? ജില്ലയുടെ പേര് പറയൂ.',
    searching:      'അനുയോജ്യമായ ശീതസംഭരണങ്ങൾ തിരയുന്നു.',
    optimizing:     'ക്ലാസിക്കൽ, ക്വാണ്ടം ഒപ്റ്റിമൈസേഷൻ പ്രവർത്തിക്കുന്നു.',
    result:         'നിങ്ങൾക്ക് ഏറ്റവും മികച്ച ശീതസംഭരണം കണ്ടെത്തി.',
    booking:        'ബുക്കിംഗ് സ്ഥിരീകരണം തുറക്കുന്നു.',
    booked:         'നിങ്ങളുടെ ബുക്കിംഗ് സ്ഥിരീകരിച്ചു. നന്ദി.',
    noStorage:      'അനുയോജ്യമായ ശീതസംഭരണം കണ്ടെത്തിയില്ല.',
    notUnderstood:  'മനസ്സിലായില്ല. ദയവായി വീണ്ടും പറയൂ.',
    help:           'ലഭ്യമായ കമാൻഡുകൾ: സ്റ്റോറേജ് കണ്ടെത്തുക, ഡാഷ്ബോർഡ്, ബുക്കിംഗ്, ഹോം.',
    listening:      'കേൾക്കുന്നു...',
    dashboard:      'ഡാഷ്ബോർഡ് തുറക്കുന്നു.',
    home:           'ഹോം പേജിലേക്ക് പോകുന്നു.',
    bookings:       'എന്റെ ബുക്കിംഗുകൾ തുറക്കുന്നു.',
    language:       'മുകളിലെ ഭാഷ സെലക്ടറിൽ നിന്ന് ഭാഷ തിരഞ്ഞെടുക്കൂ.',
    cropSet:        'വിള ക്രമീകരിച്ചു:',
    qtySet:         'അളവ് ക്രമീകരിച്ചു:',
    stateSet:       'സംസ്ഥാനം ക്രമീകരിച്ചു:',
    districtSet:    'ജില്ല ക്രമീകരിച്ചു:',
    readResult:     (name, dist, cost) => `ശുപാർശ ചെയ്ത ശീതസംഭരണം ${name}, ${dist} കി.മി അകലെ, ആകെ ₹${cost}.`,
  },
};

// Fill missing languages with English fallback
['mr','gu','bn','pa','or','as','ur','ne','kok','mni','ks','sa','mai','sd','brx','doi','sat','ks2'].forEach(code => {
  if (!VOICE_PROMPTS[code]) VOICE_PROMPTS[code] = { ...VOICE_PROMPTS.en };
});

// Override for Marathi
VOICE_PROMPTS.mr = {
  ...VOICE_PROMPTS.en,
  welcome:     'किसानशीतलमध्ये आपले स्वागत आहे. मी तुमचा व्हॉइस असिस्टंट आहे. "स्टोरेज शोधा" म्हणा.',
  askCrop:     'कृपया तुमच्या पिकाचे नाव सांगा. उदाहरण: टोमॅटो, बटाटा, कांदा, तांदूळ, गहू.',
  askQty:      'तुम्हाला किती किलोग्राम साठवायचे आहे? कृपया संख्या सांगा.',
  askState:    'तुम्ही कोणत्या राज्यातून आहात? राज्याचे नाव सांगा.',
  askDistrict: 'तुम्ही कोणत्या जिल्ह्यातून आहात? जिल्ह्याचे नाव सांगा.',
  listening:   'ऐकत आहे...',
};

VOICE_PROMPTS.gu = {
  ...VOICE_PROMPTS.en,
  welcome:     'કિસાનશીતળ માં આપનું સ્વાગત છે. "સ્ટોરેજ શોધો" કહો.',
  askCrop:     'કૃપા કરીને તમારા પાકનું નામ કહો. ઉદાહરણ: ટામેટું, બટાટો, ડુંગળી, ચોખા.',
  askQty:      'તમારે કેટલા કિલો સ્ટોર કરવા છે? કૃપા કરી સંખ્યા કહો.',
  askState:    'તમે ક્યા રાજ્યમાંથી છો? રાજ્યનું નામ કહો.',
  askDistrict: 'ક્યા જિલ્લામાંથી? જિલ્લાનું નામ કહો.',
  listening:   'સાંભળી રહ્યો છું...',
};

// ─────────────────────────────────────────────
// VOICE ASSISTANT STATE
// ─────────────────────────────────────────────
const VoiceState = {
  isListening:    false,
  isSpeaking:     false,
  isSupported:    false,
  recognition:    null,
  synthesis:      null,
  currentFlow:    null, // 'form' | 'navigation' | null
  formStep:       null, // 'crop' | 'qty' | 'state' | 'district' | null
  enabled:        false,
  voiceLang:      'en-IN',
};

// ─────────────────────────────────────────────
// CROP NAME RECOGNITION MAP (voice → cropId)
// ─────────────────────────────────────────────
const CROP_VOICE_MAP = {
  // English
  'tomato': 'tomato', 'tomatoes': 'tomato',
  'potato': 'potato', 'potatoes': 'potato', 'aloo': 'potato',
  'onion': 'onion', 'onions': 'onion', 'pyaaz': 'onion',
  'rice': 'rice', 'chawal': 'rice', 'dhan': 'rice',
  'wheat': 'wheat', 'gehu': 'wheat', 'gehun': 'wheat',
  'mango': 'mango', 'mangoes': 'mango', 'aam': 'mango',
  'banana': 'banana', 'bananas': 'banana', 'kela': 'banana',
  'apple': 'apple', 'apples': 'apple', 'seb': 'apple',
  'grapes': 'grapes', 'grape': 'grapes', 'angoor': 'grapes',
  'chilli': 'chilli', 'chilies': 'chilli', 'chillies': 'chilli', 'mirchi': 'chilli',
  'maize': 'maize', 'makka': 'maize', 'corn': 'maize',
  'cotton': 'cotton', 'kapas': 'cotton', 'kapas': 'cotton',
  'groundnut': 'groundnut', 'peanut': 'groundnut', 'moongfali': 'groundnut',
  'pulses': 'pulses', 'dal': 'pulses',
  'vegetables': 'vegetables', 'sabzi': 'vegetables', 'subzi': 'vegetables',
  'fruits': 'fruits', 'phal': 'fruits',
  'sugarcane': 'sugarcane', 'ganna': 'sugarcane',
  'soybean': 'soybean', 'soya': 'soybean',
  'mustard': 'mustard', 'sarson': 'mustard',
  'cauliflower': 'cauliflower', 'gobhi': 'cauliflower',
  // Telugu
  'tomāṭo': 'tomato', 'bēḍalakāya': 'tomato',
  'aloo': 'potato', 'urulakanda': 'potato',
  // Tamil
  'thakkali': 'tomato', 'urulaikizhangu': 'potato',
};

// ─────────────────────────────────────────────
// INIT VOICE ASSISTANT
// ─────────────────────────────────────────────
function initVoiceAssistant() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synthesis = window.speechSynthesis;

  if (!SpeechRecognition || !synthesis) {
    VoiceState.isSupported = false;
    const btn = document.getElementById('voice-fab');
    if (btn) {
      btn.title = 'Voice Assistant not supported in this browser. Use Chrome or Edge.';
      btn.style.opacity = '0.5';
    }
    console.warn('[Voice] Web Speech API not supported in this browser.');
    return;
  }

  VoiceState.isSupported = true;
  VoiceState.synthesis = synthesis;

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  recognition.onstart = () => {
    VoiceState.isListening = true;
    updateVoiceUI('listening');
  };

  recognition.onend = () => {
    VoiceState.isListening = false;
    if (!VoiceState.isSpeaking) updateVoiceUI('idle');
  };

  recognition.onerror = (e) => {
    VoiceState.isListening = false;
    updateVoiceUI('idle');
    if (e.error !== 'no-speech' && e.error !== 'aborted') {
      showVoiceMessage(`Recognition error: ${e.error}`, 'error');
    }
  };

  recognition.onresult = (e) => {
    const results = Array.from(e.results[0]).map(r => r.transcript.toLowerCase().trim());
    const transcript = results[0] || '';
    showVoiceMessage(`"${transcript}"`, 'heard');
    handleVoiceInput(transcript);
  };

  VoiceState.recognition = recognition;
  updateVoiceLanguage(getCurrentLang());
}

// ─────────────────────────────────────────────
// SPEAK (TTS)
// ─────────────────────────────────────────────
function speak(text, onEnd) {
  if (!VoiceState.isSupported || !VoiceState.synthesis) return;

  // Cancel any current speech
  VoiceState.synthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = VoiceState.voiceLang;
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Try to get a voice matching current language
  const voices = VoiceState.synthesis.getVoices();
  const langMatch = voices.find(v => v.lang === VoiceState.voiceLang);
  const langPartial = voices.find(v => v.lang.startsWith(VoiceState.voiceLang.split('-')[0]));
  if (langMatch) utterance.voice = langMatch;
  else if (langPartial) utterance.voice = langPartial;

  utterance.onstart  = () => { VoiceState.isSpeaking = true; updateVoiceUI('speaking'); };
  utterance.onend    = () => { VoiceState.isSpeaking = false; updateVoiceUI('idle'); if (onEnd) onEnd(); };
  utterance.onerror  = () => { VoiceState.isSpeaking = false; updateVoiceUI('idle'); };

  VoiceState.synthesis.speak(utterance);
}

// ─────────────────────────────────────────────
// LISTEN
// ─────────────────────────────────────────────
function startListening() {
  if (!VoiceState.isSupported || VoiceState.isListening) return;
  try {
    VoiceState.recognition.lang = VoiceState.voiceLang;
    VoiceState.recognition.start();
  } catch (e) {
    console.warn('[Voice] Could not start recognition:', e.message);
  }
}

function stopListening() {
  if (VoiceState.isListening && VoiceState.recognition) {
    try { VoiceState.recognition.stop(); } catch (_) {}
  }
}

// ─────────────────────────────────────────────
// HANDLE VOICE INPUT
// ─────────────────────────────────────────────
function handleVoiceInput(transcript) {
  const lang = getCurrentLang();
  const prompts = VOICE_PROMPTS[lang] || VOICE_PROMPTS.en;

  // ── Navigation commands ──
  if (matchPhrase(transcript, ['find storage', 'find cold storage', 'स्टोरेज खोजें', 'निल्व कनुगొనండి',
    'சேமிப்பு கண்டுபிடி', 'ಶೇಖರಣೆ ಹುಡುಕಿ', 'സ്റ്റോറേജ് കണ്ടെത്തുക', 'स्टोरेज शोधा', 'સ્ટોરેજ શોધો'])) {
    speak(prompts.searching, () => {
      navigateTo('find');
      startVoiceForm();
    });
    return;
  }

  if (matchPhrase(transcript, ['dashboard', 'डैशबोर्ड', 'డాష్‌బోర్డ్', 'ڈیشبورڈ'])) {
    speak(prompts.dashboard, () => navigateTo('dashboard'));
    return;
  }

  if (matchPhrase(transcript, ['home', 'होम', 'హోమ్', 'முகப்பு', 'ಹೋಮ್', 'ഹോം'])) {
    speak(prompts.home, () => navigateTo('home'));
    return;
  }

  if (matchPhrase(transcript, ['bookings', 'my bookings', 'मेरी बुकिंग', 'నా బుకింగులు', 'ನನ್ನ ಬುಕಿಂಗ್', 'என் முன்பதிவுகள்'])) {
    speak(prompts.bookings, () => navigateTo('bookings'));
    return;
  }

  if (matchPhrase(transcript, ['book', 'book storage', 'बुकिंग करें', 'బుక్ చేయండి'])) {
    speak(prompts.booking, () => {
      const btn = document.getElementById('book-btn');
      if (btn) btn.click();
    });
    return;
  }

  if (matchPhrase(transcript, ['help', 'मदद', 'सहायता', 'సహాయం', 'ಸಹಾಯ', 'help me'])) {
    speak(prompts.help);
    return;
  }

  if (matchPhrase(transcript, ['confirm', 'confirm booking', 'yes', 'हाँ', 'ha', 'हां', 'అవును', 'ஆம்', 'ಹೌದು', 'ആണ്'])) {
    const confirmBtn = document.getElementById('confirm-booking-btn');
    if (confirmBtn && document.getElementById('booking-modal').classList.contains('active')) {
      speak(prompts.booked, () => confirmBtn.click());
      return;
    }
  }

  if (matchPhrase(transcript, ['cancel', 'no', 'नहीं', 'नही', 'కాదు', 'இல்லை', 'ಇಲ್ಲ'])) {
    const cancelBtn = document.getElementById('cancel-booking-btn');
    if (cancelBtn && document.getElementById('booking-modal').classList.contains('active')) {
      cancelBtn.click();
      return;
    }
  }

  // ── Form flow ──
  if (VoiceState.currentFlow === 'form') {
    handleVoiceFormStep(transcript, prompts);
    return;
  }

  // ── Read result ──
  if (matchPhrase(transcript, ['read result', 'result', 'recommendation', 'परिणाम', 'ఫలితం', 'முடிவு', 'ಫಲಿತಾಂಶ'])) {
    readOutResult(prompts);
    return;
  }

  // ── Start form if on find page ──
  if (AppState.currentPage === 'find') {
    speak(prompts.welcome, startVoiceForm);
    return;
  }

  speak(prompts.notUnderstood);
}

// ─────────────────────────────────────────────
// VOICE FORM FLOW
// ─────────────────────────────────────────────
function startVoiceForm() {
  VoiceState.currentFlow = 'form';
  VoiceState.formStep = 'crop';
  const prompts = VOICE_PROMPTS[getCurrentLang()] || VOICE_PROMPTS.en;
  speak(prompts.askCrop, () => startListening());
}

function handleVoiceFormStep(transcript, prompts) {
  switch (VoiceState.formStep) {
    case 'crop': {
      const cropId = recognizeCrop(transcript);
      if (cropId) {
        // Set the crop select
        const sel = document.getElementById('crop-select');
        if (sel) {
          sel.value = cropId;
          sel.dispatchEvent(new Event('change'));
        }
        const crop = (window.CROPS || []).find(c => c.id === cropId);
        speak(`${prompts.cropSet} ${crop ? crop.name : cropId}`, () => {
          VoiceState.formStep = 'qty';
          speak(prompts.askQty, () => startListening());
        });
      } else {
        speak(prompts.notUnderstood + ' ' + prompts.askCrop, () => startListening());
      }
      break;
    }

    case 'qty': {
      const qty = extractNumber(transcript);
      if (qty > 0) {
        const input = document.getElementById('qty-input');
        if (input) { input.value = qty; }
        speak(`${prompts.qtySet} ${qty} kilograms`, () => {
          VoiceState.formStep = 'state';
          speak(prompts.askState, () => startListening());
        });
      } else {
        speak(prompts.notUnderstood + ' ' + prompts.askQty, () => startListening());
      }
      break;
    }

    case 'state': {
      const state = recognizeState(transcript);
      if (state) {
        const sel = document.getElementById('state-select');
        if (sel) {
          sel.value = state;
          sel.dispatchEvent(new Event('change'));
        }
        speak(`${prompts.stateSet} ${state}`, () => {
          VoiceState.formStep = 'district';
          speak(prompts.askDistrict, () => startListening());
        });
      } else {
        speak(prompts.notUnderstood + ' ' + prompts.askState, () => startListening());
      }
      break;
    }

    case 'district': {
      const state = document.getElementById('state-select')?.value;
      const district = recognizeDistrict(transcript, state);
      if (district) {
        const sel = document.getElementById('district-select');
        if (sel) {
          sel.value = district;
          sel.dispatchEvent(new Event('change'));
        }
        speak(`${prompts.districtSet} ${district}`, () => {
          VoiceState.formStep = null;
          VoiceState.currentFlow = null;
          // Auto-submit
          setTimeout(() => {
            const form = document.getElementById('farmer-form');
            if (form) form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
          }, 1000);
          speak(prompts.searching);
        });
      } else {
        speak(prompts.notUnderstood + ' ' + prompts.askDistrict, () => startListening());
      }
      break;
    }
  }
}

// ─────────────────────────────────────────────
// RECOGNITION HELPERS
// ─────────────────────────────────────────────
function recognizeCrop(transcript) {
  const t = transcript.toLowerCase().trim();
  // Direct match
  if (CROP_VOICE_MAP[t]) return CROP_VOICE_MAP[t];
  // Partial match
  for (const [key, val] of Object.entries(CROP_VOICE_MAP)) {
    if (t.includes(key)) return val;
  }
  // Match against CROPS names
  const crops = window.CROPS || [];
  const match = crops.find(c => t.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(t));
  return match ? match.id : null;
}

function recognizeState(transcript) {
  const t = transcript.toLowerCase().trim();
  const states = Object.keys(window.STATES_DISTRICTS || {});
  // Exact lowercase match
  const exact = states.find(s => s.toLowerCase() === t);
  if (exact) return exact;
  // Partial match
  const partial = states.find(s =>
    t.includes(s.toLowerCase()) || s.toLowerCase().includes(t) ||
    t.replace(/\s+/g, '').includes(s.toLowerCase().replace(/\s+/g, ''))
  );
  return partial || null;
}

function recognizeDistrict(transcript, state) {
  if (!state) return null;
  const t = transcript.toLowerCase().trim();
  const stateData = (window.STATES_DISTRICTS || {})[state];
  if (!stateData) return null;
  const districts = stateData.districts || [];
  const exact = districts.find(d => d.toLowerCase() === t);
  if (exact) return exact;
  const partial = districts.find(d =>
    t.includes(d.toLowerCase()) || d.toLowerCase().includes(t)
  );
  return partial || null;
}

function extractNumber(transcript) {
  // Remove commas, handle words like "one thousand"
  const wordNums = {
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
    'hundred': 100, 'thousand': 1000, 'lakh': 100000, 'lac': 100000,
    'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5, 'das': 10,
    'ek hazaar': 1000, 'ek lakh': 100000,
  };

  let t = transcript.toLowerCase().replace(/,/g, '');

  // Try direct number extraction
  const numMatch = t.match(/[\d,]+/);
  if (numMatch) {
    const n = parseInt(numMatch[0].replace(/,/g, ''), 10);
    if (!isNaN(n) && n > 0) return n;
  }

  // Try word numbers
  for (const [word, val] of Object.entries(wordNums)) {
    if (t.includes(word)) return val;
  }

  return 0;
}

function matchPhrase(transcript, phrases) {
  const t = transcript.toLowerCase().trim();
  return phrases.some(p => t.includes(p.toLowerCase()) || t === p.toLowerCase());
}

// ─────────────────────────────────────────────
// READ OUT RESULT
// ─────────────────────────────────────────────
function readOutResult(prompts) {
  const storage = window.AppState?.selectedStorage;
  if (!storage) {
    speak(prompts.noStorage);
    return;
  }
  speak(prompts.result + ' ' + prompts.readResult(storage.name, storage.distance, storage.totalCost.toLocaleString('en-IN')));
}

// ─────────────────────────────────────────────
// UPDATE VOICE LANGUAGE
// ─────────────────────────────────────────────
function updateVoiceLanguage(langCode) {
  VoiceState.voiceLang = VOICE_LANG_MAP[langCode] || 'en-IN';
  if (VoiceState.recognition) {
    VoiceState.recognition.lang = VoiceState.voiceLang;
  }
}

// ─────────────────────────────────────────────
// UI UPDATES
// ─────────────────────────────────────────────
function updateVoiceUI(state) {
  const btn = document.getElementById('voice-fab');
  const indicator = document.getElementById('voice-indicator');
  const statusText = document.getElementById('voice-status-text');
  const prompts = VOICE_PROMPTS[getCurrentLang()] || VOICE_PROMPTS.en;

  if (!btn) return;

  btn.classList.remove('voice-listening', 'voice-speaking', 'voice-idle');

  switch (state) {
    case 'listening':
      btn.classList.add('voice-listening');
      btn.innerHTML = '🔴';
      if (statusText) statusText.textContent = prompts.listening || 'Listening...';
      if (indicator) indicator.classList.add('active');
      break;
    case 'speaking':
      btn.classList.add('voice-speaking');
      btn.innerHTML = '🔊';
      if (statusText) statusText.textContent = 'Speaking...';
      if (indicator) indicator.classList.add('active');
      break;
    case 'idle':
    default:
      btn.classList.add('voice-idle');
      btn.innerHTML = '🎤';
      if (statusText) statusText.textContent = 'Tap to speak';
      if (indicator) indicator.classList.remove('active');
      break;
  }
}

function showVoiceMessage(msg, type = 'info') {
  const el = document.getElementById('voice-transcript');
  if (!el) return;
  el.textContent = msg;
  el.className = `voice-transcript voice-transcript-${type}`;
  el.style.opacity = '1';
  setTimeout(() => { el.style.opacity = '0'; }, 4000);
}

// ─────────────────────────────────────────────
// TOGGLE VOICE PANEL
// ─────────────────────────────────────────────
function toggleVoicePanel() {
  const panel = document.getElementById('voice-panel');
  if (!panel) return;
  const isOpen = panel.classList.toggle('open');

  if (isOpen && !VoiceState.enabled) {
    VoiceState.enabled = true;
    const prompts = VOICE_PROMPTS[getCurrentLang()] || VOICE_PROMPTS.en;
    speak(prompts.welcome);
  }
}

// ─────────────────────────────────────────────
// MAIN VOICE BUTTON CLICK
// ─────────────────────────────────────────────
function onVoiceFabClick() {
  if (!VoiceState.isSupported) {
    alert('Voice Assistant requires Chrome or Edge browser with microphone permission.');
    return;
  }

  if (VoiceState.isListening) {
    stopListening();
    return;
  }

  if (VoiceState.isSpeaking) {
    VoiceState.synthesis.cancel();
    VoiceState.isSpeaking = false;
    updateVoiceUI('idle');
    return;
  }

  startListening();
}

// ─────────────────────────────────────────────
// HOOK INTO APP LANGUAGE CHANGE
// ─────────────────────────────────────────────
function onLanguageChangedForVoice(langCode) {
  updateVoiceLanguage(langCode);
}

// ─────────────────────────────────────────────
// HOOK INTO OPTIMIZATION RESULT
// ─────────────────────────────────────────────
function speakRecommendation(storage) {
  if (!VoiceState.enabled || !storage) return;
  const prompts = VOICE_PROMPTS[getCurrentLang()] || VOICE_PROMPTS.en;
  setTimeout(() => {
    speak(prompts.result + ' ' + prompts.readResult(
      storage.name,
      storage.distance,
      storage.totalCost.toLocaleString('en-IN')
    ));
  }, 1500);
}

// ─────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────
window.Voice = {
  init:          initVoiceAssistant,
  speak,
  startListening,
  stopListening,
  togglePanel:   toggleVoicePanel,
  onFabClick:    onVoiceFabClick,
  updateLang:    onLanguageChangedForVoice,
  speakResult:   speakRecommendation,
  VOICE_PROMPTS,
  VOICE_LANG_MAP,
};

// Also expose handleVoiceInput globally for inline onclick usage
window.handleVoiceInput = handleVoiceInput;
