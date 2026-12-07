<script lang="ts">
  import type { PrimaryVoiceBlock } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import Card from '../../ui/Card.svelte';

  interface Props {
    block: PrimaryVoiceBlock;
  }

  let { block }: Props = $props();

  let showPlain = $state(false);

  $effect(() => {
    void block.id;
    showPlain = false;
  });

  function togglePlain() {
    showPlain = !showPlain;
    playChime(showPlain ? 'discover' : 'tap', settings.sfxVolume);
  }
</script>

<Card variant="elevated" padding="md" class="primary-voice-card">
  <div class="voice-head">
    <span class="brass-badge">Primary Voice</span>
    <span class="voice-date">{block.dateLabel}</span>
  </div>

  <figure class="voice-figure">
    <blockquote class="font-serif voice-quote">
      “{block.originalQuote}”
    </blockquote>
    <figcaption class="voice-speaker">— {block.speaker}</figcaption>
  </figure>

  <Button
    variant={showPlain ? 'secondary' : 'primary'}
    size="sm"
    ariaPressed={showPlain}
    onclick={togglePlain}
  >
    {showPlain ? 'Hide Plain English' : 'What they really meant (Plain English)'}
  </Button>

  {#if showPlain}
    <div class="voice-plain" role="region" aria-label="Plain English meaning">
      <p class="plain-text">
        <strong>In Plain English:</strong> {block.plainEnglish}
      </p>
      <p class="why-text">
        <strong>Why It Matters:</strong> {block.whyItMatters}
      </p>
    </div>
  {/if}
</Card>

<style>
  .voice-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.65rem;
  }

  .voice-date {
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--ink-muted);
  }

  .voice-figure {
    margin: 0 0 0.85rem;
    padding: 0.85rem 1rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    border-inline-start: 4px solid var(--brand-indigo);
    background-color: var(--bg-folio);
  }

  .voice-quote {
    margin: 0 0 0.45rem;
    font-size: 1.04rem;
    line-height: 1.55;
    color: var(--ink-primary);
  }

  .voice-speaker {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .voice-plain {
    margin-top: 0.8rem;
    padding: 0.8rem 0.95rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
  }

  .plain-text,
  .why-text {
    margin: 0;
    font-size: 0.94rem;
    color: var(--ink-primary);
  }

  .why-text {
    margin-top: 0.45rem;
    color: var(--ink-secondary);
  }
</style>
