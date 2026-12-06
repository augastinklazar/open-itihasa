<script lang="ts">
  import { getAllProgress } from '../lib/db';
  import { i18n, t } from '../lib/i18n';
  import { loadSyllabus } from '../lib/contentLoader';
  import { routeHref } from '../lib/router';
  import { settings } from '../lib/settings.svelte';
  import type {
    ChapterProgress,
    GradeLevel,
    SyllabusChapter,
    SyllabusManifest,
  } from '../lib/types';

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

  let manifest = $state<SyllabusManifest | null>(null);
  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let progressByChapter = $state<Record<string, ChapterProgress>>({});

  $effect(() => {
    const trackKey = TRACK_FILE_MAP[activeTrack];
    let cancelled = false;
    loading = true;
    loadError = null;
    void loadSyllabus(trackKey)
      .then((data) => {
        if (!cancelled) {
          manifest = data;
          loading = false;
        }
      })
      .catch((err) => {
        if (!cancelled) {
          loadError = err instanceof Error ? err.message : 'Failed to load syllabus manifest.';
          loading = false;
        }
      });
    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    const profileId = settings.activeProfileId;
    let cancelled = false;
    void getAllProgress(profileId).then((rows) => {
      if (cancelled) return;
      const map: Record<string, ChapterProgress> = {};
      for (const row of rows) {
        map[row.chapterId] = row;
        map[row.slug] = row;
      }
      progressByChapter = map;
    });
    return () => {
      cancelled = true;
    };
  });

  const underRevisionChapters = $derived(
    (manifest?.chapters ?? []).filter((ch) => ch.edition_status === 'under_revision'),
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
</script>

<div class="container-lab hub-layout">
  <section class="hero-band folio-card" aria-labelledby="hero-heading">
    <div class="hero-header">
      <span class="brass-badge">NCF-SE 2026–27 · Classes 6–12 · Zero PII</span>
      <h1 id="hero-heading" class="hero-title">{t('app.name', undefined, $i18n.dict)} — {t('app.subtitle', undefined, $i18n.dict)}</h1>
      <p class="hero-tagline">{t('app.tagline', undefined, $i18n.dict)}</p>
    </div>

    <div class="wedge-grid" aria-label="Flagship Interactive Labs">
      <article class="wedge-card">
        <span class="wedge-kicker">Class 6 · Theme B Ch. 6</span>
        <h2>Harappan Civilisation Lab</h2>
        <p>Inspect steatite seals, Dholavira rainwater engineering, and Lothal tidal docks.</p>
        <a
          class="btn-primary"
          href={routeHref({ name: 'chapter', grade: 6, slug: 'beginnings-of-indian-civilisation' })}
        >
          Launch Harappa Lab
        </a>
      </article>

      <article class="wedge-card">
        <span class="wedge-kicker">Class 10 · 2-Mark Board Wedge</span>
        <h2>8-Point CBSE Board Map Trainer</h2>
        <p>Master INC sessions, Satyagraha sites, Jallianwala Bagh, and Dandi on the SoI-verified map.</p>
        <div class="wedge-actions">
          <a class="btn-primary" href={routeHref({ name: 'board-map' })}>
            Start Board Map Drill
          </a>
          <a
            class="btn-secondary"
            href={routeHref({ name: 'chapter', grade: 10, slug: 'nationalism-in-india' })}
          >
            Full Chapter
          </a>
        </div>
      </article>

      <article class="wedge-card">
        <span class="wedge-kicker">Class 12 · CUET 314 & UPSC</span>
        <h2>Bricks, Beads &amp; Bones</h2>
        <p>Stratigraphy, standardized chert weights, and Magan–Meluhha maritime exchange.</p>
        <a
          class="btn-primary"
          href={routeHref({ name: 'chapter', grade: 12, slug: 'bricks-beads-and-bones' })}
        >
          Launch Theme 1
        </a>
      </article>

      <article class="wedge-card daily-wedge">
        <span class="wedge-kicker">Daily Retrieval · 3-Min Ritual</span>
        <h2>{t('daily.title', undefined, $i18n.dict)}</h2>
        <p>Identify one archival plate by region and era, plus 3 spaced-repetition flashcards.</p>
        <a class="btn-secondary" href={routeHref({ name: 'daily' })}>
          Play Today's Puzzle
        </a>
      </article>
    </div>
  </section>

  {#if underRevisionChapters.length > 0}
    <aside class="advisory-banner recall-banner" aria-label="NCERT Edition Recall Advisory">
      <h2>NCERT Edition Status Advisory — Class 8 Part 2 Under Revision</h2>
      <p>
        {t('advisories.underRevisionBanner', undefined, $i18n.dict)}
      </p>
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

  <section class="syllabus-section" aria-labelledby="syllabus-heading">
    <div class="section-head">
      <div>
        <h2 id="syllabus-heading">Curriculum Navigator</h2>
        {#if manifest}
          <p class="manifest-meta">
            {manifest.label} · Showing {filteredChapters.length} of {manifest.chapters.length} chapters
          </p>
        {/if}
      </div>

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

    <div class="filter-bar folio-card">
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

    {#if loading}
      <div class="folio-card" role="status" aria-live="polite">
        <p>Loading syllabus manifest...</p>
      </div>
    {:else if loadError}
      <div class="advisory-banner" role="alert">
        <p>{loadError}</p>
      </div>
    {:else if filteredChapters.length === 0}
      <div class="folio-card">
        <p>No chapters match the current filter. Clear the search query or select All Classes.</p>
      </div>
    {:else}
      <div class="chapter-grid">
        {#each filteredChapters as chapter (chapter.id)}
          {@const progress = getProgressFor(chapter)}
          <article
            class="chapter-card folio-card"
            class:under-revision={chapter.edition_status === 'under_revision'}
            class:playable={chapter.playable}
          >
            <div class="card-top">
              <span class="brass-badge">Class {chapter.grade} · {chapter.chapterNumber}</span>
              {#if chapter.edition_status === 'under_revision'}
                <span class="status-pill revision">{t('status.under_revision', undefined, $i18n.dict)}</span>
              {:else if chapter.edition_status === 'archived'}
                <span class="status-pill archived">{t('status.archived', undefined, $i18n.dict)}</span>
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

            <div class="tag-row" aria-label="Learning Archetypes">
              {#each chapter.archetypes as arch (arch)}
                <span class="arch-chip">{t(`archetypes.${arch}`, undefined, $i18n.dict)}</span>
              {/each}
            </div>

            {#if progress}
              <div class="mastery-strip">
                <span class="rank-badge">
                  Rank: <strong>{t(`ranks.${progress.rank}`, undefined, $i18n.dict)}</strong>
                </span>
                <span class="score-text">{progress.score}% Mastery</span>
              </div>
            {/if}

            <div class="card-actions">
              {#if chapter.playable && chapter.slug}
                <a
                  class="btn-primary"
                  href={routeHref({ name: 'chapter', grade: chapter.grade, slug: chapter.slug })}
                >
                  {progress
                    ? t('actions.continueChapter', undefined, $i18n.dict)
                    : t('actions.startChapter', undefined, $i18n.dict)}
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
  </section>
</div>

<style>
  .hub-layout {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .hero-band {
    background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-folio) 100%);
    border-inline-start-width: 6px;
  }

  .hero-header {
    margin-bottom: 1.25rem;
  }

  .hero-title {
    margin-top: 0.5rem;
    font-size: clamp(1.5rem, 2.5vw, 2.2rem);
  }

  .hero-tagline {
    color: var(--ink-secondary);
    max-width: 68ch;
    margin-bottom: 0;
  }

  .wedge-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 1rem;
  }

  .wedge-card {
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-md);
    padding: 1rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.65rem;
  }

  .wedge-card h2 {
    font-size: 1.1rem;
    margin: 0;
  }

  .wedge-card p {
    font-size: 0.9rem;
    color: var(--ink-secondary);
    margin: 0;
  }

  .wedge-kicker {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--accent-terracotta-ink);
  }

  .wedge-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .daily-wedge {
    border-color: var(--border-brass);
    background-color: var(--bg-folio);
  }

  .recall-banner h2 {
    font-size: 1.05rem;
  }

  .recall-list {
    margin: 0.5rem 0 0;
    padding-inline-start: 1.25rem;
    font-size: 0.9rem;
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.9rem;
  }

  .manifest-meta {
    margin: 0;
    font-size: 0.9rem;
    color: var(--ink-muted);
  }

  .track-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .track-tab {
    min-height: var(--touch-target);
    padding-inline: 0.95rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    font-weight: 600;
    cursor: pointer;
  }

  .track-tab.selected {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme="high-contrast"]) .track-tab.selected {
    color: #0b0f14;
  }

  .filter-bar {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    margin-bottom: 1.15rem;
  }

  .grade-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .grade-pill {
    min-height: 38px;
    padding-inline: 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    color: var(--ink-primary);
    font-size: 0.86rem;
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
    gap: 1rem;
  }

  .search-label {
    flex: 1 1 260px;
  }

  .search-input {
    width: 100%;
    min-height: var(--touch-target);
    padding: 0.5rem 0.85rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-size: 0.95rem;
  }

  .playable-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: var(--touch-target);
    font-weight: 600;
    cursor: pointer;
  }

  .chapter-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
    gap: 1rem;
  }

  .chapter-card {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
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
    font-size: 0.76rem;
    font-weight: 700;
    padding: 0.18rem 0.55rem;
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

  :global([data-theme="high-contrast"]) .status-pill.playable-pill {
    color: #0b0f14;
  }

  .chapter-title {
    font-size: 1.12rem;
    margin: 0;
  }

  .chapter-book {
    font-size: 0.86rem;
    color: var(--ink-muted);
    margin: 0;
  }

  .status-note {
    font-size: 0.84rem;
    background-color: var(--bg-folio);
    border-inline-start: 3px solid var(--accent-terracotta);
    padding: 0.45rem 0.65rem;
    margin: 0;
    border-radius: var(--radius-sm);
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .code-chip,
  .arch-chip {
    font-size: 0.75rem;
    padding: 0.15rem 0.45rem;
    border-radius: var(--radius-sm);
    font-weight: 600;
  }

  .code-chip {
    font-family: var(--font-mono);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    color: var(--brand-indigo);
  }

  .arch-chip {
    background-color: var(--bg-parchment);
    border: 1px solid var(--border-manuscript);
    color: var(--ink-secondary);
  }

  .mastery-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.45rem 0.65rem;
    background-color: var(--bg-folio);
    border-radius: var(--radius-sm);
    font-size: 0.86rem;
  }

  .card-actions {
    margin-top: auto;
    padding-top: 0.4rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .planned-note {
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--ink-muted);
  }
</style>
