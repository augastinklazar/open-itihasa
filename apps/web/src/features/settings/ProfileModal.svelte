<script lang="ts">
  import type { Profile } from '../../core/curriculum/schemas';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import {
    createProfile,
    deleteProfile,
    ensureDefaultProfile,
    listProfiles,
    touchProfile,
  } from '../../core/storage/db';
  import {
    exportSaveCode,
    generateSaveQrDataUrl,
    importSaveCode,
  } from '../../core/storage/savecode';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  let { open, onClose }: Props = $props();

  let profiles = $state<Profile[]>([]);
  let newName = $state('');
  let saveCode = $state('');
  let qrDataUrl = $state('');
  let importInput = $state('');
  let statusMsg = $state<string | null>(null);
  let errorMsg = $state<string | null>(null);
  let busy = $state(false);

  function notifyStatsChanged() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('oi-stats-updated'));
    }
  }

  async function refreshProfiles() {
    profiles = await listProfiles();
    if (profiles.length === 0) {
      const def = await ensureDefaultProfile();
      profiles = [def];
      settings.setActiveProfile(def.id);
    }
  }

  $effect(() => {
    if (open) {
      statusMsg = null;
      errorMsg = null;
      void refreshProfiles();
    }
  });

  async function switchProfile(profile: Profile) {
    await touchProfile(profile.id);
    settings.setActiveProfile(profile.id);
    if (profile.preferredLanguage && profile.preferredLanguage !== settings.language) {
      await settings.setLanguage(profile.preferredLanguage);
    }
    notifyStatsChanged();
    statusMsg = `Switched active learner to ${profile.name}.`;
    errorMsg = null;
  }

  async function handleCreate(e: Event) {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = await createProfile(newName.trim(), settings.language);
    newName = '';
    settings.setActiveProfile(created.id);
    await refreshProfiles();
    notifyStatsChanged();
    statusMsg = `Created profile "${created.name}".`;
    errorMsg = null;
  }

  async function handleDelete(profile: Profile) {
    if (profiles.length <= 1) {
      errorMsg = 'At least one learner profile must remain on this device.';
      return;
    }
    await deleteProfile(profile.id);
    await refreshProfiles();
    if (settings.activeProfileId === profile.id && profiles.length > 0) {
      settings.setActiveProfile(profiles[0].id);
    }
    notifyStatsChanged();
    statusMsg = `Removed profile "${profile.name}".`;
    errorMsg = null;
  }

  async function handleExport() {
    busy = true;
    errorMsg = null;
    try {
      const code = await exportSaveCode(settings.activeProfileId);
      saveCode = code;
      qrDataUrl = await generateSaveQrDataUrl(code);
      statusMsg = 'Zero-PII save code & QR generated. Names and personal notes are excluded.';
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Failed to export save code.';
    } finally {
      busy = false;
    }
  }

  async function copySaveCode() {
    if (!saveCode || typeof navigator === 'undefined' || !navigator.clipboard) return;
    await navigator.clipboard.writeText(saveCode);
    statusMsg = 'Save code copied to clipboard.';
  }

  async function handleImport(e: Event) {
    e.preventDefault();
    if (!importInput.trim()) return;
    busy = true;
    errorMsg = null;
    try {
      const res = await importSaveCode(importInput.trim(), settings.activeProfileId);
      importInput = '';
      notifyStatsChanged();
      statusMsg = `Imported ${res.importedChapters} chapters, ${res.importedNodes} path nodes, ${res.importedMuseum} plates, and ${res.importedSrs} SRS items.`;
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Invalid save code.';
    } finally {
      busy = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (open && e.key === 'Escape') {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
    <div class="modal-panel folio-card">
      <div class="modal-head">
        <div>
          <span class="brass-badge">Shared Classroom Tablet Profiles · Zero PII</span>
          <h2 id="profile-modal-title">Learner Profiles &amp; Portable Save Code</h2>
        </div>
        <button type="button" class="btn-secondary" onclick={onClose}>Close</button>
      </div>

      {#if statusMsg}
        <p class="status-banner" role="status">{statusMsg}</p>
      {/if}
      {#if errorMsg}
        <p class="advisory-banner" role="alert">{errorMsg}</p>
      {/if}

      <section class="modal-section">
        <h3>Switch Learner on This Device</h3>
        <div class="profile-list">
          {#each profiles as prof (prof.id)}
            {@const isActive = prof.id === settings.activeProfileId}
            <div class="profile-row" class:active={isActive}>
              <button
                type="button"
                class="profile-select"
                onclick={() => {
                  void switchProfile(prof);
                }}
              >
                <span class="dot" style:background-color={prof.avatarColor} aria-hidden="true"></span>
                <span>{prof.name}</span>
                {#if isActive}
                  <span class="brass-badge">Active</span>
                {/if}
              </button>

              {#if profiles.length > 1}
                <button
                  type="button"
                  class="btn-secondary"
                  onclick={() => {
                    void handleDelete(prof);
                  }}
                  aria-label={`Delete profile ${prof.name}`}
                >
                  Delete
                </button>
              {/if}
            </div>
          {/each}
        </div>

        <form class="create-form" onsubmit={handleCreate}>
          <input
            type="text"
            maxlength="40"
            bind:value={newName}
            placeholder="New learner label (e.g. Seat 4A, Roll 12)"
            aria-label="New learner name"
          />
          <button type="submit" class="btn-primary" disabled={!newName.trim()}>
            Add Learner
          </button>
        </form>
      </section>

      <section class="modal-section">
        <h3>Zero-PII Portable Save Code &amp; QR Transfer</h3>
        <p class="muted">
          Transfer chapter mastery, path nodes, museum plates, and SRS memory schedule to another device without any account or server.
        </p>

        <div class="export-actions">
          <button type="button" class="btn-primary" disabled={busy} onclick={() => void handleExport()}>
            {t('actions.exportCode', undefined, $i18n.dict)}
          </button>
          {#if saveCode}
            <button type="button" class="btn-secondary" onclick={() => void copySaveCode()}>
              Copy Code
            </button>
          {/if}
        </div>

        {#if saveCode}
          <div class="qr-export-box">
            {#if qrDataUrl}
              <img src={qrDataUrl} alt="QR code containing portable Open Itihasa save data" class="qr-img" />
            {/if}
            <textarea
              readonly
              rows="4"
              class="code-box"
              aria-label="Exported save code"
              value={saveCode}
            ></textarea>
          </div>
        {/if}

        <form class="import-form" onsubmit={handleImport}>
          <label>
            <span>{t('actions.importCode', undefined, $i18n.dict)} into active learner</span>
            <textarea
              rows="3"
              class="code-box"
              bind:value={importInput}
              placeholder="Paste OIZ1... or OIJ1... save string"
            ></textarea>
          </label>
          <button type="submit" class="btn-secondary" disabled={busy || !importInput.trim()}>
            Import Save Code
          </button>
        </form>
      </section>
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
    animation: oiProfileBackdrop 180ms var(--ease-effects) both;
  }

  .modal-panel {
    width: min(680px, 100%);
    max-height: 90dvh;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    animation: oiProfileEnter 320ms var(--ease-spring-spatial) both;
  }

  @keyframes oiProfileBackdrop {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes oiProfileEnter {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.97);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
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

  .status-banner {
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border-inline-start: 4px solid var(--accent-emerald);
    font-weight: 600;
    margin: 0;
  }

  .modal-section {
    border-top: 1px solid var(--border-manuscript);
    padding-top: 0.9rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .modal-section h3 {
    margin: 0;
    font-size: 1.05rem;
  }

  .profile-list {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .profile-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.35rem 0.5rem;
    background-color: var(--bg-elevated);
  }

  .profile-row.active {
    border-color: var(--brand-indigo);
  }

  .profile-select {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 0.55rem;
    min-height: var(--touch-target);
    border: 0;
    background: transparent;
    color: var(--ink-primary);
    font-weight: 600;
    cursor: pointer;
    text-align: start;
  }

  .dot {
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .create-form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .create-form input {
    flex: 1 1 220px;
    min-height: var(--touch-target);
    padding: 0.45rem 0.7rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
  }

  .muted {
    margin: 0;
    font-size: 0.88rem;
    color: var(--ink-muted);
  }

  .export-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .qr-export-box {
    display: flex;
    flex-wrap: wrap;
    gap: 0.85rem;
    align-items: center;
  }

  .qr-img {
    width: 150px;
    height: 150px;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
  }

  .code-box {
    flex: 1 1 240px;
    width: 100%;
    font-family: var(--font-mono);
    font-size: 0.8rem;
    padding: 0.55rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
  }

  .import-form {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .import-form label {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.88rem;
    font-weight: 600;
  }
</style>
