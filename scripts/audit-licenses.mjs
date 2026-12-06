import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const APPROVED_SPDX = new Set(['MIT', 'CC-BY-SA-4.0', 'CC0-1.0']);
const REQUIRED_LICENSES = ['MIT.txt', 'CC-BY-SA-4.0.txt', 'CC0-1.0.txt'];
const REQUIRED_MAPPINGS = [
  { pattern: 'apps/web/**', expected: 'MIT' },
  { pattern: 'scripts/**', expected: 'MIT' },
  { pattern: 'packages/**', expected: 'MIT' },
  { pattern: '.github/**', expected: 'MIT' },
  { pattern: 'content/chapters/**', expected: 'CC-BY-SA-4.0' },
  { pattern: 'content/locales/**', expected: 'CC-BY-SA-4.0' },
  { pattern: 'content/daily/**', expected: 'CC-BY-SA-4.0' },
  { pattern: 'assets/media/**', expected: 'CC-BY-SA-4.0' },
  { pattern: 'data/maps/**', expected: 'CC0-1.0' },
  { pattern: 'content/syllabi/**', expected: 'CC0-1.0' },
];

const errors = [];

function addError(msg) {
  errors.push(msg);
}

// 1. Verify LICENSE and LICENSES/*.txt exist and are non-empty
if (!fs.existsSync(path.join(ROOT, 'LICENSE'))) {
  addError('Missing root LICENSE file.');
}
for (const file of REQUIRED_LICENSES) {
  const full = path.join(ROOT, 'LICENSES', file);
  if (!fs.existsSync(full) || fs.readFileSync(full, 'utf8').trim().length < 50) {
    addError(`Missing or incomplete license text: LICENSES/${file}`);
  }
}

// 2. Verify REUSE.toml exists and parses annotations
const reusePath = path.join(ROOT, 'REUSE.toml');
if (!fs.existsSync(reusePath)) {
  addError('Missing REUSE.toml.');
} else {
  const reuseText = fs.readFileSync(reusePath, 'utf8');
  if (!/version\s*=\s*1/.test(reuseText)) {
    addError('REUSE.toml must declare version = 1 (FSFE REUSE 3.3).');
  }

  // Parse [[annotations]] blocks
  const blocks = reuseText.split(/\[\[annotations\]\]/).slice(1);
  const annotations = [];
  for (const block of blocks) {
    const licMatch = /SPDX-License-Identifier\s*=\s*"([^"]+)"/.exec(block);
    const pathBlockMatch = /path\s*=\s*\[([\s\S]*?)\]/.exec(block);
    const singlePathMatch = /path\s*=\s*"([^"]+)"/.exec(block);
    const paths = [];
    if (pathBlockMatch) {
      for (const m of pathBlockMatch[1].matchAll(/"([^"]+)"/g)) {
        paths.push(m[1]);
      }
    } else if (singlePathMatch) {
      paths.push(singlePathMatch[1]);
    }
    if (licMatch) {
      const license = licMatch[1];
      if (!APPROVED_SPDX.has(license)) {
        addError(`REUSE.toml contains unapproved license "${license}". Approved: ${[...APPROVED_SPDX].join(', ')}`);
      }
      annotations.push({ license, paths });
    }
  }

  for (const req of REQUIRED_MAPPINGS) {
    const matched = annotations.some(
      (a) => a.license === req.expected && a.paths.includes(req.pattern),
    );
    if (!matched) {
      addError(`REUSE.toml missing required mapping: "${req.pattern}" -> ${req.expected}`);
    }
  }

  // Verify every tracked source file matches a REUSE.toml glob
  function globToRegex(glob) {
    const escaped = glob
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*\*/g, '<<GLOBSTAR>>')
      .replace(/\*/g, '[^/]*')
      .replace(/<<GLOBSTAR>>/g, '.*');
    return new RegExp(`^${escaped}$`);
  }

  const matchers = annotations.flatMap((a) =>
    a.paths.map((p) => ({ license: a.license, regex: globToRegex(p) })),
  );

  const SKIP_DIRS = new Set([
    'node_modules',
    '.git',
    'dist',
    'dist-exporters',
  ]);

  function walkFiles(dir, relPrefix = '') {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        // Skip synced copies inside apps/web/public/{content,maps,media} (covered by source trees)
        out.push(...walkFiles(path.join(dir, entry.name), rel));
      } else if (entry.isFile()) {
        out.push(rel);
      }
    }
    return out;
  }

  const allFiles = walkFiles(ROOT);
  for (const rel of allFiles) {
    const covered = matchers.some((m) => m.regex.test(rel));
    if (!covered) {
      addError(`File not covered by REUSE.toml: ${rel}`);
    }
  }
}

// 3. Audit assets/media/manifest.json for open licenses & full provenance
const mediaManifestPath = path.join(ROOT, 'assets', 'media', 'manifest.json');
if (!fs.existsSync(mediaManifestPath)) {
  addError('Missing assets/media/manifest.json.');
} else {
  const manifest = JSON.parse(fs.readFileSync(mediaManifestPath, 'utf8'));
  const plates = Array.isArray(manifest.plates) ? manifest.plates : [];
  if (plates.length < 12) {
    addError(`Expected at least 12 archival plates in assets/media/manifest.json, found ${plates.length}.`);
  }

  for (const plate of plates) {
    const label = plate.id || plate.file || 'unknown-plate';
    const lic = String(plate.license || '');
    if (!lic) {
      addError(`Media plate "${label}" missing license.`);
    } else if (/\bNC\b|-NC\b|NONCOMMERCIAL/i.test(lic) || /\bND\b|-ND\b|NODERIV/i.test(lic)) {
      addError(`Media plate "${label}" uses forbidden NC/ND license "${lic}".`);
    } else if (!['CC0-1.0', 'CC-BY-SA-4.0', 'CC-BY-4.0'].includes(lic)) {
      addError(`Media plate "${label}" uses non-DPGA license "${lic}".`);
    }

    if (!plate.source_url || !String(plate.source_url).trim()) {
      addError(`Media plate "${label}" missing source_url.`);
    }
    if (!plate.attribution || !String(plate.attribution).trim()) {
      addError(`Media plate "${label}" missing attribution.`);
    }
    if (!plate.alt_text || String(plate.alt_text).trim().length < 10) {
      addError(`Media plate "${label}" missing descriptive alt_text.`);
    }

    const relFile = String(plate.file || '');
    const fileCandidates = [
      path.join(ROOT, 'assets', 'media', relFile),
      path.join(ROOT, 'assets', 'media', 'plates', path.basename(relFile)),
      path.join(ROOT, relFile),
    ];
    const foundFile = fileCandidates.find((p) => fs.existsSync(p));
    if (!foundFile) {
      addError(`Media plate "${label}" file not found on disk (${relFile}).`);
    } else if (foundFile.endsWith('.svg')) {
      const svg = fs.readFileSync(foundFile, 'utf8');
      if (/https?:\/\/[^\s"'<>]+/i.test(svg.replace(/xmlns(:[a-z0-9]+)?="http:\/\/www\.w3\.org\/[^"]+"/gi, ''))) {
        addError(`SVG plate "${label}" contains external HTTP(S) reference; plates must be self-contained.`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`[audit-licenses] FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('[audit-licenses] PASS: FSFE REUSE 3.3 coverage, LICENSES/, and media provenance verified.');
