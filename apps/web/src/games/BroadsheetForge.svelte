<script lang="ts">
  import { playChime } from '../core/media/audio';
  import { settings } from '../core/settings.svelte';
  import Button from '../ui/Button.svelte';
  import Card from '../ui/Card.svelte';
  import type { BroadsheetForgePayload, GameComponentProps } from './types';

  let { card, lens, onComplete }: GameComponentProps<BroadsheetForgePayload> = $props();

  let pickedHeadline = $state<string | null>(null);
  let pickedLocation = $state<string | null>(null);
  let pickedQuote = $state<string | null>(null);
  let submitted = $state(false);
  let lastCardId = $state('');

  $effect(() => {
    if (card.id !== lastCardId) {
      lastCardId = card.id;
      pickedHeadline = null;
      pickedLocation = null;
      pickedQuote = null;
      submitted = false;
    }
  });

  const payload = $derived(card.payload);
  const ready = $derived(Boolean(pickedHeadline && pickedLocation && pickedQuote));

  function selectSlot(kind: 'headline' | 'location' | 'quote', val: string): void {
    if (submitted) return;
    if (kind === 'headline') pickedHeadline = val;
    if (kind === 'location') pickedLocation = val;
    if (kind === 'quote') pickedQuote = val;
    playChime('tap', settings.sfxVolume);
  }

  function goToPress(): void {
    if (submitted || !ready) return;
    submitted = true;
    const correct =
      pickedHeadline === payload.correctHeadline &&
      pickedLocation === payload.correctLocation &&
      pickedQuote === payload.correctQuote;
    playChime(correct ? 'corroborate' : 'error', settings.sfxVolume);
    onComplete({
      correct,
      attempts: 1,
      selectedAnswer: {
        headline: pickedHeadline,
        location: pickedLocation,
        quote: pickedQuote,
      },
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: card.bigSixTag ?? 'significance',
      journalNote: {
        title: payload.correctHeadline,
        body: `${payload.correctLocation}: "${payload.correctQuote}"`,
        entryType: 'source_note',
      },
    });
  }
</script>

<Card variant="folio" padding="md" class="bf-shell">
  <div class="bf-head">
    <span class="brass-badge">
      Broadsheet Forge · {lens === 'exam' ? 'Exam Press' : 'Edition Desk'}
    </span>
  </div>
  <p class="bf-prompt">{payload.prompt || card.prompt}</p>

  <article class="bf-press" aria-label="Broadsheet live preview">
    <header class="bf-masthead">
      <span class="bf-edition">THE ARCHIVAL GAZETTE</span>
      <span class="bf-dateline">{pickedLocation ?? '[ Select Location ]'}</span>
    </header>
    <h4 class="font-serif bf-headline">
      {pickedHeadline ?? '[ Select Verified Headline ]'}
    </h4>
    <blockquote class="bf-quote">
      “{pickedQuote ?? 'Select an eyewitness dispatch below to typeset this column.'}”
    </blockquote>
  </article>

  <div class="bf-groups">
    <fieldset class="bf-group">
      <legend>1. Headline</legend>
      <div class="bf-chips">
        {#each payload.headlineOptions as opt (opt)}
          <button
            type="button"
            class="bf-chip"
            class:is-active={pickedHeadline === opt}
            disabled={submitted}
            aria-pressed={pickedHeadline === opt}
            onclick={() => selectSlot('headline', opt)}
          >
            {opt}
          </button>
        {/each}
      </div>
    </fieldset>

    <fieldset class="bf-group">
      <legend>2. Location</legend>
      <div class="bf-chips">
        {#each payload.locationOptions as opt (opt)}
          <button
            type="button"
            class="bf-chip"
            class:is-active={pickedLocation === opt}
            disabled={submitted}
            aria-pressed={pickedLocation === opt}
            onclick={() => selectSlot('location', opt)}
          >
            {opt}
          </button>
        {/each}
      </div>
    </fieldset>

    <fieldset class="bf-group">
      <legend>3. Eyewitness Quote</legend>
      <div class="bf-chips">
        {#each payload.quoteOptions as opt (opt)}
          <button
            type="button"
            class="bf-chip"
            class:is-active={pickedQuote === opt}
            disabled={submitted}
            aria-pressed={pickedQuote === opt}
            onclick={() => selectSlot('quote', opt)}
          >
            {opt}
          </button>
        {/each}
      </div>
    </fieldset>
  </div>

  <div class="bf-actions">
    <Button variant="primary" fullWidth disabled={!ready || submitted} onclick={goToPress}>
      Go to Press
    </Button>
  </div>
</Card>

<style>
  .bf-head { display: flex; justify-content: space-between; align-items: center; }
  .bf-prompt { font-weight: 700; margin: 0.55rem 0 0.7rem; color: var(--ink-primary); }
  .bf-press {
    padding: 0.85rem 1rem; border-radius: var(--radius-sm);
    background: var(--bg-folio); border: 2px solid var(--ink-primary);
    box-shadow: inset 0 0 0 2px var(--border-manuscript);
    margin-bottom: 0.8rem;
  }
  .bf-masthead {
    display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem;
    flex-wrap: wrap; border-bottom: 2px solid var(--ink-primary); padding-bottom: 0.35rem;
  }
  .bf-edition { font-family: var(--font-serif); font-weight: 900; font-size: 0.82rem; letter-spacing: 0.1em; color: var(--ink-primary); }
  .bf-dateline { font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-terracotta-ink); font-weight: 700; }
  .bf-headline { margin: 0.55rem 0 0.35rem; font-size: 1.08rem; color: var(--ink-primary); }
  .bf-quote { margin: 0; padding-inline-start: 0.65rem; border-inline-start: 3px solid var(--accent-brass); font-family: var(--font-serif); font-style: italic; font-size: 0.9rem; color: var(--ink-secondary); }
  .bf-groups { display: flex; flex-direction: column; gap: 0.65rem; }
  .bf-group { margin: 0; padding: 0; border: 0; }
  .bf-group legend { font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: var(--ink-muted); margin-bottom: 0.35rem; }
  .bf-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .bf-chip {
    min-height: var(--touch-target); padding: 0.4rem 0.75rem;
    border-radius: var(--radius-sm); border: 1px solid var(--border-manuscript);
    background: var(--bg-card); color: var(--ink-primary);
    font-size: 0.85rem; text-align: start; cursor: pointer;
    transition: border-color var(--transition-fast), background-color var(--transition-fast);
  }
  .bf-chip:hover:not(:disabled) { border-color: var(--brand-indigo); }
  .bf-chip.is-active {
    background: var(--brand-indigo); color: #ffffff;
    border-color: var(--brand-indigo-deep); font-weight: 700;
  }
  :global([data-theme='high-contrast']) .bf-chip.is-active { color: #0b0f14; }
  .bf-actions { margin-top: 0.85rem; }
</style>
