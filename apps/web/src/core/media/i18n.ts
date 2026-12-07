import type { SupportedLang } from '../curriculum/schemas';

export interface LanguageMeta {
  code: SupportedLang;
  nativeLabel: string;
  englishLabel: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', dir: 'ltr' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', dir: 'ltr' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil', dir: 'ltr' },
  { code: 'bn', nativeLabel: 'বাংলা', englishLabel: 'Bengali', dir: 'ltr' },
  { code: 'ml', nativeLabel: 'മലയാളം', englishLabel: 'Malayalam', dir: 'ltr' },
  { code: 'te', nativeLabel: 'తెలుగు', englishLabel: 'Telugu', dir: 'ltr' },
  { code: 'ur', nativeLabel: 'اردو', englishLabel: 'Urdu', dir: 'rtl' },
] as const;

export type LocaleDictionary = Record<string, unknown>;

export const FALLBACK_EN: LocaleDictionary = {
  app: {
    name: 'Open Itihasa',
    subtitle: 'NCERT History Lab',
    tagline: 'Archival Evidence, Cartography & Historical Thinking (Classes 6–12)',
  },
  nav: {
    home: 'Syllabus Path',
    boardMap: 'Board Map',
    daily: 'Daily Mystery',
    museum: 'Sangrahalaya',
    journal: 'Field Journal',
    teacherCard: 'Teacher Guide',
    backToLab: 'Back to Path',
  },
  bottomNav: {
    path: 'Path',
    daily: 'Daily',
    museum: 'Museum',
    map: 'Map',
    journal: 'Journal',
  },
  lens: {
    explorer: 'Beginner Mode',
    exam: 'Exam Mode (CUET/CBSE)',
  },
  mode: {
    beginner: 'Beginner Mode',
    exam: 'Exam Mode (CUET/CBSE)',
  },
  home: {
    continueTitle: 'Pick up where you left off',
    startLesson: 'Start Lesson',
    resumeLesson: 'Continue Reading',
    minutesLeft: '{min} min read',
  },
  textbook: {
    anchor: 'When & Where',
    listen: 'Listen',
    whatTheyMeant: 'In Plain Words',
    glossaryTip: 'Tap underlined words for plain-English meanings',
    layers: 'Map Layers',
    checkIn: 'Quick Check',
    takeaway: 'Key Takeaways',
    examPrecisionNote: 'NCERT / CUET Exam Note',
    nextLesson: 'Next Lesson',
  },
  retention: {
    title: 'Lock It In',
    subtitle: 'Short active checks on what you just read',
    finishLesson: 'Complete Lesson',
  },
  path: {
    startNode: 'Start Node',
    resumeNode: 'Resume',
    reviewNode: 'Review',
    lockedNode: 'Locked',
    crossLink: 'Related Chapter',
  },
  lesson: {
    continue: 'Continue',
    checkAnswer: 'Check',
    shieldTitle: 'Revision Shield Active',
    combo: 'Combo',
    xpEarned: 'XP Earned',
  },
  sangrahalaya: {
    gleaming: 'Gleaming',
    lightDust: 'Light Dust',
    tarnished: 'Needs Polish',
    polishRelic: 'Polish Relic (60s)',
    simulateDust: 'Simulate Dust',
  },
  dailyMystery: {
    clue1: 'Clue 1: Archival Plate',
    clue2: 'Clue 2: Geographic Band',
    clue3: 'Clue 3: Era Window',
    solve: 'Identify Relic',
  },
  tracks: {
    ncf_se_2026: 'NCF-SE 2026 (Active)',
    legacy_cbse_2025: 'Legacy CBSE 2025',
    cuet_314: 'CUET UG 314',
    upsc_foundation: 'UPSC Foundation',
  },
  status: {
    active: 'Active Edition',
    under_revision: 'Under Revision',
    archived: 'Archived',
  },
  ranks: {
    Explorer: 'Explorer',
    Archivist: 'Archivist',
    Historian: 'Historian',
  },
  bigSix: {
    evidence: 'Primary Evidence',
    significance: 'Historical Significance',
    continuity_change: 'Continuity & Change',
    cause_consequence: 'Cause & Consequence',
    perspective: 'Historical Perspective',
    ethical_dimension: 'Ethical Dimension',
  },
  accessibility: {
    theme: 'Theme',
    archival: 'Archival Parchment',
    highContrast: 'High Contrast',
    smartboard: 'Smartboard Mode',
    fontSize: 'Text Size',
    reducedMotion: 'Reduced Motion',
    tts: 'Read Aloud (TTS)',
    sfx: 'Sound Effects',
    language: 'Language',
    challengeMode: 'Exam Rigor',
  },
  offline: {
    ready: 'Offline Ready',
    downloadPack: 'Save Grade Pack Offline',
    downloading: 'Caching Grade Pack...',
    cached: 'Grade Pack Cached',
  },
  actions: {
    startChapter: 'Enter Path',
    continueChapter: 'Resume Path',
    exportCode: 'Export Save Code',
    importCode: 'Import Save Code',
    printCard: 'Print Sheet',
    switchProfile: 'Switch Learner',
  },
};

export interface I18nSnapshot {
  lang: SupportedLang;
  dir: 'ltr' | 'rtl';
  dict: LocaleDictionary;
  loaded: boolean;
}

const localeCache = new Map<SupportedLang, LocaleDictionary>([['en', FALLBACK_EN]]);

let snapshot: I18nSnapshot = {
  lang: 'en',
  dir: 'ltr',
  dict: FALLBACK_EN,
  loaded: true,
};

type I18nSubscriber = (state: I18nSnapshot) => void;
const subscribers = new Set<I18nSubscriber>();

function emit() {
  for (const fn of subscribers) {
    fn(snapshot);
  }
}

export function getDirection(lang: SupportedLang): 'ltr' | 'rtl' {
  return lang === 'ur' ? 'rtl' : 'ltr';
}

function applyDocumentDirection(lang: SupportedLang): void {
  if (typeof document === 'undefined') return;
  const dir = getDirection(lang);
  document.documentElement.dir = dir;
  document.documentElement.lang = lang;
}

async function fetchLocale(lang: SupportedLang): Promise<LocaleDictionary> {
  const cached = localeCache.get(lang);
  if (cached && lang !== 'en') return cached;

  const base = import.meta.env?.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const url = `${normalizedBase}content/locales/${lang}.json`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      return FALLBACK_EN;
    }
    const data = (await res.json()) as LocaleDictionary;
    localeCache.set(lang, data);
    return data;
  } catch {
    return localeCache.get('en') ?? FALLBACK_EN;
  }
}

export async function setLanguage(lang: SupportedLang): Promise<void> {
  applyDocumentDirection(lang);
  snapshot = {
    lang,
    dir: getDirection(lang),
    dict: localeCache.get(lang) ?? FALLBACK_EN,
    loaded: false,
  };
  emit();

  const dict = await fetchLocale(lang);
  snapshot = {
    lang,
    dir: getDirection(lang),
    dict,
    loaded: true,
  };
  emit();
}

export async function initI18n(initialLang: SupportedLang = 'en'): Promise<void> {
  await setLanguage(initialLang);
}

function lookup(dict: LocaleDictionary, key: string): string | undefined {
  if (typeof dict[key] === 'string') return dict[key] as string;
  const parts = key.split('.');
  let cur: unknown = dict;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === 'string' ? cur : undefined;
}

export function t(
  key: string,
  params?: Record<string, string | number>,
  dictOverride?: LocaleDictionary,
): string {
  const primary = dictOverride ?? snapshot.dict;
  let value = lookup(primary, key) ?? lookup(FALLBACK_EN, key) ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      value = value.replaceAll(`{${k}}`, String(v));
    }
  }
  return value;
}

export function getCurrentLang(): SupportedLang {
  return snapshot.lang;
}

export const i18n = {
  subscribe(fn: I18nSubscriber): () => void {
    subscribers.add(fn);
    fn(snapshot);
    return () => {
      subscribers.delete(fn);
    };
  },
};
