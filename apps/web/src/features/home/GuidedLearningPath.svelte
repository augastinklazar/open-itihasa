<script lang="ts">
  import { tick } from 'svelte';
  import { routeHref } from '../../app/router';
  import {
    loadChaptersIndex,
    loadSyllabus,
    type PlayableUnitSummary,
  } from '../../core/curriculum/loader';
  import {
    buildPathArcs,
    computeUnitNodeStates,
    getRecommendedNextLesson,
    type PathArc,
  } from '../../core/curriculum/pathBuilder';
  import type {
    ArcId,
    ChapterProgress,
    GradeLevel,
    NodeProgress,
    ProfileStats,
    SyllabusChapter,
    SyllabusManifest,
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
  type HeroGoal = 'beginner' | 'board' | 'cuet';

  const TRACK_FILE_MAP: Record<TrackTab, 'ncert-2026-27' | 'ncert-legacy' | 'cuet-314'> = {
    ncf_se_2026: 'ncert-2026-27',
    legacy_cbse_2025: 'ncert-legacy',
    cuet_314: 'cuet-314',
  };

  const GOAL_OPTIONS: ReadonlyArray<{
    id: HeroGoal;
    label: string;
    detail: string;
    stageCaption: string;
    mode: 'beginner' | 'exam';
    track: TrackTab;
  }> = [
    {
      id: 'beginner',
      label: 'Curious Beginner',
      detail: 'Story-first · Plain English',
      stageCaption: 'Harappan Bull Seal & Monsoon Dhow Arc',
      mode: 'beginner',
      track: 'ncf_se_2026',
    },
    {
      id: 'board',
      label: 'CBSE Class 10 Board',
      detail: 'NCERT Dates · 8-Point Map',
      stageCaption: 'Sanchi Torana & Calibrated Meridian Rings',
      mode: 'exam',
      track: 'ncf_se_2026',
    },
    {
      id: 'cuet',
      label: 'CUET 314 / UPSC Pro',
      detail: 'Chronology · Primary Sources',
      stageCaption: 'Dandi Lantern & Concentric Astrolabe Timeline',
      mode: 'exam',
      track: 'cuet_314',
    },
  ];

  const SCRATCH_TO_PRO_STEPS = [
    {
      num: '01',
      title: '1. Live Illustrated Story',
      summary: 'Start with zero prior knowledge via animated dioramas and tap-to-translate terms.',
    },
    {
      num: '02',
      title: '2. Artifacts & SoI Maps',
      summary: 'Zoom archival museum plates and trace verified Survey of India trade corridors.',
    },
    {
      num: '03',
      title: '3. 2-Min Retention Games',
      summary: 'Lock facts in memory with 4-card retrieval challenges and SM-2 spaced repetition.',
    },
    {
      num: '04',
      title: '4. Board & CUET Mastery',
      summary: 'Switch seamlessly to Exam Ready notes, 8-point Board Maps, and synthesis labs.',
    },
  ] as const;

  const GRADES: readonly GradeLevel[] = [6, 7, 8, 9, 10, 11, 12];
  const ARC_FILTERS: ReadonlyArray<{ id: ArcId | 'all'; shortLabel: string }> = [
    { id: 'all', shortLabel: 'All Era Arcs (46)' },
    { id: 'ancient-roots', shortLabel: 'Arc I · Ancient Roots (19)' },
    { id: 'medieval-resilience', shortLabel: 'Arc II · Kingdoms & Bhakti (14)' },
    { id: 'modern-swaraj', shortLabel: 'Arc III · Print & Swaraj (13)' },
  ];

  let activeGoal = $state<HeroGoal>(settings.learningMode === 'exam' ? 'board' : 'beginner');
  let activeTrack = $state<TrackTab>('ncf_se_2026');
  let pathGrade = $state<GradeLevel | 'all'>('all');
  let pathArc = $state<ArcId | 'all'>('all');
  let pathQuery = $state('');

  let selectedGrade = $state<GradeLevel | 'all'>('all');
  let playableOnly = $state(false);
  let searchQuery = $state('');
  let syllabusExpanded = $state(false);

  let manifest = $state<SyllabusManifest | null>(null);
  let ncfManifest = $state<SyllabusManifest | null>(null);
  let chaptersIndex = $state<PlayableUnitSummary[]>([]);

  let nodeProgressRows = $state<NodeProgress[]>([]);
  let progressByChapter = $state<Record<string, ChapterProgress>>({});
  let profileStats = $state<ProfileStats | null>(null);
  let loadingTrack = $state(false);
  let loadError = $state<string | null>(null);

  // Hydrate all 46 chapters in exactly 2 cached JSON requests (zero 138-fetch storm)
  $effect(() => {
    let cancelled = false;
    void Promise.all([loadSyllabus('ncert-2026-27'), loadChaptersIndex()])
      .then(([loadedNcf, loadedIndex]) => {
        if (cancelled) return;
        ncfManifest = loadedNcf;
        chaptersIndex = loadedIndex;
        if (activeTrack === 'ncf_se_2026') {
          manifest = loadedNcf;
        }
      })
      .catch(() => {
        // Fallback path units remain usable from canonical pathBuilder specs.
      });

    return () => {
      cancelled = true;
    };
  });

  // Load selected syllabus track for the collapsible Track Explorer (reuses ncfManifest when active)
  $effect(() => {
    const trackKey = TRACK_FILE_MAP[activeTrack];
    if (trackKey === 'ncert-2026-27') {
      if (ncfManifest) {
        manifest = ncfManifest;
        loadingTrack = false;
        loadError = null;
      }
      return;
    }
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
      chaptersIndex,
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

  const filteredArcs = $derived.by(() => {
    const q = pathQuery.trim().toLowerCase();
    return arcs
      .filter((arc) => pathArc === 'all' || arc.id === pathArc)
      .map((arc) => ({
        ...arc,
        units: arc.units.filter((unit) => {
          if (pathGrade !== 'all' && unit.grade !== pathGrade) return false;
          if (!q) return true;
          const comps = competenciesByChapterId[unit.id] ?? [];
          const haystack = [
            unit.title,
            unit.subtitle ?? '',
            unit.era,
            unit.region ?? '',
            String(unit.chapterNumber),
            `class ${unit.grade}`,
            ...comps,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        }),
      }))
      .filter((arc) => arc.units.length > 0);
  });

  const totalPathChapters = $derived(arcs.reduce((sum, a) => sum + a.units.length, 0));
  const visiblePathChapters = $derived(
    filteredArcs.reduce((sum, a) => sum + a.units.length, 0),
  );

  const recommendedNext = $derived(getRecommendedNextLesson(arcs, nodeProgressRows));

  const totalLessonsDone = $derived(nodeProgressRows.filter((n) => n.completed).length);
  const totalPathLessons = $derived(
    arcs.reduce((sum, a) => sum + a.units.reduce((uSum, u) => uSum + u.nodes.length, 0), 0),
  );

  const underRevisionChapters = $derived(
    (ncfManifest?.chapters ?? manifest?.chapters ?? []).filter(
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

  $effect(() => {
    const mode = settings.learningMode;
    if (mode === 'beginner' && activeGoal !== 'beginner') {
      activeGoal = 'beginner';
    } else if (mode === 'exam' && activeGoal === 'beginner') {
      activeGoal = 'board';
    }
  });

  const activeGoalOption = $derived(
    GOAL_OPTIONS.find((g) => g.id === activeGoal) ?? GOAL_OPTIONS[0],
  );

  function selectGoal(option: (typeof GOAL_OPTIONS)[number]) {
    activeGoal = option.id;
    settings.setLearningMode(option.mode);
    activeTrack = option.track;
    playChime('tap');
  }

  function getProgressFor(ch: SyllabusChapter): ChapterProgress | undefined {
    return progressByChapter[ch.id] ?? (ch.slug ? progressByChapter[ch.slug] : undefined);
  }

  function resetPathFilters() {
    pathGrade = 'all';
    pathArc = 'all';
    pathQuery = '';
  }

  async function scrollToUnit(chapterId: string) {
    const existing = document.getElementById(`unit-${chapterId}`);
    if (existing) {
      existing.scrollIntoView({
        behavior: settings.reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      return;
    }
    resetPathFilters();
    await tick();
    const el = document.getElementById(`unit-${chapterId}`);
    if (el) {
      el.scrollIntoView({
        behavior: settings.reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }
</script>

<div class="container-lab home-page">
  <!-- Asymmetric Split Editorial Hero + Living Diorama Stage -->
  <section class="hero-band folio-card museum-frame-ticks" aria-labelledby="textbook-hero-title">
    <div class="hero-split">
      <div class="hero-editorial-col">
        <div class="hero-eyebrow-row">
          <span class="eyebrow-tag">{t('home.heroEyebrow', undefined, $i18n.dict)}</span>
          <span class="hero-open-note tabular-nums">
            {t(
              'home.zeroHardLocks',
              { lessons: totalPathLessons, chapters: totalPathChapters },
              $i18n.dict,
            )}
          </span>
        </div>

        <h1 id="textbook-hero-title" class="hero-title">
          {#if settings.language === 'en'}
            Experience History as a <em class="hero-emphasis">Living Story</em>
          {:else}
            {t('home.title', undefined, $i18n.dict)}
          {/if}
        </h1>

        <p class="hero-pitch">
          Start from zero prior knowledge with illustrated scenes, museum artifacts, and 2-minute
          recall games that scale cleanly into Board &amp; CUET mastery across Classes 6–12.
        </p>

        <!-- Goal Selector Pills synced with HeroDiorama & LearningMode -->
        <div class="goal-selector" role="group" aria-label="Choose your learning goal">
          {#each GOAL_OPTIONS as option (option.id)}
            <button
              type="button"
              class="goal-pill"
              class:selected={activeGoal === option.id}
              aria-pressed={activeGoal === option.id}
              onclick={() => selectGoal(option)}
            >
              <span class="goal-pill-title">{option.label}</span>
              <small class="goal-pill-sub">{option.detail}</small>
            </button>
          {/each}
        </div>

        <!-- Primary Start-from-Scratch + Continue Story Actions -->
        <div class="hero-cta-row">
          <a
            class="btn-primary hero-primary-cta"
            href={routeHref({
              name: 'lesson',
              grade: 6,
              slug: 'beginnings-of-indian-civilisation',
              lessonIndex: 0,
            })}
            onclick={() => playChime('tap')}
          >
            {t('home.startFromScratch', undefined, $i18n.dict)} →
          </a>

          {#if recommendedNext}
            <a
              class="btn-secondary hero-resume-cta"
              href={routeHref({
                name: 'lesson',
                grade: recommendedNext.unit.grade,
                slug: recommendedNext.unit.slug,
                lessonIndex: recommendedNext.lessonIndex,
              })}
              onclick={() => playChime('tap')}
            >
              {recommendedNext.isReview ? 'Review Story' : 'Continue Story'} · Class {recommendedNext.unit.grade}
            </a>
          {/if}
        </div>

        <div class="hero-quick-row">
          <a class="quick-pill" href={routeHref({ name: 'board-map' })}>
            8-Point Board Map
          </a>
          <a class="quick-pill" href={routeHref({ name: 'daily' })}>
            5-Clue Daily Mystery
          </a>
          <span class="hero-telemetry tabular-nums" role="group" aria-label="Progress summary">
            {totalLessonsDone}/{totalPathLessons} completed · {profileStats?.xp ?? 0} XP · {profileStats?.streakDays ?? 0}d streak
          </span>
        </div>

        {#if recommendedNext}
          <div class="recommended-strip">
            <span class="rec-kicker">
              {recommendedNext.isReview ? 'Review Pick' : 'Next Up'}:
            </span>
            <span class="rec-title">
              {recommendedNext.unit.title} — {recommendedNext.lesson.title}
            </span>
            <span class="rec-meta tabular-nums">
              ~{recommendedNext.lesson.durationMin} min ·
              {recommendedNext.lesson.lessonKind === 'synthesis'
                ? 'Synthesis Lab'
                : 'Concept Lesson'}
            </span>
          </div>
        {/if}
      </div>

      <!-- Right Column: Museum Glass-Framed HeroDiorama -->
      <div class="hero-stage-col">
        <div class="diorama-glass-frame museum-frame-ticks">
          <div class="diorama-frame-bar">
            <span class="diorama-mono-label">ARCHIVAL DIORAMA · {activeGoalOption.label.toUpperCase()}</span>
            <span class="diorama-mode-chip">
              {settings.learningMode === 'exam' ? 'Exam Ready' : 'Beginner'}
            </span>
          </div>

          <div class="diorama-viewport">
            {#await import('../../textbook/scenes/HeroDiorama.svelte')}
              <div class="diorama-placeholder" role="status" aria-live="polite">
                <span>Preparing living archival diorama…</span>
              </div>
            {:then mod}
              {@const HeroDiorama = mod.default}
              <HeroDiorama {activeGoal} />
            {:catch}
              <div class="diorama-placeholder">
                <span>Archival Astrolabe · 2600 BCE — 1950 CE</span>
              </div>
            {/await}
          </div>

          <p class="diorama-caption">{activeGoalOption.stageCaption}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Visual 4-Step "Scratch -> Pro" Mastery Strip -->
  <section class="mastery-strip-section" aria-label="Scratch to Pro Learning Loop">
    <ol class="mastery-strip-grid">
      {#each SCRATCH_TO_PRO_STEPS as step, idx (step.num)}
        <li
          class="folio-card step-card reveal-up"
          style={`--stagger-index: ${idx}`}
        >
          <span class="step-num tabular-nums">{step.num}</span>
          <h2 class="step-title">{step.title}</h2>
          <p class="step-summary">{step.summary}</p>
        </li>
      {/each}
    </ol>
  </section>

  <!-- Class 8 Part 2 NCERT Edition Recall Advisory -->
  {#if underRevisionChapters.length > 0}
    <aside class="advisory-banner recall-banner" aria-label="NCERT Edition Recall Advisory">
      <h2>{t('advisories.underRevisionTitle', undefined, $i18n.dict)}</h2>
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

  <!-- 46-Chapter Guided Learning Path Filter Bar (Grade, Era Arc, Search) -->
  <section class="folio-card path-filter-bar" aria-label="Filter 46-chapter learning path">
    <div class="path-filter-head">
      <div>
        <span class="brass-badge">{t('home.playableUnitsBadge', undefined, $i18n.dict)}</span>
        <h2 class="path-filter-title">{t('home.guidedPathHeading', undefined, $i18n.dict)}</h2>
      </div>
      <span class="manifest-meta tabular-nums">
        {t(
          'home.chaptersShown',
          { shown: visiblePathChapters, total: totalPathChapters },
          $i18n.dict,
        )}
      </span>
    </div>

    <div class="path-filter-controls">
      <div class="grade-pills" role="group" aria-label={t('home.filterByEra', undefined, $i18n.dict)}>
        {#each ARC_FILTERS as af (af.id)}
          <button
            type="button"
            class="grade-pill arc-pill"
            class:selected={pathArc === af.id}
            aria-pressed={pathArc === af.id}
            onclick={() => {
              pathArc = af.id;
              playChime('tap');
            }}
          >
            {af.shortLabel}
          </button>
        {/each}
      </div>

      <div class="grade-pills" role="group" aria-label={t('home.filterByClass', undefined, $i18n.dict)}>
        <button
          type="button"
          class="grade-pill"
          class:selected={pathGrade === 'all'}
          aria-pressed={pathGrade === 'all'}
          onclick={() => {
            pathGrade = 'all';
            playChime('tap');
          }}
        >
          {t('home.allClasses', undefined, $i18n.dict)}
        </button>
        {#each GRADES as grade (grade)}
          <button
            type="button"
            class="grade-pill"
            class:selected={pathGrade === grade}
            aria-pressed={pathGrade === grade}
            onclick={() => {
              pathGrade = grade;
              playChime('tap');
            }}
          >
            Class {grade}
          </button>
        {/each}
      </div>

      <div class="filter-inputs">
        <label class="search-label">
          <span class="sr-only">Filter 46 chapters</span>
          <input
            type="search"
            class="search-input"
            placeholder={t('home.searchPlaceholder', undefined, $i18n.dict)}
            bind:value={pathQuery}
          />
        </label>

        {#if pathGrade !== 'all' || pathArc !== 'all' || pathQuery.trim().length > 0}
          <button type="button" class="btn-secondary" onclick={resetPathFilters}>
            Reset Filters
          </button>
        {/if}
      </div>
    </div>
  </section>

  <!-- 3 Chronological Era Arcs · 46 Playable Units (Zero Hard Locks) -->
  {#if filteredArcs.length === 0}
    <div class="folio-card empty-filter-card" role="status">
      <p>No chapters match your current Class, Era Arc, or search filter.</p>
      <button type="button" class="btn-secondary" onclick={resetPathFilters}>
        Show All 46 Chapters
      </button>
    </div>
  {:else}
    {#each filteredArcs as arc, arcIdx (arc.id)}
      <section class="arc-section" aria-labelledby={`arc-heading-${arc.id}`}>
        <header class="arc-header">
          <div class="arc-header-top">
            <div>
              <span class="brass-badge">{arc.eraSpan} · {arc.units.length} Chapters</span>
              <h2 id={`arc-heading-${arc.id}`}>{arc.title}</h2>
              <p class="arc-sub">{arc.subtitle}</p>
            </div>
            <span class="arc-index-num tabular-nums" aria-hidden="true">0{arcIdx + 1}</span>
          </div>
        </header>

        <div class="arc-units">
          {#each arc.units as unit, unitIdx (unit.id)}
            {@const unitNodes = nodesByChapterId[unit.id] ?? []}
            {@const nodeStates = computeUnitNodeStates(unit, unitNodes, settings.learningMode)}
            {@const chapProg = progressByChapter[unit.id] ?? progressByChapter[unit.slug]}

            <UnitCard
              {unit}
              {nodeStates}
              competencies={competenciesByChapterId[unit.id] ?? []}
              score={chapProg?.score ?? 0}
              staggerIndex={unitIdx}
              onJumpUnit={scrollToUnit}
            />
          {/each}
        </div>
      </section>
    {/each}
  {/if}

  <!-- Collapsible Full Syllabus & Exam Track Explorer (NCF-SE 2026 / Legacy 2025 / CUET 314) -->
  <section class="folio-card syllabus-explorer" aria-labelledby="syllabus-explorer-heading">
    <div class="explorer-toggle-bar">
      <div>
        <span class="brass-badge">NCERT 2026–27 · Legacy 2025 · CUET 314</span>
        <h2 id="syllabus-explorer-heading">
          Full 46-Chapter NCERT Syllabus &amp; Track Explorer
        </h2>
        <p class="manifest-meta">
          Compare {ncfManifest?.chapters.length ?? 46} NCF-SE 2026 chapters alongside Legacy CBSE 2025 and CUET UG 314 units.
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
        {syllabusExpanded ? 'Hide Syllabus Table ▲' : 'Compare Exam Tracks ▼'}
      </button>
    </div>

    {#if syllabusExpanded}
      <div id="syllabus-explorer-body" class="explorer-body">
        <div class="section-head">
          {#if manifest}
            <p class="manifest-meta tabular-nums">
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
          <div class="grade-pills" role="group" aria-label="Filter track by Class">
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

                <div class="tag-row" role="group" aria-label="Competencies">
                  {#each chapter.competencies as comp (comp)}
                    <span class="code-chip">{comp}</span>
                  {/each}
                </div>

                {#if progress}
                  <div class="mastery-strip">
                    <span>Rank: <strong>{t(`ranks.${progress.rank}`, undefined, $i18n.dict)}</strong></span>
                    <span class="tabular-nums">{progress.score}% Mastery</span>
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
                    <span class="planned-note">Syllabus Reference · Archived Edition</span>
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
    min-width: 0;
  }

  .hero-band {
    background: linear-gradient(138deg, var(--bg-card) 0%, var(--bg-folio) 100%);
    border-inline-start-width: 6px;
    padding: clamp(1.15rem, 2.4vw, 1.85rem);
    min-width: 0;
  }

  .hero-split {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
    gap: clamp(1.25rem, 3vw, 2.25rem);
    align-items: center;
    min-width: 0;
  }

  @media (max-width: 920px) {
    .hero-split {
      grid-template-columns: 1fr;
    }
  }

  .hero-editorial-col {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    min-width: 0;
  }

  .hero-eyebrow-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem;
  }

  .hero-open-note {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--ink-muted);
  }

  .hero-title {
    margin: 0;
    font-size: clamp(1.75rem, 3.1vw, 2.65rem);
    line-height: 1.08;
    letter-spacing: -0.025em;
  }

  .hero-emphasis {
    font-style: italic;
    font-weight: 600;
    color: var(--accent-terracotta-ink);
  }

  :global([data-theme='high-contrast']) .hero-emphasis {
    color: var(--accent-brass);
  }

  .hero-pitch {
    margin: 0;
    max-width: 56ch;
    color: var(--ink-secondary);
    font-size: 1rem;
    line-height: 1.6;
  }

  .goal-selector {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.5rem;
  }

  @media (max-width: 600px) {
    .goal-selector {
      grid-template-columns: 1fr;
    }
  }

  .goal-pill {
    min-height: var(--touch-target);
    padding: 0.52rem 0.75rem;
    border-radius: var(--radius-md);
    border: 1.5px solid var(--border-manuscript);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.12rem;
    text-align: start;
    transition: border-color var(--transition-fast), background-color var(--transition-fast),
      transform 240ms var(--ease-spring-spatial), box-shadow var(--transition-fast);
  }

  .goal-pill:hover {
    border-color: var(--border-brass);
    transform: translateY(-1px);
  }

  .goal-pill:active {
    transform: scale(0.97);
  }

  .goal-pill-title {
    font-size: 0.86rem;
    font-weight: 700;
    line-height: 1.25;
  }

  .goal-pill-sub {
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--ink-muted);
  }

  .goal-pill.selected {
    background-color: var(--brand-indigo);
    border-color: var(--brand-indigo-deep);
    color: #ffffff;
    box-shadow: 0 3px 0 var(--brand-indigo-deep);
  }

  .goal-pill.selected .goal-pill-sub {
    color: rgba(255, 255, 255, 0.88);
  }

  :global([data-theme='high-contrast']) .goal-pill.selected {
    color: #0b0f14;
  }

  :global([data-theme='high-contrast']) .goal-pill.selected .goal-pill-sub {
    color: #0b0f14;
  }

  .hero-cta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }

  .hero-primary-cta,
  .hero-resume-cta {
    text-decoration: none;
  }

  .hero-quick-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .quick-pill {
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    padding: 0.25rem 0.72rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--brand-indigo);
    font-size: 0.8rem;
    font-weight: 700;
    text-decoration: none;
    transition: border-color var(--transition-fast), transform 220ms var(--ease-spring-spatial);
  }

  .quick-pill:hover {
    border-color: var(--accent-terracotta);
    color: var(--accent-terracotta-ink);
    transform: translateY(-1px);
  }

  .quick-pill:active {
    transform: scale(0.97);
  }

  .hero-telemetry {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--ink-muted);
    margin-inline-start: auto;
  }

  @media (max-width: 600px) {
    .hero-telemetry {
      margin-inline-start: 0;
    }
  }

  .recommended-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    padding: 0.55rem 0.8rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
    border-inline-start: 3px solid var(--brand-indigo);
    font-size: 0.84rem;
  }

  .rec-kicker {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent-terracotta-ink);
  }

  .rec-title {
    font-weight: 700;
    color: var(--ink-primary);
  }

  .rec-meta {
    margin-inline-start: auto;
    font-size: 0.76rem;
    color: var(--ink-muted);
  }

  .hero-stage-col {
    min-width: 0;
    display: flex;
    justify-content: center;
  }

  .diorama-glass-frame {
    width: 100%;
    max-width: 540px;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    padding: 0.75rem;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-brass);
    background: rgba(255, 253, 248, 0.74);
    -webkit-backdrop-filter: blur(12px) saturate(1.1);
    backdrop-filter: blur(12px) saturate(1.1);
    box-shadow: var(--shadow-card), inset 0 0 0 1px var(--border-manuscript);
  }

  :global([data-theme='high-contrast']) .diorama-glass-frame {
    background: var(--bg-elevated);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    border-width: 2px;
  }

  .diorama-frame-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-inline: 0.25rem;
  }

  .diorama-mono-label {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--ink-muted);
  }

  .diorama-mode-chip {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.1rem 0.48rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-folio);
    color: var(--accent-brass-ink);
  }

  .diorama-viewport {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .diorama-placeholder {
    width: 100%;
    aspect-ratio: 520 / 380;
    border-radius: 12px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    display: grid;
    place-items: center;
    font-family: var(--font-mono);
    font-size: 0.82rem;
    color: var(--ink-muted);
    padding: 1rem;
    text-align: center;
  }

  .diorama-caption {
    margin: 0;
    padding-inline: 0.25rem;
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--ink-secondary);
    text-align: center;
  }

  .mastery-strip-section {
    min-width: 0;
  }

  .mastery-strip-grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.75rem;
  }

  @media (max-width: 960px) {
    .mastery-strip-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 540px) {
    .mastery-strip-grid {
      grid-template-columns: 1fr;
    }
  }

  .step-card {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.9rem 1rem;
    border-inline-start-width: 3px;
    transition: transform 280ms var(--ease-spring-spatial), border-color var(--transition-fast),
      box-shadow var(--transition-fast);
  }

  .step-card:hover {
    transform: translateY(-2px);
    border-color: var(--border-brass);
    box-shadow: var(--shadow-card);
  }

  .step-num {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--accent-terracotta-ink);
  }

  .step-title {
    margin: 0;
    font-size: 0.98rem;
    line-height: 1.25;
  }

  .step-summary {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.45;
    color: var(--ink-secondary);
  }

  .recall-banner h2 {
    font-size: 1.05rem;
  }

  .recall-list {
    margin: 0.45rem 0 0;
    padding-inline-start: 1.25rem;
    font-size: 0.9rem;
  }

  .path-filter-bar {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    min-width: 0;
  }

  .path-filter-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 0.65rem;
  }

  .path-filter-title {
    margin: 0.35rem 0 0;
    font-size: 1.32rem;
  }

  .path-filter-controls {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .empty-filter-card {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .empty-filter-card p {
    margin: 0;
  }

  .arc-section {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    min-width: 0;
  }

  .arc-header {
    padding: 0.85rem 1.05rem;
    border-radius: var(--radius-md);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-brass);
  }

  .arc-header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .arc-index-num {
    font-family: var(--font-serif);
    font-size: 2rem;
    font-weight: 700;
    line-height: 1;
    color: var(--accent-brass-ink);
    opacity: 1;
    flex-shrink: 0;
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
    min-width: 0;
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
    transition: background-color var(--transition-fast), border-color var(--transition-fast),
      transform 200ms var(--ease-spring-spatial);
  }

  .track-tab:active {
    transform: scale(0.97);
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
    transition: background-color var(--transition-fast), border-color var(--transition-fast),
      transform 200ms var(--ease-spring-spatial);
  }

  .grade-pill:hover {
    border-color: var(--border-brass);
  }

  .grade-pill:active {
    transform: scale(0.97);
  }

  .grade-pill.selected {
    background-color: var(--accent-terracotta);
    color: #ffffff;
    border-color: var(--accent-terracotta-ink);
  }

  .arc-pill.selected {
    background-color: var(--brand-indigo);
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .grade-pill.selected {
    color: #0b0f14;
  }

  .filter-inputs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem;
  }

  .search-label {
    flex: 1 1 240px;
    min-width: 0;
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
    grid-template-columns: repeat(auto-fill, minmax(min(285px, 100%), 1fr));
    gap: 0.9rem;
  }

  .chapter-card {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    min-width: 0;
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

  :global([data-theme='high-contrast']) .status-pill.playable-pill,
  :global([data-theme='high-contrast']) .status-pill.revision {
    color: #0b0f14;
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
