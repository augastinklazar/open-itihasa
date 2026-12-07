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

  const compiledUnit = $derived(
    cartridge ? compileUnitLessons(cartridge, cartridge.lessons, settings.learningMode) : null,
  );
  const activeIndex = $derived(
    compiledUnit ? Math.max(0, Math.min(compiledUnit.lessons.length - 1, Math.floor(lessonIndex))) : 0,
  );
  const lesson = $derived<CompiledLesson | null>(compiledUnit?.lessons[activeIndex] ?? null);

  $effect(() => {
    void `${grade}:${slug}:${activeIndex}`;
    checksCompleted = {};
    labStarted = false;
    completionSummary = null;
    updatedStats = null;
    unlockedPlates = [];
    reflectionDraft = '';
    reflectionSaved = false;
  });

  const checkCount = $derived(lesson?.blocks.filter((b) => b.kind === 'quick-check').length ?? 0);
  const checksDoneCount = $derived(Object.keys(checksCompleted).length);
  const currentStage = $derived<1 | 2 | 3 | 4>(
    completionSummary || labStarted ? 4 : checksDoneCount > 0 ? 3 : 2,
  );

  function jumpToRetentionLab() {
    labStarted = true;
    playChime('tap', settings.sfxVolume);
    labSectionEl?.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' });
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
    const shieldsUsed = summary.outcomes.filter((o) => !o.correct).length;
    const correctCount = summary.outcomes.filter((o) => o.correct).length;
    const totalCount = Math.max(1, summary.outcomes.length);

    try {
      await upsertNodeProgress({ profileId, chapterId: meta.id, nodeIndex: activeIndex, completed: true, bestAccuracy: summary.accuracy, xpEarned: summary.xp });
      updatedStats = await awardLessonCompletion({ profileId, xpEarned: summary.xp, shieldsUsed });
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

      playChime('rank_up', settings.sfxVolume);
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('oi-stats-updated'));
    } catch {
      // Keep completion card interactive if IndexedDB is restricted.
    }
  }
</script>

<div class="container-lab reader-shell">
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

      <div class="lesson-stepper" aria-label="Lesson progress stages">
        {#each ['Anchor', 'Discover', 'Check-In', 'Retention Lab'] as label, i (label)}
          {@const stepNum = i + 1}
          <div class="lesson-step-pill" class:is-active={currentStage === stepNum} class:is-done={currentStage > stepNum || Boolean(completionSummary)}>
            <span>{stepNum}. {label}</span>
          </div>
        {/each}
      </div>
    </header>

    <div class="textbook-prose">
      {#if lesson.contentAdvisory?.required}
        <section class="advisory-banner advisory-box" aria-label="Trauma-informed study context">
          <span class="brass-badge">Reflective Study Context</span>
          <p class="advisory-summary">{lesson.contentAdvisory.summary}</p>
          <p class="advisory-prompt"><strong>Reflection:</strong> {lesson.contentAdvisory.reflectionPrompt}</p>
          <div class="advisory-input-row">
            <label for="reader-reflection" class="sr-only">Optional Field Journal reflection</label>
            <textarea id="reader-reflection" rows="2" bind:value={reflectionDraft} placeholder="Optional reflection saved privately to your Field Journal…"></textarea>
            <div class="advisory-actions">
              <Button variant="secondary" size="sm" disabled={!reflectionDraft.trim()} onclick={() => void saveReflection()}>Save to Field Journal</Button>
              {#if reflectionSaved}<span class="saved-badge" role="status">Saved</span>{/if}
            </div>
          </div>
        </section>
      {/if}

      <WhenWhereBar anchor={lesson.anchor} lessonTitle={lesson.title} kind={lesson.kind} durationMin={lesson.durationMin} />
      <p class="glossary-hint">{t('textbook.glossaryTip', undefined, $i18n.dict)}</p>

      {#each lesson.blocks as block (block.id)}
        {#if block.kind === 'story-beat'}<StoryBeat {block} />
        {:else if block.kind === 'artifact-lens'}<ArtifactLens {block} />
        {:else if block.kind === 'map-story'}<MapStory {block} />
        {:else if block.kind === 'cause-flow'}<CauseFlow {block} />
        {:else if block.kind === 'primary-voice'}<PrimaryVoice {block} />
        {:else if block.kind === 'quick-check'}
          <QuickCheckIn {block} onAnswered={() => { checksCompleted = { ...checksCompleted, [block.id]: true }; }} />
        {:else if block.kind === 'key-takeaway'}<KeyTakeaway {block} />
        {/if}
      {/each}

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
              onComplete={handleRetentionComplete}
            />
          {/key}
        {:catch err}
          <div class="advisory-banner" role="alert">Retention Lab failed to load: {err instanceof Error ? err.message : 'Error'}</div>
        {/await}
      </section>

      <KeyTakeaway block={lesson.takeaway} />

      {#if completionSummary}
        <Card variant="folio" padding="lg" class="complete-card">
          <div class="complete-top">
            <div>
              <span class="brass-badge">Lesson Complete</span>
              <h2 class="font-serif complete-title">{lesson.title}</h2>
              <p class="complete-sub">
                +{completionSummary.xp} XP · {completionSummary.accuracy}% accuracy ·
                {updatedStats ? `${updatedStats.streakDays}-day streak` : 'Progress saved'}
              </p>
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
            <Button variant="secondary" onclick={() => navigate({ name: 'home' })}>Back to Path</Button>
            <Button variant="ghost" onclick={() => navigate({ name: 'journal' })}>Field Journal</Button>
          </div>
        </Card>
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
</div>

<style>
  .reader-shell { display: flex; flex-direction: column; gap: 1.15rem; max-width: 960px; }
  .reader-topbar { display: flex; flex-direction: column; gap: 0.7rem; padding: 0.9rem 1.1rem; }
  .reader-nav-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .unit-crumb { font-size: 0.9rem; font-weight: 700; color: var(--ink-secondary); }
  .lesson-pills { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .lesson-pill {
    min-height: 36px; padding: 0.3rem 0.7rem; border-radius: 999px; border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio); color: var(--ink-primary); font-size: 0.82rem; font-weight: 600; cursor: pointer;
  }
  .lesson-pill.is-active { background-color: var(--brand-indigo); border-color: var(--brand-indigo-deep); color: #ffffff; }
  :global([data-theme='high-contrast']) .lesson-pill.is-active { color: #0b0f14; }
  .reader-topbar .lesson-stepper { margin-bottom: 0; }
  .glossary-hint { margin: 0; font-size: 0.85rem; color: var(--ink-muted); }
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
  .complete-sub, .plate-note { margin: 0.25rem 0 0; color: var(--ink-secondary); font-size: 0.94rem; }
  .complete-actions { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 1rem; }
  .cross-links-box { padding: 1rem 1.1rem; border-radius: var(--radius-md); border: 1px solid var(--border-manuscript); background-color: var(--bg-folio); }
  .cross-title { margin: 0 0 0.65rem; font-size: 1.08rem; }
  .cross-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.6rem; }
  .cross-chip {
    display: flex; flex-direction: column; gap: 0.25rem; padding: 0.7rem 0.85rem; border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass); background-color: var(--bg-card); color: var(--ink-primary); text-align: start; cursor: pointer;
  }
  .cross-chip strong { color: var(--brand-indigo); font-size: 0.9rem; }
  .cross-chip span { font-size: 0.84rem; color: var(--ink-secondary); }
</style>
