<script lang="ts">
  import { tokenizeGlossaryText } from '../../core/curriculum/glossary';
  import type { GlossaryTerm } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';

  interface Props {
    text: string;
    explicitTerms?: string[];
  }

  let { text, explicitTerms }: Props = $props();

  let activeTerm = $state<GlossaryTerm | null>(null);

  const tokens = $derived(tokenizeGlossaryText(text, explicitTerms));

  $effect(() => {
    void text;
    activeTerm = null;
  });

  function toggleTerm(term: GlossaryTerm) {
    playChime('tap', settings.sfxVolume);
    activeTerm = activeTerm?.term === term.term ? null : term;
  }

  function handleWindowKeydown(e: KeyboardEvent) {
    if (activeTerm && e.key === 'Escape') {
      activeTerm = null;
    }
  }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<span class="glossary-wrap">
  {#each tokens as tok, i (`${i}-${tok.text}`)}
    {#if tok.term}
      {@const entry = tok.term}
      <button
        type="button"
        class="inline-glossary-term"
        aria-expanded={activeTerm?.term === entry.term}
        onclick={() => toggleTerm(entry)}
      >
        {tok.text}
      </button>
    {:else}
      {tok.text}
    {/if}
  {/each}
</span>

{#if activeTerm}
  <div class="glossary-popover" role="region" aria-label={`Glossary: ${activeTerm.term}`}>
    <div class="glossary-pop-head">
      <div class="glossary-pop-title">
        <strong>{activeTerm.term}</strong>
        {#if activeTerm.eraTag}
          <span class="brass-badge">{activeTerm.eraTag}</span>
        {/if}
      </div>
      <button
        type="button"
        class="glossary-close"
        aria-label={`Close definition of ${activeTerm.term}`}
        onclick={() => {
          activeTerm = null;
        }}
      >
        ×
      </button>
    </div>

    <p class="glossary-plain">{activeTerm.plainEnglish}</p>

    {#if settings.learningMode === 'exam' && activeTerm.examContext}
      <p class="glossary-exam">
        <strong>Exam Context:</strong> {activeTerm.examContext}
      </p>
    {/if}
  </div>
{/if}

<style>
  .glossary-wrap {
    display: inline;
  }

  .glossary-pop-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.35rem;
  }

  .glossary-pop-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.96rem;
    color: var(--brand-indigo);
  }

  .glossary-close {
    min-width: 36px;
    min-height: 36px;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    color: var(--ink-primary);
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1;
    cursor: pointer;
  }

  .glossary-plain {
    margin: 0;
    color: var(--ink-primary);
  }

  .glossary-exam {
    margin: 0.45rem 0 0;
    padding-top: 0.45rem;
    border-top: 1px dashed var(--border-manuscript);
    font-size: 0.88rem;
    color: var(--ink-secondary);
  }
</style>
