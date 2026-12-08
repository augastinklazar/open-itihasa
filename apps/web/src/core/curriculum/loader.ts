import type {
  ChapterLessonsFile,
  ChapterMeta,
  CrossLink,
  DailyManifest,
  EditionStatus,
  GradeLevel,
  MapPointsData,
  MediaManifest,
  RetrievalCardsData,
  SourcesData,
  SyllabusChapter,
  SyllabusManifest,
  TimelineData,
  UnitOverrides,
} from './schemas';

const jsonCache = new Map<string, unknown>();
const inFlightJson = new Map<string, Promise<unknown>>();
const textCache = new Map<string, string>();
const missingUrls = new Set<string>();

export function getBaseUrl(): string {
  const raw = import.meta.env?.BASE_URL || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  return `${getBaseUrl()}${clean}`;
}

async function fetchJson<T>(relativePath: string): Promise<T> {
  const url = assetUrl(relativePath);
  if (jsonCache.has(url)) {
    return jsonCache.get(url) as T;
  }
  if (missingUrls.has(url)) {
    throw new Error(`Resource previously returned 404: ${url}`);
  }
  const existing = inFlightJson.get(url);
  if (existing) {
    return existing as Promise<T>;
  }
  const promise = (async () => {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 404) {
        missingUrls.add(url);
      }
      throw new Error(`Failed to load ${url} (HTTP ${res.status})`);
    }
    const data = (await res.json()) as T;
    jsonCache.set(url, data);
    return data;
  })().finally(() => {
    inFlightJson.delete(url);
  });
  inFlightJson.set(url, promise);
  return promise;
}

async function fetchOptionalJson<T>(relativePath: string): Promise<T | null> {
  const url = assetUrl(relativePath);
  if (jsonCache.has(url)) {
    return jsonCache.get(url) as T;
  }
  if (missingUrls.has(url)) {
    return null;
  }
  const existing = inFlightJson.get(url);
  if (existing) {
    return existing.catch(() => null) as Promise<T | null>;
  }
  const promise = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 404) {
          missingUrls.add(url);
        }
        return null;
      }
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('text/html')) {
        missingUrls.add(url);
        return null;
      }
      const data = (await res.json()) as T;
      jsonCache.set(url, data);
      return data;
    } catch {
      return null;
    }
  })().finally(() => {
    inFlightJson.delete(url);
  });
  inFlightJson.set(url, promise);
  return promise;
}

async function fetchText(relativePath: string): Promise<string> {
  const url = assetUrl(relativePath);
  if (textCache.has(url)) {
    return textCache.get(url)!;
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${url} (HTTP ${res.status})`);
  }
  const text = await res.text();
  textCache.set(url, text);
  return text;
}

function stripYamlComment(rawLine: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < rawLine.length; i++) {
    const ch = rawLine[i];
    if (quote) {
      if (ch === quote && rawLine[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#' && (i === 0 || /\s/.test(rawLine[i - 1]))) {
      return rawLine.slice(0, i);
    }
  }
  return rawLine;
}

function unquote(val: string): string {
  const trimmed = val.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

function splitInlineArray(inner: string): string[] {
  const items: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      cur += ch;
      if (ch === quote && inner[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ',') {
      if (cur.trim()) items.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) items.push(cur.trim());
  return items;
}

function parseScalar(raw: string): unknown {
  const val = raw.trim();
  if (val === 'true') return true;
  if (val === 'false') return false;
  if (val === 'null' || val === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(val)) return Number(val);
  if (val.startsWith('[') && val.endsWith(']')) {
    const inner = val.slice(1, -1).trim();
    if (!inner) return [];
    return splitInlineArray(inner).map((item) => parseScalar(item));
  }
  return unquote(val);
}

/**
 * Lightweight subset parser for chapter meta.yaml when meta.json is absent.
 * Supports flat scalars, inline arrays, scalar lists, nested maps, and YAML object arrays
 * (e.g. `citations: - title: ...`).
 */
export function parseSimpleYaml(yamlText: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = yamlText.replace(/\r\n/g, '\n').split('\n');
  let activeKey: string | null = null;
  let activeObj: Record<string, unknown> | null = null;
  let activeArrayItem: Record<string, unknown> | null = null;
  let activeArrayItemIndent = -1;

  for (const rawLine of lines) {
    const line = stripYamlComment(rawLine);
    if (!line.trim()) continue;

    const listMatch = /^(\s*)-\s*(.*)$/.exec(line);
    if (listMatch && activeKey) {
      const listIndent = listMatch[1].length;
      const itemRest = listMatch[2].trim();
      const existing = result[activeKey];
      const arr = Array.isArray(existing) ? existing : [];
      activeObj = null;

      if (!itemRest) {
        activeArrayItem = {};
        activeArrayItemIndent = listIndent;
        arr.push(activeArrayItem);
        result[activeKey] = arr;
        continue;
      }

      const inlineKv = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(itemRest);
      if (inlineKv) {
        activeArrayItem = {
          [inlineKv[1]]: parseScalar(inlineKv[2]),
        };
        activeArrayItemIndent = listIndent;
        arr.push(activeArrayItem);
        result[activeKey] = arr;
      } else {
        activeArrayItem = null;
        activeArrayItemIndent = -1;
        arr.push(parseScalar(itemRest));
        result[activeKey] = arr;
      }
      continue;
    }

    const nestedMatch = /^(\s+)([a-zA-Z0-9_]+):\s*(.*)$/.exec(line);
    if (nestedMatch && activeKey) {
      const indent = nestedMatch[1].length;
      const key = nestedMatch[2];
      const val = parseScalar(nestedMatch[3]);
      if (activeArrayItem && indent > activeArrayItemIndent) {
        activeArrayItem[key] = val;
        continue;
      }
      activeArrayItem = null;
      activeArrayItemIndent = -1;
      if (!activeObj) {
        activeObj = {};
        result[activeKey] = activeObj;
      }
      activeObj[key] = val;
      continue;
    }

    const topMatch = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(line);
    if (topMatch) {
      activeKey = topMatch[1];
      activeObj = null;
      activeArrayItem = null;
      activeArrayItemIndent = -1;
      const rest = topMatch[2].trim();
      if (rest.length > 0) {
        result[activeKey] = parseScalar(rest);
      } else {
        result[activeKey] = [];
      }
    }
  }

  return result;
}

export async function loadSyllabus(
  track: 'ncert-2026-27' | 'ncert-legacy' | 'cuet-314' = 'ncert-2026-27',
): Promise<SyllabusManifest> {
  return fetchJson<SyllabusManifest>(`content/syllabi/${track}.json`);
}

export function chapterBasePath(grade: GradeLevel, slug: string): string {
  return `content/chapters/class-${grade}/${slug}`;
}

export async function loadChapterMeta(grade: GradeLevel, slug: string): Promise<ChapterMeta> {
  const base = chapterBasePath(grade, slug);
  try {
    return await fetchJson<ChapterMeta>(`${base}/meta.json`);
  } catch {
    const yamlText = await fetchText(`${base}/meta.yaml`);
    return parseSimpleYaml(yamlText) as unknown as ChapterMeta;
  }
}

export async function loadChapterSources(grade: GradeLevel, slug: string): Promise<SourcesData> {
  return fetchJson<SourcesData>(`${chapterBasePath(grade, slug)}/sources.json`);
}

export async function loadChapterMapPoints(
  grade: GradeLevel,
  slug: string,
): Promise<MapPointsData> {
  return fetchJson<MapPointsData>(`${chapterBasePath(grade, slug)}/map_points.json`);
}

export async function loadChapterTimeline(
  grade: GradeLevel,
  slug: string,
): Promise<TimelineData> {
  return fetchJson<TimelineData>(`${chapterBasePath(grade, slug)}/timeline.json`);
}

export async function loadChapterRetrievalCards(
  grade: GradeLevel,
  slug: string,
): Promise<RetrievalCardsData> {
  return fetchJson<RetrievalCardsData>(`${chapterBasePath(grade, slug)}/retrieval_cards.json`);
}

export async function loadChapterInkStory(
  grade: GradeLevel,
  slug: string,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(`${chapterBasePath(grade, slug)}/story.ink.json`);
}

export async function loadChapterTeacherGuide(grade: GradeLevel, slug: string): Promise<string> {
  return fetchText(`${chapterBasePath(grade, slug)}/teacher_guide.md`);
}

export async function loadUnitOverrides(
  grade: GradeLevel,
  slug: string,
): Promise<UnitOverrides | null> {
  return fetchOptionalJson<UnitOverrides>(`${chapterBasePath(grade, slug)}/unit_overrides.json`);
}

const AUTHORED_LESSONS_KEYS = new Set<string>([
  '6/timeline-and-sources-of-history',
  '6/india-that-is-bharat',
  '6/beginnings-of-indian-civilisation',
  '6/indias-cultural-roots',
  '6/unity-in-diversity',
  '7/new-beginnings-cities-and-states',
  '7/rise-of-empires',
  '7/age-of-reorganisation',
  '7/the-gupta-era',
  '7/how-the-land-becomes-sacred',
  '7/empires-and-kingdoms-6th-10th',
  '7/turning-tides-11th-12th-centuries',
  '7/india-a-home-to-many',
  '8/reshaping-indias-political-map',
  '8/rise-of-the-marathas',
  '8/colonial-era-in-india',
  '8/indias-long-road-to-independence',
  '8/journey-through-indian-architecture',
  '8/cultural-currents-13th-17th-centuries',
  '9/early-humans-and-civilisation',
  '9/state-and-society-up-to-1000ce',
  '9/resistance-and-resilience',
  '10/rise-of-nationalism-in-europe',
  '10/nationalism-in-india',
  '10/making-of-a-global-world',
  '10/age-of-industrialisation',
  '10/print-culture-modern-world',
  '11/writing-and-city-life',
  '11/empire-across-three-continents',
  '11/nomadic-empires',
  '11/the-three-orders',
  '11/changing-cultural-traditions',
  '11/displacing-indigenous-peoples',
  '11/paths-to-modernisation',
  '12/bricks-beads-and-bones',
  '12/kings-farmers-and-towns',
  '12/kinship-caste-and-class',
  '12/thinkers-beliefs-and-buildings',
  '12/through-the-eyes-of-travellers',
  '12/bhakti-sufi-traditions',
  '12/imperial-capital-vijayanagara',
  '12/peasants-zamindars-and-the-state',
  '12/colonialism-and-the-countryside',
  '12/rebels-and-the-raj',
  '12/mahatma-gandhi-nationalist-movement',
  '12/framing-of-the-constitution',
]);

async function hasAuthoredLessons(grade: GradeLevel, slug: string): Promise<boolean> {
  const key = `${grade}/${slug}`;
  try {
    const index = await fetchOptionalJson<{
      chapters?: Array<{ grade?: number; slug?: string; hasLessons?: boolean }>;
    }>('content/chapters-index.json');
    const match = index?.chapters?.find((c) => c.grade === grade && c.slug === slug);
    if (match && typeof match.hasLessons === 'boolean') {
      return match.hasLessons;
    }
  } catch {
    // Fall back to static authored set when index is unavailable.
  }
  return AUTHORED_LESSONS_KEYS.has(key);
}

/**
 * Loads authored Living History Textbook lessons for playable chapters.
 * Gates network fetch via `chapters-index.json` (`hasLessons`) / known authored chapters
 * so unavailable fallback chapters never emit browser HTTP 404 errors.
 */
export async function loadChapterLessons(
  grade: GradeLevel,
  slug: string,
): Promise<ChapterLessonsFile | null> {
  if (!(await hasAuthoredLessons(grade, slug))) {
    return null;
  }
  const parsed = await fetchOptionalJson<ChapterLessonsFile>(
    `${chapterBasePath(grade, slug)}/lessons.json`,
  );
  if (!parsed || !Array.isArray(parsed.lessons)) return null;
  return parsed;
}

export interface PlayableUnitSummary {
  id: string;
  slug: string;
  grade: GradeLevel;
  title: string;
  subtitle?: string;
  chapterNumber: number | string;
  theme: string;
  era?: string;
  region?: string;
  edition_status?: EditionStatus;
  statusNote?: string;
  plateIds: string[];
  examTags: string[];
  hasLessons?: boolean;
  contentAdvisoryRequired?: boolean;
  sparkHook?: string;
  crossLinks?: CrossLink[];
}

export async function loadChaptersIndex(): Promise<PlayableUnitSummary[]> {
  const index = await fetchOptionalJson<{ chapters?: PlayableUnitSummary[] }>(
    'content/chapters-index.json',
  );
  return Array.isArray(index?.chapters) ? index.chapters : [];
}

export async function loadAllPlayableUnitsSummary(): Promise<PlayableUnitSummary[]> {
  try {
    const index = await fetchJson<{ chapters: PlayableUnitSummary[] }>(
      'content/chapters-index.json',
    );
    if (Array.isArray(index.chapters) && index.chapters.length > 0) {
      return index.chapters;
    }
  } catch {
    // Fall back to filtering the canonical syllabus manifest.
  }

  const syllabus = await loadSyllabus('ncert-2026-27');
  return syllabus.chapters
    .filter((ch): ch is SyllabusChapter & { slug: string } => Boolean(ch.playable && ch.slug))
    .map((ch) => ({
      id: ch.id,
      slug: ch.slug,
      grade: ch.grade,
      title: ch.title,
      chapterNumber: ch.chapterNumber,
      theme: ch.theme,
      edition_status: ch.edition_status,
      statusNote: ch.statusNote,
      plateIds: [],
      examTags: ch.examTags ?? [],
    }));
}

export async function loadFullChapterCartridge(grade: GradeLevel, slug: string) {
  const [
    meta,
    sources,
    mapPoints,
    timeline,
    retrievalCards,
    inkStory,
    teacherGuide,
    unitOverrides,
    lessons,
  ] = await Promise.all([
    loadChapterMeta(grade, slug),
    loadChapterSources(grade, slug),
    loadChapterMapPoints(grade, slug),
    loadChapterTimeline(grade, slug),
    loadChapterRetrievalCards(grade, slug),
    loadChapterInkStory(grade, slug),
    loadChapterTeacherGuide(grade, slug),
    loadUnitOverrides(grade, slug),
    loadChapterLessons(grade, slug),
  ]);

  return {
    meta,
    sources,
    mapPoints,
    timeline,
    retrievalCards,
    inkStory,
    teacherGuide,
    unitOverrides,
    lessons,
  };
}

export async function loadTopoJson(
  name: 'india-soi-verified' | 'india-physical-relief' | 'world-trade-routes',
): Promise<unknown> {
  return fetchJson<unknown>(`maps/${name}.topo.json`);
}

export async function loadDailyManifest(): Promise<DailyManifest> {
  return fetchJson<DailyManifest>('content/daily/manifest.json');
}

export async function loadMediaManifest(): Promise<MediaManifest> {
  return fetchJson<MediaManifest>('media/manifest.json');
}

export function plateImageUrl(plateId: string): string {
  return assetUrl(`media/plates/${plateId}.svg`);
}

export function clearContentLoaderCache(): void {
  jsonCache.clear();
  inFlightJson.clear();
  textCache.clear();
  missingUrls.clear();
}
