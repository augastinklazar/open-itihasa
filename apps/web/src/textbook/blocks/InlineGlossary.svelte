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
  <div
    class="glossary-popover"
    role="region"
    aria-label={`Glossary: ${activeTerm.term}`}
  >
    <div class="glossary-pop-head">
      <div class="glossary-pop-title">
        <span class="glossary-kicker" aria-hidden="true">Glossary</span>
        <strong class="font-serif">{activeTerm.term}</strong>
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

  .glossary-wrap :global(.inline-glossary-term) {
    display: inline;
    transition: background-color 160ms var(--ease-out-quint), color 160ms var(--ease-out-quint);
  }

  .glossary-wrap :global(.inline-glossary-term:active) {
    background-color: rgba(158, 120, 35, 0.24);
  }

  .glossary-popover {
    transform-origin: top left;
    background: linear-gradient(180deg, var(--bg-elevated) 0%, var(--bg-card) 100%);
    animation: glossaryPopIn 240ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)) both;
  }

  :global([dir='rtl']) .glossary-popover {
    transform-origin: top right;
  }

  @keyframes glossaryPopIn {
    from {
      opacity: 0;
      transform: translateY(-4px) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .glossary-pop-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-bottom: 0.45rem;
    margin-bottom: 0.45rem;
    border-bottom: 1px solid var(--border-manuscript);
  }

  .glossary-pop-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    font-size: 1rem;
    color: var(--brand-indigo);
  }

  .glossary-kicker {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent-brass-ink);
  }

  .glossary-close {
    min-width: 36px;
    min-height: 36px;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-folio);
    color: var(--ink-primary);
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 150ms var(--ease-out-quint), background-color 150ms var(--ease-out-quint),
      border-color 150ms var(--ease-out-quint);
  }

  .glossary-close:hover {
    background-color: var(--bg-elevated);
    border-color: var(--accent-terracotta);
  }

  .glossary-close:active {
    transform: scale(0.97);
  }

  .glossary-plain {
    margin: 0;
    color: var(--ink-primary);
  }

  .glossary-exam {
    margin: 0.5rem 0 0;
    padding-top: 0.45rem;
    border-top: 1px dashed var(--border-brass);
    font-size: 0.88rem;
    color: var(--ink-secondary);
  }

  @media (prefers-reduced-motion: reduce) {
    .glossary-popover {
      animation: none;
    }
  }

  :global([data-reduced-motion='true']) .glossary-popover {
    animation: none;
  }
</style>
