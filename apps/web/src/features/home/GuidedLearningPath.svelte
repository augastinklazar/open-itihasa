<script lang="ts">
  import { routeHref } from '../../app/router';
  import {
    loadChapterLessons,
    loadChapterMeta,
    loadSyllabus,
    loadUnitOverrides,
  } from '../../core/curriculum/loader';
  import {
    buildPathArcs,
    computeUnitNodeStates,
    getRecommendedNextLesson,
    type PathArc,
  } from '../../core/curriculum/pathBuilder';
  import type {
    ChapterLessonsFile,
    ChapterProgress,
    ContentAdvisory,
    GradeLevel,
    NodeProgress,
    ProfileStats,
    SyllabusChapter,
    SyllabusManifest,
    UnitOverrides,
  } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { settings } from '../../core/settings.svelte';
  import {
    getAllNodeProgress,
    getAllProgress,
    getProfileStats,
  } from '../../core/storage/db';
  import UnitCard from './UnitCard.svelte';

  type TrackTab = 'ncf_se_2026' | 'legacy_cbse_2025' | 'cuet_314';

  const TRACK_FILE_MAP: Record<TrackTab, 'ncert-2026-27' | 'ncert-legacy' | 'cuet-314'> = {
    ncf_se_2026: 'ncert-2026-27',
    legacy_cbse_2025: 'ncert-legacy',
    cuet_314: 'cuet-314',
  };

  const GRADES: readonly GradeLevel[] = [6, 7, 8, 9, 10, 11, 12];

  let activeTrack = $state<TrackTab>('ncf_se_2026');
  let selectedGrade = $state<GradeLevel | 'all'>('all');
  let playableOnly = $state(false);
  let searchQuery = $state('');
  let syllabusExpanded = $state(false);

  let manifest = $state<SyllabusManifest | null>(null);
  let ncfManifest = $state<SyllabusManifest | null>(null);
  let overridesByChapterId = $state<Record<string, UnitOverrides>>({});
  let advisoriesByChapterId = $state<Record<string, ContentAdvisory>>({});
  let lessonsByChapterId = $state<Record<string, ChapterLessonsFile>>({});

  let nodeProgressRows = $state<NodeProgress[]>([]);
  let progressByChapter = $state<Record<string, ChapterProgress>>({});
  let profileStats = $state<ProfileStats | null>(null);
  let loadingTrack = $state(true);
  let loadError = $state<string | null>(null);

  // Load canonical 2026 syllabus, unit overrides, advisories, and authored lessons once
  $effect(() => {
    let cancelled = false;
    const baseUnits = buildPathArcs().flatMap((arc) => arc.units);

    void Promise.all([
      loadSyllabus('ncert-2026-27'),
      Promise.all(
        baseUnits.map(async (u) => ({
          id: u.id,
          overrides: await loadUnitOverrides(u.grade, u.slug),
          meta: await loadChapterMeta(u.grade, u.slug).catch(() => null),
          lessons: await loadChapterLessons(u.grade, u.slug),
        })),
      ),
    ])
      .then(([loadedNcf, unitExtras]) => {
        if (cancelled) return;
        ncfManifest = loadedNcf;
        const ovMap: Record<string, UnitOverrides> = {};
        const advMap: Record<string, ContentAdvisory> = {};
        const lesMap: Record<string, ChapterLessonsFile> = {};
        for (const item of unitExtras) {
          if (item.overrides) ovMap[item.id] = item.overrides;
          if (item.meta?.content_advisory) advMap[item.id] = item.meta.content_advisory;
          if (item.lessons) lesMap[item.id] = item.lessons;
        }
        overridesByChapterId = ovMap;
        advisoriesByChapterId = advMap;
        lessonsByChapterId = lesMap;
      })
      .catch(() => {
        // Fallback path units remain usable from canonical pathBuilder specs.
      });

    return () => {
      cancelled = true;
    };
  });

  // Load selected syllabus track for the collapsible 46-chapter explorer
  $effect(() => {
    const trackKey = TRACK_FILE_MAP[activeTrack];
    let cancelled = false;
    loadingTrack = true;
    loadError = null;
    void loadSyllabus(trackKey)
      .then((data) => {
        if (!cancelled) {
          manifest = data;
          loadingTrack = false;
        }
      })
      .catch((err) => {
        if (!cancelled) {
          loadError = err instanceof Error ? err.message : 'Failed to load syllabus manifest.';
          loadingTrack = false;
        }
      });
    return () => {
      cancelled = true;
    };
  });

  // Load profile lesson progress, chapter mastery, and XP stats
  $effect(() => {
    const profileId = settings.activeProfileId;
    let cancelled = false;
    void Promise.all([
      getAllNodeProgress(profileId),
      getAllProgress(profileId),
      getProfileStats(profileId),
    ]).then(([nodes, chapters, stats]) => {
      if (cancelled) return;
      nodeProgressRows = nodes;
      const map: Record<string, ChapterProgress> = {};
      for (const row of chapters) {
        map[row.chapterId] = row;
        map[row.slug] = row;
      }
      progressByChapter = map;
      profileStats = stats;
    });
    return () => {
      cancelled = true;
    };
  });

  const arcs: PathArc[] = $derived(
    buildPathArcs({
      syllabusChapters: ncfManifest?.chapters,
      overridesByChapterId,
      advisoriesByChapterId,
      lessonsByChapterId,
    }),
  );

  const competenciesByChapterId = $derived.by(() => {
    const map: Record<string, string[]> = {};
    for (const ch of ncfManifest?.chapters ?? []) {
      map[ch.id] = ch.competencies;
    }
    return map;
  });

  const nodesByChapterId = $derived.by(() => {
    const map: Record<string, NodeProgress[]> = {};
    for (const row of nodeProgressRows) {
      if (!map[row.chapterId]) map[row.chapterId] = [];
      map[row.chapterId].push(row);
    }
    return map;
  });

  const recommendedNext = $derived(getRecommendedNextLesson(arcs, nodeProgressRows));

  const totalLessonsDone = $derived(nodeProgressRows.filter((n) => n.completed).length);
  const totalPathLessons = $derived(
    arcs.reduce((sum, a) => sum + a.units.reduce((uSum, u) => uSum + u.nodes.length, 0), 0),
  );

  const underRevisionChapters = $derived(
    (manifest?.chapters ?? ncfManifest?.chapters ?? []).filter(
      (ch) => ch.edition_status === 'under_revision',
    ),
  );

  const filteredChapters = $derived.by(() => {
    const list = manifest?.chapters ?? [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((ch) => {
      if (selectedGrade !== 'all' && ch.grade !== selectedGrade) return false;
      if (playableOnly && !ch.playable) return false;
      if (!q) return true;
      const haystack = [
        ch.title,
        ch.book,
        String(ch.chapterNumber),
        ch.theme,
        ...ch.competencies,
        ...(ch.examTags ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  });

  function getProgressFor(ch: SyllabusChapter): ChapterProgress | undefined {
    return progressByChapter[ch.id] ?? (ch.slug ? progressByChapter[ch.slug] : undefined);
  }

  function scrollToUnit(chapterId: string) {
    const el = document.getElementById(`unit-${chapterId}`);
    if (el) {
      el.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }
</script>

<div class="container-lab home-page">
  <!-- Beginner-First Living Textbook Hero + Recommended Next Lesson -->
  <section class="hero-band folio-card" aria-labelledby="textbook-hero-title">
    <div class="hero-top">
      <div class="hero-copy">
        <span class="brass-badge">
          Living History Textbook · 3 Era Arcs · {totalPathLessons} Interactive Lessons
        </span>
        <h1 id="textbook-hero-title" class="hero-title">
          {settings.language === 'en'
            ? 'Read History as Human Stories, Lock It In for Exams'
            : t('home.title', undefined, $i18n.dict)}
        </h1>
        <p class="hero-sub">
          {totalLessonsDone}/{totalPathLessons} lessons completed · {profileStats?.xp ?? 0} XP ·
          {profileStats?.streakDays ?? 0}-day streak ·
          {settings.learningMode === 'exam'
            ? 'Exam Ready mode active (NCERT dates, Board Map & CUET notes expanded)'
            : 'Beginner mode active (story-first, plain-English explanations)'}
        </p>
      </div>

      <div class="mode-pill-summary" role="group" aria-label="Reading Difficulty Mode">
        <button
          type="button"
          class="mode-card-btn"
          class:selected={settings.learningMode === 'beginner'}
          aria-pressed={settings.learningMode === 'beginner'}
          onclick={() => {
            settings.setLearningMode('beginner');
            playChime('tap');
          }}
        >
          <span>Beginner</span>
          <small>Story-first · Plain language</small>
        </button>
        <button
          type="button"
          class="mode-card-btn"
          class:selected={settings.learningMode === 'exam'}
          aria-pressed={settings.learningMode === 'exam'}
          onclick={() => {
            settings.setLearningMode('exam');
            playChime('tap');
          }}
        >
          <span>Exam Ready</span>
          <small>NCERT dates · Board Map · CUET</small>
        </button>
      </div>
    </div>

    {#if recommendedNext}
      <div class="recommended-card">
        <div class="recommended-copy">
          <span class="brass-badge">
            {recommendedNext.isReview ? 'Review Any Chapter' : 'Recommended Next Lesson'} ·
            Class {recommendedNext.unit.grade} · {recommendedNext.unit.chapterNumber}
          </span>
          <h2>
            {recommendedNext.unit.title}: {recommendedNext.lesson.title}
          </h2>
          <p>
            {recommendedNext.lesson.subtitle} · ~{recommendedNext.lesson.durationMin} min
            ({recommendedNext.lesson.lessonKind === 'synthesis'
              ? 'Chapter Synthesis Lab'
              : 'Concept Lesson'})
          </p>
        </div>

        <a
          class="btn-primary recommended-cta"
          href={routeHref({
            name: 'lesson',
            grade: recommendedNext.unit.grade,
            slug: recommendedNext.unit.slug,
            lessonIndex: recommendedNext.lessonIndex,
          })}
        >
          {totalLessonsDone > 0 ? 'Continue Reading →' : 'Start Lesson →'}
        </a>
      </div>
    {/if}

    <div class="hero-quick-links">
      <a
        class="btn-secondary"
        href={routeHref({
          name: 'lesson',
          grade: 6,
          slug: 'beginnings-of-indian-civilisation',
          lessonIndex: 0,
        })}
      >
        Flagship: Harappa Lesson 1
      </a>
      <a class="btn-secondary" href={routeHref({ name: 'board-map' })}>
        8-Point CBSE Board Map Trainer
      </a>
      <a class="btn-secondary" href={routeHref({ name: 'daily' })}>
        Daily Mystery
      </a>
    </div>
  </section>

  <!-- Class 8 Part 2 NCERT Edition Recall Advisory -->
  {#if underRevisionChapters.length > 0}
    <aside class="advisory-banner recall-banner" aria-label="NCERT Edition Recall Advisory">
      <h2>NCERT Edition Status Advisory — Class 8 Part 2 Under Revision</h2>
      <p>{t('advisories.underRevisionBanner', undefined, $i18n.dict)}</p>
      <ul class="recall-list">
        {#each underRevisionChapters as rev (rev.id)}
          <li>
            <strong>Class {rev.grade} ({rev.chapterNumber}): {rev.title}</strong>
            {#if rev.statusNote}
              — {rev.statusNote}
            {/if}
          </li>
        {/each}
      </ul>
    </aside>
  {/if}

  <!-- 3 Chronological Era Arcs · 9 Units (Zero Hard Locks) -->
  {#each arcs as arc, arcIdx (arc.id)}
    <section class="arc-section" aria-labelledby={`arc-heading-${arc.id}`}>
      <header class="arc-header">
        <div>
          <span class="brass-badge">{arc.eraSpan} · Era Arc {arcIdx + 1} of 3</span>
          <h2 id={`arc-heading-${arc.id}`}>{arc.title}</h2>
          <p class="arc-sub">{arc.subtitle}</p>
        </div>
      </header>

      <div class="arc-units">
        {#each arc.units as unit (unit.id)}
          {@const unitNodes = nodesByChapterId[unit.id] ?? []}
          {@const nodeStates = computeUnitNodeStates(unit, unitNodes, settings.learningMode)}
          {@const chapProg = progressByChapter[unit.id] ?? progressByChapter[unit.slug]}

          <UnitCard
            {unit}
            {nodeStates}
            competencies={competenciesByChapterId[unit.id] ?? []}
            score={chapProg?.score ?? 0}
            onJumpUnit={scrollToUnit}
          />
        {/each}
      </div>
    </section>
  {/each}

  <!-- Collapsible Full 46-Chapter NCERT Syllabus & Track Explorer -->
  <section class="folio-card syllabus-explorer" aria-labelledby="syllabus-explorer-heading">
    <div class="explorer-toggle-bar">
      <div>
        <span class="brass-badge">NCERT 2026–27 · Legacy 2025 · CUET 314</span>
        <h2 id="syllabus-explorer-heading">
          Full 46-Chapter NCERT Syllabus &amp; Track Explorer
        </h2>
        <p class="manifest-meta">
          Browse all {ncfManifest?.chapters.length ?? 46} chapters across NCF-SE 2026, Legacy CBSE 2025, and CUET 314.
        </p>
      </div>

      <button
        type="button"
        class="btn-secondary"
        aria-expanded={syllabusExpanded}
        aria-controls="syllabus-explorer-body"
        onclick={() => {
          syllabusExpanded = !syllabusExpanded;
          playChime('tap');
        }}
      >
        {syllabusExpanded ? 'Hide Syllabus Table ▲' : 'Explore All 46 Chapters ▼'}
      </button>
    </div>

    {#if syllabusExpanded}
      <div id="syllabus-explorer-body" class="explorer-body">
        <div class="section-head">
          {#if manifest}
            <p class="manifest-meta">
              {manifest.label} · Showing {filteredChapters.length} of {manifest.chapters.length} chapters
            </p>
          {/if}

          <div class="track-tabs" role="tablist" aria-label="Syllabus Track">
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'ncf_se_2026'}
              class="track-tab"
              class:selected={activeTrack === 'ncf_se_2026'}
              onclick={() => {
                activeTrack = 'ncf_se_2026';
              }}
            >
              {t('tracks.ncf_se_2026', undefined, $i18n.dict)} (46)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'legacy_cbse_2025'}
              class="track-tab"
              class:selected={activeTrack === 'legacy_cbse_2025'}
              onclick={() => {
                activeTrack = 'legacy_cbse_2025';
              }}
            >
              {t('tracks.legacy_cbse_2025', undefined, $i18n.dict)}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'cuet_314'}
              class="track-tab"
              class:selected={activeTrack === 'cuet_314'}
              onclick={() => {
                activeTrack = 'cuet_314';
              }}
            >
              CUET 314 / UPSC Mode
            </button>
          </div>
        </div>

        <div class="filter-bar">
          <div class="grade-pills" role="group" aria-label="Filter by Class">
            <button
              type="button"
              class="grade-pill"
              class:selected={selectedGrade === 'all'}
              onclick={() => {
                selectedGrade = 'all';
              }}
            >
              All Classes
            </button>
            {#each GRADES as grade (grade)}
              <button
                type="button"
                class="grade-pill"
                class:selected={selectedGrade === grade}
                onclick={() => {
                  selectedGrade = grade;
                }}
              >
                Class {grade}
              </button>
            {/each}
          </div>

          <div class="filter-inputs">
            <label class="search-label">
              <span class="sr-only">Search chapters</span>
              <input
                type="search"
                class="search-input"
                placeholder="Search title, competency (C-1.3), or exam tag..."
                bind:value={searchQuery}
              />
            </label>

            <label class="playable-toggle">
              <input type="checkbox" bind:checked={playableOnly} />
              <span>Interactive Chapters Only</span>
            </label>
          </div>
        </div>

        {#if loadingTrack}
          <p role="status" aria-live="polite">Loading syllabus manifest...</p>
        {:else if loadError}
          <div class="advisory-banner" role="alert"><p>{loadError}</p></div>
        {:else if filteredChapters.length === 0}
          <p>No chapters match the current filter. Clear the search query or select All Classes.</p>
        {:else}
          <div class="chapter-grid">
            {#each filteredChapters as chapter (chapter.id)}
              {@const progress = getProgressFor(chapter)}
              <article
                class="chapter-card folio-card"
                class:under-revision={chapter.edition_status === 'under_revision'}
              >
                <div class="card-top">
                  <span class="brass-badge">Class {chapter.grade} · {chapter.chapterNumber}</span>
                  {#if chapter.edition_status === 'under_revision'}
                    <span class="status-pill revision">
                      {t('status.under_revision', undefined, $i18n.dict)}
                    </span>
                  {:else if chapter.edition_status === 'archived'}
                    <span class="status-pill archived">
                      {t('status.archived', undefined, $i18n.dict)}
                    </span>
                  {:else if chapter.playable}
                    <span class="status-pill playable-pill">Interactive Chapter</span>
                  {/if}
                </div>

                <h3 class="chapter-title">{chapter.title}</h3>
                <p class="chapter-book">{chapter.book} — <em>{chapter.theme}</em></p>

                {#if chapter.statusNote}
                  <p class="status-note">{chapter.statusNote}</p>
                {/if}

                <div class="tag-row" aria-label="Competencies">
                  {#each chapter.competencies as comp (comp)}
                    <span class="code-chip">{comp}</span>
                  {/each}
                </div>

                {#if progress}
                  <div class="mastery-strip">
                    <span>Rank: <strong>{t(`ranks.${progress.rank}`, undefined, $i18n.dict)}</strong></span>
                    <span>{progress.score}% Mastery</span>
                  </div>
                {/if}

                <div class="card-actions">
                  {#if chapter.playable && chapter.slug}
                    <a
                      class="btn-primary"
                      href={routeHref({
                        name: 'lesson',
                        grade: chapter.grade,
                        slug: chapter.slug,
                        lessonIndex: 0,
                      })}
                    >
                      {progress ? 'Continue Chapter' : 'Open Lesson 1'}
                    </a>
                    <a
                      class="btn-secondary"
                      href={routeHref({ name: 'teacher', grade: chapter.grade, slug: chapter.slug })}
                    >
                      40-Min Teacher Kit
                    </a>
                  {:else}
                    <span class="planned-note">Syllabus Reference · Cartridge Pending</span>
                  {/if}
                </div>
              </article>
            {/each}
          </div>
        {/if}
      </div>
    {/if}
  </section>
</div>

<style>
  .home-page {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .hero-band {
    background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-folio) 100%);
    border-inline-start-width: 6px;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .hero-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }

  .hero-copy {
    flex: 1 1 320px;
  }

  .hero-title {
    margin: 0.45rem 0 0.25rem;
    font-size: clamp(1.5rem, 2.5vw, 2.15rem);
  }

  .hero-sub {
    margin: 0;
    color: var(--ink-secondary);
    font-weight: 600;
  }

  .mode-pill-summary {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .mode-card-btn {
    min-height: var(--touch-target);
    padding: 0.45rem 0.9rem;
    border-radius: var(--radius-md);
    border: 2px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    cursor: pointer;
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    font-weight: 700;
  }

  .mode-card-btn small {
    font-size: 0.72rem;
    font-weight: 500;
    opacity: 0.85;
  }

  .mode-card-btn.selected {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .mode-card-btn.selected {
    color: #0b0f14;
  }

  .recommended-card {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.95rem 1.1rem;
    border-radius: var(--radius-md);
    background-color: var(--bg-elevated);
    border: 2px solid var(--brand-indigo);
    box-shadow: var(--shadow-folio);
  }

  .recommended-copy {
    flex: 1 1 280px;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .recommended-copy h2 {
    margin: 0.15rem 0 0;
    font-size: 1.2rem;
  }

  .recommended-copy p {
    margin: 0;
    font-size: 0.9rem;
    color: var(--ink-secondary);
  }

  .recommended-cta {
    text-decoration: none;
    flex-shrink: 0;
  }

  .hero-quick-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
  }

  .hero-quick-links a {
    text-decoration: none;
  }

  .recall-banner h2 {
    font-size: 1.05rem;
  }

  .recall-list {
    margin: 0.45rem 0 0;
    padding-inline-start: 1.25rem;
    font-size: 0.9rem;
  }

  .arc-section {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }

  .arc-header {
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
  }

  .arc-header h2 {
    margin: 0.35rem 0 0.2rem;
    font-size: 1.35rem;
  }

  .arc-sub {
    margin: 0;
    color: var(--ink-secondary);
    font-size: 0.92rem;
  }

  .arc-units {
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
  }

  .syllabus-explorer {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .explorer-toggle-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.85rem;
  }

  .explorer-toggle-bar h2 {
    margin: 0.35rem 0 0.2rem;
    font-size: 1.25rem;
  }

  .explorer-body {
    border-top: 1px solid var(--border-manuscript);
    padding-top: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .manifest-meta {
    margin: 0;
    font-size: 0.88rem;
    color: var(--ink-muted);
  }

  .track-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .track-tab {
    min-height: var(--touch-target);
    padding-inline: 0.9rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-weight: 600;
    cursor: pointer;
  }

  .track-tab.selected {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .track-tab.selected {
    color: #0b0f14;
  }

  .filter-bar {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.75rem;
    background-color: var(--bg-folio);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
  }

  .grade-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .grade-pill {
    min-height: 36px;
    padding-inline: 0.75rem;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;
  }

  .grade-pill.selected {
    background-color: var(--accent-terracotta);
    color: #ffffff;
    border-color: var(--accent-terracotta-ink);
  }

  .filter-inputs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem;
  }

  .search-label {
    flex: 1 1 240px;
  }

  .search-input {
    width: 100%;
    min-height: var(--touch-target);
    padding: 0.45rem 0.8rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-size: 0.92rem;
  }

  .playable-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-height: var(--touch-target);
    font-weight: 600;
    cursor: pointer;
  }

  .chapter-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(295px, 1fr));
    gap: 0.9rem;
  }

  .chapter-card {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .chapter-card.under-revision {
    border-inline-start-color: var(--accent-terracotta);
  }

  .card-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
  }

  .status-pill {
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.16rem 0.5rem;
    border-radius: var(--radius-sm);
  }

  .status-pill.playable-pill {
    background-color: var(--accent-emerald);
    color: #ffffff;
  }

  .status-pill.revision {
    background-color: var(--accent-terracotta);
    color: #ffffff;
  }

  .status-pill.archived {
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    color: var(--ink-secondary);
  }

  .chapter-title {
    font-size: 1.08rem;
    margin: 0;
  }

  .chapter-book {
    font-size: 0.85rem;
    color: var(--ink-muted);
    margin: 0;
  }

  .status-note {
    font-size: 0.83rem;
    background-color: var(--bg-folio);
    border-inline-start: 3px solid var(--accent-terracotta);
    padding: 0.4rem 0.6rem;
    margin: 0;
    border-radius: var(--radius-sm);
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .code-chip {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    padding: 0.14rem 0.4rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    color: var(--brand-indigo);
    font-weight: 600;
  }

  .mastery-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.4rem 0.6rem;
    background-color: var(--bg-folio);
    border-radius: var(--radius-sm);
    font-size: 0.84rem;
  }

  .card-actions {
    margin-top: auto;
    padding-top: 0.35rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    align-items: center;
  }

  .card-actions a {
    text-decoration: none;
  }

  .planned-note {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--ink-muted);
  }
</style>
