const https = require('https');
const fs = require('fs');

const assets = [
  '372c8eee55c83407.ltr.css',
  'static_font_4.ltr.css',
  'd6869724213eda0b.strings.js',
  '8f45a2aaa62a623f.en-IN.js',
  '7d97e58eef59af75.js'
];

async function download(file) {
  const url = `https://teamp091prototype.my.canva.site/bidvelocity-auction-marketplace/_assets/${file}`;
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        fs.writeFileSync(`D:/SOA/${file}`, data);
        console.log(`Saved ${file} (${data.length} bytes)`);
        resolve();
      });
    }).on('error', () => resolve());
  });
}

async function run() {
  for (const a of assets) {
    await download(a);
  }
}

run();
