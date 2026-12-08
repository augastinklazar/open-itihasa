<script lang="ts">
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Card from '../../ui/Card.svelte';
  import type { GameProps, TimeGlitchPayload, TimeGlitchSegment } from '../types';

  let { card, lens, onComplete }: GameProps<TimeGlitchPayload> = $props();

  let attempts = $state(0);
  let wrongIds = $state<Record<string, boolean>>({});
  let selectedId = $state<string | null>(null);
  let resolved = $state(false);
  let hintMsg = $state<string | null>(null);
  let lastCardId = $state('');

  $effect(() => {
    if (card.id !== lastCardId) {
      lastCardId = card.id;
      attempts = 0;
      wrongIds = {};
      selectedId = null;
      resolved = false;
      hintMsg = null;
    }
  });

  const payload = $derived(card.payload);

  function emitGlitchOutcome(correct: boolean, selectedAnswer: string): void {
    onComplete({
      correct,
      attempts,
      selectedAnswer,
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: card.bigSixTag ?? 'evidence',
      journalNote: {
        title: `Time Glitch: ${payload.eraLabel ?? 'Chronology'}`,
        body: `${payload.glitchToken} -> ${payload.correction}`,
        entryType: 'source_note',
      },
    });
  }

  function pickSegment(seg: TimeGlitchSegment): void {
    if (resolved) return;
    attempts += 1;
    selectedId = seg.id;

    if (seg.isGlitch) {
      resolved = true;
      hintMsg = null;
      playChime('corroborate', settings.sfxVolume);
      emitGlitchOutcome(true, seg.text);
      return;
    }

    wrongIds = { ...wrongIds, [seg.id]: true };
    playChime('error', settings.sfxVolume);

    if (lens !== 'exam' && attempts < 2) {
      hintMsg = 'That phrase fits the period. Spot the out-of-place detail.';
      return;
    }

    resolved = true;
    hintMsg = null;
    emitGlitchOutcome(false, seg.text);
  }
</script>

<Card variant="folio" padding="md" class="tg-shell">
  <div class="tg-head">
    <span class="brass-badge">
      {payload.eraLabel ?? 'Chronology Check'} · {lens === 'exam' ? 'Exam' : 'Beginner'}
    </span>
    <span class="tg-attempts">Attempts: {attempts}</span>
  </div>

  <p class="tg-prompt">{card.prompt}</p>

  <div class="tg-proclamation" role="group" aria-label="Historical statement phrases">
    <div class="tg-seal" aria-hidden="true">❖ ARCHIVAL EDICT ❖</div>
    <div class="tg-segments">
      {#each payload.segments as seg (seg.id)}
        {@const isWrong = Boolean(wrongIds[seg.id])}
        {@const showGlitch = resolved && seg.isGlitch}
        <button
          type="button"
          class="tg-chip"
          class:is-wrong={isWrong}
          class:is-glitch={showGlitch}
          class:is-selected={selectedId === seg.id}
          disabled={resolved || isWrong}
          aria-pressed={selectedId === seg.id}
          onclick={() => pickSegment(seg)}
        >
          {seg.text}
        </button>
      {/each}
    </div>
  </div>

  {#if hintMsg}
    <p class="tg-hint" role="status">{hintMsg}</p>
  {/if}

  {#if resolved}
    <div class="tg-correction" role="status" aria-live="polite">
      <span class="tg-tag">Glitch: {payload.glitchToken}</span>
      <p class="tg-fix">{payload.correction}</p>
    </div>
  {/if}
</Card>

<style>
  .tg-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
  .tg-attempts { font-size: 0.82rem; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--ink-muted); }
  .tg-prompt { font-weight: 700; margin: 0.65rem 0; color: var(--ink-primary); }
  .tg-proclamation { padding: 1rem; border-radius: var(--radius-md); background: var(--bg-folio); border: 2px solid var(--border-brass); box-shadow: inset 0 0 0 1px var(--border-manuscript); }
  .tg-seal { text-align: center; font-family: var(--font-serif); font-size: 0.78rem; letter-spacing: 0.12em; color: var(--accent-brass-ink); margin-bottom: 0.65rem; }
  .tg-segments { display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center; }
  .tg-chip { min-height: var(--touch-target); max-width: 100%; padding: 0.4rem 0.7rem; border-radius: var(--radius-sm); border: 1px solid var(--border-manuscript); background: var(--bg-card); color: var(--ink-primary); font-family: var(--font-serif); font-size: 0.98rem; line-height: 1.35; text-align: start; cursor: pointer; transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .tg-chip:hover:not(:disabled) { border-color: var(--brand-indigo); transform: translateY(-1px); }
  .tg-chip:active:not(:disabled) { transform: scale(0.97); }
  .tg-chip.is-wrong { opacity: 0.62; text-decoration: line-through; border-color: var(--border-manuscript); cursor: not-allowed; }
  .tg-chip.is-glitch { background: var(--accent-terracotta); color: #ffffff; border-color: var(--accent-terracotta-ink); font-weight: 700; box-shadow: 0 0 0 2px var(--accent-brass); transform: scale(1.03); }
  :global([data-theme='high-contrast']) .tg-chip.is-glitch { color: #0b0f14; }
  .tg-hint { margin: 0.65rem 0 0; font-size: 0.88rem; font-weight: 600; color: var(--accent-terracotta-ink); }
  .tg-correction { margin-top: 0.75rem; padding: 0.7rem 0.9rem; border-radius: var(--radius-sm); background: var(--bg-elevated); border: 1px solid var(--accent-brass); border-inline-start: 4px solid var(--accent-terracotta); animation: tgReveal 240ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)) both; }
  @keyframes tgReveal { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  .tg-tag { display: inline-block; font-size: 0.78rem; font-weight: 800; color: var(--accent-terracotta-ink); text-transform: uppercase; }
  .tg-fix { margin: 0.25rem 0 0; font-size: 0.9rem; color: var(--ink-primary); }
  @media (prefers-reduced-motion: reduce) {
    .tg-correction { animation: none; }
    .tg-chip { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .tg-correction { animation: none; }
  :global([data-reduced-motion='true']) .tg-chip { transition-duration: 0.01ms !important; }
</style>
