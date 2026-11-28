const fs = require('fs');

const script7 = fs.readFileSync('D:/SOA/canva_script_7.js', 'utf8');

// Match JSON.parse('...')
const match = script7.match(/JSON\.parse\('(.*?)'\);/);
if (match) {
  try {
    const raw = match[1].replace(/\\'/g, "'").replace(/\\\\/g, "\\");
    const json = JSON.parse(match[1]);
    console.log('Keys in bootstrap:', Object.keys(json));
    fs.writeFileSync('D:/SOA/canva_bootstrap.json', JSON.stringify(json, null, 2));
    console.log('Saved bootstrap JSON to D:/SOA/canva_bootstrap.json');
  } catch (err) {
    console.error('JSON parse error:', err.message);
    // Find substrings that look like text
  }
}

// Search for strings, texts, colors, URLs in script7 or HTML
const allMatches = script7.match(/"[A-Za-z0-9\s,.:;!?'\-_$#]{4,100}"/g) || [];
console.log('Sample strings found in script 7:', allMatches.slice(0, 30));

// Also search canva_dump.html for any hex colors #...
const html = fs.readFileSync('D:/SOA/canva_dump.html', 'utf8');
const hexColors = [...new Set(html.match(/#[0-9a-fA-F]{3,8}\b/g) || [])];
console.log('\nHex colors found in HTML/CSS:', hexColors);

// Search for images/asset URLs
const assetUrls = [...new Set(html.match(/https?:\/\/[^\s"']+\.(?:png|jpg|jpeg|webp|svg)/gi) || [])];
console.log('\nAsset URLs found in HTML:', assetUrls);
