import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');

// Find all src="..." and href="..." references
const assetRegex = /(?:src|href)=["']([^"']+)["']/g;
const matches = [...html.matchAll(assetRegex)].map(m => m[1]);

const missingAssets = [];
const checked = new Set();

for (let url of matches) {
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('#') || url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('javascript:')) {
    continue;
  }

  // Strip query strings or hash fragments
  const cleanUrl = url.split('?')[0].split('#')[0];
  if (!cleanUrl || checked.has(cleanUrl)) continue;
  checked.add(cleanUrl);

  // Check path relative to root
  const filePath = cleanUrl.startsWith('/') ? cleanUrl.slice(1) : cleanUrl;
  if (!fs.existsSync(filePath)) {
    missingAssets.push(cleanUrl);
  }
}

console.log('Total local asset URLs checked:', checked.size);
console.log('Missing local asset files on disk:', missingAssets);
