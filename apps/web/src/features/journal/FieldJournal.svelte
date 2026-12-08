<script lang="ts">
  import { routeHref } from '../../app/router';
  import {
    loadAllPlayableUnitsSummary,
    type PlayableUnitSummary,
  } from '../../core/curriculum/loader';
  import type {
    BigSixTag,
    ChapterProgress,
    JournalEntry,
    NodeProgress,
  } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { aggregateBigSixProfile, BIG_SIX_TAGS } from '../../core/progression/mastery';
  import { settings } from '../../core/settings.svelte';
  import {
    addJournalEntry,
    deleteJournalEntry,
    getAllNodeProgress,
    getAllProgress,
    listJournalEntries,
  } from '../../core/storage/db';

  let progressRows = $state<ChapterProgress[]>([]);
  let nodeRows = $state<NodeProgress[]>([]);
  let entries = $state<JournalEntry[]>([]);
  let unitsById = $state<Record<string, PlayableUnitSummary>>({});
  let loading = $state(true);

  let filterEra = $state<string>('all');
  let filterChapter = $state<string>('all');
  let filterType = $state<'all' | JournalEntry['entryType']>('all');
  let filterBigSix = $state<'all' | BigSixTag>('all');
  let highlightedTag = $state<BigSixTag | null>(null);

  let newChapterId = $state<string>('general-study');
  let newType = $state<JournalEntry['entryType']>('reflection');
  let newBigSix = $state<BigSixTag>('evidence');
  let newTitle = $state('');
  let newBody = $state('');

  // Smooth radar & bar entrance factor (0 -> 1)
  let animProgress = $state(1);
  let rafId: number | null = null;

  function tr(key: string, fallback: string, params?: Record<string, string | number>): string {
    const res = t(key, params, $i18n.dict);
    if (res !== key) return res;
    if (!params) return fallback;
    let out = fallback;
    for (const [k, v] of Object.entries(params)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
    return out;
  }

  function triggerRadarAnimation() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (settings.reducedMotion) {
      animProgress = 1;
      return;
    }
    animProgress = 0.08;
    const start = performance.now();
    const duration = 560;
    const step = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration);
      // Quintic ease-out
      const eased = 1 - Math.pow(1 - elapsed, 5);
      animProgress = eased;
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    };
    rafId = requestAnimationFrame(step);
  }

  async function refreshJournal(profileId: string) {
    loading = true;
    const [prog, nodes, list, units] = await Promise.all([
      getAllProgress(profileId),
      getAllNodeProgress(profileId),
      listJournalEntries(profileId),
      loadAllPlayableUnitsSummary().catch(() => [] as PlayableUnitSummary[]),
    ]);
    progressRows = prog;
    nodeRows = nodes;
    entries = list;
    const map: Record<string, PlayableUnitSummary> = {};
    for (const u of units) map[u.id] = u;
    unitsById = map;

    if (prog.length > 0 && newChapterId === 'general-study') {
      newChapterId = prog[0].chapterId;
    }
    loading = false;
    triggerRadarAnimation();
  }

  $effect(() => {
    void refreshJournal(settings.activeProfileId);
    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  });

  const bigSixProfile = $derived(aggregateBigSixProfile(progressRows));

  const radarVertices = $derived.by(() => {
    const cx = 130;
    const cy = 120;
    const maxR = 82;
    return BIG_SIX_TAGS.map((tag, idx) => {
      const angle = (Math.PI * 2 * idx) / BIG_SIX_TAGS.length - Math.PI / 2;
      const val = bigSixProfile[tag] ?? 0;
      const ratio = Math.max(0.08, (val / 100) * animProgress);
      const r = maxR * ratio;
      return {
        tag,
        val,
        x: Number((cx + r * Math.cos(angle)).toFixed(1)),
        y: Number((cy + r * Math.sin(angle)).toFixed(1)),
      };
    });
  });

  const radarPolygonPoints = $derived(
    radarVertices.map((v) => `${v.x},${v.y}`).join(' '),
  );

  const radarAxisPoints = BIG_SIX_TAGS.map((tag, idx) => {
    const cx = 130;
    const cy = 120;
    const maxR = 82;
    const angle = (Math.PI * 2 * idx) / BIG_SIX_TAGS.length - Math.PI / 2;
    return {
      tag,
      x2: cx + maxR * Math.cos(angle),
      y2: cy + maxR * Math.sin(angle),
      lx: cx + (maxR + 19) * Math.cos(angle),
      ly: cy + (maxR + 19) * Math.sin(angle),
    };
  });

  const chapterIdsInJournal = $derived.by(() => {
    const ids = new Set<string>();
    for (const p of progressRows) ids.add(p.chapterId);
    for (const e of entries) ids.add(e.chapterId);
    return [...ids];
  });

  const erasInJournal = $derived.by(() => {
    const eras = new Set<string>();
    for (const cid of chapterIdsInJournal) {
      const era = unitsById[cid]?.era;
      if (era) eras.add(era);
    }
    return [...eras];
  });

  const completedNodesByChapter = $derived.by(() => {
    const counts: Record<string, number> = {};
    for (const n of nodeRows) {
      if (n.completed) {
        counts[n.chapterId] = (counts[n.chapterId] ?? 0) + 1;
      }
    }
    return counts;
  });

  const filteredEntries = $derived(
    entries.filter((entry) => {
      if (filterChapter !== 'all' && entry.chapterId !== filterChapter) return false;
      if (filterType !== 'all' && entry.entryType !== filterType) return false;
      if (filterBigSix !== 'all' && entry.bigSixTag !== filterBigSix) return false;
      if (filterEra !== 'all') {
        const era = unitsById[entry.chapterId]?.era;
        if (era !== filterEra) return false;
      }
      return true;
    }),
  );

  function chapterLabel(cid: string): string {
    if (cid === 'general-study') return tr('journal.generalStudy', 'General Study');
    const unit = unitsById[cid];
    return unit ? `Class ${unit.grade} · ${unit.title}` : cid;
  }

  async function handleAddEntry(e: Event) {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    await addJournalEntry({
      profileId: settings.activeProfileId,
      chapterId: newChapterId || 'general-study',
      entryType: newType,
      title: newTitle.trim(),
      body: newBody.trim(),
      bigSixTag: newBigSix,
    });
    newTitle = '';
    newBody = '';
    playChime('discover');
    await refreshJournal(settings.activeProfileId);
  }

  async function handleDelete(id: number | undefined) {
    if (typeof id !== 'number') return;
    await deleteJournalEntry(id);
    await refreshJournal(settings.activeProfileId);
  }
</script>

<div class="container-lab journal-layout">
  <header class="folio-card journal-header">
    <div>
      <span class="brass-badge">{tr('journal.badge', 'Seixas Big Six Portfolio · Offline IndexedDB')}</span>
      <h1>{t('journal.title', undefined, $i18n.dict)}</h1>
      <p class="subtitle">{t('journal.subtitle', undefined, $i18n.dict)}</p>
    </div>

    <button
      type="button"
      class="btn-primary no-print"
      onclick={() => {
        window.print();
      }}
    >
      {tr('journal.printRevisionBtn', 'Print Revision Sheet')}
    </button>
  </header>

  <section class="folio-card printable-sheet" aria-labelledby="bigsix-heading">
    <div class="section-head-row">
      <h2 id="bigsix-heading">{tr('journal.bigSixHeading', 'Historical Thinking Profile (Seixas Big Six)')}</h2>
      {#if filterBigSix !== 'all'}
        <button
          type="button"
          class="btn-secondary clear-lens-btn no-print"
          onclick={() => {
            filterBigSix = 'all';
          }}
        >
          {tr('journal.clearLensFilter', 'Show All Lenses')}
        </button>
      {/if}
    </div>

    <div class="profile-grid">
      <div class="radar-wrap">
        <svg viewBox="0 0 260 240" class="radar-svg" role="img" aria-label={tr('journal.radarAria', 'Big Six Historical Thinking Radar')}>
          {#each [0.33, 0.66, 1] as ring (ring)}
            <circle
              cx="130"
              cy="120"
              r={82 * ring}
              fill="none"
              stroke="var(--border-manuscript)"
              stroke-width="1"
              stroke-dasharray={ring < 1 ? '3 3' : undefined}
            />
          {/each}

          {#each radarAxisPoints as ax (ax.tag)}
            {@const isActiveAxis = highlightedTag === ax.tag || filterBigSix === ax.tag}
            <line
              x1="130"
              y1="120"
              x2={ax.x2}
              y2={ax.y2}
              stroke={isActiveAxis ? 'var(--accent-terracotta)' : 'var(--border-manuscript)'}
              stroke-width={isActiveAxis ? '2' : '1'}
            />
            <text
              x={ax.lx}
              y={ax.ly}
              text-anchor="middle"
              dominant-baseline="middle"
              class="radar-label"
              class:is-highlighted={isActiveAxis}
            >
              {ax.tag.replace('_', ' ')}
            </text>
          {/each}

          <polygon
            points={radarPolygonPoints}
            class="radar-polygon"
          />

          {#each radarVertices as v (v.tag)}
            {@const active = highlightedTag === v.tag || filterBigSix === v.tag}
            <circle
              cx={v.x}
              cy={v.y}
              r={active ? 5.5 : 3.5}
              class="radar-vertex"
              class:is-active={active}
            />
          {/each}
        </svg>
      </div>

      <div class="bars-wrap">
        {#each BIG_SIX_TAGS as tag (tag)}
          {@const val = bigSixProfile[tag] ?? 0}
          {@const displayVal = Math.round(val * animProgress)}
          {@const isFiltered = filterBigSix === tag}
          <button
            type="button"
            class="bar-row-btn"
            class:is-filtered={isFiltered}
            aria-pressed={isFiltered}
            onmouseenter={() => {
              highlightedTag = tag;
            }}
            onmouseleave={() => {
              highlightedTag = null;
            }}
            onfocus={() => {
              highlightedTag = tag;
            }}
            onblur={() => {
              highlightedTag = null;
            }}
            onclick={() => {
              filterBigSix = filterBigSix === tag ? 'all' : tag;
              playChime('tap');
            }}
          >
            <div class="bar-head">
              <span>{t(`bigSix.${tag}`, undefined, $i18n.dict)}</span>
              <strong class="tabular-num">{displayVal}%</strong>
            </div>
            <div
              class="bar-track"
              role="progressbar"
              aria-label={`${t(`bigSix.${tag}`, undefined, $i18n.dict)}: ${val}%`}
              aria-valuenow={val}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                class="bar-fill"
                class:is-active={isFiltered || highlightedTag === tag}
                style:width={`${Math.round(val * animProgress)}%`}
              ></div>
            </div>
          </button>
        {/each}
      </div>
    </div>
  </section>

  <section class="folio-card printable-sheet" aria-labelledby="mastery-heading">
    <h2 id="mastery-heading">{tr('journal.masteryHeading', 'Chapter & Node Mastery Summary')}</h2>
    {#if progressRows.length === 0}
      <p class="muted">{tr('journal.emptyMastery', 'No chapters completed yet. Start any unit from the Winding History Path.')}</p>
    {:else}
      <div class="mastery-table-wrap">
        <table class="mastery-table">
          <thead>
            <tr>
              <th>{tr('journal.colChapter', 'Chapter')}</th>
              <th>{tr('journal.colClass', 'Class')}</th>
              <th>{tr('journal.colLessons', 'Lessons')}</th>
              <th>{tr('journal.colRank', 'Rank')}</th>
              <th>{tr('journal.colScore', 'Score')}</th>
              <th class="no-print">{tr('journal.colAction', 'Action')}</th>
            </tr>
          </thead>
          <tbody>
            {#each progressRows as row (row.chapterId)}
              {@const doneNodes = completedNodesByChapter[row.chapterId] ?? 0}
              {@const unit = unitsById[row.chapterId]}
              <tr>
                <td>{unit?.title ?? row.slug}</td>
                <td class="tabular-num">Class {row.grade}</td>
                <td class="tabular-num">{doneNodes} / 4</td>
                <td><strong>{t(`ranks.${row.rank}`, undefined, $i18n.dict)}</strong></td>
                <td class="tabular-num">{row.score}%</td>
                <td class="no-print">
                  <a
                    class="resume-link"
                    href={routeHref({
                      name: 'lesson',
                      grade: row.grade,
                      slug: row.slug,
                      lessonIndex: Math.min(3, doneNodes),
                    })}
                  >
                    {tr('journal.resumeAction', 'Resume')}
                  </a>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>

  <section class="folio-card no-print" aria-labelledby="new-note-heading">
    <h2 id="new-note-heading">{tr('journal.newNoteHeading', 'Add Custom Field Note or Reflection')}</h2>
    <form class="note-form" onsubmit={handleAddEntry}>
      <div class="form-row">
        <label>
          <span>{tr('journal.fieldChapter', 'Chapter / Context')}</span>
          <select bind:value={newChapterId}>
            <option value="general-study">{tr('journal.generalStudy', 'General Study')}</option>
            {#each chapterIdsInJournal as cid (cid)}
              <option value={cid}>{chapterLabel(cid)}</option>
            {/each}
          </select>
        </label>

        <label>
          <span>{tr('journal.fieldType', 'Entry Type')}</span>
          <select bind:value={newType}>
            <option value="reflection">{tr('journal.typeReflection', 'Reflection')}</option>
            <option value="source_note">{tr('journal.typeSourceNote', 'Source Note')}</option>
            <option value="corroboration">{tr('journal.typeCorroboration', 'Corroboration')}</option>
            <option value="chronicle_decision">{tr('journal.typeChronicle', 'Chronicle Decision')}</option>
          </select>
        </label>

        <label>
          <span>{tr('journal.fieldBigSix', 'Big Six Lens')}</span>
          <select bind:value={newBigSix}>
            {#each BIG_SIX_TAGS as tag (tag)}
              <option value={tag}>{t(`bigSix.${tag}`, undefined, $i18n.dict)}</option>
            {/each}
          </select>
        </label>
      </div>

      <label>
        <span>{tr('journal.fieldTitle', 'Note Title')}</span>
        <input
          type="text"
          bind:value={newTitle}
          placeholder={tr('journal.titlePlaceholder', 'e.g. Dholavira check-bund evidence vs Lothal tidal lock')}
          required
        />
      </label>

      <label>
        <span>{tr('journal.fieldBody', 'Observation / Synthesis')}</span>
        <textarea
          rows="3"
          bind:value={newBody}
          placeholder={tr('journal.bodyPlaceholder', 'Summarize evidence, perspective, or exam revision takeaway...')}
          required
        ></textarea>
      </label>

      <button type="submit" class="btn-primary save-note-btn">
        {tr('journal.saveNoteBtn', 'Save Field Note')}
      </button>
    </form>
  </section>

  <section class="folio-card printable-sheet notebook-sheet" aria-labelledby="entries-heading">
    <div class="entries-head">
      <h2 id="entries-heading">
        {tr('journal.compiledLogHeading', 'Compiled Field Log')}
        (<span class="tabular-num">{filteredEntries.length}</span>)
      </h2>
      <div class="entry-filters no-print">
        {#if erasInJournal.length > 0}
          <select aria-label={tr('journal.filterEraAria', 'Filter by era')} bind:value={filterEra}>
            <option value="all">{tr('journal.allEras', 'All Eras')}</option>
            {#each erasInJournal as era (era)}
              <option value={era}>{era}</option>
            {/each}
          </select>
        {/if}

        <select aria-label={tr('journal.filterChapterAria', 'Filter by chapter')} bind:value={filterChapter}>
          <option value="all">{tr('journal.allChapters', 'All Chapters')}</option>
          {#each chapterIdsInJournal as cid (cid)}
            <option value={cid}>{chapterLabel(cid)}</option>
          {/each}
        </select>

        <select aria-label={tr('journal.filterTypeAria', 'Filter by entry type')} bind:value={filterType}>
          <option value="all">{tr('journal.allTypes', 'All Types')}</option>
          <option value="source_note">{tr('journal.typeSourceNotes', 'Source Notes')}</option>
          <option value="corroboration">{tr('journal.typeCorroborations', 'Corroborations')}</option>
          <option value="chronicle_decision">{tr('journal.typeChronicleDecisions', 'Chronicle Decisions')}</option>
          <option value="reflection">{tr('journal.typeReflections', 'Reflections')}</option>
        </select>
      </div>
    </div>

    {#if loading}
      <p>{tr('journal.loadingEntries', 'Loading journal entries…')}</p>
    {:else if filteredEntries.length === 0}
      <p class="muted">{t('journal.emptyState', undefined, $i18n.dict)}</p>
    {:else}
      {#key `${filterEra}-${filterChapter}-${filterType}-${filterBigSix}`}
        <div class="entry-list">
          {#each filteredEntries as entry, idx (entry.id)}
            {@const unit = unitsById[entry.chapterId]}
            <article class="entry-item reveal-up" style={`--stagger-index: ${Math.min(idx, 6)}`}>
              <div class="entry-top">
                <div class="entry-badges">
                  <span class="brass-badge">{entry.entryType.replace('_', ' ')}</span>
                  <span class="code-chip">{chapterLabel(entry.chapterId)}</span>
                  {#if unit?.era}
                    <span class="era-chip">{unit.era}</span>
                  {/if}
                  {#if entry.bigSixTag}
                    <span class="brass-badge">{t(`bigSix.${entry.bigSixTag}`, undefined, $i18n.dict)}</span>
                  {/if}
                </div>
                <button
                  type="button"
                  class="btn-secondary no-print"
                  onclick={() => {
                    void handleDelete(entry.id);
                  }}
                >
                  {tr('journal.deleteBtn', 'Delete')}
                </button>
              </div>
              <h3 class="entry-title">{entry.title}</h3>
              <p class="entry-body">{entry.body}</p>
              <time datetime={new Date(entry.createdAt).toISOString()} class="entry-time tabular-num">
                {new Date(entry.createdAt).toLocaleString()}
              </time>
            </article>
          {/each}
        </div>
      {/key}
    {/if}
  </section>
</div>

<style>
  .tabular-num {
    font-variant-numeric: tabular-nums;
  }

  .journal-layout {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    min-width: 0;
  }

  .journal-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }

  .journal-header h1 {
    margin: 0.35rem 0 0.25rem;
  }

  .subtitle {
    margin: 0;
    color: var(--ink-secondary);
  }

  .section-head-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.65rem;
    margin-bottom: 0.75rem;
  }

  .section-head-row h2 {
    margin: 0;
  }

  .clear-lens-btn {
    min-height: var(--touch-target);
  }

  .profile-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
    gap: 1.25rem;
    align-items: center;
  }

  .radar-wrap {
    display: flex;
    justify-content: center;
  }

  .radar-svg {
    width: min(290px, 100%);
    height: auto;
  }

  .radar-polygon {
    fill: rgba(22, 45, 80, 0.22);
    stroke: var(--brand-indigo);
    stroke-width: 2.5;
    stroke-linejoin: round;
  }

  .radar-vertex {
    fill: var(--brand-indigo);
    stroke: var(--bg-card);
    stroke-width: 1.5;
    transition: r 180ms var(--ease-out-quint), fill 180ms ease;
  }

  .radar-vertex.is-active {
    fill: var(--accent-terracotta);
  }

  .radar-label {
    font-size: 9px;
    font-weight: 700;
    fill: var(--ink-secondary);
    text-transform: capitalize;
    transition: fill 180ms ease;
  }

  .radar-label.is-highlighted {
    fill: var(--accent-terracotta-ink);
  }

  .bars-wrap {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .bar-row-btn {
    appearance: none;
    width: 100%;
    min-height: var(--touch-target);
    text-align: start;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    padding: 0.35rem 0.5rem;
    cursor: pointer;
    color: inherit;
    font-family: inherit;
    transition: background-color var(--transition-fast), border-color var(--transition-fast);
  }

  .bar-row-btn:hover,
  .bar-row-btn:focus-visible {
    background-color: var(--bg-folio);
    border-color: var(--border-manuscript);
  }

  .bar-row-btn.is-filtered {
    background-color: var(--bg-folio);
    border-color: var(--border-brass);
  }

  .bar-head {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
    margin-bottom: 0.22rem;
  }

  .bar-track {
    height: 10px;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: 999px;
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    background-color: var(--brand-indigo);
    transition: width 460ms var(--ease-out-quint), background-color 180ms ease;
  }

  .bar-fill.is-active {
    background-color: var(--accent-terracotta);
  }

  .mastery-table-wrap {
    overflow-x: auto;
    max-width: 100%;
  }

  .mastery-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.92rem;
  }

  .mastery-table th,
  .mastery-table td {
    text-align: start;
    padding: 0.55rem 0.65rem;
    border-bottom: 1px solid var(--border-manuscript);
  }

  .resume-link {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch-target);
    font-weight: 700;
  }

  .note-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .form-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
    gap: 0.75rem;
  }

  .note-form label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.88rem;
    font-weight: 600;
    min-width: 0;
  }

  .note-form input,
  .note-form select,
  .note-form textarea,
  .entry-filters select {
    width: 100%;
    min-width: 0;
    min-height: var(--touch-target);
    padding: 0.45rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-family: inherit;
    font-size: 0.92rem;
  }

  .save-note-btn {
    align-self: flex-start;
  }

  .entries-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.85rem;
  }

  .entries-head h2 {
    margin: 0;
  }

  .entry-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    min-width: 0;
    max-width: 100%;
  }

  .entry-filters select {
    width: auto;
    flex: 1 1 140px;
    max-width: 100%;
  }

  .entry-list {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .entry-item {
    border: 1px solid var(--border-manuscript);
    border-inline-start: 4px solid var(--accent-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    padding: 0.9rem 1.05rem;
    min-width: 0;
  }

  .entry-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.45rem;
  }

  .entry-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: center;
  }

  .code-chip,
  .era-chip {
    font-family: var(--font-mono);
    font-size: 0.76rem;
    padding: 0.15rem 0.45rem;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    max-width: 100%;
    overflow-wrap: anywhere;
  }

  .entry-title {
    font-family: var(--font-serif);
    font-size: 1.08rem;
    margin: 0 0 0.3rem;
  }

  .entry-body {
    margin: 0 0 0.4rem;
    line-height: 1.6;
  }

  .entry-time {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    color: var(--ink-muted);
  }

  .muted {
    color: var(--ink-muted);
  }
</style>
