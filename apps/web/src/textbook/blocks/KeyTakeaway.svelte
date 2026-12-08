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

  <ol class="takeaway-bullets">
    {#each block.bullets as bullet, idx (`${block.id}-${idx}`)}
      <li class="takeaway-item reveal-up" style="--stagger-index: {idx};">
        <span class="takeaway-num" aria-hidden="true">{String(idx + 1).padStart(2, '0')}</span>
        <span class="takeaway-text">{bullet}</span>
      </li>
    {/each}
  </ol>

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
        <span class="exam-toggle-icon" aria-hidden="true">{examExpanded ? '−' : '+'}</span>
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
    margin-bottom: 0.75rem;
    padding-bottom: 0.55rem;
    border-bottom: 1px solid var(--border-manuscript);
  }

  .takeaway-title {
    margin: 0;
    font-size: 1.24rem;
  }

  .takeaway-bullets {
    list-style: none;
    margin: 0 0 0.95rem;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    color: var(--ink-primary);
  }

  .takeaway-item {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.65rem;
    align-items: baseline;
    padding-bottom: 0.45rem;
    border-bottom: 1px dashed var(--border-manuscript);
  }

  .takeaway-item:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }

  .takeaway-num {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--accent-terracotta-ink);
    letter-spacing: 0.04em;
  }

  .takeaway-text {
    line-height: 1.58;
  }

  .exam-note-box {
    border: 1px solid var(--border-brass);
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
    padding: 0.55rem 0.9rem;
    border: 0;
    background: transparent;
    color: var(--brand-indigo);
    font-family: inherit;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
    text-align: start;
    transition: background-color 150ms var(--ease-out-quint), transform 140ms var(--ease-out-quint);
  }

  .exam-toggle:hover {
    background-color: rgba(158, 120, 35, 0.08);
  }

  .exam-toggle:active {
    transform: scale(0.97);
  }

  .exam-toggle-icon {
    font-family: var(--font-mono);
    font-size: 1rem;
    font-weight: 700;
  }

  .exam-note-body {
    margin: 0;
    padding: 0 0.9rem 0.85rem;
    font-size: 0.9rem;
    line-height: 1.55;
    color: var(--ink-secondary);
    animation: examReveal 240ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)) both;
  }

  @keyframes examReveal {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .exam-note-body {
      animation: none;
    }
  }

  :global([data-reduced-motion='true']) .exam-note-body {
    animation: none;
  }
</style>
