<script lang="ts">
  import { routeHref } from '../../app/router';
  import type { LessonPlan } from '../../core/content/lessonCompiler';
  import type {
    BigSixScores,
    ChapterMeta,
    LensMode,
    ProfileStats,
  } from '../../core/content/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import {
    calculateLessonXp,
    computeUnitMasteryFromNodes,
    createEmptyBigSix,
    getComboMultiplier,
    recordEvidence,
  } from '../../core/progression/mastery';
  import { computeSrsSchedule } from '../../core/progression/srs';
  import { settings } from '../../core/settings.svelte';
  import {
    addJournalEntry,
    awardLessonCompletion,
    db,
    getChapterNodeProgress,
    getChapterProgress,
    polishMuseumRelic,
    srsKey,
    unlockMuseumPlate,
    upsertChapterProgress,
    upsertNodeProgress,
    upsertSRSItem,
  } from '../../core/storage/db';
  import type { ChallengeOutcome } from '../../games/types';
  import ProgressRing from '../../ui/ProgressRing.svelte';

  interface Props {
    meta: ChapterMeta;
    plan: LessonPlan;
    lens: LensMode;
    outcomes: ChallengeOutcome[];
    maxCombo: number;
    shieldsUsed: number;
  }

  let { meta, plan, lens, outcomes, maxCombo, shieldsUsed }: Props = $props();

  let saved = $state(false);
  let updatedStats = $state<ProfileStats | null>(null);
  let unlockedPlates = $state<string[]>([]);
  let reflectionDraft = $state('');
  let reflectionSaved = $state(false);

  const totalCount = $derived(Math.max(1, outcomes.length));
  const correctCount = $derived(outcomes.filter((o) => o.correct).length);
  const accuracyPct = $derived(Math.round((correctCount / totalCount) * 100));
  const comboMultiplier = $derived(getComboMultiplier(maxCombo));
  const xpEarned = $derived(
    calculateLessonXp({
      correctCount,
      totalCount: outcomes.length,
      maxCombo,
      lens,
    }),
  );

  $effect(() => {
    if (saved) return;
    saved = true;

    const profileId = settings.activeProfileId;

    void (async () => {
      try {
        await upsertNodeProgress({
          profileId,
          chapterId: meta.id,
          nodeIndex: plan.nodeIndex,
          completed: true,
          bestAccuracy: accuracyPct,
          xpEarned,
        });

        const stats = await awardLessonCompletion({
          profileId,
          xpEarned,
          shieldsUsed,
        });
        updatedStats = stats;

        const [existingChap, allNodes] = await Promise.all([
          getChapterProgress(profileId, meta.id),
          getChapterNodeProgress(profileId, meta.id),
        ]);

        let bigSix: BigSixScores = existingChap?.bigSix ?? createEmptyBigSix();
        for (const out of outcomes) {
          if (out.bigSixTag) {
            bigSix = recordEvidence(bigSix, out.bigSixTag, out.correct ? 8 : 3);
          }
        }

        const unitMastery = computeUnitMasteryFromNodes(allNodes);
        const completedArchetypes = Array.from(
          new Set([...(existingChap?.completedArchetypes ?? []), ...meta.archetypes.slice(0, plan.nodeIndex + 1)]),
        );

        await upsertChapterProgress({
          profileId,
          chapterId: meta.id,
          grade: meta.grade,
          slug: meta.slug,
          rank: unitMastery.rank,
          score: unitMastery.score,
          completedArchetypes,
          inkMeters: existingChap?.inkMeters,
          inkCompleted: existingChap?.inkCompleted || plan.nodeIndex === 4,
          sourcesSolved: Math.max(existingChap?.sourcesSolved ?? 0, correctCount),
          sourcesTotal: Math.max(existingChap?.sourcesTotal ?? 0, totalCount),
          mapAccuracy:
            plan.nodeIndex === 2 || plan.nodeIndex === 4
              ? Math.max(existingChap?.mapAccuracy ?? 0, accuracyPct)
              : (existingChap?.mapAccuracy ?? 0),
          timelineAccuracy:
            plan.nodeIndex === 2
              ? Math.max(existingChap?.timelineAccuracy ?? 0, accuracyPct)
              : (existingChap?.timelineAccuracy ?? 0),
          retrievalAccuracy: Math.max(existingChap?.retrievalAccuracy ?? 0, accuracyPct),
          bigSix,
        });

        // Unlock & polish linked Sangrahalaya plates
        const plates = meta.plateIds ?? [];
        for (const plateId of plates) {
          await unlockMuseumPlate({
            profileId,
            plateId,
            chapterId: meta.id,
            unlockedVia: 'chapter',
          });
          await polishMuseumRelic(profileId, plateId);
        }
        unlockedPlates = plates;

        // Seed/update SM-2 SRS items for each challenge card
        const now = Date.now();
        for (let i = 0; i < plan.cards.length; i++) {
          const card = plan.cards[i];
          const out = outcomes[i];
          if (!card || !out) continue;
          const prev = await db.srs.get(srsKey(profileId, card.id));
          const quality: 0 | 3 | 5 = out.correct ? (out.attempts <= 1 ? 5 : 3) : 0;
          await upsertSRSItem(
            computeSrsSchedule(prev, quality, profileId, card.id, meta.id, now),
          );
        }

        playChime('rank_up');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('oi-stats-updated'));
        }
      } catch {
        // Keep summary interactive even if IndexedDB is restricted.
      }
    })();
  });

  async function saveAdvisoryReflection() {
    const clean = reflectionDraft.trim();
    if (!clean) return;
    await addJournalEntry({
      profileId: settings.activeProfileId,
      chapterId: meta.id,
      entryType: 'reflection',
      title: `${meta.title} — Reflective Response`,
      body: clean,
      bigSixTag: 'ethical_dimension',
    });
    reflectionDraft = '';
    reflectionSaved = true;
    playChime('discover');
  }
</script>

<section class="folio-card summary-card" aria-labelledby="node-summary-heading">
  <div class="summary-top">
    <div class="summary-title-block">
      <span class="brass-badge">{meta.title} · {plan.nodeTitle}</span>
      <h1 id="node-summary-heading">{t('lesson.nodeComplete', undefined, $i18n.dict)}</h1>
      <p class="summary-sub">
        Logged in your Field Journal &amp; scheduled in SM-2 spaced repetition.
      </p>
    </div>

    <ProgressRing
      value={accuracyPct}
      max={100}
      size={82}
      strokeWidth={7}
      tone={accuracyPct >= 75 ? 'emerald' : 'brass'}
      label={`${accuracyPct}% node accuracy`}
    />
  </div>

  <div class="stats-grid">
    <div class="stat-tile">
      <span class="stat-label">{t('lesson.xpEarned', undefined, $i18n.dict)}</span>
      <strong class="stat-val">+{xpEarned} XP</strong>
      <small>Combo multiplier x{comboMultiplier}</small>
    </div>

    <div class="stat-tile">
      <span class="stat-label">{t('lesson.accuracy', undefined, $i18n.dict)}</span>
      <strong class="stat-val">{accuracyPct}%</strong>
      <small>{correctCount} / {totalCount} insights</small>
    </div>

    <div class="stat-tile">
      <span class="stat-label">Peak Combo</span>
      <strong class="stat-val">{maxCombo}x</strong>
      <small>{shieldsUsed} Revision Shield(s)</small>
    </div>

    {#if updatedStats}
      <div class="stat-tile">
        <span class="stat-label">Daily Streak</span>
        <strong class="stat-val">{updatedStats.streakDays} day(s)</strong>
        <small>Total: {updatedStats.xp} XP</small>
      </div>
    {/if}
  </div>

  {#if unlockedPlates.length > 0}
    <div class="museum-unlock-strip">
      <strong>Sangrahalaya Vault Updated:</strong>
      <span>
        {unlockedPlates.length} archival plate(s) polished to 100% Gleaming ({unlockedPlates.join(', ')}).
      </span>
      <a href={routeHref({ name: 'museum' })}>Inspect in Sangrahalaya →</a>
    </div>
  {/if}

  {#if meta.content_advisory?.required}
    <div class="advisory-banner reflection-card">
      <h2>Reflective Closing Prompt</h2>
      <p>{meta.content_advisory.reflectionPrompt}</p>
      <label for="summary-reflection-input" class="sr-only">
        Optional reflection note for Field Journal
      </label>
      <textarea
        id="summary-reflection-input"
        rows="2"
        bind:value={reflectionDraft}
        placeholder="Optional ungraded reflection for your Field Journal..."
      ></textarea>
      <div class="reflection-actions">
        <button
          type="button"
          class="btn-secondary"
          disabled={!reflectionDraft.trim()}
          onclick={() => void saveAdvisoryReflection()}
        >
          Save Reflection to Journal
        </button>
        {#if reflectionSaved}
          <span class="saved-tag" role="status">Saved to Field Journal</span>
        {/if}
      </div>
    </div>
  {/if}

  <div class="summary-actions">
    {#if plan.nodeIndex < 4}
      <a
        class="btn-primary"
        href={routeHref({
          name: 'lesson',
          grade: meta.grade,
          slug: meta.slug,
          nodeIndex: plan.nodeIndex + 1,
        })}
      >
        Next Node ({plan.nodeIndex + 2} of 5) →
      </a>
    {:else}
      <a class="btn-primary" href={routeHref({ name: 'museum' })}>
        View Polished Relics in Sangrahalaya →
      </a>
    {/if}

    <a class="btn-secondary" href={routeHref({ name: 'home' })}>
      Back to Winding Path
    </a>

    <a class="btn-secondary" href={routeHref({ name: 'journal' })}>
      Open Field Journal
    </a>
  </div>
</section>

<style>
  .summary-card {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
    border-inline-start-width: 6px;
  }

  .summary-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }

  .summary-title-block h1 {
    margin: 0.35rem 0 0.2rem;
    font-size: 1.55rem;
  }

  .summary-sub {
    margin: 0;
    color: var(--ink-secondary);
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
    gap: 0.75rem;
  }

  .stat-tile {
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.7rem 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .stat-label {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--ink-muted);
    text-transform: uppercase;
  }

  .stat-val {
    font-size: 1.25rem;
    color: var(--brand-indigo);
  }

  .stat-tile small {
    font-size: 0.78rem;
    color: var(--ink-secondary);
  }

  .museum-unlock-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
    font-size: 0.9rem;
  }

  .reflection-card {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .reflection-card h2 {
    font-size: 1.05rem;
    margin: 0;
  }

  .reflection-card textarea {
    width: 100%;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    font-family: inherit;
  }

  .reflection-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .saved-tag {
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .summary-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    padding-top: 0.35rem;
  }

  .summary-actions a {
    text-decoration: none;
  }
</style>
