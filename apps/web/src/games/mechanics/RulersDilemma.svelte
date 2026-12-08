<script lang="ts">
  import type { Story as InkStory } from 'inkjs';
  import type { DilemmaEffects } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { settings } from '../../core/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import Card from '../../ui/Card.svelte';
  import type { GameProps, RulersDilemmaPayload } from '../types';

  let {
    card,
    lens,
    inkStoryJson,
    preferSingleCard = false,
    onComplete,
  }: GameProps<RulersDilemmaPayload> = $props();

  interface MeterDef { key: string; label: string; icon: string; barClass: string }
  interface InkStepEntry { decision: string; reaction: string }

  const CARD_METERS: MeterDef[] = [
    { key: 'legitimacy', label: 'Legitimacy', icon: '⚖', barClass: 'meter-indigo' },
    { key: 'treasury', label: 'Treasury', icon: '🪙', barClass: 'meter-brass' },
    { key: 'stability', label: 'Stability', icon: '🏛', barClass: 'meter-emerald' },
  ];
  const INK_METER_POOL: MeterDef[] = [
    { key: 'legitimacy', label: 'Legitimacy', icon: '⚖', barClass: 'meter-indigo' },
    { key: 'trust', label: 'Public Trust', icon: '⚖', barClass: 'meter-indigo' },
    { key: 'treasury', label: 'Treasury', icon: '🪙', barClass: 'meter-brass' },
    { key: 'stability', label: 'Stability', icon: '🏛', barClass: 'meter-emerald' },
    { key: 'ecology', label: 'Ecology', icon: '🌿', barClass: 'meter-emerald' },
    { key: 'cohesion', label: 'Cohesion', icon: '🤝', barClass: 'meter-terracotta' },
  ];
  const MAX_INK_STEPS = 3;

  const availableInk = $derived(card.payload.inkStoryJson ?? inkStoryJson ?? null);
  let useInkMode = $state(false);

  // Single-card dilemma state
  let meters = $state<Record<string, number>>({ legitimacy: 60, treasury: 60, stability: 60 });
  let decided = $state<'left' | 'right' | null>(null);
  let hoveredSide = $state<'left' | 'right' | null>(null);
  let dragging = $state(false);
  let startX = $state(0);
  let dragX = $state(0);

  // InkJS branching state
  let inkStory: InkStory | null = null;
  let inkLoading = $state(false);
  let inkError = $state<string | null>(null);
  let inkMeters = $state<MeterDef[]>(CARD_METERS);
  let inkDeltas = $state<Record<string, number>>({});
  let inkPassage = $state<string[]>([]);
  let inkChoices = $state<Array<{ index: number; text: string }>>([]);
  let inkLog = $state<InkStepEntry[]>([]);
  let inkStep = $state(0);
  let inkSummaryReady = $state(false);
  let inkDone = $state(false);

  function clampMeter(val: number): number {
    return Math.max(0, Math.min(100, Math.round(val)));
  }

  function drainStory(story: InkStory): string[] {
    const lines: string[] = [];
    while (story.canContinue) {
      const next = story.Continue()?.trim();
      if (next) lines.push(next);
    }
    return lines;
  }

  function snapshotInkMeters(story: InkStory, defs: MeterDef[]): Record<string, number> {
    const out: Record<string, number> = {};
    for (const def of defs) {
      const raw = story.variablesState.$(def.key);
      out[def.key] = clampMeter(typeof raw === 'number' ? raw : 60);
    }
    return out;
  }

  $effect(() => {
    const base = card.payload.initialMeters ?? { legitimacy: 60, treasury: 60, stability: 60 };
    meters = {
      legitimacy: base.legitimacy,
      treasury: base.treasury,
      stability: base.stability,
    };
    decided = null;
    hoveredSide = null;
    dragging = false;
    dragX = 0;
    inkLog = [];
    inkDeltas = {};
    inkStep = 0;
    inkSummaryReady = false;
    inkDone = false;
    inkError = null;
    useInkMode = Boolean(card.payload.inkStoryJson || (inkStoryJson && !preferSingleCard));
  });

  $effect(() => {
    if (!useInkMode || !availableInk) {
      inkStory = null;
      return;
    }
    let cancelled = false;
    inkLoading = true;
    inkError = null;
    import('inkjs')
      .then(({ Story }) => {
        if (cancelled) return;
        const story = new Story(availableInk);
        const activeDefs = INK_METER_POOL.filter((m) => story.variablesState.GlobalVariableExistsWithName(m.key));
        const defs = activeDefs.length > 0 ? activeDefs.slice(0, 4) : CARD_METERS;
        inkStory = story;
        inkMeters = defs;
        meters = snapshotInkMeters(story, defs);
        inkPassage = drainStory(story);
        inkChoices = story.currentChoices.map((c) => ({ index: c.index, text: c.text }));
        inkSummaryReady = inkChoices.length === 0;
        inkLoading = false;
      })
      .catch((err) => {
        if (cancelled) return;
        inkError = err instanceof Error ? err.message : 'Could not initialize Ink chronicle.';
        inkLoading = false;
        useInkMode = false;
      });
    return () => { cancelled = true; };
  });

  const initial = $derived<DilemmaEffects>(card.payload.initialMeters ?? { legitimacy: 60, treasury: 60, stability: 60 });
  const previewSide = $derived<'left' | 'right' | null>(decided ? null : dragX <= -36 ? 'left' : dragX >= 36 ? 'right' : hoveredSide);
  const previewEffects = $derived<DilemmaEffects | null>(
    previewSide === 'left' ? card.payload.leftEffects : previewSide === 'right' ? card.payload.rightEffects : null,
  );
  const cardTilt = $derived(settings.reducedMotion ? 0 : Math.max(-12, Math.min(12, dragX * 0.08)));
  const cardOffset = $derived(settings.reducedMotion ? 0 : Math.max(-130, Math.min(130, dragX)));
  const activeMeters = $derived(useInkMode ? inkMeters : CARD_METERS);

  function commitCardChoice(choice: 'left' | 'right'): void {
    if (decided) return;
    decided = choice;
    dragging = false;
    dragX = 0;

    const eff = choice === 'left' ? card.payload.leftEffects : card.payload.rightEffects;
    const nextMeters: Record<string, number> & DilemmaEffects = {
      legitimacy: clampMeter((meters.legitimacy ?? 60) + eff.legitimacy),
      treasury: clampMeter((meters.treasury ?? 60) + eff.treasury),
      stability: clampMeter((meters.stability ?? 60) + eff.stability),
    };
    meters = nextMeters;

    const matchesHistory = choice === card.payload.historicalPath;
    const isCorrect = lens === 'exam' ? matchesHistory : true;
    playChime(isCorrect ? 'corroborate' : 'error');

    const chosenText = choice === 'left' ? card.payload.leftChoice : card.payload.rightChoice;
    const historicalText = card.payload.historicalPath === 'left' ? card.payload.leftChoice : card.payload.rightChoice;
    const takeawayText = !matchesHistory
      ? `You chose "${chosenText}". In history: ${card.takeaway}`
      : card.takeaway;

    window.setTimeout(() => {
      onComplete({
        correct: isCorrect,
        attempts: 1,
        selectedAnswer: { choice, text: chosenText, matchesHistoricalPath: matchesHistory, historicalText },
        takeaway: takeawayText,
        examFact: card.examFact,
        sourceRefId: card.sourceRefId,
        bigSixTag: card.bigSixTag ?? 'ethical_dimension',
        meterSnapshot: { ...nextMeters },
        journalNote: {
          title: `Chronicle: ${card.payload.roleTitle}`,
          body: `Decision: "${chosenText}" → Legitimacy ${nextMeters.legitimacy}, Treasury ${nextMeters.treasury}, Stability ${nextMeters.stability}.`,
          entryType: 'chronicle_decision',
        },
      });
    }, settings.reducedMotion ? 40 : 380);
  }

  function pickInkChoice(choiceIndex: number, choiceText: string): void {
    if (!inkStory || inkSummaryReady || inkDone) return;
    const prev = { ...meters };
    inkStory.ChooseChoiceIndex(choiceIndex);
    const lines = drainStory(inkStory);
    const next = snapshotInkMeters(inkStory, inkMeters);
    const deltas: Record<string, number> = {};
    for (const def of inkMeters) deltas[def.key] = (next[def.key] ?? 0) - (prev[def.key] ?? 0);

    meters = next;
    inkDeltas = deltas;
    inkStep += 1;
    inkLog = [...inkLog, { decision: choiceText, reaction: lines[0] ?? '' }];
    playChime('discover');

    const nextChoices = inkStory.currentChoices.map((c) => ({ index: c.index, text: c.text }));
    if (inkStep >= MAX_INK_STEPS || nextChoices.length === 0) {
      inkPassage = lines;
      inkChoices = [];
      inkSummaryReady = true;
      playChime('corroborate');
    } else {
      inkPassage = lines;
      inkChoices = nextChoices;
    }
  }

  function finishInkChronicle(): void {
    if (inkDone) return;
    inkDone = true;
    const avg = Object.values(meters).reduce((a, b) => a + b, 0) / Math.max(1, Object.values(meters).length);
    const summaryText = inkLog.map((e, i) => `${i + 1}. ${e.decision}`).join(' | ');
    onComplete({
      correct: lens === 'exam' ? avg >= 55 : true,
      attempts: Math.max(1, inkStep),
      selectedAnswer: { mode: 'ink', steps: inkLog, meters },
      takeaway: card.takeaway,
      examFact: card.examFact,
      sourceRefId: card.sourceRefId,
      bigSixTag: card.bigSixTag ?? 'ethical_dimension',
      meterSnapshot: { ...meters },
      journalNote: {
        title: `Ink Chronicle: ${card.payload.roleTitle}`,
        body: summaryText,
        entryType: 'chronicle_decision',
      },
    });
  }

  function onPointerDown(e: PointerEvent): void {
    if (useInkMode || decided || e.button !== 0) return;
    dragging = true;
    startX = e.clientX;
    dragX = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: PointerEvent): void { if (dragging && !decided) dragX = e.clientX - startX; }
  function onPointerUp(): void {
    if (!dragging || decided) return;
    dragging = false;
    if (dragX <= -78) commitCardChoice('left');
    else if (dragX >= 78) commitCardChoice('right');
    else dragX = 0;
  }

  function onWindowKeydown(e: KeyboardEvent): void {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (useInkMode) {
      if (inkSummaryReady || inkChoices.length === 0) return;
      if (e.key === 'ArrowLeft' && inkChoices[0]) { e.preventDefault(); pickInkChoice(inkChoices[0].index, inkChoices[0].text); }
      else if (e.key === 'ArrowRight' && inkChoices[1]) { e.preventDefault(); pickInkChoice(inkChoices[1].index, inkChoices[1].text); }
      else {
        const idx = Number(e.key) - 1;
        if (Number.isInteger(idx) && inkChoices[idx]) { e.preventDefault(); pickInkChoice(inkChoices[idx].index, inkChoices[idx].text); }
      }
      return;
    }
    if (decided) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); commitCardChoice('left'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); commitCardChoice('right'); }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<div class="dilemma-shell">
  {#if card.contentAdvisory?.required}
    <div class="advisory-banner dilemma-advisory" role="note">
      <strong>Historical Sensitivity Note:</strong>
      <span>{card.contentAdvisory.summary}</span>
    </div>
  {/if}

  {#if availableInk && card.payload.scenario && !decided && inkStep === 0 && !inkSummaryReady}
    <div class="mode-bar">
      <button type="button" class="btn-secondary mode-switch" onclick={() => { useInkMode = !useInkMode; playChime('tap'); }}>
        {useInkMode ? '← Quick Dilemma Card' : 'Branching Chronicle (Ink) →'}
      </button>
    </div>
  {/if}

  <div class="meters-grid" role="group" style="--cols: {activeMeters.length};" aria-label="State stewardship meters">
    {#each activeMeters as item (item.key)}
      {@const val = meters[item.key] ?? 60}
      {@const delta = useInkMode ? (inkDeltas[item.key] ?? 0) : (previewEffects ? (previewEffects[item.key as keyof DilemmaEffects] ?? 0) : 0)}
      <div class="meter-box">
        <div class="meter-head">
          <span class="meter-label"><span aria-hidden="true">{item.icon}</span> {item.label}</span>
          <span class="meter-num">
            {val}
            {#if delta !== 0}
              <span class="meter-delta" class:is-pos={delta > 0} class:is-neg={delta < 0}>{delta > 0 ? `+${delta}` : delta}</span>
            {/if}
          </span>
        </div>
        <div class="meter-track" role="progressbar" aria-label="{item.label}: {val} out of 100" aria-valuenow={val} aria-valuemin={0} aria-valuemax={100}>
          <div class="meter-fill {item.barClass}" style="width:{val}%"></div>
        </div>
      </div>
    {/each}
  </div>

  {#if useInkMode}
    <Card variant="folio" padding="md" class="ink-card">
      <div class="card-top-row">
        <span class="brass-badge">Interactive Chronicle · Step {Math.min(MAX_INK_STEPS, inkStep + (inkSummaryReady ? 0 : 1))}/{MAX_INK_STEPS}</span>
        {#if inkError}<span class="swipe-hint">{inkError}</span>{/if}
      </div>

      {#if inkLoading}
        <p class="scenario-text" role="status">Loading branching chronicle…</p>
      {:else if inkSummaryReady}
        <div class="ink-compare">
          <div class="compare-box">
            <h4 class="compare-title">Your Chronicle Path</h4>
            <ul class="compare-list">
              {#each inkLog as entry, idx (idx)}
                <li><strong>Decision {idx + 1}:</strong> {entry.decision}</li>
              {/each}
            </ul>
          </div>
          <div class="compare-box is-history">
            <h4 class="compare-title">What Actually Happened in History</h4>
            <p class="compare-text">{card.takeaway}</p>
            {#if inkPassage.length > 0}
              <p class="compare-note">{inkPassage[inkPassage.length - 1]}</p>
            {/if}
          </div>
        </div>
        <Button variant="primary" fullWidth disabled={inkDone} onclick={finishInkChronicle}>
          Complete Chronicle →
        </Button>
      {:else}
        <div class="ink-prose">
          {#each inkPassage as para, idx (idx)}
            <p class="scenario-text">{para}</p>
          {/each}
        </div>
        <div class="ink-choices" role="group" aria-label="Chronicle decisions">
          {#each inkChoices as ch (ch.index)}
            <Button variant={ch.index === 0 ? 'secondary' : 'primary'} fullWidth onclick={() => pickInkChoice(ch.index, ch.text)}>
              <span>{ch.index + 1}. {ch.text}</span>
            </Button>
          {/each}
        </div>
      {/if}
    </Card>
  {:else}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div
      class="reigns-card folio-card"
      class:is-left={previewSide === 'left'}
      class:is-right={previewSide === 'right'}
      style="transform: translateX({cardOffset}px) rotate({cardTilt}deg);"
      role="region"
      aria-label="{card.payload.roleTitle}. Swipe left or right, or use ArrowLeft and ArrowRight keys."
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={onPointerUp}
      onpointercancel={onPointerUp}
    >
      <div class="card-top-row">
        <span class="brass-badge">{card.payload.roleTitle}</span>
        <span class="swipe-hint">Swipe or Arrow ← / →</span>
      </div>

      {#if previewSide}
        <div class="swipe-stamp" class:stamp-left={previewSide === 'left'} class:stamp-right={previewSide === 'right'}>
          {previewSide === 'left' ? `← ${card.payload.leftChoice}` : `${card.payload.rightChoice} →`}
        </div>
      {/if}

      <p class="scenario-text">{card.payload.scenario}</p>
      <div class="baseline-note">Starting balance: ⚖ {initial.legitimacy} · 🪙 {initial.treasury} · 🏛 {initial.stability}</div>
    </div>

    <div class="choice-row">
      <button
        type="button"
        class="btn-secondary choice-btn"
        disabled={decided !== null}
        onmouseenter={() => { hoveredSide = 'left'; }}
        onmouseleave={() => { if (hoveredSide === 'left') hoveredSide = null; }}
        onfocus={() => { hoveredSide = 'left'; }}
        onblur={() => { if (hoveredSide === 'left') hoveredSide = null; }}
        onclick={() => commitCardChoice('left')}
      >
        <span class="directional-arrow" aria-hidden="true">←</span>
        <span>{card.payload.leftChoice}</span>
      </button>

      <button
        type="button"
        class="btn-primary choice-btn"
        disabled={decided !== null}
        onmouseenter={() => { hoveredSide = 'right'; }}
        onmouseleave={() => { if (hoveredSide === 'right') hoveredSide = null; }}
        onfocus={() => { hoveredSide = 'right'; }}
        onblur={() => { if (hoveredSide === 'right') hoveredSide = null; }}
        onclick={() => commitCardChoice('right')}
      >
        <span>{card.payload.rightChoice}</span>
        <span class="directional-arrow" aria-hidden="true">→</span>
      </button>
    </div>
  {/if}
</div>

<style>
  .dilemma-shell { display: grid; gap: 0.9rem; }
  .dilemma-advisory { display: flex; flex-wrap: wrap; gap: 0.45rem; font-size: 0.9rem; }
  .mode-bar { display: flex; justify-content: flex-end; }
  .mode-switch { min-height: 36px; padding: 0.25rem 0.75rem; font-size: 0.82rem; }
  .meters-grid { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: 0.6rem; }
  @media (max-width: 600px) { .meters-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .meter-box { background: var(--bg-folio); border: 1px solid var(--border-manuscript); border-radius: var(--radius-md); padding: 0.5rem 0.65rem; }
  .meter-head { display: flex; justify-content: space-between; align-items: center; gap: 0.3rem; margin-bottom: 0.3rem; font-size: 0.82rem; font-weight: 700; }
  .meter-label { display: inline-flex; align-items: center; gap: 0.25rem; color: var(--ink-primary); }
  .meter-num { font-variant-numeric: tabular-nums; color: var(--ink-secondary); }
  .meter-delta { margin-inline-start: 0.2rem; font-weight: 800; }
  .meter-delta.is-pos { color: var(--accent-emerald); }
  .meter-delta.is-neg { color: var(--accent-terracotta-ink); }
  .meter-track { height: 9px; border-radius: 999px; background: var(--bg-card); border: 1px solid var(--border-manuscript); overflow: hidden; }
  .meter-fill { height: 100%; transition: width 360ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)); }
  .meter-indigo { background: var(--brand-indigo); }
  .meter-brass { background: var(--accent-brass); }
  .meter-emerald { background: var(--accent-emerald); }
  .meter-terracotta { background: var(--accent-terracotta); }
  .reigns-card { position: relative; min-width: 0; display: grid; gap: 0.85rem; padding: 1.25rem; cursor: grab; touch-action: pan-y; user-select: none; transition: transform 240ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  @media (prefers-reduced-motion: reduce) {
    .meter-fill, .reigns-card { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .meter-fill,
  :global([data-reduced-motion='true']) .reigns-card { transition-duration: 0.01ms !important; }
  .reigns-card:active { cursor: grabbing; }
  .reigns-card.is-left { border-color: var(--accent-terracotta); }
  .reigns-card.is-right { border-color: var(--brand-indigo); }
  .card-top-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.5rem; }
  .swipe-hint { font-size: 0.78rem; font-weight: 600; color: var(--ink-muted); }
  .swipe-stamp { position: absolute; inset-block-start: 0.85rem; inset-inline: 1.25rem; z-index: 2; pointer-events: none; padding: 0.4rem 0.75rem; border-radius: var(--radius-sm); font-size: 0.86rem; font-weight: 800; border: 2px solid currentColor; box-shadow: var(--shadow-card); background: var(--bg-elevated); }
  .stamp-left { color: var(--accent-terracotta-ink); }
  .stamp-right { color: var(--brand-indigo); }
  .scenario-text { margin: 0; font-family: var(--font-serif); font-size: 1.08rem; line-height: 1.5; color: var(--ink-primary); }
  .baseline-note { font-size: 0.78rem; color: var(--ink-muted); }
  .choice-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; }
  @media (max-width: 560px) { .choice-row { grid-template-columns: 1fr; } }
  .choice-btn { justify-content: space-between; text-align: start; padding-block: 0.7rem; }
  .ink-prose { display: grid; gap: 0.65rem; margin-bottom: 0.9rem; }
  .ink-choices { display: grid; gap: 0.55rem; }
  .ink-compare { display: grid; gap: 0.75rem; margin-bottom: 0.9rem; }
  .compare-box { padding: 0.75rem 0.9rem; border-radius: var(--radius-sm); background: var(--bg-folio); border: 1px solid var(--border-manuscript); }
  .compare-box.is-history { border-inline-start: 4px solid var(--accent-emerald); }
  .compare-title { margin: 0 0 0.35rem; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--brand-indigo); }
  .compare-list { margin: 0; padding-inline-start: 1.15rem; font-size: 0.9rem; display: grid; gap: 0.25rem; }
  .compare-text { margin: 0; font-size: 0.94rem; font-weight: 600; color: var(--ink-primary); }
  .compare-note { margin: 0.4rem 0 0; font-size: 0.86rem; color: var(--ink-secondary); }
</style>
