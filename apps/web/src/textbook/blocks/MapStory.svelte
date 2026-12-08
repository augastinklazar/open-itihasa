<script lang="ts">
  import type {
    MapPoint,
    MapStoryBlock,
    MapStoryLayer,
    TradeRoute,
  } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import Card from '../../ui/Card.svelte';
  import TopoMapCanvas from '../../ui/TopoMapCanvas.svelte';

  interface Props {
    block: MapStoryBlock;
  }

  let { block }: Props = $props();

  let activeLayerId = $state<string | null>(null);
  let selectedPoint = $state<MapPoint | null>(null);
  let selectedRoute = $state<TradeRoute | null>(null);

  $effect(() => {
    void block.id;
    activeLayerId = block.layers[0]?.id ?? null;
    selectedPoint = block.points[0] ?? null;
    selectedRoute = null;
  });

  const activeLayer = $derived<MapStoryLayer | null>(
    block.layers.find((l) => l.id === activeLayerId) ?? block.layers[0] ?? null,
  );

  function pickLayer(layer: MapStoryLayer) {
    activeLayerId = layer.id;
    playChime('tap', settings.sfxVolume);
  }

  function handleSelectPoint(point: MapPoint) {
    selectedPoint = point;
    selectedRoute = null;
    playChime('discover', settings.sfxVolume);
  }

  function handleSelectRoute(route: TradeRoute) {
    selectedRoute = route;
    selectedPoint = null;
    playChime('discover', settings.sfxVolume);
  }
</script>

<Card variant="folio" padding="md" class="map-story-card">
  <div class="map-head">
    <span class="brass-badge">{t('textbook.layers', undefined, $i18n.dict)}</span>
    <h3 class="font-serif map-title">{block.title}</h3>
  </div>

  <p class="map-intro">{block.intro}</p>

  {#if block.layers.length > 0}
    <div class="layer-tabs" role="tablist" aria-label="Geography layers">
      {#each block.layers as layer (layer.id)}
        {@const active = activeLayer?.id === layer.id}
        <button
          type="button"
          role="tab"
          class="layer-btn"
          class:is-active={active}
          aria-selected={active}
          onclick={() => pickLayer(layer)}
        >
          {layer.label}
        </button>
      {/each}
    </div>
  {/if}

  {#if activeLayer}
    <p class="layer-caption" aria-live="polite">{activeLayer.caption}</p>
  {/if}

  <div class="map-canvas-wrap">
    <TopoMapCanvas
      basemap={block.basemap}
      points={block.points}
      routes={block.routes ?? []}
      selectedPointId={selectedPoint?.id ?? null}
      selectedRouteId={selectedRoute?.id ?? null}
      showRivers={activeLayer?.showRivers ?? false}
      showRelief={activeLayer?.showRelief ?? false}
      showRoutes={activeLayer?.showRoutes ?? false}
      showPoints={activeLayer?.showPoints ?? true}
      showSoiOverlay={activeLayer?.showSoiOverlay ?? false}
      ariaLabel={block.title}
      onSelectPoint={handleSelectPoint}
      onSelectRoute={handleSelectRoute}
    />
  </div>

  {#if block.points.length > 0}
    <div class="site-chips" role="group" aria-label="Historical sites on map">
      {#each block.points as pt, idx (pt.id)}
        <button
          type="button"
          class="site-chip reveal-up"
          class:is-active={selectedPoint?.id === pt.id}
          style="--stagger-index: {idx};"
          aria-pressed={selectedPoint?.id === pt.id}
          onclick={() => handleSelectPoint(pt)}
        >
          {pt.name}
        </button>
      {/each}
    </div>
  {/if}

  {#if selectedPoint}
    {#key selectedPoint.id}
      <div class="site-detail reveal-up" role="region" aria-live="polite" aria-label={selectedPoint.name}>
        <div class="site-detail-head">
          <strong>{selectedPoint.name}</strong>
          {#if selectedPoint.era}
            <span class="brass-badge">{selectedPoint.era}</span>
          {/if}
        </div>
        <p class="site-desc">{selectedPoint.description}</p>
        {#if selectedPoint.significance}
          <p class="site-sig"><strong>Why here:</strong> {selectedPoint.significance}</p>
        {/if}
        {#if settings.learningMode === 'exam' && selectedPoint.boardPrompt}
          <p class="site-board"><strong>CBSE Board Map Cue:</strong> {selectedPoint.boardPrompt}</p>
        {/if}
      </div>
    {/key}
  {:else if selectedRoute}
    {#key selectedRoute.id}
      <div class="site-detail reveal-up" role="region" aria-live="polite" aria-label={selectedRoute.name}>
        <div class="site-detail-head">
          <strong>{selectedRoute.name}</strong>
          {#if selectedRoute.era}
            <span class="brass-badge">{selectedRoute.era}</span>
          {/if}
        </div>
        <p class="site-desc">{selectedRoute.description}</p>
        {#if selectedRoute.commodities?.length}
          <p class="site-sig"><strong>Carried along route:</strong> {selectedRoute.commodities.join(', ')}</p>
        {/if}
      </div>
    {/key}
  {/if}
</Card>

<style>
  .map-head { display: flex; flex-direction: column; align-items: flex-start; gap: 0.3rem; margin-bottom: 0.4rem; }
  .map-title { margin: 0; font-size: 1.16rem; }
  .map-intro { margin: 0 0 0.65rem; font-size: 0.94rem; color: var(--ink-secondary); }
  .map-canvas-wrap { min-width: 0; max-width: 100%; overflow: hidden; border-radius: var(--radius-sm); }
  .layer-tabs { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.5rem; }
  .layer-btn {
    min-height: var(--touch-target); max-width: 100%; padding: 0.35rem 0.85rem; border-radius: 999px;
    border: 1px solid var(--border-brass); background-color: var(--bg-folio); color: var(--ink-primary);
    font-family: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer;
    transition: background-color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      border-color 180ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }
  .layer-btn:hover { border-color: var(--brand-indigo); }
  .layer-btn:active { transform: scale(0.97); }
  .layer-btn.is-active { background-color: var(--brand-indigo); border-color: var(--brand-indigo-deep); color: #ffffff; }
  :global([data-theme='high-contrast']) .layer-btn.is-active { color: #0b0f14; }
  .layer-caption {
    margin: 0 0 0.7rem; padding: 0.5rem 0.8rem; border-radius: var(--radius-sm);
    background-color: var(--bg-folio); border-inline-start: 3px solid var(--accent-brass);
    font-size: 0.92rem; color: var(--ink-primary);
  }
  .site-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.75rem; }
  .site-chip {
    min-height: 36px; max-width: 100%; padding: 0.25rem 0.7rem; border-radius: 999px; border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio); color: var(--ink-primary); font-size: 0.82rem; font-weight: 600; cursor: pointer;
    transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  .site-chip:hover { border-color: var(--brand-indigo); }
  .site-chip:active { transform: scale(0.97); }
  .site-chip.is-active { border-color: var(--brand-indigo); background-color: var(--bg-elevated); font-weight: 700; }
  .site-detail {
    margin-top: 0.65rem; padding: 0.8rem 0.95rem; border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass); border-inline-start: 4px solid var(--brand-indigo);
    background-color: var(--bg-elevated);
  }
  .site-detail-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; color: var(--brand-indigo); }
  .site-desc, .site-sig, .site-board { margin: 0; font-size: 0.92rem; color: var(--ink-primary); }
  .site-sig, .site-board { margin-top: 0.35rem; color: var(--ink-secondary); }
  @media (prefers-reduced-motion: reduce) {
    .layer-btn, .site-chip { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .layer-btn,
  :global([data-reduced-motion='true']) .site-chip { transition-duration: 0.01ms !important; }
</style>
