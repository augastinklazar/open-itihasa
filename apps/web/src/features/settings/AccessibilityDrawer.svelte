<script lang="ts">
  import type { FontSizeMode } from '../../core/curriculum/schemas';
  import { isTtsSupported, playChime, stopSpeech } from '../../core/media/audio';
  import { SUPPORTED_LANGUAGES, i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  let { open, onClose }: Props = $props();

  const fontSizes: ReadonlyArray<{ id: FontSizeMode; label: string }> = [
    { id: 'normal', label: 'Normal' },
    { id: 'large', label: 'Large' },
    { id: 'xlarge', label: 'X-Large' },
  ];

  const ttsSupported = isTtsSupported();

  function handleKeydown(e: KeyboardEvent) {
    if (open && e.key === 'Escape') {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div class="drawer-backdrop" role="dialog" aria-modal="true" aria-labelledby="a11y-drawer-title">
    <div class="drawer-panel folio-card">
      <div class="drawer-head">
        <div>
          <span class="brass-badge">UDL · WCAG 2.2 AA / AAA · 7 Languages</span>
          <h2 id="a11y-drawer-title">Accessibility, Classroom &amp; Language Controls</h2>
        </div>
        <button type="button" class="btn-secondary" onclick={onClose}>Close</button>
      </div>

      <div class="controls-grid">
        <section class="control-group">
          <h3>{t('accessibility.theme', undefined, $i18n.dict)}</h3>
          <div class="pill-row">
            <button
              type="button"
              class="choice-btn"
              class:selected={settings.theme === 'archival'}
              aria-pressed={settings.theme === 'archival'}
              onclick={() => {
                settings.setTheme('archival');
              }}
            >
              {t('accessibility.archival', undefined, $i18n.dict)}
            </button>
            <button
              type="button"
              class="choice-btn"
              class:selected={settings.theme === 'high-contrast'}
              aria-pressed={settings.theme === 'high-contrast'}
              onclick={() => {
                settings.setTheme('high-contrast');
              }}
            >
              {t('accessibility.highContrast', undefined, $i18n.dict)}
            </button>
          </div>
        </section>

        <section class="control-group">
          <h3>{t('accessibility.fontSize', undefined, $i18n.dict)}</h3>
          <div class="pill-row">
            {#each fontSizes as fs (fs.id)}
              <button
                type="button"
                class="choice-btn"
                class:selected={settings.fontSize === fs.id}
                aria-pressed={settings.fontSize === fs.id}
                onclick={() => {
                  settings.setFontSize(fs.id);
                }}
              >
                {fs.label}
              </button>
            {/each}
          </div>
        </section>

        <section class="control-group">
          <h3>Display &amp; Motion</h3>
          <div class="toggle-stack">
            <label class="toggle-row">
              <input
                type="checkbox"
                checked={settings.smartboardMode}
                onchange={(e) => {
                  settings.setSmartboardMode(e.currentTarget.checked);
                }}
              />
              <span>{t('accessibility.smartboard', undefined, $i18n.dict)} (54px targets &amp; projector scale)</span>
            </label>

            <label class="toggle-row">
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onchange={(e) => {
                  settings.setReducedMotion(e.currentTarget.checked);
                }}
              />
              <span>{t('accessibility.reducedMotion', undefined, $i18n.dict)}</span>
            </label>
          </div>
        </section>

        <section class="control-group">
          <h3>Audio &amp; Read-Aloud</h3>
          <div class="toggle-stack">
            <label class="toggle-row">
              <input
                type="checkbox"
                checked={settings.ttsEnabled}
                disabled={!ttsSupported}
                onchange={(e) => {
                  const enabled = e.currentTarget.checked;
                  settings.setTtsEnabled(enabled);
                  if (!enabled) stopSpeech();
                }}
              />
              <span>
                {t('accessibility.tts', undefined, $i18n.dict)}
                {#if !ttsSupported}
                  (Unavailable in this browser)
                {/if}
              </span>
            </label>

            <div class="slider-row">
              <label for="sfx-slider">
                {t('accessibility.sfx', undefined, $i18n.dict)}: {Math.round(settings.sfxVolume * 100)}%
              </label>
              <div class="slider-actions">
                <input
                  id="sfx-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.sfxVolume}
                  oninput={(e) => {
                    settings.setSfxVolume(Number(e.currentTarget.value));
                  }}
                />
                <button
                  type="button"
                  class="btn-secondary"
                  onclick={() => {
                    playChime('discover');
                  }}
                >
                  Test Chime
                </button>
              </div>
            </div>
          </div>
        </section>

        <section class="control-group">
          <h3>{t('accessibility.challengeMode', undefined, $i18n.dict)}</h3>
          <div class="pill-row">
            <button
              type="button"
              class="choice-btn"
              class:selected={settings.learningMode === 'beginner'}
              aria-pressed={settings.learningMode === 'beginner'}
              onclick={() => {
                settings.setLearningMode('beginner');
              }}
            >
              <span>Beginner</span>
              <small>Story-first · Plain language</small>
            </button>
            <button
              type="button"
              class="choice-btn"
              class:selected={settings.learningMode === 'exam'}
              aria-pressed={settings.learningMode === 'exam'}
              onclick={() => {
                settings.setLearningMode('exam');
              }}
            >
              <span>Exam Ready</span>
              <small>NCERT dates · Board Map · CUET</small>
            </button>
          </div>
        </section>

        <section class="control-group">
          <h3>
            {t('accessibility.language', undefined, $i18n.dict)}
            <span class="dir-indicator">
              (Direction: {$i18n.dir.toUpperCase()})
            </span>
          </h3>
          <div class="lang-grid">
            {#each SUPPORTED_LANGUAGES as lang (lang.code)}
              <button
                type="button"
                class="choice-btn"
                class:selected={settings.language === lang.code}
                aria-pressed={settings.language === lang.code}
                onclick={() => {
                  void settings.setLanguage(lang.code);
                }}
              >
                <span>{lang.nativeLabel}</span>
                <small>{lang.englishLabel}{lang.dir === 'rtl' ? ' · RTL' : ''}</small>
              </button>
            {/each}
          </div>
        </section>
      </div>
    </div>
  </div>
{/if}

<style>
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 200;
    background-color: rgba(11, 15, 20, 0.7);
    display: flex;
    justify-content: flex-end;
    animation: oiDrawerBackdrop 180ms var(--ease-effects) both;
  }

  .drawer-panel {
    width: min(480px, 100%);
    height: 100dvh;
    overflow-y: auto;
    border-radius: 0;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    animation: oiDrawerSlide 320ms var(--ease-drawer) both;
  }

  @keyframes oiDrawerBackdrop {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes oiDrawerSlide {
    from {
      opacity: 0;
      transform: translateX(22px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  :global([dir='rtl']) .drawer-panel {
    animation-name: oiDrawerSlideRtl;
  }

  @keyframes oiDrawerSlideRtl {
    from {
      opacity: 0;
      transform: translateX(-22px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .drawer-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .drawer-head h2 {
    margin: 0.35rem 0 0;
    font-size: 1.2rem;
  }

  .controls-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .control-group {
    border-top: 1px solid var(--border-manuscript);
    padding-top: 0.75rem;
  }

  .control-group h3 {
    font-size: 0.96rem;
    margin-bottom: 0.5rem;
  }

  .dir-indicator {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--accent-terracotta-ink);
  }

  .pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .lang-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 0.45rem;
  }

  .choice-btn {
    min-height: var(--touch-target);
    padding: 0.45rem 0.75rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.1rem;
  }

  .choice-btn small {
    font-size: 0.72rem;
    opacity: 0.85;
  }

  .choice-btn.selected {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .choice-btn.selected {
    color: #0b0f14;
  }

  .toggle-stack {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .toggle-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: var(--touch-target);
    font-weight: 600;
    cursor: pointer;
  }

  .slider-row {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-weight: 600;
  }

  .slider-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .slider-actions input[type='range'] {
    flex: 1;
  }
</style>
