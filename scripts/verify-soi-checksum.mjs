import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MAPS_DIR = path.join(ROOT, 'data', 'maps');
const SOI_MAP_PATH = path.join(MAPS_DIR, 'india-soi-verified.topo.json');
const SOI_SHA_PATH = path.join(MAPS_DIR, 'soi.sha256');

function fail(message) {
  console.error(`[verify-soi-checksum] ERROR: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(SOI_MAP_PATH)) {
  fail(`Missing Survey of India TopoJSON file: ${SOI_MAP_PATH}`);
}

if (!fs.existsSync(SOI_SHA_PATH)) {
  fail(`Missing Survey of India SHA-256 file: ${SOI_SHA_PATH}`);
}

const expectedRaw = fs.readFileSync(SOI_SHA_PATH, 'utf8').trim();
if (!expectedRaw) {
  fail(`SHA-256 file is empty: ${SOI_SHA_PATH}`);
}

const expectedHash = expectedRaw.split(/\s+/)[0].toLowerCase();
if (!/^[a-f0-9]{64}$/.test(expectedHash)) {
  fail(`Invalid SHA-256 digest format in ${SOI_SHA_PATH}: "${expectedRaw}"`);
}

const actualHash = crypto
  .createHash('sha256')
  .update(fs.readFileSync(SOI_MAP_PATH))
  .digest('hex')
  .toLowerCase();

if (actualHash !== expectedHash) {
  fail(
    `SHA-256 mismatch for india-soi-verified.topo.json!\n  Expected: ${expectedHash}\n  Actual:   ${actualHash}`
  );
}

console.log(`[verify-soi-checksum] PASS: india-soi-verified.topo.json matches SHA-256 ${actualHash}`);
