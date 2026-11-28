const fs = require('fs');

const html = fs.readFileSync('D:/SOA/edge_rendered.html', 'utf8');
console.log('Edge HTML length:', html.length);

// Extract all text inside tags
const cleanText = html.replace(/<style[\s\S]*?<\/style>/gi, '')
                      .replace(/<script[\s\S]*?<\/script>/gi, '')
                      .replace(/<[^>]+>/g, '\n')
                      .split('\n')
                      .map(s => s.trim())
                      .filter(s => s.length > 0);

console.log('--- ALL TEXT ELEMENTS FOUND ---');
console.log(cleanText.slice(0, 100));

// Extract all img tags
const imgTags = html.match(/<img[^>]+>/gi) || [];
console.log('\n--- ALL IMG TAGS ---');
console.log(imgTags);

// Extract all iframes
const iframes = html.match(/<iframe[^>]+>/gi) || [];
console.log('\n--- ALL IFRAME TAGS ---');
console.log(iframes);
