<script lang="ts">
  import { capWords } from '../../core/content/lessonCompiler';
  import type { LensMode } from '../../core/content/schemas';
  import { i18n, t } from '../../core/media/i18n';
  import type { ChallengeOutcome } from '../../games/types';

  interface Props {
    outcome: ChallengeOutcome;
    lens: LensMode;
    isLastCard: boolean;
    onContinue: () => void;
  }

  let { outcome, lens, isLastCard, onContinue }: Props = $props();

  let examExpanded = $state(false);

  $effect(() => {
    void outcome;
    examExpanded = lens === 'exam';
  });

  const conciseTakeaway = $derived(capWords(outcome.takeaway, 35));
</script>

<aside
  class="feedback-drawer"
  class:is-correct={outcome.correct}
  class:is-shield={!outcome.correct}
  aria-live="polite"
  aria-label="Challenge outcome feedback"
>
  <div class="container-lab drawer-inner">
    <div class="drawer-copy">
      <div class="verdict-row">
        <span class="verdict-icon" aria-hidden="true">
          {outcome.correct ? '✓' : '🛡'}
        </span>
        <strong class="verdict-title">
          {outcome.correct
            ? 'Aha! Insight Unlocked'
            : 'Revision Shield Saved You — Notice This'}
        </strong>
        {#if outcome.bigSixTag}
          <span class="brass-badge">{t(`bigSix.${outcome.bigSixTag}`, undefined, $i18n.dict)}</span>
        {/if}
      </div>

      <p class="takeaway-text">{conciseTakeaway}</p>

      {#if outcome.examFact}
        <div class="exam-note-wrap">
          <button
            type="button"
            class="exam-pill-toggle"
            aria-expanded={examExpanded}
            onclick={() => {
              examExpanded = !examExpanded;
            }}
          >
            <span>Exam Note (NCERT / CUET)</span>
            <span aria-hidden="true">{examExpanded ? '▲' : '▼'}</span>
          </button>

          {#if examExpanded}
            <p class="exam-fact-body">{outcome.examFact}</p>
          {/if}
        </div>
      {/if}
    </div>

    <div class="drawer-action">
      <button type="button" class="btn-primary continue-btn" onclick={onContinue}>
        {isLastCard ? 'View Node Summary →' : `${t('lesson.continue', undefined, $i18n.dict)} →`}
      </button>
    </div>
  </div>
</aside>

<style>
  .drawer-inner {
    padding-block: 0.25rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .drawer-copy {
    flex: 1 1 320px;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .verdict-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .verdict-icon {
    display: inline-grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
    font-weight: 800;
    background-color: var(--accent-emerald);
    color: #ffffff;
  }

  .is-shield .verdict-icon {
    background-color: var(--accent-terracotta);
  }

  .verdict-title {
    font-size: 1.05rem;
    color: var(--ink-primary);
  }

  .takeaway-text {
    margin: 0;
    color: var(--ink-primary);
    font-size: 0.96rem;
    font-weight: 500;
  }

  .exam-note-wrap {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
  }

  .exam-pill-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--brand-indigo);
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    min-height: 34px;
  }

  .exam-fact-body {
    margin: 0;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    border-inline-start: 3px solid var(--brand-indigo);
    font-size: 0.86rem;
    color: var(--ink-secondary);
  }

  .drawer-action {
    flex-shrink: 0;
  }

  .continue-btn {
    min-width: 170px;
  }
</style>
