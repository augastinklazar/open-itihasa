<script lang="ts">
  import type { StoryBeatBlock } from '../../core/curriculum/schemas';
  import { isTtsSupported, playChime, speakText, stopSpeech } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import InlineGlossary from './InlineGlossary.svelte';

  interface Props {
    block: StoryBeatBlock;
    isOpening?: boolean;
  }

  let { block, isOpening = false }: Props = $props();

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

<article class="story-beat-card beat-shell" class:is-opening={isOpening}>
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

  <p class="beat-body" class:story-dropcap={isOpening}>
    <InlineGlossary text={block.body} explicitTerms={block.glossaryTerms} />
  </p>
</article>

<style>
  .beat-shell {
    max-width: 72ch;
    width: 100%;
    min-width: 0;
    transition: border-color 220ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      box-shadow 220ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .beat-shell.is-opening {
    border-top: 2px solid var(--border-brass);
  }

  .beat-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
    margin-bottom: 0.6rem;
  }

  .beat-heading {
    margin: 0;
    font-size: 1.2rem;
    color: var(--brand-indigo);
    min-width: 0;
  }

  .beat-listen-btn {
    min-height: 36px;
    padding: 0.25rem 0.75rem;
    font-size: 0.82rem;
    margin-inline-start: auto;
    flex-shrink: 0;
    transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  @media (prefers-reduced-motion: reduce) {
    .beat-shell, .beat-listen-btn { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .beat-shell,
  :global([data-reduced-motion='true']) .beat-listen-btn { transition-duration: 0.01ms !important; }

  .beat-listen-btn:active {
    transform: scale(0.97);
  }

  .beat-body {
    margin: 0;
    color: var(--ink-primary);
    overflow-wrap: break-word;
  }

  .beat-body.story-dropcap {
    min-height: 3.1rem;
  }
</style>
