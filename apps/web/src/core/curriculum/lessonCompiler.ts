/**
 * Compiles Living History Textbook lessons (4 per chapter: 3 Concept Lessons + 1 Chapter Synthesis Lab)
 * from either authored `lessons.json` or canonical chapter cartridges (`meta`, `sources`, `mapPoints`,
 * `timeline`, `retrievalCards`, `story.ink.json`, `unitOverrides`).
 */

import type {
  AnyChallengeCard,
  ArtifactXRayPayload,
  BiasDecoderPayload,
  BroadsheetForgePayload,
  ChallengeCard,
  ChallengeType,
  DominoChainPayload,
  MeanwhileWorldPayload,
  RouteWeaverPayload,
  RulersDilemmaPayload,
  StratigraphyDigPayload,
  TimeGlitchPayload,
  TimeGlitchSegment,
} from '../../games/types';
import { plateImageUrl } from './loader';
import type {
  ArtifactLensBlock,
  CauseFlowBlock,
  ChapterLessonsFile,
  ChapterMeta,
  ConceptLesson,
  CrossChapterLink,
  LearningMode,
  MapPointsData,
  MapStoryBlock,
  PrimarySource,
  PrimaryVoiceBlock,
  QuickCheckBlock,
  RetrievalCard,
  RetrievalCardsData,
  SourcesData,
  StoryBeatBlock,
  TextbookBlock,
  TimelineData,
  UnitOverrides,
  WhenWhereAnchor,
} from './schemas';

export interface ChapterCartridgeInput {
  meta: ChapterMeta;
  sources: SourcesData;
  mapPoints: MapPointsData;
  timeline: TimelineData;
  retrievalCards: RetrievalCardsData;
  inkStory?: Record<string, unknown>;
  inkStoryJson?: Record<string, unknown>;
  unitOverrides?: UnitOverrides | null;
  lessons?: ChapterLessonsFile | null;
}

export interface CompiledLesson extends ConceptLesson {
  chapterTitle: string;
  mode: LearningMode;
  showExamNotes: boolean;
  compiledRetentionCards: AnyChallengeCard[];
}

export interface CompiledUnitLessons {
  chapterId: string;
  grade: ChapterMeta['grade'];
  slug: string;
  chapterTitle: string;
  mode: LearningMode;
  crossChapterLinks: CrossChapterLink[];
  lessons: CompiledLesson[];
}

/**
 * Caps prose at maxWords while keeping clean sentence boundaries where possible.
 */
export function capWords(text: string, maxWords: number = 50): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const words = clean.split(' ');
  if (words.length <= maxWords) return clean;
  return `${words.slice(0, maxWords).join(' ').replace(/[,;:\-]+$/, '')}…`;
}

function deterministicShuffle<T>(items: readonly T[], seedText: string): T[] {
  const arr = [...items];
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash ^= i + 1;
    hash = Math.imul(hash, 16777619);
    const j = Math.abs(hash) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildTimeGlitchSegments(statement: string, glitchToken: string): TimeGlitchSegment[] {
  const idx = statement.toLowerCase().indexOf(glitchToken.toLowerCase());
  if (idx === -1) {
    const words = statement.split(' ');
    const mid = Math.max(1, Math.floor(words.length / 2));
    return [
      { id: 'seg-0', text: words.slice(0, mid).join(' '), isGlitch: false },
      { id: 'seg-1', text: glitchToken, isGlitch: true },
      { id: 'seg-2', text: words.slice(mid).join(' '), isGlitch: false },
    ].filter((s) => s.text.length > 0);
  }

  const before = statement.slice(0, idx).trim();
  const match = statement.slice(idx, idx + glitchToken.length);
  const after = statement.slice(idx + glitchToken.length).trim();

  const segments: TimeGlitchSegment[] = [];
  if (before) {
    const parts = before.split(/(?<=[,;:.!?])\s+/).filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      segments.push({ id: `seg-b-${i}`, text: parts[i], isGlitch: false });
    }
  }
  segments.push({ id: 'seg-glitch', text: match, isGlitch: true });
  if (after) {
    const parts = after.split(/(?<=[,;:.!?])\s+/).filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      segments.push({ id: `seg-a-${i}`, text: parts[i], isGlitch: false });
    }
  }
  return segments;
}

function formatYearsAgo(meta: ChapterMeta): string {
  const startYear = meta.yearRange?.[0];
  if (typeof startYear !== 'number' || !Number.isFinite(startYear)) {
    return meta.era;
  }
  const diff = 2026 - startYear;
  if (diff >= 1000) {
    const rounded = Math.round(diff / 100) * 100;
    return `About ${rounded.toLocaleString('en-US')} years ago`;
  }
  if (diff >= 20) {
    return `About ${Math.round(diff / 10) * 10} years ago`;
  }
  return meta.era;
}

function extractInkFallbackDilemmas(
  inkJson: Record<string, unknown> | undefined,
  meta: ChapterMeta,
  mode: LearningMode,
): Array<ChallengeCard<'rulers-dilemma', RulersDilemmaPayload>> {
  if (!inkJson || typeof inkJson !== 'object') return [];
  const root = inkJson.root;
  if (!Array.isArray(root)) return [];

  const namedContainer = root.find(
    (entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object' && !Array.isArray(entry)),
  );
  if (!namedContainer) return [];

  const cards: Array<ChallengeCard<'rulers-dilemma', RulersDilemmaPayload>> = [];
  for (const [knotName, knotVal] of Object.entries(namedContainer)) {
    if (knotName.startsWith('#') || knotName === 'global decl' || !Array.isArray(knotVal)) continue;

    const strings: string[] = [];
    const choices: string[] = [];

    const walk = (node: unknown) => {
      if (typeof node === 'string' && node.startsWith('^')) {
        const clean = node.slice(1).trim();
        if (clean.length > 18) strings.push(clean);
      } else if (node && typeof node === 'object' && !Array.isArray(node)) {
        const obj = node as Record<string, unknown>;
        if (typeof obj['*'] === 'string') {
          const choiceLabel = obj['*'].split('.').pop()?.trim() ?? '';
          if (choiceLabel) choices.push(choiceLabel);
        }
        for (const v of Object.values(obj)) walk(v);
      } else if (Array.isArray(node)) {
        for (const item of node) walk(item);
      }
    };

    walk(knotVal);
    if (strings.length === 0) continue;

    const scenario = capWords(strings[strings.length - 1] ?? strings[0], 35);
    const leftChoice = capWords(choices[0] ?? 'Follow archival precedent and protect public trust', 16);
    const rightChoice = capWords(choices[1] ?? 'Prioritize short-term speed over broad consensus', 16);

    cards.push({
      id: `${meta.id}-ink-${knotName}`,
      type: 'rulers-dilemma',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(`Weigh the historical trade-off in ${meta.title}:`, 20),
      payload: {
        roleTitle: `Chronicle Decision (${meta.era})`,
        scenario,
        leftChoice,
        rightChoice,
        leftEffects: { legitimacy: 10, treasury: -5, stability: 10 },
        rightEffects: { legitimacy: -10, treasury: 10, stability: -5 },
        historicalPath: 'left',
        initialMeters: { legitimacy: 60, treasury: 60, stability: 60 },
      },
      takeaway: capWords(
        `Historical actors balanced public legitimacy, resources, and stability in ${meta.era}.`,
        35,
      ),
      examFact: `${meta.title} (${meta.chapterNumber}): Chronicle dilemma from ${knotName}.`,
      bigSixTag: 'ethical_dimension',
    });

    if (cards.length >= 2) break;
  }

  return cards;
}

function buildDilemmaCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'rulers-dilemma', RulersDilemmaPayload>> {
  const { meta, unitOverrides } = input;
  const inkJson = input.inkStory ?? input.inkStoryJson;
  const seeds = unitOverrides?.dilemmaCards ?? [];
  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-dilemma-${seed.id}`,
      type: 'rulers-dilemma',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(`${seed.roleTitle}: weigh your choice`, 18),
      payload: {
        roleTitle: seed.roleTitle,
        scenario: capWords(seed.scenario, 35),
        leftChoice: capWords(seed.leftChoice, 18),
        rightChoice: capWords(seed.rightChoice, 18),
        leftEffects: seed.leftEffects,
        rightEffects: seed.rightEffects,
        historicalPath: seed.historicalPath,
        initialMeters: { legitimacy: 60, treasury: 60, stability: 60 },
      },
      takeaway: capWords(seed.takeaway, 35),
      examFact: seed.examFact,
      bigSixTag: seed.bigSixTag ?? 'ethical_dimension',
    }));
  }

  const inkFallback = extractInkFallbackDilemmas(inkJson, meta, mode);
  if (inkFallback.length > 0) return inkFallback;

  const firstEvent = input.timeline.events[0];
  return [
    {
      id: `${meta.id}-dilemma-default`,
      type: 'rulers-dilemma',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(`Civic choice in ${meta.title}`, 18),
      payload: {
        roleTitle: `Historical Council (${meta.era})`,
        scenario: capWords(
          firstEvent?.summary ?? `Resources are tight during ${meta.era}. Which civic priority leads?`,
          35,
        ),
        leftChoice: 'Protect shared public works and written records',
        rightChoice: 'Cut public upkeep to save short-term reserves',
        leftEffects: { legitimacy: 12, treasury: -6, stability: 10 },
        rightEffects: { legitimacy: -10, treasury: 10, stability: -8 },
        historicalPath: 'left',
        initialMeters: { legitimacy: 60, treasury: 60, stability: 60 },
      },
      takeaway: capWords(
        firstEvent?.title
          ? `${firstEvent.title} relied on steady shared institutions.`
          : `Long-term resilience depended on shared institutions.`,
        35,
      ),
      examFact: `${meta.title} (${meta.era})`,
      bigSixTag: 'ethical_dimension',
    },
  ];
}

function sourceToArtifactXRay(
  src: PrimarySource,
  meta: ChapterMeta,
  mode: LearningMode,
  retrievalPool: RetrievalCard[],
): ChallengeCard<'artifact-xray', ArtifactXRayPayload> {
  const plateId = src.plateId ?? meta.plateIds?.[0];
  const imageUrl = src.imageUrl ?? (plateId ? plateImageUrl(plateId) : undefined);
  const matchingRetrieval = retrievalPool.find((r) => r.options && r.options.length >= 2);

  return {
    id: `${meta.id}-xray-${src.id}`,
    type: 'artifact-xray',
    chapterId: meta.id,
    difficulty: mode,
    prompt: capWords(`Inspect ${src.title} and tap ${Math.min(2, Math.max(1, src.hotspots.length))} clues.`, 35),
    payload: {
      sourceId: src.id,
      title: src.title,
      plateId,
      imageUrl,
      dateLabel: src.dateLabel,
      origin: src.origin,
      excerpt: capWords(src.excerpt, 35),
      hotspots: src.hotspots,
      requiredHotspots: Math.max(1, Math.min(2, src.hotspots.length)),
      inspectionQuestion: matchingRetrieval
        ? {
            prompt: capWords(matchingRetrieval.prompt, 32),
            options: matchingRetrieval.options ?? [matchingRetrieval.answer],
            answer: matchingRetrieval.answer,
          }
        : undefined,
    },
    takeaway: capWords(src.reliabilityPrompt ?? src.hotspots[0]?.detail ?? src.excerpt, 35),
    examFact: `${src.title} (${src.dateLabel}, ${src.origin}): ${src.provenance}`,
    sourceRefId: src.id,
    bigSixTag: src.bigSix[0] ?? 'evidence',
  };
}

function buildBiasDecoderCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'bias-decoder', BiasDecoderPayload>> {
  const { meta, sources } = input;
  const out: Array<ChallengeCard<'bias-decoder', BiasDecoderPayload>> = [];

  for (const corr of sources.corroborations) {
    const linkedSource =
      sources.sources.find((s) => corr.sourceIds.includes(s.id)) ?? sources.sources[0];
    if (!linkedSource) continue;

    out.push({
      id: `${meta.id}-bias-${corr.id}`,
      type: 'bias-decoder',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(corr.prompt, 35),
      payload: {
        sourceTitle: linkedSource.title,
        origin: linkedSource.origin,
        dateLabel: linkedSource.dateLabel,
        excerpt: capWords(linkedSource.excerpt, 35),
        claim: capWords(corr.claim, 30),
        biasIndicators: linkedSource.biasIndicators ?? [],
        options: corr.options.map((opt) => ({
          ...opt,
          text: capWords(opt.text, 28),
          feedback: capWords(opt.feedback, 32),
        })),
      },
      takeaway: capWords(
        corr.options.find((o) => o.isCorrect)?.feedback ?? corr.claim,
        35,
      ),
      examFact: corr.examTag
        ? `[${corr.examTag}] ${corr.claim}`
        : `${linkedSource.title}: ${corr.claim}`,
      sourceRefId: linkedSource.id,
      bigSixTag: corr.options.find((o) => o.isCorrect)?.bigSixTag ?? 'perspective',
    });
  }

  return out;
}

function buildTimeGlitchCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'time-glitch', TimeGlitchPayload>> {
  const { meta, unitOverrides, timeline } = input;
  const seeds = unitOverrides?.timeGlitches ?? [];

  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-glitch-${seed.id}`,
      type: 'time-glitch',
      chapterId: meta.id,
      difficulty: mode,
      prompt: 'Tap the detail that does not belong in this time period.',
      payload: {
        statement: seed.statement,
        segments: buildTimeGlitchSegments(seed.statement, seed.glitchToken),
        glitchToken: seed.glitchToken,
        correction: seed.correction,
        eraLabel: seed.eraLabel ?? meta.era,
      },
      takeaway: capWords(seed.takeaway, 35),
      examFact: seed.examFact ?? seed.correction,
      bigSixTag: seed.bigSixTag ?? 'evidence',
    }));
  }

  const ev = timeline.events[0];
  const fallbackGlitch = 'steam-powered telegraph';
  const statement = ev
    ? `During ${ev.yearLabel}, ${ev.title} relied on a ${fallbackGlitch} across ${ev.region ?? 'the region'}.`
    : `During ${meta.era}, scribes used a ${fallbackGlitch} to copy records.`;

  return [
    {
      id: `${meta.id}-glitch-fallback`,
      type: 'time-glitch',
      chapterId: meta.id,
      difficulty: mode,
      prompt: 'Tap the detail that does not fit this era.',
      payload: {
        statement,
        segments: buildTimeGlitchSegments(statement, fallbackGlitch),
        glitchToken: fallbackGlitch,
        correction: `People in ${ev?.yearLabel ?? meta.era} used period tools, not industrial telegraphs.`,
        eraLabel: ev?.yearLabel ?? meta.era,
      },
      takeaway: capWords(ev?.summary ?? `Always check objects against their true century.`, 35),
      examFact: ev ? `${ev.yearLabel}: ${ev.title} — ${ev.summary}` : meta.era,
      bigSixTag: 'evidence',
    },
  ];
}

function buildDominoChainCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'domino-chain', DominoChainPayload>> {
  const { meta, unitOverrides, timeline } = input;
  const seeds = unitOverrides?.dominoChains ?? [];

  if (seeds.length > 0) {
    return seeds.map((seed) => {
      const pool = deterministicShuffle(
        [seed.cause, seed.catalyst, seed.consequence, ...(seed.distractors ?? [])],
        seed.id,
      );
      return {
        id: `${meta.id}-domino-${seed.id}`,
        type: 'domino-chain',
        chapterId: meta.id,
        difficulty: mode,
        prompt: capWords(`Order the chain: ${seed.title}`, 20),
        payload: {
          title: seed.title,
          cause: capWords(seed.cause, 24),
          catalyst: capWords(seed.catalyst, 24),
          consequence: capWords(seed.consequence, 24),
          tiles: pool.map((t) => capWords(t, 24)),
        },
        takeaway: capWords(seed.takeaway, 35),
        examFact: seed.examFact ?? `${seed.cause} -> ${seed.catalyst} -> ${seed.consequence}`,
        bigSixTag: seed.bigSixTag ?? 'cause_consequence',
      };
    });
  }

  const events = timeline.events.slice(0, 3);
  const cause = events[0]?.title ?? 'Early regional settlements form';
  const catalyst = events[1]?.title ?? 'Trade and institutions expand';
  const consequence = events[2]?.title ?? 'New political and social order emerges';
  const tiles = deterministicShuffle([cause, catalyst, consequence], `${meta.id}-domino`);

  return [
    {
      id: `${meta.id}-domino-fallback`,
      type: 'domino-chain',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(`Connect Cause, Turning Point, and Outcome in ${meta.title}.`, 20),
      payload: {
        title: meta.title,
        cause,
        catalyst,
        consequence,
        tiles,
      },
      takeaway: capWords(events[1]?.summary ?? `${cause} set up ${consequence}.`, 35),
      examFact: `${cause} -> ${catalyst} -> ${consequence}`,
      bigSixTag: 'cause_consequence',
    },
  ];
}

function buildStratigraphyCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'stratigraphy-dig', StratigraphyDigPayload>> {
  const { meta, timeline } = input;
  const slice = timeline.events.slice(0, 4);
  if (slice.length === 0) return [];

  const sorted = [...slice].sort((a, b) => a.year - b.year);
  return [
    {
      id: `${meta.id}-strata-01`,
      type: 'stratigraphy-dig',
      chapterId: meta.id,
      difficulty: mode,
      prompt: 'Order these moments from oldest (bottom) to newest (top).',
      payload: {
        direction: 'oldest-first',
        events: sorted.map((ev) => ({
          id: ev.id,
          title: ev.title,
          year: ev.year,
          yearLabel: ev.yearLabel,
          summary: capWords(ev.summary, 28),
          region: ev.region,
          plateId: ev.plateId,
        })),
      },
      takeaway: capWords(
        `Timeline spans ${sorted[0].yearLabel} to ${sorted[sorted.length - 1].yearLabel}.`,
        35,
      ),
      examFact: sorted.map((e) => `${e.yearLabel}: ${e.title}`).join(' | '),
      bigSixTag: 'continuity_change',
    },
  ];
}

function buildRouteWeaverCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'route-weaver', RouteWeaverPayload>> {
  const { meta, mapPoints } = input;
  const out: Array<ChallengeCard<'route-weaver', RouteWeaverPayload>> = [];

  const boardPts = mapPoints.points.filter((p) => p.isBoardMapPoint);
  const candidatePts =
    mode === 'exam' && boardPts.length > 0
      ? [...boardPts, ...mapPoints.points.filter((p) => !p.isBoardMapPoint)]
      : mapPoints.points;

  for (const pt of candidatePts) {
    out.push({
      id: `${meta.id}-map-pin-${pt.id}`,
      type: 'route-weaver',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(
        pt.boardPrompt ? `Pin on map: ${pt.boardPrompt}` : `Find ${pt.name} (${pt.era ?? meta.era}) on the map.`,
        35,
      ),
      payload: {
        basemap: mapPoints.basemap,
        mode: 'pinpoint',
        points: mapPoints.points,
        routes: mapPoints.routes ?? [],
        targetPointId: pt.id,
        toleranceKm: mapPoints.basemap === 'world-trade-routes' ? 260 : 160,
      },
      takeaway: capWords(pt.significance ?? pt.description, 35),
      examFact: `${pt.name} (${pt.lat.toFixed(2)}°N, ${pt.lon.toFixed(2)}°E): ${pt.description}`,
      bigSixTag: 'significance',
    });
  }

  const firstRoute = mapPoints.routes?.[0];
  if (firstRoute) {
    out.push({
      id: `${meta.id}-map-route-${firstRoute.id}`,
      type: 'route-weaver',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(`Trace the ${firstRoute.name} path across historical sites.`, 35),
      payload: {
        basemap: mapPoints.basemap,
        mode: 'route-trace',
        points: mapPoints.points,
        routes: mapPoints.routes ?? [],
        targetRouteId: firstRoute.id,
        waypointIds: mapPoints.points.slice(0, 3).map((p) => p.id),
      },
      takeaway: capWords(firstRoute.description, 35),
      examFact: `${firstRoute.name} (${firstRoute.era ?? meta.era}): ${(firstRoute.commodities ?? []).join(', ')}`,
      bigSixTag: 'cause_consequence',
    });
  }

  return out;
}

function buildMeanwhileCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'meanwhile-world', MeanwhileWorldPayload>> {
  const { meta, unitOverrides, timeline } = input;
  const seeds = unitOverrides?.meanwhileWorld ?? [];

  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-meanwhile-${seed.id}`,
      type: 'meanwhile-world',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(
        seed.prompt ?? `While ${seed.anchorTitle} happened (${seed.anchorYearLabel}), what happened elsewhere?`,
        35,
      ),
      payload: {
        anchorTitle: seed.anchorTitle,
        anchorYearLabel: seed.anchorYearLabel,
        anchorRegion: seed.anchorRegion,
        contemporaryMatch: seed.contemporaryMatch,
        options: deterministicShuffle(
          [seed.contemporaryMatch, ...seed.distractors],
          seed.id,
        ),
      },
      takeaway: capWords(seed.takeaway, 35),
      examFact: seed.examFact ?? `${seed.anchorYearLabel}: ${seed.contemporaryMatch}`,
      bigSixTag: seed.bigSixTag ?? 'continuity_change',
    }));
  }

  const ev = timeline.events[0];
  return [
    {
      id: `${meta.id}-meanwhile-fallback`,
      type: 'meanwhile-world',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(
        `Match ${ev?.title ?? meta.title} (${ev?.yearLabel ?? meta.era}) with a same-era development.`,
        35,
      ),
      payload: {
        anchorTitle: ev?.title ?? meta.title,
        anchorYearLabel: ev?.yearLabel ?? meta.era,
        anchorRegion: ev?.region ?? meta.region ?? 'South Asia',
        contemporaryMatch: `Parallel farming, town, or record-keeping changes during ${ev?.yearLabel ?? meta.era}`,
        options: deterministicShuffle(
          [
            `Parallel farming, town, or record-keeping changes during ${ev?.yearLabel ?? meta.era}`,
            '21st-century orbital satellite networks',
            '19th-century steam railway lines',
          ],
          `${meta.id}-mw`,
        ),
      },
      takeaway: capWords(ev?.summary ?? `Comparing regions reveals shared challenges in ${meta.era}.`, 35),
      examFact: `${ev?.yearLabel ?? meta.era}: ${meta.title}`,
      bigSixTag: 'continuity_change',
    },
  ];
}

function buildBroadsheetCards(
  input: ChapterCartridgeInput,
  mode: LearningMode,
): Array<ChallengeCard<'broadsheet-forge', BroadsheetForgePayload>> {
  const { meta, unitOverrides, sources } = input;
  const seeds = unitOverrides?.broadsheetForges ?? [];

  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-broadsheet-${seed.id}`,
      type: 'broadsheet-forge',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(seed.prompt, 35),
      payload: {
        prompt: capWords(seed.prompt, 35),
        correctHeadline: seed.correctHeadline,
        correctLocation: seed.correctLocation,
        correctQuote: seed.correctQuote,
        headlineOptions: deterministicShuffle(
          [seed.correctHeadline, ...seed.headlineDistractors],
          `${seed.id}-h`,
        ),
        locationOptions: deterministicShuffle(
          [seed.correctLocation, ...seed.locationDistractors],
          `${seed.id}-l`,
        ),
        quoteOptions: deterministicShuffle(
          [seed.correctQuote, ...seed.quoteDistractors],
          `${seed.id}-q`,
        ),
      },
      takeaway: capWords(seed.takeaway, 35),
      examFact: seed.examFact ?? `${seed.correctHeadline} (${seed.correctLocation})`,
      bigSixTag: seed.bigSixTag ?? 'significance',
    }));
  }

  const src = sources.sources[0];
  const correctHeadline = capWords(src?.title ?? meta.title, 12);
  const correctLocation = src?.origin ?? meta.region ?? 'Indian Subcontinent';
  const correctQuote = capWords(src?.excerpt ?? meta.subtitle ?? meta.title, 20);

  return [
    {
      id: `${meta.id}-broadsheet-fallback`,
      type: 'broadsheet-forge',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(`Piece together the record for ${meta.title}.`, 30),
      payload: {
        prompt: capWords(`Piece together the record for ${meta.title}.`, 30),
        correctHeadline,
        correctLocation,
        correctQuote,
        headlineOptions: deterministicShuffle(
          [correctHeadline, 'Treaty of Versailles Signed in Europe', 'First Moon Landing Broadcast'],
          `${meta.id}-bf-h`,
        ),
        locationOptions: deterministicShuffle(
          [correctLocation, 'Antarctica Research Base', 'Pacific Mariana Trench'],
          `${meta.id}-bf-l`,
        ),
        quoteOptions: deterministicShuffle(
          [correctQuote, 'Steam locomotives opened polar routes yesterday.', 'Telegraph lines reached Mars orbit.'],
          `${meta.id}-bf-q`,
        ),
      },
      takeaway: capWords(src?.provenance ?? `${meta.title} rests on verified regional records.`, 35),
      examFact: `${correctHeadline} — ${correctLocation}`,
      bigSixTag: 'significance',
    },
  ];
}

/**
 * Converts a canonical RetrievalCard into a micro-game card for RetentionLab or SRS Restoration.
 */
export function retrievalCardToChallenge(
  card: RetrievalCard,
  meta: ChapterMeta,
  index: number,
  mode: LearningMode,
): AnyChallengeCard {
  const options =
    card.options && card.options.length >= 2
      ? card.options
      : [card.answer, 'Unrelated chronological claim', 'Unsupported modern inference'];

  if (card.questionType === 'chronology') {
    return {
      id: `${meta.id}-ret-${card.id}`,
      type: 'meanwhile-world',
      chapterId: meta.id,
      difficulty: mode,
      prompt: capWords(card.prompt, 35),
      payload: {
        anchorTitle: meta.title,
        anchorYearLabel: meta.era,
        anchorRegion: meta.region ?? 'India',
        contemporaryMatch: card.answer,
        options: deterministicShuffle(options, `${card.id}-${index}`),
      },
      takeaway: capWords(card.explanation, 35),
      examFact: card.explanation,
      bigSixTag: card.bigSix,
    };
  }

  return {
    id: `${meta.id}-ret-${card.id}`,
    type: 'bias-decoder',
    chapterId: meta.id,
    difficulty: mode,
    prompt: capWords(card.prompt, 35),
    payload: {
      sourceTitle: `${meta.title} — ${card.questionType.replace('_', ' ')}`,
      origin: meta.region ?? 'NCERT Corpus',
      dateLabel: meta.era,
      excerpt: capWords(card.prompt, 35),
      claim: capWords(card.answer, 26),
      biasIndicators: card.examTags ?? [],
      options: options.map((opt, idx) => ({
        id: `${card.id}-opt-${idx}`,
        text: capWords(opt, 26),
        isCorrect: opt === card.answer,
        feedback: opt === card.answer ? capWords(card.explanation, 32) : 'Re-check the evidence in the reading.',
        bigSixTag: card.bigSix,
      })),
    },
    takeaway: capWords(card.explanation, 35),
    examFact: `[${card.competencyCode ?? 'NCERT'}] ${card.explanation}`,
    bigSixTag: card.bigSix,
  };
}

function attachAdvisory(
  cards: AnyChallengeCard[],
  meta: ChapterMeta,
  lessonAdvisory?: ConceptLesson['contentAdvisory'],
): AnyChallengeCard[] {
  const adv = lessonAdvisory?.required
    ? lessonAdvisory
    : meta.content_advisory?.required
      ? meta.content_advisory
      : undefined;
  if (!adv?.required || cards.length === 0) return cards;
  return cards.map((c) => ({ ...c, contentAdvisory: adv }));
}

function hydrateCustomCard(
  spec: { type: string; cardId?: string; customCard?: Record<string, unknown> },
  lesson: ConceptLesson,
  cartridge: ChapterCartridgeInput,
  index: number,
  mode: LearningMode,
): AnyChallengeCard | null {
  const raw = spec.customCard;
  if (!raw || typeof raw !== 'object') return null;

  const type = (typeof raw.type === 'string' ? raw.type : spec.type) as ChallengeType;
  const id = typeof raw.id === 'string' ? raw.id : `${lesson.id}-ret-${index}`;
  const takeaway = capWords(
    typeof raw.takeaway === 'string' ? raw.takeaway : lesson.takeaway.bullets[0] ?? lesson.subtitle,
    35,
  );
  const examFact = typeof raw.examFact === 'string' ? raw.examFact : lesson.takeaway.examPrecisionNote;
  const bigSixTag = (typeof raw.bigSixTag === 'string' ? raw.bigSixTag : 'evidence') as ChallengeCard['bigSixTag'];

  // Full payload supplied directly
  if (raw.payload && typeof raw.payload === 'object') {
    const payload = { ...(raw.payload as Record<string, unknown>) };
    if (type === 'artifact-xray' && typeof payload.plateId === 'string' && !payload.imageUrl) {
      payload.imageUrl = plateImageUrl(payload.plateId);
    }
    if (type === 'route-weaver') {
      if (!payload.basemap) payload.basemap = cartridge.mapPoints.basemap;
      if (!Array.isArray(payload.points)) payload.points = cartridge.mapPoints.points;
      if (!Array.isArray(payload.routes)) payload.routes = cartridge.mapPoints.routes ?? [];
    }
    return {
      id,
      type,
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: capWords(typeof raw.prompt === 'string' ? raw.prompt : lesson.retentionPrompt, 35),
      payload,
      takeaway,
      examFact,
      bigSixTag,
    } as unknown as AnyChallengeCard;
  }

  // Seed-shaped customCard adapters
  if (type === 'time-glitch' && typeof raw.statement === 'string' && typeof raw.glitchToken === 'string') {
    const statement = raw.statement;
    const glitchToken = raw.glitchToken;
    return {
      id,
      type: 'time-glitch',
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 25) : 'Tap the detail that does not belong in this era.',
      payload: {
        statement,
        segments: buildTimeGlitchSegments(statement, glitchToken),
        glitchToken,
        correction: typeof raw.correction === 'string' ? raw.correction : takeaway,
        eraLabel: typeof raw.eraLabel === 'string' ? raw.eraLabel : lesson.anchor.eraLabel,
      },
      takeaway,
      examFact,
      bigSixTag,
    };
  }

  if (
    type === 'domino-chain' &&
    typeof raw.cause === 'string' &&
    typeof raw.catalyst === 'string' &&
    typeof raw.consequence === 'string'
  ) {
    const distractors = Array.isArray(raw.distractors) ? raw.distractors.map(String) : [];
    const tiles = deterministicShuffle(
      [raw.cause, raw.catalyst, raw.consequence, ...distractors],
      id,
    );
    return {
      id,
      type: 'domino-chain',
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 25) : `Order the chain: ${String(raw.title ?? lesson.title)}`,
      payload: {
        title: typeof raw.title === 'string' ? raw.title : lesson.title,
        cause: capWords(raw.cause, 24),
        catalyst: capWords(raw.catalyst, 24),
        consequence: capWords(raw.consequence, 24),
        tiles: tiles.map((t) => capWords(t, 24)),
      },
      takeaway,
      examFact,
      bigSixTag: 'cause_consequence',
    };
  }

  if (type === 'meanwhile-world' && typeof raw.contemporaryMatch === 'string') {
    const distractors = Array.isArray(raw.distractors) ? raw.distractors.map(String) : [];
    const options = Array.isArray(raw.options)
      ? raw.options.map(String)
      : deterministicShuffle([raw.contemporaryMatch, ...distractors], id);
    return {
      id,
      type: 'meanwhile-world',
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 35) : lesson.retentionPrompt,
      payload: {
        anchorTitle: typeof raw.anchorTitle === 'string' ? raw.anchorTitle : lesson.title,
        anchorYearLabel: typeof raw.anchorYearLabel === 'string' ? raw.anchorYearLabel : lesson.anchor.eraLabel,
        anchorRegion: typeof raw.anchorRegion === 'string' ? raw.anchorRegion : lesson.anchor.region,
        contemporaryMatch: raw.contemporaryMatch,
        options,
      },
      takeaway,
      examFact,
      bigSixTag: 'continuity_change',
    };
  }

  if (type === 'rulers-dilemma' && typeof raw.scenario === 'string') {
    return {
      id,
      type: 'rulers-dilemma',
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 25) : `${String(raw.roleTitle ?? 'Decision')}: choose your response`,
      payload: {
        roleTitle: typeof raw.roleTitle === 'string' ? raw.roleTitle : lesson.title,
        scenario: capWords(raw.scenario, 35),
        leftChoice: capWords(String(raw.leftChoice ?? 'Protect civic consensus'), 18),
        rightChoice: capWords(String(raw.rightChoice ?? 'Take short-term shortcut'), 18),
        leftEffects: (raw.leftEffects as RulersDilemmaPayload['leftEffects']) ?? { legitimacy: 10, treasury: -5, stability: 10 },
        rightEffects: (raw.rightEffects as RulersDilemmaPayload['rightEffects']) ?? { legitimacy: -10, treasury: 10, stability: -8 },
        historicalPath: raw.historicalPath === 'right' ? 'right' : 'left',
        initialMeters: { legitimacy: 60, treasury: 60, stability: 60 },
      },
      takeaway,
      examFact,
      bigSixTag: 'ethical_dimension',
    };
  }

  if (type === 'broadsheet-forge' && typeof raw.correctHeadline === 'string') {
    const hDist = Array.isArray(raw.headlineDistractors) ? raw.headlineDistractors.map(String) : [];
    const lDist = Array.isArray(raw.locationDistractors) ? raw.locationDistractors.map(String) : [];
    const qDist = Array.isArray(raw.quoteDistractors) ? raw.quoteDistractors.map(String) : [];
    const correctLocation = String(raw.correctLocation ?? lesson.anchor.region);
    const correctQuote = String(raw.correctQuote ?? lesson.takeaway.bullets[0] ?? lesson.subtitle);
    return {
      id,
      type: 'broadsheet-forge',
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 30) : 'Assemble the verified historical dispatch.',
      payload: {
        prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 30) : lesson.title,
        correctHeadline: raw.correctHeadline,
        correctLocation,
        correctQuote,
        headlineOptions: Array.isArray(raw.headlineOptions)
          ? raw.headlineOptions.map(String)
          : deterministicShuffle([raw.correctHeadline, ...hDist], `${id}-h`),
        locationOptions: Array.isArray(raw.locationOptions)
          ? raw.locationOptions.map(String)
          : deterministicShuffle([correctLocation, ...lDist], `${id}-l`),
        quoteOptions: Array.isArray(raw.quoteOptions)
          ? raw.quoteOptions.map(String)
          : deterministicShuffle([correctQuote, ...qDist], `${id}-q`),
      },
      takeaway,
      examFact,
      bigSixTag: 'significance',
    };
  }

  if (type === 'route-weaver') {
    return {
      id,
      type: 'route-weaver',
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 35) : 'Locate the historical site on the map.',
      payload: {
        basemap: (raw.basemap as RouteWeaverPayload['basemap']) ?? cartridge.mapPoints.basemap,
        mode: raw.mode === 'route-trace' ? 'route-trace' : 'pinpoint',
        points: cartridge.mapPoints.points,
        routes: cartridge.mapPoints.routes ?? [],
        targetPointId: typeof raw.targetPointId === 'string' ? raw.targetPointId : cartridge.mapPoints.points[0]?.id,
        targetRouteId: typeof raw.targetRouteId === 'string' ? raw.targetRouteId : undefined,
        waypointIds: Array.isArray(raw.waypointIds) ? raw.waypointIds.map(String) : undefined,
        toleranceKm: typeof raw.toleranceKm === 'number' ? raw.toleranceKm : 180,
      },
      takeaway,
      examFact,
      bigSixTag: 'significance',
    };
  }

  if (type === 'bias-decoder' && Array.isArray(raw.options)) {
    return {
      id,
      type: 'bias-decoder',
      chapterId: lesson.chapterId,
      difficulty: mode,
      prompt: typeof raw.prompt === 'string' ? capWords(raw.prompt, 35) : lesson.retentionPrompt,
      payload: {
        sourceTitle: typeof raw.sourceTitle === 'string' ? raw.sourceTitle : lesson.title,
        origin: typeof raw.origin === 'string' ? raw.origin : lesson.anchor.region,
        dateLabel: typeof raw.dateLabel === 'string' ? raw.dateLabel : lesson.anchor.eraLabel,
        excerpt: capWords(String(raw.excerpt ?? lesson.subtitle), 35),
        claim: capWords(String(raw.claim ?? lesson.title), 30),
        biasIndicators: Array.isArray(raw.biasIndicators) ? raw.biasIndicators.map(String) : [],
        options: raw.options as BiasDecoderPayload['options'],
      },
      takeaway,
      examFact,
      bigSixTag: 'perspective',
    };
  }

  if (type === 'artifact-xray') {
    const plateId = typeof raw.plateId === 'string' ? raw.plateId : cartridge.meta.plateIds?.[0];
    const src = cartridge.sources.sources.find((s) => s.id === raw.sourceId || s.plateId === plateId) ?? cartridge.sources.sources[0];
    if (src) {
      const card = sourceToArtifactXRay(src, cartridge.meta, mode, cartridge.retrievalCards.cards);
      if (typeof raw.prompt === 'string') card.prompt = capWords(raw.prompt, 35);
      if (typeof raw.takeaway === 'string') card.takeaway = capWords(raw.takeaway, 35);
      return card;
    }
  }

  if (type === 'stratigraphy-dig') {
    const strata = buildStratigraphyCards(cartridge, mode)[0];
    if (strata) {
      if (typeof raw.prompt === 'string') strata.prompt = capWords(raw.prompt, 35);
      return strata;
    }
  }

  return null;
}

interface CartridgePools {
  byType: Record<ChallengeType, AnyChallengeCard[]>;
  byId: Map<string, AnyChallengeCard>;
  byTypeAndRawId: Map<string, AnyChallengeCard>;
}

function rawIdFromCompiled(card: AnyChallengeCard, chapterId: string): string {
  const prefix = `${chapterId}-`;
  const rest = card.id.startsWith(prefix) ? card.id.slice(prefix.length) : card.id;
  for (const tag of [
    'xray-',
    'bias-',
    'ret-',
    'glitch-',
    'domino-',
    'map-pin-',
    'map-route-',
    'meanwhile-',
    'broadsheet-',
    'dilemma-',
  ]) {
    if (rest.startsWith(tag)) return rest.slice(tag.length);
  }
  return rest;
}

function buildCartridgePools(input: ChapterCartridgeInput, mode: LearningMode): CartridgePools {
  const { meta, sources, retrievalCards } = input;
  const filteredRetrieval =
    mode === 'exam'
      ? [
          ...retrievalCards.cards.filter((c) => c.difficulty === 'cuet_upsc'),
          ...retrievalCards.cards.filter((c) => c.difficulty !== 'cuet_upsc'),
        ]
      : [
          ...retrievalCards.cards.filter((c) => c.difficulty === 'standard'),
          ...retrievalCards.cards.filter((c) => c.difficulty !== 'standard'),
        ];

  const byType: Record<ChallengeType, AnyChallengeCard[]> = {
    'artifact-xray': sources.sources.map((s) => sourceToArtifactXRay(s, meta, mode, filteredRetrieval)),
    'bias-decoder': [
      ...buildBiasDecoderCards(input, mode),
      ...filteredRetrieval.map((rc, i) => retrievalCardToChallenge(rc, meta, i, mode)),
    ],
    'time-glitch': buildTimeGlitchCards(input, mode),
    'domino-chain': buildDominoChainCards(input, mode),
    'stratigraphy-dig': buildStratigraphyCards(input, mode),
    'route-weaver': buildRouteWeaverCards(input, mode),
    'meanwhile-world': buildMeanwhileCards(input, mode),
    'broadsheet-forge': buildBroadsheetCards(input, mode),
    'rulers-dilemma': buildDilemmaCards(input, mode),
  };

  const byId = new Map<string, AnyChallengeCard>();
  const byTypeAndRawId = new Map<string, AnyChallengeCard>();
  for (const list of Object.values(byType)) {
    for (const card of list) {
      byId.set(card.id, card);
      const rawId = rawIdFromCompiled(card, meta.id);
      byTypeAndRawId.set(`${card.type}::${rawId}`, card);
      if (!byId.has(rawId)) {
        byId.set(rawId, card);
      }
    }
  }

  return { byType, byId, byTypeAndRawId };
}

function findInPools(
  pools: CartridgePools,
  type: string,
  cardId: string,
): AnyChallengeCard | undefined {
  return (
    pools.byTypeAndRawId.get(`${type}::${cardId}`) ??
    pools.byId.get(cardId)
  );
}

function pickFromPool(
  pools: CartridgePools,
  type: ChallengeType,
  usedIds: Set<string>,
): AnyChallengeCard | undefined {
  const list = pools.byType[type] ?? [];
  const unused = list.find((c) => !usedIds.has(c.id));
  if (unused) {
    usedIds.add(unused.id);
    return unused;
  }
  const fallback = list[0];
  if (!fallback) return undefined;
  const cloneId = `${fallback.id}-dup-${usedIds.size}`;
  usedIds.add(cloneId);
  return { ...fallback, id: cloneId };
}

function sourceToArtifactLens(src: PrimarySource, meta: ChapterMeta, index: number): ArtifactLensBlock {
  const plateId = src.plateId ?? meta.plateIds?.[0] ?? 'harappan-unicorn-seal';
  return {
    id: `${meta.id}-lens-${src.id}-${index}`,
    kind: 'artifact-lens',
    title: src.title,
    plateId,
    intro: capWords(
      `Look closely at this ${src.dateLabel} clue from ${src.origin}. Tap each marker to inspect what it reveals.`,
      40,
    ),
    pins: src.hotspots.map((hs) => ({
      id: hs.id,
      x: hs.x,
      y: hs.y,
      label: hs.label,
      insight: capWords(hs.detail, 38),
      examNote: hs.clue ? `${hs.clue}` : undefined,
    })),
  };
}

function sourceToPrimaryVoice(src: PrimarySource, meta: ChapterMeta, index: number): PrimaryVoiceBlock {
  return {
    id: `${meta.id}-voice-${src.id}-${index}`,
    kind: 'primary-voice',
    speaker: `${src.title} (${src.origin})`,
    dateLabel: src.dateLabel,
    originalQuote: capWords(src.excerpt, 48),
    plainEnglish: capWords(
      src.translationNote ?? src.hotspots[0]?.detail ?? src.provenance,
      42,
    ),
    whyItMatters: capWords(
      src.reliabilityPrompt ?? `Historians check ${src.origin} evidence against other sites before drawing conclusions.`,
      38,
    ),
  };
}

function buildMapStoryFromData(
  mapPoints: MapPointsData,
  meta: ChapterMeta,
  idSuffix: string,
): MapStoryBlock {
  const hasRoutes = Boolean(mapPoints.routes && mapPoints.routes.length > 0);
  const layers: MapStoryBlock['layers'] = [
    {
      id: 'layer-sites',
      label: 'Key Places',
      caption: `Explore where ${meta.title} unfolded across ${meta.region ?? 'the region'}.`,
      showRivers: false,
      showRelief: false,
      showRoutes: false,
      showPoints: true,
      showSoiOverlay: mapPoints.basemap === 'india-soi-verified',
    },
  ];

  if (mapPoints.basemap === 'india-physical-relief') {
    layers.push({
      id: 'layer-rivers',
      label: 'Rivers & Terrain',
      caption: 'Toggle rivers and highlands to see why people settled and travelled along water valleys.',
      showRivers: true,
      showRelief: true,
      showRoutes: false,
      showPoints: true,
      showSoiOverlay: false,
    });
  }

  if (hasRoutes) {
    layers.push({
      id: 'layer-routes',
      label: 'Trade & Movement',
      caption: 'Reveal the overland, river, and sea links connecting towns and distant regions.',
      showRivers: mapPoints.basemap === 'india-physical-relief',
      showRelief: false,
      showRoutes: true,
      showPoints: true,
      showSoiOverlay: mapPoints.basemap === 'india-soi-verified',
    });
  }

  return {
    id: `${meta.id}-map-story-${idSuffix}`,
    kind: 'map-story',
    title: `Where It Happened: ${meta.region ?? meta.title}`,
    basemap: mapPoints.basemap,
    intro: capWords(
      `Switch map layers below to trace settlements, rivers, and routes from ${meta.era}.`,
      36,
    ),
    layers,
    points: mapPoints.points,
    routes: mapPoints.routes,
  };
}

function buildCauseFlowFromTimeline(timeline: TimelineData, meta: ChapterMeta): CauseFlowBlock {
  const evs = timeline.events;
  const first = evs[0];
  const mid = evs[Math.floor(evs.length / 2)] ?? evs[1] ?? first;
  const last = evs[evs.length - 1] ?? mid ?? first;

  return {
    id: `${meta.id}-cause-flow`,
    kind: 'cause-flow',
    title: `How Change Unfolded (${meta.era})`,
    steps: [
      {
        stage: 'Cause',
        label: first ? `${first.yearLabel}: ${first.title}` : 'Early Foundations',
        detail: capWords(
          first?.summary ?? 'Everyday farming, crafts, and local trade created early shared communities.',
          34,
        ),
      },
      {
        stage: 'Turning Point',
        label: mid ? `${mid.yearLabel}: ${mid.title}` : 'Key Turning Point',
        detail: capWords(
          mid?.summary ?? 'New institutions, technologies, or ideas reshaped how cities and citizens interacted.',
          34,
        ),
      },
      {
        stage: 'Outcome',
        label: last ? `${last.yearLabel}: ${last.title}` : 'Lasting Legacy',
        detail: capWords(
          last?.summary ?? 'These shifts left lasting marks in archaeology, law, and regional memory.',
          34,
        ),
      },
    ],
  };
}

function buildQuickCheckFromPool(
  retrievalPool: RetrievalCard[],
  meta: ChapterMeta,
  fallbackIndex: number,
): QuickCheckBlock {
  const candidate =
    retrievalPool[fallbackIndex % Math.max(1, retrievalPool.length)] ?? retrievalPool[0];
  if (!candidate) {
    return {
      id: `${meta.id}-qc-${fallbackIndex}`,
      kind: 'quick-check',
      question: `What kind of evidence helps historians verify claims about ${meta.title}?`,
      options: [
        'Multiple primary sources such as physical objects, sites, and written records',
        'A single unverified rumour written centuries later',
        'Modern guessing without inspecting artifacts or maps',
      ],
      answer: 'Multiple primary sources such as physical objects, sites, and written records',
      encouragingFeedback: 'Yes! Historians cross-check physical evidence, maps, and written records together.',
      examPrecisionNote: `${meta.title} (${meta.era}) relies on cross-checked primary evidence.`,
    };
  }

  const options =
    candidate.options && candidate.options.length >= 2
      ? candidate.options
      : [candidate.answer, 'Unrelated event from another era', 'Unsupported assumption'];

  return {
    id: `${meta.id}-qc-${candidate.id}`,
    kind: 'quick-check',
    question: candidate.prompt,
    options,
    answer: candidate.answer,
    encouragingFeedback: capWords(`Spot on! ${candidate.explanation}`, 36),
    examPrecisionNote: candidate.competencyCode
      ? `[${candidate.competencyCode}] ${candidate.explanation}`
      : candidate.explanation,
  };
}

function synthesizeAutoLessons(
  input: ChapterCartridgeInput,
  mode: LearningMode,
  pools: CartridgePools,
): CompiledLesson[] {
  const { meta, sources, mapPoints, timeline, retrievalCards, unitOverrides } = input;
  const yearsAgoLabel = formatYearsAgo(meta);
  const region = meta.region ?? 'South Asia';
  const orderedRetrieval =
    mode === 'exam'
      ? [
          ...retrievalCards.cards.filter((c) => c.difficulty === 'cuet_upsc'),
          ...retrievalCards.cards.filter((c) => c.difficulty !== 'cuet_upsc'),
        ]
      : [
          ...retrievalCards.cards.filter((c) => c.difficulty === 'standard'),
          ...retrievalCards.cards.filter((c) => c.difficulty !== 'standard'),
        ];

  const usedCardIds = new Set<string>();
  const src0 = sources.sources[0];
  const src1 = sources.sources[1] ?? sources.sources[0];
  const src2 = sources.sources[2] ?? sources.sources[1] ?? sources.sources[0];
  const ev0 = timeline.events[0];
  const ev1 = timeline.events[1] ?? ev0;
  const ev2 = timeline.events[2] ?? ev1 ?? ev0;

  const lessonDefs: Array<{
    index: number;
    kind: 'concept' | 'synthesis';
    title: string;
    subtitle: string;
    durationMin: number;
    anchor: WhenWhereAnchor;
    blocks: TextbookBlock[];
    retentionPrompt: string;
    retentionTypes: ChallengeType[];
    bullets: string[];
    examPrecisionNote: string;
  }> = [
    {
      index: 0,
      kind: 'concept',
      title: ev0?.title ?? `Setting the Scene: ${meta.title}`,
      subtitle: 'Step into the place, landscape, and opening clue',
      durationMin: 5,
      anchor: {
        eraLabel: meta.era,
        region,
        yearsAgoLabel,
        hookQuestion: unitOverrides?.sparkHook ?? meta.subtitle ?? `How did daily life work during ${meta.title}?`,
      },
      blocks: [
        {
          id: `${meta.id}-l0-b1`,
          kind: 'story-beat',
          heading: 'Picture the Setting First',
          body: capWords(
            ev0?.summary ??
              meta.subtitle ??
              `Long before modern borders, communities in ${region} shaped towns, tools, and shared rules to survive.`,
            48,
          ),
        } satisfies StoryBeatBlock,
        {
          id: `${meta.id}-l0-b2`,
          kind: 'story-beat',
          heading: 'Why Geography Mattered',
          body: capWords(
            `Rivers, hills, and coastal ports decided where people farmed, traded, and built strong homes during ${meta.era}.`,
            46,
          ),
        } satisfies StoryBeatBlock,
        buildMapStoryFromData(mapPoints, meta, 'l0'),
        buildQuickCheckFromPool(orderedRetrieval, meta, 0),
      ],
      retentionPrompt: 'Lock in the geography and chronology you just explored:',
      retentionTypes: ['route-weaver', 'time-glitch'],
      bullets: [
        capWords(ev0?.summary ?? `${meta.title} grew out of practical local geography in ${region}.`, 24),
        capWords(mapPoints.points[0]?.description ?? 'Key settlements clustered along fertile water and trade corridors.', 24),
        'Historians pair maps with physical remains to reconstruct daily life.',
      ],
      examPrecisionNote: `${meta.title} (${meta.chapterNumber}, ${meta.era}): Focus on key locations (${mapPoints.points
        .slice(0, 3)
        .map((p) => p.name)
        .join(', ')}).`,
    },
    {
      index: 1,
      kind: 'concept',
      title: src0 ? capWords(src0.title, 7) : 'Reading the Primary Clues',
      subtitle: 'Inspect real objects and hear contemporary voices',
      durationMin: 5,
      anchor: {
        eraLabel: src0?.dateLabel ?? meta.era,
        region: src0?.origin ?? region,
        yearsAgoLabel,
        hookQuestion: src0?.reliabilityPrompt ?? 'How can one object or surviving record tell us how people lived?',
      },
      blocks: [
        {
          id: `${meta.id}-l1-b1`,
          kind: 'story-beat',
          heading: 'Objects Carry Hidden Stories',
          body: capWords(
            `History is not guesswork. Researchers study surviving tools, carvings, buildings, and written reports left behind by real people.`,
            46,
          ),
        } satisfies StoryBeatBlock,
        ...(src1 ? [sourceToArtifactLens(src1, meta, 1)] : []),
        ...(src0 ? [sourceToPrimaryVoice(src0, meta, 0)] : []),
        buildQuickCheckFromPool(orderedRetrieval, meta, 1),
      ],
      retentionPrompt: 'Test your eye for primary evidence and historical bias:',
      retentionTypes: ['artifact-xray', 'bias-decoder'],
      bullets: [
        capWords(src1?.hotspots[0]?.detail ?? src0?.excerpt ?? 'Every historical object carries clues about makers and users.', 24),
        'Always ask who wrote or made a record, and what they might have left out.',
        capWords(src0?.provenance ?? 'Comparing multiple sources builds a trustworthy picture.', 24),
      ],
      examPrecisionNote: src0
        ? `Primary Source: ${src0.title} (${src0.dateLabel}, ${src0.origin}) — ${src0.provenance}.`
        : `${meta.title}: Corroborate material evidence with written records.`,
    },
    {
      index: 2,
      kind: 'concept',
      title: ev1?.title ?? 'How One Change Triggered Another',
      subtitle: 'Follow causes, turning points, and wider links',
      durationMin: 5,
      anchor: {
        eraLabel: ev1?.yearLabel ?? meta.era,
        region: ev1?.region ?? region,
        yearsAgoLabel,
        hookQuestion: 'What pushed people to change how they organised work, trade, or government?',
      },
      blocks: [
        {
          id: `${meta.id}-l2-b1`,
          kind: 'story-beat',
          heading: 'Nothing Happens Alone',
          body: capWords(
            ev2?.summary ??
              `New tools, shifting rivers, and growing trade meant communities had to invent smarter rules and networks.`,
            48,
          ),
        } satisfies StoryBeatBlock,
        buildCauseFlowFromTimeline(timeline, meta),
        ...(src2 ? [sourceToPrimaryVoice(src2, meta, 2)] : []),
        buildQuickCheckFromPool(orderedRetrieval, meta, 2),
      ],
      retentionPrompt: 'Connect the chain of cause and effect:',
      retentionTypes: ['domino-chain', 'meanwhile-world'],
      bullets: [
        capWords(ev1?.summary ?? 'Gradual shifts in tools and trade built momentum for larger change.', 24),
        capWords(ev2?.summary ?? 'Turning points reshaped institutions while everyday skills often continued.', 24),
        'Looking at what happened elsewhere in the same century shows shared human challenges.',
      ],
      examPrecisionNote: timeline.events
        .slice(0, 3)
        .map((e) => `${e.yearLabel}: ${e.title}`)
        .join(' | '),
    },
    {
      index: 3,
      kind: 'synthesis',
      title: `Chapter Synthesis Lab: ${meta.title}`,
      subtitle: 'Put your understanding into action as a decision-maker',
      durationMin: 6,
      anchor: {
        eraLabel: meta.era,
        region,
        yearsAgoLabel,
        hookQuestion: unitOverrides?.sparkHook ?? `If you were advising leaders in ${meta.era}, what would you protect first?`,
      },
      blocks: [
        {
          id: `${meta.id}-l3-b1`,
          kind: 'story-beat',
          heading: 'Pulling the Whole Story Together',
          body: capWords(
            `You have traced the map, examined primary clues, and followed cause and effect. Now test your judgement on a real historical dilemma.`,
            48,
          ),
        } satisfies StoryBeatBlock,
        buildCauseFlowFromTimeline(timeline, meta),
        buildQuickCheckFromPool(orderedRetrieval, meta, 3),
      ],
      retentionPrompt: 'Synthesis Lab: step into history and verify the full timeline:',
      retentionTypes: ['rulers-dilemma', 'stratigraphy-dig', 'broadsheet-forge'],
      bullets: [
        capWords(`Places, primary objects, and timeline shifts all reinforce one another in ${meta.title}.`, 24),
        'Historical choices always involved balancing trust, resources, and stability.',
        'Cross-check dates, locations, and causes before locking in exam answers.',
      ],
      examPrecisionNote: `${meta.title} (${meta.chapterNumber}): Exam tags — ${(meta.examTags ?? ['NCERT']).join(', ')}.`,
    },
  ];

  return lessonDefs.map((def) => {
    const cards: AnyChallengeCard[] = [];
    for (const type of def.retentionTypes) {
      const picked = pickFromPool(pools, type, usedCardIds);
      if (picked) cards.push(picked);
    }
    const advisoryApplied = attachAdvisory(cards, meta);

    return {
      id: `${meta.id}-lesson-${def.index}`,
      chapterId: meta.id,
      grade: meta.grade,
      slug: meta.slug,
      lessonIndex: def.index,
      kind: def.kind,
      title: def.title,
      subtitle: def.subtitle,
      durationMin: def.durationMin,
      anchor: def.anchor,
      blocks: def.blocks,
      retentionPrompt: def.retentionPrompt,
      retentionCards: def.retentionTypes.map((t, i) => ({
        type: t,
        cardId: advisoryApplied[i]?.id,
      })),
      takeaway: {
        id: `${meta.id}-l${def.index}-takeaway`,
        kind: 'key-takeaway',
        bullets: def.bullets,
        examPrecisionNote: def.examPrecisionNote,
      },
      contentAdvisory: meta.content_advisory?.required ? meta.content_advisory : undefined,
      chapterTitle: meta.title,
      mode,
      showExamNotes: mode === 'exam',
      compiledRetentionCards: advisoryApplied,
    };
  });
}

function adaptBlocksForMode(blocks: TextbookBlock[], mode: LearningMode): TextbookBlock[] {
  return blocks.map((block) => {
    if (block.kind === 'story-beat') {
      return {
        ...block,
        body: capWords(block.body, 55),
      };
    }
    if (block.kind === 'quick-check') {
      return {
        ...block,
        examPrecisionNote: mode === 'exam' ? block.examPrecisionNote : undefined,
      };
    }
    if (block.kind === 'artifact-lens') {
      return {
        ...block,
        pins: block.pins.map((p) => ({
          ...p,
          examNote: mode === 'exam' ? p.examNote : undefined,
        })),
      };
    }
    return block;
  });
}

/**
 * Compiles all 4 Living History Textbook lessons for a chapter cartridge.
 * Uses authored `lessonsFile` when present (Harappa & Nationalism), or auto-synthesizes
 * 4 beginner-first lessons from canonical data for all other chapters.
 */
export function compileUnitLessons(
  cartridge: ChapterCartridgeInput,
  lessonsFile?: ChapterLessonsFile | null,
  mode: LearningMode = 'beginner',
): CompiledUnitLessons {
  const resolvedLessonsFile = lessonsFile ?? cartridge.lessons ?? null;
  const pools = buildCartridgePools(cartridge, mode);

  if (resolvedLessonsFile && resolvedLessonsFile.lessons.length > 0) {
    const usedIds = new Set<string>();
    const unitAdvisory = cartridge.meta.content_advisory?.required
      ? cartridge.meta.content_advisory
      : resolvedLessonsFile.lessons.find((l) => l.contentAdvisory?.required)?.contentAdvisory;

    const compiledLessons: CompiledLesson[] = resolvedLessonsFile.lessons.map((lesson, idx) => {
      const effectiveAdvisory = lesson.contentAdvisory?.required
        ? lesson.contentAdvisory
        : unitAdvisory;
      const cards: AnyChallengeCard[] = [];
      lesson.retentionCards.forEach((spec, rIdx) => {
        if (spec.cardId) {
          const matched = findInPools(pools, spec.type, spec.cardId);
          if (matched) {
            usedIds.add(matched.id);
            cards.push(matched);
            return;
          }
        }
        const hydrated = hydrateCustomCard(spec, lesson, cartridge, rIdx, mode);
        if (hydrated) {
          cards.push(hydrated);
          return;
        }
        const fallback = pickFromPool(pools, spec.type as ChallengeType, usedIds);
        if (fallback) cards.push(fallback);
      });

      if (cards.length === 0) {
        const defaultType: ChallengeType = lesson.kind === 'synthesis' ? 'rulers-dilemma' : 'bias-decoder';
        const fallback = pickFromPool(pools, defaultType, usedIds);
        if (fallback) cards.push(fallback);
      }

      const finalCards = attachAdvisory(cards, cartridge.meta, effectiveAdvisory);

      return {
        ...lesson,
        lessonIndex: lesson.lessonIndex ?? idx,
        blocks: adaptBlocksForMode(lesson.blocks, mode),
        takeaway: {
          ...lesson.takeaway,
          examPrecisionNote: lesson.takeaway.examPrecisionNote,
        },
        contentAdvisory: effectiveAdvisory,
        chapterTitle: cartridge.meta.title,
        mode,
        showExamNotes: mode === 'exam',
        compiledRetentionCards: finalCards,
      };
    });

    return {
      chapterId: cartridge.meta.id,
      grade: cartridge.meta.grade,
      slug: cartridge.meta.slug,
      chapterTitle: cartridge.meta.title,
      mode,
      crossChapterLinks:
        resolvedLessonsFile.crossChapterLinks.length > 0
          ? resolvedLessonsFile.crossChapterLinks
          : cartridge.unitOverrides?.crossLinks ?? [],
      lessons: compiledLessons,
    };
  }

  const autoLessons = synthesizeAutoLessons(cartridge, mode, pools);
  return {
    chapterId: cartridge.meta.id,
    grade: cartridge.meta.grade,
    slug: cartridge.meta.slug,
    chapterTitle: cartridge.meta.title,
    mode,
    crossChapterLinks: cartridge.unitOverrides?.crossLinks ?? [],
    lessons: autoLessons,
  };
}

/**
 * Convenience helper returning a single compiled lesson by index (0..3).
 */
export function compileSingleLesson(
  cartridge: ChapterCartridgeInput,
  lessonIndex: number,
  lessonsFile?: ChapterLessonsFile | null,
  mode: LearningMode = 'beginner',
): CompiledLesson {
  const unit = compileUnitLessons(cartridge, lessonsFile, mode);
  const clamped = Math.max(0, Math.min(unit.lessons.length - 1, lessonIndex));
  return unit.lessons[clamped];
}
