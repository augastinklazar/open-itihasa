<script lang="ts">
  import { navigate, routeHref } from '../../app/router';
  import {
    loadAllPlayableUnitsSummary,
    loadChapterMeta,
    loadMediaManifest,
    plateImageUrl,
    type PlayableUnitSummary,
  } from '../../core/curriculum/loader';
  import type {
    CitationEntry,
    MediaPlate,
    MuseumUnlock,
  } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { computeRelicPolish } from '../../core/progression/srs';
  import { settings } from '../../core/settings.svelte';
  import { listMuseumUnlocks, updateMuseumNote } from '../../core/storage/db';
  import ProgressRing from '../../ui/ProgressRing.svelte';
  import RestorationSprint from './RestorationSprint.svelte';

  const PLATE_W = 800;
  const PLATE_H = 560;
  const ZOOM_LEVELS = [1, 1.5, 2, 3] as const;
  type ZoomLevel = (typeof ZOOM_LEVELS)[number];

  interface LinkedChapterDetail {
    unit: PlayableUnitSummary;
    citations: CitationEntry[];
  }

  let plates = $state<MediaPlate[]>([]);
  let unlocksByPlate = $state<Record<string, MuseumUnlock>>({});
  let unitsById = $state<Record<string, PlayableUnitSummary>>({});
  let filterMode = $state<'all' | 'unlocked' | 'locked'>('all');
  let noteDrafts = $state<Record<string, string>>({});
  let savedFlag = $state<Record<string, boolean>>({});

  let zoomedPlate = $state<MediaPlate | null>(null);
  let zoomLevel = $state<ZoomLevel>(1);
  let panNormX = $state(0);
  let panNormY = $state(0);
  let dragging = $state(false);
  let dragStart = $state<{ x: number; y: number; panX: number; panY: number } | null>(null);
  let stageEl = $state<HTMLDivElement | null>(null);
  let linkedDetails = $state<LinkedChapterDetail[]>([]);
  let loadingCitations = $state(false);

  let loading = $state(true);
  let loadError = $state<string | null>(null);

  let sprintOpen = $state(false);
  let sprintTargetPlates = $state<MediaPlate[]>([]);
  let refreshTick = $state(0);
  let recentlyRestoredIds = $state<string[]>([]);

  function tr(key: string, fallback: string, params?: Record<string, string | number>): string {
    const res = t(key, params, $i18n.dict);
    if (res !== key) return res;
    if (!params) return fallback;
    let out = fallback;
    for (const [k, v] of Object.entries(params)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
    return out;
  }

  function safeExternalUrl(raw?: string): string | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    return trimmed.startsWith('https://') || trimmed.startsWith('http://') ? trimmed : null;
  }

  $effect(() => {
    const profileId = settings.activeProfileId;
    void refreshTick;
    let cancelled = false;
    loading = true;
    loadError = null;

    void Promise.all([
      loadMediaManifest(),
      listMuseumUnlocks(profileId),
      loadAllPlayableUnitsSummary().catch(() => [] as PlayableUnitSummary[]),
    ])
      .then(([manifest, unlocks, units]) => {
        if (cancelled) return;
        plates = manifest.plates;
        const map: Record<string, MuseumUnlock> = {};
        const drafts: Record<string, string> = {};
        for (const item of unlocks) {
          map[item.plateId] = item;
          drafts[item.plateId] = item.personalNote ?? '';
        }
        const unitMap: Record<string, PlayableUnitSummary> = {};
        for (const u of units) {
          unitMap[u.id] = u;
        }
        unlocksByPlate = map;
        noteDrafts = drafts;
        unitsById = unitMap;
        loading = false;
      })
      .catch((err) => {
        if (!cancelled) {
          loadError =
            err instanceof Error
              ? err.message
              : tr('museum.loadError', 'Unable to load Sangrahalaya manifest.');
          loading = false;
        }
      });

    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    const plate = zoomedPlate;
    if (!plate) {
      linkedDetails = [];
      loadingCitations = false;
      return;
    }

    let cancelled = false;
    const matchedUnits = plate.chapterIds
      .map((cid) => unitsById[cid])
      .filter((u): u is PlayableUnitSummary => Boolean(u));

    if (matchedUnits.length === 0) {
      linkedDetails = [];
      loadingCitations = false;
      return;
    }

    loadingCitations = true;
    void Promise.all(
      matchedUnits.map(async (unit) => {
        try {
          const meta = await loadChapterMeta(unit.grade, unit.slug);
          return { unit, citations: meta.citations ?? [] };
        } catch {
          return { unit, citations: [] };
        }
      }),
    ).then((rows) => {
      if (!cancelled) {
        linkedDetails = rows;
        loadingCitations = false;
      }
    });

    return () => {
      cancelled = true;
    };
  });

  const unlockedPlates = $derived(plates.filter((p) => Boolean(unlocksByPlate[p.id])));
  const unlockedCount = $derived(unlockedPlates.length);

  const dustyPlates = $derived(
    unlockedPlates.filter((plate) => {
      const unlock = unlocksByPlate[plate.id];
      if (!unlock) return false;
      return computeRelicPolish(unlock, Date.now(), settings.simulateDust).needsRestoration;
    }),
  );

  const visiblePlates = $derived(
    plates.filter((plate) => {
      const isUnlocked = Boolean(unlocksByPlate[plate.id]);
      if (filterMode === 'unlocked') return isUnlocked;
      if (filterMode === 'locked') return !isUnlocked;
      return true;
    }),
  );

  const radarViewport = $derived.by(() => {
    const z = zoomLevel;
    const uMin = Math.max(0, Math.min(1 - 1 / z, 0.5 - (0.5 + panNormX) / z));
    const vMin = Math.max(0, Math.min(1 - 1 / z, 0.5 - (0.5 + panNormY) / z));
    return {
      x: Number((uMin * PLATE_W).toFixed(1)),
      y: Number((vMin * PLATE_H).toFixed(1)),
      width: Number((PLATE_W / z).toFixed(1)),
      height: Number((PLATE_H / z).toFixed(1)),
      pctX: Math.round(uMin * 100),
      pctY: Math.round(vMin * 100),
    };
  });

  function clampPan(nx: number, ny: number, z: number): [number, number] {
    if (z <= 1) return [0, 0];
    const maxOffset = (z - 1) / 2;
    return [
      Math.max(-maxOffset, Math.min(maxOffset, nx)),
      Math.max(-maxOffset, Math.min(maxOffset, ny)),
    ];
  }

  function setZoom(next: ZoomLevel) {
    zoomLevel = next;
    [panNormX, panNormY] = clampPan(panNormX, panNormY, next);
  }

  function stepZoom(dir: 1 | -1) {
    const idx = ZOOM_LEVELS.indexOf(zoomLevel);
    const nextIdx = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, idx + dir));
    setZoom(ZOOM_LEVELS[nextIdx]);
  }

  function openZoom(plate: MediaPlate) {
    zoomedPlate = plate;
    zoomLevel = 1;
    panNormX = 0;
    panNormY = 0;
    dragging = false;
    dragStart = null;
    playChime('tap');
  }

  function closeZoom() {
    zoomedPlate = null;
    dragging = false;
    dragStart = null;
  }

  function handleStagePointerDown(e: PointerEvent) {
    if (e.button !== 0 || zoomLevel <= 1) return;
    dragging = true;
    dragStart = { x: e.clientX, y: e.clientY, panX: panNormX, panY: panNormY };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function handleStagePointerMove(e: PointerEvent) {
    if (!dragging || !dragStart || !stageEl || zoomLevel <= 1) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nextX = dragStart.panX + (e.clientX - dragStart.x) / rect.width;
    const nextY = dragStart.panY + (e.clientY - dragStart.y) / rect.height;
    [panNormX, panNormY] = clampPan(nextX, nextY, zoomLevel);
  }

  function handleStagePointerUp(e: PointerEvent) {
    dragging = false;
    dragStart = null;
    if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }
  }

  function handleRadarClick(e: MouseEvent) {
    if (zoomLevel <= 1) return;
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ru = (e.clientX - rect.left) / rect.width;
    const rv = (e.clientY - rect.top) / rect.height;
    [panNormX, panNormY] = clampPan((0.5 - ru) * zoomLevel, (0.5 - rv) * zoomLevel, zoomLevel);
  }

  function handleLightboxKeydown(e: KeyboardEvent) {
    if (!zoomedPlate) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const panStep = e.shiftKey ? 0.18 : 0.09;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeZoom();
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      stepZoom(1);
    } else if (e.key === '-') {
      e.preventDefault();
      stepZoom(-1);
    } else if (e.key === '0') {
      e.preventDefault();
      setZoom(1);
    } else if (zoomLevel > 1) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        [panNormX, panNormY] = clampPan(panNormX + panStep, panNormY, zoomLevel);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        [panNormX, panNormY] = clampPan(panNormX - panStep, panNormY, zoomLevel);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        [panNormX, panNormY] = clampPan(panNormX, panNormY + panStep, zoomLevel);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        [panNormX, panNormY] = clampPan(panNormX, panNormY - panStep, zoomLevel);
      }
    }
  }

  async function saveCurationNote(plateId: string) {
    const text = (noteDrafts[plateId] ?? '').trim();
    await updateMuseumNote(settings.activeProfileId, plateId, text);
    const existing = unlocksByPlate[plateId];
    if (existing) {
      unlocksByPlate = {
        ...unlocksByPlate,
        [plateId]: { ...existing, personalNote: text },
      };
    }
    savedFlag = { ...savedFlag, [plateId]: true };
    playChime('discover');
  }

  function launchRestorationSprint(targets: MediaPlate[]) {
    if (targets.length === 0) return;
    sprintTargetPlates = targets;
    sprintOpen = true;
    playChime('tap');
  }

  function dustClass(tier: 'gleaming' | 'light-dust' | 'tarnished'): string {
    if (tier === 'tarnished') return 'relic-tarnished';
    if (tier === 'light-dust') return 'relic-light-dust';
    return 'relic-gleaming';
  }

  function dustLabel(tier: 'gleaming' | 'light-dust' | 'tarnished'): string {
    if (tier === 'tarnished') return t('sangrahalaya.tarnished', undefined, $i18n.dict);
    if (tier === 'light-dust') return t('sangrahalaya.lightDust', undefined, $i18n.dict);
    return t('sangrahalaya.gleaming', undefined, $i18n.dict);
  }

  const zoomedUnlock = $derived(zoomedPlate ? unlocksByPlate[zoomedPlate.id] : undefined);
  const zoomedPolish = $derived(
    zoomedUnlock ? computeRelicPolish(zoomedUnlock, Date.now(), settings.simulateDust) : null,
  );
</script>

<svelte:window onkeydown={handleLightboxKeydown} />

<div class="container-lab museum-layout">
  <header class="folio-card museum-header">
    <div>
      <span class="brass-badge">
        {tr('museum.curatorTableBadge', 'Curator Table')} ·
        <span class="tabular-num">{unlockedCount} / {plates.length}</span>
        {tr('museum.accessioned', 'Accessioned')}
      </span>
      <h1>{t('museum.title', undefined, $i18n.dict)}</h1>
      <p class="subtitle">{t('museum.subtitle', undefined, $i18n.dict)}</p>
    </div>

    <div class="header-tools">
      <label class="dust-toggle">
        <input
          type="checkbox"
          checked={settings.simulateDust}
          onchange={(e) => {
            settings.setSimulateDust(e.currentTarget.checked);
            playChime('tap');
          }}
        />
        <span>{t('sangrahalaya.simulateDust', undefined, $i18n.dict)}</span>
      </label>

      {#if unlockedPlates.length > 0}
        <button
          type="button"
          class={dustyPlates.length > 0 ? 'btn-primary' : 'btn-secondary'}
          onclick={() =>
            launchRestorationSprint(dustyPlates.length > 0 ? dustyPlates : unlockedPlates)}
        >
          {tr('sangrahalaya.sprintButton', '60s Restoration Sprint')}
          ({dustyPlates.length > 0
            ? tr('sangrahalaya.dustyCount', '{count} Dusty', { count: dustyPlates.length })
            : tr('sangrahalaya.polishAll', 'Polish All')})
        </button>
      {/if}
    </div>
  </header>

  <div class="filter-group" role="group" aria-label={tr('museum.filterAria', 'Filter museum plates')}>
    <button
      type="button"
      class="btn-secondary filter-btn"
      class:active-filter={filterMode === 'all'}
      aria-pressed={filterMode === 'all'}
      onclick={() => {
        filterMode = 'all';
      }}
    >
      {tr('museum.filterAll', 'All')} (<span class="tabular-num">{plates.length}</span>)
    </button>
    <button
      type="button"
      class="btn-secondary filter-btn"
      class:active-filter={filterMode === 'unlocked'}
      aria-pressed={filterMode === 'unlocked'}
      onclick={() => {
        filterMode = 'unlocked';
      }}
    >
      {tr('museum.filterUnlocked', 'Unlocked')} (<span class="tabular-num">{unlockedCount}</span>)
    </button>
    <button
      type="button"
      class="btn-secondary filter-btn"
      class:active-filter={filterMode === 'locked'}
      aria-pressed={filterMode === 'locked'}
      onclick={() => {
        filterMode = 'locked';
      }}
    >
      {tr('museum.filterLocked', 'Locked')} (<span class="tabular-num">{plates.length - unlockedCount}</span>)
    </button>
  </div>

  {#if loading}
    <div class="folio-card" role="status" aria-live="polite">
      <p>{tr('museum.loading', 'Loading archival plates…')}</p>
    </div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">
      <p>{loadError}</p>
    </div>
  {:else}
    <div class="plate-grid">
      {#each visiblePlates as plate, idx (plate.id)}
        {@const unlock = unlocksByPlate[plate.id]}
        {@const polish = unlock
          ? computeRelicPolish(unlock, Date.now(), settings.simulateDust)
          : null}
        {@const justRestored = recentlyRestoredIds.includes(plate.id)}
        <article
          class="folio-card plate-card reveal-up"
          class:locked={!unlock}
          class:just-restored={justRestored}
          style={`--stagger-index: ${Math.min(idx, 6)}`}
        >
          <div class="plate-matboard">
            <span class="reg-tick reg-tl" aria-hidden="true"></span>
            <span class="reg-tick reg-tr" aria-hidden="true"></span>
            <span class="reg-tick reg-bl" aria-hidden="true"></span>
            <span class="reg-tick reg-br" aria-hidden="true"></span>

            <div class="plate-frame {polish ? dustClass(polish.dustTier) : ''}">
              {#if unlock && polish}
                <button
                  type="button"
                  class="plate-zoom-trigger"
                  onclick={() => openZoom(plate)}
                  aria-label={`${tr('museum.openCuratorTable', 'Curator Table · Zoom')} — ${plate.title}`}
                >
                  <img
                    src={plateImageUrl(plate.id)}
                    alt={plate.alt_text}
                    class="plate-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <span class="zoom-hint">{tr('museum.openCuratorTable', 'Curator Table · Zoom')}</span>
                </button>
              {:else}
                <div class="locked-silhouette" role="img" aria-label={`Locked specimen: ${plate.title}`}>
                  <svg viewBox="0 0 240 160" class="silhouette-svg" aria-hidden="true">
                    <rect x="8" y="8" width="224" height="144" rx="8" fill="none" stroke="currentColor" stroke-dasharray="6 4" stroke-width="2" />
                    <circle cx="120" cy="72" r="24" fill="none" stroke="currentColor" stroke-width="2" />
                    <path d="M108 72 h24 M120 60 v24" stroke="currentColor" stroke-width="2" />
                  </svg>
                  <span class="locked-badge">{plate.accession_id} · {tr('museum.lockedBadge', 'Locked Specimen')}</span>
                </div>
              {/if}
            </div>
          </div>

          <div class="plate-body">
            <div class="plate-top-row">
              <div class="plate-tags">
                <span class="brass-badge tabular-num">{plate.accession_id}</span>
                <span class="brass-badge">{plate.era}</span>
                {#if polish}
                  <span
                    class="dust-badge"
                    class:is-gleaming={polish.dustTier === 'gleaming'}
                    class:is-light={polish.dustTier === 'light-dust'}
                    class:is-tarnished={polish.dustTier === 'tarnished'}
                  >
                    {dustLabel(polish.dustTier)}
                  </span>
                {/if}
              </div>

              {#if polish}
                <ProgressRing
                  value={polish.polishPct}
                  max={100}
                  size={48}
                  strokeWidth={4}
                  tone={polish.dustTier === 'gleaming'
                    ? 'emerald'
                    : polish.dustTier === 'light-dust'
                      ? 'brass'
                      : 'terracotta'}
                  label={`${plate.title} polish ${polish.polishPct}%`}
                />
              {/if}
            </div>

            <h2>{plate.title}</h2>
            <p class="plate-region">{plate.region}</p>

            {#if unlock && polish}
              <div class="card-action-row">
                <button
                  type="button"
                  class="btn-secondary inspect-btn"
                  onclick={() => openZoom(plate)}
                >
                  {tr('museum.inspectPlate', 'Inspect Plate')}
                </button>
                {#if polish.needsRestoration}
                  <button
                    type="button"
                    class="btn-primary polish-btn"
                    onclick={() => launchRestorationSprint([plate])}
                  >
                    {t('sangrahalaya.polishRelic', undefined, $i18n.dict)}
                  </button>
                {/if}
              </div>

              <dl class="accession-meta">
                <div>
                  <dt>{t('museum.licenseLabel', undefined, $i18n.dict)}</dt>
                  <dd>{plate.license}</dd>
                </div>
                <div>
                  <dt>{t('museum.provenanceLabel', undefined, $i18n.dict)}</dt>
                  <dd>{plate.attribution}</dd>
                </div>
                <div>
                  <dt>{tr('museum.sourceArchiveLabel', 'Source Archive')}</dt>
                  <dd>
                    {#if safeExternalUrl(plate.source_url)}
                      <a href={safeExternalUrl(plate.source_url) ?? undefined} target="_blank" rel="noopener noreferrer">
                        {tr('museum.archiveReferenceLink', 'Archival Provenance Record')}
                      </a>
                    {:else}
                      <span>{plate.source_url}</span>
                    {/if}
                  </dd>
                </div>
              </dl>

              <p class="alt-description">{plate.alt_text}</p>

              <div class="curation-note">
                <label for={`note-${plate.id}`} class="note-label">
                  {tr('museum.curationNoteLabel', 'Personal Curation Note')}
                </label>
                <textarea
                  id={`note-${plate.id}`}
                  rows="2"
                  class="note-input"
                  value={noteDrafts[plate.id] ?? ''}
                  oninput={(e) => {
                    noteDrafts = { ...noteDrafts, [plate.id]: e.currentTarget.value };
                    savedFlag = { ...savedFlag, [plate.id]: false };
                  }}
                  placeholder={tr('museum.curationNotePlaceholder', 'Add an observation about materials, script, or provenance...')}
                ></textarea>
                <div class="note-actions">
                  <button
                    type="button"
                    class="btn-secondary"
                    onclick={() => {
                      void saveCurationNote(plate.id);
                    }}
                  >
                    {tr('museum.saveNoteBtn', 'Save Curation Note')}
                  </button>
                  {#if savedFlag[plate.id]}
                    <span class="saved-tag" role="status">{tr('museum.savedTag', 'Saved')}</span>
                  {/if}
                </div>
              </div>
            {:else}
              <p class="locked-help">{t('museum.lockedLabel', undefined, $i18n.dict)}</p>
              <div class="locked-chapters">
                <span>{tr('museum.linkedUnits', 'Linked Units')}:</span>
                <div class="linked-unit-chips">
                  {#each plate.chapterIds as cid (cid)}
                    {@const unit = unitsById[cid]}
                    {#if unit}
                      <a
                        class="unit-link-chip"
                        href={routeHref({ name: 'lesson', grade: unit.grade, slug: unit.slug, lessonIndex: 0 })}
                      >
                        Class {unit.grade} · {unit.title}
                      </a>
                    {:else}
                      <span class="code-chip">{cid}</span>
                    {/if}
                  {/each}
                </div>
              </div>
            {/if}
          </div>
        </article>
      {/each}
    </div>
  {/if}
</div>

<RestorationSprint
  open={sprintOpen}
  targetPlates={sprintTargetPlates}
  onClose={() => {
    sprintOpen = false;
  }}
  onPolished={() => {
    recentlyRestoredIds = sprintTargetPlates.map((p) => p.id);
    refreshTick += 1;
  }}
/>

{#if zoomedPlate}
  <div
    class="lightbox-backdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="lightbox-title"
  >
    <div class="lightbox-panel curator-table">
      <header class="lightbox-head">
        <div class="lightbox-title-col">
          <div class="curator-badges">
            <span class="brass-badge tabular-num">{zoomedPlate.accession_id}</span>
            <span class="brass-badge">{zoomedPlate.license}</span>
            <span class="brass-badge">{zoomedPlate.era}</span>
          </div>
          <h2 id="lightbox-title">{zoomedPlate.title}</h2>
          <p class="curator-region">{zoomedPlate.region}</p>
        </div>

        <div class="zoom-controls" role="group" aria-label={tr('museum.zoomControls', 'Plate zoom and pan controls')}>
          {#each ZOOM_LEVELS as z (z)}
            <button
              type="button"
              class="btn-secondary zoom-btn"
              class:is-zoom-active={zoomLevel === z}
              aria-pressed={zoomLevel === z}
              onclick={() => setZoom(z)}
            >
              {z}×
            </button>
          {/each}
          <button
            type="button"
            class="btn-secondary zoom-btn"
            aria-label={tr('museum.zoomReset', 'Reset pan and zoom')}
            disabled={zoomLevel === 1 && panNormX === 0 && panNormY === 0}
            onclick={() => setZoom(1)}
          >
            {tr('museum.resetBtn', 'Reset')}
          </button>
          <button
            type="button"
            class="btn-primary close-lightbox-btn"
            onclick={closeZoom}
          >
            {tr('museum.closeBtn', 'Close')}
          </button>
        </div>
      </header>

      <div class="curator-workspace">
        <div class="stage-column">
          <div
            bind:this={stageEl}
            class="lightbox-viewport"
            class:can-pan={zoomLevel > 1}
            class:is-panning={dragging}
            role="region"
            aria-roledescription="interactive pan and zoom canvas"
            aria-label={tr('museum.panStageAria', 'Specimen pan and zoom stage. Use arrow keys to pan when zoomed, plus or minus to zoom.')}
            onpointerdown={handleStagePointerDown}
            onpointermove={handleStagePointerMove}
            onpointerup={handleStagePointerUp}
            onpointercancel={handleStagePointerUp}
          >
            <img
              src={plateImageUrl(zoomedPlate.id)}
              alt={zoomedPlate.alt_text}
              class="lightbox-img"
              draggable="false"
              style:transform={`translate(${(panNormX * 100).toFixed(2)}%, ${(panNormY * 100).toFixed(2)}%) scale(${zoomLevel})`}
            />

            <!-- Miniature Corner Spatial Context Radar HUD (800x560 Plate) -->
            <div class="spatial-radar-hud" role="group" aria-label={tr('museum.spatialRadarLabel', 'Spatial Context Radar')}>
              <div class="radar-hud-head">
                <span>{tr('museum.radarLabel', 'Spatial Radar')}</span>
                <span class="tabular-num">{zoomLevel}×</span>
              </div>
              <button
                type="button"
                class="radar-btn"
                aria-label={tr('museum.radarViewportAria', 'Viewport over 800 by 560 specimen plate. Click to center view.')}
                onclick={handleRadarClick}
              >
                <svg
                  viewBox="0 0 {PLATE_W} {PLATE_H}"
                  class="radar-hud-svg"
                  aria-hidden="true"
                >
                  <rect x="0" y="0" width={PLATE_W} height={PLATE_H} class="radar-bg" />
                  <image
                    href={plateImageUrl(zoomedPlate.id)}
                    x="0"
                    y="0"
                    width={PLATE_W}
                    height={PLATE_H}
                    preserveAspectRatio="xMidYMid meet"
                    opacity="0.68"
                  />
                  <rect
                    x={radarViewport.x}
                    y={radarViewport.y}
                    width={radarViewport.width}
                    height={radarViewport.height}
                    class="radar-viewport-rect"
                  />
                </svg>
              </button>
              <div class="radar-coords tabular-num">
                {PLATE_W}×{PLATE_H} · {radarViewport.pctX}%,{radarViewport.pctY}%
              </div>
            </div>
          </div>

          {#if zoomLevel > 1}
            <div class="pan-nudge-bar" role="group" aria-label={tr('museum.panControls', 'Keyboard and touch pan controls')}>
              <button
                type="button"
                class="btn-secondary pan-nudge-btn"
                aria-label={tr('museum.panLeft', 'Pan left')}
                onclick={() => {
                  [panNormX, panNormY] = clampPan(panNormX + 0.12, panNormY, zoomLevel);
                }}
              >
                ←
              </button>
              <button
                type="button"
                class="btn-secondary pan-nudge-btn"
                aria-label={tr('museum.panUp', 'Pan up')}
                onclick={() => {
                  [panNormX, panNormY] = clampPan(panNormX, panNormY + 0.12, zoomLevel);
                }}
              >
                ↑
              </button>
              <button
                type="button"
                class="btn-secondary pan-nudge-btn"
                aria-label={tr('museum.panDown', 'Pan down')}
                onclick={() => {
                  [panNormX, panNormY] = clampPan(panNormX, panNormY - 0.12, zoomLevel);
                }}
              >
                ↓
              </button>
              <button
                type="button"
                class="btn-secondary pan-nudge-btn"
                aria-label={tr('museum.panRight', 'Pan right')}
                onclick={() => {
                  [panNormX, panNormY] = clampPan(panNormX - 0.12, panNormY, zoomLevel);
                }}
              >
                →
              </button>
              <span class="pan-hint">{tr('museum.panHint', 'Drag plate, tap radar, or use arrow keys')}</span>
            </div>
          {/if}
        </div>

        <aside class="curator-dossier" aria-label={tr('museum.dossierAria', 'Archival Provenance & Citations')}>
          <div class="dossier-section">
            <h3>{tr('museum.specimenNotesHeading', 'Specimen Description')}</h3>
            <p class="lightbox-caption">{zoomedPlate.alt_text}</p>
          </div>

          <dl class="dossier-meta">
            <div>
              <dt>{t('museum.accessionLabel', undefined, $i18n.dict)}</dt>
              <dd class="tabular-num">{zoomedPlate.accession_id}</dd>
            </div>
            <div>
              <dt>{t('museum.licenseLabel', undefined, $i18n.dict)}</dt>
              <dd>{zoomedPlate.license}</dd>
            </div>
            <div>
              <dt>{t('museum.provenanceLabel', undefined, $i18n.dict)}</dt>
              <dd>{zoomedPlate.attribution}</dd>
            </div>
            <div>
              <dt>{tr('museum.sourceArchiveLabel', 'Source Archive')}</dt>
              <dd>
                {#if safeExternalUrl(zoomedPlate.source_url)}
                  <a href={safeExternalUrl(zoomedPlate.source_url) ?? undefined} target="_blank" rel="noopener noreferrer">
                    {zoomedPlate.source_url}
                  </a>
                {:else}
                  <span>{zoomedPlate.source_url}</span>
                {/if}
              </dd>
            </div>
          </dl>

          {#if zoomedPolish?.needsRestoration}
            <div class="dossier-restore">
              <span class="muted-note">
                {tr('museum.polishStatus', 'Condition: {pct}% ({tier})', {
                  pct: zoomedPolish.polishPct,
                  tier: dustLabel(zoomedPolish.dustTier),
                })}
              </span>
              <button
                type="button"
                class="btn-primary"
                onclick={() => {
                  const target = zoomedPlate;
                  closeZoom();
                  if (target) launchRestorationSprint([target]);
                }}
              >
                {t('sangrahalaya.polishRelic', undefined, $i18n.dict)}
              </button>
            </div>
          {/if}

          <div class="dossier-section">
            <h3>{tr('museum.linkedCitationsHeading', 'Linked Chapter Citations')}</h3>
            {#if loadingCitations}
              <p class="muted-note" role="status">{tr('museum.loadingCitations', 'Loading chapter citations…')}</p>
            {:else if linkedDetails.length === 0}
              <p class="muted-note">{zoomedPlate.chapterIds.join(', ')}</p>
            {:else}
              <ul class="citation-chapter-list">
                {#each linkedDetails as item (item.unit.id)}
                  <li class="citation-chapter-item">
                    <div class="citation-chapter-head">
                      <a
                        href={routeHref({
                          name: 'lesson',
                          grade: item.unit.grade,
                          slug: item.unit.slug,
                          lessonIndex: 0,
                        })}
                        onclick={(e) => {
                          e.preventDefault();
                          closeZoom();
                          navigate({
                            name: 'lesson',
                            grade: item.unit.grade,
                            slug: item.unit.slug,
                            lessonIndex: 0,
                          });
                        }}
                      >
                        Class {item.unit.grade} · {item.unit.title}
                      </a>
                    </div>
                    {#if item.citations.length > 0}
                      <ul class="citation-entries">
                        {#each item.citations as cit, citIdx (`${cit.title}-${citIdx}`)}
                          <li>
                            <strong>{cit.title}</strong> — {cit.authorOrBody}
                            <span>({cit.archiveOrPublisher}, {cit.yearOrEdition})</span>
                          </li>
                        {/each}
                      </ul>
                    {/if}
                  </li>
                {/each}
              </ul>
            {/if}
          </div>
        </aside>
      </div>
    </div>
  </div>
{/if}

<style>
  .museum-layout {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    min-width: 0;
  }

  .tabular-num {
    font-variant-numeric: tabular-nums;
  }

  .museum-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .museum-header h1 {
    margin: 0.35rem 0 0.25rem;
  }

  .subtitle {
    margin: 0;
    color: var(--ink-secondary);
  }

  .header-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .dust-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-height: var(--touch-target);
    padding: 0.35rem 0.75rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-folio);
    font-size: 0.86rem;
    font-weight: 700;
    cursor: pointer;
    transition: transform 140ms var(--ease-out-quint), border-color var(--transition-fast);
  }

  .dust-toggle:active {
    transform: scale(0.97);
  }

  .filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .filter-btn {
    min-height: var(--touch-target);
  }

  .active-filter {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .active-filter {
    color: #0b0f14;
  }

  .plate-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
    gap: 1.15rem;
  }

  .plate-card {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    min-width: 0;
    border: 1px solid var(--border-brass);
    border-inline-start: 4px solid var(--accent-brass);
    box-shadow: inset 0 0 0 1px var(--border-manuscript), var(--shadow-folio);
    transition: transform 220ms var(--ease-out-quint), box-shadow var(--transition-med),
      border-color var(--transition-fast);
  }

  .plate-card:hover {
    transform: translateY(-2px);
    box-shadow: inset 0 0 0 1px var(--border-brass), var(--shadow-card);
    border-color: var(--accent-brass);
  }

  .plate-card.just-restored {
    border-color: var(--accent-emerald);
    box-shadow: 0 0 0 2px rgba(38, 89, 65, 0.25), var(--shadow-card);
  }

  .plate-card.locked {
    border-color: var(--border-manuscript);
    border-inline-start-color: var(--border-manuscript);
  }

  /* Museum Archival Matboard with Corner Registration Ticks */
  .plate-matboard {
    position: relative;
    padding: 0.45rem;
    background: linear-gradient(160deg, var(--bg-folio) 0%, var(--bg-parchment) 100%);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
  }

  .reg-tick {
    position: absolute;
    width: 8px;
    height: 8px;
    border-color: var(--border-brass);
    border-style: solid;
    pointer-events: none;
    opacity: 0.75;
  }

  .reg-tl { top: 2px; inset-inline-start: 2px; border-width: 1.5px 0 0 1.5px; }
  .reg-tr { top: 2px; inset-inline-end: 2px; border-width: 1.5px 1.5px 0 0; }
  .reg-bl { bottom: 2px; inset-inline-start: 2px; border-width: 0 0 1.5px 1.5px; }
  .reg-br { bottom: 2px; inset-inline-end: 2px; border-width: 0 1.5px 1.5px 0; }

  .plate-frame {
    border: 1px solid var(--border-brass);
    box-shadow: inset 0 0 0 1px var(--border-manuscript);
    border-radius: var(--radius-sm);
    overflow: hidden;
    background-color: var(--bg-folio);
    transition: filter 420ms var(--ease-out-quint), box-shadow 420ms var(--ease-out-quint),
      border-color var(--transition-fast);
  }

  .plate-zoom-trigger {
    width: 100%;
    min-height: var(--touch-target);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: zoom-in;
    position: relative;
    display: block;
    transition: transform 150ms var(--ease-out-quint);
  }

  .plate-zoom-trigger:active {
    transform: scale(0.98);
  }

  .plate-img {
    width: 100%;
    height: 210px;
    object-fit: contain;
    display: block;
    background-color: var(--bg-elevated);
  }

  .zoom-hint {
    position: absolute;
    inset-inline-end: 0.5rem;
    bottom: 0.5rem;
    background-color: rgba(18, 37, 66, 0.9);
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.24rem 0.55rem;
    border-radius: var(--radius-sm);
  }

  .locked-silhouette {
    height: 210px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    color: var(--ink-muted);
    padding: 1rem;
  }

  .silhouette-svg {
    width: 160px;
    height: 110px;
  }

  .locked-badge {
    font-size: 0.82rem;
    font-weight: 700;
  }

  .plate-body {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    flex: 1;
    min-width: 0;
  }

  .plate-top-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .plate-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .dust-badge {
    font-size: 0.76rem;
    font-weight: 700;
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    transition: background-color 280ms ease, color 280ms ease, border-color 280ms ease;
  }

  .dust-badge.is-gleaming {
    background-color: #e6f4ec;
    color: var(--accent-emerald);
    border-color: var(--accent-emerald);
  }

  .dust-badge.is-light {
    background-color: var(--bg-folio);
    color: var(--accent-brass-ink);
  }

  .dust-badge.is-tarnished {
    background-color: #fdf1eb;
    color: var(--accent-terracotta-ink);
    border-color: var(--accent-terracotta);
  }

  :global([data-theme='high-contrast']) .dust-badge.is-gleaming,
  :global([data-theme='high-contrast']) .dust-badge.is-tarnished {
    background-color: var(--bg-elevated);
  }

  .plate-body h2 {
    font-size: 1.15rem;
    margin: 0;
  }

  .plate-region {
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--accent-terracotta-ink);
    margin: 0;
  }

  .card-action-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .accession-meta {
    margin: 0.25rem 0;
    padding: 0.55rem 0.7rem;
    background-color: var(--bg-folio);
    border-radius: var(--radius-sm);
    font-size: 0.84rem;
    display: grid;
    gap: 0.3rem;
  }

  .accession-meta div {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .accession-meta dt {
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .accession-meta dt::after {
    content: ':';
  }

  .accession-meta dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .alt-description {
    font-size: 0.86rem;
    color: var(--ink-secondary);
    margin: 0;
  }

  .curation-note {
    margin-top: auto;
    padding-top: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .note-label {
    font-size: 0.84rem;
    font-weight: 700;
  }

  .note-input {
    width: 100%;
    padding: 0.45rem 0.6rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-family: inherit;
    font-size: 0.88rem;
  }

  .note-actions {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .saved-tag {
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .locked-help,
  .locked-chapters {
    font-size: 0.86rem;
    color: var(--ink-muted);
    margin: 0;
  }

  .linked-unit-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.35rem;
  }

  .unit-link-chip,
  .code-chip {
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background: var(--bg-folio);
    font-size: 0.78rem;
    font-weight: 600;
    text-decoration: none;
  }

  /* Curator Table Lightbox */
  .lightbox-backdrop {
    position: fixed;
    inset: 0;
    z-index: 200;
    background-color: rgba(11, 15, 20, 0.84);
    display: grid;
    place-items: center;
    padding: 0.75rem;
    overflow-y: auto;
  }

  .lightbox-panel.curator-table {
    width: min(1140px, 100%);
    max-height: 94dvh;
    overflow-y: auto;
    background: linear-gradient(170deg, var(--bg-card) 0%, var(--bg-folio) 100%);
    border: 2px solid var(--border-brass);
    box-shadow: var(--shadow-popover);
    border-radius: var(--radius-md);
    padding: 1rem 1.2rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .lightbox-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
    padding-bottom: 0.65rem;
    border-bottom: 1px solid var(--border-manuscript);
  }

  .lightbox-title-col {
    min-width: 0;
    flex: 1 1 280px;
  }

  .curator-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .lightbox-head h2 {
    margin: 0.35rem 0 0.15rem;
    font-size: 1.28rem;
  }

  .curator-region {
    margin: 0;
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--accent-terracotta-ink);
  }

  .zoom-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.38rem;
    align-items: center;
  }

  .zoom-btn,
  .close-lightbox-btn {
    min-height: var(--touch-target, 44px);
    min-width: var(--touch-target, 44px);
    font-variant-numeric: tabular-nums;
  }

  .zoom-btn.is-zoom-active {
    background-color: var(--brand-indigo);
    border-color: var(--brand-indigo-deep);
    color: #ffffff;
  }

  :global([data-theme='high-contrast']) .zoom-btn.is-zoom-active {
    color: #0b0f14;
  }

  .curator-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
    gap: 1rem;
    align-items: start;
  }

  @media (max-width: 860px) {
    .curator-workspace {
      grid-template-columns: 1fr;
    }
  }

  .stage-column {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    min-width: 0;
  }

  .lightbox-viewport {
    position: relative;
    width: 100%;
    aspect-ratio: 800 / 560;
    overflow: hidden;
    border: 2px solid var(--border-brass);
    box-shadow: inset 0 0 0 1px var(--border-manuscript);
    background-color: var(--bg-elevated);
    border-radius: var(--radius-sm);
    display: grid;
    place-items: center;
    user-select: none;
    touch-action: none;
  }

  .lightbox-viewport.can-pan {
    cursor: grab;
  }

  .lightbox-viewport.is-panning {
    cursor: grabbing;
  }

  .lightbox-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    transform-origin: center center;
    transition: transform 150ms var(--ease-out-quint);
    pointer-events: none;
  }

  .lightbox-viewport.is-panning .lightbox-img {
    transition: none;
  }

  /* Spatial Context Radar HUD */
  .spatial-radar-hud {
    position: absolute;
    bottom: 0.55rem;
    inset-inline-end: 0.55rem;
    z-index: 4;
    width: 132px;
    padding: 0.3rem;
    border-radius: var(--radius-sm);
    background: rgba(250, 246, 237, 0.94);
    border: 1px solid var(--border-brass);
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  :global([data-theme='high-contrast']) .spatial-radar-hud {
    background: var(--bg-card);
  }

  .radar-hud-head,
  .radar-coords {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-mono);
    font-size: 0.64rem;
    font-weight: 700;
    color: var(--ink-secondary);
    line-height: 1.1;
  }

  .radar-btn {
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: crosshair;
  }

  .radar-hud-svg {
    display: block;
    width: 100%;
    height: auto;
    border: 1px solid var(--border-manuscript);
    border-radius: 3px;
  }

  .radar-bg {
    fill: var(--bg-elevated);
  }

  .radar-viewport-rect {
    fill: rgba(184, 67, 34, 0.16);
    stroke: var(--accent-terracotta);
    stroke-width: 14;
  }

  .pan-nudge-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .pan-nudge-btn {
    min-height: var(--touch-target, 44px);
    min-width: var(--touch-target, 44px);
    padding: 0.25rem 0.6rem;
  }

  .pan-hint {
    font-size: 0.8rem;
    color: var(--ink-muted);
    margin-inline-start: 0.25rem;
  }

  .curator-dossier {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    border-radius: var(--radius-sm);
    background: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    min-width: 0;
  }

  .dossier-section h3 {
    font-size: 0.96rem;
    margin: 0 0 0.35rem;
  }

  .lightbox-caption {
    margin: 0;
    font-size: 0.88rem;
    color: var(--ink-secondary);
    line-height: 1.55;
  }

  .dossier-meta {
    margin: 0;
    padding: 0.6rem 0.7rem;
    border-radius: var(--radius-sm);
    background: var(--bg-folio);
    display: grid;
    gap: 0.35rem;
    font-size: 0.82rem;
  }

  .dossier-meta div {
    display: grid;
    gap: 0.1rem;
  }

  .dossier-meta dt {
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .dossier-meta dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .dossier-restore {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.55rem 0.7rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--accent-terracotta);
    background: var(--bg-folio);
  }

  .muted-note {
    font-size: 0.84rem;
    color: var(--ink-muted);
    margin: 0;
  }

  .citation-chapter-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.55rem;
  }

  .citation-chapter-item {
    padding: 0.5rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background: var(--bg-elevated);
    font-size: 0.83rem;
  }

  .citation-chapter-head a {
    font-weight: 700;
    display: inline-block;
    min-height: 28px;
  }

  .citation-entries {
    margin: 0.35rem 0 0;
    padding-inline-start: 1.1rem;
    display: grid;
    gap: 0.25rem;
    color: var(--ink-secondary);
    font-size: 0.79rem;
  }

  @media (max-width: 480px) {
    .spatial-radar-hud {
      width: 96px;
    }
  }
</style>
