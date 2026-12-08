<script lang="ts">
  import { plateImageUrl } from '../../core/curriculum/loader';
  import type { SourceHotspot } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import Card from '../../ui/Card.svelte';
  import type { ArtifactXRayPayload, GameProps } from '../types';

  let { card, lens, onComplete }: GameProps<ArtifactXRayPayload> = $props();

  let discoveredIds = $state<Record<string, boolean>>({});
  let activeHotspotId = $state<string | null>(null);
  let zoom = $state<1 | 1.5>(1);
  let selectedOption = $state<string | null>(null);
  let attempts = $state(0);
  let feedbackHint = $state<string | null>(null);
  let submitted = $state(false);
  let lastCardId = $state('');

  $effect(() => {
    if (card.id === lastCardId) return;
    lastCardId = card.id;
    discoveredIds = {};
    activeHotspotId = null;
    zoom = 1;
    selectedOption = null;
    attempts = 0;
    feedbackHint = null;
    submitted = false;
  });

  const payload = $derived(card.payload);
  const imageSrc = $derived(payload.imageUrl ?? (payload.plateId ? plateImageUrl(payload.plateId) : ''));
  const requiredCount = $derived(Math.min(payload.hotspots.length, Math.max(1, payload.requiredHotspots || 1)));
  const discoveredCount = $derived(payload.hotspots.filter((h) => Boolean(discoveredIds[h.id])).length);
  const readyForCheck = $derived(discoveredCount >= requiredCount);
  const activeHotspot = $derived<SourceHotspot | null>(payload.hotspots.find((h) => h.id === activeHotspotId) ?? null);

  function inspectHotspot(hs: SourceHotspot): void {
    activeHotspotId = hs.id;
    if (!discoveredIds[hs.id]) {
      discoveredIds = { ...discoveredIds, [hs.id]: true };
      playChime('discover', settings.sfxVolume);
    } else {
      playChime('tap', settings.sfxVolume);
    }
  }

  function finishOutcome(correct: boolean, selectedAnswer: unknown): void {
    if (submitted) return;
    submitted = true;
    const noteBody = activeHotspot ? `${activeHotspot.label}: ${activeHotspot.detail}` : payload.excerpt;
    onComplete({
      correct,
      attempts: Math.max(1, attempts),
      selectedAnswer,
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId ?? payload.sourceId,
      bigSixTag: card.bigSixTag ?? activeHotspot?.bigSix ?? 'evidence',
      journalNote: { title: payload.title, body: noteBody, entryType: 'source_note' },
    });
  }

  function handleOptionPick(option: string): void {
    if (submitted || !payload.inspectionQuestion) return;
    selectedOption = option;
    attempts += 1;
    if (option === payload.inspectionQuestion.answer) {
      playChime('corroborate', settings.sfxVolume);
      finishOutcome(true, option);
      return;
    }
    playChime('error', settings.sfxVolume);
    if (lens === 'exam' || attempts >= 2) {
      finishOutcome(false, option);
    } else {
      feedbackHint = 'Re-read the hotspot clue and try once more.';
    }
  }

  function confirmInsight(): void {
    if (submitted || !readyForCheck) return;
    attempts = Math.max(1, attempts);
    playChime('corroborate', settings.sfxVolume);
    finishOutcome(true, Object.keys(discoveredIds));
  }
</script>

<Card variant="folio" padding="md" class="xray-shell">
  <div class="xray-head">
    <div>
      <span class="brass-badge">{lens === 'exam' ? 'Primary Source · Exam' : 'Artifact X-Ray'}</span>
      <h3 class="font-serif xray-title">{payload.title}</h3>
      <p class="xray-meta">{payload.dateLabel} · {payload.origin}</p>
    </div>
    <div class="xray-controls">
      <span class="xray-counter" aria-live="polite">{discoveredCount}/{requiredCount} clues</span>
      <Button
        variant="secondary"
        size="sm"
        ariaPressed={zoom === 1.5}
        ariaLabel={zoom === 1 ? 'Zoom in 1.5x' : 'Reset zoom to 1x'}
        onclick={() => {
          zoom = zoom === 1 ? 1.5 : 1;
          playChime('tap', settings.sfxVolume);
        }}
      >
        {zoom === 1 ? '1.5x Zoom' : '1x Fit'}
      </Button>
    </div>
  </div>

  <p class="xray-prompt">{card.prompt}</p>

  <div class="xray-viewport">
    <div class="xray-canvas" style="width: {zoom * 100}%;">
      {#if imageSrc}
        <img src={imageSrc} alt={payload.title} class="xray-img" draggable="false" />
      {:else}
        <div class="xray-fallback">
          <p class="font-serif">{payload.title}</p>
          <p>{payload.excerpt}</p>
        </div>
      {/if}

      <svg class="xray-svg" viewBox="0 0 800 560" aria-hidden="true">
        {#each payload.hotspots as hs (hs.id)}
          {@const seen = Boolean(discoveredIds[hs.id])}
          {@const active = activeHotspotId === hs.id}
          <circle
            cx={hs.x} cy={hs.y} r={hs.radius ?? 42}
            class="xray-ring" class:is-pulse={!seen && !settings.reducedMotion}
            fill={active ? 'rgba(184, 74, 39, 0.2)' : seen ? 'rgba(38, 89, 65, 0.14)' : 'rgba(27, 54, 93, 0.1)'}
            stroke={active ? 'var(--accent-terracotta)' : seen ? 'var(--accent-emerald)' : 'var(--accent-brass)'}
            stroke-width={active ? 3.5 : 2.2} stroke-dasharray={seen ? 'none' : '6 4'}
          />
        {/each}
      </svg>

      {#each payload.hotspots as hs, idx (hs.id)}
        {@const seen = Boolean(discoveredIds[hs.id])}
        {@const active = activeHotspotId === hs.id}
        <button
          type="button"
          class="xray-pin"
          class:is-seen={seen}
          class:is-active={active}
          style="left: {(hs.x / 800) * 100}%; top: {(hs.y / 560) * 100}%;"
          aria-label={`Hotspot ${idx + 1}: ${hs.label}${seen ? ' (inspected)' : ''}`}
          aria-pressed={active}
          onclick={() => inspectHotspot(hs)}
        >
          {seen ? '✓' : idx + 1}
        </button>
      {/each}
    </div>
  </div>

  {#if activeHotspot}
    <div class="xray-callout" aria-live="polite">
      <strong class="xray-callout-title">{activeHotspot.label}</strong>
      <p class="xray-callout-detail">{activeHotspot.detail}</p>
      {#if activeHotspot.clue}
        <p class="xray-callout-clue">Clue: {activeHotspot.clue}</p>
      {/if}
    </div>
  {:else}
    <p class="xray-hint">Tap or Tab + Enter on {requiredCount} markers to inspect evidence.</p>
  {/if}

  {#if readyForCheck}
    <div class="xray-check">
      {#if payload.inspectionQuestion}
        <p class="xray-question">{payload.inspectionQuestion.prompt}</p>
        {#if feedbackHint}
          <p class="xray-feedback" role="status">{feedbackHint}</p>
        {/if}
        <div class="xray-options">
          {#each payload.inspectionQuestion.options as opt (opt)}
            <Button
              variant={selectedOption === opt ? 'accent' : 'secondary'}
              size="sm"
              disabled={submitted}
              ariaPressed={selectedOption === opt}
              onclick={() => handleOptionPick(opt)}
            >
              {opt}
            </Button>
          {/each}
        </div>
      {:else}
        <Button variant="primary" fullWidth disabled={submitted} onclick={confirmInsight}>
          Confirm Primary Insight
        </Button>
      {/if}
    </div>
  {/if}
</Card>

<style>
  .xray-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; flex-wrap: wrap; }
  .xray-title { font-size: 1.05rem; margin: 0.35rem 0 0.1rem; }
  .xray-meta { font-size: 0.82rem; color: var(--ink-muted); margin: 0; }
  .xray-controls { display: flex; align-items: center; gap: 0.5rem; }
  .xray-counter { font-size: 0.85rem; font-weight: 700; color: var(--brand-indigo); }
  .xray-prompt { font-weight: 600; margin: 0.65rem 0; color: var(--ink-primary); }
  .xray-viewport { position: relative; overflow: auto; border: 1px solid var(--border-manuscript); border-radius: var(--radius-md); background: var(--bg-folio); }
  .xray-canvas { position: relative; aspect-ratio: 800 / 560; transition: width 280ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)); }
  .xray-img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .xray-fallback { padding: 1.5rem; text-align: center; }
  .xray-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .xray-ring.is-pulse { animation: xrayPulse 2.2s ease-in-out infinite; transform-origin: center; }
  @keyframes xrayPulse { 0%, 100% { opacity: 0.75; } 50% { opacity: 1; } }
  .xray-pin { position: absolute; transform: translate(-50%, -50%); min-width: 36px; min-height: 36px; border-radius: 999px; border: 2px solid var(--bg-elevated); background: var(--brand-indigo); color: #ffffff; font-weight: 800; font-size: 0.85rem; font-variant-numeric: tabular-nums; cursor: pointer; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25); transition: transform 220ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), background-color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .xray-pin:hover { transform: translate(-50%, -50%) scale(1.08); }
  .xray-pin:active { transform: translate(-50%, -50%) scale(0.95); }
  :global([data-theme='high-contrast']) .xray-pin { color: #0b0f14; }
  .xray-pin.is-seen { background: var(--accent-emerald); }
  .xray-pin.is-active { background: var(--accent-terracotta); transform: translate(-50%, -50%) scale(1.12); }
  .xray-callout { margin-top: 0.75rem; padding: 0.7rem 0.9rem; border-radius: var(--radius-sm); background: var(--bg-folio); border-inline-start: 4px solid var(--accent-terracotta); animation: chipIn 240ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)); }
  @keyframes chipIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
  @media (prefers-reduced-motion: reduce) {
    .xray-ring.is-pulse, .xray-callout { animation: none !important; }
    .xray-canvas, .xray-pin { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .xray-ring.is-pulse,
  :global([data-reduced-motion='true']) .xray-callout { animation: none !important; }
  :global([data-reduced-motion='true']) .xray-canvas,
  :global([data-reduced-motion='true']) .xray-pin { transition-duration: 0.01ms !important; }
  .xray-callout-title { display: block; font-size: 0.92rem; color: var(--ink-primary); }
  .xray-callout-detail { margin: 0.2rem 0 0; font-size: 0.88rem; color: var(--ink-secondary); }
  .xray-callout-clue { margin: 0.3rem 0 0; font-size: 0.82rem; font-weight: 600; color: var(--accent-brass-ink); }
  .xray-hint { margin: 0.65rem 0 0; font-size: 0.85rem; color: var(--ink-muted); }
  .xray-check { margin-top: 0.85rem; padding-top: 0.75rem; border-top: 1px dashed var(--border-manuscript); }
  .xray-question { font-weight: 700; margin: 0 0 0.5rem; }
  .xray-feedback { margin: 0 0 0.5rem; font-size: 0.85rem; font-weight: 600; color: var(--accent-terracotta-ink); }
  .xray-options { display: flex; flex-wrap: wrap; gap: 0.5rem; }
</style>
