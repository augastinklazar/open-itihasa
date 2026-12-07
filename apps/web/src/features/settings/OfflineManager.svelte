<script lang="ts">
  import { assetUrl, loadSyllabus } from '../../core/curriculum/loader';
  import type { GradeLevel, SyllabusManifest } from '../../core/curriculum/schemas';
  import { i18n, t } from '../../core/media/i18n';
  import { requestPersistentStorage } from '../../core/storage/db';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  const PACK_CACHE_NAME = 'open-itihasa-grade-packs-v2';
  const GRADES: readonly GradeLevel[] = [6, 7, 8, 9, 10, 11, 12];

  let { open, onClose }: Props = $props();

  let manifest = $state<SyllabusManifest | null>(null);
  let gradeStatuses = $state<Record<number, { cached: number; total: number }>>({});
  let downloadingGrade = $state<GradeLevel | null>(null);
  let downloadProgress = $state<{ completed: number; total: number } | null>(null);
  let persisted = $state<boolean | null>(null);
  let statusMsg = $state<string | null>(null);

  const cacheSupported = typeof caches !== 'undefined';

  function buildGradePackUrls(grade: GradeLevel, syl: SyllabusManifest): string[] {
    const urls = new Set<string>([
      assetUrl('content/syllabi/ncert-2026-27.json'),
      assetUrl('content/daily/manifest.json'),
      assetUrl('media/manifest.json'),
      assetUrl('maps/india-soi-verified.topo.json'),
      assetUrl('maps/india-physical-relief.topo.json'),
      assetUrl('maps/world-trade-routes.topo.json'),
    ]);

    const playable = syl.chapters.filter((ch) => ch.grade === grade && ch.playable && ch.slug);
    for (const ch of playable) {
      const base = `content/chapters/class-${grade}/${ch.slug}`;
      urls.add(assetUrl(`${base}/meta.yaml`));
      urls.add(assetUrl(`${base}/sources.json`));
      urls.add(assetUrl(`${base}/map_points.json`));
      urls.add(assetUrl(`${base}/timeline.json`));
      urls.add(assetUrl(`${base}/retrieval_cards.json`));
      urls.add(assetUrl(`${base}/story.ink.json`));
      urls.add(assetUrl(`${base}/teacher_guide.md`));
      urls.add(assetUrl(`${base}/unit_overrides.json`));
      if (
        ch.slug === 'beginnings-of-indian-civilisation' ||
        ch.slug === 'nationalism-in-india'
      ) {
        urls.add(assetUrl(`${base}/lessons.json`));
      }
    }

    return [...urls];
  }

  async function getCachedGradeStatus(
    grade: GradeLevel,
    syl: SyllabusManifest,
  ): Promise<{ cached: number; total: number }> {
    const urls = buildGradePackUrls(grade, syl);
    if (!cacheSupported) return { cached: 0, total: urls.length };
    const cache = await caches.open(PACK_CACHE_NAME);
    let cached = 0;
    for (const url of urls) {
      if (await cache.match(url)) cached++;
    }
    return { cached, total: urls.length };
  }

  async function prefetchGradePack(
    grade: GradeLevel,
    syl: SyllabusManifest,
    onProgress: (completed: number, total: number) => void,
  ): Promise<{ cached: number; failed: number }> {
    const urls = buildGradePackUrls(grade, syl);
    if (!cacheSupported) return { cached: 0, failed: urls.length };
    const cache = await caches.open(PACK_CACHE_NAME);
    let cached = 0;
    let failed = 0;

    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      try {
        const res = await fetch(url);
        if (res.ok) {
          await cache.put(url, res.clone());
          cached++;
        } else {
          failed++;
        }
      } catch {
        failed++;
      }
      onProgress(i + 1, urls.length);
    }

    return { cached, failed };
  }

  async function refreshStatuses(loadedManifest: SyllabusManifest) {
    const entries = await Promise.all(
      GRADES.map(async (grade) => {
        const status = await getCachedGradeStatus(grade, loadedManifest);
        return [grade, status] as const;
      }),
    );
    const next: Record<number, { cached: number; total: number }> = {};
    for (const [g, s] of entries) {
      next[g] = s;
    }
    gradeStatuses = next;
  }

  async function checkPersisted() {
    try {
      if (typeof navigator !== 'undefined' && navigator.storage?.persisted) {
        persisted = await navigator.storage.persisted();
      } else {
        persisted = false;
      }
    } catch {
      persisted = false;
    }
  }

  $effect(() => {
    if (!open) return;
    statusMsg = null;
    void checkPersisted();
    void loadSyllabus('ncert-2026-27').then(async (loaded) => {
      manifest = loaded;
      await refreshStatuses(loaded);
    });
  });

  async function handleDownloadGrade(grade: GradeLevel) {
    if (!manifest) return;
    downloadingGrade = grade;
    downloadProgress = { completed: 0, total: 1 };
    statusMsg = null;

    const granted = await requestPersistentStorage();
    persisted = granted || persisted;

    const result = await prefetchGradePack(grade, manifest, (completed, total) => {
      downloadProgress = { completed, total };
    });

    await refreshStatuses(manifest);
    downloadingGrade = null;
    downloadProgress = null;
    statusMsg = `Class ${grade}: cached ${result.cached} files (${result.failed} skipped/unavailable).`;
  }

  async function handleRequestPersistence() {
    persisted = await requestPersistentStorage();
    statusMsg = persisted
      ? 'Browser granted persistent offline storage.'
      : 'Persistent storage request was not granted by browser policy.';
  }

  async function handleClearCache() {
    if (cacheSupported) {
      await caches.delete(PACK_CACHE_NAME);
    }
    if (manifest) {
      await refreshStatuses(manifest);
    }
    statusMsg = 'Cleared offline grade pack cache.';
  }

  function handleKeydown(e: KeyboardEvent) {
    if (open && e.key === 'Escape') {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="offline-modal-title">
    <div class="modal-panel folio-card">
      <div class="modal-head">
        <div>
          <span class="brass-badge">PWA Cache Storage · Offline School Labs</span>
          <h2 id="offline-modal-title">Offline Grade Pack Manager</h2>
        </div>
        <button type="button" class="btn-secondary" onclick={onClose}>Close</button>
      </div>

      <div class="storage-strip">
        <div>
          <strong>Cache API:</strong> {cacheSupported ? 'Available' : 'Unavailable'}
          ·
          <strong>Persistent Storage:</strong>
          {persisted === null ? 'Checking...' : persisted ? 'Granted' : 'Not Granted'}
        </div>
        <div class="storage-actions">
          <button type="button" class="btn-secondary" onclick={() => void handleRequestPersistence()}>
            Request Persistent Storage
          </button>
          <button type="button" class="btn-secondary" onclick={() => void handleClearCache()}>
            Clear Cache
          </button>
        </div>
      </div>

      {#if statusMsg}
        <p class="status-banner" role="status">{statusMsg}</p>
      {/if}

      {#if !manifest}
        <p>Loading syllabus index...</p>
      {:else}
        <div class="grade-list">
          {#each GRADES as grade (grade)}
            {@const stat = gradeStatuses[grade] ?? { cached: 0, total: 0 }}
            {@const playableCount = manifest.chapters.filter((c) => c.grade === grade && c.playable).length}
            {@const isFullyCached = stat.total > 0 && stat.cached >= stat.total}
            <div class="grade-row">
              <div class="grade-info">
                <strong>Class {grade}</strong>
                <span class="meta">
                  {playableCount} playable lab(s) · {stat.cached} / {stat.total} files cached
                </span>
                {#if downloadingGrade === grade && downloadProgress}
                  <progress
                    max={downloadProgress.total}
                    value={downloadProgress.completed}
                    class="pack-progress"
                    aria-label={`Caching Class ${grade} offline pack`}
                  ></progress>
                {/if}
              </div>

              <button
                type="button"
                class={isFullyCached ? 'btn-secondary' : 'btn-primary'}
                disabled={!cacheSupported || downloadingGrade !== null}
                onclick={() => {
                  void handleDownloadGrade(grade);
                }}
              >
                {#if downloadingGrade === grade}
                  {t('offline.downloading', undefined, $i18n.dict)}
                {:else if isFullyCached}
                  {t('offline.cached', undefined, $i18n.dict)} (Refresh)
                {:else}
                  Download Grade for Offline Play
                {/if}
              </button>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 200;
    background-color: rgba(11, 15, 20, 0.72);
    display: grid;
    place-items: center;
    padding: 1rem;
  }

  .modal-panel {
    width: min(680px, 100%);
    max-height: 90dvh;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .modal-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }

  .modal-head h2 {
    margin: 0.35rem 0 0;
    font-size: 1.25rem;
  }

  .storage-strip {
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    font-size: 0.88rem;
  }

  .storage-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .status-banner {
    padding: 0.6rem 0.85rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border-inline-start: 4px solid var(--accent-emerald);
    font-weight: 600;
    margin: 0;
  }

  .grade-list {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .grade-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
  }

  .grade-info {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    flex: 1 1 240px;
  }

  .meta {
    font-size: 0.84rem;
    color: var(--ink-muted);
  }

  .pack-progress {
    width: 100%;
    height: 8px;
  }
</style>
