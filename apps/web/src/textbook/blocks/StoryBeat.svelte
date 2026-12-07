<script lang="ts">
  import type { StoryBeatBlock } from '../../core/curriculum/schemas';
  import { isTtsSupported, playChime, speakText, stopSpeech } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import InlineGlossary from './InlineGlossary.svelte';

  interface Props {
    block: StoryBeatBlock;
  }

  let { block }: Props = $props();

  let speaking = $state(false);
  const ttsAvailable = isTtsSupported();

  $effect(() => {
    void block.id;
    speaking = false;
    return () => {
      if (speaking) {
        stopSpeech();
      }
    };
  });

  function toggleListen() {
    playChime('tap', settings.sfxVolume);
    if (speaking) {
      stopSpeech();
      speaking = false;
      return;
    }
    const narration = block.audioNarration ?? block.body;
    speakText(narration, settings.language, true);
    speaking = true;
  }
</script>

<article class="story-beat-card beat-shell">
  {#if block.heading || ttsAvailable}
    <header class="beat-head">
      {#if block.heading}
        <h2 class="font-serif beat-heading">{block.heading}</h2>
      {/if}
      {#if ttsAvailable}
        <button
          type="button"
          class="btn-secondary beat-listen-btn"
          aria-pressed={speaking}
          onclick={toggleListen}
        >
          <span aria-hidden="true">{speaking ? '■' : '▶'}</span>
          <span>{speaking ? 'Stop' : t('textbook.listen', undefined, $i18n.dict)}</span>
        </button>
      {/if}
    </header>
  {/if}

  <p class="beat-body">
    <InlineGlossary text={block.body} explicitTerms={block.glossaryTerms} />
  </p>
</article>

<style>
  .beat-shell {
    max-width: 72ch;
    width: 100%;
  }

  .beat-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .beat-heading {
    margin: 0;
    font-size: 1.18rem;
    color: var(--brand-indigo);
  }

  .beat-listen-btn {
    min-height: 36px;
    padding: 0.25rem 0.7rem;
    font-size: 0.82rem;
    margin-inline-start: auto;
  }

  .beat-body {
    margin: 0;
    color: var(--ink-primary);
  }
</style>
