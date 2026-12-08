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
      {@const hasNextUnlocked = idx < revealedCount - 1}
      {@const tone = stageTone(step.stage)}
      <li class="cause-step {tone} reveal-up" style="--stagger-index: 0;">
        <div class="step-rail" aria-hidden="true">
          <span class="step-num {tone}">{idx + 1}</span>
          {#if hasNextUnlocked}
            <svg class="rail-connector {tone}" viewBox="0 0 4 40" preserveAspectRatio="none">
              <line x1="2" y1="0" x2="2" y2="40" pathLength="1" class="rail-line" />
            </svg>
          {/if}
        </div>
        <div class="step-card {tone}">
          <div class="step-meta">
            <span class="step-stage">{step.stage}</span>
          </div>
          <div class="step-content">
            <strong class="step-label">{step.label}</strong>
            <p class="step-detail">{step.detail}</p>
          </div>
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
    font-family: var(--font-mono);
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--ink-muted);
  }

  .cause-title {
    margin: 0 0 0.85rem;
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
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr);
    gap: 0.65rem;
    align-items: stretch;
  }

  .step-rail {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-top: 0.25rem;
  }

  .step-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: 999px;
    background-color: var(--brand-indigo);
    color: #ffffff;
    font-family: var(--font-mono);
    font-size: 0.76rem;
    font-weight: 700;
    flex-shrink: 0;
    box-shadow: 0 0 0 3px var(--bg-card);
  }

  .step-num.is-turning {
    background-color: var(--accent-terracotta-ink);
  }

  .step-num.is-outcome {
    background-color: var(--accent-emerald);
  }

  :global([data-theme='high-contrast']) .step-num {
    color: #0b0f14;
  }

  .rail-connector {
    width: 4px;
    flex: 1;
    min-height: 22px;
    margin-top: 0.2rem;
    overflow: visible;
  }

  .rail-line {
    stroke: var(--border-brass);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: causeLineDraw 440ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)) forwards;
  }

  .rail-connector.is-turning .rail-line {
    stroke: var(--accent-terracotta);
  }

  .rail-connector.is-outcome .rail-line {
    stroke: var(--accent-emerald);
  }

  @keyframes causeLineDraw {
    to {
      stroke-dashoffset: 0;
    }
  }

  .step-card {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    border-inline-start: 4px solid var(--accent-brass);
    background-color: var(--bg-folio);
    transition: border-color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      transform 220ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .step-card.is-turning {
    border-inline-start-color: var(--accent-terracotta);
  }

  .step-card.is-outcome {
    border-inline-start-color: var(--accent-emerald);
  }

  .step-meta {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .step-stage {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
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

  @media (prefers-reduced-motion: reduce) {
    .rail-line {
      animation: none;
      stroke-dashoffset: 0;
    }
  }

  :global([data-reduced-motion='true']) .rail-line {
    animation: none;
    stroke-dashoffset: 0;
  }
</style>
