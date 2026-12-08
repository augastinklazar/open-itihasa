<script lang="ts">
  import { plateImageUrl } from '../../core/curriculum/loader';
  import type { ArtifactLensBlock, ArtifactLensPin } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Card from '../../ui/Card.svelte';

  interface Props {
    block: ArtifactLensBlock;
  }

  let { block }: Props = $props();

  let exploredIds = $state<Record<string, boolean>>({});
  let activePinId = $state<string | null>(null);
  let imgFailed = $state(false);

  $effect(() => {
    void block.id;
    exploredIds = {};
    activePinId = block.pins[0]?.id ?? null;
    imgFailed = false;
  });

  const exploredCount = $derived(block.pins.filter((p) => Boolean(exploredIds[p.id])).length);
  const activePin = $derived<ArtifactLensPin | null>(
    block.pins.find((p) => p.id === activePinId) ?? null,
  );
  const imgSrc = $derived(plateImageUrl(block.plateId));

  function selectPin(pin: ArtifactLensPin) {
    activePinId = pin.id;
    const isNew = !exploredIds[pin.id];
    if (isNew) {
      exploredIds = { ...exploredIds, [pin.id]: true };
      playChime('discover', settings.sfxVolume);
    } else {
      playChime('tap', settings.sfxVolume);
    }
  }
</script>

<Card variant="folio" padding="md" class="artifact-lens-card">
  <div class="lens-head">
    <div>
      <span class="brass-badge">Artifact Lens</span>
      <h3 class="font-serif lens-title">{block.title}</h3>
    </div>
    <span class="lens-status" aria-live="polite">
      {exploredCount} / {block.pins.length} details explored
    </span>
  </div>

  <p class="lens-intro">{block.intro}</p>

  <div class="lens-frame">
    {#if !imgFailed}
      <img
        src={imgSrc}
        alt={block.title}
        class="lens-img"
        width="800"
        height="560"
        draggable="false"
        onerror={() => { imgFailed = true; }}
      />
    {:else}
      <div class="lens-fallback">
        <p class="font-serif">{block.title}</p>
        <p>Archival plate ({block.plateId})</p>
      </div>
    {/if}

    <svg class="lens-overlay-svg" viewBox="0 0 800 560" aria-hidden="true">
      {#each block.pins as pin (pin.id)}
        {@const active = activePinId === pin.id}
        {@const seen = Boolean(exploredIds[pin.id])}
        <circle
          cx={pin.x}
          cy={pin.y}
          r={active ? 34 : 28}
          fill={active ? 'rgba(184, 74, 39, 0.2)' : seen ? 'rgba(38, 89, 65, 0.14)' : 'rgba(27, 54, 93, 0.12)'}
          stroke={active ? 'var(--accent-terracotta)' : seen ? 'var(--accent-emerald)' : 'var(--accent-brass)'}
          stroke-width={active ? 3 : 2}
          stroke-dasharray={seen ? 'none' : '5 4'}
        />
      {/each}
    </svg>

    {#each block.pins as pin, idx (pin.id)}
      {@const active = activePinId === pin.id}
      {@const seen = Boolean(exploredIds[pin.id])}
      <button
        type="button"
        class="lens-pin"
        class:is-active={active}
        class:is-seen={seen}
        style="left: {(pin.x / 800) * 100}%; top: {(pin.y / 560) * 100}%;"
        aria-label={`Detail ${idx + 1}: ${pin.label}${seen ? ' (explored)' : ''}`}
        aria-pressed={active}
        onclick={() => selectPin(pin)}
      >
        <span class="pin-beacon" aria-hidden="true"></span>
        <span class="pin-num">{idx + 1}</span>
      </button>
    {/each}
  </div>

  <div class="lens-pin-pills" role="group" aria-label="Artifact details">
    {#each block.pins as pin, idx (pin.id)}
      {@const active = activePinId === pin.id}
      {@const seen = Boolean(exploredIds[pin.id])}
      <button
        type="button"
        class="lens-pill reveal-up"
        class:is-active={active}
        class:is-seen={seen}
        style="--stagger-index: {idx};"
        aria-pressed={active}
        onclick={() => selectPin(pin)}
      >
        {idx + 1}. {pin.label}
      </button>
    {/each}
  </div>

  {#if activePin}
    {#key activePin.id}
      <div class="lens-callout reveal-up" role="region" aria-live="polite" aria-label={activePin.label}>
        <strong class="callout-label">{activePin.label}</strong>
        <p class="callout-insight">{activePin.insight}</p>
        {#if settings.learningMode === 'exam' && activePin.examNote}
          <p class="callout-exam"><strong>Exam Note:</strong> {activePin.examNote}</p>
        {/if}
      </div>
    {/key}
  {/if}
</Card>

<style>
  .lens-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.4rem; }
  .lens-title { margin: 0.3rem 0 0; font-size: 1.16rem; }
  .lens-status {
    padding: 0.22rem 0.65rem; border-radius: 999px; background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript); font-family: var(--font-mono); font-size: 0.78rem; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--brand-indigo);
  }
  .lens-intro { margin: 0 0 0.7rem; color: var(--ink-secondary); font-size: 0.95rem; }
  .lens-frame {
    position: relative; width: 100%; max-width: 100%; aspect-ratio: 800 / 560; border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass); background-color: var(--bg-folio); overflow: hidden;
  }
  .lens-img, .lens-overlay-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .lens-img { object-fit: cover; }
  .lens-overlay-svg { pointer-events: none; }
  .lens-fallback { display: grid; place-content: center; height: 100%; padding: 1rem; text-align: center; color: var(--ink-muted); }
  .lens-pin {
    position: absolute; display: inline-grid; place-items: center; transform: translate(-50%, -50%);
    min-width: 36px; min-height: 36px; padding: 0;
    border-radius: 999px; border: 2px solid #ffffff; background-color: var(--brand-indigo); color: #ffffff;
    font-family: var(--font-mono); font-size: 0.84rem; font-weight: 700; cursor: pointer;
    box-shadow: 0 2px 8px rgba(18, 37, 66, 0.35);
    transition: transform 220ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), background-color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      box-shadow 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  :global([data-theme='high-contrast']) .lens-pin {
    color: #0b0f14;
    border-color: #0b0f14;
  }
  .pin-num { position: relative; z-index: 1; }
  .pin-beacon {
    position: absolute; inset: -4px; border-radius: 999px;
    border: 2px solid var(--accent-brass); opacity: 0; pointer-events: none;
  }
  .lens-pin:not(.is-seen) .pin-beacon,
  .lens-pin.is-active .pin-beacon {
    animation: lensBeacon 2.2s var(--ease-out-quint) infinite;
  }
  .lens-pin.is-active .pin-beacon {
    border-color: var(--accent-terracotta);
  }
  @keyframes lensBeacon {
    0% { transform: scale(0.95); opacity: 0.72; }
    70%, 100% { transform: scale(1.65); opacity: 0; }
  }
  .lens-pin:hover {
    transform: translate(-50%, -50%) scale(1.08);
  }
  .lens-pin.is-seen { background-color: var(--accent-emerald); }
  .lens-pin.is-active { background-color: var(--accent-terracotta); transform: translate(-50%, -50%) scale(1.14); }
  .lens-pin:active { transform: translate(-50%, -50%) scale(0.95); }
  .lens-pin-pills { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.75rem; }
  .lens-pill {
    min-height: 36px; padding: 0.25rem 0.7rem; border-radius: 999px; border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio); color: var(--ink-primary); font-size: 0.82rem; font-weight: 600; cursor: pointer;
    transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  .lens-pill:hover { border-color: var(--brand-indigo); }
  .lens-pill:active { transform: scale(0.97); }
  .lens-pill.is-seen { border-color: var(--accent-emerald); }
  .lens-pill.is-active { border-color: var(--accent-terracotta); background-color: var(--bg-elevated); font-weight: 700; }
  .lens-callout {
    margin-top: 0.7rem; padding: 0.8rem 0.95rem; border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass); border-inline-start: 4px solid var(--accent-terracotta);
    background-color: var(--bg-elevated);
  }
  .callout-label { display: block; color: var(--brand-indigo); margin-bottom: 0.2rem; }
  .callout-insight, .callout-exam { margin: 0; font-size: 0.94rem; color: var(--ink-primary); }
  .callout-exam { margin-top: 0.4rem; padding-top: 0.4rem; border-top: 1px dashed var(--border-manuscript); color: var(--ink-secondary); font-size: 0.88rem; }

  @media (prefers-reduced-motion: reduce) {
    .pin-beacon { animation: none !important; opacity: 0; }
    .lens-pin, .lens-pill { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .pin-beacon { animation: none !important; opacity: 0; }
  :global([data-reduced-motion='true']) .lens-pin,
  :global([data-reduced-motion='true']) .lens-pill { transition-duration: 0.01ms !important; }
</style>
