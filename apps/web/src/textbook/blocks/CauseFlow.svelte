<script lang="ts">
  import type { CauseFlowBlock } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import Card from '../../ui/Card.svelte';

  interface Props {
    block: CauseFlowBlock;
  }

  let { block }: Props = $props();

  let revealedCount = $state(1);

  $effect(() => {
    void block.id;
    revealedCount = 1;
  });

  const totalSteps = $derived(block.steps.length);
  const allRevealed = $derived(revealedCount >= totalSteps);

  function revealNext() {
    if (allRevealed) return;
    revealedCount = Math.min(totalSteps, revealedCount + 1);
    playChime(revealedCount >= totalSteps ? 'discover' : 'tap', settings.sfxVolume);
  }

  function revealAll() {
    if (allRevealed) return;
    revealedCount = totalSteps;
    playChime('discover', settings.sfxVolume);
  }

  function stageTone(stage: 'Cause' | 'Turning Point' | 'Outcome'): string {
    if (stage === 'Cause') return 'is-cause';
    if (stage === 'Turning Point') return 'is-turning';
    return 'is-outcome';
  }
</script>

<Card variant="folio" padding="md" class="cause-flow-card">
  <div class="cause-head">
    <span class="brass-badge">Cause &amp; Effect</span>
    <span class="cause-count">{Math.min(revealedCount, totalSteps)} / {totalSteps} steps</span>
  </div>

  <h3 class="font-serif cause-title">{block.title}</h3>

  <ol class="cause-list">
    {#each block.steps.slice(0, revealedCount) as step, idx (`${block.id}-${idx}`)}
      <li class="cause-step {stageTone(step.stage)}">
        <div class="step-meta">
          <span class="step-num">{idx + 1}</span>
          <span class="step-stage">{step.stage}</span>
        </div>
        <div class="step-content">
          <strong class="step-label">{step.label}</strong>
          <p class="step-detail">{step.detail}</p>
        </div>
      </li>
    {/each}
  </ol>

  {#if !allRevealed}
    <div class="cause-actions">
      <Button variant="primary" size="sm" onclick={revealNext}>
        Reveal Next Step <span class="directional-arrow" aria-hidden="true">→</span>
      </Button>
      <Button variant="ghost" size="sm" onclick={revealAll}>
        Reveal All
      </Button>
    </div>
  {/if}
</Card>

<style>
  .cause-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.45rem;
  }

  .cause-count {
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--ink-muted);
  }

  .cause-title {
    margin: 0 0 0.8rem;
    font-size: 1.15rem;
  }

  .cause-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .cause-step {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    border-inline-start: 4px solid var(--accent-brass);
    background-color: var(--bg-folio);
  }

  .cause-step.is-turning {
    border-inline-start-color: var(--accent-terracotta);
  }

  .cause-step.is-outcome {
    border-inline-start-color: var(--accent-emerald);
  }

  .step-meta {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .step-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 999px;
    background-color: var(--brand-indigo);
    color: #ffffff;
    font-size: 0.78rem;
    font-weight: 800;
  }

  :global([data-theme='high-contrast']) .step-num {
    color: #0b0f14;
  }

  .step-stage {
    font-size: 0.78rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--ink-secondary);
  }

  .step-label {
    display: block;
    color: var(--ink-primary);
    margin-bottom: 0.15rem;
  }

  .step-detail {
    margin: 0;
    font-size: 0.95rem;
    color: var(--ink-secondary);
  }

  .cause-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.85rem;
  }
</style>
