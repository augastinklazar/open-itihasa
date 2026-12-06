<script lang="ts">
  import { playChime, speakText } from '../lib/audio';
  import { loadTopoJson, plateImageUrl } from '../lib/contentLoader';
  import { settings } from '../lib/settings.svelte';
  import type {
    ChapterMeta,
    MapPoint,
    MapPointCategory,
    MapPointsData,
    TradeRoute,
  } from '../lib/types';

  interface Props {
    chapterMeta?: ChapterMeta;
    mapData: MapPointsData;
    boardMode?: boolean;
    onProgress?: (update: { accuracy: number }) => void;
  }

  let { chapterMeta, mapData, boardMode = false, onProgress }: Props = $props();

  type D3GeoMod = typeof import('d3-geo');
  type TopoClientMod = typeof import('topojson-client');

  interface GeoPolygonFeature {
    id: string;
    name: string;
    path: string;
    properties: Record<string, unknown>;
  }

  interface GeoLineFeature {
    id: string;
    name: string;
    path: string;
    properties: Record<string, unknown>;
  }

  interface ProjectedPoint {
    point: MapPoint;
    x: number;
    y: number;
  }

  interface ProjectedRoute {
    route: TradeRoute;
    path: string;
    midpoint: [number, number] | null;
  }

  interface DrillAttempt {
    pointId: string;
    attempts: number;
    solved: boolean;
    bestDistanceKm: number | null;
  }

  const SVG_W = 800;
  const SVG_H = 560;
  const FIT_EXTENT: [[number, number], [number, number]] = [
    [28, 24],
    [772, 536],
  ];

  let d3GeoMod = $state<D3GeoMod | null>(null);
  let topoMod = $state<TopoClientMod | null>(null);
  let primaryTopo = $state<unknown>(null);
  let soiOverlayTopo = $state<unknown>(null);
  let showSoiOverlay = $state(false);
  let soiLoading = $state(false);
  let loading = $state(true);
  let loadError = $state<string | null>(null);

  // Interactive mode: explore vs drill
  let mode = $state<'explore' | 'drill'>('explore');
  $effect(() => {
    if (boardMode) {
      mode = 'drill';
    }
  });

  // Zoom & Pan state
  let zoom = $state(1);
  let panX = $state(0);
  let panY = $state(0);
  let isDragging = $state(false);
  let dragMoved = $state(false);
  let dragStart = $state<{ x: number; y: number; panX: number; panY: number } | null>(null);
  let svgEl = $state<SVGSVGElement | null>(null);

  // Explore state
  let selectedPointId = $state<string | null>(null);
  let selectedRouteId = $state<string | null>(null);
  let activeRouteIds = $state<string[]>([]);
  let monsoonSeason = $state<'sw' | 'ne'>('sw');
  let showLabels = $state(true);

  // Drill state
  let boardOnlyFilter = $state(false);
  let drillIndex = $state(0);
  let drillResults = $state<Record<string, DrillAttempt>>({});
  let lastGuess = $state<{
    lon: number;
    lat: number;
    x: number;
    y: number;
    distanceKm: number;
    bearing: string;
    verdict: 'exact' | 'close' | 'far';
    hint: string;
  } | null>(null);
  let showKeyboardTargets = $state(false);
  let reticleCoords = $state<[number, number]>([78.9, 22.5]);

  $effect(() => {
    boardOnlyFilter = boardMode;
  });

  $effect(() => {
    const _cid = mapData.chapterId;
    drillIndex = 0;
    drillResults = {};
    lastGuess = null;
    selectedRouteId = null;
    activeRouteIds = (mapData.routes ?? []).map((r) => r.id);
    selectedPointId = mapData.points.length > 0 ? mapData.points[0].id : null;
    const avgLon =
      mapData.points.reduce((sum, p) => sum + p.lon, 0) / Math.max(1, mapData.points.length);
    const avgLat =
      mapData.points.reduce((sum, p) => sum + p.lat, 0) / Math.max(1, mapData.points.length);
    reticleCoords = [Number(avgLon.toFixed(2)), Number(avgLat.toFixed(2))];
    void _cid;
  });

  /**
   * Normalizes TopoJSON geometries where LineString.arcs may be encoded as a single number.
   */
  function normalizeTopo(raw: unknown): Record<string, unknown> {
    const clone = JSON.parse(JSON.stringify(raw)) as {
      objects?: Record<string, { geometries?: Array<{ type?: string; arcs?: unknown }> }>;
    };
    if (clone.objects) {
      for (const obj of Object.values(clone.objects)) {
        if (obj && Array.isArray(obj.geometries)) {
          for (const geom of obj.geometries) {
            if (geom.type === 'LineString' && typeof geom.arcs === 'number') {
              geom.arcs = [geom.arcs];
            }
          }
        }
      }
    }
    return clone as Record<string, unknown>;
  }

  $effect(() => {
    const basemap = mapData.basemap;
    let cancelled = false;
    loading = true;
    loadError = null;
    showSoiOverlay = false;

    (async () => {
      try {
        const [d3Geo, topojson, rawTopo] = await Promise.all([
          import('d3-geo'),
          import('topojson-client'),
          loadTopoJson(basemap),
        ]);
        if (cancelled) return;
        d3GeoMod = d3Geo;
        topoMod = topojson;
        primaryTopo = normalizeTopo(rawTopo);
        loading = false;
      } catch (err) {
        if (cancelled) return;
        loadError = err instanceof Error ? err.message : 'Unable to load map cartography.';
        loading = false;
      }
    })();

    return () => {
      cancelled = true;
    };
  });

  async function toggleSoiComparison() {
    if (showSoiOverlay) {
      showSoiOverlay = false;
      return;
    }
    if (!soiOverlayTopo) {
      soiLoading = true;
      try {
        const raw = await loadTopoJson('india-soi-verified');
        soiOverlayTopo = normalizeTopo(raw);
      } catch (err) {
        loadError =
          err instanceof Error ? err.message : 'Could not load Survey of India boundary overlay.';
        soiLoading = false;
        return;
      }
      soiLoading = false;
    }
    showSoiOverlay = true;
    playChime('tap');
  }

  const projection = $derived.by(() => {
    if (!d3GeoMod || !topoMod || !primaryTopo) return null;
    const topo = primaryTopo as Parameters<TopoClientMod['feature']>[0] & {
      objects: Record<string, Parameters<TopoClientMod['feature']>[1]>;
    };

    if (mapData.basemap === 'world-trade-routes') {
      const landObj = topo.objects.land;
      const landFc = topoMod.feature(topo, landObj);
      return d3GeoMod.geoNaturalEarth1().fitExtent(FIT_EXTENT, landFc as never);
    }

    const fitObj =
      mapData.basemap === 'india-soi-verified'
        ? topo.objects.india_boundary
        : topo.objects.subcontinent;
    const fc = topoMod.feature(topo, fitObj);
    return d3GeoMod.geoMercator().fitExtent(FIT_EXTENT, fc as never);
  });

  const pathGen = $derived.by(() => {
    if (!d3GeoMod || !projection) return null;
    return d3GeoMod.geoPath(projection);
  });

  function extractPolygons(
    topoUnknown: unknown,
    objectKey: string,
    gen: ReturnType<D3GeoMod['geoPath']>,
  ): GeoPolygonFeature[] {
    if (!topoMod || !topoUnknown) return [];
    const topo = topoUnknown as Parameters<TopoClientMod['feature']>[0] & {
      objects: Record<string, Parameters<TopoClientMod['feature']>[1]>;
    };
    const obj = topo.objects[objectKey];
    if (!obj) return [];
    const fc = topoMod.feature(topo, obj) as unknown as {
      features?: Array<{
        id?: string | number;
        properties?: Record<string, unknown>;
        geometry?: unknown;
      }>;
    };
    const feats = fc.features ?? [];
    const out: GeoPolygonFeature[] = [];
    for (let i = 0; i < feats.length; i++) {
      const f = feats[i];
      const d = gen(f as never);
      if (!d) continue;
      const props = f.properties ?? {};
      out.push({
        id: String(props.id ?? f.id ?? `${objectKey}-${i}`),
        name: String(props.name ?? objectKey),
        path: d,
        properties: props,
      });
    }
    return out;
  }

  function extractLines(
    topoUnknown: unknown,
    objectKey: string,
    gen: ReturnType<D3GeoMod['geoPath']>,
  ): GeoLineFeature[] {
    if (!topoMod || !topoUnknown) return [];
    const topo = topoUnknown as Parameters<TopoClientMod['feature']>[0] & {
      objects: Record<string, Parameters<TopoClientMod['feature']>[1]>;
    };
    const obj = topo.objects[objectKey];
    if (!obj) return [];
    const fc = topoMod.feature(topo, obj) as unknown as {
      features?: Array<{
        id?: string | number;
        properties?: Record<string, unknown>;
        geometry?: unknown;
      }>;
    };
    const feats = fc.features ?? [];
    const out: GeoLineFeature[] = [];
    for (let i = 0; i < feats.length; i++) {
      const f = feats[i];
      const d = gen(f as never);
      if (!d) continue;
      const props = f.properties ?? {};
      out.push({
        id: String(props.id ?? f.id ?? `${objectKey}-${i}`),
        name: String(props.name ?? objectKey),
        path: d,
        properties: props,
      });
    }
    return out;
  }

  const graticulePath = $derived.by(() => {
    if (!d3GeoMod || !pathGen) return '';
    return pathGen(d3GeoMod.geoGraticule10() as never) ?? '';
  });

  const landShapes = $derived.by(() => {
    if (!pathGen || !primaryTopo) return [] as GeoPolygonFeature[];
    if (mapData.basemap === 'india-soi-verified') {
      return extractPolygons(primaryTopo, 'india_boundary', pathGen);
    }
    if (mapData.basemap === 'india-physical-relief') {
      return extractPolygons(primaryTopo, 'subcontinent', pathGen);
    }
    return extractPolygons(primaryTopo, 'land', pathGen);
  });

  const stateShapes = $derived.by(() => {
    if (!pathGen || !primaryTopo || mapData.basemap !== 'india-soi-verified') {
      return [] as GeoPolygonFeature[];
    }
    return extractPolygons(primaryTopo, 'states', pathGen);
  });

  const reliefShapes = $derived.by(() => {
    if (!pathGen || !primaryTopo || mapData.basemap !== 'india-physical-relief') {
      return [] as GeoPolygonFeature[];
    }
    return extractPolygons(primaryTopo, 'relief', pathGen);
  });

  const riverLines = $derived.by(() => {
    if (!pathGen || !primaryTopo || mapData.basemap !== 'india-physical-relief') {
      return [] as GeoLineFeature[];
    }
    return extractLines(primaryTopo, 'rivers', pathGen);
  });

  const basemapRoutes = $derived.by(() => {
    if (!pathGen || !primaryTopo || mapData.basemap !== 'world-trade-routes') {
      return [] as GeoLineFeature[];
    }
    return extractLines(primaryTopo, 'routes', pathGen);
  });

  const soiOverlayBoundary = $derived.by(() => {
    if (!pathGen || !showSoiOverlay || !soiOverlayTopo) return [] as GeoPolygonFeature[];
    return extractPolygons(soiOverlayTopo, 'india_boundary', pathGen);
  });

  const soiOverlayStates = $derived.by(() => {
    if (!pathGen || !showSoiOverlay || !soiOverlayTopo) return [] as GeoPolygonFeature[];
    return extractPolygons(soiOverlayTopo, 'states', pathGen);
  });

  const projectedPoints = $derived.by((): ProjectedPoint[] => {
    if (!projection) return [];
    const out: ProjectedPoint[] = [];
    for (const point of mapData.points) {
      const xy = projection([point.lon, point.lat]);
      if (xy && Number.isFinite(xy[0]) && Number.isFinite(xy[1])) {
        out.push({ point, x: xy[0], y: xy[1] });
      }
    }
    return out;
  });

  const projectedRoutes = $derived.by((): ProjectedRoute[] => {
    if (!projection || !pathGen || !mapData.routes) return [];
    return mapData.routes.map((route) => {
      const lineGeo = {
        type: 'Feature',
        properties: { id: route.id, name: route.name },
        geometry: {
          type: 'LineString',
          coordinates: route.coordinates,
        },
      };
      const path = pathGen(lineGeo as never) ?? '';
      const midIdx = Math.floor(route.coordinates.length / 2);
      const midCoord = route.coordinates[midIdx];
      const projectedMid = midCoord ? projection(midCoord) : null;
      return {
        route,
        path,
        midpoint: projectedMid ? [projectedMid[0], projectedMid[1]] : null,
      };
    });
  });

  const projectedReticle = $derived.by(() => {
    if (!projection) return null;
    const xy = projection(reticleCoords);
    return xy ? { x: xy[0], y: xy[1] } : null;
  });

  const selectedPoint = $derived(
    mapData.points.find((p) => p.id === selectedPointId) ?? null,
  );
  const selectedRoute = $derived(
    (mapData.routes ?? []).find((r) => r.id === selectedRouteId) ?? null,
  );

  // Drill queue
  const drillQueue = $derived.by(() => {
    const boardPts = mapData.points.filter((p) => p.isBoardMapPoint);
    if (boardOnlyFilter && boardPts.length > 0) return boardPts;
    return [...boardPts, ...mapData.points.filter((p) => !p.isBoardMapPoint)];
  });

  const currentDrillTarget = $derived(drillQueue[drillIndex] ?? null);

  const drillStats = $derived.by(() => {
    const total = drillQueue.length;
    const solvedCount = drillQueue.filter((p) => drillResults[p.id]?.solved).length;
    const firstTryCount = drillQueue.filter(
      (p) => drillResults[p.id]?.solved && drillResults[p.id].attempts === 1,
    ).length;
    const accuracy =
      total === 0
        ? 0
        : Math.round(
            (drillQueue.reduce((sum, p) => {
              const r = drillResults[p.id];
              if (!r || !r.solved) return sum;
              if (r.attempts === 1) return sum + 1;
              if (r.attempts === 2) return sum + 0.7;
              return sum + 0.4;
            }, 0) /
              total) *
              100,
          );
    return {
      total,
      solvedCount,
      firstTryCount,
      accuracy,
      completed: total > 0 && solvedCount === total,
    };
  });

  // Zoom & pan helpers
  function clampZoom(nextZoom: number): number {
    return Math.max(1, Math.min(6, Number(nextZoom.toFixed(2))));
  }

  function zoomAtCenter(factor: number) {
    const nextZoom = clampZoom(zoom * factor);
    const ratio = nextZoom / zoom;
    const cx = SVG_W / 2;
    const cy = SVG_H / 2;
    panX = cx - (cx - panX) * ratio;
    panY = cy - (cy - panY) * ratio;
    zoom = nextZoom;
    if (zoom <= 1.01) {
      zoom = 1;
      panX = 0;
      panY = 0;
    }
  }

  function resetView() {
    zoom = 1;
    panX = 0;
    panY = 0;
  }

  function focusChapterSites() {
    if (projectedPoints.length === 0) {
      resetView();
      return;
    }
    const xs = projectedPoints.map((p) => p.x);
    const ys = projectedPoints.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanW = Math.max(90, maxX - minX + 120);
    const spanH = Math.max(70, maxY - minY + 100);
    const nextZoom = clampZoom(Math.min((SVG_W * 0.8) / spanW, (SVG_H * 0.8) / spanH));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    zoom = nextZoom;
    panX = SVG_W / 2 - cx * nextZoom;
    panY = SVG_H / 2 - cy * nextZoom;
  }

  function clientToSvg(clientX: number, clientY: number): { x: number; y: number } | null {
    if (!svgEl) return null;
    const rect = svgEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const viewX = ((clientX - rect.left) / rect.width) * SVG_W;
    const viewY = ((clientY - rect.top) / rect.height) * SVG_H;
    return {
      x: (viewX - panX) / zoom,
      y: (viewY - panY) / zoom,
    };
  }

  function handlePointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    isDragging = true;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY, panX, panY };
  }

  function handlePointerMove(e: PointerEvent) {
    if (!isDragging || !dragStart || !svgEl) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 5) {
      dragMoved = true;
    }
    if (dragMoved && zoom > 1) {
      const rect = svgEl.getBoundingClientRect();
      panX = dragStart.panX + (dx / rect.width) * SVG_W;
      panY = dragStart.panY + (dy / rect.height) * SVG_H;
    }
  }

  function handlePointerUp(e: PointerEvent) {
    const wasMoved = dragMoved;
    isDragging = false;
    dragStart = null;
    if (wasMoved) return;

    if (mode === 'drill' && currentDrillTarget && projection && d3GeoMod) {
      const svgPt = clientToSvg(e.clientX, e.clientY);
      if (!svgPt) return;
      const inverted = projection.invert?.([svgPt.x, svgPt.y]);
      if (inverted && Number.isFinite(inverted[0]) && Number.isFinite(inverted[1])) {
        evaluatePinGuess(inverted[0], inverted[1], svgPt.x, svgPt.y);
      }
    }
  }

  function computeBearing(lon1: number, lat1: number, lon2: number, lat2: number): string {
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    const ns = Math.abs(dLat) < 0.7 ? '' : dLat > 0 ? 'North' : 'South';
    const ew = Math.abs(dLon) < 0.7 ? '' : dLon > 0 ? 'East' : 'West';
    const combined = `${ns}${ns && ew ? '-' : ''}${ew}`;
    return combined || 'nearby';
  }

  function evaluatePinGuess(lon: number, lat: number, svgX: number, svgY: number) {
    if (!d3GeoMod || !currentDrillTarget) return;
    const target = currentDrillTarget;
    const radians = d3GeoMod.geoDistance([lon, lat], [target.lon, target.lat]);
    const distanceKm = Math.round(radians * 6371);

    const exactRadius = mapData.basemap === 'world-trade-routes' ? 240 : 145;
    const closeRadius = mapData.basemap === 'world-trade-routes' ? 480 : 300;

    const verdict: 'exact' | 'close' | 'far' =
      distanceKm <= exactRadius ? 'exact' : distanceKm <= closeRadius ? 'close' : 'far';

    const bearing = computeBearing(lon, lat, target.lon, target.lat);
    const prev = drillResults[target.id] ?? {
      pointId: target.id,
      attempts: 0,
      solved: false,
      bestDistanceKm: null,
    };

    const nextAttempts = prev.attempts + 1;
    const bestDistanceKm =
      prev.bestDistanceKm === null ? distanceKm : Math.min(prev.bestDistanceKm, distanceKm);
    const solved = prev.solved || verdict === 'exact';

    let hint = '';
    if (verdict === 'exact') {
      hint = `Accurate placement (${distanceKm} km from ${target.name}).`;
      playChime('discover');
    } else if (verdict === 'close') {
      hint = `Revision Shield: Close (${distanceKm} km away). Shift ${bearing} toward the target basin or landmark.`;
      playChime('tap');
    } else {
      hint = `Revision Shield: Off-target by ~${distanceKm} km. Look ${bearing}${target.era ? ` (${target.era})` : ''}.`;
      playChime('error');
    }

    const nextResults: Record<string, DrillAttempt> = {
      ...drillResults,
      [target.id]: {
        pointId: target.id,
        attempts: nextAttempts,
        solved,
        bestDistanceKm,
      },
    };
    lastGuess = { lon, lat, x: svgX, y: svgY, distanceKm, bearing, verdict, hint };
    drillResults = nextResults;

    if (settings.ttsEnabled) {
      speakText(hint);
    }

    if (solved) {
      selectedPointId = target.id;
      const total = drillQueue.length;
      const nextAccuracy =
        total === 0
          ? 0
          : Math.round(
              (drillQueue.reduce((sum, p) => {
                const r = nextResults[p.id];
                if (!r || !r.solved) return sum;
                if (r.attempts === 1) return sum + 1;
                if (r.attempts === 2) return sum + 0.7;
                return sum + 0.4;
              }, 0) /
                total) *
                100,
            );
      onProgress?.({ accuracy: nextAccuracy });
    }
  }

  function submitKeyboardCandidate(candidate: ProjectedPoint) {
    evaluatePinGuess(candidate.point.lon, candidate.point.lat, candidate.x, candidate.y);
  }

  function nudgeReticle(dLon: number, dLat: number) {
    reticleCoords = [
      Number(Math.max(-170, Math.min(170, reticleCoords[0] + dLon)).toFixed(2)),
      Number(Math.max(-60, Math.min(75, reticleCoords[1] + dLat)).toFixed(2)),
    ];
  }

  function dropReticlePin() {
    if (!projection) return;
    const xy = projection(reticleCoords);
    if (!xy) return;
    evaluatePinGuess(reticleCoords[0], reticleCoords[1], xy[0], xy[1]);
  }

  function nextDrillPrompt() {
    if (drillQueue.length === 0) return;
    lastGuess = null;
    if (drillIndex + 1 < drillQueue.length) {
      drillIndex += 1;
    } else {
      const unsolvedIdx = drillQueue.findIndex((p) => !drillResults[p.id]?.solved);
      if (unsolvedIdx !== -1) {
        drillIndex = unsolvedIdx;
      }
    }
  }

  function resetDrill() {
    drillResults = {};
    drillIndex = 0;
    lastGuess = null;
    playChime('tap');
  }

  function toggleRoute(routeId: string) {
    if (activeRouteIds.includes(routeId)) {
      activeRouteIds = activeRouteIds.filter((id) => id !== routeId);
    } else {
      activeRouteIds = [...activeRouteIds, routeId];
    }
    playChime('tap');
  }

  function routeDash(kind: TradeRoute['kind']): string {
    if (kind === 'maritime') return '8 5';
    if (kind === 'riverine') return '3 4';
    return 'none';
  }

  function routeColor(kind: TradeRoute['kind']): string {
    if (kind === 'maritime') return 'var(--brand-indigo)';
    if (kind === 'riverine') return 'var(--accent-emerald)';
    return 'var(--accent-terracotta)';
  }

  function categoryMeta(cat: MapPointCategory): {
    label: string;
    glyph: string;
    color: string;
  } {
    switch (cat) {
      case 'congress_session':
        return { label: 'INC Session', glyph: '◆', color: 'var(--brand-indigo)' };
      case 'satyagraha':
        return { label: 'Satyagraha', glyph: '▲', color: 'var(--accent-terracotta)' };
      case 'settlement':
        return { label: 'Settlement', glyph: '●', color: 'var(--accent-terracotta)' };
      case 'capital':
        return { label: 'Capital', glyph: '■', color: 'var(--brand-indigo)' };
      case 'port':
        return { label: 'Port / Dock', glyph: '▼', color: 'var(--accent-emerald)' };
      case 'inscription':
        return { label: 'Inscription', glyph: '▮', color: 'var(--accent-brass-ink)' };
      case 'monument':
        return { label: 'Memorial / Monument', glyph: '⬢', color: 'var(--brand-indigo)' };
      case 'battle':
        return { label: 'Conflict Site', glyph: '✦', color: 'var(--accent-terracotta)' };
      case 'trade_hub':
        return { label: 'Trade Hub', glyph: '⬟', color: 'var(--accent-brass-ink)' };
    }
  }

  function formatYear(year?: number): string {
    if (year === undefined) return '';
    return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
  }
</script>

<section class="map-strategist" aria-label="Historical Cartography and Map Strategist">
  <div class="toolbar folio-card">
    <div class="toolbar-left">
      <div class="mode-switch" role="group" aria-label="Cartography mode">
        <button
          type="button"
          class={mode === 'explore' ? 'btn-primary' : 'btn-secondary'}
          aria-pressed={mode === 'explore'}
          onclick={() => {
            mode = 'explore';
            lastGuess = null;
          }}
        >
          Explore &amp; Trade
        </button>
        <button
          type="button"
          class={mode === 'drill' ? 'btn-primary' : 'btn-secondary'}
          aria-pressed={mode === 'drill'}
          onclick={() => {
            mode = 'drill';
            lastGuess = null;
          }}
        >
          {boardMode ? 'Board Pinpoint Drill' : 'Start Map Drill'}
        </button>
      </div>

      {#if mapData.basemap === 'india-physical-relief'}
        <button
          type="button"
          class={showSoiOverlay ? 'btn-primary' : 'btn-secondary'}
          aria-pressed={showSoiOverlay}
          disabled={soiLoading}
          onclick={toggleSoiComparison}
        >
          {soiLoading
            ? 'Loading SoI Boundary...'
            : showSoiOverlay
              ? 'Hide Present-Day India (SoI)'
              : 'Compare with Present-Day India (SoI)'}
        </button>
      {/if}
    </div>

    <div class="toolbar-right">
      <button
        type="button"
        class="btn-secondary"
        aria-label="Zoom in map"
        onclick={() => zoomAtCenter(1.45)}
      >
        +
      </button>
      <button
        type="button"
        class="btn-secondary"
        aria-label="Zoom out map"
        onclick={() => zoomAtCenter(1 / 1.45)}
      >
        −
      </button>
      {#if mapData.basemap === 'world-trade-routes'}
        <button
          type="button"
          class="btn-secondary"
          onclick={focusChapterSites}
        >
          Focus Sites
        </button>
      {/if}
      <button type="button" class="btn-secondary" onclick={resetView}>Reset</button>
      <button
        type="button"
        class="btn-secondary"
        aria-pressed={showLabels}
        onclick={() => (showLabels = !showLabels)}
      >
        {showLabels ? 'Labels: On' : 'Labels: Off'}
      </button>
    </div>
  </div>

  {#if mode === 'drill' && currentDrillTarget}
    <div class="drill-banner folio-card" role="region" aria-live="polite" aria-label="Pinpoint Drill Prompt">
      <div class="drill-header">
        <div>
          <span class="brass-badge">
            Prompt {drillIndex + 1} of {drillQueue.length}
            {#if currentDrillTarget.isBoardMapPoint}
              • CBSE Board Point
            {/if}
          </span>
          <h3>
            Locate: {currentDrillTarget.boardPrompt ?? currentDrillTarget.name}
          </h3>
          {#if currentDrillTarget.boardPrompt}
            <p class="drill-sub">
              Target Site Hint: {currentDrillTarget.era ?? 'Historical site'} — click directly on the map or use the accessible keyboard reticle/targets below.
            </p>
          {/if}
        </div>
        <div class="drill-score-box">
          <strong>{drillStats.solvedCount}/{drillStats.total} Located</strong>
          <span>Accuracy: {drillStats.accuracy}%</span>
        </div>
      </div>

      {#if lastGuess}
        <div
          class="feedback-strip"
          class:verdict-exact={lastGuess.verdict === 'exact'}
          class:verdict-close={lastGuess.verdict === 'close'}
          class:verdict-far={lastGuess.verdict === 'far'}
        >
          <p>{lastGuess.hint}</p>
          {#if lastGuess.verdict === 'exact'}
            <button type="button" class="btn-primary" onclick={nextDrillPrompt}>
              {drillIndex + 1 < drillQueue.length ? 'Next Location →' : 'Review Completed Drill'}
            </button>
          {/if}
        </div>
      {/if}

      <div class="keyboard-drill-controls">
        <span class="kbd-label">Keyboard Pinning:</span>
        <button type="button" class="btn-secondary kbd-btn" onclick={() => nudgeReticle(0, 1.2)}>↑ N</button>
        <button type="button" class="btn-secondary kbd-btn" onclick={() => nudgeReticle(0, -1.2)}>↓ S</button>
        <button type="button" class="btn-secondary kbd-btn" onclick={() => nudgeReticle(-1.2, 0)}>← W</button>
        <button type="button" class="btn-secondary kbd-btn" onclick={() => nudgeReticle(1.2, 0)}>→ E</button>
        <button type="button" class="btn-primary kbd-btn" onclick={dropReticlePin}>
          Drop Pin ({reticleCoords[1].toFixed(1)}°N, {reticleCoords[0].toFixed(1)}°E)
        </button>
        <button
          type="button"
          class="btn-secondary kbd-btn"
          aria-pressed={showKeyboardTargets}
          onclick={() => (showKeyboardTargets = !showKeyboardTargets)}
        >
          {showKeyboardTargets ? 'Hide Blind Pin Targets' : 'Show Blind Pin Targets'}
        </button>
        <button type="button" class="btn-secondary kbd-btn" onclick={resetDrill}>Reset Drill</button>
      </div>
    </div>
  {/if}

  <div class="workspace-grid">
    <div class="map-frame folio-card">
      {#if loading}
        <div class="map-status" role="status">Loading cartographic layers (d3-geo + TopoJSON)...</div>
      {:else if loadError}
        <div class="advisory-banner" role="alert">Map error: {loadError}</div>
      {:else}
        <div class="map-meta-bar">
          <span class="brass-badge">
            {#if mapData.basemap === 'india-soi-verified'}
              Survey of India Verified Political Boundary
            {:else if mapData.basemap === 'india-physical-relief'}
              Pre-1947 Physical Subcontinent (No Modern Borders)
            {:else}
              Afro-Eurasian &amp; Indian Ocean Trade Network
            {/if}
          </span>
          {#if showSoiOverlay}
            <span class="brass-badge overlay-pill">
              Overlay: Present-Day India (Survey of India)
            </span>
          {/if}
          <span class="zoom-readout">Zoom {zoom.toFixed(1)}×</span>
        </div>

        <svg
          bind:this={svgEl}
          viewBox="0 0 {SVG_W} {SVG_H}"
          class="cartography-svg"
          class:drill-cursor={mode === 'drill'}
          role="group"
          aria-label="Interactive historical map for {chapterMeta?.title ?? mapData.chapterId}"
          onpointerdown={handlePointerDown}
          onpointermove={handlePointerMove}
          onpointerup={handlePointerUp}
        >
          <rect x="0" y="0" width={SVG_W} height={SVG_H} class="ocean-bg" />

          <g transform="translate({panX} {panY}) scale({zoom})">
            {#if graticulePath}
              <path d={graticulePath} class="graticule-line" />
            {/if}

            <!-- Landmass / Subcontinent / India Base -->
            {#each landShapes as shape (shape.id)}
              <path d={shape.path} class="land-polygon" />
            {/each}

            <!-- Physical Relief (for india-physical-relief) -->
            {#each reliefShapes as rel (rel.id)}
              <path d={rel.path} class="relief-polygon">
                <title>{rel.name}</title>
              </path>
            {/each}

            <!-- Rivers (for india-physical-relief) -->
            {#each riverLines as riv (riv.id)}
              <path d={riv.path} class="river-line">
                <title>{riv.name}</title>
              </path>
            {/each}

            <!-- State Boundaries (when SoI primary or SoI comparison overlay is enabled) -->
            {#each stateShapes as st (st.id)}
              <path d={st.path} class="state-boundary">
                <title>{st.name}</title>
              </path>
            {/each}

            {#if showSoiOverlay}
              {#each soiOverlayStates as st (st.id)}
                <path d={st.path} class="soi-overlay-state">
                  <title>{st.name}</title>
                </path>
              {/each}
              {#each soiOverlayBoundary as bnd (bnd.id)}
                <path d={bnd.path} class="soi-overlay-boundary">
                  <title>Survey of India External Boundary</title>
                </path>
              {/each}
            {/if}

            <!-- World Basemap Historical Corridors -->
            {#each basemapRoutes as broute (broute.id)}
              <path d={broute.path} class="basemap-route">
                <title>{broute.name}</title>
              </path>
            {/each}

            <!-- Chapter Trade / Historical Routes -->
            {#each projectedRoutes as item (item.route.id)}
              {#if activeRouteIds.includes(item.route.id)}
                <path
                  d={item.path}
                  class="chapter-route"
                  class:route-selected={selectedRouteId === item.route.id}
                  class:route-animated={!settings.reducedMotion && mode === 'explore'}
                  stroke={routeColor(item.route.kind)}
                  stroke-dasharray={routeDash(item.route.kind)}
                  stroke-width={selectedRouteId === item.route.id ? 4 / Math.sqrt(zoom) : 2.6 / Math.sqrt(zoom)}
                  role="button"
                  tabindex="0"
                  aria-label="Trade route: {item.route.name} ({item.route.kind})"
                  onclick={(e) => {
                    e.stopPropagation();
                    selectedRouteId = item.route.id;
                    selectedPointId = null;
                    playChime('tap');
                  }}
                  onkeydown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectedRouteId = item.route.id;
                      selectedPointId = null;
                    }
                  }}
                >
                  <title>{item.route.name}</title>
                </path>
              {/if}
            {/each}

            <!-- Historical Points (Explore Mode) or Drill Targets -->
            {#if mode === 'explore'}
              {#each projectedPoints as item (item.point.id)}
                {@const meta = categoryMeta(item.point.category)}
                {@const isSelected = selectedPointId === item.point.id}
                <g
                  class="map-marker"
                  class:marker-selected={isSelected}
                  transform="translate({item.x} {item.y}) scale({1 / Math.sqrt(zoom)})"
                  role="button"
                  tabindex="0"
                  aria-label="{item.point.name} ({meta.label})"
                  onclick={(e) => {
                    e.stopPropagation();
                    selectedPointId = item.point.id;
                    selectedRouteId = null;
                    playChime('tap');
                  }}
                  onkeydown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectedPointId = item.point.id;
                      selectedRouteId = null;
                      playChime('tap');
                    }
                  }}
                >
                  {#if isSelected}
                    <circle r="14" class="marker-halo" />
                  {/if}
                  {#if item.point.category === 'congress_session'}
                    <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill={meta.color} class="marker-shape" />
                  {:else if item.point.category === 'satyagraha'}
                    <polygon points="0,-9 8,7 -8,7" fill={meta.color} class="marker-shape" />
                  {:else if item.point.category === 'capital'}
                    <rect x="-7" y="-7" width="14" height="14" rx="2" fill={meta.color} class="marker-shape" />
                  {:else if item.point.category === 'port'}
                    <polygon points="-8,-6 8,-6 0,9" fill={meta.color} class="marker-shape" />
                  {:else if item.point.category === 'inscription'}
                    <rect x="-5" y="-9" width="10" height="18" rx="2" fill={meta.color} class="marker-shape" />
                  {:else if item.point.category === 'monument'}
                    <polygon points="0,-9 8,-4 8,5 0,9 -8,5 -8,-4" fill={meta.color} class="marker-shape" />
                  {:else}
                    <circle r="7.5" fill={meta.color} class="marker-shape" />
                  {/if}
                  <text x="0" y="3.5" text-anchor="middle" class="marker-glyph" aria-hidden="true">
                    {item.point.isBoardMapPoint ? '★' : ''}
                  </text>
                  {#if showLabels}
                    <text x="11" y="4" class="marker-label">{item.point.name}</text>
                  {/if}
                </g>
              {/each}
            {:else}
              <!-- Drill Mode: show already-solved pins + optional blind targets + last guess -->
              {#each projectedPoints as item, idx (item.point.id)}
                {@const res = drillResults[item.point.id]}
                {#if res?.solved}
                  <g transform="translate({item.x} {item.y}) scale({1 / Math.sqrt(zoom)})">
                    <circle r="9" class="solved-pin" />
                    <text x="11" y="4" class="marker-label">{item.point.name}</text>
                  </g>
                {:else if showKeyboardTargets}
                  <g
                    class="blind-target"
                    transform="translate({item.x} {item.y}) scale({1 / Math.sqrt(zoom)})"
                    role="button"
                    tabindex="0"
                    aria-label="Candidate location {idx + 1} at {item.point.lat.toFixed(1)}°N, {item.point.lon.toFixed(1)}°E"
                    onclick={(e) => {
                      e.stopPropagation();
                      submitKeyboardCandidate(item);
                    }}
                    onkeydown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        submitKeyboardCandidate(item);
                      }
                    }}
                  >
                    <circle r="9" class="blind-target-circle" />
                    <text x="0" y="4" text-anchor="middle" class="blind-target-num">{idx + 1}</text>
                  </g>
                {/if}
              {/each}

              {#if lastGuess}
                <g transform="translate({lastGuess.x} {lastGuess.y}) scale({1 / Math.sqrt(zoom)})">
                  <circle r="6" class="guess-pin" />
                  <circle r="13" class="guess-ring" />
                </g>
              {/if}

              {#if projectedReticle}
                <g
                  transform="translate({projectedReticle.x} {projectedReticle.y}) scale({1 / Math.sqrt(zoom)})"
                  class="reticle-group"
                  aria-hidden="true"
                >
                  <line x1="-12" y1="0" x2="12" y2="0" class="reticle-line" />
                  <line x1="0" y1="-12" x2="0" y2="12" class="reticle-line" />
                  <circle r="7" class="reticle-ring" />
                </g>
              {/if}
            {/if}
          </g>
        </svg>

        <!-- Colorblind-safe Shape & Dash Legend -->
        <div class="legend-strip" aria-label="Cartographic symbol legend">
          <span class="legend-item">◆ INC Session</span>
          <span class="legend-item">▲ Satyagraha</span>
          <span class="legend-item">● Settlement</span>
          <span class="legend-item">■ Capital</span>
          <span class="legend-item">▼ Port</span>
          <span class="legend-item">▮ Inscription</span>
          <span class="legend-item">── Overland</span>
          <span class="legend-item">- - Maritime</span>
          <span class="legend-item">··· Riverine</span>
        </div>
      {/if}
    </div>

    <aside class="inspector-panel folio-card" aria-label="Cartography Inspector and Trade Controls">
      {#if selectedPoint}
        {@const cat = categoryMeta(selectedPoint.category)}
        <div class="inspector-card">
          <div class="inspector-head">
            <span class="brass-badge">{cat.glyph} {cat.label}</span>
            {#if selectedPoint.year !== undefined}
              <span class="brass-badge">{formatYear(selectedPoint.year)}</span>
            {/if}
          </div>
          <h3>{selectedPoint.name}</h3>
          {#if selectedPoint.era}
            <p class="meta-line"><strong>Era:</strong> {selectedPoint.era}</p>
          {/if}
          <p>{selectedPoint.description}</p>
          {#if selectedPoint.significance}
            <p class="sig-box"><strong>Historical Significance:</strong> {selectedPoint.significance}</p>
          {/if}
          {#if selectedPoint.plateId}
            <div class="plate-preview">
              <img
                src={plateImageUrl(selectedPoint.plateId)}
                alt="Archival plate linked to {selectedPoint.name}"
                loading="lazy"
              />
            </div>
          {/if}
        </div>
      {:else if selectedRoute}
        <div class="inspector-card">
          <div class="inspector-head">
            <span class="brass-badge">Route: {selectedRoute.kind}</span>
            {#if selectedRoute.era}
              <span class="brass-badge">{selectedRoute.era}</span>
            {/if}
          </div>
          <h3>{selectedRoute.name}</h3>
          <p>{selectedRoute.description}</p>
          {#if selectedRoute.commodities && selectedRoute.commodities.length > 0}
            <div class="commodities-list">
              <strong>Key Commodities:</strong>
              <div class="chip-row">
                {#each selectedRoute.commodities as commodity (commodity)}
                  <span class="brass-badge">{commodity}</span>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {/if}

      <!-- Site Index for instant keyboard/click selection -->
      <div class="sub-panel">
        <h4>Historical Sites ({mapData.points.length})</h4>
        <ul class="site-list">
          {#each mapData.points as pt (pt.id)}
            {@const c = categoryMeta(pt.category)}
            {@const solved = drillResults[pt.id]?.solved}
            <li>
              <button
                type="button"
                class="site-item-btn"
                class:active-item={selectedPointId === pt.id}
                onclick={() => {
                  selectedPointId = pt.id;
                  selectedRouteId = null;
                  playChime('tap');
                }}
              >
                <span>{c.glyph} {pt.name}</span>
                {#if mode === 'drill'}
                  <span class="status-pill">{solved ? '✓' : 'Pending'}</span>
                {:else if pt.isBoardMapPoint}
                  <span class="status-pill">Board</span>
                {/if}
              </button>
            </li>
          {/each}
        </ul>
      </div>

      <!-- Trade Routes & Monsoon Simulation -->
      {#if mapData.routes && mapData.routes.length > 0}
        <div class="sub-panel">
          <h4>Trade &amp; Movement Corridors</h4>
          <div class="route-toggles">
            {#each mapData.routes as route (route.id)}
              <div class="route-row">
                <label class="route-check">
                  <input
                    type="checkbox"
                    checked={activeRouteIds.includes(route.id)}
                    onchange={() => toggleRoute(route.id)}
                  />
                  <span>{route.name}</span>
                </label>
                <button
                  type="button"
                  class="inspect-mini"
                  onclick={() => {
                    selectedRouteId = route.id;
                    selectedPointId = null;
                  }}
                >
                  Inspect
                </button>
              </div>
            {/each}
          </div>

          <div class="monsoon-sim">
            <strong>Seasonal Navigation / Corridor Simulation</strong>
            <div class="chip-row">
              <button
                type="button"
                class={monsoonSeason === 'sw' ? 'btn-primary kbd-btn' : 'btn-secondary kbd-btn'}
                onclick={() => (monsoonSeason = 'sw')}
              >
                SW Monsoon / Summer Pass
              </button>
              <button
                type="button"
                class={monsoonSeason === 'ne' ? 'btn-primary kbd-btn' : 'btn-secondary kbd-btn'}
                onclick={() => (monsoonSeason = 'ne')}
              >
                NE Monsoon / Winter Caravan
              </button>
            </div>
            <p class="sim-note">
              {#if monsoonSeason === 'sw'}
                Southwest winds (Jun–Sep) propel coastal sailing eastward toward Gujarat and Peninsular ports; high mountain passes stay open.
              {:else}
                Northeast winds (Nov–Feb) favour westward Arabian Sea crossings toward Oman, Dilmun, and the Red Sea while dry river plains carry cart traffic.
              {/if}
            </p>
          </div>
        </div>
      {/if}
    </aside>
  </div>
</section>

<style>
  .map-strategist {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
  }

  .toolbar-left,
  .toolbar-right,
  .mode-switch {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .drill-banner {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    border-inline-start-color: var(--accent-terracotta);
  }

  .drill-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.75rem;
    align-items: flex-start;
  }

  .drill-sub {
    margin: 0.25rem 0 0;
    color: var(--ink-secondary);
    font-size: 0.92rem;
  }

  .drill-score-box {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    background: var(--bg-folio);
    padding: 0.5rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
  }

  .feedback-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.65rem 0.9rem;
    border-radius: var(--radius-sm);
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
  }

  .feedback-strip p {
    margin: 0;
    font-weight: 600;
  }

  .verdict-exact {
    border-color: var(--accent-emerald);
    border-inline-start: 4px solid var(--accent-emerald);
  }

  .verdict-close {
    border-color: var(--accent-brass);
    border-inline-start: 4px solid var(--accent-brass);
  }

  .verdict-far {
    border-color: var(--accent-terracotta);
    border-inline-start: 4px solid var(--accent-terracotta);
  }

  .keyboard-drill-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .kbd-label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--ink-secondary);
  }

  .kbd-btn {
    min-height: 36px;
    padding: 0.3rem 0.65rem;
    font-size: 0.84rem;
  }

  .workspace-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.75fr) minmax(280px, 1fr);
    gap: 1rem;
    align-items: start;
  }

  @media (max-width: 920px) {
    .workspace-grid {
      grid-template-columns: 1fr;
    }
  }

  .map-frame {
    padding: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .map-meta-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .zoom-readout {
    margin-inline-start: auto;
    font-family: var(--font-mono);
    font-size: 0.82rem;
    color: var(--ink-muted);
  }

  .cartography-svg {
    width: 100%;
    height: auto;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    touch-action: none;
    user-select: none;
  }

  .cartography-svg.drill-cursor {
    cursor: crosshair;
  }

  .ocean-bg {
    fill: var(--bg-folio);
  }

  .graticule-line {
    fill: none;
    stroke: var(--border-manuscript);
    stroke-width: 0.6;
    stroke-opacity: 0.55;
  }

  .land-polygon {
    fill: var(--bg-card);
    stroke: var(--border-brass);
    stroke-width: 1.25;
  }

  .relief-polygon {
    fill: var(--accent-brass);
    fill-opacity: 0.16;
    stroke: var(--accent-brass-ink);
    stroke-width: 0.7;
    stroke-dasharray: 2 2;
  }

  .river-line {
    fill: none;
    stroke: var(--brand-indigo);
    stroke-width: 1.5;
    stroke-opacity: 0.75;
    stroke-linecap: round;
  }

  .state-boundary {
    fill: none;
    stroke: var(--border-manuscript);
    stroke-width: 0.85;
  }

  .soi-overlay-state {
    fill: none;
    stroke: var(--accent-terracotta);
    stroke-width: 0.75;
    stroke-dasharray: 3 3;
    stroke-opacity: 0.75;
  }

  .soi-overlay-boundary {
    fill: none;
    stroke: var(--accent-terracotta);
    stroke-width: 1.8;
  }

  .basemap-route {
    fill: none;
    stroke: var(--ink-muted);
    stroke-width: 1.2;
    stroke-dasharray: 4 4;
    stroke-opacity: 0.5;
  }

  .chapter-route {
    fill: none;
    stroke-linecap: round;
    cursor: pointer;
    transition: stroke-opacity var(--transition-fast);
  }

  .route-selected {
    filter: drop-shadow(0 0 3px var(--focus-ring));
  }

  .route-animated {
    animation: routeFlow 14s linear infinite;
  }

  @keyframes routeFlow {
    to {
      stroke-dashoffset: -120;
    }
  }

  .map-marker {
    cursor: pointer;
  }

  .marker-shape {
    stroke: var(--bg-card);
    stroke-width: 1.6;
  }

  .marker-halo {
    fill: none;
    stroke: var(--focus-ring);
    stroke-width: 2;
  }

  .marker-glyph {
    fill: #ffffff;
    font-size: 8px;
    pointer-events: none;
  }

  .marker-label {
    fill: var(--ink-primary);
    font-size: 10.5px;
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--bg-card);
    stroke-width: 3px;
    stroke-linejoin: round;
  }

  .solved-pin {
    fill: var(--accent-emerald);
    stroke: #ffffff;
    stroke-width: 2;
  }

  .blind-target {
    cursor: pointer;
  }

  .blind-target-circle {
    fill: var(--bg-card);
    stroke: var(--brand-indigo);
    stroke-width: 2;
    stroke-dasharray: 3 2;
  }

  .blind-target-num {
    fill: var(--brand-indigo);
    font-size: 9px;
    font-weight: 700;
  }

  .guess-pin {
    fill: var(--accent-terracotta);
    stroke: #ffffff;
    stroke-width: 1.5;
  }

  .guess-ring {
    fill: none;
    stroke: var(--accent-terracotta);
    stroke-width: 1.5;
    stroke-dasharray: 3 2;
  }

  .reticle-line {
    stroke: var(--brand-indigo);
    stroke-width: 1.6;
  }

  .reticle-ring {
    fill: none;
    stroke: var(--brand-indigo);
    stroke-width: 1.2;
    stroke-dasharray: 2 2;
  }

  .legend-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    font-size: 0.78rem;
    color: var(--ink-secondary);
    padding-top: 0.25rem;
    border-top: 1px solid var(--border-manuscript);
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }

  .inspector-panel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .inspector-head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.5rem;
  }

  .meta-line {
    font-size: 0.88rem;
    color: var(--ink-secondary);
  }

  .sig-box {
    background: var(--bg-folio);
    padding: 0.6rem 0.75rem;
    border-radius: var(--radius-sm);
    font-size: 0.9rem;
  }

  .plate-preview img {
    width: 100%;
    max-height: 180px;
    object-fit: contain;
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.35rem;
  }

  .sub-panel {
    border-top: 1px solid var(--border-manuscript);
    padding-top: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .site-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .site-item-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    text-align: start;
    padding: 0.45rem 0.65rem;
    min-height: 40px;
    background: var(--bg-folio);
    color: var(--ink-primary);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 0.88rem;
  }

  .site-item-btn.active-item {
    border-color: var(--brand-indigo);
    border-inline-start: 4px solid var(--brand-indigo);
    font-weight: 600;
  }

  .status-pill {
    font-size: 0.75rem;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background: var(--bg-card);
    border: 1px solid var(--border-brass);
  }

  .route-toggles {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .route-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .route-check {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.86rem;
    cursor: pointer;
  }

  .inspect-mini {
    background: transparent;
    border: 1px solid var(--border-brass);
    color: var(--brand-indigo);
    border-radius: var(--radius-sm);
    padding: 0.2rem 0.5rem;
    cursor: pointer;
    font-size: 0.78rem;
  }

  .monsoon-sim {
    background: var(--bg-folio);
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius-sm);
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    font-size: 0.85rem;
  }

  .chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .sim-note {
    margin: 0;
    color: var(--ink-secondary);
  }

  .map-status {
    padding: 2.5rem 1rem;
    text-align: center;
    color: var(--ink-secondary);
  }
</style>
