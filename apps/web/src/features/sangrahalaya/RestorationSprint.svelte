<script lang="ts">
  import { onDestroy } from 'svelte';
  import { capWords } from '../../core/curriculum/lessonCompiler';
  import {
    loadAllPlayableUnitsSummary,
    loadChapterMeta,
    loadChapterRetrievalCards,
  } from '../../core/curriculum/loader';
  import { buildPathUnits } from '../../core/curriculum/pathBuilder';
  import type { MediaPlate } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import {
    buildRestorationSprint,
    computeSrsSchedule,
    type RestorationCandidate,
  } from '../../core/progression/srs';
  import { settings } from '../../core/settings.svelte';
  import {
    awardLessonCompletion,
    db,
    getDueSRSItems,
    polishMuseumRelic,
    srsKey,
    upsertSRSItem,
  } from '../../core/storage/db';
  import { GAME_REGISTRY } from '../../games/registry';
  import type { AnyChallengeCard, ChallengeOutcome } from '../../games/types';
  import Drawer from '../../ui/Drawer.svelte';

  interface Props {
    open: boolean;
    targetPlates: MediaPlate[];
    onClose: () => void;
    onPolished: () => void;
  }

  let { open, targetPlates, onClose, onPolished }: Props = $props();

  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let cards = $state<AnyChallengeCard[]>([]);
  let currentIndex = $state(0);
  let outcomes = $state<ChallengeOutcome[]>([]);
  let activeOutcome = $state<ChallengeOutcome | null>(null);
  let finished = $state(false);
  let secondsLeft = $state(60);
  let timerId: ReturnType<typeof setInterval> | null = null;
  const isTraumaInformed = $derived(cards.some((c) => Boolean(c.contentAdvisory?.required)));

  function tr(key: string, fallback: string, params?: Record<string, string | number>): string {
    const res = t(key, params, $i18n.dict);
    if (res !== key) return res;
    if (!params) return fallback;
    let out = fallback;
    for (const [k, v] of Object.entries(params)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
    return out;
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  onDestroy(() => {
    stopTimer();
  });

  function handleWindowKeydown(e: KeyboardEvent) {
    if (open && !activeOutcome && e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  }

  $effect(() => {
    if (!open) {
      stopTimer();
      return;
    }

    let cancelled = false;
    loading = true;
    loadError = null;
    cards = [];
    currentIndex = 0;
    outcomes = [];
    activeOutcome = null;
    finished = false;
    secondsLeft = 60;

    void (async () => {
      try {
        const profileId = settings.activeProfileId;
        const [dueItems, summaryUnits] = await Promise.all([
          getDueSRSItems(profileId),
          loadAllPlayableUnitsSummary().catch(() => buildPathUnits()),
        ]);
        const linkedIds = new Set(targetPlates.flatMap((p) => p.chapterIds));
        const dueChapterIds = new Set(dueItems.map((d) => d.chapterId));
        const prioritizedUnits = [
          ...summaryUnits.filter((u) => linkedIds.has(u.id)),
          ...summaryUnits.filter((u) => !linkedIds.has(u.id) && dueChapterIds.has(u.id)),
          ...summaryUnits.filter((u) => !linkedIds.has(u.id) && !dueChapterIds.has(u.id)),
        ];

        const unitBatches = await Promise.all(
          prioritizedUnits.map(async (unit) => {
            try {
              const [meta, retrieval] = await Promise.all([
                loadChapterMeta(unit.grade, unit.slug),
                loadChapterRetrievalCards(unit.grade, unit.slug),
              ]);
              return retrieval.cards.map((card): RestorationCandidate => ({ card, meta }));
            } catch {
              // Skip unreadable chapter safely.
              return [] as RestorationCandidate[];
            }
          }),
        );
        const candidates: RestorationCandidate[] = unitBatches.flat();

        if (cancelled) return;
        const sprintCards = buildRestorationSprint(dueItems, candidates, settings.learningMode);
        if (sprintCards.length === 0) {
          loadError = tr('sangrahalaya.noSprintCards', 'No retrieval challenges available for restoration sprint.');
        } else {
          cards = sprintCards;
          stopTimer();
          const hasTraumaAdvisory = sprintCards.some((c) => Boolean(c.contentAdvisory?.required));
          if (!hasTraumaAdvisory) {
            timerId = setInterval(() => {
              if (secondsLeft > 0 && !finished) {
                secondsLeft -= 1;
              }
            }, 1000);
          }
        }
        loading = false;
      } catch (err) {
        if (!cancelled) {
          loadError =
            err instanceof Error
              ? err.message
              : tr('sangrahalaya.sprintError', 'Unable to start Restoration Sprint.');
          loading = false;
        }
      }
    })();

    return () => {
      cancelled = true;
      stopTimer();
    };
  });

  async function finalizeSprint(finalOutcomes: ChallengeOutcome[]) {
    stopTimer();
    finished = true;
    const profileId = settings.activeProfileId;
    const now = Date.now();

    try {
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const out = finalOutcomes[i];
        if (!card || !out) continue;
        const prev = await db.srs.get(srsKey(profileId, card.id));
        const quality: 0 | 3 | 5 = out.correct ? 5 : 3;
        await upsertSRSItem(
          computeSrsSchedule(prev, quality, profileId, card.id, card.chapterId, now),
        );
      }

      for (const plate of targetPlates) {
        await polishMuseumRelic(profileId, plate.id, now);
      }

      const correctCount = finalOutcomes.filter((o) => o.correct).length;
      const traumaMode = cards.some((c) => Boolean(c.contentAdvisory?.required));
      await awardLessonCompletion({
        profileId,
        xpEarned: traumaMode ? 0 : 30 + correctCount * 15,
        shieldsUsed: finalOutcomes.filter((o) => !o.correct).length,
        now,
      });

      if (settings.simulateDust) {
        settings.setSimulateDust(false);
      }

      playChime('polish');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('oi-stats-updated'));
      }
      onPolished();
    } catch {
      // Allow clean close even if storage fails.
    }
  }

  function handleCardComplete(outcome: ChallengeOutcome) {
    if (activeOutcome) return;
    activeOutcome = outcome;
    outcomes = [...outcomes, outcome];
    const traumaMode = cards.some((c) => Boolean(c.contentAdvisory?.required));
    if (outcome.correct) {
      playChime(traumaMode ? 'discover' : 'combo');
    } else {
      playChime(traumaMode ? 'tap' : 'error');
    }
  }

  function handleContinue() {
    activeOutcome = null;
    if (currentIndex + 1 >= cards.length) {
      void finalizeSprint(outcomes);
    } else {
      currentIndex += 1;
    }
  }

  const currentCard = $derived(cards[currentIndex] ?? null);
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if open}
  <div
    class="sprint-backdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="sprint-modal-title"
  >
    <div class="sprint-panel folio-card reveal-up">
      <div class="sprint-head">
        <div>
          <span class="brass-badge">
            {tr('sangrahalaya.sprintBadge', 'SM-2 Retrieval')} ·
            <span class="tabular-num">{targetPlates.length}</span>
            {tr('sangrahalaya.relicUnit', 'Relic(s)')}
          </span>
          <h2 id="sprint-modal-title">
            {isTraumaInformed
              ? tr('sangrahalaya.reflectiveTitle', 'Reflective Relic Restoration')
              : tr('sangrahalaya.sprintTitle', '60s Relic Restoration Sprint')}
          </h2>
        </div>

        <div class="sprint-hud">
          {#if isTraumaInformed}
            <span class="brass-badge" role="status">
              {tr('retention.reflectiveMode', 'Reflective Study · No Timer or Combo')}
            </span>
          {:else}
            <span class="brass-badge tabular-num" role="status" aria-label={`${secondsLeft} seconds pace cue`}>
              {secondsLeft}s
            </span>
          {/if}
          <button type="button" class="btn-secondary" onclick={onClose}>
            {tr('museum.closeBtn', 'Close')}
          </button>
        </div>
      </div>

      {#if loading}
        <p role="status">{tr('sangrahalaya.assemblingSprint', 'Assembling 3 rapid-fire SM-2 retrieval prompts…')}</p>
      {:else if loadError}
        <div class="advisory-banner" role="alert">{loadError}</div>
      {:else if finished}
        <div class="sprint-done">
          <span class="brass-badge">{t('sangrahalaya.restored', undefined, $i18n.dict)}</span>
          <h3>{tr('sangrahalaya.restoredHeading', 'Relics Polished to 100% Gleaming Gold')}</h3>
          <p>
            {tr(
              'sangrahalaya.restoredSummary',
              'You completed {correct} / {total} archival recalls and refreshed SM-2 intervals across {plates} museum specimen(s).',
              {
                correct: outcomes.filter((o) => o.correct).length,
                total: cards.length,
                plates: targetPlates.length,
              },
            )}
          </p>
          <button type="button" class="btn-primary" onclick={onClose}>
            {tr('sangrahalaya.returnBtn', 'Return to Sangrahalaya')}
          </button>
        </div>
      {:else if currentCard}
        {@const meta = GAME_REGISTRY[currentCard.type]}
        <div class="sprint-progress">
          <span class="tabular-num">
            {tr('sangrahalaya.challengeCounter', 'Challenge {current} of {total}', {
              current: currentIndex + 1,
              total: cards.length,
            })}
          </span>
          <span>{meta.label}</span>
        </div>

        {#key currentCard.id}
          {#await meta.loader()}
            <p role="status">{tr('sangrahalaya.loadingChallenge', 'Loading challenge…')}</p>
          {:then mod}
            {@const GameComponent = mod.default}
            <GameComponent
              card={currentCard}
              lens={settings.learningMode}
              onComplete={handleCardComplete}
            />
          {/await}
        {/key}
      {/if}
    </div>

    <Drawer
      open={Boolean(activeOutcome)}
      tone={activeOutcome?.correct ? 'correct' : 'shield'}
      role="status"
      ariaLabel={tr('sangrahalaya.feedbackAria', 'Restoration challenge feedback')}
      onClose={handleContinue}
    >
      {#if activeOutcome}
        <div class="drawer-copy">
          <div class="verdict-row">
            <span class="verdict-icon" class:is-shield={!activeOutcome.correct} aria-hidden="true">
              {activeOutcome.correct ? '✓' : '🛡'}
            </span>
            <strong class="verdict-title">
              {activeOutcome.correct
                ? tr('sangrahalaya.insightRestored', 'Aha! Relic Insight Restored')
                : tr('sangrahalaya.revisionShield', 'Revision Shield — Notice This')}
            </strong>
          </div>
          <p class="takeaway-text">{capWords(activeOutcome.takeaway, 35)}</p>
          {#if settings.learningMode === 'exam' && activeOutcome.examFact}
            <p class="exam-fact-body">{activeOutcome.examFact}</p>
          {/if}
        </div>
      {/if}

      {#snippet actions()}
        <button type="button" class="btn-primary" onclick={handleContinue}>
          {currentIndex + 1 >= cards.length
            ? tr('sangrahalaya.finishPolish', 'Finish & Polish →')
            : tr('sangrahalaya.continueBtn', 'Continue →')}
        </button>
      {/snippet}
    </Drawer>
  </div>
{/if}

<style>
  .tabular-num {
    font-variant-numeric: tabular-nums;
  }

  .sprint-backdrop {
    position: fixed;
    inset: 0;
    z-index: 180;
    background-color: rgba(11, 15, 20, 0.78);
    display: grid;
    place-items: center;
    padding: 0.75rem;
    overflow-y: auto;
  }

  .sprint-panel {
    width: min(760px, 100%);
    max-height: 90dvh;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0.95rem;
  }

  .sprint-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    padding-bottom: 0.55rem;
    border-bottom: 1px solid var(--border-manuscript);
  }

  .sprint-head h2 {
    margin: 0.3rem 0 0;
    font-size: 1.25rem;
  }

  .sprint-hud {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .sprint-progress {
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .sprint-done {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.65rem;
    padding: 0.75rem 0;
  }

  .sprint-done h3 {
    margin: 0;
    color: var(--accent-emerald);
  }

  .drawer-copy {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .verdict-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .verdict-icon {
    display: inline-grid;
    place-items: center;
    width: 1.65rem;
    height: 1.65rem;
    border-radius: 50%;
    font-weight: 800;
    background-color: var(--accent-emerald);
    color: #ffffff;
  }

  .verdict-icon.is-shield {
    background-color: var(--accent-terracotta);
  }

  .verdict-title {
    font-size: 1rem;
    color: var(--ink-primary);
  }

  .takeaway-text {
    margin: 0;
    font-size: 0.94rem;
  }

  .exam-fact-body {
    margin: 0;
    font-size: 0.86rem;
    color: var(--ink-secondary);
  }
</style>
