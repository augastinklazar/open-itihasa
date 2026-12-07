/**
 * Mastery, XP, Combo Multiplier, Daily Streak, Revision Shield, and Big Six aggregation.
 * Preserves all canonical v1 scoring helpers alongside v2 progression metrics.
 */

import type {
  BigSixScores,
  BigSixTag,
  ChapterProgress,
  LensMode,
  MasteryRank,
  NodeProgress,
  ProfileStats,
} from '../curriculum/schemas';

export const BIG_SIX_TAGS: readonly BigSixTag[] = [
  'evidence',
  'significance',
  'continuity_change',
  'cause_consequence',
  'perspective',
  'ethical_dimension',
] as const;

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

/* ==========================================================================
   v2 XP, Combos, Streaks & Non-Punitive Revision Shields
   ========================================================================== */

export function getComboMultiplier(comboCount: number): 1 | 1.5 | 2 {
  if (comboCount >= 4) return 2;
  if (comboCount >= 2) return 1.5;
  return 1;
}

export function calculateLessonXp(params: {
  correctCount: number;
  totalCount: number;
  maxCombo: number;
  lens: LensMode;
}): number {
  const basePerCorrect = params.lens === 'exam' ? 18 : 14;
  const completionBonus = params.totalCount > 0 ? 20 : 0;
  const multiplier = getComboMultiplier(params.maxCombo);
  return Math.round(params.correctCount * basePerCorrect * multiplier + completionBonus);
}

export function isoDateFor(timestamp: number = Date.now()): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export function updateDailyStreak(
  stats: ProfileStats,
  now: number = Date.now(),
): ProfileStats {
  const today = isoDateFor(now);
  const yesterday = isoDateFor(now - DAY_MS);

  if (stats.lastPlayedDate === today) {
    return stats;
  }

  const nextStreak =
    stats.lastPlayedDate === yesterday
      ? stats.streakDays + 1
      : stats.lastPlayedDate === ''
        ? 1
        : 1;

  return {
    ...stats,
    streakDays: nextStreak,
    lastPlayedDate: today,
  };
}

/**
 * Records a non-punitive Revision Shield event (never deducts XP or hearts).
 */
export function applyRevisionShield(stats: ProfileStats): ProfileStats {
  return {
    ...stats,
    shieldsUsed: stats.shieldsUsed + 1,
  };
}

export function computeUnitMasteryFromNodes(
  nodes: NodeProgress[],
  totalLessons: number = 4,
): {
  completedCount: number;
  totalNodes: number;
  score: number;
  rank: MasteryRank;
} {
  const completed = nodes.filter((n) => n.completed);
  const completedCount = completed.length;
  const totalNodes = Math.max(1, totalLessons);
  const avgAcc =
    completedCount === 0
      ? 0
      : completed.reduce((sum, n) => sum + n.bestAccuracy, 0) / completedCount;
  const score = clampScore((completedCount / totalNodes) * 40 + avgAcc * 0.6);
  const rank = computeMasteryRank(score, completedCount);

  return { completedCount, totalNodes, score, rank };
}
