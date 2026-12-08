/**
 * Core TypeScript definitions for Open Itihasa 3.0 — Living History Textbook & NCERT Lab.
 * Preserves all canonical v1/v2 schemas alongside v3 ConceptLesson, TextbookBlock,
 * GlossaryTerm, and LearningMode ('beginner' | 'exam') types.
 */

export type GradeLevel = 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type SyllabusTrack =
  | 'ncf_se_2026'
  | 'legacy_cbse_2025'
  | 'cuet_314'
  | 'upsc_foundation';

export type EditionStatus = 'active' | 'under_revision' | 'archived';

export type ArchetypeId =
  | 'source-detective'
  | 'artifact-lab'
  | 'chronicle'
  | 'problem-space'
  | 'map-cartography'
  | 'board-map'
  | 'timeline'
  | 'continuity-change'
  | 'retrieval';

export type BigSixTag =
  | 'evidence'
  | 'significance'
  | 'continuity_change'
  | 'cause_consequence'
  | 'perspective'
  | 'ethical_dimension';

export type MasteryRank = 'Explorer' | 'Archivist' | 'Historian';

export type SupportedLang = 'en' | 'hi' | 'ta' | 'bn' | 'ml' | 'te' | 'ur';

export type ThemeMode = 'archival' | 'high-contrast';
export type FontSizeMode = 'normal' | 'large' | 'xlarge';
export type ChallengeMode = 'standard' | 'cuet_upsc';

/* ==========================================================================
   v3 Learning Mode & Living History Textbook Schemas
   ========================================================================== */

export type LearningMode = 'beginner' | 'exam';

/**
 * Compatibility alias for v2 LensMode; 'explorer' migrates to 'beginner'.
 */
export type LensMode = LearningMode;

export interface GlossaryTerm {
  term: string;
  aliases?: string[];
  plainEnglish: string;
  examContext?: string;
  eraTag?: string;
}

export interface WhenWhereAnchor {
  eraLabel: string;
  region: string;
  yearsAgoLabel: string;
  hookQuestion: string;
}

export interface StoryBeatBlock {
  id: string;
  kind: 'story-beat';
  heading?: string;
  body: string;
  glossaryTerms?: string[];
  audioNarration?: string;
}

export interface ArtifactLensPin {
  id: string;
  x: number;
  y: number;
  label: string;
  insight: string;
  examNote?: string;
}

export interface ArtifactLensBlock {
  id: string;
  kind: 'artifact-lens';
  title: string;
  plateId: string;
  intro: string;
  pins: ArtifactLensPin[];
}

export interface MapStoryLayer {
  id: string;
  label: string;
  caption: string;
  showRivers?: boolean;
  showRelief?: boolean;
  showRoutes?: boolean;
  showPoints?: boolean;
  showSoiOverlay?: boolean;
}

export interface MapStoryBlock {
  id: string;
  kind: 'map-story';
  title: string;
  basemap: 'india-soi-verified' | 'india-physical-relief' | 'world-trade-routes';
  intro: string;
  layers: MapStoryLayer[];
  points: MapPoint[];
  routes?: TradeRoute[];
}

export interface CauseFlowStep {
  stage: 'Cause' | 'Turning Point' | 'Outcome';
  label: string;
  detail: string;
}

export interface CauseFlowBlock {
  id: string;
  kind: 'cause-flow';
  title: string;
  steps: CauseFlowStep[];
}

export interface PrimaryVoiceBlock {
  id: string;
  kind: 'primary-voice';
  speaker: string;
  dateLabel: string;
  originalQuote: string;
  plainEnglish: string;
  whyItMatters: string;
}

export interface QuickCheckBlock {
  id: string;
  kind: 'quick-check';
  question: string;
  options: string[];
  answer: string;
  encouragingFeedback: string;
  examPrecisionNote?: string;
}

export interface KeyTakeawayBlock {
  id: string;
  kind: 'key-takeaway';
  bullets: string[];
  examPrecisionNote: string;
}

export type TextbookBlock =
  | StoryBeatBlock
  | ArtifactLensBlock
  | MapStoryBlock
  | CauseFlowBlock
  | PrimaryVoiceBlock
  | QuickCheckBlock
  | KeyTakeawayBlock;

export type RetentionChallengeType =
  | 'artifact-xray'
  | 'domino-chain'
  | 'time-glitch'
  | 'rulers-dilemma'
  | 'route-weaver'
  | 'bias-decoder'
  | 'stratigraphy-dig'
  | 'meanwhile-world'
  | 'broadsheet-forge';

export interface RetentionSpec {
  prompt: string;
  challenges: Array<{
    type: RetentionChallengeType;
    cardId?: string;
    inlineCard?: unknown;
  }>;
}

export interface ConceptLesson {
  id: string;
  chapterId: string;
  grade: GradeLevel;
  slug: string;
  lessonIndex: number;
  kind: 'concept' | 'synthesis';
  title: string;
  subtitle: string;
  durationMin: number;
  anchor: WhenWhereAnchor;
  blocks: TextbookBlock[];
  retentionPrompt: string;
  retentionCards: Array<{
    type: string;
    cardId?: string;
    customCard?: Record<string, unknown>;
  }>;
  takeaway: KeyTakeawayBlock;
  contentAdvisory?: ContentAdvisory;
}

export interface CrossChapterLink {
  chapterId: string;
  grade: GradeLevel;
  slug: string;
  title: string;
  relation: string;
}

export interface ChapterLessonsFile {
  chapterId: string;
  version: string;
  crossChapterLinks: CrossChapterLink[];
  lessons: ConceptLesson[];
}

/* ==========================================================================
   v2 / v3 Progression, Seeds & Path Schemas
   ========================================================================== */

export type NodeKind =
  | 'concept'
  | 'synthesis'
  | 'spark'
  | 'evidence'
  | 'space-time'
  | 'crucible'
  | 'boss';

export type ArcId = 'ancient-roots' | 'medieval-resilience' | 'modern-swaraj';

export type RelicDustTier = 'gleaming' | 'light-dust' | 'tarnished';

export interface RelicPolishState {
  polishPct: number;
  dustTier: RelicDustTier;
  daysSincePolish: number;
  needsRestoration: boolean;
}

export interface CrossLink {
  chapterId: string;
  grade: GradeLevel;
  slug: string;
  title: string;
  relation: string;
}

export interface TimeGlitchSeed {
  id: string;
  statement: string;
  glitchToken: string;
  correction: string;
  eraLabel?: string;
  takeaway: string;
  examFact?: string;
  bigSixTag?: BigSixTag;
}

export interface DominoChainSeed {
  id: string;
  title: string;
  cause: string;
  catalyst: string;
  consequence: string;
  distractors?: string[];
  takeaway: string;
  examFact?: string;
  bigSixTag?: BigSixTag;
}

export interface MeanwhileSeed {
  id: string;
  anchorTitle: string;
  anchorYearLabel: string;
  anchorRegion: string;
  prompt?: string;
  contemporaryMatch: string;
  distractors: string[];
  takeaway: string;
  examFact?: string;
  bigSixTag?: BigSixTag;
}

export interface BroadsheetSeed {
  id: string;
  prompt: string;
  correctHeadline: string;
  correctLocation: string;
  correctQuote: string;
  headlineDistractors: string[];
  locationDistractors: string[];
  quoteDistractors: string[];
  takeaway: string;
  examFact?: string;
  bigSixTag?: BigSixTag;
}

export interface DilemmaEffects {
  legitimacy: number;
  treasury: number;
  stability: number;
}

export interface DilemmaSeed {
  id: string;
  roleTitle: string;
  scenario: string;
  leftChoice: string;
  rightChoice: string;
  leftEffects: DilemmaEffects;
  rightEffects: DilemmaEffects;
  historicalPath: 'left' | 'right';
  takeaway: string;
  examFact?: string;
  bigSixTag?: BigSixTag;
}

export interface UnitOverrides {
  chapterId: string;
  sparkHook?: string;
  eraTag?: string;
  crossLinks?: CrossLink[];
  timeGlitches?: TimeGlitchSeed[];
  dominoChains?: DominoChainSeed[];
  meanwhileWorld?: MeanwhileSeed[];
  broadsheetForges?: BroadsheetSeed[];
  dilemmaCards?: DilemmaSeed[];
}

export interface PathNode {
  index: number;
  kind: NodeKind;
  lessonKind: 'concept' | 'synthesis';
  title: string;
  subtitle: string;
  durationMin: number;
  pedagogicalGoal: string;
  challengeCount: number;
}

export interface PathUnit {
  id: string;
  grade: GradeLevel;
  slug: string;
  chapterNumber: string | number;
  title: string;
  subtitle?: string;
  era: string;
  region?: string;
  arcId: ArcId;
  arcTitle: string;
  edition_status?: EditionStatus;
  statusNote?: string;
  contentAdvisoryRequired?: boolean;
  plateIds: string[];
  crossLinks: CrossLink[];
  nodes: PathNode[];
  sparkHook: string;
  contentAdvisory?: ContentAdvisory;
}

export interface NodeProgress {
  id?: string;
  profileId: string;
  chapterId: string;
  nodeIndex: number;
  completed: boolean;
  bestAccuracy: number;
  xpEarned: number;
  updatedAt: number;
}

export interface ProfileStats {
  profileId: string;
  xp: number;
  streakDays: number;
  lastPlayedDate: string;
  shieldsUsed: number;
  lessonsCompleted: number;
}

/* ==========================================================================
   Canonical v1 Syllabus, Content, Media, and Persistence Types
   ========================================================================== */

export interface SyllabusChapter {
  id: string;
  grade: GradeLevel;
  book: string;
  chapterNumber: number | string;
  title: string;
  theme: string;
  syllabus_track: SyllabusTrack;
  edition_status: EditionStatus;
  statusNote?: string;
  competencies: string[];
  archetypes: ArchetypeId[];
  slug?: string;
  playable: boolean;
  boardMapPoints?: number;
  examTags?: string[];
}

export interface SyllabusManifest {
  version: string;
  track: SyllabusTrack;
  label: string;
  academicYear?: string;
  updatedAt?: string;
  notes?: string;
  chapters: SyllabusChapter[];
}

export interface ContentAdvisory {
  required: boolean;
  summary: string;
  reflectionPrompt: string;
}

export interface CitationEntry {
  title: string;
  authorOrBody: string;
  archiveOrPublisher: string;
  yearOrEdition: string;
  url?: string;
}

export interface ChapterMeta {
  id: string;
  slug: string;
  grade: GradeLevel;
  book: string;
  chapterNumber: number | string;
  title: string;
  subtitle?: string;
  theme: string;
  era: string;
  yearRange?: [number, number];
  region?: string;
  syllabus_track: SyllabusTrack;
  edition_status: EditionStatus;
  statusNote?: string;
  competencies: string[];
  archetypes: ArchetypeId[];
  bigSixFocus: BigSixTag[];
  plateIds?: string[];
  content_advisory?: ContentAdvisory;
  citations?: CitationEntry[];
  estimatedMinutes?: number;
  examTags?: string[];
}

export interface SourceHotspot {
  id: string;
  x: number;
  y: number;
  radius?: number;
  label: string;
  detail: string;
  bigSix?: BigSixTag;
  clue?: string;
}

export type PrimarySourceType =
  | 'inscription'
  | 'artifact'
  | 'manuscript'
  | 'newspaper'
  | 'official_dispatch'
  | 'monument'
  | 'coin'
  | 'map'
  | 'oral_tradition';

export interface PrimarySource {
  id: string;
  title: string;
  type: PrimarySourceType;
  dateLabel: string;
  origin: string;
  plateId?: string;
  imageUrl?: string;
  excerpt: string;
  translationNote?: string;
  provenance: string;
  sourceCitation?: string;
  reliabilityPrompt?: string;
  biasIndicators?: string[];
  hotspots: SourceHotspot[];
  bigSix: BigSixTag[];
}

export interface CorroborationOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
  bigSixTag?: BigSixTag;
}

export interface CorroborationChallenge {
  id: string;
  prompt: string;
  sourceIds: string[];
  claim: string;
  options: CorroborationOption[];
  examTag?: string;
}

export interface SourcesData {
  chapterId: string;
  sources: PrimarySource[];
  corroborations: CorroborationChallenge[];
}

export type MapPointCategory =
  | 'settlement'
  | 'congress_session'
  | 'satyagraha'
  | 'capital'
  | 'port'
  | 'inscription'
  | 'monument'
  | 'battle'
  | 'trade_hub';

export interface MapPoint {
  id: string;
  name: string;
  lat: number;
  lon: number;
  category: MapPointCategory;
  era?: string;
  year?: number;
  description: string;
  isBoardMapPoint?: boolean;
  boardPrompt?: string;
  plateId?: string;
  significance?: string;
}

export interface TradeRoute {
  id: string;
  name: string;
  kind: 'overland' | 'maritime' | 'riverine';
  coordinates: [number, number][];
  era?: string;
  commodities?: string[];
  description: string;
}

export interface MapPointsData {
  chapterId: string;
  basemap: 'india-soi-verified' | 'india-physical-relief' | 'world-trade-routes';
  center?: [number, number];
  scale?: number;
  points: MapPoint[];
  routes?: TradeRoute[];
}

export interface TimelineEvent {
  id: string;
  year: number;
  yearLabel: string;
  title: string;
  summary: string;
  region?: string;
  bigSix: BigSixTag[];
  plateId?: string;
  causes?: string[];
  consequences?: string[];
}

export interface MotifMatch {
  id: string;
  prompt: string;
  leftItem: string;
  rightItem: string;
  eraLabel: string;
  explanation: string;
  plateId?: string;
}

export interface ContinuityCard {
  id: string;
  theme: string;
  statement: string;
  classification: 'continuity' | 'change';
  periodStart: string;
  periodEnd: string;
  evidence: string;
  bigSix?: BigSixTag;
}

export interface TimelineData {
  chapterId: string;
  events: TimelineEvent[];
  motifMatches?: MotifMatch[];
  continuityCards?: ContinuityCard[];
}

export interface RetrievalCard {
  id: string;
  prompt: string;
  questionType:
    | 'recall'
    | 'assertion_reason'
    | 'chronology'
    | 'source_inference'
    | 'map_identification';
  difficulty: ChallengeMode;
  options?: string[];
  answer: string;
  explanation: string;
  bigSix: BigSixTag;
  competencyCode?: string;
  examTags?: string[];
}

export interface RetrievalCardsData {
  chapterId: string;
  cards: RetrievalCard[];
}

export interface DailyPuzzle {
  id: string;
  dateIndex?: number;
  title: string;
  plateId: string;
  imageUrl?: string;
  region: string;
  eraLabel: string;
  year: number;
  coordinates: [number, number];
  hints: string[];
  options?: string[];
  answer: string;
  explanation: string;
  chapterId?: string;
  examTags?: string[];
}

export interface DailyManifest {
  version: string;
  puzzles: DailyPuzzle[];
}

export interface MediaPlate {
  id: string;
  file: string;
  title: string;
  era: string;
  region: string;
  chapterIds: string[];
  license: 'CC0-1.0' | 'CC-BY-SA-4.0';
  source_url: string;
  attribution: string;
  accession_id: string;
  alt_text: string;
}

export interface MediaManifest {
  version?: string;
  plates: MediaPlate[];
}

export interface Profile {
  id: string;
  name: string;
  avatarColor: string;
  createdAt: number;
  lastActiveAt: number;
  preferredLanguage?: SupportedLang;
}

export type BigSixScores = Record<BigSixTag, number>;

export interface ChapterProgress {
  id?: string;
  profileId: string;
  chapterId: string;
  grade: GradeLevel;
  slug: string;
  rank: MasteryRank;
  score: number;
  completedArchetypes: ArchetypeId[];
  inkMeters?: Record<string, number>;
  inkCompleted?: boolean;
  sourcesSolved: number;
  sourcesTotal: number;
  mapAccuracy: number;
  timelineAccuracy: number;
  retrievalAccuracy: number;
  bigSix: BigSixScores;
  updatedAt: number;
}

export interface JournalEntry {
  id?: number;
  profileId: string;
  chapterId: string;
  entryType: 'source_note' | 'reflection' | 'chronicle_decision' | 'corroboration';
  title: string;
  body: string;
  bigSixTag?: BigSixTag;
  createdAt: number;
}

export interface MuseumUnlock {
  id?: string;
  profileId: string;
  plateId: string;
  chapterId?: string;
  unlockedVia: 'chapter' | 'daily' | 'board_map';
  unlockedAt: number;
  personalNote?: string;
}

export interface SRSItem {
  id?: string;
  profileId: string;
  cardId: string;
  chapterId: string;
  intervalDays: 1 | 3 | 7 | 21;
  repetitions: number;
  easeFactor: number;
  dueAt: number;
  lastReviewedAt: number;
  lastQuality?: number;
}

export type RouteMatch =
  | { name: 'home' }
  | { name: 'lesson'; grade: GradeLevel; slug: string; lessonIndex: number }
  | { name: 'chapter'; grade: GradeLevel; slug: string }
  | { name: 'board-map' }
  | { name: 'daily' }
  | { name: 'museum' }
  | { name: 'journal' }
  | { name: 'teacher'; grade: GradeLevel; slug: string };

export interface SettingsState {
  theme: ThemeMode;
  smartboardMode: boolean;
  fontSize: FontSizeMode;
  reducedMotion: boolean;
  ttsEnabled: boolean;
  sfxVolume: number;
  challengeMode: ChallengeMode;
  learningMode: LearningMode;
  lensMode: LensMode;
  simulateDust: boolean;
  activeProfileId: string;
  language: SupportedLang;
}
