/**
 * Compiles any chapter cartridge + Node index (0..4) + Lens ('explorer' | 'exam')
 * into a 6–8 card LessonPlan mixing all 9 micro-games.
 * Enforces a <= 35-word simplicity cap on every prompt and takeaway.
 */

import type {
  AnyChallengeCard,
  ArtifactXRayPayload,
  BiasDecoderPayload,
  BroadsheetForgePayload,
  ChallengeCard,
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
  ChapterMeta,
  LensMode,
  MapPointsData,
  NodeKind,
  PrimarySource,
  RetrievalCard,
  RetrievalCardsData,
  SourcesData,
  TimelineData,
  UnitOverrides,
} from './schemas';

export interface ChapterCartridgeInput {
  meta: ChapterMeta;
  sources: SourcesData;
  mapPoints: MapPointsData;
  timeline: TimelineData;
  retrievalCards: RetrievalCardsData;
  inkStoryJson?: Record<string, unknown>;
  unitOverrides?: UnitOverrides | null;
}

export interface LessonPlan {
  chapterId: string;
  grade: ChapterMeta['grade'];
  slug: string;
  chapterTitle: string;
  nodeIndex: 0 | 1 | 2 | 3 | 4;
  nodeKind: NodeKind;
  nodeTitle: string;
  lens: LensMode;
  cards: AnyChallengeCard[];
}

const NODE_KINDS: readonly NodeKind[] = ['spark', 'evidence', 'space-time', 'crucible', 'boss'];
const NODE_TITLES: readonly string[] = [
  'The Spark',
  'The Evidence',
  'Space & Time',
  'The Crucible',
  'Boss Trial',
];

/**
 * Caps prose at maxWords while keeping clean sentence boundaries where possible.
 */
export function capWords(text: string, maxWords: number = 35): string {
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

/**
 * Extracts text paragraphs and 2 choices from compiled Ink JSON knots for fallback dilemmas.
 */
function extractInkFallbackDilemmas(
  inkJson: Record<string, unknown> | undefined,
  meta: ChapterMeta,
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
    const leftChoice = capWords(choices[0] ?? 'Follow archival precedent and document carefully', 16);
    const rightChoice = capWords(choices[1] ?? 'Prioritize short-term expediency over consensus', 16);

    cards.push({
      id: `${meta.id}-ink-${knotName}`,
      type: 'rulers-dilemma',
      chapterId: meta.id,
      difficulty: 'explorer',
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
        `Historical actors balanced legitimacy, resources, and social stability across ${meta.era}.`,
        35,
      ),
      examFact: `${meta.title} (${meta.chapterNumber}): Primary chronicle scenario from ${knotName}.`,
      bigSixTag: 'ethical_dimension',
    });

    if (cards.length >= 2) break;
  }

  return cards;
}

function buildDilemmaCards(
  input: ChapterCartridgeInput,
  lens: LensMode,
): Array<ChallengeCard<'rulers-dilemma', RulersDilemmaPayload>> {
  const { meta, unitOverrides, inkStoryJson } = input;
  const seeds = unitOverrides?.dilemmaCards ?? [];
  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-dilemma-${seed.id}`,
      type: 'rulers-dilemma',
      chapterId: meta.id,
      difficulty: lens,
      prompt: capWords(`${seed.roleTitle}: choose your policy`, 18),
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

  const inkFallback = extractInkFallbackDilemmas(inkStoryJson, meta);
  if (inkFallback.length > 0) return inkFallback;

  const firstEvent = input.timeline.events[0];
  return [
    {
      id: `${meta.id}-dilemma-default`,
      type: 'rulers-dilemma',
      chapterId: meta.id,
      difficulty: lens,
      prompt: capWords(`Civic stewardship in ${meta.title}`, 18),
      payload: {
        roleTitle: `Historical Council (${meta.era})`,
        scenario: capWords(
          firstEvent?.summary ?? `Resources are strained during ${meta.era}. Which civic priority leads?`,
          35,
        ),
        leftChoice: 'Invest in public infrastructure and verified records',
        rightChoice: 'Cut civic standards to conserve short-term reserves',
        leftEffects: { legitimacy: 12, treasury: -6, stability: 10 },
        rightEffects: { legitimacy: -10, treasury: 10, stability: -8 },
        historicalPath: 'left',
        initialMeters: { legitimacy: 60, treasury: 60, stability: 60 },
      },
      takeaway: capWords(
        firstEvent?.title
          ? `${firstEvent.title} relied on durable civic institutions.`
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
  lens: LensMode,
  retrievalPool: RetrievalCard[],
): ChallengeCard<'artifact-xray', ArtifactXRayPayload> {
  const plateId = src.plateId ?? meta.plateIds?.[0];
  const imageUrl = src.imageUrl ?? (plateId ? plateImageUrl(plateId) : undefined);
  const matchingRetrieval = retrievalPool.find((r) => r.options && r.options.length >= 2);

  return {
    id: `${meta.id}-xray-${src.id}`,
    type: 'artifact-xray',
    chapterId: meta.id,
    difficulty: lens,
    prompt: capWords(`Inspect ${src.title} and uncover ${Math.min(2, src.hotspots.length)} hidden clues.`, 35),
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
  lens: LensMode,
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
      difficulty: lens,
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
  lens: LensMode,
): Array<ChallengeCard<'time-glitch', TimeGlitchPayload>> {
  const { meta, unitOverrides, timeline } = input;
  const seeds = unitOverrides?.timeGlitches ?? [];

  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-glitch-${seed.id}`,
      type: 'time-glitch',
      chapterId: meta.id,
      difficulty: lens,
      prompt: 'Tap the anachronism that does not belong in this era.',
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
      difficulty: lens,
      prompt: 'Tap the anachronism that breaks historical chronology.',
      payload: {
        statement,
        segments: buildTimeGlitchSegments(statement, fallbackGlitch),
        glitchToken: fallbackGlitch,
        correction: `Contemporaries in ${ev?.yearLabel ?? meta.era} used period materials, not industrial telegraphs.`,
        eraLabel: ev?.yearLabel ?? meta.era,
      },
      takeaway: capWords(ev?.summary ?? `Always test artifacts against their true century.`, 35),
      examFact: ev ? `${ev.yearLabel}: ${ev.title} — ${ev.summary}` : meta.era,
      bigSixTag: 'evidence',
    },
  ];
}

function buildDominoChainCards(
  input: ChapterCartridgeInput,
  lens: LensMode,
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
        difficulty: lens,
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
      difficulty: lens,
      prompt: capWords(`Link Cause, Catalyst, and Consequence in ${meta.title}.`, 20),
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
  lens: LensMode,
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
      difficulty: lens,
      prompt: 'Arrange these historical strata from oldest to most recent.',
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
        `Chronology spans ${sorted[0].yearLabel} to ${sorted[sorted.length - 1].yearLabel}.`,
        35,
      ),
      examFact: sorted.map((e) => `${e.yearLabel}: ${e.title}`).join(' | '),
      bigSixTag: 'continuity_change',
    },
  ];
}

function buildRouteWeaverCards(
  input: ChapterCartridgeInput,
  lens: LensMode,
): Array<ChallengeCard<'route-weaver', RouteWeaverPayload>> {
  const { meta, mapPoints } = input;
  const out: Array<ChallengeCard<'route-weaver', RouteWeaverPayload>> = [];

  const boardPts = mapPoints.points.filter((p) => p.isBoardMapPoint);
  const candidatePts =
    lens === 'exam' && boardPts.length > 0
      ? [...boardPts, ...mapPoints.points.filter((p) => !p.isBoardMapPoint)]
      : mapPoints.points;

  for (const pt of candidatePts.slice(0, 2)) {
    out.push({
      id: `${meta.id}-map-pin-${pt.id}`,
      type: 'route-weaver',
      chapterId: meta.id,
      difficulty: lens,
      prompt: capWords(
        pt.boardPrompt ? `Pin on map: ${pt.boardPrompt}` : `Locate ${pt.name} (${pt.era ?? meta.era}) on the map.`,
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
      difficulty: lens,
      prompt: capWords(`Trace the ${firstRoute.name} corridor across historical sites.`, 35),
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
  lens: LensMode,
): Array<ChallengeCard<'meanwhile-world', MeanwhileWorldPayload>> {
  const { meta, unitOverrides, timeline } = input;
  const seeds = unitOverrides?.meanwhileWorld ?? [];

  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-meanwhile-${seed.id}`,
      type: 'meanwhile-world',
      chapterId: meta.id,
      difficulty: lens,
      prompt: capWords(
        seed.prompt ?? `While ${seed.anchorTitle} unfolded (${seed.anchorYearLabel}), what happened elsewhere?`,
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
      difficulty: lens,
      prompt: capWords(
        `Match ${ev?.title ?? meta.title} (${ev?.yearLabel ?? meta.era}) with a contemporary world region.`,
        35,
      ),
      payload: {
        anchorTitle: ev?.title ?? meta.title,
        anchorYearLabel: ev?.yearLabel ?? meta.era,
        anchorRegion: ev?.region ?? meta.region ?? 'South Asia',
        contemporaryMatch: `Parallel agrarian, urban, or archival shifts during ${ev?.yearLabel ?? meta.era}`,
        options: deterministicShuffle(
          [
            `Parallel agrarian, urban, or archival shifts during ${ev?.yearLabel ?? meta.era}`,
            '21st-century orbital satellite networks',
            '19th-century transcontinental steam railways',
          ],
          `${meta.id}-mw`,
        ),
      },
      takeaway: capWords(ev?.summary ?? `Comparing regions reveals shared constraints in ${meta.era}.`, 35),
      examFact: `${ev?.yearLabel ?? meta.era}: ${meta.title}`,
      bigSixTag: 'continuity_change',
    },
  ];
}

function buildBroadsheetCards(
  input: ChapterCartridgeInput,
  lens: LensMode,
): Array<ChallengeCard<'broadsheet-forge', BroadsheetForgePayload>> {
  const { meta, unitOverrides, sources } = input;
  const seeds = unitOverrides?.broadsheetForges ?? [];

  if (seeds.length > 0) {
    return seeds.map((seed) => ({
      id: `${meta.id}-broadsheet-${seed.id}`,
      type: 'broadsheet-forge',
      chapterId: meta.id,
      difficulty: lens,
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
      difficulty: lens,
      prompt: capWords(`Assemble the archival dispatch for ${meta.title}.`, 30),
      payload: {
        prompt: capWords(`Assemble the archival dispatch for ${meta.title}.`, 30),
        correctHeadline,
        correctLocation,
        correctQuote,
        headlineOptions: deterministicShuffle(
          [correctHeadline, 'Treaty of Versailles Ratified in Europe', 'First Moon Landing Broadcast'],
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
      takeaway: capWords(src?.provenance ?? `${meta.title} rests on verified regional dispatches.`, 35),
      examFact: `${correctHeadline} — ${correctLocation}`,
      bigSixTag: 'significance',
    },
  ];
}

/**
 * Converts a v1 RetrievalCard into a v2 micro-game card for Crucible sprints or SRS Restoration.
 */
export function retrievalCardToChallenge(
  card: RetrievalCard,
  meta: ChapterMeta,
  index: number,
  lens: LensMode,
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
      difficulty: lens,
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
    difficulty: lens,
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
        feedback: opt === card.answer ? capWords(card.explanation, 32) : 'Re-check the historical evidence.',
        bigSixTag: card.bigSix,
      })),
    },
    takeaway: capWords(card.explanation, 35),
    examFact: `[${card.competencyCode ?? 'NCERT'}] ${card.explanation}`,
    bigSixTag: card.bigSix,
  };
}

function attachAdvisory(cards: AnyChallengeCard[], meta: ChapterMeta): AnyChallengeCard[] {
  if (!meta.content_advisory?.required || cards.length === 0) return cards;
  return cards.map((c, idx) =>
    idx === 0 ? { ...c, contentAdvisory: meta.content_advisory } : c,
  );
}

/**
 * Compiles a 6–8 card LessonPlan for a given chapter cartridge, node (0..4), and lens.
 */
export function compileLesson(
  input: ChapterCartridgeInput,
  nodeIndex: 0 | 1 | 2 | 3 | 4,
  lens: LensMode,
): LessonPlan {
  const { meta, sources, retrievalCards } = input;
  const filteredRetrieval =
    lens === 'exam'
      ? [
          ...retrievalCards.cards.filter((c) => c.difficulty === 'cuet_upsc'),
          ...retrievalCards.cards.filter((c) => c.difficulty !== 'cuet_upsc'),
        ]
      : [
          ...retrievalCards.cards.filter((c) => c.difficulty === 'standard'),
          ...retrievalCards.cards.filter((c) => c.difficulty !== 'standard'),
        ];

  const dilemmas = buildDilemmaCards(input, lens);
  const xrays = sources.sources.map((s) => sourceToArtifactXRay(s, meta, lens, filteredRetrieval));
  const biases = buildBiasDecoderCards(input, lens);
  const glitches = buildTimeGlitchCards(input, lens);
  const dominoes = buildDominoChainCards(input, lens);
  const strata = buildStratigraphyCards(input, lens);
  const routes = buildRouteWeaverCards(input, lens);
  const meanwhiles = buildMeanwhileCards(input, lens);
  const broadsheets = buildBroadsheetCards(input, lens);
  const convertedRetrieval = filteredRetrieval.map((rc, i) =>
    retrievalCardToChallenge(rc, meta, i, lens),
  );

  const selected: AnyChallengeCard[] = [];
  const pushIf = (card: AnyChallengeCard | undefined) => {
    if (card && !selected.some((s) => s.id === card.id)) {
      selected.push(card);
    }
  };

  if (nodeIndex === 0) {
    // Node 0: The Spark — Dilemma hook + TimeGlitch + DominoChain + visual preview
    pushIf(dilemmas[0]);
    pushIf(glitches[0]);
    pushIf(dominoes[0]);
    pushIf(dilemmas[1]);
    pushIf(xrays[0]);
    pushIf(convertedRetrieval[0]);
  } else if (nodeIndex === 1) {
    // Node 1: The Evidence — ArtifactXRay + BiasDecoder + BroadsheetForge
    pushIf(xrays[0]);
    pushIf(biases[0]);
    pushIf(broadsheets[0]);
    pushIf(xrays[1]);
    pushIf(biases[1]);
    pushIf(glitches[1] ?? glitches[0]);
    pushIf(convertedRetrieval[1] ?? convertedRetrieval[0]);
  } else if (nodeIndex === 2) {
    // Node 2: Space & Time — RouteWeaver + StratigraphyDig + MeanwhileWorld + DominoChain
    pushIf(routes[0]);
    pushIf(strata[0]);
    pushIf(meanwhiles[0]);
    pushIf(routes[2] ?? routes[1]);
    pushIf(dominoes[1] ?? dominoes[0]);
    pushIf(meanwhiles[1]);
  } else if (nodeIndex === 3) {
    // Node 3: The Crucible — Rapid mixed sprint alternating mechanics + retrieval
    pushIf(glitches[1] ?? glitches[0]);
    pushIf(dominoes[0]);
    pushIf(biases[0]);
    pushIf(routes[1] ?? routes[0]);
    pushIf(meanwhiles[0]);
    pushIf(convertedRetrieval[0]);
    pushIf(convertedRetrieval[1]);
    pushIf(convertedRetrieval[2]);
  } else {
    // Node 4: Boss Trial — RulersDilemma + Board Map RouteWeaver + Broadsheet/Artifact capstone
    pushIf(dilemmas[2] ?? dilemmas[0]);
    pushIf(routes[0]);
    pushIf(broadsheets[1] ?? broadsheets[0]);
    pushIf(xrays[sources.sources.length - 1] ?? xrays[0]);
    pushIf(routes[1]);
    pushIf(biases[biases.length - 1] ?? biases[0]);
    pushIf(dominoes[dominoes.length - 1] ?? dominoes[0]);
  }

  // Ensure minimum 6 cards by drawing from unused retrieval/mechanic pools
  const fallbackPool: AnyChallengeCard[] = [
    ...convertedRetrieval,
    ...glitches,
    ...dominoes,
    ...meanwhiles,
    ...broadsheets,
    ...biases,
    ...xrays,
    ...routes,
    ...dilemmas,
  ];
  for (const item of fallbackPool) {
    if (selected.length >= 6) break;
    pushIf(item);
  }

  const finalCards = attachAdvisory(selected.slice(0, 8), meta);

  return {
    chapterId: meta.id,
    grade: meta.grade,
    slug: meta.slug,
    chapterTitle: meta.title,
    nodeIndex,
    nodeKind: NODE_KINDS[nodeIndex],
    nodeTitle: NODE_TITLES[nodeIndex],
    lens,
    cards: finalCards,
  };
}
