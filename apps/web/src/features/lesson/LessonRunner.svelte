<script lang="ts">
  import { routeHref } from '../../app/router';
  import { compileLesson, type LessonPlan } from '../../core/content/lessonCompiler';
  import { loadFullChapterCartridge } from '../../core/content/loader';
  import type { ChapterMeta, GradeLevel } from '../../core/content/schemas';
  import { playChime } from '../../core/media/audio';
  import { getComboMultiplier } from '../../core/progression/mastery';
  import { settings } from '../../core/settings.svelte';
  import { addJournalEntry } from '../../core/storage/db';
  import { GAME_REGISTRY } from '../../games/registry';
  import type { ChallengeOutcome } from '../../games/types';
  import FeedbackDrawer from './FeedbackDrawer.svelte';
  import LessonSummary from './LessonSummary.svelte';

  interface Props {
    grade: GradeLevel;
    slug: string;
    nodeIndex: number;
  }

  let { grade, slug, nodeIndex }: Props = $props();

  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let cartridge = $state<Awaited<ReturnType<typeof loadFullChapterCartridge>> | null>(null);

  let currentIndex = $state(0);
  let comboCount = $state(0);
  let maxCombo = $state(0);
  let shieldsUsed = $state(0);
  let outcomes = $state<ChallengeOutcome[]>([]);
  let activeOutcome = $state<ChallengeOutcome | null>(null);
  let advisoryAccepted = $state(false);
  let finished = $state(false);

  const clampedNode = $derived(
    Math.max(0, Math.min(4, Math.floor(nodeIndex))) as 0 | 1 | 2 | 3 | 4,
  );

  $effect(() => {
    const g = grade;
    const s = slug;
    const n = clampedNode;
    void n;
    let cancelled = false;
    loading = true;
    loadError = null;
    currentIndex = 0;
    comboCount = 0;
    maxCombo = 0;
    shieldsUsed = 0;
    outcomes = [];
    activeOutcome = null;
    advisoryAccepted = false;
    finished = false;

    void loadFullChapterCartridge(g, s)
      .then((loaded) => {
        if (cancelled) return;
        cartridge = loaded;
        loading = false;
      })
      .catch((err) => {
        if (cancelled) return;
        loadError = err instanceof Error ? err.message : 'Unable to load chapter cartridge.';
        loading = false;
      });

    return () => {
      cancelled = true;
    };
  });

  const plan: LessonPlan | null = $derived.by(() => {
    if (!cartridge) return null;
    return compileLesson(
      {
        meta: cartridge.meta,
        sources: cartridge.sources,
        mapPoints: cartridge.mapPoints,
        timeline: cartridge.timeline,
        retrievalCards: cartridge.retrievalCards,
        inkStoryJson: cartridge.inkStory,
        unitOverrides: cartridge.unitOverrides,
      },
      clampedNode,
      settings.lensMode,
    );
  });

  const meta: ChapterMeta | null = $derived(cartridge?.meta ?? null);

  const needsAdvisoryGate = $derived(
    Boolean(meta?.content_advisory?.required) &&
      (clampedNode === 0 || clampedNode === 4) &&
      !advisoryAccepted,
  );

  const currentCard = $derived(plan?.cards[currentIndex] ?? null);
  const totalCards = $derived(plan?.cards.length ?? 0);
  const progressPct = $derived(
    totalCards === 0
      ? 0
      : Math.round(((finished ? totalCards : currentIndex + (activeOutcome ? 1 : 0)) / totalCards) * 100),
  );

  function handleCardComplete(outcome: ChallengeOutcome) {
    if (activeOutcome) return;
    activeOutcome = outcome;
    outcomes = [...outcomes, outcome];

    if (outcome.correct) {
      comboCount += 1;
      maxCombo = Math.max(maxCombo, comboCount);
      playChime(comboCount >= 2 ? 'combo' : 'discover');
    } else {
      comboCount = 0;
      shieldsUsed += 1;
      playChime('error');
    }

    if (outcome.journalNote && meta) {
      void addJournalEntry({
        profileId: settings.activeProfileId,
        chapterId: meta.id,
        entryType: outcome.journalNote.entryType,
        title: outcome.journalNote.title,
        body: outcome.journalNote.body,
        bigSixTag: outcome.bigSixTag,
      }).catch(() => {});
    }
  }

  function handleContinue() {
    if (!plan) return;
    activeOutcome = null;
    if (currentIndex + 1 >= plan.cards.length) {
      finished = true;
    } else {
      currentIndex += 1;
    }
  }

  function toggleLessonLens() {
    settings.setLensMode(settings.lensMode === 'explorer' ? 'exam' : 'explorer');
    playChime('tap');
  }
</script>

<div class="container-lab lesson-shell">
  {#if loading}
    <div class="folio-card" role="status" aria-live="polite">
      <p>Compiling interactive chronicle cards...</p>
    </div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">
      <h2>Unable to compile lesson</h2>
      <p>{loadError}</p>
      <a class="btn-secondary" href={routeHref({ name: 'home' })}>← Back to Winding Path</a>
    </div>
  {:else if meta && plan}
    <!-- Full-focus Duolingo-style lesson header -->
    <header class="lesson-topbar folio-card">
      <div class="topbar-row">
        <a
          class="btn-secondary exit-btn"
          href={routeHref({ name: 'home' })}
          aria-label="Exit lesson back to Winding Path"
        >
          ← Path
        </a>

        <div class="progress-wrap">
          <div class="progress-meta">
            <strong>{meta.title} · {plan.nodeTitle}</strong>
            <span>
              {finished ? totalCards : Math.min(currentIndex + 1, totalCards)} / {totalCards}
            </span>
          </div>
          <div
            class="lesson-progress-track"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Lesson progress"
          >
            <div class="lesson-progress-fill" style:width={`${progressPct}%`}></div>
          </div>
        </div>

        <div class="hud-pills">
          <span class="brass-badge combo-pill" title="Current streak multiplier">
            ⚡ {comboCount}x (×{getComboMultiplier(comboCount)})
          </span>
          <span class="brass-badge shield-pill" title="Non-punitive Revision Shields">
            🛡 {shieldsUsed}
          </span>
          <button
            type="button"
            class="lens-chip"
            class:exam={settings.lensMode === 'exam'}
            onclick={toggleLessonLens}
            aria-pressed={settings.lensMode === 'exam'}
          >
            {settings.lensMode === 'exam' ? 'Exam Lens' : 'Explorer'}
          </button>
        </div>
      </div>
    </header>

    {#if needsAdvisoryGate && meta.content_advisory}
      <section class="advisory-banner gate-card" aria-labelledby="advisory-gate-heading">
        <span class="brass-badge">Trauma-Informed Context · Reflective Study</span>
        <h1 id="advisory-gate-heading">Content Advisory: {meta.title}</h1>
        <p>{meta.content_advisory.summary}</p>
        <p class="reflection-preview">
          <strong>Guiding Reflection:</strong> {meta.content_advisory.reflectionPrompt}
        </p>
        <div class="gate-actions">
          <button
            type="button"
            class="btn-primary"
            onclick={() => {
              advisoryAccepted = true;
              playChime('tap');
            }}
          >
            Understand &amp; Enter {plan.nodeTitle} →
          </button>
          <a class="btn-secondary" href={routeHref({ name: 'home' })}>Return to Path</a>
        </div>
      </section>
    {:else if finished}
      <LessonSummary
        {meta}
        {plan}
        lens={settings.lensMode}
        {outcomes}
        {maxCombo}
        {shieldsUsed}
      />
    {:else if currentCard}
      {@const gameMeta = GAME_REGISTRY[currentCard.type]}
      <section
        class="game-stage folio-card"
        class:has-drawer={Boolean(activeOutcome)}
        aria-label={`${gameMeta.label} challenge`}
      >
        <div class="card-kicker-row">
          <span class="brass-badge">
            <span aria-hidden="true">{gameMeta.icon}</span>
            <span>{gameMeta.label}</span>
          </span>
          <span class="category-chip">{gameMeta.category} · {gameMeta.badge}</span>
        </div>

        {#key currentCard.id}
          {#await gameMeta.loader()}
            <div class="loading-box" role="status" aria-live="polite">
              Loading {gameMeta.label}...
            </div>
          {:then mod}
            {@const GameComponent = mod.default}
            <GameComponent
              card={currentCard}
              lens={settings.lensMode}
              onComplete={handleCardComplete}
            />
          {:catch err}
            <div class="advisory-banner" role="alert">
              <p>Could not load {gameMeta.label}: {err instanceof Error ? err.message : 'Error'}</p>
            </div>
          {/await}
        {/key}
      </section>

      {#if activeOutcome}
        <FeedbackDrawer
          outcome={activeOutcome}
          lens={settings.lensMode}
          isLastCard={currentIndex + 1 >= totalCards}
          onContinue={handleContinue}
        />
      {/if}
    {/if}
  {/if}
</div>

<style>
  .lesson-shell {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    max-width: 960px;
  }

  .lesson-topbar {
    padding: 0.75rem 1rem;
  }

  .topbar-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem;
  }

  .exit-btn {
    text-decoration: none;
    min-height: 38px;
    padding: 0.35rem 0.75rem;
  }

  .progress-wrap {
    flex: 1 1 240px;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .progress-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.86rem;
  }

  .lesson-progress-track {
    height: 12px;
    border-radius: 999px;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    overflow: hidden;
  }

  .lesson-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent-brass) 0%, var(--accent-emerald) 100%);
    transition: width var(--transition-med);
  }

  .hud-pills {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .lens-chip {
    min-height: 34px;
    padding: 0.25rem 0.7rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
  }

  .lens-chip.exam {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .lens-chip.exam {
    color: #0b0f14;
  }

  .gate-card {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .gate-card h1 {
    font-size: 1.35rem;
    margin: 0;
  }

  .reflection-preview {
    margin: 0;
    padding: 0.6rem 0.8rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-card);
    border: 1px solid var(--border-manuscript);
  }

  .gate-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .gate-actions a {
    text-decoration: none;
  }

  .game-stage {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .game-stage.has-drawer {
    margin-bottom: 11rem;
  }

  .card-kicker-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--border-manuscript);
  }

  .category-chip {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--ink-muted);
  }

  .loading-box {
    padding: 2rem;
    text-align: center;
    color: var(--ink-muted);
    font-weight: 600;
  }
</style>
