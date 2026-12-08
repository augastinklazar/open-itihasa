<script lang="ts">
  import { playChime } from '../../core/media/audio';
  import type { GameProps, MeanwhileWorldPayload } from '../types';

  let { card, lens, onComplete }: GameProps<MeanwhileWorldPayload> = $props();

  let selected = $state<string | null>(null);
  let submitted = $state(false);
  let lastCardId = $state('');

  $effect(() => {
    if (card.id !== lastCardId) {
      lastCardId = card.id;
      selected = null;
      submitted = false;
    }
  });

  function choose(option: string): void {
    if (submitted) return;
    selected = option;
    playChime('tap');
  }

  function lockParallel(): void {
    if (!selected || submitted) return;
    submitted = true;
    const isCorrect = selected === card.payload.contemporaryMatch;
    playChime(isCorrect ? 'corroborate' : 'error');

    onComplete({
      correct: isCorrect,
      attempts: 1,
      selectedAnswer: selected,
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: card.bigSixTag ?? 'continuity_change',
    });
  }
</script>

<div class="meanwhile-shell">
  <div class="dual-tracks">
    <div class="track-card folio-card anchor-track">
      <div class="track-header">
        <span class="brass-badge">{card.payload.anchorYearLabel}</span>
        <span class="region-pill">{card.payload.anchorRegion}</span>
      </div>
      <div class="anchor-pillar">
        <span class="pillar-node" aria-hidden="true"></span>
        <div>
          <p class="track-kicker">Anchor Event</p>
          <h3 class="anchor-title">{card.payload.anchorTitle}</h3>
        </div>
      </div>
      {#if lens === 'exam'}
        <p class="lens-cue">CUET/UPSC Synchronization: match the exact contemporary development.</p>
      {/if}
    </div>

    <div class="track-card folio-card world-track">
      <div class="track-header">
        <span class="brass-badge">Meanwhile Elsewhere</span>
        <span class="region-pill">{card.payload.anchorYearLabel}</span>
      </div>

      <div class="world-options" role="radiogroup" aria-label="Contemporary world events">
        {#each card.payload.options as option, idx (option)}
          {@const isSelected = selected === option}
          <button
            type="button"
            role="radio"
            aria-checked={isSelected}
            class="world-opt"
            class:is-selected={isSelected}
            disabled={submitted}
            onclick={() => choose(option)}
          >
            <span class="opt-marker" aria-hidden="true">{String.fromCharCode(65 + idx)}</span>
            <span>{option}</span>
          </button>
        {/each}
      </div>
    </div>
  </div>

  <div class="submit-row">
    <button
      type="button"
      class="btn-primary"
      disabled={!selected || submitted}
      onclick={lockParallel}
    >
      Lock Parallel Timeline
    </button>
  </div>
</div>

<style>
  .meanwhile-shell { display: grid; gap: 1rem; min-width: 0; }
  .dual-tracks { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 0.9rem; }
  @media (max-width: 700px) { .dual-tracks { grid-template-columns: 1fr; } }
  .track-card { display: grid; gap: 0.75rem; align-content: start; min-width: 0; }
  .world-track { border-inline-start-color: var(--brand-indigo); }
  .track-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.4rem; }
  .region-pill { font-size: 0.8rem; font-weight: 700; color: var(--ink-muted); }
  .anchor-pillar { display: flex; gap: 0.75rem; align-items: flex-start; padding: 0.5rem 0.25rem; }
  .pillar-node { width: 14px; height: 14px; margin-top: 0.35rem; border-radius: 999px; background: var(--accent-brass); box-shadow: 0 0 0 4px rgba(158, 123, 47, 0.22); flex-shrink: 0; }
  .track-kicker { margin: 0 0 0.2rem; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; color: var(--ink-muted); }
  .anchor-title { margin: 0; font-size: 1.08rem; color: var(--ink-primary); }
  .lens-cue { margin: 0; font-size: 0.82rem; color: var(--brand-indigo); font-weight: 600; }
  .world-options { display: grid; gap: 0.55rem; }
  .world-opt { display: flex; align-items: center; gap: 0.7rem; width: 100%; min-width: 0; min-height: var(--touch-target); padding: 0.65rem 0.85rem; border-radius: var(--radius-md); border: 1px solid var(--border-manuscript); background: var(--bg-folio); color: var(--ink-primary); text-align: start; font-size: 0.93rem; font-weight: 600; cursor: pointer; transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .world-opt:hover:not(:disabled) { border-color: var(--brand-indigo); transform: translateY(-1px); }
  .world-opt:active:not(:disabled) { transform: scale(0.985); }
  .world-opt.is-selected { background: var(--bg-card); border: 2px solid var(--brand-indigo); box-shadow: 0 2px 0 var(--brand-indigo-deep); }
  .opt-marker { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; flex-shrink: 0; border-radius: var(--radius-sm); background: var(--bg-card); border: 1px solid var(--border-brass); font-size: 0.8rem; font-weight: 800; color: var(--brand-indigo); }
  .submit-row { display: flex; justify-content: flex-end; }
  @media (prefers-reduced-motion: reduce) {
    .world-opt { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .world-opt { transition-duration: 0.01ms !important; }
</style>
