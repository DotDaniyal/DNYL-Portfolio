import fs from 'node:fs';

const script = fs.readFileSync('js/script.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

const matches = [...script.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map(m => m[1]);
const uniqueIds = [...new Set(matches)];

const missing = [];
for (const id of uniqueIds) {
  if (!html.includes(`id="${id}"`) && !html.includes(`id='${id}'`) && !html.includes(`id=${id}`)) {
    missing.push(id);
  }
}

console.log('Total unique IDs checked:', uniqueIds.length);
console.log('Missing IDs in index.html:', missing);
