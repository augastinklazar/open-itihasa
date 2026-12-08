<script lang="ts">
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import Card from '../../ui/Card.svelte';
  import type { DominoChainPayload, GameProps } from '../types';

  let { card, lens, onComplete }: GameProps<DominoChainPayload> = $props();

  const SLOT_LABELS = ['Cause', 'Catalyst', 'Consequence'] as const;

  let slots = $state<(string | null)[]>([null, null, null]);
  let tray = $state<string[]>([]);
  let activeSlot = $state<number>(0);
  let submitted = $state(false);
  let lastCardId = $state('');

  $effect(() => {
    if (card.id !== lastCardId) {
      lastCardId = card.id;
      slots = [null, null, null];
      tray = [...card.payload.tiles];
      activeSlot = 0;
      submitted = false;
    }
  });

  const payload = $derived(card.payload);
  const allFilled = $derived(slots.every(Boolean));

  function nextOpenSlot(fromSlots: (string | null)[]): number {
    const idx = fromSlots.findIndex((s) => s === null);
    return idx === -1 ? 0 : idx;
  }

  function pickTrayTile(tile: string): void {
    if (submitted) return;
    const targetIdx = slots[activeSlot] === null ? activeSlot : nextOpenSlot(slots);
    const displaced = slots[targetIdx];
    const nextSlots = slots.map((s, i) => (i === targetIdx ? tile : s));
    slots = nextSlots;
    tray = [...tray.filter((t) => t !== tile), ...(displaced ? [displaced] : [])];
    activeSlot = nextOpenSlot(nextSlots);
    playChime('tap', settings.sfxVolume);
  }

  function handleSlotClick(idx: number): void {
    if (submitted) return;
    const current = slots[idx];
    if (current) {
      slots = slots.map((s, i) => (i === idx ? null : s));
      tray = [...tray, current];
      activeSlot = idx;
      playChime('tap', settings.sfxVolume);
    } else {
      activeSlot = idx;
    }
  }

  function moveSlot(idx: number, delta: -1 | 1): void {
    if (submitted) return;
    const target = idx + delta;
    if (target < 0 || target > 2) return;
    const next = [...slots];
    [next[idx], next[target]] = [next[target], next[idx]];
    slots = next;
    playChime('tap', settings.sfxVolume);
  }

  function snapChain(): void {
    if (submitted || !allFilled) return;
    submitted = true;
    const expected = [payload.cause, payload.catalyst, payload.consequence];
    const correct = slots.every((val, i) => val === expected[i]);
    playChime(correct ? 'corroborate' : 'error', settings.sfxVolume);
    onComplete({
      correct,
      attempts: 1,
      selectedAnswer: [...slots],
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: card.bigSixTag ?? 'cause_consequence',
      journalNote: {
        title: payload.title,
        body: expected.join(' -> '),
        entryType: 'source_note',
      },
    });
  }
</script>

<Card variant="folio" padding="md" class="dom-shell">
  <div class="dom-head">
    <span class="brass-badge">Domino Chain · {lens === 'exam' ? 'Exam' : 'Beginner'}</span>
    <span class="dom-title">{payload.title}</span>
  </div>
  <p class="dom-prompt">{card.prompt}</p>

  <div class="dom-chain" role="list" aria-label="Causal chain slots">
    {#each SLOT_LABELS as label, idx (label)}
      {@const val = slots[idx]}
      <div class="dom-slot-wrap" role="listitem">
        <div class="dom-slot-top">
          <span class="dom-slot-label">{idx + 1}. {label}</span>
          {#if val && !submitted}
            <div class="dom-moves">
              <button type="button" class="dom-mini" disabled={idx === 0} aria-label={`Move ${label} up`} onclick={() => moveSlot(idx, -1)}>↑</button>
              <button type="button" class="dom-mini" disabled={idx === 2} aria-label={`Move ${label} down`} onclick={() => moveSlot(idx, 1)}>↓</button>
            </div>
          {/if}
        </div>
        <button
          type="button"
          class="dom-slot"
          class:is-target={!val && activeSlot === idx}
          class:is-filled={Boolean(val)}
          disabled={submitted}
          onclick={() => handleSlotClick(idx)}
        >
          {val ?? `Tap a tile for ${label}`}
        </button>
      </div>
      {#if idx < 2}
        <div class="dom-arrow" aria-hidden="true">↓</div>
      {/if}
    {/each}
  </div>

  {#if tray.length > 0}
    <div class="dom-tray" role="group" aria-label="Available domino tiles">
      {#each tray as tile (tile)}
        <button type="button" class="dom-tile" disabled={submitted} onclick={() => pickTrayTile(tile)}>
          {tile}
        </button>
      {/each}
    </div>
  {/if}

  <div class="dom-actions">
    <Button variant="primary" fullWidth disabled={!allFilled || submitted} onclick={snapChain}>
      Snap Causal Chain
    </Button>
  </div>
</Card>

<style>
  .dom-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
  .dom-title { font-size: 0.84rem; font-weight: 700; color: var(--ink-muted); }
  .dom-prompt { font-weight: 700; margin: 0.6rem 0; color: var(--ink-primary); }
  .dom-chain { display: flex; flex-direction: column; gap: 0.25rem; }
  .dom-slot-wrap { padding: 0.45rem 0.6rem; border-radius: var(--radius-sm); background: var(--bg-folio); border: 1px solid var(--border-manuscript); }
  .dom-slot-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
  .dom-slot-label { font-size: 0.78rem; font-weight: 800; color: var(--accent-brass-ink); text-transform: uppercase; letter-spacing: 0.04em; }
  .dom-moves { display: flex; gap: 0.25rem; }
  .dom-mini { min-width: 30px; min-height: 28px; border-radius: var(--radius-sm); border: 1px solid var(--border-brass); background: var(--bg-card); color: var(--ink-primary); font-weight: 800; cursor: pointer; transition: transform 150ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)); }
  .dom-mini:active:not(:disabled) { transform: scale(0.94); }
  .dom-mini:disabled { opacity: 0.4; cursor: not-allowed; }
  .dom-slot { width: 100%; min-width: 0; min-height: var(--touch-target); padding: 0.45rem 0.7rem; border-radius: var(--radius-sm); border: 1px dashed var(--border-brass); background: var(--bg-card); color: var(--ink-muted); text-align: start; cursor: pointer; font-size: 0.9rem; transition: border-color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)); }
  .dom-slot:active:not(:disabled) { transform: scale(0.985); }
  .dom-slot.is-target { border-color: var(--accent-terracotta); box-shadow: 0 0 0 2px rgba(184, 74, 39, 0.2); }
  .dom-slot.is-filled { border-style: solid; border-color: var(--brand-indigo); color: var(--ink-primary); font-weight: 600; }
  .dom-arrow { text-align: center; font-weight: 900; color: var(--accent-brass-ink); line-height: 1; }
  .dom-tray { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.75rem; }
  .dom-tile { min-height: var(--touch-target); max-width: 100%; padding: 0.45rem 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-brass); background: var(--bg-card); color: var(--ink-primary); font-size: 0.88rem; font-weight: 600; text-align: start; cursor: pointer; box-shadow: var(--shadow-tactile); transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .dom-tile:hover:not(:disabled) { border-color: var(--brand-indigo); transform: translateY(-1px); }
  .dom-tile:active:not(:disabled) { transform: scale(0.97) translateY(1px); box-shadow: none; }
  .dom-actions { margin-top: 0.85rem; }
  @media (prefers-reduced-motion: reduce) {
    .dom-mini, .dom-slot, .dom-tile { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .dom-mini,
  :global([data-reduced-motion='true']) .dom-slot,
  :global([data-reduced-motion='true']) .dom-tile { transition-duration: 0.01ms !important; }
</style>
