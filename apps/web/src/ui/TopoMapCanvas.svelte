<script lang="ts">
  import { loadTopoJson } from '../core/curriculum/loader';
  import type { MapPoint, MapPointCategory, TradeRoute } from '../core/curriculum/schemas';
  import { settings } from '../core/settings.svelte';

  interface HeatRingSpec {
    lon: number;
    lat: number;
    radiusKm?: number;
    label?: string;
  }

  interface GuessPinSpec {
    lon: number;
    lat: number;
    verdict?: 'exact' | 'close' | 'far';
  }

  interface Props {
    basemap: 'india-soi-verified' | 'india-physical-relief' | 'world-trade-routes';
    points?: MapPoint[];
    routes?: TradeRoute[];
    activeRouteIds?: string[];
    selectedPointId?: string | null;
    selectedRouteId?: string | null;
    showRivers?: boolean;
    showRelief?: boolean;
    showRoutes?: boolean;
    showPoints?: boolean;
    showSoiOverlay?: boolean;
    showLabels?: boolean;
    hidePointLabels?: boolean;
    solvedPointIds?: string[];
    heatRing?: HeatRingSpec | null;
    reticleMode?: boolean;
    reticleCoords?: [number, number] | null;
    guessPin?: GuessPinSpec | null;
    ariaLabel?: string;
    onSelectPoint?: (point: MapPoint) => void;
    onSelectRoute?: (route: TradeRoute) => void;
    onMapClick?: (lon: number, lat: number) => void;
  }

  let {
    basemap,
    points = [],
    routes = [],
    activeRouteIds,
    selectedPointId = null,
    selectedRouteId = null,
    showRivers = true,
    showRelief = true,
    showRoutes = true,
    showPoints = true,
    showSoiOverlay = false,
    showLabels = true,
    hidePointLabels = false,
    solvedPointIds = [],
    heatRing = null,
    reticleMode = false,
    reticleCoords = null,
    guessPin = null,
    ariaLabel = 'Interactive historical cartography canvas',
    onSelectPoint,
    onSelectRoute,
    onMapClick,
  }: Props = $props();

  type D3GeoMod = typeof import('d3-geo');
  type TopoClientMod = typeof import('topojson-client');

  const SVG_W = 800;
  const SVG_H = 520;
  const FIT_EXTENT: [[number, number], [number, number]] = [[24, 20], [776, 500]];

  let d3GeoMod = $state<D3GeoMod | null>(null);
  let topoMod = $state<TopoClientMod | null>(null);
  let primaryTopo = $state<unknown>(null);
  let soiOverlayTopo = $state<unknown>(null);
  let reliefOverlayTopo = $state<unknown>(null);
  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let zoom = $state(1);
  let panX = $state(0);
  let panY = $state(0);
  let dragging = $state(false);
  let dragMoved = $state(false);
  let dragStart = $state<{ x: number; y: number; panX: number; panY: number } | null>(null);
  let svgEl = $state<SVGSVGElement | null>(null);

  function normalizeTopo(raw: unknown): Record<string, unknown> {
    const clone = JSON.parse(JSON.stringify(raw)) as {
      objects?: Record<string, { geometries?: Array<{ type?: string; arcs?: unknown }> }>;
    };
    for (const obj of Object.values(clone.objects ?? {})) {
      for (const geom of obj?.geometries ?? []) {
        if (geom.type === 'LineString' && typeof geom.arcs === 'number') geom.arcs = [geom.arcs];
      }
    }
    return clone as Record<string, unknown>;
  }

  $effect(() => {
    const target = basemap;
    let cancelled = false;
    loading = true;
    loadError = null;
    Promise.all([import('d3-geo'), import('topojson-client'), loadTopoJson(target)])
      .then(([d3Geo, topojson, rawTopo]) => {
        if (cancelled) return;
        d3GeoMod = d3Geo;
        topoMod = topojson;
        primaryTopo = normalizeTopo(rawTopo);
        loading = false;
      })
      .catch((err) => {
        if (!cancelled) {
          loadError = err instanceof Error ? err.message : 'Unable to load map.';
          loading = false;
        }
      });
    return () => { cancelled = true; };
  });

  $effect(() => {
    if (!showSoiOverlay || soiOverlayTopo || basemap === 'india-soi-verified') return;
    loadTopoJson('india-soi-verified').then((raw) => { soiOverlayTopo = normalizeTopo(raw); }).catch(() => {});
  });

  $effect(() => {
    if ((!showRivers && !showRelief) || reliefOverlayTopo || basemap !== 'india-soi-verified') return;
    loadTopoJson('india-physical-relief').then((raw) => { reliefOverlayTopo = normalizeTopo(raw); }).catch(() => {});
  });

  const projection = $derived.by(() => {
    if (!d3GeoMod || !topoMod || !primaryTopo) return null;
    const topo = primaryTopo as Parameters<TopoClientMod['feature']>[0] & {
      objects: Record<string, Parameters<TopoClientMod['feature']>[1]>;
    };
    if (basemap === 'world-trade-routes') {
      return d3GeoMod.geoNaturalEarth1().fitExtent(FIT_EXTENT, topoMod.feature(topo, topo.objects.land) as never);
    }
    const fitObj = basemap === 'india-soi-verified' ? topo.objects.india_boundary : topo.objects.subcontinent;
    return d3GeoMod.geoMercator().fitExtent(FIT_EXTENT, topoMod.feature(topo, fitObj) as never);
  });

  const pathGen = $derived(d3GeoMod && projection ? d3GeoMod.geoPath(projection) : null);

  function extractFeatures(topoUnknown: unknown, key: string) {
    if (!topoMod || !topoUnknown || !pathGen) return [];
    const topo = topoUnknown as Parameters<TopoClientMod['feature']>[0] & {
      objects: Record<string, Parameters<TopoClientMod['feature']>[1]>;
    };
    const obj = topo.objects[key];
    if (!obj) return [];
    const fc = topoMod.feature(topo, obj) as unknown as {
      features?: Array<{ id?: string | number; properties?: Record<string, unknown> }>;
    };
    return (fc.features ?? []).flatMap((f, i) => {
      const d = pathGen(f as never);
      return d ? [{ id: String(f.properties?.id ?? f.id ?? `${key}-${i}`), name: String(f.properties?.name ?? key), path: d }] : [];
    });
  }

  const graticulePath = $derived(d3GeoMod && pathGen ? (pathGen(d3GeoMod.geoGraticule10() as never) ?? '') : '');
  const landShapes = $derived(
    extractFeatures(primaryTopo, basemap === 'india-soi-verified' ? 'india_boundary' : basemap === 'india-physical-relief' ? 'subcontinent' : 'land'),
  );
  const stateShapes = $derived(basemap === 'india-soi-verified' ? extractFeatures(primaryTopo, 'states') : []);
  const reliefSourceTopo = $derived(
    basemap === 'india-physical-relief' ? primaryTopo : basemap === 'india-soi-verified' ? reliefOverlayTopo : null,
  );
  const reliefShapes = $derived(showRelief && reliefSourceTopo ? extractFeatures(reliefSourceTopo, 'relief') : []);
  const riverLines = $derived(showRivers && reliefSourceTopo ? extractFeatures(reliefSourceTopo, 'rivers') : []);
  const basemapRoutes = $derived(
    showRoutes && basemap === 'world-trade-routes' ? extractFeatures(primaryTopo, 'routes') : [],
  );
  const soiStates = $derived(showSoiOverlay ? extractFeatures(soiOverlayTopo, 'states') : []);
  const soiBoundary = $derived(showSoiOverlay ? extractFeatures(soiOverlayTopo, 'india_boundary') : []);

  const projectedPoints = $derived.by(() => {
    if (!projection || !showPoints) return [];
    return points.flatMap((point) => {
      const xy = projection([point.lon, point.lat]);
      return xy && Number.isFinite(xy[0]) && Number.isFinite(xy[1]) ? [{ point, x: xy[0], y: xy[1] }] : [];
    });
  });

  const projectedRoutes = $derived.by(() => {
    if (!pathGen || !showRoutes) return [];
    const allowed = activeRouteIds ? new Set(activeRouteIds) : null;
    return routes
      .filter((r) => !allowed || allowed.has(r.id))
      .map((route) => ({
        route,
        path: pathGen({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route.coordinates } } as never) ?? '',
      }));
  });

  const heatRingPath = $derived.by(() => {
    if (!d3GeoMod || !pathGen || !heatRing) return '';
    const deg = ((heatRing.radiusKm ?? 280) / 6371) * (180 / Math.PI);
    return pathGen(d3GeoMod.geoCircle().center([heatRing.lon, heatRing.lat]).radius(deg)() as never) ?? '';
  });

  const projectedReticle = $derived(projection && reticleCoords ? projection(reticleCoords) : null);
  const projectedGuess = $derived(projection && guessPin ? projection([guessPin.lon, guessPin.lat]) : null);

  function zoomBy(factor: number) {
    const next = Math.max(1, Math.min(6, Number((zoom * factor).toFixed(2))));
    const ratio = next / zoom;
    panX = SVG_W / 2 - (SVG_W / 2 - panX) * ratio;
    panY = SVG_H / 2 - (SVG_H / 2 - panY) * ratio;
    zoom = next <= 1.01 ? 1 : next;
    if (zoom === 1) { panX = 0; panY = 0; }
  }

  function handlePointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY, panX, panY };
  }

  function handlePointerMove(e: PointerEvent) {
    if (!dragging || !dragStart || !svgEl) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 5) dragMoved = true;
    if (dragMoved && zoom > 1) {
      const rect = svgEl.getBoundingClientRect();
      panX = dragStart.panX + (dx / rect.width) * SVG_W;
      panY = dragStart.panY + (dy / rect.height) * SVG_H;
    }
  }

  function handlePointerUp(e: PointerEvent) {
    const moved = dragMoved;
    dragging = false;
    dragStart = null;
    if (moved || !onMapClick || !svgEl || !projection) return;
    const rect = svgEl.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const viewY = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const inverted = projection.invert?.([(viewX - panX) / zoom, (viewY - panY) / zoom]);
    if (inverted && Number.isFinite(inverted[0]) && Number.isFinite(inverted[1])) {
      onMapClick(inverted[0], inverted[1]);
    }
  }

  function pointColor(cat: MapPointCategory): string {
    if (cat === 'congress_session' || cat === 'capital' || cat === 'monument') return 'var(--brand-indigo)';
    if (cat === 'port') return 'var(--accent-emerald)';
    if (cat === 'inscription' || cat === 'trade_hub') return 'var(--accent-brass-ink)';
    return 'var(--accent-terracotta)';
  }
</script>

<div class="topo-canvas-wrap">
  {#if loading}
    <div class="topo-status" role="status">Loading cartographic layers…</div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">{loadError}</div>
  {:else}
    <div class="topo-controls">
      <button type="button" class="btn-secondary topo-ctrl-btn" aria-label="Zoom in" onclick={() => zoomBy(1.4)}>+</button>
      <button type="button" class="btn-secondary topo-ctrl-btn" aria-label="Zoom out" onclick={() => zoomBy(1 / 1.4)}>−</button>
      <button type="button" class="btn-secondary topo-ctrl-btn" onclick={() => { zoom = 1; panX = 0; panY = 0; }}>Reset</button>
    </div>
    <svg
      bind:this={svgEl}
      viewBox="0 0 {SVG_W} {SVG_H}"
      class="topo-svg"
      class:reticle-cursor={reticleMode}
      role="group"
      aria-label={ariaLabel}
      onpointerdown={handlePointerDown}
      onpointermove={handlePointerMove}
      onpointerup={handlePointerUp}
    >
      <rect x="0" y="0" width={SVG_W} height={SVG_H} class="topo-ocean" />
      <g transform="translate({panX} {panY}) scale({zoom})">
        {#if graticulePath}<path d={graticulePath} class="topo-graticule" />{/if}
        {#each landShapes as s (s.id)}<path d={s.path} class="topo-land" />{/each}
        {#each reliefShapes as r (r.id)}<path d={r.path} class="topo-relief"><title>{r.name}</title></path>{/each}
        {#each riverLines as riv (riv.id)}<path d={riv.path} class="topo-river"><title>{riv.name}</title></path>{/each}
        {#each stateShapes as st (st.id)}<path d={st.path} class="topo-state"><title>{st.name}</title></path>{/each}
        {#each soiStates as st (st.id)}<path d={st.path} class="topo-soi-state" />{/each}
        {#each soiBoundary as b (b.id)}<path d={b.path} class="topo-soi-boundary" />{/each}
        {#each basemapRoutes as br (br.id)}<path d={br.path} class="topo-base-route" />{/each}

        {#each projectedRoutes as item (item.route.id)}
          <path
            d={item.path}
            class="topo-route"
            class:topo-route-active={selectedRouteId === item.route.id}
            class:topo-route-anim={!settings.reducedMotion}
            stroke={item.route.kind === 'maritime' ? 'var(--brand-indigo)' : item.route.kind === 'riverine' ? 'var(--accent-emerald)' : 'var(--accent-terracotta)'}
            stroke-dasharray={item.route.kind === 'maritime' ? '8 5' : item.route.kind === 'riverine' ? '3 4' : 'none'}
            stroke-width={(selectedRouteId === item.route.id ? 4 : 2.5) / Math.sqrt(zoom)}
            role="button"
            tabindex="0"
            aria-label="Route: {item.route.name}"
            onclick={(e) => { e.stopPropagation(); onSelectRoute?.(item.route); }}
            onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectRoute?.(item.route); } }}
          ><title>{item.route.name}</title></path>
        {/each}

        {#if heatRingPath}
          <path d={heatRingPath} class="topo-heat-ring">
            {#if heatRing?.label}<title>{heatRing.label}</title>{/if}
          </path>
        {/if}

        {#each projectedPoints as item (item.point.id)}
          {@const selected = selectedPointId === item.point.id}
          {@const solved = solvedPointIds.includes(item.point.id)}
          <g
            class="topo-marker"
            transform="translate({item.x} {item.y}) scale({1 / Math.sqrt(zoom)})"
            role="button"
            tabindex="0"
            aria-label={hidePointLabels && !solved ? 'Historical site marker' : item.point.name}
            onclick={(e) => { e.stopPropagation(); onSelectPoint?.(item.point); }}
            onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectPoint?.(item.point); } }}
          >
            {#if selected || solved}<circle r="13" class="topo-halo" class:topo-solved={solved} />{/if}
            {#if item.point.category === 'congress_session'}
              <rect x="-6.5" y="-6.5" width="13" height="13" transform="rotate(45)" fill={pointColor(item.point.category)} class="topo-shape" />
            {:else if item.point.category === 'satyagraha'}
              <polygon points="0,-8 7.5,6.5 -7.5,6.5" fill={pointColor(item.point.category)} class="topo-shape" />
            {:else if item.point.category === 'capital'}
              <rect x="-6.5" y="-6.5" width="13" height="13" rx="2" fill={pointColor(item.point.category)} class="topo-shape" />
            {:else if item.point.category === 'port'}
              <polygon points="-7.5,-5.5 7.5,-5.5 0,8.5" fill={pointColor(item.point.category)} class="topo-shape" />
            {:else}
              <circle r="7" fill={pointColor(item.point.category)} class="topo-shape" />
            {/if}
            {#if showLabels && (!hidePointLabels || solved)}
              <text x="10" y="4" class="topo-label">{item.point.name}</text>
            {/if}
          </g>
        {/each}

        {#if projectedGuess}
          <g transform="translate({projectedGuess[0]} {projectedGuess[1]}) scale({1 / Math.sqrt(zoom)})" aria-hidden="true">
            <circle r="6" class="topo-guess-dot topo-verdict-{guessPin?.verdict ?? 'far'}" />
            <circle r="13" class="topo-guess-ring" />
          </g>
        {/if}

        {#if reticleMode && projectedReticle}
          <g transform="translate({projectedReticle[0]} {projectedReticle[1]}) scale({1 / Math.sqrt(zoom)})" aria-hidden="true">
            <line x1="-12" y1="0" x2="12" y2="0" class="topo-reticle" />
            <line x1="0" y1="-12" x2="0" y2="12" class="topo-reticle" />
            <circle r="7" class="topo-reticle-ring" />
          </g>
        {/if}
      </g>
    </svg>
  {/if}
</div>

<style>
  .topo-canvas-wrap { position: relative; width: 100%; border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-manuscript); background: var(--bg-folio); }
  .topo-status { padding: 2rem; text-align: center; color: var(--ink-muted); font-weight: 600; }
  .topo-controls { position: absolute; top: 0.55rem; inset-inline-end: 0.55rem; z-index: 2; display: flex; gap: 0.3rem; }
  .topo-ctrl-btn { min-height: 34px; min-width: 34px; padding: 0.2rem 0.55rem; font-size: 0.82rem; }
  .topo-svg { display: block; width: 100%; height: auto; touch-action: pan-y; cursor: grab; }
  .topo-svg.reticle-cursor { cursor: crosshair; }
  .topo-ocean { fill: #e7eef4; }
  :global([data-theme='high-contrast']) .topo-ocean { fill: #0d1624; }
  .topo-graticule { fill: none; stroke: rgba(92, 82, 67, 0.16); stroke-width: 0.6; }
  .topo-land { fill: var(--bg-parchment); stroke: var(--border-brass); stroke-width: 1; }
  .topo-relief { fill: rgba(181, 149, 78, 0.16); stroke: none; }
  .topo-river { fill: none; stroke: #4b7ea8; stroke-width: 1.4; stroke-linecap: round; }
  .topo-state { fill: none; stroke: var(--border-manuscript); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .topo-soi-state { fill: none; stroke: var(--accent-terracotta); stroke-width: 0.9; stroke-dasharray: 3 3; opacity: 0.7; }
  .topo-soi-boundary { fill: none; stroke: var(--accent-terracotta); stroke-width: 1.5; }
  .topo-base-route { fill: none; stroke: rgba(158, 123, 47, 0.35); stroke-width: 1.2; stroke-dasharray: 4 4; }
  .topo-route { fill: none; cursor: pointer; stroke-linecap: round; }
  .topo-route-anim { animation: routeDash 16s linear infinite; }
  @keyframes routeDash { to { stroke-dashoffset: -120; } }
  .topo-heat-ring { fill: rgba(184, 74, 39, 0.18); stroke: var(--accent-terracotta); stroke-width: 2; stroke-dasharray: 6 4; }
  .topo-marker { cursor: pointer; }
  .topo-shape { stroke: #ffffff; stroke-width: 1.5; }
  .topo-halo { fill: rgba(158, 123, 47, 0.25); stroke: var(--accent-brass); stroke-width: 1.6; }
  .topo-halo.topo-solved { fill: rgba(38, 89, 65, 0.25); stroke: var(--accent-emerald); }
  .topo-label { font-size: 11px; font-weight: 700; fill: var(--ink-primary); paint-order: stroke; stroke: var(--bg-card); stroke-width: 3px; }
  .topo-guess-dot { fill: var(--accent-terracotta); stroke: #ffffff; stroke-width: 1.5; }
  .topo-guess-dot.topo-verdict-exact { fill: var(--accent-emerald); }
  .topo-guess-ring { fill: none; stroke: var(--accent-terracotta); stroke-width: 1.5; }
  .topo-reticle, .topo-reticle-ring { fill: none; stroke: var(--brand-indigo); stroke-width: 1.8; }
</style>
