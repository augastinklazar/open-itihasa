import type {
  BigSixScores,
  BigSixTag,
  ChapterProgress,
  MasteryRank,
  SRSItem,
} from './types';

export const BIG_SIX_TAGS: readonly BigSixTag[] = [
  'evidence',
  'significance',
  'continuity_change',
  'cause_consequence',
  'perspective',
  'ethical_dimension',
] as const;

export const SRS_INTERVALS = [1, 3, 7, 21] as const;
const DAY_MS = 86_400_000;

export function createEmptyBigSix(): BigSixScores {
  return {
    evidence: 0,
    significance: 0,
    continuity_change: 0,
    cause_consequence: 0,
    perspective: 0,
    ethical_dimension: 0,
  };
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function recordEvidence(
  current: BigSixScores,
  tag: BigSixTag,
  delta: number,
): BigSixScores {
  return {
    ...current,
    [tag]: clampScore((current[tag] ?? 0) + delta),
  };
}

export function computeCompositeScore(progress: Partial<ChapterProgress>): number {
  const sourcesRatio =
    progress.sourcesTotal && progress.sourcesTotal > 0
      ? Math.min(1, (progress.sourcesSolved ?? 0) / progress.sourcesTotal) * 100
      : 0;

  const mapScore = clampScore(progress.mapAccuracy ?? 0);
  const timelineScore = clampScore(progress.timelineAccuracy ?? 0);
  const retrievalScore = clampScore(progress.retrievalAccuracy ?? 0);
  const inkBonus = progress.inkCompleted ? 100 : 0;

  const signals: number[] = [];
  if (progress.sourcesTotal && progress.sourcesTotal > 0) signals.push(sourcesRatio);
  if ((progress.mapAccuracy ?? 0) > 0) signals.push(mapScore);
  if ((progress.timelineAccuracy ?? 0) > 0) signals.push(timelineScore);
  if ((progress.retrievalAccuracy ?? 0) > 0) signals.push(retrievalScore);
  if (progress.inkCompleted) signals.push(inkBonus);

  if (signals.length === 0) {
    const bigSixValues = progress.bigSix ? Object.values(progress.bigSix) : [];
    if (bigSixValues.length === 0) return 0;
    const avg = bigSixValues.reduce((sum, n) => sum + n, 0) / bigSixValues.length;
    return clampScore(avg);
  }

  const baseAvg = signals.reduce((sum, n) => sum + n, 0) / signals.length;
  const archetypeBreadth = Math.min(1, (progress.completedArchetypes?.length ?? 0) / 4) * 15;
  return clampScore(baseAvg * 0.85 + archetypeBreadth);
}

export function computeMasteryRank(
  score: number,
  completedArchetypesCount: number = 0,
): MasteryRank {
  if (score >= 80 && (completedArchetypesCount >= 3 || score >= 88)) {
    return 'Historian';
  }
  if (score >= 45 || completedArchetypesCount >= 2) {
    return 'Archivist';
  }
  return 'Explorer';
}

export function aggregateBigSixProfile(allProgress: ChapterProgress[]): BigSixScores {
  const totals = createEmptyBigSix();
  if (allProgress.length === 0) return totals;

  for (const entry of allProgress) {
    for (const tag of BIG_SIX_TAGS) {
      totals[tag] += entry.bigSix?.[tag] ?? 0;
    }
  }

  for (const tag of BIG_SIX_TAGS) {
    totals[tag] = clampScore(totals[tag] / allProgress.length);
  }

  return totals;
}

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
