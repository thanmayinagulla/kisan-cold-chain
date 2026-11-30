const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

// The ranking table rows have \${...} where they should be ${...}
// This is inside the renderClassicalRankingTableHTML function rows.map template
// We need to fix lines 899-907 region specifically

// Strategy: find the inner template literal (the one returned from ranked.map)
// and remove the backslashes before ${ inside it

// The outer return ` ... ` template starts after "return `" and ends at "    `;"
// Inside this, the \${...} should be ${...}

// We'll replace the specific escaped sequences in that block only
const before = content;

// Fix the rank number: \#${i+1} -> #${i+1}
content = content.replace(/\\#\$\{i \+ 1\}/g, '#${i + 1}');

// Fix all \${...} within the rows map template literal
// These appear as \${s.id}, \${s.name}, \${s.distance}, \${s.transportCost}, etc.
// Replace \${  with ${  globally within this function
// We'll target the specific function range

const fnStart = content.indexOf('function renderClassicalRankingTableHTML');
const fnEnd = content.indexOf('\nfunction ', fnStart + 10);
const fnBody = content.slice(fnStart, fnEnd);
const fixedBody = fnBody.replace(/\\(\$\{)/g, '$1');
content = content.slice(0, fnStart) + fixedBody + content.slice(fnEnd);

fs.writeFileSync('app.js', content, 'utf8');
console.log('Fixed \\${} -> ${} in renderClassicalRankingTableHTML');

// Verify
const lines = fs.readFileSync('app.js', 'utf8').split('\n');
const startIdx = lines.findIndex(l => l.includes('renderClassicalRankingTableHTML'));
console.log('Sample lines from fixed function:');
lines.slice(startIdx + 3, startIdx + 16).forEach((l, i) => console.log(`  ${i+startIdx+4}: ${l}`));
