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
  accessibility: {
    archival: "Archival Parchment",
    challengeMode: "Exam Rigor",
    fontSize: "Text Size",
    highContrast: "High Contrast",
    language: "Language",
    reducedMotion: "Reduced Motion",
    sfx: "Sound Effects",
    smartboard: "Smartboard Mode",
    theme: "Theme",
    tts: "Read Aloud (TTS)"
  },
  actions: {
    continueChapter: "Resume Path",
    exportCode: "Export Save Code",
    importCode: "Import Save Code",
    printCard: "Print Sheet",
    startChapter: "Enter Path",
    switchProfile: "Switch Learner"
  },
  advisories: {
    periodicOnlyBanner: "Assessment Note: This chapter is assessed in CBSE Periodic Assessments only, not the Year-End Board Exam.",
    traumaAdvisoryBody: "This episode examines human suffering and historical injustice. Read primary testimonies thoughtfully and reflect on constitutional ethics.",
    traumaAdvisoryTitle: "Reflective Historical Context",
    underRevisionBanner: "Edition Advisory: This Class 8 Part 2 unit is currently marked Under Revision by NCERT following the Supreme Court recall of its Judiciary chapter.",
    underRevisionTitle: "NCERT Edition Status Advisory — Class 8 Part 2 Under Revision"
  },
  app: {
    name: "Open Itihasa",
    subtitle: "NCERT History Lab",
    tagline: "Archival Evidence, Cartography & Historical Thinking (Classes 6–12)"
  },
  archetypes: {
    "artifact-lab": "Artifact Lab",
    "board-map": "CBSE Board Map",
    chronicle: "Interactive Chronicle",
    "continuity-change": "Continuity & Change",
    "map-cartography": "Historical Cartography",
    "problem-space": "Historical Problem Space",
    retrieval: "Active Retrieval",
    "source-detective": "Source Detective",
    timeline: "Chronology & Continuity"
  },
  bigSix: {
    cause_consequence: "Cause & Consequence",
    continuity_change: "Continuity & Change",
    ethical_dimension: "Ethical Dimension",
    evidence: "Primary Evidence",
    perspective: "Historical Perspective",
    significance: "Historical Significance"
  },
  boardMap: {
    badge: "CBSE Class 10 History · 2-Mark Board Map Wedge",
    centresHeading: "B. Important Centres of Indian National Movement (5)",
    checklistAria: "Official 8-Point CBSE Board Map Checklist",
    checklistNote: "Survey of India verified alignment • Locate and label all 3 INC Sessions & 5 Satyagraha / Historical Centres",
    checklistTitle: "Official 8-Point CBSE Class 10 History Board Map Checklist",
    correctFeedback: "Verified! Exact historical site identified.",
    dandiSpecimenDesc: "Added to your Sangrahalaya collection. Inspect its accession metadata and write a curation note anytime.",
    dandiSpecimenTitle: "Dandi Salt-Pan Dispatch & Coastal Satyagraha Route (1930)",
    drillTab: "Pinpoint Drill (8 Sites)",
    examNoteToggle: "Board Map Note (NCERT / CBSE)",
    feedbackAria: "Board Map feedback",
    incSessionsHeading: "A. Indian National Congress Sessions (3)",
    loadError: "Could not load CBSE Class 10 Board Map data.",
    loading: "Loading CBSE 8-Point Board Map data…",
    locatePrompt: "Locate on the map:",
    nextSiteBtn: "Next Site →",
    openLessonsBtn: "Open Chapter Lessons",
    overviewHeading: "Survey of India Verified Reference Map (1917–1930)",
    overviewTab: "Reference Map Overview",
    printChecklistBtn: "Print 8-Point Checklist",
    printSheetBtn: "Print Checklist",
    reflectionAria: "Trauma-Informed Documentary Reflection",
    reflectionHeading: "Trauma-Informed Reflection: 1919 Amritsar & Documentary Ethics",
    reflectionInputLabel: "Write your historical reflection note for your Field Journal",
    reflectionPlaceholder: "Optional Field Journal note (ungraded): Note one documentary or ethical insight from 1919–1930...",
    reflectionPromptLabel: "Reflection Prompt",
    retryFeedback: "Check the river basin or province clues and try again.",
    saveReflectionBtn: "Save Reflection to Field Journal",
    savedReflection: "Saved to Field Journal",
    savingReflection: "Saving…",
    scoreLabel: "Map Accuracy",
    selectSiteAria: "Select Board Map point",
    solvedCounter: "Solved: {solved} / {total} Sites",
    studyModeAria: "Board Map Study Mode",
    subtitle: "Master all 8 mandatory Nationalism in India locations on the Survey of India-verified map",
    teacherKitBtn: "40-Min Teacher Kit",
    title: "CBSE Class 10 Board Map Trainer",
    unlockHint: "Reach ≥50% accuracy to unlock the Dandi Salt-Pan Museum Plate",
    unlockedPill: "Sangrahalaya Unlocked: Dandi Salt-Pan Dispatch",
    unlockedSpecimenAria: "Unlocked Museum Specimen",
    unlockedViaTrainer: "Unlocked via Board Map Trainer",
    viewInMuseum: "View in Sangrahalaya →"
  },
  bottomNav: {
    daily: "Daily",
    journal: "Journal",
    map: "Map",
    museum: "Museum",
    path: "Path"
  },
  daily: {
    revealHint: "Reveal Next Clue",
    solvedBanner: "Archival Mystery Solved",
    submitGuess: "Verify Site",
    subtitle: "One artifact, three archival clues, one historical place and era",
    title: "Itihasa Daily"
  },
  dailyMystery: {
    answerLabel: "Answer: {answer}",
    archiveCount: "Archive Mysteries",
    archiveDayLabel: "Archive Day",
    badge: "5-Clue Historical Deduction",
    bonusBadge: "SM-2 Retrieval Bonus",
    bonusComplete: "Sprint complete! {score}/{total} accurate · SM-2 intervals updated.",
    bonusDesc: "Sharpen long-term recall across chapters and refresh due SM-2 intervals.",
    bonusTitle: "3-Card Daily Sprint",
    closeSprintBtn: "Close Sprint",
    clue1: "Clue 1: Archival Plate",
    clue2: "Clue 2: Geographic Band",
    clue2Map: "Clue 2 · Regional Heat-Ring",
    clue3: "Clue 3: Era Window",
    clue3Source: "Clue 3 · Primary Source Clue",
    clue4Era: "Clue 4 · Century Band & Region",
    clue5Site: "Clue 5 · Key Site & Context",
    clueProgressAria: "Clue progression",
    cluesRevealed: "Clues Revealed: {count} / 5",
    copiedGrid: "Copied Scorecard ✓",
    copyGrid: "Copy Shareable Grid",
    dueCount: "{count} due",
    eraBronze: "Bronze Age Urbanism (c. 3500–1900 BCE)",
    eraEarlyHistoric: "Empires, Epigraphy & Stupas (c. 600 BCE–600 CE)",
    eraMedieval: "Regional Kingdoms & Swarajya (c. 600–1750 CE)",
    eraModern: "Print, Reform & Mass Nationalism (1750–1949 CE)",
    eraWindow: "Era Window",
    exactMatch: "Exact Archival Match!",
    exploreChapter: "Explore Class {grade}: {title} →",
    finishSprintBtn: "Finish Sprint",
    geographicBand: "Geographic Band",
    insightConfirmed: "Insight Confirmed",
    loadError: "Could not load Daily Mystery.",
    loading: "Loading today's archival mystery…",
    loadingChallenge: "Loading challenge…",
    lockDeductionBtn: "Lock Daily Deduction",
    nextCardBtn: "Next Card →",
    nextDay: "Next mystery",
    potentialPts: "Potential: {pts} pts",
    prevDay: "Previous mystery",
    provenanceRadius: "Probable provenance radius",
    revealClueBtn: "Reveal Clue {next} (−80 pts)",
    revisionNote: "Revision Note",
    scoredPts: "Scored {pts}/500",
    searchZone: "Provenance search zone",
    selectEraLegend: "2. Confirm Century / Era Band",
    selectSiteLegend: "1. Select Site / Relic",
    silhouetteHint: "Silhouetted until solved",
    solve: "Identify Relic",
    sprintCardCounter: "Card {current} of {total}",
    startBonusBtn: "Start 3-Card SM-2 Bonus Sprint",
    stepEra: "Era",
    stepMap: "Map",
    stepPlate: "Plate",
    stepSite: "Site",
    stepSource: "Source",
    subtitlePrompt: "Deduce the archival relic and its century with as few clues as possible (max 500 pts).",
    unlockedRelic: "Unlocked in Sangrahalaya ({id})"
  },
  games: {
    "artifact-xray": "Artifact X-Ray",
    "bias-decoder": "Bias Decoder",
    "broadsheet-forge": "Broadsheet Forge",
    "domino-chain": "Domino Chain",
    "meanwhile-world": "Meanwhile in the World",
    "route-weaver": "Route Weaver",
    "rulers-dilemma": "Ruler's Dilemma",
    "stratigraphy-dig": "Stratigraphy Dig",
    "time-glitch": "Time Glitch"
  },
  home: {
    allArcs: "All Era Arcs",
    allClasses: "All Classes",
    chaptersShown: "Showing {shown} of {total} chapters",
    continueReading: "Continue Lesson",
    continueTitle: "Pick up where you left off",
    filterByClass: "Filter by Class",
    filterByEra: "Filter by Era Arc",
    flagshipBadge: "4-Lesson Interactive Textbook",
    guidedPathHeading: "Guided Learning Path",
    heroEyebrow: "NCF-SE 2026–27 · Scratch to Pro",
    minutesLeft: "{min} min read",
    playableUnitsBadge: "46 Playable Units · Classes 6–12",
    resumeLesson: "Continue Reading",
    searchPlaceholder: "Search title, region, competency (C-1.3), or exam tag...",
    startFromScratch: "Start from Scratch (Zero Prior Knowledge)",
    startLesson: "Start Lesson",
    startReading: "Open Chapter",
    subtitle: "Start with plain human stories, inspect primary evidence, then lock it in.",
    syllabusFilter: "Syllabus Track",
    title: "Experience History as a Living Story",
    zeroHardLocks: "Zero Hard Locks · {lessons} Lessons across {chapters} Chapters"
  },
  journal: {
    allChapters: "All Chapters",
    allEras: "All Eras",
    allTypes: "All Types",
    badge: "Seixas Big Six Portfolio · Offline IndexedDB",
    bigSixHeading: "Historical Thinking Profile (Seixas Big Six)",
    bodyPlaceholder: "Summarize evidence, perspective, or exam revision takeaway...",
    clearLensFilter: "Show All Lenses",
    colAction: "Action",
    colChapter: "Chapter",
    colClass: "Class",
    colLessons: "Lessons",
    colRank: "Rank",
    colScore: "Score",
    compiledLogHeading: "Compiled Field Log",
    deleteBtn: "Delete",
    emptyMastery: "No chapters completed yet. Start any unit from the Winding History Path.",
    emptyState: "No observations recorded yet. Inspect a primary source or complete a chronicle reflection to begin.",
    exportNotes: "Print / Export Journal",
    fieldBigSix: "Big Six Lens",
    fieldBody: "Observation / Synthesis",
    fieldChapter: "Chapter / Context",
    fieldTitle: "Note Title",
    fieldType: "Entry Type",
    filterChapterAria: "Filter by chapter",
    filterEraAria: "Filter by era",
    filterTypeAria: "Filter by entry type",
    generalStudy: "General Study",
    loadingEntries: "Loading journal entries…",
    masteryHeading: "Chapter & Node Mastery Summary",
    newNoteHeading: "Add Custom Field Note or Reflection",
    printRevisionBtn: "Print Revision Sheet",
    radarAria: "Big Six Historical Thinking Radar",
    reflectionPrompt: "Historical Synthesis Reflection",
    resumeAction: "Resume",
    saveNoteBtn: "Save Field Note",
    subtitle: "Recorded Primary-Source Observations & Reflections",
    title: "Field Journal",
    titlePlaceholder: "e.g. Dholavira check-bund evidence vs Lothal tidal lock",
    typeChronicle: "Chronicle Decision",
    typeChronicleDecisions: "Chronicle Decisions",
    typeCorroboration: "Corroboration",
    typeCorroborations: "Corroborations",
    typeReflection: "Reflection",
    typeReflections: "Reflections",
    typeSourceNote: "Source Note",
    typeSourceNotes: "Source Notes"
  },
  lens: {
    exam: "Exam Mode (CUET/CBSE)",
    explorer: "Beginner Mode"
  },
  lesson: {
    accuracy: "Accuracy",
    checkAnswer: "Check",
    combo: "Combo",
    continue: "Continue",
    correct: "Verified!",
    examFact: "Exam Focus",
    incorrect: "Revision Shield Guided Retry",
    nodeComplete: "Node Complete!",
    shieldTitle: "Revision Shield Active",
    takeaway: "Key Insight",
    xpEarned: "XP Earned"
  },
  map: {
    loadError: "Unable to load map.",
    loadingLayers: "Loading cartographic layers…",
    physicalReliefTag: "Physical Relief & River Basins",
    reset: "Reset",
    resetView: "Reset map view",
    routeAria: "Route: {name}",
    siteMarker: "Historical site marker",
    soiVerifiedTag: "SoI Verified Political Boundary",
    worldTradeTag: "Afro-Eurasian Trade Corridors",
    zoomControls: "Map zoom controls",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out"
  },
  meters: {
    cohesion: "Social Cohesion",
    ecology: "Ecological Balance",
    treasury: "Treasury & Resources",
    trust: "Civic Trust"
  },
  mode: {
    beginner: "Beginner Mode",
    exam: "Exam Mode (CUET/CBSE)",
    toggleLabel: "Learning Mode"
  },
  museum: {
    accessionLabel: "Accession ID",
    accessioned: "Accessioned",
    archiveReferenceLink: "Archival Provenance Record",
    closeBtn: "Close",
    curationNoteLabel: "Personal Curation Note",
    curationNotePlaceholder: "Add an observation about materials, script, or provenance...",
    curatorTableBadge: "Curator Table",
    dossierAria: "Archival Provenance & Citations",
    filterAll: "All",
    filterAria: "Filter museum plates",
    filterLocked: "Locked",
    filterUnlocked: "Unlocked",
    inspectAria: "Inspect {title} on Curator Table",
    inspectPlate: "Inspect Plate",
    licenseLabel: "Open License",
    linkedCitationsHeading: "Linked Chapter Citations",
    linkedUnits: "Linked Units",
    loadError: "Unable to load Sangrahalaya manifest.",
    loading: "Loading archival plates…",
    loadingCitations: "Loading chapter citations…",
    lockedBadge: "Locked Specimen",
    lockedLabel: "Complete linked chapters or daily puzzles to unlock this plate.",
    openCuratorTable: "Curator Table · Zoom",
    panControls: "Keyboard and touch pan controls",
    panDown: "Pan down",
    panHint: "Drag plate, tap radar, or use arrow keys",
    panLeft: "Pan left",
    panRight: "Pan right",
    panStageAria: "Specimen pan and zoom stage. Use arrow keys to pan when zoomed, plus or minus to zoom.",
    panUp: "Pan up",
    polishStatus: "Condition: {pct}% ({tier})",
    provenanceLabel: "Provenance",
    radarLabel: "Spatial Radar",
    radarViewportAria: "Viewport over 800 by 560 specimen plate. Click to center view.",
    resetBtn: "Reset",
    saveNoteBtn: "Save Curation Note",
    savedTag: "Saved",
    sourceArchiveLabel: "Source Archive",
    spatialRadarLabel: "Spatial Context Radar",
    specimenNotesHeading: "Specimen Description",
    subtitle: "Unlocked Archival Plates & Provenance Records",
    title: "Museum Vault",
    zoomControls: "Plate zoom and pan controls",
    zoomReset: "Reset pan and zoom"
  },
  nav: {
    backToLab: "Back to Path",
    boardMap: "Board Map",
    daily: "Daily Mystery",
    home: "Syllabus Path",
    journal: "Field Journal",
    museum: "Sangrahalaya",
    studio: "Studio",
    teacherCard: "Teacher Guide"
  },
  offline: {
    badge: "PWA Cache Storage · Offline School Labs",
    cached: "Grade Pack Cached",
    clearCache: "Clear Cache",
    close: "Close",
    downloadPack: "Save Grade Pack Offline",
    downloading: "Caching Grade Pack...",
    ready: "Offline Ready",
    requestPersistence: "Request Persistent Storage",
    title: "Offline Grade Pack Manager"
  },
  path: {
    arcAncient: "Arc I · Ancient Roots & Early States",
    arcMedieval: "Arc II · Kingdoms, Bhakti & Resilience",
    arcModern: "Arc III · Print, Mass Protest & Swaraj",
    completed: "Completed",
    crossLink: "Related Chapter",
    lessonsCount: "{done}/{total} Lessons",
    lockedNode: "Locked",
    masteryPct: "{score}% Mastery",
    recallAdvisoryLabel: "NCERT Recall Advisory",
    reflectiveAdvisory: "Reflective Advisory",
    resumeNode: "Resume",
    reviewNode: "Review",
    shields: "Revision Shields",
    startNode: "Start Node",
    streak: "Day Streak",
    subtitle: "46 Playable Units Across Three Civilisational Arcs",
    teacherKit: "40-Min Teacher Kit",
    title: "Winding History Path",
    xp: "XP"
  },
  ranks: {
    Archivist: "Archivist",
    Explorer: "Explorer",
    Historian: "Historian"
  },
  retention: {
    accuracyLabel: "Evidence Match",
    checksReviewed: "Checks Reviewed",
    completed: "Retention Check Complete",
    fieldJournalSummary: "Field Journal Reflection",
    finishLesson: "Complete Lesson",
    journalPlaceholder: "What historical evidence or civic lesson will you carry forward?",
    journalPromptLabel: "Save a private note to your Field Journal (optional)",
    journalReflectionTitle: "Field Journal Reflection",
    reflectiveBadge: "Reflective Practice",
    reflectiveComplete: "Record Reflection",
    reflectiveCompleteTitle: "Reflective Study Complete",
    reflectiveCompletionNote: "{count} archival checks reviewed · {accuracy}% evidence match · Saved in Field Journal",
    reflectiveFallbackPrompt: "Record one archival observation or human perspective that stood out from these primary sources.",
    reflectiveInsight: "Archival Insight Recorded",
    reflectiveMode: "Reflective Study · No Timer or Combo",
    saveJournal: "Save to Field Journal",
    savedJournal: "Saved to Field Journal",
    sensitiveTopic: "Reflective Study Context",
    shieldsLabel: "Revision Shields",
    skipToTakeaway: "Skip to Key Takeaway",
    startPractice: "Start Quick Practice",
    subtitle: "Short active checks on what you just read",
    title: "Lock It In"
  },
  sangrahalaya: {
    assemblingSprint: "Assembling 3 rapid-fire SM-2 retrieval prompts…",
    challengeCounter: "Challenge {current} of {total}",
    continueBtn: "Continue →",
    dustyCount: "{count} Dusty",
    feedbackAria: "Restoration challenge feedback",
    finishPolish: "Finish & Polish →",
    gleaming: "Gleaming",
    insightRestored: "Aha! Relic Insight Restored",
    lightDust: "Light Dust",
    loadingChallenge: "Loading challenge…",
    noSprintCards: "No retrieval challenges available for restoration sprint.",
    polishAll: "Polish All",
    polishRelic: "Polish Relic (60s)",
    reflectiveTitle: "Reflective Relic Restoration",
    relicUnit: "Relic(s)",
    restored: "Relic Restored",
    restoredHeading: "Relics Polished to 100% Gleaming Gold",
    restoredSummary: "You completed {correct} / {total} archival recalls and refreshed SM-2 intervals across {plates} museum specimen(s).",
    returnBtn: "Return to Sangrahalaya",
    revisionShield: "Revision Shield — Notice This",
    simulateDust: "Simulate Dust",
    sprintBadge: "SM-2 Retrieval",
    sprintButton: "60s Restoration Sprint",
    sprintError: "Unable to start Restoration Sprint.",
    sprintTitle: "60s Relic Restoration Sprint",
    tarnished: "Needs Polish"
  },
  status: {
    active: "Active Edition",
    archived: "Archived",
    under_revision: "Under Revision"
  },
  teacher: {
    bigSixLabel: "Big Six Focus",
    citationsHeading: "Scholarly & Archival Citations",
    competenciesLabel: "NCF-SE Competencies",
    descriptiveHeading: "10-Minute CBSE Descriptive & Check-for-Understanding Prompts",
    expectedKey: "Expected Key",
    kitBadge: "40-Minute CBSE Classroom Lesson Card",
    launchLesson1: "Launch Lesson 1",
    loadError: "Unable to load Teacher Card.",
    loading: "Loading 40-Minute CBSE Classroom Lesson Card…",
    overviewHeading: "Lesson Overview",
    phase1: "Warm-Up Hook & Primary Source Projection",
    phase2: "Smartboard Chronicle & Map Sequence",
    phase3: "Source Detective & Corroboration",
    phase4: "Exit Ticket & CBSE Descriptive Check",
    primaryProvenanceHeading: "Primary Source Provenance",
    printCardBtn: "Print 1-Page Lesson Card",
    revisionAdvisoryTitle: "Class 8 Part 2 Edition Advisory (Under Revision)",
    sensitivityTitle: "Classroom Sensitivity Note",
    smartboardLaunchBtn: "Enter Smartboard Mode & Start Lesson"
  },
  textbook: {
    anchor: "When & Where",
    checkIn: "Quick Check",
    citationLabel: "Citation",
    citationsTitle: "Verified Archival & Scholarly Sources",
    examPrecisionNote: "NCERT / CUET Exam Note",
    finishChapter: "Finish Chapter",
    glossaryTip: "Tap underlined words for plain-English meanings",
    journalPlaceholder: "Optional reflection saved privately to your Field Journal…",
    layers: "Map Layers",
    lessonComplete: "Lesson Complete",
    listen: "Listen",
    nextLesson: "Next Lesson",
    primarySourceProvenance: "Primary Source Provenance",
    provenanceBadge: "Archival Provenance",
    provenanceLabel: "Provenance",
    readingTime: "min read",
    reflectionLabel: "Reflection",
    reflectiveContextBadge: "Reflective Study Context",
    savedBadge: "Saved",
    scholarlyCitations: "Scholarly & Archival Citations",
    stageCheckIn: "Check-In",
    stageRetention: "Retention & Pro Mastery",
    stageScene: "Live Scene",
    stageStory: "Interactive Story",
    storyStepMode: "Story Step Mode",
    takeaway: "Key Takeaways",
    underRevisionBanner: "NCERT Edition Revision Advisory",
    underRevisionFallback: "NCERT placed Class 8 Exploring Society Part 2 under revision following the Supreme Court Judiciary-chapter directive; historical sources and plates remain preserved for reference.",
    underRevisionTitle: "Class 8 Part 2 Archival Revision Notice",
    verifiedBibliography: "Verified Reference Works & Archives",
    whatTheyMeant: "In Plain Words"
  },
  tracks: {
    cuet_314: "CUET UG 314",
    legacy_cbse_2025: "Legacy CBSE 2025",
    ncf_se_2026: "NCF-SE 2026 (Active)",
    upsc_foundation: "UPSC Foundation"
  }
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
