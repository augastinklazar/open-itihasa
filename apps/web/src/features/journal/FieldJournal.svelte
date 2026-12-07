<script lang="ts">
  import { routeHref } from '../../app/router';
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
  let loading = $state(true);

  let filterChapter = $state<string>('all');
  let filterType = $state<'all' | JournalEntry['entryType']>('all');

  let newChapterId = $state<string>('general-study');
  let newType = $state<JournalEntry['entryType']>('reflection');
  let newBigSix = $state<BigSixTag>('evidence');
  let newTitle = $state('');
  let newBody = $state('');

  async function refreshJournal(profileId: string) {
    loading = true;
    const [prog, nodes, list] = await Promise.all([
      getAllProgress(profileId),
      getAllNodeProgress(profileId),
      listJournalEntries(profileId),
    ]);
    progressRows = prog;
    nodeRows = nodes;
    entries = list;
    if (prog.length > 0 && newChapterId === 'general-study') {
      newChapterId = prog[0].chapterId;
    }
    loading = false;
  }

  $effect(() => {
    void refreshJournal(settings.activeProfileId);
  });

  const bigSixProfile = $derived(aggregateBigSixProfile(progressRows));

  const radarPolygonPoints = $derived.by(() => {
    const cx = 130;
    const cy = 120;
    const maxR = 85;
    return BIG_SIX_TAGS.map((tag, idx) => {
      const angle = (Math.PI * 2 * idx) / BIG_SIX_TAGS.length - Math.PI / 2;
      const ratio = Math.max(0.08, (bigSixProfile[tag] ?? 0) / 100);
      const r = maxR * ratio;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    }).join(' ');
  });

  const radarAxisPoints = BIG_SIX_TAGS.map((tag, idx) => {
    const cx = 130;
    const cy = 120;
    const maxR = 85;
    const angle = (Math.PI * 2 * idx) / BIG_SIX_TAGS.length - Math.PI / 2;
    return {
      tag,
      x2: cx + maxR * Math.cos(angle),
      y2: cy + maxR * Math.sin(angle),
      lx: cx + (maxR + 18) * Math.cos(angle),
      ly: cy + (maxR + 18) * Math.sin(angle),
    };
  });

  const chapterIdsInJournal = $derived.by(() => {
    const ids = new Set<string>();
    for (const p of progressRows) ids.add(p.chapterId);
    for (const e of entries) ids.add(e.chapterId);
    return [...ids];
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
      return true;
    }),
  );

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
      <span class="brass-badge">Seixas Big Six Portfolio · Offline IndexedDB</span>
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
      Print Revision Sheet
    </button>
  </header>

  <section class="folio-card printable-sheet" aria-labelledby="bigsix-heading">
    <h2 id="bigsix-heading">Historical Thinking Profile (Seixas Big Six)</h2>
    <div class="profile-grid">
      <div class="radar-wrap">
        <svg viewBox="0 0 260 240" class="radar-svg" role="img" aria-label="Big Six Historical Thinking Radar">
          {#each [0.33, 0.66, 1] as ring (ring)}
            <circle
              cx="130"
              cy="120"
              r={85 * ring}
              fill="none"
              stroke="var(--border-manuscript)"
              stroke-width="1"
              stroke-dasharray={ring < 1 ? '3 3' : undefined}
            />
          {/each}
          {#each radarAxisPoints as ax (ax.tag)}
            <line
              x1="130"
              y1="120"
              x2={ax.x2}
              y2={ax.y2}
              stroke="var(--border-manuscript)"
              stroke-width="1"
            />
            <text
              x={ax.lx}
              y={ax.ly}
              text-anchor="middle"
              dominant-baseline="middle"
              class="radar-label"
            >
              {ax.tag.replace('_', ' ')}
            </text>
          {/each}
          <polygon
            points={radarPolygonPoints}
            fill="rgba(27, 54, 93, 0.24)"
            stroke="var(--brand-indigo)"
            stroke-width="2.5"
          />
        </svg>
      </div>

      <div class="bars-wrap">
        {#each BIG_SIX_TAGS as tag (tag)}
          {@const val = bigSixProfile[tag] ?? 0}
          <div class="bar-row">
            <div class="bar-head">
              <span>{t(`bigSix.${tag}`, undefined, $i18n.dict)}</span>
              <strong>{val}%</strong>
            </div>
            <div
              class="bar-track"
              role="progressbar"
              aria-label={`${t(`bigSix.${tag}`, undefined, $i18n.dict)}: ${val}%`}
              aria-valuenow={val}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div class="bar-fill" style:width={`${val}%`}></div>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <section class="folio-card printable-sheet" aria-labelledby="mastery-heading">
    <h2 id="mastery-heading">Chapter &amp; Node Mastery Summary</h2>
    {#if progressRows.length === 0}
      <p class="muted">No chapters completed yet. Start any unit from the Winding History Path.</p>
    {:else}
      <div class="mastery-table-wrap">
        <table class="mastery-table">
          <thead>
            <tr>
              <th>Chapter</th>
              <th>Class</th>
              <th>Lessons</th>
              <th>Rank</th>
              <th>Score</th>
              <th class="no-print">Action</th>
            </tr>
          </thead>
          <tbody>
            {#each progressRows as row (row.chapterId)}
              {@const doneNodes = completedNodesByChapter[row.chapterId] ?? 0}
              <tr>
                <td>{row.slug}</td>
                <td>Class {row.grade}</td>
                <td>{doneNodes} / 4</td>
                <td><strong>{t(`ranks.${row.rank}`, undefined, $i18n.dict)}</strong></td>
                <td>{row.score}%</td>
                <td class="no-print">
                  <a
                    href={routeHref({
                      name: 'lesson',
                      grade: row.grade,
                      slug: row.slug,
                      lessonIndex: Math.min(3, doneNodes),
                    })}
                  >
                    Resume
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
    <h2 id="new-note-heading">Add Custom Field Note or Reflection</h2>
    <form class="note-form" onsubmit={handleAddEntry}>
      <div class="form-row">
        <label>
          <span>Chapter / Context</span>
          <select bind:value={newChapterId}>
            <option value="general-study">General Study</option>
            {#each chapterIdsInJournal as cid (cid)}
              <option value={cid}>{cid}</option>
            {/each}
          </select>
        </label>

        <label>
          <span>Entry Type</span>
          <select bind:value={newType}>
            <option value="reflection">Reflection</option>
            <option value="source_note">Source Note</option>
            <option value="corroboration">Corroboration</option>
            <option value="chronicle_decision">Chronicle Decision</option>
          </select>
        </label>

        <label>
          <span>Big Six Lens</span>
          <select bind:value={newBigSix}>
            {#each BIG_SIX_TAGS as tag (tag)}
              <option value={tag}>{t(`bigSix.${tag}`, undefined, $i18n.dict)}</option>
            {/each}
          </select>
        </label>
      </div>

      <label>
        <span>Note Title</span>
        <input
          type="text"
          bind:value={newTitle}
          placeholder="e.g. Dholavira check-bund evidence vs Lothal tidal lock"
          required
        />
      </label>

      <label>
        <span>Observation / Synthesis</span>
        <textarea
          rows="3"
          bind:value={newBody}
          placeholder="Summarize evidence, perspective, or exam revision takeaway..."
          required
        ></textarea>
      </label>

      <button type="submit" class="btn-primary">Save Field Note</button>
    </form>
  </section>

  <section class="folio-card printable-sheet" aria-labelledby="entries-heading">
    <div class="entries-head">
      <h2 id="entries-heading">Compiled Field Log ({filteredEntries.length})</h2>
      <div class="entry-filters no-print">
        <select aria-label="Filter by chapter" bind:value={filterChapter}>
          <option value="all">All Chapters</option>
          {#each chapterIdsInJournal as cid (cid)}
            <option value={cid}>{cid}</option>
          {/each}
        </select>

        <select aria-label="Filter by entry type" bind:value={filterType}>
          <option value="all">All Types</option>
          <option value="source_note">Source Notes</option>
          <option value="corroboration">Corroborations</option>
          <option value="chronicle_decision">Chronicle Decisions</option>
          <option value="reflection">Reflections</option>
        </select>
      </div>
    </div>

    {#if loading}
      <p>Loading journal entries...</p>
    {:else if filteredEntries.length === 0}
      <p class="muted">{t('journal.emptyState', undefined, $i18n.dict)}</p>
    {:else}
      <div class="entry-list">
        {#each filteredEntries as entry (entry.id)}
          <article class="entry-item">
            <div class="entry-top">
              <div class="entry-badges">
                <span class="brass-badge">{entry.entryType.replace('_', ' ')}</span>
                <span class="code-chip">{entry.chapterId}</span>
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
                Delete
              </button>
            </div>
            <h3>{entry.title}</h3>
            <p>{entry.body}</p>
            <time datetime={new Date(entry.createdAt).toISOString()} class="entry-time">
              {new Date(entry.createdAt).toLocaleString()}
            </time>
          </article>
        {/each}
      </div>
    {/if}
  </section>
</div>

<style>
  .journal-layout {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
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

  .profile-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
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

  .radar-label {
    font-size: 9px;
    font-weight: 700;
    fill: var(--ink-secondary);
    text-transform: capitalize;
  }

  .bars-wrap {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .bar-head {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
    margin-bottom: 0.2rem;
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
  }

  .mastery-table-wrap {
    overflow-x: auto;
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

  .note-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .form-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 0.75rem;
  }

  .note-form label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.88rem;
    font-weight: 600;
  }

  .note-form input,
  .note-form select,
  .note-form textarea,
  .entry-filters select {
    min-height: var(--touch-target);
    padding: 0.45rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-family: inherit;
    font-size: 0.92rem;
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
  }

  .entry-list {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .entry-item {
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    padding: 0.85rem 1rem;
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

  .code-chip {
    font-family: var(--font-mono);
    font-size: 0.76rem;
    padding: 0.15rem 0.45rem;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
  }

  .entry-item h3 {
    font-size: 1.02rem;
    margin: 0 0 0.3rem;
  }

  .entry-item p {
    margin: 0 0 0.35rem;
  }

  .entry-time {
    font-size: 0.8rem;
    color: var(--ink-muted);
  }

  .muted {
    color: var(--ink-muted);
  }
</style>
