<script lang="ts">
  import { loadMediaManifest, plateImageUrl } from '../../core/curriculum/loader';
  import type { MediaPlate, MuseumUnlock } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { computeRelicPolish } from '../../core/progression/srs';
  import { settings } from '../../core/settings.svelte';
  import { listMuseumUnlocks, updateMuseumNote } from '../../core/storage/db';
  import ProgressRing from '../../ui/ProgressRing.svelte';
  import RestorationSprint from './RestorationSprint.svelte';

  let plates = $state<MediaPlate[]>([]);
  let unlocksByPlate = $state<Record<string, MuseumUnlock>>({});
  let filterMode = $state<'all' | 'unlocked' | 'locked'>('all');
  let noteDrafts = $state<Record<string, string>>({});
  let savedFlag = $state<Record<string, boolean>>({});
  let zoomedPlate = $state<MediaPlate | null>(null);
  let zoomLevel = $state<1 | 1.5 | 2>(1);
  let loading = $state(true);
  let loadError = $state<string | null>(null);

  let sprintOpen = $state(false);
  let sprintTargetPlates = $state<MediaPlate[]>([]);
  let refreshTick = $state(0);

  $effect(() => {
    const profileId = settings.activeProfileId;
    void refreshTick;
    let cancelled = false;
    loading = true;
    loadError = null;

    void Promise.all([loadMediaManifest(), listMuseumUnlocks(profileId)])
      .then(([manifest, unlocks]) => {
        if (cancelled) return;
        plates = manifest.plates;
        const map: Record<string, MuseumUnlock> = {};
        const drafts: Record<string, string> = {};
        for (const item of unlocks) {
          map[item.plateId] = item;
          drafts[item.plateId] = item.personalNote ?? '';
        }
        unlocksByPlate = map;
        noteDrafts = drafts;
        loading = false;
      })
      .catch((err) => {
        if (!cancelled) {
          loadError =
            err instanceof Error ? err.message : 'Unable to load Sangrahalaya manifest.';
          loading = false;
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

  function openZoom(plate: MediaPlate) {
    zoomedPlate = plate;
    zoomLevel = 1;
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
</script>

<div class="container-lab museum-layout">
  <header class="folio-card museum-header">
    <div>
      <span class="brass-badge">Living Sangrahalaya · {unlockedCount} / {plates.length} Accessioned</span>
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
          ✨ 60s Restoration Sprint ({dustyPlates.length > 0 ? `${dustyPlates.length} Dusty` : 'Polish All'})
        </button>
      {/if}
    </div>
  </header>

  <div class="filter-group" role="group" aria-label="Filter museum plates">
    <button
      type="button"
      class="btn-secondary"
      class:active-filter={filterMode === 'all'}
      onclick={() => {
        filterMode = 'all';
      }}
    >
      All ({plates.length})
    </button>
    <button
      type="button"
      class="btn-secondary"
      class:active-filter={filterMode === 'unlocked'}
      onclick={() => {
        filterMode = 'unlocked';
      }}
    >
      Unlocked ({unlockedCount})
    </button>
    <button
      type="button"
      class="btn-secondary"
      class:active-filter={filterMode === 'locked'}
      onclick={() => {
        filterMode = 'locked';
      }}
    >
      Locked ({plates.length - unlockedCount})
    </button>
  </div>

  {#if loading}
    <div class="folio-card" role="status" aria-live="polite">
      <p>Loading archival plates...</p>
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
        <article
          class="folio-card plate-card reveal-up"
          class:locked={!unlock}
          style={`--stagger-index: ${Math.min(idx, 6)}`}
        >
          <div class="plate-frame {polish ? dustClass(polish.dustTier) : ''}">
            {#if unlock && polish}
              <button
                type="button"
                class="plate-zoom-trigger"
                onclick={() => {
                  openZoom(plate);
                }}
                aria-label={`Inspect ${plate.title} at full resolution`}
              >
                <img
                  src={plateImageUrl(plate.id)}
                  alt={plate.alt_text}
                  class="plate-img"
                  loading="lazy"
                />
                <span class="zoom-hint">Inspect / Zoom Plate</span>
              </button>
            {:else}
              <div class="locked-silhouette" role="img" aria-label={`Locked specimen: ${plate.title}`}>
                <svg viewBox="0 0 240 160" class="silhouette-svg" aria-hidden="true">
                  <rect x="8" y="8" width="224" height="144" rx="8" fill="none" stroke="currentColor" stroke-dasharray="6 4" stroke-width="2" />
                  <circle cx="120" cy="72" r="24" fill="none" stroke="currentColor" stroke-width="2" />
                  <path d="M108 72 h24 M120 60 v24" stroke="currentColor" stroke-width="2" />
                </svg>
                <span class="locked-badge">{plate.accession_id} · Locked Specimen</span>
              </div>
            {/if}
          </div>

          <div class="plate-body">
            <div class="plate-top-row">
              <div class="plate-tags">
                <span class="brass-badge">{plate.accession_id}</span>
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
              {#if polish.needsRestoration}
                <button
                  type="button"
                  class="btn-primary polish-btn"
                  onclick={() => launchRestorationSprint([plate])}
                >
                  ✨ {t('sangrahalaya.polishRelic', undefined, $i18n.dict)}
                </button>
              {/if}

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
                  <dt>Source Archive</dt>
                  <dd>
                    <a href={plate.source_url} target="_blank" rel="noopener noreferrer">
                      Wikimedia / Archive Reference
                    </a>
                  </dd>
                </div>
              </dl>

              <p class="alt-description">{plate.alt_text}</p>

              <div class="curation-note">
                <label for={`note-${plate.id}`} class="note-label">
                  Personal Curation Note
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
                  placeholder="Add an observation about materials, script, or provenance..."
                ></textarea>
                <div class="note-actions">
                  <button
                    type="button"
                    class="btn-secondary"
                    onclick={() => {
                      void saveCurationNote(plate.id);
                    }}
                  >
                    Save Curation Note
                  </button>
                  {#if savedFlag[plate.id]}
                    <span class="saved-tag" role="status">Saved</span>
                  {/if}
                </div>
              </div>
            {:else}
              <p class="locked-help">{t('museum.lockedLabel', undefined, $i18n.dict)}</p>
              <p class="locked-chapters">
                Linked Units: {plate.chapterIds.join(', ')}
              </p>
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
    <div class="lightbox-panel">
      <div class="lightbox-head">
        <div>
          <span class="brass-badge">{zoomedPlate.accession_id} · {zoomedPlate.license}</span>
          <h2 id="lightbox-title">{zoomedPlate.title}</h2>
        </div>
        <div class="zoom-controls">
          <button
            type="button"
            class="btn-secondary"
            aria-pressed={zoomLevel === 1}
            onclick={() => {
              zoomLevel = 1;
            }}
          >
            1x
          </button>
          <button
            type="button"
            class="btn-secondary"
            aria-pressed={zoomLevel === 1.5}
            onclick={() => {
              zoomLevel = 1.5;
            }}
          >
            1.5x
          </button>
          <button
            type="button"
            class="btn-secondary"
            aria-pressed={zoomLevel === 2}
            onclick={() => {
              zoomLevel = 2;
            }}
          >
            2x
          </button>
          <button
            type="button"
            class="btn-primary"
            onclick={() => {
              zoomedPlate = null;
            }}
          >
            Close
          </button>
        </div>
      </div>

      <div class="lightbox-viewport">
        <img
          src={plateImageUrl(zoomedPlate.id)}
          alt={zoomedPlate.alt_text}
          class="lightbox-img"
          style:transform={`scale(${zoomLevel})`}
        />
      </div>

      <p class="lightbox-caption">{zoomedPlate.alt_text}</p>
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
    grid-template-columns: repeat(auto-fill, minmax(min(310px, 100%), 1fr));
    gap: 1.15rem;
  }

  .plate-card {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    min-width: 0;
    border: 1px solid var(--border-brass);
    border-inline-start: 3px solid var(--accent-brass);
    box-shadow: inset 0 0 0 1px var(--border-manuscript), var(--shadow-folio);
    transition: transform 200ms var(--ease-out-quint), box-shadow var(--transition-med),
      border-color var(--transition-fast);
  }

  .plate-card:hover {
    transform: translateY(-2px);
    box-shadow: inset 0 0 0 1px var(--border-brass), var(--shadow-card);
    border-color: var(--accent-brass);
  }

  .plate-card.locked {
    border-color: var(--border-manuscript);
    border-inline-start-color: var(--border-manuscript);
  }

  .plate-frame {
    border: 1px solid var(--border-brass);
    box-shadow: inset 0 0 0 1px var(--border-manuscript);
    border-radius: var(--radius-sm);
    overflow: hidden;
    background-color: var(--bg-folio);
    transition: filter var(--transition-med), border-color var(--transition-fast);
  }

  .plate-zoom-trigger {
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: zoom-in;
    position: relative;
    display: block;
    transition: transform 150ms var(--ease-out-quint);
  }

  .plate-zoom-trigger:active {
    transform: scale(0.97);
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
    background-color: rgba(18, 37, 66, 0.88);
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.2rem 0.5rem;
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

  .polish-btn {
    align-self: flex-start;
  }

  .plate-body h2 {
    font-size: 1.1rem;
    margin: 0;
  }

  .plate-region {
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--accent-terracotta-ink);
    margin: 0;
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

  .lightbox-backdrop {
    position: fixed;
    inset: 0;
    z-index: 200;
    background-color: rgba(11, 15, 20, 0.78);
    display: grid;
    place-items: center;
    padding: 1rem;
  }

  .lightbox-panel {
    width: min(980px, 100%);
    max-height: 92dvh;
    background-color: var(--bg-card);
    border: 2px solid var(--border-brass);
    border-radius: var(--radius-md);
    padding: 1rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .lightbox-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }

  .lightbox-head h2 {
    margin: 0.3rem 0 0;
    font-size: 1.15rem;
  }

  .zoom-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lightbox-viewport {
    overflow: auto;
    max-height: 62dvh;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-elevated);
    border-radius: var(--radius-sm);
    padding: 0.75rem;
    display: grid;
    place-items: center;
  }

  .lightbox-img {
    max-width: 100%;
    height: auto;
    transform-origin: center center;
    transition: transform var(--transition-fast);
  }

  .lightbox-caption {
    margin: 0;
    font-size: 0.88rem;
    color: var(--ink-secondary);
  }
</style>
