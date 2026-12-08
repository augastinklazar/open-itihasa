<script lang="ts">
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import Card from '../../ui/Card.svelte';
  import type { GameProps, StratigraphyDigPayload, StratigraphyLayer } from '../types';

  let { card, lens, onComplete }: GameProps<StratigraphyDigPayload> = $props();

  let tray = $state<StratigraphyLayer[]>([]);
  let slots = $state<(StratigraphyLayer | null)[]>([]);
  let selectedTrayId = $state<string | null>(null);
  let submitted = $state(false);
  let lastCardId = $state('');

  function shuffleDifferent(items: StratigraphyLayer[], seed: string): StratigraphyLayer[] {
    const arr = [...items];
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    for (let i = arr.length - 1; i > 0; i--) {
      h ^= i + 1;
      h = Math.imul(h, 16777619);
      const j = Math.abs(h) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.length > 1 && arr.every((ev, idx) => ev.id === items[idx].id)) {
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    }
    return arr;
  }

  $effect(() => {
    if (card.id !== lastCardId) {
      lastCardId = card.id;
      tray = shuffleDifferent(card.payload.events, card.id);
      slots = card.payload.events.map(() => null);
      selectedTrayId = null;
      submitted = false;
    }
  });

  const payload = $derived(card.payload);
  const romans = ['I', 'II', 'III', 'IV'];
  const displayIndices = $derived(
    payload.direction === 'oldest-first'
      ? payload.events.map((_, i) => payload.events.length - 1 - i)
      : payload.events.map((_, i) => i),
  );
  const allFilled = $derived(slots.length > 0 && slots.every(Boolean));

  function stratumLabel(slotIdx: number): string {
    const n = payload.events.length;
    if (payload.direction === 'oldest-first') {
      const rank = n - slotIdx;
      const role = slotIdx === 0 ? 'Oldest · Deepest' : slotIdx === n - 1 ? 'Youngest · Surface' : 'Middle Layer';
      return `Stratum ${romans[rank - 1] ?? rank} (${role})`;
    }
    const role = slotIdx === 0 ? 'Newest · Surface' : slotIdx === n - 1 ? 'Oldest · Deepest' : 'Middle Layer';
    return `Stratum ${romans[slotIdx] ?? slotIdx + 1} (${role})`;
  }

  function placeInSlot(slotIdx: number): void {
    if (submitted) return;
    if (selectedTrayId) {
      const picked = tray.find((t) => t.id === selectedTrayId);
      if (!picked) return;
      const prev = slots[slotIdx];
      slots = slots.map((s, i) => (i === slotIdx ? picked : s));
      tray = [...tray.filter((t) => t.id !== selectedTrayId), ...(prev ? [prev] : [])];
      selectedTrayId = null;
      playChime('tap', settings.sfxVolume);
      return;
    }
    const existing = slots[slotIdx];
    if (existing) {
      slots = slots.map((s, i) => (i === slotIdx ? null : s));
      tray = [...tray, existing];
      playChime('tap', settings.sfxVolume);
    }
  }

  function quickAssignFromTray(ev: StratigraphyLayer): void {
    if (submitted) return;
    const openIdx = slots.findIndex((s) => s === null);
    if (openIdx === -1) {
      selectedTrayId = selectedTrayId === ev.id ? null : ev.id;
      return;
    }
    slots = slots.map((s, i) => (i === openIdx ? ev : s));
    tray = tray.filter((t) => t.id !== ev.id);
    selectedTrayId = null;
    playChime('tap', settings.sfxVolume);
  }

  function moveVisual(slotIdx: number, deltaDisplay: -1 | 1): void {
    if (submitted) return;
    const pos = displayIndices.indexOf(slotIdx);
    const targetPos = pos + deltaDisplay;
    if (targetPos < 0 || targetPos >= displayIndices.length) return;
    const targetSlot = displayIndices[targetPos];
    const next = [...slots];
    [next[slotIdx], next[targetSlot]] = [next[targetSlot], next[slotIdx]];
    slots = next;
    playChime('tap', settings.sfxVolume);
  }

  function verifyExcavation(): void {
    if (submitted || !allFilled) return;
    submitted = true;
    const exactOrderMatch = slots.every((s, idx) => s?.id === payload.events[idx].id);
    playChime(exactOrderMatch ? 'corroborate' : 'error', settings.sfxVolume);
    onComplete({
      correct: exactOrderMatch,
      attempts: 1,
      selectedAnswer: slots.map((s) => s?.title ?? ''),
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: card.bigSixTag ?? 'continuity_change',
      journalNote: {
        title: 'Stratigraphy Sequence',
        body: payload.events.map((e) => `${e.yearLabel}: ${e.title}`).join(' -> '),
        entryType: 'source_note',
      },
    });
  }
</script>

<Card variant="folio" padding="md" class="sdg-shell">
  <div class="sdg-head">
    <span class="brass-badge">Stratigraphy Dig · {lens === 'exam' ? 'Exam' : 'Beginner'}</span>
    <span class="sdg-dir">{payload.direction === 'oldest-first' ? 'Deepest = Oldest' : 'Top = Newest'}</span>
  </div>
  <p class="sdg-prompt">{card.prompt}</p>

  <div class="sdg-stack" role="list" aria-label="Excavation soil strata">
    {#each displayIndices as slotIdx, visualPos (slotIdx)}
      {@const placed = slots[slotIdx]}
      <div class="sdg-layer sdg-depth-{visualPos}" role="listitem">
        <div class="sdg-layer-head">
          <span class="sdg-label">{stratumLabel(slotIdx)}</span>
          {#if placed && !submitted}
            <div class="sdg-move-btns">
              <button type="button" class="sdg-mini" disabled={visualPos === 0} aria-label="Move layer up" onclick={() => moveVisual(slotIdx, -1)}>↑</button>
              <button type="button" class="sdg-mini" disabled={visualPos === displayIndices.length - 1} aria-label="Move layer down" onclick={() => moveVisual(slotIdx, 1)}>↓</button>
            </div>
          {/if}
        </div>
        <button
          type="button"
          class="sdg-slot-btn"
          class:is-filled={Boolean(placed)}
          disabled={submitted}
          onclick={() => placeInSlot(slotIdx)}
        >
          {#if placed}
            <span class="sdg-ev-title">{placed.title}</span>
            <span class="sdg-ev-meta">{submitted ? placed.yearLabel : (placed.region ?? 'Tap to remove')}</span>
          {:else}
            <span class="sdg-empty">{selectedTrayId ? 'Tap to place selected find here' : 'Empty stratum'}</span>
          {/if}
        </button>
      </div>
    {/each}
  </div>

  {#if tray.length > 0}
    <div class="sdg-tray" role="group" aria-label="Excavation tray">
      {#each tray as ev (ev.id)}
        <button
          type="button"
          class="sdg-tray-chip"
          class:is-selected={selectedTrayId === ev.id}
          aria-pressed={selectedTrayId === ev.id}
          onclick={() => quickAssignFromTray(ev)}
        >
          <strong>{ev.title}</strong>
          {#if ev.region}<span>{ev.region}</span>{/if}
        </button>
      {/each}
    </div>
  {/if}

  <div class="sdg-actions">
    <Button variant="primary" fullWidth disabled={!allFilled || submitted} onclick={verifyExcavation}>
      Verify Excavation
    </Button>
  </div>
</Card>

<style>
  .sdg-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
  .sdg-dir { font-size: 0.8rem; font-weight: 700; color: var(--ink-muted); }
  .sdg-prompt { font-weight: 700; margin: 0.6rem 0; color: var(--ink-primary); }
  .sdg-stack { display: flex; flex-direction: column; gap: 0.45rem; }
  .sdg-layer { border-radius: var(--radius-sm); padding: 0.45rem 0.6rem; border: 1px solid var(--border-manuscript); background: var(--bg-folio); }
  .sdg-depth-1 { background: #eee1c6; }
  .sdg-depth-2 { background: #e6d5b4; }
  .sdg-depth-3 { background: #dcc69e; }
  :global([data-theme='high-contrast']) .sdg-layer { background: var(--bg-folio); }
  .sdg-layer-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
  .sdg-label { font-size: 0.76rem; font-weight: 700; color: var(--ink-secondary); text-transform: uppercase; letter-spacing: 0.03em; }
  .sdg-move-btns { display: flex; gap: 0.25rem; }
  .sdg-mini { min-width: 30px; min-height: 28px; border-radius: var(--radius-sm); border: 1px solid var(--border-brass); background: var(--bg-card); color: var(--ink-primary); font-weight: 800; cursor: pointer; transition: transform 150ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)); }
  .sdg-mini:active:not(:disabled) { transform: scale(0.94); }
  .sdg-mini:disabled { opacity: 0.4; cursor: not-allowed; }
  .sdg-slot-btn { width: 100%; min-width: 0; min-height: var(--touch-target); padding: 0.45rem 0.65rem; border-radius: var(--radius-sm); border: 1px dashed var(--border-brass); background: var(--bg-card); color: var(--ink-primary); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.35rem 0.5rem; text-align: start; cursor: pointer; transition: border-color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)); }
  .sdg-slot-btn:active:not(:disabled) { transform: scale(0.985); }
  .sdg-slot-btn.is-filled { border-style: solid; border-color: var(--brand-indigo); font-weight: 600; }
  .sdg-ev-title { min-width: 0; overflow-wrap: anywhere; }
  .sdg-ev-meta { font-size: 0.78rem; color: var(--ink-muted); font-variant-numeric: tabular-nums; }
  .sdg-empty { font-size: 0.84rem; color: var(--ink-muted); }
  .sdg-tray { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.75rem; }
  .sdg-tray-chip { min-height: var(--touch-target); max-width: 100%; padding: 0.45rem 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-brass); background: var(--bg-card); color: var(--ink-primary); display: flex; flex-direction: column; align-items: flex-start; text-align: start; cursor: pointer; font-size: 0.86rem; box-shadow: var(--shadow-tactile); transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .sdg-tray-chip:hover { border-color: var(--brand-indigo); transform: translateY(-1px); }
  .sdg-tray-chip:active { transform: scale(0.97); }
  .sdg-tray-chip span { font-size: 0.75rem; color: var(--ink-muted); }
  .sdg-tray-chip.is-selected { border-color: var(--accent-terracotta); box-shadow: 0 0 0 2px var(--accent-terracotta); }
  .sdg-actions { margin-top: 0.85rem; }
  @media (prefers-reduced-motion: reduce) {
    .sdg-mini, .sdg-slot-btn, .sdg-tray-chip { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .sdg-mini,
  :global([data-reduced-motion='true']) .sdg-slot-btn,
  :global([data-reduced-motion='true']) .sdg-tray-chip { transition-duration: 0.01ms !important; }
</style>
