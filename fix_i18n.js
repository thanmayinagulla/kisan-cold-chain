const fs = require('fs');

let content = fs.readFileSync('i18n.js', 'utf8');

// Find and fix the pa block ending - it has ",};" which should be ",\n  }," and then close TRANSLATIONS
// The pa block ends with: select_language: 'VALUE',};
// It should end with: select_language: 'VALUE',\n  },\n};

// Find last occurrence of select_language in the TRANSLATIONS section (before the fallback loop)
// The pa block is the last explicit language block, so it ends with select_language: 'VALUE',};
// followed by newline then fallback loop

// Fix the pattern: "select_language: 'VALUE',};\n" -> "select_language: 'VALUE',\n  },\n};\n"
content = content.replace(/(select_language: '[^']+',)\};(\r?\n)/, '$1\n  },\n};$2');

fs.writeFileSync('i18n.js', content, 'utf8');
console.log('Fixed pa block ending in i18n.js');

// Verify syntax
try {
  const code = fs.readFileSync('i18n.js', 'utf8');
  const window = global;
  const document = { documentElement: { lang: 'en' }, querySelectorAll: () => [], getElementById: () => null };
  const localStorage = {
    _store: {},
    getItem(k) { return this._store[k] || null; },
    setItem(k, v) { this._store[k] = v; }
  };
  eval(code);
  console.log('✅ i18n.js syntax is valid!');
  console.log('Languages available:', Object.keys(TRANSLATIONS).length);
} catch(e) {
  console.error('❌ Syntax error:', e.message);
  process.exit(1);
}
