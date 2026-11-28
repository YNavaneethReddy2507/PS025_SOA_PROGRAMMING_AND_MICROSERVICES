const fs = require('fs');

const html = fs.readFileSync('D:/SOA/canva_dump.html', 'utf8');

console.log('--- EXTRACTING ALL SCRIPT TAGS ---');
const scripts = html.match(/<script[\s\S]*?<\/script>/gi) || [];
console.log('Total scripts:', scripts.length);

scripts.forEach((s, i) => {
  console.log(`\n=== SCRIPT ${i} (Length: ${s.length}) ===`);
  const text = s.replace(/<\/?script[^>]*>/gi, '').trim();
  if (text.length > 0) {
    console.log(text.substring(0, 500));
    fs.writeFileSync(`D:/SOA/canva_script_${i}.js`, text);
  }
});

// Check for JSON-LD or bootstrap state
const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
if (jsonLd) {
  console.log('\nJSON-LD found:', jsonLd[1]);
}

// Extract any text content in html tags
const bodyText = html.replace(/<style[\s\S]*?<\/style>/gi, '')
                     .replace(/<script[\s\S]*?<\/script>/gi, '')
                     .replace(/<[^>]+>/g, ' ')
                     .replace(/\s+/g, ' ')
                     .trim();
console.log('\nVisible Text (first 1000 chars):');
console.log(bodyText.substring(0, 1000));
