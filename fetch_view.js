const https = require('https');
const fs = require('fs');

const url = 'https://www.canva.com/design/DAHcOtxVcxs/view';
https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
  console.log('Status:', res.statusCode);
  if (res.headers.location) console.log('Location:', res.headers.location);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Length:', data.length);
    fs.writeFileSync('D:/SOA/canva_design_view.html', data);
    const title = data.match(/<title>(.*?)<\/title>/i);
    console.log('Title:', title ? title[1] : 'none');
    const ogImg = data.match(/property="og:image"\s+content="([^"]+)"/i);
    console.log('OG Image:', ogImg ? ogImg[1] : 'none');
  });
}).on('error', err => console.error(err));
