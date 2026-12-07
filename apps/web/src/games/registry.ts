/**
 * Lazy-loading registry for all 9 Open Itihasa micro-game components.
 * Ensures each engine stays in its own Vite code-split chunk.
 */

import type { Component } from 'svelte';
import type { BigSixTag } from '../core/curriculum/schemas';
import type { ChallengeType, GameProps } from './types';

export interface GameRegistryEntry {
  type: ChallengeType;
  label: string;
  shortLabel: string;
  category: 'Evidence' | 'Chronology' | 'Causation' | 'Cartography' | 'Synthesis';
  badge: string;
  icon: string;
  bigSixDefault: BigSixTag;
  loader: () => Promise<{ default: Component<GameProps<any>> }>;
}

export const GAME_REGISTRY: Record<ChallengeType, GameRegistryEntry> = {
  'artifact-xray': {
    type: 'artifact-xray',
    label: 'Artifact X-Ray',
    shortLabel: 'X-Ray',
    category: 'Evidence',
    badge: 'Primary Source',
    icon: '🔍',
    bigSixDefault: 'evidence',
    loader: () => import('./mechanics/ArtifactXRay.svelte'),
  },
  'time-glitch': {
    type: 'time-glitch',
    label: 'Time Glitch',
    shortLabel: 'Glitch',
    category: 'Chronology',
    badge: 'Anachronism',
    icon: '⏳',
    bigSixDefault: 'evidence',
    loader: () => import('./mechanics/TimeGlitch.svelte'),
  },
  'stratigraphy-dig': {
    type: 'stratigraphy-dig',
    label: 'Stratigraphy Dig',
    shortLabel: 'Strata',
    category: 'Chronology',
    badge: 'Sequence',
    icon: '🪨',
    bigSixDefault: 'continuity_change',
    loader: () => import('./mechanics/StratigraphyDig.svelte'),
  },
  'domino-chain': {
    type: 'domino-chain',
    label: 'Domino Chain',
    shortLabel: 'Domino',
    category: 'Causation',
    badge: 'Cause -> Effect',
    icon: '⛓',
    bigSixDefault: 'cause_consequence',
    loader: () => import('./mechanics/DominoChain.svelte'),
  },
  'rulers-dilemma': {
    type: 'rulers-dilemma',
    label: "Ruler's Dilemma",
    shortLabel: 'Dilemma',
    category: 'Causation',
    badge: 'Chronicle',
    icon: '⚖',
    bigSixDefault: 'ethical_dimension',
    loader: () => import('./mechanics/RulersDilemma.svelte'),
  },
  'bias-decoder': {
    type: 'bias-decoder',
    label: 'Bias Decoder',
    shortLabel: 'Bias',
    category: 'Evidence',
    badge: 'Corroboration',
    icon: '📜',
    bigSixDefault: 'perspective',
    loader: () => import('./mechanics/BiasDecoder.svelte'),
  },
  'route-weaver': {
    type: 'route-weaver',
    label: 'Route Weaver',
    shortLabel: 'Map',
    category: 'Cartography',
    badge: 'Cartography',
    icon: '🧭',
    bigSixDefault: 'significance',
    loader: () => import('./mechanics/RouteWeaver.svelte'),
  },
  'meanwhile-world': {
    type: 'meanwhile-world',
    label: 'Meanwhile in the World',
    shortLabel: 'Meanwhile',
    category: 'Chronology',
    badge: 'Parallel Era',
    icon: '🌐',
    bigSixDefault: 'continuity_change',
    loader: () => import('./mechanics/MeanwhileWorld.svelte'),
  },
  'broadsheet-forge': {
    type: 'broadsheet-forge',
    label: 'Broadsheet Forge',
    shortLabel: 'Forge',
    category: 'Synthesis',
    badge: 'Press Edition',
    icon: '🗞',
    bigSixDefault: 'significance',
    loader: () => import('./mechanics/BroadsheetForge.svelte'),
  },
};

export function getGameMeta(type: ChallengeType): GameRegistryEntry {
  return GAME_REGISTRY[type];
}
