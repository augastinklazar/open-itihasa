<script lang="ts">
  import { navigate, routeHref } from '../app/router';
  import { compileUnitLessons, type CompiledLesson } from '../core/curriculum/lessonCompiler';
  import { loadFullChapterCartridge } from '../core/curriculum/loader';
  import type { BigSixScores, GradeLevel, ProfileStats } from '../core/curriculum/schemas';
  import { playChime } from '../core/media/audio';
  import { i18n, t } from '../core/media/i18n';
  import { computeUnitMasteryFromNodes, createEmptyBigSix, recordEvidence } from '../core/progression/mastery';
  import { computeSrsSchedule } from '../core/progression/srs';
  import { settings } from '../core/settings.svelte';
  import {
    addJournalEntry, awardLessonCompletion, db, getChapterNodeProgress, getChapterProgress,
    polishMuseumRelic, srsKey, unlockMuseumPlate, upsertChapterProgress, upsertNodeProgress, upsertSRSItem,
  } from '../core/storage/db';
  import type { ChallengeOutcome } from '../games/types';
  import Button from '../ui/Button.svelte';
  import Card from '../ui/Card.svelte';
  import ProgressRing from '../ui/ProgressRing.svelte';
  import WhenWhereBar from './WhenWhereBar.svelte';
  import ArtifactLens from './blocks/ArtifactLens.svelte';
  import CauseFlow from './blocks/CauseFlow.svelte';
  import KeyTakeaway from './blocks/KeyTakeaway.svelte';
  import MapStory from './blocks/MapStory.svelte';
  import PrimaryVoice from './blocks/PrimaryVoice.svelte';
  import QuickCheckIn from './blocks/QuickCheckIn.svelte';
  import StoryBeat from './blocks/StoryBeat.svelte';
  import StoryStage from './scenes/StoryStage.svelte';

  interface Props {
    grade: GradeLevel;
    slug: string;
    lessonIndex?: number;
  }

  let { grade, slug, lessonIndex = 0 }: Props = $props();

  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let cartridge = $state<Awaited<ReturnType<typeof loadFullChapterCartridge>> | null>(null);
  let checksCompleted = $state<Record<string, boolean>>({});
  let labStarted = $state(false);
  let completionSummary = $state<{ xp: number; accuracy: number; outcomes: ChallengeOutcome[] } | null>(null);
  let updatedStats = $state<ProfileStats | null>(null);
  let unlockedPlates = $state<string[]>([]);
  let reflectionDraft = $state('');
  let reflectionSaved = $state(false);
  let citationsOpen = $state(false);
  let viewMode = $state<'scroll' | 'step'>('scroll');
  let activeBeatIndex = $state(0);
  let activeStepIndex = $state(0);
  let scrollProgress = $state(0);
  let readerShellEl = $state<HTMLDivElement | null>(null);
  let beatStreamEl = $state<HTMLDivElement | null>(null);
  let labSectionEl = $state<HTMLElement | null>(null);

  $effect(() => {
    const g = grade;
    const s = slug;
    let cancelled = false;
    loading = true;
    loadError = null;
    cartridge = null;
    void loadFullChapterCartridge(g, s)
      .then((loaded) => { if (!cancelled) { cartridge = loaded; loading = false; } })
      .catch((err) => { if (!cancelled) { loadError = err instanceof Error ? err.message : 'Unable to load chapter.'; loading = false; } });
    return () => { cancelled = true; };
  });

  function tr(key: string, fallback: string, params?: Record<string, string | number>): string {
    const val = t(key, params, $i18n.dict);
    if (val !== key) return val;
    if (!params) return fallback;
    let out = fallback;
    for (const [k, v] of Object.entries(params)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
    return out;
  }

  function safeExternalUrl(raw?: string): string | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    return trimmed.startsWith('https://') || trimmed.startsWith('http://') ? trimmed : null;
  }

  const compiledUnit = $derived(
    cartridge ? compileUnitLessons(cartridge, cartridge.lessons, settings.learningMode) : null,
  );
  const activeIndex = $derived(
    compiledUnit ? Math.max(0, Math.min(compiledUnit.lessons.length - 1, Math.floor(lessonIndex))) : 0,
  );
  const lesson = $derived<CompiledLesson | null>(compiledUnit?.lessons[activeIndex] ?? null);
  const effectiveAdvisory = $derived(
    lesson?.contentAdvisory?.required
      ? lesson.contentAdvisory
      : cartridge?.meta.content_advisory?.required
        ? cartridge.meta.content_advisory
        : null,
  );
  const isTraumaInformed = $derived(Boolean(effectiveAdvisory?.required));
  const chapterCitations = $derived(cartridge?.meta.citations ?? []);
  const chapterSources = $derived(cartridge?.sources.sources ?? []);

  $effect(() => {
    void `${grade}:${slug}:${activeIndex}`;
    checksCompleted = {};
    labStarted = false;
    completionSummary = null;
    updatedStats = null;
    unlockedPlates = [];
    reflectionDraft = '';
    reflectionSaved = false;
    activeBeatIndex = 0;
    activeStepIndex = 0;
    scrollProgress = 0;
  });

  const totalBlocks = $derived(lesson?.blocks.length ?? 0);
  const firstStoryBeatId = $derived(
    lesson?.blocks.find((b) => b.kind === 'story-beat')?.id ?? null,
  );
  const checkCount = $derived(lesson?.blocks.filter((b) => b.kind === 'quick-check').length ?? 0);
  const checksDoneCount = $derived(Object.keys(checksCompleted).length);
  const activeFocusIndex = $derived(
    viewMode === 'step'
      ? Math.min(activeStepIndex, Math.max(0, totalBlocks - 1))
      : activeBeatIndex,
  );
  const activeFocusBlock = $derived(lesson?.blocks[activeFocusIndex] ?? null);

  const currentStage = $derived<1 | 2 | 3 | 4>(
    completionSummary || labStarted || (viewMode === 'step' && activeStepIndex >= totalBlocks)
      ? 4
      : checksDoneCount > 0 || activeFocusBlock?.kind === 'quick-check'
        ? 3
        : activeFocusIndex > 0
          ? 2
          : 1,
  );

  const readingProgress = $derived.by(() => {
    if (completionSummary) return 1;
    if (viewMode === 'step') {
      const denom = Math.max(1, totalBlocks + 1);
      return Math.min(1, Math.max(0.06, (activeStepIndex + 1) / denom));
    }
    const beatFrac = totalBlocks > 0 ? (activeBeatIndex + 1) / (totalBlocks + 1) : 0.1;
    return Math.min(1, Math.max(0.05, beatFrac, scrollProgress));
  });

  $effect(() => {
    if (typeof window === 'undefined' || !lesson) return;
    const updateScroll = () => {
      const el = readerShellEl;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.72);
      const passed = Math.max(0, -rect.top);
      scrollProgress = Math.min(1, Math.max(0, passed / scrollable));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  });

  $effect(() => {
    if (typeof IntersectionObserver === 'undefined' || viewMode !== 'scroll' || !lesson) return;
    const container = beatStreamEl;
    if (!container) return;

    const slots = Array.from(container.querySelectorAll<HTMLElement>('.beat-slot[data-beat-index]'));
    if (slots.length === 0) return;

    const ratios = new Map<number, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const idxStr = (entry.target as HTMLElement).dataset.beatIndex;
          const idx = idxStr ? Number(idxStr) : NaN;
          if (!Number.isNaN(idx)) {
            if (entry.isIntersecting) {
              ratios.set(idx, entry.intersectionRatio);
            } else {
              ratios.delete(idx);
            }
          }
        }
        if (ratios.size > 0) {
          let bestIdx = activeBeatIndex;
          let bestRatio = -1;
          for (const [idx, ratio] of ratios) {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestIdx = idx;
            }
          }
          activeBeatIndex = bestIdx;
        }
      },
      { rootMargin: '-22% 0px -42% 0px', threshold: [0, 0.25, 0.5, 0.75] },
    );

    for (const slot of slots) observer.observe(slot);

    let labObserver: IntersectionObserver | null = null;
    if (labSectionEl) {
      labObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            labStarted = true;
          }
        },
        { threshold: 0.12 },
      );
      labObserver.observe(labSectionEl);
    }

    return () => {
      observer.disconnect();
      labObserver?.disconnect();
    };
  });

  function switchViewMode(mode: 'scroll' | 'step') {
    if (viewMode === mode) return;
    playChime('tap', settings.sfxVolume);
    if (mode === 'step') {
      activeStepIndex = Math.min(activeBeatIndex, Math.max(0, totalBlocks - 1));
    } else {
      activeBeatIndex = Math.min(activeStepIndex, Math.max(0, totalBlocks - 1));
    }
    viewMode = mode;
  }

  function stepPrev() {
    if (activeStepIndex <= 0) return;
    playChime('tap', settings.sfxVolume);
    activeStepIndex -= 1;
  }

  function stepNext() {
    if (activeStepIndex >= totalBlocks) return;
    playChime('tap', settings.sfxVolume);
    activeStepIndex += 1;
    if (activeStepIndex >= totalBlocks) {
      labStarted = true;
    }
  }

  function jumpToRetentionLab() {
    labStarted = true;
    if (viewMode === 'step') {
      activeStepIndex = totalBlocks;
    }
    playChime('tap', settings.sfxVolume);
    requestAnimationFrame(() => {
      labSectionEl?.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  async function saveReflection() {
    const body = reflectionDraft.trim();
    if (!body || !cartridge || !lesson) return;
    await addJournalEntry({
      profileId: settings.activeProfileId,
      chapterId: cartridge.meta.id,
      entryType: 'reflection',
      title: `${lesson.title} — Reflection`,
      body,
      bigSixTag: 'ethical_dimension',
    });
    reflectionDraft = '';
    reflectionSaved = true;
    playChime('discover', settings.sfxVolume);
  }

  async function handleRetentionComplete(summary: { xp: number; accuracy: number; outcomes: ChallengeOutcome[] }) {
    if (completionSummary || !cartridge || !lesson) return;
    completionSummary = summary;
    labStarted = true;

    const profileId = settings.activeProfileId;
    const meta = cartridge.meta;
    const cards = lesson.compiledRetentionCards;
    const awardXp = isTraumaInformed ? 0 : summary.xp;
    const shieldsUsed = summary.outcomes.filter((o) => !o.correct).length;
    const correctCount = summary.outcomes.filter((o) => o.correct).length;
    const totalCount = Math.max(1, summary.outcomes.length);

    try {
      await upsertNodeProgress({ profileId, chapterId: meta.id, nodeIndex: activeIndex, completed: true, bestAccuracy: summary.accuracy, xpEarned: awardXp });
      updatedStats = await awardLessonCompletion({ profileId, xpEarned: awardXp, shieldsUsed });
      const [existingChap, allNodes] = await Promise.all([getChapterProgress(profileId, meta.id), getChapterNodeProgress(profileId, meta.id)]);

      let bigSix: BigSixScores = existingChap?.bigSix ?? createEmptyBigSix();
      for (const out of summary.outcomes) {
        if (out.bigSixTag) bigSix = recordEvidence(bigSix, out.bigSixTag, out.correct ? 8 : 3);
        if (out.journalNote) {
          await addJournalEntry({ profileId, chapterId: meta.id, entryType: out.journalNote.entryType, title: out.journalNote.title, body: out.journalNote.body, bigSixTag: out.bigSixTag });
        }
      }

      const unitMastery = computeUnitMasteryFromNodes(allNodes, compiledUnit?.lessons.length ?? 4);
      const completedArchetypes = Array.from(new Set([...(existingChap?.completedArchetypes ?? []), ...meta.archetypes.slice(0, activeIndex + 1)]));
      await upsertChapterProgress({
        profileId, chapterId: meta.id, grade: meta.grade, slug: meta.slug, rank: unitMastery.rank, score: unitMastery.score,
        completedArchetypes, inkMeters: existingChap?.inkMeters, inkCompleted: existingChap?.inkCompleted || lesson.kind === 'synthesis',
        sourcesSolved: Math.max(existingChap?.sourcesSolved ?? 0, correctCount), sourcesTotal: Math.max(existingChap?.sourcesTotal ?? 0, totalCount),
        mapAccuracy: Math.max(existingChap?.mapAccuracy ?? 0, summary.accuracy),
        timelineAccuracy: Math.max(existingChap?.timelineAccuracy ?? 0, summary.accuracy),
        retrievalAccuracy: Math.max(existingChap?.retrievalAccuracy ?? 0, summary.accuracy),
        bigSix,
      });

      const plates = meta.plateIds ?? [];
      for (const plateId of plates) {
        await unlockMuseumPlate({ profileId, plateId, chapterId: meta.id, unlockedVia: 'chapter' });
        await polishMuseumRelic(profileId, plateId);
      }
      unlockedPlates = plates;

      const now = Date.now();
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const out = summary.outcomes[i];
        if (!card || !out) continue;
        const prev = await db.srs.get(srsKey(profileId, card.id));
        const quality: 0 | 3 | 5 = out.correct ? (out.attempts <= 1 ? 5 : 3) : 0;
        await upsertSRSItem(computeSrsSchedule(prev, quality, profileId, card.id, meta.id, now));
      }

      playChime(isTraumaInformed ? 'discover' : 'rank_up', settings.sfxVolume);
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('oi-stats-updated'));
    } catch {
      // Keep completion card interactive if IndexedDB is restricted.
    }
  }
</script>

<div class="reading-progress-bar" style="--reading-progress: {readingProgress};" aria-hidden="true"></div>

<div class="container-lab reader-shell" bind:this={readerShellEl}>
  {#if loading}
    <Card variant="folio" padding="lg"><p role="status" aria-live="polite">Opening Living History Textbook…</p></Card>
  {:else if loadError}
    <div class="advisory-banner" role="alert">
      <h2>Unable to load lesson</h2>
      <p>{loadError}</p>
      <a class="btn-secondary" href={routeHref({ name: 'home' })}>← Back to Path</a>
    </div>
  {:else if cartridge && compiledUnit && lesson}
    <header class="reader-topbar folio-card">
      <div class="reader-nav-row">
        <Button variant="secondary" size="sm" onclick={() => navigate({ name: 'home' })}>
          <span class="directional-arrow" aria-hidden="true">←</span> {t('nav.backToLab', undefined, $i18n.dict)}
        </Button>
        <span class="unit-crumb">Class {cartridge.meta.grade} · {cartridge.meta.chapterNumber} · {cartridge.meta.title}</span>
        <Button variant="ghost" size="sm" onclick={jumpToRetentionLab}>Jump to Retention Lab ↓</Button>
      </div>

      <div class="reader-subbar">
        <div class="lesson-pills" role="navigation" aria-label="Unit lessons">
          {#each compiledUnit.lessons as item, idx (item.id)}
            <button
              type="button"
              class="lesson-pill"
              class:is-active={idx === activeIndex}
              aria-current={idx === activeIndex ? 'page' : undefined}
              onclick={() => navigate({ name: 'lesson', grade, slug, lessonIndex: idx })}
            >
              {idx + 1}. {item.kind === 'synthesis' ? 'Synthesis Lab' : item.title}
            </button>
          {/each}
        </div>

        <div class="mode-toggle-pill view-toggle" role="group" aria-label="Story view mode">
          <button
            type="button"
            class="mode-toggle-option"
            class:is-active={viewMode === 'scroll'}
            aria-pressed={viewMode === 'scroll'}
            onclick={() => switchViewMode('scroll')}
          >
            Full Scroll
          </button>
          <button
            type="button"
            class="mode-toggle-option"
            class:is-active={viewMode === 'step'}
            aria-pressed={viewMode === 'step'}
            onclick={() => switchViewMode('step')}
          >
            {t('textbook.storyStepMode', undefined, $i18n.dict)}
          </button>
        </div>
      </div>

      <div class="lesson-stepper" role="list" aria-label="Scratch to Pro journey stages">
        {#each [
          t('textbook.stageScene', undefined, $i18n.dict),
          t('textbook.stageStory', undefined, $i18n.dict),
          t('textbook.stageCheckIn', undefined, $i18n.dict),
          t('textbook.stageRetention', undefined, $i18n.dict),
        ] as label, i (i)}
          {@const stepNum = i + 1}
          <div role="listitem" class="lesson-step-pill" class:is-active={currentStage === stepNum} class:is-done={currentStage > stepNum || Boolean(completionSummary)}>
            <span class="step-pill-num">{stepNum}.</span>
            <span class="step-pill-text">{label}</span>
          </div>
        {/each}
      </div>
    </header>

    <div class="reader-intro-stack">
      {#if cartridge.meta.edition_status === 'under_revision'}
        <section
          class="advisory-banner revision-banner"
          role="note"
          aria-label={tr('textbook.underRevisionBanner', 'NCERT Edition Revision Advisory')}
        >
          <div class="revision-head">
            <span class="brass-badge">{t('status.under_revision', undefined, $i18n.dict)}</span>
            <strong class="revision-title">{tr('textbook.underRevisionTitle', 'Class 8 Part 2 Archival Revision Notice')}</strong>
          </div>
          <p class="advisory-summary">
            {cartridge.meta.statusNote ??
              tr(
                'textbook.underRevisionFallback',
                'NCERT placed Class 8 Exploring Society Part 2 under revision following the Supreme Court Judiciary-chapter directive; historical sources and plates remain preserved for reference.',
              )}
          </p>
        </section>
      {/if}

      {#if effectiveAdvisory?.required}
        <section class="advisory-banner advisory-box" aria-label="Trauma-informed study context">
          <span class="brass-badge">{tr('textbook.reflectiveContextBadge', 'Reflective Study Context')}</span>
          <p class="advisory-summary">{effectiveAdvisory.summary}</p>
          <p class="advisory-prompt"><strong>{tr('textbook.reflectionLabel', 'Reflection')}:</strong> {effectiveAdvisory.reflectionPrompt}</p>
          <div class="advisory-input-row">
            <label for="reader-reflection" class="sr-only">Optional Field Journal reflection</label>
            <textarea id="reader-reflection" rows="2" bind:value={reflectionDraft} placeholder={tr('textbook.journalPlaceholder', 'Optional reflection saved privately to your Field Journal…')}></textarea>
            <div class="advisory-actions">
              <Button variant="secondary" size="sm" disabled={!reflectionDraft.trim()} onclick={() => void saveReflection()}>{tr('retention.saveJournal', 'Save to Field Journal')}</Button>
              {#if reflectionSaved}<span class="saved-badge" role="status">{tr('textbook.savedBadge', 'Saved')}</span>{/if}
            </div>
          </div>
        </section>
      {/if}

      <WhenWhereBar
        anchor={lesson.anchor}
        lessonTitle={lesson.title}
        kind={lesson.kind}
        durationMin={lesson.durationMin}
        editionStatus={cartridge.meta.edition_status}
      />
      <p class="glossary-hint">{t('textbook.glossaryTip', undefined, $i18n.dict)}</p>
    </div>

    {#if viewMode === 'scroll'}
      <div class="story-theatre-layout">
        <aside class="theatre-frame" aria-label="Live illustrated story diorama">
          <StoryStage
            slug={cartridge.meta.slug}
            beatIndex={activeBeatIndex}
            totalBeats={Math.max(1, totalBlocks)}
            eraLabel={lesson.anchor.eraLabel}
            region={lesson.anchor.region}
            title={lesson.title}
            isSynthesis={lesson.kind === 'synthesis'}
          />
        </aside>

        <div class="beat-stream textbook-prose" bind:this={beatStreamEl}>
          {#each lesson.blocks as block, idx (block.id)}
            <div
              class="beat-slot"
              class:is-active-beat={activeBeatIndex === idx}
              data-beat-index={idx}
            >
              {#if block.kind === 'story-beat'}<StoryBeat {block} isOpening={block.id === firstStoryBeatId} />
              {:else if block.kind === 'artifact-lens'}<ArtifactLens {block} />
              {:else if block.kind === 'map-story'}<MapStory {block} />
              {:else if block.kind === 'cause-flow'}<CauseFlow {block} />
              {:else if block.kind === 'primary-voice'}<PrimaryVoice {block} />
              {:else if block.kind === 'quick-check'}
                <QuickCheckIn {block} onAnswered={() => { checksCompleted = { ...checksCompleted, [block.id]: true }; }} />
              {:else if block.kind === 'key-takeaway'}<KeyTakeaway {block} />
              {/if}
            </div>
          {/each}
        </div>
      </div>
    {:else}
      <div class="step-mode-shell">
        <div class="step-stage-frame">
          <StoryStage
            slug={cartridge.meta.slug}
            beatIndex={Math.min(activeStepIndex, Math.max(0, totalBlocks - 1))}
            totalBeats={Math.max(1, totalBlocks)}
            eraLabel={lesson.anchor.eraLabel}
            region={lesson.anchor.region}
            title={lesson.title}
            isSynthesis={lesson.kind === 'synthesis'}
          />
        </div>

        {#if activeStepIndex < totalBlocks}
          {@const currentBlock = lesson.blocks[activeStepIndex]}
          {#if currentBlock}
            {#key `${lesson.id}:step:${activeStepIndex}`}
              <div class="step-block-wrap textbook-prose reveal-up">
                {#if currentBlock.kind === 'story-beat'}<StoryBeat block={currentBlock} isOpening={currentBlock.id === firstStoryBeatId} />
                {:else if currentBlock.kind === 'artifact-lens'}<ArtifactLens block={currentBlock} />
                {:else if currentBlock.kind === 'map-story'}<MapStory block={currentBlock} />
                {:else if currentBlock.kind === 'cause-flow'}<CauseFlow block={currentBlock} />
                {:else if currentBlock.kind === 'primary-voice'}<PrimaryVoice block={currentBlock} />
                {:else if currentBlock.kind === 'quick-check'}
                  <QuickCheckIn block={currentBlock} onAnswered={() => { checksCompleted = { ...checksCompleted, [currentBlock.id]: true }; }} />
                {:else if currentBlock.kind === 'key-takeaway'}<KeyTakeaway block={currentBlock} />
                {/if}
              </div>
            {/key}
          {/if}

          <nav class="step-controls folio-card" aria-label="Scene navigation">
            <Button variant="secondary" size="md" disabled={activeStepIndex === 0} onclick={stepPrev}>
              <span class="directional-arrow" aria-hidden="true">←</span> Previous
            </Button>
            <span class="step-counter">Scene {activeStepIndex + 1} / {totalBlocks}</span>
            <Button variant="primary" size="md" onclick={stepNext}>
              {#if activeStepIndex < totalBlocks - 1}
                Next Scene <span class="directional-arrow" aria-hidden="true">→</span>
              {:else}
                Retention &amp; Pro Mastery <span class="directional-arrow" aria-hidden="true">→</span>
              {/if}
            </Button>
          </nav>
        {:else}
          <div class="step-back-bar">
            <Button variant="secondary" size="sm" onclick={stepPrev}>
              <span class="directional-arrow" aria-hidden="true">←</span> Back to Story Scenes
            </Button>
          </div>
        {/if}
      </div>
    {/if}

    {#if viewMode === 'scroll' || activeStepIndex >= totalBlocks}
      <div class="textbook-prose reader-outro-stack" class:reveal-up={viewMode === 'step'}>
        <section bind:this={labSectionEl} id="retention-lab-stage" class="retention-stage" aria-label="Stage 4: Retention Lab">
          <div class="stage-divider">
            <span class="brass-badge">Stage 4 · Lock It In ({lesson.compiledRetentionCards.length} checks{checkCount > 0 ? ` · ${checksDoneCount}/${checkCount} mid-checks done` : ''})</span>
          </div>

          {#await import('../games/RetentionLab.svelte')}
            <Card variant="folio" padding="md"><p role="status">Preparing Retention Lab…</p></Card>
          {:then mod}
            {@const RetentionLab = mod.default}
            {#key `${lesson.id}:${settings.learningMode}`}
              <RetentionLab
                chapterId={cartridge.meta.id}
                grade={cartridge.meta.grade}
                slug={cartridge.meta.slug}
                cards={lesson.compiledRetentionCards}
                prompt={lesson.retentionPrompt}
                learningMode={settings.learningMode}
                inkStoryJson={cartridge.inkStory}
                contentAdvisory={effectiveAdvisory ?? undefined}
                onComplete={handleRetentionComplete}
              />
            {/key}
          {:catch err}
            <div class="advisory-banner" role="alert">Retention Lab failed to load: {err instanceof Error ? err.message : 'Error'}</div>
          {/await}
        </section>

        <KeyTakeaway block={lesson.takeaway} />

        {#if completionSummary}
          <Card variant="folio" padding="lg" class="complete-card reveal-up">
            <div class="complete-top">
              <div>
                <span class="brass-badge">
                  {isTraumaInformed
                    ? tr('retention.fieldJournalSummary', 'Field Journal Reflection')
                    : tr('textbook.lessonComplete', 'Lesson Complete')}
                </span>
                <h2 class="font-serif complete-title">{lesson.title}</h2>
                {#if isTraumaInformed}
                  <p class="complete-sub">
                    {tr('retention.reflectiveCompletionNote', '{count} archival checks reviewed · {accuracy}% evidence match · Saved in Field Journal', {
                      count: completionSummary.outcomes.length,
                      accuracy: completionSummary.accuracy,
                    })}
                  </p>
                {:else}
                  <p class="complete-sub">
                    +{completionSummary.xp} XP · {completionSummary.accuracy}% accuracy ·
                    {updatedStats ? `${updatedStats.streakDays}-day streak` : 'Progress saved'}
                  </p>
                {/if}
              </div>
              <ProgressRing value={completionSummary.accuracy} max={100} size={76} strokeWidth={6} tone={completionSummary.accuracy >= 70 ? 'emerald' : 'brass'} />
            </div>
            {#if unlockedPlates.length > 0}
              <p class="plate-note">Sangrahalaya relic(s) polished to 100%: {unlockedPlates.join(', ')}</p>
            {/if}
            <div class="complete-actions">
              {#if activeIndex + 1 < compiledUnit.lessons.length}
                <Button variant="primary" onclick={() => navigate({ name: 'lesson', grade, slug, lessonIndex: activeIndex + 1 })}>
                  {t('textbook.nextLesson', undefined, $i18n.dict)} →
                </Button>
              {:else}
                <Button variant="primary" onclick={() => navigate({ name: 'museum' })}>Explore Sangrahalaya →</Button>
              {/if}
              <Button variant="secondary" onclick={() => navigate({ name: 'home' })}>{t('nav.backToLab', undefined, $i18n.dict)}</Button>
              <Button variant="ghost" onclick={() => navigate({ name: 'journal' })}>{t('nav.journal', undefined, $i18n.dict)}</Button>
            </div>
          </Card>
        {/if}

        {#if chapterCitations.length > 0 || chapterSources.length > 0}
          <section class="provenance-drawer folio-card" aria-label={tr('textbook.scholarlyCitations', 'Scholarly & Archival Citations')}>
            <button
              type="button"
              class="provenance-toggle"
              aria-expanded={citationsOpen}
              onclick={() => {
                citationsOpen = !citationsOpen;
                playChime('tap', settings.sfxVolume);
              }}
            >
              <div class="provenance-toggle-meta">
                <span class="brass-badge">{tr('textbook.provenanceBadge', 'Archival Provenance')}</span>
                <span class="provenance-heading font-serif">
                  {tr('textbook.scholarlyCitations', 'Scholarly & Archival Citations')}
                  ({chapterCitations.length + chapterSources.length})
                </span>
              </div>
              <span class="provenance-chevron" aria-hidden="true">{citationsOpen ? '−' : '+'}</span>
            </button>

            {#if citationsOpen}
              <div class="provenance-panel reveal-up">
                {#if chapterCitations.length > 0}
                  <div class="provenance-group">
                    <h3 class="provenance-subhead">{tr('textbook.verifiedBibliography', 'Verified Reference Works & Archives')}</h3>
                    <ul class="citation-list">
                      {#each chapterCitations as cit (`${cit.title}-${cit.yearOrEdition}`)}
                        {@const href = safeExternalUrl(cit.url)}
                        <li class="citation-item">
                          <span class="citation-title">
                            {#if href}
                              <a {href} target="_blank" rel="noopener noreferrer">{cit.title}</a>
                            {:else}
                              {cit.title}
                            {/if}
                          </span>
                          <span class="citation-meta">
                            {cit.authorOrBody} · {cit.archiveOrPublisher} ({cit.yearOrEdition})
                          </span>
                        </li>
                      {/each}
                    </ul>
                  </div>
                {/if}

                {#if chapterSources.length > 0}
                  <div class="provenance-group">
                    <h3 class="provenance-subhead">{tr('textbook.primarySourceProvenance', 'Primary Source Provenance')}</h3>
                    <ul class="citation-list">
                      {#each chapterSources as src (src.id)}
                        <li class="citation-item">
                          <span class="citation-title">{src.title} ({src.dateLabel}, {src.origin})</span>
                          <span class="citation-meta">{src.provenance}</span>
                          {#if src.sourceCitation}
                            <span class="citation-inline-ref">
                              <strong>{tr('textbook.citationLabel', 'Citation')}:</strong> {src.sourceCitation}
                            </span>
                          {/if}
                        </li>
                      {/each}
                    </ul>
                  </div>
                {/if}
              </div>
            {/if}
          </section>
        {/if}

        {#if compiledUnit.crossChapterLinks.length > 0}
          <section class="cross-links-box" aria-label="Cross-Chapter Mental Map">
            <h3 class="font-serif cross-title">Cross-Chapter Mental Map</h3>
            <div class="cross-grid">
              {#each compiledUnit.crossChapterLinks as link (link.chapterId)}
                <button type="button" class="cross-chip" onclick={() => navigate({ name: 'lesson', grade: link.grade, slug: link.slug, lessonIndex: 0 })}>
                  <strong>Class {link.grade}: {link.title} →</strong>
                  <span>{link.relation}</span>
                </button>
              {/each}
            </div>
          </section>
        {/if}
      </div>
    {/if}
  {/if}
</div>

<style>
  .reader-shell { display: flex; flex-direction: column; gap: 1.2rem; max-width: 1120px; min-width: 0; }
  .reader-topbar { display: flex; flex-direction: column; gap: 0.7rem; padding: 0.9rem 1.1rem; }
  .reader-nav-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .unit-crumb { font-size: 0.9rem; font-weight: 700; color: var(--ink-secondary); min-width: 0; }
  .reader-subbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; }
  .lesson-pills { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .lesson-pill {
    min-height: 36px; padding: 0.3rem 0.72rem; border-radius: 999px; border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio); color: var(--ink-primary); font-size: 0.82rem; font-weight: 600; cursor: pointer;
    transition: transform 140ms var(--ease-out-quint), background-color 160ms var(--ease-out-quint), border-color 160ms var(--ease-out-quint);
  }
  .lesson-pill:hover { border-color: var(--brand-indigo); }
  .lesson-pill:active { transform: scale(0.97); }
  .lesson-pill.is-active { background-color: var(--brand-indigo); border-color: var(--brand-indigo-deep); color: #ffffff; }
  :global([data-theme='high-contrast']) .lesson-pill.is-active { color: #0b0f14; }
  .view-toggle { flex-shrink: 0; }
  .reader-topbar .lesson-stepper { margin-bottom: 0; }
  .step-pill-num { font-family: var(--font-mono); font-size: 0.76rem; }
  .step-pill-text { min-width: 0; }

  @media (max-width: 639px) {
    .reader-topbar .lesson-stepper { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .reader-intro-stack { display: flex; flex-direction: column; gap: 0.75rem; max-width: 72ch; width: 100%; margin-inline: auto; }
  .glossary-hint { margin: 0; font-size: 0.85rem; color: var(--ink-muted); }

  .story-theatre-layout {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    min-width: 0;
  }

  .theatre-frame {
    position: sticky;
    top: 4.35rem;
    z-index: 20;
    background-color: var(--bg-parchment);
    padding-bottom: 0.35rem;
    min-width: 0;
  }

  @media (max-height: 580px) {
    .theatre-frame { position: static; }
  }

  .beat-stream {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    margin-inline: 0;
    max-width: 100%;
    min-width: 0;
  }

  @media (min-width: 940px) {
    .story-theatre-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(360px, 435px);
      gap: 1.6rem;
      align-items: start;
    }

    .beat-stream {
      order: 1;
      max-width: 70ch;
    }

    .theatre-frame {
      order: 2;
      top: 4.75rem;
      padding-bottom: 0;
      background-color: transparent;
    }
  }

  .beat-slot {
    min-width: 0;
    border-radius: var(--radius-md);
    transition: opacity 260ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      transform 280ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      box-shadow 220ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .beat-slot.is-active-beat {
    box-shadow: 0 0 0 1px rgba(158, 120, 35, 0.35);
  }

  .step-mode-shell {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
    max-width: 72ch;
    width: 100%;
    margin-inline: auto;
    min-width: 0;
  }

  .step-stage-frame,
  .step-block-wrap {
    width: 100%;
    max-width: 100%;
    min-width: 0;
  }

  .step-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
  }

  .step-counter {
    font-family: var(--font-mono);
    font-size: 0.82rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ink-secondary);
  }

  .step-back-bar {
    max-width: 72ch;
    width: 100%;
    margin-inline: auto;
  }

  .reader-outro-stack {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    width: 100%;
  }

  .revision-banner {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    border-color: var(--accent-brass);
    border-inline-start-color: var(--accent-terracotta);
  }
  .revision-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  .revision-title { font-size: 0.96rem; color: var(--ink-primary); }
  .advisory-box { display: flex; flex-direction: column; gap: 0.5rem; }
  .advisory-summary, .advisory-prompt { margin: 0; font-size: 0.94rem; }
  .advisory-input-row textarea {
    width: 100%; padding: 0.55rem 0.7rem; border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass); background-color: var(--bg-card); color: var(--ink-primary); font-family: inherit;
  }
  .advisory-actions { display: flex; align-items: center; gap: 0.65rem; margin-top: 0.45rem; }
  .saved-badge { font-size: 0.85rem; font-weight: 700; color: var(--accent-emerald); }
  .retention-stage { display: flex; flex-direction: column; gap: 0.85rem; padding-top: 0.5rem; }
  .stage-divider { display: flex; align-items: center; }
  .complete-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; }
  .complete-title { margin: 0.35rem 0 0.2rem; font-size: 1.35rem; }
  .complete-sub, .plate-note { margin: 0.25rem 0 0; color: var(--ink-secondary); font-size: 0.94rem; font-variant-numeric: tabular-nums; }
  .complete-actions { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 1rem; }

  .provenance-drawer { padding: 0; overflow: hidden; min-width: 0; }
  .provenance-toggle {
    display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
    width: 100%; min-height: var(--touch-target); padding: 0.85rem 1.1rem;
    border: 0; background: transparent; color: var(--ink-primary); text-align: start; cursor: pointer;
    transition: background-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  .provenance-toggle:hover { background-color: rgba(158, 120, 35, 0.08); }
  .provenance-toggle-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
  .provenance-heading { font-size: 1.02rem; font-weight: 700; color: var(--brand-indigo); }
  .provenance-chevron { font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: var(--brand-indigo); flex-shrink: 0; }
  .provenance-panel {
    padding: 0 1.1rem 1rem;
    border-top: 1px dashed var(--border-manuscript);
    display: grid;
    gap: 0.9rem;
  }
  .provenance-group { display: grid; gap: 0.45rem; padding-top: 0.75rem; }
  .provenance-subhead { margin: 0; font-family: var(--font-mono); font-size: 0.76rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-muted); }
  .citation-list { margin: 0; padding-inline-start: 1.1rem; display: grid; gap: 0.55rem; }
  .citation-item { display: grid; gap: 0.15rem; font-size: 0.9rem; color: var(--ink-primary); min-width: 0; overflow-wrap: anywhere; }
  .citation-title { font-weight: 700; }
  .citation-meta { font-size: 0.84rem; color: var(--ink-secondary); }
  .citation-inline-ref { font-size: 0.82rem; color: var(--ink-muted); }

  .cross-links-box { padding: 1rem 1.1rem; border-radius: var(--radius-md); border: 1px solid var(--border-manuscript); background-color: var(--bg-folio); min-width: 0; }
  .cross-title { margin: 0 0 0.65rem; font-size: 1.08rem; }
  .cross-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.6rem; }
  .cross-chip {
    display: flex; flex-direction: column; gap: 0.25rem; padding: 0.7rem 0.85rem; border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass); background-color: var(--bg-card); color: var(--ink-primary); text-align: start; cursor: pointer;
    transition: transform 180ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)), border-color 160ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  .cross-chip:hover { border-color: var(--brand-indigo); transform: translateY(-1px); }
  .cross-chip:active { transform: scale(0.97); }
  .cross-chip strong { color: var(--brand-indigo); font-size: 0.9rem; }
  .cross-chip span { font-size: 0.84rem; color: var(--ink-secondary); }

  @media (prefers-reduced-motion: reduce) {
    .lesson-pill, .beat-slot, .provenance-toggle, .cross-chip { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion='true']) .lesson-pill,
  :global([data-reduced-motion='true']) .beat-slot,
  :global([data-reduced-motion='true']) .provenance-toggle,
  :global([data-reduced-motion='true']) .cross-chip { transition-duration: 0.01ms !important; }
</style>
