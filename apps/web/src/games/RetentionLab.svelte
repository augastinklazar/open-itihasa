<script lang="ts">
  import type { Component } from 'svelte';
  import type { GradeLevel, LearningMode } from '../core/curriculum/schemas';
  import { playChime } from '../core/media/audio';
  import { i18n, t } from '../core/media/i18n';
  import { calculateLessonXp, getComboMultiplier } from '../core/progression/mastery';
  import { settings } from '../core/settings.svelte';
  import Button from '../ui/Button.svelte';
  import Card from '../ui/Card.svelte';
  import Drawer from '../ui/Drawer.svelte';
  import { GAME_REGISTRY } from './registry';
  import type { AnyChallengeCard, ChallengeOutcome, ChallengeType, GameProps } from './types';

  interface Props {
    chapterId: string;
    grade?: GradeLevel;
    slug?: string;
    cards: AnyChallengeCard[];
    prompt?: string;
    learningMode?: LearningMode;
    inkStoryJson?: Record<string, unknown>;
    onComplete: (summary: {
      xp: number;
      accuracy: number;
      outcomes: ChallengeOutcome[];
    }) => void;
  }

  let {
    chapterId,
    grade,
    slug,
    cards,
    prompt,
    learningMode,
    inkStoryJson,
    onComplete,
  }: Props = $props();

  const activeMode = $derived<LearningMode>(learningMode ?? settings.learningMode);

  let currentIndex = $state(0);
  let outcomes = $state<ChallengeOutcome[]>([]);
  let comboCount = $state(0);
  let maxCombo = $state(0);
  let shieldsUsed = $state(0);
  let activeOutcome = $state<ChallengeOutcome | null>(null);
  let examExpanded = $state(false);
  let finished = $state(false);
  let lastRunKey = $state('');

  let loadedGame = $state<Component<GameProps<any>> | null>(null);
  let loadedType = $state<ChallengeType | null>(null);
  let loadError = $state<string | null>(null);
  let loadingGame = $state(false);

  const runKey = $derived(`${chapterId}:${grade ?? ''}:${slug ?? ''}:${cards.map((c) => c.id).join(',')}`);
  const currentCard = $derived(cards[currentIndex] ?? null);
  const currentMeta = $derived(currentCard ? GAME_REGISTRY[currentCard.type] : null);
  const comboMultiplier = $derived(getComboMultiplier(comboCount));
  const isLastCard = $derived(currentIndex + 1 >= cards.length);

  $effect(() => {
    if (runKey === lastRunKey) return;
    lastRunKey = runKey;
    currentIndex = 0;
    outcomes = [];
    comboCount = 0;
    maxCombo = 0;
    shieldsUsed = 0;
    activeOutcome = null;
    examExpanded = activeMode === 'exam';
    finished = false;
  });

  $effect(() => {
    const cardType = currentCard?.type;
    if (!cardType) {
      loadedGame = null;
      loadedType = null;
      return;
    }
    let cancelled = false;
    loadedGame = null;
    loadedType = null;
    loadingGame = true;
    loadError = null;
    GAME_REGISTRY[cardType]
      .loader()
      .then((mod) => {
        if (cancelled) return;
        loadedGame = mod.default;
        loadedType = cardType;
        loadingGame = false;
      })
      .catch((err) => {
        if (cancelled) return;
        loadError = err instanceof Error ? err.message : 'Unable to load practice activity.';
        loadingGame = false;
      });
    return () => {
      cancelled = true;
    };
  });

  const correctCount = $derived(outcomes.filter((o) => o.correct).length);
  const finalAccuracy = $derived(
    cards.length === 0 ? 100 : Math.round((correctCount / cards.length) * 100),
  );
  const finalXp = $derived(
    calculateLessonXp({
      correctCount,
      totalCount: cards.length,
      maxCombo,
      lens: activeMode,
    }),
  );

  function handleCardComplete(outcome: ChallengeOutcome): void {
    if (activeOutcome || finished) return;
    activeOutcome = outcome;
    outcomes = [...outcomes, outcome];
    examExpanded = activeMode === 'exam';

    if (outcome.correct) {
      comboCount += 1;
      maxCombo = Math.max(maxCombo, comboCount);
      playChime(comboCount >= 2 ? 'combo' : 'discover', settings.sfxVolume);
    } else {
      comboCount = 0;
      shieldsUsed += 1;
      playChime('error', settings.sfxVolume);
    }
  }

  function advanceNext(): void {
    if (!activeOutcome) return;
    activeOutcome = null;
    if (isLastCard) {
      finished = true;
      playChime('rank_up', settings.sfxVolume);
      onComplete({ xp: finalXp, accuracy: finalAccuracy, outcomes });
    } else {
      currentIndex += 1;
      playChime('tap', settings.sfxVolume);
    }
  }

  function finishEmpty(): void {
    if (finished) return;
    finished = true;
    onComplete({ xp: 20, accuracy: 100, outcomes: [] });
  }

  function shouldAutoInk(card: AnyChallengeCard): boolean {
    if (card.type !== 'rulers-dilemma') return false;
    const isSynthesisPrompt = Boolean(prompt && prompt.toLowerCase().includes('synthesis'));
    return Boolean(
      isSynthesisPrompt ||
      card.payload.inkStoryJson ||
      card.id.includes('-ink-') ||
      card.id.includes('-dilemma-default'),
    );
  }
</script>

<section class="rl-shell" aria-label="Retention Lab practice">
  <header class="rl-head">
    <div class="rl-title-col">
      <div class="rl-kicker-row">
        <span class="brass-badge">Practice & Lock It In</span>
        {#if currentMeta}
          <span class="rl-type-tag">{currentMeta.icon} {currentMeta.label}</span>
        {/if}
      </div>
      {#if prompt}
        <p class="rl-prompt">{prompt}</p>
      {/if}
    </div>

    <div class="rl-stats" aria-live="polite">
      <span class="rl-stat-pill" title="Current card">
        {cards.length === 0 ? '0 / 0' : `${Math.min(currentIndex + 1, cards.length)} / ${cards.length}`}
      </span>
      <span class="rl-stat-pill is-combo">
        ⚡ {comboCount > 0 ? `${comboCount} Streak` : 'Combo'} {comboMultiplier > 1 ? `(${comboMultiplier}x)` : ''}
      </span>
      <span class="rl-stat-pill is-shield" title="Non-punitive Revision Shields">
        🛡 {shieldsUsed} {shieldsUsed === 1 ? 'Shield' : 'Shields'}
      </span>
    </div>
  </header>

  {#if cards.length > 0}
    <div class="rl-pips" role="group" aria-label="Practice progress">
      {#each cards as c, idx (c.id)}
        {@const doneOutcome = outcomes[idx]}
        <span
          class="rl-pip"
          class:is-current={!finished && idx === currentIndex}
          class:is-correct={doneOutcome?.correct === true}
          class:is-shield={doneOutcome?.correct === false}
        ></span>
      {/each}
    </div>
  {/if}

  {#if cards.length === 0}
    <Card variant="folio" padding="md">
      <p class="rl-empty">No practice challenges attached to this lesson yet.</p>
      <Button variant="primary" onclick={finishEmpty}>Complete Practice →</Button>
    </Card>
  {:else if finished}
    <Card variant="elevated" padding="lg" class="rl-summary">
      <h3 class="font-serif">Retention Lab Complete</h3>
      <div class="rl-summary-grid">
        <div class="rl-metric"><span>XP Earned</span><strong>+{finalXp}</strong></div>
        <div class="rl-metric"><span>Accuracy</span><strong>{finalAccuracy}%</strong></div>
        <div class="rl-metric"><span>Best Combo</span><strong>{maxCombo}</strong></div>
        <div class="rl-metric"><span>Revision Shields</span><strong>{shieldsUsed}</strong></div>
      </div>
    </Card>
  {:else if loadingGame}
    <Card variant="folio" padding="md">
      <p role="status">Loading {currentMeta?.label ?? 'activity'}…</p>
    </Card>
  {:else if loadError}
    <div class="advisory-banner" role="alert">{loadError}</div>
  {:else if currentCard && loadedGame && loadedType === currentCard.type}
    {@const ActiveGame = loadedGame}
    {#if currentCard.contentAdvisory?.required}
      <div class="advisory-banner rl-advisory" role="note">
        <strong>Sensitive Topic:</strong> {currentCard.contentAdvisory.summary}
      </div>
    {/if}
    <div class="rl-stage">
      {#key currentCard.id}
        <ActiveGame
          card={currentCard}
          lens={activeMode}
          inkStoryJson={currentCard.type === 'rulers-dilemma' ? inkStoryJson : undefined}
          preferSingleCard={!shouldAutoInk(currentCard)}
          onComplete={handleCardComplete}
        />
      {/key}
    </div>
  {/if}
</section>

<Drawer
  open={Boolean(activeOutcome)}
  tone={activeOutcome?.correct ? 'correct' : 'shield'}
  ariaLabel="Practice feedback"
  role="status"
>
  {#if activeOutcome}
    <div class="rl-drawer-copy">
      <div class="rl-verdict-row">
        <span class="rl-verdict-icon" aria-hidden="true">{activeOutcome.correct ? '✓' : '🛡'}</span>
        <strong>
          {activeOutcome.correct ? 'Aha! Insight Locked In' : 'Revision Shield Activated — No Penalty'}
        </strong>
        {#if activeOutcome.bigSixTag}
          <span class="brass-badge">{t(`bigSix.${activeOutcome.bigSixTag}`, undefined, $i18n.dict)}</span>
        {/if}
      </div>

      <p class="rl-takeaway">{activeOutcome.takeaway}</p>

      {#if activeOutcome.examFact}
        <div class="rl-exam-wrap">
          <button
            type="button"
            class="rl-exam-toggle"
            aria-expanded={examExpanded}
            onclick={() => { examExpanded = !examExpanded; }}
          >
            <span>Exam Precision Note</span>
            <span aria-hidden="true">{examExpanded ? '▲' : '▼'}</span>
          </button>
          {#if examExpanded}
            <p class="rl-exam-body">{activeOutcome.examFact}</p>
          {/if}
        </div>
      {/if}
    </div>
  {/if}

  {#snippet actions()}
    <Button variant="primary" size="md" onclick={advanceNext}>
      {isLastCard ? 'Finish Practice →' : 'Next →'}
    </Button>
  {/snippet}
</Drawer>

<style>
  .rl-shell { display: grid; gap: 0.9rem; }
  .rl-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem; }
  .rl-title-col { display: grid; gap: 0.35rem; }
  .rl-kicker-row { display: flex; align-items: center; flex-wrap: wrap; gap: 0.45rem; }
  .rl-type-tag { font-size: 0.84rem; font-weight: 700; color: var(--brand-indigo); }
  .rl-prompt { margin: 0; font-size: 0.95rem; font-weight: 600; color: var(--ink-secondary); }
  .rl-stats { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .rl-stat-pill { padding: 0.25rem 0.65rem; border-radius: 999px; border: 1px solid var(--border-manuscript); background: var(--bg-folio); font-size: 0.8rem; font-weight: 700; color: var(--ink-primary); }
  .rl-stat-pill.is-combo { border-color: var(--accent-brass); color: var(--accent-brass-ink); }
  .rl-stat-pill.is-shield { border-color: var(--accent-terracotta); color: var(--accent-terracotta-ink); }
  .rl-pips { display: grid; grid-template-columns: repeat(auto-fit, minmax(18px, 1fr)); gap: 0.35rem; }
  .rl-pip { height: 7px; border-radius: 999px; background: var(--border-manuscript); transition: background-color var(--transition-fast); }
  .rl-pip.is-current { background: var(--brand-indigo); }
  .rl-pip.is-correct { background: var(--accent-emerald); }
  .rl-pip.is-shield { background: var(--accent-terracotta); }
  .rl-advisory { font-size: 0.88rem; }
  .rl-empty { margin: 0 0 0.75rem; }
  .rl-summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0.65rem; margin-top: 0.75rem; }
  .rl-metric { padding: 0.65rem 0.75rem; border-radius: var(--radius-sm); background: var(--bg-folio); border: 1px solid var(--border-manuscript); display: grid; gap: 0.15rem; }
  .rl-metric span { font-size: 0.76rem; font-weight: 700; color: var(--ink-muted); text-transform: uppercase; }
  .rl-metric strong { font-size: 1.25rem; color: var(--brand-indigo); }
  .rl-drawer-copy { display: grid; gap: 0.45rem; }
  .rl-verdict-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  .rl-verdict-icon { display: inline-grid; place-items: center; width: 1.65rem; height: 1.65rem; border-radius: 999px; background: var(--accent-emerald); color: #ffffff; font-weight: 800; font-size: 0.85rem; }
  :global(.oi-drawer-shield) .rl-verdict-icon { background: var(--accent-terracotta); }
  .rl-takeaway { margin: 0; font-size: 0.96rem; font-weight: 600; color: var(--ink-primary); }
  .rl-exam-wrap { display: grid; gap: 0.35rem; justify-items: start; }
  .rl-exam-toggle { display: inline-flex; align-items: center; gap: 0.4rem; min-height: 34px; padding: 0.2rem 0.65rem; border-radius: 999px; border: 1px solid var(--border-brass); background: var(--bg-card); color: var(--brand-indigo); font-size: 0.8rem; font-weight: 700; cursor: pointer; }
  .rl-exam-body { margin: 0; padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); background: var(--bg-card); border: 1px solid var(--border-manuscript); border-inline-start: 3px solid var(--brand-indigo); font-size: 0.86rem; color: var(--ink-secondary); }
</style>
