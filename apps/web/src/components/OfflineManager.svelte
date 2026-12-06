<script lang="ts">
  import { loadSyllabus } from '../lib/contentLoader';
  import { requestPersistentStorage } from '../lib/db';
  import { i18n, t } from '../lib/i18n';
  import {
    clearOfflinePackCache,
    getCachedGradeStatus,
    isCacheApiAvailable,
    prefetchGradePack,
  } from '../lib/offline';
  import type { GradeLevel, SyllabusManifest } from '../lib/types';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  const GRADES: readonly GradeLevel[] = [6, 7, 8, 9, 10, 11, 12];

  let { open, onClose }: Props = $props();

  let manifest = $state<SyllabusManifest | null>(null);
  let gradeStatuses = $state<Record<number, { cached: number; total: number }>>({});
  let downloadingGrade = $state<GradeLevel | null>(null);
  let downloadProgress = $state<{ completed: number; total: number } | null>(null);
  let persisted = $state<boolean | null>(null);
  let statusMsg = $state<string | null>(null);

  const cacheSupported = isCacheApiAvailable();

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
    await clearOfflinePackCache();
    if (manifest) {
      await refreshStatuses(manifest);
    }
    statusMsg = 'Cleared offline grade pack cache.';
  }
</script>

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
          <strong>Persistent Storage (`navigator.storage.persist()`):</strong>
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
