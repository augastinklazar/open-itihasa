import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const WEB_DIR = path.join(ROOT, 'apps', 'web');
const OUT_DIR = path.join(ROOT, 'dist-exporters', 'kolibri');
const STAGING_DIR = path.join(OUT_DIR, '_staging');

execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-public-content.mjs')], {
  cwd: ROOT,
  stdio: 'inherit',
});

const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const webViteBin = path.join(WEB_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
const resolvedVite = fs.existsSync(webViteBin) ? webViteBin : viteBin;

// Build relative-path version (VITE_BASE=./) so Kolibri HTML5 zip serves from any content hash route
console.log('[build-kolibri] Building relative-base Vite bundle for Kolibri HTML5App...');
execFileSync(process.execPath, [resolvedVite, 'build', '--outDir', STAGING_DIR, '--emptyOutDir'], {
  cwd: WEB_DIR,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_BASE: './',
    VITE_SINGLEFILE: '0',
  },
});

fs.mkdirSync(OUT_DIR, { recursive: true });
const zipPath = path.join(OUT_DIR, 'open-itihasa-kolibri.zip');

await new Promise((resolve, reject) => {
  const output = fs.createWriteStream(zipPath);
  const archive = archiver('zip', { zlib: { level: 9 } });
  output.on('close', resolve);
  archive.on('error', reject);
  archive.pipe(output);
  archive.directory(STAGING_DIR, false);
  archive.finalize();
});

// Build ricecooker_manifest.json for NGO local-LAN Kolibri channel import
const chapterNodes = [];
const chaptersRoot = path.join(ROOT, 'content', 'chapters');
if (fs.existsSync(chaptersRoot)) {
  for (const gradeDir of fs.readdirSync(chaptersRoot, { withFileTypes: true })) {
    if (!gradeDir.isDirectory()) continue;
    const gradePath = path.join(chaptersRoot, gradeDir.name);
    for (const slugDir of fs.readdirSync(gradePath, { withFileTypes: true })) {
      if (!slugDir.isDirectory()) continue;
      const metaPath = path.join(gradePath, slugDir.name, 'meta.yaml');
      if (!fs.existsSync(metaPath)) continue;
      const meta = yaml.load(fs.readFileSync(metaPath, 'utf8')) || {};
      chapterNodes.push({
        source_id: meta.id || `${gradeDir.name}-${slugDir.name}`,
        title: `Class ${meta.grade}: ${meta.title}`,
        description: `${meta.book} (${meta.chapterNumber}) — ${meta.era}`,
        kind: 'html5',
        entry: `index.html#/chapter/${meta.grade}/${meta.slug || slugDir.name}`,
        license: 'CC BY-SA',
        author: 'Open Itihasa Contributors',
        tags: [...(meta.competencies || []), ...(meta.examTags || [])],
      });
    }
  }
}

const ricecookerManifest = {
  schema_version: '1.0',
  channel: {
    source_domain: 'openitihasa.org',
    source_id: 'open-itihasa-ncert-history-lab',
    title: 'Open Itihasa — NCERT History Lab (Classes 6-12)',
    description:
      'Offline-first interactive NCERT History lab with primary sources, Survey of India cartography, Ink problem spaces, and retrieval studio.',
    language: 'en',
    thumbnail: 'icons/icon.svg',
  },
  root_package: {
    zip_file: 'open-itihasa-kolibri.zip',
    kind: 'HTML5AppNode',
    license: 'CC BY-SA',
    copyright_holder: 'Open Itihasa Contributors',
    entry_file: 'index.html',
  },
  chapters: chapterNodes,
};

const manifestOut = path.join(OUT_DIR, 'ricecooker_manifest.json');
fs.writeFileSync(manifestOut, JSON.stringify(ricecookerManifest, null, 2) + '\n', 'utf8');

// Clean up temporary staging directory
fs.rmSync(STAGING_DIR, { recursive: true, force: true });

const zipMb = (fs.statSync(zipPath).size / (1024 * 1024)).toFixed(2);
console.log(
  `[build-kolibri] PASS: Built ${zipPath} (${zipMb} MB) and ${manifestOut} (${chapterNodes.length} chapters indexed).`,
);
