<script lang="ts">
  import type { QuickCheckBlock } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import Card from '../../ui/Card.svelte';

  interface Props {
    block: QuickCheckBlock;
    onAnswered?: (correct: boolean) => void;
  }

  let { block, onAnswered }: Props = $props();

  let selectedOption = $state<string | null>(null);

  $effect(() => {
    void block.id;
    selectedOption = null;
  });

  const isCorrect = $derived(selectedOption !== null && selectedOption === block.answer);

  function choose(option: string) {
    selectedOption = option;
    const correct = option === block.answer;
    playChime(correct ? 'discover' : 'tap', settings.sfxVolume);
    onAnswered?.(correct);
  }
</script>

<Card variant="folio" padding="md" class="quick-check-card">
  <div class="qc-head">
    <span class="brass-badge">{t('textbook.checkIn', undefined, $i18n.dict)}</span>
    <span class="qc-tone">No lives lost · instant check</span>
  </div>

  <p class="qc-question">{block.question}</p>

  <div class="qc-options" role="group" aria-label="Quick check options">
    {#each block.options as option, idx (option)}
      {@const picked = selectedOption === option}
      {@const rightAnswer = selectedOption !== null && option === block.answer}
      <button
        type="button"
        class="qc-option reveal-up"
        class:is-picked={picked}
        class:is-right={rightAnswer}
        style="--stagger-index: {idx};"
        aria-pressed={picked}
        onclick={() => choose(option)}
      >
        <span class="qc-marker" aria-hidden="true">
          {#if rightAnswer}✓{:else if picked}•{:else}○{/if}
        </span>
        <span>{option}</span>
      </button>
    {/each}
  </div>

  {#if selectedOption !== null}
    {#key selectedOption}
      <div class="qc-feedback reveal-up" class:is-match={isCorrect} role="status" aria-live="polite">
        <p class="qc-fb-text">
          {#if isCorrect}
            <span class="qc-burst-pill" aria-hidden="true">✓ Spot on</span>
          {/if}
          <strong>{isCorrect ? 'Nice catch!' : 'Good try — here is the key idea:'}</strong>
          {block.encouragingFeedback}
        </p>

        {#if !isCorrect}
          <p class="qc-answer-line">
            <strong>Key Answer:</strong> {block.answer}
          </p>
        {/if}

        {#if block.examPrecisionNote}
          {#if settings.learningMode === 'exam'}
            <p class="qc-exam-note">
              <strong>{t('textbook.examPrecisionNote', undefined, $i18n.dict)}:</strong>
              {block.examPrecisionNote}
            </p>
          {:else}
            <details class="qc-exam-details">
              <summary>{t('textbook.examPrecisionNote', undefined, $i18n.dict)}</summary>
              <p>{block.examPrecisionNote}</p>
            </details>
          {/if}
        {/if}
      </div>
    {/key}
  {/if}
</Card>

<style>
  .qc-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .qc-tone {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--ink-muted);
  }

  .qc-question {
    margin: 0 0 0.75rem;
    font-weight: 700;
    color: var(--ink-primary);
  }

  .qc-options {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .qc-option {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    width: 100%;
    min-width: 0;
    min-height: var(--touch-target);
    padding: 0.6rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    color: var(--ink-primary);
    font-family: inherit;
    font-size: 0.95rem;
    text-align: start;
    overflow-wrap: anywhere;
    cursor: pointer;
    transition: border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      box-shadow 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .qc-option:hover {
    border-color: var(--brand-indigo);
  }

  .qc-option:active {
    transform: scale(0.97);
  }

  .qc-option.is-picked {
    border-color: var(--accent-brass);
    background-color: var(--bg-elevated);
    font-weight: 600;
  }

  .qc-option.is-right {
    border-color: var(--accent-emerald);
    background-color: #eef7f2;
    box-shadow: 0 0 0 2px rgba(38, 89, 65, 0.14);
  }

  :global([data-theme='high-contrast']) .qc-option.is-right {
    background-color: var(--bg-elevated);
    box-shadow: 0 0 0 2px var(--accent-emerald);
  }

  .qc-marker {
    font-weight: 800;
    color: var(--brand-indigo);
    flex-shrink: 0;
  }

  .qc-option.is-right .qc-marker {
    color: var(--accent-emerald);
  }

  .qc-feedback {
    margin-top: 0.75rem;
    padding: 0.8rem 0.95rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    font-size: 0.92rem;
  }

  .qc-feedback.is-match {
    border-color: var(--accent-emerald);
    border-inline-start: 4px solid var(--accent-emerald);
    animation: qcCelebrationBurst 460ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)) both;
  }

  @keyframes qcCelebrationBurst {
    0% {
      box-shadow: 0 0 0 0 rgba(38, 89, 65, 0.42);
      transform: scale(0.985);
    }
    55% {
      box-shadow: 0 0 0 8px rgba(38, 89, 65, 0);
      transform: scale(1.005);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(38, 89, 65, 0);
      transform: scale(1);
    }
  }

  .qc-burst-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.08rem 0.48rem;
    margin-inline-end: 0.35rem;
    border-radius: 999px;
    background-color: var(--accent-emerald);
    color: #ffffff;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    vertical-align: middle;
  }

  :global([data-theme='high-contrast']) .qc-burst-pill {
    color: #0b0f14;
  }

  .qc-fb-text,
  .qc-answer-line,
  .qc-exam-note {
    margin: 0;
  }

  .qc-answer-line,
  .qc-exam-note {
    margin-top: 0.45rem;
    color: var(--ink-secondary);
  }

  .qc-exam-details {
    margin-top: 0.5rem;
    color: var(--ink-secondary);
  }

  .qc-exam-details summary {
    cursor: pointer;
    font-weight: 700;
    color: var(--brand-indigo);
  }

  .qc-exam-details p {
    margin: 0.35rem 0 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .qc-feedback.is-match {
      animation: none;
    }
  }

  :global([data-reduced-motion='true']) .qc-feedback.is-match {
    animation: none;
  }
</style>
