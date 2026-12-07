<script lang="ts">
  import { onDestroy } from 'svelte';
  import { capWords } from '../../core/curriculum/lessonCompiler';
  import {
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

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  onDestroy(() => {
    stopTimer();
  });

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
        const dueItems = await getDueSRSItems(profileId);
        const allUnits = buildPathUnits();
        const linkedIds = new Set(targetPlates.flatMap((p) => p.chapterIds));
        const prioritizedUnits = [
          ...allUnits.filter((u) => linkedIds.has(u.id)),
          ...allUnits.filter((u) => !linkedIds.has(u.id)),
        ].slice(0, 3);

        const candidates: RestorationCandidate[] = [];
        for (const unit of prioritizedUnits) {
          const [meta, retrieval] = await Promise.all([
            loadChapterMeta(unit.grade, unit.slug),
            loadChapterRetrievalCards(unit.grade, unit.slug),
          ]);
          for (const card of retrieval.cards) {
            candidates.push({ card, meta });
          }
        }

        if (cancelled) return;
        const sprintCards = buildRestorationSprint(dueItems, candidates, settings.learningMode);
        if (sprintCards.length === 0) {
          loadError = 'No retrieval challenges available for restoration sprint.';
        } else {
          cards = sprintCards;
          stopTimer();
          timerId = setInterval(() => {
            if (secondsLeft > 0 && !finished) {
              secondsLeft -= 1;
            }
          }, 1000);
        }
        loading = false;
      } catch (err) {
        if (!cancelled) {
          loadError = err instanceof Error ? err.message : 'Unable to start Restoration Sprint.';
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
      await awardLessonCompletion({
        profileId,
        xpEarned: 30 + correctCount * 15,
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
    playChime(outcome.correct ? 'combo' : 'error');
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

{#if open}
  <div
    class="sprint-backdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="sprint-modal-title"
  >
    <div class="sprint-panel folio-card">
      <div class="sprint-head">
        <div>
          <span class="brass-badge">SM-2 Retrieval · {targetPlates.length} Relic(s)</span>
          <h2 id="sprint-modal-title">60s Relic Restoration Sprint</h2>
        </div>

        <div class="sprint-hud">
          <span class="brass-badge" aria-label={`${secondsLeft} seconds pace cue`}>
            ⏳ {secondsLeft}s
          </span>
          <button type="button" class="btn-secondary" onclick={onClose}>Close</button>
        </div>
      </div>

      {#if loading}
        <p role="status">Assembling 3 rapid-fire SM-2 retrieval prompts...</p>
      {:else if loadError}
        <div class="advisory-banner" role="alert">{loadError}</div>
      {:else if finished}
        <div class="sprint-done">
          <span class="brass-badge">{t('sangrahalaya.restored', undefined, $i18n.dict)}</span>
          <h3>Relics Polished to 100% Gleaming Gold!</h3>
          <p>
            You completed {outcomes.filter((o) => o.correct).length} / {cards.length} archival recalls
            and refreshed SM-2 intervals across {targetPlates.length} museum specimen(s).
          </p>
          <button type="button" class="btn-primary" onclick={onClose}>
            Return to Sangrahalaya
          </button>
        </div>
      {:else if currentCard}
        {@const meta = GAME_REGISTRY[currentCard.type]}
        <div class="sprint-progress">
          <span>Challenge {currentIndex + 1} of {cards.length}</span>
          <span>{meta.label}</span>
        </div>

        {#key currentCard.id}
          {#await meta.loader()}
            <p role="status">Loading challenge...</p>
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
      ariaLabel="Restoration challenge feedback"
      onClose={handleContinue}
    >
      {#if activeOutcome}
        <div class="drawer-copy">
          <div class="verdict-row">
            <span class="verdict-icon" aria-hidden="true">
              {activeOutcome.correct ? '✓' : '🛡'}
            </span>
            <strong class="verdict-title">
              {activeOutcome.correct
                ? 'Aha! Relic Insight Restored'
                : 'Revision Shield — Notice This'}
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
          {currentIndex + 1 >= cards.length ? 'Finish & Polish →' : 'Continue →'}
        </button>
      {/snippet}
    </Drawer>
  </div>
{/if}

<style>
  .sprint-backdrop {
    position: fixed;
    inset: 0;
    z-index: 180;
    background-color: rgba(11, 15, 20, 0.76);
    display: grid;
    place-items: center;
    padding: 1rem;
    overflow-y: auto;
  }

  .sprint-panel {
    width: min(760px, 100%);
    max-height: 88dvh;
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
    padding-bottom: 0.5rem;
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
