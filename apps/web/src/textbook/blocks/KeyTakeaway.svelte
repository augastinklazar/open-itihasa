<script lang="ts">
  import type { KeyTakeawayBlock } from '../../core/curriculum/schemas';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import Card from '../../ui/Card.svelte';

  interface Props {
    block: KeyTakeawayBlock;
  }

  let { block }: Props = $props();

  let examExpanded = $state(settings.learningMode === 'exam');

  $effect(() => {
    void block.id;
    examExpanded = settings.learningMode === 'exam';
  });
</script>

<Card variant="elevated" padding="md" class="takeaway-card">
  <div class="takeaway-head">
    <span class="brass-badge">{t('textbook.takeaway', undefined, $i18n.dict)}</span>
    <h2 class="font-serif takeaway-title">What Actually Matters</h2>
  </div>

  <ul class="takeaway-bullets">
    {#each block.bullets as bullet, idx (`${block.id}-${idx}`)}
      <li>{bullet}</li>
    {/each}
  </ul>

  {#if block.examPrecisionNote}
    <div class="exam-note-box">
      <button
        type="button"
        class="exam-toggle"
        aria-expanded={examExpanded}
        onclick={() => {
          examExpanded = !examExpanded;
        }}
      >
        <span>NCERT / CUET Exam Precision Note</span>
        <span aria-hidden="true">{examExpanded ? '−' : '+'}</span>
      </button>

      {#if examExpanded}
        <p class="exam-note-body">{block.examPrecisionNote}</p>
      {/if}
    </div>
  {/if}
</Card>

<style>
  .takeaway-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem;
    margin-bottom: 0.7rem;
  }

  .takeaway-title {
    margin: 0;
    font-size: 1.2rem;
  }

  .takeaway-bullets {
    margin: 0 0 0.85rem;
    padding-inline-start: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    color: var(--ink-primary);
  }

  .exam-note-box {
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    overflow: hidden;
  }

  .exam-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: var(--touch-target);
    padding: 0.55rem 0.85rem;
    border: 0;
    background: transparent;
    color: var(--brand-indigo);
    font-family: inherit;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
    text-align: start;
  }

  .exam-note-body {
    margin: 0;
    padding: 0 0.85rem 0.75rem;
    font-size: 0.9rem;
    color: var(--ink-secondary);
  }
</style>
