/**
 * SM-2 Spaced Repetition scheduler, Relic Polish / Dust calculation,
 * and 60-second Restoration Sprint builder for Sangrahalaya.
 */

import type { AnyChallengeCard } from '../../games/types';
import { retrievalCardToChallenge } from '../curriculum/lessonCompiler';
import type {
  ChapterMeta,
  LearningMode,
  MuseumUnlock,
  RelicDustTier,
  RelicPolishState,
  RetrievalCard,
  SRSItem,
} from '../curriculum/schemas';

export const SRS_INTERVALS = [1, 3, 7, 21] as const;
const DAY_MS = 86_400_000;

/**
 * 1-3-7-21 day Spaced Repetition scheduler for Retrieval Cards.
 * quality: 0..5 (0-2 = reset to 1 day; 3-5 = advance along 1 -> 3 -> 7 -> 21 days).
 */
export function computeSrsSchedule(
  previous: SRSItem | undefined,
  quality: 0 | 1 | 2 | 3 | 4 | 5,
  profileId: string,
  cardId: string,
  chapterId: string,
  now: number = Date.now(),
): SRSItem {
  const prevEase = previous?.easeFactor ?? 2.5;
  const nextEase = Math.max(
    1.3,
    Number((prevEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2)),
  );

  if (quality < 3) {
    return {
      id: previous?.id ?? `${profileId}::${cardId}`,
      profileId,
      cardId,
      chapterId,
      intervalDays: 1,
      repetitions: 0,
      easeFactor: nextEase,
      dueAt: now + 1 * DAY_MS,
      lastReviewedAt: now,
      lastQuality: quality,
    };
  }

  const nextReps = (previous?.repetitions ?? 0) + 1;
  const ladderIndex = Math.min(SRS_INTERVALS.length - 1, nextReps - 1);
  const intervalDays = SRS_INTERVALS[ladderIndex];

  return {
    id: previous?.id ?? `${profileId}::${cardId}`,
    profileId,
    cardId,
    chapterId,
    intervalDays,
    repetitions: nextReps,
    easeFactor: nextEase,
    dueAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
    lastQuality: quality,
  };
}

/**
 * Computes Relic Polish percentage and dust tier from unlock/last-polish timestamp.
 * Setting simulateDust=true demonstrates dust decay immediately for testing/review.
 */
export function computeRelicPolish(
  unlock: MuseumUnlock,
  now: number = Date.now(),
  simulateDust: boolean = false,
): RelicPolishState {
  const rawDays = Math.max(0, Math.floor((now - unlock.unlockedAt) / DAY_MS));
  const daysSincePolish = simulateDust ? Math.max(rawDays, 12) : rawDays;

  let polishPct: number;
  let dustTier: RelicDustTier;

  if (daysSincePolish <= 3) {
    polishPct = Math.max(85, 100 - daysSincePolish * 5);
    dustTier = 'gleaming';
  } else if (daysSincePolish <= 10) {
    polishPct = Math.max(45, 85 - (daysSincePolish - 3) * 6);
    dustTier = 'light-dust';
  } else {
    polishPct = Math.max(15, 45 - (daysSincePolish - 10) * 3);
    dustTier = 'tarnished';
  }

  return {
    polishPct,
    dustTier,
    daysSincePolish,
    needsRestoration: dustTier !== 'gleaming',
  };
}

export interface RestorationCandidate {
  card: RetrievalCard;
  meta: ChapterMeta;
  srs?: SRSItem;
}

/**
 * Builds a 60-second 3-challenge Relic Restoration Sprint from due SRS items or chapter cards.
 */
export function buildRestorationSprint(
  dueItems: SRSItem[],
  candidates: RestorationCandidate[],
  mode: LearningMode = 'beginner',
): AnyChallengeCard[] {
  const dueCardIds = new Set(dueItems.map((d) => d.cardId));
  const dueFirst = [
    ...candidates.filter((c) => dueCardIds.has(c.card.id)),
    ...candidates.filter((c) => !dueCardIds.has(c.card.id)),
  ];

  const picked = dueFirst.slice(0, 3);
  return picked.map((entry, idx) => {
    const card = retrievalCardToChallenge(entry.card, entry.meta, idx, mode);
    if (entry.meta.content_advisory) {
      card.contentAdvisory = entry.meta.content_advisory;
    }
    return card;
  });
}
