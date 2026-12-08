import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const VALID_TRACKS = new Set([
  'ncf_se_2026',
  'legacy_cbse_2025',
  'cuet_314',
  'upsc_foundation',
]);
const VALID_STATUS = new Set(['active', 'under_revision', 'archived']);
const VALID_BASEMAPS = new Set([
  'india-soi-verified',
  'india-physical-relief',
  'world-trade-routes',
]);
const VALID_Q_TYPES = new Set([
  'recall',
  'assertion_reason',
  'chronology',
  'source_inference',
  'map_identification',
]);
const VALID_DIFFICULTIES = new Set(['standard', 'cuet_upsc']);
const VALID_BIG_SIX = new Set([
  'evidence',
  'significance',
  'continuity_change',
  'cause_consequence',
  'perspective',
  'ethical_dimension',
]);
const VALID_LESSON_KINDS = new Set(['concept', 'synthesis']);
const VALID_TEXTBOOK_BLOCK_KINDS = new Set([
  'story-beat',
  'artifact-lens',
  'map-story',
  'cause-flow',
  'primary-voice',
  'quick-check',
  'key-takeaway',
]);
const VALID_CAUSE_FLOW_STAGES = new Set(['Cause', 'Turning Point', 'Outcome']);
const VALID_RETENTION_TYPES = new Set([
  'artifact-xray',
  'domino-chain',
  'time-glitch',
  'rulers-dilemma',
  'route-weaver',
  'bias-decoder',
  'stratigraphy-dig',
  'meanwhile-world',
  'broadsheet-forge',
]);

const TRAUMA_INFORMED_CHAPTERS = new Set([
  'c8-p1-ch04-colonial-era',
  'c8-p2-ch02-long-road-independence',
  'c10-ch02-nationalism-india',
  'c11-t06-displacing-indigenous',
  'c12-t10-rebels-and-raj',
  'c12-t11-mahatma-gandhi',
]);
const CLASS_8_PART2_UNDER_REVISION = new Set([
  'c8-p2-ch02-long-road-independence',
  'c8-p2-ch03-indian-architecture',
  'c8-p2-ch08-cultural-currents',
]);

let lessonsCount = 0;

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function readJson(filePath, label) {
  if (!fs.existsSync(filePath)) {
    fail(`Missing ${label}: ${path.relative(ROOT, filePath)}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    fail(`Invalid JSON in ${path.relative(ROOT, filePath)}: ${err.message}`);
    return null;
  }
}

// 1. Validate media manifest & collect valid plateIds
const mediaManifest = readJson(
  path.join(ROOT, 'assets', 'media', 'manifest.json'),
  'media manifest',
);
const validPlateIds = new Set();
if (mediaManifest && Array.isArray(mediaManifest.plates)) {
  for (const plate of mediaManifest.plates) {
    if (plate.id) validPlateIds.add(plate.id);
  }
} else {
  fail('assets/media/manifest.json must contain a "plates" array.');
}

// 2. Validate syllabus manifests
const syllabusFiles = [
  { file: 'ncert-2026-27.json', requireCount: 46 },
  { file: 'ncert-legacy.json', requireCount: null },
  { file: 'cuet-314.json', requireCount: null },
];
const playableSyllabusByDir = new Map();

for (const spec of syllabusFiles) {
  const full = path.join(ROOT, 'content', 'syllabi', spec.file);
  const data = readJson(full, `syllabus ${spec.file}`);
  if (!data) continue;
  if (!Array.isArray(data.chapters)) {
    fail(`${spec.file}: "chapters" must be an array.`);
    continue;
  }
  if (spec.requireCount !== null && data.chapters.length !== spec.requireCount) {
    fail(
      `${spec.file}: expected exactly ${spec.requireCount} chapters, found ${data.chapters.length}.`,
    );
  }
  for (const ch of data.chapters) {
    const ref = `${spec.file}#${ch.id || 'unknown'}`;
    if (!ch.id || !ch.title || !ch.book || !ch.theme) {
      fail(`${ref}: missing id, title, book, or theme.`);
    }
    if (typeof ch.grade !== 'number' || ch.grade < 6 || ch.grade > 12) {
      fail(`${ref}: invalid grade "${ch.grade}".`);
    }
    if (!VALID_STATUS.has(ch.edition_status)) {
      fail(`${ref}: invalid edition_status "${ch.edition_status}".`);
    }
    if (!VALID_TRACKS.has(ch.syllabus_track)) {
      fail(`${ref}: invalid syllabus_track "${ch.syllabus_track}".`);
    }
    if (!Array.isArray(ch.competencies) || ch.competencies.length === 0) {
      fail(`${ref}: competencies must be a non-empty array.`);
    }
    if (!Array.isArray(ch.archetypes) || ch.archetypes.length === 0) {
      fail(`${ref}: archetypes must be a non-empty array.`);
    }
    if (ch.playable === true && (spec.file === 'ncert-2026-27.json' || spec.file === 'cuet-314.json')) {
      if (!ch.slug) {
        fail(`${ref}: playable chapter missing slug.`);
      } else if (spec.file === 'cuet-314.json' && ch.grade !== 12) {
        fail(`${ref}: playable CUET 314 unit must map to grade 12 (found grade ${ch.grade}).`);
      } else {
        const dir = path.join(ROOT, 'content', 'chapters', `class-${ch.grade}`, ch.slug);
        if (!fs.existsSync(dir)) {
          fail(`${ref}: playable chapter directory missing (${path.relative(ROOT, dir)}).`);
        }
        if (spec.file === 'ncert-2026-27.json') {
          playableSyllabusByDir.set(`class-${ch.grade}/${ch.slug}`, ch);
        }
      }
    }
    if (spec.file === 'ncert-2026-27.json' && CLASS_8_PART2_UNDER_REVISION.has(ch.id)) {
      if (ch.edition_status !== 'under_revision' || typeof ch.statusNote !== 'string' || !ch.statusNote.trim()) {
        fail(`${ref}: Class 8 Part 2 chapter must retain edition_status "under_revision" and a non-empty statusNote.`);
      }
    }
  }
}

// 3. Validate daily manifest
const daily = readJson(path.join(ROOT, 'content', 'daily', 'manifest.json'), 'daily manifest');
if (daily) {
  if (!Array.isArray(daily.puzzles) || daily.puzzles.length < 14) {
    fail(
      `content/daily/manifest.json: expected >= 14 puzzles, found ${Array.isArray(daily.puzzles) ? daily.puzzles.length : 0}.`,
    );
  } else {
    for (const p of daily.puzzles) {
      if (!p.id || !p.title || !p.answer || !p.explanation) {
        fail(`daily puzzle "${p.id || 'unknown'}": missing required fields.`);
      }
      if (!validPlateIds.has(p.plateId)) {
        fail(`daily puzzle "${p.id}": unknown plateId "${p.plateId}".`);
      }
      if (!Array.isArray(p.coordinates) || p.coordinates.length !== 2) {
        fail(`daily puzzle "${p.id}": coordinates must be [lon, lat].`);
      }
      if (!Array.isArray(p.hints) || p.hints.length === 0) {
        fail(`daily puzzle "${p.id}": hints must be non-empty.`);
      }
    }
  }
}

// 4. Validate all 7 locales against en.json
const REQUIRED_LOCALES = ['en', 'hi', 'ta', 'bn', 'ml', 'te', 'ur'];
function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full));
    } else {
      keys.push([full, v]);
    }
  }
  return keys;
}

const extractPlaceholders = (str) =>
  [...String(str).matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();

const enLocale = readJson(path.join(ROOT, 'content', 'locales', 'en.json'), 'locale en');
const enEntries = enLocale ? flattenKeys(enLocale) : [];
for (const lang of REQUIRED_LOCALES) {
  const loc = readJson(path.join(ROOT, 'content', 'locales', `${lang}.json`), `locale ${lang}`);
  if (!loc) continue;
  const map = new Map(flattenKeys(loc));
  for (const [key, enVal] of enEntries) {
    if (!map.has(key) || typeof map.get(key) !== 'string' || !map.get(key).trim()) {
      fail(`content/locales/${lang}.json: missing or empty key "${key}".`);
      continue;
    }
    const expectedPh = extractPlaceholders(enVal);
    const actualPh = extractPlaceholders(map.get(key));
    if (expectedPh.join(',') !== actualPh.join(',')) {
      fail(
        `content/locales/${lang}.json: placeholder mismatch for "${key}" (expected {${expectedPh.join('},{')}}, found {${actualPh.join('},{')}}).`,
      );
    }
  }
}

// 5. Validate all chapter cartridges
const chaptersRoot = path.join(ROOT, 'content', 'chapters');
const chapterDirs = [];
if (fs.existsSync(chaptersRoot)) {
  for (const gradeEntry of fs.readdirSync(chaptersRoot, { withFileTypes: true })) {
    if (!gradeEntry.isDirectory()) continue;
    const gradeDir = path.join(chaptersRoot, gradeEntry.name);
    for (const slugEntry of fs.readdirSync(gradeDir, { withFileTypes: true })) {
      if (!slugEntry.isDirectory()) continue;
      if (!/^[a-z0-9-]+$/.test(slugEntry.name)) {
        fail(`Invalid chapter directory name (non-slug characters): ${gradeEntry.name}/${slugEntry.name}`);
        continue;
      }
      chapterDirs.push({
        gradeDir: gradeEntry.name,
        slug: slugEntry.name,
        fullPath: path.join(gradeDir, slugEntry.name),
      });
    }
  }
}

if (chapterDirs.length !== 46) {
  fail(`Expected exactly 46 playable chapter cartridges, found ${chapterDirs.length}.`);
}

for (const chDir of chapterDirs) {
  const relDir = `content/chapters/${chDir.gradeDir}/${chDir.slug}`;
  const requiredFiles = [
    'meta.yaml',
    'story.ink',
    'story.ink.json',
    'sources.json',
    'map_points.json',
    'timeline.json',
    'retrieval_cards.json',
    'teacher_guide.md',
    'unit_overrides.json',
  ];
  for (const f of requiredFiles) {
    if (!fs.existsSync(path.join(chDir.fullPath, f))) {
      fail(`${relDir}: missing required file ${f}`);
    }
  }

  // meta.yaml
  let meta = null;
  const metaPath = path.join(chDir.fullPath, 'meta.yaml');
  if (fs.existsSync(metaPath)) {
    try {
      meta = yaml.load(fs.readFileSync(metaPath, 'utf8'));
    } catch (err) {
      fail(`${relDir}/meta.yaml: YAML parse error: ${err.message}`);
    }
  }
  if (!meta || typeof meta !== 'object') {
    fail(`${relDir}/meta.yaml: invalid metadata object.`);
    continue;
  }

  for (const reqField of ['id', 'slug', 'grade', 'book', 'chapterNumber', 'title', 'theme', 'era']) {
    if (meta[reqField] === undefined || meta[reqField] === '') {
      fail(`${relDir}/meta.yaml: missing "${reqField}".`);
    }
  }
  const syllabusChapter = playableSyllabusByDir.get(`${chDir.gradeDir}/${chDir.slug}`);
  if (!syllabusChapter) {
    fail(`${relDir}/meta.yaml: no playable entry found in ncert-2026-27.json for ${chDir.gradeDir}/${chDir.slug}.`);
  } else {
    if (meta.id !== syllabusChapter.id) {
      fail(`${relDir}/meta.yaml: meta.id "${meta.id}" !== syllabusChapter.id "${syllabusChapter.id}".`);
    }
    if (meta.slug !== syllabusChapter.slug) {
      fail(`${relDir}/meta.yaml: meta.slug "${meta.slug}" !== syllabusChapter.slug "${syllabusChapter.slug}".`);
    }
    if (meta.grade !== syllabusChapter.grade) {
      fail(`${relDir}/meta.yaml: meta.grade "${meta.grade}" !== syllabusChapter.grade "${syllabusChapter.grade}".`);
    }
  }
  if (!VALID_TRACKS.has(meta.syllabus_track)) {
    fail(`${relDir}/meta.yaml: invalid syllabus_track "${meta.syllabus_track}".`);
  }
  if (!VALID_STATUS.has(meta.edition_status)) {
    fail(`${relDir}/meta.yaml: invalid edition_status "${meta.edition_status}".`);
  }
  if (!Array.isArray(meta.bigSixFocus) || meta.bigSixFocus.length === 0) {
    fail(`${relDir}/meta.yaml: bigSixFocus must be non-empty.`);
  } else {
    for (const tag of meta.bigSixFocus) {
      if (!VALID_BIG_SIX.has(tag)) {
        fail(`${relDir}/meta.yaml: invalid bigSixFocus tag "${tag}".`);
      }
    }
  }
  if (Array.isArray(meta.plateIds)) {
    for (const pid of meta.plateIds) {
      if (!validPlateIds.has(pid)) {
        fail(`${relDir}/meta.yaml: unknown plateId "${pid}".`);
      }
    }
  }
  if (CLASS_8_PART2_UNDER_REVISION.has(meta.id)) {
    if (meta.edition_status !== 'under_revision' || typeof meta.statusNote !== 'string' || !meta.statusNote.trim()) {
      fail(`${relDir}/meta.yaml: Class 8 Part 2 chapter must retain edition_status "under_revision" and non-empty statusNote.`);
    }
  }
  if (TRAUMA_INFORMED_CHAPTERS.has(meta.id)) {
    if (
      !meta.content_advisory ||
      meta.content_advisory.required !== true ||
      typeof meta.content_advisory.summary !== 'string' ||
      !meta.content_advisory.summary.trim() ||
      typeof meta.content_advisory.reflectionPrompt !== 'string' ||
      !meta.content_advisory.reflectionPrompt.trim()
    ) {
      fail(`${relDir}/meta.yaml: trauma-informed chapter must define content_advisory (required: true, summary, reflectionPrompt).`);
    }
  }
  if (!Array.isArray(meta.citations) || meta.citations.length < 2) {
    fail(`${relDir}/meta.yaml: expected >= 2 verified citations, found ${Array.isArray(meta.citations) ? meta.citations.length : 0}.`);
  } else {
    meta.citations.forEach((cit, idx) => {
      if (
        !cit ||
        typeof cit.title !== 'string' ||
        !cit.title.trim() ||
        typeof cit.authorOrBody !== 'string' ||
        !cit.authorOrBody.trim() ||
        typeof cit.archiveOrPublisher !== 'string' ||
        !cit.archiveOrPublisher.trim() ||
        !String(cit.yearOrEdition ?? '').trim()
      ) {
        fail(`${relDir}/meta.yaml: citations[${idx}] must include non-empty title, authorOrBody, archiveOrPublisher, and yearOrEdition.`);
      }
    });
  }

  // story.ink.json
  const inkJson = readJson(path.join(chDir.fullPath, 'story.ink.json'), `${relDir}/story.ink.json`);
  if (inkJson && (!inkJson.inkVersion || !Array.isArray(inkJson.root))) {
    fail(`${relDir}/story.ink.json: missing inkVersion or root container.`);
  }

  // sources.json
  const sources = readJson(path.join(chDir.fullPath, 'sources.json'), `${relDir}/sources.json`);
  if (sources) {
    if (sources.chapterId !== meta.id) {
      fail(`${relDir}/sources.json: chapterId "${sources.chapterId}" !== meta.id "${meta.id}".`);
    }
    const sourceIdSet = new Set();
    if (!Array.isArray(sources.sources) || sources.sources.length === 0) {
      fail(`${relDir}/sources.json: sources must be non-empty.`);
    } else {
      for (const s of sources.sources) {
        sourceIdSet.add(s.id);
        if (s.plateId && !validPlateIds.has(s.plateId)) {
          fail(`${relDir}/sources.json (${s.id}): unknown plateId "${s.plateId}".`);
        }
        if (!Array.isArray(s.hotspots)) {
          fail(`${relDir}/sources.json (${s.id}): hotspots must be an array.`);
        } else {
          for (const hs of s.hotspots) {
            if (typeof hs.x !== 'number' || hs.x < 0 || hs.x > 800 || typeof hs.y !== 'number' || hs.y < 0 || hs.y > 560) {
              fail(`${relDir}/sources.json (${s.id}/${hs.id}): hotspot coordinates (${hs.x}, ${hs.y}) out of 800x560 viewBox.`);
            }
          }
        }
      }
    }
    if (!Array.isArray(sources.corroborations)) {
      fail(`${relDir}/sources.json: corroborations must be an array.`);
    } else {
      for (const c of sources.corroborations) {
        if (!Array.isArray(c.sourceIds) || c.sourceIds.length === 0) {
          fail(`${relDir}/sources.json (${c.id}): corroboration missing sourceIds.`);
        } else {
          for (const refId of c.sourceIds) {
            if (!sourceIdSet.has(refId)) {
              fail(`${relDir}/sources.json (${c.id}): broken sourceIds reference "${refId}".`);
            }
          }
        }
      }
    }
  }

  // map_points.json
  const mapPoints = readJson(path.join(chDir.fullPath, 'map_points.json'), `${relDir}/map_points.json`);
  if (mapPoints) {
    if (mapPoints.chapterId !== meta.id) {
      fail(`${relDir}/map_points.json: chapterId "${mapPoints.chapterId}" !== meta.id "${meta.id}".`);
    }
    if (!VALID_BASEMAPS.has(mapPoints.basemap)) {
      fail(`${relDir}/map_points.json: invalid basemap "${mapPoints.basemap}".`);
    }
    if (!Array.isArray(mapPoints.points) || mapPoints.points.length === 0) {
      fail(`${relDir}/map_points.json: points must be non-empty.`);
    } else {
      for (const pt of mapPoints.points) {
        if (typeof pt.lat !== 'number' || pt.lat < -90 || pt.lat > 90 || typeof pt.lon !== 'number' || pt.lon < -180 || pt.lon > 180) {
          fail(`${relDir}/map_points.json (${pt.id}): invalid lat/lon (${pt.lat}, ${pt.lon}).`);
        }
        if (pt.plateId && !validPlateIds.has(pt.plateId)) {
          fail(`${relDir}/map_points.json (${pt.id}): unknown plateId "${pt.plateId}".`);
        }
      }
      if (chDir.slug === 'nationalism-in-india') {
        const boardPts = mapPoints.points.filter((pt) => pt.isBoardMapPoint === true);
        if (boardPts.length < 8) {
          fail(`${relDir}/map_points.json: expected >= 8 CBSE Board Map points, found ${boardPts.length}.`);
        }
      }
    }
  }

  // timeline.json
  const timeline = readJson(path.join(chDir.fullPath, 'timeline.json'), `${relDir}/timeline.json`);
  if (timeline) {
    if (timeline.chapterId !== meta.id) {
      fail(`${relDir}/timeline.json: chapterId "${timeline.chapterId}" !== meta.id "${meta.id}".`);
    }
    if (!Array.isArray(timeline.events) || timeline.events.length === 0) {
      fail(`${relDir}/timeline.json: events must be non-empty.`);
    } else {
      for (let i = 0; i < timeline.events.length; i++) {
        const ev = timeline.events[i];
        if (typeof ev.year !== 'number' || !ev.title || !ev.yearLabel) {
          fail(`${relDir}/timeline.json (${ev.id}): invalid event fields.`);
        }
        if (i > 0 && typeof timeline.events[i - 1].year === 'number' && typeof ev.year === 'number' && ev.year < timeline.events[i - 1].year) {
          fail(`${relDir}/timeline.json (${ev.id}): events out of chronological order (${timeline.events[i - 1].year} -> ${ev.year}).`);
        }
        if (ev.plateId && !validPlateIds.has(ev.plateId)) {
          fail(`${relDir}/timeline.json (${ev.id}): unknown plateId "${ev.plateId}".`);
        }
      }
    }
  }

  // retrieval_cards.json
  const cards = readJson(path.join(chDir.fullPath, 'retrieval_cards.json'), `${relDir}/retrieval_cards.json`);
  if (cards) {
    if (cards.chapterId !== meta.id) {
      fail(`${relDir}/retrieval_cards.json: chapterId "${cards.chapterId}" !== meta.id "${meta.id}".`);
    }
    if (!Array.isArray(cards.cards) || cards.cards.length === 0) {
      fail(`${relDir}/retrieval_cards.json: cards must be non-empty.`);
    } else {
      for (const card of cards.cards) {
        if (!VALID_Q_TYPES.has(card.questionType)) {
          fail(`${relDir}/retrieval_cards.json (${card.id}): invalid questionType "${card.questionType}".`);
        }
        if (!VALID_DIFFICULTIES.has(card.difficulty)) {
          fail(`${relDir}/retrieval_cards.json (${card.id}): invalid difficulty "${card.difficulty}".`);
        }
        if (!VALID_BIG_SIX.has(card.bigSix)) {
          fail(`${relDir}/retrieval_cards.json (${card.id}): invalid bigSix "${card.bigSix}".`);
        }
        if (!card.prompt || !card.answer || !card.explanation) {
          fail(`${relDir}/retrieval_cards.json (${card.id}): missing prompt, answer, or explanation.`);
        }
        if (Array.isArray(card.options) && !card.options.includes(card.answer)) {
          fail(`${relDir}/retrieval_cards.json (${card.id}): answer "${card.answer}" not found in options.`);
        }
      }
    }
  }

  // teacher_guide.md
  const tgPath = path.join(chDir.fullPath, 'teacher_guide.md');
  if (fs.existsSync(tgPath)) {
    const tg = fs.readFileSync(tgPath, 'utf8').trim();
    if (tg.length < 100) {
      fail(`${relDir}/teacher_guide.md: content too short (< 100 chars).`);
    }
  }

  // unit_overrides.json
  const overrides = readJson(
    path.join(chDir.fullPath, 'unit_overrides.json'),
    `${relDir}/unit_overrides.json`,
  );
  if (overrides) {
    const countWords = (txt) =>
      typeof txt === 'string' && txt.trim() ? txt.trim().split(/\s+/).length : 0;

    if (overrides.chapterId !== meta.id) {
      fail(`${relDir}/unit_overrides.json: chapterId "${overrides.chapterId}" !== meta.id "${meta.id}".`);
    }
    if (typeof overrides.sparkHook !== 'string' || !overrides.sparkHook.trim()) {
      fail(`${relDir}/unit_overrides.json: missing sparkHook.`);
    } else if (countWords(overrides.sparkHook) > 28) {
      fail(`${relDir}/unit_overrides.json: sparkHook exceeds 28 words (${countWords(overrides.sparkHook)}).`);
    }

    if (!Array.isArray(overrides.crossLinks) || overrides.crossLinks.length < 1 || overrides.crossLinks.length > 2) {
      fail(`${relDir}/unit_overrides.json: crossLinks must contain 1–2 links.`);
    } else {
      for (const link of overrides.crossLinks) {
        if (!link.chapterId || typeof link.grade !== 'number' || !link.slug || !link.title || !link.relation) {
          fail(`${relDir}/unit_overrides.json: invalid crossLink entry (${link.chapterId || 'unknown'}).`);
        } else {
          const targetDir = path.join(ROOT, 'content', 'chapters', `class-${link.grade}`, link.slug);
          if (!fs.existsSync(targetDir)) {
            fail(`${relDir}/unit_overrides.json: crossLink points to missing chapter class-${link.grade}/${link.slug}.`);
          }
        }
      }
    }

    if (!Array.isArray(overrides.timeGlitches) || overrides.timeGlitches.length < 2) {
      fail(`${relDir}/unit_overrides.json: expected >= 2 timeGlitches.`);
    } else {
      for (const tg of overrides.timeGlitches) {
        if (!tg.id || !tg.statement || !tg.glitchToken || !tg.correction || !tg.takeaway) {
          fail(`${relDir}/unit_overrides.json (${tg.id || 'tg'}): missing required timeGlitch fields.`);
        } else {
          if (!tg.statement.toLowerCase().includes(tg.glitchToken.toLowerCase())) {
            fail(`${relDir}/unit_overrides.json (${tg.id}): glitchToken "${tg.glitchToken}" not found in statement.`);
          }
          if (countWords(tg.statement) > 35 || countWords(tg.takeaway) > 35) {
            fail(`${relDir}/unit_overrides.json (${tg.id}): timeGlitch statement/takeaway exceeds 35 words.`);
          }
        }
        if (tg.bigSixTag && !VALID_BIG_SIX.has(tg.bigSixTag)) {
          fail(`${relDir}/unit_overrides.json (${tg.id}): invalid bigSixTag "${tg.bigSixTag}".`);
        }
      }
    }

    if (!Array.isArray(overrides.dominoChains) || overrides.dominoChains.length < 2) {
      fail(`${relDir}/unit_overrides.json: expected >= 2 dominoChains.`);
    } else {
      for (const dc of overrides.dominoChains) {
        if (!dc.id || !dc.title || !dc.cause || !dc.catalyst || !dc.consequence || !dc.takeaway) {
          fail(`${relDir}/unit_overrides.json (${dc.id || 'dc'}): missing required dominoChain fields.`);
        } else if (countWords(dc.takeaway) > 35) {
          fail(`${relDir}/unit_overrides.json (${dc.id}): dominoChain takeaway exceeds 35 words.`);
        }
        if (dc.bigSixTag && !VALID_BIG_SIX.has(dc.bigSixTag)) {
          fail(`${relDir}/unit_overrides.json (${dc.id}): invalid bigSixTag "${dc.bigSixTag}".`);
        }
      }
    }

    if (!Array.isArray(overrides.meanwhileWorld) || overrides.meanwhileWorld.length < 2) {
      fail(`${relDir}/unit_overrides.json: expected >= 2 meanwhileWorld items.`);
    } else {
      for (const mw of overrides.meanwhileWorld) {
        if (
          !mw.id ||
          !mw.anchorTitle ||
          !mw.anchorYearLabel ||
          !mw.anchorRegion ||
          !mw.contemporaryMatch ||
          !Array.isArray(mw.distractors) ||
          mw.distractors.length < 2 ||
          !mw.takeaway
        ) {
          fail(`${relDir}/unit_overrides.json (${mw.id || 'mw'}): missing required meanwhileWorld fields.`);
        } else if ((mw.prompt && countWords(mw.prompt) > 35) || countWords(mw.takeaway) > 35) {
          fail(`${relDir}/unit_overrides.json (${mw.id}): meanwhileWorld prompt/takeaway exceeds 35 words.`);
        }
        if (mw.bigSixTag && !VALID_BIG_SIX.has(mw.bigSixTag)) {
          fail(`${relDir}/unit_overrides.json (${mw.id}): invalid bigSixTag "${mw.bigSixTag}".`);
        }
      }
    }

    if (!Array.isArray(overrides.broadsheetForges) || overrides.broadsheetForges.length < 2) {
      fail(`${relDir}/unit_overrides.json: expected >= 2 broadsheetForges.`);
    } else {
      for (const bf of overrides.broadsheetForges) {
        if (
          !bf.id ||
          !bf.prompt ||
          !bf.correctHeadline ||
          !bf.correctLocation ||
          !bf.correctQuote ||
          !Array.isArray(bf.headlineDistractors) ||
          bf.headlineDistractors.length < 2 ||
          !Array.isArray(bf.locationDistractors) ||
          bf.locationDistractors.length < 2 ||
          !Array.isArray(bf.quoteDistractors) ||
          bf.quoteDistractors.length < 2 ||
          !bf.takeaway
        ) {
          fail(`${relDir}/unit_overrides.json (${bf.id || 'bf'}): missing required broadsheetForge fields.`);
        } else if (countWords(bf.prompt) > 35 || countWords(bf.takeaway) > 35) {
          fail(`${relDir}/unit_overrides.json (${bf.id}): broadsheetForge prompt/takeaway exceeds 35 words.`);
        }
        if (bf.bigSixTag && !VALID_BIG_SIX.has(bf.bigSixTag)) {
          fail(`${relDir}/unit_overrides.json (${bf.id}): invalid bigSixTag "${bf.bigSixTag}".`);
        }
      }
    }

    if (!Array.isArray(overrides.dilemmaCards) || overrides.dilemmaCards.length < 3) {
      fail(`${relDir}/unit_overrides.json: expected >= 3 dilemmaCards.`);
    } else {
      for (const dil of overrides.dilemmaCards) {
        const validEffects = (ef) =>
          ef &&
          typeof ef.legitimacy === 'number' &&
          typeof ef.treasury === 'number' &&
          typeof ef.stability === 'number';
        if (
          !dil.id ||
          !dil.roleTitle ||
          !dil.scenario ||
          !dil.leftChoice ||
          !dil.rightChoice ||
          !validEffects(dil.leftEffects) ||
          !validEffects(dil.rightEffects) ||
          (dil.historicalPath !== 'left' && dil.historicalPath !== 'right') ||
          !dil.takeaway
        ) {
          fail(`${relDir}/unit_overrides.json (${dil.id || 'dil'}): missing required dilemmaCard fields.`);
        } else if (countWords(dil.scenario) > 35 || countWords(dil.takeaway) > 35) {
          fail(`${relDir}/unit_overrides.json (${dil.id}): dilemmaCard scenario/takeaway exceeds 35 words.`);
        }
        if (dil.bigSixTag && !VALID_BIG_SIX.has(dil.bigSixTag)) {
          fail(`${relDir}/unit_overrides.json (${dil.id}): invalid bigSixTag "${dil.bigSixTag}".`);
        }
      }
    }
  }

  // Optional v3 Living Textbook lessons.json
  const lessonsPath = path.join(chDir.fullPath, 'lessons.json');
  if (fs.existsSync(lessonsPath)) {
    const lessonsFile = readJson(lessonsPath, `${relDir}/lessons.json`);
    if (lessonsFile) {
      lessonsCount += 1;
      const countWords = (txt) =>
        typeof txt === 'string' && txt.trim() ? txt.trim().split(/\s+/).length : 0;

      if (lessonsFile.chapterId !== meta.id) {
        fail(`${relDir}/lessons.json: chapterId "${lessonsFile.chapterId}" !== meta.id "${meta.id}".`);
      }
      if (!lessonsFile.version || typeof lessonsFile.version !== 'string') {
        fail(`${relDir}/lessons.json: missing version string.`);
      }
      if (
        !Array.isArray(lessonsFile.crossChapterLinks) ||
        lessonsFile.crossChapterLinks.length < 1 ||
        lessonsFile.crossChapterLinks.length > 2
      ) {
        fail(`${relDir}/lessons.json: crossChapterLinks must contain 1–2 links.`);
      } else {
        for (const link of lessonsFile.crossChapterLinks) {
          if (!link.chapterId || typeof link.grade !== 'number' || !link.slug || !link.title || !link.relation) {
            fail(`${relDir}/lessons.json: invalid crossChapterLinks entry (${link.chapterId || 'unknown'}).`);
          } else {
            const targetDir = path.join(ROOT, 'content', 'chapters', `class-${link.grade}`, link.slug);
            if (!fs.existsSync(targetDir)) {
              fail(`${relDir}/lessons.json: crossChapterLink points to missing chapter class-${link.grade}/${link.slug}.`);
            }
          }
        }
      }

      if (!Array.isArray(lessonsFile.lessons) || lessonsFile.lessons.length !== 4) {
        fail(
          `${relDir}/lessons.json: expected exactly 4 lessons (3 concept + 1 synthesis), found ${Array.isArray(lessonsFile.lessons) ? lessonsFile.lessons.length : 0}.`,
        );
      } else {
        const conceptCount = lessonsFile.lessons.filter((l) => l.kind === 'concept').length;
        const synthesisCount = lessonsFile.lessons.filter((l) => l.kind === 'synthesis').length;
        if (conceptCount !== 3 || synthesisCount !== 1) {
          fail(`${relDir}/lessons.json: expected 3 concept and 1 synthesis lessons (found ${conceptCount} concept, ${synthesisCount} synthesis).`);
        }

        for (let idx = 0; idx < lessonsFile.lessons.length; idx++) {
          const lesson = lessonsFile.lessons[idx];
          const lRef = `${relDir}/lessons.json[${idx}] (${lesson.id || 'unknown'})`;
          if (!lesson.id || !lesson.title || !lesson.subtitle) {
            fail(`${lRef}: missing id, title, or subtitle.`);
          }
          if (lesson.chapterId !== meta.id || lesson.grade !== meta.grade || lesson.slug !== meta.slug) {
            fail(`${lRef}: chapterId/grade/slug mismatch with meta.yaml.`);
          }
          if (lesson.lessonIndex !== idx) {
            fail(`${lRef}: lessonIndex ${lesson.lessonIndex} !== ${idx}.`);
          }
          if (!VALID_LESSON_KINDS.has(lesson.kind)) {
            fail(`${lRef}: invalid kind "${lesson.kind}".`);
          }
          if (typeof lesson.durationMin !== 'number' || lesson.durationMin <= 0) {
            fail(`${lRef}: invalid durationMin "${lesson.durationMin}".`);
          }
          if (
            !lesson.anchor ||
            !lesson.anchor.eraLabel ||
            !lesson.anchor.region ||
            !lesson.anchor.yearsAgoLabel ||
            !lesson.anchor.hookQuestion
          ) {
            fail(`${lRef}: incomplete anchor object.`);
          }

          if (TRAUMA_INFORMED_CHAPTERS.has(meta.id)) {
            if (
              !lesson.contentAdvisory ||
              lesson.contentAdvisory.required !== true ||
              typeof lesson.contentAdvisory.summary !== 'string' ||
              !lesson.contentAdvisory.summary.trim() ||
              typeof lesson.contentAdvisory.reflectionPrompt !== 'string' ||
              !lesson.contentAdvisory.reflectionPrompt.trim()
            ) {
              fail(`${lRef}: trauma-informed contentAdvisory (required: true, summary, reflectionPrompt) is mandatory across all 4 lessons.`);
            }
          }

          if (!Array.isArray(lesson.blocks) || lesson.blocks.length === 0) {
            fail(`${lRef}: blocks must be a non-empty array.`);
          } else {
            for (const block of lesson.blocks) {
              const bRef = `${lRef}#${block.id || 'unknown'}`;
              if (!block.id || !VALID_TEXTBOOK_BLOCK_KINDS.has(block.kind)) {
                fail(`${bRef}: missing id or invalid block kind "${block.kind}".`);
                continue;
              }
              if (block.kind === 'story-beat') {
                const wc = countWords(block.body);
                if (wc === 0) {
                  fail(`${bRef}: story-beat body cannot be empty.`);
                } else if (wc > 55) {
                  fail(`${bRef}: story-beat body exceeds 55-word hard cap (${wc} words).`);
                } else if (wc > 50) {
                  console.warn(`[validate-content] WARN: ${bRef} story-beat has ${wc} words (target <= 50).`);
                }
              } else if (block.kind === 'artifact-lens') {
                if (!block.title || !block.intro || !validPlateIds.has(block.plateId)) {
                  fail(`${bRef}: artifact-lens missing title/intro or unknown plateId "${block.plateId}".`);
                }
                if (!Array.isArray(block.pins) || block.pins.length === 0) {
                  fail(`${bRef}: artifact-lens pins must be non-empty.`);
                } else {
                  for (const pin of block.pins) {
                    if (
                      !pin.id ||
                      !pin.label ||
                      !pin.insight ||
                      typeof pin.x !== 'number' ||
                      pin.x < 0 ||
                      pin.x > 800 ||
                      typeof pin.y !== 'number' ||
                      pin.y < 0 ||
                      pin.y > 560
                    ) {
                      fail(`${bRef}: invalid pin "${pin.id || 'unknown'}" (${pin.x}, ${pin.y}) outside 800x560.`);
                    }
                  }
                }
              } else if (block.kind === 'map-story') {
                if (!block.title || !block.intro || !VALID_BASEMAPS.has(block.basemap)) {
                  fail(`${bRef}: map-story missing title/intro or invalid basemap "${block.basemap}".`);
                }
                if (!Array.isArray(block.layers) || block.layers.length === 0) {
                  fail(`${bRef}: map-story layers must be non-empty.`);
                }
                if (!Array.isArray(block.points) || block.points.length === 0) {
                  fail(`${bRef}: map-story points must be non-empty.`);
                } else {
                  for (const pt of block.points) {
                    if (typeof pt.lat !== 'number' || pt.lat < -90 || pt.lat > 90 || typeof pt.lon !== 'number' || pt.lon < -180 || pt.lon > 180) {
                      fail(`${bRef}: invalid map-story point (${pt.id}) lat/lon.`);
                    }
                  }
                }
              } else if (block.kind === 'cause-flow') {
                if (!block.title || !Array.isArray(block.steps) || block.steps.length < 2) {
                  fail(`${bRef}: cause-flow must have title and >= 2 steps.`);
                } else {
                  for (const step of block.steps) {
                    if (!VALID_CAUSE_FLOW_STAGES.has(step.stage) || !step.label || !step.detail) {
                      fail(`${bRef}: invalid cause-flow step stage "${step.stage}".`);
                    }
                  }
                }
              } else if (block.kind === 'primary-voice') {
                if (!block.speaker || !block.dateLabel || !block.originalQuote || !block.plainEnglish || !block.whyItMatters) {
                  fail(`${bRef}: primary-voice missing required fields.`);
                }
              } else if (block.kind === 'quick-check') {
                if (
                  !block.question ||
                  !Array.isArray(block.options) ||
                  block.options.length < 2 ||
                  !block.answer ||
                  !block.options.includes(block.answer) ||
                  !block.encouragingFeedback
                ) {
                  fail(`${bRef}: quick-check invalid options/answer/feedback.`);
                }
              } else if (block.kind === 'key-takeaway') {
                if (!Array.isArray(block.bullets) || block.bullets.length < 2 || !block.examPrecisionNote) {
                  fail(`${bRef}: key-takeaway missing bullets or examPrecisionNote.`);
                }
              }
            }
          }

          if (!lesson.retentionPrompt || !Array.isArray(lesson.retentionCards) || lesson.retentionCards.length < 2) {
            fail(`${lRef}: missing retentionPrompt or < 2 retentionCards.`);
          } else {
            const validCardIds = new Set();
            const registerCardId = (rawId, prefixTag) => {
              if (!rawId) return;
              validCardIds.add(rawId);
              validCardIds.add(`${meta.id}-${prefixTag}${rawId}`);
            };
            if (sources && Array.isArray(sources.sources)) {
              for (const s of sources.sources) registerCardId(s.id, 'xray-');
            }
            if (sources && Array.isArray(sources.corroborations)) {
              for (const c of sources.corroborations) registerCardId(c.id, 'bias-');
            }
            if (cards && Array.isArray(cards.cards)) {
              for (const rcItem of cards.cards) registerCardId(rcItem.id, 'ret-');
            }
            if (overrides) {
              for (const tg of overrides.timeGlitches ?? []) registerCardId(tg.id, 'glitch-');
              for (const dc of overrides.dominoChains ?? []) registerCardId(dc.id, 'domino-');
              for (const mw of overrides.meanwhileWorld ?? []) registerCardId(mw.id, 'meanwhile-');
              for (const bf of overrides.broadsheetForges ?? []) registerCardId(bf.id, 'broadsheet-');
              for (const dil of overrides.dilemmaCards ?? []) registerCardId(dil.id, 'dilemma-');
            }
            if (mapPoints) {
              for (const pt of mapPoints.points ?? []) registerCardId(pt.id, 'map-pin-');
              for (const rt of mapPoints.routes ?? []) registerCardId(rt.id, 'map-route-');
            }
            if (timeline && Array.isArray(timeline.events) && timeline.events.length > 0) {
              validCardIds.add('strata-01');
              validCardIds.add(`${meta.id}-strata-01`);
            }

            for (const rc of lesson.retentionCards) {
              if (!VALID_RETENTION_TYPES.has(rc.type) || (!rc.cardId && !rc.customCard)) {
                fail(`${lRef}: invalid retentionCard type "${rc.type}" or missing cardId/customCard.`);
              } else if (rc.cardId && !validCardIds.has(rc.cardId)) {
                fail(`${lRef}: retentionCard cardId "${rc.cardId}" (type "${rc.type}") not found in chapter pools (sources, retrieval_cards, unit_overrides, map_points, or stratigraphy).`);
              }
            }
          }

          if (
            !lesson.takeaway ||
            lesson.takeaway.kind !== 'key-takeaway' ||
            !Array.isArray(lesson.takeaway.bullets) ||
            lesson.takeaway.bullets.length !== 3 ||
            !lesson.takeaway.examPrecisionNote
          ) {
            fail(`${lRef}: takeaway must be a key-takeaway block with 3 bullets and examPrecisionNote.`);
          }
        }
      }
    }
  }
}

if (lessonsCount !== 46) {
  fail(`Expected exactly 46 Living Textbook lessons.json files, found ${lessonsCount}.`);
}

// 6. Verify sync-public-content.mjs copies content/ (including unit_overrides.json and lessons.json)
const syncScriptPath = path.join(ROOT, 'scripts', 'sync-public-content.mjs');
if (!fs.existsSync(syncScriptPath)) {
  fail('Missing scripts/sync-public-content.mjs.');
} else {
  const syncSrc = fs.readFileSync(syncScriptPath, 'utf8');
  if (!syncSrc.includes('copyDirRecursive(CONTENT_SRC, CONTENT_DEST)')) {
    fail('scripts/sync-public-content.mjs does not recursively copy CONTENT_SRC (unit_overrides.json and lessons.json may not sync).');
  }
}

if (errors.length > 0) {
  console.error(`[validate-content] FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[validate-content] PASS: 46-chapter 2026-27 syllabus, legacy/CUET manifests, ${daily?.puzzles?.length ?? 0} daily puzzles, ${REQUIRED_LOCALES.length} locales, ${chapterDirs.length} chapter cartridges, and ${lessonsCount} Living Textbook lessons.json files verified.`,
);
