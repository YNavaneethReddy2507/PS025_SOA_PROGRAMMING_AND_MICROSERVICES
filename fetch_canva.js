const https = require('https');
const fs = require('fs');

const url = 'https://teamp091prototype.my.canva.site/bidvelocity-auction-marketplace';
console.log('Fetching', url);

https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' } }, (res) => {
  console.log('Status code:', res.statusCode);
  if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
    console.log('Redirect to:', res.headers.location);
  }
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('HTML Length:', data.length);
    fs.writeFileSync('D:/SOA/canva_dump.html', data);
    const title = data.match(/<title>(.*?)<\/title>/i);
    console.log('Title:', title ? title[1] : 'No title');
    
    // Check if there are schema.org, openGraph, or bootstrap data
    const ogImage = data.match(/property="og:image"\s+content="([^"]+)"/i);
    const ogTitle = data.match(/property="og:title"\s+content="([^"]+)"/i);
    const ogDesc = data.match(/property="og:description"\s+content="([^"]+)"/i);
    console.log('OG Title:', ogTitle ? ogTitle[1] : 'None');
    console.log('OG Desc:', ogDesc ? ogDesc[1] : 'None');
    console.log('OG Image:', ogImage ? ogImage[1] : 'None');
  });
}).on('error', err => console.error('Error:', err.message));
