<script lang="ts">
  import { playChime } from '../core/media/audio';
  import { settings } from '../core/settings.svelte';
  import type { MapPoint, TradeRoute } from '../core/content/schemas';
  import TopoMapCanvas from '../ui/TopoMapCanvas.svelte';
  import type { GameComponentProps, RouteWeaverPayload } from './types';

  let { card, lens, onComplete }: GameComponentProps<RouteWeaverPayload> = $props();

  let showSoiOverlay = $state(false);
  let attempts = $state(0);
  let submitted = $state(false);

  // Route-trace state
  let wovenIds = $state<string[]>([]);
  let animatingTravel = $state(false);
  let travellerCoords = $state<[number, number] | null>(null);
  let rafId = $state<number | null>(null);

  // Pinpoint state
  let reticleCoords = $state<[number, number]>([78.9, 22.5]);
  let guessPin = $state<{ lon: number; lat: number; verdict?: 'exact' | 'close' | 'far' } | null>(null);
  let pinDiagnostic = $state<string | null>(null);
  let pinCorrect = $state(false);

  const targetPoint = $derived<MapPoint | undefined>(
    card.payload.points.find((p) => p.id === card.payload.targetPointId) ?? card.payload.points[0],
  );

  const targetRoute = $derived<TradeRoute | undefined>(
    card.payload.routes?.find((r) => r.id === card.payload.targetRouteId) ?? card.payload.routes?.[0],
  );

  const expectedWaypointIds = $derived.by(() => {
    const pointMap = new Set(card.payload.points.map((p) => p.id));
    const explicit = (card.payload.waypointIds ?? []).filter((id) => pointMap.has(id));
    if (explicit.length >= 2) return explicit;
    return card.payload.points.slice(0, Math.min(3, card.payload.points.length)).map((p) => p.id);
  });

  const expectedPoints = $derived(
    expectedWaypointIds
      .map((id) => card.payload.points.find((p) => p.id === id))
      .filter((p): p is MapPoint => Boolean(p)),
  );

  const wovenPoints = $derived(
    wovenIds
      .map((id) => card.payload.points.find((p) => p.id === id))
      .filter((p): p is MapPoint => Boolean(p)),
  );

  const liveRoutes = $derived.by((): TradeRoute[] => {
    const base = card.payload.routes ?? [];
    if (card.payload.mode !== 'route-trace' || wovenPoints.length < 2) {
      return base;
    }
    const woven: TradeRoute = {
      id: '__woven-corridor__',
      name: 'Your Woven Corridor',
      kind: targetRoute?.kind ?? 'overland',
      coordinates: wovenPoints.map((p) => [p.lon, p.lat]),
      description: 'Learner-traced corridor',
    };
    return [...base, woven];
  });

  const activeRouteIds = $derived.by(() => {
    if (card.payload.mode === 'route-trace') {
      return wovenPoints.length >= 2 ? ['__woven-corridor__'] : [];
    }
    return card.payload.routes?.map((r) => r.id) ?? [];
  });

  const toleranceKm = $derived(
    card.payload.toleranceKm ?? (card.payload.basemap === 'world-trade-routes' ? 250 : 175),
  );

  $effect(() => {
    void card.id;
    showSoiOverlay = false;
    attempts = 0;
    submitted = false;
    wovenIds = [];
    animatingTravel = false;
    travellerCoords = null;
    guessPin = null;
    pinDiagnostic = null;
    pinCorrect = false;
    reticleCoords = card.payload.basemap === 'world-trade-routes' ? [56.0, 26.0] : [78.9, 22.5];

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  });

  function haversineKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
    const R = 6371;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function bearingText(lon1: number, lat1: number, lon2: number, lat2: number): string {
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    const ns = Math.abs(dLat) < 0.6 ? '' : dLat > 0 ? 'North' : 'South';
    const ew = Math.abs(dLon) < 0.6 ? '' : dLon > 0 ? 'East' : 'West';
    return `${ns}${ns && ew ? '-' : ''}${ew}` || 'close by';
  }

  function dropPin(lon: number, lat: number) {
    if (submitted || !targetPoint) return;
    attempts += 1;
    reticleCoords = [Number(lon.toFixed(2)), Number(lat.toFixed(2))];

    const distanceKm = haversineKm(lon, lat, targetPoint.lon, targetPoint.lat);
    const isExact = distanceKm <= toleranceKm;
    const verdict: 'exact' | 'close' | 'far' = isExact
      ? 'exact'
      : distanceKm <= toleranceKm * 2
        ? 'close'
        : 'far';

    guessPin = { lon, lat, verdict };
    pinCorrect = isExact;
    submitted = true;

    const dir = bearingText(lon, lat, targetPoint.lon, targetPoint.lat);
    pinDiagnostic = isExact
      ? `Pin landed ${distanceKm} km from ${targetPoint.name} (within ${toleranceKm} km).`
      : `Pin is ${distanceKm} km away — target lies ${dir} (${targetPoint.name}).`;

    playChime(isExact ? 'corroborate' : 'error');

    onComplete({
      correct: isExact,
      attempts,
      selectedAnswer: { lon, lat, distanceKm, targetId: targetPoint.id },
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: card.bigSixTag ?? 'significance',
    });
  }

  function nudgeReticle(dLon: number, dLat: number) {
    if (submitted) return;
    reticleCoords = [
      Number(Math.max(-170, Math.min(170, reticleCoords[0] + dLon)).toFixed(2)),
      Number(Math.max(-60, Math.min(75, reticleCoords[1] + dLat)).toFixed(2)),
    ];
    playChime('tap');
  }

  function onReticleKeydown(e: KeyboardEvent) {
    if (submitted || card.payload.mode !== 'pinpoint') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const step = e.shiftKey ? 2.5 : 1.0;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      nudgeReticle(0, step);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      nudgeReticle(0, -step);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nudgeReticle(-step, 0);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      nudgeReticle(step, 0);
    }
  }

  function toggleWaypoint(point: MapPoint) {
    if (submitted) return;
    playChime('tap');
    if (wovenIds.includes(point.id)) {
      wovenIds = wovenIds.filter((id) => id !== point.id);
    } else {
      wovenIds = [...wovenIds, point.id];
    }
  }

  function checkRouteMatch(): boolean {
    if (wovenIds.length !== expectedWaypointIds.length) return false;
    const forward = wovenIds.every((id, idx) => id === expectedWaypointIds[idx]);
    if (forward) return true;
    if (lens === 'explorer') {
      const reversed = [...expectedWaypointIds].reverse();
      return wovenIds.every((id, idx) => id === reversed[idx]);
    }
    return false;
  }

  function finishRouteTrace() {
    if (submitted || wovenPoints.length < 2) return;
    attempts += 1;
    submitted = true;
    const isCorrect = checkRouteMatch();
    playChime(isCorrect ? 'corroborate' : 'error');

    const emitOutcome = () => {
      onComplete({
        correct: isCorrect,
        attempts,
        selectedAnswer: wovenIds,
        takeaway: card.takeaway,
        examFact: card.examFact,
        sourceRefId: card.sourceRefId,
        bigSixTag: card.bigSixTag ?? 'cause_consequence',
      });
    };

    if (settings.reducedMotion || wovenPoints.length < 2) {
      travellerCoords = [
        wovenPoints[wovenPoints.length - 1].lon,
        wovenPoints[wovenPoints.length - 1].lat,
      ];
      emitOutcome();
      return;
    }

    animatingTravel = true;
    const coords = wovenPoints.map((p) => [p.lon, p.lat] as [number, number]);
    const totalSegments = coords.length - 1;
    const durationMs = 650;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const scaled = t * totalSegments;
      const segIdx = Math.min(totalSegments - 1, Math.floor(scaled));
      const localT = scaled - segIdx;
      const [x1, y1] = coords[segIdx];
      const [x2, y2] = coords[segIdx + 1];
      travellerCoords = [x1 + (x2 - x1) * localT, y1 + (y2 - y1) * localT];

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        animatingTravel = false;
        emitOutcome();
      }
    };

    rafId = requestAnimationFrame(step);
  }

  const routeVehicleLabel = $derived(
    targetRoute?.kind === 'maritime'
      ? '⛵ Maritime Vessel'
      : targetRoute?.kind === 'riverine'
        ? '🛶 River Barge'
        : '🐪 Overland Caravan',
  );
</script>

<svelte:window onkeydown={onReticleKeydown} />

<div class="weaver-shell">
  <div class="weaver-toolbar">
    <div class="mode-badges">
      <span class="brass-badge">
        {card.payload.mode === 'route-trace' ? routeVehicleLabel : `📍 Pinpoint (±${toleranceKm} km)`}
      </span>
      {#if card.payload.mode === 'route-trace' && targetRoute?.name}
        <span class="route-title">{targetRoute.name}</span>
      {/if}
    </div>

    {#if card.payload.basemap === 'india-physical-relief'}
      <label class="soi-toggle">
        <input type="checkbox" bind:checked={showSoiOverlay} />
        <span>Compare with Present-Day India (SoI)</span>
      </label>
    {/if}
  </div>

  <TopoMapCanvas
    basemap={card.payload.basemap}
    points={card.payload.mode === 'pinpoint' ? (submitted ? card.payload.points : []) : card.payload.points}
    routes={liveRoutes}
    activeRouteIds={activeRouteIds}
    selectedPointId={card.payload.mode === 'route-trace' ? (wovenIds[wovenIds.length - 1] ?? null) : null}
    selectedRouteId={card.payload.mode === 'route-trace' && wovenPoints.length >= 2 ? '__woven-corridor__' : null}
    showSoiOverlay={showSoiOverlay}
    hidePointLabels={card.payload.mode === 'pinpoint'}
    solvedPointIds={card.payload.mode === 'pinpoint' ? (submitted && pinCorrect && targetPoint ? [targetPoint.id] : []) : wovenIds}
    reticleMode={card.payload.mode === 'pinpoint' || animatingTravel}
    reticleCoords={card.payload.mode === 'pinpoint' ? reticleCoords : travellerCoords}
    guessPin={card.payload.mode === 'pinpoint' ? guessPin : null}
    onSelectPoint={card.payload.mode === 'route-trace' ? toggleWaypoint : undefined}
    onMapClick={card.payload.mode === 'pinpoint' ? dropPin : undefined}
  />

  {#if card.payload.mode === 'pinpoint'}
    <div
      class="reticle-panel folio-card"
      role="group"
      aria-label="Keyboard map reticle controls. Use arrow keys to move and Drop Pin button to place."
    >
      <div class="nudge-group">
        <button type="button" class="btn-secondary nudge-btn" disabled={submitted} onclick={() => nudgeReticle(0, 1.2)}>N ↑</button>
        <button type="button" class="btn-secondary nudge-btn" disabled={submitted} onclick={() => nudgeReticle(0, -1.2)}>S ↓</button>
        <button type="button" class="btn-secondary nudge-btn" disabled={submitted} onclick={() => nudgeReticle(-1.2, 0)}>W ←</button>
        <button type="button" class="btn-secondary nudge-btn" disabled={submitted} onclick={() => nudgeReticle(1.2, 0)}>E →</button>
      </div>

      <button
        type="button"
        class="btn-primary"
        disabled={submitted}
        onclick={() => dropPin(reticleCoords[0], reticleCoords[1])}
      >
        Drop Pin ({reticleCoords[1].toFixed(1)}°N, {reticleCoords[0].toFixed(1)}°E)
      </button>
    </div>

    {#if pinDiagnostic}
      <p class="diagnostic-strip" role="status">{pinDiagnostic}</p>
    {/if}
  {:else}
    <div class="folio-card trace-panel">
      <div class="trace-header">
        <strong>
          Tap {expectedWaypointIds.length} waypoints in order ({wovenIds.length}/{expectedWaypointIds.length}):
        </strong>
        {#if lens === 'explorer' && expectedPoints.length > 0}
          <span class="route-guide">
            Guide: {expectedPoints.map((p) => p.name).join(' → ')}
          </span>
        {/if}
      </div>

      <div class="waypoint-chips" role="group" aria-label="Accessible waypoint selector">
        {#each card.payload.points as pt (pt.id)}
          {@const orderIdx = wovenIds.indexOf(pt.id)}
          <button
            type="button"
            class="waypoint-btn"
            class:is-picked={orderIdx !== -1}
            aria-pressed={orderIdx !== -1}
            disabled={submitted}
            onclick={() => toggleWaypoint(pt)}
          >
            {#if orderIdx !== -1}
              <span class="seq-num">{orderIdx + 1}</span>
            {/if}
            <span>{pt.name}</span>
          </button>
        {/each}
      </div>

      <div class="trace-actions">
        <button
          type="button"
          class="btn-secondary"
          disabled={submitted || wovenIds.length === 0}
          onclick={() => { wovenIds = wovenIds.slice(0, -1); }}
        >
          Undo Last
        </button>
        <button
          type="button"
          class="btn-secondary"
          disabled={submitted || wovenIds.length === 0}
          onclick={() => { wovenIds = []; }}
        >
          Reset
        </button>
        <button
          type="button"
          class="btn-primary"
          disabled={submitted || wovenIds.length < 2}
          onclick={finishRouteTrace}
        >
          Weave Route
        </button>
      </div>
    </div>
  {/if}
</div>

<style>
  .weaver-shell {
    display: grid;
    gap: 0.85rem;
  }

  .weaver-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .mode-badges {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .route-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .soi-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--brand-indigo);
    cursor: pointer;
    min-height: 36px;
  }

  .reticle-panel {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
  }

  .nudge-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .nudge-btn {
    min-height: 40px;
    padding-inline: 0.75rem;
    font-size: 0.86rem;
  }

  .diagnostic-strip {
    margin: 0;
    padding: 0.65rem 0.9rem;
    border-radius: var(--radius-md);
    background: var(--bg-folio);
    border: 1px solid var(--border-brass);
    font-weight: 700;
    font-size: 0.92rem;
  }

  .trace-panel {
    display: grid;
    gap: 0.75rem;
  }

  .trace-header {
    display: grid;
    gap: 0.25rem;
    font-size: 0.92rem;
  }

  .route-guide {
    font-size: 0.84rem;
    color: var(--ink-muted);
  }

  .waypoint-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .waypoint-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 40px;
    padding: 0.4rem 0.75rem;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background: var(--bg-folio);
    color: var(--ink-primary);
    font-weight: 600;
    font-size: 0.86rem;
    cursor: pointer;
  }

  .waypoint-btn.is-picked {
    background: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .waypoint-btn.is-picked {
    color: #0b0f14;
  }

  .seq-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 999px;
    background: var(--accent-brass);
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 800;
  }

  .trace-actions {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
</style>
