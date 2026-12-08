<script lang="ts">
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import type { BiasDecoderOption, BiasDecoderPayload, GameProps } from '../types';

  let { card, lens, onComplete }: GameProps<BiasDecoderPayload> = $props();

  const PACE_SECONDS = 20;

  let elapsedSec = $state(0);
  let showHints = $state(false);
  let highlightedIds = $state<string[]>([]);
  let selectedOptionId = $state<string | null>(null);
  let attempts = $state(0);
  let lockedOut = $state(false);
  const isTraumaInformed = $derived(Boolean(card.contentAdvisory?.required));

  $effect(() => {
    void card.id;
    elapsedSec = 0;
    showHints = lens === 'exam';
    highlightedIds = [];
    selectedOptionId = null;
    attempts = 0;
    lockedOut = false;

    if (card.contentAdvisory?.required) {
      return;
    }

    const timer = window.setInterval(() => {
      if (!lockedOut && elapsedSec < PACE_SECONDS) {
        elapsedSec += 1;
      }
    }, 1000);

    return () => window.clearInterval(timer);
  });

  const phrases = $derived.by(() => {
    const raw = card.payload.excerpt?.trim() || card.payload.claim;
    const parts = raw.split(/(?<=[,;:.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      return parts.map((text, idx) => ({ id: `p-${idx}`, text }));
    }
    const words = raw.split(/\s+/);
    const chunkSize = Math.max(4, Math.ceil(words.length / 3));
    const chunks: Array<{ id: string; text: string }> = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push({ id: `p-${i}`, text: words.slice(i, i + chunkSize).join(' ') });
    }
    return chunks;
  });

  const remainingSec = $derived(Math.max(0, PACE_SECONDS - elapsedSec));
  const pacePct = $derived(Math.round((remainingSec / PACE_SECONDS) * 100));

  function togglePhrase(id: string): void {
    playChime('tap');
    highlightedIds = highlightedIds.includes(id)
      ? highlightedIds.filter((item) => item !== id)
      : [...highlightedIds, id];
  }

  function submitOption(opt: BiasDecoderOption): void {
    if (lockedOut) return;
    attempts += 1;
    selectedOptionId = opt.id;
    lockedOut = true;
    playChime(opt.isCorrect ? 'corroborate' : 'error');

    const pickedPhrases = phrases.filter((p) => highlightedIds.includes(p.id)).map((p) => p.text);
    onComplete({
      correct: opt.isCorrect,
      attempts,
      selectedAnswer: { optionId: opt.id, text: opt.text, highlightedPhrases: pickedPhrases },
      takeaway: opt.feedback || card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: opt.bigSixTag ?? card.bigSixTag ?? 'perspective',
      journalNote: {
        title: `Bias Check: ${card.payload.sourceTitle}`,
        body: `Claim scrutinized: "${card.payload.claim}". Selected insight: ${opt.text}`,
        entryType: 'corroboration',
      },
    });
  }

  function onKeydown(e: KeyboardEvent): void {
    if (lockedOut) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const idx = Number(e.key) - 1;
    if (Number.isInteger(idx) && idx >= 0 && idx < card.payload.options.length) {
      e.preventDefault();
      submitOption(card.payload.options[idx]);
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div class="bias-shell">
  <div class="pace-row">
    <div class="pace-meta">
      <span class="pace-label">
        {#if isTraumaInformed}
          Reflective study — take your time to inspect voice and omissions carefully
        {:else}
          {remainingSec > 0 ? `Evidence scan cue: ${remainingSec}s` : 'Take your time — inspect voice and omissions carefully'}
        {/if}
      </span>
      {#if card.payload.biasIndicators.length > 0}
        <button
          type="button"
          class="btn-secondary hint-toggle"
          aria-expanded={showHints}
          onclick={() => { showHints = !showHints; playChime('tap'); }}
        >
          {showHints ? 'Hide Clues' : `Bias Clues (${card.payload.biasIndicators.length})`}
        </button>
      {/if}
    </div>
    {#if !isTraumaInformed}
      <div
        class="pace-track"
        role="progressbar"
        aria-label="Non-punitive reading pace cue: {remainingSec} seconds remaining"
        aria-valuenow={remainingSec}
        aria-valuemin={0}
        aria-valuemax={PACE_SECONDS}
      >
        <div
          class="pace-fill"
          class:is-calm={remainingSec === 0}
          class:no-anim={settings.reducedMotion}
          style="width:{pacePct}%"
        ></div>
      </div>
    {/if}
  </div>

  <div class="folio-card source-excerpt-box">
    <div class="source-meta">
      <span class="brass-badge">{card.payload.sourceTitle}</span>
      <span class="origin-tag">{card.payload.origin} · {card.payload.dateLabel}</span>
    </div>

    <p class="highlight-guide">Tap phrases to highlight loaded wording or perspective clues:</p>
    <div class="phrase-cloud" role="group" aria-label="Highlightable primary source phrases">
      {#each phrases as phrase (phrase.id)}
        {@const active = highlightedIds.includes(phrase.id)}
        <button
          type="button"
          class="phrase-chip"
          class:is-highlighted={active}
          aria-pressed={active}
          onclick={() => togglePhrase(phrase.id)}
        >
          {phrase.text}
        </button>
      {/each}
    </div>

    <div class="claim-strip">
      <strong>Claim to interrogate:</strong>
      <span>{card.payload.claim}</span>
    </div>

    {#if showHints && card.payload.biasIndicators.length > 0}
      <ul class="indicator-list" aria-label="Bias indicators">
        {#each card.payload.biasIndicators as indicator (indicator)}
          <li>{indicator}</li>
        {/each}
      </ul>
    {/if}
  </div>

  <div class="options-stack" role="group" aria-label="Perspective and bias options">
    {#each card.payload.options as opt, idx (opt.id)}
      <button
        type="button"
        class="option-card"
        class:is-selected={selectedOptionId === opt.id}
        disabled={lockedOut}
        onclick={() => submitOption(opt)}
      >
        <span class="opt-key">{idx + 1}</span>
        <span class="opt-text">{opt.text}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .bias-shell { display: grid; gap: 0.9rem; min-width: 0; }
  .pace-row { display: grid; gap: 0.4rem; }
  .pace-meta { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
  .pace-label { font-size: 0.85rem; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--ink-secondary); }
  .hint-toggle { min-height: 36px; padding-block: 0.25rem; padding-inline: 0.75rem; font-size: 0.82rem; }
  .pace-track { height: 8px; border-radius: 999px; background: var(--bg-folio); border: 1px solid var(--border-manuscript); overflow: hidden; }
  .pace-fill { height: 100%; background: var(--accent-brass); transition: width 900ms linear, background-color 240ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .pace-fill.is-calm { background: var(--accent-emerald); }
  .pace-fill.no-anim { transition: none; }
  .source-excerpt-box { display: grid; gap: 0.7rem; min-width: 0; }
  .source-meta { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.45rem; }
  .origin-tag { font-size: 0.82rem; font-weight: 600; color: var(--ink-muted); }
  .highlight-guide { margin: 0; font-size: 0.82rem; color: var(--ink-muted); }
  .phrase-cloud { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .phrase-chip { max-width: 100%; background: var(--bg-folio); color: var(--ink-primary); border: 1px dashed var(--border-brass); border-radius: var(--radius-sm); padding: 0.38rem 0.6rem; font-family: var(--font-serif); font-size: 0.96rem; line-height: 1.4; text-align: start; cursor: pointer; min-height: 36px; transition: transform 170ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .phrase-chip:active { transform: scale(0.97); }
  .phrase-chip.is-highlighted { background: rgba(158, 123, 47, 0.25); border-style: solid; border-color: var(--accent-terracotta); font-weight: 700; }
  .claim-strip { padding: 0.6rem 0.8rem; border-radius: var(--radius-sm); background: var(--bg-folio); border-inline-start: 3px solid var(--brand-indigo); font-size: 0.92rem; display: flex; flex-wrap: wrap; gap: 0.35rem; }
  .indicator-list { margin: 0; padding-inline-start: 1.2rem; font-size: 0.86rem; color: var(--accent-terracotta-ink); }
  .options-stack { display: grid; gap: 0.55rem; }
  .option-card { display: flex; align-items: center; gap: 0.75rem; width: 100%; min-width: 0; min-height: var(--touch-target); padding: 0.7rem 0.95rem; border-radius: var(--radius-md); border: 1px solid var(--border-manuscript); background: var(--bg-card); color: var(--ink-primary); text-align: start; font-size: 0.95rem; font-weight: 600; box-shadow: 0 2px 0 var(--border-manuscript); cursor: pointer; transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)), background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .option-card:hover:not(:disabled), .option-card.is-selected { border-color: var(--brand-indigo); background: var(--bg-folio); }
  .option-card:active:not(:disabled) { transform: scale(0.985); }
  .option-card:disabled { cursor: default; }
  .opt-key { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; flex-shrink: 0; border-radius: 999px; background: var(--bg-folio); border: 1px solid var(--border-brass); font-size: 0.82rem; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--brand-indigo); }
  .opt-text { line-height: 1.35; min-width: 0; overflow-wrap: anywhere; }
  @media (prefers-reduced-motion: reduce) {
    .pace-fill, .phrase-chip, .option-card { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .pace-fill,
  :global([data-reduced-motion='true']) .phrase-chip,
  :global([data-reduced-motion='true']) .option-card { transition-duration: 0.01ms !important; }
</style>
