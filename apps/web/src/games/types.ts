/**
 * Unified Micro-Game Plugin Contract for Open Itihasa 2.0.
 * All 9 game engines implement GameComponentProps<Payload> and emit ChallengeOutcome.
 */

import type {
  BigSixTag,
  ContentAdvisory,
  DilemmaEffects,
  LensMode,
  MapPoint,
  SourceHotspot,
  TradeRoute,
} from '../core/curriculum/schemas';

export type ChallengeType =
  | 'artifact-xray'
  | 'time-glitch'
  | 'stratigraphy-dig'
  | 'domino-chain'
  | 'rulers-dilemma'
  | 'bias-decoder'
  | 'route-weaver'
  | 'meanwhile-world'
  | 'broadsheet-forge';

export interface ChallengeOutcome {
  correct: boolean;
  attempts: number;
  selectedAnswer: unknown;
  takeaway: string;
  examFact?: string;
  sourceRefId?: string;
  bigSixTag?: BigSixTag;
  meterSnapshot?: Record<string, number>;
  journalNote?: {
    title: string;
    body: string;
    entryType: 'source_note' | 'reflection' | 'chronicle_decision' | 'corroboration';
  };
}

export interface ChallengeCard<T extends ChallengeType = ChallengeType, P = unknown> {
  id: string;
  type: T;
  chapterId: string;
  difficulty: LensMode;
  prompt: string;
  payload: P;
  takeaway: string;
  examFact?: string;
  sourceRefId?: string;
  bigSixTag?: BigSixTag;
  contentAdvisory?: ContentAdvisory;
}

export interface ArtifactXRayPayload {
  sourceId: string;
  title: string;
  plateId?: string;
  imageUrl?: string;
  dateLabel: string;
  origin: string;
  excerpt: string;
  hotspots: SourceHotspot[];
  requiredHotspots: number;
  inspectionQuestion?: {
    prompt: string;
    options: string[];
    answer: string;
  };
}

export interface TimeGlitchSegment {
  id: string;
  text: string;
  isGlitch: boolean;
}

export interface TimeGlitchPayload {
  statement: string;
  segments: TimeGlitchSegment[];
  glitchToken: string;
  correction: string;
  eraLabel?: string;
}

export interface StratigraphyLayer {
  id: string;
  title: string;
  year: number;
  yearLabel: string;
  summary: string;
  region?: string;
  plateId?: string;
}

export interface StratigraphyDigPayload {
  events: StratigraphyLayer[];
  direction: 'oldest-first' | 'newest-first';
}

export interface DominoChainPayload {
  title: string;
  cause: string;
  catalyst: string;
  consequence: string;
  tiles: string[];
}

export interface RulersDilemmaPayload {
  roleTitle: string;
  scenario: string;
  leftChoice: string;
  rightChoice: string;
  leftEffects: DilemmaEffects;
  rightEffects: DilemmaEffects;
  historicalPath: 'left' | 'right';
  initialMeters?: DilemmaEffects;
  inkStoryJson?: Record<string, unknown>;
}

export interface BiasDecoderOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
  bigSixTag?: BigSixTag;
}

export interface BiasDecoderPayload {
  sourceTitle: string;
  origin: string;
  dateLabel: string;
  excerpt: string;
  claim: string;
  biasIndicators: string[];
  options: BiasDecoderOption[];
}

export interface RouteWeaverPayload {
  basemap: 'india-soi-verified' | 'india-physical-relief' | 'world-trade-routes';
  mode: 'pinpoint' | 'route-trace';
  points: MapPoint[];
  routes?: TradeRoute[];
  targetPointId?: string;
  targetRouteId?: string;
  waypointIds?: string[];
  toleranceKm?: number;
}

export interface MeanwhileWorldPayload {
  anchorTitle: string;
  anchorYearLabel: string;
  anchorRegion: string;
  contemporaryMatch: string;
  options: string[];
}

export interface BroadsheetForgePayload {
  prompt: string;
  correctHeadline: string;
  correctLocation: string;
  correctQuote: string;
  headlineOptions: string[];
  locationOptions: string[];
  quoteOptions: string[];
}

export type AnyChallengeCard =
  | ChallengeCard<'artifact-xray', ArtifactXRayPayload>
  | ChallengeCard<'time-glitch', TimeGlitchPayload>
  | ChallengeCard<'stratigraphy-dig', StratigraphyDigPayload>
  | ChallengeCard<'domino-chain', DominoChainPayload>
  | ChallengeCard<'rulers-dilemma', RulersDilemmaPayload>
  | ChallengeCard<'bias-decoder', BiasDecoderPayload>
  | ChallengeCard<'route-weaver', RouteWeaverPayload>
  | ChallengeCard<'meanwhile-world', MeanwhileWorldPayload>
  | ChallengeCard<'broadsheet-forge', BroadsheetForgePayload>;

export type GameOutcome = ChallengeOutcome;

export interface GameComponentProps<P = any> {
  card: ChallengeCard<ChallengeType, P>;
  lens: LensMode;
  inkStoryJson?: Record<string, unknown>;
  preferSingleCard?: boolean;
  onComplete: (outcome: ChallengeOutcome) => void;
}

export type GameProps<P = any> = GameComponentProps<P>;
