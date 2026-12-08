import type {
  ChapterLessonsFile,
  ChapterMeta,
  DailyManifest,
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
}

async function fetchOptionalJson<T>(relativePath: string): Promise<T | null> {
  const url = assetUrl(relativePath);
  if (jsonCache.has(url)) {
    return jsonCache.get(url) as T;
  }
  if (missingUrls.has(url)) {
    return null;
  }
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

function unquote(val: string): string {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseScalar(raw: string): unknown {
  const val = raw.trim();
  if (val === 'true') return true;
  if (val === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(val)) return Number(val);
  if (val.startsWith('[') && val.endsWith(']')) {
    const inner = val.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((item) => parseScalar(item));
  }
  return unquote(val);
}

/**
 * Lightweight subset parser for chapter meta.yaml when meta.json is absent.
 */
function parseSimpleYaml(yamlText: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = yamlText.replace(/\r\n/g, '\n').split('\n');
  let activeKey: string | null = null;
  let activeObj: Record<string, unknown> | null = null;

  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '');
    if (!line.trim()) continue;

    const listMatch = /^\s+-\s+(.+)$/.exec(line);
    if (listMatch && activeKey) {
      const existing = result[activeKey];
      const arr = Array.isArray(existing) ? existing : [];
      arr.push(parseScalar(listMatch[1]));
      result[activeKey] = arr;
      activeObj = null;
      continue;
    }

    const nestedMatch = /^\s{2,}([a-zA-Z0-9_]+):\s*(.*)$/.exec(line);
    if (nestedMatch && activeKey) {
      if (!activeObj) {
        activeObj = {};
        result[activeKey] = activeObj;
      }
      activeObj[nestedMatch[1]] = parseScalar(nestedMatch[2]);
      continue;
    }

    const topMatch = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(line);
    if (topMatch) {
      activeKey = topMatch[1];
      activeObj = null;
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
  '6/beginnings-of-indian-civilisation',
  '7/rise-of-empires',
  '8/rise-of-the-marathas',
  '9/resistance-and-resilience',
  '10/nationalism-in-india',
  '10/print-culture-modern-world',
  '11/writing-and-city-life',
  '12/bricks-beads-and-bones',
  '12/mahatma-gandhi-nationalist-movement',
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
 * Loads authored v3 Living History Textbook lessons for flagship chapters.
 * Gates network fetch via `chapters-index.json` (`hasLessons`) / known authored chapters
 * so non-flagship fallback chapters never emit browser HTTP 404 errors.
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
  chapterNumber: number | string;
  theme: string;
  era?: string;
  plateIds: string[];
  examTags: string[];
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
  textCache.clear();
  missingUrls.clear();
}
