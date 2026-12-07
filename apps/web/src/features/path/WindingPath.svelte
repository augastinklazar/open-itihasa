<script lang="ts">
  import { navigate, routeHref } from '../../app/router';
  import {
    loadChapterMeta,
    loadSyllabus,
    loadUnitOverrides,
  } from '../../core/content/loader';
  import type {
    ChapterProgress,
    ContentAdvisory,
    GradeLevel,
    NodeProgress,
    PathUnit,
    ProfileStats,
    SyllabusChapter,
    SyllabusManifest,
    UnitOverrides,
  } from '../../core/content/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import {
    buildPathArcs,
    computeUnitNodeStates,
    type PathArc,
  } from '../../core/progression/pathBuilder';
  import { settings } from '../../core/settings.svelte';
  import {
    getAllNodeProgress,
    getAllProgress,
    getProfileStats,
  } from '../../core/storage/db';
  import UnitBanner from './UnitBanner.svelte';

  type TrackTab = 'ncf_se_2026' | 'legacy_cbse_2025' | 'cuet_314';

  const TRACK_FILE_MAP: Record<TrackTab, 'ncert-2026-27' | 'ncert-legacy' | 'cuet-314'> = {
    ncf_se_2026: 'ncert-2026-27',
    legacy_cbse_2025: 'ncert-legacy',
    cuet_314: 'cuet-314',
  };

  const GRADES: readonly GradeLevel[] = [6, 7, 8, 9, 10, 11, 12];
  const NODE_STAGGER_X = [0, 62, 16, -62, 0] as const;
  const NODE_ICONS = ['🔥', '🔍', '🧭', '⚡', '👑'] as const;

  let activeTrack = $state<TrackTab>('ncf_se_2026');
  let selectedGrade = $state<GradeLevel | 'all'>('all');
  let playableOnly = $state(false);
  let searchQuery = $state('');
  let syllabusExpanded = $state(false);

  let manifest = $state<SyllabusManifest | null>(null);
  let ncfManifest = $state<SyllabusManifest | null>(null);
  let overridesByChapterId = $state<Record<string, UnitOverrides>>({});
  let advisoriesByChapterId = $state<Record<string, ContentAdvisory>>({});

  let nodeProgressRows = $state<NodeProgress[]>([]);
  let progressByChapter = $state<Record<string, ChapterProgress>>({});
  let profileStats = $state<ProfileStats | null>(null);
  let loadingTrack = $state(true);
  let loadError = $state<string | null>(null);

  // Load canonical 2026 syllabus + unit overrides + advisories once on mount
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
        })),
      ),
    ])
      .then(([loadedNcf, unitExtras]) => {
        if (cancelled) return;
        ncfManifest = loadedNcf;
        const ovMap: Record<string, UnitOverrides> = {};
        const advMap: Record<string, ContentAdvisory> = {};
        for (const item of unitExtras) {
          if (item.overrides) ovMap[item.id] = item.overrides;
          if (item.meta?.content_advisory) advMap[item.id] = item.meta.content_advisory;
        }
        overridesByChapterId = ovMap;
        advisoriesByChapterId = advMap;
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

  // Load profile node progress, chapter mastery, and XP stats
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

  const continueTarget = $derived.by(() => {
    for (const arc of arcs) {
      for (const unit of arc.units) {
        const unitNodes = nodesByChapterId[unit.id] ?? [];
        const states = computeUnitNodeStates(unit, unitNodes, settings.lensMode);
        const current = states.find((s) => s.status === 'current');
        if (current) {
          return {
            unit,
            nodeIndex: current.index,
            nodeTitle: unit.nodes[current.index].title,
          };
        }
      }
    }
    const fallbackUnit = arcs[0]?.units[0];
    return fallbackUnit
      ? {
          unit: fallbackUnit,
          nodeIndex: 0 as const,
          nodeTitle: fallbackUnit.nodes[0].title,
        }
      : null;
  });

  const totalNodesDone = $derived(nodeProgressRows.filter((n) => n.completed).length);
  const totalPathNodes = $derived(arcs.reduce((sum, a) => sum + a.units.length * 5, 0));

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

  function buildCurvePath(nodeCount: number): string {
    if (nodeCount < 2) return '';
    const centerX = 160;
    const stepY = 104;
    const startY = 44;
    const pts = Array.from({ length: nodeCount }, (_, idx) => ({
      x: centerX + (NODE_STAGGER_X[idx] ?? 0),
      y: startY + idx * stepY,
    }));

    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midY = (p0.y + p1.y) / 2;
      d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
    }
    return d;
  }

  function scrollToUnit(chapterId: string) {
    const el = document.getElementById(`unit-${chapterId}`);
    if (el) {
      el.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function openNode(unit: PathUnit, nodeIndex: number) {
    playChime('tap');
    navigate({ name: 'lesson', grade: unit.grade, slug: unit.slug, nodeIndex });
  }
</script>

<div class="container-lab path-page">
  <!-- Hero Header + Dual-Lens Toggle + Continue Chronicle CTA -->
  <section class="hero-band folio-card" aria-labelledby="chronicle-hero-title">
    <div class="hero-top">
      <div class="hero-copy">
        <span class="brass-badge">NCF-SE 2026–27 · 3 Chronological Arcs · 45 Interactive Nodes</span>
        <h1 id="chronicle-hero-title" class="hero-title">
          {t('path.title', undefined, $i18n.dict)}
        </h1>
        <p class="hero-sub">
          {t('path.subtitle', undefined, $i18n.dict)} — {totalNodesDone}/{totalPathNodes} nodes mastered
          · {profileStats?.xp ?? 0} XP · {profileStats?.streakDays ?? 0}-day streak.
        </p>
      </div>

      <div class="lens-switcher" role="group" aria-label="Learning Lens">
        <button
          type="button"
          class="lens-btn"
          class:selected={settings.lensMode === 'explorer'}
          aria-pressed={settings.lensMode === 'explorer'}
          onclick={() => {
            settings.setLensMode('explorer');
            playChime('tap');
          }}
        >
          <span>Explorer Lens</span>
          <small>Story-first · Progressive</small>
        </button>
        <button
          type="button"
          class="lens-btn"
          class:selected={settings.lensMode === 'exam'}
          aria-pressed={settings.lensMode === 'exam'}
          onclick={() => {
            settings.setLensMode('exam');
            playChime('tap');
          }}
        >
          <span>Exam Ready</span>
          <small>NCERT / CUET · All Unlocked</small>
        </button>
      </div>
    </div>

    <div class="hero-cta-row">
      {#if continueTarget}
        <a
          class="btn-primary continue-cta"
          href={routeHref({
            name: 'lesson',
            grade: continueTarget.unit.grade,
            slug: continueTarget.unit.slug,
            nodeIndex: continueTarget.nodeIndex,
          })}
        >
          Continue Chronicle: {continueTarget.unit.title} ({continueTarget.nodeTitle}) →
        </a>
      {/if}

      <a class="btn-secondary" href={routeHref({ name: 'board-map' })}>
        8-Point CBSE Board Map
      </a>
      <a class="btn-secondary" href={routeHref({ name: 'daily' })}>
        Itihasa Daily Mystery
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

  <!-- 3 Chronological Era Arcs & Winding S-Curve Paths -->
  {#each arcs as arc, arcIdx (arc.id)}
    <section class="arc-section" aria-labelledby={`arc-heading-${arc.id}`}>
      <div class="arc-header">
        <div>
          <span class="brass-badge">{arc.eraSpan} · Era Arc {arcIdx + 1} of 3</span>
          <h2 id={`arc-heading-${arc.id}`}>{arc.title}</h2>
          <p class="arc-sub">{arc.subtitle}</p>
        </div>
      </div>

      <div class="arc-units">
        {#each arc.units as unit (unit.id)}
          {@const unitNodes = nodesByChapterId[unit.id] ?? []}
          {@const nodeStates = computeUnitNodeStates(unit, unitNodes, settings.lensMode)}
          {@const completedCount = nodeStates.filter((n) => n.status === 'completed').length}
          {@const chapProg = progressByChapter[unit.id] ?? progressByChapter[unit.slug]}

          <div class="unit-block">
            <UnitBanner
              {unit}
              competencies={competenciesByChapterId[unit.id] ?? []}
              completedNodes={completedCount}
              score={chapProg?.score ?? 0}
              onJumpUnit={scrollToUnit}
            />

            <div class="winding-path" aria-label={`${unit.title} 5-node chronicle path`}>
              <div class="s-curve-stage">
                <svg
                  class="s-curve-svg"
                  viewBox="0 0 320 500"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={buildCurvePath(unit.nodes.length)}
                    fill="none"
                    stroke="var(--border-manuscript)"
                    stroke-width="6"
                    stroke-linecap="round"
                    stroke-dasharray="10 8"
                  />
                </svg>

                <ol class="path-track">
                  {#each unit.nodes as node, idx (node.index)}
                    {@const state = nodeStates[idx]}
                    {@const offsetX = NODE_STAGGER_X[idx] ?? 0}
                    <li
                      class="path-node-row"
                      style:--node-offset={`${offsetX}px`}
                    >
                      <button
                        type="button"
                        class="path-node-ring"
                        class:is-completed={state.status === 'completed'}
                        class:is-current={state.status === 'current'}
                        class:is-available={state.status === 'available'}
                        class:is-locked={state.status === 'locked'}
                        onclick={() => openNode(unit, node.index)}
                        aria-label={`${unit.title}, ${node.title}, ${state.status === 'locked' ? 'Jump ahead available' : state.status}`}
                        title={state.status === 'locked'
                          ? `${node.title} (Jump ahead)`
                          : `${node.title} — ${node.pedagogicalGoal}`}
                      >
                        <span class="node-icon" aria-hidden="true">
                          {#if state.status === 'completed'}
                            ✓
                          {:else}
                            {NODE_ICONS[idx]}
                          {/if}
                        </span>
                        {#if state.status === 'completed' && state.bestAccuracy > 0}
                          <span class="node-acc-pill">{state.bestAccuracy}%</span>
                        {:else if state.status === 'current'}
                          <span class="node-start-pill">PLAY</span>
                        {/if}
                      </button>

                      <div class="node-caption">
                        <strong>{node.title}</strong>
                        <span>{node.subtitle} · ~{node.durationMin}m</span>
                      </div>
                    </li>
                  {/each}
                </ol>
              </div>
            </div>
          </div>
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
              <span>Playable Labs Only</span>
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
                    <span class="status-pill playable-pill">Interactive Lab</span>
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
                        nodeIndex: 0,
                      })}
                    >
                      {progress ? 'Resume Path' : 'Start Node 1'}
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
  .path-page {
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

  .lens-switcher {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .lens-btn {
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

  .lens-btn small {
    font-size: 0.72rem;
    font-weight: 500;
    opacity: 0.85;
  }

  .lens-btn.selected {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .lens-btn.selected {
    color: #0b0f14;
  }

  .hero-cta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
  }

  .hero-cta-row a {
    text-decoration: none;
  }

  .continue-cta {
    font-size: 1rem;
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
    gap: 1.5rem;
  }

  .unit-block {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .s-curve-stage {
    position: relative;
    width: min(420px, 100%);
    min-height: 500px;
    display: flex;
    justify-content: center;
  }

  .s-curve-svg {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 320px;
    height: 500px;
    pointer-events: none;
  }

  .path-track {
    position: relative;
    z-index: 1;
    list-style: none;
    margin: 0;
    padding: 0.7rem 0 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.75rem;
    width: 100%;
  }

  .path-node-row {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3rem;
    transform: translateX(var(--node-offset, 0px));
  }

  .node-icon {
    font-size: 1.45rem;
    line-height: 1;
  }

  .node-acc-pill,
  .node-start-pill {
    position: absolute;
    bottom: -9px;
    padding: 0.08rem 0.42rem;
    border-radius: 999px;
    font-size: 0.68rem;
    font-weight: 800;
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    border: 1px solid var(--border-brass);
  }

  .node-start-pill {
    background-color: var(--accent-terracotta);
    color: #ffffff;
    border-color: var(--accent-terracotta-ink);
  }

  .node-caption {
    text-align: center;
    background-color: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.25rem 0.6rem;
    max-width: 240px;
  }

  .node-caption strong {
    display: block;
    font-size: 0.84rem;
    color: var(--ink-primary);
  }

  .node-caption span {
    display: block;
    font-size: 0.74rem;
    color: var(--ink-muted);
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
