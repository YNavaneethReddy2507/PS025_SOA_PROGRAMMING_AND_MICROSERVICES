const https = require('https');
const fs = require('fs');

async function fetchUrl(url, savePath) {
  console.log('Fetching', url);
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
      console.log(url, 'Status:', res.statusCode);
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        console.log('Redirecting to:', res.headers.location);
        return resolve(fetchUrl(res.headers.location, savePath));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        fs.writeFileSync(savePath, data);
        console.log(`Saved ${data.length} bytes to ${savePath}`);
        resolve(data);
      });
    }).on('error', reject);
  });
}

async function main() {
  try {
    await fetchUrl('https://teamp091prototype.my.canva.site/bidvelocity-auction-marketplace/_assets/remote/embed/codelet/crqz96cgzpm70ysg/index.html', 'D:/SOA/canva_embed1.html');
  } catch (e) {
    console.error('Embed 1 error:', e.message);
  }

  try {
    await fetchUrl('https://canva-hosted-embed.com/codelet/DP_813b7dec48b847a5a459e58379ac6547/crqz96cgzpm70ysg', 'D:/SOA/canva_embed2.html');
  } catch (e) {
    console.error('Embed 2 error:', e.message);
  }
}

main();
