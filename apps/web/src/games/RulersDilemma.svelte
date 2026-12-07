<script lang="ts">
  import { playChime } from '../core/media/audio';
  import { settings } from '../core/settings.svelte';
  import type { DilemmaEffects } from '../core/content/schemas';
  import type { GameComponentProps, RulersDilemmaPayload } from './types';

  let { card, lens, onComplete }: GameComponentProps<RulersDilemmaPayload> = $props();

  const initial = $derived<DilemmaEffects>(
    card.payload.initialMeters ?? { legitimacy: 60, treasury: 60, stability: 60 },
  );

  let meters = $state<DilemmaEffects>({ legitimacy: 60, treasury: 60, stability: 60 });
  let decided = $state<'left' | 'right' | null>(null);
  let hoveredSide = $state<'left' | 'right' | null>(null);

  // Pointer swipe state
  let dragging = $state(false);
  let startX = $state(0);
  let dragX = $state(0);

  $effect(() => {
    const base = card.payload.initialMeters ?? { legitimacy: 60, treasury: 60, stability: 60 };
    meters = { ...base };
    decided = null;
    hoveredSide = null;
    dragging = false;
    dragX = 0;
  });

  function clampMeter(val: number): number {
    return Math.max(0, Math.min(100, Math.round(val)));
  }

  const previewSide = $derived<'left' | 'right' | null>(
    decided ? null : dragX <= -36 ? 'left' : dragX >= 36 ? 'right' : hoveredSide,
  );

  const previewEffects = $derived<DilemmaEffects | null>(
    previewSide === 'left'
      ? card.payload.leftEffects
      : previewSide === 'right'
        ? card.payload.rightEffects
        : null,
  );

  const cardTilt = $derived(
    settings.reducedMotion ? 0 : Math.max(-12, Math.min(12, dragX * 0.08)),
  );
  const cardOffset = $derived(
    settings.reducedMotion ? 0 : Math.max(-130, Math.min(130, dragX)),
  );

  const METER_META: Array<{
    key: keyof DilemmaEffects;
    label: string;
    icon: string;
    barClass: string;
  }> = [
    { key: 'legitimacy', label: 'Legitimacy', icon: '⚖', barClass: 'meter-legitimacy' },
    { key: 'treasury', label: 'Treasury', icon: '🪙', barClass: 'meter-treasury' },
    { key: 'stability', label: 'Stability', icon: '🏛', barClass: 'meter-stability' },
  ];

  function commitChoice(choice: 'left' | 'right') {
    if (decided) return;
    decided = choice;
    dragging = false;
    dragX = 0;

    const effects = choice === 'left' ? card.payload.leftEffects : card.payload.rightEffects;
    const nextMeters: DilemmaEffects = {
      legitimacy: clampMeter(meters.legitimacy + effects.legitimacy),
      treasury: clampMeter(meters.treasury + effects.treasury),
      stability: clampMeter(meters.stability + effects.stability),
    };
    meters = nextMeters;

    const matchesHistory = choice === card.payload.historicalPath;
    const isCorrect = lens === 'exam' ? matchesHistory : true;
    playChime(isCorrect ? 'corroborate' : 'error');

    const chosenText = choice === 'left' ? card.payload.leftChoice : card.payload.rightChoice;
    const takeawayText =
      lens === 'explorer' && !matchesHistory
        ? `Alternative path chosen. ${card.takeaway}`
        : card.takeaway;

    const delay = settings.reducedMotion ? 40 : 380;
    window.setTimeout(() => {
      onComplete({
        correct: isCorrect,
        attempts: 1,
        selectedAnswer: {
          choice,
          text: chosenText,
          matchesHistoricalPath: matchesHistory,
        },
        takeaway: takeawayText,
        examFact: card.examFact,
        sourceRefId: card.sourceRefId,
        bigSixTag: card.bigSixTag ?? 'ethical_dimension',
        meterSnapshot: { ...nextMeters },
        journalNote: {
          title: `Chronicle: ${card.payload.roleTitle}`,
          body: `Decision: "${chosenText}" → Legitimacy ${nextMeters.legitimacy}, Treasury ${nextMeters.treasury}, Stability ${nextMeters.stability}.`,
          entryType: 'chronicle_decision',
        },
      });
    }, delay);
  }

  function onPointerDown(e: PointerEvent) {
    if (decided || e.button !== 0) return;
    dragging = true;
    startX = e.clientX;
    dragX = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e: PointerEvent) {
    if (!dragging || decided) return;
    dragX = e.clientX - startX;
  }

  function onPointerUp() {
    if (!dragging || decided) return;
    dragging = false;
    if (dragX <= -78) {
      commitChoice('left');
    } else if (dragX >= 78) {
      commitChoice('right');
    } else {
      dragX = 0;
    }
  }

  function onWindowKeydown(e: KeyboardEvent) {
    if (decided) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      commitChoice('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      commitChoice('right');
    }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<div class="dilemma-shell">
  {#if card.contentAdvisory?.required}
    <div class="advisory-banner dilemma-advisory" role="note">
      <strong>Historical Sensitivity Note:</strong>
      <span>{card.contentAdvisory.summary}</span>
    </div>
  {/if}

  <div class="meters-grid" aria-label="State stewardship meters">
    {#each METER_META as item (item.key)}
      {@const val = meters[item.key]}
      {@const delta = previewEffects ? previewEffects[item.key] : 0}
      <div class="meter-box">
        <div class="meter-head">
          <span class="meter-label">
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </span>
          <span class="meter-num">
            {val}
            {#if delta !== 0}
              <span class="meter-delta" class:is-pos={delta > 0} class:is-neg={delta < 0}>
                {delta > 0 ? `+${delta}` : delta}
              </span>
            {/if}
          </span>
        </div>
        <div
          class="meter-track"
          role="progressbar"
          aria-label="{item.label}: {val} out of 100"
          aria-valuenow={val}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div class="meter-fill {item.barClass}" style="width:{val}%"></div>
        </div>
      </div>
    {/each}
  </div>

  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="reigns-card folio-card"
    class:is-left={previewSide === 'left'}
    class:is-right={previewSide === 'right'}
    style="transform: translateX({cardOffset}px) rotate({cardTilt}deg);"
    role="region"
    aria-label="{card.payload.roleTitle}. Swipe left or right, or use ArrowLeft and ArrowRight keys."
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={onPointerUp}
    onpointercancel={onPointerUp}
  >
    <div class="card-top-row">
      <span class="brass-badge">{card.payload.roleTitle}</span>
      <span class="swipe-hint">Swipe or Arrow ← / →</span>
    </div>

    {#if previewSide}
      <div class="swipe-stamp" class:stamp-left={previewSide === 'left'} class:stamp-right={previewSide === 'right'}>
        {previewSide === 'left' ? `← ${card.payload.leftChoice}` : `${card.payload.rightChoice} →`}
      </div>
    {/if}

    <p class="scenario-text">{card.payload.scenario}</p>

    <div class="baseline-note">
      Starting balance: ⚖ {initial.legitimacy} · 🪙 {initial.treasury} · 🏛 {initial.stability}
    </div>
  </div>

  <div class="choice-row">
    <button
      type="button"
      class="btn-secondary choice-btn"
      disabled={decided !== null}
      onmouseenter={() => { hoveredSide = 'left'; }}
      onmouseleave={() => { if (hoveredSide === 'left') hoveredSide = null; }}
      onfocus={() => { hoveredSide = 'left'; }}
      onblur={() => { if (hoveredSide === 'left') hoveredSide = null; }}
      onclick={() => commitChoice('left')}
    >
      <span class="directional-arrow" aria-hidden="true">←</span>
      <span>{card.payload.leftChoice}</span>
    </button>

    <button
      type="button"
      class="btn-primary choice-btn"
      disabled={decided !== null}
      onmouseenter={() => { hoveredSide = 'right'; }}
      onmouseleave={() => { if (hoveredSide === 'right') hoveredSide = null; }}
      onfocus={() => { hoveredSide = 'right'; }}
      onblur={() => { if (hoveredSide === 'right') hoveredSide = null; }}
      onclick={() => commitChoice('right')}
    >
      <span>{card.payload.rightChoice}</span>
      <span class="directional-arrow" aria-hidden="true">→</span>
    </button>
  </div>
</div>

<style>
  .dilemma-shell {
    display: grid;
    gap: 1rem;
  }

  .dilemma-advisory {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    font-size: 0.9rem;
  }

  .meters-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.65rem;
  }

  @media (max-width: 560px) {
    .meters-grid {
      grid-template-columns: 1fr;
    }
  }

  .meter-box {
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-md);
    padding: 0.55rem 0.7rem;
  }

  .meter-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.35rem;
    margin-bottom: 0.35rem;
    font-size: 0.84rem;
    font-weight: 700;
  }

  .meter-label {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    color: var(--ink-primary);
  }

  .meter-num {
    font-variant-numeric: tabular-nums;
    color: var(--ink-secondary);
  }

  .meter-delta {
    margin-inline-start: 0.25rem;
    font-weight: 800;
  }

  .meter-delta.is-pos {
    color: var(--accent-emerald);
  }

  .meter-delta.is-neg {
    color: var(--accent-terracotta-ink);
  }

  .meter-track {
    height: 10px;
    border-radius: 999px;
    background: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    overflow: hidden;
  }

  .meter-fill {
    height: 100%;
    transition: width 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .meter-legitimacy {
    background: var(--brand-indigo);
  }

  .meter-treasury {
    background: var(--accent-brass);
  }

  .meter-stability {
    background: var(--accent-emerald);
  }

  .reigns-card {
    position: relative;
    display: grid;
    gap: 0.85rem;
    padding: 1.35rem;
    cursor: grab;
    touch-action: pan-y;
    user-select: none;
    transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 150ms ease;
  }

  .reigns-card:active {
    cursor: grabbing;
  }

  .reigns-card.is-left {
    border-color: var(--accent-terracotta);
  }

  .reigns-card.is-right {
    border-color: var(--brand-indigo);
  }

  .card-top-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .swipe-hint {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--ink-muted);
  }

  .swipe-stamp {
    position: absolute;
    inset-block-start: 0.85rem;
    inset-inline: 1.25rem;
    z-index: 2;
    pointer-events: none;
    padding: 0.4rem 0.75rem;
    border-radius: var(--radius-sm);
    font-size: 0.86rem;
    font-weight: 800;
    border: 2px solid currentColor;
    box-shadow: var(--shadow-card);
  }

  .stamp-left {
    color: var(--accent-terracotta-ink);
    background: var(--bg-elevated);
  }

  .stamp-right {
    color: var(--brand-indigo);
    background: var(--bg-elevated);
  }

  .scenario-text {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.15rem;
    line-height: 1.5;
    color: var(--ink-primary);
  }

  .baseline-note {
    font-size: 0.78rem;
    color: var(--ink-muted);
  }

  .choice-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  @media (max-width: 560px) {
    .choice-row {
      grid-template-columns: 1fr;
    }
  }

  .choice-btn {
    justify-content: space-between;
    text-align: start;
    padding-block: 0.7rem;
  }
</style>
