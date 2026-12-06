<script lang="ts">
  import type { Story as InkStoryInstance } from 'inkjs/engine/Story';
  import { playChime } from '../lib/audio';
  import { addJournalEntry } from '../lib/db';
  import { t } from '../lib/i18n';
  import { settings } from '../lib/settings.svelte';
  import { speakText, stopSpeech } from '../lib/audio';
  import type { ChapterMeta } from '../lib/types';

  interface Props {
    chapterMeta: ChapterMeta;
    inkStoryJson: Record<string, unknown>;
    onProgress?: (update: {
      completed: boolean;
      meters: Record<string, number>;
    }) => void;
  }

  interface ChronicleBeat {
    id: number;
    paragraphs: string[];
    chosenAction?: string;
  }

  interface ChoiceOption {
    index: number;
    text: string;
  }

  type MeterKey = 'treasury' | 'trust' | 'ecology' | 'cohesion';

  interface MeterMeta {
    key: MeterKey;
    label: string;
    shortTag: string;
  }

  const METER_DEFS: readonly MeterMeta[] = [
    { key: 'treasury', label: 'Treasury', shortTag: 'TRS' },
    { key: 'trust', label: 'Public Trust', shortTag: 'TRU' },
    { key: 'ecology', label: 'Ecological Stability', shortTag: 'ECO' },
    { key: 'cohesion', label: 'Cultural Cohesion', shortTag: 'COH' },
  ];

  let { chapterMeta, inkStoryJson, onProgress }: Props = $props();

  let storyInstance: InkStoryInstance | null = null;
  let isLoading = $state(true);
  let loadError = $state<string | null>(null);
  let advisoryAccepted = $state(false);
  let beats = $state<ChronicleBeat[]>([]);
  let choices = $state<ChoiceOption[]>([]);
  let isCompleted = $state(false);
  let meters = $state<Record<MeterKey, number>>({
    treasury: 60,
    trust: 60,
    ecology: 60,
    cohesion: 60,
  });

  let reflectionText = $state('');
  let reflectionSaved = $state(false);
  let beatCounter = 0;

  const requiresAdvisory = $derived(Boolean(chapterMeta.content_advisory?.required));
  const showAdvisoryGate = $derived(requiresAdvisory && !advisoryAccepted);
  const currentBeatText = $derived(
    beats.length > 0 ? beats[beats.length - 1].paragraphs.join(' ') : '',
  );

  function clampMeter(value: unknown, fallback = 60): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  function meterStatusText(value: number): string {
    if (value >= 75) return 'Strong';
    if (value >= 45) return 'Steady';
    return 'Strained';
  }

  function syncMetersFromStory(story: InkStoryInstance): Record<MeterKey, number> {
    const vars = story.variablesState;
    const readVar = (key: MeterKey): number => {
      const val = vars.$(key) ?? vars[key];
      return clampMeter(val, meters[key]);
    };
    const next: Record<MeterKey, number> = {
      treasury: readVar('treasury'),
      trust: readVar('trust'),
      ecology: readVar('ecology'),
      cohesion: readVar('cohesion'),
    };
    meters = next;
    return next;
  }

  function drainStoryParagraphs(story: InkStoryInstance): string[] {
    const paragraphs: string[] = [];
    while (story.canContinue) {
      const line = story.Continue()?.trim();
      if (line) {
        paragraphs.push(line);
      }
    }
    return paragraphs;
  }

  function refreshChoices(story: InkStoryInstance): void {
    choices = story.currentChoices.map((c) => ({
      index: c.index,
      text: c.text,
    }));
    isCompleted = !story.canContinue && story.currentChoices.length === 0;
  }

  async function initStory(): Promise<void> {
    isLoading = true;
    loadError = null;
    stopSpeech();

    try {
      const { Story } = await import('inkjs');
      const story = new Story(inkStoryJson);
      storyInstance = story;
      beatCounter = 0;
      const initialParagraphs = drainStoryParagraphs(story);
      const synced = syncMetersFromStory(story);
      refreshChoices(story);

      beats = initialParagraphs.length
        ? [{ id: ++beatCounter, paragraphs: initialParagraphs }]
        : [];
      reflectionText = '';
      reflectionSaved = false;

      if (settings.ttsEnabled && initialParagraphs.length > 0 && !showAdvisoryGate) {
        speakText(initialParagraphs.join(' '), settings.language);
      }

      onProgress?.({ completed: isCompleted, meters: synced });
    } catch (err) {
      loadError =
        err instanceof Error ? err.message : 'Unable to load Ink chronicle engine.';
    } finally {
      isLoading = false;
    }
  }

  let lastStoryKey = '';
  $effect(() => {
    const key = `${chapterMeta.id}::${JSON.stringify(inkStoryJson).slice(0, 64)}`;
    if (key !== lastStoryKey) {
      lastStoryKey = key;
      advisoryAccepted = !Boolean(chapterMeta.content_advisory?.required);
      void initStory();
    }
  });

  $effect(() => {
    return () => {
      stopSpeech();
    };
  });

  function proceedPastAdvisory(): void {
    advisoryAccepted = true;
    playChime('tap', settings.sfxVolume);
    if (settings.ttsEnabled && currentBeatText) {
      speakText(currentBeatText, settings.language);
    }
  }

  function makeChoice(choice: ChoiceOption): void {
    if (!storyInstance || isCompleted) return;
    playChime('tap', settings.sfxVolume);

    if (beats.length > 0) {
      const updated = [...beats];
      updated[updated.length - 1] = {
        ...updated[updated.length - 1],
        chosenAction: choice.text,
      };
      beats = updated;
    }

    storyInstance.ChooseChoiceIndex(choice.index);
    const nextParagraphs = drainStoryParagraphs(storyInstance);
    const synced = syncMetersFromStory(storyInstance);
    refreshChoices(storyInstance);

    if (nextParagraphs.length > 0) {
      beats = [...beats, { id: ++beatCounter, paragraphs: nextParagraphs }];
      if (settings.ttsEnabled) {
        speakText(nextParagraphs.join(' '), settings.language);
      }
    }

    void addJournalEntry({
      profileId: settings.activeProfileId,
      chapterId: chapterMeta.id,
      entryType: 'chronicle_decision',
      title: `${chapterMeta.title} — Chronicle Choice`,
      body: `Decision: ${choice.text}\nMeters → Treasury ${synced.treasury}, Public Trust ${synced.trust}, Ecology ${synced.ecology}, Cohesion ${synced.cohesion}`,
      bigSixTag: 'cause_consequence',
    });

    if (isCompleted) {
      playChime('rank_up', settings.sfxVolume);
    }

    onProgress?.({ completed: isCompleted, meters: synced });
  }

  function replayAlternatePath(): void {
    playChime('tap', settings.sfxVolume);
    void initStory();
  }

  function readCurrentBeat(): void {
    if (!currentBeatText) return;
    speakText(currentBeatText, settings.language, true);
  }

  async function saveReflection(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const clean = reflectionText.trim();
    if (!clean) return;

    await addJournalEntry({
      profileId: settings.activeProfileId,
      chapterId: chapterMeta.id,
      entryType: 'reflection',
      title: `${chapterMeta.title} — Historical Reflection`,
      body: clean,
      bigSixTag: 'ethical_dimension',
    });

    reflectionSaved = true;
    playChime('corroborate', settings.sfxVolume);
  }
</script>

<section class="chronicle-sim" aria-label="Interactive Historical Chronicle">
  <header class="folio-card cs-header">
    <div class="cs-header-top">
      <div>
        <span class="brass-badge">Interactive Chronicle</span>
        <h2 class="font-serif">{chapterMeta.title}</h2>
      </div>
      <div class="cs-audio-controls">
        <button
          type="button"
          class="btn-secondary"
          disabled={!currentBeatText || showAdvisoryGate}
          onclick={readCurrentBeat}
        >
          Read Passage
        </button>
        <button type="button" class="btn-secondary" onclick={() => stopSpeech()}>
          Stop Audio
        </button>
        <button type="button" class="btn-secondary" onclick={replayAlternatePath}>
          Replay Alternate Path
        </button>
      </div>
    </div>

    <div class="cs-meters-grid" aria-label="Historical Stability Meters">
      {#each METER_DEFS as m (m.key)}
        {@const value = meters[m.key]}
        {@const status = meterStatusText(value)}
        <div class="cs-meter-card">
          <div class="cs-meter-label-row">
            <span class="cs-meter-icon" aria-hidden="true">
              {#if m.key === 'treasury'}
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9 9h6M9 12h6M11 12l4 5" />
                </svg>
              {:else if m.key === 'trust'}
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              {:else if m.key === 'ecology'}
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z" />
                  <path d="M5 19l9-9" />
                </svg>
              {:else}
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="8" r="3" />
                  <circle cx="16" cy="9" r="2.5" />
                  <path d="M4 19c0-3 2.5-5 5-5s5 2 5 5M14 19c.3-2.2 1.8-3.8 4-3.8 1.4 0 2.5.7 3 2" />
                </svg>
              {/if}
            </span>
            <span class="cs-meter-name">{m.label}</span>
            <span class="cs-meter-value">{value}/100</span>
          </div>

          <div
            class="cs-meter-track"
            role="progressbar"
            aria-label={`${m.label}: ${value} out of 100 (${status})`}
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              class="cs-meter-fill"
              class:is-strong={value >= 75}
              class:is-strained={value < 45}
              style="width: {value}%;"
            ></div>
          </div>

          <div class="cs-meter-foot">
            <span class="cs-meter-code">{m.shortTag}</span>
            <span class="cs-meter-status">{status}</span>
          </div>
        </div>
      {/each}
    </div>
  </header>

  {#if showAdvisoryGate && chapterMeta.content_advisory}
    <div class="advisory-banner cs-advisory-gate" role="region" aria-label="Content Advisory">
      <h3 class="font-serif">{t('advisories.traumaAdvisoryTitle')}</h3>
      <p>{chapterMeta.content_advisory.summary}</p>
      <p class="cs-advisory-note">{t('advisories.traumaAdvisoryBody')}</p>
      <button type="button" class="btn-primary" onclick={proceedPastAdvisory}>
        Enter Archival Chronicle
      </button>
    </div>
  {:else if isLoading}
    <div class="folio-card" role="status" aria-live="polite">
      <p>Loading chronicle manuscript and Ink runtime...</p>
    </div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">
      <strong>Chronicle Load Error</strong>
      <p>{loadError}</p>
    </div>
  {:else}
    <div class="folio-card cs-parchment" aria-live="polite">
      <div class="cs-beats-list">
        {#each beats as beat, idx (beat.id)}
          <article
            class="cs-beat"
            class:is-latest={idx === beats.length - 1}
          >
            {#each beat.paragraphs as para, pIdx (pIdx)}
              <p class="cs-beat-para">{para}</p>
            {/each}
            {#if beat.chosenAction}
              <p class="cs-chosen-action">
                <span aria-hidden="true">→</span> Decision recorded: {beat.chosenAction}
              </p>
            {/if}
          </article>
        {/each}
      </div>

      {#if choices.length > 0 && !isCompleted}
        <div class="cs-choices-panel" role="group" aria-label="Chronicle Choices">
          <h3 class="font-serif">Choose Your Historical Action</h3>
          <div class="cs-choices-list">
            {#each choices as choice, idx (choice.index)}
              <button
                type="button"
                class="cs-choice-btn"
                onclick={() => makeChoice(choice)}
              >
                <span class="cs-choice-num">{idx + 1}.</span>
                <span>{choice.text}</span>
              </button>
            {/each}
          </div>
        </div>
      {/if}

      {#if isCompleted}
        <section class="cs-ending-box" aria-label="Chronicle Synthesis">
          <div class="cs-ending-head">
            <span class="brass-badge">Chronicle Complete</span>
            <h3 class="font-serif">Civic Synthesis &amp; Counterfactual Replay</h3>
          </div>
          <p>
            Your decisions have been logged to your Field Journal. Review how your choices balanced
            Treasury, Public Trust, Ecological Stability, and Cultural Cohesion, or replay to test
            an alternate historical path.
          </p>

          {#if chapterMeta.content_advisory?.reflectionPrompt}
            <form class="cs-reflection-form" onsubmit={saveReflection}>
              <label for="chronicle-reflection" class="cs-reflection-label">
                <strong>{t('journal.reflectionPrompt')}:</strong>
                {chapterMeta.content_advisory.reflectionPrompt}
              </label>
              <textarea
                id="chronicle-reflection"
                rows="4"
                bind:value={reflectionText}
                placeholder="Write your historical synthesis for your Field Journal..."
              ></textarea>
              <div class="cs-reflection-actions">
                <button
                  type="submit"
                  class="btn-primary"
                  disabled={!reflectionText.trim()}
                >
                  Save Reflection to Field Journal
                </button>
                {#if reflectionSaved}
                  <span class="cs-saved-msg" role="status" aria-live="polite">
                    ✓ Reflection saved to Field Journal
                  </span>
                {/if}
              </div>
            </form>
          {/if}

          <div class="cs-ending-actions">
            <button type="button" class="btn-secondary" onclick={replayAlternatePath}>
              Replay Alternate Path
            </button>
          </div>
        </section>
      {/if}
    </div>
  {/if}
</section>

<style>
  .chronicle-sim {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .cs-header-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-block-end: 1rem;
  }

  .cs-audio-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .cs-meters-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
  }

  .cs-meter-card {
    padding: 0.7rem 0.85rem;
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    background-color: var(--bg-parchment);
  }

  .cs-meter-label-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin-block-end: 0.4rem;
  }

  .cs-meter-icon {
    display: inline-flex;
    color: var(--brand-indigo);
    flex-shrink: 0;
  }

  .cs-meter-name {
    font-size: 0.88rem;
    font-weight: 700;
    flex: 1;
  }

  .cs-meter-value {
    font-family: var(--font-mono);
    font-size: 0.85rem;
    font-weight: 700;
  }

  .cs-meter-track {
    width: 100%;
    height: 10px;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    overflow: hidden;
  }

  .cs-meter-fill {
    height: 100%;
    background-color: var(--brand-indigo);
    transition: width var(--transition-med);
  }

  .cs-meter-fill.is-strong {
    background-color: var(--accent-emerald);
  }

  .cs-meter-fill.is-strained {
    background-color: var(--accent-terracotta);
    background-image: repeating-linear-gradient(
      -45deg,
      transparent,
      transparent 5px,
      rgba(255, 255, 255, 0.25) 5px,
      rgba(255, 255, 255, 0.25) 10px
    );
  }

  .cs-meter-foot {
    display: flex;
    justify-content: space-between;
    margin-block-start: 0.3rem;
    font-size: 0.74rem;
    color: var(--ink-muted);
    font-family: var(--font-mono);
  }

  .cs-advisory-gate {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    align-items: flex-start;
  }

  .cs-advisory-note {
    font-size: 0.92rem;
    color: var(--ink-secondary);
  }

  .cs-parchment {
    border-inline-start-color: var(--brand-indigo);
  }

  .cs-beats-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .cs-beat {
    padding-block-end: 0.9rem;
    border-bottom: 1px dashed var(--border-manuscript);
    color: var(--ink-secondary);
  }

  .cs-beat.is-latest {
    color: var(--ink-primary);
    border-bottom-style: solid;
  }

  .cs-beat-para {
    font-family: var(--font-serif);
    font-size: 1.05rem;
    line-height: 1.65;
  }

  .cs-chosen-action {
    margin: 0.45rem 0 0;
    padding: 0.4rem 0.7rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--brand-indigo);
  }

  .cs-choices-panel {
    margin-block-start: 1.1rem;
  }

  .cs-choices-list {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin-block-start: 0.55rem;
  }

  .cs-choice-btn {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    min-height: var(--touch-target);
    padding: 0.75rem 1rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-folio);
    color: var(--ink-primary);
    text-align: start;
    font-size: 0.96rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color var(--transition-fast), border-color var(--transition-fast);
  }

  .cs-choice-btn:hover {
    background-color: var(--bg-elevated);
    border-color: var(--brand-indigo);
  }

  .cs-choice-num {
    font-family: var(--font-mono);
    color: var(--accent-terracotta-ink);
    flex-shrink: 0;
  }

  .cs-ending-box {
    margin-block-start: 1.25rem;
    padding: 1rem 1.1rem;
    border-radius: var(--radius-md);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
  }

  .cs-ending-head {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.45rem;
  }

  .cs-reflection-form {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin-block: 0.9rem;
    padding: 0.85rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-card);
    border: 1px solid var(--border-manuscript);
  }

  .cs-reflection-label {
    font-size: 0.95rem;
    line-height: 1.5;
  }

  .cs-reflection-form textarea {
    width: 100%;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-parchment);
    color: var(--ink-primary);
    font-family: var(--font-sans);
    font-size: 0.95rem;
    line-height: 1.5;
  }

  .cs-reflection-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .cs-saved-msg {
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .cs-ending-actions {
    margin-block-start: 0.75rem;
  }
</style>
