import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'apps', 'web', 'dist');

const MAX_ENTRY_JS_GZIP_BYTES = 180 * 1024; // 180 kB
const MAX_MEDIA_ASSET_BYTES = 150 * 1024; // 150 KB
const MAX_TOTAL_DIST_BYTES = 250 * 1024 * 1024; // 250 MB

const errors = [];

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

if (!fs.existsSync(DIST_DIR)) {
  console.error(`[check-budgets] ERROR: Build output not found at ${DIST_DIR}. Run npm run build first.`);
  process.exit(1);
}

// 1. Required GitHub Pages & Android TWA markers
const requiredFiles = [
  'index.html',
  '404.html',
  '.nojekyll',
  path.join('.well-known', 'assetlinks.json'),
];
for (const rel of requiredFiles) {
  const full = path.join(DIST_DIR, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required dist file: ${rel}`);
  }
}

// 2. Parse entry script(s) from dist/index.html & measure exact gzip sizes of all JS chunks
const indexHtmlPath = path.join(DIST_DIR, 'index.html');
let entryChunkFiles = [];
if (fs.existsSync(indexHtmlPath)) {
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  for (const m of html.matchAll(/<script[^>]+type="module"[^>]+src="([^"]+)"/g)) {
    const src = m[1].replace(/^\/open-itihasa\//, '').replace(/^\.\//, '').replace(/^\//, '');
    entryChunkFiles.push(src);
  }
}

const allDistFiles = walkFiles(DIST_DIR);
const jsFiles = allDistFiles.filter((f) => f.endsWith('.js') && !f.endsWith('sw.js') && !f.includes('workbox-'));

console.log('[check-budgets] JS chunk sizes:');
let entryGzipTotal = 0;
for (const file of jsFiles) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  const buf = fs.readFileSync(file);
  const gz = zlib.gzipSync(buf, { level: 9 }).length;
  const isEntry = entryChunkFiles.some((e) => rel.endsWith(e) || path.basename(e) === path.basename(rel));
  if (isEntry) {
    entryGzipTotal += gz;
  }
  console.log(
    `  ${isEntry ? '[ENTRY]' : '[CHUNK]'} ${rel}: ${(buf.length / 1024).toFixed(2)} KB raw | ${(gz / 1024).toFixed(2)} KB (${gz} B) gzip`,
  );
}

if (entryChunkFiles.length === 0) {
  errors.push('Could not identify entry module <script> in dist/index.html.');
} else if (entryGzipTotal > MAX_ENTRY_JS_GZIP_BYTES) {
  errors.push(
    `Core entry JS gzip size ${(entryGzipTotal / 1024).toFixed(2)} KB exceeds 180 KB (${MAX_ENTRY_JS_GZIP_BYTES} B) budget.`,
  );
}

// 3. Check every media asset <= 150 KB
const mediaDir = path.join(DIST_DIR, 'media');
const mediaFiles = walkFiles(mediaDir);
let maxMediaBytes = 0;
for (const file of mediaFiles) {
  const size = fs.statSync(file).size;
  if (size > maxMediaBytes) maxMediaBytes = size;
  if (size > MAX_MEDIA_ASSET_BYTES) {
    const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
    errors.push(`Media asset ${rel} is ${(size / 1024).toFixed(2)} KB (> 150 KB limit).`);
  }
}

// 4. Total dist/ size <= 250 MB
let totalDistBytes = 0;
for (const file of allDistFiles) {
  totalDistBytes += fs.statSync(file).size;
}
if (totalDistBytes > MAX_TOTAL_DIST_BYTES) {
  errors.push(
    `Total dist/ size ${(totalDistBytes / (1024 * 1024)).toFixed(2)} MB exceeds 250 MB budget.`,
  );
}

console.log(
  `[check-budgets] Summary: entryJS=${(entryGzipTotal / 1024).toFixed(2)} KB gzip (limit 180 KB), maxMedia=${(maxMediaBytes / 1024).toFixed(2)} KB (limit 150 KB), totalDist=${(totalDistBytes / (1024 * 1024)).toFixed(2)} MB (limit 250 MB), files=${allDistFiles.length}`,
);

if (errors.length > 0) {
  console.error(`[check-budgets] FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('[check-budgets] PASS: All bundle, media, and deployment artifact checks succeeded.');
