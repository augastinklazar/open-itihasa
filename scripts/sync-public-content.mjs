import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CONTENT_SRC = path.join(ROOT, 'content');
const MAPS_SRC = path.join(ROOT, 'data', 'maps');
const MEDIA_SRC = path.join(ROOT, 'assets', 'media');

const PUBLIC_DIR = path.join(ROOT, 'apps', 'web', 'public');
const CONTENT_DEST = path.join(PUBLIC_DIR, 'content');
const MAPS_DEST = path.join(PUBLIC_DIR, 'maps');
const MEDIA_DEST = path.join(PUBLIC_DIR, 'media');

function resetDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return 0;
  fs.mkdirSync(dest, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      count += copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      count += 1;
    }
  }
  return count;
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

resetDir(CONTENT_DEST);
resetDir(MAPS_DEST);
resetDir(MEDIA_DEST);

const contentFiles = copyDirRecursive(CONTENT_SRC, CONTENT_DEST);

// Copy TopoJSON maps
let mapCount = 0;
if (fs.existsSync(MAPS_SRC)) {
  for (const file of fs.readdirSync(MAPS_SRC)) {
    if (file.endsWith('.topo.json')) {
      fs.copyFileSync(path.join(MAPS_SRC, file), path.join(MAPS_DEST, file));
      mapCount += 1;
    }
  }
}

// Copy media manifest and SVG plates
let mediaCount = 0;
const mediaManifestSrc = path.join(MEDIA_SRC, 'manifest.json');
if (fs.existsSync(mediaManifestSrc)) {
  fs.copyFileSync(mediaManifestSrc, path.join(MEDIA_DEST, 'manifest.json'));
  mediaCount += 1;
}
const platesSrc = path.join(MEDIA_SRC, 'plates');
const platesDest = path.join(MEDIA_DEST, 'plates');
if (fs.existsSync(platesSrc)) {
  fs.mkdirSync(platesDest, { recursive: true });
  for (const file of fs.readdirSync(platesSrc)) {
    if (file.endsWith('.svg')) {
      fs.copyFileSync(path.join(platesSrc, file), path.join(platesDest, file));
      mediaCount += 1;
    }
  }
}

// Load syllabus metadata for fallback statusNote / edition_status enrichment
const syllabusById = new Map();
const ncertSyllabus = readJsonSafe(path.join(CONTENT_SRC, 'syllabi', 'ncert-2026-27.json'));
if (ncertSyllabus && Array.isArray(ncertSyllabus.chapters)) {
  for (const ch of ncertSyllabus.chapters) {
    if (ch && ch.id) syllabusById.set(ch.id, ch);
  }
}

// Emit meta.json alongside meta.yaml in public/ and build chapters-index.json
const chaptersIndex = [];
const chaptersDestRoot = path.join(CONTENT_DEST, 'chapters');
if (fs.existsSync(chaptersDestRoot)) {
  for (const gradeDir of fs.readdirSync(chaptersDestRoot, { withFileTypes: true })) {
    if (!gradeDir.isDirectory()) continue;
    const gradePath = path.join(chaptersDestRoot, gradeDir.name);
    for (const slugDir of fs.readdirSync(gradePath, { withFileTypes: true })) {
      if (!slugDir.isDirectory()) continue;
      const chapPath = path.join(gradePath, slugDir.name);
      const metaYamlPath = path.join(chapPath, 'meta.yaml');
      if (!fs.existsSync(metaYamlPath)) continue;

      const parsed = yaml.load(fs.readFileSync(metaYamlPath, 'utf8'));
      if (!parsed || typeof parsed !== 'object') continue;

      fs.writeFileSync(
        path.join(chapPath, 'meta.json'),
        JSON.stringify(parsed, null, 2) + '\n',
        'utf8',
      );

      const syllabusEntry = parsed.id ? syllabusById.get(parsed.id) : undefined;
      const hasLessons = fs.existsSync(path.join(chapPath, 'lessons.json'));
      const unitOverrides = readJsonSafe(path.join(chapPath, 'unit_overrides.json'));
      const crossLinks = Array.isArray(unitOverrides?.crossLinks)
        ? unitOverrides.crossLinks.map((link) => ({
            chapterId: link.chapterId,
            grade: link.grade,
            slug: link.slug,
            title: link.title,
            relation: link.relation,
          }))
        : [];
      const statusNote = parsed.statusNote ?? syllabusEntry?.statusNote;
      const editionStatus = parsed.edition_status ?? syllabusEntry?.edition_status ?? 'active';
      const contentAdvisoryRequired = Boolean(parsed.content_advisory?.required);

      chaptersIndex.push({
        id: parsed.id,
        slug: parsed.slug || slugDir.name,
        grade: parsed.grade,
        title: parsed.title,
        subtitle: parsed.subtitle || '',
        chapterNumber: parsed.chapterNumber,
        theme: parsed.theme,
        era: parsed.era,
        region: parsed.region || '',
        edition_status: editionStatus,
        ...(statusNote ? { statusNote } : {}),
        syllabus_track: parsed.syllabus_track,
        archetypes: parsed.archetypes || [],
        plateIds: parsed.plateIds || [],
        examTags: parsed.examTags || [],
        hasLessons,
        contentAdvisoryRequired,
        sparkHook: typeof unitOverrides?.sparkHook === 'string' ? unitOverrides.sparkHook : '',
        crossLinks,
      });
    }
  }
}

chaptersIndex.sort((a, b) => (a.grade - b.grade) || String(a.slug).localeCompare(String(b.slug)));
fs.writeFileSync(
  path.join(CONTENT_DEST, 'chapters-index.json'),
  JSON.stringify({ version: '2026-27.2', chapters: chaptersIndex }, null, 2) + '\n',
  'utf8',
);

console.log(
  `[sync-public-content] Synced ${contentFiles} content files, ${mapCount} TopoJSON maps, ${mediaCount} media files, and ${chaptersIndex.length} playable chapters into apps/web/public/.`,
);
