const fs = require('fs');

const script7 = fs.readFileSync('D:/SOA/canva_script_7.js', 'utf8');

// Match `window['bootstrap'] = JSON.parse('...')`
// In JS, string literal contains escaped characters. Let's evaluate or parse safely.
const idx = script7.indexOf("window['bootstrap'] = JSON.parse('");
if (idx !== -1) {
  const start = idx + "window['bootstrap'] = JSON.parse('".length;
  const end = script7.lastIndexOf("');");
  const str = script7.substring(start, end);
  
  // Unescape JS string literal
  let unescaped;
  try {
    unescaped = eval("'" + str + "'");
    const json = JSON.parse(unescaped);
    console.log('Successfully parsed bootstrap JSON!');
    fs.writeFileSync('D:/SOA/canva_bootstrap.json', JSON.stringify(json, null, 2));
  } catch (e) {
    console.log('Eval error:', e.message);
  }
}

// Find all external asset URLs in canva_dump.html or scripts
const dump = fs.readFileSync('D:/SOA/canva_dump.html', 'utf8');
const urls = dump.match(/https?:\/\/[^"'<>\s]+/g) || [];
console.log('Total URLs found in dump:', urls.length);
console.log('Unique URLs:', [...new Set(urls)].slice(0, 30));
