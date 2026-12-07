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
    {#each block.options as option (option)}
      {@const picked = selectedOption === option}
      {@const rightAnswer = selectedOption !== null && option === block.answer}
      <button
        type="button"
        class="qc-option"
        class:is-picked={picked}
        class:is-right={rightAnswer}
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
    <div class="qc-feedback" class:is-match={isCorrect} role="status" aria-live="polite">
      <p class="qc-fb-text">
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
    font-size: 0.8rem;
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
    min-height: var(--touch-target);
    padding: 0.6rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    color: var(--ink-primary);
    font-family: inherit;
    font-size: 0.95rem;
    text-align: start;
    cursor: pointer;
    transition: border-color var(--transition-fast), background-color var(--transition-fast);
  }

  .qc-option:hover {
    border-color: var(--brand-indigo);
  }

  .qc-option.is-picked {
    border-color: var(--accent-brass);
    background-color: var(--bg-elevated);
    font-weight: 600;
  }

  .qc-option.is-right {
    border-color: var(--accent-emerald);
    background-color: #eef7f2;
  }

  :global([data-theme='high-contrast']) .qc-option.is-right {
    background-color: var(--bg-elevated);
  }

  .qc-marker {
    font-weight: 800;
    color: var(--brand-indigo);
    flex-shrink: 0;
  }

  .qc-feedback {
    margin-top: 0.75rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    font-size: 0.92rem;
  }

  .qc-feedback.is-match {
    border-color: var(--accent-emerald);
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
</style>
